import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import {
  createEmptyStatus,
  normalizeOfficeStatus,
  applyTeamUpdate,
  resetAllTeams,
  countActiveTeams,
  OfficeStatusError
} from "../src/domain/status-model.mjs";
import { gridToScreen, stepTowardsPoint, resolveFacing, buildCorridorWaypoints } from "../src/renderer/iso-math.mjs";
import { createSimulation, syncSimulationStatus, stepSimulation } from "../src/renderer/agent-simulation.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");
const ROSTER = JSON.parse(fs.readFileSync(path.join(PROJECT_ROOT, "config", "team-roster.json"), "utf8"));
const TEAM_IDS = ROSTER.members.map((member) => member.id);

test("status-model normalizes, updates, counts active teams, and rejects invalid ids", () => {
  const empty = createEmptyStatus(TEAM_IDS);
  assert.equal(countActiveTeams(empty), 0);

  const updated = applyTeamUpdate(
    empty,
    { teamId: "web-lead", state: "working", task: "Building UI slice", mission: "Ship v1" },
    TEAM_IDS
  );
  assert.equal(updated.teams["web-lead"].state, "working");
  assert.equal(updated.mission, "Ship v1");
  assert.equal(countActiveTeams(updated), 1);

  assert.throws(
    () => applyTeamUpdate(empty, { teamId: "unknown-id", state: "working", task: "x" }, TEAM_IDS),
    OfficeStatusError
  );

  const normalized = normalizeOfficeStatus({ teams: { "web-lead": { state: "invalid", task: "  hi   there " } } }, TEAM_IDS);
  assert.equal(normalized.teams["web-lead"].state, "idle");
  assert.equal(normalized.teams["web-lead"].task, "hi there");

  const cleared = resetAllTeams(TEAM_IDS);
  assert.equal(countActiveTeams(cleared), 0);
});

test("set-status CLI atomically writes demo, single team update, and reset", () => {
  const scratchDir = fs.mkdtempSync(path.join(os.tmpdir(), "nongton-office-test-"));
  const tempStatusFile = path.join(scratchDir, "office-status.json");
  const cliScript = path.join(PROJECT_ROOT, "scripts", "set-status.js");

  const demoRun = spawnSync(process.execPath, [cliScript, "--demo", "--file", tempStatusFile], { encoding: "utf8" });
  assert.equal(demoRun.status, 0, demoRun.stderr);
  const demoDoc = JSON.parse(fs.readFileSync(tempStatusFile, "utf8"));
  assert.equal(countActiveTeams(demoDoc), 5);

  const updateRun = spawnSync(
    process.execPath,
    [cliScript, "--team", "game-hub-lead", "--state", "reviewing", "--task", "Check Luau script", "--file", tempStatusFile],
    { encoding: "utf8" }
  );
  assert.equal(updateRun.status, 0, updateRun.stderr);
  const updatedDoc = JSON.parse(fs.readFileSync(tempStatusFile, "utf8"));
  assert.equal(updatedDoc.teams["game-hub-lead"].state, "reviewing");

  const resetRun = spawnSync(process.execPath, [cliScript, "--reset", "--file", tempStatusFile], { encoding: "utf8" });
  assert.equal(resetRun.status, 0, resetRun.stderr);
  const resetDoc = JSON.parse(fs.readFileSync(tempStatusFile, "utf8"));
  assert.equal(countActiveTeams(resetDoc), 0);

  fs.rmSync(scratchDir, { recursive: true, force: true });
});

test("iso-math projects tiles, steps smoothly, resolves facing, and generates corridor waypoints", () => {
  const origin = gridToScreen(0, 0);
  const east = gridToScreen(1, 0);
  assert.ok(east.x > origin.x && east.y > origin.y);

  const stepOne = stepTowardsPoint({ x: 0, y: 0 }, { x: 3, y: 4 }, 2.5);
  assert.equal(stepOne.arrived, false);
  assert.ok(Math.abs(stepOne.x - 1.5) < 0.001);

  assert.equal(resolveFacing(2, 0.2), "se");
  assert.equal(resolveFacing(-2, 0.2), "nw");
  assert.equal(resolveFacing(0.1, 2), "sw");
  assert.equal(resolveFacing(0.1, -2), "ne");

  const pathNodes = buildCorridorWaypoints({ x: 10, y: 8 }, { x: 2, y: 6 });
  assert.ok(pathNodes.length >= 2);
});

test("agent-simulation transitions actor from idle lounge to seated desk and back", () => {
  const sim = createSimulation(ROSTER);
  const webActor = sim.actors.find((actor) => actor.id === "web-lead");
  assert.equal(webActor.motion, "idle");

  const activeStatus = applyTeamUpdate(
    createEmptyStatus(TEAM_IDS),
    { teamId: "web-lead", state: "working", task: "Code UI" },
    TEAM_IDS
  );
  syncSimulationStatus(sim, activeStatus);
  assert.equal(webActor.motion, "walking");

  for (let frame = 0; frame < 180; frame += 1) {
    stepSimulation(sim, 0.05);
  }
  assert.equal(webActor.motion, "seated");

  syncSimulationStatus(sim, resetAllTeams(TEAM_IDS));
  assert.equal(webActor.motion, "walking");

  for (let frame = 0; frame < 180; frame += 1) {
    stepSimulation(sim, 0.05);
  }
  assert.equal(webActor.motion, "idle");
});

test("settings-store persists workspaceRoot and autoStart with safe fallback", async () => {
  const settingsStore = await import("../src/domain/settings-store.js");
  const { loadSettings, saveSettings, getStatusFilePath } = settingsStore.default || settingsStore;
  const scratchDir = fs.mkdtempSync(path.join(os.tmpdir(), "nongton-settings-test-"));
  const settingsFile = path.join(scratchDir, "settings.json");

  const initial = loadSettings(settingsFile, PROJECT_ROOT);
  assert.equal(initial.autoStart, true);
  assert.ok(initial.workspaceRoot.length > 0);

  saveSettings(settingsFile, { workspaceRoot: "D:\\CustomWorkspace", autoStart: false });
  const reloaded = loadSettings(settingsFile, PROJECT_ROOT);
  assert.equal(reloaded.workspaceRoot, "D:\\CustomWorkspace");
  assert.equal(reloaded.autoStart, false);
  assert.equal(
    getStatusFilePath(reloaded.workspaceRoot),
    path.join("D:\\CustomWorkspace", ".nongton-core", "context", "office-status.json")
  );

  fs.writeFileSync(settingsFile, "{broken json", "utf8");
  const recovered = loadSettings(settingsFile, PROJECT_ROOT);
  assert.equal(recovered.autoStart, true);

  fs.rmSync(scratchDir, { recursive: true, force: true });
});

test("5-floor tower pathfinding uses right-hand stairwell and sprite sheets exist for all 10 characters", async () => {
  const { buildMultiFloorPath } = await import("../src/renderer/tower-map.mjs");
  const { createTowerSimulation, syncTowerStatus, stepTowerSimulation } = await import("../src/renderer/tower-simulation.mjs");

  const stairPath = buildMultiFloorPath({ floor: 3, x: 0.3, y: 0.37 }, { floor: 1, x: 0.26, y: 0.65 });
  assert.equal(stairPath.length, 4);
  assert.equal(stairPath[0].floor, 3);
  assert.equal(stairPath[1].floor, 2);
  assert.equal(stairPath[2].floor, 1);
  assert.equal(stairPath[3].floor, 1);

  const towerSim = createTowerSimulation(ROSTER);
  const webActor = towerSim.actors.find((actor) => actor.id === "web-lead");
  syncTowerStatus(
    towerSim,
    applyTeamUpdate(createEmptyStatus(TEAM_IDS), { teamId: "web-lead", state: "working", task: "Design 2F" }, TEAM_IDS)
  );
  assert.equal(webActor.motion, "walking");
  for (let tick = 0; tick < 300; tick += 1) {
    stepTowerSimulation(towerSim, 0.05);
  }
  assert.equal(webActor.floor, 1);
  assert.equal(webActor.motion, "seated");

  const manifest = JSON.parse(fs.readFileSync(path.join(PROJECT_ROOT, "assets", "sprites", "manifest.json"), "utf8"));
  assert.equal(Object.keys(manifest.sheets).length, 10);
  for (const sheetMeta of Object.values(manifest.sheets)) {
    assert.ok(fs.existsSync(path.join(PROJECT_ROOT, "assets", "sprites", sheetMeta.file)), `Missing sprite ${sheetMeta.file}`);
  }
  assert.ok(fs.existsSync(path.join(PROJECT_ROOT, "assets", "office-tower-5f.jpg")));
});

test("3D Blender GLB/blend exports exist and 3D stairwell pathfinding navigates across floors", async () => {
  const { build3DFloorPath } = await import("../src/renderer/scene3d-map.mjs");
  const { create3DSimulation, sync3DStatus, step3DSimulation } = await import("../src/renderer/scene3d-simulation.mjs");

  const pathUp = build3DFloorPath({ floor: 0, x: 0, y: 0.30, z: 0 }, { floor: 2, x: -4.2, y: 10.30, z: -0.95 });
  assert.equal(pathUp.length, 5);
  assert.equal(pathUp[pathUp.length - 1].floor, 2);

  const sim3d = create3DSimulation(ROSTER, null);
  const webActor = sim3d.actors.find((actor) => actor.id === "web-lead");
  sync3DStatus(
    sim3d,
    applyTeamUpdate(createEmptyStatus(TEAM_IDS), { teamId: "web-lead", state: "working", task: "3D UI" }, TEAM_IDS)
  );
  assert.equal(webActor.motion, "walking");
  for (let frame = 0; frame < 400; frame += 1) {
    step3DSimulation(sim3d, 0.05);
  }
  assert.equal(webActor.floor, 1);
  assert.equal(webActor.motion, "seated");

  const glbPath = path.join(PROJECT_ROOT, "assets", "models", "nongton-office-5f.glb");
  const blendPath = path.join(PROJECT_ROOT, "assets", "models", "nongton-office-5f.blend");
  assert.ok(fs.existsSync(glbPath), "Missing exported GLB model");
  assert.ok(fs.existsSync(blendPath), "Missing Blender source file");
  assert.ok(fs.statSync(glbPath).size > 100000, "GLB model unexpectedly small");
});

test("idle team relaxes across 1F, 4F, and Rooftop autonomously and moves to 2F/3F desk on work", async () => {
  const { create3DSimulation, sync3DStatus, step3DSimulation } = await import("../src/renderer/scene3d-simulation.mjs");

  const sim = create3DSimulation(ROSTER, null);
  const initialFloors = new Set(sim.actors.map((actor) => actor.floor));
  assert.ok(initialFloors.has(0), "Expected idle team members on 1F");
  assert.ok(initialFloors.has(3), "Expected idle team members on 4F");
  assert.ok(initialFloors.has(4), "Expected idle team members on Rooftop");

  const firstActor = sim.actors[0];
  const startingSpot = firstActor.relaxSpotIdx;
  firstActor.roamTimer = 0.02;
  step3DSimulation(sim, 0.05);
  assert.equal(firstActor.motion, "walking");
  assert.notEqual(firstActor.relaxSpotIdx, startingSpot);

  sync3DStatus(
    sim,
    applyTeamUpdate(createEmptyStatus(TEAM_IDS), { teamId: firstActor.id, state: "working", task: "Urgent task" }, TEAM_IDS)
  );
  for (let step = 0; step < 500; step += 1) {
    step3DSimulation(sim, 0.05);
  }
  assert.equal(firstActor.floor, 2);
  assert.equal(firstActor.motion, "seated");
});

test("Three.js ESM core and ASAR-safe addons exist inside node_modules/three", () => {
  const requiredThreeFiles = [
    "build/three.module.js",
    "build/three.core.js",
    "addons/controls/OrbitControls.js",
    "addons/loaders/GLTFLoader.js",
    "addons/utils/BufferGeometryUtils.js",
    "addons/utils/SkeletonUtils.js"
  ];
  for (const relPath of requiredThreeFiles) {
    assert.ok(
      fs.existsSync(path.join(PROJECT_ROOT, "node_modules", "three", relPath)),
      `Missing Three.js runtime file: ${relPath}`
    );
  }
});

test("3D Office Village GLB/blend exports exist and bridge pathfinding routes team to Dev, Creative, and Town Hall", async () => {
  const { buildVillagePath } = await import("../src/renderer/village-map.mjs");
  const { create3DSimulation, sync3DStatus, step3DSimulation } = await import("../src/renderer/scene3d-simulation.mjs");

  const villageGlb = path.join(PROJECT_ROOT, "assets", "models", "nongton-village.glb");
  const villageBlend = path.join(PROJECT_ROOT, "assets", "models", "nongton-village.blend");
  assert.ok(fs.existsSync(villageGlb), "Missing exported village GLB model");
  assert.ok(fs.existsSync(villageBlend), "Missing exported village Blender source");
  assert.ok(fs.statSync(villageGlb).size > 500000, "Village GLB unexpectedly small");

  const bridgeRoute = buildVillagePath(
    { zone: "plaza", floor: 0, x: 1.2, y: 0.11, z: 2.7 },
    { zone: "dev", floor: 0, x: -12.8, y: 0.44, z: 1.5 }
  );
  assert.ok(bridgeRoute.length >= 4, "Expected multi-waypoint bridge path between plaza and dev cottage");

  const villageSim = create3DSimulation(ROSTER, null, "village");
  const idleZones = new Set(villageSim.actors.map((actor) => actor.zone));
  assert.ok(idleZones.has("plaza") && idleZones.has("lounge") && idleZones.has("garden"));

  let statusDoc = createEmptyStatus(TEAM_IDS);
  statusDoc = applyTeamUpdate(statusDoc, { teamId: "backend-lead", state: "working", task: "API work" }, TEAM_IDS);
  statusDoc = applyTeamUpdate(statusDoc, { teamId: "web-lead", state: "working", task: "UI design" }, TEAM_IDS);
  statusDoc = applyTeamUpdate(statusDoc, { teamId: "office-lead", state: "working", task: "Strategy" }, TEAM_IDS);
  sync3DStatus(villageSim, statusDoc);

  for (let tick = 0; tick < 600; tick += 1) {
    step3DSimulation(villageSim, 0.05);
  }
  const backendActor = villageSim.actors.find((actor) => actor.id === "backend-lead");
  const webActor = villageSim.actors.find((actor) => actor.id === "web-lead");
  const leadActor = villageSim.actors.find((actor) => actor.id === "office-lead");
  assert.equal(backendActor.zone, "dev");
  assert.equal(webActor.zone, "creative");
  assert.equal(leadActor.zone, "townhall");
  assert.equal(backendActor.motion, "seated");
});
