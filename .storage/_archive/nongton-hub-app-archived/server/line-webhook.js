import crypto from "node:crypto";
import { processAgentMessage } from "./agent-brain.js";

const LINE_REPLY_URL = "https://api.line.me/v2/bot/message/reply";
const MAX_LINE_CHARS = 5000;
const MAX_LINE_MESSAGES = 5;

const VERIFY_REPLY_TOKENS = new Set([
  "00000000000000000000000000000000",
  "ffffffffffffffffffffffffffffffff"
]);

const DOMAIN_SHORTCUTS = {
  "!web": "web-design-development",
  "!software": "web-and-software",
  "!research": "research-and-analysis",
  "!study": "academic-and-writing",
  "!design": "design-and-ux",
  "!plan": "planning-and-management",
  "!game": "game-design-and-dev"
};

const DEPTH_SHORTCUTS = {
  "!light": "light",
  "!normal": "normal",
  "!strict": "strict"
};

export function verifyLineSignature(rawBody, signatureHeader, channelSecret) {
  if (!channelSecret || !signatureHeader || typeof rawBody !== "string") {
    return false;
  }
  const expectedDigest = crypto
    .createHmac("sha256", channelSecret)
    .update(rawBody, "utf8")
    .digest("base64");

  const expectedBuffer = Buffer.from(expectedDigest, "utf8");
  const providedBuffer = Buffer.from(String(signatureHeader).trim(), "utf8");
  if (expectedBuffer.length !== providedBuffer.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuffer, providedBuffer);
}

export function buildLineHelpMessage() {
  return [
    "คู่มือคำสั่งสั้นสำหรับ Nongton LINE Bot (High Only: Neon & Hydrogen)",
    "- พิมพ์คุยปกติได้เลยทันที หรือนำหน้าด้วย /st-orchestrator <โจทย์>",
    "- !web <โจทย์> : โดเมนออกแบบและพัฒนาเว็บไซต์ (เลือก Neon High)",
    "- !software <โจทย์> : โดเมนพัฒนาซอฟต์แวร์ (เลือก Neon High)",
    "- !research <โจทย์> : ค้นคว้าและตรวจสอบข้อมูล",
    "- !study <โจทย์> : งานเรียนและสรุปบทเรียน",
    "- !design <โจทย์> : ดีไซน์และ UX/UI",
    "- !plan <โจทย์> : วางแผนและจัดการงาน",
    "- !game <โจทย์> : ศูนย์กลางเครื่องมือเกม",
    "- !strict <โจทย์> : บังคับตรวจระดับเข้มด้วย Gemini 4 Neon (High)",
    "- !light <โจทย์> : ตรวจระดับเบาด้วย Gemini 4 Hydrogen (High)"
  ].join("\n");
}

export function parseLineCommand(rawText) {
  let workingText = String(rawText || "").trim();
  const commandPrefix = "/st-orchestrator ";
  if (workingText.toLowerCase().startsWith(commandPrefix)) {
    workingText = workingText.slice(commandPrefix.length).trim();
  }
  if (workingText.toLowerCase() === "!help") {
    return { isHelp: true, domainId: "research-and-analysis", depthLevel: "normal", messageText: "" };
  }

  let domainId = "research-and-analysis";
  let depthLevel = "normal";
  const tokens = workingText.split(/\s+/);
  let consumedCount = 0;

  while (consumedCount < tokens.length) {
    const candidate = tokens[consumedCount].toLowerCase();
    if (Object.hasOwn(DOMAIN_SHORTCUTS, candidate)) {
      domainId = DOMAIN_SHORTCUTS[candidate];
      consumedCount += 1;
      continue;
    }
    if (Object.hasOwn(DEPTH_SHORTCUTS, candidate)) {
      depthLevel = DEPTH_SHORTCUTS[candidate];
      consumedCount += 1;
      continue;
    }
    break;
  }

  const remainingMessage = tokens.slice(consumedCount).join(" ").trim();
  return {
    isHelp: false,
    domainId,
    depthLevel,
    messageText: remainingMessage
  };
}

function takeLineChunk(remainingText, isFinalSlot) {
  if (remainingText.length <= MAX_LINE_CHARS) {
    return { chunk: remainingText, rest: "" };
  }
  if (isFinalSlot) {
    return { chunk: `${remainingText.slice(0, MAX_LINE_CHARS - 3)}...`, rest: "" };
  }
  const windowSlice = remainingText.slice(0, MAX_LINE_CHARS);
  const splitBreak = Math.max(windowSlice.lastIndexOf("\n"), windowSlice.lastIndexOf(" "));
  const cutIndex = splitBreak > Math.floor(MAX_LINE_CHARS * 0.6) ? splitBreak : MAX_LINE_CHARS;
  return {
    chunk: remainingText.slice(0, cutIndex).trimEnd(),
    rest: remainingText.slice(cutIndex).trimStart()
  };
}

export function splitLineMessages(replyText) {
  let remaining = String(replyText || "").trim();
  if (!remaining) {
    return [{ type: "text", text: "ไม่มีข้อความตอบกลับ" }];
  }

  const messageObjects = [];
  while (remaining.length > 0 && messageObjects.length < MAX_LINE_MESSAGES) {
    const isFinalSlot = messageObjects.length === MAX_LINE_MESSAGES - 1;
    const { chunk, rest } = takeLineChunk(remaining, isFinalSlot);
    messageObjects.push({ type: "text", text: chunk });
    remaining = rest;
  }
  return messageObjects;
}

export async function sendLineReply(
  { replyToken, messages, channelAccessToken },
  fetchImpl = globalThis.fetch
) {
  const httpResponse = await fetchImpl(LINE_REPLY_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${channelAccessToken}`
    },
    body: JSON.stringify({ replyToken, messages })
  });

  if (!httpResponse.ok) {
    const errorBody = await httpResponse.text();
    throw new Error(`LINE Reply API HTTP ${httpResponse.status}: ${errorBody.slice(0, 200)}`);
  }
}

export function formatFriendlyLineError(providerError) {
  const statusCode = providerError?.httpStatus;
  if (statusCode === 503 || statusCode === 502 || statusCode === 504) {
    return "ตอนนี้ฝั่ง Google Gemini API มีผู้ใช้งานหนาแน่นชั่วคราว (HTTP 503) กรุณาลองส่งคำถามใหม่อีกครั้งในอีกสักครู่ครับ";
  }
  if (statusCode === 429) {
    return "ติดขีดจำกัดโควตา Free Tier ของ Gemini API ชั่วคราว (HTTP 429) กรุณารอสักครู่แล้วลองใหม่อีกครั้งครับ";
  }
  return "ขออภัย ระบบ AI ขัดข้องชั่วคราว กรุณาลองส่งข้อความใหม่อีกครั้งครับ";
}

async function resolveEventReplyText(parsedCommand, contextOptions) {
  if (parsedCommand.isHelp) {
    return buildLineHelpMessage();
  }
  const { workspaceRoot, runtimeConfig, fetchImpl } = contextOptions;
  try {
    const brainOutcome = await processAgentMessage(
      {
        workspaceRoot,
        runtimeConfig,
        chatInput: {
          message: parsedCommand.messageText || "สวัสดี",
          domainId: parsedCommand.domainId,
          depthLevel: parsedCommand.depthLevel,
          modelPreference: "auto",
          langCode: "th"
        }
      },
      fetchImpl
    );
    return brainOutcome.ok
      ? `[${brainOutcome.modelLabel}]\n${brainOutcome.reply}`
      : brainOutcome.errorMessage;
  } catch (brainError) {
    console.error("[LINE_WEBHOOK_BRAIN_ERROR]", brainError.message);
    return formatFriendlyLineError(brainError);
  }
}

async function processSingleLineEvent(lineEvent, contextOptions) {
  const { runtimeConfig, fetchImpl } = contextOptions;
  if (lineEvent?.type !== "message" || lineEvent?.message?.type !== "text") {
    return false;
  }
  const replyToken = String(lineEvent.replyToken || "").trim();
  if (!replyToken || VERIFY_REPLY_TOKENS.has(replyToken)) {
    return false;
  }

  const parsedCommand = parseLineCommand(lineEvent.message.text);
  const replyBody = await resolveEventReplyText(parsedCommand, contextOptions);
  const messages = splitLineMessages(replyBody);
  await sendLineReply(
    {
      replyToken,
      messages,
      channelAccessToken: runtimeConfig.lineChannelAccessToken
    },
    fetchImpl
  );
  return true;
}

async function processEventBatch(eventList, contextOptions) {
  let processedCount = 0;
  for (const lineEvent of eventList) {
    try {
      const handled = await processSingleLineEvent(lineEvent, contextOptions);
      if (handled) {
        processedCount += 1;
      }
    } catch (replyError) {
      console.error("[LINE_WEBHOOK_REPLY_ERROR]", replyError.message);
    }
  }
  return processedCount;
}

export async function handleLineWebhookRequest(
  { rawBody, signatureHeader, workspaceRoot, runtimeConfig, awaitEvents = false },
  fetchImpl = globalThis.fetch
) {
  if (!runtimeConfig.lineConfigured) {
    return {
      ok: false,
      statusCode: 503,
      errorCode: "LINE_NOT_CONFIGURED",
      errorMessage: "LINE_CHANNEL_SECRET and LINE_CHANNEL_ACCESS_TOKEN must be set in .env."
    };
  }

  const isAuthentic = verifyLineSignature(
    rawBody,
    signatureHeader,
    runtimeConfig.lineChannelSecret
  );
  if (!isAuthentic) {
    return {
      ok: false,
      statusCode: 401,
      errorCode: "INVALID_SIGNATURE",
      errorMessage: "Invalid x-line-signature header."
    };
  }

  let webhookBody = null;
  try {
    webhookBody = JSON.parse(rawBody || "{}");
  } catch (parseError) {
    return {
      ok: false,
      statusCode: 400,
      errorCode: "INVALID_JSON",
      errorMessage: parseError.message || "Invalid JSON webhook body."
    };
  }

  const eventList = Array.isArray(webhookBody.events) ? webhookBody.events : [];
  const contextOptions = { workspaceRoot, runtimeConfig, fetchImpl };

  if (awaitEvents) {
    const processedCount = await processEventBatch(eventList, contextOptions);
    return { ok: true, statusCode: 200, processedCount };
  }

  void processEventBatch(eventList, contextOptions);
  return {
    ok: true,
    statusCode: 200,
    acceptedCount: eventList.length
  };
}
