import { MODEL_HYDROGEN, MODEL_NEON } from "./model-router.js";

const GEMINI_INTERACTIONS_URL = "https://generativelanguage.googleapis.com/v1/interactions";
const TRANSIENT_STATUS_CODES = new Set([500, 502, 503, 504]);
const MAX_RETRY_ATTEMPTS = 2;

function waitMilliseconds(durationMs) {
  if (durationMs <= 0) {
    return Promise.resolve();
  }
  return new Promise((resolve) => setTimeout(resolve, durationMs));
}

function extractInteractionText(responseBody) {
  if (typeof responseBody?.output_text === "string" && responseBody.output_text.trim()) {
    return responseBody.output_text.trim();
  }
  const outputNodes = Array.isArray(responseBody?.outputs) ? responseBody.outputs : [];
  const textChunks = [];
  for (const outputNode of outputNodes) {
    if (typeof outputNode?.text === "string" && outputNode.text.trim()) {
      textChunks.push(outputNode.text.trim());
    }
  }
  return textChunks.join("\n\n").trim();
}

export function buildDemoReply({
  domain,
  depthLevel,
  userMessage,
  langCode,
  domainExcerpt,
  modelDecision
}) {
  const excerptHeadline = domainExcerpt
    .split(/\r?\n/)
    .find((lineText) => lineText.trim().startsWith("#")) || domain.titleEn;

  if (langCode === "en") {
    return [
      `[ROLE: Lead + ${domain.titleEn}]`,
      `Selected Model: ${modelDecision.label} (${modelDecision.selectionMode}: ${modelDecision.reasonCode})`,
      `Demo/Offline Mode is active because no API key is configured in .env yet.`,
      ``,
      `Received request (${depthLevel} verification): "${userMessage}"`,
      `Loaded domain pack: ${domain.fileName} (${excerptHeadline})`,
      ``,
      `Recommended next step:`,
      `1. Confirm scope via a quick Spec Card (goal, acceptance criteria, out of scope).`,
      `2. Add GEMINI_API_KEY in your local .env file and restart npm run dev to switch to live Gemini High-Only responses.`
    ].join("\n");
  }

  return [
    `[ROLE: หัวหน้า + ${domain.titleTh}]`,
    `โมเดลที่เลือกอัตโนมัติ: ${modelDecision.label} (${modelDecision.selectionMode}: ${modelDecision.reasonCode})`,
    `ตอนนี้ทำงานในโหมด Demo/Offline เนื่องจากยังไม่ได้ใส่ API Key ในไฟล์ .env`,
    ``,
    `ได้รับคำสั่ง (ระดับตรวจสอบ: ${depthLevel}): "${userMessage}"`,
    `โหลดคลังความเชี่ยวชาญแล้ว: ${domain.fileName} (${excerptHeadline})`,
    ``,
    `แนวทางก้าวแรกที่แนะนำ:`,
    `1. สรุปขอบเขตด้วย Spec Card (เป้าหมาย เกณฑ์สำเร็จ และสิ่งที่ไม่รวมในรอบนี้)`,
    `2. เมื่อพร้อมใช้งาน AI จริง ให้คัดลอก .env.example เป็น .env แล้วใส่ GEMINI_API_KEY จากนั้นรีสตาร์ต npm run dev เพื่อสลับเป็นโหมด Live ทันที`
  ].join("\n");
}

function createProviderHttpError(statusCode, errorBody) {
  const providerError = new Error(`Gemini API HTTP ${statusCode}: ${errorBody.slice(0, 220)}`);
  providerError.httpStatus = statusCode;
  return providerError;
}

async function callGeminiOnce({
  apiKey,
  model,
  thinkingLevel,
  systemInstruction,
  userMessage,
  fetchImpl
}) {
  const httpResponse = await fetchImpl(GEMINI_INTERACTIONS_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey
    },
    body: JSON.stringify({
      model,
      system_instruction: systemInstruction,
      input: userMessage,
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
  const baseDelayMs = Number.isFinite(callParams.retryDelayMs) ? callParams.retryDelayMs : 700;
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

async function callLiveGeminiWithFallback(runtimeConfig, modelDecision, baseCallParams) {
  try {
    const liveReply = await callGeminiWithRetry(baseCallParams);
    return {
      mode: "live",
      provider: runtimeConfig.provider,
      model: modelDecision.model,
      modelLabel: modelDecision.label,
      thinkingLevel: modelDecision.thinkingLevel,
      reply: liveReply
    };
  } catch (primaryError) {
    const canFallbackToHydrogen =
      primaryError.httpStatus === 429 &&
      modelDecision.model === MODEL_NEON &&
      modelDecision.selectionMode === "auto";
    if (!canFallbackToHydrogen) {
      throw primaryError;
    }

    const fallbackReply = await callGeminiWithRetry({
      ...baseCallParams,
      model: MODEL_HYDROGEN
    });
    return {
      mode: "live",
      provider: runtimeConfig.provider,
      model: MODEL_HYDROGEN,
      modelLabel: "Gemini 4 Hydrogen (High — Auto Fallback)",
      thinkingLevel: modelDecision.thinkingLevel,
      reply: fallbackReply
    };
  }
}

export async function generateProviderReply(options, fetchImpl = globalThis.fetch) {
  const {
    runtimeConfig,
    systemInstruction,
    userMessage,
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
    fetchImpl,
    retryDelayMs: runtimeConfig.retryDelayMs
  });
}
