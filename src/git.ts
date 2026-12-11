import { execSync } from "node:child_process";

export function isGitRepo(): boolean {
  try {
    execSync("git rev-parse --is-inside-work-tree", { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

export function stagedDiff(): string {
  try {
    return execSync("git diff --cached", { encoding: "utf8", maxBuffer: 10 * 1024 * 1024 });
  } catch {
    return "";
  }
}

export function stagedFiles(): string[] {
  try {
    const out = execSync("git diff --cached --name-only", { encoding: "utf8" });
    return out.trim().split("\n").filter(Boolean);
  } catch {
    return [];
  }
}

export function commit(message: string): void {
  execSync(`git commit -m ${JSON.stringify(message)}`, { stdio: "inherit" });
}

export function hasStagedChanges(): boolean {
  return stagedFiles().length > 0;
}