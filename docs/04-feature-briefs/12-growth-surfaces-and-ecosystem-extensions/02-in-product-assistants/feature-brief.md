# In-Product Assistants

## 1\. Feature metadata

| Item | Value |
| :---- | :---- |
| Feature name | In-Product Assistants |
| Parent stage | Stage 12: Growth Surfaces and Ecosystem Extensions |
| Sub-stage | AI-powered optional helper features |
| Status | Draft |
| Priority | Low |
| Owner | Marking.ai Product |

---

## 2\. Overview

### What is this feature?

In-product assistants are optional, contextual AI-powered helper surfaces designed to guide teachers through key workflows without blocking or replacing core functionality.

Assistants include:

- **Contextual help** — Explain a marking result, suggest improvements to rubrics, clarify feedback wording  
- **Assessment setup assistant** — Guide a teacher through creating their first assessment (step-by-step, conversational, validates inputs)  
- **Marking review assistant** — Surface submissions that may need review (e.g. high variance in marks, low confidence scores, flagged content)  
- **Rubric improvement assistant** — Suggest refinements to marking guides based on patterns in marking history  
- **Feedback polish assistant** — Improve the clarity and tone of AI-generated feedback (optional rewriting, grammar fixes)

These are distinct from core product features. They are helpful, but not required. Teachers should be able to use the product fully without ever invoking an assistant.

### Why are we building it?

Teachers are often unsure about:

- Whether a marking decision is correct or fair  
- How to structure a marking guide for best results  
- Whether their feedback is clear and actionable to students

AI assistants can provide just-in-time guidance, reduce cognitive load, and help teachers feel confident in their decisions. They also create secondary value from the AI investment and improve retention by making the product feel smarter and more supportive.

### Primary user

Teachers at any stage: new users setting up assessments, experienced users reviewing marking results, or users refining rubrics.

### Secondary users

- School admins considering Marking.ai (assistants demonstrate AI capability and user support)  
- Support team (reduced tickets if assistants answer common questions)

---

## 3\. Problem to solve

### User problem

- New teachers are uncertain how to structure their first assessment  
- Teachers marking subjective content (essays, projects) want reassurance that their marking is fair and consistent  
- Teachers receive AI-generated feedback that may be generic or unclear and want help improving it  
- Teachers wonder if their rubric is clear enough or could be improved

### User outcome

Teachers feel more confident in their marking decisions, can improve their workflows, and receive guidance when they are stuck — all without contacting support or leaving the app.

### Business / product outcome

- Improved teacher confidence and retention  
- Reduced support load (assistants answer common questions)  
- Secondary monetization path (premium assistants could be a paid add-on)  
- Deeper product engagement and stickiness

---

## 4\. Product context

### Where this sits in the workflow

Assistants are optional overlays on existing workflows. They appear as:

- Inline suggestions (e.g. "This rubric criterion could be clearer. Would you like me to suggest rewording?")  
- Guided workflows (e.g. the setup assistant walks through creating an assessment)  
- Review surfaces (e.g. the marking review assistant flags submissions for attention)  
- Help buttons or modals (e.g. "Explain this marking decision")

### Dependencies

- Core marking workflow must be solid before assistants add value  
- AI inference capability (already present for marking, can be extended)  
- Analytics to track which assistants are used and whether they are helpful  
- Support for dismissing or hiding assistants (not all teachers want them)

### Related product areas

- **Onboarding** — Setup assistant is part of first-run experience  
- **Marking workflow** — Marking review and feedback polish assistants extend the marking review step  
- **Rubric editing** — Rubric improvement assistant integrates with rubric management  
- **Help centre** — Assistants are complementary to documentation; some teachers prefer reading, others prefer guided help

---

## 5\. Scope

### In scope

- **Setup assistant** — Multi-step guided workflow for creating first assessment (subject, assessment type, number of questions, rubric structure, etc.)  
- **Rubric improvement assistant** — Analyzes current rubric and suggests improvements (clearer criteria, better weightings, missing categories)  
- **Marking review assistant** — Flags submissions for teacher review based on heuristics (high variance, low confidence, repeated marks, outliers)  
- **Feedback polish assistant** — Offers to improve clarity, tone, or grammar of AI-generated feedback  
- **Contextual help buttons** — "Explain this" button on marking results, rubrics, feedback, submission pages  
- **Opt-out controls** — Teachers can disable assistants globally or per-assistant

### Out of scope

- Autonomous marking (assistants don't make decisions; they advise)  
- Integration with third-party AI assistants  
- Custom assistant builder (no workflow automation in V1)  
- Assistants that require data beyond the current assessment / submission  
- Voice or video-based interaction (text-based only for V1)

### V1 product decisions

- Assistants are always optional; core workflows must work without them  
- Setup assistant launches only on first assessment or when user explicitly triggers it  
- Assistants do not block or interrupt workflows; they are invoked via buttons or suggestions  
- Feedback from assistants can be accepted, rejected, or edited; teacher is always in control  
- Assistants are disabled by default for new users; teachers opt in to see suggestions  
- No additional cost for assistants in V1 (included in core product)

---

## 6\. User stories

1. As a new teacher using Marking.ai for the first time, I want a step-by-step guide to setting up my first assessment so I don't have to guess at the right structure.  
     
2. As a teacher reviewing my marking, I want the system to highlight submissions that might need a second look (e.g. one student got a very different mark from similar work) so I can ensure fairness.  
     
3. As a teacher with a rough rubric, I want the system to suggest how I could make my criteria clearer and more specific so students understand what they need to do.  
     
4. As a teacher seeing AI-generated feedback, I want an option to improve the wording or tone before sharing it with students so the feedback feels authentic.  
     
5. As an experienced teacher, I want to be able to disable helpful suggestions so the interface feels clean and I'm not interrupted.

---

## 7\. Functional requirements

### Core behaviour

**Setup assistant:**

- Triggered on first assessment creation or via explicit "Get help setting up" button  
- Multi-step form: subject → assessment type → number of questions → rubric structure → preview  
- Each step has contextual explanation and examples  
- Validates input (e.g. subject must be selected before proceeding)  
- Offers to use AI to help write rubric criteria ("AI rubric generator")  
- Final step shows preview and allows refinement before creation  
- Can be dismissed at any step; dismissed state is remembered

**Rubric improvement assistant:**

- Available from the rubric editing screen  
- Teacher clicks "Get suggestions" button  
- Assistant analyzes current rubric and returns structured feedback:  
  - Criteria that are vague (suggest specific examples)  
  - Criteria that overlap (suggest consolidation)  
  - Missing categories (suggest additions for this subject/level)  
  - Weighting issues (suggest rebalancing)  
- Each suggestion is actionable: teacher can accept, reject, or edit  
- Suggestions do not auto-apply; teacher approves each change

**Marking review assistant:**

- Runs automatically after marking is complete or available on-demand  
- Analyzes marks and identifies:  
  - Submissions with very different marks for similar work (variance detection)  
  - AI marks with low confidence (if confidence scores available)  
  - Repeated marks (all students getting same mark might indicate lazy evaluation)  
  - Extreme outliers (very high or very low marks)  
- Surfaces findings as a "Review queue" — list of submissions sorted by priority  
- Each item shows: student, submission, suggested issue, current mark, similar submissions for comparison  
- Teacher can click to view submission in full context and adjust if needed

**Feedback polish assistant:**

- Available on individual feedback lines or in batch review  
- Teacher clicks "Improve this feedback" or selects multiple feedback lines  
- Assistant rewrites feedback to:  
  - Improve clarity (more concise, specific, actionable)  
  - Improve tone (more encouraging, less generic)  
  - Fix grammar or spelling  
- Shows original and improved version side-by-side  
- Teacher can accept, reject, or edit  
- Does not apply until explicitly confirmed

**Contextual help:**

- "Explain" button available on:  
  - Marking result (explain why mark was assigned)  
  - Rubric criterion (explain how to apply this criterion)  
  - Feedback text (explain the rationale or suggest refinement)  
- Button opens a modal or inline panel with explanation  
- Explanation includes: what the element is, why it was chosen, tips for interpretation  
- Can be dismissed; dismissed state is local to that page

**Opt-out controls:**

- Global toggle: "Show helpful suggestions" (yes/no) in account settings  
- Per-assistant toggles: "Show setup hints", "Show review suggestions", "Show rubric suggestions", etc.  
- Dismissed suggestions (e.g. setup assistant dismissed on first run) don't appear again unless re-enabled

### Rules and constraints

- Assistants never make decisions on behalf of the teacher; they only advise  
- Assistants do not modify data unless the teacher explicitly approves  
- Assistant suggestions should be explainable (not a black box)  
- Assistants should not appear on every interaction; they should be contextual and occasional  
- If an assistant fails to generate a suggestion, degrade gracefully (no error dialog, just "unable to generate suggestion right now")

### Status / lifecycle behaviour

- **Setup assistant:**  
    
  - Available on first assessment creation; marked as "completed" after first assessment is created  
  - Can be re-triggered via "Review setup guide" link in settings  
  - Status tracked per-assessment (user may create multiple assessments)


- **Other assistants:**  
    
  - Status tracked in user preferences (enabled/disabled globally)  
  - Individual suggestions can be dismissed and don't reappear unless settings are changed  
  - Suggestions are regenerated each time (not cached)

---

## 8\. Data and system implications

### Core entities involved

- **Assistant engagement** — user\_id, assistant\_type, triggered\_at, dismissed\_at, accepted\_count, rejected\_count  
- **Setup state** — user\_id, assessment\_id, setup\_completed, setup\_skipped\_at, setup\_step\_reached  
- **Suggestion** — id, user\_id, assessment\_id, type, content (JSON), state (pending, accepted, rejected, dismissed), created\_at  
- **Assistant preference** — user\_id, assistant\_name, enabled, updated\_at

### Data inputs

- Current rubric (for rubric improvement)  
- Current marks and metadata (for review assistant)  
- Feedback text (for polish assistant)  
- Assessment subject, level, type (for setup assistant and suggestions)

### Data outputs

- Structured suggestions (text, metadata, actions)  
- User preferences (which assistants are enabled)  
- Engagement metrics (which assistants are used, acceptance rates)

### Schema / backend implications

- New tables: `assistant_engagements`, `assistant_suggestions`, `assistant_preferences`  
- May need to store conversation history if assistants become multi-turn (out of scope for V1)  
- API endpoints for:  
  - Getting setup hints / next step in setup wizard  
  - Generating rubric improvement suggestions  
  - Running marking review analysis  
  - Generating feedback improvements  
  - Recording suggestion acceptance / rejection

### Permissions / access rules

- Teachers can only see assistants for their own assessments  
- Admins (if they exist) may see aggregate engagement metrics  
- No sharing of assistant suggestions across teachers (each teacher's suggestions are private)

### Privacy / security considerations

- Assistant suggestions should not leak information about other teachers' assessments  
- Feedback polish should not expose student PII beyond what's already visible  
- Rubric suggestions should not reference real student data  
- Engagement metrics should not reveal assessment content to the server (just counts and types)

---

## 9\. Edge cases and failure modes

**Assistant generation failures:**

- AI inference fails (timeout, rate limit) → Show graceful "Unable to generate suggestions right now. Try again later."  
- Assistant returns unhelpful or nonsensical suggestion → Degrade gracefully, log the failure  
- User dismisses assistant during generation → Generation is cancelled, no suggestion created

**User preference conflicts:**

- User disables assistants globally but navigates to a page that would trigger an assistant → Assistant does not appear  
- User enables assistants but has dismissed a specific suggestion → Re-enabling assistants may show the suggestion again (acceptable; can add "don't show again" toggle if needed)

**Setup assistant edge cases:**

- User starts setup assistant, then navigates away → Setup state is lost (acceptable; they can restart)  
- User completes setup assistant but then manually creates assessment without following guide → Marked as complete anyway (or only mark as complete if assessment created via assistant)

**Marking review assistant edge cases:**

- No submissions to review → Show empty state with encouraging message ("Great job\! No submissions flagged for review.")  
- Only one submission → No variance detection possible, but may still flag outliers  
- Teacher disagrees with review suggestion and doesn't change mark → Acceptable; assistance is optional

---

## 10\. Screen impact

### New screens required

- **Setup assistant modal/flow** — Multi-step wizard for assessment creation (new component or integration with existing assessment form)  
- **Marking review queue** — List/grid of flagged submissions with priority ranking and preview  
- **Suggestion acceptance panel** — Modal or side panel showing a suggestion with accept/reject/edit options  
- **Feedback polish comparison** — Side-by-side view of original and improved feedback

### Existing screens impacted

- **Assessment creation screen** — Add "Get help" button to launch setup assistant  
- **Assessment/rubric edit screen** — Add "Get suggestions" button for rubric improvement  
- **Marking/feedback review screens** — Add "Improve" button on feedback, "Review suggestions" link to review queue  
- **Account settings screen** — Add toggles for assistant preferences  
- **All screens** — Optional: "Explain" context menu or help buttons (non-intrusive)

### New UI states introduced

- Assistant generating (loading state with spinner/skeleton)  
- Suggestion present (highlighted or badge on relevant element)  
- Suggestion accepted/rejected (confirmation message)  
- Setup assistant in progress (step indicator, back/next buttons)  
- Assistant dismissed (no visual change; preference stored)  
- Assistant disabled globally (no hints shown)

### Screen briefs to create or update

- `16-in-product-assistants/setup-assistant-flow.md`  
- `16-in-product-assistants/marking-review-queue.md`  
- `16-in-product-assistants/suggestion-acceptance-modal.md`  
- `16-in-product-assistants/assistant-preferences-settings.md`

---

## 11\. Component implementation notes

### Reuse guidance

- Use existing `Modal` or `Sheet` component for suggestion panels  
- Use existing `Button` and form components for setup wizard steps  
- Reuse `Badge` or `Alert` component to highlight flagged submissions  
- Use existing `Card` component for suggestion cards in review queue  
- Reuse `Tabs` or `Steps` component for setup wizard progress  
- Use existing typography and spacing conventions

### Likely reusable patterns

- **Suggestion card** — Shows suggestion text, actions (accept/reject), with optional context  
- **Step progress indicator** — Used in setup wizard and multi-step workflows  
- **Toggle/preference control** — For enabling/disabling assistants  
- **Loading state** — Skeleton or spinner while assistant generates suggestions  
- **Empty state** — When no suggestions or flagged submissions

### New components to create

- `SetupWizard` — Multi-step form for guided assessment creation  
- `SuggestionPanel` — Shows one suggestion with accept/reject/edit options  
- `MarkingReviewQueue` — List of flagged submissions with filtering/sorting  
- `FeedbackComparison` — Side-by-side original and improved feedback  
- `AssistantPreferences` — Toggles for enabling/disabling assistants  
- `AssistantLoading` — Spinner \+ message while generating suggestions  
- `EmptySuggestions` — Empty state when no suggestions available

---

## 12\. Observability and supportability

### Logging / monitoring needs

- **Engagement metrics:**  
    
  - Which assistants are triggered most (setup, review, polish, rubric)  
  - Acceptance rate per assistant (% of suggestions accepted vs rejected)  
  - Time to complete setup wizard (if timed out, which step?)  
  - Opt-in rate (% of users enabling assistants)


- **Performance:**  
    
  - Assistant generation time (target: \<5s for most suggestions)  
  - Error rate per assistant type  
  - API latency for suggestion endpoints


- **Quality metrics:**  
    
  - User feedback on suggestions (is this helpful? optional widget)  
  - Reported errors in suggestions (if applicable)

### Support / admin considerations

- Monitor setup wizard completion rate; if low, may indicate confusing UX  
- Track which assistants have highest error rates; prioritize fixes  
- Collect feedback on suggestion quality; use to improve prompts  
- Monitor opt-in rate; if low, assistants may not be valuable enough  
- Be prepared to disable assistants if they generate harmful or nonsensical suggestions

### Audit trail requirements

- Log when suggestions are accepted/rejected (for quality improvement)  
- Log which assistants are enabled/disabled per user (for support debugging)  
- Log assistant generation failures (for debugging)

---

## 13\. Acceptance criteria

1. **Setup assistant** — Multi-step wizard is functional and guides teachers through creating their first assessment; wizard can be dismissed; completion state is tracked; re-triggerable from settings.  
     
2. **Marking review assistant** — Flags submissions based on marking variance, confidence, outliers, or repeated marks; review queue is accessible and sortable; teacher can view flagged submission in context and adjust marks if desired.  
     
3. **Rubric improvement assistant** — Analyzes rubric and generates 2–5 suggestions for improvement; suggestions are actionable (accept/reject/edit); accepted suggestions update the rubric; suggestions do not auto-apply.  
     
4. **Feedback polish assistant** — Generates improved versions of feedback text; shows original and improved side-by-side; teacher can accept or reject; rejected feedback is unchanged.  
     
5. **Opt-out mechanism** — Global toggle in settings disables all assistants; individual toggles disable specific assistants; dismissed suggestions don't reappear unless re-enabled.  
     
6. **Performance** — Assistant generation completes in \<5s; graceful degradation if generation fails (no error dialog, just "try again later" message); UI is responsive during generation (loading state visible).  
     
7. **Explainability** — All assistant suggestions include a brief explanation of why the suggestion was made; explanations use plain language and avoid jargon.

---

## 14\. QA scenarios

### Happy path

1. New teacher creates first assessment  
2. Setup assistant is offered (non-intrusive modal or prompt)  
3. Teacher clicks "Get help"  
4. Setup wizard guides through subject, assessment type, rubric structure  
5. Teacher completes wizard and assessment is created  
6. Later, teacher marks several submissions  
7. Marking review assistant flags a submission with outlier mark  
8. Teacher clicks "Review flagged submission"  
9. Teacher sees similar submissions and adjusts mark if needed  
10. Teacher exports grades and never sees a false flagging again

### Edge cases

1. New teacher dismisses setup assistant → Teacher can still access it from settings if needed later  
2. Teacher marks 5 students with same mark → Review assistant flags this as potential issue; teacher reviews and confirms if intentional  
3. Teacher clicks "Improve feedback" but AI inference fails → UI shows "Unable to generate improvements right now; try again later"  
4. Teacher disables assistants globally → No suggestions or setup hints appear; teacher can re-enable from settings

### Permission / security checks

1. Teacher can only see assistants and suggestions for their own assessments  
2. Suggestions do not leak information about other teachers' assessments or students  
3. Rubric improvement does not expose student names or grades to suggestion generation  
4. Feedback polish does not include student PII in the improvement request

### Failure / recovery checks

1. Setup assistant times out → User sees error; setup wizard is recoverable from settings  
2. Review queue fails to load → Empty state with "Unable to load. Try refreshing."  
3. Teacher accepts a suggestion that breaks the rubric (e.g. deletes a criterion) → Undo/revert available (or validation prevents invalid changes)  
4. Suggestion text is truncated or malformed → Graceful fallback (show as-is, not a blocking error)

---

## 15\. Open questions

1. **Assistant triggers** — Should setup assistant be opt-in (users must click "Get help") or opt-out (presented automatically)? Opt-in is less intrusive; opt-out ensures visibility.  
     
2. **Multi-turn conversations** — Should assistants support back-and-forth conversation, or just one-shot suggestions? For V1, one-shot is simpler; multi-turn can be added later.  
     
3. **Suggestion caching** — Should we cache suggestions (e.g. rubric improvement suggestions) or regenerate each time? Caching improves performance but may show stale suggestions.  
     
4. **Custom assistant configuration** — Should schools or teachers be able to customize assistant behavior or priorities? Likely out of scope for V1.  
     
5. **Offline assistants** — Are assistants always cloud-based (latency), or can some run locally? For V1, assume cloud-based.  
     
6. **Feedback on suggestions** — Should we collect "is this helpful?" feedback on suggestions? If so, what do we do with it?  
     
7. **Precedence of assistants** — If multiple assistants have suggestions at once, which should surface first? (E.g. setup assistant vs review assistant on first assessment)  
     
8. **Premium assistants** — Could premium assistants be a future monetization path? (E.g. "Premium feedback polish with tone customization") Useful to design for this possibility even if not implementing in V1.

---

## 16\. Final implementation brief

**Objective:** Create optional, non-intrusive AI assistants that help teachers set up assessments, review marking for fairness, improve rubrics, and polish feedback.

**V1 scope:**

- Setup assistant (guided first-assessment workflow)  
- Marking review assistant (flag suspicious submissions)  
- Rubric improvement assistant (suggest rubric refinements)  
- Feedback polish assistant (improve feedback clarity/tone)  
- Contextual help buttons on key pages  
- Opt-out controls (global and per-assistant)

**Technical approach:**

- Use existing AI inference capability (no new models)  
- Store engagement and preferences in database  
- Create reusable suggestion/modal components  
- Graceful degradation if inference fails

**Launch criteria:**

- All 4 assistants functional and tested  
- Opt-out controls working  
- \<5s generation time per assistant  
- Clear explanations on all suggestions  
- Mobile responsive

**Success metrics:**

- Opt-in rate (% of users enabling assistants): target 40%+  
- Setup wizard completion rate: target 80%+  
- Suggestion acceptance rate: target 60%+  
- Time to first successful assessment: should decrease with setup assistant

**Future iterations:**

- Multi-turn conversational assistants  
- Custom assistant configuration per teacher/school  
- Premium assistant tiers (advanced feedback polish, custom rubric generation)  
- Integration with help centre ("Learn more" links from suggestions)  
- Batch operations (improve all feedback at once)

