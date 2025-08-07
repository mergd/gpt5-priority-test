import {
  createClient,
  priorityTier,
  DEFAULT_TIMEOUT_MS,
  withTimeout,
} from "../openai.js";
import type { BenchmarkTask, RunResult } from "../types.js";

export const plainTask: BenchmarkTask = {
  id: "plain",
  label: "Plain prompt",
  async run({ model, priority }): Promise<RunResult> {
    const client = createClient();
    const start = Date.now();
    const response = await withTimeout(
      client.responses.create({
        model,
        input:
          "In one paragraph, explain the concept of idempotency in APIs with a concise example.",
        service_tier: priorityTier(priority),
      } as any),
      DEFAULT_TIMEOUT_MS
    );
    const end = Date.now();
    const outputText = response.output_text ?? "";
    return {
      model,
      taskId: "plain",
      ms: Math.round(end - start),
      outputPreview: outputText.slice(0, 140),
      tokens: {
        total: response.usage?.total_tokens ?? null,
        prompt: (response.usage as any)?.input_tokens ?? null,
        completion: (response.usage as any)?.output_tokens ?? null,
      },
    };
  },
};

export default plainTask;
