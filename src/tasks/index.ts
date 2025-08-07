import type { BenchmarkTask } from "../types.js";
import { plainTask } from "./plain.js";
import { toolsTask } from "./tools.js";
// import { cotTask } from "./cot.js"; // excluded to avoid timeouts
import { multimodalTask } from "./multimodal.js";

export const tasks: BenchmarkTask[] = [
  toolsTask,
  plainTask,
  // websearchTask, // excluded to avoid intermittent timeouts / long runs
  // cotTask, // excluded to avoid timeouts
  multimodalTask,
];
