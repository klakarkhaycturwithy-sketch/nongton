const fs = require("fs");
const os = require("os");
const path = require("path");
const { installGitignoreWithFallback } = require("./bundle-packager");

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
    return 0;
  }
  ensureDirectory(targetDir);
  let copiedCount = 0;
  for (const dirEntry of fs.readdirSync(sourceDir, { withFileTypes: true })) {
    const srcEntryPath = path.join(sourceDir, dirEntry.name);
    const destEntryPath = path.join(targetDir, dirEntry.name);
    if (dirEntry.isDirectory()) {
      copiedCount += copyDirectoryRecursive(srcEntryPath, destEntryPath, allowOverwrite);
    } else if (copyFileSafe(srcEntryPath, destEntryPath, allowOverwrite) === "copied") {
      copiedCount += 1;
    }
  }
  return copiedCount;
}

function buildPortableAgentsMd() {
  return `# Nongton Personal Assistant AI Agent - Portable Workspace Rules

> คู่มือหลักของโปรเจกต์นี้อยู่ที่ \`.agents/skills/st-orchestrator/SKILL.md\` และ \`.nongton-core/domains/\`

## 1. ROLE & TRIGGER (วิธีเรียกใช้งาน)
- **ข้อความทั่วไป (ไม่ต้องขึ้นต้นด้วย \`/st-orchestrator\`):** ตอบคำถาม วิเคราะห์ และสร้าง/แก้ไขโค้ดหรือไฟล์ในโปรเจกต์นี้ได้ทันทีตาม HARD RULES (ถ้าเป็นงานใหญ่หรือแก้หลายไฟล์ ให้สรุปแผนสั้นๆ หรือส่ง Spec Card ยืนยันก่อน)
- **เมื่อขึ้นต้นด้วย \`/st-orchestrator\` หรือ \`st-orchestrator\`:** เปิดโหมดทีมผู้เชี่ยวชาญเต็มรูปแบบ (Lead > Research > Verification > Domain Specialist > Build > QA) และอ่านคู่มือใน \`.agents/skills/st-orchestrator/references/\` กับ \`.nongton-core/domains/\` อัตโนมัติ

## 2. VERIFICATION & ALIGNMENT
- **Claim Ledger (สำหรับข้อมูล/ตัวเลข/การตัดสินใจสำคัญ):** ติดป้ายความมั่นใจ \`[ยืนยันแล้ว]\` / \`[น่าจะถูก]\` / \`[ไม่แน่ใจ]\` / \`[ยังตรวจไม่ได้]\` และห้ามแต่งแหล่งอ้างอิงหรือบอกว่าทดสอบแล้วถ้ายังไม่ได้รันจริง
- **ALIGNMENT (Spec Card + เลือกข้อ):** สำหรับงานใหญ่หรือเริ่มโปรเจกต์ใหม่ ให้แสดง Spec Card (เป้าหมาย, เกณฑ์สำเร็จ, สิ่งที่ไม่รวม, ตัวเลือก) แล้วต่อด้วยแบบเลือกข้อที่เลือกได้หลายข้อ (\`ask_question\` multi-select) ให้ผู้ใช้กดเลือกแทนการพิมพ์ตอบ

## 3. HARD RULES (ความปลอดภัยและไฟล์โปรเจกต์)
1. ห้ามลบไฟล์ต้นฉบับโดยตรง หากต้องนำไฟล์กฎ/เอกสารเก่าออก ให้ย้ายไป \`.storage/_to_delete/\` หรือสำรองก่อนแก้ไว้ใน \`.storage/.backups/YYYYMMDD-HHMM/\`
2. ห้ามแก้ไฟล์หรือ config เดิมที่ไม่เกี่ยวข้องกับคำสั่งผู้ใช้ (เช่น \`.vscode/settings.json\` หรือไฟล์ตั้งค่าอื่นๆ ของโปรเจกต์)
3. ห้ามฝัง API key, token, หรือข้อมูลส่วนตัวในโค้ดหรือ memory ให้ใช้ \`.env\` และอย่าแสดงค่าความลับในคำตอบ
4. ห้าม deploy, push GitHub, ส่งข้อความภายนอก, หรือใช้จ่ายเงินโดยไม่ได้รับอนุมัติจากผู้ใช้
5. **Memory & Standards:** อ่านและอัปเดตความจำโปรเจกต์ที่ \`.nongton-core/context/PROJECT_MEMORY.md\` และ \`.nongton-core/context/LESSONS_LEARNED.md\` (มาตรฐานการออกแบบ UI เริ่มต้น: เรียบง่ายแต่มีคุณภาพ โทน Blue & White, รองรับ TH/EN, WCAG 2.2 AA หรือปรับตามโจทย์งานจริง)
6. **วางแผนละเอียดและถามแบบเลือกข้อเสมอ:** ก่อนเริ่มโปรเจกต์ใหม่หรือลงมือทำครั้งแรกต้องวางแผนอย่างละเอียดก่อนลงมือทำ และหากติดขัดอะไรให้ถามก่อนตลอด; ทุกครั้งที่ต่อจาก Spec Card, ถามผู้ใช้ หรือเสนองาน ให้ใช้แบบเลือกข้อที่เลือกได้หลายข้อ (\`ask_question\` multi-select) แทนการให้พิมพ์ตอบ
`;
}

function buildLiteStarterMemory(isoDateStr) {
  return `# PROJECT MEMORY (Portable Multi-Agent Core)

Last Updated: ${isoDateStr}

## Project Notes
- Installed with \`npx-nongton-init\` (Multi-Agent AI Team Only: 10 supervisors, 80 specialists, 9 domain packs & all skills — private desktop app excluded).
- Active command trigger: \`/st-orchestrator\` (full 8-role orchestration; normal prompts can also edit code directly).
- Domain packs & agents available in \`.nongton-core/\`.
`;
}

function isFullWorkspace(targetDir) {
  const registryPath = path.join(targetDir, ".nongton-core", "agent-registry.json");
  const evalPath = path.join(targetDir, ".nongton-core", "evals", "benchmarks.json");
  return fs.existsSync(registryPath) && fs.existsSync(evalPath);
}

function buildLiteStatusChecks(targetDir) {
  const skillDir = path.join(targetDir, ".agents", "skills", "st-orchestrator");
  const coreDir = path.join(targetDir, ".nongton-core");
  return [
    ["AGENTS.md (Portable Entrypoint)", path.join(targetDir, "AGENTS.md")],
    ["Rule: .agents/rules/project-standards.md", path.join(targetDir, ".agents", "rules", "project-standards.md")],
    ["Unified Skill: /st-orchestrator", path.join(skillDir, "SKILL.md")],
    ["Refs: .agents/skills/st-orchestrator/references/", path.join(skillDir, "references")],
    ["Domains: .nongton-core/domains/ (9 packs)", path.join(coreDir, "domains", "web-design-development.md")],
    ["Agents: .nongton-core/agents/ (10 supervisors + 80 specialists)", path.join(coreDir, "agents", "handoff-schema.md")],
    ["Registry: .nongton-core/agent-registry.json", path.join(coreDir, "agent-registry.json")],
    ["Matrix: .nongton-core/routing-matrix.json", path.join(coreDir, "routing-matrix.json")],
    ["Workflows: .nongton-core/workflows/", path.join(coreDir, "workflows", "README.md")],
    ["Memory: .nongton-core/context/PROJECT_MEMORY.md", path.join(coreDir, "context", "PROJECT_MEMORY.md")],
    ["Memory: .nongton-core/context/LESSONS_LEARNED.md", path.join(coreDir, "context", "LESSONS_LEARNED.md")],
    ["Storage: .storage/.backups/", path.join(targetDir, ".storage", ".backups")]
  ];
}

function installLiteAgentsDir(packageRoot, targetDir, allowOverwrite) {
  copyDirectoryRecursive(
    path.join(packageRoot, ".agents", "rules"),
    path.join(targetDir, ".agents", "rules"),
    allowOverwrite
  );
  const srcSkillsDir = path.join(packageRoot, ".agents", "skills");
  const destSkillsDir = path.join(targetDir, ".agents", "skills");
  const skillDirs = fs.existsSync(srcSkillsDir)
    ? fs.readdirSync(srcSkillsDir, { withFileTypes: true }).filter((entry) => entry.isDirectory())
    : [];
  copyDirectoryRecursive(srcSkillsDir, destSkillsDir, allowOverwrite);
  return `${skillDirs.length} skill packs`;
}

function installPortableCoreDirectories(packageRoot, targetDir, allowOverwrite) {
  const coreFiles = [
    path.join(".nongton-core", "routing-matrix.json"),
    path.join(".nongton-core", "agent-registry.json"),
    path.join(".nongton-core", "skills-lock.json"),
    path.join(".nongton-core", "context", "PERSONAL_ASSISTANT_AGENT_BRIEF.md"),
    path.join(".nongton-core", "context", "LESSONS_LEARNED.md")
  ];
  for (const relPath of coreFiles) {
    copyFileSafe(path.join(packageRoot, relPath), path.join(targetDir, relPath), allowOverwrite);
  }
  for (const subDir of ["domains", "agents", "workflows"]) {
    copyDirectoryRecursive(
      path.join(packageRoot, ".nongton-core", subDir),
      path.join(targetDir, ".nongton-core", subDir),
      allowOverwrite
    );
  }
  console.log("  - .nongton-core/                     : installed (7 domains + 81 agents + 3 workflows + registry)");
}

function runLiteInit(packageRoot, targetDir, allowOverwrite, installOptions) {
  const activeOptions = installOptions || {};
  const agentsPath = path.join(targetDir, "AGENTS.md");
  if (!fs.existsSync(agentsPath) || allowOverwrite) {
    fs.writeFileSync(agentsPath, buildPortableAgentsMd(), "utf8");
    console.log("  - AGENTS.md                          : installed (portable)");
  } else {
    console.log("  - AGENTS.md                          : skipped (preserved existing)");
  }

  const skillLabel = installLiteAgentsDir(packageRoot, targetDir, allowOverwrite);
  console.log(`  - .agents/                           : installed (${skillLabel} + rules)`);

  installPortableCoreDirectories(packageRoot, targetDir, allowOverwrite);

  const todayStr = new Date().toISOString().slice(0, 10);
  const memoryPath = path.join(targetDir, ".nongton-core", "context", "PROJECT_MEMORY.md");
  ensureDirectory(path.dirname(memoryPath));
  if (!fs.existsSync(memoryPath)) {
    fs.writeFileSync(memoryPath, buildLiteStarterMemory(todayStr), "utf8");
    console.log("  - .nongton-core/context/PROJECT_MEMORY.md  : created starter memory");
  } else {
    console.log("  - .nongton-core/context/PROJECT_MEMORY.md  : preserved existing file");
  }

  ensureDirectory(path.join(targetDir, ".storage", ".backups"));
  console.log("  - .storage/.backups/                 : ready");

  const gitignoreStatus = installGitignoreWithFallback(packageRoot, targetDir, false);
  console.log(`  - .gitignore                         : ${gitignoreStatus} (existing project rules untouched)`);
  console.log("  - .vscode/settings.json              : untouched (preserved host project IDE config)");

  if (process.env.NONGTON_SKIP_GLOBAL !== "1") {
    const globalDir = runGlobalSkillInstall(packageRoot, activeOptions.homeOverride, true);
    if (globalDir) {
      console.log(`  - global skills                      : synced to ${globalDir}`);
    }
  }
}

function isUnsafeRootDir(targetDir, homeOverride) {
  const resolvedDir = path.resolve(targetDir);
  const rootDir = path.parse(resolvedDir).root;
  const homeDir = path.resolve(homeOverride || os.homedir());
  const normalizeCase = (dirValue) =>
    process.platform === "win32" ? dirValue.toLowerCase() : dirValue;
  const cleanTarget = normalizeCase(resolvedDir.replace(/[\\/]+$/, "")) || normalizeCase(rootDir);
  const cleanRoot = normalizeCase(rootDir.replace(/[\\/]+$/, "")) || normalizeCase(rootDir);
  const cleanHome = normalizeCase(homeDir.replace(/[\\/]+$/, ""));
  return cleanTarget === cleanRoot || cleanTarget === cleanHome;
}

function runGlobalSkillInstall(packageRoot, homeOverride, quietMode) {
  const baseHome = path.resolve(homeOverride || os.homedir());
  const globalSkillsRoot = path.join(baseHome, ".gemini", "config", "skills");
  const globalOrchestratorDir = path.join(globalSkillsRoot, "st-orchestrator");
  const srcSkillsDir = path.join(packageRoot, ".agents", "skills");
  const srcDomainsDir = path.join(packageRoot, ".nongton-core", "domains");

  try {
    const skillFiles = copyDirectoryRecursive(srcSkillsDir, globalSkillsRoot, true);
    const domainFiles = copyDirectoryRecursive(
      srcDomainsDir,
      path.join(globalOrchestratorDir, "domains"),
      true
    );
    if (!quietMode) {
      console.log(`\n[nongton] Installed global skills & /st-orchestrator to: ${globalSkillsRoot}`);
      console.log(`  - .agents/skills/        : ${skillFiles} file(s) synced`);
      console.log(`  - domains/               : ${domainFiles} domain pack(s) synced`);
      console.log("  - Reload/open any workspace in Antigravity IDE to use /st-orchestrator everywhere.\n");
    }
    return globalSkillsRoot;
  } catch (syncError) {
    if (!quietMode) {
      throw syncError;
    }
    return "";
  }
}

function stripSurroundingQuotes(rawInput) {
  return String(rawInput || "").trim().replace(/^['"]+|['"]+$/g, "").trim();
}

function promptInteractiveTarget(promptText) {
  const readline = require("readline");
  const rlInterface = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rlInterface.question(promptText, (answerText) => {
      rlInterface.close();
      resolve(stripSurroundingQuotes(answerText));
    });
  });
}

module.exports = {
  buildPortableAgentsMd,
  buildLiteStatusChecks,
  isFullWorkspace,
  isUnsafeRootDir,
  stripSurroundingQuotes,
  promptInteractiveTarget,
  runGlobalSkillInstall,
  runLiteInit
};
