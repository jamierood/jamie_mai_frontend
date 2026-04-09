# Marking Engine

## 1. Metadata

| Item | Value |
|------|-------|
| Feature name | Marking Engine |
| Parent stage | Stage 5: Processing and Marking Pipeline |
| Sub-stage | AI-Powered Marking Core |
| Status | Draft |
| Priority | Critical |
| Owner | Marking.ai Product |

---

## 2. Purpose and context

The marking engine is the heart of Marking.ai. It receives a submission file URI, the structured assessment data, and a set of active marking strategies, then executes the LLM calls that produce marks, extracted answers, and student feedback.

The engine is designed around a single principle: **every decision that affects marking quality must be changeable without a code deploy.** Prompt templates, model selection, thinking budgets, calibration parameters, and routing rules all live in the database. The code only knows how to execute a strategy — not which strategy to use or how it should be configured.

This design makes the engine the natural integration point with the evals platform. Strategies proven in evals are promoted to production by updating the database. The code does not change.

---

## 3. What the marking engine is not

The marking engine does **not**:

- Run OCR or extract text from files (see Brief 02: File Preparation)
- Persist mark records to the database (see Brief 04: Response Parsing and Storage)
- Manage retries or failure recovery (see Brief 05)
- Generate formatted student-facing feedback reports (see Stage 6)

The engine's responsibility is precisely: assemble a marking payload, call an LLM, return a structured response.

---

## 4. Single LLM call per submission — the V3 model

In V3, marking is a **single multimodal LLM call per strategy group**. There is no separate OCR step, no separate answer extraction step. The LLM receives:

1. The submission PDF as a file URI (native multimodal input)
2. The full structured assessment data (questions, marks, topics, question types)
3. The marking guide criteria per question
4. A marking prompt template (selected by the active strategy for this question group)
5. The teacher's feedback structure preferences (from `profiles.feedback_structure_prompt`)

The LLM simultaneously extracts each student's answer verbatim from the PDF, applies the marking guide, assigns marks, and generates feedback rationale — all in one call. This is both more accurate and simpler than a multi-step pipeline.

---

## 5. Strategy-driven architecture

### 5.1 The two tables

All marking behaviour is driven by two tables:

**`marking_strategies`** — an immutable log of every strategy ever created. Rows are never deleted or updated. Each row represents a fully self-contained strategy: model, prompt, response schema, routing rules, calibration settings, and thinking budget.

**`active_strategy_config`** — a small routing table that maps each routing slot to the currently active strategy. The job reads this table at runtime to determine which strategy to use for each question group. This is the only configuration that changes when strategies are promoted or demoted.

### 5.2 `marking_strategies` schema

| Column | Type | Notes |
|--------|------|-------|
| id | UUID | PK |
| name | text | Human-readable identifier, e.g. `criterion_v2` |
| description | text | What this strategy does and when it was created |
| routing_key | text | The slot this strategy is designed to fill |
| prompt_template | text | Full prompt, with `{{placeholders}}` for runtime injection |
| response_schema | JSONB | Expected LLM output structure |
| model_id | text | e.g. `gemini-2.5-pro`, `gemini-2.5-flash`, `gpt-4o` |
| thinking_budget | integer | Token budget for model reasoning; `-1` means uncapped (avoid — see note) |
| calibration | JSONB | nullable — post-processing adjustments (see section 8) |
| promoted_from_eval | text | nullable — reference to eval run that produced this strategy |
| created_at | timestamptz | |
| created_by | UUID | nullable — user who promoted this strategy |

> **Note on thinking budget**: Evals data shows that uncapped thinking budgets (`-1`) cause the model to second-guess itself and reduce accuracy. A bounded budget (e.g. 4096 tokens) performs better. The default for new strategies should be 4096 unless evals specifically support a different value.

### 5.3 `active_strategy_config` schema

| Column | Type | Notes |
|--------|------|-------|
| routing_key | text | PK — e.g. `objective`, `subjective_short`, `subjective_long` |
| strategy_id | UUID | FK → marking_strategies |
| priority | integer | Lower = higher priority. Evaluated in ascending order per question |
| routing_rule | JSONB | Conditions evaluated against question properties to match this slot |
| is_fallback | boolean | If true, catches any question not matched by other rules |
| updated_at | timestamptz | |
| promoted_by | UUID | nullable |

### 5.4 Routing rules

Each row in `active_strategy_config` has a `routing_rule` — a JSON condition evaluated against each question's properties. The job evaluates rules in priority order and assigns each question to the first matching slot.

Example config at runtime:

| priority | routing_key | routing_rule |
|----------|-------------|-------------|
| 1 | objective_calculation | `{ "question_category": "objective", "question_subtype": "calculation" }` |
| 2 | objective | `{ "question_category": "objective" }` |
| 3 | subjective_short | `{ "question_category": "subjective", "max_marks": 8 }` |
| 4 | subjective_long | `{ "question_category": "subjective", "min_marks": 9 }` |
| 5 | fallback | `{}` |

Adding a new routing slot (e.g. `objective_diagram`) requires only inserting a new row into `active_strategy_config` and creating the corresponding strategy. No code changes.

Removing a slot that is underperforming means setting `disabled_at` on the config row. Questions that previously matched it fall through to the next matching rule or the fallback — the job never fails due to an unmatched question.

---

## 6. Question classification

Question properties used for routing come from the structured assessment data (`assessment_json_ai`). This data is produced during assessment processing (Stage 3) and includes per-question fields:

| Field | Example values |
|-------|---------------|
| `question_category` | `objective`, `subjective` |
| `question_subtype` | `calculation`, `multiple_choice`, `short_answer`, `extended_response`, `essay` |
| `marks` | Integer — total marks available |
| `question_type` | Free-text label from the assessment |

The marking job classifies questions against routing rules using these fields. The classification logic is generic (a simple rule evaluator) — it does not have a hardcoded list of routing keys. New routing keys are supported automatically.

---

## 7. LLM call construction

### 7.1 Grouping questions

After classification, questions are grouped by routing slot. Each group maps to one strategy and one LLM call. Multiple groups are executed in parallel.

```typescript
const groups = groupQuestionsByStrategy(questions, activeConfig)
const results = await Promise.all(
  groups.map(group => executeStrategy(group.strategy, group.questions, submissionFileUri, teacherFeedbackPrompt))
)
```

### 7.2 Prompt assembly

The strategy's `prompt_template` contains placeholders that are filled at runtime:

```
{{assessment_type}}            — essay | exam_style
{{total_questions}}            — count of questions in this group
{{question_data}}              — structured JSON of questions, marks, criteria
{{feedback_structure_prompt}}  — teacher's feedback preferences from profiles table
```

The assembled prompt is combined with the submission file URI and sent to the model.

### 7.3 Gemini request format

For Gemini-based strategies, the request follows the V2-proven structure:

```typescript
const geminiBody = {
  model: strategy.model_id,
  system_instruction: {
    parts: [{ text: systemInstruction }] // conservative marking instruction
  },
  generationConfig: {
    temperature: 0.0,
    response_mime_type: "application/json",
    response_schema: strategy.response_schema,
    thinkingConfig: {
      thinkingBudget: strategy.thinking_budget,
      includeThoughts: true
    }
  },
  contents: [{
    role: "user",
    parts: [
      { text: "Here is the student's submission file..." },
      { file_data: { file_uri: submissionFileUri, mime_type: "application/pdf" } },
      { text: assembledPrompt },
      { text: JSON.stringify(questionGroupData) }
    ]
  }]
}
```

### 7.4 System instruction

The system instruction is consistent across all strategies and enforces verbatim answer extraction:

> "You are an expert examiner marking student submissions against a marking guide. Mark conservatively — only award marks that are clearly justified by the student's answer and the marking criteria. Never fabricate or paraphrase the student answer. Student answers must be exact substrings of the provided submission file. Preserve punctuation, casing, and line breaks. First, extract each answer verbatim with page references. Then, grade using only the extracted text."

The conservative marking instruction exists because LLMs tend to be over-generous by default. Calibration (section 8) handles any residual bias per question type.

### 7.5 Response schema

The expected response per question group:

```json
{
  "per_question": [
    {
      "question_number": "string",
      "student_answer": "string (verbatim from submission)",
      "mark": "integer",
      "mark_breakdown": "string",
      "student_feedback": "string",
      "page_nos": ["integer"],
      "answer_is_diagram": "boolean"
    }
  ],
  "thinking_summary": "string (optional — from model reasoning)"
}
```

---

## 8. Calibration

After the LLM responds and before results are passed to Brief 04 for storage, the engine applies calibration adjustments defined on the strategy.

Calibration exists because even with conservative instructions, certain question types show systematic bias. The evals platform quantifies this bias and the calibration value is tuned accordingly. Calibration is stored per strategy in the `calibration` field:

```json
{
  "adjustments": [
    {
      "question_subtype": "essay",
      "adjustment": 1.5,
      "cap_at_max": true
    }
  ]
}
```

`adjustment` is added to the raw LLM mark. `cap_at_max: true` ensures the adjusted mark never exceeds the question's maximum. Negative adjustments (downward correction) are also valid.

For V1, calibration defaults to null (no adjustment) for all strategies. Values are populated as evals data matures.

---

## 9. Model abstraction layer

The engine never calls a provider API directly. All provider-specific logic is encapsulated in a `MarkingEngine` adapter:

```typescript
interface MarkingEngine {
  mark(payload: MarkingPayload): Promise<MarkingResponse>
}

class GeminiMarkingEngine implements MarkingEngine { ... }
class OpenAIMarkingEngine implements MarkingEngine { ... }
class ClaudeMarkingEngine implements MarkingEngine { ... }
```

The `model_id` on the active strategy determines which adapter is instantiated. For V1, only `GeminiMarkingEngine` is implemented. The interface is in place so OpenAI and Claude adapters can be added without modifying orchestration logic.

The `MarkingPayload` and `MarkingResponse` types are provider-agnostic. Each adapter translates them to the provider's native API format.

---

## 10. Thinking summary capture

When Gemini's thinking mode is enabled (`includeThoughts: true`), the response includes a thought process section separate from the structured JSON output. The engine extracts this as `thinking_summary` and passes it to Brief 04 for storage alongside the mark records.

`thinking_summary` is used by support when investigating disputed marks — it shows the model's reasoning chain, not just the conclusion.

---

## 11. Acceptance criteria

1. The marking engine reads strategy configuration from `active_strategy_config` at runtime — no strategy logic is hardcoded.
2. Questions are classified and grouped by routing slot before any LLM call is made.
3. Multiple strategy groups execute in parallel; results are merged before being passed to response parsing.
4. Adding a new routing slot (insert row to `active_strategy_config` + create strategy) is sufficient to activate new routing behaviour — no code change required.
5. Removing a routing slot causes affected questions to fall through to the fallback strategy — the job does not fail.
6. Calibration adjustments are applied after the LLM response and before results are written to the database.
7. The `MarkingEngine` interface is in place; `GeminiMarkingEngine` is the only implementation in V1.
8. `thinking_summary` is captured from Gemini responses and passed through to storage.
9. Temperature is always 0.0. Thinking budget is always bounded (not `-1`) unless explicitly overridden on a strategy row.

---

## 12. Dependencies

**Depends on:**
- Brief 01: Submission Intake (provides submission ID, assessment data, teacher profile)
- Brief 02: File Preparation (provides file URI)
- `active_strategy_config` and `marking_strategies` tables populated
- Gemini API credentials in environment

**Feeds into:**
- Brief 04: Response Parsing and Storage
- Brief 08: Evals and Strategy Promotion (consumes `marking_strategies` and `active_strategy_config`)
