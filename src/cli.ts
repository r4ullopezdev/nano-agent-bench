import fs from "node:fs";
import path from "node:path";
import { exportRunHistory } from "nano-agent-observability";
import { runRealRuntimeBenchmarks } from "./realRuntimeBenchmark.js";
import { renderMarkdown, runBenchmark } from "./runBenchmark.js";

const structuralResults = runBenchmark();
const runtime = await runRealRuntimeBenchmarks();
const results = [...structuralResults, ...runtime.results];
const artifactDir = path.resolve("artifacts");
fs.mkdirSync(artifactDir, { recursive: true });
fs.writeFileSync(path.join(artifactDir, "results.json"), JSON.stringify(results, null, 2), "utf8");
fs.writeFileSync(path.join(artifactDir, "results.md"), renderMarkdown(results), "utf8");
fs.writeFileSync(path.join(artifactDir, "runtime-history.json"), exportRunHistory(runtime.runs), "utf8");

console.log(renderMarkdown(results));
