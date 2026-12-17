export const VILLAGE_ZONE_LABELS = Object.freeze({
  all: { th: "ทั้งหมู่บ้าน", en: "All Village" },
  entrance: { th: "ซุ้มประตู", en: "Entrance" },
  dev: { th: "บ้าน Dev", en: "Dev Cottage" },
  creative: { th: "สตูดิโอกระจก", en: "Creative Hub" },
  townhall: { th: "ศาลากลาง", en: "Town Hall" },
  lounge: { th: "บ้านพักผ่อน", en: "Lounge" },
  garden: { th: "สวนดาดฟ้า", en: "Sky Garden" },
  plaza: { th: "ลานน้ำพุ", en: "Central Plaza" }
});

function blenderToThree(bx, by, bz) {
  return { x: bx, y: bz, z: -by };
}

function mapWaypoint(node) {
  return {
    zone: node.zone,
    floor: node.floor || 0,
    ...blenderToThree(node.bx, node.by, node.bz),
    climb: Boolean(node.climb),
    doorId: node.doorId || null
  };
}

function buildDoorsFromLayout(layout) {
  const doors = {};
  for (const [doorId, spec] of Object.entries(layout.doors || {})) {
    doors[doorId] = {
      id: doorId,
      pivotName: spec.pivotName,
      ...blenderToThree(spec.bx, spec.by, spec.bz),
      outside: spec.outside ? mapWaypoint({ ...spec.outside, doorId }) : null,
      inside: spec.inside ? mapWaypoint({ ...spec.inside, doorId }) : null
    };
  }
  return doors;
}

function buildStairsFromLayout(layout) {
  const stairs = {};
  for (const [stairKey, nodes] of Object.entries(layout.stairs || {})) {
    stairs[stairKey] = nodes.map(mapWaypoint);
  }
  return stairs;
}

function buildCrewStationsFromLayout(layout) {
  const stations = {};
  for (const [crewId, spec] of Object.entries(layout.crewStations || {})) {
    stations[crewId] = {
      zone: spec.zone,
      floor: spec.floor || 0,
      ...blenderToThree(spec.bx, spec.by, spec.bz),
      yaw: spec.yaw ?? Math.PI,
      posture: spec.posture || "stand",
      activity: spec.activity || "type"
    };
  }
  return stations;
}

export const CREW_POD_OFFSETS = Object.freeze([
  { dx: -0.82, dz: 1.0, yaw: 2.65 },
  { dx: 0.0, dz: 1.25, yaw: Math.PI },
  { dx: 0.82, dz: 1.0, yaw: -2.65 },
  { dx: -0.88, dz: 0.28, yaw: 1.85 }
]);

export function resolveCrewPodSpot(headSpot, crewIndex) {
  const offset = CREW_POD_OFFSETS[crewIndex % CREW_POD_OFFSETS.length];
  return {
    zone: headSpot.zone,
    floor: headSpot.floor || 0,
    x: headSpot.x + offset.dx,
    y: headSpot.y,
    z: headSpot.z + offset.dz,
    yaw: offset.yaw,
    posture: "stand",
    activity: "type"
  };
}

export function buildVillageMapFromLayout(layout) {
  const chairOffset = layout.chairOffsetY ?? -0.62;
  const workSpots = {};
  for (const [memberId, desk] of Object.entries(layout.desks)) {
    workSpots[memberId] = {
      zone: desk.zone,
      floor: desk.floor || 0,
      ...blenderToThree(desk.bx, desk.by + chairOffset, desk.bz),
      yaw: Math.PI,
      posture: "sit",
      activity: "type"
    };
  }

  const relaxSpots = layout.relaxSpots.map((spot) => ({
    zone: spot.zone,
    label: spot.label,
    floor: spot.floor || 0,
    ...blenderToThree(spot.bx, spot.by, spot.bz),
    yaw: spot.yaw,
    posture: spot.posture || "stand",
    activity: spot.activity || spot.posture || "stand"
  }));

  const celebrateSpots = layout.celebrateSpots.map((spot) => ({
    zone: spot.zone,
    floor: spot.floor || 0,
    ...blenderToThree(spot.bx, spot.by, spot.bz),
    yaw: spot.yaw,
    posture: "stand",
    activity: "done"
  }));

  const corgiSpots = layout.corgiSpots.map((spot) => blenderToThree(spot.bx, spot.by, spot.bz));
  const portals = {};
  for (const [zoneKey, nodes] of Object.entries(layout.portals)) {
    portals[zoneKey] = nodes.map(mapWaypoint);
  }
  const cameraPresets = {};
  for (const [presetKey, cam] of Object.entries(layout.cameraPresets)) {
    const target = blenderToThree(cam.bx, cam.by, cam.bz);
    cameraPresets[presetKey] = {
      targetX: target.x,
      targetY: target.y,
      targetZ: target.z,
      orthoZoom: cam.orthoZoom
    };
  }

  return {
    workSpots,
    crewStations: buildCrewStationsFromLayout(layout),
    relaxSpots,
    celebrateSpots,
    corgiSpots,
    portals,
    doors: buildDoorsFromLayout(layout),
    doorTiming: layout.doorTiming || { openSec: 0.35, holdSec: 0.9, closeSec: 0.7, triggerRadius: 2.35, openAngleRad: 1.48 },
    stairs: buildStairsFromLayout(layout),
    cameraPresets,
    initialRelaxAssignment: layout.initialRelaxAssignment || {}
  };
}

function appendStairSegment(route, zone, fromFloor, toFloor, stairs) {
  if (!stairs || fromFloor === toFloor) {
    return;
  }
  let cur = fromFloor;
  const dir = toFloor > fromFloor ? 1 : -1;
  while (cur !== toFloor) {
    const low = dir > 0 ? cur : cur - 1;
    const high = low + 1;
    const chain = stairs[`${zone}_${low}_${high}`];
    if (chain) {
      const ordered = dir > 0 ? chain : [...chain].reverse();
      for (let idx = 0; idx < ordered.length; idx += 1) {
        const pt = ordered[idx];
        route.push({ ...pt, climb: idx > 0 && idx < ordered.length - 1 ? true : pt.climb });
      }
    }
    cur += dir;
  }
}

export function buildVillagePath(startNode, targetNode, villageMap) {
  const portals = villageMap.portals || villageMap;
  const stairs = villageMap.stairs || {};
  const startZone = startNode.zone || "plaza";
  const endZone = targetNode.zone || "plaza";
  const startFloor = startNode.floor || 0;
  const endFloor = targetNode.floor || 0;
  const route = [];

  if (startZone === endZone) {
    appendStairSegment(route, startZone, startFloor, endFloor, stairs);
    route.push({ zone: endZone, floor: endFloor, x: targetNode.x, y: targetNode.y, z: targetNode.z, climb: false, doorId: null });
    return route;
  }

  appendStairSegment(route, startZone, startFloor, 0, stairs);
  for (const node of portals[startZone] || []) {
    route.push({ ...node });
  }
  const enterChain = portals[endZone] || [];
  for (let idx = enterChain.length - 1; idx >= 0; idx -= 1) {
    route.push({ ...enterChain[idx] });
  }
  appendStairSegment(route, endZone, 0, endFloor, stairs);
  route.push({ zone: endZone, floor: endFloor, x: targetNode.x, y: targetNode.y, z: targetNode.z, climb: false, doorId: null });
  return route;
}
