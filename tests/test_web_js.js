const fs = require("fs");
const path = require("path");
const CabaiInference = require("../web/inference.js");

const rootDir = path.resolve(__dirname, "..");
const kb = JSON.parse(
  fs.readFileSync(path.join(rootDir, "knowledge_base", "rules.json"), "utf8")
);
const testCases = JSON.parse(
  fs.readFileSync(path.join(rootDir, "tests", "test_cases.json"), "utf8")
);

let failed = 0;
for (const tc of testCases) {
  const out = CabaiInference.forwardChaining(tc.input, kb);
  const actualRules = out.results.map((r) => r.rule_id);
  const ok =
    out.status === tc.expected_status &&
    JSON.stringify(actualRules) === JSON.stringify(tc.expected_rules) &&
    out.warnings.length === tc.expected_warnings &&
    JSON.stringify(out.ignored_codes) === JSON.stringify(tc.expected_ignored);

  if (!ok) {
    failed += 1;
    console.error(`[GAGAL JS] ${tc.id} (${tc.name}):`, {
      status: out.status,
      actualRules,
      warnings: out.warnings.length,
      ignored: out.ignored_codes,
    });
  }
}

const nmOut = CabaiInference.forwardChaining(["G10", "G11", "G12"], kb);
const nmRules = nmOut.results.map((r) => r.rule_id);
const nmR05 = nmOut.near_misses.find((item) => item.rule_id === "R05");
if (
  JSON.stringify(nmRules) !== JSON.stringify(["R04"]) ||
  !nmR05 ||
  JSON.stringify(nmR05.missing_conditions) !== JSON.stringify(["G13"])
) {
  failed += 1;
  console.error("[GAGAL JS] Near-miss PRD check failed");
}

if (failed > 0) {
  process.exit(1);
}
console.log("[LULUS JS] Mesin inferensi web/inference.js lulus 11/11 skenario uji.");
