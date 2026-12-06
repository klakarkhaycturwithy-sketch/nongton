import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  parseLineCommand,
  splitLineMessages,
  verifyLineSignature
} from "../server/line-webhook.js";
import { createHubServer } from "../server/app-server.js";

const TEST_DIR = path.dirname(fileURLToPath(import.meta.url));
const APP_ROOT = path.resolve(TEST_DIR, "..");
const WORKSPACE_ROOT = path.resolve(APP_ROOT, "..", "..");

function signRawPayload(rawBody, channelSecret) {
  return crypto
    .createHmac("sha256", channelSecret)
    .update(rawBody, "utf8")
    .digest("base64");
}

async function startLineTestServer(testContext, serverOptions) {
  const hubServer = createHubServer({ workspaceRoot: WORKSPACE_ROOT, ...serverOptions });
  await new Promise((resolve) => hubServer.listen(0, "127.0.0.1", resolve));
  const boundAddress = hubServer.address();
  const baseUrl = `http://127.0.0.1:${boundAddress.port}`;
  testContext.after(async () => {
    await new Promise((resolve) => hubServer.close(resolve));
  });
  return baseUrl;
}

test("verifyLineSignature validates genuine HMAC-SHA256 signatures and rejects tampering", () => {
  const secretKey = "test-channel-secret-123";
  const rawBody = JSON.stringify({ events: [] });
  const validSignature = signRawPayload(rawBody, secretKey);

  assert.equal(verifyLineSignature(rawBody, validSignature, secretKey), true);
  assert.equal(verifyLineSignature(`${rawBody} `, validSignature, secretKey), false);
  assert.equal(verifyLineSignature(rawBody, validSignature, "wrong-secret"), false);
  assert.equal(verifyLineSignature(rawBody, "", secretKey), false);
});

test("parseLineCommand handles plain messages, /st-orchestrator prefix, !help, and domain/depth shortcuts", () => {
  const helpCmd = parseLineCommand("!help");
  assert.equal(helpCmd.isHelp, true);

  const plainCmd = parseLineCommand("ช่วยอธิบาย REST API");
  assert.equal(plainCmd.isHelp, false);
  assert.equal(plainCmd.domainId, "research-and-analysis");
  assert.equal(plainCmd.depthLevel, "normal");
  assert.equal(plainCmd.messageText, "ช่วยอธิบาย REST API");

  const webStrictCmd = parseLineCommand("/st-orchestrator !web !strict ออกแบบระบบ auth");
  assert.equal(webStrictCmd.domainId, "web-design-development");
  assert.equal(webStrictCmd.depthLevel, "strict");
  assert.equal(webStrictCmd.messageText, "ออกแบบระบบ auth");

  const studyLightCmd = parseLineCommand("!study !light สรุปบทที่ 1");
  assert.equal(studyLightCmd.domainId, "academic-and-writing");
  assert.equal(studyLightCmd.depthLevel, "light");
  assert.equal(studyLightCmd.messageText, "สรุปบทที่ 1");
});

test("splitLineMessages respects LINE 5000-character and 5-message limits", () => {
  const longText = "A".repeat(12500);
  const chunks = splitLineMessages(longText);
  assert.equal(chunks.length, 3);
  for (const chunkObj of chunks) {
    assert.equal(chunkObj.type, "text");
    assert.ok(chunkObj.text.length <= 5000);
  }

  const giantText = "B".repeat(30000);
  const cappedChunks = splitLineMessages(giantText);
  assert.equal(cappedChunks.length, 5);
  assert.equal(cappedChunks[4].text.length, 5000);
  assert.ok(cappedChunks[4].text.endsWith("..."));
});

test("POST /api/line/webhook returns 503 when LINE credentials are not configured", async (testContext) => {
  const unconfiguredRuntime = {
    provider: "gemini",
    model: "gemini-4-hydrogen",
    apiKey: "",
    hasApiKey: false,
    mode: "demo",
    lineChannelSecret: "",
    lineChannelAccessToken: "",
    lineConfigured: false,
    port: 0
  };
  const baseUrl = await startLineTestServer(testContext, { runtimeConfig: unconfiguredRuntime });

  const webhookResp = await fetch(`${baseUrl}/api/line/webhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ events: [] })
  });
  assert.equal(webhookResp.status, 503);
});

test("POST /api/line/webhook rejects bad signature (401), passes verify (200), and replies via Shared Brain", async (testContext) => {
  const capturedReplies = [];
  const mockFetch = async (targetUrl, fetchInit) => {
    capturedReplies.push({
      url: targetUrl,
      authHeader: fetchInit.headers.Authorization,
      body: JSON.parse(fetchInit.body)
    });
    return { ok: true, status: 200, async text() { return "{}"; } };
  };

  const lineSecret = "unit-test-line-secret";
  const lineToken = "unit-test-line-access-token";
  const configuredRuntime = {
    provider: "gemini",
    model: "gemini-4-hydrogen",
    apiKey: "",
    hasApiKey: false,
    mode: "demo",
    lineChannelSecret: lineSecret,
    lineChannelAccessToken: lineToken,
    lineConfigured: true,
    port: 0
  };
  const baseUrl = await startLineTestServer(testContext, {
    runtimeConfig: configuredRuntime,
    fetchImpl: mockFetch,
    awaitLineEvents: true
  });

  const healthResp = await fetch(`${baseUrl}/api/health`);
  const healthText = await healthResp.text();
  assert.equal(healthText.includes(lineSecret), false);
  assert.equal(healthText.includes(lineToken), false);
  assert.equal(JSON.parse(healthText).lineConfigured, true);

  const verifyBody = JSON.stringify({ events: [] });
  const badSigResp = await fetch(`${baseUrl}/api/line/webhook`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-line-signature": "invalid-sig"
    },
    body: verifyBody
  });
  assert.equal(badSigResp.status, 401);

  const goodVerifyResp = await fetch(`${baseUrl}/api/line/webhook`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-line-signature": signRawPayload(verifyBody, lineSecret)
    },
    body: verifyBody
  });
  assert.equal(goodVerifyResp.status, 200);
  assert.equal((await goodVerifyResp.json()).processedCount, 0);

  const chatEventBody = JSON.stringify({
    events: [
      {
        type: "message",
        replyToken: "real-reply-token-abc",
        message: { type: "text", text: "!web ช่วยออกแบบหน้าแดชบอร์ด" }
      }
    ]
  });
  const chatResp = await fetch(`${baseUrl}/api/line/webhook`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-line-signature": signRawPayload(chatEventBody, lineSecret)
    },
    body: chatEventBody
  });
  assert.equal(chatResp.status, 200);
  assert.equal((await chatResp.json()).processedCount, 1);
  assert.equal(capturedReplies.length, 1);
  assert.equal(capturedReplies[0].url, "https://api.line.me/v2/bot/message/reply");
  assert.equal(capturedReplies[0].authHeader, `Bearer ${lineToken}`);
  assert.equal(capturedReplies[0].body.replyToken, "real-reply-token-abc");
  assert.match(capturedReplies[0].body.messages[0].text, /Gemini 4 Neon \(High\)/);
});
