import { getCopy } from "../i18n/translations.mjs";

const STATE_COLORS = Object.freeze({
  working: "#2563EB",
  reviewing: "#D97706",
  done: "#16A34A",
  blocked: "#DC2626",
  idle: "#64748B"
});

function createEl(tagName, className, textValue = "") {
  const element = document.createElement(tagName);
  if (className) {
    element.className = className;
  }
  if (textValue) {
    element.textContent = textValue;
  }
  return element;
}

function findSupervisorPool(agentRegistry, headId) {
  const supervisors = agentRegistry?.supervisors || [];
  const matched = supervisors.find((sup) => sup.id === headId);
  return matched?.specialists || [];
}

function buildDeptRow(dept, headMember, teamEntry, isFocused, lang, onSelectDept) {
  const rowBtn = createEl("button", isFocused ? "org-dept-btn active" : "org-dept-btn");
  rowBtn.type = "button";
  const dot = createEl("span", "org-state-dot");
  dot.style.backgroundColor = STATE_COLORS[teamEntry.state] || STATE_COLORS.idle;
  const infoWrap = createEl("div", "org-dept-info");
  const titleEl = createEl("span", "org-dept-name", lang === "en" ? dept.nameEn : dept.nameTh);
  const headName = headMember ? (lang === "en" ? headMember.nameEn : headMember.nameTh) : dept.headId;
  const subEl = createEl("span", "org-dept-sub", `Head: ${headName} · ${(dept.crew || []).length} crew`);
  infoWrap.append(titleEl, subEl);

  const activeCrewCount = (teamEntry.activeCrew || []).length;
  const badgeLabel = teamEntry.state === "idle" ? getCopy(lang).orgStandby : `${activeCrewCount || (dept.crew || []).length}`;
  const badge = createEl("span", teamEntry.state === "idle" ? "org-badge idle" : "org-badge live", badgeLabel);
  rowBtn.append(dot, infoWrap, badge);
  rowBtn.addEventListener("click", () => onSelectDept(dept));
  return rowBtn;
}

function buildCrewCard(crewMember, activeSlot, lang, onSelectActor) {
  const card = createEl("button", activeSlot ? "org-crew-card active" : "org-crew-card");
  card.type = "button";
  const topRow = createEl("div", "org-crew-top");
  const swatch = createEl("span", "org-mini-swatch", (lang === "en" ? crewMember.nameEn : crewMember.nameTh).slice(0, 2));
  swatch.style.backgroundColor = crewMember.look?.shirt || "#1D4ED8";
  const nameWrap = createEl("div", "org-crew-meta");
  nameWrap.append(
    createEl("strong", "", lang === "en" ? crewMember.nameEn : crewMember.nameTh),
    createEl("span", "", lang === "en" ? crewMember.roleEn : crewMember.roleTh)
  );
  const statusDot = createEl("span", "org-state-dot");
  statusDot.style.backgroundColor = STATE_COLORS[activeSlot?.state || "idle"] || STATE_COLORS.idle;
  topRow.append(swatch, nameWrap, statusDot);
  card.appendChild(topRow);

  const skillsWrap = createEl("div", "org-skill-row");
  for (const skillLabel of crewMember.skills || []) {
    skillsWrap.appendChild(createEl("span", "org-skill-tag", skillLabel));
  }
  card.appendChild(skillsWrap);

  if (activeSlot?.realAgent) {
    card.appendChild(createEl("div", "org-proxy-tag", `AI: ${activeSlot.realAgent}`));
  }
  if (activeSlot?.task) {
    card.appendChild(createEl("div", "org-crew-task", activeSlot.task));
  }
  card.addEventListener("click", () => onSelectActor(crewMember.id));
  return card;
}

function buildBackendPoolSection(dept, specialists, lang) {
  const copy = getCopy(lang);
  const details = createEl("details", "org-pool-drawer");
  details.appendChild(createEl("summary", "org-pool-summary", `${copy.orgBackendPool} (${specialists.length})`));
  const poolList = createEl("div", "org-pool-list");
  if (specialists.length === 0) {
    poolList.appendChild(createEl("p", "org-empty-note", copy.orgNoRegistry));
  } else {
    const crewMap = new Map((dept.crew || []).map((crewEntry) => [crewEntry.id, crewEntry]));
    for (const spec of specialists) {
      const slotCrew = crewMap.get(spec.visualSlotId);
      const slotName = slotCrew ? (lang === "en" ? slotCrew.nameEn : slotCrew.nameTh) : spec.visualSlotId || "-";
      const row = createEl("div", "org-pool-row");
      row.append(
        createEl("span", "org-pool-id", spec.id),
        createEl("span", "org-pool-slot", `${copy.orgMappedTo}: ${slotName}`)
      );
      poolList.appendChild(row);
    }
  }
  details.appendChild(poolList);
  return details;
}

export function renderOrgPanel(container, context) {
  const { roster, officeStatus, agentRegistry, focusedDeptId, lang, onSelectDept, onSelectActor } = context;
  const copy = getCopy(lang);
  container.replaceChildren();

  const header = createEl("div", "org-panel-header");
  header.appendChild(createEl("h2", "", copy.orgPanelTitle));
  container.appendChild(header);

  const allBtn = createEl("button", !focusedDeptId ? "org-all-btn active" : "org-all-btn", copy.orgAllTeams);
  allBtn.type = "button";
  allBtn.addEventListener("click", () => onSelectDept(null));
  container.appendChild(allBtn);

  const deptList = createEl("div", "org-dept-list");
  const headMap = new Map((roster.members || []).map((member) => [member.id, member]));
  for (const dept of roster.departments || []) {
    const teamEntry = officeStatus?.teams?.[dept.headId] || { state: "idle", task: "", activeCrew: [] };
    deptList.appendChild(
      buildDeptRow(dept, headMap.get(dept.headId), teamEntry, focusedDeptId === dept.id, lang, onSelectDept)
    );
  }
  container.appendChild(deptList);

  const activeDept = (roster.departments || []).find((dept) => dept.id === focusedDeptId);
  if (!activeDept) {
    return;
  }

  const detailBox = createEl("section", "org-detail-box");
  const headMember = headMap.get(activeDept.headId);
  const teamEntry = officeStatus?.teams?.[activeDept.headId] || { state: "idle", task: "", activeCrew: [] };
  if (headMember) {
    detailBox.appendChild(createEl("h3", "org-section-title", copy.orgHeadLabel));
    const headBtn = createEl("button", "org-head-card");
    headBtn.type = "button";
    const headSwatch = createEl("span", "org-mini-swatch", (lang === "en" ? headMember.nameEn : headMember.nameTh).slice(0, 2));
    headSwatch.style.backgroundColor = headMember.look?.shirt || "#1D4ED8";
    const headText = createEl("div", "org-crew-meta");
    headText.append(
      createEl("strong", "", `${lang === "en" ? headMember.nameEn : headMember.nameTh} — ${headMember.role}`),
      createEl("span", "", teamEntry.task || copy.states[teamEntry.state] || copy.orgStandby)
    );
    headBtn.append(headSwatch, headText);
    headBtn.addEventListener("click", () => onSelectActor(headMember.id));
    detailBox.appendChild(headBtn);
  }

  detailBox.appendChild(createEl("h3", "org-section-title", `${copy.orgCrewLabel} (${(activeDept.crew || []).length})`));
  const activeCrewMap = new Map((teamEntry.activeCrew || []).map((slot) => [slot.slotId, slot]));
  const crewList = createEl("div", "org-crew-list");
  for (const crewMember of activeDept.crew || []) {
    crewList.appendChild(buildCrewCard(crewMember, activeCrewMap.get(crewMember.id), lang, onSelectActor));
  }
  detailBox.appendChild(crewList);
  detailBox.appendChild(buildBackendPoolSection(activeDept, findSupervisorPool(agentRegistry, activeDept.headId), lang));
  container.appendChild(detailBox);
}

export function renderGroupedTeamModal(teamGrid, roster, agentRegistry, lang) {
  const copy = getCopy(lang);
  teamGrid.replaceChildren();

  const hqLead = (roster.members || []).find((member) => member.id === "office-lead");
  const hqSection = createEl("section", "modal-dept-block");
  hqSection.appendChild(createEl("h3", "modal-dept-title", copy.hqTitle));
  const hqRow = createEl("div", "modal-crew-strip");
  if (hqLead) {
    const leadChip = createEl("div", "modal-person-chip");
    leadChip.append(
      createEl("strong", "", lang === "en" ? hqLead.nameEn : hqLead.nameTh),
      createEl("span", "", `${hqLead.role} (/st-orchestrator)`)
    );
    hqRow.appendChild(leadChip);
  }
  if (roster.mascot) {
    const mascotChip = createEl("div", "modal-person-chip");
    mascotChip.append(
      createEl("strong", "", lang === "en" ? roster.mascot.nameEn : roster.mascot.nameTh),
      createEl("span", "", copy.mascotTag)
    );
    hqRow.appendChild(mascotChip);
  }
  hqSection.appendChild(hqRow);
  teamGrid.appendChild(hqSection);

  const headMap = new Map((roster.members || []).map((member) => [member.id, member]));
  for (const dept of roster.departments || []) {
    const headMember = headMap.get(dept.headId);
    const poolCount = findSupervisorPool(agentRegistry, dept.headId).length;
    const block = createEl("section", "modal-dept-block");
    const headName = headMember ? (lang === "en" ? headMember.nameEn : headMember.nameTh) : dept.headId;
    const titleText = `${lang === "en" ? dept.nameEn : dept.nameTh} · Head: ${headName} · Pool: ${poolCount || 8}+ AI`;
    block.appendChild(createEl("h3", "modal-dept-title", titleText));
    const strip = createEl("div", "modal-crew-strip");
    for (const crewMember of dept.crew || []) {
      const chip = createEl("div", "modal-person-chip");
      const dot = createEl("span", "org-state-dot");
      dot.style.backgroundColor = crewMember.look?.shirt || "#1D4ED8";
      const chipMeta = createEl("div", "modal-chip-meta");
      chipMeta.append(
        createEl("strong", "", lang === "en" ? crewMember.nameEn : crewMember.nameTh),
        createEl("span", "", lang === "en" ? crewMember.roleEn : crewMember.roleTh)
      );
      chip.append(dot, chipMeta);
      strip.appendChild(chip);
    }
    block.appendChild(strip);
    teamGrid.appendChild(block);
  }
}
