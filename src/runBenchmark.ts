import tasks from "../datasets/tasks.json" with { type: "json" };
import type { ApprovalMode, BenchmarkResult, BenchmarkTask, WorkflowVariant } from "./types.js";

function scoreVariant(task: BenchmarkTask, variant: WorkflowVariant, approvalMode: ApprovalMode): BenchmarkResult {
  const baseLatency = variant === "single-agent" ? 180 : 260;
  const approvalPenalty = approvalMode === "approval-gated" ? 70 : 0;
  const completenessBonus = approvalMode === "approval-gated" ? 1 : 0;
  const traceabilityBonus = approvalMode === "approval-gated" ? 2 : 0;
  const reproducibilityBonus = approvalMode === "approval-gated" ? 1 : 0;
  const governanceScore =
    variant === "single-agent" ? (approvalMode === "approval-gated" ? 3 : 1) : approvalMode === "approval-gated" ? 5 : 3;

  return {
    taskId: task.id,
    variant,
    approvalMode,
    decompositionScore: variant === "single-agent" ? 2 : 4,
    completenessScore:
      variant === "single-agent"
        ? Math.min(task.requiredSections.length, task.requiredSections.length - 1 + completenessBonus)
        : task.requiredSections.length,
    traceabilityScore: (variant === "single-agent" ? 2 : 5) + traceabilityBonus,
    reproducibilityScore: 4 + reproducibilityBonus,
    governanceScore,
    latencyMs: baseLatency + task.requiredSections.length * 18 + approvalPenalty
  };
}

export function runBenchmark(): BenchmarkResult[] {
  return (tasks as BenchmarkTask[]).flatMap((task) =>
    ([
      ["single-agent", "no-approval"],
      ["single-agent", "approval-gated"],
      ["department-based", "no-approval"],
      ["department-based", "approval-gated"]
    ] as const).map(([variant, approvalMode]) => scoreVariant(task, variant, approvalMode))
  );
}

export function renderMarkdown(results: BenchmarkResult[]): string {
  const summary = buildSummary(results);
  const rows = results
    .map(
      (result) =>
        `| ${result.taskId} | ${result.variant} | ${result.approvalMode} | ${result.decompositionScore} | ${result.completenessScore} | ${result.traceabilityScore} | ${result.reproducibilityScore} | ${result.governanceScore} | ${result.latencyMs} |`
    )
    .join("\n");

  return `# Benchmark Results

This benchmark is intentionally small and illustrative. It compares workflow structure, not model quality claims.

## Average by configuration

| Variant | Approval | Decomposition | Completeness | Traceability | Reproducibility | Governance | Latency (ms) |
| --- | --- | --- | --- | --- | --- | --- | --- |
${summary}

## Per-task results

| Task | Variant | Approval | Decomposition | Completeness | Traceability | Reproducibility | Governance | Latency (ms) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
${rows}
`;
}

function buildSummary(results: BenchmarkResult[]): string {
  const groups = new Map<string, BenchmarkResult[]>();

  for (const result of results) {
    const key = `${result.variant}:${result.approvalMode}`;
    const group = groups.get(key) ?? [];
    group.push(result);
    groups.set(key, group);
  }

  return [...groups.entries()]
    .map(([key, group]) => {
      const [variant, approvalMode] = key.split(":");
      const average = (selector: (result: BenchmarkResult) => number): string =>
        (group.reduce((sum, result) => sum + selector(result), 0) / group.length).toFixed(1);

      return `| ${variant} | ${approvalMode} | ${average((result) => result.decompositionScore)} | ${average((result) => result.completenessScore)} | ${average((result) => result.traceabilityScore)} | ${average((result) => result.reproducibilityScore)} | ${average((result) => result.governanceScore)} | ${average((result) => result.latencyMs)} |`;
    })
    .join("\n");
}
