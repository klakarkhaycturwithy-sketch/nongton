const MAX_BUBBLE_CHARS = 34;
const PILL_HEIGHT = 20;
const BUBBLE_HEIGHT = 42;
const LABEL_GAP = 4;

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
  return zoomedIn || !actor.isCrew;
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

function nudgeNonOverlapping(candidate, placedBoxes, stageWidth, stageHeight) {
  const minX = candidate.width * 0.5 + 8;
  const maxX = Math.max(minX, stageWidth - candidate.width * 0.5 - 110);
  const minY = candidate.height + 10;
  const maxY = Math.max(minY, stageHeight - 8);
  let nextX = Math.min(maxX, Math.max(minX, candidate.x));
  let nextY = Math.min(maxY, Math.max(minY, candidate.y));

  for (let pass = 0; pass < 8; pass += 1) {
    const collider = placedBoxes.find((other) => boxesOverlap({ ...candidate, x: nextX, y: nextY }, other));
    if (!collider) {
      break;
    }
    const pushUp = collider.y - collider.height - LABEL_GAP;
    if (pushUp >= minY) {
      nextY = pushUp;
    } else {
      const shiftDir = nextX <= collider.x ? -1 : 1;
      nextX = Math.min(maxX, Math.max(minX, nextX + shiftDir * (candidate.width * 0.55)));
    }
  }
  return { ...candidate, x: Math.round(nextX), y: Math.round(nextY) };
}

export function declutterScreenLabels(rawEntries, stageWidth, stageHeight) {
  const ordered = [...rawEntries].sort((leftEntry, rightEntry) => rightEntry.priority - leftEntry.priority);
  const placedBoxes = [];
  const positionMap = new Map();

  for (const entry of ordered) {
    const height = entry.hasBubble ? BUBBLE_HEIGHT : PILL_HEIGHT;
    const width = entry.hasBubble ? 156 : 74;
    const resolved = nudgeNonOverlapping({ ...entry, width, height }, placedBoxes, stageWidth, stageHeight);
    placedBoxes.push(resolved);
    positionMap.set(entry.id, resolved);
  }
  return positionMap;
}
