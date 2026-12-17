function buildMissionCard(mission, isEn, onFocusZone) {
  const card = document.createElement("article");
  card.className = "cmd-history-card";
  const heading = document.createElement("div");
  heading.className = "cmd-history-head";
  const title = document.createElement("strong");
  title.textContent = mission.prompt;
  const badge = document.createElement("span");
  badge.className = "cmd-zone-tag";
  badge.textContent = `${mission.primaryTeamId} · ${mission.focusZone}`;
  heading.append(title, badge);

  const meta = document.createElement("p");
  meta.className = "cmd-history-meta";
  const optsSummary = (mission.selectedOptions || []).slice(0, 2).join(" / ");
  meta.textContent = mission.customAnswer
    ? `${optsSummary ? `${optsSummary} · ` : ""}${mission.customAnswer}`
    : optsSummary || mission.intent;

  const actions = document.createElement("div");
  actions.className = "cmd-history-actions";
  const focusBtn = document.createElement("button");
  focusBtn.type = "button";
  focusBtn.className = "hud-btn hud-btn-ghost";
  focusBtn.textContent = isEn ? "Focus Team" : "โฟกัสทีมนี้";
  focusBtn.addEventListener("click", () => onFocusZone(mission.focusZone));

  const copyBtn = document.createElement("button");
  copyBtn.type = "button";
  copyBtn.className = "hud-btn";
  copyBtn.textContent = isEn ? "Copy for Antigravity" : "คัดลอกส่ง Antigravity";
  copyBtn.addEventListener("click", async () => {
    await navigator.clipboard.writeText(mission.antigravityPrompt || `/st-orchestrator ${mission.prompt}`);
    copyBtn.textContent = isEn ? "Copied!" : "คัดลอกแล้ว!";
    setTimeout(() => {
      copyBtn.textContent = isEn ? "Copy for Antigravity" : "คัดลอกส่ง Antigravity";
    }, 1600);
  });
  actions.append(focusBtn, copyBtn);
  card.append(heading, meta, actions);
  return card;
}

function renderMissionHistoryList(container, missions, langCode, onFocusZone) {
  const isEn = langCode === "en";
  container.replaceChildren();
  if (missions.length === 0) {
    const emptyNote = document.createElement("p");
    emptyNote.className = "cmd-empty";
    emptyNote.textContent = isEn
      ? "No missions yet. Type a command above to mobilize your AI team."
      : "ยังไม่มีประวัติคำสั่ง พิมพ์คำสั่งด้านบนเพื่อให้ทีม AI เริ่มทำงานได้เลย";
    container.appendChild(emptyNote);
    return;
  }
  for (const mission of missions) {
    container.appendChild(buildMissionCard(mission, isEn, onFocusZone));
  }
}

function populateQuestionDialog(elements, questionDoc, langCode) {
  const isEn = langCode === "en";
  elements.questionTitle.textContent = isEn
    ? (questionDoc.titleEn || questionDoc.titleTh || "Team Question")
    : (questionDoc.titleTh || questionDoc.titleEn || "คำถามจากทีม AI");
  elements.questionPrompt.textContent = isEn
    ? (questionDoc.questionEn || questionDoc.questionTh || "")
    : (questionDoc.questionTh || questionDoc.questionEn || "");
  elements.questionBadge.textContent = questionDoc.primaryTeamId
    ? `${questionDoc.primaryTeamId} · ${questionDoc.focusZone || "all"}`
    : "st-orchestrator";

  elements.optionsList.replaceChildren();
  const options = isEn
    ? (questionDoc.optionsEn || questionDoc.optionsTh || [])
    : (questionDoc.optionsTh || questionDoc.optionsEn || []);
  options.forEach((optionLabel, idx) => {
    const labelEl = document.createElement("label");
    labelEl.className = "q-option-card";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.value = optionLabel;
    checkbox.checked = idx === 0;
    const textSpan = document.createElement("span");
    textSpan.textContent = optionLabel;
    labelEl.append(checkbox, textSpan);
    elements.optionsList.appendChild(labelEl);
  });
  elements.customInput.value = "";
  elements.customInput.placeholder = isEn
    ? "Type your own custom answer or extra notes (optional)..."
    : "พิมพ์คำตอบของตัวเองหรือรายละเอียดเพิ่มเติมได้ตรงนี้...";
  elements.questionModal.classList.remove("hidden");
}

function readDialogResponse(elements) {
  const selectedOptions = Array.from(elements.optionsList.querySelectorAll("input[type='checkbox']:checked"))
    .map((inputEl) => inputEl.value);
  return { selectedOptions, customAnswer: elements.customInput.value.trim() };
}

export function createCommandCenterController(elements, callbacks) {
  const ctrlState = { activeQuestion: null, lang: "th", missions: [] };

  const openQuestionModal = (questionDoc) => {
    ctrlState.activeQuestion = questionDoc;
    populateQuestionDialog(elements, questionDoc, ctrlState.lang);
  };
  const closeQuestionModal = () => {
    ctrlState.activeQuestion = null;
    elements.questionModal.classList.add("hidden");
  };
  const submitPrompt = async (rawPrompt) => {
    const cleanPrompt = String(rawPrompt || "").trim();
    if (!cleanPrompt) {
      return;
    }
    elements.statusNote.textContent = ctrlState.lang === "en" ? "Analyzing matched AI squad..." : "กำลังวิเคราะห์ทีมที่ตรงสายงาน...";
    const questionDoc = await callbacks.onPrepareCommand(cleanPrompt);
    elements.statusNote.textContent = "";
    openQuestionModal(questionDoc);
  };
  const confirmModal = async () => {
    if (!ctrlState.activeQuestion) {
      return;
    }
    const snapshot = ctrlState.activeQuestion;
    const response = readDialogResponse(elements);
    closeQuestionModal();
    if (snapshot.source === "external-question") {
      await callbacks.onSubmitExternalAnswer({ questionId: snapshot.questionId, ...response });
      return;
    }
    elements.promptInput.value = "";
    const outcome = await callbacks.onExecuteCommand({ prompt: snapshot.prompt, ...response });
    if (outcome?.missionRecord) {
      ctrlState.missions = [outcome.missionRecord, ...ctrlState.missions].slice(0, 8);
      renderMissionHistoryList(elements.historyList, ctrlState.missions, ctrlState.lang, callbacks.onFocusZone);
      elements.statusNote.textContent = ctrlState.lang === "en"
        ? `Dispatched to ${outcome.missionRecord.primaryTeamId}!`
        : `ส่งงานให้ทีม ${outcome.missionRecord.primaryTeamId} แล้ว (กล้องกำลังโฟกัสอัตโนมัติ)`;
    }
  };

  elements.sendBtn.addEventListener("click", () => submitPrompt(elements.promptInput.value));
  elements.promptInput.addEventListener("keydown", (keyEvent) => {
    if (keyEvent.key === "Enter" && !keyEvent.shiftKey) {
      keyEvent.preventDefault();
      submitPrompt(elements.promptInput.value);
    }
  });
  elements.closeDrawerBtn.addEventListener("click", () => elements.drawer.classList.add("hidden"));
  elements.cancelQuestionBtn.addEventListener("click", closeQuestionModal);
  elements.confirmQuestionBtn.addEventListener("click", confirmModal);
  for (const chipBtn of elements.presetChips) {
    chipBtn.addEventListener("click", () => {
      elements.promptInput.value = chipBtn.dataset.prompt || "";
      elements.promptInput.focus();
    });
  }

  return {
    toggleDrawer: (forceState) => {
      const shouldOpen = typeof forceState === "boolean" ? forceState : elements.drawer.classList.contains("hidden");
      elements.drawer.classList.toggle("hidden", !shouldOpen);
      if (shouldOpen) {
        elements.promptInput.focus();
      }
    },
    setLanguage: (langCode) => {
      ctrlState.lang = langCode === "en" ? "en" : "th";
      renderMissionHistoryList(elements.historyList, ctrlState.missions, ctrlState.lang, callbacks.onFocusZone);
      if (ctrlState.activeQuestion) {
        populateQuestionDialog(elements, ctrlState.activeQuestion, ctrlState.lang);
      }
    },
    setRecentMissions: (missionList) => {
      ctrlState.missions = Array.isArray(missionList) ? missionList : [];
      renderMissionHistoryList(elements.historyList, ctrlState.missions, ctrlState.lang, callbacks.onFocusZone);
    },
    openQuestionModal
  };
}
