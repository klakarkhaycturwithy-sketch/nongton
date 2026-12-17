import { buildVillageMapFromLayout, buildVillagePath, resolveCrewPodSpot } from "./village-map.mjs";
import { lerpAngle, animateArticulatedActor, animateArticulatedCorgi } from "./scene3d-animator.mjs";

const WALK_SPEED = 5.4;
const CLIMB_SPEED = 2.85;
const CORGI_SPEED = 1.65;

function findLimbs(rootObj, prefix) {
  return {
    root: rootObj,
    bodyPivot: rootObj?.getObjectByName(`${prefix}_BodyPivot`) || null,
    legL: rootObj?.getObjectByName(`${prefix}_Leg_L`) || null,
    legR: rootObj?.getObjectByName(`${prefix}_Leg_R`) || null,
    shinL: rootObj?.getObjectByName(`${prefix}_Shin_L`) || null,
    shinR: rootObj?.getObjectByName(`${prefix}_Shin_R`) || null,
    armL: rootObj?.getObjectByName(`${prefix}_Arm_L`) || null,
    armR: rootObj?.getObjectByName(`${prefix}_Arm_R`) || null,
    forearmL: rootObj?.getObjectByName(`${prefix}_Forearm_L`) || null,
    forearmR: rootObj?.getObjectByName(`${prefix}_Forearm_R`) || null,
    head: rootObj?.getObjectByName(`${prefix}_Head`) || null,
    props: {
      coffee: rootObj?.getObjectByName(`${prefix}_Prop_Coffee`) || null,
      poolCue: rootObj?.getObjectByName(`${prefix}_Prop_PoolCue`) || null,
      paddle: rootObj?.getObjectByName(`${prefix}_Prop_Paddle`) || null,
      clipboard: rootObj?.getObjectByName(`${prefix}_Prop_Clipboard`) || null,
      spatula: rootObj?.getObjectByName(`${prefix}_Prop_Spatula`) || null
    }
  };
}

function initHingedDoors(villageMap, sceneRoot) {
  const doors = [];
  for (const spec of Object.values(villageMap.doors || {})) {
    doors.push({
      ...spec,
      node: sceneRoot ? sceneRoot.getObjectByName(spec.pivotName) : null,
      openFrac: 0,
      holdTimer: 0
    });
  }
  return doors;
}

function nextRoamDelay(seedOffset = 0) {
  return 13 + ((Math.random() * 14 + seedOffset) % 14);
}

function buildHeadActors(roster, villageMap, sceneRoot) {
  return (roster.members || []).map((member, idx) => {
    const spotIdx = villageMap.initialRelaxAssignment[member.id] ?? (idx % villageMap.relaxSpots.length);
    const relaxSpot = villageMap.relaxSpots[spotIdx];
    const celebrateSpot = villageMap.celebrateSpots[idx % villageMap.celebrateSpots.length];
    const node = sceneRoot ? sceneRoot.getObjectByName(`Char_${member.id}`) : null;
    const limbs = findLimbs(node, member.id);
    return {
      id: member.id,
      member,
      isCrew: false,
      departmentId: member.id,
      parentTeamId: member.id,
      realAgent: "",
      visible: true,
      floor: relaxSpot.floor || 0,
      zone: relaxSpot.zone,
      x: relaxSpot.x,
      y: relaxSpot.y,
      z: relaxSpot.z,
      yaw: relaxSpot.yaw,
      targetYaw: relaxSpot.yaw,
      state: "idle",
      task: "",
      motion: relaxSpot.posture === "sit" ? "seated" : "idle",
      activity: relaxSpot.activity || "stand",
      isClimbing: false,
      doorPushTimer: 0,
      coffeeCarryTimer: relaxSpot.activity === "coffee" ? 18 : 0,
      waypoints: [],
      relaxSpotIdx: spotIdx,
      relaxSpot,
      celebrateSpot,
      roamTimer: 10 + idx * 2.3,
      clock: idx * 0.6,
      limbs
    };
  });
}

function buildCrewActors(roster, villageMap, sceneRoot) {
  const crewActors = [];
  for (const dept of roster.departments || []) {
    const headDesk = villageMap.workSpots[dept.headId] || villageMap.workSpots["web-lead"];
    (dept.crew || []).forEach((crewEntry, crewIdx) => {
      const podSpot = resolveCrewPodSpot(headDesk, crewIdx);
      const stationSpot = villageMap.crewStations?.[crewEntry.id] || podSpot;
      const celebrateSpot = villageMap.celebrateSpots[(crewActors.length + crewIdx) % villageMap.celebrateSpots.length];
      const node = sceneRoot ? sceneRoot.getObjectByName(`Char_${crewEntry.id}`) : null;
      if (node) {
        node.visible = false;
      }
      const limbs = findLimbs(node, crewEntry.id);
      crewActors.push({
        id: crewEntry.id,
        member: {
          ...crewEntry,
          role: crewEntry.roleEn || crewEntry.roleTh,
          agent: crewEntry.id
        },
        isCrew: true,
        crewIndex: crewIdx,
        departmentId: dept.id,
        parentTeamId: dept.headId,
        realAgent: "",
        visible: false,
        floor: podSpot.floor || 0,
        zone: podSpot.zone,
        x: podSpot.x,
        y: podSpot.y,
        z: podSpot.z,
        yaw: podSpot.yaw,
        targetYaw: podSpot.yaw,
        state: "idle",
        task: "",
        motion: "idle",
        activity: "stand",
        isClimbing: false,
        doorPushTimer: 0,
        coffeeCarryTimer: 0,
        waypoints: [],
        relaxSpotIdx: -1,
        relaxSpot: podSpot,
        briefingSpot: podSpot,
        workSpot: stationSpot,
        crewPhase: "idle",
        briefingTimer: 0,
        celebrateSpot,
        roamTimer: 999,
        clock: crewIdx * 0.5,
        limbs
      });
    });
  }
  return crewActors;
}

export function createVillageSimulation(roster, layout, sceneRoot) {
  const villageMap = buildVillageMapFromLayout(layout);
  const actors = buildHeadActors(roster, villageMap, sceneRoot);
  const crewActors = buildCrewActors(roster, villageMap, sceneRoot);
  const allActors = [...actors, ...crewActors];

  const mascotHome = villageMap.corgiSpots[0];
  const mascotNode = sceneRoot ? sceneRoot.getObjectByName("Char_mascot") : null;
  const mascot = {
    id: roster.mascot.id,
    nameTh: roster.mascot.nameTh,
    nameEn: roster.mascot.nameEn,
    x: mascotHome.x,
    y: mascotHome.y,
    z: mascotHome.z,
    yaw: 0,
    spotIdx: 0,
    pauseTimer: 2.2,
    clock: 0,
    node: mascotNode,
    bodyPivot: mascotNode?.getObjectByName("mascot_BodyPivot") || null,
    tail: mascotNode?.getObjectByName("mascot_Tail") || null,
    head: mascotNode?.getObjectByName("mascot_Head") || null,
    legFL: mascotNode?.getObjectByName("mascot_Leg_FL") || null,
    legFR: mascotNode?.getObjectByName("mascot_Leg_FR") || null,
    legBL: mascotNode?.getObjectByName("mascot_Leg_BL") || null,
    legBR: mascotNode?.getObjectByName("mascot_Leg_BR") || null
  };

  for (const actor of allActors) {
    animateArticulatedActor(actor);
  }
  animateArticulatedCorgi(mascot, false);

  return {
    actors,
    crewActors,
    allActors,
    mascot,
    doors: initHingedDoors(villageMap, sceneRoot),
    mission: "",
    focusedDepartmentId: null,
    lastOfficeStatus: null,
    villageMap
  };
}

function resolveSpotForState(sim, actor, stateName) {
  if (actor.isCrew) {
    if (stateName === "done") {
      return actor.celebrateSpot;
    }
    if (actor.crewPhase === "to_briefing" || actor.crewPhase === "briefing") {
      return actor.briefingSpot;
    }
    return actor.workSpot;
  }
  if (stateName === "done") {
    return actor.celebrateSpot;
  }
  if (stateName !== "idle") {
    return sim.villageMap.workSpots[actor.id] || sim.villageMap.workSpots["web-lead"];
  }
  return actor.relaxSpot;
}

function pickFreeRelaxSpotIndex(sim, actor) {
  const spots = sim.villageMap.relaxSpots;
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
    if (spots[idx].zone !== actor.zone) {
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

function spawnCrewAtBuildingDoor(sim, crewActor, destSpot) {
  const doorSpec = sim.villageMap.doors[destSpot.zone];
  if (!doorSpec?.outside || !doorSpec?.inside) {
    crewActor.zone = destSpot.zone;
    crewActor.floor = destSpot.floor || 0;
    crewActor.x = destSpot.x;
    crewActor.y = destSpot.y;
    crewActor.z = destSpot.z;
    crewActor.yaw = destSpot.yaw;
    crewActor.targetYaw = destSpot.yaw;
    crewActor.waypoints = [];
    crewActor.activity = "stand";
    crewActor.motion = "idle";
    return;
  }
  const staggerX = (crewActor.crewIndex - 1.5) * 0.42;
  const staggerZ = 0.25 + crewActor.crewIndex * 0.35;
  crewActor.zone = doorSpec.outside.zone;
  crewActor.floor = 0;
  crewActor.x = doorSpec.outside.x + staggerX;
  crewActor.y = doorSpec.outside.y;
  crewActor.z = doorSpec.outside.z + staggerZ;
  crewActor.yaw = Math.PI;
  crewActor.targetYaw = Math.PI;
  crewActor.activity = "stand";
  crewActor.waypoints = [
    { ...doorSpec.outside },
    { ...doorSpec.inside },
    ...buildVillagePath(doorSpec.inside, destSpot, sim.villageMap)
  ];
  crewActor.motion = "walking";
}

function resolveCrewAssignment(sim, crewActor, teamEntry) {
  const activeCrewList = Array.isArray(teamEntry.activeCrew) ? teamEntry.activeCrew : [];
  const matchedSlot = activeCrewList.find((slot) => slot.slotId === crewActor.id) || null;
  const isTeamActive = teamEntry.state !== "idle";
  const isFocusedDept = sim.focusedDepartmentId === crewActor.departmentId;
  const fallbackVisible = isTeamActive && activeCrewList.length === 0 && crewActor.crewIndex < 3;
  const shouldShow = Boolean(matchedSlot || fallbackVisible || isFocusedDept);
  if (matchedSlot) {
    return { shouldShow, state: matchedSlot.state, task: matchedSlot.task, realAgent: matchedSlot.realAgent || "" };
  }
  return {
    shouldShow,
    state: isTeamActive ? teamEntry.state : "idle",
    task: isTeamActive ? teamEntry.task : "",
    realAgent: ""
  };
}

function syncSingleCrewVisibility(sim, crewActor, teamEntry) {
  const assignment = resolveCrewAssignment(sim, crewActor, teamEntry);
  const wasVisible = crewActor.visible;
  crewActor.visible = assignment.shouldShow;
  if (crewActor.limbs.root) {
    crewActor.limbs.root.visible = assignment.shouldShow;
  }
  if (!assignment.shouldShow) {
    crewActor.state = "idle";
    crewActor.task = "";
    crewActor.realAgent = "";
    crewActor.waypoints = [];
    return;
  }

  const stateChanged = crewActor.state !== assignment.state;
  crewActor.state = assignment.state;
  crewActor.task = assignment.task;
  crewActor.realAgent = assignment.realAgent;

  const destSpot = resolveSpotForState(sim, crewActor, assignment.state);
  if (!wasVisible) {
    const startWithBriefing = assignment.state !== "done";
    crewActor.crewPhase = startWithBriefing ? "to_briefing" : "celebrating";
    crewActor.briefingTimer = 0;
    const entryTarget = startWithBriefing ? crewActor.briefingSpot : destSpot;
    spawnCrewAtBuildingDoor(sim, crewActor, entryTarget);
    animateArticulatedActor(crewActor);
    return;
  }
  if (stateChanged) {
    if (assignment.state === "done") {
      crewActor.crewPhase = "celebrating";
    } else if (crewActor.crewPhase === "celebrating" || crewActor.crewPhase === "idle") {
      crewActor.crewPhase = "to_station";
    }
    const targetSpot = resolveSpotForState(sim, crewActor, assignment.state);
    crewActor.waypoints = buildVillagePath(
      { zone: crewActor.zone, floor: crewActor.floor, x: crewActor.x, y: crewActor.y, z: crewActor.z },
      targetSpot,
      sim.villageMap
    );
    crewActor.motion = "walking";
  }
}

export function syncDynamicSquads(sim) {
  const teamsMap = sim.lastOfficeStatus?.teams || {};
  for (const crewActor of sim.crewActors) {
    const teamEntry = teamsMap[crewActor.parentTeamId] || { state: "idle", task: "", activeCrew: [] };
    syncSingleCrewVisibility(sim, crewActor, teamEntry);
  }
}

export function setFocusedDepartment(sim, departmentId) {
  sim.focusedDepartmentId = departmentId || null;
  syncDynamicSquads(sim);
}

export function syncVillageStatus(sim, officeStatus) {
  sim.mission = officeStatus.mission || "";
  sim.lastOfficeStatus = officeStatus;
  for (const actor of sim.actors) {
    const entry = officeStatus.teams[actor.id] || { state: "idle", task: "", activeCrew: [] };
    const changed = actor.state !== entry.state;
    actor.state = entry.state;
    actor.task = entry.task;
    if (!changed) {
      continue;
    }
    if (actor.state === "idle") {
      const freeIdx = pickFreeRelaxSpotIndex(sim, actor);
      actor.relaxSpotIdx = freeIdx;
      actor.relaxSpot = sim.villageMap.relaxSpots[freeIdx];
      actor.roamTimer = nextRoamDelay();
    }
    const dest = resolveSpotForState(sim, actor, actor.state);
    actor.waypoints = buildVillagePath(
      { zone: actor.zone, floor: actor.floor, x: actor.x, y: actor.y, z: actor.z },
      dest,
      sim.villageMap
    );
    actor.motion = "walking";
  }
  syncDynamicSquads(sim);
}

function triggerIdleRoam(sim, actor, dt) {
  if (actor.isCrew || actor.state !== "idle") {
    return;
  }
  actor.roamTimer -= dt;
  if (actor.roamTimer > 0) {
    return;
  }
  if (actor.activity === "coffee") {
    actor.coffeeCarryTimer = 18.0;
  }
  const nextIdx = pickFreeRelaxSpotIndex(sim, actor);
  actor.relaxSpotIdx = nextIdx;
  actor.relaxSpot = sim.villageMap.relaxSpots[nextIdx];
  actor.roamTimer = nextRoamDelay();
  actor.waypoints = buildVillagePath(
    { zone: actor.zone, floor: actor.floor, x: actor.x, y: actor.y, z: actor.z },
    actor.relaxSpot,
    sim.villageMap
  );
  actor.motion = "walking";
}

function advanceCrewBriefing(sim, actor, dt) {
  if (!actor.isCrew || actor.crewPhase !== "briefing") {
    return;
  }
  actor.briefingTimer -= dt;
  if (actor.briefingTimer > 0) {
    return;
  }
  actor.crewPhase = "to_station";
  actor.waypoints = buildVillagePath(
    { zone: actor.zone, floor: actor.floor, x: actor.x, y: actor.y, z: actor.z },
    actor.workSpot,
    sim.villageMap
  );
  actor.motion = "walking";
}

function handleActorArrival(sim, actor) {
  actor.isClimbing = false;
  if (actor.isCrew && actor.crewPhase === "to_briefing") {
    actor.crewPhase = "briefing";
    actor.briefingTimer = 2.0;
    actor.targetYaw = actor.briefingSpot.yaw;
    actor.activity = "briefing";
    actor.motion = "idle";
    return;
  }
  if (actor.isCrew && actor.crewPhase === "to_station") {
    actor.crewPhase = "at_station";
  }
  const finalSpot = resolveSpotForState(sim, actor, actor.state);
  actor.targetYaw = finalSpot.yaw;
  actor.activity = finalSpot.activity || "stand";
  if (actor.activity === "coffee") {
    actor.coffeeCarryTimer = 18.0;
  }
  actor.motion = finalSpot.posture === "sit" ? "seated" : "idle";
}

function advanceActor(sim, actor, dt) {
  if (!actor.visible) {
    return;
  }
  actor.clock += dt;
  actor.doorPushTimer = Math.max(0, actor.doorPushTimer - dt);
  if (actor.coffeeCarryTimer > 0 && actor.activity !== "coffee") {
    actor.coffeeCarryTimer = Math.max(0, actor.coffeeCarryTimer - dt);
  }
  if (actor.waypoints.length === 0) {
    actor.isClimbing = false;
    actor.yaw = lerpAngle(actor.yaw, actor.targetYaw, Math.min(1, dt * 8));
    advanceCrewBriefing(sim, actor, dt);
    triggerIdleRoam(sim, actor, dt);
    animateArticulatedActor(actor);
    return;
  }
  const target = actor.waypoints[0];
  actor.isClimbing = Boolean(target.climb);
  const dx = target.x - actor.x;
  const dy = target.y - actor.y;
  const dz = target.z - actor.z;
  const dist = Math.hypot(dx, dy, dz);
  const maxStep = (actor.isClimbing ? CLIMB_SPEED : WALK_SPEED) * dt;

  if (dist > maxStep) {
    actor.x += (dx / dist) * maxStep;
    actor.y += (dy / dist) * maxStep;
    actor.z += (dz / dist) * maxStep;
    if (Math.hypot(dx, dz) > 0.02) {
      actor.targetYaw = Math.atan2(dx, dz);
      actor.yaw = lerpAngle(actor.yaw, actor.targetYaw, Math.min(1, dt * 11));
    }
    animateArticulatedActor(actor);
    return;
  }
  actor.x = target.x;
  actor.y = target.y;
  actor.z = target.z;
  actor.floor = target.floor ?? actor.floor;
  actor.zone = target.zone || actor.zone;
  actor.waypoints.shift();
  if (actor.waypoints.length === 0) {
    handleActorArrival(sim, actor);
  }
  animateArticulatedActor(actor);
}

function stepHingedDoors(sim, dt) {
  const timing = sim.villageMap.doorTiming;
  for (const door of sim.doors) {
    let triggered = false;
    for (const actor of sim.allActors) {
      if (!actor.visible) {
        continue;
      }
      const horizDist = Math.hypot(actor.x - door.x, actor.z - door.z);
      const vertDist = Math.abs(actor.y - door.y);
      if (horizDist <= timing.triggerRadius && vertDist <= 1.8) {
        triggered = true;
        if (door.openFrac < 0.85 && actor.motion === "walking") {
          actor.doorPushTimer = 0.35;
        }
      }
    }
    if (triggered) {
      door.holdTimer = timing.holdSec;
      door.openFrac = Math.min(1, door.openFrac + dt / timing.openSec);
    } else if (door.holdTimer > 0) {
      door.holdTimer = Math.max(0, door.holdTimer - dt);
    } else {
      door.openFrac = Math.max(0, door.openFrac - dt / timing.closeSec);
    }
    if (door.node) {
      const eased = door.openFrac * door.openFrac * (3 - 2 * door.openFrac);
      door.node.rotation.y = eased * timing.openAngleRad;
    }
  }
}

function advanceMascot(sim, mascot, dt) {
  mascot.clock += dt;
  if (mascot.pauseTimer > 0) {
    mascot.pauseTimer -= dt;
    animateArticulatedCorgi(mascot, false);
    return;
  }
  const spots = sim.villageMap.corgiSpots;
  const dest = spots[mascot.spotIdx % spots.length];
  const dx = dest.x - mascot.x;
  const dz = dest.z - mascot.z;
  const dist = Math.hypot(dx, dz);
  const step = CORGI_SPEED * dt;
  if (dist > step) {
    mascot.x += (dx / dist) * step;
    mascot.z += (dz / dist) * step;
    mascot.yaw = lerpAngle(mascot.yaw, Math.atan2(dx, dz), Math.min(1, dt * 10));
    animateArticulatedCorgi(mascot, true);
    return;
  }
  mascot.x = dest.x;
  mascot.z = dest.z;
  mascot.spotIdx = (mascot.spotIdx + 1) % spots.length;
  mascot.pauseTimer = 3.2;
  animateArticulatedCorgi(mascot, false);
}

export function stepVillageSimulation(sim, dt) {
  const safeDt = Math.min(0.05, Math.max(0.001, dt));
  for (const actor of sim.allActors) {
    advanceActor(sim, actor, safeDt);
  }
  stepHingedDoors(sim, safeDt);
  advanceMascot(sim, sim.mascot, safeDt);
}
