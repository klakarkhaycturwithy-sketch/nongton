#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const {
  createPixelCanvas,
  parseHexColor,
  fillRect,
  fillOutlinedBox,
  encodeCanvasToPng
} = require("./png-encoder");

const PROJECT_ROOT = path.resolve(__dirname, "..");
const ROSTER_PATH = path.join(PROJECT_ROOT, "config", "team-roster.json");
const SPRITES_DIR = path.join(PROJECT_ROOT, "assets", "sprites");

const CELL_W = 32;
const CELL_H = 44;
const SHEET_COLS = 8;
const HUMAN_ANIMS = [
  { name: "idle", row: 0, frames: 4 },
  { name: "walk_front", row: 1, frames: 8 },
  { name: "walk_back", row: 2, frames: 8 },
  { name: "walk_left", row: 3, frames: 8 },
  { name: "walk_right", row: 4, frames: 8 },
  { name: "work_sit", row: 5, frames: 4 },
  { name: "celebrate", row: 6, frames: 4 }
];

const OUTLINE = parseHexColor("#2A1B14");
const EYE_DARK = parseHexColor("#1B120E");
const SHADOW = [42, 27, 20, 68];
const GOLD_STAR = parseHexColor("#FACC15");
const MUG_WHITE = parseHexColor("#F8FAFC");
const HEADPHONE_GRAY = parseHexColor("#334155");
const GLASSES_DARK = parseHexColor("#1E293B");

const STRIDE_8 = [-3, -2, 0, 2, 3, 2, 0, -2];
const BOB_8 = [0, -1, -2, -1, 0, -1, -2, -1];

function buildPalette(look) {
  return {
    skin: parseHexColor(look.skin),
    hair: parseHexColor(look.hair),
    shirt: parseHexColor(look.shirt),
    pants: parseHexColor(look.pants),
    shoes: parseHexColor(look.shoes)
  };
}

function drawHumanHead(canvas, ox, headY, look, pal, direction, blink) {
  fillOutlinedBox(canvas, ox + 10, headY, 12, 11, pal.skin, OUTLINE);
  if (direction === "front" && !blink) {
    fillRect(canvas, ox + 13, headY + 5, 2, 2, EYE_DARK);
    fillRect(canvas, ox + 17, headY + 5, 2, 2, EYE_DARK);
  } else if (direction === "left" && !blink) {
    fillRect(canvas, ox + 12, headY + 5, 2, 2, EYE_DARK);
  } else if (direction === "right" && !blink) {
    fillRect(canvas, ox + 18, headY + 5, 2, 2, EYE_DARK);
  }
  drawHairAndGear(canvas, ox, headY, look, pal, direction);
}

function drawHairAndGear(canvas, ox, headY, look, pal, direction) {
  fillOutlinedBox(canvas, ox + 9, headY - 3, 14, 5, pal.hair, OUTLINE);
  if (direction === "back") {
    fillRect(canvas, ox + 10, headY + 1, 12, 9, pal.hair);
  }
  if (look.hairStyle === "long" || look.hairStyle === "ponytail" || look.hairStyle === "bob") {
    fillRect(canvas, ox + 8, headY, 3, 11, pal.hair);
    fillRect(canvas, ox + 21, headY, 3, 11, pal.hair);
  }
  if (look.hairStyle === "spiky" || look.hairStyle === "curly") {
    fillRect(canvas, ox + 12, headY - 5, 8, 3, pal.hair);
  }
  if (look.accessory === "headphones") {
    fillRect(canvas, ox + 8, headY + 2, 2, 6, HEADPHONE_GRAY);
    fillRect(canvas, ox + 22, headY + 2, 2, 6, HEADPHONE_GRAY);
    fillRect(canvas, ox + 10, headY - 4, 12, 2, HEADPHONE_GRAY);
  }
  if (look.accessory === "glasses" && direction !== "back") {
    fillRect(canvas, ox + 12, headY + 4, 3, 2, GLASSES_DARK);
    fillRect(canvas, ox + 17, headY + 4, 3, 2, GLASSES_DARK);
  }
}

function drawHumanPose(canvas, ox, oy, look, pal, animName, frameIdx) {
  const isWalk = animName.startsWith("walk_");
  const isSit = animName === "work_sit";
  const isCelebrate = animName === "celebrate";
  const direction = isWalk ? animName.slice(5) : "front";
  const stride = isWalk ? STRIDE_8[frameIdx % 8] : 0;
  const bob = isWalk ? BOB_8[frameIdx % 8] : animName === "idle" && frameIdx === 2 ? -1 : 0;
  const hop = isCelebrate && (frameIdx === 1 || frameIdx === 2) ? -4 : 0;
  const baseY = oy + 38 + bob + hop + (isSit ? 3 : 0);

  fillRect(canvas, ox + 8, oy + 39, 16, 3, SHADOW);

  const legH = isSit ? 5 : 8;
  fillOutlinedBox(canvas, ox + 11, baseY - legH + Math.max(0, stride), 4, legH, pal.pants, OUTLINE);
  fillOutlinedBox(canvas, ox + 17, baseY - legH + Math.max(0, -stride), 4, legH, pal.pants, OUTLINE);
  fillRect(canvas, ox + 11, baseY - 2 + Math.max(0, stride), 4, 2, pal.shoes);
  fillRect(canvas, ox + 17, baseY - 2 + Math.max(0, -stride), 4, 2, pal.shoes);

  fillOutlinedBox(canvas, ox + 10, baseY - 20, 12, 12, pal.shirt, OUTLINE);

  const armShift = isSit ? (frameIdx % 2 === 0 ? -2 : 1) : isCelebrate ? -5 : Math.round(stride * 0.6);
  fillOutlinedBox(canvas, ox + 7, baseY - 19 + armShift, 3, 9, pal.shirt, OUTLINE);
  fillOutlinedBox(canvas, ox + 22, baseY - 19 - armShift, 3, 9, pal.shirt, OUTLINE);
  if (isSit && frameIdx >= 2) {
    fillOutlinedBox(canvas, ox + 23, baseY - 14, 4, 4, MUG_WHITE, OUTLINE);
  }
  const blink = animName === "idle" && frameIdx === 3;
  drawHumanHead(canvas, ox, baseY - 32, look, pal, direction, blink);

  if (isCelebrate && frameIdx % 2 === 1) {
    fillRect(canvas, ox + 3, oy + 6, 4, 4, GOLD_STAR);
    fillRect(canvas, ox + 25, oy + 4, 4, 4, GOLD_STAR);
  }
}

function buildHumanSheet(member) {
  const canvas = createPixelCanvas(CELL_W * SHEET_COLS, CELL_H * HUMAN_ANIMS.length);
  const pal = buildPalette(member.look);
  for (const anim of HUMAN_ANIMS) {
    for (let frameIdx = 0; frameIdx < anim.frames; frameIdx += 1) {
      drawHumanPose(canvas, frameIdx * CELL_W, anim.row * CELL_H, member.look, pal, anim.name, frameIdx);
    }
  }
  return encodeCanvasToPng(canvas);
}

function drawCorgiFrame(canvas, ox, oy, animName, frameIdx) {
  const fur = parseHexColor("#E39B4B");
  const belly = parseHexColor("#FCF3E3");
  const bandana = parseHexColor("#CC3A34");
  const isWalk = animName.startsWith("walk_");
  const isSleep = animName === "sleep";
  const hop = isWalk && frameIdx % 2 === 1 ? -2 : 0;
  const tailWag = frameIdx % 2 === 0 ? -2 : 1;
  const flipLeft = animName === "walk_left";

  fillRect(canvas, ox + 7, oy + 26, 18, 3, SHADOW);
  if (isSleep) {
    const breath = frameIdx >= 2 ? -1 : 0;
    fillOutlinedBox(canvas, ox + 8, oy + 19 + breath, 15, 7, fur, OUTLINE);
    fillRect(canvas, ox + 11, oy + 21 + breath, 9, 4, belly);
    fillRect(canvas, ox + 19, oy + 21 + breath, 3, 2, bandana);
    return;
  }
  const y = oy + 22 + hop;
  fillOutlinedBox(canvas, ox + 8, y - 5, 14, 7, fur, OUTLINE);
  fillRect(canvas, ox + 11, y - 2, 8, 4, belly);
  const headX = flipLeft ? ox + 5 : ox + 18;
  fillOutlinedBox(canvas, headX, y - 11, 8, 7, fur, OUTLINE);
  fillRect(canvas, headX + 1, y - 14, 2, 3, fur);
  fillRect(canvas, headX + 5, y - 14, 2, 3, fur);
  fillRect(canvas, flipLeft ? ox + 10 : ox + 17, y - 4, 5, 3, bandana);
  fillRect(canvas, flipLeft ? ox + 22 : ox + 5, y - 6 + tailWag, 3, 3, fur);
  fillRect(canvas, headX + (flipLeft ? 2 : 5), y - 9, 2, 2, EYE_DARK);
}

function buildMascotSheet() {
  const mascotAnims = [
    { name: "idle", row: 0, frames: 4 },
    { name: "walk_front", row: 1, frames: 6 },
    { name: "walk_back", row: 2, frames: 6 },
    { name: "walk_left", row: 3, frames: 6 },
    { name: "walk_right", row: 4, frames: 6 },
    { name: "sleep", row: 5, frames: 4 }
  ];
  const canvas = createPixelCanvas(32 * 6, 32 * mascotAnims.length);
  for (const anim of mascotAnims) {
    for (let frameIdx = 0; frameIdx < anim.frames; frameIdx += 1) {
      drawCorgiFrame(canvas, frameIdx * 32, anim.row * 32, anim.name, frameIdx);
    }
  }
  return { png: encodeCanvasToPng(canvas), animations: mascotAnims };
}

function generateAllSprites() {
  fs.mkdirSync(SPRITES_DIR, { recursive: true });
  const roster = JSON.parse(fs.readFileSync(ROSTER_PATH, "utf8"));
  const manifest = {
    version: "1.0.0",
    humanCell: { width: CELL_W, height: CELL_H, columns: SHEET_COLS },
    humanAnimations: HUMAN_ANIMS,
    mascotCell: { width: 32, height: 32, columns: 6 },
    sheets: {}
  };

  for (const member of roster.members) {
    const fileName = `${member.id}.png`;
    fs.writeFileSync(path.join(SPRITES_DIR, fileName), buildHumanSheet(member));
    manifest.sheets[member.id] = { file: fileName, type: "human", nameTh: member.nameTh, nameEn: member.nameEn };
  }

  const mascotPack = buildMascotSheet();
  fs.writeFileSync(path.join(SPRITES_DIR, "mascot.png"), mascotPack.png);
  manifest.mascotAnimations = mascotPack.animations;
  manifest.sheets.mascot = { file: "mascot.png", type: "mascot", nameTh: roster.mascot.nameTh, nameEn: roster.mascot.nameEn };

  fs.writeFileSync(path.join(SPRITES_DIR, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  process.stdout.write(`Generated ${Object.keys(manifest.sheets).length} transparent PNG sprite sheets in ${SPRITES_DIR}\n`);
}

generateAllSprites();
