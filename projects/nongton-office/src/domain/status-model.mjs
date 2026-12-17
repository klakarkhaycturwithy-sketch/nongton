export const TEAM_STATES = Object.freeze(["idle", "working", "reviewing", "done", "blocked"]);
export const MAX_TASK_LENGTH = 80;
export const MAX_MISSION_LENGTH = 120;
export const MAX_ACTIVE_CREW_PER_TEAM = 4;

export class OfficeStatusError extends Error {
  constructor(message) {
    super(message);
    this.name = "OfficeStatusError";
  }
}

function clipText(rawText, maxLength) {
  if (typeof rawText !== "string") {
    return "";
  }
  const trimmedText = rawText.replace(/\s+/g, " ").trim();
  return trimmedText.length > maxLength ? `${trimmedText.slice(0, maxLength - 1)}…` : trimmedText;
}

function normalizeCrewEntry(rawCrew) {
  if (!rawCrew || typeof rawCrew !== "object" || typeof rawCrew.slotId !== "string") {
    return null;
  }
  const slotId = clipText(rawCrew.slotId, 48);
  if (!slotId) {
    return null;
  }
  const state = TEAM_STATES.includes(rawCrew.state) ? rawCrew.state : "working";
  return {
    slotId,
    realAgent: clipText(rawCrew.realAgent || "", 64),
    state,
    task: clipText(rawCrew.task || "", MAX_TASK_LENGTH)
  };
}

function normalizeCrewList(rawCrewList) {
  if (!Array.isArray(rawCrewList)) {
    return [];
  }
  const seenSlots = new Set();
  const normalized = [];
  for (const rawCrew of rawCrewList) {
    const entry = normalizeCrewEntry(rawCrew);
    if (!entry || seenSlots.has(entry.slotId)) {
      continue;
    }
    seenSlots.add(entry.slotId);
    normalized.push(entry);
    if (normalized.length >= MAX_ACTIVE_CREW_PER_TEAM) {
      break;
    }
  }
  return normalized;
}

function normalizeTeamEntry(rawEntry) {
  if (!rawEntry || typeof rawEntry !== "object") {
    return { state: "idle", task: "", activeCrew: [] };
  }
  const state = TEAM_STATES.includes(rawEntry.state) ? rawEntry.state : "idle";
  const activeCrew = state === "idle" ? [] : normalizeCrewList(rawEntry.activeCrew);
  return { state, task: clipText(rawEntry.task, MAX_TASK_LENGTH), activeCrew };
}

export function createEmptyStatus(teamIds) {
  const teams = {};
  for (const teamId of teamIds) {
    teams[teamId] = { state: "idle", task: "", activeCrew: [] };
  }
  return {
    version: 2,
    updatedAt: new Date(0).toISOString(),
    mission: "",
    phase: "idle",
    primaryTeamId: "",
    focusZone: "all",
    teams
  };
}

export function normalizeOfficeStatus(rawStatus, teamIds) {
  const baseStatus = createEmptyStatus(teamIds);
  if (!rawStatus || typeof rawStatus !== "object") {
    return baseStatus;
  }
  const rawTeams = rawStatus.teams && typeof rawStatus.teams === "object" ? rawStatus.teams : {};
  for (const teamId of teamIds) {
    baseStatus.teams[teamId] = normalizeTeamEntry(rawTeams[teamId]);
  }
  baseStatus.mission = clipText(rawStatus.mission, MAX_MISSION_LENGTH);
  baseStatus.phase = clipText(rawStatus.phase || "", 24) || (countActiveTeams(baseStatus) > 0 ? "working" : "idle");
  baseStatus.primaryTeamId = teamIds.includes(rawStatus.primaryTeamId) ? rawStatus.primaryTeamId : "";
  baseStatus.focusZone = clipText(rawStatus.focusZone || "", 24) || "all";
  baseStatus.updatedAt = typeof rawStatus.updatedAt === "string" ? rawStatus.updatedAt : baseStatus.updatedAt;
  return baseStatus;
}

export function applyTeamUpdate(currentStatus, teamUpdate, teamIds) {
  const { teamId, state, task, mission, activeCrew } = teamUpdate;
  if (!teamIds.includes(teamId)) {
    throw new OfficeStatusError(`Unknown team "${teamId}". Valid teams: ${teamIds.join(", ")}`);
  }
  if (!TEAM_STATES.includes(state)) {
    throw new OfficeStatusError(`Unknown state "${state}". Valid states: ${TEAM_STATES.join(", ")}`);
  }
  const nextStatus = normalizeOfficeStatus(currentStatus, teamIds);
  const existingCrew = nextStatus.teams[teamId]?.activeCrew || [];
  const resolvedCrew = state === "idle"
    ? []
    : Array.isArray(activeCrew)
      ? normalizeCrewList(activeCrew)
      : existingCrew;
  nextStatus.teams[teamId] = { state, task: clipText(task, MAX_TASK_LENGTH), activeCrew: resolvedCrew };
  if (typeof mission === "string") {
    nextStatus.mission = clipText(mission, MAX_MISSION_LENGTH);
  }
  nextStatus.updatedAt = new Date().toISOString();
  return nextStatus;
}

export function applyCrewUpdate(currentStatus, crewUpdate, teamIds) {
  const { teamId, slotId, realAgent = "", state = "working", task = "", mission } = crewUpdate;
  if (!teamIds.includes(teamId)) {
    throw new OfficeStatusError(`Unknown team "${teamId}". Valid teams: ${teamIds.join(", ")}`);
  }
  if (!TEAM_STATES.includes(state)) {
    throw new OfficeStatusError(`Unknown state "${state}". Valid states: ${TEAM_STATES.join(", ")}`);
  }
  const nextStatus = normalizeOfficeStatus(currentStatus, teamIds);
  const teamEntry = nextStatus.teams[teamId];
  const filteredCrew = (teamEntry.activeCrew || []).filter((member) => member.slotId !== slotId);
  if (state !== "idle") {
    const normalizedCrew = normalizeCrewEntry({ slotId, realAgent, state, task });
    if (normalizedCrew) {
      filteredCrew.push(normalizedCrew);
    }
    if (teamEntry.state === "idle") {
      teamEntry.state = "working";
    }
  }
  teamEntry.activeCrew = filteredCrew.slice(0, MAX_ACTIVE_CREW_PER_TEAM);
  if (typeof mission === "string") {
    nextStatus.mission = clipText(mission, MAX_MISSION_LENGTH);
  }
  nextStatus.updatedAt = new Date().toISOString();
  return nextStatus;
}

export function resetAllTeams(teamIds, mission = "") {
  const resetStatus = createEmptyStatus(teamIds);
  resetStatus.mission = clipText(mission, MAX_MISSION_LENGTH);
  resetStatus.updatedAt = new Date().toISOString();
  return resetStatus;
}

export function listChangedTeams(previousStatus, nextStatus) {
  const teamIds = Object.keys(nextStatus.teams);
  return teamIds.filter((teamId) => {
    const before = previousStatus.teams[teamId] || { state: "idle", task: "", activeCrew: [] };
    const after = nextStatus.teams[teamId];
    return (
      before.state !== after.state
      || before.task !== after.task
      || JSON.stringify(before.activeCrew || []) !== JSON.stringify(after.activeCrew || [])
    );
  });
}

export function countActiveTeams(officeStatus) {
  return Object.values(officeStatus.teams).filter((teamEntry) => teamEntry.state !== "idle").length;
}

export function countActiveCrew(officeStatus) {
  return Object.values(officeStatus.teams).reduce(
    (runningTotal, teamEntry) => runningTotal + (Array.isArray(teamEntry.activeCrew) ? teamEntry.activeCrew.length : 0),
    0
  );
}

export function shouldScheduleAutoIdle(officeStatus) {
  const activeEntries = Object.values(officeStatus?.teams || {}).filter((teamEntry) => teamEntry.state !== "idle");
  if (activeEntries.length === 0) {
    return false;
  }
  return activeEntries.every((teamEntry) => teamEntry.state === "done");
}

export function shouldShowDoneBanner(previousStatus, nextStatus) {
  if (!nextStatus || !shouldScheduleAutoIdle(nextStatus)) {
    return false;
  }
  if (!previousStatus) {
    return true;
  }
  return nextStatus.updatedAt !== previousStatus.updatedAt || !shouldScheduleAutoIdle(previousStatus);
}

export function resolveAutoFocusZone(previousStatus, nextStatus, validZones) {
  if (!nextStatus || nextStatus.updatedAt === previousStatus?.updatedAt) {
    return null;
  }
  const nextActive = countActiveTeams(nextStatus);
  const prevActive = previousStatus ? countActiveTeams(previousStatus) : 0;
  if (nextActive === 0 && prevActive > 0) {
    return "all";
  }
  if (nextStatus.phase === "done") {
    return "all";
  }
  if (nextStatus.focusZone && validZones.includes(nextStatus.focusZone) && nextStatus.focusZone !== "all") {
    return nextStatus.focusZone;
  }
  return null;
}
