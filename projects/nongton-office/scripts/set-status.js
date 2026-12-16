#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");

const PROJECT_ROOT = path.resolve(__dirname, "..");
const WORKSPACE_ROOT = path.resolve(PROJECT_ROOT, "..", "..");
const DEFAULT_STATUS_PATH = path.join(WORKSPACE_ROOT, ".nongton-core", "context", "office-status.json");
const ROSTER_PATH = path.join(PROJECT_ROOT, "config", "team-roster.json");

function parseCliFlags(rawArgs) {
  const parsed = { reset: false, demo: false, file: DEFAULT_STATUS_PATH };
  for (let idx = 0; idx < rawArgs.length; idx += 1) {
    const token = rawArgs[idx];
    if (token === "--reset") {
      parsed.reset = true;
    } else if (token === "--demo") {
      parsed.demo = true;
    } else if (token.startsWith("--") && idx + 1 < rawArgs.length) {
      parsed[token.slice(2)] = rawArgs[idx + 1];
      idx += 1;
    }
  }
  return parsed;
}

function readJsonSafe(filePath) {
  if (!fs.existsSync(filePath)) {
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (readError) {
    process.stderr.write(`Warning: failed reading ${filePath}: ${readError.message}\n`);
    return null;
  }
}

function writeJsonAtomic(filePath, documentObject) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tempPath = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tempPath, `${JSON.stringify(documentObject, null, 2)}\n`, "utf8");
  fs.renameSync(tempPath, filePath);
}

function buildDemoStatus(statusModule, teamIds) {
  let demoStatus = statusModule.resetAllTeams(teamIds, "Demo: Building Nongton Multi-Agent Web & Game Feature");
  const sampleUpdates = [
    { teamId: "office-lead", state: "working", task: "Coordinating sprint & reviewing Spec Card" },
    { teamId: "web-lead", state: "working", task: "Building responsive Blue & White UI slice" },
    { teamId: "game-hub-lead", state: "working", task: "Prototyping Roblox Luau combat loop" },
    { teamId: "research-lead", state: "reviewing", task: "Fact-checking Level-1 docs & Claim Ledger" },
    { teamId: "qa-ops-lead", state: "done", task: "All 28 unit tests passed [tested]" }
  ];
  for (const updateEntry of sampleUpdates) {
    demoStatus = statusModule.applyTeamUpdate(demoStatus, updateEntry, teamIds);
  }
  return demoStatus;
}

async function runCli() {
  const statusModule = await import(pathToFileURL(path.join(PROJECT_ROOT, "src", "domain", "status-model.mjs")).href);
  const roster = JSON.parse(fs.readFileSync(ROSTER_PATH, "utf8"));
  const teamIds = roster.members.map((member) => member.id);
  const flags = parseCliFlags(process.argv.slice(2));
  const current = statusModule.normalizeOfficeStatus(readJsonSafe(flags.file), teamIds);

  let nextStatus;
  if (flags.demo) {
    nextStatus = buildDemoStatus(statusModule, teamIds);
  } else if (flags.reset) {
    nextStatus = statusModule.resetAllTeams(teamIds, flags.mission || "");
  } else if (flags.team) {
    nextStatus = statusModule.applyTeamUpdate(
      current,
      { teamId: flags.team, state: flags.state || "working", task: flags.task || "", mission: flags.mission },
      teamIds
    );
  } else {
    process.stdout.write(`${JSON.stringify(current, null, 2)}\n`);
    return;
  }

  writeJsonAtomic(flags.file, nextStatus);
  process.stdout.write(`Updated ${flags.file} (${statusModule.countActiveTeams(nextStatus)} active)\n`);
}

runCli().catch((cliError) => {
  process.stderr.write(`set-status error: ${cliError.message}\n`);
  process.exit(1);
});
