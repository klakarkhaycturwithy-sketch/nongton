const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const { runLiteInit } = require("../.nongton-core/lib/lite-installer");
const {
  ensureProjectHasLocalSkill,
  detectInstalledTools,
  createMissionBrief,
  runUniversalCommand
} = require("../.nongton-core/lib/universal-runner");

const REPO_ROOT = path.resolve(__dirname, "..");
const CLI_PATH = path.join(REPO_ROOT, ".nongton-core", "bin", "cli.js");

function makeTempProjectDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

test("universal-runner refuses to run in a folder without local nongton skill installed", () => {
  const emptyDir = makeTempProjectDir("nongton-uninstalled-");
  try {
    const check = ensureProjectHasLocalSkill(emptyDir);
    assert.equal(check.ok, false);
    assert.ok(check.missingFiles.includes("AGENTS.md"));
    assert.ok(check.missingFiles.includes(".agents/skills/st-orchestrator/SKILL.md"));

    const briefOutcome = createMissionBrief("สร้างหน้าเว็บ 2 ภาษา", emptyDir, { noLaunch: true });
    assert.equal(briefOutcome.ok, false);
    assert.match(briefOutcome.message, /npx-nongton-init/);
  } finally {
    fs.rmSync(emptyDir, { recursive: true, force: true });
  }
});

test("runLiteInit installs cross-tool adapters (Codex, Antigravity, Cursor, Copilot) locally without global writes", () => {
  const projDir = makeTempProjectDir("nongton-crosstool-");
  try {
    runLiteInit(REPO_ROOT, projDir, true);
    assert.equal(fs.existsSync(path.join(projDir, ".nongton-core", "tool-adapters.json")), true);
    assert.equal(fs.existsSync(path.join(projDir, ".cursor", "rules", "nongton.mdc")), true);
    assert.equal(fs.existsSync(path.join(projDir, ".github", "copilot-instructions.md")), true);

    const agentsText = fs.readFileSync(path.join(projDir, "AGENTS.md"), "utf8");
    assert.match(agentsText, /\$st-orchestrator/);
    assert.match(agentsText, /\/st-orchestrator/);
    assert.match(agentsText, /ACTIVE_MISSION\.md/);

    const tools = detectInstalledTools(projDir, () => false);
    assert.equal(tools.find((entry) => entry.id === "antigravity").available, true);
    assert.equal(tools.find((entry) => entry.id === "cursor").available, true);
    assert.equal(tools.find((entry) => entry.id === "copilot").available, true);
    assert.equal(tools.find((entry) => entry.id === "stdout").available, true);
  } finally {
    fs.rmSync(projDir, { recursive: true, force: true });
  }
});

test("brief and run --tool codex --dry-run generate shared ACTIVE_MISSION.md handoff and codex command preview", () => {
  const projDir = makeTempProjectDir("nongton-handoff-");
  try {
    runLiteInit(REPO_ROOT, projDir, true);
    const runOutcome = runUniversalCommand("สร้างหน้าเว็บ Blue & White 2 ภาษา", projDir, {
      toolId: "codex",
      dryRun: true,
      noLaunch: true,
      skipOfficeSync: true
    });
    assert.equal(runOutcome.ok, true);
    assert.equal(runOutcome.executed, false);
    assert.equal(runOutcome.adapter.id, "codex");
    assert.equal(runOutcome.plan.supervisorId, "web-lead");
    assert.match(runOutcome.commandPreview, /^codex exec /);
    assert.equal(fs.existsSync(runOutcome.briefPath), true);

    const briefContent = fs.readFileSync(runOutcome.briefPath, "utf8");
    assert.match(briefContent, /ACTIVE MISSION/);
    assert.match(briefContent, /web-lead/);
    assert.match(briefContent, /Codex \/ Antigravity/);
  } finally {
    fs.rmSync(projDir, { recursive: true, force: true });
  }
});

test("CLI tools and run --dry-run execute cleanly in installed workspace", () => {
  const toolsRun = spawnSync(process.execPath, [CLI_PATH, "tools"], { cwd: REPO_ROOT, encoding: "utf8" });
  assert.equal(toolsRun.status, 0);
  assert.match(toolsRun.stdout, /codex/);
  assert.match(toolsRun.stdout, /antigravity/);
  assert.match(toolsRun.stdout, /cursor/);
  assert.match(toolsRun.stdout, /copilot/);

  const projDir = makeTempProjectDir("nongton-cli-run-");
  try {
    runLiteInit(REPO_ROOT, projDir, true);
    const cliRun = spawnSync(
      process.execPath,
      [CLI_PATH, "run", "ตรวจสอบความปลอดภัย API", "--tool", "codex", "--dry-run", "--no-launch"],
      { cwd: projDir, encoding: "utf8" }
    );
    assert.equal(cliRun.status, 0, cliRun.stderr);
    assert.match(cliRun.stdout, /adapter=codex/);
    assert.match(cliRun.stdout, /supervisor=security-lead/);
    assert.equal(fs.existsSync(path.join(projDir, ".nongton-core", "context", "ACTIVE_MISSION.md")), true);
  } finally {
    fs.rmSync(projDir, { recursive: true, force: true });
  }
});
