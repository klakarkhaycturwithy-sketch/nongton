const { app, BrowserWindow, Tray, Menu, ipcMain, screen, nativeImage, dialog } = require("electron");
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");
const { getStatusFilePath, loadSettings, saveSettings } = require("./src/domain/settings-store");
const {
  buildGrillQuestionsForPrompt,
  executeInAppCommand,
  readPendingQuestion,
  writeQuestionAnswer,
  loadRecentMissions
} = require("./src/domain/command-engine");

const PROJECT_ROOT = __dirname;
const ROSTER_PATH = path.join(PROJECT_ROOT, "config", "team-roster.json");
const LAYOUT_PATH = path.join(PROJECT_ROOT, "config", "village-layout.json");
const FULL_SIZE = { width: 1120, height: 780 };
const WIDGET_SIZE = { width: 430, height: 285 };
const AUTO_IDLE_DELAY_MS = 15000;

const runtime = {
  mainWindow: null,
  tray: null,
  statusModule: null,
  roster: null,
  villageLayout: null,
  teamIds: [],
  currentStatus: null,
  settingsPath: "",
  settings: null,
  widgetMode: process.argv.includes("--autostart"),
  isQuitting: false,
  watcher: null,
  debounceTimer: null,
  autoIdleTimer: null,
  lastQuestionId: "",
  lifecycleTimers: []
};

function loadRoster() {
  const roster = JSON.parse(fs.readFileSync(ROSTER_PATH, "utf8"));
  runtime.roster = roster;
  runtime.teamIds = roster.members.map((member) => member.id);
  runtime.villageLayout = JSON.parse(fs.readFileSync(LAYOUT_PATH, "utf8"));
}

function activeStatusPath() {
  return getStatusFilePath(runtime.settings.workspaceRoot);
}

function writeJsonAtomic(filePath, docObject) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tempPath = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tempPath, `${JSON.stringify(docObject, null, 2)}\n`, "utf8");
  fs.renameSync(tempPath, filePath);
}

function readNormalizedStatus() {
  const statusFile = activeStatusPath();
  if (!fs.existsSync(statusFile)) {
    return runtime.statusModule.createEmptyStatus(runtime.teamIds);
  }
  try {
    const rawDoc = JSON.parse(fs.readFileSync(statusFile, "utf8"));
    return runtime.statusModule.normalizeOfficeStatus(rawDoc, runtime.teamIds);
  } catch (parseError) {
    process.stderr.write(`office-status read warning: ${parseError.message}\n`);
    return runtime.currentStatus || runtime.statusModule.createEmptyStatus(runtime.teamIds);
  }
}

function syncAutoIdleTimer(nextStatus) {
  clearTimeout(runtime.autoIdleTimer);
  runtime.autoIdleTimer = null;
  if (!runtime.statusModule?.shouldScheduleAutoIdle(nextStatus)) {
    return;
  }
  runtime.autoIdleTimer = setTimeout(() => {
    runtime.autoIdleTimer = null;
    writeResetStatus();
  }, AUTO_IDLE_DELAY_MS);
}

function broadcastStatus(forceEmit = false) {
  const nextStatus = readNormalizedStatus();
  const prevStamp = runtime.currentStatus?.updatedAt || "";
  if (!forceEmit && nextStatus.updatedAt === prevStamp && runtime.currentStatus) {
    return;
  }
  runtime.currentStatus = nextStatus;
  syncAutoIdleTimer(nextStatus);
  if (runtime.mainWindow && !runtime.mainWindow.isDestroyed()) {
    runtime.mainWindow.webContents.send("office:status-changed", nextStatus);
  }
}

function readBackendRegistry() {
  const registryPath = path.join(runtime.settings.workspaceRoot, ".nongton-core", "agent-registry.json");
  if (!fs.existsSync(registryPath)) {
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(registryPath, "utf8"));
  } catch (readError) {
    process.stderr.write(`agent-registry read warning: ${readError.message}\n`);
    return null;
  }
}

function writeDemoStatus() {
  let demoDoc = runtime.statusModule.resetAllTeams(
    runtime.teamIds,
    "Demo: ตัดต่อคลิป Devlog EP.1 + YouTube SEO (ทีมที่ไม่ตรงสายพักรองาน)"
  );
  const demoEntries = [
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
        { slotId: "media-motion", realAgent: "motion-subtitle-designer", state: "working", task: "ซับไตเติล Safe Area + เกรดสี" },
        { slotId: "media-sound", realAgent: "audio-mix-sfx-designer", state: "reviewing", task: "มิกซ์เสียงพูด -14 LUFS" }
      ]
    },
    {
      teamId: "marketing-lead",
      state: "working",
      task: "วางแผนชื่อคลิป ปก CTR และ YouTube SEO",
      activeCrew: [
        { slotId: "mkt-seo", realAgent: "youtube-tiktok-seo-specialist", state: "working", task: "คีย์เวิร์ด + ปกคลิป CTR" },
        { slotId: "mkt-strategy", realAgent: "short-form-repurposer", state: "working", task: "แตก 3 คลิปสั้น Shorts/TikTok" }
      ]
    },
    {
      teamId: "web-lead",
      state: "working",
      task: "อัปเดตหน้าเว็บ Blue & White + Org Panel",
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
  for (const entry of demoEntries) {
    demoDoc = runtime.statusModule.applyTeamUpdate(demoDoc, entry, runtime.teamIds);
  }
  demoDoc.phase = "working";
  demoDoc.primaryTeamId = "media-lead";
  demoDoc.focusZone = "creative";
  writeJsonAtomic(activeStatusPath(), demoDoc);
  broadcastStatus(true);
}

function writeResetStatus() {
  const resetDoc = runtime.statusModule.resetAllTeams(runtime.teamIds, "");
  writeJsonAtomic(activeStatusPath(), resetDoc);
  broadcastStatus(true);
}

function applyAutoStartSetting(enabled) {
  runtime.settings.autoStart = Boolean(enabled);
  saveSettings(runtime.settingsPath, runtime.settings);
  if (process.platform === "win32" && app.isPackaged) {
    app.setLoginItemSettings({ openAtLogin: runtime.settings.autoStart, args: ["--autostart"] });
  }
  refreshTrayMenu();
}

function applyWidgetGeometry(enableWidget) {
  if (!runtime.mainWindow || runtime.mainWindow.isDestroyed()) {
    return false;
  }
  runtime.widgetMode = enableWidget;
  const workArea = screen.getPrimaryDisplay().workArea;
  if (enableWidget) {
    runtime.mainWindow.setAlwaysOnTop(true, "floating");
    runtime.mainWindow.setBounds({
      x: workArea.x + workArea.width - WIDGET_SIZE.width - 16,
      y: workArea.y + workArea.height - WIDGET_SIZE.height - 16,
      width: WIDGET_SIZE.width,
      height: WIDGET_SIZE.height
    });
  } else {
    runtime.mainWindow.setAlwaysOnTop(false);
    runtime.mainWindow.setBounds({
      x: workArea.x + Math.round((workArea.width - FULL_SIZE.width) / 2),
      y: workArea.y + Math.round((workArea.height - FULL_SIZE.height) / 2),
      width: FULL_SIZE.width,
      height: FULL_SIZE.height
    });
  }
  runtime.mainWindow.webContents.send("office:widget-mode-changed", runtime.widgetMode);
  return runtime.widgetMode;
}

async function chooseWorkspaceFolder() {
  const picked = await dialog.showOpenDialog(runtime.mainWindow, {
    title: "Select Nongton Workspace Folder",
    defaultPath: runtime.settings.workspaceRoot,
    properties: ["openDirectory"]
  });
  if (picked.canceled || picked.filePaths.length === 0) {
    return;
  }
  runtime.settings.workspaceRoot = picked.filePaths[0];
  saveSettings(runtime.settingsPath, runtime.settings);
  startStatusWatcher();
  broadcastStatus(true);
  refreshTrayMenu();
}

function createMainWindow() {
  const iconPath = path.join(PROJECT_ROOT, "assets", "app-icon.png");
  runtime.mainWindow = new BrowserWindow({
    width: runtime.widgetMode ? WIDGET_SIZE.width : FULL_SIZE.width,
    height: runtime.widgetMode ? WIDGET_SIZE.height : FULL_SIZE.height,
    minWidth: 380,
    minHeight: 250,
    title: "Nongton Office",
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    backgroundColor: "#DFD8CB",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(PROJECT_ROOT, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  runtime.mainWindow.loadFile(path.join(PROJECT_ROOT, "src", "renderer", "index.html"));
  runtime.mainWindow.webContents.on("console-message", (event) => {
    if (event.level >= 2) {
      process.stderr.write(`[renderer-error] ${event.message}\n`);
    }
  });
  runtime.mainWindow.webContents.once("did-finish-load", () => {
    if (runtime.widgetMode) {
      applyWidgetGeometry(true);
    }
  });
  runtime.mainWindow.on("close", (closeEvent) => {
    if (!runtime.isQuitting) {
      closeEvent.preventDefault();
      runtime.mainWindow.hide();
    }
  });
}

function refreshTrayMenu() {
  if (!runtime.tray) {
    return;
  }
  const menu = Menu.buildFromTemplate([
    { label: "Show / Hide Office", click: () => toggleWindowVisibility() },
    { label: "Toggle Widget Mode", click: () => applyWidgetGeometry(!runtime.widgetMode) },
    {
      label: "Launch at Windows Startup (Widget)",
      type: "checkbox",
      checked: Boolean(runtime.settings?.autoStart),
      click: (menuItem) => applyAutoStartSetting(menuItem.checked)
    },
    { label: "Select Workspace Folder...", click: () => chooseWorkspaceFolder() },
    { type: "separator" },
    { label: "Run Demo Activity", click: () => writeDemoStatus() },
    { label: "Reset All Idle", click: () => writeResetStatus() },
    { type: "separator" },
    { label: "Quit Nongton Office", click: () => quitApp() }
  ]);
  runtime.tray.setContextMenu(menu);
}

function createSystemTray() {
  const trayIconPath = path.join(PROJECT_ROOT, "assets", "tray-icon.png");
  runtime.tray = new Tray(nativeImage.createFromPath(trayIconPath));
  runtime.tray.setToolTip("Nongton Office — AI Team Studio");
  refreshTrayMenu();
  runtime.tray.on("click", toggleWindowVisibility);
}

function toggleWindowVisibility() {
  if (!runtime.mainWindow || runtime.mainWindow.isDestroyed()) {
    return;
  }
  if (runtime.mainWindow.isVisible()) {
    runtime.mainWindow.hide();
  } else {
    runtime.mainWindow.show();
    runtime.mainWindow.focus();
  }
}

function clearLifecycleTimers() {
  for (const timerHandle of runtime.lifecycleTimers) {
    clearTimeout(timerHandle);
  }
  runtime.lifecycleTimers = [];
}

function quitApp() {
  runtime.isQuitting = true;
  clearTimeout(runtime.autoIdleTimer);
  clearLifecycleTimers();
  if (runtime.watcher) {
    runtime.watcher.close();
  }
  app.quit();
}

function checkExternalQuestion() {
  const questionDoc = readPendingQuestion(runtime.settings.workspaceRoot);
  if (!questionDoc || questionDoc.questionId === runtime.lastQuestionId) {
    return;
  }
  runtime.lastQuestionId = questionDoc.questionId || `ext-${Date.now()}`;
  if (runtime.mainWindow && !runtime.mainWindow.isDestroyed()) {
    if (!runtime.mainWindow.isVisible()) {
      runtime.mainWindow.show();
    }
    runtime.mainWindow.focus();
    runtime.mainWindow.webContents.send("office:external-question", {
      ...questionDoc,
      source: "external-question"
    });
  }
}

function startStatusWatcher() {
  if (runtime.watcher) {
    runtime.watcher.close();
  }
  const contextDir = path.dirname(activeStatusPath());
  fs.mkdirSync(contextDir, { recursive: true });
  runtime.watcher = fs.watch(contextDir, (_eventType, filename) => {
    if (filename === "pending-question.json") {
      clearTimeout(runtime.debounceTimer);
      runtime.debounceTimer = setTimeout(() => checkExternalQuestion(), 120);
      return;
    }
    if (filename && filename !== "office-status.json") {
      return;
    }
    clearTimeout(runtime.debounceTimer);
    runtime.debounceTimer = setTimeout(() => broadcastStatus(false), 100);
  });
}

function scheduleInAppLifecycle(workspaceRoot, missionSummary) {
  clearLifecycleTimers();
  const bridgePath = path.join(workspaceRoot, ".nongton-core", "lib", "office-bridge.js");
  if (!fs.existsSync(bridgePath)) {
    return;
  }
  const { transitionOfficePhase } = require(bridgePath);
  const reviewTimer = setTimeout(() => {
    transitionOfficePhase("reviewing", `ตรวจรับงาน: ${missionSummary}`, workspaceRoot, {
      statusPath: activeStatusPath()
    });
    broadcastStatus(true);
  }, 14000);
  const doneTimer = setTimeout(() => {
    transitionOfficePhase("done", `เสร็จสมบูรณ์: ${missionSummary}`, workspaceRoot, {
      statusPath: activeStatusPath()
    });
    broadcastStatus(true);
  }, 24000);
  runtime.lifecycleTimers.push(reviewTimer, doneTimer);
}

function registerIpcHandlers() {
  ipcMain.handle("office:get-initial-state", () => ({
    roster: runtime.roster,
    layout: runtime.villageLayout,
    status: runtime.currentStatus,
    agentRegistry: readBackendRegistry(),
    recentMissions: loadRecentMissions(runtime.settings.workspaceRoot),
    pendingQuestion: readPendingQuestion(runtime.settings.workspaceRoot),
    widgetMode: runtime.widgetMode
  }));
  ipcMain.handle("office:load-glb", () => {
    const glbPath = path.join(PROJECT_ROOT, "assets", "models", "nongton-village.glb");
    const fileBuf = fs.readFileSync(glbPath);
    return fileBuf.buffer.slice(fileBuf.byteOffset, fileBuf.byteOffset + fileBuf.byteLength);
  });
  ipcMain.handle("office:toggle-widget-mode", () => applyWidgetGeometry(!runtime.widgetMode));
  ipcMain.handle("office:trigger-demo", () => {
    clearLifecycleTimers();
    writeDemoStatus();
  });
  ipcMain.handle("office:reset-status", () => {
    clearLifecycleTimers();
    writeResetStatus();
  });
  ipcMain.handle("office:prepare-command", (_event, promptText) =>
    buildGrillQuestionsForPrompt(promptText, runtime.settings.workspaceRoot)
  );
  ipcMain.handle("office:execute-command", (_event, commandInput) => {
    const outcome = executeInAppCommand(commandInput, runtime.settings.workspaceRoot, {
      statusPath: activeStatusPath()
    });
    broadcastStatus(true);
    scheduleInAppLifecycle(runtime.settings.workspaceRoot, outcome.missionRecord.prompt);
    return outcome;
  });
  ipcMain.handle("office:submit-question-answer", (_event, answerInput) =>
    writeQuestionAnswer(answerInput, runtime.settings.workspaceRoot)
  );
}

const singleLock = app.requestSingleInstanceLock();
if (!singleLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (runtime.mainWindow) {
      if (!runtime.mainWindow.isVisible()) {
        runtime.mainWindow.show();
      }
      runtime.mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    runtime.statusModule = await import(pathToFileURL(path.join(PROJECT_ROOT, "src", "domain", "status-model.mjs")).href);
    runtime.settingsPath = path.join(app.getPath("userData"), "settings.json");
    runtime.settings = loadSettings(runtime.settingsPath, PROJECT_ROOT);
    applyAutoStartSetting(runtime.settings.autoStart);
    loadRoster();
    runtime.currentStatus = readNormalizedStatus();
    registerIpcHandlers();
    createMainWindow();
    createSystemTray();
    startStatusWatcher();
    setInterval(() => broadcastStatus(false), 2000);
  });
}

app.on("before-quit", () => {
  runtime.isQuitting = true;
});
