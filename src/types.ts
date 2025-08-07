export type BenchmarkTaskId =
  | "plain"
  | "tools"
  | "websearch"
  | "cot"
  | "multimodal";

export interface BenchmarkTask {
  id: BenchmarkTaskId;
  label: string;
  run: (args: { model: string; priority?: boolean }) => Promise<RunResult>;
}

export interface RunResult {
  model: string;
  taskId: BenchmarkTaskId;
  ms: number;
  outputPreview: string;
  priority?: boolean;
  tokens?: {
    total?: number | null;
    prompt?: number | null;
    completion?: number | null;
  };
}

export interface ChartRow {
  task: string;
  gpt5NormalMs: number;
  gpt5PriorityMs: number;
}
