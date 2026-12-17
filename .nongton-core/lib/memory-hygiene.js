const fs = require("fs");
const path = require("path");

const DEFAULT_KEEP_BACKUPS = 10;

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function formatStamp(dateObj) {
  const padTwo = (digitValue) => String(digitValue).padStart(2, "0");
  return `${dateObj.getFullYear()}${padTwo(dateObj.getMonth() + 1)}${padTwo(dateObj.getDate())}-${padTwo(dateObj.getHours())}${padTwo(dateObj.getMinutes())}${padTwo(dateObj.getSeconds())}`;
}

function listBackupDirsSorted(backupsRoot) {
  if (!fs.existsSync(backupsRoot)) {
    return [];
  }
  return fs
    .readdirSync(backupsRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort((leftName, rightName) => rightName.localeCompare(leftName));
}

function pruneOldBackups(targetDir, keepLatestCount, options) {
  const keepCount = Number.isInteger(keepLatestCount) && keepLatestCount > 0 ? keepLatestCount : DEFAULT_KEEP_BACKUPS;
  const activeOptions = options || {};
  const dryRun = Boolean(activeOptions.dryRun);
  const permanentDelete = Boolean(activeOptions.permanentDelete);
  const backupsRoot = path.join(targetDir, ".storage", ".backups");
  const sortedNames = listBackupDirsSorted(backupsRoot);
  const keptNames = sortedNames.slice(0, keepCount);
  const prunedNames = sortedNames.slice(keepCount);

  if (prunedNames.length === 0 || dryRun) {
    return { totalBefore: sortedNames.length, keptCount: keptNames.length, prunedNames, archiveBatchDir: "", dryRun };
  }

  const batchStamp = formatStamp(new Date());
  const archiveBatchDir = path.join(targetDir, ".storage", "_to_delete", `pruned-backups-${batchStamp}`);
  if (!permanentDelete) {
    ensureDir(archiveBatchDir);
  }

  for (const folderName of prunedNames) {
    const srcFolder = path.join(backupsRoot, folderName);
    if (permanentDelete) {
      fs.rmSync(srcFolder, { recursive: true, force: true });
    } else {
      fs.renameSync(srcFolder, path.join(archiveBatchDir, folderName));
    }
  }
  return {
    totalBefore: sortedNames.length,
    keptCount: keptNames.length,
    prunedNames,
    archiveBatchDir: permanentDelete ? "" : archiveBatchDir,
    dryRun: false
  };
}

function collectMemoryMetrics(targetDir) {
  const contextDir = path.join(targetDir, ".nongton-core", "context");
  const readSafe = (fileName) => {
    const fullPath = path.join(contextDir, fileName);
    return fs.existsSync(fullPath) ? fs.readFileSync(fullPath, "utf8") : "";
  };
  const memoryText = readSafe("PROJECT_MEMORY.md");
  const changelogText = readSafe("CHANGELOG.md");
  const decisionsText = readSafe("DECISIONS.md");
  const backlogText = readSafe("BACKLOG.md");
  const lessonsText = readSafe("LESSONS_LEARNED.md");

  return {
    memoryBytes: Buffer.byteLength(memoryText, "utf8"),
    changelogEntries: (changelogText.match(/^## \[/gm) || []).length,
    decisionRows: (decisionsText.match(/^\| 20\d{2}-/gm) || []).length,
    backlogDone: (backlogText.match(/\| เสร็จ \|/g) || []).length,
    backlogOpen: (backlogText.match(/\| (เสนอ|อนุมัติ) \|/g) || []).length,
    lessonCount: (lessonsText.match(/^### LL-\d{2}/gm) || []).length
  };
}

function updateMemoryHygieneSnapshot(targetDir, metrics, backupStats) {
  const memoryPath = path.join(targetDir, ".nongton-core", "context", "PROJECT_MEMORY.md");
  if (!fs.existsSync(memoryPath)) {
    return false;
  }
  const existingText = fs.readFileSync(memoryPath, "utf8");
  const markerStart = "<!-- AUTO_HYGIENE_START -->";
  const markerEnd = "<!-- AUTO_HYGIENE_END -->";
  const todayStr = new Date().toISOString().slice(0, 10);
  const snapshotBlock = [
    markerStart,
    `## Auto-Hygiene Snapshot (${todayStr})`,
    `- Context Metrics: ${metrics.changelogEntries} changelog entries, ${metrics.decisionRows} decisions, ${metrics.backlogDone} done / ${metrics.backlogOpen} open backlog items, ${metrics.lessonCount} lessons.`,
    `- Storage Backups: ${backupStats.keptCount} active snapshot(s) in \`.storage/.backups/\` (pruned ${backupStats.prunedNames.length}).`,
    markerEnd
  ].join("\n");

  const startIdx = existingText.indexOf(markerStart);
  const endIdx = existingText.indexOf(markerEnd);
  const nextText =
    startIdx !== -1 && endIdx > startIdx
      ? `${existingText.slice(0, startIdx)}${snapshotBlock}${existingText.slice(endIdx + markerEnd.length)}`
      : `${existingText.trimEnd()}\n\n${snapshotBlock}\n`;

  fs.writeFileSync(memoryPath, nextText, "utf8");
  return true;
}

function runMemoryHygiene(targetDir, options) {
  const activeOptions = options || {};
  const keepCount = activeOptions.keepCount || DEFAULT_KEEP_BACKUPS;
  const backupStats = pruneOldBackups(targetDir, keepCount, {
    dryRun: Boolean(activeOptions.dryRun),
    permanentDelete: Boolean(activeOptions.permanentDelete)
  });
  const metrics = collectMemoryMetrics(targetDir);
  const memoryUpdated = activeOptions.dryRun
    ? false
    : updateMemoryHygieneSnapshot(targetDir, metrics, backupStats);

  return { backupStats, metrics, memoryUpdated };
}

module.exports = {
  DEFAULT_KEEP_BACKUPS,
  listBackupDirsSorted,
  pruneOldBackups,
  collectMemoryMetrics,
  runMemoryHygiene
};
