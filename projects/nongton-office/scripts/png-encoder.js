const zlib = require("zlib");

function buildCrcTable() {
  const table = new Uint32Array(256);
  for (let byteIdx = 0; byteIdx < 256; byteIdx += 1) {
    let crc = byteIdx;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
    }
    table[byteIdx] = crc >>> 0;
  }
  return table;
}

const CRC_TABLE = buildCrcTable();

function computeCrc32(buffer) {
  let crc = 0xffffffff;
  for (let idx = 0; idx < buffer.length; idx += 1) {
    crc = CRC_TABLE[(crc ^ buffer[idx]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function makeChunk(chunkType, bodyBuffer) {
  const header = Buffer.alloc(8);
  header.writeUInt32BE(bodyBuffer.length, 0);
  header.write(chunkType, 4, 4, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(computeCrc32(Buffer.concat([header.subarray(4), bodyBuffer])), 0);
  return Buffer.concat([header, bodyBuffer, crcBuf]);
}

function createPixelCanvas(width, height) {
  return { width, height, rgba: Buffer.alloc(width * height * 4) };
}

function parseHexColor(hexString, alpha = 255) {
  const clean = hexString.replace("#", "");
  const red = parseInt(clean.slice(0, 2), 16);
  const green = parseInt(clean.slice(2, 4), 16);
  const blue = parseInt(clean.slice(4, 6), 16);
  return [red, green, blue, alpha];
}

function setPixel(canvas, px, py, colorRgba) {
  const rx = Math.round(px);
  const ry = Math.round(py);
  if (rx < 0 || ry < 0 || rx >= canvas.width || ry >= canvas.height) {
    return;
  }
  const offset = (ry * canvas.width + rx) * 4;
  canvas.rgba[offset] = colorRgba[0];
  canvas.rgba[offset + 1] = colorRgba[1];
  canvas.rgba[offset + 2] = colorRgba[2];
  canvas.rgba[offset + 3] = colorRgba[3];
}

function fillRect(canvas, x, y, width, height, colorRgba) {
  for (let dy = 0; dy < height; dy += 1) {
    for (let dx = 0; dx < width; dx += 1) {
      setPixel(canvas, x + dx, y + dy, colorRgba);
    }
  }
}

function fillOutlinedBox(canvas, x, y, width, height, fillRgba, outlineRgba) {
  fillRect(canvas, x - 1, y - 1, width + 2, height + 2, outlineRgba);
  fillRect(canvas, x, y, width, height, fillRgba);
}

function encodeCanvasToPng(canvas) {
  const stride = canvas.width * 4 + 1;
  const rawScanlines = Buffer.alloc(stride * canvas.height);
  for (let row = 0; row < canvas.height; row += 1) {
    rawScanlines[row * stride] = 0;
    canvas.rgba.copy(rawScanlines, row * stride + 1, row * canvas.width * 4, (row + 1) * canvas.width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(canvas.width, 0);
  ihdr.writeUInt32BE(canvas.height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    makeChunk("IHDR", ihdr),
    makeChunk("IDAT", zlib.deflateSync(rawScanlines)),
    makeChunk("IEND", Buffer.alloc(0))
  ]);
}

module.exports = {
  createPixelCanvas,
  parseHexColor,
  setPixel,
  fillRect,
  fillOutlinedBox,
  encodeCanvasToPng
};
