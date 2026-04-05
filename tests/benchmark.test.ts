import { describe, expect, test } from "vitest";
import { runBenchmark } from "../src/runBenchmark.js";

describe("benchmark harness", () => {
  test("returns a 2x2 matrix per task", () => {
    const results = runBenchmark();
    expect(results).toHaveLength(8);
    expect(results.some((result) => result.variant === "department-based")).toBe(true);
    expect(results.some((result) => result.approvalMode === "approval-gated")).toBe(true);
    expect(results.every((result) => typeof result.governanceScore === "number")).toBe(true);
  });
});
