import type { ChartRow, RunResult } from "../types.js";
import { colors } from "./colors.js";

export function drawComparisonChart(rows: ChartRow[]): string {
  const title = "gpt-5 normal vs priority — ms";
  const taskColWidth = Math.max(8, ...rows.map((r) => r.task.length));
  const header =
    colors.bold(padRight("Task", taskColWidth)) +
    "  " +
    colors.bold("normal") +
    padRight("", 11) +
    colors.bold("priority");
  const sep = "-".repeat(header.length);

  const maxMs = Math.max(
    ...rows.flatMap((r) => [r.gpt5NormalMs, r.gpt5PriorityMs])
  );
  const barWidth = 20;

  const lines = rows.map((r) => {
    const a = bar(r.gpt5NormalMs, maxMs, barWidth);
    const b = bar(r.gpt5PriorityMs, maxMs, barWidth);
    return (
      padRight(r.task, taskColWidth) +
      `  ${fmt(r.gpt5NormalMs)} ${a}  ${fmt(r.gpt5PriorityMs)} ${b}`
    );
  });

  const speedupLines = rows.map((r) => {
    const speed = speedup(r.gpt5NormalMs, r.gpt5PriorityMs);
    const label =
      speed >= 1.0
        ? colors.green(`${speed.toFixed(2)}x faster`)
        : colors.yellow(`${(1 / speed).toFixed(2)}x slower`);
    return `  - ${padRight(r.task + ":", taskColWidth + 1)} ${label}`;
  });

  return [
    colors.bold(title),
    header,
    sep,
    ...lines,
    "",
    colors.bold("Priority speedups (vs normal):"),
    ...speedupLines,
  ].join("\n");
}

export function toChartRows(
  byTask: Record<
    string,
    {
      gpt5Normal?: RunResult;
      gpt5Priority?: RunResult;
      gpt5FastNormal?: RunResult;
      gpt5FastPriority?: RunResult;
    }
  >
): ChartRow[] {
  return Object.entries(byTask).map(([task, pair]) => ({
    task,
    gpt5NormalMs: pair.gpt5Normal?.ms ?? 0,
    gpt5PriorityMs: pair.gpt5Priority?.ms ?? 0,
    gpt5FastNormalMs: pair.gpt5FastNormal?.ms ?? 0,
    gpt5FastPriorityMs: pair.gpt5FastPriority?.ms ?? 0,
  }));
}

function fmt(n: number): string {
  return String(n).padStart(5, " ");
}

function bar(value: number, max: number, width: number): string {
  const len = Math.max(1, Math.round((value / Math.max(1, max)) * width));
  return "█".repeat(len).padEnd(width, " ");
}

function padRight(s: string, n: number): string {
  return s.padEnd(n, " ");
}

function speedup(normalMs: number, priorityMs: number): number {
  if (!normalMs || !priorityMs) return 0;
  return normalMs / priorityMs;
}
