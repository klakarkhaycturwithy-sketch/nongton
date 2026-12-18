const fs = require("fs");
const path = require("path");
const { spawn, spawnSync } = require("child_process");
const { resolveHierarchicalPlan } = require("./routing-eval");

const MAX_TASK_LEN = 80;
const MAX_MISSION_LEN = 120;
const MAX_CREW_PER_TEAM = 4;

const ALL_TEAM_IDS = Object.freeze([
  "office-lead",
  "web-lead",
  "backend-lead",
  "research-lead",
  "security-lead",
  "academic-lead",
  "product-lead",
  "qa-ops-lead",
  "game-hub-lead",
  "media-lead",
  "marketing-lead"
]);

const TEAM_TO_ZONE = Object.freeze({
  "office-lead": "townhall",
  "product-lead": "townhall",
  "research-lead": "townhall",
  "marketing-lead": "townhall",
  "web-lead": "creative",
  "media-lead": "creative",
  "academic-lead": "creative",
  "backend-lead": "dev",
  "security-lead": "dev",
  "qa-ops-lead": "dev",
  "game-hub-lead": "dev"
});

const INTENT_LABELS_TH = Object.freeze({
  web_architecture: "ออกแบบและพัฒนาเว็บไซต์",
  code_implementation: "พัฒนาโค้ดและฟีเจอร์",
  bug_investigation: "สืบหาสาเหตุและแก้บัค",
  security_audit: "ตรวจความปลอดภัยและข้อมูลลับ",
  deep_research: "ค้นคว้าและตรวจแหล่งอ้างอิง",
  quick_question: "วิเคราะห์และตอบคำถาม",
  academic_writing: "เรียบเรียงงานวิชาการ",
  planning_roadmap: "วางแผนและแตกงาน",
  game_dev_hub: "ออกแบบและพัฒนาระบบเกม",
  media_production: "ตัดต่อและผลิตสื่อวิดีโอ",
  marketing_social: "วางกลยุทธ์ช่องและการตลาด"
});

function clipText(rawText, maxLen) {
  if (typeof rawText !== "string") {
    return "";
  }
  const cleanText = rawText.replace(/\s+/g, " ").trim();
  return cleanText.length > maxLen ? `${cleanText.slice(0, maxLen - 1)}…` : cleanText;
}

function createBlankStatus() {
  const teams = {};
  for (const teamId of ALL_TEAM_IDS) {
    teams[teamId] = { state: "idle", task: "", activeCrew: [] };
  }
  return {
    version: 2,
    updatedAt: new Date().toISOString(),
    mission: "",
    phase: "idle",
    primaryTeamId: "",
    focusZone: "all",
    teams
  };
}

function groupVisualAssignments(assignments) {
  const grouped = new Map();
  for (const entry of assignments || []) {
    const existing = grouped.get(entry.teamId) || [];
    if (existing.length >= MAX_CREW_PER_TEAM) {
      continue;
    }
    existing.push({
      slotId: entry.slotId,
      realAgent: entry.realAgent || "",
      state: "working",
      task: clipText(entry.title || entry.realAgent || "Working on task", MAX_TASK_LEN)
    });
    grouped.set(entry.teamId, existing);
  }
  return grouped;
}

function buildDispatchedStatus(promptText, targetDir) {
  const cleanPrompt = clipText(promptText || "New orchestrator mission", MAX_MISSION_LEN);
  const plan = resolveHierarchicalPlan(cleanPrompt, targetDir);
  const statusDoc = createBlankStatus();
  const primaryId = ALL_TEAM_IDS.includes(plan.supervisorId) ? plan.supervisorId : "research-lead";
  const intentLabel = INTENT_LABELS_TH[plan.intent] || "ดำเนินการตามคำสั่ง";
  const crewByTeam = groupVisualAssignments(plan.visualAssignments);

  statusDoc.mission = cleanPrompt;
  statusDoc.phase = "working";
  statusDoc.primaryTeamId = primaryId;
  statusDoc.focusZone = TEAM_TO_ZONE[primaryId] || "all";

  statusDoc.teams["office-lead"] = {
    state: "working",
    task: clipText(`ประสานงาน: ${cleanPrompt}`, MAX_TASK_LEN),
    activeCrew: []
  };
  statusDoc.teams[primaryId] = {
    state: "working",
    task: clipText(`${intentLabel}: ${cleanPrompt}`, MAX_TASK_LEN),
    activeCrew: crewByTeam.get(primaryId) || []
  };

  for (const supTeam of plan.supportingTeams || []) {
    if (!ALL_TEAM_IDS.includes(supTeam.supervisorId)) {
      continue;
    }
    statusDoc.teams[supTeam.supervisorId] = {
      state: "working",
      task: clipText(`สนับสนุนงาน: ${cleanPrompt}`, MAX_TASK_LEN),
      activeCrew: crewByTeam.get(supTeam.supervisorId) || []
    };
  }
  return { statusDoc, plan };
}

function cloneNormalizedStatus(rawStatus) {
  const baseDoc = createBlankStatus();
  if (!rawStatus || typeof rawStatus !== "object") {
    return baseDoc;
  }
  baseDoc.mission = clipText(rawStatus.mission || "", MAX_MISSION_LEN);
  baseDoc.phase = typeof rawStatus.phase === "string" ? rawStatus.phase : "idle";
  baseDoc.primaryTeamId = typeof rawStatus.primaryTeamId === "string" ? rawStatus.primaryTeamId : "";
  baseDoc.focusZone = typeof rawStatus.focusZone === "string" ? rawStatus.focusZone : "all";
  const rawTeams = rawStatus.teams && typeof rawStatus.teams === "object" ? rawStatus.teams : {};
  for (const teamId of ALL_TEAM_IDS) {
    const teamEntry = rawTeams[teamId];
    if (teamEntry && typeof teamEntry === "object") {
      baseDoc.teams[teamId] = {
        state: teamEntry.state || "idle",
        task: clipText(teamEntry.task || "", MAX_TASK_LEN),
        activeCrew: Array.isArray(teamEntry.activeCrew) ? teamEntry.activeCrew.map((member) => ({ ...member })) : []
      };
    }
  }
  return baseDoc;
}

function flipActiveTeamsToState(statusDoc, nextState, summaryText) {
  const clippedSummary = clipText(summaryText || "", MAX_TASK_LEN);
  for (const teamId of ALL_TEAM_IDS) {
    const teamEntry = statusDoc.teams[teamId];
    if (teamEntry.state === "idle") {
      continue;
    }
    teamEntry.state = nextState;
    if (clippedSummary) {
      teamEntry.task = clippedSummary;
    }
    teamEntry.activeCrew = teamEntry.activeCrew.map((member) => ({
      ...member,
      state: nextState
    }));
  }
}

function applyLifecyclePhase(currentStatus, phaseName, summaryText = "") {
  const normalizedPhase = String(phaseName || "").toLowerCase().trim();
  if (normalizedPhase === "idle") {
    return createBlankStatus();
  }
  const nextDoc = cloneNormalizedStatus(currentStatus);
  nextDoc.updatedAt = new Date().toISOString();

  if (normalizedPhase === "reviewing") {
    flipActiveTeamsToState(nextDoc, "reviewing", summaryText);
    const qaEntry = nextDoc.teams["qa-ops-lead"];
    const reviewTask = clipText(summaryText || "ตรวจรับคุณภาพและรันทดสอบ", MAX_TASK_LEN);
    qaEntry.state = "reviewing";
    qaEntry.task = reviewTask;
    if (qaEntry.activeCrew.length === 0) {
      qaEntry.activeCrew = [
        { slotId: "qa-test", realAgent: "unit-test-engineer", state: "reviewing", task: reviewTask }
      ];
    }
    nextDoc.phase = "reviewing";
    return nextDoc;
  }

  if (normalizedPhase === "done") {
    flipActiveTeamsToState(nextDoc, "done", summaryText || "งานเสร็จสมบูรณ์ [tested]");
    nextDoc.phase = "done";
    nextDoc.focusZone = "all";
    return nextDoc;
  }

  throw new Error(`Unknown phase "${phaseName}". Expected: reviewing, done, idle`);
}

function writeJsonAtomic(filePath, docObject) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tempPath = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tempPath, `${JSON.stringify(docObject, null, 2)}\n`, "utf8");
  fs.renameSync(tempPath, filePath);
}

function readJsonSafe(filePath) {
  if (!fs.existsSync(filePath)) {
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (readError) {
    process.stderr.write(`office-bridge read warning: ${readError.message}\n`);
    return null;
  }
}

function resolveOfficeExecutable(targetDir) {
  const distDir = path.join(targetDir, "projects", "nongton-office", "dist");
  if (!fs.existsSync(distDir)) {
    return "";
  }
  const unpackedExe = path.join(distDir, "win-unpacked", "Nongton Office.exe");
  if (fs.existsSync(unpackedExe)) {
    return unpackedExe;
  }
  const portableFiles = fs
    .readdirSync(distDir)
    .filter((name) => /^Nongton-Office-Portable-.*\.exe$/i.test(name))
    .map((name) => ({
      fullPath: path.join(distDir, name),
      mtimeMs: fs.statSync(path.join(distDir, name)).mtimeMs
    }))
    .sort((leftFile, rightFile) => rightFile.mtimeMs - leftFile.mtimeMs);
  return portableFiles.length > 0 ? portableFiles[0].fullPath : "";
}

function isOfficeProcessRunning() {
  const probe = spawnSync(
    "powershell",
    ["-NoProfile", "-Command", "(Get-Process | Where-Object { $_.ProcessName -like 'Nongton*' }).Count"],
    { encoding: "utf8", timeout: 4000, windowsHide: true }
  );
  if (probe.status !== 0) {
    return false;
  }
  return Number.parseInt(String(probe.stdout || "0").trim(), 10) > 0;
}

function ensureOfficeAppRunning(targetDir, options = {}) {
  if (options.noLaunch || process.env.NONGTON_NO_LAUNCH === "1" || process.platform !== "win32") {
    return { launched: false, reason: "skipped" };
  }
  if (isOfficeProcessRunning()) {
    return { launched: false, reason: "already-running" };
  }
  const exePath = resolveOfficeExecutable(targetDir);
  if (!exePath) {
    return { launched: false, reason: "exe-not-found" };
  }
  const childProc = spawn(exePath, [], { detached: true, stdio: "ignore", windowsHide: false });
  childProc.unref();
  return { launched: true, reason: "launched", exePath };
}

function defaultStatusPath(targetDir) {
  return path.join(targetDir, ".nongton-core", "context", "office-status.json");
}

function defaultMissionLogPath(targetDir) {
  return path.join(targetDir, ".nongton-core", "context", "mission-log.json");
}

function appendMissionLogEntry(targetDir, logEntry, options = {}) {
  if (options.statusPath) {
    return;
  }
  const logPath = defaultMissionLogPath(targetDir);
  const currentLog = readJsonSafe(logPath);
  const existingEntries = Array.isArray(currentLog?.entries) ? currentLog.entries : [];
  const nextDoc = {
    version: 1,
    updatedAt: logEntry.timestamp,
    entries: [logEntry, ...existingEntries].slice(0, 30)
  };
  writeJsonAtomic(logPath, nextDoc);
}

function dispatchPromptToOffice(promptText, targetDir, options = {}) {
  const statusFile = options.statusPath || defaultStatusPath(targetDir);
  const { statusDoc, plan } = buildDispatchedStatus(promptText, targetDir);
  writeJsonAtomic(statusFile, statusDoc);
  const activeTeams = Object.entries(statusDoc.teams)
    .filter(([, entry]) => entry.state !== "idle")
    .map(([teamId]) => teamId);
  appendMissionLogEntry(
    targetDir,
    {
      timestamp: statusDoc.updatedAt,
      phase: "working",
      mission: statusDoc.mission,
      primaryTeamId: statusDoc.primaryTeamId,
      focusZone: statusDoc.focusZone,
      teams: activeTeams
    },
    options
  );
  const launchState = ensureOfficeAppRunning(targetDir, options);
  return { statusFile, statusDoc, plan, launchState };
}

function transitionOfficePhase(phaseName, summaryText, targetDir, options = {}) {
  const statusFile = options.statusPath || defaultStatusPath(targetDir);
  const currentDoc = readJsonSafe(statusFile);
  const nextDoc = applyLifecyclePhase(currentDoc, phaseName, summaryText);
  writeJsonAtomic(statusFile, nextDoc);
  if (nextDoc.phase === "done") {
    const doneTeams = Object.entries(nextDoc.teams)
      .filter(([, entry]) => entry.state === "done")
      .map(([teamId]) => teamId);
    appendMissionLogEntry(
      targetDir,
      {
        timestamp: nextDoc.updatedAt,
        phase: "done",
        mission: clipText(summaryText || nextDoc.mission || "งานเสร็จสมบูรณ์", MAX_MISSION_LEN),
        primaryTeamId: nextDoc.primaryTeamId || "office-lead",
        focusZone: "all",
        teams: doneTeams
      },
      options
    );
  }
  const launchState = nextDoc.phase === "done"
    ? ensureOfficeAppRunning(targetDir, options)
    : { launched: false, reason: "not-required" };
  return { statusFile, statusDoc: nextDoc, launchState };
}

module.exports = {
  ALL_TEAM_IDS,
  TEAM_TO_ZONE,
  buildDispatchedStatus,
  applyLifecyclePhase,
  resolveOfficeExecutable,
  ensureOfficeAppRunning,
  dispatchPromptToOffice,
  transitionOfficePhase
};
