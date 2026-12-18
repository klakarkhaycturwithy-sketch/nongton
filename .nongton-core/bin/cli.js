#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const {
  DEFAULT_KEEP_BACKUPS,
  listBackupDirsSorted,
  runMemoryHygiene
} = require("../lib/memory-hygiene");
const { runEvalSuite } = require("../lib/routing-eval");
const { dispatchPromptToOffice, transitionOfficePhase } = require("../lib/office-bridge");
const {
  detectInstalledTools,
  createMissionBrief,
  runUniversalCommand
} = require("../lib/universal-runner");
const {
  copySelectedAgentsFolder,
  generateLosslessBundles,
  evaluateBundleManifest,
  installGitignoreWithFallback
} = require("../lib/bundle-packager");
const {
  buildLiteStatusChecks,
  isFullWorkspace,
  isUnsafeRootDir,
  stripSurroundingQuotes,
  promptInteractiveTarget,
  runLiteInit
} = require("../lib/lite-installer");

const PACKAGE_ROOT = path.resolve(__dirname, "..", "..");
const PACKAGE_META = JSON.parse(fs.readFileSync(path.join(PACKAGE_ROOT, "package.json"), "utf8"));
const LEGACY_SKILL_NAMES = ["game-builder", "deploy-helper", "code-coach", "nongton"];
const AGENTS_BYTE_LIMIT = 24000;
const AGENTS_BYTE_WARN = 23000;

function formatTimestamp(nowDate) {
  const padTwo = (num) => String(num).padStart(2, "0");
  const year = nowDate.getFullYear();
  const month = padTwo(nowDate.getMonth() + 1);
  const day = padTwo(nowDate.getDate());
  const hour = padTwo(nowDate.getHours());
  const minute = padTwo(nowDate.getMinutes());
  return `${year}${month}${day}-${hour}${minute}`;
}

function buildStarterMemory(isoDateStr) {
  return `# PROJECT MEMORY (nongton Personal Assistant AI Agent v2.0)

Last Updated: ${isoDateStr}

## 1. Architecture & Key Decisions
- Source of Truth: \`PERSONAL_ASSISTANT_AGENT_BRIEF.md\` (Version 2.0).
- Core Identity: Personal Assistant AI Agent acting as experienced experts across a wide range of fields (Research, Web/Software, Academic/Writing, Design, Planning, and a Central Hub for Game Design & Development Tools).
- Internal Team (8 Roles): \`Lead > Deputy > Research > Verification (Fact-Checker / Numbers Auditor / Citation Auditor / Red-Team) > Specialists > Build (Design/Backend/Frontend) > QA > Memory Keeper\`.
- Verification System: Claim Ledger with 4 confidence labels (\`[ยืนยันแล้ว]\`, \`[น่าจะถูก]\`, \`[ไม่แน่ใจ]\`, \`[ยังตรวจไม่ได้]\`) and 3 verification depths (\`เบา / ปกติ / เข้ม\`).
- Backup Policy: Back up any file to \`.storage/.backups/YYYYMMDD-HHMM/\` before editing. Never delete files; move obsolete files to \`.storage/_to_delete/\` or \`.storage/_archive/\`.

## 2. User Profile & Preferences (nongton)
- Hardware & OS: Windows, AMD Ryzen 5 5600, 32 GB RAM, AMD Radeon RX Vega GPU (Strictly NO CUDA/NVIDIA tools).
- Default Web Style: Blue & White (\`#FFFFFF\` background, \`#F4F8FD\` surface, \`#1D4ED8\` primary blue accent, \`#0F172A\` navy-slate text, Inter + Noto Sans Thai, bilingual TH/EN toggle).
- Communication: Thai explanations without emojis, English code/identifiers, brief explanation of technical terms in parentheses with examples and comparisons.

## Project Index
- Active Domain Packs in \`.nongton-core/domains/\`: \`web-design-development\` (Web Specialist Pack v1.0), \`research-and-analysis\`, \`web-and-software\`, \`academic-and-writing\`, \`design-and-ux\`, \`planning-and-management\`, \`game-design-and-dev\`
`;
}

function buildRootMemoryTemplates(isoDateStr) {
  return {
    "DECISIONS.md": `# DECISIONS LOG (บันทึกการตัดสินใจ — Personal Assistant v2.0)\n\n| วันที่ | เรื่อง | ตัวเลือก | ที่เลือก | เหตุผล |\n|---|---|---|---|---|\n| ${isoDateStr} | บทบาทหลักของโปรเจกต์ | เอเจนต์สร้างเกมเฉพาะทาง vs ผู้ช่วยส่วนตัวหลายโดเมน | **Personal Assistant AI Agent & Multi-Domain Central Hub (v2.0)** | เป็นผู้ช่วยส่วนตัวระดับผู้เชี่ยวชาญหลายสาขา พร้อมทีมค้นคว้าและตรวจสอบข้อมูล และเป็นศูนย์กลางรวมเครื่องมือช่วยออกแบบ/พัฒนาเกมและงานทุกด้าน |\n| ${isoDateStr} | คำสั่งเรียกใช้งาน | แยกหลายคำสั่ง vs คำสั่งเดียว | **คำสั่งเดียว \`/st-orchestrator\` และ \`npx st-orchestrator\`** | สั่งงานทุกโดเมนผ่านคำสั่งเดียวโดยไม่ต้องจำคำสั่งแยก |\n`,
    "BACKLOG.md": `# BACKLOG (ไอเดียและงานค้าง — Personal Assistant v2.0)\n\n| รหัส | รายการ | สถานะ (เสนอ/อนุมัติ/ปฏิเสธ/เสร็จ) | หมายเหตุ |\n|---|---|---|---|\n| B-01 | อัปเกรดระบบเป็น Personal Assistant AI Agent v2.0 ตาม \`PERSONAL_ASSISTANT_AGENT_BRIEF.md\` | เสร็จ | มีครบทั้ง 8 บทบาท, Claim Ledger, \`SOURCES.md\`, และ \`.nongton-core/domains/\` 7 สาขา (รวม Web Design & Dev Specialist Pack) |\n| B-02 | ย้ายไฟล์เฉพาะของโปรเจกต์เกมเดิมไปเก็บใน \`.storage/_archive/\` | เสร็จ | ไม่ลบไฟล์ และติดป้ายเลิกใช้ที่บรรทัดแรกเรียบร้อย |\n`,
    "CHANGELOG.md": `# CHANGELOG (บันทึกการเปลี่ยนแปลงทุกเซสชัน)\n\n## [${isoDateStr}] อัปเกรดสู่ Personal Assistant AI Agent v2.0\n- ติดตั้ง \`PERSONAL_ASSISTANT_AGENT_BRIEF.md\` (v2.0) เป็นความจริงหลักของโปรเจกต์\n- อัปเดตทีมภายในเป็น 8 บทบาท พร้อมระบบตรวจสอบ \`Claim Ledger\` (\`Fact-Checker\`, \`Numbers Auditor\`, \`Citation Auditor\`, \`Red-Team\`)\n- สร้างโฟลเดอร์ \`.nongton-core/domains/\` พร้อม Domain Pack 7 สาขา (นำโดย Web Design & Development Specialist Pack และศูนย์กลางเครื่องมือช่วยออกแบบและพัฒนาเกม)\n- สร้างไฟล์ \`SOURCES.md\` และย้ายเอกสารเกมเก่าไปเก็บใน \`.storage/_archive/\`\n`,
    "SOURCES.md": `# SOURCES REGISTRY (ทะเบียนแหล่งข้อมูลที่เชื่อถือได้ — Brief v2.0 ข้อ 5.3 & ข้อ 9)\n\n| ชื่อแหล่งข้อมูล / เอกสาร | โดเมน | ระดับความน่าเชื่อถือ (ระดับ 1–4) | วันที่ตรวจล่าสุด | หมายเหตุ |\n|---|---|---|---|---|\n| MDN Web Docs (developer.mozilla.org) | พัฒนาเว็บและซอฟต์แวร์ | ระดับ 1 (แหล่งต้นทางทางการ) | ${isoDateStr} | เอกสารมาตรฐาน HTML/CSS/JS |\n| Python & Node.js Official Docs | พัฒนาเว็บและซอฟต์แวร์ | ระดับ 1 (แหล่งต้นทางทางการ) | ${isoDateStr} | เอกสารมาตรฐานภาษาและรันไทม์ |\n| Roblox Creator Docs & Godot Docs | ศูนย์กลางเครื่องมือเกม | ระดับ 1 (แหล่งต้นทางทางการ) | ${isoDateStr} | เอกสารอ้างอิงเมื่อช่วยออกแบบ/เขียนโค้ดเกม |\n`
  };
}

function ensureDirectory(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function copyFileSafe(sourcePath, targetPath, allowOverwrite) {
  if (!fs.existsSync(sourcePath)) {
    return "missing-source";
  }
  if (fs.existsSync(targetPath) && !allowOverwrite) {
    return "skipped";
  }
  ensureDirectory(path.dirname(targetPath));
  fs.copyFileSync(sourcePath, targetPath);
  return "copied";
}

function copyDirectoryRecursive(sourceDir, targetDir, allowOverwrite) {
  if (!fs.existsSync(sourceDir)) {
    return;
  }
  ensureDirectory(targetDir);
  const dirEntries = fs.readdirSync(sourceDir, { withFileTypes: true });
  for (const dirEntry of dirEntries) {
    const srcEntryPath = path.join(sourceDir, dirEntry.name);
    const destEntryPath = path.join(targetDir, dirEntry.name);
    if (dirEntry.isDirectory()) {
      copyDirectoryRecursive(srcEntryPath, destEntryPath, allowOverwrite);
    } else {
      copyFileSafe(srcEntryPath, destEntryPath, allowOverwrite);
    }
  }
}

function archiveLegacySkills(targetDir, stampStr) {
  const skillsRoot = path.join(targetDir, ".agents", "skills");
  if (!fs.existsSync(skillsRoot)) {
    return;
  }
  for (const legacyName of LEGACY_SKILL_NAMES) {
    const legacySkillFile = path.join(skillsRoot, legacyName, "SKILL.md");
    if (fs.existsSync(legacySkillFile)) {
      const archiveDest = path.join(targetDir, ".storage", "_to_delete", `merged-skills-${stampStr}`, legacyName, "SKILL.md");
      copyFileSafe(legacySkillFile, archiveDest, true);
      fs.rmSync(legacySkillFile, { force: true });
    }
  }
}

function backupExistingRules(targetDir) {
  const stamp = formatTimestamp(new Date());
  const backupFolder = path.join(targetDir, ".storage", ".backups", stamp);
  const rootRuleFiles = [
    "AGENTS.md",
    ".gitignore",
    path.join(".nongton-core", "context", "PERSONAL_ASSISTANT_AGENT_BRIEF.md"),
    path.join(".nongton-core", "context", "LESSONS_LEARNED.md"),
    path.join(".nongton-core", "routing-matrix.json"),
    path.join(".nongton-core", "agent-registry.json"),
    path.join(".nongton-core", "skills-lock.json"),
    path.join(".vscode", "settings.json")
  ];
  let hasBackedUpAny = false;

  for (const ruleFile of rootRuleFiles) {
    const fullRulePath = path.join(targetDir, ruleFile);
    if (fs.existsSync(fullRulePath)) {
      copyFileSafe(fullRulePath, path.join(backupFolder, ruleFile), true);
      hasBackedUpAny = true;
    }
  }
  const backupDirs = [
    ".agents",
    path.join(".nongton-core", "domains"),
    path.join(".nongton-core", "agents"),
    path.join(".nongton-core", "workflows"),
    path.join(".nongton-core", "evals"),
    path.join(".nongton-core", "lib")
  ];
  for (const dirName of backupDirs) {
    const fullDir = path.join(targetDir, dirName);
    if (fs.existsSync(fullDir)) {
      copyDirectoryRecursive(fullDir, path.join(backupFolder, dirName), true);
      hasBackedUpAny = true;
    }
  }
  archiveLegacySkills(targetDir, stamp);
  return hasBackedUpAny ? backupFolder : null;
}

function ensureRootMemoryDocs(targetDir, isoDateStr) {
  const docMap = buildRootMemoryTemplates(isoDateStr);
  const contextDir = path.join(targetDir, ".nongton-core", "context");
  ensureDirectory(contextDir);
  for (const [docName, docContent] of Object.entries(docMap)) {
    const docPath = path.join(contextDir, docName);
    if (!fs.existsSync(docPath)) {
      fs.writeFileSync(docPath, docContent, "utf8");
      console.log(`  - .nongton-core/context/${docName.padEnd(14)} : created memory doc`);
    } else {
      console.log(`  - .nongton-core/context/${docName.padEnd(14)} : preserved existing file`);
    }
  }
}

function runBundleCommand(targetDir) {
  const manifestDoc = generateLosslessBundles(PACKAGE_ROOT, targetDir);
  console.log(
    `  - .nongton-core/bundles/             : ${manifestDoc.bundleCount} lossless packs (${manifestDoc.totalSourceFiles} source files, ${manifestDoc.totalSourceBytes} bytes)`
  );
  return manifestDoc;
}

function runFullInitCommand(targetDir, allowOverwrite, activeOptions) {
  console.log(`\n[nongton v${PACKAGE_META.version}] Setting up Full Multi-Agent Core & Domain Hub in: ${targetDir}\n`);

  const rootFiles = [
    "AGENTS.md",
    path.join(".nongton-core", "context", "PERSONAL_ASSISTANT_AGENT_BRIEF.md"),
    path.join(".nongton-core", "context", "LESSONS_LEARNED.md"),
    path.join(".nongton-core", "routing-matrix.json"),
    path.join(".nongton-core", "agent-registry.json"),
    path.join(".nongton-core", "skills-lock.json"),
    path.join(".vscode", "settings.json")
  ];
  for (const fileName of rootFiles) {
    const srcFile = path.join(PACKAGE_ROOT, fileName);
    const destFile = path.join(targetDir, fileName);
    const copyStatus = copyFileSafe(srcFile, destFile, allowOverwrite);
    console.log(`  - ${fileName.padEnd(34)} : ${copyStatus}`);
  }
  const gitignoreStatus = installGitignoreWithFallback(PACKAGE_ROOT, targetDir, allowOverwrite);
  console.log(`  - ${".gitignore".padEnd(34)} : ${gitignoreStatus}`);

  const skillSummary = copySelectedAgentsFolder(PACKAGE_ROOT, targetDir, {
    allowOverwrite,
    withExternalSkills: Boolean(activeOptions.withExternalSkills)
  });
  const filterNote = activeOptions.withExternalSkills
    ? `full profile: ${skillSummary.selectedSkillCount} skill dirs`
    : `core profile: ${skillSummary.selectedSkillCount} nongton skills, excluded ${skillSummary.excludedExternalCount} external`;
  console.log(`  - .agents/                           : installed (${filterNote})`);

  copyDirectoryRecursive(path.join(PACKAGE_ROOT, ".nongton-core", "domains"), path.join(targetDir, ".nongton-core", "domains"), allowOverwrite);
  console.log(`  - .nongton-core/domains/             : installed (7 multi-domain expert packs incl. Web Design & Dev Specialist)`);

  copyDirectoryRecursive(path.join(PACKAGE_ROOT, ".nongton-core", "agents"), path.join(targetDir, ".nongton-core", "agents"), allowOverwrite);
  console.log(`  - .nongton-core/agents/              : installed (9 sub-agents + 8 Tier-1 supervisors + 64 Tier-2 specialists + schema)`);

  copyDirectoryRecursive(path.join(PACKAGE_ROOT, ".nongton-core", "workflows"), path.join(targetDir, ".nongton-core", "workflows"), allowOverwrite);
  console.log(`  - .nongton-core/workflows/           : installed (3 reusable multi-agent workflows)`);

  copyDirectoryRecursive(path.join(PACKAGE_ROOT, ".nongton-core", "evals"), path.join(targetDir, ".nongton-core", "evals"), allowOverwrite);
  copyDirectoryRecursive(path.join(PACKAGE_ROOT, ".nongton-core", "lib"), path.join(targetDir, ".nongton-core", "lib"), allowOverwrite);
  console.log(`  - .nongton-core/evals/ & lib/        : installed (76 eval benchmarks & routing evaluator)`);

  for (const dirName of [
    "projects",
    path.join(".storage", "_archive"),
    path.join(".storage", "_to_delete"),
    path.join(".storage", ".backups")
  ]) {
    ensureDirectory(path.join(targetDir, dirName));
  }
  console.log(`  - folders                            : projects/, .storage/(_archive, _to_delete, .backups) ready`);

  const todayStr = new Date().toISOString().slice(0, 10);
  const memoryPath = path.join(targetDir, ".nongton-core", "context", "PROJECT_MEMORY.md");
  ensureDirectory(path.dirname(memoryPath));
  if (!fs.existsSync(memoryPath)) {
    fs.writeFileSync(memoryPath, buildStarterMemory(todayStr), "utf8");
    console.log(`  - .nongton-core/context/PROJECT_MEMORY.md : created starter memory`);
  } else {
    console.log(`  - .nongton-core/context/PROJECT_MEMORY.md : preserved existing file`);
  }

  ensureRootMemoryDocs(targetDir, todayStr);
  if (activeOptions.withBundle) {
    runBundleCommand(targetDir);
  }
}

function handleInteractiveRootFallback(targetDir, allowOverwrite, activeOptions) {
  console.log(`[!] Current terminal folder is a drive/home root (${targetDir}).`);
  console.log("    Nongton skills require project-local installation inside a specific project folder.");
  const questionLabel =
    "    Drag & drop or paste your project folder path to install inside that project (or press Enter to cancel): ";
  return promptInteractiveTarget(questionLabel).then((rawProjectPath) => {
    if (!rawProjectPath) {
      return;
    }
    const chosenDir = path.resolve(stripSurroundingQuotes(rawProjectPath));
    if (!fs.existsSync(chosenDir) || !fs.statSync(chosenDir).isDirectory()) {
      console.error(`\n[ERROR] Project folder not found: ${chosenDir}\n`);
      process.exitCode = 1;
      return;
    }
    if (isUnsafeRootDir(chosenDir) && !allowOverwrite) {
      console.error(`\n[ERROR] Refusing to install into drive or home root: ${chosenDir}\n`);
      process.exitCode = 1;
      return;
    }
    runInitCommand(chosenDir, allowOverwrite, activeOptions);
  });
}

function rejectDisabledGlobalMode() {
  console.error("\n[ERROR] Global installation (--global) is disabled.");
  console.error('  - Nongton skills must be installed locally inside each project folder: npx-nongton-init "D:\\path\\to\\project"');
  console.error("  - Projects without a local installation cannot use nongton skills.\n");
  process.exitCode = 1;
}

function runInitCommand(targetDir, allowOverwrite, installOptions) {
  const activeOptions = installOptions || {};
  if (activeOptions.globalMode) {
    rejectDisabledGlobalMode();
    return;
  }
  if (isUnsafeRootDir(targetDir) && !allowOverwrite) {
    if (process.stdin.isTTY) {
      return handleInteractiveRootFallback(targetDir, allowOverwrite, activeOptions);
    }
    console.error(`\n[ERROR] Refusing to install into drive or home root: ${targetDir}`);
    console.error(`  - cd into your project folder first, or pass a project path: npx-nongton-init "D:\\path\\to\\project"\n`);
    process.exitCode = 1;
    return;
  }
  const useFullMode = Boolean(activeOptions.fullMode || activeOptions.withBundle);
  if (useFullMode) {
    runFullInitCommand(targetDir, allowOverwrite, activeOptions);
    return;
  }
  console.log(`\n[nongton v${PACKAGE_META.version}] Setting up Portable Lite AI Agent in: ${targetDir}\n`);
  runLiteInit(PACKAGE_ROOT, targetDir, allowOverwrite, activeOptions);
}

function buildStatusChecks(targetDir) {
  const refDir = path.join(targetDir, ".agents", "skills", "st-orchestrator", "references");
  const coreDir = path.join(targetDir, ".nongton-core");
  const ctxDir = path.join(coreDir, "context");
  const domDir = path.join(coreDir, "domains");
  const agentsDir = path.join(coreDir, "agents");
  const supDir = path.join(agentsDir, "supervisors");
  const workflowsDir = path.join(coreDir, "workflows");
  const evalsDir = path.join(coreDir, "evals");
  const libDir = path.join(coreDir, "lib");
  const storageDir = path.join(targetDir, ".storage");
  return [
    ["AGENTS.md (Root Entrypoint)", path.join(targetDir, "AGENTS.md")],
    ["Core Brief: .nongton-core/context/PERSONAL_ASSISTANT_AGENT_BRIEF.md", path.join(ctxDir, "PERSONAL_ASSISTANT_AGENT_BRIEF.md")],
    ["Memory: .nongton-core/context/PROJECT_MEMORY.md", path.join(ctxDir, "PROJECT_MEMORY.md")],
    ["Memory: .nongton-core/context/DECISIONS.md", path.join(ctxDir, "DECISIONS.md")],
    ["Memory: .nongton-core/context/BACKLOG.md", path.join(ctxDir, "BACKLOG.md")],
    ["Memory: .nongton-core/context/CHANGELOG.md", path.join(ctxDir, "CHANGELOG.md")],
    ["Memory: .nongton-core/context/SOURCES.md", path.join(ctxDir, "SOURCES.md")],
    ["Memory: .nongton-core/context/LESSONS_LEARNED.md", path.join(ctxDir, "LESSONS_LEARNED.md")],
    ["Core Matrix: .nongton-core/routing-matrix.json", path.join(coreDir, "routing-matrix.json")],
    ["Core Registry: .nongton-core/agent-registry.json", path.join(coreDir, "agent-registry.json")],
    ["Core Lock: .nongton-core/skills-lock.json", path.join(coreDir, "skills-lock.json")],
    ["IDE Config: .vscode/settings.json", path.join(targetDir, ".vscode", "settings.json")],
    ["Rule: project-standards", path.join(targetDir, ".agents", "rules", "project-standards.md")],
    ["Unified Skill: /st-orchestrator", path.join(targetDir, ".agents", "skills", "st-orchestrator", "SKILL.md")],
    ["Skill Pointer: nongton -> st-orchestrator", path.join(targetDir, ".agents", "skills", "nongton", "REFERENCE.md")],
    ["Ref: master-brief-v2.0 (Unlimited)", path.join(refDir, "master-brief-v2.0.md")],
    ["Ref: research-verification (Claim Ledger)", path.join(refDir, "research-verification.md")],
    ["Ref: web-studio (Blue & White)", path.join(refDir, "web-studio.md")],
    ["Ref: code-coach-unblock", path.join(refDir, "code-coach-unblock.md")],
    ["Ref: deploy-security", path.join(refDir, "deploy-security.md")],
    ["Ref: session-manager", path.join(refDir, "session-manager.md")],
    ["Ref: game-dev-hub", path.join(refDir, "game-dev-hub.md")],
    ["Ref: multi-agent-orchestrator (Model-Agnostic)", path.join(refDir, "multi-agent-orchestrator.md")],
    ["Agent: .nongton-core/agents/handoff-schema", path.join(agentsDir, "handoff-schema.md")],
    ["Agent: .nongton-core/agents/researcher", path.join(agentsDir, "researcher.md")],
    ["Agent: .nongton-core/agents/architect", path.join(agentsDir, "architect.md")],
    ["Agent: .nongton-core/agents/ui-ux-designer", path.join(agentsDir, "ui-ux-designer.md")],
    ["Agent: .nongton-core/agents/writer-editor", path.join(agentsDir, "writer-editor.md")],
    ["Agent: .nongton-core/agents/security-auditor", path.join(agentsDir, "security-auditor.md")],
    ["Agent: .nongton-core/agents/planner-coach", path.join(agentsDir, "planner-coach.md")],
    ["Agent: .nongton-core/agents/builder", path.join(agentsDir, "builder.md")],
    ["Agent: .nongton-core/agents/critic-redteam", path.join(agentsDir, "critic-redteam.md")],
    ["Agent: .nongton-core/agents/qa-verifier", path.join(agentsDir, "qa-verifier.md")],
    ["Supervisor: web-lead", path.join(supDir, "web-lead.md")],
    ["Supervisor: backend-lead", path.join(supDir, "backend-lead.md")],
    ["Supervisor: research-lead", path.join(supDir, "research-lead.md")],
    ["Supervisor: security-lead", path.join(supDir, "security-lead.md")],
    ["Supervisor: academic-lead", path.join(supDir, "academic-lead.md")],
    ["Supervisor: product-lead", path.join(supDir, "product-lead.md")],
    ["Supervisor: qa-ops-lead", path.join(supDir, "qa-ops-lead.md")],
    ["Supervisor: game-hub-lead", path.join(supDir, "game-hub-lead.md")],
    ["Supervisor: media-lead", path.join(supDir, "media-lead.md")],
    ["Supervisor: marketing-lead", path.join(supDir, "marketing-lead.md")],
    ["Workflow: .nongton-core/workflows/README", path.join(workflowsDir, "README.md")],
    ["Workflow: .nongton-core/workflows/deep-research-verify", path.join(workflowsDir, "deep-research-verify.md")],
    ["Workflow: .nongton-core/workflows/feature-build-critic-qa", path.join(workflowsDir, "feature-build-critic-qa.md")],
    ["Workflow: .nongton-core/workflows/debug-root-cause", path.join(workflowsDir, "debug-root-cause.md")],
    ["Eval: .nongton-core/evals/benchmarks.json", path.join(evalsDir, "benchmarks.json")],
    ["Lib: .nongton-core/lib/routing-eval.js", path.join(libDir, "routing-eval.js")],
    ["Domain: .nongton-core/domains/web-design-development (Specialist)", path.join(domDir, "web-design-development.md")],
    ["Domain: .nongton-core/domains/research-and-analysis", path.join(domDir, "research-and-analysis.md")],
    ["Domain: .nongton-core/domains/web-and-software", path.join(domDir, "web-and-software.md")],
    ["Domain: .nongton-core/domains/academic-and-writing", path.join(domDir, "academic-and-writing.md")],
    ["Domain: .nongton-core/domains/design-and-ux", path.join(domDir, "design-and-ux.md")],
    ["Domain: .nongton-core/domains/planning-and-management", path.join(domDir, "planning-and-management.md")],
    ["Domain: .nongton-core/domains/game-design-and-dev (Hub)", path.join(domDir, "game-design-and-dev.md")],
    ["Domain: .nongton-core/domains/media-and-video (Studio)", path.join(domDir, "media-and-video.md")],
    ["Domain: .nongton-core/domains/marketing-and-social (Growth)", path.join(domDir, "marketing-and-social.md")],
    ["Storage: .storage/_archive/", path.join(storageDir, "_archive")],
    ["Storage: .storage/_to_delete/", path.join(storageDir, "_to_delete")],
    ["Storage: .storage/.backups/", path.join(storageDir, ".backups")],
    ["Folder: projects/", path.join(targetDir, "projects")]
  ];
}

function runStatusCommand(targetDir) {
  const fullMode = isFullWorkspace(targetDir);
  const checks = fullMode ? buildStatusChecks(targetDir) : buildLiteStatusChecks(targetDir);
  const modeLabel = fullMode ? "Full Core" : "Portable Lite";
  console.log(`\n[nongton v${PACKAGE_META.version}] Workspace Status (${modeLabel}): ${targetDir}\n`);
  for (const [labelName, checkPath] of checks) {
    const existsFlag = fs.existsSync(checkPath) ? "READY" : "MISSING";
    console.log(`  [${existsFlag.padEnd(7)}] ${labelName}`);
  }
  console.log(`\nReady! Use "/st-orchestrator <task>" for 8-role orchestration or chat normally to work right away.\n`);
}

function evaluateAgentsSize(targetDir) {
  const agentsPath = path.join(targetDir, "AGENTS.md");
  if (!fs.existsSync(agentsPath)) {
    return { status: "FAIL", message: "AGENTS.md missing" };
  }
  const byteSize = fs.statSync(agentsPath).size;
  if (byteSize > AGENTS_BYTE_LIMIT) {
    return {
      status: "FAIL",
      message: `AGENTS.md exceeds ${AGENTS_BYTE_LIMIT}-byte limit (${byteSize} / ${AGENTS_BYTE_LIMIT} bytes)`
    };
  }
  if (byteSize >= AGENTS_BYTE_WARN) {
    const remainingBytes = AGENTS_BYTE_LIMIT - byteSize;
    return {
      status: "WARN",
      message: `AGENTS.md is ${byteSize} / ${AGENTS_BYTE_LIMIT} bytes (${remainingBytes} bytes remaining) - expand in .nongton-core/domains/*.md instead`
    };
  }
  return {
    status: "PASS",
    message: `AGENTS.md is ${byteSize} / ${AGENTS_BYTE_LIMIT} bytes`
  };
}

function evaluateStalePaths(targetDir) {
  const memoryPath = path.join(targetDir, ".nongton-core", "context", "PROJECT_MEMORY.md");
  if (!fs.existsSync(memoryPath)) {
    return { status: "WARN", message: "PROJECT_MEMORY.md missing; skipped stale path scan" };
  }
  const memoryLines = fs.readFileSync(memoryPath, "utf8").split(/\r?\n/);
  const legacyPathPattern = /(?<!\.storage\/)(\.backups\/|_to_delete\/|_archive\/)/;
  const staleLineNumbers = [];
  for (let index = 0; index < memoryLines.length; index += 1) {
    if (legacyPathPattern.test(memoryLines[index])) {
      staleLineNumbers.push(index + 1);
    }
  }
  if (staleLineNumbers.length > 0) {
    return {
      status: "WARN",
      message: `PROJECT_MEMORY.md contains legacy storage paths on line(s): ${staleLineNumbers.join(", ")}`
    };
  }
  return {
    status: "PASS",
    message: "No legacy storage paths found in PROJECT_MEMORY.md"
  };
}

function evaluateWorkspaceReadiness(targetDir, useFullChecks) {
  const statusChecks = useFullChecks ? buildStatusChecks(targetDir) : buildLiteStatusChecks(targetDir);
  const missingLabels = statusChecks
    .filter(([, checkPath]) => !fs.existsSync(checkPath))
    .map(([labelName]) => labelName);
  if (missingLabels.length > 0) {
    return {
      status: "FAIL",
      message: `Missing ${missingLabels.length} workspace item(s): ${missingLabels.join(", ")}`
    };
  }
  return {
    status: "PASS",
    message: `Workspace readiness: ${statusChecks.length}/${statusChecks.length} items ready`
  };
}

function findInvalidRouteIssue(routesList, targetDir) {
  const validTiers = new Set(["fast-high", "deep-high"]);
  for (const routeEntry of routesList) {
    if (!validTiers.has(routeEntry.reasoningTier)) {
      return `invalid tier "${routeEntry.reasoningTier}" in route ${routeEntry.intent}`;
    }
    const refs = [
      ...(routeEntry.agents || []),
      ...(routeEntry.domainPacks || []),
      ...(routeEntry.references || []),
      ...(routeEntry.workflow ? [routeEntry.workflow] : [])
    ];
    const missingRef = refs.find((relPath) => !fs.existsSync(path.join(targetDir, relPath)));
    if (missingRef) {
      return `route ${routeEntry.intent} references missing file: ${missingRef}`;
    }
  }
  return "";
}

function evaluateRoutingMatrix(targetDir) {
  const matrixPath = path.join(targetDir, ".nongton-core", "routing-matrix.json");
  if (!fs.existsSync(matrixPath)) {
    return { status: "FAIL", message: "routing-matrix.json missing" };
  }
  try {
    const matrixDoc = JSON.parse(fs.readFileSync(matrixPath, "utf8"));
    const routesList = Array.isArray(matrixDoc.routes) ? matrixDoc.routes : [];
    if (routesList.length === 0) {
      return { status: "FAIL", message: "routing-matrix.json has no routes defined" };
    }
    const routeIssue = findInvalidRouteIssue(routesList, targetDir);
    if (routeIssue) {
      return { status: "FAIL", message: `routing-matrix.json ${routeIssue}` };
    }
    return {
      status: "PASS",
      message: `Routing matrix valid (${routesList.length} model-agnostic routes)`
    };
  } catch (parseError) {
    return {
      status: "FAIL",
      message: `routing-matrix.json invalid JSON: ${parseError.message}`
    };
  }
}

function evaluateEvalBenchmarks(targetDir) {
  const benchmarksPath = path.join(targetDir, ".nongton-core", "evals", "benchmarks.json");
  if (!fs.existsSync(benchmarksPath)) {
    return { status: "FAIL", message: "evals/benchmarks.json missing" };
  }
  try {
    const benchmarkDoc = JSON.parse(fs.readFileSync(benchmarksPath, "utf8"));
    const caseList = Array.isArray(benchmarkDoc.benchmarks) ? benchmarkDoc.benchmarks : [];
    if (caseList.length < 64) {
      return { status: "FAIL", message: `Expected >= 64 eval benchmarks, found ${caseList.length}` };
    }
    return {
      status: "PASS",
      message: `Eval benchmarks valid (${caseList.length} cases)`
    };
  } catch (parseError) {
    return {
      status: "FAIL",
      message: `evals/benchmarks.json invalid JSON: ${parseError.message}`
    };
  }
}

function collectAllSpecialists(supervisors) {
  return supervisors.flatMap((entry) => (Array.isArray(entry.specialists) ? entry.specialists : []));
}

function findRegistryIssue(registryDoc, targetDir) {
  const supervisors = Array.isArray(registryDoc.supervisors) ? registryDoc.supervisors : [];
  if (supervisors.length < 10) {
    return `Expected >= 10 supervisors, found ${supervisors.length}`;
  }
  const missingSup = supervisors.find(
    (entry) => !fs.existsSync(path.join(targetDir, entry.profilePath || ""))
  );
  if (missingSup) {
    return `Missing supervisor profile: ${missingSup.profilePath}`;
  }
  const allSpecialists = collectAllSpecialists(supervisors);
  if (allSpecialists.length < 80) {
    return `Expected >= 80 specialist slots, found ${allSpecialists.length}`;
  }
  const missingActive = allSpecialists.find(
    (specEntry) =>
      specEntry.status === "active" && !fs.existsSync(path.join(targetDir, specEntry.targetPath || ""))
  );
  return missingActive ? `Missing active specialist profile: ${missingActive.targetPath}` : "";
}

function evaluateAgentRegistry(targetDir) {
  const registryPath = path.join(targetDir, ".nongton-core", "agent-registry.json");
  if (!fs.existsSync(registryPath)) {
    return { status: "FAIL", message: "agent-registry.json missing" };
  }
  try {
    const registryDoc = JSON.parse(fs.readFileSync(registryPath, "utf8"));
    const registryIssue = findRegistryIssue(registryDoc, targetDir);
    if (registryIssue) {
      return { status: "FAIL", message: `agent-registry.json: ${registryIssue}` };
    }
    const supCount = registryDoc.supervisors.length;
    const allSpecialists = collectAllSpecialists(registryDoc.supervisors);
    const activeCount = allSpecialists.filter((specEntry) => specEntry.status === "active").length;
    return {
      status: "PASS",
      message: `Agent registry valid (${supCount} supervisors, ${allSpecialists.length} specialist slots) — ${activeCount} active`
    };
  } catch (parseError) {
    return { status: "FAIL", message: `agent-registry.json invalid JSON: ${parseError.message}` };
  }
}

function evaluateBackupHygiene(targetDir) {
  const backupsRoot = path.join(targetDir, ".storage", ".backups");
  const backupCount = listBackupDirsSorted(backupsRoot).length;
  if (backupCount > DEFAULT_KEEP_BACKUPS) {
    return {
      status: "WARN",
      message: `.storage/.backups/ has ${backupCount} snapshots (keep <= ${DEFAULT_KEEP_BACKUPS}; run "nongton hygiene" to prune)`
    };
  }
  return {
    status: "PASS",
    message: `Backup hygiene clean (${backupCount} / ${DEFAULT_KEEP_BACKUPS} snapshots)`
  };
}

function runHygieneCommand(targetDir, installOptions) {
  const activeOptions = installOptions || {};
  const report = runMemoryHygiene(targetDir, {
    keepCount: DEFAULT_KEEP_BACKUPS,
    dryRun: Boolean(activeOptions.dryRun),
    permanentDelete: Boolean(activeOptions.purgeDeleted)
  });
  console.log(`\n[nongton v${PACKAGE_META.version}] Auto-Memory & Backup Hygiene: ${targetDir}\n`);
  const { backupStats, metrics, memoryUpdated } = report;
  const actionNote = backupStats.dryRun
    ? `dry-run: ${backupStats.prunedNames.length} snapshot(s) eligible to move`
    : backupStats.prunedNames.length > 0
      ? `moved ${backupStats.prunedNames.length} older snapshot(s) to ${backupStats.archiveBatchDir || "deleted"}`
      : "already within limit";
  console.log(`  - Backups (.storage/.backups/) : ${backupStats.keptCount} kept (${actionNote})`);
  console.log(`  - Memory Context               : ${metrics.changelogEntries} changelog, ${metrics.decisionRows} decisions, ${metrics.backlogDone} done / ${metrics.backlogOpen} open, ${metrics.lessonCount} lessons`);
  console.log(`  - PROJECT_MEMORY.md Snapshot   : ${memoryUpdated ? "updated" : "unchanged"}\n`);
}

function runDoctorCommand(targetDir) {
  const fullMode = isFullWorkspace(targetDir);
  const doctorChecks = fullMode
    ? [
        evaluateWorkspaceReadiness(targetDir, true),
        evaluateAgentsSize(targetDir),
        evaluateRoutingMatrix(targetDir),
        evaluateAgentRegistry(targetDir),
        evaluateEvalBenchmarks(targetDir),
        evaluateStalePaths(targetDir),
        evaluateBackupHygiene(targetDir)
      ]
    : [
        evaluateWorkspaceReadiness(targetDir, false),
        evaluateAgentsSize(targetDir),
        evaluateRoutingMatrix(targetDir),
        evaluateAgentRegistry(targetDir),
        evaluateStalePaths(targetDir),
        evaluateBackupHygiene(targetDir),
        {
          status: "PASS",
          message: "Workspace mode: portable-core (all skills + 81 agents ready; run \"npx-nongton-init --full\" for evals)"
        }
      ];
  const bundleCheck = evaluateBundleManifest(targetDir);
  if (bundleCheck) {
    doctorChecks.push(bundleCheck);
  }
  console.log(`\n[nongton v${PACKAGE_META.version}] Doctor Check: ${targetDir}\n`);
  for (const checkEntry of doctorChecks) {
    console.log(`  [${checkEntry.status.padEnd(4)}] ${checkEntry.message}`);
  }
  const hasFailure = doctorChecks.some((checkEntry) => checkEntry.status === "FAIL");
  if (hasFailure) {
    process.exitCode = 1;
  }
  console.log("");
}

function runEvalCommand(targetDir) {
  if (!isFullWorkspace(targetDir)) {
    console.error(`\n[INFO] Eval benchmarks require Full mode ("nongton init --full").\n`);
    process.exitCode = 1;
    return;
  }
  const evalSummary = runEvalSuite(targetDir);
  console.log(`\n[nongton v${PACKAGE_META.version}] Multi-Agent Eval Benchmarks: ${targetDir}\n`);
  for (const outcome of evalSummary.benchmarkOutcomes) {
    const label = outcome.passed ? "PASS" : "FAIL";
    console.log(`  [${label}] ${outcome.id}: ${outcome.reason}`);
  }
  console.log(`\nScore: ${evalSummary.passedCount}/${evalSummary.totalCount} (${evalSummary.passRatePercent}%)\n`);
  if (evalSummary.failedCount > 0) {
    process.exitCode = 1;
  }
}

function runSmartSingleCommand(targetDir, installOptions) {
  const activeOptions = installOptions || {};
  if (activeOptions.globalMode) {
    rejectDisabledGlobalMode();
    return;
  }
  if (isUnsafeRootDir(targetDir) && !activeOptions.hasForceFlag) {
    console.error(`\n[ERROR] Refusing to update in drive or home root: ${targetDir}`);
    console.error(`  - cd into your project folder first, or pass a project path: nongton update "D:\\path\\to\\project"\n`);
    process.exitCode = 1;
    return;
  }
  const backupLocation = backupExistingRules(targetDir);
  if (backupLocation) {
    console.log(`\n[nongton v${PACKAGE_META.version}] Backed up existing files to: ${backupLocation}`);
  }
  const resolvedFullMode = activeOptions.liteMode
    ? false
    : Boolean(activeOptions.fullMode || activeOptions.withBundle || isFullWorkspace(targetDir));
  runInitCommand(targetDir, true, { ...activeOptions, fullMode: resolvedFullMode });
  runStatusCommand(targetDir);
}

function runDispatchCommand(targetDir, promptParts, options) {
  const promptText = promptParts.join(" ").trim();
  if (!promptText) {
    console.error("\n[ERROR] Missing prompt text. Usage: nongton dispatch \"<prompt>\" [--no-launch]\n");
    process.exitCode = 1;
    return;
  }
  const outcome = dispatchPromptToOffice(promptText, targetDir, { noLaunch: options.noLaunch });
  const activeHeads = Object.entries(outcome.statusDoc.teams)
    .filter(([, entry]) => entry.state !== "idle")
    .map(([teamId]) => teamId);
  console.log(
    `[office-sync] dispatched "${outcome.plan.intent}" -> primary=${outcome.statusDoc.primaryTeamId} (zone=${outcome.statusDoc.focusZone}) | teams=[${activeHeads.join(", ")}] | app=${outcome.launchState.reason}`
  );
}

function runPhaseCommand(targetDir, phaseParts) {
  const phaseName = (phaseParts[0] || "").trim();
  const summaryText = phaseParts.slice(1).join(" ").trim();
  if (!phaseName) {
    console.error("\n[ERROR] Missing phase. Usage: nongton phase <reviewing|done|idle> [\"<summary>\"]\n");
    process.exitCode = 1;
    return;
  }
  try {
    const outcome = transitionOfficePhase(phaseName, summaryText, targetDir);
    console.log(`[office-sync] phase=${outcome.statusDoc.phase} -> ${outcome.statusFile}`);
  } catch (phaseError) {
    console.error(`\n[ERROR] ${phaseError.message}\n`);
    process.exitCode = 1;
  }
}

function runToolsCommand(targetDir) {
  const detected = detectInstalledTools(targetDir);
  console.log(`\n[nongton v${PACKAGE_META.version}] Universal Cross-Tool Adapters: ${targetDir}\n`);
  for (const adapter of detected) {
    const tag = adapter.available ? "READY  " : "OFFLINE";
    console.log(`  [${tag}] ${adapter.id.padEnd(12)} (${adapter.kind}) — ${adapter.label} | trigger: ${adapter.triggerSyntax}`);
  }
  console.log("\nUse \"nongton brief \\\"<task>\\\"\" or \"nongton run \\\"<task>\\\" --tool <id>\" inside any installed project.\n");
}

function runBriefCommand(targetDir, promptParts, options) {
  const outcome = createMissionBrief(promptParts.join(" "), targetDir, {
    toolId: options.toolId || "auto",
    noLaunch: options.noLaunch
  });
  if (!outcome.ok) {
    console.error(`\n[ERROR] ${outcome.message}\n`);
    process.exitCode = 1;
    return;
  }
  console.log(`[nongton brief] intent=${outcome.plan.intent} | supervisor=${outcome.plan.supervisorId}`);
  console.log(`[nongton brief] saved shared handoff -> ${outcome.briefPath}`);
  console.log(`\n--- Universal Prompt Packet ---\n${outcome.promptPacket}\n`);
}

function runUniversalCliCommand(targetDir, promptParts, options) {
  const outcome = runUniversalCommand(promptParts.join(" "), targetDir, {
    toolId: options.toolId || "auto",
    dryRun: options.dryRun,
    noLaunch: options.noLaunch
  });
  if (!outcome.ok && !outcome.executed) {
    console.error(`\n[ERROR] ${outcome.message}\n`);
    process.exitCode = 1;
    return;
  }
  console.log(`[nongton run] adapter=${outcome.adapter.id} | supervisor=${outcome.plan.supervisorId} | brief=${outcome.briefPath}`);
  if (!outcome.executed) {
    if (outcome.commandPreview) {
      console.log(`[nongton run] dry-run command: ${outcome.commandPreview}`);
    }
    console.log(`\n--- Universal Prompt Packet ---\n${outcome.promptPacket}\n`);
    return;
  }
  if (outcome.exitCode !== 0) {
    process.exitCode = outcome.exitCode;
  }
}

function printHelpBanner() {
  console.log(`
nongton v${PACKAGE_META.version} — Personal Assistant AI Agent & Multi-Domain Expert Hub

Quick Install in Any Real Project (Portable All-Skills Core — default):
  npx-nongton-init                        Install all skills, /st-orchestrator, 81 agents, 9 domains & cross-tool adapters
  (1-time on a new PC: npm i -g github:klakarkhaycturwithy-sketch/nongton)

Commands & Flags:
  init [--lite]                           Install portable AGENTS.md, all skills & cross-tool adapters (project-local only)
  init --full                             Install full workspace including evals/, .vscode/settings.json & projects/
  update                                  Back up existing files to .storage/.backups/ and update
  bundle                                  Compile lossless 100% verbatim group bundles in .nongton-core/bundles/
  status / doctor / eval / hygiene        Check readiness, health, evals, and prune backups (>10) + summarize memory
  tools                                   List configured cross-tool adapters (Codex, Antigravity, Cursor, Copilot, stdout)
  brief "<prompt>" [--no-launch]          Route prompt & write shared .nongton-core/context/ACTIVE_MISSION.md handoff
  run "<prompt>" [--tool <id>] [--dry-run] Route & execute task via Codex or any configured CLI adapter (project-local only)
  dispatch "<prompt>" [--no-launch]       Auto-route prompt to matched teams & sync Nongton Office 3D live
  phase <reviewing|done|idle> ["<msg>"]   Transition active teams to reviewing (+QA), done (15s), or idle
  --version                               Print version

Windows PowerShell Tip:
  If PowerShell blocks .ps1 scripts, run once: Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
`);
}

const ALLOWED_CLI_FLAGS = new Set([
  "--version",
  "-v",
  "--help",
  "-h",
  "--force",
  "--lite",
  "--full",
  "--global",
  "--bundle",
  "--with-external-skills",
  "--dry-run",
  "--purge-deleted",
  "--no-launch",
  "--tool"
]);

function extractCliTokens(cliArgs) {
  const flagList = [];
  const positionals = [];
  let toolId = "auto";
  for (let idx = 0; idx < cliArgs.length; idx += 1) {
    const token = cliArgs[idx];
    if (token.startsWith("--tool=")) {
      flagList.push("--tool");
      toolId = token.slice("--tool=".length).trim() || "auto";
    } else if (token === "--tool") {
      flagList.push("--tool");
      toolId = (cliArgs[idx + 1] || "auto").trim();
      idx += 1;
    } else if (token.startsWith("-")) {
      flagList.push(token);
    } else {
      positionals.push(token);
    }
  }
  return { flagList, positionals, toolId };
}

function parseCliInvocation(cliArgs) {
  const { flagList, positionals, toolId } = extractCliTokens(cliArgs);
  const invalidFlag = flagList.find((flagName) => !ALLOWED_CLI_FLAGS.has(flagName));
  if (invalidFlag) {
    return { commandName: invalidFlag, targetArg: "", extraArgs: [], toolId: "auto", hasForceFlag: false, liteMode: false, fullMode: false, globalMode: false, withBundle: false, withExternalSkills: false, dryRun: false, purgeDeleted: false, noLaunch: false };
  }
  const flagSet = new Set(flagList);
  if (flagSet.has("--lite") && flagSet.has("--full")) {
    return { commandName: "--lite+--full", targetArg: "", extraArgs: [], toolId: "auto", hasForceFlag: false, liteMode: false, fullMode: false, globalMode: false, withBundle: false, withExternalSkills: false, dryRun: false, purgeDeleted: false, noLaunch: false };
  }
  const metaCommands = new Set(["--version", "-v", "version", "--help", "-h", "help"]);
  const firstToken = cliArgs[0] || "";
  const commandName = metaCommands.has(firstToken) ? firstToken : positionals[0] || "auto";
  return {
    commandName,
    targetArg: positionals[1] || "",
    extraArgs: positionals.slice(1),
    toolId,
    hasForceFlag: flagSet.has("--force"),
    liteMode: flagSet.has("--lite"),
    fullMode: flagSet.has("--full"),
    globalMode: flagSet.has("--global"),
    withBundle: flagSet.has("--bundle"),
    withExternalSkills: flagSet.has("--with-external-skills"),
    dryRun: flagSet.has("--dry-run"),
    purgeDeleted: flagSet.has("--purge-deleted"),
    noLaunch: flagSet.has("--no-launch")
  };
}

function main() {
  const parsedArgs = parseCliInvocation(process.argv.slice(2));
  const metaHandlers = {
    "--version": () => console.log(PACKAGE_META.version),
    "-v": () => console.log(PACKAGE_META.version),
    version: () => console.log(PACKAGE_META.version),
    "--help": printHelpBanner,
    "-h": printHelpBanner,
    help: printHelpBanner
  };
  if (Object.hasOwn(metaHandlers, parsedArgs.commandName)) {
    metaHandlers[parsedArgs.commandName]();
    return;
  }
  if (parsedArgs.commandName === "dispatch") {
    runDispatchCommand(process.cwd(), parsedArgs.extraArgs, { noLaunch: parsedArgs.noLaunch });
    return;
  }
  if (parsedArgs.commandName === "phase") {
    runPhaseCommand(process.cwd(), parsedArgs.extraArgs);
    return;
  }
  if (parsedArgs.commandName === "brief") {
    runBriefCommand(process.cwd(), parsedArgs.extraArgs, { toolId: parsedArgs.toolId, noLaunch: parsedArgs.noLaunch });
    return;
  }
  if (parsedArgs.commandName === "run") {
    runUniversalCliCommand(process.cwd(), parsedArgs.extraArgs, {
      toolId: parsedArgs.toolId,
      dryRun: parsedArgs.dryRun,
      noLaunch: parsedArgs.noLaunch
    });
    return;
  }
  if (parsedArgs.commandName === "tools") {
    runToolsCommand(parsedArgs.targetArg ? path.resolve(parsedArgs.targetArg) : process.cwd());
    return;
  }
  const targetDir = parsedArgs.targetArg ? path.resolve(parsedArgs.targetArg) : process.cwd();
  const installOptions = {
    hasForceFlag: parsedArgs.hasForceFlag,
    liteMode: parsedArgs.liteMode,
    fullMode: parsedArgs.fullMode,
    globalMode: parsedArgs.globalMode,
    withBundle: parsedArgs.withBundle,
    withExternalSkills: parsedArgs.withExternalSkills,
    dryRun: parsedArgs.dryRun,
    purgeDeleted: parsedArgs.purgeDeleted
  };
  const commandRunners = {
    auto: (dir) => runSmartSingleCommand(dir, installOptions),
    update: (dir) => runSmartSingleCommand(dir, installOptions),
    init: (dir) => runInitCommand(dir, parsedArgs.hasForceFlag, installOptions),
    bundle: (dir) => runBundleCommand(dir),
    hygiene: (dir) => runHygieneCommand(dir, installOptions),
    status: runStatusCommand,
    doctor: runDoctorCommand,
    eval: runEvalCommand
  };
  const selectedRunner = commandRunners[parsedArgs.commandName];
  if (!selectedRunner) {
    const errorReason = parsedArgs.commandName === "--lite+--full"
      ? `[ERROR] Cannot combine "--lite" and "--full". No files were modified.`
      : `[ERROR] Unknown command "${parsedArgs.commandName}". No files were modified.`;
    console.error(`\n${errorReason}`);
    printHelpBanner();
    process.exitCode = 1;
    return;
  }
  if (parsedArgs.targetArg && !fs.existsSync(targetDir)) {
    console.error(`\n[ERROR] Target directory not found: ${targetDir}\n`);
    process.exitCode = 1;
    return;
  }
  selectedRunner(targetDir);
}

main();
