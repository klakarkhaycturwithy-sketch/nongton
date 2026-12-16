#!/usr/bin/env node
const fs = require("fs");
const path = require("path");

const PROJECT_ROOT = path.resolve(__dirname, "..");
const THREE_ROOT = path.join(PROJECT_ROOT, "node_modules", "three");
const ADDONS_ROOT = path.join(THREE_ROOT, "addons");

const COPY_MAP = [
  ["examples/jsm/controls/OrbitControls.js", "controls/OrbitControls.js"],
  ["examples/jsm/loaders/GLTFLoader.js", "loaders/GLTFLoader.js"],
  ["examples/jsm/utils/BufferGeometryUtils.js", "utils/BufferGeometryUtils.js"],
  ["examples/jsm/utils/SkeletonUtils.js", "utils/SkeletonUtils.js"]
];

function syncVendorThree() {
  for (const [srcRel, destRel] of COPY_MAP) {
    const srcPath = path.join(THREE_ROOT, srcRel);
    const destPath = path.join(ADDONS_ROOT, destRel);
    if (!fs.existsSync(srcPath)) {
      throw new Error(`Missing Three.js source file: ${srcPath}`);
    }
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.copyFileSync(srcPath, destPath);
  }
  process.stdout.write(`Synced ${COPY_MAP.length} Three.js addon ESM files into ${ADDONS_ROOT}\n`);
}

syncVendorThree();
