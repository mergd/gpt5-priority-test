import "dotenv/config";
import OpenAI from "openai";

export function createClient(): OpenAI {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    throw new Error(
      "OPENAI_API_KEY not set. Use `load_env_vars .env` in fish."
    );
  }
  return new OpenAI({ apiKey: key });
}

export function priorityTier(priority?: boolean): "priority" | undefined {
  return priority ? "priority" : undefined;
}

export const DEFAULT_TIMEOUT_MS = 120000; // 2 minutes per call safeguard

export function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(`timeout after ${ms}ms`)), ms);
    promise.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (e) => {
        clearTimeout(t);
        reject(e);
      }
    );
  });
}
