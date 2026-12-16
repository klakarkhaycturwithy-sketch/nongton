import { STAGE_WIDTH, STAGE_HEIGHT } from "./tower-map.mjs";
import { createTowerSimulation, syncTowerStatus, stepTowerSimulation } from "./tower-simulation.mjs";
import { createAmbientFxState, drawAmbientFxLayer } from "./ambient-fx.mjs";
import {
  loadTowerAssets,
  createCameraState,
  setCameraPreset,
  stepCamera,
  computeCameraTransform,
  screenToStage,
  drawTowerSprite,
  drawTowerMascot
} from "./tower-renderer.mjs";
import { getCopy } from "../i18n/translations.mjs";
import { countActiveTeams } from "../domain/status-model.mjs";

const state = {
  lang: "th",
  widgetMode: false,
  showLabels: true,
  selectedId: null,
  roster: null,
  assets: null,
  sim: null,
  fx: createAmbientFxState(),
  camera: createCameraState(),
  officeStatus: null,
  lastTime: performance.now(),
  elapsedSec: 0,
  dragging: false,
  dragOrigin: { x: 0, y: 0, cx: 0.5, cy: 0.5 }
};

const dom = {
  canvas: document.getElementById("office-canvas"),
  stageWrap: document.querySelector(".canvas-stage"),
  missionText: document.getElementById("mission-text"),
  activeBadge: document.getElementById("active-badge"),
  inspectorCard: document.getElementById("inspector-card"),
  teamModal: document.getElementById("team-modal"),
  teamGrid: document.getElementById("team-grid"),
  floorButtons: Array.from(document.querySelectorAll(".floor-btn")),
  widgetBtn: document.getElementById("btn-widget"),
  langBtn: document.getElementById("btn-lang"),
  teamBtn: document.getElementById("btn-team"),
  demoBtn: document.getElementById("btn-demo"),
  resetBtn: document.getElementById("btn-reset"),
  labelsBtn: document.getElementById("btn-labels"),
  closeModalBtn: document.getElementById("btn-close-modal")
};

function syncCanvasResolution() {
  const rect = dom.stageWrap.getBoundingClientRect();
  const targetW = Math.max(320, Math.round(rect.width));
  const targetH = Math.max(200, Math.round(rect.height));
  if (dom.canvas.width !== targetW || dom.canvas.height !== targetH) {
    dom.canvas.width = targetW;
    dom.canvas.height = targetH;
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
  for (const btn of dom.floorButtons) {
    btn.classList.toggle("active", btn.dataset.floor === state.camera.preset);
  }
  renderInspectorCard();
}

function renderInspectorCard() {
  const copy = getCopy(state.lang);
  dom.inspectorCard.replaceChildren();
  if (!state.selectedId || !state.sim) {
    const hint = document.createElement("span");
    hint.className = "inspector-hint";
    hint.textContent = copy.clickHint;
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

function pickCharacterAtCanvas(event) {
  if (!state.sim) {
    return;
  }
  const rect = dom.canvas.getBoundingClientRect();
  const stagePt = screenToStage(event.clientX - rect.left, event.clientY - rect.top, state.camera, dom.canvas.width, dom.canvas.height);
  let closestId = null;
  let minDistance = 0.055;
  for (const actor of state.sim.actors) {
    const dist = Math.hypot(stagePt.x - actor.x, stagePt.y - (actor.y - 0.02));
    if (dist < minDistance) {
      minDistance = dist;
      closestId = actor.id;
    }
  }
  state.selectedId = closestId;
  renderInspectorCard();
}

function drawFrame(now) {
  const deltaSeconds = Math.min(0.05, Math.max(0.001, (now - state.lastTime) / 1000));
  state.lastTime = now;
  state.elapsedSec += deltaSeconds;

  syncCanvasResolution();
  if (state.sim && state.assets) {
    stepTowerSimulation(state.sim, deltaSeconds);
    stepCamera(state.camera, deltaSeconds);

    const ctx = dom.canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#CFC8BA";
    ctx.fillRect(0, 0, dom.canvas.width, dom.canvas.height);

    const { scale, offsetX, offsetY } = computeCameraTransform(state.camera, dom.canvas.width, dom.canvas.height);
    ctx.save();
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    ctx.drawImage(state.assets.staticLayer, 0, 0, STAGE_WIDTH, STAGE_HEIGHT);

    const activeFloors = new Set(state.sim.actors.filter((actor) => actor.state !== "idle").map((actor) => actor.floor));
    drawAmbientFxLayer(ctx, state.fx, state.elapsedSec, activeFloors);

    const drawList = [
      ...state.sim.actors.map((actor) => ({
        y: actor.y,
        draw: () => drawTowerSprite(ctx, state.assets.sheets[actor.id], actor, state.lang, actor.id === state.selectedId, state.showLabels)
      })),
      {
        y: state.sim.mascot.y,
        draw: () => drawTowerMascot(ctx, state.assets.sheets.mascot, state.sim.mascot, state.lang, state.showLabels)
      }
    ];
    drawList.sort((first, second) => first.y - second.y);
    for (const itemNode of drawList) {
      itemNode.draw();
    }
    ctx.restore();
  }
  requestAnimationFrame(drawFrame);
}

function wireCameraPanAndZoom() {
  dom.canvas.addEventListener("wheel", (wheelEvent) => {
    wheelEvent.preventDefault();
    const factor = wheelEvent.deltaY < 0 ? 1.15 : 0.87;
    state.camera.targetZoom = Math.min(3.2, Math.max(0.95, state.camera.targetZoom * factor));
  }, { passive: false });

  dom.canvas.addEventListener("mousedown", (downEvent) => {
    state.dragging = true;
    state.dragOrigin = {
      x: downEvent.clientX,
      y: downEvent.clientY,
      cx: state.camera.targetCenterX,
      cy: state.camera.targetCenterY
    };
  });

  window.addEventListener("mousemove", (moveEvent) => {
    if (!state.dragging) {
      return;
    }
    const { scale } = computeCameraTransform(state.camera, dom.canvas.width, dom.canvas.height);
    const dx = (moveEvent.clientX - state.dragOrigin.x) / (STAGE_WIDTH * scale);
    const dy = (moveEvent.clientY - state.dragOrigin.y) / (STAGE_HEIGHT * scale);
    state.camera.targetCenterX = Math.min(0.85, Math.max(0.15, state.dragOrigin.cx - dx));
    state.camera.targetCenterY = Math.min(0.92, Math.max(0.08, state.dragOrigin.cy - dy));
  });

  window.addEventListener("mouseup", () => {
    state.dragging = false;
  });
}

function wireControls() {
  dom.canvas.addEventListener("click", pickCharacterAtCanvas);
  wireCameraPanAndZoom();

  for (const btn of dom.floorButtons) {
    btn.addEventListener("click", () => {
      setCameraPreset(state.camera, btn.dataset.floor);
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

async function bootstrapOffice() {
  const initialBundle = await window.officeApi.getInitialState();
  state.roster = initialBundle.roster;
  state.officeStatus = initialBundle.status;
  state.widgetMode = Boolean(initialBundle.widgetMode);
  state.sim = createTowerSimulation(state.roster);
  syncTowerStatus(state.sim, state.officeStatus);
  state.assets = await loadTowerAssets(state.roster);

  document.body.classList.toggle("widget-mode", state.widgetMode);
  wireControls();
  renderHudText();

  window.officeApi.onStatusChanged((nextStatus) => {
    state.officeStatus = nextStatus;
    syncTowerStatus(state.sim, nextStatus);
    renderHudText();
  });
  window.officeApi.onWidgetModeChanged((nextWidgetMode) => {
    state.widgetMode = nextWidgetMode;
    document.body.classList.toggle("widget-mode", state.widgetMode);
    renderHudText();
  });
  requestAnimationFrame(drawFrame);
}

bootstrapOffice();
