import {
  captureVideoFrame,
  extractClipboardImageFile,
  prepareImageFile,
  stopCameraStream
} from "./image-helper.js";

const hubState = {
  lang: "th",
  dictionary: {},
  domains: [],
  runtime: { mode: "demo", provider: "gemini", model: "gemini-4-hydrogen" },
  attachedImage: null,
  cameraStream: null
};

function getLabel(keyName, fallbackText = "") {
  return typeof hubState.dictionary[keyName] === "string"
    ? hubState.dictionary[keyName]
    : fallbackText;
}

function showChatError(errorText) {
  const errorBox = document.getElementById("hub-chat-error");
  if (!errorBox) {
    return;
  }
  errorBox.textContent = errorText;
  errorBox.classList.remove("hidden");
}

function hideChatError() {
  document.getElementById("hub-chat-error")?.classList.add("hidden");
}

function appendBubble({ senderRole, metaText, bodyText, imagePreviewUrl = "" }) {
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
  bubbleElement.appendChild(metaElement);

  if (imagePreviewUrl) {
    const imgElement = document.createElement("img");
    imgElement.className = "message-image";
    imgElement.src = imagePreviewUrl;
    imgElement.alt = "Attached photo";
    bubbleElement.appendChild(imgElement);
  }

  const textElement = document.createElement("div");
  textElement.textContent = bodyText;
  bubbleElement.appendChild(textElement);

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

function renderImagePreview() {
  const previewBar = document.getElementById("image-preview-bar");
  const thumbNode = document.getElementById("image-preview-thumb");
  const nameNode = document.getElementById("image-preview-name");
  const sizeNode = document.getElementById("image-preview-size");
  if (!previewBar || !thumbNode || !nameNode || !sizeNode) {
    return;
  }
  if (!hubState.attachedImage) {
    previewBar.classList.add("hidden");
    thumbNode.removeAttribute("src");
    return;
  }
  thumbNode.src = hubState.attachedImage.previewUrl;
  nameNode.textContent = hubState.attachedImage.fileName;
  sizeNode.textContent = `${Math.max(1, Math.round(hubState.attachedImage.byteSize / 1024))} KB`;
  previewBar.classList.remove("hidden");
}

function clearAttachedImage() {
  hubState.attachedImage = null;
  const cameraInput = document.getElementById("hub-camera-input");
  const fileInput = document.getElementById("hub-file-input");
  if (cameraInput) {
    cameraInput.value = "";
  }
  if (fileInput) {
    fileInput.value = "";
  }
  renderImagePreview();
}

function closeCameraModal() {
  stopCameraStream(hubState.cameraStream);
  hubState.cameraStream = null;
  const videoNode = document.getElementById("camera-video");
  if (videoNode) {
    videoNode.srcObject = null;
  }
  document.getElementById("camera-panel")?.classList.add("hidden");
}

async function openCameraOrFallback() {
  const cameraPanel = document.getElementById("camera-panel");
  const videoNode = document.getElementById("camera-video");
  const cameraInput = document.getElementById("hub-camera-input");
  if (!navigator.mediaDevices?.getUserMedia || !cameraPanel || !videoNode) {
    cameraInput?.click();
    return;
  }

  try {
    const mediaStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "environment" },
      audio: false
    });
    hubState.cameraStream = mediaStream;
    videoNode.srcObject = mediaStream;
    cameraPanel.classList.remove("hidden");
    hideChatError();
  } catch (cameraError) {
    console.warn("Falling back to file capture input:", cameraError);
    cameraInput?.click();
  }
}

async function attachSelectedFile(fileObject) {
  if (!fileObject) {
    return;
  }
  try {
    hubState.attachedImage = await prepareImageFile(fileObject);
    hideChatError();
    renderImagePreview();
  } catch (imageError) {
    showChatError(imageError.message || getLabel("errorImage", "Unsupported image file."));
  }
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

function buildAuthHeaders(extraHeaders = {}) {
  const tokenInput = document.getElementById("hub-access-token");
  const activeToken = String(tokenInput?.value || sessionStorage.getItem("nongton_hub_token") || "").trim();
  if (!activeToken) {
    return { ...extraHeaders };
  }
  return { ...extraHeaders, "x-hub-token": activeToken };
}

function createContextRow(nameText, metaText) {
  const rowElement = document.createElement("li");
  rowElement.className = "context-row";

  const nameSpan = document.createElement("span");
  nameSpan.className = "context-name";
  nameSpan.textContent = nameText;

  const metaSpan = document.createElement("span");
  metaSpan.className = "context-meta";
  metaSpan.textContent = metaText;

  rowElement.append(nameSpan, metaSpan);
  return rowElement;
}

function renderContextList(overview) {
  const listElement = document.getElementById("context-status-list");
  if (!listElement || !overview) {
    return;
  }
  listElement.innerHTML = "";
  listElement.appendChild(
    createContextRow("AGENTS.md", `${overview.agentsBytes} / ${overview.agentsLimit} B`)
  );

  for (const fileEntry of overview.contextFiles || []) {
    const statusText = fileEntry.exists ? `${fileEntry.bytes} B` : "MISSING";
    listElement.appendChild(createContextRow(fileEntry.name, statusText));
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

function syncAccessTokenVisibility() {
  const tokenGroup = document.getElementById("access-token-group");
  const tokenInput = document.getElementById("hub-access-token");
  if (!tokenGroup) {
    return;
  }
  const requiresAuth = Boolean(hubState.runtime.authRequired);
  tokenGroup.classList.toggle("hidden", !requiresAuth);
  if (requiresAuth && tokenInput && !tokenInput.value) {
    tokenInput.value = sessionStorage.getItem("nongton_hub_token") || "";
  }
}

async function refreshContextOverview() {
  const contextResponse = await fetch("/api/context", { headers: buildAuthHeaders() });
  if (contextResponse.ok) {
    const contextBody = await contextResponse.json();
    hubState.domains = contextBody.overview?.domains || [];
    renderContextList(contextBody.overview);
  }
}

async function loadServerBootstrap() {
  const healthResponse = await fetch("/api/health");
  if (healthResponse.ok) {
    hubState.runtime = await healthResponse.json();
    syncAccessTokenVisibility();
  }
  await refreshContextOverview();
}

async function sendChatRequest({ promptText, domainId, depthLevel, modelPreference, imageAttachment }) {
  const requestBody = {
    message: promptText,
    domainId,
    depthLevel,
    modelPreference,
    langCode: hubState.lang
  };
  if (imageAttachment) {
    requestBody.image = {
      base64: imageAttachment.base64,
      mimeType: imageAttachment.mimeType
    };
  }
  const httpResponse = await fetch("/api/chat", {
    method: "POST",
    headers: buildAuthHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(requestBody)
  });
  const chatBody = await httpResponse.json();
  if (httpResponse.status === 401) {
    document.getElementById("hub-access-token")?.focus();
    throw new Error(getLabel("errorUnauthorized", chatBody.errorMessage || "Access token required."));
  }
  if (!httpResponse.ok || !chatBody.ok) {
    throw new Error(chatBody.errorMessage || "Request failed");
  }
  return chatBody;
}

async function submitChatPrompt(eventObject) {
  eventObject.preventDefault();
  const inputElement = document.getElementById("hub-chat-input");
  const domainSelect = document.getElementById("hub-domain-select");
  const depthSelect = document.getElementById("hub-depth-select");
  const modelSelect = document.getElementById("hub-model-select");
  const sendBtn = document.getElementById("hub-send-btn");
  if (!inputElement || !domainSelect || !depthSelect || !sendBtn) {
    return;
  }

  const promptText = inputElement.value.trim();
  const pendingImage = hubState.attachedImage;
  if (promptText.length < 2 && !pendingImage) {
    showChatError(getLabel("errorEmpty", "Please enter at least 2 characters or attach an image."));
    inputElement.focus();
    return;
  }

  hideChatError();
  appendBubble({
    senderRole: "user",
    metaText: getLabel("userLabel", "nongton"),
    bodyText: promptText || getLabel("imageAutoAnalyzeLabel", "(Image attached)"),
    imagePreviewUrl: pendingImage ? pendingImage.previewUrl : ""
  });
  inputElement.value = "";
  clearAttachedImage();
  sendBtn.disabled = true;
  sendBtn.textContent = getLabel("sendingBtn", "Processing...");

  try {
    const chatBody = await sendChatRequest({
      promptText,
      domainId: domainSelect.value,
      depthLevel: depthSelect.value,
      modelPreference: modelSelect ? modelSelect.value : "auto",
      imageAttachment: pendingImage
    });
    const displayModel = chatBody.modelLabel || chatBody.model;
    appendBubble({
      senderRole: "agent",
      metaText: `Nongton (${chatBody.mode} | ${displayModel})`,
      bodyText: chatBody.reply
    });
  } catch (requestError) {
    showChatError(requestError.message || getLabel("errorNetwork", "Network error."));
  } finally {
    sendBtn.disabled = false;
    sendBtn.textContent = getLabel("sendBtn", "Send Prompt");
  }
}

function bindMediaControls() {
  const cameraInput = document.getElementById("hub-camera-input");
  const fileInput = document.getElementById("hub-file-input");
  const videoNode = document.getElementById("camera-video");

  document.getElementById("camera-open-btn")?.addEventListener("click", openCameraOrFallback);
  document.getElementById("image-upload-btn")?.addEventListener("click", () => fileInput?.click());
  document.getElementById("image-remove-btn")?.addEventListener("click", clearAttachedImage);
  document.getElementById("camera-close-btn")?.addEventListener("click", closeCameraModal);

  document.getElementById("camera-capture-btn")?.addEventListener("click", () => {
    if (videoNode) {
      hubState.attachedImage = captureVideoFrame(videoNode);
      renderImagePreview();
      closeCameraModal();
    }
  });

  cameraInput?.addEventListener("change", () => attachSelectedFile(cameraInput.files?.[0]));
  fileInput?.addEventListener("change", () => attachSelectedFile(fileInput.files?.[0]));
  document.getElementById("hub-chat-input")?.addEventListener("paste", (pasteEvent) => {
    const pastedFile = extractClipboardImageFile(pasteEvent);
    if (pastedFile) {
      attachSelectedFile(pastedFile);
    }
  });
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

  document.getElementById("hub-access-token")?.addEventListener("change", (eventObject) => {
    const tokenValue = String(eventObject.target.value || "").trim();
    if (tokenValue) {
      sessionStorage.setItem("nongton_hub_token", tokenValue);
    } else {
      sessionStorage.removeItem("nongton_hub_token");
    }
    void refreshContextOverview();
  });

  document.getElementById("hub-chat-form")?.addEventListener("submit", submitChatPrompt);
  document.getElementById("clear-chat-btn")?.addEventListener("click", resetTimelineWithWelcome);
  bindMediaControls();
  bindQuickPromptButtons();

  await loadServerBootstrap();
  await loadLanguage("th");
  resetTimelineWithWelcome();
}

initDashboard();
