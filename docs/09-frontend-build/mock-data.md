# Mock Data Specification

All mock data lives in `/src/mock`. Components receive data via props — they do not import mock files directly.

---

## Teacher / user

```
name: "Sarah Mitchell"
email: "s.mitchell@oakfield.academy"
role: "Teacher"
avatar: null (use initials "SM")
```

---

## Assessments

```
assessments:
  - id: "assess-001"
    title: "GCSE Geography — Coastal Landscapes"
    subject: "Geography"
    level: "GCSE"
    questionCount: 6
    totalMarks: 40

  - id: "assess-002"
    title: "GCSE Geography — Urban Issues"
    subject: "Geography"
    level: "GCSE"
    questionCount: 5
    totalMarks: 35
```

---

## Submissions

Four submissions. Home mini table shows the 3 most recent (by `created`).

```
submissions:
  - id: "sub-001"
    student: "Emma Richardson"
    assessment: "GCSE Geography — Coastal Landscapes"
    assessmentId: "assess-001"
    created: "2026-04-08T14:32:00Z"
    mark: "32/40"
    percentage: 80
    progress: "Ready to review"
    status: "complete"

  - id: "sub-002"
    student: "James Okoye"
    assessment: "GCSE Geography — Coastal Landscapes"
    assessmentId: "assess-001"
    created: "2026-04-08T15:10:00Z"
    mark: "27/40"
    percentage: 68
    progress: "Ready to review"
    status: "complete"

  - id: "sub-003"
    student: "Aisha Begum"
    assessment: "GCSE Geography — Urban Issues"
    assessmentId: "assess-002"
    created: "2026-04-09T09:05:00Z"
    mark: null
    percentage: null
    progress: "Marking"
    status: "processing"

  - id: "sub-004"
    student: "Liam Carter"
    assessment: "GCSE Geography — Coastal Landscapes"
    assessmentId: "assess-001"
    created: "2026-04-09T08:45:00Z"
    mark: null
    percentage: null
    progress: "Failed"
    status: "failed"
    failureReason: "Submission file could not be read. The uploaded PDF may be image-only or corrupted."
    failureSuggestion: "Try re-uploading the file. If the issue persists, check that the PDF contains selectable text."
```

---

## Progress stage copy

Used in the submissions table and processing UI.

| Stage | Label | Description (internal) |
|---|---|---|
| uploading | Uploading | File is being uploaded |
| preparing | Preparing | Submission is being parsed and structured |
| marking | Marking | AI is generating marks and feedback |
| complete | Ready to review | Marking is complete, ready for teacher review |
| failed | Failed | Processing did not complete |

---

## Mark Details payload (sub-001: Emma Richardson)

Full structured payload for the Mark Details screen.

```
markDetails:
  submissionId: "sub-001"
  student: "Emma Richardson"
  assessment: "GCSE Geography — Coastal Landscapes"
  assessmentId: "assess-001"
  totalMark: "32/40"
  totalPercentage: 80
  overallConfidence: "high"
  overallConfidenceNote: "Strong alignment between student answers and mark scheme criteria across most questions."

  sections:
    - id: "s1"
      title: "Section A — Physical Processes"
      sectionMark: "18/22"
      sectionConfidence: "high"
      questions:
        - id: "q1.1"
          number: "1.1"
          questionText: "Define the term 'erosion' and name two types of coastal erosion."
          studentAnswerText: "Erosion is the wearing away of rock and soil by natural forces. Two types of coastal erosion are hydraulic action, where waves force air into cracks in the rock, and abrasion, where rocks carried by waves scrape against the cliff face."
          studentAnswerPdf: "/assets/images/mock-submissions/sub-001-q1.1.pdf"
          mark: "4/4"
          confidence: "high"
          confidenceNote: "Clear, accurate definitions matching mark scheme."
          feedback:
            strengths:
              - "Accurate definition of erosion with correct geographical terminology."
              - "Both erosion types are correctly named and clearly explained."
            improvements:
              - "Could include a brief real-world example to strengthen the response."
          rationale: "Full marks awarded. The definition is precise and both erosion types (hydraulic action, abrasion) are correctly identified with accurate descriptions. Mark scheme requires definition + two named types with brief explanation."

        - id: "q1.2"
          number: "1.2"
          questionText: "Explain how longshore drift transports material along the coastline. You may use a diagram."
          studentAnswerText: "Longshore drift is the movement of sediment along a coast. Waves approach the shore at an angle because of the prevailing wind direction. The swash carries material up the beach at this angle. The backwash then drags material straight back down the beach due to gravity. This zigzag movement means material is gradually transported along the coastline in the direction of the prevailing wind."
          studentAnswerPdf: "/assets/images/mock-submissions/sub-001-q1.2.pdf"
          mark: "5/6"
          confidence: "high"
          confidenceNote: "Strong explanation, minor omission noted."
          feedback:
            strengths:
              - "Clear step-by-step explanation of the longshore drift process."
              - "Correct use of geographical terms: swash, backwash, prevailing wind."
              - "Zigzag movement is well described."
            improvements:
              - "No diagram included — a labelled diagram would have secured the final mark."
              - "Could mention the role of groynes or other human interventions as context."
          rationale: "5 of 6 marks. Explanation is accurate and well-structured. The missing mark is for the diagram, which the question explicitly invited. Mark scheme awards 1 mark specifically for a clear labelled diagram."

        - id: "q1.3"
          number: "1.3"
          questionText: "Describe the formation of a headland and bay. Include reference to rock type."
          studentAnswerText: "Headlands and bays form because of differential erosion. Where there are alternating bands of hard and soft rock along the coast, the softer rock is eroded more quickly by wave action, forming bays. The harder, more resistant rock is left jutting out into the sea as headlands. Over time this contrast becomes more pronounced as the bays are further eroded while the headlands remain."
          studentAnswerPdf: "/assets/images/mock-submissions/sub-001-q1.3.pdf"
          mark: "5/6"
          confidence: "medium"
          confidenceNote: "Good answer but rock type specificity is borderline against mark scheme."
          feedback:
            strengths:
              - "Correct explanation of differential erosion as the driving process."
              - "Clear contrast between hard and soft rock behaviour."
              - "Logical sequence of formation described."
            improvements:
              - "Should name specific rock types (e.g., chalk, clay, granite) rather than just 'hard' and 'soft'."
              - "Could reference a real UK example such as the Dorset coastline."
          rationale: "5 of 6 marks. The process is well explained, but the mark scheme expects at least one named rock type example. 'Hard and soft rock' alone is borderline — one specific example (e.g., chalk vs clay) would have secured full marks."

        - id: "q1.4"
          number: "1.4"
          questionText: "Using a named example, explain how coastal management strategies have been used to protect an area from erosion."
          studentAnswerText: "In Holderness on the East Yorkshire coast, several coastal management strategies have been used. Hard engineering approaches include sea walls at Bridlington and Hornsea, which reflect wave energy to protect the towns behind them. Rock armour has been placed at Mappleton to absorb wave energy. However, these defences have caused problems further down the coast because they interrupt sediment movement, leading to increased erosion at places like Cowden. Some areas have used managed retreat, where the coast is allowed to erode naturally. This is cheaper but means losing farmland."
          studentAnswerPdf: "/assets/images/mock-submissions/sub-001-q1.4.pdf"
          mark: "4/6"
          confidence: "medium"
          confidenceNote: "Strong case study knowledge, but evaluation depth may be slightly generous."
          feedback:
            strengths:
              - "Excellent use of a named case study with specific locations."
              - "Multiple strategies discussed with clear explanations."
              - "Mentions knock-on effects of hard engineering — shows evaluation skills."
            improvements:
              - "Evaluation could be more balanced — soft engineering and managed retreat deserve more depth."
              - "Could discuss costs vs benefits more explicitly."
              - "A brief conclusion weighing the overall effectiveness would strengthen the response."
          rationale: "4 of 6 marks. Strong case study use with specific place names and strategies. Mark scheme awards up to 4 for description and 2 for evaluation. The evaluation of hard engineering impacts is good, but soft engineering and overall cost-benefit analysis are underdeveloped for full evaluation marks."

    - id: "s2"
      title: "Section B — Human Interaction"
      sectionMark: "14/18"
      sectionConfidence: "high"
      questions:
        - id: "q2.1"
          number: "2.1"
          questionText: "Describe two ways in which tourism can benefit a coastal area economically."
          studentAnswerText: "Tourism can benefit a coastal area by creating jobs. Hotels, restaurants, and shops all need workers, which reduces unemployment in the area. Tourism also brings money into the local economy because visitors spend on accommodation, food, and activities. This can help fund improvements to infrastructure like roads and public transport."
          studentAnswerPdf: "/assets/images/mock-submissions/sub-001-q2.1.pdf"
          mark: "4/4"
          confidence: "high"
          confidenceNote: "Clear, well-supported answer."
          feedback:
            strengths:
              - "Two distinct economic benefits clearly identified: employment and income."
              - "Good use of specific examples (hotels, restaurants, shops)."
              - "Links tourism spending to infrastructure improvements."
            improvements:
              - "Could include the concept of the multiplier effect for a more sophisticated response."
          rationale: "Full marks. Two clear economic benefits with supporting detail. Mark scheme requires two named benefits with brief explanation for each."

        - id: "q2.2"
          number: "2.2"
          questionText: "Evaluate the effectiveness of one coastal management strategy you have studied."
          studentAnswerText: "Sea walls are a hard engineering strategy used in many coastal areas. They are effective because they reflect wave energy away from the coast and protect buildings and infrastructure behind them. They have a long lifespan of around 30-50 years. However, they are very expensive to build and maintain, costing around £6,000 per metre. They can also be visually unattractive and may cause wave scouring at their base, eventually undermining them. Despite these drawbacks, sea walls remain widely used in high-value areas where the cost of protection is justified."
          studentAnswerPdf: "/assets/images/mock-submissions/sub-001-q2.2.pdf"
          mark: "5/8"
          confidence: "medium"
          confidenceNote: "Reasonable evaluation but depth vs mark scheme expectations is borderline."
          feedback:
            strengths:
              - "Clear identification and description of strategy."
              - "Includes specific cost figures which shows good case study preparation."
              - "Balanced consideration of advantages and disadvantages."
            improvements:
              - "Needs a named example of where sea walls have been used."
              - "Evaluation would benefit from comparison with an alternative strategy."
              - "Conclusion is present but could be more developed — what makes sea walls 'worth it' in specific contexts?"
          rationale: "5 of 8 marks. Solid knowledge of sea walls with good factual detail. The evaluation is present but lacks a specific named location (mark scheme expects this for full marks) and the comparative dimension is missing. A stronger conclusion with explicit reference to trade-offs would improve the evaluation quality."

        - id: "q2.3"
          number: "2.3"
          questionText: "Explain why some communities choose managed retreat over hard engineering."
          studentAnswerText: "Managed retreat means allowing the sea to flood inland rather than building expensive defences. Some communities choose this because hard engineering is too expensive for low-value land. In areas with few buildings or people, it doesn't make economic sense to spend millions on sea walls. Managed retreat also creates new habitats like salt marshes, which can support wildlife and act as natural flood defences. It is considered more sustainable in the long term because it works with natural processes rather than against them."
          studentAnswerPdf: "/assets/images/mock-submissions/sub-001-q2.3.pdf"
          mark: "5/6"
          confidence: "high"
          confidenceNote: "Well-structured answer with clear reasoning."
          feedback:
            strengths:
              - "Clear definition of managed retreat."
              - "Strong economic reasoning — links cost to land value effectively."
              - "Good understanding of environmental benefits (salt marshes, natural flood defence)."
              - "Mentions sustainability as a long-term factor."
            improvements:
              - "Could name a specific example of managed retreat (e.g., Medmerry, West Sussex)."
              - "Could acknowledge the social costs — displacement, loss of homes and community."
          rationale: "5 of 6 marks. Well-reasoned answer covering economic, environmental, and sustainability factors. Missing mark is for a specific named example, which the mark scheme expects for full marks at this level."
```

---

## PDF / image placeholders

For student answer PDF views, reference these placeholder paths. Actual placeholder files don't exist yet — the frontend should handle missing files gracefully (show a "PDF not available" message or skeleton).

```
/assets/images/mock-submissions/sub-001-q1.1.pdf
/assets/images/mock-submissions/sub-001-q1.2.pdf
/assets/images/mock-submissions/sub-001-q1.3.pdf
/assets/images/mock-submissions/sub-001-q1.4.pdf
/assets/images/mock-submissions/sub-001-q2.1.pdf
/assets/images/mock-submissions/sub-001-q2.2.pdf
/assets/images/mock-submissions/sub-001-q2.3.pdf
```

---

## Confidence states

Used in badges and summaries across Mark Details and the right-hand rail.

| State | Label | Colour intent | Hover/reveal text pattern |
|---|---|---|---|
| high | High confidence | Green/positive | "Strong alignment between answer and mark scheme." |
| medium | Review suggested | Amber/neutral | "Some criteria are borderline. Teacher review recommended." |
| low | Needs review | Red/attention | "Significant uncertainty. Manual review strongly recommended." |

---

## Assistant suggested prompts

Page-aware prompts for the assistant UI.

### Home

- "What should I review first?"
- "Show my recent activity"

### Submissions

- "Which submissions need attention?"
- "Show failed submissions"

### Mark Details

- "Explain this mark"
- "Show issues with this submission"
- "Help me prepare feedback"
- "Summarise strengths and weaknesses"
