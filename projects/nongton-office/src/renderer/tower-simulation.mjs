import {
  WORK_STATIONS,
  RELAX_SPOTS,
  ROOFTOP_SPOTS,
  CORGI_PATROL,
  buildMultiFloorPath
} from "./tower-map.mjs";

const WALK_SPEED = 0.22;
const CORGI_SPEED = 0.08;

export function createTowerSimulation(roster) {
  const actors = roster.members.map((member, idx) => {
    const relaxSpot = RELAX_SPOTS[idx % RELAX_SPOTS.length];
    const roofSpot = ROOFTOP_SPOTS[idx % ROOFTOP_SPOTS.length];
    return {
      id: member.id,
      member,
      floor: relaxSpot.floor,
      x: relaxSpot.x,
      y: relaxSpot.y,
      state: "idle",
      task: "",
      anim: relaxSpot.pose,
      motion: "idle",
      waypoints: [],
      relaxSpot,
      roofSpot,
      animClock: idx * 0.35
    };
  });

  const mascot = {
    id: roster.mascot.id,
    nameTh: roster.mascot.nameTh,
    nameEn: roster.mascot.nameEn,
    floor: CORGI_PATROL[0].floor,
    x: CORGI_PATROL[0].x,
    y: CORGI_PATROL[0].y,
    anim: "idle",
    waypointIdx: 0,
    pauseTimer: 2.4,
    animClock: 0
  };

  return { actors, mascot, mission: "" };
}

function resolveTargetSpot(actor, nextState) {
  if (nextState === "done") {
    return actor.roofSpot;
  }
  if (nextState !== "idle") {
    return WORK_STATIONS[actor.id] || WORK_STATIONS["web-lead"];
  }
  return actor.relaxSpot;
}

export function syncTowerStatus(sim, officeStatus) {
  sim.mission = officeStatus.mission || "";
  for (const actor of sim.actors) {
    const teamEntry = officeStatus.teams[actor.id] || { state: "idle", task: "" };
    const stateChanged = actor.state !== teamEntry.state;
    actor.state = teamEntry.state;
    actor.task = teamEntry.task;

    if (stateChanged) {
      const target = resolveTargetSpot(actor, actor.state);
      actor.waypoints = buildMultiFloorPath({ floor: actor.floor, x: actor.x, y: actor.y }, target);
      actor.motion = "walking";
    }
  }
}

function resolveWalkAnim(deltaX, deltaY) {
  if (Math.abs(deltaX) >= Math.abs(deltaY)) {
    return deltaX >= 0 ? "walk_right" : "walk_left";
  }
  return deltaY >= 0 ? "walk_front" : "walk_back";
}

function advanceTowerActor(actor, deltaSeconds) {
  actor.animClock += deltaSeconds;
  if (actor.waypoints.length === 0) {
    return;
  }
  const nextNode = actor.waypoints[0];
  const dx = nextNode.x - actor.x;
  const dy = nextNode.y - actor.y;
  const dist = Math.hypot(dx, dy);
  const maxStep = WALK_SPEED * deltaSeconds;

  if (dist > maxStep) {
    actor.x += (dx / dist) * maxStep;
    actor.y += (dy / dist) * maxStep;
    actor.anim = resolveWalkAnim(dx, dy);
    return;
  }

  actor.x = nextNode.x;
  actor.y = nextNode.y;
  actor.floor = nextNode.floor;
  actor.waypoints.shift();
  if (actor.waypoints.length > 0) {
    return;
  }
  const finalSpot = resolveTargetSpot(actor, actor.state);
  actor.motion = actor.state === "idle" ? "idle" : "seated";
  actor.anim = actor.state === "done" ? "celebrate" : finalSpot.pose;
}

function advanceMascot(mascot, deltaSeconds) {
  mascot.animClock += deltaSeconds;
  if (mascot.pauseTimer > 0) {
    mascot.pauseTimer -= deltaSeconds;
    mascot.anim = mascot.pauseTimer > 1.8 ? "sleep" : "idle";
    return;
  }
  const target = CORGI_PATROL[mascot.waypointIdx];
  const dx = target.x - mascot.x;
  const dy = target.y - mascot.y;
  const dist = Math.hypot(dx, dy);
  const maxStep = CORGI_SPEED * deltaSeconds;
  if (dist > maxStep) {
    mascot.x += (dx / dist) * maxStep;
    mascot.y += (dy / dist) * maxStep;
    mascot.anim = resolveWalkAnim(dx, dy);
    return;
  }
  mascot.x = target.x;
  mascot.y = target.y;
  mascot.waypointIdx = (mascot.waypointIdx + 1) % CORGI_PATROL.length;
  mascot.pauseTimer = 3.6;
  mascot.anim = "idle";
}

export function stepTowerSimulation(sim, deltaSeconds) {
  const safeDelta = Math.min(0.05, Math.max(0.001, deltaSeconds));
  for (const actor of sim.actors) {
    advanceTowerActor(actor, safeDelta);
  }
  advanceMascot(sim.mascot, safeDelta);
}
