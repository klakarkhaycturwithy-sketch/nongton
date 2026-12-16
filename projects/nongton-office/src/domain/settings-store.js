const fs = require("fs");
const path = require("path");

const DEFAULT_FALLBACK_WORKSPACE = "d:\\Code\\Code Antigravity\\nongton office";

function detectDefaultWorkspace(appRootDir) {
  const candidateParent = path.resolve(appRootDir, "..", "..");
  if (fs.existsSync(path.join(candidateParent, ".nongton-core"))) {
    return candidateParent;
  }
  if (fs.existsSync(path.join(DEFAULT_FALLBACK_WORKSPACE, ".nongton-core"))) {
    return DEFAULT_FALLBACK_WORKSPACE;
  }
  return candidateParent;
}

function getStatusFilePath(workspaceRoot) {
  return path.join(workspaceRoot, ".nongton-core", "context", "office-status.json");
}

function loadSettings(settingsFilePath, appRootDir) {
  const fallbackRoot = detectDefaultWorkspace(appRootDir);
  const defaults = { workspaceRoot: fallbackRoot, autoStart: true };
  if (!fs.existsSync(settingsFilePath)) {
    return defaults;
  }
  try {
    const stored = JSON.parse(fs.readFileSync(settingsFilePath, "utf8"));
    return {
      workspaceRoot: typeof stored.workspaceRoot === "string" && stored.workspaceRoot.trim()
        ? stored.workspaceRoot
        : fallbackRoot,
      autoStart: typeof stored.autoStart === "boolean" ? stored.autoStart : true
    };
  } catch (readError) {
    process.stderr.write(`settings-store read warning: ${readError.message}\n`);
    return defaults;
  }
}

function saveSettings(settingsFilePath, nextSettings) {
  fs.mkdirSync(path.dirname(settingsFilePath), { recursive: true });
  const tempPath = `${settingsFilePath}.${process.pid}.tmp`;
  fs.writeFileSync(tempPath, `${JSON.stringify(nextSettings, null, 2)}\n`, "utf8");
  fs.renameSync(tempPath, settingsFilePath);
  return nextSettings;
}

module.exports = {
  DEFAULT_FALLBACK_WORKSPACE,
  detectDefaultWorkspace,
  getStatusFilePath,
  loadSettings,
  saveSettings
};
