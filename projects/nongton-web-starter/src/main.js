import { DOMAIN_CATALOG, filterDomains, findDomainById } from "./features/domains-data.js";
import { buildNongtonCommand, copyTextSafely } from "./features/command-builder.js";
import { bindStatesDemo } from "./features/ui-states-demo.js";
import {
  applyTranslations,
  isSupportedLanguage,
  loadDictionary,
  resolveTranslation
} from "./i18n/translator.js";

const STORAGE_KEY = "nongton-web-starter-lang";

const uiState = {
  lang: "th",
  dictionary: null,
  activeCategory: "all",
  searchQuery: "",
  lastCommand: ""
};

function getText(keyPath, fallbackText = "") {
  return resolveTranslation(uiState.dictionary, keyPath, fallbackText);
}

function readSavedLanguage() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return isSupportedLanguage(saved) ? saved : "th";
  } catch (storageError) {
    console.warn("Unable to read saved language:", storageError);
    return "th";
  }
}

function persistLanguage(langCode) {
  try {
    window.localStorage.setItem(STORAGE_KEY, langCode);
  } catch (storageError) {
    console.warn("Unable to save language preference:", storageError);
  }
}

function populateDomainSelect(selectElement) {
  const previousValue = selectElement.value || DOMAIN_CATALOG[0].id;
  selectElement.innerHTML = "";
  for (const domainEntry of DOMAIN_CATALOG) {
    const optionElement = document.createElement("option");
    optionElement.value = domainEntry.id;
    optionElement.textContent = uiState.lang === "en" ? domainEntry.titleEn : domainEntry.titleTh;
    selectElement.appendChild(optionElement);
  }
  selectElement.value = previousValue;
}

function createDomainCard(domainEntry, onSelectDomain) {
  const cardArticle = document.createElement("article");
  cardArticle.className = "domain-card";

  const contentWrap = document.createElement("div");
  const tagSpan = document.createElement("span");
  tagSpan.className = "domain-tag";
  tagSpan.textContent = uiState.lang === "en" ? domainEntry.tagEn : domainEntry.tagTh;

  const heading = document.createElement("h3");
  heading.className = "domain-title";
  heading.textContent = uiState.lang === "en" ? domainEntry.titleEn : domainEntry.titleTh;

  const descParagraph = document.createElement("p");
  descParagraph.className = "domain-desc";
  descParagraph.textContent = uiState.lang === "en" ? domainEntry.descEn : domainEntry.descTh;

  const fileParagraph = document.createElement("p");
  fileParagraph.className = "domain-file";
  fileParagraph.textContent = domainEntry.filePath;

  contentWrap.append(tagSpan, heading, descParagraph, fileParagraph);

  const actionBtn = document.createElement("button");
  actionBtn.type = "button";
  actionBtn.className = "btn btn-secondary btn-compact";
  actionBtn.textContent = getText("domains.useInBuilder", "Use in Builder");
  actionBtn.addEventListener("click", () => onSelectDomain(domainEntry.id));

  cardArticle.append(contentWrap, actionBtn);
  return cardArticle;
}

function renderDomainCatalog(onSelectDomain) {
  const gridElement = document.getElementById("domain-grid");
  const emptyElement = document.getElementById("domain-empty-state");
  if (!gridElement || !emptyElement) {
    return;
  }

  const matchedDomains = filterDomains(
    DOMAIN_CATALOG,
    uiState.activeCategory,
    uiState.searchQuery
  );
  gridElement.innerHTML = "";

  if (matchedDomains.length === 0) {
    emptyElement.classList.remove("hidden");
    return;
  }

  emptyElement.classList.add("hidden");
  for (const domainEntry of matchedDomains) {
    gridElement.appendChild(createDomainCard(domainEntry, onSelectDomain));
  }
}

function syncLanguageButtons() {
  for (const langBtn of document.querySelectorAll("[data-lang-choice]")) {
    const btnLang = langBtn.getAttribute("data-lang-choice");
    langBtn.setAttribute("aria-pressed", btnLang === uiState.lang ? "true" : "false");
  }
}

async function switchLanguage(nextLang) {
  const targetLang = isSupportedLanguage(nextLang) ? nextLang : "th";
  const warningBanner = document.getElementById("runtime-warning");
  try {
    uiState.dictionary = await loadDictionary(targetLang);
    uiState.lang = targetLang;
    persistLanguage(targetLang);
    applyTranslations(document.body, uiState.dictionary, targetLang);
    if (warningBanner) {
      warningBanner.classList.add("hidden");
    }
  } catch (loadError) {
    console.warn("Dictionary load fallback:", loadError);
    if (warningBanner) {
      warningBanner.classList.remove("hidden");
    }
  }

  syncLanguageButtons();
  const domainSelect = document.getElementById("builder-domain");
  if (domainSelect) {
    populateDomainSelect(domainSelect);
  }
  renderDomainCatalog(loadDomainIntoBuilder);
}

function loadDomainIntoBuilder(domainId) {
  const domainSelect = document.getElementById("builder-domain");
  const promptInput = document.getElementById("builder-prompt");
  const matchedDomain = findDomainById(DOMAIN_CATALOG, domainId);
  if (!domainSelect || !promptInput || !matchedDomain) {
    return;
  }
  domainSelect.value = matchedDomain.id;
  promptInput.value =
    uiState.lang === "en" ? matchedDomain.samplePromptEn : matchedDomain.samplePromptTh;
  promptInput.focus();
  document.getElementById("builder-section")?.scrollIntoView({ behavior: "smooth" });
}

function bindCommandBuilder() {
  const formElement = document.getElementById("command-builder-form");
  const domainSelect = document.getElementById("builder-domain");
  const promptInput = document.getElementById("builder-prompt");
  const errorBox = document.getElementById("builder-error");
  const outputPanel = document.getElementById("command-output-panel");
  const outputCode = document.getElementById("command-output-code");
  const copyBtn = document.getElementById("copy-command-btn");
  const copyFeedback = document.getElementById("copy-command-feedback");

  if (!formElement || !domainSelect || !promptInput || !errorBox || !outputPanel || !outputCode) {
    return;
  }

  formElement.addEventListener("submit", (submitEvent) => {
    submitEvent.preventDefault();
    const checkedDepth = formElement.querySelector('input[name="depth"]:checked');
    const depthLevel = checkedDepth ? checkedDepth.value : "normal";
    const built = buildNongtonCommand({
      domainId: domainSelect.value,
      depthLevel,
      promptText: promptInput.value,
      langCode: uiState.lang
    });

    if (!built.ok) {
      errorBox.textContent = getText(built.errorKey, "Please enter at least 3 characters.");
      errorBox.classList.remove("hidden");
      outputPanel.classList.add("hidden");
      promptInput.focus();
      return;
    }

    errorBox.classList.add("hidden");
    uiState.lastCommand = built.commandText;
    outputCode.textContent = built.commandText;
    outputPanel.classList.remove("hidden");
    if (copyFeedback) {
      copyFeedback.classList.add("hidden");
    }
  });

  for (const presetBtn of document.querySelectorAll("[data-preset-domain]")) {
    presetBtn.addEventListener("click", () => {
      loadDomainIntoBuilder(presetBtn.getAttribute("data-preset-domain"));
    });
  }

  if (copyBtn && copyFeedback) {
    copyBtn.addEventListener("click", async () => {
      const outcome = await copyTextSafely(uiState.lastCommand);
      copyFeedback.classList.remove("hidden");
      if (outcome.copied) {
        copyFeedback.className = "alert-box alert-success";
        copyFeedback.textContent = getText("builder.copySuccess", "Copied.");
      } else {
        copyFeedback.className = "alert-box alert-error";
        copyFeedback.textContent = getText("builder.copyFallback", "Copy manually.");
      }
    });
  }
}

function syncCategoryButtons(filterButtons, selectedCategory) {
  for (const buttonElement of filterButtons) {
    const isMatch = buttonElement.getAttribute("data-filter-category") === selectedCategory;
    buttonElement.setAttribute("aria-pressed", isMatch ? "true" : "false");
  }
}

function resetDomainFilters(searchInput, filterButtons) {
  uiState.activeCategory = "all";
  uiState.searchQuery = "";
  if (searchInput) {
    searchInput.value = "";
  }
  syncCategoryButtons(filterButtons, "all");
  renderDomainCatalog(loadDomainIntoBuilder);
}

function bindDomainExplorer() {
  const searchInput = document.getElementById("domain-search-input");
  const resetBtn = document.getElementById("reset-domain-filters");
  const filterButtons = document.querySelectorAll("[data-filter-category]");

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      uiState.searchQuery = searchInput.value;
      renderDomainCatalog(loadDomainIntoBuilder);
    });
  }

  for (const filterBtn of filterButtons) {
    filterBtn.addEventListener("click", () => {
      const nextCategory = filterBtn.getAttribute("data-filter-category") || "all";
      uiState.activeCategory = nextCategory;
      syncCategoryButtons(filterButtons, nextCategory);
      renderDomainCatalog(loadDomainIntoBuilder);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      resetDomainFilters(searchInput, filterButtons);
    });
  }
}

async function initApp() {
  for (const langBtn of document.querySelectorAll("[data-lang-choice]")) {
    langBtn.addEventListener("click", () => {
      switchLanguage(langBtn.getAttribute("data-lang-choice"));
    });
  }

  bindCommandBuilder();
  bindDomainExplorer();
  bindStatesDemo(document.body, getText);

  const initialLang = readSavedLanguage();
  await switchLanguage(initialLang);
}

initApp();
