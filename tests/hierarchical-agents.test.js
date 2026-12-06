const test = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const { resolveHierarchicalPlan } = require("../.nongton-core/lib/routing-eval");

const REPO_ROOT = path.resolve(__dirname, "..");
const REGISTRY_PATH = path.join(REPO_ROOT, ".nongton-core", "agent-registry.json");
const SUPERVISORS_DIR = path.join(REPO_ROOT, ".nongton-core", "agents", "supervisors");
const VENDOR_PATTERN = /gemini|neon|hydrogen|gpt-|claude-/i;

test("agent-registry.json defines 8 Tier-1 supervisors and 64 Tier-2 specialist slots across 8 groups", () => {
  const registryDoc = JSON.parse(fs.readFileSync(REGISTRY_PATH, "utf8"));
  assert.equal(registryDoc.schemaVersion, "4.0.0");
  assert.equal(registryDoc.maxLazyLoadedLeafAgentsPerStep, 4);
  assert.equal(registryDoc.supervisors.length, 8);

  const uniqueSpecialistIds = new Set();
  for (const supervisorEntry of registryDoc.supervisors) {
    const profilePath = path.join(REPO_ROOT, supervisorEntry.profilePath);
    assert.ok(fs.existsSync(profilePath), `Missing supervisor profile: ${supervisorEntry.profilePath}`);
    const contentText = fs.readFileSync(profilePath, "utf8");
    assert.match(contentText, /Group Checklist/);
    assert.match(contentText, /Group Anti-Patterns/);
    assert.equal(supervisorEntry.specialists.length, 8, `${supervisorEntry.id} must have 8 specialists`);
    for (const specialist of supervisorEntry.specialists) {
      uniqueSpecialistIds.add(specialist.id);
    }
  }
  assert.equal(uniqueSpecialistIds.size, 64);
});

test("all 8 supervisors and agent-registry.json contain zero vendor or model tokens", () => {
  const filesToScan = [
    REGISTRY_PATH,
    ...fs
      .readdirSync(SUPERVISORS_DIR)
      .filter((name) => name.endsWith(".md"))
      .map((name) => path.join(SUPERVISORS_DIR, name))
  ];
  assert.equal(filesToScan.length, 9);
  for (const filePath of filesToScan) {
    const match = fs.readFileSync(filePath, "utf8").match(VENDOR_PATTERN);
    assert.equal(match, null, `Found "${match ? match[0] : ""}" in ${path.basename(filePath)}`);
  }
});

test("resolveHierarchicalPlan executes Two-Stage Routing with lazy-loading cap <= 4", () => {
  const webPlan = resolveHierarchicalPlan(
    "ออกแบบเว็บไซต์ 2 ภาษา Blue & White tokens WCAG contrast mobile layout form input",
    REPO_ROOT
  );
  assert.equal(webPlan.intent, "web_architecture");
  assert.equal(webPlan.supervisorId, "web-lead");
  assert.ok(webPlan.lazyLoadedSpecialists.length >= 1 && webPlan.lazyLoadedSpecialists.length <= 4);
  assert.ok(
    webPlan.lazyLoadedSpecialists.some((spec) => spec.id === "wcag-a11y-auditor"),
    "Expected wcag-a11y-auditor in lazy-loaded web specialists"
  );

  const qaPlan = resolveHierarchicalPlan("เขียน unit test และตรวจ regression bug ใน CI", REPO_ROOT);
  assert.equal(qaPlan.supervisorId, "qa-ops-lead");
  assert.ok(qaPlan.lazyLoadedSpecialists.length <= 4);

  const secPlan = resolveHierarchicalPlan("ตรวจความปลอดภัย secret token rate limit และ CSP XSS", REPO_ROOT);
  assert.equal(secPlan.intent, "security_audit");
  assert.equal(secPlan.supervisorId, "security-lead");
  assert.ok(secPlan.lazyLoadedSpecialists.length <= 4);
});

test("Round 2 activates 32 Deep-Rubric Tier-2 specialists across web, backend, security, and qa-ops with zero vendor tokens", () => {
  const registryDoc = JSON.parse(fs.readFileSync(REGISTRY_PATH, "utf8"));
  const round2LeadIds = new Set(["web-lead", "backend-lead", "security-lead", "qa-ops-lead"]);
  let activeRound2Count = 0;
  let plannedRound3Count = 0;

  for (const supervisorEntry of registryDoc.supervisors) {
    for (const specEntry of supervisorEntry.specialists) {
      if (round2LeadIds.has(supervisorEntry.id)) {
        assert.equal(specEntry.status, "active", `${specEntry.id} should be active in Round 2`);
        const specPath = path.join(REPO_ROOT, specEntry.targetPath);
        assert.ok(fs.existsSync(specPath), `Missing Round 2 specialist: ${specEntry.targetPath}`);
        const specText = fs.readFileSync(specPath, "utf8");
        assert.match(specText, /# Tier-2 Leaf Specialist:/);
        assert.match(specText, /Specialist Rubric/);
        assert.match(specText, /Anti-Patterns/);
        assert.match(specText, /Output Format & DoD/);
        const vendorMatch = specText.match(VENDOR_PATTERN);
        assert.equal(vendorMatch, null, `Found "${vendorMatch ? vendorMatch[0] : ""}" in ${specEntry.id}`);
        activeRound2Count += 1;
      } else {
        assert.equal(specEntry.status, "planned-round-3", `${specEntry.id} should stay planned-round-3`);
        plannedRound3Count += 1;
      }
    }
  }

  assert.equal(activeRound2Count, 32);
  assert.equal(plannedRound3Count, 32);
});

test("CLI doctor verifies 32 active specialists on the live repository", () => {
  const doctorRun = spawnSync(
    process.execPath,
    [path.join(REPO_ROOT, ".nongton-core", "bin", "cli.js"), "doctor"],
    { cwd: REPO_ROOT, encoding: "utf8" }
  );
  assert.equal(doctorRun.status, 0, doctorRun.stderr || doctorRun.stdout);
  assert.match(doctorRun.stdout, /Agent registry valid \(8 supervisors, 64 specialist slots\) — 32 active/);
});
