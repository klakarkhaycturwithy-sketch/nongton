import { createThreeVillageEngine } from "./scene3d-engine.mjs";
import {
  createVillageSimulation,
  syncVillageStatus,
  setFocusedDepartment,
  stepVillageSimulation
} from "./scene3d-simulation.mjs";
import { renderOrgPanel, renderGroupedTeamModal } from "./org-panel-view.mjs";
import { createCommandCenterController } from "./command-center.mjs";
import { VILLAGE_ZONE_LABELS } from "./village-map.mjs";
import { shouldShowActorBubble, formatCompactBubble, declutterScreenLabels } from "./label-layout.mjs";
import { getCopy } from "../i18n/translations.mjs";
import { countActiveTeams, countActiveCrew, resolveAutoFocusZone } from "../domain/status-model.mjs";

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
  focusedDeptId: null,
  selectedId: null,
  roster: null,
  agentRegistry: null,
  officeStatus: null,
  engine: null,
  sim: null,
  commandCenter: null,
  tagMap: new Map(),
  lastTime: performance.now(),
  elapsedSec: 0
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
  camBtn: document.getElementById("btn-cam"),
  outlineBtn: document.getElementById("btn-outline"),
  orgBtn: document.getElementById("btn-org"),
  cmdBtn: document.getElementById("btn-cmd"),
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

function renderHudText() {
  const copy = getCopy(state.lang);
  const activeCount = state.officeStatus ? countActiveTeams(state.officeStatus) : 0;
  const crewCount = state.officeStatus ? countActiveCrew(state.officeStatus) : 0;
  const totalHeads = state.roster?.members.length || 11;
  dom.missionText.textContent = state.sim?.mission || copy.missionIdle;
  dom.activeBadge.textContent = crewCount > 0
    ? `${copy.activeTeams}: ${activeCount}/${totalHeads} · ${copy.activeCrew}: ${crewCount}`
    : `${copy.activeTeams}: ${activeCount}/${totalHeads}`;
  dom.cmdBtn.textContent = copy.commandBtn;
  dom.orgBtn.textContent = copy.orgPanelBtn;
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
    dom.camBtn.textContent = state.engine.getCameraMode() === "ortho" ? "Iso 3D" : "Free 3D";
    dom.outlineBtn.classList.toggle("active", state.engine.isOutlineEnabled());
    dom.outlineBtn.textContent = state.engine.isOutlineEnabled() ? "Outline" : "No Line";
    renderFocusButtons();
  }
  renderInspectorCard();
  refreshOrgPanelView();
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
  const title = document.createElement("strong");
  const name = state.lang === "en" ? actor.member.nameEn : actor.member.nameTh;
  const roleLabel = actor.isCrew
    ? (state.lang === "en" ? actor.member.roleEn : actor.member.roleTh)
    : actor.member.role;
  title.textContent = `${name} — ${roleLabel}`;
  const detail = document.createElement("span");
  const stateLabel = copy.states[actor.state] || actor.state;
  const zoneCopy = VILLAGE_ZONE_LABELS[actor.zone] || VILLAGE_ZONE_LABELS.plaza;
  const locLabel = zoneCopy[state.lang] || zoneCopy.en;
  const proxyInfo = actor.realAgent ? ` · AI: ${actor.realAgent}` : "";
  detail.textContent = actor.task
    ? `[${locLabel} · ${stateLabel}${proxyInfo}] ${actor.task}`
    : `[${locLabel} · ${stateLabel}${proxyInfo}]`;
  const focusBtn = document.createElement("button");
  focusBtn.type = "button";
  focusBtn.className = "hud-btn hud-btn-primary inspector-focus-btn";
  focusBtn.textContent = copy.focusActorBtn;
  focusBtn.addEventListener("click", () => focusActorById(actor.id));
  dom.inspectorCard.append(title, detail, focusBtn);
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
    state.engine.updateAmbient3D(state.elapsedSec);
    state.engine.renderFrame();
    updateProjectedLabels();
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
  dom.cmdBtn.addEventListener("click", () => {
    state.commandCenter?.toggleDrawer();
  });
  dom.orgBtn.addEventListener("click", () => {
    state.orgPanelOpen = !state.orgPanelOpen;
    refreshOrgPanelView();
  });
  dom.timeBtn.addEventListener("click", () => {
    state.engine.cycleTimeMode();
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
    state.commandCenter?.setLanguage(state.lang);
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

function mountCommandCenter(initialBundle) {
  state.commandCenter = createCommandCenterController(
    {
      drawer: document.getElementById("cmd-drawer"),
      closeDrawerBtn: document.getElementById("btn-close-cmd"),
      promptInput: document.getElementById("cmd-prompt-input"),
      sendBtn: document.getElementById("btn-send-cmd"),
      statusNote: document.getElementById("cmd-status-note"),
      historyList: document.getElementById("cmd-history-list"),
      presetChips: Array.from(document.querySelectorAll(".cmd-chip")),
      questionModal: document.getElementById("question-modal"),
      questionBadge: document.getElementById("question-badge"),
      questionTitle: document.getElementById("question-title"),
      questionPrompt: document.getElementById("question-prompt"),
      optionsList: document.getElementById("question-options"),
      customInput: document.getElementById("question-custom-input"),
      cancelQuestionBtn: document.getElementById("btn-cancel-question"),
      confirmQuestionBtn: document.getElementById("btn-confirm-question")
    },
    {
      onPrepareCommand: (promptText) => window.officeApi.prepareCommand(promptText),
      onExecuteCommand: (commandInput) => window.officeApi.executeCommand(commandInput),
      onSubmitExternalAnswer: (answerInput) => window.officeApi.submitQuestionAnswer(answerInput),
      onFocusZone: (zoneKey) => {
        state.engine.setFocusPreset(zoneKey || "all");
        renderHudText();
      }
    }
  );
  state.commandCenter.setRecentMissions(initialBundle.recentMissions || []);
  if (initialBundle.pendingQuestion) {
    state.commandCenter.openQuestionModal({ ...initialBundle.pendingQuestion, source: "external-question" });
  }
}

async function bootstrapVillage() {
  const initialBundle = await window.officeApi.getInitialState();
  state.roster = initialBundle.roster;
  state.agentRegistry = initialBundle.agentRegistry || null;
  state.officeStatus = initialBundle.status;
  state.widgetMode = Boolean(initialBundle.widgetMode);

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
  mountCommandCenter(initialBundle);
  wireControls();
  renderHudText();

  setInterval(() => {
    state.engine.syncClockPhase();
    renderHudText();
  }, 30000);

  window.officeApi.onStatusChanged((nextStatus) => {
    const previousStatus = state.officeStatus;
    state.officeStatus = nextStatus;
    syncVillageStatus(state.sim, nextStatus);
    const autoZone = resolveAutoFocusZone(previousStatus, nextStatus, VILLAGE_FOCUS_ITEMS);
    if (autoZone && state.engine) {
      state.engine.setFocusPreset(autoZone);
    }
    renderHudText();
  });
  window.officeApi.onExternalQuestion((questionDoc) => {
    state.commandCenter?.openQuestionModal(questionDoc);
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
