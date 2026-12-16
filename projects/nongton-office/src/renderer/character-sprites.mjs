import { gridToScreen } from "./iso-math.mjs";

const WALK_STRIDES = [-3, -2, 0, 2, 3, 2, 0, -2];
const WALK_BOBS = [0, -2, -1, 0, 0, -2, -1, 0];

const STATE_BADGE_COLORS = {
  working: "#2563EB",
  reviewing: "#D97706",
  done: "#16A34A",
  blocked: "#DC2626",
  idle: "#64748B"
};

function drawShadow(ctx, x, y, radiusX = 11) {
  ctx.fillStyle = "rgba(38, 24, 16, 0.25)";
  ctx.beginPath();
  ctx.ellipse(x, y + 2, radiusX, 5, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawOutlinedRect(ctx, x, y, width, height, fill) {
  ctx.fillStyle = "#2A1B14";
  ctx.fillRect(x - 1, y - 1, width + 2, height + 2);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, width, height);
}

function drawHairAndAccessories(ctx, look, headX, headY, facing) {
  ctx.fillStyle = look.hair;
  ctx.fillRect(headX - 1, headY - 3, 14, 5);
  if (look.hairStyle === "long" || look.hairStyle === "ponytail" || look.hairStyle === "bob") {
    ctx.fillRect(headX - 2, headY, 3, 11);
    ctx.fillRect(headX + 11, headY, 3, 11);
  }
  if (look.hairStyle === "spiky" || look.hairStyle === "curly") {
    ctx.fillRect(headX + 2, headY - 5, 8, 3);
  }
  if (look.accessory === "headphones") {
    ctx.fillStyle = "#334155";
    ctx.fillRect(headX - 2, headY + 2, 2, 6);
    ctx.fillRect(headX + 12, headY + 2, 2, 6);
    ctx.fillRect(headX, headY - 4, 12, 2);
  }
  if (look.accessory === "glasses" && facing !== "ne" && facing !== "nw") {
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(headX + 2, headY + 4, 3, 2);
    ctx.fillRect(headX + 7, headY + 4, 3, 2);
  }
}

function drawFace(ctx, look, headX, headY, facing) {
  drawOutlinedRect(ctx, headX, headY, 12, 11, look.skin);
  if (facing !== "ne" && facing !== "nw") {
    ctx.fillStyle = "#1F1410";
    ctx.fillRect(headX + 3, headY + 5, 2, 2);
    ctx.fillRect(headX + 7, headY + 5, 2, 2);
  }
  drawHairAndAccessories(ctx, look, headX, headY, facing);
}

function drawNameplate(ctx, x, y, labelText, state) {
  ctx.font = "bold 10px 'Inter', 'Noto Sans Thai', sans-serif";
  const textWidth = ctx.measureText(labelText).width;
  const pillW = Math.max(36, textWidth + 14);
  const pillX = Math.round(x - pillW / 2);
  const pillY = Math.round(y + 6);
  ctx.fillStyle = "rgba(15, 23, 42, 0.84)";
  ctx.fillRect(pillX, pillY, pillW, 15);
  ctx.fillStyle = STATE_BADGE_COLORS[state] || "#64748B";
  ctx.fillRect(pillX + 3, pillY + 5, 5, 5);
  ctx.fillStyle = "#F8FAFC";
  ctx.fillText(labelText, pillX + 11, pillY + 11);
}

function drawSpeechBubble(ctx, x, y, taskText, state) {
  if (!taskText) {
    return;
  }
  const clipped = taskText.length > 28 ? `${taskText.slice(0, 27)}…` : taskText;
  ctx.font = "600 10px 'Inter', 'Noto Sans Thai', sans-serif";
  const boxW = Math.min(188, Math.max(66, ctx.measureText(clipped).width + 16));
  const boxX = Math.round(x - boxW / 2);
  const boxY = Math.round(y - 60);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(boxX, boxY, boxW, 20);
  ctx.strokeStyle = STATE_BADGE_COLORS[state] || "#1D4ED8";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(boxX, boxY, boxW, 20);
  ctx.fillStyle = "#0F172A";
  ctx.fillText(clipped, boxX + 8, boxY + 13);
}

export function drawAgentSprite(ctx, actor, langCode, tick, isSelected, showLabels = true) {
  const pos = gridToScreen(actor.x, actor.y);
  const walkIdx = Math.floor(actor.animClock * 10) % WALK_STRIDES.length;
  const isWalking = actor.motion === "walking";
  const isTyping = actor.motion === "seated" && (actor.state === "working" || actor.state === "reviewing");
  const breathOffset = Math.sin(tick * 0.08 + actor.phaseOffset) > 0.5 ? -1 : 0;
  const hopOffset = actor.state === "done" ? -Math.abs(Math.round(Math.sin(tick * 0.22) * 5)) : 0;
  const bobY = (isWalking ? WALK_BOBS[walkIdx] : breathOffset) + hopOffset;
  const stride = isWalking ? WALK_STRIDES[walkIdx] : 0;
  const seatShift = actor.motion === "seated" ? 5 : 0;

  drawShadow(ctx, pos.x, pos.y);
  if (isSelected) {
    ctx.strokeStyle = "#1D4ED8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(pos.x, pos.y + 2, 15, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  const baseY = pos.y + bobY + seatShift;
  drawOutlinedRect(ctx, pos.x - 5, baseY - 10 + Math.max(0, stride), 4, 8, actor.member.look.pants);
  drawOutlinedRect(ctx, pos.x + 1, baseY - 10 + Math.max(0, -stride), 4, 8, actor.member.look.pants);
  drawOutlinedRect(ctx, pos.x - 6, baseY - 22, 12, 12, actor.member.look.shirt);

  const armSwing = isTyping ? (Math.floor(tick / 5) % 2 === 0 ? -2 : 1) : Math.round(stride * 0.6);
  drawOutlinedRect(ctx, pos.x - 9, baseY - 21 + armSwing, 3, 9, actor.member.look.shirt);
  drawOutlinedRect(ctx, pos.x + 6, baseY - 21 - armSwing, 3, 9, actor.member.look.shirt);
  drawFace(ctx, actor.member.look, pos.x - 6, baseY - 34, actor.facing);

  if (actor.state === "done" && Math.floor(tick / 10) % 2 === 0) {
    ctx.fillStyle = "#FACC15";
    ctx.fillRect(pos.x - 14, baseY - 38, 4, 4);
    ctx.fillRect(pos.x + 11, baseY - 40, 4, 4);
  }

  const displayName = langCode === "en" ? actor.member.nameEn : actor.member.nameTh;
  if (showLabels || isSelected) {
    drawNameplate(ctx, pos.x, pos.y, displayName, actor.state);
  }
  if (actor.state !== "idle") {
    drawSpeechBubble(ctx, pos.x, baseY, actor.task, actor.state);
  }
}

export function drawMascotSprite(ctx, mascotActor, langCode, tick, showLabels = true) {
  const pos = gridToScreen(mascotActor.x, mascotActor.y);
  const isMoving = mascotActor.motion === "walking";
  const trotBob = isMoving ? (Math.floor(tick / 4) % 2 === 0 ? -2 : 0) : 0;
  const tailWag = Math.floor(tick / 6) % 2 === 0 ? -2 : 2;

  drawShadow(ctx, pos.x, pos.y, 9);
  const y = pos.y + trotBob;
  drawOutlinedRect(ctx, pos.x - 8, y - 9, 14, 7, "#E39B4B");
  drawOutlinedRect(ctx, pos.x - 5, y - 6, 8, 4, "#FCF3E3");
  drawOutlinedRect(ctx, pos.x + 4, y - 14, 8, 7, "#E39B4B");
  ctx.fillStyle = "#CC3A34";
  ctx.fillRect(pos.x + 2, y - 8, 6, 3);
  ctx.fillStyle = "#E39B4B";
  ctx.fillRect(pos.x - 11, y - 10 + tailWag, 3, 3);
  ctx.fillStyle = "#1E1612";
  ctx.fillRect(pos.x + 9, y - 12, 2, 2);

  if (!isMoving && Math.floor(tick / 20) % 2 === 0) {
    ctx.font = "bold 9px sans-serif";
    ctx.fillStyle = "#475569";
    ctx.fillText("Zzz", pos.x + 10, y - 19);
  }
  if (showLabels) {
    const label = langCode === "en" ? mascotActor.nameEn : mascotActor.nameTh;
    drawNameplate(ctx, pos.x, pos.y, label, "idle");
  }
}
