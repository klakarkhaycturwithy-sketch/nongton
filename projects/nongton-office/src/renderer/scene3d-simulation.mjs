import {
  WORK_SPOTS_3D,
  RELAX_SPOTS_3D,
  ROOF_SPOTS_3D,
  CORGI_SPOTS_3D,
  build3DFloorPath
} from "./scene3d-map.mjs";
import {
  VILLAGE_WORK_SPOTS,
  VILLAGE_RELAX_SPOTS,
  VILLAGE_CELEBRATE_SPOTS,
  VILLAGE_CORGI_SPOTS,
  buildVillagePath
} from "./village-map.mjs";

const WALK_SPEED_TOWER = 3.8;
const WALK_SPEED_VILLAGE = 4.6;
const CORGI_SPEED_3D = 1.35;
const INITIAL_TOWER_RELAX = [0, 6, 14, 2, 11, 15, 4, 9, 17];
const INITIAL_VILLAGE_RELAX = [0, 9, 14, 2, 11, 16, 6, 13, 17];

function getMapProfile(mapMode) {
  if (mapMode === "village") {
    return {
      mode: "village",
      walkSpeed: WALK_SPEED_VILLAGE,
      workSpots: VILLAGE_WORK_SPOTS,
      relaxSpots: VILLAGE_RELAX_SPOTS,
      celebrateSpots: VILLAGE_CELEBRATE_SPOTS,
      corgiSpots: VILLAGE_CORGI_SPOTS,
      initialOrder: INITIAL_VILLAGE_RELAX,
      buildPath: buildVillagePath
    };
  }
  return {
    mode: "tower",
    walkSpeed: WALK_SPEED_TOWER,
    workSpots: WORK_SPOTS_3D,
    relaxSpots: RELAX_SPOTS_3D,
    celebrateSpots: ROOF_SPOTS_3D,
    corgiSpots: CORGI_SPOTS_3D,
    initialOrder: INITIAL_TOWER_RELAX,
    buildPath: build3DFloorPath
  };
}

function findLimbs(rootObj, prefix) {
  return {
    root: rootObj,
    legL: rootObj?.getObjectByName(`${prefix}_Leg_L`) || null,
    legR: rootObj?.getObjectByName(`${prefix}_Leg_R`) || null,
    armL: rootObj?.getObjectByName(`${prefix}_Arm_L`) || null,
    armR: rootObj?.getObjectByName(`${prefix}_Arm_R`) || null,
    head: rootObj?.getObjectByName(`${prefix}_Head`) || null
  };
}

function nextRoamDelay(seedOffset = 0) {
  return 14 + ((Math.random() * 14 + seedOffset) % 14);
}

export function create3DSimulation(roster, sceneRoot, mapMode = "tower") {
  const profile = getMapProfile(mapMode);
  const actors = roster.members.map((member, idx) => {
    const spotIdx = profile.initialOrder[idx % profile.initialOrder.length];
    const relaxSpot = profile.relaxSpots[spotIdx];
    const roofSpot = profile.celebrateSpots[idx % profile.celebrateSpots.length];
    const node = sceneRoot ? sceneRoot.getObjectByName(`Char_${member.id}`) : null;
    if (node) {
      node.position.set(relaxSpot.x, relaxSpot.y, relaxSpot.z);
      node.rotation.y = relaxSpot.yaw;
    }
    return {
      id: member.id,
      member,
      floor: relaxSpot.floor || 0,
      zone: relaxSpot.zone || "plaza",
      x: relaxSpot.x,
      y: relaxSpot.y,
      z: relaxSpot.z,
      yaw: relaxSpot.yaw,
      state: "idle",
      task: "",
      motion: relaxSpot.posture === "sit" ? "seated" : "idle",
      waypoints: [],
      relaxSpotIdx: spotIdx,
      relaxSpot,
      roofSpot,
      roamTimer: 11 + idx * 2.4,
      clock: idx * 0.6,
      limbs: findLimbs(node, member.id)
    };
  });

  const mascotHome = profile.corgiSpots[0];
  const mascotNode = sceneRoot ? sceneRoot.getObjectByName("Char_mascot") : null;
  if (mascotNode) {
    mascotNode.position.set(mascotHome.x, mascotHome.y, mascotHome.z);
  }
  const mascot = {
    id: roster.mascot.id,
    nameTh: roster.mascot.nameTh,
    nameEn: roster.mascot.nameEn,
    floor: 0,
    x: mascotHome.x,
    y: mascotHome.y,
    z: mascotHome.z,
    yaw: 0,
    spotIdx: 0,
    pauseTimer: 2.2,
    clock: 0,
    node: mascotNode,
    tail: mascotNode?.getObjectByName("mascot_Tail") || null,
    head: mascotNode?.getObjectByName("mascot_Head") || null
  };

  return { actors, mascot, mission: "", profile };
}

function resolveSpotForState(sim, actor, stateName) {
  if (stateName === "done") {
    return actor.roofSpot;
  }
  if (stateName !== "idle") {
    return sim.profile.workSpots[actor.id] || sim.profile.workSpots["web-lead"];
  }
  return actor.relaxSpot;
}

function pickFreeRelaxSpotIndex(sim, actor) {
  const spots = sim.profile.relaxSpots;
  const occupied = new Set(
    sim.actors
      .filter((other) => other.id !== actor.id && other.state === "idle")
      .map((other) => other.relaxSpotIdx)
  );
  const diffCandidates = [];
  const sameCandidates = [];
  for (let idx = 0; idx < spots.length; idx += 1) {
    if (occupied.has(idx) || idx === actor.relaxSpotIdx) {
      continue;
    }
    const isDiffArea = sim.profile.mode === "village"
      ? spots[idx].zone !== actor.zone
      : spots[idx].floor !== actor.floor;
    if (isDiffArea) {
      diffCandidates.push(idx);
    } else {
      sameCandidates.push(idx);
    }
  }
  const pool = diffCandidates.length > 0 ? diffCandidates : sameCandidates;
  if (pool.length === 0) {
    return actor.relaxSpotIdx;
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

export function sync3DStatus(sim, officeStatus) {
  sim.mission = officeStatus.mission || "";
  for (const actor of sim.actors) {
    const entry = officeStatus.teams[actor.id] || { state: "idle", task: "" };
    const changed = actor.state !== entry.state;
    actor.state = entry.state;
    actor.task = entry.task;
    if (!changed) {
      continue;
    }
    if (actor.state === "idle") {
      const freeIdx = pickFreeRelaxSpotIndex(sim, actor);
      actor.relaxSpotIdx = freeIdx;
      actor.relaxSpot = sim.profile.relaxSpots[freeIdx];
      actor.roamTimer = nextRoamDelay();
    }
    const dest = resolveSpotForState(sim, actor, actor.state);
    actor.waypoints = sim.profile.buildPath(
      { floor: actor.floor, zone: actor.zone, x: actor.x, y: actor.y, z: actor.z },
      dest
    );
    actor.motion = "walking";
  }
}

function animateHumanLimbs(actor) {
  const { root, legL, legR, armL, armR, head } = actor.limbs;
  if (!root) {
    return;
  }
  const hopY = actor.state === "done" && actor.motion !== "walking"
    ? Math.abs(Math.sin(actor.clock * 7)) * 0.25
    : 0;
  const seatDrop = actor.motion === "seated" && actor.state !== "done" ? -0.14 : 0;
  root.position.set(actor.x, actor.y + hopY + seatDrop, actor.z);
  root.rotation.y = actor.yaw;

  if (actor.motion === "walking") {
    const swing = Math.sin(actor.clock * 11) * 0.55;
    if (legL) legL.rotation.x = swing;
    if (legR) legR.rotation.x = -swing;
    if (armL) armL.rotation.x = -swing * 0.8;
    if (armR) armR.rotation.x = swing * 0.8;
    return;
  }
  if (legL) legL.rotation.x = actor.motion === "seated" ? -0.9 : 0;
  if (legR) legR.rotation.x = actor.motion === "seated" ? -0.9 : 0;
  if (actor.state === "working" || actor.state === "reviewing") {
    const typeBob = Math.sin(actor.clock * 16) * 0.16;
    if (armL) armL.rotation.x = -1.1 + typeBob;
    if (armR) armR.rotation.x = -1.1 - typeBob;
  } else if (actor.state === "done") {
    if (armL) armL.rotation.x = -2.4;
    if (armR) armR.rotation.x = -2.4;
  } else {
    if (armL) armL.rotation.x = Math.sin(actor.clock * 2) * 0.08;
    if (armR) armR.rotation.x = -Math.sin(actor.clock * 2) * 0.08;
  }
  if (head) {
    head.rotation.y = Math.sin(actor.clock * 1.4) * 0.14;
  }
}

function triggerIdleRoam(sim, actor, dt) {
  if (actor.state !== "idle") {
    return;
  }
  actor.roamTimer -= dt;
  if (actor.roamTimer > 0) {
    return;
  }
  const nextIdx = pickFreeRelaxSpotIndex(sim, actor);
  actor.relaxSpotIdx = nextIdx;
  actor.relaxSpot = sim.profile.relaxSpots[nextIdx];
  actor.roamTimer = nextRoamDelay();
  actor.waypoints = sim.profile.buildPath(
    { floor: actor.floor, zone: actor.zone, x: actor.x, y: actor.y, z: actor.z },
    actor.relaxSpot
  );
  actor.motion = "walking";
}

function advanceActor3D(sim, actor, dt) {
  actor.clock += dt;
  if (actor.waypoints.length === 0) {
    triggerIdleRoam(sim, actor, dt);
    animateHumanLimbs(actor);
    return;
  }
  const target = actor.waypoints[0];
  const dx = target.x - actor.x;
  const dy = target.y - actor.y;
  const dz = target.z - actor.z;
  const dist = Math.hypot(dx, dy, dz);
  const maxStep = sim.profile.walkSpeed * dt;

  if (dist > maxStep) {
    actor.x += (dx / dist) * maxStep;
    actor.y += (dy / dist) * maxStep;
    actor.z += (dz / dist) * maxStep;
    if (Math.hypot(dx, dz) > 0.02) {
      actor.yaw = Math.atan2(dx, dz);
    }
    animateHumanLimbs(actor);
    return;
  }
  actor.x = target.x;
  actor.y = target.y;
  actor.z = target.z;
  actor.floor = target.floor ?? actor.floor;
  actor.zone = target.zone || actor.zone;
  actor.waypoints.shift();
  if (actor.waypoints.length === 0) {
    const finalSpot = resolveSpotForState(sim, actor, actor.state);
    actor.yaw = finalSpot.yaw;
    actor.motion = actor.state === "idle" && finalSpot.posture !== "sit" ? "idle" : "seated";
  }
  animateHumanLimbs(actor);
}

function advanceMascot3D(sim, mascot, dt) {
  mascot.clock += dt;
  if (mascot.tail) {
    mascot.tail.rotation.y = Math.sin(mascot.clock * 11) * 0.45;
  }
  if (mascot.pauseTimer > 0) {
    mascot.pauseTimer -= dt;
    if (mascot.node) {
      mascot.node.position.set(mascot.x, mascot.y, mascot.z);
    }
    return;
  }
  const spots = sim.profile.corgiSpots;
  const dest = spots[mascot.spotIdx % spots.length];
  const dx = dest.x - mascot.x;
  const dz = dest.z - mascot.z;
  const dist = Math.hypot(dx, dz);
  const step = CORGI_SPEED_3D * dt;
  if (dist > step) {
    mascot.x += (dx / dist) * step;
    mascot.z += (dz / dist) * step;
    mascot.yaw = Math.atan2(dx, dz);
    if (mascot.node) {
      const hop = Math.abs(Math.sin(mascot.clock * 12)) * 0.07;
      mascot.node.position.set(mascot.x, mascot.y + hop, mascot.z);
      mascot.node.rotation.y = mascot.yaw;
    }
    return;
  }
  mascot.x = dest.x;
  mascot.z = dest.z;
  mascot.spotIdx = (mascot.spotIdx + 1) % spots.length;
  mascot.pauseTimer = 3.0;
}

export function step3DSimulation(sim, dt) {
  const safeDt = Math.min(0.05, Math.max(0.001, dt));
  for (const actor of sim.actors) {
    advanceActor3D(sim, actor, safeDt);
  }
  advanceMascot3D(sim, sim.mascot, safeDt);
}
