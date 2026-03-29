import { describe, expect, test } from "vitest";
import { runBenchmark } from "../src/runBenchmark.js";

describe("benchmark harness", () => {
  test("returns two variants per task", () => {
    const results = runBenchmark();
    expect(results).toHaveLength(4);
    expect(results.some((result) => result.variant === "department-based")).toBe(true);
  });
});

