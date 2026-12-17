#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const { createPixelCanvas, parseHexColor, fillRect, setPixel, encodeCanvasToPng } = require("./png-encoder");

const TEX_DIR = path.resolve(__dirname, "..", "assets", "models", "textures");

function makeGrassMeadowTexture() {
  const canvas = createPixelCanvas(32, 32);
  fillRect(canvas, 0, 0, 32, 32, parseHexColor("#8BB063"));
  const shades = [parseHexColor("#7EA356"), parseHexColor("#9BC070"), parseHexColor("#73974D")];
  for (let idx = 0; idx < 42; idx += 1) {
    const px = (idx * 13 + 3) % 30;
    const py = (idx * 7 + 5) % 30;
    fillRect(canvas, px, py, 2, 1, shades[idx % shades.length]);
    if (idx % 5 === 0) {
      setPixel(canvas, px + 1, py + 1, parseHexColor("#A9CE7D"));
    }
  }
  return encodeCanvasToPng(canvas);
}

function makeCobblestoneTexture() {
  const canvas = createPixelCanvas(32, 32);
  const mortar = parseHexColor("#9C8F7C");
  const stones = [parseHexColor("#D7CCB8"), parseHexColor("#C9BDA7"), parseHexColor("#E1D7C4"), parseHexColor("#BEB29C")];
  fillRect(canvas, 0, 0, 32, 32, mortar);
  for (let row = 0; row < 4; row += 1) {
    const shift = row % 2 === 1 ? 4 : 0;
    for (let col = -1; col < 5; col += 1) {
      const sx = col * 8 + shift + 1;
      const sy = row * 8 + 1;
      fillRect(canvas, sx, sy, 6, 6, stones[(row * 5 + col + 8) % stones.length]);
      setPixel(canvas, sx + 1, sy + 1, parseHexColor("#ECE4D5"));
    }
  }
  return encodeCanvasToPng(canvas);
}

function makeCliffStoneTexture() {
  const canvas = createPixelCanvas(32, 32);
  const seam = parseHexColor("#6A645C");
  const blocks = [parseHexColor("#9E988E"), parseHexColor("#8E887F"), parseHexColor("#AEA89D"), parseHexColor("#7F7970")];
  fillRect(canvas, 0, 0, 32, 32, seam);
  const layout = [
    [1, 1, 14, 9], [16, 1, 15, 9],
    [1, 11, 9, 9], [11, 11, 12, 9], [24, 11, 7, 9],
    [1, 21, 13, 10], [15, 21, 16, 10]
  ];
  layout.forEach(([bx, by, bw, bh], idx) => {
    fillRect(canvas, bx, by, bw, bh, blocks[idx % blocks.length]);
    fillRect(canvas, bx + 1, by + 1, bw - 2, 1, parseHexColor("#BEB8AD"));
  });
  return encodeCanvasToPng(canvas);
}

function makeSoilStrataTexture() {
  const canvas = createPixelCanvas(32, 32);
  fillRect(canvas, 0, 0, 32, 32, parseHexColor("#8B6444"));
  fillRect(canvas, 0, 0, 32, 5, parseHexColor("#73974D"));
  fillRect(canvas, 0, 5, 32, 2, parseHexColor("#68482F"));
  const specks = [parseHexColor("#765338"), parseHexColor("#9D7452"), parseHexColor("#64452D")];
  for (let idx = 0; idx < 36; idx += 1) {
    fillRect(canvas, (idx * 11 + 2) % 30, 8 + ((idx * 5) % 22), 2, 2, specks[idx % specks.length]);
  }
  return encodeCanvasToPng(canvas);
}

function makeCreekWaterTexture() {
  const canvas = createPixelCanvas(32, 32);
  fillRect(canvas, 0, 0, 32, 32, parseHexColor("#6FC0D4"));
  const ripples = [
    [2, 4, 9, "#96DCEB"], [16, 8, 10, "#59AEC4"],
    [5, 14, 12, "#E3F8FC"], [20, 18, 8, "#96DCEB"],
    [3, 24, 11, "#59AEC4"], [17, 27, 10, "#E3F8FC"]
  ];
  for (const [rx, ry, rw, hex] of ripples) {
    fillRect(canvas, rx, ry, rw, 2, parseHexColor(hex));
  }
  return encodeCanvasToPng(canvas);
}

function makeSlateRoofTexture() {
  const canvas = createPixelCanvas(32, 32);
  const seam = parseHexColor("#313B47");
  const tiles = [parseHexColor("#4C5A6C"), parseHexColor("#414E5E"), parseHexColor("#57667A"), parseHexColor("#3B4756")];
  fillRect(canvas, 0, 0, 32, 32, seam);
  for (let row = 0; row < 4; row += 1) {
    const shift = row % 2 === 1 ? 4 : 0;
    for (let col = -1; col < 5; col += 1) {
      fillRect(canvas, col * 8 + shift + 1, row * 8 + 1, 7, 6, tiles[(row * 3 + col + 6) % tiles.length]);
    }
  }
  return encodeCanvasToPng(canvas);
}

function makeSolarPanelTexture() {
  const canvas = createPixelCanvas(32, 32);
  fillRect(canvas, 0, 0, 32, 32, parseHexColor("#CBD5E1"));
  fillRect(canvas, 2, 2, 28, 28, parseHexColor("#1D3E66"));
  const grid = parseHexColor("#60A5FA");
  const cell = parseHexColor("#275182");
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      fillRect(canvas, 3 + col * 7, 3 + row * 7, 5, 5, cell);
    }
  }
  for (let line = 9; line < 28; line += 7) {
    fillRect(canvas, 2, line, 28, 1, grid);
    fillRect(canvas, line, 2, 1, 28, grid);
  }
  return encodeCanvasToPng(canvas);
}

function makeTimberDeckTexture() {
  const canvas = createPixelCanvas(32, 32);
  const planks = [parseHexColor("#C79157"), parseHexColor("#BA844C"), parseHexColor("#D29D63"), parseHexColor("#B17B44")];
  const seam = parseHexColor("#7E542B");
  for (let row = 0; row < 4; row += 1) {
    fillRect(canvas, 0, row * 8, 32, 8, planks[row % planks.length]);
    fillRect(canvas, 0, row * 8, 32, 1, seam);
    fillRect(canvas, (row * 9 + 6) % 28, row * 8, 1, 8, seam);
  }
  return encodeCanvasToPng(canvas);
}

function makeGardenSoilTexture() {
  const canvas = createPixelCanvas(32, 32);
  fillRect(canvas, 0, 0, 32, 32, parseHexColor("#66462F"));
  for (let row = 0; row < 32; row += 6) {
    fillRect(canvas, 0, row, 32, 2, parseHexColor("#543824"));
    fillRect(canvas, 0, row + 3, 32, 2, parseHexColor("#78553A"));
  }
  return encodeCanvasToPng(canvas);
}

function makeRedAwningTexture() {
  const canvas = createPixelCanvas(32, 16);
  for (let col = 0; col < 8; col += 1) {
    const hex = col % 2 === 0 ? "#D64937" : "#FAF4E6";
    fillRect(canvas, col * 4, 0, 4, 16, parseHexColor(hex));
  }
  fillRect(canvas, 0, 14, 32, 2, parseHexColor("#A83325"));
  return encodeCanvasToPng(canvas);
}

function makeClockFaceTexture() {
  const canvas = createPixelCanvas(32, 32);
  fillRect(canvas, 0, 0, 32, 32, parseHexColor("#473628"));
  fillRect(canvas, 3, 3, 26, 26, parseHexColor("#D4A13B"));
  fillRect(canvas, 5, 5, 22, 22, parseHexColor("#FAF6EA"));
  const tick = parseHexColor("#33261C");
  for (const [tx, ty] of [[15, 6], [15, 24], [6, 15], [24, 15], [9, 9], [22, 9], [9, 22], [22, 22]]) {
    fillRect(canvas, tx, ty, 2, 2, tick);
  }
  fillRect(canvas, 15, 10, 2, 7, tick);
  fillRect(canvas, 15, 15, 7, 2, parseHexColor("#B45309"));
  return encodeCanvasToPng(canvas);
}

function makeWelcomeSignTexture() {
  const canvas = createPixelCanvas(64, 24);
  fillRect(canvas, 0, 0, 64, 24, parseHexColor("#5D3C22"));
  fillRect(canvas, 2, 2, 60, 20, parseHexColor("#E8CFA3"));
  fillRect(canvas, 4, 4, 56, 16, parseHexColor("#DFC18E"));
  const ink = parseHexColor("#4B2E18");
  for (let idx = 0; idx < 11; idx += 1) {
    fillRect(canvas, 8 + idx * 4, 7, 3, 4, ink);
  }
  for (let idx = 0; idx < 12; idx += 1) {
    fillRect(canvas, 6 + idx * 4, 13, 3, 4, ink);
  }
  return encodeCanvasToPng(canvas);
}

const PIXEL_FONT_3X5 = Object.freeze({
  A: ["010", "101", "111", "101", "101"],
  C: ["011", "100", "100", "100", "011"],
  D: ["110", "101", "101", "101", "110"],
  E: ["111", "100", "110", "100", "111"],
  G: ["011", "100", "101", "101", "011"],
  H: ["101", "101", "111", "101", "101"],
  I: ["111", "010", "010", "010", "111"],
  L: ["100", "100", "100", "100", "111"],
  N: ["101", "111", "111", "101", "101"],
  O: ["010", "101", "101", "101", "010"],
  R: ["110", "101", "110", "101", "101"],
  S: ["011", "100", "010", "001", "110"],
  T: ["111", "010", "010", "010", "010"],
  U: ["101", "101", "101", "101", "111"],
  V: ["101", "101", "101", "101", "010"]
});

function makeBuildingSignTexture(labelText, bgHex, borderHex, inkHex) {
  const canvas = createPixelCanvas(64, 24);
  fillRect(canvas, 0, 0, 64, 24, parseHexColor(borderHex));
  fillRect(canvas, 2, 2, 60, 20, parseHexColor(bgHex));
  const ink = parseHexColor(inkHex);
  const chars = labelText.toUpperCase().split("");
  const glyphW = 6;
  const stepX = 8;
  const totalW = chars.length * stepX - 2;
  const startX = Math.max(4, Math.floor((64 - totalW) / 2));
  const startY = 7;
  chars.forEach((ch, idx) => {
    const rows = PIXEL_FONT_3X5[ch];
    if (!rows) {
      return;
    }
    rows.forEach((rowBits, ry) => {
      for (let rx = 0; rx < rowBits.length; rx += 1) {
        if (rowBits[rx] === "1") {
          fillRect(canvas, startX + idx * stepX + rx * 2, startY + ry * 2, 2, 2, ink);
        }
      }
    });
  });
  return encodeCanvasToPng(canvas);
}

function buildVillageTextures() {
  fs.mkdirSync(TEX_DIR, { recursive: true });
  const files = {
    "grass_meadow.png": makeGrassMeadowTexture(),
    "cobblestone.png": makeCobblestoneTexture(),
    "cliff_stone.png": makeCliffStoneTexture(),
    "soil_strata.png": makeSoilStrataTexture(),
    "creek_water.png": makeCreekWaterTexture(),
    "slate_roof.png": makeSlateRoofTexture(),
    "solar_panel.png": makeSolarPanelTexture(),
    "timber_deck.png": makeTimberDeckTexture(),
    "garden_soil.png": makeGardenSoilTexture(),
    "market_awning_red.png": makeRedAwningTexture(),
    "clock_face.png": makeClockFaceTexture(),
    "welcome_sign.png": makeWelcomeSignTexture(),
    "sign_dev.png": makeBuildingSignTexture("DEV", "#1E3A8A", "#5D3C22", "#F8FAFC"),
    "sign_creative.png": makeBuildingSignTexture("STUDIO", "#0F766E", "#5D3C22", "#F8FAFC"),
    "sign_townhall.png": makeBuildingSignTexture("HALL", "#92400E", "#5D3C22", "#FEF3C7"),
    "sign_lounge.png": makeBuildingSignTexture("LOUNGE", "#7C2D12", "#5D3C22", "#FEF3C7"),
    "sign_garden.png": makeBuildingSignTexture("GARDEN", "#166534", "#5D3C22", "#F0FDF4")
  };
  for (const [name, pngBuf] of Object.entries(files)) {
    fs.writeFileSync(path.join(TEX_DIR, name), pngBuf);
  }
  process.stdout.write(`Generated ${Object.keys(files).length} village pixel-art textures in ${TEX_DIR}\n`);
}

buildVillageTextures();
