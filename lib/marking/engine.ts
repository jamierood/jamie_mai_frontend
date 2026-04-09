import type { MarkingPayload, MarkingResponse } from "@/types/marking";

/**
 * Abstract marking engine interface.
 * V1: GeminiMarkingEngine only.
 * Future: OpenAIMarkingEngine, ClaudeMarkingEngine.
 */
export interface MarkingEngine {
  mark(payload: MarkingPayload): Promise<MarkingResponse>;
}
