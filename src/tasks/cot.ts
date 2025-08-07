import {
  createClient,
  priorityTier,
  DEFAULT_TIMEOUT_MS,
  withTimeout,
} from "../openai.js";
import type { BenchmarkTask, RunResult } from "../types.js";

const prompt = `You are a careful quantitative analyst. Work out the solution internally with detailed reasoning, but only output the final result and a one-sentence justification.

Problem: Consider the recurrence a_1 = 3 and for n ≥ 2, a_n = 1.12 * a_{n-1} + 7. Let S_k = a_1 + a_2 + ... + a_k. Compute S_50 rounded to the nearest integer. Additionally, assume that at every 10th term (n = 10, 20, 30, 40, 50), there is a shock that reduces a_n by 8% after applying the recurrence. Incorporate these shocks into the total.`;

export const cotTask: BenchmarkTask = {
  id: "cot",
  label: "Reasoning (CoT-light)",
  async run({ model, priority }): Promise<RunResult> {
    const client = createClient();
    const start = Date.now();
    const response = await withTimeout(
      client.responses.create({
        model,
        input: prompt,
        reasoning: {},
        service_tier: priorityTier(priority),
      } as any),
      DEFAULT_TIMEOUT_MS
    );
    const end = Date.now();
    return {
      model,
      taskId: "cot",
      ms: Math.round(end - start),
      outputPreview: (response.output_text ?? "").slice(0, 140),
      tokens: {
        total: response.usage?.total_tokens ?? null,
        prompt: (response.usage as any)?.input_tokens ?? null,
        completion: (response.usage as any)?.output_tokens ?? null,
      },
    };
  },
};

export default cotTask;
