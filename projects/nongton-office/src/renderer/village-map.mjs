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

export const VILLAGE_WORK_SPOTS = Object.freeze({
  "backend-lead": { zone: "dev", floor: 0, x: -12.8, y: 0.44, z: 1.5, yaw: Math.PI, posture: "sit" },
  "security-lead": { zone: "dev", floor: 0, x: -10.7, y: 0.44, z: 1.5, yaw: Math.PI, posture: "sit" },
  "qa-ops-lead": { zone: "dev", floor: 1, x: -12.8, y: 3.16, z: 1.4, yaw: Math.PI, posture: "sit" },
  "game-hub-lead": { zone: "dev", floor: 1, x: -10.0, y: 3.16, z: 1.4, yaw: Math.PI, posture: "sit" },
  "web-lead": { zone: "creative", floor: 0, x: -4.7, y: 0.74, z: -4.2, yaw: Math.PI, posture: "sit" },
  "academic-lead": { zone: "creative", floor: 1, x: -3.6, y: 3.76, z: -4.4, yaw: Math.PI, posture: "sit" },
  "office-lead": { zone: "townhall", floor: 1, x: -3.4, y: 3.58, z: -11.5, yaw: Math.PI, posture: "sit" },
  "product-lead": { zone: "townhall", floor: 1, x: -0.4, y: 3.58, z: -9.9, yaw: Math.PI, posture: "sit" },
  "research-lead": { zone: "townhall", floor: 0, x: -0.4, y: 0.52, z: -11.4, yaw: Math.PI, posture: "sit" }
});

export const VILLAGE_RELAX_SPOTS = Object.freeze([
  { zone: "plaza", floor: 0, x: 3.0, y: 0.11, z: 2.7, yaw: -2.2, posture: "sit" },
  { zone: "plaza", floor: 0, x: -0.6, y: 0.11, z: 2.7, yaw: 2.2, posture: "sit" },
  { zone: "plaza", floor: 0, x: 3.0, y: 0.11, z: 6.3, yaw: -0.8, posture: "sit" },
  { zone: "plaza", floor: 0, x: -0.6, y: 0.11, z: 6.3, yaw: 0.8, posture: "sit" },
  { zone: "plaza", floor: 0, x: -1.7, y: 0.11, z: 5.5, yaw: -1.3, posture: "stand" },
  { zone: "plaza", floor: 0, x: 0.4, y: 0.11, z: 2.2, yaw: -1.6, posture: "stand" },
  { zone: "plaza", floor: 0, x: 8.6, y: 0.10, z: 9.5, yaw: 0.2, posture: "sit" },
  { zone: "plaza", floor: 0, x: 10.9, y: 0.10, z: 7.7, yaw: -0.2, posture: "sit" },
  { zone: "plaza", floor: 0, x: 4.8, y: 0.10, z: 5.8, yaw: -0.7, posture: "sit" },
  { zone: "lounge", floor: 0, x: 8.1, y: 0.62, z: 2.0, yaw: Math.PI, posture: "stand" },
  { zone: "lounge", floor: 0, x: 5.4, y: 0.62, z: -0.4, yaw: Math.PI, posture: "stand" },
  { zone: "lounge", floor: 0, x: 6.3, y: 0.62, z: -0.4, yaw: Math.PI, posture: "stand" },
  { zone: "lounge", floor: 0, x: 8.8, y: 0.62, z: 4.9, yaw: Math.PI, posture: "stand" },
  { zone: "lounge", floor: 0, x: 10.7, y: 0.62, z: 1.8, yaw: Math.PI, posture: "sit" },
  { zone: "garden", floor: 0, x: 8.5, y: 2.34, z: -10.1, yaw: 0.0, posture: "sit" },
  { zone: "garden", floor: 0, x: 13.0, y: 2.34, z: -9.0, yaw: -1.5, posture: "sit" },
  { zone: "garden", floor: 0, x: 12.6, y: 0.10, z: -3.4, yaw: 1.2, posture: "stand" },
  { zone: "entrance", floor: 0, x: -2.8, y: 0.10, z: 11.4, yaw: 0.3, posture: "stand" }
]);

export const VILLAGE_CELEBRATE_SPOTS = Object.freeze([
  { zone: "garden", floor: 0, x: 8.4, y: 2.34, z: -7.5, yaw: 0.2, posture: "stand" },
  { zone: "garden", floor: 0, x: 11.2, y: 2.34, z: -7.4, yaw: -0.3, posture: "stand" },
  { zone: "plaza", floor: 0, x: 1.2, y: 0.11, z: 1.8, yaw: 0.0, posture: "stand" },
  { zone: "plaza", floor: 0, x: 2.6, y: 0.11, z: 4.5, yaw: -1.2, posture: "stand" },
  { zone: "townhall", floor: 2, x: -0.9, y: 6.60, z: -9.6, yaw: 0.0, posture: "stand" }
]);

export const VILLAGE_CORGI_SPOTS = Object.freeze([
  { x: -3.8, y: 0.10, z: 12.55 },
  { x: -2.4, y: 0.10, z: 9.2 },
  { x: 0.2, y: 0.11, z: 6.4 },
  { x: 2.9, y: 0.11, z: 4.5 },
  { x: -1.0, y: 0.11, z: 7.4 }
]);

export const VILLAGE_CAMERA_PRESETS = Object.freeze({
  all: { targetX: 0.0, targetY: 2.2, targetZ: 0.0, orthoZoom: 1.0 },
  entrance: { targetX: -4.2, targetY: 1.1, targetZ: 11.2, orthoZoom: 2.2 },
  dev: { targetX: -11.0, targetY: 2.7, targetZ: 1.8, orthoZoom: 2.1 },
  creative: { targetX: -5.0, targetY: 2.8, targetZ: -4.4, orthoZoom: 2.1 },
  townhall: { targetX: -1.6, targetY: 4.4, targetZ: -10.6, orthoZoom: 1.95 },
  lounge: { targetX: 8.2, targetY: 1.6, targetZ: 1.4, orthoZoom: 2.15 },
  garden: { targetX: 10.6, targetY: 3.1, targetZ: -8.2, orthoZoom: 2.0 }
});

const ZONE_PORTALS = Object.freeze({
  plaza: [{ zone: "plaza", floor: 0, x: 1.2, y: 0.11, z: 2.4 }],
  entrance: [
    { zone: "entrance", floor: 0, x: -2.6, y: 0.11, z: 9.6 },
    { zone: "plaza", floor: 0, x: 0.4, y: 0.11, z: 6.2 }
  ],
  dev: [
    { zone: "dev", floor: 0, x: -8.2, y: 0.44, z: 3.1 },
    { zone: "plaza", floor: 0, x: -5.1, y: 0.56, z: 2.6 },
    { zone: "plaza", floor: 0, x: -2.2, y: 0.11, z: 2.6 }
  ],
  creative: [
    { zone: "creative", floor: 0, x: -4.8, y: 0.74, z: -2.0 },
    { zone: "plaza", floor: 0, x: -4.8, y: 0.62, z: -1.3 },
    { zone: "plaza", floor: 0, x: -2.2, y: 0.11, z: 0.4 }
  ],
  townhall: [
    { zone: "townhall", floor: 0, x: -1.4, y: 0.11, z: -7.6 },
    { zone: "plaza", floor: 0, x: -0.2, y: 0.11, z: -2.4 }
  ],
  lounge: [
    { zone: "lounge", floor: 0, x: 6.7, y: 0.62, z: 5.5 },
    { zone: "plaza", floor: 0, x: 4.5, y: 0.11, z: 4.2 }
  ],
  garden: [
    { zone: "garden", floor: 0, x: 6.25, y: 2.34, z: -6.4 },
    { zone: "garden", floor: 0, x: 6.25, y: 0.11, z: -4.4 },
    { zone: "plaza", floor: 0, x: 2.6, y: 0.11, z: -1.2 }
  ]
});

export function buildVillagePath(startNode, targetNode) {
  const startZone = startNode.zone || "plaza";
  const endZone = targetNode.zone || "plaza";
  if (startZone === endZone) {
    return [{ zone: endZone, floor: targetNode.floor || 0, x: targetNode.x, y: targetNode.y, z: targetNode.z }];
  }
  const route = [];
  const exitChain = ZONE_PORTALS[startZone] || [];
  for (const node of exitChain) {
    route.push({ ...node });
  }
  const enterChain = ZONE_PORTALS[endZone] || [];
  for (let idx = enterChain.length - 1; idx >= 0; idx -= 1) {
    route.push({ ...enterChain[idx] });
  }
  route.push({ zone: endZone, floor: targetNode.floor || 0, x: targetNode.x, y: targetNode.y, z: targetNode.z });
  return route;
}
