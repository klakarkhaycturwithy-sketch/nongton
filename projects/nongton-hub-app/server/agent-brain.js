import { DOMAIN_DEFINITIONS, readDomainExcerpt } from "./context-reader.js";
import { generateProviderReply } from "./ai-provider.js";
import { ALLOWED_MODELS, resolveModelChoice } from "./model-router.js";

const ALLOWED_DEPTHS = new Set(["light", "normal", "strict"]);
const ALLOWED_LANGS = new Set(["th", "en"]);
const ALLOWED_MODEL_PREFS = new Set(["auto", ...ALLOWED_MODELS]);
const MAX_MESSAGE_LENGTH = 4000;

export function validateChatInput(rawInput) {
  const messageText = String(rawInput?.message || "").trim();
  if (messageText.length < 2) {
    return { ok: false, errorCode: "MESSAGE_TOO_SHORT", errorMessage: "Message must be at least 2 characters." };
  }
  if (messageText.length > MAX_MESSAGE_LENGTH) {
    return { ok: false, errorCode: "MESSAGE_TOO_LONG", errorMessage: "Message exceeds 4,000 characters." };
  }

  const requestedDomain = String(rawInput?.domainId || "web-design-development").trim();
  const domainExists = DOMAIN_DEFINITIONS.some((entry) => entry.id === requestedDomain);
  const domainId = domainExists ? requestedDomain : "web-design-development";

  const requestedDepth = String(rawInput?.depthLevel || "normal").trim();
  const depthLevel = ALLOWED_DEPTHS.has(requestedDepth) ? requestedDepth : "normal";

  const requestedLang = String(rawInput?.langCode || "th").trim();
  const langCode = ALLOWED_LANGS.has(requestedLang) ? requestedLang : "th";

  const requestedModelPref = String(rawInput?.modelPreference || "auto").trim().toLowerCase();
  const modelPreference = ALLOWED_MODEL_PREFS.has(requestedModelPref) ? requestedModelPref : "auto";

  return {
    ok: true,
    validated: {
      messageText,
      domainId,
      depthLevel,
      langCode,
      modelPreference
    }
  };
}

export function buildSystemInstruction({ domain, depthLevel, langCode, domainExcerpt }) {
  const languageDirective =
    langCode === "en"
      ? "Reply clearly in English without emojis in body text."
      : "Reply clearly in friendly Thai without emojis in body text; keep code and identifiers in English.";

  return [
    "You are Nongton, the Personal Assistant AI Agent & Multi-Domain Expert Hub for nongton.",
    `Active Domain Specialist: ${domain.titleEn} (${domain.fileName}).`,
    `Verification Depth: ${depthLevel}. Always separate verified facts from uncertainties with Claim Ledger labels.`,
    languageDirective,
    domainExcerpt ? `Domain Pack Excerpt:\n${domainExcerpt}` : ""
  ]
    .filter(Boolean)
    .join("\n\n");
}

export async function processAgentMessage(
  { workspaceRoot, runtimeConfig, chatInput },
  fetchImpl = globalThis.fetch
) {
  const validation = validateChatInput(chatInput);
  if (!validation.ok) {
    return {
      ok: false,
      statusCode: 400,
      errorCode: validation.errorCode,
      errorMessage: validation.errorMessage
    };
  }

  const { messageText, domainId, depthLevel, langCode, modelPreference } = validation.validated;
  const { domain, excerpt } = readDomainExcerpt(workspaceRoot, domainId);
  const modelDecision = resolveModelChoice({
    modelPreference,
    domainId: domain.id,
    depthLevel,
    promptText: messageText
  });
  const systemInstruction = buildSystemInstruction({
    domain,
    depthLevel,
    langCode,
    domainExcerpt: excerpt
  });

  const providerOutcome = await generateProviderReply(
    {
      runtimeConfig,
      systemInstruction,
      userMessage: messageText,
      domain,
      depthLevel,
      langCode,
      domainExcerpt: excerpt,
      modelDecision
    },
    fetchImpl
  );

  return {
    ok: true,
    statusCode: 200,
    mode: providerOutcome.mode,
    provider: providerOutcome.provider,
    model: providerOutcome.model,
    modelLabel: providerOutcome.modelLabel,
    thinkingLevel: providerOutcome.thinkingLevel,
    selectionMode: modelDecision.selectionMode,
    routingReason: modelDecision.reasonCode,
    domainId: domain.id,
    depthLevel,
    reply: providerOutcome.reply,
    timestamp: new Date().toISOString()
  };
}
