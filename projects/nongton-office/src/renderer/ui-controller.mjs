import { createThreeOfficeEngine } from "./scene3d-engine.mjs";
import { create3DSimulation, sync3DStatus, step3DSimulation } from "./scene3d-simulation.mjs";
import { getCopy } from "../i18n/translations.mjs";
import { countActiveTeams } from "../domain/status-model.mjs";

const STATE_COLORS = {
  working: "#2563EB",
  reviewing: "#D97706",
  done: "#16A34A",
  blocked: "#DC2626",
  idle: "#64748B"
};

const state = {
  lang: "th",
  widgetMode: false,
  showLabels: true,
  selectedId: null,
  roster: null,
  officeStatus: null,
  engine: null,
  sim: null,
  tagMap: new Map(),
  lastTime: performance.now(),
  elapsedSec: 0
};

const dom = {
  canvas: document.getElementById("office-canvas"),
  stageWrap: document.querySelector(".canvas-stage"),
  labelOverlay: document.getElementById("label-overlay"),
  missionText: document.getElementById("mission-text"),
  activeBadge: document.getElementById("active-badge"),
  inspectorCard: document.getElementById("inspector-card"),
  teamModal: document.getElementById("team-modal"),
  teamGrid: document.getElementById("team-grid"),
  floorButtons: Array.from(document.querySelectorAll(".floor-btn[data-floor]")),
  camBtn: document.getElementById("btn-cam"),
  outlineBtn: document.getElementById("btn-outline"),
  widgetBtn: document.getElementById("btn-widget"),
  langBtn: document.getElementById("btn-lang"),
  teamBtn: document.getElementById("btn-team"),
  demoBtn: document.getElementById("btn-demo"),
  resetBtn: document.getElementById("btn-reset"),
  labelsBtn: document.getElementById("btn-labels"),
  closeModalBtn: document.getElementById("btn-close-modal")
};

function ensureTagElement(tagId) {
  if (state.tagMap.has(tagId)) {
    return state.tagMap.get(tagId);
  }
  const wrap = document.createElement("div");
  wrap.className = "char-tag";
  const bubble = document.createElement("div");
  bubble.className = "char-bubble";
  const pill = document.createElement("div");
  pill.className = "char-pill";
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

function updateProjectedLabels() {
  if (!state.sim || !state.engine) {
    return;
  }
  for (const actor of state.sim.actors) {
    const tag = ensureTagElement(actor.id);
    const isVisible = Boolean(actor.limbs.root?.visible);
    const pt = state.engine.projectToScreen(actor.x, actor.y + 2.02, actor.z);
    const shouldShow = isVisible && pt.visible && (state.showLabels || actor.id === state.selectedId || actor.state !== "idle");
    tag.wrap.style.display = shouldShow ? "flex" : "none";
    if (!shouldShow) {
      continue;
    }
    tag.wrap.style.left = `${Math.round(pt.x)}px`;
    tag.wrap.style.top = `${Math.round(pt.y)}px`;
    tag.dot.style.backgroundColor = STATE_COLORS[actor.state] || "#64748B";
    tag.nameSpan.textContent = state.lang === "en" ? actor.member.nameEn : actor.member.nameTh;
    tag.pill.style.display = state.showLabels || actor.id === state.selectedId ? "inline-flex" : "none";
    const showBubble = actor.state !== "idle" && Boolean(actor.task);
    tag.bubble.style.display = showBubble ? "block" : "none";
    if (showBubble) {
      tag.bubble.textContent = actor.task;
      tag.bubble.style.borderColor = STATE_COLORS[actor.state] || "#1D4ED8";
    }
  }

  const mascot = state.sim.mascot;
  const mTag = ensureTagElement("mascot");
  const mPt = state.engine.projectToScreen(mascot.x, mascot.y + 0.92, mascot.z);
  const mVisible = Boolean(mascot.node?.visible) && mPt.visible && state.showLabels;
  mTag.wrap.style.display = mVisible ? "flex" : "none";
  if (mVisible) {
    mTag.wrap.style.left = `${Math.round(mPt.x)}px`;
    mTag.wrap.style.top = `${Math.round(mPt.y)}px`;
    mTag.bubble.style.display = "none";
    mTag.dot.style.backgroundColor = "#E39B4B";
    mTag.nameSpan.textContent = state.lang === "en" ? mascot.nameEn : mascot.nameTh;
  }
}

function renderHudText() {
  const copy = getCopy(state.lang);
  const activeCount = state.officeStatus ? countActiveTeams(state.officeStatus) : 0;
  dom.missionText.textContent = state.sim?.mission || copy.missionIdle;
  dom.activeBadge.textContent = `${copy.activeTeams}: ${activeCount}/${state.roster?.members.length || 9}`;
  dom.widgetBtn.textContent = state.widgetMode ? copy.fullMode : copy.widgetMode;
  dom.langBtn.textContent = state.lang.toUpperCase();
  dom.teamBtn.textContent = copy.meetTeam;
  dom.demoBtn.textContent = copy.demoToggle;
  dom.resetBtn.textContent = copy.resetIdle;
  dom.labelsBtn.textContent = state.showLabels ? copy.labelsHide : copy.labelsShow;
  dom.closeModalBtn.textContent = copy.close;
  if (state.engine) {
    dom.camBtn.textContent = state.engine.getCameraMode() === "ortho" ? "Iso 3D" : "Free 3D";
    dom.outlineBtn.classList.toggle("active", state.engine.isOutlineEnabled());
    dom.outlineBtn.textContent = state.engine.isOutlineEnabled() ? "Outline" : "No Line";
    const activeFloor = state.engine.getFloorFilter();
    for (const btn of dom.floorButtons) {
      btn.classList.toggle("active", btn.dataset.floor === activeFloor);
    }
  }
  renderInspectorCard();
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
  const actor = state.sim.actors.find((entry) => entry.id === state.selectedId);
  if (!actor) {
    return;
  }
  const title = document.createElement("strong");
  const name = state.lang === "en" ? actor.member.nameEn : actor.member.nameTh;
  title.textContent = `${name} — ${actor.member.role}`;
  const detail = document.createElement("span");
  const stateLabel = copy.states[actor.state] || actor.state;
  const floorLabel = actor.floor === 4 ? "Rooftop" : `${actor.floor + 1}F`;
  detail.textContent = actor.task ? `[${floorLabel} · ${stateLabel}] ${actor.task}` : `[${floorLabel} · ${stateLabel}]`;
  dom.inspectorCard.append(title, detail);
}

function renderMeetTheTeamModal() {
  const copy = getCopy(state.lang);
  dom.teamGrid.replaceChildren();
  for (const member of state.roster.members) {
    const card = document.createElement("article");
    card.className = "team-card";
    const swatch = document.createElement("div");
    swatch.className = "avatar-swatch";
    swatch.style.backgroundColor = member.look.shirt;
    swatch.textContent = (state.lang === "en" ? member.nameEn : member.nameTh).slice(0, 2);
    const title = document.createElement("h3");
    title.textContent = state.lang === "en" ? member.nameEn : member.nameTh;
    const role = document.createElement("p");
    role.textContent = `${member.role} (${member.agent})`;
    card.append(swatch, title, role);
    dom.teamGrid.appendChild(card);
  }
  const mascotCard = document.createElement("article");
  mascotCard.className = "team-card mascot-card";
  const mascotSwatch = document.createElement("div");
  mascotSwatch.className = "avatar-swatch";
  mascotSwatch.style.backgroundColor = "#E39B4B";
  mascotSwatch.textContent = "C";
  const mascotTitle = document.createElement("h3");
  mascotTitle.textContent = state.lang === "en" ? state.roster.mascot.nameEn : state.roster.mascot.nameTh;
  const mascotRole = document.createElement("p");
  mascotRole.textContent = copy.mascotTag;
  mascotCard.append(mascotSwatch, mascotTitle, mascotRole);
  dom.teamGrid.appendChild(mascotCard);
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
    step3DSimulation(state.sim, dt);
    state.engine.updateAmbient3D(state.elapsedSec, state.sim.actors);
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
    state.selectedId = state.engine.pickActorAtPointer(clickEvent.clientX, clickEvent.clientY, state.sim.actors);
    renderInspectorCard();
  });
  dom.camBtn.addEventListener("click", () => {
    state.engine.toggleCameraMode();
    renderHudText();
  });
  dom.outlineBtn.addEventListener("click", () => {
    state.engine.toggleOutline();
    renderHudText();
  });
  for (const btn of dom.floorButtons) {
    btn.addEventListener("click", () => {
      state.engine.setFloorFilter(btn.dataset.floor, state.sim.actors);
      renderHudText();
    });
  }
  dom.langBtn.addEventListener("click", () => {
    state.lang = state.lang === "th" ? "en" : "th";
    renderHudText();
    renderMeetTheTeamModal();
  });
  dom.widgetBtn.addEventListener("click", async () => {
    state.widgetMode = await window.officeApi.toggleWidgetMode();
    document.body.classList.toggle("widget-mode", state.widgetMode);
    syncResize();
    renderHudText();
  });
  dom.teamBtn.addEventListener("click", () => {
    renderMeetTheTeamModal();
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

async function bootstrap3DOffice() {
  const initialBundle = await window.officeApi.getInitialState();
  state.roster = initialBundle.roster;
  state.officeStatus = initialBundle.status;
  state.widgetMode = Boolean(initialBundle.widgetMode);

  state.engine = await createThreeOfficeEngine(dom.canvas);
  state.sim = create3DSimulation(state.roster, state.engine.modelRoot);
  sync3DStatus(state.sim, state.officeStatus);

  document.body.classList.toggle("widget-mode", state.widgetMode);
  syncResize();
  wireControls();
  renderHudText();

  window.officeApi.onStatusChanged((nextStatus) => {
    state.officeStatus = nextStatus;
    sync3DStatus(state.sim, nextStatus);
    renderHudText();
  });
  window.officeApi.onWidgetModeChanged((nextWidgetMode) => {
    state.widgetMode = nextWidgetMode;
    document.body.classList.toggle("widget-mode", state.widgetMode);
    syncResize();
    renderHudText();
  });
  requestAnimationFrame(tickFrame);
}

bootstrap3DOffice().catch((bootError) => {
  dom.missionText.textContent = `3D Load Error: ${bootError.message}`;
});
