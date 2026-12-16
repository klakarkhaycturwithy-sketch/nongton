import { TILE_WIDTH, TILE_HEIGHT, gridToScreen } from "./iso-math.mjs";
import { MAP_COLS, MAP_ROWS, DESK_STATIONS, getFloorZone } from "./office-map.mjs";

const FLOOR_COLORS = {
  devPit: ["#D4CEC3", "#CBC4B8"],
  pantry: ["#D8B182", "#CFA574"],
  leadOffice: ["#CCA172", "#C49767"],
  lounge: ["#C79765", "#BD8D5B"]
};

export function drawIsoTile(ctx, gridX, gridY, fillColor, strokeColor = "rgba(58,38,24,0.12)") {
  const center = gridToScreen(gridX, gridY);
  const halfW = TILE_WIDTH / 2;
  const halfH = TILE_HEIGHT / 2;
  ctx.beginPath();
  ctx.moveTo(center.x, center.y - halfH);
  ctx.lineTo(center.x + halfW, center.y);
  ctx.lineTo(center.x, center.y + halfH);
  ctx.lineTo(center.x - halfW, center.y);
  ctx.closePath();
  ctx.fillStyle = fillColor;
  ctx.fill();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 1;
  ctx.stroke();
}

export function drawIsoBox(ctx, gridX, gridY, sizeX, sizeY, height, colors) {
  const topN = gridToScreen(gridX, gridY, height);
  const topE = gridToScreen(gridX + sizeX, gridY, height);
  const topS = gridToScreen(gridX + sizeX, gridY + sizeY, height);
  const topW = gridToScreen(gridX, gridY + sizeY, height);
  const botE = gridToScreen(gridX + sizeX, gridY, 0);
  const botS = gridToScreen(gridX + sizeX, gridY + sizeY, 0);
  const botW = gridToScreen(gridX, gridY + sizeY, 0);

  fillPoly(ctx, [topN, topE, topS, topW], colors.top, colors.outline);
  fillPoly(ctx, [topW, topS, botS, botW], colors.left, colors.outline);
  fillPoly(ctx, [topE, topS, botS, botE], colors.right, colors.outline);
}

function fillPoly(ctx, points, fillColor, strokeColor = "#2E1E16") {
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let idx = 1; idx < points.length; idx += 1) {
    ctx.lineTo(points[idx].x, points[idx].y);
  }
  ctx.closePath();
  ctx.fillStyle = fillColor;
  ctx.fill();
  if (strokeColor) {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

function drawFoundationSlab(ctx) {
  const slabDepth = 16;
  const leftCorner = gridToScreen(0, MAP_ROWS, 0);
  const southCorner = gridToScreen(MAP_COLS, MAP_ROWS, 0);
  const rightCorner = gridToScreen(MAP_COLS, 0, 0);
  fillPoly(
    ctx,
    [leftCorner, southCorner, { x: southCorner.x, y: southCorner.y + slabDepth }, { x: leftCorner.x, y: leftCorner.y + slabDepth }],
    "#7A6352",
    "#3A281E"
  );
  fillPoly(
    ctx,
    [southCorner, rightCorner, { x: rightCorner.x, y: rightCorner.y + slabDepth }, { x: southCorner.x, y: southCorner.y + slabDepth }],
    "#634E40",
    "#3A281E"
  );
}

function drawBackWalls(ctx, tick) {
  const wallHeight = 112;
  const nwTop = gridToScreen(0, 0, wallHeight);
  const neTop = gridToScreen(MAP_COLS, 0, wallHeight);
  const swTop = gridToScreen(0, MAP_ROWS, wallHeight);
  const nwBot = gridToScreen(0, 0, 0);
  const neBot = gridToScreen(MAP_COLS, 0, 0);
  const swBot = gridToScreen(0, MAP_ROWS, 0);

  fillPoly(ctx, [nwTop, swTop, swBot, nwBot], "#B4674E", "#3B241A");
  fillPoly(ctx, [nwTop, neTop, neBot, nwBot], "#DFD4C3", "#3B241A");
  drawBrickPattern(ctx, wallHeight);
  drawWallWindows(ctx);
  drawWallDecor(ctx, tick);
  drawTimberBeams(ctx, wallHeight, tick);
}

function drawBrickPattern(ctx, wallHeight) {
  ctx.strokeStyle = "rgba(82, 42, 28, 0.28)";
  ctx.lineWidth = 1;
  for (let row = 14; row < wallHeight; row += 12) {
    const startPt = gridToScreen(0, 0.3, row);
    const endPt = gridToScreen(0, MAP_ROWS - 0.3, row);
    ctx.beginPath();
    ctx.moveTo(startPt.x, startPt.y);
    ctx.lineTo(endPt.x, endPt.y);
    ctx.stroke();
  }
}

function drawWallWindows(ctx) {
  const windowRanges = [[1.4, 4.2], [5.8, 8.6]];
  for (const [startY, endY] of windowRanges) {
    const p1 = gridToScreen(0, startY, 92);
    const p2 = gridToScreen(0, endY, 92);
    const p3 = gridToScreen(0, endY, 36);
    const p4 = gridToScreen(0, startY, 36);
    fillPoly(ctx, [p1, p2, p3, p4], "#F6F0D8", "#4A3122");
    const midTop = gridToScreen(0, (startY + endY) / 2, 92);
    const midBot = gridToScreen(0, (startY + endY) / 2, 36);
    ctx.strokeStyle = "#5B3B28";
    ctx.beginPath();
    ctx.moveTo(midTop.x, midTop.y);
    ctx.lineTo(midBot.x, midBot.y);
    ctx.stroke();
  }
}

function drawTimberBeams(ctx, wallHeight, tick) {
  const beamLeft = gridToScreen(0, 4.4, wallHeight - 4);
  const beamRight = gridToScreen(9.2, 4.4, wallHeight - 4);
  ctx.strokeStyle = "#8C5934";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(beamLeft.x, beamLeft.y);
  ctx.lineTo(beamRight.x, beamRight.y);
  ctx.stroke();
  ctx.strokeStyle = "#4A2E1A";
  ctx.lineWidth = 1;
  ctx.stroke();

  const bulbGlow = Math.floor(tick / 20) % 2 === 0 ? "#FEF08A" : "#FDE047";
  for (let step = 1; step <= 7; step += 1) {
    const ratio = step / 8;
    const bulbX = Math.round(beamLeft.x + (beamRight.x - beamLeft.x) * ratio);
    const bulbY = Math.round(beamLeft.y + (beamRight.y - beamLeft.y) * ratio + 6 + Math.sin(ratio * Math.PI) * 5);
    ctx.fillStyle = "rgba(254, 240, 138, 0.35)";
    ctx.beginPath();
    ctx.arc(bulbX, bulbY, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = bulbGlow;
    ctx.fillRect(bulbX - 2, bulbY - 2, 4, 4);
  }
}

function drawWallDecor(ctx, tick) {
  const clockPos = gridToScreen(0.05, 9.6, 76);
  ctx.fillStyle = "#FAF8F2";
  ctx.beginPath();
  ctx.arc(clockPos.x, clockPos.y, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#3B241A";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  const angle = (tick * 0.02) % (Math.PI * 2);
  ctx.beginPath();
  ctx.moveTo(clockPos.x, clockPos.y);
  ctx.lineTo(clockPos.x + Math.cos(angle) * 5, clockPos.y + Math.sin(angle) * 5);
  ctx.stroke();

  const p1 = gridToScreen(0.05, 4.7, 84);
  const p2 = gridToScreen(0.05, 5.5, 84);
  const p3 = gridToScreen(0.05, 5.5, 62);
  const p4 = gridToScreen(0.05, 4.7, 62);
  fillPoly(ctx, [p1, p2, p3, p4], "#F8FAFC", "#4A3122");
}

function drawGlassOfficeAndWhiteboard(ctx, activeCount) {
  const p1 = gridToScreen(4, 4.3, 86);
  const p2 = gridToScreen(8.8, 4.3, 86);
  const p3 = gridToScreen(8.8, 4.3, 0);
  const p4 = gridToScreen(4, 4.3, 0);
  fillPoly(ctx, [p1, p2, p3, p4], "rgba(182, 220, 240, 0.28)", "#364552");

  const wb1 = gridToScreen(6.5, 0.15, 76);
  const wb2 = gridToScreen(8.6, 0.15, 76);
  const wb3 = gridToScreen(8.6, 0.15, 36);
  const wb4 = gridToScreen(6.5, 0.15, 36);
  fillPoly(ctx, [wb1, wb2, wb3, wb4], "#FAFBFD", "#506070");

  for (let dot = 0; dot < 4; dot += 1) {
    const dotPos = gridToScreen(6.9 + dot * 0.42, 0.18, 56 - (dot % 2) * 8);
    ctx.fillStyle = dot < activeCount ? "#2563EB" : "#CBD5E1";
    ctx.fillRect(dotPos.x - 3, dotPos.y - 3, 6, 6);
  }
}

function drawCoffeeBar(ctx) {
  drawIsoBox(ctx, 9.6, 0.4, 1.0, 1.0, 52, { top: "#E2E8F0", left: "#CBD5E1", right: "#94A3B8", outline: "#334155" });
  drawIsoBox(ctx, 10.9, 0.4, 2.5, 0.9, 26, { top: "#B88454", left: "#9A693E", right: "#7D522D", outline: "#3B241A" });
  drawIsoBox(ctx, 9.8, 2.1, 2.6, 0.7, 24, { top: "#D9B382", left: "#A87446", right: "#8A5B32", outline: "#3B241A" });
  drawIsoBox(ctx, 12.6, 1.6, 0.8, 0.8, 34, { top: "#93C5FD", left: "#E2E8F0", right: "#CBD5E1", outline: "#334155" });
}

function drawBookshelfAndBins(ctx) {
  drawIsoBox(ctx, 0.25, 4.4, 0.65, 1.15, 42, { top: "#A67346", left: "#855832", right: "#6B4424", outline: "#3B241A" });
  drawIsoBox(ctx, 0.35, 6.2, 0.45, 0.45, 15, { top: "#22C55E", left: "#16A34A", right: "#15803D", outline: "#1E293B" });
  drawIsoBox(ctx, 0.35, 6.8, 0.45, 0.45, 15, { top: "#3B82F6", left: "#2563EB", right: "#1D4ED8", outline: "#1E293B" });
}

function drawArcadeAndLounge(ctx, tick) {
  drawBookshelfAndBins(ctx);
  drawIsoBox(ctx, 0.3, 9.2, 0.9, 1.1, 48, { top: "#3B4252", left: "#1D4ED8", right: "#1E3A8A", outline: "#1E1B24" });
  const screenPos = gridToScreen(0.95, 9.6, 30);
  ctx.fillStyle = Math.floor(tick / 18) % 2 === 0 ? "#38BDF8" : "#FACC15";
  ctx.fillRect(screenPos.x - 4, screenPos.y - 5, 8, 9);

  drawIsoTile(ctx, 10.2, 7.8, "#E8D5B7", "#C29B6B");
  drawIsoTile(ctx, 11.1, 7.8, "#E8D5B7", "#C29B6B");
  drawIsoBox(ctx, 9.6, 6.2, 2.2, 0.9, 18, { top: "#E6D5BD", left: "#CFC0A8", right: "#B5A58E", outline: "#4A3A2C" });
  drawIsoBox(ctx, 9.8, 7.6, 1.5, 0.9, 10, { top: "#A67346", left: "#855832", right: "#6B4424", outline: "#3B241A" });
  const beanbagPt = gridToScreen(11.6, 8.9, 8);
  ctx.fillStyle = "#D96B43";
  ctx.beginPath();
  ctx.ellipse(beanbagPt.x, beanbagPt.y, 15, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#3B241A";
  ctx.stroke();

  drawPlant(ctx, 1.2, 10.5);
  drawPlant(ctx, 8.8, 10.5);
  drawPlant(ctx, 12.6, 6.8);
}

function drawPlant(ctx, gridX, gridY) {
  drawIsoBox(ctx, gridX, gridY, 0.55, 0.55, 11, { top: "#B85D3B", left: "#9A4A2D", right: "#7D3920", outline: "#3B241A" });
  const leafBase = gridToScreen(gridX + 0.25, gridY + 0.25, 18);
  ctx.fillStyle = "#3E8E4A";
  ctx.beginPath();
  ctx.arc(leafBase.x, leafBase.y, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#56B064";
  ctx.beginPath();
  ctx.arc(leafBase.x - 3, leafBase.y - 3, 6, 0, Math.PI * 2);
  ctx.fill();
}

export function drawDeskUnit(ctx, station, isActive, tick) {
  drawIsoBox(ctx, station.deskX - 0.5, station.deskY - 0.35, 1.15, 0.72, 18, {
    top: "#D8AE7E",
    left: "#B58758",
    right: "#91673E",
    outline: "#3B241A"
  });
  const monitorPos = gridToScreen(station.deskX + 0.05, station.deskY - 0.1, 28);
  ctx.fillStyle = "#1E293B";
  ctx.fillRect(monitorPos.x - 11, monitorPos.y - 10, 22, 13);
  ctx.fillStyle = isActive ? "#0F172A" : "#334155";
  ctx.fillRect(monitorPos.x - 9, monitorPos.y - 8, 18, 9);
  if (isActive) {
    const barShift = Math.floor(tick / 6) % 3;
    ctx.fillStyle = "#38BDF8";
    ctx.fillRect(monitorPos.x - 7, monitorPos.y - 6, 10 + barShift * 2, 2);
    ctx.fillStyle = "#4ADE80";
    ctx.fillRect(monitorPos.x - 7, monitorPos.y - 2, 13 - barShift * 2, 2);
  }
}

export function drawOfficeBackdrop(ctx, activeCount, tick) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  const bgGradient = ctx.createRadialGradient(480, 280, 40, 480, 290, 560);
  bgGradient.addColorStop(0, "#EFEAE0");
  bgGradient.addColorStop(1, "#D6CFC1");
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  drawFoundationSlab(ctx);
  for (let gx = 0; gx < MAP_COLS; gx += 1) {
    for (let gy = 0; gy < MAP_ROWS; gy += 1) {
      const palette = FLOOR_COLORS[getFloorZone(gx, gy)];
      drawIsoTile(ctx, gx, gy, palette[(gx + gy) % 2]);
    }
  }
  drawBackWalls(ctx, tick);
  drawGlassOfficeAndWhiteboard(ctx, activeCount);
  drawCoffeeBar(ctx);
  drawArcadeAndLounge(ctx, tick);
}

export function listDeskRenderables(activeSlotSet, tick) {
  return Object.entries(DESK_STATIONS).map(([slotKey, station]) => ({
    depth: (station.deskX + station.deskY) * 100,
    draw: (ctx) => drawDeskUnit(ctx, station, activeSlotSet.has(slotKey), tick)
  }));
}
