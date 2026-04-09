import type { MarkingPayload } from "@/types/marking";

/**
 * Fills {{placeholders}} in a prompt template with runtime values.
 * Simple string replacement — no template engine needed.
 */
export function assemblePromptFromTemplate(payload: MarkingPayload): string {
  const { strategy, questions, assessmentType, feedbackStructurePrompt } = payload;

  let prompt = strategy.promptTemplate;

  prompt = prompt.replace(/\{\{assessment_type\}\}/g, assessmentType);
  prompt = prompt.replace(
    /\{\{total_questions\}\}/g,
    String(questions.length)
  );
  prompt = prompt.replace(
    /\{\{feedback_structure_prompt\}\}/g,
    feedbackStructurePrompt ?? ""
  );

  // {{question_data}} is not used in the template — question data is sent
  // as a separate JSON text part in the Gemini request. But if a template
  // uses it, fill it in.
  prompt = prompt.replace(
    /\{\{question_data\}\}/g,
    JSON.stringify(questions)
  );

  return prompt;
}
