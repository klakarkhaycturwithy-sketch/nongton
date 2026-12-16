import { buildCorridorWaypoints, resolveFacing, stepTowardsPoint } from "./iso-math.mjs";
import { LOUNGE_SPOTS, MASCOT_WAYPOINTS, getStationForMember } from "./office-map.mjs";

const AGENT_WALK_SPEED = 2.6;
const MASCOT_WALK_SPEED = 1.65;

export function createSimulation(roster) {
  const actors = roster.members.map((member, idx) => {
    const loungeSpot = LOUNGE_SPOTS[idx % LOUNGE_SPOTS.length];
    return {
      id: member.id,
      member,
      x: loungeSpot.x,
      y: loungeSpot.y,
      facing: loungeSpot.facing,
      state: "idle",
      task: "",
      motion: "idle",
      waypoints: [],
      loungeSpot,
      animClock: idx * 0.4,
      phaseOffset: idx * 0.9,
      idleCooldown: 2 + idx * 0.7
    };
  });

  const mascot = {
    id: roster.mascot.id,
    nameTh: roster.mascot.nameTh,
    nameEn: roster.mascot.nameEn,
    x: MASCOT_WAYPOINTS[0].x,
    y: MASCOT_WAYPOINTS[0].y,
    motion: "idle",
    waypointIdx: 0,
    pauseTimer: 2.5
  };

  return { actors, mascot, mission: "" };
}

export function syncSimulationStatus(sim, officeStatus) {
  sim.mission = officeStatus.mission || "";
  for (const actor of sim.actors) {
    const teamEntry = officeStatus.teams[actor.id] || { state: "idle", task: "" };
    const wasActive = actor.state !== "idle";
    const isActive = teamEntry.state !== "idle";
    actor.state = teamEntry.state;
    actor.task = teamEntry.task;

    if (isActive && !wasActive) {
      const station = getStationForMember(actor.member);
      actor.waypoints = buildCorridorWaypoints({ x: actor.x, y: actor.y }, { x: station.seatX, y: station.seatY });
      actor.motion = "walking";
    } else if (!isActive && wasActive) {
      actor.waypoints = buildCorridorWaypoints({ x: actor.x, y: actor.y }, { x: actor.loungeSpot.x, y: actor.loungeSpot.y });
      actor.motion = "walking";
    }
  }
}

function advanceActor(actor, deltaSeconds) {
  actor.animClock += deltaSeconds;
  if (actor.waypoints.length === 0) {
    return;
  }
  const nextPoint = actor.waypoints[0];
  const stepOutcome = stepTowardsPoint({ x: actor.x, y: actor.y }, nextPoint, AGENT_WALK_SPEED * deltaSeconds);
  actor.x = stepOutcome.x;
  actor.y = stepOutcome.y;
  if (Math.hypot(stepOutcome.dx, stepOutcome.dy) > 0.01) {
    actor.facing = resolveFacing(stepOutcome.dx, stepOutcome.dy);
  }
  if (!stepOutcome.arrived) {
    return;
  }
  actor.waypoints.shift();
  if (actor.waypoints.length > 0) {
    return;
  }
  if (actor.state !== "idle") {
    actor.motion = "seated";
    actor.facing = getStationForMember(actor.member).facing;
  } else {
    actor.motion = "idle";
    actor.facing = actor.loungeSpot.facing;
  }
}

function advanceMascot(mascot, deltaSeconds) {
  if (mascot.pauseTimer > 0) {
    mascot.pauseTimer -= deltaSeconds;
    mascot.motion = "idle";
    return;
  }
  const target = MASCOT_WAYPOINTS[mascot.waypointIdx];
  const stepOutcome = stepTowardsPoint({ x: mascot.x, y: mascot.y }, target, MASCOT_WALK_SPEED * deltaSeconds);
  mascot.x = stepOutcome.x;
  mascot.y = stepOutcome.y;
  mascot.motion = "walking";
  if (stepOutcome.arrived) {
    mascot.waypointIdx = (mascot.waypointIdx + 1) % MASCOT_WAYPOINTS.length;
    mascot.pauseTimer = 3.2;
    mascot.motion = "idle";
  }
}

export function stepSimulation(sim, deltaSeconds) {
  const safeDelta = Math.min(0.1, Math.max(0.001, deltaSeconds));
  for (const actor of sim.actors) {
    advanceActor(actor, safeDelta);
  }
  advanceMascot(sim.mascot, safeDelta);
}
