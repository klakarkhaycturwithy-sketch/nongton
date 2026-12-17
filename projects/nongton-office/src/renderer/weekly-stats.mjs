const DAY_MS = 24 * 60 * 60 * 1000;

function toLocalDateKey(dateObj) {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const day = String(dateObj.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function buildWeeklyTeamStats(entries, nowDate = new Date()) {
  const safeEntries = Array.isArray(entries) ? entries : [];
  const endMidnight = new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate());
  const dailyBuckets = [];
  const bucketMap = new Map();

  for (let offset = 6; offset >= 0; offset -= 1) {
    const dayDate = new Date(endMidnight.getTime() - offset * DAY_MS);
    const dateKey = toLocalDateKey(dayDate);
    const bucket = { dateKey, weekdayIndex: dayDate.getDay(), count: 0 };
    dailyBuckets.push(bucket);
    bucketMap.set(dateKey, bucket);
  }

  let totalMissions = 0;
  let completedMissions = 0;
  const teamCounter = new Map();

  for (const entry of safeEntries) {
    const parsed = new Date(entry?.timestamp || "");
    if (Number.isNaN(parsed.getTime())) {
      continue;
    }
    const bucket = bucketMap.get(toLocalDateKey(parsed));
    if (!bucket) {
      continue;
    }
    totalMissions += 1;
    bucket.count += 1;
    if (entry.phase === "done") {
      completedMissions += 1;
    }
    for (const teamId of entry.teams || []) {
      teamCounter.set(teamId, (teamCounter.get(teamId) || 0) + 1);
    }
  }

  const maxDailyCount = dailyBuckets.reduce((peak, bucket) => Math.max(peak, bucket.count), 1);
  const sortedTeams = [...teamCounter.entries()]
    .sort((left, right) => right[1] - left[1] || left[0].localeCompare(right[0]))
    .slice(0, 6);
  const topTeamCount = sortedTeams[0]?.[1] || 1;
  const teamRankings = sortedTeams.map(([teamId, count]) => ({
    teamId,
    count,
    pct: Math.round((count / topTeamCount) * 100)
  }));

  return {
    totalMissions,
    completedMissions,
    completionRatePct: totalMissions > 0 ? Math.round((completedMissions / totalMissions) * 100) : 0,
    dailyBuckets,
    maxDailyCount,
    teamRankings
  };
}

function buildKpiCard(labelText, valueText) {
  const card = document.createElement("div");
  card.className = "stats-kpi-card";
  const label = document.createElement("span");
  label.className = "stats-kpi-label";
  label.textContent = labelText;
  const metric = document.createElement("strong");
  metric.className = "stats-kpi-value";
  metric.textContent = valueText;
  card.append(label, metric);
  return card;
}

function resolveMemberDisplayName(teamId, roster, lang) {
  const member = roster?.members?.find((entry) => entry.id === teamId);
  if (!member) {
    return teamId;
  }
  return lang === "en" ? member.nameEn : member.nameTh;
}

export function renderWeeklyStatsPanel(container, entries, roster, copy, lang) {
  container.replaceChildren();
  const stats = buildWeeklyTeamStats(entries);
  if (stats.totalMissions === 0) {
    const empty = document.createElement("p");
    empty.className = "log-empty";
    empty.textContent = copy.statsEmpty;
    container.appendChild(empty);
    return;
  }

  const kpiRow = document.createElement("div");
  kpiRow.className = "stats-kpi-grid";
  kpiRow.append(
    buildKpiCard(copy.statsTotalLabel, String(stats.totalMissions)),
    buildKpiCard(copy.statsDoneLabel, String(stats.completedMissions)),
    buildKpiCard(copy.statsRateLabel, `${stats.completionRatePct}%`)
  );

  const chartWrap = document.createElement("div");
  chartWrap.className = "stats-chart";
  for (const bucket of stats.dailyBuckets) {
    const col = document.createElement("div");
    col.className = "stats-bar-col";
    const barTrack = document.createElement("div");
    barTrack.className = "stats-bar-track";
    const barFill = document.createElement("div");
    barFill.className = "stats-bar-fill";
    const heightPct = bucket.count > 0 ? Math.max(12, Math.round((bucket.count / stats.maxDailyCount) * 100)) : 4;
    barFill.style.height = `${heightPct}%`;
    barFill.title = `${bucket.dateKey}: ${bucket.count}`;
    barTrack.appendChild(barFill);
    const dayTag = document.createElement("span");
    dayTag.className = "stats-bar-day";
    dayTag.textContent = copy.weekdaysShort[bucket.weekdayIndex] || "";
    col.append(barTrack, dayTag);
    chartWrap.appendChild(col);
  }

  const rankTitle = document.createElement("div");
  rankTitle.className = "stats-section-title";
  rankTitle.textContent = copy.statsTopTeams;

  const rankList = document.createElement("div");
  rankList.className = "stats-rank-list";
  for (const rank of stats.teamRankings) {
    const row = document.createElement("div");
    row.className = "stats-rank-row";
    const head = document.createElement("div");
    head.className = "stats-rank-head";
    const teamName = document.createElement("span");
    teamName.textContent = resolveMemberDisplayName(rank.teamId, roster, lang);
    const countSpan = document.createElement("strong");
    countSpan.textContent = `${rank.count} ${copy.statsUnit}`;
    head.append(teamName, countSpan);
    const track = document.createElement("div");
    track.className = "stats-rank-track";
    const fill = document.createElement("div");
    fill.className = "stats-rank-fill";
    fill.style.width = `${rank.pct}%`;
    track.appendChild(fill);
    row.append(head, track);
    rankList.appendChild(row);
  }

  container.append(kpiRow, chartWrap, rankTitle, rankList);
}
