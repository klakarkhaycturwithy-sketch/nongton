#!/usr/bin/env node
const fs = require("fs");
const path = require("path");

const PROJECT_ROOT = path.resolve(__dirname, "..");
const THREE_ROOT = path.join(PROJECT_ROOT, "node_modules", "three");
const VENDOR_ROOT = path.join(PROJECT_ROOT, "src", "vendor", "three");

const COPY_MAP = [
  ["build/three.module.js", "build/three.module.js"],
  ["build/three.core.js", "build/three.core.js"],
  ["examples/jsm/controls/OrbitControls.js", "addons/controls/OrbitControls.js"],
  ["examples/jsm/loaders/GLTFLoader.js", "addons/loaders/GLTFLoader.js"],
  ["examples/jsm/utils/BufferGeometryUtils.js", "addons/utils/BufferGeometryUtils.js"],
  ["examples/jsm/utils/SkeletonUtils.js", "addons/utils/SkeletonUtils.js"]
];

function syncVendorThree() {
  for (const [srcRel, destRel] of COPY_MAP) {
    const srcPath = path.join(THREE_ROOT, srcRel);
    const destPath = path.join(VENDOR_ROOT, destRel);
    if (!fs.existsSync(srcPath)) {
      throw new Error(`Missing Three.js source file: ${srcPath}`);
    }
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.copyFileSync(srcPath, destPath);
  }
  process.stdout.write(`Synced ${COPY_MAP.length} Three.js ESM files into ${VENDOR_ROOT}\n`);
}

syncVendorThree();
