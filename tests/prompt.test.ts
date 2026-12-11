import { describe, it, expect } from "vitest";
import { buildUserPrompt } from "../src/prompt.js";

describe("prompt", () => {
  it("includes files and diff", () => {
    const out = buildUserPrompt("diff --git ...", ["src/a.ts", "src/b.ts"]);
    expect(out).toContain("src/a.ts");
    expect(out).toContain("diff --git");
  });

  it("truncates long diff", () => {
    const long = "x".repeat(20000);
    const out = buildUserPrompt(long, ["a.ts"]);
    expect(out.length).toBeLessThan(13000);
    expect(out).toContain("truncated");
  });
});