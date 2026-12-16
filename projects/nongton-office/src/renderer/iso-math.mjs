export const TILE_WIDTH = 52;
export const TILE_HEIGHT = 26;
export const ORIGIN_X = 480;
export const ORIGIN_Y = 128;

export function gridToScreen(gridX, gridY, elevation = 0) {
  const screenX = ORIGIN_X + (gridX - gridY) * (TILE_WIDTH / 2);
  const screenY = ORIGIN_Y + (gridX + gridY) * (TILE_HEIGHT / 2) - elevation;
  return { x: Math.round(screenX), y: Math.round(screenY) };
}

export function computeDepthKey(gridX, gridY, layerBias = 0) {
  return (gridX + gridY) * 100 + layerBias;
}

export function stepTowardsPoint(currentPoint, targetPoint, maxStep) {
  const deltaX = targetPoint.x - currentPoint.x;
  const deltaY = targetPoint.y - currentPoint.y;
  const distance = Math.hypot(deltaX, deltaY);
  if (distance <= maxStep || distance === 0) {
    return { x: targetPoint.x, y: targetPoint.y, arrived: true, dx: deltaX, dy: deltaY };
  }
  const ratio = maxStep / distance;
  return {
    x: currentPoint.x + deltaX * ratio,
    y: currentPoint.y + deltaY * ratio,
    arrived: false,
    dx: deltaX,
    dy: deltaY
  };
}

export function resolveFacing(deltaX, deltaY) {
  if (Math.abs(deltaX) >= Math.abs(deltaY)) {
    return deltaX >= 0 ? "se" : "nw";
  }
  return deltaY >= 0 ? "sw" : "ne";
}

export function buildCorridorWaypoints(startPoint, goalPoint) {
  const hubAisle = { x: 7.5, y: 5.2 };
  const distance = Math.hypot(goalPoint.x - startPoint.x, goalPoint.y - startPoint.y);
  if (distance < 3.2) {
    return [{ x: goalPoint.x, y: goalPoint.y }];
  }
  return [
    { x: hubAisle.x, y: startPoint.y < 5 ? 4.8 : 5.4 },
    { x: goalPoint.x < 8 ? 7.4 : 8.2, y: goalPoint.y },
    { x: goalPoint.x, y: goalPoint.y }
  ];
}
