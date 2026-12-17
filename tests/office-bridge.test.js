const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const {
  buildDispatchedStatus,
  applyLifecyclePhase,
  dispatchPromptToOffice,
  transitionOfficePhase
} = require("../.nongton-core/lib/office-bridge");

const WORKSPACE_ROOT = path.resolve(__dirname, "..");

test("buildDispatchedStatus routes prompt to skill-matched teams, crew, and focusZone while keeping standby idle", () => {
  const { statusDoc, plan } = buildDispatchedStatus(
    "ตัดต่อคลิป Devlog EP.1 ใส่ซับไตเติล เกรดสี มิกซ์เสียง LUFS และทำ YouTube SEO + ปกคลิป CTR",
    WORKSPACE_ROOT
  );
  assert.equal(plan.intent, "media_production");
  assert.equal(statusDoc.phase, "working");
  assert.equal(statusDoc.primaryTeamId, "media-lead");
  assert.equal(statusDoc.focusZone, "creative");
  assert.equal(statusDoc.teams["office-lead"].state, "working");
  assert.equal(statusDoc.teams["media-lead"].state, "working");
  assert.ok(statusDoc.teams["media-lead"].activeCrew.length >= 1);
  assert.equal(statusDoc.teams["marketing-lead"].state, "working");
  assert.equal(statusDoc.teams["game-hub-lead"].state, "idle");
  assert.equal(statusDoc.teams["academic-lead"].state, "idle");
});

test("applyLifecyclePhase transitions active teams through reviewing (+QA), done, and idle cleanly", () => {
  const { statusDoc } = buildDispatchedStatus("สร้างเว็บหน้าแรก Blue & White ตาม WCAG 2.2", WORKSPACE_ROOT);
  assert.equal(statusDoc.primaryTeamId, "web-lead");
  assert.equal(statusDoc.focusZone, "creative");
  assert.equal(statusDoc.teams["qa-ops-lead"].state, "idle");

  const reviewingDoc = applyLifecyclePhase(statusDoc, "reviewing", "ตรวจ Contrast AA และ Unit Tests");
  assert.equal(reviewingDoc.phase, "reviewing");
  assert.equal(reviewingDoc.teams["web-lead"].state, "reviewing");
  assert.equal(reviewingDoc.teams["qa-ops-lead"].state, "reviewing");
  assert.ok(reviewingDoc.teams["qa-ops-lead"].activeCrew.some((member) => member.slotId === "qa-test"));
  assert.equal(reviewingDoc.teams["game-hub-lead"].state, "idle");

  const doneDoc = applyLifecyclePhase(reviewingDoc, "done", "ผ่านทุกด่าน [tested]");
  assert.equal(doneDoc.phase, "done");
  assert.equal(doneDoc.focusZone, "all");
  assert.equal(doneDoc.teams["web-lead"].state, "done");
  assert.equal(doneDoc.teams["qa-ops-lead"].state, "done");

  const idleDoc = applyLifecyclePhase(doneDoc, "idle");
  assert.equal(idleDoc.phase, "idle");
  assert.equal(idleDoc.mission, "");
  assert.ok(Object.values(idleDoc.teams).every((teamEntry) => teamEntry.state === "idle"));
});

test("dispatchPromptToOffice and transitionOfficePhase write atomic status files with --no-launch safety", () => {
  const scratchDir = fs.mkdtempSync(path.join(os.tmpdir(), "nongton-bridge-test-"));
  const tempStatusFile = path.join(scratchDir, "office-status.json");

  const dispatched = dispatchPromptToOffice("สร้างระบบต่อสู้ Roblox Luau", WORKSPACE_ROOT, {
    statusPath: tempStatusFile,
    noLaunch: true
  });
  assert.equal(dispatched.launchState.launched, false);
  assert.equal(dispatched.statusDoc.primaryTeamId, "game-hub-lead");
  assert.equal(dispatched.statusDoc.focusZone, "dev");
  assert.ok(fs.existsSync(tempStatusFile));

  const reviewed = transitionOfficePhase("reviewing", "ตรวจ Luau script", WORKSPACE_ROOT, {
    statusPath: tempStatusFile
  });
  assert.equal(reviewed.statusDoc.phase, "reviewing");
  assert.equal(reviewed.statusDoc.teams["qa-ops-lead"].state, "reviewing");

  const cliPath = path.join(WORKSPACE_ROOT, ".nongton-core", "bin", "cli.js");
  const badPhase = spawnSync(process.execPath, [cliPath, "phase", "invalid-phase"], { encoding: "utf8" });
  assert.notEqual(badPhase.status, 0);

  fs.rmSync(scratchDir, { recursive: true, force: true });
});
