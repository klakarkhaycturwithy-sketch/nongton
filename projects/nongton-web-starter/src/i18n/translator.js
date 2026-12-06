const SUPPORTED_LANGUAGES = ["th", "en"];

export function isSupportedLanguage(langCode) {
  return SUPPORTED_LANGUAGES.includes(langCode);
}

export function resolveTranslation(dictionary, keyPath, fallbackText = "") {
  if (!dictionary || typeof keyPath !== "string") {
    return fallbackText;
  }
  const keySegments = keyPath.split(".");
  let currentNode = dictionary;
  for (const segment of keySegments) {
    if (currentNode && typeof currentNode === "object" && segment in currentNode) {
      currentNode = currentNode[segment];
    } else {
      return fallbackText;
    }
  }
  return typeof currentNode === "string" ? currentNode : fallbackText;
}

export function applyTranslations(rootElement, dictionary, langCode) {
  if (!rootElement || !dictionary) {
    return;
  }
  const activeDoc = rootElement.ownerDocument || document;
  if (activeDoc && activeDoc.documentElement && isSupportedLanguage(langCode)) {
    activeDoc.documentElement.lang = langCode;
  }

  for (const textNode of rootElement.querySelectorAll("[data-i18n]")) {
    const keyPath = textNode.getAttribute("data-i18n");
    const translated = resolveTranslation(dictionary, keyPath, textNode.textContent);
    textNode.textContent = translated;
  }

  for (const inputNode of rootElement.querySelectorAll("[data-i18n-placeholder]")) {
    const keyPath = inputNode.getAttribute("data-i18n-placeholder");
    const translated = resolveTranslation(dictionary, keyPath, inputNode.getAttribute("placeholder") || "");
    inputNode.setAttribute("placeholder", translated);
  }

  for (const ariaNode of rootElement.querySelectorAll("[data-i18n-aria-label]")) {
    const keyPath = ariaNode.getAttribute("data-i18n-aria-label");
    const translated = resolveTranslation(dictionary, keyPath, ariaNode.getAttribute("aria-label") || "");
    ariaNode.setAttribute("aria-label", translated);
  }

  const pageTitle = resolveTranslation(dictionary, "meta.title", "");
  if (pageTitle && activeDoc) {
    activeDoc.title = pageTitle;
  }
}

export async function loadDictionary(langCode) {
  const safeLang = isSupportedLanguage(langCode) ? langCode : "th";
  const httpResponse = await fetch(`./src/i18n/${safeLang}.json`);
  if (!httpResponse.ok) {
    throw new Error(`Failed to load translation dictionary (${safeLang}): HTTP ${httpResponse.status}`);
  }
  return httpResponse.json();
}
