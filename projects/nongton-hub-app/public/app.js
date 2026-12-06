const hubState = {
  lang: "th",
  dictionary: {},
  domains: [],
  runtime: { mode: "demo", provider: "gemini", model: "gemini-4-hydrogen" }
};

function getLabel(keyName, fallbackText = "") {
  return typeof hubState.dictionary[keyName] === "string"
    ? hubState.dictionary[keyName]
    : fallbackText;
}

function appendBubble({ senderRole, metaText, bodyText }) {
  const timeline = document.getElementById("chat-messages");
  if (!timeline) {
    return;
  }
  const bubbleElement = document.createElement("article");
  bubbleElement.className =
    senderRole === "user" ? "message-bubble message-user" : "message-bubble message-agent";

  const metaElement = document.createElement("div");
  metaElement.className = "message-meta";
  metaElement.textContent = metaText;

  const textElement = document.createElement("div");
  textElement.textContent = bodyText;

  bubbleElement.append(metaElement, textElement);
  timeline.appendChild(bubbleElement);
  timeline.scrollTop = timeline.scrollHeight;
}

function resetTimelineWithWelcome() {
  const timeline = document.getElementById("chat-messages");
  if (!timeline) {
    return;
  }
  timeline.innerHTML = "";
  appendBubble({
    senderRole: "agent",
    metaText: getLabel("welcomeMeta", "Nongton"),
    bodyText: getLabel("welcomeBody", "Ready to help.")
  });
}

function renderDomainDropdown() {
  const domainSelect = document.getElementById("hub-domain-select");
  if (!domainSelect) {
    return;
  }
  const currentSelection = domainSelect.value || "web-design-development";
  domainSelect.innerHTML = "";
  for (const domainEntry of hubState.domains) {
    const optionElement = document.createElement("option");
    optionElement.value = domainEntry.id;
    optionElement.textContent = hubState.lang === "en" ? domainEntry.titleEn : domainEntry.titleTh;
    domainSelect.appendChild(optionElement);
  }
  domainSelect.value = currentSelection;
}

function renderContextList(overview) {
  const listElement = document.getElementById("context-status-list");
  if (!listElement || !overview) {
    return;
  }
  listElement.innerHTML = "";
  const agentsRow = document.createElement("li");
  agentsRow.className = "context-row";
  agentsRow.innerHTML = `<span class="context-name">AGENTS.md</span><span class="context-meta">${overview.agentsBytes} / ${overview.agentsLimit} B</span>`;
  listElement.appendChild(agentsRow);

  for (const fileEntry of overview.contextFiles || []) {
    const rowElement = document.createElement("li");
    rowElement.className = "context-row";
    const statusText = fileEntry.exists ? `${fileEntry.bytes} B` : "MISSING";
    rowElement.innerHTML = `<span class="context-name">${fileEntry.name}</span><span class="context-meta">${statusText}</span>`;
    listElement.appendChild(rowElement);
  }
}

function renderRuntimeBadge() {
  const badgeElement = document.getElementById("runtime-mode-badge");
  const modelLabel = document.getElementById("active-model-label");
  if (badgeElement) {
    const isLive = hubState.runtime.mode === "live";
    badgeElement.className = isLive ? "mode-badge mode-badge-live" : "mode-badge";
    badgeElement.textContent = isLive
      ? `${getLabel("modeLive", "Live API")} (${hubState.runtime.provider})`
      : `${getLabel("modeDemo", "Demo / Offline")}`;
  }
  if (modelLabel) {
    modelLabel.textContent = `${hubState.runtime.provider} / High Only (Neon & Hydrogen)`;
  }
}

function applyDashboardText() {
  document.documentElement.lang = hubState.lang;
  document.title = getLabel("title", document.title);

  for (const nodeElement of document.querySelectorAll("[data-i18n]")) {
    const keyName = nodeElement.getAttribute("data-i18n");
    nodeElement.textContent = getLabel(keyName, nodeElement.textContent);
  }
  for (const inputElement of document.querySelectorAll("[data-i18n-placeholder]")) {
    const keyName = inputElement.getAttribute("data-i18n-placeholder");
    inputElement.setAttribute("placeholder", getLabel(keyName, inputElement.placeholder));
  }
  for (const langBtn of document.querySelectorAll("[data-lang-choice]")) {
    const isCurrent = langBtn.getAttribute("data-lang-choice") === hubState.lang;
    langBtn.setAttribute("aria-pressed", isCurrent ? "true" : "false");
  }
  renderDomainDropdown();
  renderRuntimeBadge();
}

async function loadLanguage(langCode) {
  const safeLang = langCode === "en" ? "en" : "th";
  const httpResponse = await fetch(`./i18n/${safeLang}.json`);
  if (!httpResponse.ok) {
    throw new Error(`Unable to load i18n/${safeLang}.json`);
  }
  hubState.dictionary = await httpResponse.json();
  hubState.lang = safeLang;
  applyDashboardText();
}

async function loadServerBootstrap() {
  const [healthResponse, contextResponse] = await Promise.all([
    fetch("/api/health"),
    fetch("/api/context")
  ]);
  if (healthResponse.ok) {
    hubState.runtime = await healthResponse.json();
  }
  if (contextResponse.ok) {
    const contextBody = await contextResponse.json();
    hubState.domains = contextBody.overview?.domains || [];
    renderContextList(contextBody.overview);
  }
}

async function submitChatPrompt(eventObject) {
  eventObject.preventDefault();
  const inputElement = document.getElementById("hub-chat-input");
  const domainSelect = document.getElementById("hub-domain-select");
  const depthSelect = document.getElementById("hub-depth-select");
  const modelSelect = document.getElementById("hub-model-select");
  const errorBox = document.getElementById("hub-chat-error");
  const sendBtn = document.getElementById("hub-send-btn");
  if (!inputElement || !domainSelect || !depthSelect || !errorBox || !sendBtn) {
    return;
  }

  const promptText = inputElement.value.trim();
  if (promptText.length < 2) {
    errorBox.textContent = getLabel("errorEmpty", "Please enter at least 2 characters.");
    errorBox.classList.remove("hidden");
    inputElement.focus();
    return;
  }

  errorBox.classList.add("hidden");
  appendBubble({
    senderRole: "user",
    metaText: getLabel("userLabel", "nongton"),
    bodyText: promptText
  });
  inputElement.value = "";
  sendBtn.disabled = true;
  sendBtn.textContent = getLabel("sendingBtn", "Processing...");

  try {
    const httpResponse = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: promptText,
        domainId: domainSelect.value,
        depthLevel: depthSelect.value,
        modelPreference: modelSelect ? modelSelect.value : "auto",
        langCode: hubState.lang
      })
    });
    const chatBody = await httpResponse.json();
    if (!httpResponse.ok || !chatBody.ok) {
      throw new Error(chatBody.errorMessage || "Request failed");
    }
    const displayModel = chatBody.modelLabel || chatBody.model;
    appendBubble({
      senderRole: "agent",
      metaText: `Nongton (${chatBody.mode} | ${displayModel})`,
      bodyText: chatBody.reply
    });
  } catch (requestError) {
    errorBox.textContent = requestError.message || getLabel("errorNetwork", "Network error.");
    errorBox.classList.remove("hidden");
  } finally {
    sendBtn.disabled = false;
    sendBtn.textContent = getLabel("sendBtn", "Send Prompt");
  }
}

function bindQuickPromptButtons() {
  const domainSelect = document.getElementById("hub-domain-select");
  const inputElement = document.getElementById("hub-chat-input");
  for (const chipBtn of document.querySelectorAll("[data-quick-prompt]")) {
    chipBtn.addEventListener("click", () => {
      if (domainSelect) {
        domainSelect.value = chipBtn.getAttribute("data-quick-prompt");
      }
      if (inputElement) {
        inputElement.value = chipBtn.textContent.trim();
        inputElement.focus();
      }
    });
  }
}

async function initDashboard() {
  for (const langBtn of document.querySelectorAll("[data-lang-choice]")) {
    langBtn.addEventListener("click", async () => {
      try {
        await loadLanguage(langBtn.getAttribute("data-lang-choice"));
      } catch (langError) {
        console.warn("Language switch error:", langError);
      }
    });
  }

  document.getElementById("hub-chat-form")?.addEventListener("submit", submitChatPrompt);
  document.getElementById("clear-chat-btn")?.addEventListener("click", resetTimelineWithWelcome);
  bindQuickPromptButtons();

  await loadServerBootstrap();
  await loadLanguage("th");
  resetTimelineWithWelcome();
}

initDashboard();
