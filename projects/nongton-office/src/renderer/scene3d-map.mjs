export const FLOOR_NAMES = Object.freeze([
  "Floor_1_Lobby",
  "Floor_2_Studio",
  "Floor_3_Workrooms",
  "Floor_4_Lounge",
  "Floor_5_Rooftop"
]);

export const FLOOR_HEIGHTS = Object.freeze([0.30, 5.30, 10.30, 15.30, 20.30]);

export const STAIR_ENTRY = Object.freeze([
  { floor: 0, x: 5.0, y: 0.30, z: 2.35 },
  { floor: 1, x: 5.0, y: 5.30, z: 2.35 },
  { floor: 2, x: 5.0, y: 10.30, z: 2.35 },
  { floor: 3, x: 5.0, y: 15.30, z: 2.35 },
  { floor: 4, x: 5.0, y: 20.30, z: 2.35 }
]);

export const STAIR_TOP = Object.freeze([
  { floor: 1, x: 5.0, y: 5.30, z: -3.20 },
  { floor: 2, x: 5.0, y: 10.30, z: -3.20 },
  { floor: 3, x: 5.0, y: 15.30, z: -3.20 },
  { floor: 4, x: 5.0, y: 20.30, z: -3.20 }
]);

export const WORK_SPOTS_3D = Object.freeze({
  "office-lead": { floor: 2, x: 1.9, y: 10.30, z: -1.9, yaw: 0 },
  "backend-lead": { floor: 2, x: -4.2, y: 10.30, z: -0.95, yaw: Math.PI },
  "research-lead": { floor: 2, x: -1.7, y: 10.30, z: -0.95, yaw: Math.PI },
  "qa-ops-lead": { floor: 2, x: -4.2, y: 10.30, z: 2.35, yaw: Math.PI },
  "security-lead": { floor: 2, x: -1.7, y: 10.30, z: 2.35, yaw: Math.PI },
  "web-lead": { floor: 1, x: -4.2, y: 5.30, z: -0.15, yaw: Math.PI },
  "game-hub-lead": { floor: 1, x: -2.5, y: 5.30, z: 2.45, yaw: Math.PI },
  "product-lead": { floor: 1, x: 1.6, y: 5.30, z: -2.7, yaw: Math.PI },
  "academic-lead": { floor: 1, x: 1.0, y: 5.30, z: 3.0, yaw: Math.PI }
});

export const RELAX_SPOTS_3D = Object.freeze([
  // 1F Lobby, Espresso Bar & Sidewalk Bistro Cafe (floor: 0)
  { floor: 0, x: -0.9, y: 0.30, z: -0.15, yaw: Math.PI, posture: "sit", zone: "1F Espresso Bar" },
  { floor: 0, x: 0.7, y: 0.30, z: -0.15, yaw: Math.PI, posture: "sit", zone: "1F Espresso Bar" },
  { floor: 0, x: -0.5, y: 0.30, z: 3.05, yaw: Math.PI, posture: "sit", zone: "1F Lobby Sofa" },
  { floor: 0, x: 1.9, y: 0.30, z: 2.20, yaw: -Math.PI / 2, posture: "sit", zone: "1F Armchair" },
  { floor: 0, x: 2.04, y: 0.04, z: 5.45, yaw: Math.PI / 2, posture: "sit", zone: "1F Outdoor Bistro" },
  { floor: 0, x: 4.44, y: 0.04, z: 5.45, yaw: Math.PI / 2, posture: "sit", zone: "1F Outdoor Bistro" },
  // 4F Entertainment & Relaxation Lounge (floor: 3)
  { floor: 3, x: -3.3, y: 15.30, z: 2.45, yaw: Math.PI, posture: "stand", zone: "4F Pool Table" },
  { floor: 3, x: -1.6, y: 15.30, z: 1.30, yaw: -Math.PI / 2, posture: "stand", zone: "4F Pool Table" },
  { floor: 3, x: -3.3, y: 15.30, z: -0.35, yaw: Math.PI, posture: "stand", zone: "4F Foosball" },
  { floor: 3, x: -4.1, y: 15.30, z: -2.45, yaw: Math.PI, posture: "stand", zone: "4F Arcade" },
  { floor: 3, x: -2.9, y: 15.30, z: -2.45, yaw: Math.PI, posture: "stand", zone: "4F Arcade" },
  { floor: 3, x: 1.6, y: 15.30, z: -0.40, yaw: Math.PI, posture: "sit", zone: "4F Cinema Sofa" },
  { floor: 3, x: 0.0, y: 15.30, z: -1.90, yaw: Math.PI, posture: "sit", zone: "4F Beanbag" },
  { floor: 3, x: -0.4, y: 15.30, z: 3.25, yaw: Math.PI, posture: "stand", zone: "4F Lounge Bar" },
  // 5F Rooftop Sky Garden (floor: 4)
  { floor: 4, x: -3.5, y: 20.30, z: -0.65, yaw: 0, posture: "sit", zone: "Rooftop Pergola" },
  { floor: 4, x: -0.4, y: 20.30, z: 2.75, yaw: Math.PI, posture: "sit", zone: "Rooftop Picnic" },
  { floor: 4, x: 2.3, y: 20.30, z: 2.15, yaw: Math.PI, posture: "sit", zone: "Rooftop Picnic" },
  { floor: 4, x: 3.8, y: 20.30, z: -0.45, yaw: Math.PI, posture: "stand", zone: "Rooftop BBQ" },
  { floor: 4, x: 4.5, y: 20.30, z: 2.55, yaw: 0.5, posture: "stand", zone: "Rooftop Telescope" }
]);

export const ROOF_SPOTS_3D = Object.freeze([
  { floor: 4, x: -3.5, y: 20.30, z: 0.80, yaw: 0 },
  { floor: 4, x: -0.4, y: 20.30, z: 3.05, yaw: Math.PI },
  { floor: 4, x: 2.3, y: 20.30, z: 2.45, yaw: Math.PI },
  { floor: 4, x: 3.8, y: 20.30, z: -0.25, yaw: Math.PI },
  { floor: 4, x: 4.4, y: 20.30, z: 2.75, yaw: 0.5 }
]);

export const CORGI_SPOTS_3D = Object.freeze([
  { x: 0.4, y: 0.32, z: 2.2 },
  { x: 1.4, y: 0.32, z: 1.7 },
  { x: -0.7, y: 0.32, z: 2.0 },
  { x: 0.5, y: 0.32, z: 1.3 }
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
  all: { targetY: 12.2, orthoZoom: 1.0, perspDist: 38.5 },
  roof: { targetY: 22.0, orthoZoom: 2.0, perspDist: 19.0 },
  "4f": { targetY: 17.5, orthoZoom: 2.0, perspDist: 19.0 },
  "3f": { targetY: 12.5, orthoZoom: 2.0, perspDist: 19.0 },
  "2f": { targetY: 7.5, orthoZoom: 2.0, perspDist: 19.0 },
  "1f": { targetY: 2.5, orthoZoom: 2.0, perspDist: 19.0 }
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
