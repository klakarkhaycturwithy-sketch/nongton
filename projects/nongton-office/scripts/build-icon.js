#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const ASSETS_DIR = path.resolve(__dirname, "..", "assets");
const ICON_GRID = [
  "................",
  "..OO........OO..",
  ".OYYO......OYYO.",
  ".OYYOO....OOYYO.",
  ".OYWWOOOOOOWWYO.",
  ".OYYYYYYYYYYYYO.",
  ".OYYKYYYYYYKYYO.",
  ".OYYWYYYYYYWYYO.",
  ".OYYYYWWWWYYYYO.",
  "..OYYWWKKWWYYO..",
  "..OYYWWWWWWYYO..",
  "...ORRRRRRRRO...",
  "..ORROWWWWORRO..",
  "..OO.OWWWWO.OO..",
  ".....OYYYYO.....",
  "......OOOO......"
];

const COLOR_PALETTE = {
  ".": [0, 0, 0, 0],
  O: [58, 36, 24, 255],
  Y: [228, 158, 72, 255],
  W: [252, 244, 228, 255],
  K: [34, 28, 26, 255],
  R: [204, 58, 52, 255]
};

function makeCrcTable() {
  const table = new Uint32Array(256);
  for (let byteVal = 0; byteVal < 256; byteVal += 1) {
    let crc = byteVal;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
    }
    table[byteVal] = crc >>> 0;
  }
  return table;
}

const CRC_TABLE = makeCrcTable();

function computeCrc32(buffer) {
  let crc = 0xffffffff;
  for (let idx = 0; idx < buffer.length; idx += 1) {
    crc = CRC_TABLE[(crc ^ buffer[idx]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function createPngChunk(chunkType, bodyBuffer) {
  const header = Buffer.alloc(8);
  header.writeUInt32BE(bodyBuffer.length, 0);
  header.write(chunkType, 4, 4, "ascii");
  const crcBuffer = Buffer.alloc(4);
  crcBuffer.writeUInt32BE(computeCrc32(Buffer.concat([header.subarray(4), bodyBuffer])), 0);
  return Buffer.concat([header, bodyBuffer, crcBuffer]);
}

function rasterizeGrid(scale) {
  const size = 16 * scale;
  const rgba = Buffer.alloc(size * size * 4);
  for (let row = 0; row < size; row += 1) {
    const srcRow = ICON_GRID[Math.floor(row / scale)];
    for (let col = 0; col < size; col += 1) {
      const pixelColor = COLOR_PALETTE[srcRow[Math.floor(col / scale)]] || [0, 0, 0, 0];
      const offset = (row * size + col) * 4;
      rgba[offset] = pixelColor[0];
      rgba[offset + 1] = pixelColor[1];
      rgba[offset + 2] = pixelColor[2];
      rgba[offset + 3] = pixelColor[3];
    }
  }
  return { size, rgba };
}

function encodePng(size, rgba) {
  const stride = size * 4 + 1;
  const rawScanlines = Buffer.alloc(stride * size);
  for (let row = 0; row < size; row += 1) {
    rawScanlines[row * stride] = 0;
    rgba.copy(rawScanlines, row * stride + 1, row * size * 4, (row + 1) * size * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    signature,
    createPngChunk("IHDR", ihdr),
    createPngChunk("IDAT", zlib.deflateSync(rawScanlines)),
    createPngChunk("IEND", Buffer.alloc(0))
  ]);
}

function encodeIcoFromPngs(pngEntries) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngEntries.length, 4);

  const directory = Buffer.alloc(16 * pngEntries.length);
  let dataOffset = 6 + directory.length;
  pngEntries.forEach((entry, idx) => {
    const base = idx * 16;
    directory[base] = entry.size >= 256 ? 0 : entry.size;
    directory[base + 1] = entry.size >= 256 ? 0 : entry.size;
    directory.writeUInt16LE(1, base + 4);
    directory.writeUInt16LE(32, base + 6);
    directory.writeUInt32LE(entry.png.length, base + 8);
    directory.writeUInt32LE(dataOffset, base + 12);
    dataOffset += entry.png.length;
  });
  return Buffer.concat([header, directory, ...pngEntries.map((entry) => entry.png)]);
}

function buildIcons() {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  const sizes = [1, 2, 4, 16].map((scale) => {
    const raster = rasterizeGrid(scale);
    return { size: raster.size, png: encodePng(raster.size, raster.rgba) };
  });
  fs.writeFileSync(path.join(ASSETS_DIR, "tray-icon.png"), sizes[1].png);
  fs.writeFileSync(path.join(ASSETS_DIR, "app-icon.png"), sizes[3].png);
  fs.writeFileSync(path.join(ASSETS_DIR, "app-icon.ico"), encodeIcoFromPngs(sizes));
  process.stdout.write("Generated tray-icon.png (32px), app-icon.png (256px), and app-icon.ico (16/32/64/256px)\n");
}

buildIcons();
