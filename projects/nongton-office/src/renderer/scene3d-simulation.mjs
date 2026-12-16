import {
  WORK_SPOTS_3D,
  RELAX_SPOTS_3D,
  ROOF_SPOTS_3D,
  CORGI_SPOTS_3D,
  build3DFloorPath
} from "./scene3d-map.mjs";

const WALK_SPEED_3D = 3.4;
const CORGI_SPEED_3D = 1.25;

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

export function create3DSimulation(roster, sceneRoot) {
  const actors = roster.members.map((member, idx) => {
    const relaxSpot = RELAX_SPOTS_3D[idx % RELAX_SPOTS_3D.length];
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
      motion: "idle",
      waypoints: [],
      relaxSpot,
      roofSpot,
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

export function sync3DStatus(sim, officeStatus) {
  sim.mission = officeStatus.mission || "";
  for (const actor of sim.actors) {
    const entry = officeStatus.teams[actor.id] || { state: "idle", task: "" };
    const changed = actor.state !== entry.state;
    actor.state = entry.state;
    actor.task = entry.task;
    if (changed) {
      const dest = resolveSpotForState(actor, actor.state);
      actor.waypoints = build3DFloorPath({ floor: actor.floor, x: actor.x, y: actor.y, z: actor.z }, dest);
      actor.motion = "walking";
    }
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
    if (armL) armL.rotation.x = Math.sin(actor.clock * 2) * 0.06;
    if (armR) armR.rotation.x = -Math.sin(actor.clock * 2) * 0.06;
  }
  if (head) {
    head.rotation.y = Math.sin(actor.clock * 1.4) * 0.12;
  }
}

function advanceActor3D(actor, dt) {
  actor.clock += dt;
  if (actor.waypoints.length === 0) {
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
    actor.motion = actor.state === "idle" ? "idle" : "seated";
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
    advanceActor3D(actor, safeDt);
  }
  advanceMascot3D(sim.mascot, safeDt);
}
