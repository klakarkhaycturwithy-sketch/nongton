const test = require("node:test");
const assert = require("node:assert/strict");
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
