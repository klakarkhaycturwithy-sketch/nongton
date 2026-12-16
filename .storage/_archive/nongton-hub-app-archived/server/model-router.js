export const MODEL_NEON = "gemini-4-neon";
export const MODEL_HYDROGEN = "gemini-4-hydrogen";
export const ENFORCED_THINKING_LEVEL = "high";
export const ALLOWED_MODELS = [MODEL_NEON, MODEL_HYDROGEN];

const NEON_DOMAINS = new Set(["web-design-development", "web-and-software"]);
const COMPLEX_PROMPT_THRESHOLD = 280;

const MODEL_LABELS = {
  [MODEL_NEON]: "Gemini 4 Neon (High)",
  [MODEL_HYDROGEN]: "Gemini 4 Hydrogen (High)"
};

function buildDecision(modelId, selectionMode, reasonCode) {
  return {
    model: modelId,
    label: MODEL_LABELS[modelId],
    thinkingLevel: ENFORCED_THINKING_LEVEL,
    selectionMode,
    reasonCode
  };
}

export function resolveModelChoice({
  modelPreference = "auto",
  domainId = "web-design-development",
  depthLevel = "normal",
  promptText = ""
}) {
  const normalizedPref = String(modelPreference || "auto").trim().toLowerCase();

  if (normalizedPref === MODEL_NEON) {
    return buildDecision(MODEL_NEON, "manual", "manual-neon");
  }
  if (normalizedPref === MODEL_HYDROGEN) {
    return buildDecision(MODEL_HYDROGEN, "manual", "manual-hydrogen");
  }

  if (depthLevel === "strict") {
    return buildDecision(MODEL_NEON, "auto", "strict-verification");
  }
  if (NEON_DOMAINS.has(domainId)) {
    return buildDecision(MODEL_NEON, "auto", "complex-architecture-domain");
  }
  if (String(promptText || "").trim().length >= COMPLEX_PROMPT_THRESHOLD) {
    return buildDecision(MODEL_NEON, "auto", "long-complex-prompt");
  }

  return buildDecision(MODEL_HYDROGEN, "auto", "fast-high-quality-default");
}
