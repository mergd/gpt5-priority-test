import { createClient, priorityTier, DEFAULT_TIMEOUT_MS, withTimeout } from "../openai.js";
import type { BenchmarkTask, RunResult } from "../types.js";

// This simulates an iterative tool loop using Responses API stateless pattern
// The model will request a function call; we immediately return the output, then ask for the final answer.

type FunctionCallItem = {
  type: "function_call";
  id?: string;
  call_id: string;
  name: string;
  arguments: string;
  status?: string;
};

export const toolsTask: BenchmarkTask = {
  id: "tools",
  label: "Tool-call workflow (multi-call)",
  async run({ model, priority }): Promise<RunResult> {
    const client = createClient();
    const start = Date.now();

    // Step 1: Ask model to use a function that adds two numbers, then produce the sum
    const tools = [
      {
        type: "function" as const,
        name: "add_numbers",
        description: "Add two numbers and return the numeric sum",
        parameters: {
          type: "object",
          properties: {
            a: { type: "number" },
            b: { type: "number" },
          },
          required: ["a", "b"],
          additionalProperties: false,
        },
        strict: true,
      },
    ];

    const resp1 = await withTimeout(
      client.responses.create({
      model,
      input: [
        {
          role: "user" as const,
          content: [
            {
              type: "input_text" as const,
              text: "Use the tools to sum (12345 + 67890), then multiply the result by 3, then subtract 42. Return only the final number.",
            },
          ],
        },
      ],
      tools,
      tool_choice: "auto",
      service_tier: priorityTier(priority),
      } as any),
      DEFAULT_TIMEOUT_MS
    );

    const functionCalls = resp1.output.filter(
      (o: any) => o.type === "function_call"
    ) as FunctionCallItem[];

    let sum = 0;
    if (functionCalls.length > 0) {
      const call = functionCalls[0];
      try {
        const args = JSON.parse(call.arguments || "{}");
        sum = Number(args.a) + Number(args.b);
      } catch {
        sum = 0;
      }

      // Step 2: Return first tool output, prompt model to call again with multiply
      const resp2 = await withTimeout(
        client.responses.create({
        model,
        input: [
          { role: "user", content: [{ type: "input_text", text: "Proceed to next step." }] },
          {
            type: "function_call",
            call_id: call.call_id,
            name: call.name,
            arguments: call.arguments,
          },
          {
            type: "function_call_output",
            call_id: call.call_id,
            output: String(sum),
          },
        ],
        tools,
        service_tier: priorityTier(priority),
        } as any),
        DEFAULT_TIMEOUT_MS
      );

      // If model requested another function, handle multiply then subtract
      const fc2 = (resp2.output.filter((o: any) => o.type === "function_call") as FunctionCallItem[])[0];
      let finalVal = sum;
      if (fc2) {
        try {
          const a2 = JSON.parse(fc2.arguments || "{}");
          if (typeof a2.a === "number" && typeof a2.b === "number") {
            finalVal = Number(a2.a) + Number(a2.b);
          } else if (typeof a2.a === "number" && typeof a2.multiplier === "number") {
            finalVal = Number(a2.a) * Number(a2.multiplier);
          }
        } catch {}

        finalVal = finalVal * 3 - 42;

        const resp3 = await withTimeout(
          client.responses.create({
          model,
          input: [
            {
              role: "user",
              content: [{ type: "input_text", text: "Finalize result." }],
            },
            {
              type: "function_call",
              call_id: fc2.call_id,
              name: fc2.name,
              arguments: fc2.arguments,
            },
            {
              type: "function_call_output",
              call_id: fc2.call_id,
              output: String(finalVal),
            },
          ],
          tools,
          service_tier: priorityTier(priority),
          } as any),
          DEFAULT_TIMEOUT_MS
        );

        const end = Date.now();
        return {
          model,
          taskId: "tools",
          ms: Math.round(end - start),
          outputPreview: (resp3.output_text ?? "").slice(0, 140),
          tokens: {
            total: resp3.usage?.total_tokens ?? null,
            prompt: (resp3.usage as any)?.input_tokens ?? null,
            completion: (resp3.usage as any)?.output_tokens ?? null,
          },
        };
      }

      const end = Date.now();
      return {
        model,
        taskId: "tools",
        ms: Math.round(end - start),
        outputPreview: (resp2.output_text ?? "").slice(0, 140),
        tokens: {
          total: resp2.usage?.total_tokens ?? null,
          prompt: (resp2.usage as any)?.input_tokens ?? null,
          completion: (resp2.usage as any)?.output_tokens ?? null,
        },
      };
    }

    const end = Date.now();
    return {
      model,
      taskId: "tools",
      ms: Math.round(end - start),
      outputPreview: resp1.output_text?.slice(0, 140) ?? "",
      tokens: {
        total: resp1.usage?.total_tokens ?? null,
        prompt: (resp1.usage as any)?.input_tokens ?? null,
        completion: (resp1.usage as any)?.output_tokens ?? null,
      },
    };
  },
};

export default toolsTask;
