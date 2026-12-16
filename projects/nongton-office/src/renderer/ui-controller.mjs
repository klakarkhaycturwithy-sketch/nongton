import { gridToScreen, computeDepthKey } from "./iso-math.mjs";
import { drawOfficeBackdrop, listDeskRenderables } from "./office-renderer.mjs";
import { drawAgentSprite, drawMascotSprite } from "./character-sprites.mjs";
import { createSimulation, syncSimulationStatus, stepSimulation } from "./agent-simulation.mjs";
import { getCopy } from "../i18n/translations.mjs";
import { countActiveTeams } from "../domain/status-model.mjs";

const state = {
  lang: "th",
  widgetMode: false,
  showLabels: true,
  selectedId: null,
  roster: null,
  sim: null,
  officeStatus: null,
  tick: 0,
  lastTime: performance.now()
};

const dom = {
  canvas: document.getElementById("office-canvas"),
  missionText: document.getElementById("mission-text"),
  activeBadge: document.getElementById("active-badge"),
  inspectorCard: document.getElementById("inspector-card"),
  teamModal: document.getElementById("team-modal"),
  teamGrid: document.getElementById("team-grid"),
  widgetBtn: document.getElementById("btn-widget"),
  langBtn: document.getElementById("btn-lang"),
  teamBtn: document.getElementById("btn-team"),
  demoBtn: document.getElementById("btn-demo"),
  resetBtn: document.getElementById("btn-reset"),
  labelsBtn: document.getElementById("btn-labels"),
  closeModalBtn: document.getElementById("btn-close-modal")
};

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
  detail.textContent = actor.task ? `[${stateLabel}] ${actor.task}` : `[${stateLabel}] (${actor.member.agent})`;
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
  const bounds = dom.canvas.getBoundingClientRect();
  const scaleX = dom.canvas.width / bounds.width;
  const scaleY = dom.canvas.height / bounds.height;
  const clickX = (event.clientX - bounds.left) * scaleX;
  const clickY = (event.clientY - bounds.top) * scaleY;
  let closestId = null;
  let minDistance = 32;
  for (const actor of state.sim.actors) {
    const screenPt = gridToScreen(actor.x, actor.y);
    const dist = Math.hypot(clickX - screenPt.x, clickY - (screenPt.y - 16));
    if (dist < minDistance) {
      minDistance = dist;
      closestId = actor.id;
    }
  }
  state.selectedId = closestId;
  renderInspectorCard();
}

function drawFrame(now) {
  const deltaSeconds = (now - state.lastTime) / 1000;
  state.lastTime = now;
  state.tick += 1;

  if (state.sim) {
    stepSimulation(state.sim, deltaSeconds);
    const ctx = dom.canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    const activeSlots = new Set(
      state.sim.actors
        .filter((actor) => actor.motion === "seated" && actor.state !== "idle")
        .map((actor) => String(actor.member.deskSlot))
    );
    drawOfficeBackdrop(ctx, activeSlots.size, state.tick);

    const renderQueue = [
      ...listDeskRenderables(activeSlots, state.tick),
      ...state.sim.actors.map((actor) => ({
        depth: computeDepthKey(actor.x, actor.y, 12),
        draw: (canvasCtx) => drawAgentSprite(canvasCtx, actor, state.lang, state.tick, actor.id === state.selectedId, state.showLabels)
      })),
      {
        depth: computeDepthKey(state.sim.mascot.x, state.sim.mascot.y, 10),
        draw: (canvasCtx) => drawMascotSprite(canvasCtx, state.sim.mascot, state.lang, state.tick, state.showLabels)
      }
    ];
    renderQueue.sort((first, second) => first.depth - second.depth);
    for (const renderable of renderQueue) {
      renderable.draw(ctx);
    }
  }
  requestAnimationFrame(drawFrame);
}

function wireControls() {
  dom.canvas.addEventListener("click", pickCharacterAtCanvas);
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
  state.sim = createSimulation(state.roster);
  syncSimulationStatus(state.sim, state.officeStatus);

  document.body.classList.toggle("widget-mode", state.widgetMode);
  wireControls();
  renderHudText();

  window.officeApi.onStatusChanged((nextStatus) => {
    state.officeStatus = nextStatus;
    syncSimulationStatus(state.sim, nextStatus);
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
