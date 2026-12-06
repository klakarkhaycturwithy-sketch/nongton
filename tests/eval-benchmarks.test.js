const test = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const { classifyPromptIntent, runEvalSuite } = require("../.nongton-core/lib/routing-eval");

const REPO_ROOT = path.resolve(__dirname, "..");
const WORKFLOWS_DIR = path.join(REPO_ROOT, ".nongton-core", "workflows");
const REQUIRED_WORKFLOW_FILES = [
  "README.md",
  "deep-research-verify.md",
  "feature-build-critic-qa.md",
  "debug-root-cause.md"
];

test("all 3 reusable multi-agent workflow files and index exist with DoD gates", () => {
  for (const fileName of REQUIRED_WORKFLOW_FILES) {
    const filePath = path.join(WORKFLOWS_DIR, fileName);
    assert.ok(fs.existsSync(filePath), `Missing workflow file: ${fileName}`);
    const content = fs.readFileSync(filePath, "utf8");
    assert.ok(content.length > 300, `Workflow file unexpectedly short: ${fileName}`);
    if (fileName !== "README.md") {
      assert.match(content, /Definition of Done/);
    }
  }
});

test("eval benchmark suite passes all 76/76 routing, hierarchical, and invariant benchmarks", () => {
  const evalSummary = runEvalSuite(REPO_ROOT);
  assert.ok(evalSummary.totalCount >= 64, `Expected >= 64 benchmarks, got ${evalSummary.totalCount}`);
  assert.equal(evalSummary.totalCount, 76);
  assert.equal(evalSummary.failedCount, 0, JSON.stringify(evalSummary.benchmarkOutcomes));
  assert.equal(evalSummary.passRatePercent, 100);
});

test("classifyPromptIntent handles both Thai and English prompts accurately", () => {
  assert.equal(classifyPromptIntent("Please audit deployment security and secrets"), "security_audit");
  assert.equal(classifyPromptIntent("ช่วยดีบัค bug error 500 ที่ webhook"), "bug_investigation");
  assert.equal(classifyPromptIntent("Build a new feature function with unit test"), "code_implementation");
  assert.equal(classifyPromptIntent("How do I deploy a website?"), "web_architecture");
  assert.equal(classifyPromptIntent("Design an error state UI for a website"), "web_architecture");
  assert.equal(classifyPromptIntent("ช่วยทำเว็บไซต์ 2 ภาษา"), "web_architecture");
  assert.equal(classifyPromptIntent("What is a clean API?"), "quick_question");
});

test("CLI eval command exits 0 and prints 76/76 score", () => {
  const evalProcess = spawnSync(
    process.execPath,
    [path.join(REPO_ROOT, ".nongton-core", "bin", "cli.js"), "eval"],
    { cwd: REPO_ROOT, encoding: "utf8" }
  );
  assert.equal(evalProcess.status, 0);
  assert.match(evalProcess.stdout, /Score: 76\/76 \(100%\)/);
});
