import { spawnSync } from "node:child_process";
import path from "node:path";
import { describe, expect, it } from "vitest";

describe("catalog spec gate", () => {
  it("passes when implementation matches spec/index.d.ts", () => {
    const repoRoot = path.resolve(import.meta.dirname, "..");
    const res = spawnSync(process.execPath, [path.join(repoRoot, "scripts", "check-spec.mjs")], {
      cwd: repoRoot,
      encoding: "utf8",
    });
    expect(res.status, res.stderr || res.stdout).toBe(0);
    expect(res.stdout).toContain("Spec gate passed");
  });
});
