const fs = require("fs");
const path = require("path");

const CORE_SKILL_FOLDERS = [
  "st-orchestrator",
  "nongton",
  "game-builder",
  "deploy-helper",
  "code-coach"
];

const DEFAULT_GITIGNORE_CONTENT = [
  "# Local IDE workspace files",
  "*.code-workspace",
  "",
  "# Backups & soft-deleted files (.storage container & legacy root paths)",
  ".storage/.backups/",
  ".storage/_to_delete/",
  ".backups/",
  "_to_delete/",
  "",
  "# Secrets & environment variables (HARD RULE 6)",
  ".env",
  ".env.*",
  "!.env.example",
  "",
  "# Dependencies & build outputs",
  "node_modules/",
  "dist/",
  "build/",
  "",
  "# OS & logs",
  ".DS_Store",
  "Thumbs.db",
  "desktop.ini",
  "*.log",
  ""
].join("\n");

function installGitignoreWithFallback(packageRoot, targetDir, allowOverwrite) {
  const destPath = path.join(targetDir, ".gitignore");
  if (fs.existsSync(destPath) && !allowOverwrite) {
    return "skipped";
  }
  const srcPath = path.join(packageRoot, ".gitignore");
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, destPath);
    return "copied";
  }
  fs.writeFileSync(destPath, DEFAULT_GITIGNORE_CONTENT, "utf8");
  return "created-fallback";
}

function ensureFolder(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function copyFileGuarded(sourcePath, targetPath, allowOverwrite) {
  if (!fs.existsSync(sourcePath)) {
    return "missing-source";
  }
  if (fs.existsSync(targetPath) && !allowOverwrite) {
    return "skipped";
  }
  ensureFolder(path.dirname(targetPath));
  fs.copyFileSync(sourcePath, targetPath);
  return "copied";
}

function copyDirTree(sourceDir, targetDir, allowOverwrite) {
  if (!fs.existsSync(sourceDir)) {
    return 0;
  }
  ensureFolder(targetDir);
  let fileCount = 0;
  for (const dirEntry of fs.readdirSync(sourceDir, { withFileTypes: true })) {
    const srcPath = path.join(sourceDir, dirEntry.name);
    const destPath = path.join(targetDir, dirEntry.name);
    if (dirEntry.isDirectory()) {
      fileCount += copyDirTree(srcPath, destPath, allowOverwrite);
    } else if (copyFileGuarded(srcPath, destPath, allowOverwrite) !== "missing-source") {
      fileCount += 1;
    }
  }
  return fileCount;
}

function listSubdirs(dirPath) {
  if (!fs.existsSync(dirPath)) {
    return [];
  }
  return fs
    .readdirSync(dirPath, { withFileTypes: true })
    .filter((dirEntry) => dirEntry.isDirectory())
    .map((dirEntry) => dirEntry.name)
    .sort();
}

function copySelectedAgentsFolder(packageRoot, targetDir, copyOptions) {
  const allowOverwrite = Boolean(copyOptions && copyOptions.allowOverwrite);
  const withExternalSkills = Boolean(copyOptions && copyOptions.withExternalSkills);
  const rulesCount = copyDirTree(
    path.join(packageRoot, ".agents", "rules"),
    path.join(targetDir, ".agents", "rules"),
    allowOverwrite
  );

  const skillsSrcRoot = path.join(packageRoot, ".agents", "skills");
  const skillsDestRoot = path.join(targetDir, ".agents", "skills");
  const availableSkillDirs = listSubdirs(skillsSrcRoot);
  const coreSet = new Set(CORE_SKILL_FOLDERS);
  const chosenDirs = withExternalSkills
    ? availableSkillDirs
    : availableSkillDirs.filter((dirName) => coreSet.has(dirName));

  let skillFiles = 0;
  for (const skillName of chosenDirs) {
    skillFiles += copyDirTree(
      path.join(skillsSrcRoot, skillName),
      path.join(skillsDestRoot, skillName),
      allowOverwrite
    );
  }
  return {
    selectedSkillCount: chosenDirs.length,
    excludedExternalCount: availableSkillDirs.length - chosenDirs.length,
    installedFileCount: rulesCount + skillFiles
  };
}

function listSortedMarkdownRelative(sourceRoot, relDir) {
  const fullDir = path.join(sourceRoot, relDir);
  if (!fs.existsSync(fullDir)) {
    return [];
  }
  return fs
    .readdirSync(fullDir, { withFileTypes: true })
    .filter((dirEntry) => dirEntry.isFile() && dirEntry.name.endsWith(".md"))
    .map((dirEntry) => `${relDir}/${dirEntry.name}`)
    .sort();
}

function collectMasterVaultPaths(sourceRoot) {
  const fixedPaths = [
    ".nongton-core/context/PERSONAL_ASSISTANT_AGENT_BRIEF.md",
    ".nongton-core/context/LESSONS_LEARNED.md",
    ".agents/skills/st-orchestrator/SKILL.md"
  ];
  const dirGroups = [
    ".agents/skills/st-orchestrator/references",
    ".nongton-core/domains",
    ".nongton-core/workflows",
    ".nongton-core/agents"
  ];
  const collected = fixedPaths.filter((relPath) => fs.existsSync(path.join(sourceRoot, relPath)));
  for (const relDir of dirGroups) {
    collected.push(...listSortedMarkdownRelative(sourceRoot, relDir));
  }
  return collected;
}

function writeLosslessBundleFile(sourceRoot, outDir, bundleFileName, headingTitle, relPaths) {
  let sourceBytesTotal = 0;
  const blocks = [
    `# ${headingTitle}`,
    "",
    "> Lossless Compiled Bundle: 100% verbatim source content preserved (zero truncation or intelligence loss).",
    `> Source Files Included: ${relPaths.length}`,
    ""
  ];
  for (const relPath of relPaths) {
    const fullPath = path.join(sourceRoot, relPath);
    if (!fs.existsSync(fullPath)) {
      continue;
    }
    const rawContent = fs.readFileSync(fullPath, "utf8");
    sourceBytesTotal += Buffer.byteLength(rawContent, "utf8");
    blocks.push(`<!-- SOURCE_START: ${relPath} -->`);
    blocks.push(rawContent.trimEnd());
    blocks.push(`<!-- SOURCE_END: ${relPath} -->`, "");
  }
  ensureFolder(outDir);
  const outPath = path.join(outDir, bundleFileName);
  fs.writeFileSync(outPath, `${blocks.join("\n")}\n`, "utf8");
  return {
    bundleFile: `.nongton-core/bundles/${bundleFileName}`,
    sourceFileCount: relPaths.length,
    sourceBytes: sourceBytesTotal,
    sourcePaths: relPaths
  };
}

function generateLosslessBundles(packageRoot, targetDir) {
  const targetRegistry = path.join(targetDir, ".nongton-core", "agent-registry.json");
  const sourceRoot = fs.existsSync(targetRegistry) ? targetDir : packageRoot;
  const registryDoc = JSON.parse(
    fs.readFileSync(path.join(sourceRoot, ".nongton-core", "agent-registry.json"), "utf8")
  );
  const bundlesDir = path.join(targetDir, ".nongton-core", "bundles");
  const bundleRecords = [];

  bundleRecords.push(
    writeLosslessBundleFile(
      sourceRoot,
      bundlesDir,
      "00-master-core-and-domains.bundle.md",
      "Master Core, Domain Packs, Workflows & Core Sub-Agents (Lossless Bundle)",
      collectMasterVaultPaths(sourceRoot)
    )
  );

  const supervisors = Array.isArray(registryDoc.supervisors) ? registryDoc.supervisors : [];
  for (let index = 0; index < supervisors.length; index += 1) {
    const supEntry = supervisors[index];
    const prefixNum = String(index + 1).padStart(2, "0");
    const groupPaths = [
      supEntry.profilePath,
      ...(supEntry.specialists || []).map((specEntry) => specEntry.targetPath)
    ];
    bundleRecords.push(
      writeLosslessBundleFile(
        sourceRoot,
        bundlesDir,
        `${prefixNum}-${supEntry.group}-group.bundle.md`,
        `Hierarchical Group Bundle: ${supEntry.id} (${supEntry.specialists.length} Specialists)`,
        groupPaths
      )
    );
  }

  const manifestDoc = {
    schemaVersion: "1.0.0",
    lossless: true,
    bundleCount: bundleRecords.length,
    totalSourceFiles: bundleRecords.reduce((sum, entry) => sum + entry.sourceFileCount, 0),
    totalSourceBytes: bundleRecords.reduce((sum, entry) => sum + entry.sourceBytes, 0),
    bundles: bundleRecords
  };
  fs.writeFileSync(
    path.join(bundlesDir, "BUNDLE_MANIFEST.json"),
    `${JSON.stringify(manifestDoc, null, 2)}\n`,
    "utf8"
  );
  return manifestDoc;
}

function evaluateBundleManifest(targetDir) {
  const manifestPath = path.join(targetDir, ".nongton-core", "bundles", "BUNDLE_MANIFEST.json");
  if (!fs.existsSync(manifestPath)) {
    return null;
  }
  try {
    const manifestDoc = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    const bundleList = Array.isArray(manifestDoc.bundles) ? manifestDoc.bundles : [];
    const missingBundle = bundleList.find(
      (bundleEntry) => !fs.existsSync(path.join(targetDir, bundleEntry.bundleFile || ""))
    );
    if (missingBundle || !manifestDoc.lossless) {
      return { status: "FAIL", message: `Lossless bundle manifest invalid or missing ${missingBundle ? missingBundle.bundleFile : ""}` };
    }
    return {
      status: "PASS",
      message: `Lossless bundles valid (${manifestDoc.bundleCount} bundles, ${manifestDoc.totalSourceFiles} source files preserved)`
    };
  } catch (parseError) {
    return { status: "FAIL", message: `BUNDLE_MANIFEST.json invalid JSON: ${parseError.message}` };
  }
}

module.exports = {
  CORE_SKILL_FOLDERS,
  copySelectedAgentsFolder,
  generateLosslessBundles,
  evaluateBundleManifest,
  installGitignoreWithFallback
};
