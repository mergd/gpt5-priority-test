import { createClient, priorityTier } from "../openai.js";
import type { BenchmarkTask, RunResult } from "../types.js";

export const websearchTask: BenchmarkTask = {
  id: "websearch",
  label: "Web search (hosted tool)",
  async run({ model, priority }): Promise<RunResult> {
    const client = createClient();
    const start = Date.now();
    const response = await client.responses.create({
      model,
      input:
        "Summarize the most recent notable AI industry news in 3 bullets and include cited links.",
      tools: [{ type: "web_search" }],
      service_tier: priorityTier(priority),
    } as any);
    const end = Date.now();
    return {
      model,
      taskId: "websearch",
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

export default websearchTask;
