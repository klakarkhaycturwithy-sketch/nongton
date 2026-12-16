import { MODEL_HYDROGEN, MODEL_NEON } from "./model-router.js";

const GEMINI_INTERACTIONS_V1_URL = "https://generativelanguage.googleapis.com/v1/interactions";
const GEMINI_INTERACTIONS_V1BETA_URL = "https://generativelanguage.googleapis.com/v1beta/interactions";
const TRANSIENT_STATUS_CODES = new Set([500, 502, 503, 504]);
const FALLBACK_STATUS_CODES = new Set([429, 500, 502, 503, 504]);
const MAX_RETRY_ATTEMPTS = 1;

const FALLBACK_MODELS = [MODEL_HYDROGEN, "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];

const FRIENDLY_MODEL_NAMES = {
  [MODEL_NEON]: "Gemini 4 Neon (High)",
  [MODEL_HYDROGEN]: "Gemini 4 Hydrogen (High)",
  "gemini-3.5-flash-lite": "Gemini 3.5 Flash-Lite (High)",
  "gemini-3.1-flash-lite": "Gemini 3.1 Flash-Lite (High)"
};

function waitMilliseconds(durationMs) {
  if (durationMs <= 0) {
    return Promise.resolve();
  }
  return new Promise((resolve) => setTimeout(resolve, durationMs));
}

function extractPartTexts(contentParts) {
  if (!Array.isArray(contentParts)) {
    return [];
  }
  return contentParts
    .filter((partEntry) => partEntry?.type === "text" && typeof partEntry.text === "string")
    .map((partEntry) => partEntry.text.trim())
    .filter(Boolean);
}

function extractStepTexts(stepsList) {
  if (!Array.isArray(stepsList)) {
    return "";
  }
  return stepsList
    .filter((stepEntry) => stepEntry?.type === "model_output")
    .flatMap((stepEntry) => extractPartTexts(stepEntry.content))
    .join("\n\n")
    .trim();
}

export function extractInteractionText(responseBody) {
  const fromSteps = extractStepTexts(responseBody?.steps);
  if (fromSteps) {
    return fromSteps;
  }
  if (typeof responseBody?.output_text === "string" && responseBody.output_text.trim()) {
    return responseBody.output_text.trim();
  }
  const outputNodes = Array.isArray(responseBody?.outputs) ? responseBody.outputs : [];
  const textChunks = outputNodes
    .filter((nodeEntry) => typeof nodeEntry?.text === "string" && nodeEntry.text.trim())
    .map((nodeEntry) => nodeEntry.text.trim());
  return textChunks.join("\n\n").trim();
}

export function buildDemoReply({
  domain,
  depthLevel,
  userMessage,
  imageAttachment,
  langCode,
  domainExcerpt,
  modelDecision
}) {
  const excerptHeadline = domainExcerpt
    .split(/\r?\n/)
    .find((lineText) => lineText.trim().startsWith("#")) || domain.titleEn;
  const imageLineEn = imageAttachment
    ? `Attached image: ${imageAttachment.mimeType} (${Math.round(imageAttachment.byteSize / 1024)} KB)`
    : "";
  const imageLineTh = imageAttachment
    ? `แนบรูปภาพแล้ว: ${imageAttachment.mimeType} (${Math.round(imageAttachment.byteSize / 1024)} KB)`
    : "";

  if (langCode === "en") {
    return [
      `[ROLE: Lead + ${domain.titleEn}]`,
      `Selected Model: ${modelDecision.label} (${modelDecision.selectionMode}: ${modelDecision.reasonCode})`,
      imageLineEn,
      `Demo/Offline Mode is active because no API key is configured in .env yet.`,
      ``,
      `Received request (${depthLevel} verification): "${userMessage}"`,
      `Loaded domain pack: ${domain.fileName} (${excerptHeadline})`,
      ``,
      `Recommended next step:`,
      `1. Confirm scope via a quick Spec Card (goal, acceptance criteria, out of scope).`,
      `2. Add GEMINI_API_KEY in your local .env file and restart npm run dev to switch to live Gemini High-Only responses.`
    ]
      .filter((lineText) => lineText !== "")
      .join("\n");
  }

  return [
    `[ROLE: หัวหน้า + ${domain.titleTh}]`,
    `โมเดลที่เลือกอัตโนมัติ: ${modelDecision.label} (${modelDecision.selectionMode}: ${modelDecision.reasonCode})`,
    imageLineTh,
    `ตอนนี้ทำงานในโหมด Demo/Offline เนื่องจากยังไม่ได้ใส่ API Key ในไฟล์ .env`,
    ``,
    `ได้รับคำสั่ง (ระดับตรวจสอบ: ${depthLevel}): "${userMessage}"`,
    `โหลดคลังความเชี่ยวชาญแล้ว: ${domain.fileName} (${excerptHeadline})`,
    ``,
    `แนวทางก้าวแรกที่แนะนำ:`,
    `1. สรุปขอบเขตด้วย Spec Card (เป้าหมาย เกณฑ์สำเร็จ และสิ่งที่ไม่รวมในรอบนี้)`,
    `2. เมื่อพร้อมใช้งาน AI จริง ให้คัดลอก .env.example เป็น .env แล้วใส่ GEMINI_API_KEY จากนั้นรีสตาร์ต npm run dev เพื่อสลับเป็นโหมด Live ทันที`
  ]
    .filter((lineText) => lineText !== "")
    .join("\n");
}

function createProviderHttpError(statusCode, errorBody) {
  const providerError = new Error(`Gemini API HTTP ${statusCode}: ${errorBody.slice(0, 220)}`);
  providerError.httpStatus = statusCode;
  return providerError;
}

function buildGeminiInput(userMessage, imageAttachment) {
  if (!imageAttachment) {
    return userMessage;
  }
  return [
    {
      type: "image",
      data: imageAttachment.base64,
      mime_type: imageAttachment.mimeType
    },
    {
      type: "text",
      text: userMessage
    }
  ];
}

async function callGeminiOnce({
  apiKey,
  model,
  thinkingLevel,
  systemInstruction,
  userMessage,
  imageAttachment,
  fetchImpl
}) {
  const endpointUrl = imageAttachment ? GEMINI_INTERACTIONS_V1BETA_URL : GEMINI_INTERACTIONS_V1_URL;
  const httpResponse = await fetchImpl(endpointUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey
    },
    body: JSON.stringify({
      model,
      system_instruction: systemInstruction,
      input: buildGeminiInput(userMessage, imageAttachment),
      generation_config: {
        thinking_level: thinkingLevel
      },
      store: false
    })
  });

  if (!httpResponse.ok) {
    const errorText = await httpResponse.text();
    throw createProviderHttpError(httpResponse.status, errorText);
  }

  const parsedJson = await httpResponse.json();
  const replyText = extractInteractionText(parsedJson);
  if (!replyText) {
    throw new Error("Gemini API returned an empty text response.");
  }
  return replyText;
}

async function callGeminiWithRetry(callParams) {
  const baseDelayMs = Number.isFinite(callParams.retryDelayMs) ? callParams.retryDelayMs : 500;
  let lastError = null;

  for (let attempt = 0; attempt <= MAX_RETRY_ATTEMPTS; attempt += 1) {
    try {
      return await callGeminiOnce(callParams);
    } catch (attemptError) {
      lastError = attemptError;
      const isTransient = TRANSIENT_STATUS_CODES.has(attemptError.httpStatus);
      if (!isTransient || attempt === MAX_RETRY_ATTEMPTS) {
        throw attemptError;
      }
      await waitMilliseconds(baseDelayMs * (attempt + 1));
    }
  }
  throw lastError;
}

function buildModelFallbackOrder(modelDecision) {
  if (modelDecision.selectionMode !== "auto") {
    return [modelDecision.model];
  }
  const ordered = [modelDecision.model];
  for (const fallbackId of FALLBACK_MODELS) {
    if (!ordered.includes(fallbackId)) {
      ordered.push(fallbackId);
    }
  }
  return ordered;
}

async function callLiveGeminiWithFallback(runtimeConfig, modelDecision, baseCallParams) {
  const candidateModels = buildModelFallbackOrder(modelDecision);
  let lastError = null;

  for (let index = 0; index < candidateModels.length; index += 1) {
    const activeModel = candidateModels[index];
    try {
      const liveReply = await callGeminiWithRetry({ ...baseCallParams, model: activeModel });
      const baseLabel = FRIENDLY_MODEL_NAMES[activeModel] || activeModel;
      const isFallback = activeModel !== modelDecision.model;
      return {
        mode: "live",
        provider: runtimeConfig.provider,
        model: activeModel,
        modelLabel: isFallback ? `${baseLabel} — Auto Fallback` : baseLabel,
        thinkingLevel: modelDecision.thinkingLevel,
        reply: liveReply
      };
    } catch (attemptError) {
      lastError = attemptError;
      const canTryNext =
        FALLBACK_STATUS_CODES.has(attemptError.httpStatus) &&
        index < candidateModels.length - 1;
      if (!canTryNext) {
        throw attemptError;
      }
    }
  }
  throw lastError;
}

export async function generateProviderReply(options, fetchImpl = globalThis.fetch) {
  const {
    runtimeConfig,
    systemInstruction,
    userMessage,
    imageAttachment,
    domain,
    depthLevel,
    langCode,
    domainExcerpt,
    modelDecision
  } = options;

  if (!runtimeConfig.hasApiKey) {
    return {
      mode: "demo",
      provider: runtimeConfig.provider,
      model: modelDecision.model,
      modelLabel: modelDecision.label,
      thinkingLevel: modelDecision.thinkingLevel,
      reply: buildDemoReply({
        domain,
        depthLevel,
        userMessage,
        imageAttachment,
        langCode,
        domainExcerpt,
        modelDecision
      })
    };
  }

  if (runtimeConfig.provider !== "gemini") {
    throw new Error(
      `Provider "${runtimeConfig.provider}" is configured, but live adapter is currently enabled for "gemini". Set AI_PROVIDER=gemini in .env.`
    );
  }

  return callLiveGeminiWithFallback(runtimeConfig, modelDecision, {
    apiKey: runtimeConfig.apiKey,
    model: modelDecision.model,
    thinkingLevel: modelDecision.thinkingLevel,
    systemInstruction,
    userMessage,
    imageAttachment,
    fetchImpl,
    retryDelayMs: runtimeConfig.retryDelayMs
  });
}
