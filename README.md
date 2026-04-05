# nano-agent-bench

[![CI](https://github.com/r4ullopezdev/nano-agent-bench/actions/workflows/ci.yml/badge.svg)](https://github.com/r4ullopezdev/nano-agent-bench/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](./LICENSE)

Small, honest benchmark harness for comparing workflow structure in agent systems.

## Positioning

This repo is intentionally modest. It is not a claim of scientific benchmarking. It is a reproducible harness for comparing orchestration structure under explicit assumptions.

## What it does

This repository does not claim scientific rigor or frontier-model evaluation. It provides a transparent, reproducible harness for comparing:

- single-agent workflow
- department-based workflow
- no-approval execution
- approval-gated execution

Across a few practical dimensions:

- task decomposition
- output completeness
- latency estimate
- traceability
- reproducibility
- governance overhead

## Methodology

- datasets are tiny and committed in-repo
- scoring logic is explicit in `src/runBenchmark.ts`
- the current benchmark matrix crosses workflow shape with approval posture
- results should be interpreted as structural comparisons, not general model benchmarks

## Quickstart

```bash
npm install
npm run benchmark
```

Outputs:

- `artifacts/results.json`
- `artifacts/results.md`
- `artifacts/runtime-history.json`

The benchmark now includes:

- a structural scoring matrix
- runtime-backed department-flow runs from `nano-agent-stack`
- approval-approved and approval-rejected traces captured as historical run data

## Design note

See [docs/design-note-001-benchmark-boundaries.md](./docs/design-note-001-benchmark-boundaries.md) for the reasoning behind the scope and scoring.
