#!/usr/bin/env node

const PASSTHROUGH_TOKENS = new Set([
  "init",
  "update",
  "bundle",
  "hygiene",
  "status",
  "doctor",
  "eval",
  "help",
  "--help",
  "-h",
  "version",
  "--version",
  "-v"
]);

const firstArg = process.argv[2] || "";
if (!PASSTHROUGH_TOKENS.has(firstArg)) {
  process.argv.splice(2, 0, "init");
}

require("../.nongton-core/bin/cli.js");
