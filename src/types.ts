export type BenchmarkTask = {
  id: string;
  prompt: string;
  requiredSections: string[];
};

export type WorkflowVariant = "single-agent" | "department-based";

export type BenchmarkResult = {
  taskId: string;
  variant: WorkflowVariant;
  decompositionScore: number;
  completenessScore: number;
  traceabilityScore: number;
  reproducibilityScore: number;
  latencyMs: number;
};

