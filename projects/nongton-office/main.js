const { app, BrowserWindow, Tray, Menu, ipcMain, screen, nativeImage } = require("electron");
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");
const { spawn } = require("child_process");

const PROJECT_ROOT = __dirname;
const WORKSPACE_ROOT = path.resolve(PROJECT_ROOT, "..", "..");
const CONTEXT_DIR = path.join(WORKSPACE_ROOT, ".nongton-core", "context");
const STATUS_PATH = path.join(CONTEXT_DIR, "office-status.json");
const ROSTER_PATH = path.join(PROJECT_ROOT, "config", "team-roster.json");
const STATUS_CLI_PATH = path.join(PROJECT_ROOT, "scripts", "set-status.js");

const FULL_SIZE = { width: 1060, height: 680 };
const WIDGET_SIZE = { width: 430, height: 285 };

const runtime = {
  mainWindow: null,
  tray: null,
  statusModule: null,
  roster: null,
  teamIds: [],
  currentStatus: null,
  widgetMode: false,
  isQuitting: false,
  watcher: null,
  debounceTimer: null
};

function loadRoster() {
  const roster = JSON.parse(fs.readFileSync(ROSTER_PATH, "utf8"));
  runtime.roster = roster;
  runtime.teamIds = roster.members.map((member) => member.id);
}

function readNormalizedStatus() {
  if (!fs.existsSync(STATUS_PATH)) {
    return runtime.statusModule.createEmptyStatus(runtime.teamIds);
  }
  try {
    const rawDoc = JSON.parse(fs.readFileSync(STATUS_PATH, "utf8"));
    return runtime.statusModule.normalizeOfficeStatus(rawDoc, runtime.teamIds);
  } catch (parseError) {
    process.stderr.write(`office-status read warning: ${parseError.message}\n`);
    return runtime.currentStatus || runtime.statusModule.createEmptyStatus(runtime.teamIds);
  }
}

function broadcastStatus() {
  const nextStatus = readNormalizedStatus();
  const prevStamp = runtime.currentStatus?.updatedAt || "";
  if (nextStatus.updatedAt === prevStamp && runtime.currentStatus) {
    return;
  }
  runtime.currentStatus = nextStatus;
  if (runtime.mainWindow && !runtime.mainWindow.isDestroyed()) {
    runtime.mainWindow.webContents.send("office:status-changed", nextStatus);
  }
}

function runStatusScript(args) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [STATUS_CLI_PATH, ...args], {
      cwd: PROJECT_ROOT,
      windowsHide: true
    });
    child.on("close", () => {
      broadcastStatus();
      resolve(true);
    });
    child.on("error", () => resolve(false));
  });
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

function createMainWindow() {
  const iconPath = path.join(PROJECT_ROOT, "assets", "app-icon.png");
  runtime.mainWindow = new BrowserWindow({
    width: FULL_SIZE.width,
    height: FULL_SIZE.height,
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
  runtime.mainWindow.on("close", (closeEvent) => {
    if (!runtime.isQuitting) {
      closeEvent.preventDefault();
      runtime.mainWindow.hide();
    }
  });
}

function createSystemTray() {
  const trayIconPath = path.join(PROJECT_ROOT, "assets", "tray-icon.png");
  const trayImage = nativeImage.createFromPath(trayIconPath);
  runtime.tray = new Tray(trayImage);
  runtime.tray.setToolTip("Nongton Office — AI Team Studio");
  const menu = Menu.buildFromTemplate([
    { label: "Show / Hide Office", click: () => toggleWindowVisibility() },
    { label: "Toggle Widget Mode", click: () => applyWidgetGeometry(!runtime.widgetMode) },
    { type: "separator" },
    { label: "Run Demo Activity", click: () => runStatusScript(["--demo"]) },
    { label: "Reset All Idle", click: () => runStatusScript(["--reset"]) },
    { type: "separator" },
    { label: "Quit Nongton Office", click: () => quitApp() }
  ]);
  runtime.tray.setContextMenu(menu);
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

function quitApp() {
  runtime.isQuitting = true;
  if (runtime.watcher) {
    runtime.watcher.close();
  }
  app.quit();
}

function startStatusWatcher() {
  fs.mkdirSync(CONTEXT_DIR, { recursive: true });
  runtime.watcher = fs.watch(CONTEXT_DIR, (_eventType, filename) => {
    if (filename && filename !== "office-status.json") {
      return;
    }
    clearTimeout(runtime.debounceTimer);
    runtime.debounceTimer = setTimeout(broadcastStatus, 100);
  });
  setInterval(broadcastStatus, 2000);
}

function registerIpcHandlers() {
  ipcMain.handle("office:get-initial-state", () => ({
    roster: runtime.roster,
    status: runtime.currentStatus,
    widgetMode: runtime.widgetMode
  }));
  ipcMain.handle("office:toggle-widget-mode", () => applyWidgetGeometry(!runtime.widgetMode));
  ipcMain.handle("office:trigger-demo", () => runStatusScript(["--demo"]));
  ipcMain.handle("office:reset-status", () => runStatusScript(["--reset"]));
}

app.whenReady().then(async () => {
  runtime.statusModule = await import(pathToFileURL(path.join(PROJECT_ROOT, "src", "domain", "status-model.mjs")).href);
  loadRoster();
  runtime.currentStatus = readNormalizedStatus();
  registerIpcHandlers();
  createMainWindow();
  createSystemTray();
  startStatusWatcher();
});

app.on("before-quit", () => {
  runtime.isQuitting = true;
});
