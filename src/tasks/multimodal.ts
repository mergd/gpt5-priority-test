import { createClient, priorityTier, DEFAULT_TIMEOUT_MS, withTimeout } from "../openai.js";
import type { BenchmarkTask, RunResult } from "../types.js";

// Simple multimodal: image caption and short interpretation

export const multimodalTask: BenchmarkTask = {
  id: "multimodal",
  label: "Multimodal (image + text)",
  async run({ model, priority }): Promise<RunResult> {
    const client = createClient();
    const start = Date.now();
    const response = await withTimeout(
      client.responses.create({
      model,
      input: [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: "Describe this image in one sentence and infer the likely setting.",
            },
            {
              type: "input_image",
              image_url:
                "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9a/Gull_portrait_ca_usa.jpg/640px-Gull_portrait_ca_usa.jpg",
            },
          ],
        },
      ],
      service_tier: priorityTier(priority),
    } as any),
      DEFAULT_TIMEOUT_MS
    );
    const end = Date.now();
    return {
      model,
      taskId: "multimodal",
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

export default multimodalTask;
