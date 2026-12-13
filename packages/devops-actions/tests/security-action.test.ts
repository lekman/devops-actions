/**
 * Copyright (c) Tobias Lekman. All rights reserved.
 */

import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * The security action can skip Semgrep, so a caller's CI can leave it out
 * for a pull request that touches no code. Gitleaks runs either way.
 */
const action = Bun.YAML.parse(
  readFileSync(
    join(import.meta.dirname, "../../../.github/actions/security/action.yml"),
    "utf8",
  ),
) as {
  inputs: Record<string, { default?: string }>;
  runs: { steps: { name?: string; if?: string }[] };
};

describe("the semgrep input", () => {
  it("defaults to running Semgrep", () => {
    expect(action.inputs.semgrep?.default).toBe("true");
  });

  it("gates the Semgrep steps and nothing else", () => {
    const gated = action.runs.steps
      .filter((step) => step.if === "inputs.semgrep != 'false'")
      .map((step) => step.name);
    expect(gated).toEqual(["Install Semgrep", "Run Semgrep"]);
    const gitleaks = action.runs.steps.find(
      (step) => step.name === "Run Gitleaks",
    );
    expect(gitleaks?.if).toBeUndefined();
  });
});
