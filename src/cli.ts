#!/usr/bin/env tsx
import { tasks } from "./tasks/index.js";
import type { RunResult } from "./types.js";
import { drawComparisonChart, toChartRows } from "./util/format.js";
import { colors } from "./util/colors.js";

const MODELS = {
  gpt5: "gpt-5",
};

async function runSafe(
  task: (args: { model: string; priority?: boolean }) => Promise<RunResult>,
  args: { model: string; priority?: boolean }
) {
  try {
    const r = await task(args);
    r.priority = !!args.priority;
    return r;
  } catch (err: any) {
    const model = args.model;
    const priolabel = args.priority ? "priority" : "normal";
    const msg = err?.error?.message || err?.message || String(err);
    process.stdout.write(`error (${model} ${priolabel}): ${msg}`);
    return {
      model,
      taskId: "plain",
      ms: 0,
      outputPreview: "",
      priority: !!args.priority,
    } as RunResult;
  }
}

async function runAll(): Promise<RunResult[]> {
  const results: RunResult[] = [];

  for (const task of tasks) {
    const label = task.label;
    // gpt-5 normal
    process.stdout.write(`\n› ${label} — gpt-5 (normal)... `);
    const g5n = await runSafe(task.run, {
      model: MODELS.gpt5,
      priority: false,
    });
    process.stdout.write(`${g5n.ms}ms`);

    // gpt-5 priority
    process.stdout.write(`\n  ${label} — gpt-5 (priority)... `);
    const g5p = await runSafe(task.run, { model: MODELS.gpt5, priority: true });
    process.stdout.write(`${g5p.ms}ms`);

    results.push(g5n, g5p);
  }

  const grouped: Record<
    string,
    { gpt5Normal?: RunResult; gpt5Priority?: RunResult }
  > = {};
  for (const r of results) {
    const task = tasks.find((t) => t.id === r.taskId)!;
    const key = task.label;
    if (!grouped[key]) grouped[key] = {} as any;
    if (!r.priority) grouped[key].gpt5Normal = r;
    else grouped[key].gpt5Priority = r;
  }

  const chart = drawComparisonChart(toChartRows(grouped));
  console.log("\n\n" + chart + "\n");

  return results;
}

function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function stddev(values: number[]): number {
  if (values.length <= 1) return 0;
  const m = mean(values);
  const variance = mean(values.map((v) => (v - m) * (v - m)));
  return Math.sqrt(variance);
}

function padRight(s: string, n: number): string {
  return s.padEnd(n, " ");
}

function padLeft(s: string, n: number): string {
  return s.padStart(n, " ");
}

function drawVarianceSummary(runs: RunResult[][]) {
  // Build per-task, per-priority arrays of ms across runs
  const byTaskLabel: Record<string, { normal: number[]; priority: number[] }> =
    {};
  for (const run of runs) {
    for (const r of run) {
      const label = tasks.find((t) => t.id === r.taskId)!.label;
      if (!byTaskLabel[label])
        byTaskLabel[label] = { normal: [], priority: [] };
      if (r.priority) byTaskLabel[label].priority.push(r.ms);
      else byTaskLabel[label].normal.push(r.ms);
    }
  }

  const taskColWidth = Math.max(
    8,
    ...Object.keys(byTaskLabel).map((s) => s.length)
  );
  const header =
    colors.bold(padRight("Task", taskColWidth)) +
    "  " +
    colors.bold("normal mean±sd (cv%)") +
    padRight("", 4) +
    colors.bold("priority mean±sd (cv%)");
  const sep = "-".repeat(header.length);

  const lines = Object.entries(byTaskLabel).map(
    ([taskLabel, { normal, priority }]) => {
      const nm = mean(normal);
      const ns = stddev(normal);
      const nc = nm ? (ns / nm) * 100 : 0;
      const pm = mean(priority);
      const ps = stddev(priority);
      const pc = pm ? (ps / pm) * 100 : 0;

      const left = `${padLeft(String(Math.round(nm)), 5)}±${padLeft(
        String(Math.round(ns)),
        4
      )} (${nc.toFixed(1)}%)`;
      const right = `${padLeft(String(Math.round(pm)), 5)}±${padLeft(
        String(Math.round(ps)),
        4
      )} (${pc.toFixed(1)}%)`;

      return (
        padRight(taskLabel, taskColWidth) +
        "  " +
        left +
        padRight("", 6) +
        right
      );
    }
  );

  console.log(colors.bold("Run-to-run variance across 3 runs (ms):"));
  console.log(header);
  console.log(sep);
  for (const line of lines) console.log(line);
  console.log("");
}

async function main() {
  console.log("gpt-5-bench starting… (normal + priority)\n");
  const runs: RunResult[][] = [];
  const NUM_RUNS = 3;
  for (let i = 1; i <= NUM_RUNS; i++) {
    console.log(colors.gray(`\n—— Run ${i}/${NUM_RUNS} ——`));
    const res = await runAll();
    runs.push(res);
  }
  drawVarianceSummary(runs);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
