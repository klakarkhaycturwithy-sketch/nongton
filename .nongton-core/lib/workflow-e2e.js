const { spawnSync } = require("node:child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { runMemoryHygiene } = require("./memory-hygiene");

function createTempE2EWorkspace(prefixLabel) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefixLabel));
}

function critiqueGeneratedCode(moduleSource, styleSource) {
  const findings = [];
  if (/#ff0000|#0000ff/i.test(styleSource)) {
    findings.push("CRITICAL: Saturated default hex found outside design tokens");
  }
  if (/\b(?:temp|obj|val)\b/.test(moduleSource)) {
    findings.push("HIGH: Generic identifier violates LL-06 naming hygiene");
  }
  if (/API_KEY\s*=\s*["'][A-Za-z0-9_-]{8,}["']/.test(moduleSource)) {
    findings.push("CRITICAL: Hard-coded secret credential detected");
  }
  return findings;
}

function runFeatureBuildCriticQaE2E() {
  const scratchDir = createTempE2EWorkspace("nongton-e2e-build-");
  try {
    const modulePath = path.join(scratchDir, "formatter.js");
    const testPath = path.join(scratchDir, "formatter.test.js");
    const cssPath = path.join(scratchDir, "styles.css");

    // Round 1 (Generator): deliberate flaw triggers Critic catch
    const round1Module = "function formatTitle(val) { return String(val || '').trim(); }\nmodule.exports = { formatTitle };\n";
    const round1Css = ".btn { color: #ff0000; }\n";
    fs.writeFileSync(modulePath, round1Module, "utf8");
    fs.writeFileSync(cssPath, round1Css, "utf8");

    const round1Findings = critiqueGeneratedCode(round1Module, round1Css);
    if (round1Findings.length < 2) {
      return { passed: false, reason: "Critic failed to detect Round 1 defects" };
    }

    // Round 2 (Generator repair after Critic feedback <= 2 loops)
    const round2Module = "function formatTitle(rawHeading) { return String(rawHeading || '').trim(); }\nmodule.exports = { formatTitle };\n";
    const round2Css = ".btn { color: var(--color-primary); }\n";
    const unitTestCode = [
      "const test = require('node:test');",
      "const assert = require('node:assert/strict');",
      "const { formatTitle } = require('./formatter');",
      "test('formatTitle trims whitespace cleanly', () => { assert.equal(formatTitle('  Nongton  '), 'Nongton'); });"
    ].join("\n");
    fs.writeFileSync(modulePath, round2Module, "utf8");
    fs.writeFileSync(cssPath, round2Css, "utf8");
    fs.writeFileSync(testPath, unitTestCode, "utf8");

    const round2Findings = critiqueGeneratedCode(round2Module, round2Css);
    if (round2Findings.length > 0) {
      return { passed: false, reason: `Round 2 still had critic findings: ${round2Findings.join("; ")}` };
    }

    // QA execution gate
    const qaRun = spawnSync(process.execPath, ["--test", testPath], { cwd: scratchDir, encoding: "utf8" });
    if (qaRun.status !== 0) {
      return { passed: false, reason: `QA test failed: ${qaRun.stderr || qaRun.stdout}` };
    }
    return { passed: true, reason: "Round 1 Critic caught 2 defects -> Round 2 fixed -> QA node --test passed" };
  } finally {
    fs.rmSync(scratchDir, { recursive: true, force: true });
  }
}

function runSecurityAuditCriticQaE2E() {
  const scratchDir = createTempE2EWorkspace("nongton-e2e-sec-");
  try {
    const serverPath = path.join(scratchDir, "handler.js");
    const round1Code = "const API_KEY = 'sk-test-secret-123456';\nmodule.exports = { getKey: () => API_KEY };\n";
    fs.writeFileSync(serverPath, round1Code, "utf8");
    const round1Findings = critiqueGeneratedCode(round1Code, "");
    if (!round1Findings.some((msg) => msg.includes("Hard-coded secret"))) {
      return { passed: false, reason: "Security Critic failed to catch secret leak in Round 1" };
    }

    const round2Code = "function readConfiguredToken(envMap) { return String((envMap && envMap.SERVICE_TOKEN) || ''); }\nmodule.exports = { readConfiguredToken };\n";
    fs.writeFileSync(serverPath, round2Code, "utf8");
    const round2Findings = critiqueGeneratedCode(round2Code, "");
    if (round2Findings.length > 0) {
      return { passed: false, reason: `Security Round 2 still failed: ${round2Findings.join("; ")}` };
    }
    return { passed: true, reason: "Security Critic caught hard-coded secret -> Round 2 switched to env lookup" };
  } finally {
    fs.rmSync(scratchDir, { recursive: true, force: true });
  }
}

function auditClaimLedgerEntries(ledgerRows) {
  const validLabels = new Set(["[ยืนยันแล้ว]", "[น่าจะถูก]", "[ไม่แน่ใจ]", "[ยังตรวจไม่ได้]"]);
  for (const row of ledgerRows) {
    if (!validLabels.has(row.label)) {
      return `Invalid confidence label: ${row.label}`;
    }
    if (row.label === "[ยืนยันแล้ว]" && (!Array.isArray(row.sources) || row.sources.length < 2)) {
      return `Claim "${row.claim}" marked [ยืนยันแล้ว] without >= 2 independent sources`;
    }
  }
  return "";
}

function runResearchClaimLedgerE2E() {
  const badLedger = [{ claim: "Unverified metric", label: "[ยืนยันแล้ว]", sources: ["single-blog"] }];
  const badAudit = auditClaimLedgerEntries(badLedger);
  if (!badAudit) {
    return { passed: false, reason: "Claim Ledger audit failed to reject single-source [ยืนยันแล้ว]" };
  }

  const validLedger = [
    { claim: "WCAG 2.2 AA normal text contrast >= 4.5:1", label: "[ยืนยันแล้ว]", sources: ["w3.org/TR/WCAG22/", "web.dev"] },
    { claim: "Unpublished metric", label: "[ยังตรวจไม่ได้]", sources: [] }
  ];
  const validAudit = auditClaimLedgerEntries(validLedger);
  if (validAudit) {
    return { passed: false, reason: `Valid Claim Ledger failed audit: ${validAudit}` };
  }
  return { passed: true, reason: "Claim Ledger rejected weak single-source claim and verified >=2 source rule" };
}

function runHygienePruneE2E() {
  const scratchDir = createTempE2EWorkspace("nongton-e2e-hygiene-");
  try {
    const backupsRoot = path.join(scratchDir, ".storage", ".backups");
    const contextDir = path.join(scratchDir, ".nongton-core", "context");
    fs.mkdirSync(contextDir, { recursive: true });
    fs.writeFileSync(path.join(contextDir, "PROJECT_MEMORY.md"), "# PROJECT MEMORY\n\n- Original user note\n", "utf8");

    for (let idx = 1; idx <= 14; idx += 1) {
      const day = String(idx).padStart(2, "0");
      fs.mkdirSync(path.join(backupsRoot, `202612${day}-1000`), { recursive: true });
    }

    const report = runMemoryHygiene(scratchDir, { keepCount: 10 });
    const remaining = fs.readdirSync(backupsRoot);
    const updatedMem = fs.readFileSync(path.join(contextDir, "PROJECT_MEMORY.md"), "utf8");
    if (remaining.length !== 10 || report.backupStats.prunedNames.length !== 4) {
      return { passed: false, reason: `Expected 10 kept & 4 pruned, got ${remaining.length}/${report.backupStats.prunedNames.length}` };
    }
    if (!fs.existsSync(report.backupStats.archiveBatchDir)) {
      return { passed: false, reason: "Pruned backups archive batch missing in .storage/_to_delete/" };
    }
    if (!updatedMem.includes("Original user note") || !updatedMem.includes("AUTO_HYGIENE_START")) {
      return { passed: false, reason: "PROJECT_MEMORY.md lost original note or missed hygiene snapshot" };
    }
    return { passed: true, reason: "Kept 10 latest backups, moved 4 older backups to _to_delete, preserved memory" };
  } finally {
    fs.rmSync(scratchDir, { recursive: true, force: true });
  }
}

function evaluateWorkflowE2EBenchmark(benchmarkCase) {
  const runners = {
    "feature-build-critic-qa": runFeatureBuildCriticQaE2E,
    "security-audit-critic-qa": runSecurityAuditCriticQaE2E,
    "research-claim-ledger": runResearchClaimLedgerE2E,
    "memory-hygiene-prune": runHygienePruneE2E
  };
  const selectedRunner = runners[benchmarkCase.scenario];
  if (!selectedRunner) {
    return { id: benchmarkCase.id, passed: false, reason: `Unknown E2E scenario: ${benchmarkCase.scenario}` };
  }
  const outcome = selectedRunner();
  return { id: benchmarkCase.id, passed: outcome.passed, reason: outcome.reason };
}

module.exports = {
  critiqueGeneratedCode,
  auditClaimLedgerEntries,
  evaluateWorkflowE2EBenchmark
};
