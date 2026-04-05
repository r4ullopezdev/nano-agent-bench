import { demoSkills, SkillRegistry } from "nano-agent-skills";
import {
  InMemoryAdapter,
  Orchestrator,
  StaticApprovalHandler,
  loadProvider,
  toRunRecord,
  type RunResult,
  type RuntimeConfig,
  type TaskResult
} from "nano-agent-stack";
import type { BenchmarkResult } from "./types.js";

export async function runRealRuntimeBenchmarks(): Promise<{
  results: BenchmarkResult[];
  runs: ReturnType<typeof toRunRecord>[];
}> {
  const approved = await executeDepartmentRuntime(true);
  const rejected = await executeDepartmentRuntime(false);

  const approvedWorkerCount = approved.result.results.reduce(
    (sum: number, task: TaskResult) => sum + task.workerOutputs.length,
    0
  );
  const rejectedWorkerCount = rejected.result.results.reduce(
    (sum: number, task: TaskResult) => sum + task.workerOutputs.length,
    0
  );

  return {
    results: [
      {
        taskId: "runtime-research-approved",
        variant: "department-based",
        approvalMode: "approval-gated",
        decompositionScore: 4,
        completenessScore: approvedWorkerCount > 0 ? 3 : 1,
        traceabilityScore: approved.result.trace.length,
        reproducibilityScore: 5,
        governanceScore: approved.result.approvals.length > 0 ? 5 : 3,
        latencyMs: approved.latencyMs
      },
      {
        taskId: "runtime-research-rejected",
        variant: "department-based",
        approvalMode: "approval-gated",
        decompositionScore: 4,
        completenessScore: rejectedWorkerCount > 0 ? 3 : 1,
        traceabilityScore: rejected.result.trace.length,
        reproducibilityScore: 5,
        governanceScore: rejected.result.approvals.some((entry: { approved: boolean }) => !entry.approved) ? 5 : 3,
        latencyMs: rejected.latencyMs
      }
    ],
    runs: [toRunRecord(approved.result), toRunRecord(rejected.result)]
  };
}

async function executeDepartmentRuntime(approved: boolean): Promise<{ result: RunResult; latencyMs: number }> {
  const registry = new SkillRegistry();
  demoSkills.forEach((skill) => registry.register(skill));

  const config: RuntimeConfig = {
    name: approved ? "runtime-approved" : "runtime-rejected",
    provider: {
      kind: "static-scenario",
      model: "benchmark-scenario"
    },
    policy: {
      maxTasksPerRun: 2,
      humanApprovalRequired: true,
      allowSkillFallback: true
    },
    agents: [
      {
        id: "research-manager",
        role: "Research Department Manager",
        department: "research",
        skills: ["task-classifier"],
        instruction: "Break work into research packets and merge findings."
      },
      {
        id: "market-researcher",
        role: "Market Research Worker",
        department: "research",
        skills: ["web-research-stub"],
        instruction: "Produce technical context."
      },
      {
        id: "report-writer",
        role: "Report Writer",
        department: "research",
        skills: ["markdown-report-generator"],
        instruction: "Turn findings into markdown."
      }
    ],
    departments: [
      {
        id: "research",
        label: "Research Department",
        manager: "research-manager",
        workers: ["market-researcher", "report-writer"],
        routingStrategy: "broadcast"
      }
    ],
    tasks: [
      {
        id: approved ? "approved-task" : "rejected-task",
        title: "Create a benchmark note for agent orchestration",
        ownerDepartment: "research",
        desiredOutput: "Benchmark memo",
        requiredSkills: ["web-research-stub", "markdown-report-generator"],
        checkpoint: "Research lead approval required before publication"
      }
    ]
  };

  const orchestrator = new Orchestrator({
    config,
    skills: registry,
    memory: new InMemoryAdapter(),
    provider: loadProvider(config.provider),
    approval: new StaticApprovalHandler({
      approved,
      reviewer: approved ? "bench-approver" : "bench-reviewer",
      reason: approved ? "Approved for benchmark execution." : "Rejected to capture blocked runtime path."
    })
  });

  const startedAt = performance.now();
  const result = await orchestrator.run();
  const latencyMs = Math.round(performance.now() - startedAt);

  return { result, latencyMs };
}
