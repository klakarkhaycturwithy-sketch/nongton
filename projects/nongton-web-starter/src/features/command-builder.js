import { DOMAIN_CATALOG, findDomainById } from "./domains-data.js";

const VALID_DEPTHS = new Set(["light", "normal", "strict"]);

const DEPTH_LABELS = {
  th: {
    light: "เบา",
    normal: "ปกติ",
    strict: "เข้ม"
  },
  en: {
    light: "light",
    normal: "normal",
    strict: "strict"
  }
};

export function buildNongtonCommand({ domainId, depthLevel, promptText, langCode = "th" }) {
  const cleanedPrompt = String(promptText || "").trim();
  if (cleanedPrompt.length < 3) {
    return {
      ok: false,
      errorKey: "builder.errorTooShort",
      commandText: ""
    };
  }

  const matchedDomain = findDomainById(DOMAIN_CATALOG, domainId) || DOMAIN_CATALOG[0];
  const safeDepth = VALID_DEPTHS.has(depthLevel) ? depthLevel : "normal";
  const safeLang = langCode === "en" ? "en" : "th";
  const depthText = DEPTH_LABELS[safeLang][safeDepth];

  const commandText =
    safeLang === "en"
      ? `/st-orchestrator [Domain: ${matchedDomain.titleEn} | Verification: ${depthText}] ${cleanedPrompt}`
      : `/st-orchestrator [โดเมน: ${matchedDomain.titleTh} | ระดับตรวจ: ${depthText}] ${cleanedPrompt}`;

  return {
    ok: true,
    errorKey: "",
    commandText
  };
}

export async function copyTextSafely(textToCopy) {
  if (!textToCopy) {
    return { copied: false, reason: "empty" };
  }
  if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(textToCopy);
      return { copied: true, reason: "clipboard-api" };
    } catch (clipboardError) {
      return { copied: false, reason: clipboardError.message || "clipboard-blocked" };
    }
  }
  return { copied: false, reason: "clipboard-unavailable" };
}
