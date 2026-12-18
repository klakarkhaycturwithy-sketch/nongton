import { createThreeVillageEngine } from "./scene3d-engine.mjs";
import {
  createVillageSimulation,
  syncVillageStatus,
  setFocusedDepartment,
  stepVillageSimulation
} from "./scene3d-simulation.mjs";
import { renderOrgPanel, renderGroupedTeamModal } from "./org-panel-view.mjs";
import { VILLAGE_ZONE_LABELS } from "./village-map.mjs";
import { shouldShowActorBubble, formatCompactBubble, declutterScreenLabels } from "./label-layout.mjs";
import { createVillageSoundEngine } from "./sound-engine.mjs";
import { renderWeeklyStatsPanel } from "./weekly-stats.mjs";
import { stepSocialChatter, resolveActorLiveMind } from "./social-chatter.mjs";
import { getCopy } from "../i18n/translations.mjs";
import {
  countActiveTeams,
  countActiveCrew,
  resolveAutoFocusZone,
  shouldShowDoneBanner
} from "../domain/status-model.mjs";

const STATE_COLORS = Object.freeze({
  working: "#2563EB",
  reviewing: "#D97706",
  done: "#16A34A",
  blocked: "#DC2626",
  idle: "#64748B"
});

const VILLAGE_FOCUS_ITEMS = Object.freeze(["all", "entrance", "dev", "creative", "townhall", "lounge", "garden"]);

const state = {
  lang: "th",
  widgetMode: false,
  showLabels: true,
  orgPanelOpen: false,
  logDrawerOpen: false,
  logActiveTab: "history",
  focusedDeptId: null,
  selectedId: null,
  roster: null,
  agentRegistry: null,
  officeStatus: null,
  missionLog: [],
  engine: null,
  sim: null,
  sound: createVillageSoundEngine(),
  doneAlertVisible: false,
  tagMap: new Map(),
  lastTime: performance.now(),
  elapsedSec: 0,
  inspectorRefreshAt: 0
};

const dom = {
  canvas: document.getElementById("office-canvas"),
  stageWrap: document.querySelector(".canvas-stage"),
  labelOverlay: document.getElementById("label-overlay"),
  inspectorCard: document.getElementById("inspector-card"),
  orgPanel: document.getElementById("org-panel"),
  teamModal: document.getElementById("team-modal"),
  teamGrid: document.getElementById("team-grid"),
  focusList: document.getElementById("focus-list"),
  missionText: document.getElementById("mission-text"),
  activeBadge: document.getElementById("active-badge"),
  timeBtn: document.getElementById("btn-time"),
  weatherBtn: document.getElementById("btn-weather"),
  camBtn: document.getElementById("btn-cam"),
  outlineBtn: document.getElementById("btn-outline"),
  soundBtn: document.getElementById("btn-sound"),
  orgBtn: document.getElementById("btn-org"),
  logBtn: document.getElementById("btn-log"),
  logDrawer: document.getElementById("log-drawer"),
  logTitle: document.getElementById("log-title"),
  logTabBtn: document.getElementById("tab-log"),
  statsTabBtn: document.getElementById("tab-stats"),
  logList: document.getElementById("log-list"),
  statsPanel: document.getElementById("stats-panel"),
  closeLogBtn: document.getElementById("btn-close-log"),
  doneOverlay: document.getElementById("done-alert-overlay"),
  doneTitle: document.getElementById("done-alert-title"),
  doneMission: document.getElementById("done-alert-mission"),
  doneTeams: document.getElementById("done-alert-teams"),
  doneNote: document.getElementById("done-alert-note"),
  doneDismissBtn: document.getElementById("btn-dismiss-done"),
  widgetBtn: document.getElementById("btn-widget"),
  langBtn: document.getElementById("btn-lang"),
  teamBtn: document.getElementById("btn-team"),
  demoBtn: document.getElementById("btn-demo"),
  resetBtn: document.getElementById("btn-reset"),
  labelsBtn: document.getElementById("btn-labels"),
  closeModalBtn: document.getElementById("btn-close-modal")
};

function ensureTagElement(tagId, isCrew = false) {
  if (state.tagMap.has(tagId)) {
    return state.tagMap.get(tagId);
  }
  const wrap = document.createElement("div");
  wrap.className = "char-tag";
  const bubble = document.createElement("div");
  bubble.className = "char-bubble";
  const pill = document.createElement("div");
  pill.className = isCrew ? "char-pill char-pill-crew" : "char-pill";
  const dot = document.createElement("span");
  dot.className = "char-dot";
  const nameSpan = document.createElement("span");
  pill.append(dot, nameSpan);
  if (tagId !== "mascot") {
    pill.addEventListener("click", (clickEv) => {
      clickEv.stopPropagation();
      state.selectedId = tagId;
      renderInspectorCard();
    });
  }
  wrap.append(bubble, pill);
  dom.labelOverlay.appendChild(wrap);
  const entry = { wrap, bubble, pill, dot, nameSpan };
  state.tagMap.set(tagId, entry);
  return entry;
}

function computeLabelPriority(actor, selectedId) {
  if (actor.id === selectedId) {
    return 100;
  }
  if (!actor.isCrew && actor.state !== "idle") {
    return 80;
  }
  if (actor.isCrew && actor.state !== "idle") {
    return 60;
  }
  return 20;
}

function updateMascotLabel() {
  const mascot = state.sim.mascot;
  const mTag = ensureTagElement("mascot", false);
  const mPt = state.engine.projectToScreen(mascot.x, mascot.y + 0.85, mascot.z);
  const mVisible = Boolean(mascot.node?.visible) && mPt.visible && state.showLabels;
  mTag.wrap.style.display = mVisible ? "flex" : "none";
  if (!mVisible) {
    return;
  }
  mTag.wrap.style.left = `${Math.round(mPt.x)}px`;
  mTag.wrap.style.top = `${Math.round(mPt.y)}px`;
  mTag.bubble.style.display = "none";
  mTag.dot.style.backgroundColor = "#E39B4B";
  mTag.nameSpan.textContent = state.lang === "en" ? mascot.nameEn : mascot.nameTh;
}

function updateProjectedLabels() {
  if (!state.sim || !state.engine) {
    return;
  }
  const viewCtx = {
    selectedId: state.selectedId,
    focusPreset: state.engine.getFocusPreset(),
    orthoZoom: state.engine.getOrthoZoom ? state.engine.getOrthoZoom() : 1,
    primaryTeamId: state.officeStatus?.primaryTeamId || ""
  };
  const visibleEntries = [];
  for (const actor of state.sim.allActors) {
    const tag = ensureTagElement(actor.id, actor.isCrew);
    const isVisible = Boolean(actor.visible && actor.limbs.root?.visible);
    const pt = state.engine.projectToScreen(actor.x, actor.y + (actor.isCrew ? 1.72 : 1.85), actor.z);
    const shouldShow = isVisible && pt.visible && (state.showLabels || actor.id === state.selectedId || actor.state !== "idle");
    tag.wrap.style.display = shouldShow ? "flex" : "none";
    if (!shouldShow) {
      continue;
    }
    visibleEntries.push({
      id: actor.id,
      x: pt.x,
      y: pt.y,
      hasBubble: shouldShowActorBubble(actor, viewCtx),
      priority: computeLabelPriority(actor, state.selectedId),
      actor,
      tag
    });
  }
  const layoutMap = declutterScreenLabels(visibleEntries, dom.stageWrap.clientWidth || 1000, dom.stageWrap.clientHeight || 680);
  for (const entry of visibleEntries) {
    const placed = layoutMap.get(entry.id) || entry;
    entry.tag.wrap.style.left = `${placed.x}px`;
    entry.tag.wrap.style.top = `${placed.y}px`;
    entry.tag.dot.style.backgroundColor = STATE_COLORS[entry.actor.state] || STATE_COLORS.idle;
    entry.tag.nameSpan.textContent = state.lang === "en" ? entry.actor.member.nameEn : entry.actor.member.nameTh;
    entry.tag.pill.style.display = state.showLabels || entry.actor.id === state.selectedId ? "inline-flex" : "none";
    entry.tag.bubble.style.display = entry.hasBubble ? "block" : "none";
    if (entry.hasBubble) {
      entry.tag.bubble.textContent = formatCompactBubble(entry.actor);
      entry.tag.bubble.style.borderColor = STATE_COLORS[entry.actor.state] || "#1D4ED8";
    }
  }
  updateMascotLabel();
}

function renderFocusButtons() {
  if (!state.engine) {
    return;
  }
  const activeKey = state.engine.getFocusPreset();
  dom.focusList.replaceChildren();
  for (const key of VILLAGE_FOCUS_ITEMS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = key === activeKey ? "floor-btn active" : "floor-btn";
    btn.textContent = VILLAGE_ZONE_LABELS[key][state.lang];
    btn.addEventListener("click", () => {
      state.engine.setFocusPreset(key);
      renderHudText();
    });
    dom.focusList.appendChild(btn);
  }
}

function formatTimeButtonLabel(copy) {
  const phase = state.engine.getActivePhase();
  const phaseLabel = copy.timePhases[phase] || phase;
  if (state.engine.getTimeMode() === "auto") {
    return `${copy.timeAuto} · ${phaseLabel}`;
  }
  return phaseLabel;
}

function formatWeatherButtonLabel(copy) {
  const activeWeather = state.engine.getEffectiveWeather();
  const weatherLabel = copy.weatherModes[activeWeather] || activeWeather;
  if (state.engine.getWeatherMode() === "auto") {
    return `${copy.weatherAuto} (${weatherLabel})`;
  }
  return weatherLabel;
}

function syncWeatherAudio() {
  if (!state.engine) {
    return;
  }
  state.sound.setRainAmbient(state.engine.getEffectiveWeather() === "rain");
}

function handleSelectDepartment(dept) {
  state.focusedDeptId = dept ? dept.id : null;
  if (state.sim) {
    setFocusedDepartment(state.sim, state.focusedDeptId);
  }
  if (state.engine) {
    state.engine.setFocusPreset(dept ? dept.zone : "all");
  }
  if (dept) {
    state.selectedId = dept.headId;
  }
  renderHudText();
}

function focusActorById(actorId) {
  if (!state.sim || !state.engine) {
    return;
  }
  const actor = state.sim.allActors.find((entry) => entry.id === actorId);
  if (!actor) {
    return;
  }
  state.engine.focusWorldPoint(actor.x, actor.y, actor.z, 2.45, actor.zone || "custom");
  renderHudText();
}

function handleSelectActor(actorId) {
  state.selectedId = actorId;
  focusActorById(actorId);
  renderInspectorCard();
}

function refreshOrgPanelView() {
  dom.orgPanel.classList.toggle("hidden", !state.orgPanelOpen);
  if (!state.orgPanelOpen || !state.roster) {
    return;
  }
  renderOrgPanel(dom.orgPanel, {
    roster: state.roster,
    officeStatus: state.officeStatus,
    agentRegistry: state.agentRegistry,
    focusedDeptId: state.focusedDeptId,
    lang: state.lang,
    onSelectDept: handleSelectDepartment,
    onSelectActor: handleSelectActor
  });
}

function formatLogClock(isoString) {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return "";
  }
  const pad = (num) => String(num).padStart(2, "0");
  return `${pad(parsed.getHours())}:${pad(parsed.getMinutes())}`;
}

function renderMissionLogDrawer() {
  dom.logDrawer.classList.toggle("hidden", !state.logDrawerOpen);
  if (!state.logDrawerOpen) {
    return;
  }
  const copy = getCopy(state.lang);
  const showStats = state.logActiveTab === "stats";
  dom.logTitle.textContent = copy.logTitle;
  dom.closeLogBtn.textContent = copy.close;
  dom.logTabBtn.textContent = copy.logTabHistory;
  dom.statsTabBtn.textContent = copy.logTabStats;
  dom.logTabBtn.classList.toggle("active", !showStats);
  dom.statsTabBtn.classList.toggle("active", showStats);
  dom.logList.classList.toggle("hidden", showStats);
  dom.statsPanel.classList.toggle("hidden", !showStats);
  if (showStats) {
    renderWeeklyStatsPanel(dom.statsPanel, state.missionLog, state.roster, copy, state.lang);
    return;
  }
  dom.logList.replaceChildren();
  if (state.missionLog.length === 0) {
    const empty = document.createElement("p");
    empty.className = "log-empty";
    empty.textContent = copy.logEmpty;
    dom.logList.appendChild(empty);
    return;
  }
  for (const entry of state.missionLog) {
    const row = document.createElement("article");
    row.className = "log-entry";
    const head = document.createElement("div");
    head.className = "log-entry-head";
    const badge = document.createElement("span");
    badge.className = entry.phase === "done" ? "log-badge log-badge-done" : "log-badge";
    badge.textContent = entry.phase === "done" ? copy.states.done : copy.states.working;
    const clock = document.createElement("span");
    clock.className = "log-time";
    clock.textContent = formatLogClock(entry.timestamp);
    head.append(badge, clock);
    const body = document.createElement("p");
    body.className = "log-mission";
    body.textContent = entry.mission || copy.doneAlertFallback;
    const teamLine = document.createElement("span");
    teamLine.className = "log-teams";
    teamLine.textContent = (entry.teams || []).join(" · ");
    row.append(head, body, teamLine);
    dom.logList.appendChild(row);
  }
}

function renderDoneAlertOverlay() {
  dom.doneOverlay.classList.toggle("hidden", !state.doneAlertVisible);
  if (!state.doneAlertVisible || !state.officeStatus) {
    return;
  }
  const copy = getCopy(state.lang);
  dom.doneTitle.textContent = copy.doneAlertTitle;
  dom.doneMission.textContent = state.officeStatus.mission || copy.doneAlertFallback;
  dom.doneNote.textContent = copy.doneAlertNote;
  dom.doneDismissBtn.textContent = copy.doneAlertOk;
  dom.doneTeams.replaceChildren();
  const doneIds = Object.entries(state.officeStatus.teams || {})
    .filter(([, entry]) => entry.state === "done")
    .map(([teamId]) => teamId);
  for (const teamId of doneIds) {
    const member = state.roster?.members.find((entry) => entry.id === teamId);
    const chip = document.createElement("span");
    chip.className = "done-team-chip";
    chip.textContent = member ? (state.lang === "en" ? member.nameEn : member.nameTh) : teamId;
    dom.doneTeams.appendChild(chip);
  }
}

function renderHudText() {
  const copy = getCopy(state.lang);
  const activeCount = state.officeStatus ? countActiveTeams(state.officeStatus) : 0;
  const crewCount = state.officeStatus ? countActiveCrew(state.officeStatus) : 0;
  const totalHeads = state.roster?.members.length || 11;
  dom.missionText.textContent = state.sim?.mission || copy.missionIdle;
  dom.activeBadge.textContent = crewCount > 0
    ? `${copy.activeTeams}: ${activeCount}/${totalHeads} · ${copy.activeCrew}: ${crewCount}`
    : `${copy.activeTeams}: ${activeCount}/${totalHeads}`;
  dom.orgBtn.textContent = copy.orgPanelBtn;
  dom.logBtn.textContent = copy.logBtn;
  dom.widgetBtn.textContent = state.widgetMode ? copy.fullMode : copy.widgetMode;
  dom.langBtn.textContent = state.lang.toUpperCase();
  dom.teamBtn.textContent = copy.meetTeam;
  dom.demoBtn.textContent = copy.demoToggle;
  dom.resetBtn.textContent = copy.resetIdle;
  dom.labelsBtn.textContent = state.showLabels ? copy.labelsHide : copy.labelsShow;
  dom.closeModalBtn.textContent = copy.close;
  if (state.engine) {
    dom.timeBtn.textContent = formatTimeButtonLabel(copy);
    dom.timeBtn.classList.toggle("active", state.engine.getTimeMode() === "auto");
    dom.weatherBtn.textContent = formatWeatherButtonLabel(copy);
    dom.weatherBtn.classList.toggle("active", state.engine.getWeatherMode() !== "clear");
    dom.camBtn.textContent = state.engine.getCameraMode() === "ortho" ? "Iso 3D" : "Free 3D";
    dom.outlineBtn.classList.toggle("active", state.engine.isOutlineEnabled());
    dom.outlineBtn.textContent = state.engine.isOutlineEnabled() ? "Outline" : "No Line";
    dom.soundBtn.classList.toggle("active", state.sound.isEnabled());
    dom.soundBtn.textContent = state.sound.isEnabled() ? copy.soundOn : copy.soundOff;
    renderFocusButtons();
  }
  renderInspectorCard();
  refreshOrgPanelView();
  renderDoneAlertOverlay();
  renderMissionLogDrawer();
}

function renderInspectorCard() {
  const copy = getCopy(state.lang);
  dom.inspectorCard.replaceChildren();
  if (!state.selectedId || !state.sim) {
    const hint = document.createElement("span");
    hint.className = "inspector-hint";
    hint.textContent = `${copy.clickHint} · Drag to Orbit 360°`;
    dom.inspectorCard.appendChild(hint);
    return;
  }
  const actor = state.sim.allActors.find((entry) => entry.id === state.selectedId);
  if (!actor) {
    return;
  }
  const headRow = document.createElement("div");
  headRow.className = "inspector-head-row";
  const title = document.createElement("strong");
  const name = state.lang === "en" ? actor.member.nameEn : actor.member.nameTh;
  const roleLabel = actor.isCrew
    ? (state.lang === "en" ? actor.member.roleEn : actor.member.roleTh)
    : actor.member.role;
  title.textContent = `${name} — ${roleLabel}`;
  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "inspector-close-btn";
  closeBtn.textContent = "×";
  closeBtn.title = copy.close;
  closeBtn.addEventListener("click", () => {
    state.selectedId = null;
    renderInspectorCard();
  });
  headRow.append(title, closeBtn);

  const meta = document.createElement("span");
  meta.className = "inspector-meta";
  const stateLabel = copy.states[actor.state] || actor.state;
  const zoneCopy = VILLAGE_ZONE_LABELS[actor.zone] || VILLAGE_ZONE_LABELS.plaza;
  const locLabel = zoneCopy[state.lang] || zoneCopy.en;
  meta.textContent = `${locLabel} · ${stateLabel}`;

  const mind = resolveActorLiveMind(actor, state.lang);
  const activityBox = document.createElement("p");
  activityBox.className = "inspector-activity";
  activityBox.textContent = `${copy.inspectorDoingLabel}: ${mind.activityText}`;

  const thoughtBox = document.createElement("p");
  thoughtBox.className = mind.mode === "chatting" ? "inspector-mind inspector-mind-chat" : "inspector-mind";
  const mindPrefix = mind.mode === "chatting" ? copy.inspectorChatLabel : copy.inspectorThoughtLabel;
  thoughtBox.textContent = `${mindPrefix}: ${mind.mindText}`;

  const focusBtn = document.createElement("button");
  focusBtn.type = "button";
  focusBtn.className = "hud-btn hud-btn-primary inspector-focus-btn";
  focusBtn.textContent = copy.focusActorBtn;
  focusBtn.addEventListener("click", () => focusActorById(actor.id));
  dom.inspectorCard.append(headRow, meta, activityBox, thoughtBox, focusBtn);
}

function syncResize() {
  if (!state.engine) {
    return;
  }
  const rect = dom.stageWrap.getBoundingClientRect();
  state.engine.resize(Math.round(rect.width), Math.round(rect.height));
}

function tickFrame(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - state.lastTime) / 1000));
  state.lastTime = now;
  state.elapsedSec += dt;

  if (state.sim && state.engine) {
    stepVillageSimulation(state.sim, dt);
    stepSocialChatter(state.sim.allActors, dt);
    state.engine.updateAmbient3D(state.elapsedSec, dt);
    state.engine.renderFrame();
    updateProjectedLabels();
    if (state.selectedId && state.elapsedSec - state.inspectorRefreshAt >= 1.2) {
      state.inspectorRefreshAt = state.elapsedSec;
      renderInspectorCard();
    }
  }
  requestAnimationFrame(tickFrame);
}

function wireControls() {
  window.addEventListener("resize", syncResize);
  dom.canvas.addEventListener("click", (clickEvent) => {
    if (!state.engine || !state.sim) {
      return;
    }
    state.selectedId = state.engine.pickActorAtPointer(clickEvent.clientX, clickEvent.clientY, state.sim.allActors);
    renderInspectorCard();
  });
  dom.canvas.addEventListener("dblclick", (dblEvent) => {
    if (!state.engine || !state.sim) {
      return;
    }
    const pickedId = state.engine.pickActorAtPointer(dblEvent.clientX, dblEvent.clientY, state.sim.allActors);
    if (pickedId) {
      state.selectedId = pickedId;
      focusActorById(pickedId);
      renderInspectorCard();
    }
  });
  window.addEventListener("pointerdown", () => state.sound.unlockOnInteraction(), { once: true });
  dom.doneDismissBtn.addEventListener("click", () => {
    state.doneAlertVisible = false;
    renderDoneAlertOverlay();
  });
  dom.soundBtn.addEventListener("click", () => {
    state.sound.toggle();
    renderHudText();
  });
  dom.logBtn.addEventListener("click", () => {
    state.logDrawerOpen = !state.logDrawerOpen;
    renderMissionLogDrawer();
  });
  dom.closeLogBtn.addEventListener("click", () => {
    state.logDrawerOpen = false;
    renderMissionLogDrawer();
  });
  dom.logTabBtn.addEventListener("click", () => {
    state.logActiveTab = "history";
    renderMissionLogDrawer();
  });
  dom.statsTabBtn.addEventListener("click", () => {
    state.logActiveTab = "stats";
    renderMissionLogDrawer();
  });
  dom.orgBtn.addEventListener("click", () => {
    state.orgPanelOpen = !state.orgPanelOpen;
    refreshOrgPanelView();
  });
  dom.timeBtn.addEventListener("click", () => {
    state.engine.cycleTimeMode();
    syncWeatherAudio();
    renderHudText();
  });
  dom.weatherBtn.addEventListener("click", () => {
    state.engine.cycleWeatherMode();
    syncWeatherAudio();
    renderHudText();
  });
  dom.camBtn.addEventListener("click", () => {
    state.engine.toggleCameraMode();
    renderHudText();
  });
  dom.outlineBtn.addEventListener("click", () => {
    state.engine.toggleOutline();
    renderHudText();
  });
  dom.langBtn.addEventListener("click", () => {
    state.lang = state.lang === "th" ? "en" : "th";
    renderHudText();
    renderGroupedTeamModal(dom.teamGrid, state.roster, state.agentRegistry, state.lang);
  });
  dom.widgetBtn.addEventListener("click", async () => {
    state.widgetMode = await window.officeApi.toggleWidgetMode();
    document.body.classList.toggle("widget-mode", state.widgetMode);
    syncResize();
    renderHudText();
  });
  dom.teamBtn.addEventListener("click", () => {
    renderGroupedTeamModal(dom.teamGrid, state.roster, state.agentRegistry, state.lang);
    dom.teamModal.classList.remove("hidden");
  });
  dom.closeModalBtn.addEventListener("click", () => dom.teamModal.classList.add("hidden"));
  dom.demoBtn.addEventListener("click", () => window.officeApi.triggerDemo());
  dom.resetBtn.addEventListener("click", () => window.officeApi.resetStatus());
  dom.labelsBtn.addEventListener("click", () => {
    state.showLabels = !state.showLabels;
    renderHudText();
  });
}

async function bootstrapVillage() {
  const initialBundle = await window.officeApi.getInitialState();
  state.roster = initialBundle.roster;
  state.agentRegistry = initialBundle.agentRegistry || null;
  state.officeStatus = initialBundle.status;
  state.missionLog = initialBundle.missionLog || [];
  state.widgetMode = Boolean(initialBundle.widgetMode);
  state.doneAlertVisible = shouldShowDoneBanner(null, state.officeStatus);

  state.engine = await createThreeVillageEngine(dom.canvas, initialBundle.layout);
  state.engine.ensureRosterRigs(state.roster);
  state.sim = createVillageSimulation(state.roster, initialBundle.layout, state.engine.modelRoot);
  syncVillageStatus(state.sim, state.officeStatus);
  const initialFocusZone = resolveAutoFocusZone(null, state.officeStatus, VILLAGE_FOCUS_ITEMS);
  if (initialFocusZone) {
    state.engine.setFocusPreset(initialFocusZone);
  }

  document.body.classList.toggle("widget-mode", state.widgetMode);
  syncResize();
  wireControls();
  renderHudText();

  setInterval(() => {
    state.engine.syncClockPhase();
    syncWeatherAudio();
    renderHudText();
  }, 30000);

  window.officeApi.onStatusChanged((nextStatus) => {
    const previousStatus = state.officeStatus;
    state.officeStatus = nextStatus;
    syncVillageStatus(state.sim, nextStatus);
    if (shouldShowDoneBanner(previousStatus, nextStatus)) {
      state.doneAlertVisible = true;
      state.sound.playDoneChime();
    } else if (nextStatus.phase !== "done") {
      state.doneAlertVisible = false;
      if (previousStatus && nextStatus.updatedAt !== previousStatus.updatedAt && countActiveTeams(nextStatus) > 0) {
        state.sound.playDispatchChime();
      }
    }
    const autoZone = resolveAutoFocusZone(previousStatus, nextStatus, VILLAGE_FOCUS_ITEMS);
    if (autoZone && state.engine) {
      state.engine.setFocusPreset(autoZone);
    }
    renderHudText();
  });
  window.officeApi.onMissionLogChanged((logEntries) => {
    state.missionLog = Array.isArray(logEntries) ? logEntries : [];
    renderMissionLogDrawer();
  });
  window.officeApi.onWidgetModeChanged((nextWidgetMode) => {
    state.widgetMode = nextWidgetMode;
    document.body.classList.toggle("widget-mode", state.widgetMode);
    syncResize();
    renderHudText();
  });
  requestAnimationFrame(tickFrame);
}

bootstrapVillage().catch((bootError) => {
  dom.missionText.textContent = `3D Load Error: ${bootError.message}`;
});
