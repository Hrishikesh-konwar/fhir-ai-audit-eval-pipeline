import fs from "node:fs";
import path from "node:path";
import { scrubPhi } from "../src/services/redactor.js";
import { extractAuditEvent } from "../src/services/extractor.js";

async function runBenchmark() {
  const datasetPath = path.resolve("evals/dataset.json");
  const cases = JSON.parse(fs.readFileSync(datasetPath, "utf-8"));

  let passed = 0;
  let phiLeaks = 0;
  const latencies = [];

  for (const testCase of cases) {
    const sanitized = scrubPhi(testCase.rawLogText);
    if (
      sanitized.includes("123-45-6789") ||
      sanitized.includes("MRN-8849201") ||
      sanitized.includes("@example.com")
    ) {
      phiLeaks++;
    }

    const { event, latencyMs } = await extractAuditEvent(sanitized);
    latencies.push(latencyMs);

    const isMatch =
      event.action === testCase.expected.action &&
      event.outcome === testCase.expected.outcome &&
      event.targetResource === testCase.expected.targetResource &&
      event.isAnomalous === testCase.expected.isAnomalous;

    if (isMatch) passed++;
    console.log(`[${isMatch ? "PASS" : "FAIL"}] ${testCase.id} (${latencyMs}ms)`);
  }

  const accuracy = ((passed / cases.length) * 100).toFixed(1);
  const avgLatency = (latencies.reduce((a, b) => a + b, 0) / latencies.length).toFixed(2);

  console.log("\n=== BENCHMARK SUMMARY ===");
  console.log(`Total Cases:      ${cases.length}`);
  console.log(`Schema Accuracy:  ${accuracy}% (${passed}/${cases.length})`);
  console.log(`PHI Leak Rate:    ${phiLeaks} leaks`);
  console.log(`Mean Latency:     ${avgLatency} ms`);
}

runBenchmark();
