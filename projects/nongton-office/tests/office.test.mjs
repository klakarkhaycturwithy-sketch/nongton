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
  applyCrewUpdate,
  resetAllTeams,
  countActiveTeams,
  countActiveCrew,
  shouldScheduleAutoIdle,
  shouldShowDoneBanner,
  resolveAutoFocusZone,
  OfficeStatusError
} from "../src/domain/status-model.mjs";
import { buildVillageMapFromLayout, buildVillagePath, resolveCrewPodSpot } from "../src/renderer/village-map.mjs";
import {
  createVillageSimulation,
  syncVillageStatus,
  setFocusedDepartment,
  stepVillageSimulation
} from "../src/renderer/scene3d-simulation.mjs";
import { resolveHeldProp } from "../src/renderer/scene3d-animator.mjs";
import { TEMPLATE_CHAR_ID, isAccessoryNodeName } from "../src/renderer/scene3d-character-factory.mjs";
import { shouldShowActorBubble, declutterScreenLabels } from "../src/renderer/label-layout.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");
const ROSTER = JSON.parse(fs.readFileSync(path.join(PROJECT_ROOT, "config", "team-roster.json"), "utf8"));
const LAYOUT = JSON.parse(fs.readFileSync(path.join(PROJECT_ROOT, "config", "village-layout.json"), "utf8"));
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

test("pure village assets exist (50x44m GLB/blend) and legacy 5F tower GLB is archived out of assets/models", () => {
  const villageGlb = path.join(PROJECT_ROOT, "assets", "models", "nongton-village.glb");
  const villageBlend = path.join(PROJECT_ROOT, "assets", "models", "nongton-village.blend");
  const legacyTowerGlb = path.join(PROJECT_ROOT, "assets", "models", "nongton-office-5f.glb");

  assert.ok(fs.existsSync(villageGlb), "Missing exported village GLB model");
  assert.ok(fs.existsSync(villageBlend), "Missing exported village Blender source");
  assert.ok(fs.statSync(villageGlb).size > 500000, "Village GLB unexpectedly small");
  assert.equal(fs.existsSync(legacyTowerGlb), false, "Legacy 5F tower GLB should be archived out");
});

test("village-layout aligns all 11 head desks mathematically and routes idle team freely across leisure zones", () => {
  const villageMap = buildVillageMapFromLayout(LAYOUT);
  assert.equal(Object.keys(villageMap.workSpots).length, 11);
  for (const memberId of TEAM_IDS) {
    const desk = LAYOUT.desks[memberId];
    const spot = villageMap.workSpots[memberId];
    assert.ok(desk && spot, `Missing desk/spot for ${memberId}`);
    assert.equal(spot.x, desk.bx);
    assert.equal(spot.y, desk.bz);
    assert.ok(Math.abs(spot.z - -(desk.by + LAYOUT.chairOffsetY)) < 0.001);
    assert.equal(spot.yaw, Math.PI);
  }

  const bridgeRoute = buildVillagePath(
    { zone: "plaza", floor: 0, x: 1.8, y: 0.11, z: 4.1 },
    villageMap.workSpots["qa-ops-lead"],
    villageMap
  );
  assert.ok(bridgeRoute.length >= 7, "Expected bridge + doorway + 1F->2F stair waypoints to Dev 2F");
  assert.ok(bridgeRoute.some((pt) => pt.doorId === "dev"), "Expected Dev doorway waypoint");
  assert.ok(bridgeRoute.some((pt) => pt.climb === true), "Expected stair climb waypoint to 2F");

  const sim = createVillageSimulation(ROSTER, LAYOUT, null);
  const zoneCounts = { plaza: 0, lounge: 0, garden: 0 };
  for (const actor of sim.actors) {
    zoneCounts[actor.zone] = (zoneCounts[actor.zone] || 0) + 1;
  }
  assert.equal(zoneCounts.plaza, 5);
  assert.equal(zoneCounts.lounge, 3);
  assert.equal(zoneCounts.garden, 3);

  const roamingActor = sim.actors[0];
  const prevIdx = roamingActor.relaxSpotIdx;
  roamingActor.roamTimer = 0.01;
  stepVillageSimulation(sim, 0.05);
  assert.equal(roamingActor.motion, "walking");
  assert.notEqual(roamingActor.relaxSpotIdx, prevIdx);

  let statusDoc = createEmptyStatus(TEAM_IDS);
  for (const memberId of TEAM_IDS) {
    statusDoc = applyTeamUpdate(statusDoc, { teamId: memberId, state: "working", task: "Desk coding" }, TEAM_IDS);
  }
  syncVillageStatus(sim, statusDoc);
  for (let tick = 0; tick < 1200; tick += 1) {
    stepVillageSimulation(sim, 0.05);
  }
  for (const actor of sim.actors) {
    const expected = villageMap.workSpots[actor.id];
    assert.equal(actor.zone, expected.zone);
    assert.equal(actor.floor, expected.floor);
    assert.equal(actor.motion, "seated");
    assert.ok(Math.abs(actor.x - expected.x) < 0.01);
    assert.ok(Math.abs(actor.z - expected.z) < 0.01);
  }
});

test("hinged doors open in ~0.35s, hold 0.9s, close in ~0.7s, and held props match activities", () => {
  const sim = createVillageSimulation(ROSTER, LAYOUT, null);
  const devDoor = sim.doors.find((door) => door.id === "dev");
  assert.ok(devDoor, "Missing dev hinged door");
  assert.equal(devDoor.openFrac, 0);

  const actor = sim.actors[0];
  actor.x = devDoor.x;
  actor.y = devDoor.y;
  actor.z = devDoor.z + 0.5;
  actor.motion = "walking";
  for (let step = 0; step < 8; step += 1) {
    stepVillageSimulation(sim, 0.05);
  }
  assert.ok(devDoor.openFrac >= 0.95, `Expected door to open within 0.4s, got ${devDoor.openFrac}`);

  actor.x = 20;
  actor.z = 20;
  for (let step = 0; step < 12; step += 1) {
    stepVillageSimulation(sim, 0.05);
  }
  assert.ok(devDoor.openFrac >= 0.95, "Expected door to stay held open for 0.9s");

  for (let step = 0; step < 30; step += 1) {
    stepVillageSimulation(sim, 0.05);
  }
  assert.equal(devDoor.openFrac, 0, "Expected door to close smoothly after hold window");

  assert.equal(resolveHeldProp({ state: "reviewing", motion: "walking", activity: "stand", coffeeCarryTimer: 0 }), "clipboard");
  assert.equal(resolveHeldProp({ state: "idle", motion: "walking", activity: "stand", coffeeCarryTimer: 12 }), "coffee");
  assert.equal(resolveHeldProp({ state: "idle", motion: "idle", activity: "pool", coffeeCarryTimer: 0 }), "poolCue");
  assert.equal(resolveHeldProp({ state: "idle", motion: "idle", activity: "pingpong", coffeeCarryTimer: 0 }), "paddle");
  assert.equal(resolveHeldProp({ state: "idle", motion: "idle", activity: "bbq", coffeeCarryTimer: 0 }), "spatula");
});

test("4-phase time-of-day resolver maps hours accurately to morning, day, sunset, and night", async () => {
  const { resolvePhaseForHour } = await import("../src/renderer/scene3d-lighting.mjs");
  assert.equal(resolvePhaseForHour(6), "morning");
  assert.equal(resolvePhaseForHour(10), "morning");
  assert.equal(resolvePhaseForHour(11), "day");
  assert.equal(resolvePhaseForHour(16), "day");
  assert.equal(resolvePhaseForHour(17), "sunset");
  assert.equal(resolvePhaseForHour(19), "sunset");
  assert.equal(resolvePhaseForHour(20), "night");
  assert.equal(resolvePhaseForHour(3), "night");
});

test("Dynamic Squad hides idle crew, summons active or focused team crew, and syncs visualSlotId 100%", () => {
  assert.equal(ROSTER.members.length, 11);
  assert.equal(ROSTER.departments.length, 10);
  const allCrewIds = new Set(ROSTER.departments.flatMap((dept) => dept.crew.map((member) => member.id)));
  assert.equal(allCrewIds.size, 35);

  const registryPath = path.resolve(PROJECT_ROOT, "..", "..", ".nongton-core", "agent-registry.json");
  const registryDoc = JSON.parse(fs.readFileSync(registryPath, "utf8"));
  assert.equal(registryDoc.supervisors.length, 10);
  for (const sup of registryDoc.supervisors) {
    const dept = ROSTER.departments.find((entry) => entry.headId === sup.id);
    assert.ok(dept, `Missing frontend department for ${sup.id}`);
    const deptCrewIds = new Set(dept.crew.map((member) => member.id));
    for (const spec of sup.specialists) {
      assert.ok(deptCrewIds.has(spec.visualSlotId), `Unmapped visualSlotId ${spec.visualSlotId} on ${spec.id}`);
    }
  }

  const sim = createVillageSimulation(ROSTER, LAYOUT, null);
  assert.equal(sim.crewActors.length, 35);
  assert.equal(sim.crewActors.filter((actor) => actor.visible).length, 0);

  let statusDoc = createEmptyStatus(TEAM_IDS);
  statusDoc = applyCrewUpdate(
    statusDoc,
    {
      teamId: "media-lead",
      slotId: "media-editor",
      realAgent: "rough-cut-pacing-editor",
      state: "working",
      task: "Cutting Devlog A-Roll"
    },
    TEAM_IDS
  );
  assert.equal(statusDoc.teams["media-lead"].state, "working");
  assert.equal(countActiveCrew(statusDoc), 1);

  syncVillageStatus(sim, statusDoc);
  const editorActor = sim.crewActors.find((actor) => actor.id === "media-editor");
  const unrelatedCrew = sim.crewActors.find((actor) => actor.id === "game-roblox");
  assert.equal(editorActor.visible, true);
  assert.equal(editorActor.realAgent, "rough-cut-pacing-editor");
  assert.equal(unrelatedCrew.visible, false);

  setFocusedDepartment(sim, "marketing-lead");
  const mktVisible = sim.crewActors.filter((actor) => actor.departmentId === "marketing-lead" && actor.visible);
  assert.equal(mktVisible.length, 3);
  setFocusedDepartment(sim, null);
  const mktHidden = sim.crewActors.filter((actor) => actor.departmentId === "marketing-lead" && actor.visible);
  assert.equal(mktHidden.length, 0);
});

test("set-status CLI supports --crew and --real-agent updates atomically", () => {
  const scratchDir = fs.mkdtempSync(path.join(os.tmpdir(), "nongton-crew-cli-"));
  const tempStatusFile = path.join(scratchDir, "office-status.json");
  const cliScript = path.join(PROJECT_ROOT, "scripts", "set-status.js");

  const crewRun = spawnSync(
    process.execPath,
    [
      cliScript,
      "--team", "media-lead",
      "--crew", "media-motion",
      "--real-agent", "motion-subtitle-designer",
      "--state", "working",
      "--task", "Safe Area Thai subtitles",
      "--file", tempStatusFile
    ],
    { encoding: "utf8" }
  );
  assert.equal(crewRun.status, 0, crewRun.stderr);
  const savedDoc = JSON.parse(fs.readFileSync(tempStatusFile, "utf8"));
  assert.equal(savedDoc.teams["media-lead"].state, "working");
  assert.equal(savedDoc.teams["media-lead"].activeCrew.length, 1);
  assert.equal(savedDoc.teams["media-lead"].activeCrew[0].realAgent, "motion-subtitle-designer");
  fs.rmSync(scratchDir, { recursive: true, force: true });
});

test("all 35 Dynamic Crew pod spots stay strictly inside room bounds without clipping walls or stairs", () => {
  const villageMap = buildVillageMapFromLayout(LAYOUT);
  const roomBounds = {
    dev: { minX: -24.1, maxX: -16.4, minBy: -5.5, maxBy: 0.8 },
    creative: { minX: -6.4, maxX: 0.05, minBy: 8.4, maxBy: 14.2 },
    townhall: { minX: 6.3, maxX: 14.3, minBy: 13.2, maxBy: 19.6 }
  };

  for (const dept of ROSTER.departments) {
    const headSpot = villageMap.workSpots[dept.headId];
    assert.ok(headSpot, `Missing workSpot for head ${dept.headId}`);
    const bounds = roomBounds[headSpot.zone];
    assert.ok(bounds, `Missing roomBounds for zone ${headSpot.zone}`);

    dept.crew.forEach((crewMember, idx) => {
      const pod = resolveCrewPodSpot(headSpot, idx);
      const podBy = -pod.z;
      assert.ok(
        pod.x >= bounds.minX && pod.x <= bounds.maxX,
        `${crewMember.id} x=${pod.x.toFixed(2)} out of ${headSpot.zone} [${bounds.minX}, ${bounds.maxX}]`
      );
      assert.ok(
        podBy >= bounds.minBy && podBy <= bounds.maxBy,
        `${crewMember.id} by=${podBy.toFixed(2)} out of ${headSpot.zone} [${bounds.minBy}, ${bounds.maxBy}]`
      );
      if (headSpot.zone === "townhall" && headSpot.floor === 1) {
        assert.ok(pod.x <= 13.25, `${crewMember.id} x=${pod.x.toFixed(2)} too close to Town Hall 2F stair`);
      }
    });
  }
});

test("summoned crew clone clean template, walk through hinged doors/stairs, and stand holding clipboard", () => {
  assert.equal(TEMPLATE_CHAR_ID, "academic-lead");
  assert.equal(isAccessoryNodeName("web-lead_HpBand"), true);
  assert.equal(isAccessoryNodeName("office-lead_GlassL"), true);
  assert.equal(isAccessoryNodeName("academic-lead_Skull"), false);

  const sim = createVillageSimulation(ROSTER, LAYOUT, null);
  let statusDoc = createEmptyStatus(TEAM_IDS);
  statusDoc = applyCrewUpdate(
    statusDoc,
    { teamId: "media-lead", slotId: "media-editor", realAgent: "rough-cut-pacing-editor", state: "working", task: "Edit A-Roll" },
    TEAM_IDS
  );
  statusDoc = applyCrewUpdate(
    statusDoc,
    { teamId: "qa-ops-lead", slotId: "qa-test", realAgent: "e2e-automation-engineer", state: "working", task: "Run E2E suite" },
    TEAM_IDS
  );
  syncVillageStatus(sim, statusDoc);

  const mediaCrew = sim.crewActors.find((actor) => actor.id === "media-editor");
  const dev2fCrew = sim.crewActors.find((actor) => actor.id === "qa-test");
  assert.equal(mediaCrew.motion, "walking");
  assert.ok(mediaCrew.waypoints.some((pt) => pt.doorId === "creative"), "Media crew must enter via Creative Hub door");
  assert.ok(dev2fCrew.waypoints.some((pt) => pt.doorId === "dev"), "QA crew must enter via Dev Cottage door");
  assert.ok(dev2fCrew.waypoints.some((pt) => pt.climb === true), "QA 2F crew must climb Dev staircase");

  const creativeDoor = sim.doors.find((door) => door.id === "creative");
  let creativeDoorOpened = false;
  for (let tick = 0; tick < 800; tick += 1) {
    stepVillageSimulation(sim, 0.05);
    if (creativeDoor.openFrac > 0.2) {
      creativeDoorOpened = true;
    }
  }
  assert.equal(creativeDoorOpened, true, "Summoned crew should open building hinged door on entry");
  assert.equal(mediaCrew.crewPhase, "at_station", "Crew should walk directly to their own computer workstation");
  assert.equal(mediaCrew.motion, "seated", "Video editor crew should sit at editing PC desk");
  assert.equal(mediaCrew.activity, "type");
  assert.equal(resolveHeldProp(mediaCrew), null, "Hands should be free while typing at editing PC");
  assert.equal(dev2fCrew.floor, 1, "QA crew should arrive on Dev 2F");
  assert.equal(dev2fCrew.crewPhase, "at_station");
  assert.equal(dev2fCrew.motion, "seated");

  const doneDoc = applyCrewUpdate(
    statusDoc,
    { teamId: "media-lead", slotId: "media-editor", realAgent: "rough-cut-pacing-editor", state: "done", task: "Done" },
    TEAM_IDS
  );
  syncVillageStatus(sim, doneDoc);
  for (let tick = 0; tick < 100; tick += 1) {
    stepVillageSimulation(sim, 0.05);
  }
  assert.equal(mediaCrew.zone, "creative", "Done crew should stay at desk instead of jumping in garden");
  assert.equal(mediaCrew.motion, "seated", "Done crew should remain calmly seated at desk");
});

test("all 35 crew members have dedicated role workstations inside building bounds", () => {
  const villageMap = buildVillageMapFromLayout(LAYOUT);
  const roomBounds = {
    dev: { minX: -24.1, maxX: -16.4, minBy: -5.5, maxBy: 0.8 },
    creative: { minX: -6.4, maxX: 0.05, minBy: 8.4, maxBy: 14.2 },
    townhall: { minX: 6.3, maxX: 14.3, minBy: 13.2, maxBy: 19.6 }
  };
  const allCrew = ROSTER.departments.flatMap((dept) => dept.crew);
  assert.equal(allCrew.length, 35);
  for (const crewMember of allCrew) {
    const station = villageMap.crewStations[crewMember.id];
    assert.ok(station, `Missing dedicated crewStation for ${crewMember.id}`);
    const bounds = roomBounds[station.zone];
    assert.ok(bounds, `Unknown zone ${station.zone} for ${crewMember.id}`);
    const stationBy = -station.z;
    assert.ok(
      station.x >= bounds.minX && station.x <= bounds.maxX,
      `${crewMember.id} station x=${station.x.toFixed(2)} out of ${station.zone}`
    );
    assert.ok(
      stationBy >= bounds.minBy && stationBy <= bounds.maxBy,
      `${crewMember.id} station by=${stationBy.toFixed(2)} out of ${station.zone}`
    );
  }
  assert.equal(resolveHeldProp({ isCrew: true, state: "working", motion: "seated", activity: "meeting", coffeeCarryTimer: 0 }), "clipboard");
  assert.equal(resolveHeldProp({ isCrew: true, state: "working", motion: "idle", activity: "mixer", coffeeCarryTimer: 0 }), null);
});

test("auto-idle detector and auto-focus camera resolver handle dispatch -> done -> idle transitions safely", () => {
  const validZones = ["all", "entrance", "dev", "creative", "townhall", "lounge", "garden"];
  const empty = createEmptyStatus(TEAM_IDS);
  assert.equal(shouldScheduleAutoIdle(empty), false);

  const dispatched = normalizeOfficeStatus(
    {
      updatedAt: "2026-12-17T16:00:00.000Z",
      mission: "สร้างเว็บ 2 ภาษา",
      phase: "working",
      primaryTeamId: "web-lead",
      focusZone: "creative",
      teams: {
        "office-lead": { state: "working", task: "ประสานงาน", activeCrew: [] },
        "web-lead": { state: "working", task: "สร้าง UI", activeCrew: [] }
      }
    },
    TEAM_IDS
  );
  assert.equal(shouldScheduleAutoIdle(dispatched), false);
  assert.equal(resolveAutoFocusZone(empty, dispatched, validZones), "creative");
  assert.equal(resolveAutoFocusZone(dispatched, dispatched, validZones), null);

  const allDone = normalizeOfficeStatus(
    {
      updatedAt: "2026-12-17T16:01:00.000Z",
      mission: "สร้างเว็บ 2 ภาษา",
      phase: "done",
      primaryTeamId: "web-lead",
      focusZone: "all",
      teams: {
        "office-lead": { state: "done", task: "เสร็จแล้ว", activeCrew: [] },
        "web-lead": { state: "done", task: "เสร็จแล้ว", activeCrew: [] }
      }
    },
    TEAM_IDS
  );
  assert.equal(shouldScheduleAutoIdle(allDone), true);
  assert.equal(resolveAutoFocusZone(dispatched, allDone, validZones), "all");

  const resetIdle = resetAllTeams(TEAM_IDS);
  assert.equal(shouldScheduleAutoIdle(resetIdle), false);
  assert.equal(resolveAutoFocusZone(allDone, resetIdle, validZones), "all");
});

test("set-status CLI supports --prompt auto-dispatch and --phase lifecycle transitions", () => {
  const scratchDir = fs.mkdtempSync(path.join(os.tmpdir(), "nongton-prompt-cli-"));
  const tempStatusFile = path.join(scratchDir, "office-status.json");
  const cliScript = path.join(PROJECT_ROOT, "scripts", "set-status.js");

  const promptRun = spawnSync(
    process.execPath,
    [cliScript, "--prompt", "ตัดต่อคลิป Devlog ใส่ซับไตเติล", "--no-launch", "--file", tempStatusFile],
    { encoding: "utf8" }
  );
  assert.equal(promptRun.status, 0, promptRun.stderr);
  const dispatchedDoc = JSON.parse(fs.readFileSync(tempStatusFile, "utf8"));
  assert.equal(dispatchedDoc.primaryTeamId, "media-lead");
  assert.equal(dispatchedDoc.focusZone, "creative");
  assert.equal(dispatchedDoc.teams["media-lead"].state, "working");

  const doneRun = spawnSync(
    process.execPath,
    [cliScript, "--phase", "done", "--task", "ตัดต่อเสร็จแล้ว", "--file", tempStatusFile],
    { encoding: "utf8" }
  );
  assert.equal(doneRun.status, 0, doneRun.stderr);
  const doneDoc = JSON.parse(fs.readFileSync(tempStatusFile, "utf8"));
  assert.equal(doneDoc.phase, "done");
  assert.equal(doneDoc.teams["media-lead"].state, "done");

  fs.rmSync(scratchDir, { recursive: true, force: true });
});

test("58x52m village buildings maintain >= 2.5m clearance from each other and zero overlap with creek", () => {
  assert.equal(LAYOUT.island.widthX, 58);
  assert.equal(LAYOUT.island.depthY, 52);
  const buildingBoxes = [
    { name: "DevCottage", minX: -25.9, maxX: -15.7, minY: -6.4, maxY: 1.4 },
    { name: "CreativeHub", minX: -10.35, maxX: 1.0, minY: 7.4, maxY: 15.0 },
    { name: "TownHall", minX: 3.9, maxX: 15.1, minY: 12.6, maxY: 20.2 },
    { name: "SkyGarden", minX: 15.0, maxX: 27.8, minY: -0.7, maxY: 9.1 },
    { name: "Lounge", minX: 7.3, maxX: 17.9, minY: -17.7, maxY: -8.5 }
  ];
  for (let i = 0; i < buildingBoxes.length; i += 1) {
    for (let j = i + 1; j < buildingBoxes.length; j += 1) {
      const boxA = buildingBoxes[i];
      const boxB = buildingBoxes[j];
      const gapX = Math.max(0, boxA.minX - boxB.maxX, boxB.minX - boxA.maxX);
      const gapY = Math.max(0, boxA.minY - boxB.maxY, boxB.minY - boxA.maxY);
      const dist = Math.hypot(gapX, gapY);
      assert.ok(dist >= 2.5, `${boxA.name} and ${boxB.name} too close (gap=${dist.toFixed(2)}m)`);
    }
  }
  const creekCenter = [
    [-20.5, 25.6], [-18.0, 20.4], [-15.5, 15.2], [-13.6, 10.2],
    [-12.6, 5.2], [-12.4, 0.0], [-12.6, -5.2], [-13.2, -10.4],
    [-14.2, -15.6], [-15.6, -20.8], [-17.2, -25.6]
  ];
  for (const [cx, cy] of creekCenter) {
    for (const box of buildingBoxes) {
      const inside = cx >= box.minX - 1.4 && cx <= box.maxX + 1.4 && cy >= box.minY - 1.4 && cy <= box.maxY + 1.4;
      assert.equal(inside, false, `Creek point (${cx},${cy}) encroaches on ${box.name}`);
    }
  }
});

test("tethered label layout keeps names anchored near character heads and hides overhead task bubbles", () => {
  const primaryHead = { id: "media-lead", isCrew: false, state: "working", task: "คุมตัดต่อ" };
  const crew = { id: "media-editor", isCrew: true, state: "working", task: "ตัดจังหวะ A-Roll" };
  const overviewCtx = { selectedId: null, focusPreset: "all", orthoZoom: 0.94, primaryTeamId: "media-lead" };
  assert.equal(shouldShowActorBubble(primaryHead, overviewCtx), false);
  assert.equal(shouldShowActorBubble(crew, { ...overviewCtx, focusPreset: "creative", orthoZoom: 2.25 }), false);
  assert.equal(shouldShowActorBubble(crew, { ...overviewCtx, selectedId: "media-editor" }), false);

  const stacked = [
    { id: "a", x: 400, y: 300, hasBubble: true, priority: 80 },
    { id: "b", x: 405, y: 302, hasBubble: false, priority: 60 },
    { id: "c", x: 398, y: 298, hasBubble: false, priority: 60 },
    { id: "d", x: 402, y: 301, hasBubble: false, priority: 40 }
  ];
  const resolved = declutterScreenLabels(stacked, 1100, 720);
  for (const inputEntry of stacked) {
    const placed = resolved.get(inputEntry.id);
    assert.ok(Math.abs(placed.x - inputEntry.x) <= 28, `Label ${inputEntry.id} drifted too far in X`);
    assert.ok(Math.abs(placed.y - inputEntry.y) <= 22, `Label ${inputEntry.id} floated too far in Y`);
  }
});

test("center Done notification triggers on fresh completion and in-app command UI stays archived", () => {
  assert.equal(fs.existsSync(path.join(PROJECT_ROOT, "src", "domain", "command-engine.js")), false);
  assert.equal(fs.existsSync(path.join(PROJECT_ROOT, "src", "renderer", "command-center.mjs")), false);

  const workingStatus = normalizeOfficeStatus(
    {
      updatedAt: "2026-12-18T00:40:00.000Z",
      mission: "สร้างหน้าเว็บ 2 ภาษา",
      phase: "working",
      teams: {
        "office-lead": { state: "working", task: "ประสานงาน", activeCrew: [] },
        "web-lead": { state: "working", task: "สร้าง UI", activeCrew: [] }
      }
    },
    TEAM_IDS
  );
  const doneStatus = normalizeOfficeStatus(
    {
      updatedAt: "2026-12-18T00:41:00.000Z",
      mission: "สร้างหน้าเว็บ 2 ภาษา",
      phase: "done",
      teams: {
        "office-lead": { state: "done", task: "เสร็จแล้ว", activeCrew: [] },
        "web-lead": { state: "done", task: "เสร็จแล้ว", activeCrew: [] }
      }
    },
    TEAM_IDS
  );
  const idleStatus = resetAllTeams(TEAM_IDS);

  assert.equal(shouldShowDoneBanner(null, workingStatus), false);
  assert.equal(shouldShowDoneBanner(workingStatus, doneStatus), true);
  assert.equal(shouldShowDoneBanner(doneStatus, doneStatus), false);
  assert.equal(shouldShowDoneBanner(doneStatus, idleStatus), false);
  assert.equal(shouldShowDoneBanner(null, doneStatus), true);
});

test("v0.15.0 rooftop sign textures exist and sound engine toggles cleanly without browser AudioContext", async () => {
  const texDir = path.join(PROJECT_ROOT, "assets", "models", "textures");
  for (const signName of ["sign_dev.png", "sign_creative.png", "sign_townhall.png", "sign_lounge.png", "sign_garden.png"]) {
    assert.ok(fs.existsSync(path.join(texDir, signName)), `Missing rooftop sign texture: ${signName}`);
  }
  const { createVillageSoundEngine, DONE_CHIME_NOTES, DISPATCH_CHIME_NOTES } = await import(
    "../src/renderer/sound-engine.mjs"
  );
  assert.equal(DONE_CHIME_NOTES.length, 4);
  assert.equal(DISPATCH_CHIME_NOTES.length, 2);
  const sound = createVillageSoundEngine();
  assert.equal(sound.isEnabled(), true);
  assert.equal(sound.toggle(), false);
  assert.equal(sound.playDoneChime(), false);
  assert.equal(sound.toggle(), true);
});

test("v0.16.0 weather resolver maps auto/manual modes and rain ambient audio degrades safely", async () => {
  const { WEATHER_MODES, resolveEffectiveWeather } = await import("../src/renderer/weather-system.mjs");
  assert.deepEqual(WEATHER_MODES, ["auto", "clear", "rain", "fireflies"]);
  assert.equal(resolveEffectiveWeather("auto", "morning"), "clear");
  assert.equal(resolveEffectiveWeather("auto", "day"), "clear");
  assert.equal(resolveEffectiveWeather("auto", "sunset"), "clear");
  assert.equal(resolveEffectiveWeather("auto", "night"), "fireflies");
  assert.equal(resolveEffectiveWeather("rain", "day"), "rain");
  assert.equal(resolveEffectiveWeather("clear", "night"), "clear");
  assert.equal(resolveEffectiveWeather("fireflies", "morning"), "fireflies");

  const { createVillageSoundEngine } = await import("../src/renderer/sound-engine.mjs");
  const sound = createVillageSoundEngine();
  assert.equal(sound.setRainAmbient(true), false);
  assert.equal(sound.isRainPlaying(), false);
  assert.equal(sound.setRainAmbient(false), false);
});

test("v0.16.0 weekly stats aggregates 7-day mission counts, completion rate, and team rankings", async () => {
  const { buildWeeklyTeamStats } = await import("../src/renderer/weekly-stats.mjs");
  const anchorNow = new Date(2026, 11, 18, 12, 0, 0);
  const sampleLog = [
    { timestamp: new Date(2026, 11, 18, 9, 0, 0).toISOString(), phase: "working", teams: ["web-lead", "office-lead"] },
    { timestamp: new Date(2026, 11, 18, 10, 0, 0).toISOString(), phase: "done", teams: ["web-lead", "qa-ops-lead"] },
    { timestamp: new Date(2026, 11, 15, 14, 0, 0).toISOString(), phase: "done", teams: ["web-lead", "backend-lead"] },
    { timestamp: new Date(2026, 11, 12, 18, 0, 0).toISOString(), phase: "done", teams: ["backend-lead"] },
    { timestamp: new Date(2026, 11, 5, 10, 0, 0).toISOString(), phase: "done", teams: ["game-hub-lead"] }
  ];

  const weekly = buildWeeklyTeamStats(sampleLog, anchorNow);
  assert.equal(weekly.dailyBuckets.length, 7);
  assert.equal(weekly.totalMissions, 4);
  assert.equal(weekly.completedMissions, 3);
  assert.equal(weekly.completionRatePct, 75);
  assert.equal(weekly.dailyBuckets[6].count, 2);
  assert.equal(weekly.dailyBuckets[0].count, 1);
  assert.equal(weekly.teamRankings[0].teamId, "web-lead");
  assert.equal(weekly.teamRankings[0].count, 3);
  assert.equal(weekly.teamRankings[0].pct, 100);
  assert.equal(weekly.teamRankings.some((entry) => entry.teamId === "game-hub-lead"), false);
});

test("v0.17.0 autonomous social chatter assigns thoughts and pairs nearby idle teammates", async () => {
  const { stepSocialChatter, resolveActorLiveMind } = await import("../src/renderer/social-chatter.mjs");
  const actorA = {
    id: "web-lead",
    visible: true,
    state: "idle",
    motion: "idle",
    x: 0,
    z: 0,
    yaw: 0,
    socialTimer: 0,
    member: { nameTh: "มิ้นท์", nameEn: "Mint" }
  };
  const actorB = {
    id: "backend-lead",
    visible: true,
    state: "idle",
    motion: "idle",
    x: 2.0,
    z: 0,
    yaw: 0,
    socialTimer: 0,
    member: { nameTh: "คิม", nameEn: "Kim" }
  };
  stepSocialChatter([actorA, actorB], 0.1);
  const mindA = resolveActorLiveMind(actorA, "th");
  assert.ok(mindA.activityText.length > 0);
  assert.ok(mindA.mindText.length > 0);

  const busyMind = resolveActorLiveMind(
    { ...actorA, state: "working", task: "ออกแบบปุ่มใหม่", realAgent: "ui-designer" },
    "th"
  );
  assert.equal(busyMind.mode, "busy");
  assert.equal(busyMind.activityText, "ออกแบบปุ่มใหม่");
});
