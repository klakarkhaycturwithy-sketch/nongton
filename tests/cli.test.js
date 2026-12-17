const test = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const { installGitignoreWithFallback } = require("../.nongton-core/lib/bundle-packager");
const { stripSurroundingQuotes } = require("../.nongton-core/lib/lite-installer");

const REPO_ROOT = path.resolve(__dirname, "..");
const CORE_CLI = path.join(REPO_ROOT, ".nongton-core", "bin", "cli.js");
const BRIDGE_CLI = path.join(REPO_ROOT, "bin", "cli.js");
const SHORT_INIT_CLI = path.join(REPO_ROOT, "bin", "npx-nongton-init.js");
const PACKAGE_META = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "package.json"), "utf8"));

function runCli(scriptPath, cliArgs, workingDir, envOverrides) {
  return spawnSync(process.execPath, [scriptPath, ...cliArgs], {
    cwd: workingDir,
    env: { ...process.env, NONGTON_SKIP_GLOBAL: "1", ...(envOverrides || {}) },
    encoding: "utf8"
  });
}

function createScratchWorkspace(testContext) {
  const scratchDir = fs.mkdtempSync(path.join(os.tmpdir(), "nongton-cli-suite-"));
  testContext.after(() => {
    fs.rmSync(scratchDir, { recursive: true, force: true });
  });
  return scratchDir;
}

test("--version prints package version on both core and legacy bridge CLIs", () => {
  const coreProcess = runCli(CORE_CLI, ["--version"], REPO_ROOT);
  assert.equal(coreProcess.status, 0);
  assert.equal(coreProcess.stdout.trim(), PACKAGE_META.version);

  const bridgeProcess = runCli(BRIDGE_CLI, ["--version"], REPO_ROOT);
  assert.equal(bridgeProcess.status, 0);
  assert.equal(bridgeProcess.stdout.trim(), PACKAGE_META.version);
});

test("init (default portable core) installs all skills, /st-orchestrator, 81 agents, domains without projects/evals/.vscode bloat", (testContext) => {
  const workspaceDir = createScratchWorkspace(testContext);
  const hostVscodeDir = path.join(workspaceDir, ".vscode");
  fs.mkdirSync(hostVscodeDir, { recursive: true });
  const hostSettings = '{"editor.tabSize":2}\n';
  fs.writeFileSync(path.join(hostVscodeDir, "settings.json"), hostSettings, "utf8");
  fs.writeFileSync(path.join(workspaceDir, ".gitignore"), "dist/\n", "utf8");

  const initProcess = runCli(CORE_CLI, ["init"], workspaceDir);
  assert.equal(initProcess.status, 0);

  assert.ok(fs.existsSync(path.join(workspaceDir, "AGENTS.md")));
  assert.ok(fs.existsSync(path.join(workspaceDir, ".agents", "skills", "st-orchestrator", "SKILL.md")));
  assert.ok(fs.existsSync(path.join(workspaceDir, ".agents", "skills", "vercel-react-best-practices")));
  assert.ok(fs.existsSync(path.join(workspaceDir, ".agents", "skills", "web-design-engineer")));
  assert.ok(fs.existsSync(path.join(workspaceDir, ".nongton-core", "domains", "web-design-development.md")));
  assert.ok(fs.existsSync(path.join(workspaceDir, ".nongton-core", "agents", "handoff-schema.md")));
  assert.ok(fs.existsSync(path.join(workspaceDir, ".nongton-core", "agent-registry.json")));
  assert.ok(fs.existsSync(path.join(workspaceDir, ".nongton-core", "routing-matrix.json")));
  assert.ok(fs.existsSync(path.join(workspaceDir, ".nongton-core", "workflows", "README.md")));
  assert.ok(fs.existsSync(path.join(workspaceDir, ".nongton-core", "context", "PROJECT_MEMORY.md")));
  assert.ok(fs.existsSync(path.join(workspaceDir, ".nongton-core", "context", "LESSONS_LEARNED.md")));

  const portableAgents = fs.readFileSync(path.join(workspaceDir, "AGENTS.md"), "utf8");
  assert.doesNotMatch(portableAgents, /ห้ามแก้ไฟล์โค้ดหรือไฟล์ระบบเด็ดขาด/);
  assert.match(portableAgents, /\/st-orchestrator/);

  assert.equal(fs.existsSync(path.join(workspaceDir, "projects")), false);
  assert.equal(fs.existsSync(path.join(workspaceDir, ".nongton-core", "evals")), false);
  assert.equal(fs.readFileSync(path.join(hostVscodeDir, "settings.json"), "utf8"), hostSettings);
  assert.equal(fs.readFileSync(path.join(workspaceDir, ".gitignore"), "utf8"), "dist/\n");

  const statusProcess = runCli(CORE_CLI, ["status"], workspaceDir);
  assert.equal(statusProcess.status, 0);
  assert.match(statusProcess.stdout, /Portable Lite/);
  assert.doesNotMatch(statusProcess.stdout, /\[MISSING\]/);

  const doctorProcess = runCli(CORE_CLI, ["doctor"], workspaceDir);
  assert.equal(doctorProcess.status, 0);
  assert.match(doctorProcess.stdout, /Workspace mode: portable-core/);
  assert.match(doctorProcess.stdout, /Agent registry valid \(10 supervisors, 80 specialist slots\)/);

  assert.equal(runCli(CORE_CLI, ["init", "--lite", "--full"], workspaceDir).status, 1);
});

test("init --full scaffolds complete workspace and status reports all READY", (testContext) => {
  const workspaceDir = createScratchWorkspace(testContext);
  const initProcess = runCli(CORE_CLI, ["init", "--full"], workspaceDir);
  assert.equal(initProcess.status, 0);

  const statusProcess = runCli(CORE_CLI, ["status"], workspaceDir);
  assert.equal(statusProcess.status, 0);
  assert.match(statusProcess.stdout, /\[READY\s*\] AGENTS\.md/);
  assert.doesNotMatch(statusProcess.stdout, /\[MISSING\]/);
});

test("init --full without --force preserves customized memory files", (testContext) => {
  const workspaceDir = createScratchWorkspace(testContext);
  assert.equal(runCli(CORE_CLI, ["init", "--full"], workspaceDir).status, 0);

  const memoryDocs = [
    "PROJECT_MEMORY.md",
    "DECISIONS.md",
    "BACKLOG.md",
    "CHANGELOG.md",
    "SOURCES.md",
    "LESSONS_LEARNED.md"
  ];
  const sentinelLine = "\n<!-- custom-user-note -->\n";
  for (const docName of memoryDocs) {
    const docPath = path.join(workspaceDir, ".nongton-core", "context", docName);
    fs.appendFileSync(docPath, sentinelLine, "utf8");
  }

  const secondInit = runCli(CORE_CLI, ["init", "--full"], workspaceDir);
  assert.equal(secondInit.status, 0);

  for (const docName of memoryDocs) {
    const docPath = path.join(workspaceDir, ".nongton-core", "context", docName);
    const preservedContent = fs.readFileSync(docPath, "utf8");
    assert.ok(preservedContent.includes("<!-- custom-user-note -->"), `${docName} should be preserved`);
  }
});

test("update backs up all overwritable files including .vscode/settings.json and skills-lock.json", (testContext) => {
  const workspaceDir = createScratchWorkspace(testContext);
  assert.equal(runCli(CORE_CLI, ["init", "--full"], workspaceDir).status, 0);

  const trackedFiles = [
    "AGENTS.md",
    ".gitignore",
    path.join(".vscode", "settings.json"),
    path.join(".nongton-core", "routing-matrix.json"),
    path.join(".nongton-core", "agent-registry.json"),
    path.join(".nongton-core", "skills-lock.json"),
    path.join(".nongton-core", "context", "PERSONAL_ASSISTANT_AGENT_BRIEF.md"),
    path.join(".nongton-core", "domains", "web-design-development.md"),
    path.join(".nongton-core", "agents", "handoff-schema.md"),
    path.join(".nongton-core", "agents", "ui-ux-designer.md"),
    path.join(".nongton-core", "agents", "supervisors", "web-lead.md"),
    path.join(".nongton-core", "workflows", "deep-research-verify.md"),
    path.join(".nongton-core", "evals", "benchmarks.json"),
    path.join(".agents", "skills", "st-orchestrator", "SKILL.md")
  ];

  for (const relativePath of trackedFiles) {
    const fullPath = path.join(workspaceDir, relativePath);
    fs.writeFileSync(fullPath, `MARKER:${relativePath}`, "utf8");
  }

  const updateProcess = runCli(CORE_CLI, ["update"], workspaceDir);
  assert.equal(updateProcess.status, 0);

  const backupsRoot = path.join(workspaceDir, ".storage", ".backups");
  const backupBatches = fs.readdirSync(backupsRoot);
  assert.equal(backupBatches.length, 1);

  const batchDir = path.join(backupsRoot, backupBatches[0]);
  for (const relativePath of trackedFiles) {
    const backedUpPath = path.join(batchDir, relativePath);
    assert.ok(fs.existsSync(backedUpPath), `Missing backup for ${relativePath}`);
    assert.equal(fs.readFileSync(backedUpPath, "utf8"), `MARKER:${relativePath}`);
  }
});

test("doctor passes on a freshly initialized full workspace and reports AGENTS.md bytes", (testContext) => {
  const workspaceDir = createScratchWorkspace(testContext);
  assert.equal(runCli(CORE_CLI, ["init", "--full"], workspaceDir).status, 0);

  const doctorProcess = runCli(CORE_CLI, ["doctor"], workspaceDir);
  assert.equal(doctorProcess.status, 0);
  assert.match(doctorProcess.stdout, /Workspace readiness:/);
  assert.match(doctorProcess.stdout, /AGENTS\.md is \d+ \/ 24000 bytes/);
  assert.match(doctorProcess.stdout, /Routing matrix valid \(\d+ model-agnostic routes\)/);
  assert.match(doctorProcess.stdout, /Agent registry valid \(10 supervisors, 80 specialist slots\) — 80 active/);
  assert.match(doctorProcess.stdout, /Eval benchmarks valid \(106 cases\)/);
  assert.match(doctorProcess.stdout, /No legacy storage paths found in PROJECT_MEMORY\.md/);
});

test("doctor fails when AGENTS.md exceeds 24000 bytes or required files are missing", (testContext) => {
  const workspaceDir = createScratchWorkspace(testContext);
  assert.equal(runCli(CORE_CLI, ["init", "--full"], workspaceDir).status, 0);

  const agentsPath = path.join(workspaceDir, "AGENTS.md");
  fs.writeFileSync(agentsPath, "A".repeat(24005), "utf8");
  const oversizeDoctor = runCli(CORE_CLI, ["doctor"], workspaceDir);
  assert.equal(oversizeDoctor.status, 1);
  assert.match(oversizeDoctor.stdout, /\[FAIL\] AGENTS\.md exceeds 24000-byte limit/);

  fs.writeFileSync(agentsPath, "# Small AGENTS\n", "utf8");
  fs.rmSync(path.join(workspaceDir, ".vscode", "settings.json"), { force: true });
  const missingDoctor = runCli(CORE_CLI, ["doctor"], workspaceDir);
  assert.equal(missingDoctor.status, 1);
  assert.match(missingDoctor.stdout, /\[FAIL\] Missing 1 workspace item\(s\)/);
});

test("unknown subcommand fails fast without overwriting customized files", (testContext) => {
  const workspaceDir = createScratchWorkspace(testContext);
  assert.equal(runCli(CORE_CLI, ["init"], workspaceDir).status, 0);

  const agentsPath = path.join(workspaceDir, "AGENTS.md");
  fs.writeFileSync(agentsPath, "# Custom Sentinel AGENTS", "utf8");

  const typoProcess = runCli(CORE_CLI, ["doctr"], workspaceDir);
  assert.equal(typoProcess.status, 1);
  assert.match(typoProcess.stderr, /\[ERROR\] Unknown command "doctr"/);
  assert.equal(fs.readFileSync(agentsPath, "utf8"), "# Custom Sentinel AGENTS");
});

test("eval passes 106/106 on a freshly initialized full standalone workspace", (testContext) => {
  const workspaceDir = createScratchWorkspace(testContext);
  assert.equal(runCli(CORE_CLI, ["init", "--full"], workspaceDir).status, 0);

  const evalProcess = runCli(CORE_CLI, ["eval"], workspaceDir);
  assert.equal(evalProcess.status, 0);
  assert.match(evalProcess.stdout, /Score: 106\/106 \(100%\)/);
});

test("default init installs ALL skills + LL-01..LL-07 + 81-agent core automatically", (testContext) => {
  const workspaceDir = createScratchWorkspace(testContext);
  const fakeHomeDir = createScratchWorkspace(testContext);
  const initProcess = runCli(
    SHORT_INIT_CLI,
    [],
    workspaceDir,
    { NONGTON_SKIP_GLOBAL: "0", HOME: fakeHomeDir, USERPROFILE: fakeHomeDir }
  );
  assert.equal(initProcess.status, 0);

  const skillsDir = path.join(workspaceDir, ".agents", "skills");
  assert.ok(fs.existsSync(path.join(skillsDir, "st-orchestrator", "SKILL.md")));
  assert.ok(fs.existsSync(path.join(skillsDir, "vercel-react-best-practices")));
  assert.ok(fs.existsSync(path.join(skillsDir, "web-design-engineer")));
  assert.ok(fs.existsSync(path.join(skillsDir, "supabase")));

  const globalSkillDir = path.join(fakeHomeDir, ".gemini", "config", "skills", "st-orchestrator");
  assert.ok(fs.existsSync(path.join(globalSkillDir, "SKILL.md")));
  assert.ok(fs.existsSync(path.join(globalSkillDir, "domains", "web-design-development.md")));
  assert.ok(fs.existsSync(path.join(fakeHomeDir, ".gemini", "config", "skills", "vercel-react-best-practices")));

  const lessonsText = fs.readFileSync(
    path.join(workspaceDir, ".nongton-core", "context", "LESSONS_LEARNED.md"),
    "utf8"
  );
  const lessonIds = lessonsText.match(/^### LL-\d{2}/gm) || [];
  assert.ok(lessonIds.length >= 7, `Expected >= 7 transferred lessons, found ${lessonIds.length}`);
});

test("--bundle generates 11 lossless compiled packs preserving 100% of specialist content", (testContext) => {
  const workspaceDir = createScratchWorkspace(testContext);
  const bundleInit = runCli(CORE_CLI, ["init", "--bundle"], workspaceDir);
  assert.equal(bundleInit.status, 0);

  const manifestPath = path.join(workspaceDir, ".nongton-core", "bundles", "BUNDLE_MANIFEST.json");
  assert.ok(fs.existsSync(manifestPath));
  const manifestDoc = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  assert.equal(manifestDoc.lossless, true);
  assert.equal(manifestDoc.bundleCount, 11);

  for (const bundleEntry of manifestDoc.bundles) {
    const bundleContent = fs.readFileSync(path.join(workspaceDir, bundleEntry.bundleFile), "utf8");
    for (const srcRelPath of bundleEntry.sourcePaths) {
      const originalText = fs.readFileSync(path.join(workspaceDir, srcRelPath), "utf8").trimEnd();
      assert.ok(bundleContent.includes(originalText), `Lossless mismatch for ${srcRelPath}`);
    }
  }

  const doctorProcess = runCli(CORE_CLI, ["doctor"], workspaceDir);
  assert.equal(doctorProcess.status, 0);
  assert.match(doctorProcess.stdout, /Lossless bundles valid \(11 bundles,/);

  const badFlag = runCli(CORE_CLI, ["--bogus-flag"], workspaceDir);
  assert.equal(badFlag.status, 1);
  assert.match(badFlag.stderr, /\[ERROR\] Unknown command "--bogus-flag"/);
});

test("installGitignoreWithFallback creates secret-safe .gitignore when npm omits .gitignore in tarball", (testContext) => {
  const pkgWithoutGitignore = createScratchWorkspace(testContext);
  const targetDir = createScratchWorkspace(testContext);

  assert.equal(installGitignoreWithFallback(pkgWithoutGitignore, targetDir, false), "created-fallback");
  const createdGitignore = fs.readFileSync(path.join(targetDir, ".gitignore"), "utf8");
  assert.match(createdGitignore, /^\.env$/m);
  assert.match(createdGitignore, /^\.storage\/\.backups\/$/m);
  assert.match(createdGitignore, /^!\.env\.example$/m);

  fs.appendFileSync(path.join(targetDir, ".gitignore"), "\n# user-rule\n", "utf8");
  assert.equal(installGitignoreWithFallback(pkgWithoutGitignore, targetDir, false), "skipped");
  assert.match(fs.readFileSync(path.join(targetDir, ".gitignore"), "utf8"), /# user-rule/);
});

test("npx-nongton-init wrapper defaults to portable lite init and forwards --version and --full", (testContext) => {
  const versionRun = runCli(SHORT_INIT_CLI, ["--version"], REPO_ROOT);
  assert.equal(versionRun.status, 0);
  assert.equal(versionRun.stdout.trim(), PACKAGE_META.version);

  const liteDir = createScratchWorkspace(testContext);
  const liteRun = runCli(SHORT_INIT_CLI, [], liteDir);
  assert.equal(liteRun.status, 0);
  assert.ok(fs.existsSync(path.join(liteDir, "AGENTS.md")));
  assert.ok(fs.existsSync(path.join(liteDir, ".agents", "skills", "st-orchestrator", "SKILL.md")));
  assert.equal(fs.existsSync(path.join(liteDir, "projects")), false);

  const fullDir = createScratchWorkspace(testContext);
  const fullRun = runCli(SHORT_INIT_CLI, ["--full"], fullDir);
  assert.equal(fullRun.status, 0);
  assert.ok(fs.existsSync(path.join(fullDir, "projects")));
  assert.ok(fs.existsSync(path.join(fullDir, ".nongton-core", "evals", "benchmarks.json")));
});

test("npx-nongton-init refuses drive/home root, accepts explicit target path, and supports --global", (testContext) => {
  const driveRoot = path.parse(os.tmpdir()).root;
  const rootGuardRun = runCli(SHORT_INIT_CLI, [], driveRoot);
  assert.equal(rootGuardRun.status, 1);
  assert.match(rootGuardRun.stderr, /Refusing to install into drive or home root/);

  const explicitTargetDir = createScratchWorkspace(testContext);
  const targetPathRun = runCli(SHORT_INIT_CLI, [explicitTargetDir], REPO_ROOT);
  assert.equal(targetPathRun.status, 0);
  assert.ok(fs.existsSync(path.join(explicitTargetDir, "AGENTS.md")));
  assert.ok(fs.existsSync(path.join(explicitTargetDir, ".agents", "skills", "st-orchestrator", "SKILL.md")));

  const fakeHomeDir = createScratchWorkspace(testContext);
  const globalRun = spawnSync(process.execPath, [SHORT_INIT_CLI, "--global"], {
    cwd: REPO_ROOT,
    env: { ...process.env, HOME: fakeHomeDir, USERPROFILE: fakeHomeDir },
    encoding: "utf8"
  });
  assert.equal(globalRun.status, 0, globalRun.stderr || globalRun.stdout);
  const globalSkillRoot = path.join(fakeHomeDir, ".gemini", "config", "skills", "st-orchestrator");
  assert.ok(fs.existsSync(path.join(globalSkillRoot, "SKILL.md")));
  assert.ok(fs.existsSync(path.join(globalSkillRoot, "references", "web-studio.md")));
  assert.ok(fs.existsSync(path.join(globalSkillRoot, "domains", "web-design-development.md")));

  assert.equal(stripSurroundingQuotes(`"D:\\Hunting Action MMORPG"`), "D:\\Hunting Action MMORPG");
  assert.equal(stripSurroundingQuotes(` 'D:\\My Project' `), "D:\\My Project");
});

test("hygiene command prunes backups > 10 safely into _to_delete and updates PROJECT_MEMORY snapshot", (testContext) => {
  const workspaceDir = createScratchWorkspace(testContext);
  assert.equal(runCli(CORE_CLI, ["init", "--full"], workspaceDir).status, 0);

  const backupsRoot = path.join(workspaceDir, ".storage", ".backups");
  for (let idx = 1; idx <= 13; idx += 1) {
    const day = String(idx).padStart(2, "0");
    fs.mkdirSync(path.join(backupsRoot, `202612${day}-1200`), { recursive: true });
  }

  const dryRun = runCli(CORE_CLI, ["hygiene", "--dry-run"], workspaceDir);
  assert.equal(dryRun.status, 0);
  assert.match(dryRun.stdout, /dry-run: 3 snapshot\(s\) eligible to move/);
  assert.equal(fs.readdirSync(backupsRoot).length, 13);

  const hygieneRun = runCli(CORE_CLI, ["hygiene"], workspaceDir);
  assert.equal(hygieneRun.status, 0);
  assert.match(hygieneRun.stdout, /10 kept \(moved 3 older snapshot\(s\)/);
  assert.equal(fs.readdirSync(backupsRoot).length, 10);

  const doctorAfter = runCli(CORE_CLI, ["doctor"], workspaceDir);
  assert.equal(doctorAfter.status, 0);
  assert.match(doctorAfter.stdout, /Backup hygiene clean \(10 \/ 10 snapshots\)/);
});

test("external installs deliver full 10-team Multi-Agent AI Core without copying private Nongton Office app", (testContext) => {
  assert.equal(PACKAGE_META.files.some((entry) => entry.startsWith("projects")), false);

  const liteDir = createScratchWorkspace(testContext);
  assert.equal(runCli(CORE_CLI, ["init"], liteDir).status, 0);
  const liteRegistry = JSON.parse(fs.readFileSync(path.join(liteDir, ".nongton-core", "agent-registry.json"), "utf8"));
  assert.equal(liteRegistry.supervisors.length, 10);
  assert.equal(fs.existsSync(path.join(liteDir, ".nongton-core", "domains", "media-and-video.md")), true);
  assert.equal(fs.existsSync(path.join(liteDir, ".nongton-core", "domains", "marketing-and-social.md")), true);
  assert.equal(fs.existsSync(path.join(liteDir, "projects", "nongton-office")), false);

  const fullDir = createScratchWorkspace(testContext);
  assert.equal(runCli(CORE_CLI, ["init", "--full"], fullDir).status, 0);
  assert.equal(fs.existsSync(path.join(fullDir, "projects", "nongton-office")), false);
});
