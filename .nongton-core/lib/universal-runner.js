const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { resolveHierarchicalPlan } = require("./routing-eval");
const { dispatchPromptToOffice } = require("./office-bridge");

const DEFAULT_ADAPTERS_DOC = Object.freeze({
  version: "1.0.0",
  scope: "project-local-only",
  sharedMissionFile: ".nongton-core/context/ACTIVE_MISSION.md",
  triggers: ["/st-orchestrator", "$st-orchestrator", "st-orchestrator", "nongton brief", "nongton run"],
  adapters: [
    { id: "codex", label: "Codex CLI / IDE", kind: "cli", binary: "codex", execArgs: ["exec", "{prompt}"] },
    { id: "antigravity", label: "Antigravity IDE", kind: "ide", binary: "", execArgs: [] },
    { id: "stdout", label: "Universal Prompt Handoff (Any AI Tool)", kind: "handoff", binary: "", execArgs: [] }
  ]
});

function ensureProjectHasLocalSkill(targetDir) {
  const skillPath = path.join(targetDir, ".agents", "skills", "st-orchestrator", "SKILL.md");
  const matrixPath = path.join(targetDir, ".nongton-core", "routing-matrix.json");
  const agentsPath = path.join(targetDir, "AGENTS.md");
  const missingFiles = [];
  if (!fs.existsSync(agentsPath)) {
    missingFiles.push("AGENTS.md");
  }
  if (!fs.existsSync(skillPath)) {
    missingFiles.push(".agents/skills/st-orchestrator/SKILL.md");
  }
  if (!fs.existsSync(matrixPath)) {
    missingFiles.push(".nongton-core/routing-matrix.json");
  }
  if (missingFiles.length > 0) {
    return {
      ok: false,
      missingFiles,
      message: `Local nongton skill is not installed in "${targetDir}" (missing: ${missingFiles.join(", ")}). Run "npx-nongton-init" inside this project first.`
    };
  }
  return { ok: true, missingFiles: [], message: "" };
}

function loadToolAdapters(targetDir) {
  const adapterPath = path.join(targetDir, ".nongton-core", "tool-adapters.json");
  if (!fs.existsSync(adapterPath)) {
    return DEFAULT_ADAPTERS_DOC;
  }
  try {
    return JSON.parse(fs.readFileSync(adapterPath, "utf8"));
  } catch (_readErr) {
    return DEFAULT_ADAPTERS_DOC;
  }
}

function isBinaryAvailable(binaryName) {
  if (!binaryName) {
    return false;
  }
  const locator = process.platform === "win32" ? "where" : "which";
  const probe = spawnSync(locator, [binaryName], { encoding: "utf8", timeout: 3000, windowsHide: true });
  return probe.status === 0 && String(probe.stdout || "").trim().length > 0;
}

function detectInstalledTools(targetDir, binaryChecker = isBinaryAvailable) {
  const configDoc = loadToolAdapters(targetDir);
  return (configDoc.adapters || []).map((adapter) => {
    const entrypointsReady = (adapter.entrypoints || []).every((relPath) =>
      fs.existsSync(path.join(targetDir, relPath))
    );
    const cliInstalled = adapter.kind === "cli" ? binaryChecker(adapter.binary) : false;
    return {
      id: adapter.id,
      label: adapter.label,
      kind: adapter.kind,
      triggerSyntax: adapter.triggerSyntax || "",
      binary: adapter.binary || "",
      available: adapter.kind === "cli" ? cliInstalled : entrypointsReady || adapter.kind === "handoff",
      entrypointsReady,
      cliInstalled
    };
  });
}

function buildActiveMissionMarkdown(plan, promptText, metadata) {
  const specialistLines = (plan.lazyLoadedSpecialists || [])
    .map((spec) => `- \`${spec.id}\` (${spec.title}) -> \`${spec.profilePath}\``)
    .join("\n");
  const supportLines = (plan.supportingTeams || [])
    .map((team) => `- \`${team.supervisorId}\` -> \`${team.profilePath}\``)
    .join("\n");
  return [
    "# ACTIVE MISSION (Cross-Tool Shared Handoff)",
    "",
    `- **Updated:** ${metadata.timestamp}`,
    `- **Target Tool:** \`${metadata.toolId}\``,
    `- **Intent:** \`${plan.intent}\` | **Capability:** \`${plan.capabilityTier}\` | **Verification:** \`${plan.verificationDepth}\``,
    `- **Primary Supervisor:** \`${plan.supervisorId}\` (\`${plan.supervisorProfilePath || ".nongton-core/agents/"}\`)`,
    `- **Workflow:** \`${plan.workflow || ".nongton-core/workflows/feature-build-critic-qa.md"}\``,
    "",
    "## User Request",
    promptText,
    "",
    "## Matched Tier-2 Specialists (Lazy-Loaded <= 4)",
    specialistLines || "- Use primary supervisor profile",
    "",
    "## Supporting Teams",
    supportLines || "- None (single-team mission)",
    "",
    "## Universal Execution Contract (Any AI Tool: Codex / Antigravity / Cursor / Copilot)",
    "1. Read `AGENTS.md` and `.agents/skills/st-orchestrator/SKILL.md` in this project.",
    "2. Load ONLY the matched Supervisor and Tier-2 Specialist profiles listed above.",
    "3. Back up edited files to `.storage/.backups/YYYYMMDD-HHMM/` and never delete originals.",
    "4. Run real tests/verification before claiming done, then update `.nongton-core/context/CHANGELOG.md`."
  ].join("\n");
}

function buildUniversalPromptPacket(plan, promptText, briefRelPath) {
  const specIds = (plan.lazyLoadedSpecialists || []).map((spec) => spec.id).join(", ");
  return [
    `[nongton Universal Multi-Agent Mission]`,
    `Read AGENTS.md and ${briefRelPath} first, then execute as team lead "${plan.supervisorId}" with specialists [${specIds}].`,
    `Task: ${promptText}`
  ].join("\n");
}

function writeMissionBriefFile(targetDir, content) {
  const briefPath = path.join(targetDir, ".nongton-core", "context", "ACTIVE_MISSION.md");
  fs.mkdirSync(path.dirname(briefPath), { recursive: true });
  const tempFile = `${briefPath}.tmp-${process.pid}`;
  fs.writeFileSync(tempFile, content, "utf8");
  fs.renameSync(tempFile, briefPath);
  return briefPath;
}

function createMissionBrief(promptText, targetDir, options = {}) {
  const localCheck = ensureProjectHasLocalSkill(targetDir);
  if (!localCheck.ok) {
    return localCheck;
  }
  const cleanPrompt = String(promptText || "").trim();
  if (!cleanPrompt) {
    return { ok: false, message: "Missing task prompt. Example: nongton brief \"สร้างหน้าเว็บ 2 ภาษา\"" };
  }
  const plan = resolveHierarchicalPlan(cleanPrompt, targetDir);
  const toolId = options.toolId || "auto";
  const markdown = buildActiveMissionMarkdown(plan, cleanPrompt, {
    timestamp: new Date().toISOString(),
    toolId
  });
  const briefPath = writeMissionBriefFile(targetDir, markdown);
  const hasPrivateOffice = fs.existsSync(path.join(targetDir, "projects", "nongton-office", "package.json"));
  if (hasPrivateOffice && !options.skipOfficeSync) {
    dispatchPromptToOffice(cleanPrompt, targetDir, { noLaunch: Boolean(options.noLaunch) });
  }
  return {
    ok: true,
    plan,
    briefPath,
    promptPacket: buildUniversalPromptPacket(plan, cleanPrompt, ".nongton-core/context/ACTIVE_MISSION.md")
  };
}

function resolveSelectedAdapter(targetDir, requestedTool, binaryChecker = isBinaryAvailable) {
  const configDoc = loadToolAdapters(targetDir);
  const adapters = configDoc.adapters || [];
  if (requestedTool && requestedTool !== "auto") {
    return adapters.find((entry) => entry.id === requestedTool) || null;
  }
  const installedCli = adapters.find((entry) => entry.kind === "cli" && binaryChecker(entry.binary));
  if (installedCli) {
    return installedCli;
  }
  return adapters.find((entry) => entry.id === "stdout") || DEFAULT_ADAPTERS_DOC.adapters[2];
}

function runUniversalCommand(promptText, targetDir, options = {}) {
  const briefOutcome = createMissionBrief(promptText, targetDir, options);
  if (!briefOutcome.ok) {
    return briefOutcome;
  }
  const adapter = resolveSelectedAdapter(targetDir, options.toolId || "auto", options.binaryChecker);
  if (!adapter) {
    return {
      ok: false,
      message: `Unknown tool adapter "${options.toolId}". Run "nongton tools" to inspect configured adapters.`
    };
  }
  const renderedArgs = (adapter.execArgs || []).map((argToken) =>
    argToken === "{prompt}" ? briefOutcome.promptPacket : argToken
  );
  if (options.dryRun || adapter.kind !== "cli") {
    const formatArg = (arg) => (/[\s"]/.test(arg) ? JSON.stringify(arg) : arg);
    return {
      ok: true,
      executed: false,
      adapter,
      commandPreview: adapter.binary ? `${adapter.binary} ${renderedArgs.map(formatArg).join(" ")}` : "",
      ...briefOutcome
    };
  }
  const execFn = options.spawnRunner || spawnSync;
  const runStatus = execFn(adapter.binary, renderedArgs, { cwd: targetDir, stdio: "inherit", shell: process.platform === "win32" });
  return {
    ok: runStatus.status === 0,
    executed: true,
    exitCode: runStatus.status ?? 1,
    adapter,
    ...briefOutcome
  };
}

module.exports = {
  ensureProjectHasLocalSkill,
  loadToolAdapters,
  detectInstalledTools,
  buildActiveMissionMarkdown,
  createMissionBrief,
  resolveSelectedAdapter,
  runUniversalCommand
};
