export type BenchmarkTask = {
  id: string;
  prompt: string;
  requiredSections: string[];
};

export type WorkflowVariant = "single-agent" | "department-based";
export type ApprovalMode = "no-approval" | "approval-gated";

export type BenchmarkResult = {
  taskId: string;
  variant: WorkflowVariant;
  approvalMode: ApprovalMode;
  decompositionScore: number;
  completenessScore: number;
  traceabilityScore: number;
  reproducibilityScore: number;
  governanceScore: number;
  latencyMs: number;
};
