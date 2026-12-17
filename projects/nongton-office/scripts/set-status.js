#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");

const PROJECT_ROOT = path.resolve(__dirname, "..");
const WORKSPACE_ROOT = path.resolve(PROJECT_ROOT, "..", "..");
const DEFAULT_STATUS_PATH = path.join(WORKSPACE_ROOT, ".nongton-core", "context", "office-status.json");
const ROSTER_PATH = path.join(PROJECT_ROOT, "config", "team-roster.json");

const { dispatchPromptToOffice, transitionOfficePhase } = require(path.join(
  WORKSPACE_ROOT,
  ".nongton-core",
  "lib",
  "office-bridge"
));

function parseCliFlags(rawArgs) {
  const parsed = { reset: false, demo: false, noLaunch: false, file: DEFAULT_STATUS_PATH };
  for (let idx = 0; idx < rawArgs.length; idx += 1) {
    const token = rawArgs[idx];
    if (token === "--reset") {
      parsed.reset = true;
    } else if (token === "--demo") {
      parsed.demo = true;
    } else if (token === "--no-launch") {
      parsed.noLaunch = true;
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
  let demoStatus = statusModule.resetAllTeams(
    teamIds,
    "Demo: ตัดต่อคลิป Devlog EP.1 + YouTube SEO (ทีมที่ไม่ตรงสายพักรองาน)"
  );
  const sampleUpdates = [
    {
      teamId: "office-lead",
      state: "working",
      task: "ประสานงานทีมตัดต่อ + ทีมการตลาด + ทีมเว็บ"
    },
    {
      teamId: "media-lead",
      state: "working",
      task: "คุมจังหวะตัดต่อคลิป Devlog EP.1",
      activeCrew: [
        { slotId: "media-script", realAgent: "script-hook-writer", state: "done", task: "สคริปต์ Hook 5 วิเสร็จแล้ว" },
        { slotId: "media-editor", realAgent: "rough-cut-pacing-editor", state: "working", task: "ตัดจังหวะ A-Roll & B-Roll" },
        { slotId: "media-motion", realAgent: "motion-subtitle-designer", state: "working", task: "ทำซับไตเติล Safe Area + เกรดสี" },
        { slotId: "media-sound", realAgent: "audio-mix-sfx-designer", state: "reviewing", task: "มิกซ์เสียงพูด -14 LUFS" }
      ]
    },
    {
      teamId: "marketing-lead",
      state: "working",
      task: "วางแผนชื่อคลิป ปก CTR และ YouTube SEO",
      activeCrew: [
        { slotId: "mkt-seo", realAgent: "youtube-tiktok-seo-specialist", state: "working", task: "คิดคีย์เวิร์ด + ปกคลิป CTR" },
        { slotId: "mkt-strategy", realAgent: "short-form-repurposer", state: "working", task: "แตก 3 คลิปสั้น Shorts/TikTok" }
      ]
    },
    {
      teamId: "web-lead",
      state: "working",
      task: "อัปเดตหน้าเว็บโปรเจกต์ Blue & White",
      activeCrew: [
        { slotId: "web-design", realAgent: "design-tokens-architect", state: "working", task: "ปรับ Tokens & Contrast AA" },
        { slotId: "web-frontend", realAgent: "frontend-state-integrator", state: "working", task: "เชื่อมสถานะ Org Panel" }
      ]
    },
    {
      teamId: "qa-ops-lead",
      state: "done",
      task: "All tests passed [tested]",
      activeCrew: [
        { slotId: "qa-test", realAgent: "unit-test-engineer", state: "done", task: "106/106 evals + unit tests" }
      ]
    }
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

  if (flags.prompt) {
    const outcome = dispatchPromptToOffice(flags.prompt, WORKSPACE_ROOT, {
      statusPath: flags.file,
      noLaunch: flags.noLaunch
    });
    process.stdout.write(
      `Dispatched "${outcome.plan.intent}" to ${flags.file} (primary=${outcome.statusDoc.primaryTeamId}, zone=${outcome.statusDoc.focusZone})\n`
    );
    return;
  }
  if (flags.phase) {
    const outcome = transitionOfficePhase(flags.phase, flags.task || "", WORKSPACE_ROOT, {
      statusPath: flags.file
    });
    process.stdout.write(`Transitioned ${flags.file} to phase=${outcome.statusDoc.phase}\n`);
    return;
  }

  let nextStatus;
  if (flags.demo) {
    nextStatus = buildDemoStatus(statusModule, teamIds);
  } else if (flags.reset) {
    nextStatus = statusModule.resetAllTeams(teamIds, flags.mission || "");
  } else if (flags.team && flags.crew) {
    nextStatus = statusModule.applyCrewUpdate(
      current,
      {
        teamId: flags.team,
        slotId: flags.crew,
        realAgent: flags["real-agent"] || "",
        state: flags.state || "working",
        task: flags.task || "",
        mission: flags.mission
      },
      teamIds
    );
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
  process.stdout.write(
    `Updated ${flags.file} (${statusModule.countActiveTeams(nextStatus)} active teams, ${statusModule.countActiveCrew(nextStatus)} active crew)\n`
  );
}

runCli().catch((cliError) => {
  process.stderr.write(`set-status error: ${cliError.message}\n`);
  process.exit(1);
});
