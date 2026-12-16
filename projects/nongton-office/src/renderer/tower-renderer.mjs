import { STAGE_WIDTH, STAGE_HEIGHT, CAMERA_PRESETS } from "./tower-map.mjs";

const STATE_BADGE_COLORS = {
  working: "#2563EB",
  reviewing: "#D97706",
  done: "#16A34A",
  blocked: "#DC2626",
  idle: "#64748B"
};

const HUMAN_ROW_INDEX = {
  idle: { row: 0, frames: 4, fps: 4 },
  walk_front: { row: 1, frames: 8, fps: 10 },
  walk_back: { row: 2, frames: 8, fps: 10 },
  walk_left: { row: 3, frames: 8, fps: 10 },
  walk_right: { row: 4, frames: 8, fps: 10 },
  work_sit: { row: 5, frames: 4, fps: 6 },
  celebrate: { row: 6, frames: 4, fps: 6 }
};

const MASCOT_ROW_INDEX = {
  idle: { row: 0, frames: 4, fps: 5 },
  walk_front: { row: 1, frames: 6, fps: 9 },
  walk_back: { row: 2, frames: 6, fps: 9 },
  walk_left: { row: 3, frames: 6, fps: 9 },
  walk_right: { row: 4, frames: 6, fps: 9 },
  sleep: { row: 5, frames: 4, fps: 3 }
};

function loadImage(srcUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = srcUrl;
  });
}

export async function loadTowerAssets(roster) {
  const backdropImg = await loadImage("../../assets/office-tower-5f.jpg");
  const offscreen = document.createElement("canvas");
  offscreen.width = STAGE_WIDTH;
  offscreen.height = STAGE_HEIGHT;
  const offCtx = offscreen.getContext("2d");
  offCtx.imageSmoothingEnabled = false;
  if (backdropImg) {
    offCtx.drawImage(backdropImg, 0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  } else {
    offCtx.fillStyle = "#DFD8CB";
    offCtx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  }

  const sheets = {};
  const loadJobs = roster.members.map(async (member) => {
    sheets[member.id] = await loadImage(`../../assets/sprites/${member.id}.png`);
  });
  loadJobs.push(loadImage("../../assets/sprites/mascot.png").then((img) => { sheets.mascot = img; }));
  await Promise.all(loadJobs);

  return { staticLayer: offscreen, sheets };
}

export function createCameraState() {
  return {
    preset: "all",
    zoom: 1.0,
    centerX: 0.50,
    centerY: 0.50,
    targetZoom: 1.0,
    targetCenterX: 0.50,
    targetCenterY: 0.50
  };
}

export function setCameraPreset(camera, presetKey) {
  const preset = CAMERA_PRESETS[presetKey] || CAMERA_PRESETS.all;
  camera.preset = presetKey;
  camera.targetZoom = preset.zoom;
  camera.targetCenterX = preset.centerX;
  camera.targetCenterY = preset.centerY;
}

export function stepCamera(camera, deltaSeconds) {
  const ease = Math.min(1, deltaSeconds * 8);
  camera.zoom += (camera.targetZoom - camera.zoom) * ease;
  camera.centerX += (camera.targetCenterX - camera.centerX) * ease;
  camera.centerY += (camera.targetCenterY - camera.centerY) * ease;
}

export function computeCameraTransform(camera, viewW, viewH) {
  const fitScale = Math.min(viewW / STAGE_WIDTH, viewH / STAGE_HEIGHT);
  const scale = fitScale * camera.zoom;
  const offsetX = Math.round(viewW / 2 - camera.centerX * STAGE_WIDTH * scale);
  const offsetY = Math.round(viewH / 2 - camera.centerY * STAGE_HEIGHT * scale);
  return { scale, offsetX, offsetY };
}

export function screenToStage(screenX, screenY, camera, viewW, viewH) {
  const { scale, offsetX, offsetY } = computeCameraTransform(camera, viewW, viewH);
  return {
    x: (screenX - offsetX) / (STAGE_WIDTH * scale),
    y: (screenY - offsetY) / (STAGE_HEIGHT * scale)
  };
}

function drawNameplate(ctx, x, y, text, state) {
  ctx.font = "bold 9px 'Inter', 'Noto Sans Thai', sans-serif";
  const width = Math.max(30, ctx.measureText(text).width + 12);
  const rx = Math.round(x - width / 2);
  const ry = Math.round(y + 2);
  ctx.fillStyle = "rgba(15, 23, 42, 0.86)";
  ctx.fillRect(rx, ry, width, 13);
  ctx.fillStyle = STATE_BADGE_COLORS[state] || "#64748B";
  ctx.fillRect(rx + 3, ry + 4, 4, 4);
  ctx.fillStyle = "#F8FAFC";
  ctx.fillText(text, rx + 9, ry + 10);
}

function drawBubble(ctx, x, y, taskText, state) {
  if (!taskText) {
    return;
  }
  const clipped = taskText.length > 26 ? `${taskText.slice(0, 25)}…` : taskText;
  ctx.font = "600 9px 'Inter', 'Noto Sans Thai', sans-serif";
  const boxW = Math.min(165, Math.max(58, ctx.measureText(clipped).width + 12));
  const rx = Math.round(x - boxW / 2);
  const ry = Math.round(y - 54);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(rx, ry, boxW, 17);
  ctx.strokeStyle = STATE_BADGE_COLORS[state] || "#1D4ED8";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(rx, ry, boxW, 17);
  ctx.fillStyle = "#0F172A";
  ctx.fillText(clipped, rx + 6, ry + 11);
}

export function drawTowerSprite(ctx, sheet, actor, langCode, isSelected, showLabels) {
  if (!sheet) {
    return;
  }
  const spec = HUMAN_ROW_INDEX[actor.anim] || HUMAN_ROW_INDEX.idle;
  const frameIdx = Math.floor(actor.animClock * spec.fps) % spec.frames;
  const px = Math.round(actor.x * STAGE_WIDTH);
  const py = Math.round(actor.y * STAGE_HEIGHT);
  const drawW = 34;
  const drawH = 46;

  if (isSelected) {
    ctx.strokeStyle = "#1D4ED8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(px, py, 14, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.drawImage(sheet, frameIdx * 32, spec.row * 44, 32, 44, Math.round(px - drawW / 2), Math.round(py - drawH + 4), drawW, drawH);

  const label = langCode === "en" ? actor.member.nameEn : actor.member.nameTh;
  if (showLabels || isSelected) {
    drawNameplate(ctx, px, py, label, actor.state);
  }
  if (actor.state !== "idle") {
    drawBubble(ctx, px, py, actor.task, actor.state);
  }
}

export function drawTowerMascot(ctx, sheet, mascot, langCode, showLabels) {
  if (!sheet) {
    return;
  }
  const spec = MASCOT_ROW_INDEX[mascot.anim] || MASCOT_ROW_INDEX.idle;
  const frameIdx = Math.floor(mascot.animClock * spec.fps) % spec.frames;
  const px = Math.round(mascot.x * STAGE_WIDTH);
  const py = Math.round(mascot.y * STAGE_HEIGHT);
  ctx.drawImage(sheet, frameIdx * 32, spec.row * 32, 32, 32, Math.round(px - 16), Math.round(py - 26), 32, 32);
  if (showLabels) {
    const label = langCode === "en" ? mascot.nameEn : mascot.nameTh;
    drawNameplate(ctx, px, py, label, "idle");
  }
}
