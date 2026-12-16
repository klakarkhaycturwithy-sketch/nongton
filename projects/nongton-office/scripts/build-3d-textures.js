#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const { createPixelCanvas, parseHexColor, fillRect, setPixel, encodeCanvasToPng } = require("./png-encoder");

const TEX_DIR = path.resolve(__dirname, "..", "assets", "models", "textures");

function makeBrickTexture() {
  const canvas = createPixelCanvas(32, 32);
  const mortar = parseHexColor("#C9B8A3");
  const bricks = [parseHexColor("#AD5B40"), parseHexColor("#9B4B34"), parseHexColor("#B86549"), parseHexColor("#8D412C")];
  fillRect(canvas, 0, 0, 32, 32, mortar);
  for (let row = 0; row < 4; row += 1) {
    const offset = row % 2 === 1 ? 8 : 0;
    for (let col = -1; col < 3; col += 1) {
      fillRect(canvas, col * 16 + offset + 1, row * 8 + 1, 14, 6, bricks[(row * 3 + col + 4) % bricks.length]);
    }
  }
  return encodeCanvasToPng(canvas);
}

function makeWoodFloorTexture() {
  const canvas = createPixelCanvas(32, 32);
  const shades = [parseHexColor("#D2A472"), parseHexColor("#C69764"), parseHexColor("#DBAE7B"), parseHexColor("#BC8D5A")];
  const seam = parseHexColor("#8E643B");
  for (let row = 0; row < 4; row += 1) {
    fillRect(canvas, 0, row * 8, 32, 8, shades[row % shades.length]);
    fillRect(canvas, 0, row * 8, 32, 1, seam);
    fillRect(canvas, (row * 11 + 5) % 28, row * 8, 1, 8, seam);
  }
  return encodeCanvasToPng(canvas);
}

function makeConcreteTexture() {
  const canvas = createPixelCanvas(32, 32);
  const base = parseHexColor("#D2CCC1");
  const dark = parseHexColor("#BDB6AA");
  const light = parseHexColor("#DFD9CE");
  fillRect(canvas, 0, 0, 32, 32, base);
  fillRect(canvas, 0, 0, 32, 1, dark);
  fillRect(canvas, 0, 0, 1, 32, dark);
  fillRect(canvas, 0, 16, 32, 1, dark);
  fillRect(canvas, 16, 0, 1, 32, dark);
  for (let idx = 0; idx < 24; idx += 1) {
    setPixel(canvas, (idx * 7 + 3) % 32, (idx * 11 + 5) % 32, idx % 2 === 0 ? light : dark);
  }
  return encodeCanvasToPng(canvas);
}

function makeRoofTileTexture() {
  const canvas = createPixelCanvas(32, 32);
  const base = parseHexColor("#CBC5B7");
  const seam = parseHexColor("#9F988B");
  const speck = parseHexColor("#DBD5C7");
  fillRect(canvas, 0, 0, 32, 32, base);
  for (let pos = 0; pos < 32; pos += 8) {
    fillRect(canvas, 0, pos, 32, 1, seam);
    fillRect(canvas, pos, 0, 1, 32, seam);
  }
  for (let idx = 0; idx < 16; idx += 1) {
    setPixel(canvas, (idx * 5 + 2) % 32, (idx * 9 + 4) % 32, speck);
  }
  return encodeCanvasToPng(canvas);
}

function makeWindowTexture() {
  const canvas = createPixelCanvas(32, 32);
  const frame = parseHexColor("#4B3325");
  const glass = parseHexColor("#F7F1DA");
  const shine = parseHexColor("#FFFDF7");
  fillRect(canvas, 0, 0, 32, 32, frame);
  fillRect(canvas, 2, 2, 28, 28, glass);
  fillRect(canvas, 15, 2, 2, 28, frame);
  fillRect(canvas, 2, 11, 28, 2, frame);
  fillRect(canvas, 2, 21, 28, 2, frame);
  fillRect(canvas, 4, 4, 5, 4, shine);
  fillRect(canvas, 19, 14, 5, 4, shine);
  return encodeCanvasToPng(canvas);
}

function makePoolFeltTexture() {
  const canvas = createPixelCanvas(32, 32);
  fillRect(canvas, 0, 0, 32, 32, parseHexColor("#6B3E22"));
  fillRect(canvas, 3, 3, 26, 26, parseHexColor("#247D4E"));
  const pocket = parseHexColor("#18181B");
  for (const [px, py] of [[2, 2], [27, 2], [2, 27], [27, 27], [15, 2], [15, 27]]) {
    fillRect(canvas, px, py, 3, 3, pocket);
  }
  return encodeCanvasToPng(canvas);
}

function makeCodeScreenTexture() {
  const canvas = createPixelCanvas(32, 24);
  fillRect(canvas, 0, 0, 32, 24, parseHexColor("#0F172A"));
  fillRect(canvas, 0, 0, 32, 3, parseHexColor("#1E293B"));
  fillRect(canvas, 2, 1, 2, 1, parseHexColor("#F87171"));
  fillRect(canvas, 5, 1, 2, 1, parseHexColor("#FACC15"));
  fillRect(canvas, 8, 1, 2, 1, parseHexColor("#4ADE80"));
  const lines = [
    [3, 6, 12, "#38BDF8"], [17, 6, 9, "#A78BFA"],
    [5, 9, 15, "#4ADE80"], [5, 12, 10, "#FACC15"],
    [17, 12, 10, "#38BDF8"], [3, 15, 18, "#E2E8F0"],
    [5, 18, 11, "#FB7185"], [18, 18, 8, "#4ADE80"]
  ];
  for (const [lx, ly, lw, hex] of lines) {
    fillRect(canvas, lx, ly, lw, 2, parseHexColor(hex));
  }
  return encodeCanvasToPng(canvas);
}

function makeWhiteboardFlowTexture() {
  const canvas = createPixelCanvas(48, 28);
  fillRect(canvas, 0, 0, 48, 28, parseHexColor("#CBD5E1"));
  fillRect(canvas, 2, 2, 44, 24, parseHexColor("#FAFBFD"));
  fillRect(canvas, 5, 6, 10, 6, parseHexColor("#FDE047"));
  fillRect(canvas, 19, 6, 10, 6, parseHexColor("#93C5FD"));
  fillRect(canvas, 33, 6, 10, 6, parseHexColor("#86EFAC"));
  fillRect(canvas, 12, 16, 11, 6, parseHexColor("#FCA5A5"));
  fillRect(canvas, 27, 16, 12, 6, parseHexColor("#C4B5FD"));
  const ink = parseHexColor("#475569");
  fillRect(canvas, 15, 8, 4, 2, ink);
  fillRect(canvas, 29, 8, 4, 2, ink);
  fillRect(canvas, 23, 12, 2, 4, ink);
  fillRect(canvas, 23, 18, 4, 2, ink);
  return encodeCanvasToPng(canvas);
}

function makeCafeMenuTexture() {
  const canvas = createPixelCanvas(32, 20);
  fillRect(canvas, 0, 0, 32, 20, parseHexColor("#5B3A24"));
  fillRect(canvas, 2, 2, 28, 16, parseHexColor("#273038"));
  const chalk = parseHexColor("#F1EFE7");
  const gold = parseHexColor("#F5C451");
  fillRect(canvas, 6, 4, 20, 2, gold);
  for (let row = 8; row <= 14; row += 3) {
    fillRect(canvas, 4, row, 14, 1, chalk);
    fillRect(canvas, 22, row, 5, 1, gold);
  }
  return encodeCanvasToPng(canvas);
}

function makeArcadeScreenTexture() {
  const canvas = createPixelCanvas(24, 24);
  fillRect(canvas, 0, 0, 24, 24, parseHexColor("#13112B"));
  fillRect(canvas, 2, 3, 4, 3, parseHexColor("#F43F5E"));
  fillRect(canvas, 10, 3, 4, 3, parseHexColor("#A855F7"));
  fillRect(canvas, 18, 3, 4, 3, parseHexColor("#38BDF8"));
  fillRect(canvas, 6, 9, 4, 3, parseHexColor("#FACC15"));
  fillRect(canvas, 14, 9, 4, 3, parseHexColor("#4ADE80"));
  fillRect(canvas, 11, 14, 2, 4, parseHexColor("#FDE047"));
  fillRect(canvas, 9, 19, 6, 3, parseHexColor("#38BDF8"));
  return encodeCanvasToPng(canvas);
}

function makeLobbyRugTexture() {
  const canvas = createPixelCanvas(32, 24);
  fillRect(canvas, 0, 0, 32, 24, parseHexColor("#C26A46"));
  fillRect(canvas, 2, 2, 28, 20, parseHexColor("#E8D6B9"));
  fillRect(canvas, 5, 5, 22, 14, parseHexColor("#D7BC96"));
  fillRect(canvas, 8, 8, 16, 8, parseHexColor("#E8D6B9"));
  return encodeCanvasToPng(canvas);
}

function makeWelcomeMatTexture() {
  const canvas = createPixelCanvas(32, 16);
  fillRect(canvas, 0, 0, 32, 16, parseHexColor("#6B4423"));
  fillRect(canvas, 2, 2, 28, 12, parseHexColor("#CFA068"));
  fillRect(canvas, 5, 6, 22, 4, parseHexColor("#4A2E16"));
  return encodeCanvasToPng(canvas);
}

function makeCorkboardTexture() {
  const canvas = createPixelCanvas(48, 28);
  fillRect(canvas, 0, 0, 48, 28, parseHexColor("#6B4423"));
  fillRect(canvas, 2, 2, 44, 24, parseHexColor("#C9965C"));
  fillRect(canvas, 5, 5, 11, 8, parseHexColor("#FEF9C3"));
  fillRect(canvas, 19, 4, 12, 9, parseHexColor("#E0F2FE"));
  fillRect(canvas, 34, 6, 9, 8, parseHexColor("#FCE7F3"));
  fillRect(canvas, 8, 16, 13, 7, parseHexColor("#DCFCE7"));
  fillRect(canvas, 25, 15, 15, 8, parseHexColor("#FEF3C7"));
  const pin = parseHexColor("#DC2626");
  for (const [px, py] of [[10, 6], [24, 5], [38, 7], [14, 17], [32, 16]]) {
    fillRect(canvas, px, py, 2, 2, pin);
  }
  return encodeCanvasToPng(canvas);
}

function buildAllTextures() {
  fs.mkdirSync(TEX_DIR, { recursive: true });
  const files = {
    "brick.png": makeBrickTexture(),
    "wood_floor.png": makeWoodFloorTexture(),
    "concrete_floor.png": makeConcreteTexture(),
    "roof_tile.png": makeRoofTileTexture(),
    "window.png": makeWindowTexture(),
    "pool_felt.png": makePoolFeltTexture(),
    "code_screen.png": makeCodeScreenTexture(),
    "whiteboard_flow.png": makeWhiteboardFlowTexture(),
    "cafe_menu.png": makeCafeMenuTexture(),
    "arcade_screen.png": makeArcadeScreenTexture(),
    "lobby_rug.png": makeLobbyRugTexture(),
    "welcome_mat.png": makeWelcomeMatTexture(),
    "corkboard.png": makeCorkboardTexture()
  };
  for (const [name, pngBuf] of Object.entries(files)) {
    fs.writeFileSync(path.join(TEX_DIR, name), pngBuf);
  }
  process.stdout.write(`Generated ${Object.keys(files).length} pixel-art 3D textures in ${TEX_DIR}\n`);
}

buildAllTextures();
