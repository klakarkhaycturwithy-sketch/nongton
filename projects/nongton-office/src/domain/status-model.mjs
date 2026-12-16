export const TEAM_STATES = Object.freeze(["idle", "working", "reviewing", "done", "blocked"]);
export const MAX_TASK_LENGTH = 80;
export const MAX_MISSION_LENGTH = 120;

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

function normalizeTeamEntry(rawEntry) {
  if (!rawEntry || typeof rawEntry !== "object") {
    return { state: "idle", task: "" };
  }
  const state = TEAM_STATES.includes(rawEntry.state) ? rawEntry.state : "idle";
  return { state, task: clipText(rawEntry.task, MAX_TASK_LENGTH) };
}

export function createEmptyStatus(teamIds) {
  const teams = {};
  for (const teamId of teamIds) {
    teams[teamId] = { state: "idle", task: "" };
  }
  return { version: 1, updatedAt: new Date(0).toISOString(), mission: "", teams };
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
  baseStatus.updatedAt = typeof rawStatus.updatedAt === "string" ? rawStatus.updatedAt : baseStatus.updatedAt;
  return baseStatus;
}

export function applyTeamUpdate(currentStatus, teamUpdate, teamIds) {
  const { teamId, state, task, mission } = teamUpdate;
  if (!teamIds.includes(teamId)) {
    throw new OfficeStatusError(`Unknown team "${teamId}". Valid teams: ${teamIds.join(", ")}`);
  }
  if (!TEAM_STATES.includes(state)) {
    throw new OfficeStatusError(`Unknown state "${state}". Valid states: ${TEAM_STATES.join(", ")}`);
  }
  const nextStatus = normalizeOfficeStatus(currentStatus, teamIds);
  nextStatus.teams[teamId] = { state, task: clipText(task, MAX_TASK_LENGTH) };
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
    const before = previousStatus.teams[teamId] || { state: "idle", task: "" };
    const after = nextStatus.teams[teamId];
    return before.state !== after.state || before.task !== after.task;
  });
}

export function countActiveTeams(officeStatus) {
  return Object.values(officeStatus.teams).filter((teamEntry) => teamEntry.state !== "idle").length;
}
