import { STAGE_WIDTH, STAGE_HEIGHT } from "./tower-map.mjs";

const PERGOLA_LIGHTS = [
  [0.22, 0.14], [0.27, 0.155], [0.32, 0.165], [0.37, 0.145],
  [0.42, 0.135], [0.47, 0.13], [0.52, 0.125]
];

const SERVER_LED_ROWS = [0.495, 0.502, 0.509, 0.516];

export function createAmbientFxState() {
  const smokePuffs = Array.from({ length: 7 }, (_, idx) => ({
    phase: idx / 7,
    driftSeed: (idx % 3) - 1
  }));
  return { smokePuffs };
}

function drawStringLights(ctx, timeSec) {
  for (let idx = 0; idx < PERGOLA_LIGHTS.length; idx += 1) {
    const [nx, ny] = PERGOLA_LIGHTS[idx];
    const pulse = 0.55 + 0.45 * Math.sin(timeSec * 2.4 + idx * 0.9);
    const px = Math.round(nx * STAGE_WIDTH);
    const py = Math.round(ny * STAGE_HEIGHT);
    ctx.fillStyle = `rgba(255, 232, 138, ${(0.32 * pulse).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(255, 248, 196, ${(0.88 * pulse).toFixed(2)})`;
    ctx.fillRect(px - 1, py - 1, 3, 3);
  }
}

function drawBbqSmoke(ctx, fxState, timeSec) {
  const originX = 0.62 * STAGE_WIDTH;
  const originY = 0.158 * STAGE_HEIGHT;
  for (const puff of fxState.smokePuffs) {
    const progress = (puff.phase + timeSec * 0.22) % 1;
    const x = Math.round(originX + Math.sin(progress * Math.PI * 2 + puff.driftSeed) * 6 + progress * 4);
    const y = Math.round(originY - progress * 44);
    const size = Math.round(4 + progress * 6);
    const alpha = Math.max(0, (1 - progress) * 0.42);
    ctx.fillStyle = `rgba(248, 245, 238, ${alpha.toFixed(2)})`;
    ctx.fillRect(x - Math.floor(size / 2), y - Math.floor(size / 2), size, size);
  }
}

function drawServerAndScreens(ctx, timeSec, activeFloorSet) {
  const blinkStep = Math.floor(timeSec * 4);
  for (let idx = 0; idx < SERVER_LED_ROWS.length; idx += 1) {
    const lx = Math.round(0.778 * STAGE_WIDTH);
    const ly = Math.round(SERVER_LED_ROWS[idx] * STAGE_HEIGHT);
    ctx.fillStyle = (blinkStep + idx) % 3 === 0 ? "#4ADE80" : "#38BDF8";
    ctx.fillRect(lx, ly, 3, 2);
  }
  if (activeFloorSet.has(2) || activeFloorSet.has(1)) {
    const glowAlpha = (0.14 + 0.08 * Math.sin(timeSec * 6)).toFixed(2);
    ctx.fillStyle = `rgba(56, 189, 248, ${glowAlpha})`;
    ctx.fillRect(Math.round(0.28 * STAGE_WIDTH), Math.round(0.49 * STAGE_HEIGHT), 16, 8);
    ctx.fillRect(Math.round(0.24 * STAGE_WIDTH), Math.round(0.63 * STAGE_HEIGHT), 16, 8);
  }
  const arcadeGlow = blinkStep % 2 === 0 ? "rgba(56, 189, 248, 0.24)" : "rgba(250, 204, 21, 0.24)";
  ctx.fillStyle = arcadeGlow;
  ctx.fillRect(Math.round(0.315 * STAGE_WIDTH), Math.round(0.305 * STAGE_HEIGHT), 16, 12);
}

function drawSwayingLeaves(ctx, timeSec) {
  const sway = Math.round(Math.sin(timeSec * 1.9) * 2);
  const spots = [[0.20, 0.16], [0.50, 0.27], [0.27, 0.85]];
  ctx.fillStyle = "rgba(86, 176, 100, 0.55)";
  for (const [nx, ny] of spots) {
    ctx.fillRect(Math.round(nx * STAGE_WIDTH) + sway, Math.round(ny * STAGE_HEIGHT), 4, 3);
  }
}

export function drawAmbientFxLayer(ctx, fxState, timeSec, activeFloorSet) {
  drawStringLights(ctx, timeSec);
  drawBbqSmoke(ctx, fxState, timeSec);
  drawServerAndScreens(ctx, timeSec, activeFloorSet);
  drawSwayingLeaves(ctx, timeSec);
}
