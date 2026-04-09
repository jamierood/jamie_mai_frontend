import type {
  ActiveStrategyWithDetails,
  QuestionForMarking,
  StrategyGroup,
} from "@/types/marking";
import { StrategyError } from "./strategy-loader";

/**
 * Classifies questions by evaluating routing rules in priority order.
 * Groups questions by strategy for parallel LLM calls.
 *
 * Routing rules are generic property matchers — each key-value pair in the
 * routing_rule JSON must match the question's properties. Special keys:
 * - min_marks: question.marks >= value
 * - max_marks: question.marks <= value
 * - All other keys: exact match against the question property
 *
 * First matching rule wins. Unmatched questions go to the fallback strategy.
 */
export function classifyQuestions(
  questions: QuestionForMarking[],
  strategies: ActiveStrategyWithDetails[]
): StrategyGroup[] {
  const fallback = strategies.find((s) => s.isFallback);
  const nonFallback = strategies.filter((s) => !s.isFallback);

  // Map from routing key to list of questions
  const groups = new Map<string, QuestionForMarking[]>();

  for (const question of questions) {
    let matched = false;

    for (const config of nonFallback) {
      if (matchesRule(question, config.routingRule)) {
        const existing = groups.get(config.routingKey) ?? [];
        existing.push(question);
        groups.set(config.routingKey, existing);
        matched = true;
        break; // first match wins
      }
    }

    if (!matched) {
      if (!fallback) {
        throw new StrategyError(
          "NO_ACTIVE_STRATEGY",
          `No matching strategy and no fallback for question ${question.questionNumber}`
        );
      }
      const existing = groups.get(fallback.routingKey) ?? [];
      existing.push(question);
      groups.set(fallback.routingKey, existing);
    }
  }

  // Convert to StrategyGroup array, excluding empty groups
  const result: StrategyGroup[] = [];

  for (const config of strategies) {
    const groupQuestions = groups.get(config.routingKey);
    if (groupQuestions && groupQuestions.length > 0) {
      result.push({
        strategy: config.strategy,
        questions: groupQuestions,
      });
    }
  }

  return result;
}

/**
 * Evaluates whether a question matches a routing rule.
 * An empty rule `{}` matches nothing (unless the strategy is flagged as fallback).
 */
function matchesRule(
  question: QuestionForMarking,
  rule: Record<string, unknown>
): boolean {
  const entries = Object.entries(rule);
  if (entries.length === 0) return false; // empty rule doesn't match

  for (const [key, value] of entries) {
    if (key === "min_marks") {
      if (question.marks < (value as number)) return false;
    } else if (key === "max_marks") {
      if (question.marks > (value as number)) return false;
    } else {
      // Generic property match
      const questionValue = getQuestionProperty(question, key);
      if (questionValue !== value) return false;
    }
  }

  return true;
}

function getQuestionProperty(
  question: QuestionForMarking,
  key: string
): unknown {
  const propertyMap: Record<string, unknown> = {
    question_category: question.questionCategory,
    question_subtype: question.questionSubtype,
    question_type: question.questionType,
    marks: question.marks,
  };
  return propertyMap[key];
}
