# Evals and Strategy Promotion

## 1. Metadata

| Item | Value |
|------|-------|
| Feature name | Evals and Strategy Promotion |
| Parent stage | Stage 5: Processing and Marking Pipeline |
| Sub-stage | Marking Quality Improvement Loop |
| Status | Draft |
| Priority | High |
| Owner | Marking.ai Product |

---

## 2. Purpose and context

Marking.ai runs a continuous evals programme to measure and improve marking accuracy. The evals platform (maintained separately, located locally at `/Users/JK/Claude/Marking Researcher`) tests different marking strategies against ground-truth human marks to find better-performing prompts, models, and calibration settings.

This brief describes how the production marking engine is designed to receive improvements from evals, how strategies are promoted from evals to production, and how the system supports rapid iteration without code changes or deployments.

The design principle is simple: **the evals platform finds better strategies; the production system makes them trivially easy to apply.**

---

## 3. What evals produces

An eval run tests one or more strategies (prompt templates, model selections, calibration settings) against a labelled dataset of student submissions with known human-assigned marks. The output is a leaderboard showing each strategy's performance across question types.

The key metrics from evals:

- **W/10%** (within 10% of human mark): primary accuracy measure
- **Exact match rate**: percentage of questions where the AI mark exactly matches the human mark
- **Bias**: systematic over- or under-marking relative to human marks (positive = over-marks, negative = under-marks)
- **Cost per submission**: total LLM API spend

A strategy is a candidate for promotion when it outperforms the current production strategy on W/10% for its target routing slot, without meaningful regression on cost or speed.

---

## 4. Strategy structure (from evals to production)

When an evals run identifies a winning strategy, it is documented as a `marking_strategies` row. The evals platform exports strategy definitions in the same JSON format as the production `marking_strategies` table:

```json
{
  "name": "criterion_forced_independence_v3",
  "description": "Criterion decomposition with forced independence between criteria. Tested on GCSE English paper, 50 samples. W/10%: 82%, cost: $2.26/submission.",
  "routing_key": "subjective_short",
  "prompt_template": "...",
  "response_schema": { ... },
  "model_id": "gemini-2.5-pro",
  "thinking_budget": 4096,
  "calibration": null,
  "promoted_from_eval": "eval_run_2026_03_28_session_9"
}
```

This can be inserted directly into the `marking_strategies` table. The `promoted_from_eval` field preserves traceability back to the eval run that produced the strategy.

---

## 5. Promotion workflow

Promoting a strategy to production is a deliberate, audited action. The steps are:

**Step 1: Insert the new strategy**

Insert the new strategy row into `marking_strategies`. This is safe — the strategy is not yet active and the production pipeline is unaffected.

**Step 2: Review**

Before activating, the strategy is reviewed:
- Prompt template is checked for subject-specific language that would not generalise (e.g. hardcoded references to "GCSE English" should be removed; the marking guide should do the talking)
- Routing rule is confirmed to match the intended question types
- Calibration value is validated against evals bias data

**Step 3: Activate**

Update `active_strategy_config` to point the relevant routing key to the new strategy ID:

```sql
UPDATE active_strategy_config
SET strategy_id = '<new_strategy_uuid>',
    updated_at = now(),
    promoted_by = '<user_uuid>'
WHERE routing_key = 'subjective_short';
```

This is the only change required. All subsequent marking jobs will use the new strategy for questions matching this routing slot. No code change. No deployment.

**Step 4: Monitor**

After promotion, the first production marking jobs using the new strategy are monitored for anomalies — unexpected failure rates, mark distributions that look implausible, or teacher override rates higher than baseline. If anything looks wrong, the strategy is rolled back immediately (see below).

---

## 6. Rollback

Rolling back to the previous strategy is a single database update:

```sql
UPDATE active_strategy_config
SET strategy_id = '<previous_strategy_uuid>',
    updated_at = now(),
    promoted_by = '<user_uuid>'
WHERE routing_key = 'subjective_short';
```

Because `marking_strategies` is an immutable log, the previous strategy is always available. There is no "delete and restore" — rollback is just pointing the config back to a previous strategy ID.

`submission_marks` records already written with the new strategy are not retroactively changed. They carry `strategy_id` pointing to the promoted strategy, so historical marks are always traceable to the exact strategy that produced them.

---

## 7. Adding and removing routing slots

### Adding a new slot

When evals identifies that a distinct question type warrants its own strategy (e.g. `objective_calculation` for maths questions), adding it to production requires:

1. Insert a new `marking_strategies` row for the new strategy
2. Insert a new `active_strategy_config` row with the routing key, routing rule, priority, and strategy ID

The production marking engine automatically handles the new slot on the next job run — no code change needed because the question classifier evaluates routing rules dynamically.

### Removing a slot

If a routing slot is found to be underperforming and no replacement has been identified yet:

1. Set `disabled_at` on the `active_strategy_config` row (soft disable, not delete)
2. Questions that previously matched this slot fall through to the next matching rule or the fallback

This ensures marking continues without interruption while a better strategy is developed in evals.

---

## 8. Routing dimensions

The current routing slots and the question properties that determine assignment:

| Routing key | Condition | Strategy approach |
|-------------|-----------|------------------|
| `objective_calculation` | `question_category = objective` AND `question_subtype = calculation` | Verify student answer against expected value; check method for partial credit |
| `objective` | `question_category = objective` | Conservative verification; exact or near-exact match |
| `subjective_short` | `question_category = subjective` AND `marks ≤ 8` | Criterion decomposition — apply each criterion independently |
| `subjective_long` | `question_category = subjective` AND `marks > 8` | Level matching — match student response to level descriptor band |
| `fallback` | (no conditions — catches everything) | Balanced general-purpose prompt; lower confidence expected |

These dimensions emerged from evals data (28 Mar analysis). They are starting points, not permanent structure. As evals covers more subjects and question types, new slots will be added (e.g. a distinct slot for diagram-based questions, or for creative writing).

---

## 9. Bias and calibration management

Evals measures systematic bias per strategy and question type. When bias is identified:

- If the bias is consistent (e.g. always under-marks by ~1.5 marks on extended essays), a `calibration` value is set on the strategy row
- If the bias is erratic (varies widely question to question), calibration is not appropriate — the prompt or model needs to change
- Calibration values are reviewed with each new evals run and updated on the strategy row if the bias profile has shifted

The relationship between conservative marking instructions and calibration:

- Conservative system instruction is always present — it counters LLMs' default tendency to over-mark
- If the conservative instruction over-corrects (producing negative bias), a small upward calibration is added
- The goal is near-zero bias; calibration is the fine-tuning mechanism

---

## 10. Acceptance criteria

1. A strategy exported from evals can be inserted into `marking_strategies` and activated via `active_strategy_config` with no code changes.
2. Promotion writes `promoted_by` and `updated_at` to `active_strategy_config` — every change is audited.
3. Rolling back to a previous strategy is a single UPDATE to `active_strategy_config`.
4. Adding a new routing slot requires only inserting rows into `marking_strategies` and `active_strategy_config` — no code changes.
5. `submission_marks.strategy_id` links every mark record to the exact strategy that produced it.
6. Disabling a routing slot causes affected questions to fall through to the next matching rule without job failures.

---

## 11. Dependencies

**Depends on:**
- Brief 03: Marking Engine (the strategy-driven architecture this brief feeds into)
- Evals platform (external — `/Users/JK/Claude/Marking Researcher`)
- `marking_strategies` and `active_strategy_config` tables

**Feeds into:**
- Brief 03: Marking Engine (consumes updated strategies at runtime)
- Brief 04: Response Parsing (strategy_id stored on every mark record)
