const MAX_BUBBLE_CHARS = 34;
const PILL_HEIGHT = 20;
const BUBBLE_HEIGHT = 40;
const LABEL_GAP = 3;

const LOCAL_OFFSETS = Object.freeze([
  [0, 0],
  [0, -18],
  [22, -8],
  [-22, -8],
  [0, 16],
  [26, -18],
  [-26, -18]
]);

export function formatCompactBubble(actor) {
  const rawText = actor.task || (actor.realAgent ? `[${actor.realAgent}]` : "");
  if (!rawText) {
    return "";
  }
  const cleanText = rawText.replace(/\s+/g, " ").trim();
  return cleanText.length > MAX_BUBBLE_CHARS ? `${cleanText.slice(0, MAX_BUBBLE_CHARS - 1)}…` : cleanText;
}

export function shouldShowActorBubble(actor, viewCtx) {
  if (actor.state === "idle") {
    return false;
  }
  if (!formatCompactBubble(actor)) {
    return false;
  }
  if (actor.id === viewCtx.selectedId || actor.state === "blocked") {
    return true;
  }
  const zoomedIn = viewCtx.focusPreset !== "all" || (viewCtx.orthoZoom || 1) >= 1.35;
  if (zoomedIn) {
    return true;
  }
  return !actor.isCrew && actor.id === viewCtx.primaryTeamId;
}

function boxesOverlap(boxA, boxB) {
  const halfW = (boxA.width + boxB.width) * 0.5 + LABEL_GAP;
  if (Math.abs(boxA.x - boxB.x) >= halfW) {
    return false;
  }
  const topA = boxA.y - boxA.height;
  const topB = boxB.y - boxB.height;
  return topA < boxB.y + LABEL_GAP && boxA.y + LABEL_GAP > topB;
}

function clampToStage(px, py, width, height, stageWidth, stageHeight) {
  const minX = width * 0.5 + 8;
  const maxX = Math.max(minX, stageWidth - width * 0.5 - 110);
  const minY = height + 10;
  const maxY = Math.max(minY, stageHeight - 8);
  return {
    x: Math.round(Math.min(maxX, Math.max(minX, px))),
    y: Math.round(Math.min(maxY, Math.max(minY, py)))
  };
}

function resolveTetheredSpot(candidate, placedBoxes, stageWidth, stageHeight) {
  for (const [dx, dy] of LOCAL_OFFSETS) {
    const clamped = clampToStage(
      candidate.x + dx,
      candidate.y + dy,
      candidate.width,
      candidate.height,
      stageWidth,
      stageHeight
    );
    const probe = { ...candidate, x: clamped.x, y: clamped.y };
    if (!placedBoxes.some((other) => boxesOverlap(probe, other))) {
      return probe;
    }
  }
  const exact = clampToStage(candidate.x, candidate.y, candidate.width, candidate.height, stageWidth, stageHeight);
  return { ...candidate, x: exact.x, y: exact.y };
}

export function declutterScreenLabels(rawEntries, stageWidth, stageHeight) {
  const ordered = [...rawEntries].sort((leftEntry, rightEntry) => rightEntry.priority - leftEntry.priority);
  const placedBoxes = [];
  const positionMap = new Map();

  for (const entry of ordered) {
    const height = entry.hasBubble ? BUBBLE_HEIGHT : PILL_HEIGHT;
    const width = entry.hasBubble ? 148 : 66;
    const resolved = resolveTetheredSpot({ ...entry, width, height }, placedBoxes, stageWidth, stageHeight);
    placedBoxes.push(resolved);
    positionMap.set(entry.id, resolved);
  }
  return positionMap;
}
