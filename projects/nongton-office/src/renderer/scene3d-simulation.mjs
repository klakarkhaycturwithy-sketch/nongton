import {
  WORK_SPOTS_3D,
  RELAX_SPOTS_3D,
  ROOF_SPOTS_3D,
  CORGI_SPOTS_3D,
  build3DFloorPath
} from "./scene3d-map.mjs";

const WALK_SPEED_3D = 3.6;
const CORGI_SPEED_3D = 1.25;
const INITIAL_RELAX_ORDER = [0, 5, 13, 2, 10, 14, 1, 8, 16];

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
  return 15 + ((Math.random() * 15 + seedOffset) % 15);
}

export function create3DSimulation(roster, sceneRoot) {
  const actors = roster.members.map((member, idx) => {
    const spotIdx = INITIAL_RELAX_ORDER[idx % INITIAL_RELAX_ORDER.length];
    const relaxSpot = RELAX_SPOTS_3D[spotIdx];
    const roofSpot = ROOF_SPOTS_3D[idx % ROOF_SPOTS_3D.length];
    const node = sceneRoot ? sceneRoot.getObjectByName(`Char_${member.id}`) : null;
    if (node) {
      node.position.set(relaxSpot.x, relaxSpot.y, relaxSpot.z);
      node.rotation.y = relaxSpot.yaw;
    }
    return {
      id: member.id,
      member,
      floor: relaxSpot.floor,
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
      roamTimer: 12 + idx * 2.5,
      clock: idx * 0.6,
      limbs: findLimbs(node, member.id)
    };
  });

  const mascotNode = sceneRoot ? sceneRoot.getObjectByName("Char_mascot") : null;
  if (mascotNode) {
    mascotNode.position.set(CORGI_SPOTS_3D[0].x, CORGI_SPOTS_3D[0].y, CORGI_SPOTS_3D[0].z);
  }
  const mascot = {
    id: roster.mascot.id,
    nameTh: roster.mascot.nameTh,
    nameEn: roster.mascot.nameEn,
    floor: 0,
    x: CORGI_SPOTS_3D[0].x,
    y: CORGI_SPOTS_3D[0].y,
    z: CORGI_SPOTS_3D[0].z,
    yaw: 0,
    spotIdx: 0,
    pauseTimer: 2.2,
    clock: 0,
    node: mascotNode,
    tail: mascotNode?.getObjectByName("mascot_Tail") || null,
    head: mascotNode?.getObjectByName("mascot_Head") || null
  };

  return { actors, mascot, mission: "" };
}

function resolveSpotForState(actor, stateName) {
  if (stateName === "done") {
    return actor.roofSpot;
  }
  if (stateName !== "idle") {
    return WORK_SPOTS_3D[actor.id] || WORK_SPOTS_3D["web-lead"];
  }
  return actor.relaxSpot;
}

function pickFreeRelaxSpotIndex(sim, actor) {
  const occupied = new Set(
    sim.actors
      .filter((other) => other.id !== actor.id && other.state === "idle")
      .map((other) => other.relaxSpotIdx)
  );
  const diffFloorCandidates = [];
  const sameFloorCandidates = [];
  for (let idx = 0; idx < RELAX_SPOTS_3D.length; idx += 1) {
    if (occupied.has(idx) || idx === actor.relaxSpotIdx) {
      continue;
    }
    if (RELAX_SPOTS_3D[idx].floor !== actor.floor) {
      diffFloorCandidates.push(idx);
    } else {
      sameFloorCandidates.push(idx);
    }
  }
  const pool = diffFloorCandidates.length > 0 ? diffFloorCandidates : sameFloorCandidates;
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
      actor.relaxSpot = RELAX_SPOTS_3D[freeIdx];
      actor.roamTimer = nextRoamDelay();
    }
    const dest = resolveSpotForState(actor, actor.state);
    actor.waypoints = build3DFloorPath({ floor: actor.floor, x: actor.x, y: actor.y, z: actor.z }, dest);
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
  actor.relaxSpot = RELAX_SPOTS_3D[nextIdx];
  actor.roamTimer = nextRoamDelay();
  actor.waypoints = build3DFloorPath({ floor: actor.floor, x: actor.x, y: actor.y, z: actor.z }, actor.relaxSpot);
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
  const maxStep = WALK_SPEED_3D * dt;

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
  actor.floor = target.floor;
  actor.waypoints.shift();
  if (actor.waypoints.length === 0) {
    const finalSpot = resolveSpotForState(actor, actor.state);
    actor.yaw = finalSpot.yaw;
    if (actor.state === "idle") {
      actor.motion = finalSpot.posture === "sit" ? "seated" : "idle";
    } else {
      actor.motion = "seated";
    }
  }
  animateHumanLimbs(actor);
}

function advanceMascot3D(mascot, dt) {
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
  const dest = CORGI_SPOTS_3D[mascot.spotIdx];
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
  mascot.spotIdx = (mascot.spotIdx + 1) % CORGI_SPOTS_3D.length;
  mascot.pauseTimer = 3.0;
}

export function step3DSimulation(sim, dt) {
  const safeDt = Math.min(0.05, Math.max(0.001, dt));
  for (const actor of sim.actors) {
    advanceActor3D(sim, actor, safeDt);
  }
  advanceMascot3D(sim.mascot, safeDt);
}
