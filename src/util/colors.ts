const RESET = "\x1b[0m";
const BOLD = "\x1b[1m";
const DIM = "\x1b[2m";
const RED = "\x1b[31m";
const GREEN = "\x1b[32m";
const YELLOW = "\x1b[33m";
const GRAY = "\x1b[90m";

export const colors = {
  bold: (s: string) => BOLD + s + RESET,
  dim: (s: string) => DIM + s + RESET,
  red: (s: string) => RED + s + RESET,
  green: (s: string) => GREEN + s + RESET,
  yellow: (s: string) => YELLOW + s + RESET,
  gray: (s: string) => GRAY + s + RESET,
};
