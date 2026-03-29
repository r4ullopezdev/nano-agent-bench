import fs from "node:fs";
import path from "node:path";
import { renderMarkdown, runBenchmark } from "./runBenchmark.js";

const results = runBenchmark();
const artifactDir = path.resolve("artifacts");
fs.mkdirSync(artifactDir, { recursive: true });
fs.writeFileSync(path.join(artifactDir, "results.json"), JSON.stringify(results, null, 2), "utf8");
fs.writeFileSync(path.join(artifactDir, "results.md"), renderMarkdown(results), "utf8");

console.log(renderMarkdown(results));

