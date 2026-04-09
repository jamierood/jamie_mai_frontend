import { loadActiveStrategyConfig } from "@/lib/supabase/queries";
import type { ActiveStrategyWithDetails, StrategySnapshot } from "@/types/marking";
import type { CalibrationConfig } from "@/types/database";

/**
 * Loads active strategy config from the database, joined with strategy details.
 * Returns sorted by priority ascending. Called once at the start of each marking job.
 */
export async function loadStrategies(): Promise<ActiveStrategyWithDetails[]> {
  const rows = await loadActiveStrategyConfig();

  if (!rows || rows.length === 0) {
    throw new StrategyError(
      "NO_ACTIVE_STRATEGY",
      "No active strategy configuration found"
    );
  }

  return rows.map((row) => {
    const ms = row.marking_strategies as unknown as Record<string, unknown> | null;
    if (!ms) {
      throw new StrategyError(
        "NO_ACTIVE_STRATEGY",
        `Strategy not found for routing key: ${row.routing_key}`
      );
    }

    const strategy: StrategySnapshot = {
      strategyId: ms.id as string,
      name: ms.name as string,
      routingKey: ms.routing_key as string,
      promptTemplate: ms.prompt_template as string,
      responseSchema: ms.response_schema as object,
      modelId: ms.model_id as string,
      thinkingBudget: ms.thinking_budget as number,
      calibration: (ms.calibration as CalibrationConfig) ?? null,
    };

    return {
      routingKey: row.routing_key,
      strategyId: row.strategy_id,
      priority: row.priority,
      routingRule: row.routing_rule as Record<string, unknown>,
      isFallback: row.is_fallback,
      strategy,
    };
  });
}

/**
 * Creates a snapshot of the full strategy config for storing in marking_jobs.strategy_snapshot.
 */
export function snapshotStrategies(
  strategies: ActiveStrategyWithDetails[]
): object {
  return strategies.map((s) => ({
    routingKey: s.routingKey,
    priority: s.priority,
    routingRule: s.routingRule,
    isFallback: s.isFallback,
    strategy: s.strategy,
  }));
}

export class StrategyError extends Error {
  constructor(
    public code: string,
    message: string
  ) {
    super(message);
    this.name = "StrategyError";
  }
}
