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

export function buildVillageMapFromLayout(layout) {
  const chairOffset = layout.chairOffsetY ?? -0.62;
  const workSpots = {};
  for (const [memberId, desk] of Object.entries(layout.desks)) {
    const pos = blenderToThree(desk.bx, desk.by + chairOffset, desk.bz);
    workSpots[memberId] = {
      zone: desk.zone,
      floor: desk.floor || 0,
      ...pos,
      yaw: Math.PI,
      posture: "sit"
    };
  }

  const relaxSpots = layout.relaxSpots.map((spot) => ({
    zone: spot.zone,
    label: spot.label,
    floor: 0,
    ...blenderToThree(spot.bx, spot.by, spot.bz),
    yaw: spot.yaw,
    posture: spot.posture || "stand"
  }));

  const celebrateSpots = layout.celebrateSpots.map((spot) => ({
    zone: spot.zone,
    floor: 0,
    ...blenderToThree(spot.bx, spot.by, spot.bz),
    yaw: spot.yaw,
    posture: "stand"
  }));

  const corgiSpots = layout.corgiSpots.map((spot) => blenderToThree(spot.bx, spot.by, spot.bz));

  const portals = {};
  for (const [zoneKey, nodes] of Object.entries(layout.portals)) {
    portals[zoneKey] = nodes.map((node) => ({
      zone: node.zone,
      floor: 0,
      ...blenderToThree(node.bx, node.by, node.bz)
    }));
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
    relaxSpots,
    celebrateSpots,
    corgiSpots,
    portals,
    cameraPresets,
    initialRelaxAssignment: layout.initialRelaxAssignment || {}
  };
}

export function buildVillagePath(startNode, targetNode, portals) {
  const startZone = startNode.zone || "plaza";
  const endZone = targetNode.zone || "plaza";
  if (startZone === endZone) {
    return [{ zone: endZone, floor: targetNode.floor || 0, x: targetNode.x, y: targetNode.y, z: targetNode.z }];
  }
  const route = [];
  const exitChain = portals[startZone] || [];
  for (const node of exitChain) {
    route.push({ ...node });
  }
  const enterChain = portals[endZone] || [];
  for (let idx = enterChain.length - 1; idx >= 0; idx -= 1) {
    route.push({ ...enterChain[idx] });
  }
  route.push({ zone: endZone, floor: targetNode.floor || 0, x: targetNode.x, y: targetNode.y, z: targetNode.z });
  return route;
}
