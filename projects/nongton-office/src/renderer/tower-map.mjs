export const STAGE_WIDTH = 768;
export const STAGE_HEIGHT = 1024;

export const STAIR_LANDINGS = Object.freeze({
  0: { x: 0.74, y: 0.80 },
  1: { x: 0.74, y: 0.65 },
  2: { x: 0.74, y: 0.50 },
  3: { x: 0.74, y: 0.35 },
  4: { x: 0.69, y: 0.21 }
});

export const WORK_STATIONS = Object.freeze({
  "office-lead": { floor: 2, x: 0.60, y: 0.49, pose: "work_sit", zone: "3F Glass Room" },
  "backend-lead": { floor: 2, x: 0.31, y: 0.50, pose: "work_sit", zone: "3F Main Workroom" },
  "research-lead": { floor: 2, x: 0.38, y: 0.53, pose: "work_sit", zone: "3F Main Workroom" },
  "security-lead": { floor: 2, x: 0.47, y: 0.55, pose: "work_sit", zone: "3F Server & Sec" },
  "qa-ops-lead": { floor: 2, x: 0.43, y: 0.49, pose: "work_sit", zone: "3F Main Workroom" },
  "web-lead": { floor: 1, x: 0.26, y: 0.65, pose: "work_sit", zone: "2F Creative Studio" },
  "game-hub-lead": { floor: 1, x: 0.35, y: 0.69, pose: "work_sit", zone: "2F Creative Studio" },
  "product-lead": { floor: 1, x: 0.56, y: 0.67, pose: "work_sit", zone: "2F Meeting Zone" },
  "academic-lead": { floor: 1, x: 0.50, y: 0.73, pose: "work_sit", zone: "2F Study Table" }
});

export const RELAX_SPOTS = Object.freeze([
  { floor: 3, x: 0.30, y: 0.37, pose: "work_sit", activity: "pool" },
  { floor: 3, x: 0.39, y: 0.39, pose: "work_sit", activity: "pool" },
  { floor: 3, x: 0.34, y: 0.32, pose: "idle", activity: "arcade" },
  { floor: 3, x: 0.47, y: 0.41, pose: "work_sit", activity: "bar" },
  { floor: 3, x: 0.56, y: 0.38, pose: "work_sit", activity: "sofa" },
  { floor: 0, x: 0.46, y: 0.83, pose: "work_sit", activity: "coffee" },
  { floor: 0, x: 0.53, y: 0.81, pose: "work_sit", activity: "coffee" },
  { floor: 3, x: 0.62, y: 0.39, pose: "work_sit", activity: "projector" },
  { floor: 0, x: 0.37, y: 0.80, pose: "idle", activity: "lobby" }
]);

export const ROOFTOP_SPOTS = Object.freeze([
  { floor: 4, x: 0.32, y: 0.19, pose: "celebrate" },
  { floor: 4, x: 0.43, y: 0.22, pose: "celebrate" },
  { floor: 4, x: 0.53, y: 0.21, pose: "celebrate" },
  { floor: 4, x: 0.62, y: 0.21, pose: "celebrate" },
  { floor: 4, x: 0.74, y: 0.19, pose: "celebrate" }
]);

export const CORGI_PATROL = Object.freeze([
  { floor: 0, x: 0.50, y: 0.87 },
  { floor: 0, x: 0.56, y: 0.85 },
  { floor: 0, x: 0.44, y: 0.88 },
  { floor: 0, x: 0.52, y: 0.84 }
]);

export const CAMERA_PRESETS = Object.freeze({
  all: { zoom: 1.0, centerX: 0.50, centerY: 0.50 },
  roof: { zoom: 2.05, centerX: 0.50, centerY: 0.18 },
  "4f": { zoom: 2.15, centerX: 0.50, centerY: 0.36 },
  "3f": { zoom: 2.15, centerX: 0.50, centerY: 0.51 },
  "2f": { zoom: 2.15, centerX: 0.50, centerY: 0.67 },
  "1f": { zoom: 2.15, centerX: 0.50, centerY: 0.83 }
});

export function buildMultiFloorPath(startNode, targetNode) {
  if (startNode.floor === targetNode.floor) {
    return [{ floor: targetNode.floor, x: targetNode.x, y: targetNode.y }];
  }
  const pathNodes = [];
  const startLanding = STAIR_LANDINGS[startNode.floor];
  pathNodes.push({ floor: startNode.floor, x: startLanding.x, y: startLanding.y });

  const stepDir = targetNode.floor > startNode.floor ? 1 : -1;
  let currentFloor = startNode.floor;
  while (currentFloor !== targetNode.floor) {
    currentFloor += stepDir;
    const landing = STAIR_LANDINGS[currentFloor];
    pathNodes.push({ floor: currentFloor, x: landing.x, y: landing.y });
  }
  pathNodes.push({ floor: targetNode.floor, x: targetNode.x, y: targetNode.y });
  return pathNodes;
}
