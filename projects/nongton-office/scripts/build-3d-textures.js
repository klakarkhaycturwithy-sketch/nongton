#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const { createPixelCanvas, parseHexColor, fillRect, setPixel, encodeCanvasToPng } = require("./png-encoder");

const TEX_DIR = path.resolve(__dirname, "..", "assets", "models", "textures");

function makeBrickTexture() {
  const canvas = createPixelCanvas(32, 32);
  const mortar = parseHexColor("#C7B49E");
  const bricks = [parseHexColor("#A9573E"), parseHexColor("#9C4C35"), parseHexColor("#B56247"), parseHexColor("#8E422D")];
  fillRect(canvas, 0, 0, 32, 32, mortar);
  for (let row = 0; row < 4; row += 1) {
    const offset = row % 2 === 1 ? 8 : 0;
    for (let col = -1; col < 3; col += 1) {
      const color = bricks[(row * 3 + col + 4) % bricks.length];
      fillRect(canvas, col * 16 + offset + 1, row * 8 + 1, 14, 6, color);
    }
  }
  return encodeCanvasToPng(canvas);
}

function makeWoodFloorTexture() {
  const canvas = createPixelCanvas(32, 32);
  const shades = [parseHexColor("#CFA16E"), parseHexColor("#C49461"), parseHexColor("#D7AB78"), parseHexColor("#BA8A56")];
  const seam = parseHexColor("#8C6239");
  for (let row = 0; row < 4; row += 1) {
    fillRect(canvas, 0, row * 8, 32, 8, shades[row % shades.length]);
    fillRect(canvas, 0, row * 8, 32, 1, seam);
    const joint = (row * 11 + 5) % 28;
    fillRect(canvas, joint, row * 8, 1, 8, seam);
  }
  return encodeCanvasToPng(canvas);
}

function makeConcreteTexture() {
  const canvas = createPixelCanvas(32, 32);
  const base = parseHexColor("#CFC9BE");
  const dark = parseHexColor("#BDB6AA");
  const light = parseHexColor("#DCD6CB");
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
  const base = parseHexColor("#C8C2B4");
  const seam = parseHexColor("#9C9588");
  const speck = parseHexColor("#D9D3C5");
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
  const glass = parseHexColor("#F4EED5");
  const shine = parseHexColor("#FFFDF5");
  fillRect(canvas, 0, 0, 32, 32, frame);
  fillRect(canvas, 2, 2, 28, 28, glass);
  fillRect(canvas, 15, 2, 2, 28, frame);
  fillRect(canvas, 2, 11, 28, 2, frame);
  fillRect(canvas, 2, 21, 28, 2, frame);
  fillRect(canvas, 4, 4, 4, 4, shine);
  fillRect(canvas, 19, 14, 4, 4, shine);
  return encodeCanvasToPng(canvas);
}

function makePoolFeltTexture() {
  const canvas = createPixelCanvas(32, 32);
  const felt = parseHexColor("#247A4B");
  const rail = parseHexColor("#6B3E22");
  const pocket = parseHexColor("#18181B");
  fillRect(canvas, 0, 0, 32, 32, rail);
  fillRect(canvas, 3, 3, 26, 26, felt);
  fillRect(canvas, 2, 2, 3, 3, pocket);
  fillRect(canvas, 27, 2, 3, 3, pocket);
  fillRect(canvas, 2, 27, 3, 3, pocket);
  fillRect(canvas, 27, 27, 3, 3, pocket);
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
    "pool_felt.png": makePoolFeltTexture()
  };
  for (const [name, pngBuf] of Object.entries(files)) {
    fs.writeFileSync(path.join(TEX_DIR, name), pngBuf);
  }
  process.stdout.write(`Generated ${Object.keys(files).length} pixel-art 3D textures in ${TEX_DIR}\n`);
}

buildAllTextures();
