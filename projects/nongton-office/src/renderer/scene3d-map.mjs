export const FLOOR_NAMES = Object.freeze([
  "Floor_1_Lobby",
  "Floor_2_Studio",
  "Floor_3_Workrooms",
  "Floor_4_Lounge",
  "Floor_5_Rooftop"
]);

export const FLOOR_HEIGHTS = Object.freeze([0.24, 3.24, 6.24, 9.24, 12.24]);

export const STAIR_ENTRY = Object.freeze([
  { floor: 0, x: 4.05, y: 0.24, z: 1.65 },
  { floor: 1, x: 4.05, y: 3.24, z: 1.65 },
  { floor: 2, x: 4.05, y: 6.24, z: 1.65 },
  { floor: 3, x: 4.05, y: 9.24, z: 1.65 },
  { floor: 4, x: 4.05, y: 12.24, z: 1.65 }
]);

export const STAIR_TOP = Object.freeze([
  { floor: 1, x: 4.05, y: 3.24, z: -2.05 },
  { floor: 2, x: 4.05, y: 6.24, z: -2.05 },
  { floor: 3, x: 4.05, y: 9.24, z: -2.05 },
  { floor: 4, x: 4.05, y: 12.24, z: -2.05 }
]);

export const WORK_SPOTS_3D = Object.freeze({
  "office-lead": { floor: 2, x: 1.5, y: 6.24, z: -1.55, yaw: 0 },
  "backend-lead": { floor: 2, x: -3.3, y: 6.24, z: -0.72, yaw: Math.PI },
  "research-lead": { floor: 2, x: -1.4, y: 6.24, z: -0.72, yaw: Math.PI },
  "qa-ops-lead": { floor: 2, x: -3.3, y: 6.24, z: 1.88, yaw: Math.PI },
  "security-lead": { floor: 2, x: -1.4, y: 6.24, z: 1.88, yaw: Math.PI },
  "web-lead": { floor: 1, x: -3.4, y: 3.24, z: 0.08, yaw: Math.PI },
  "game-hub-lead": { floor: 1, x: -2.2, y: 3.24, z: 2.18, yaw: Math.PI },
  "product-lead": { floor: 1, x: 1.2, y: 3.24, z: -2.25, yaw: Math.PI },
  "academic-lead": { floor: 1, x: 0.7, y: 3.24, z: 2.55, yaw: Math.PI }
});

export const RELAX_SPOTS_3D = Object.freeze([
  { floor: 3, x: -2.6, y: 9.24, z: 2.15, yaw: Math.PI },
  { floor: 3, x: -1.2, y: 9.24, z: 1.2, yaw: -Math.PI / 2 },
  { floor: 3, x: -3.2, y: 9.24, z: -1.8, yaw: Math.PI },
  { floor: 3, x: -0.5, y: 9.24, z: 2.65, yaw: Math.PI },
  { floor: 3, x: 1.3, y: 9.24, z: -0.45, yaw: Math.PI },
  { floor: 0, x: -0.4, y: 0.24, z: 0.15, yaw: Math.PI },
  { floor: 0, x: 0.9, y: 0.24, z: 0.15, yaw: Math.PI },
  { floor: 3, x: 2.3, y: 9.24, z: -0.6, yaw: Math.PI },
  { floor: 0, x: -2.2, y: 0.24, z: 1.4, yaw: 0 }
]);

export const ROOF_SPOTS_3D = Object.freeze([
  { floor: 4, x: -2.9, y: 12.24, z: 0.6, yaw: 0 },
  { floor: 4, x: -0.4, y: 12.24, z: 2.4, yaw: Math.PI },
  { floor: 4, x: 1.8, y: 12.24, z: 1.9, yaw: Math.PI },
  { floor: 4, x: 3.0, y: 12.24, z: -0.3, yaw: Math.PI },
  { floor: 4, x: 3.5, y: 12.24, z: 2.2, yaw: 0.5 }
]);

export const CORGI_SPOTS_3D = Object.freeze([
  { x: 0.3, y: 0.26, z: 1.95 },
  { x: 1.1, y: 0.26, z: 1.55 },
  { x: -0.6, y: 0.26, z: 1.75 },
  { x: 0.4, y: 0.26, z: 1.15 }
]);

export const FLOOR_CUTAWAY_MAX = Object.freeze({
  all: 4,
  roof: 4,
  "4f": 3,
  "3f": 2,
  "2f": 1,
  "1f": 0
});

export const FLOOR_CAMERA_TARGETS = Object.freeze({
  all: { targetY: 7.2, orthoZoom: 1.0, perspDist: 25.5 },
  roof: { targetY: 13.5, orthoZoom: 2.1, perspDist: 13.5 },
  "4f": { targetY: 10.5, orthoZoom: 2.1, perspDist: 13.5 },
  "3f": { targetY: 7.5, orthoZoom: 2.1, perspDist: 13.5 },
  "2f": { targetY: 4.5, orthoZoom: 2.1, perspDist: 13.5 },
  "1f": { targetY: 1.5, orthoZoom: 2.1, perspDist: 13.5 }
});

export function build3DFloorPath(startNode, targetNode) {
  if (startNode.floor === targetNode.floor) {
    return [{ floor: targetNode.floor, x: targetNode.x, y: targetNode.y, z: targetNode.z }];
  }
  const route = [];
  let curFloor = startNode.floor;
  const stepDir = targetNode.floor > startNode.floor ? 1 : -1;

  while (curFloor !== targetNode.floor) {
    if (stepDir > 0) {
      const entry = STAIR_ENTRY[curFloor];
      const top = STAIR_TOP[curFloor];
      route.push({ floor: curFloor, x: entry.x, y: entry.y, z: entry.z });
      route.push({ floor: curFloor + 1, x: top.x, y: top.y, z: top.z });
      curFloor += 1;
    } else {
      const top = STAIR_TOP[curFloor - 1];
      const entry = STAIR_ENTRY[curFloor - 1];
      route.push({ floor: curFloor, x: top.x, y: top.y, z: top.z });
      route.push({ floor: curFloor - 1, x: entry.x, y: entry.y, z: entry.z });
      curFloor -= 1;
    }
  }
  route.push({ floor: targetNode.floor, x: targetNode.x, y: targetNode.y, z: targetNode.z });
  return route;
}
