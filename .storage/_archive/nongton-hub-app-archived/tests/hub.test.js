import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { buildPublicRuntimeStatus, loadWorkspaceEnv, parseEnvFile } from "../server/env-loader.js";
import { extractInteractionText } from "../server/ai-provider.js";
import { validateChatInput } from "../server/agent-brain.js";
import { createHubServer } from "../server/app-server.js";
import {
  ALLOWED_MODELS,
  ENFORCED_THINKING_LEVEL,
  MODEL_HYDROGEN,
  MODEL_NEON,
  resolveModelChoice
} from "../server/model-router.js";

const TEST_DIR = path.dirname(fileURLToPath(import.meta.url));
const APP_ROOT = path.resolve(TEST_DIR, "..");
const WORKSPACE_ROOT = path.resolve(APP_ROOT, "..", "..");

async function startTestServer(testContext, serverOptions = {}) {
  const hubServer = createHubServer({ workspaceRoot: WORKSPACE_ROOT, ...serverOptions });
  await new Promise((resolve) => hubServer.listen(0, "127.0.0.1", resolve));
  const boundAddress = hubServer.address();
  const baseUrl = `http://127.0.0.1:${boundAddress.port}`;
  testContext.after(async () => {
    await new Promise((resolve) => hubServer.close(resolve));
  });
  return baseUrl;
}

test("parseEnvFile parses keys and buildPublicRuntimeStatus never exposes secrets", () => {
  const parsed = parseEnvFile("# comment\nAI_PROVIDER=gemini\nGEMINI_API_KEY='secret-test-key-999'\n");
  assert.equal(parsed.AI_PROVIDER, "gemini");
  assert.equal(parsed.GEMINI_API_KEY, "secret-test-key-999");

  const config = loadWorkspaceEnv(WORKSPACE_ROOT, {
    AI_PROVIDER: "gemini",
    GEMINI_API_KEY: "secret-test-key-999"
  });
  const publicStatus = buildPublicRuntimeStatus(config);
  assert.equal(publicStatus.mode, "live");
  assert.equal(publicStatus.hasApiKey, true);
  assert.equal(JSON.stringify(publicStatus).includes("secret-test-key-999"), false);
});

test("loadWorkspaceEnv auto-binds 0.0.0.0 when cloud PORT is provided and keeps 127.0.0.1 locally", () => {
  const localConfig = loadWorkspaceEnv(WORKSPACE_ROOT, {});
  assert.equal(localConfig.host, "127.0.0.1");

  const railwayConfig = loadWorkspaceEnv(WORKSPACE_ROOT, {
    PORT: "8080",
    RAILWAY_ENVIRONMENT: "production"
  });
  assert.equal(railwayConfig.port, 8080);
  assert.equal(railwayConfig.host, "0.0.0.0");

  const customHostConfig = loadWorkspaceEnv(WORKSPACE_ROOT, {
    PORT: "9000",
    HOST: "127.0.0.1"
  });
  assert.equal(customHostConfig.port, 9000);
  assert.equal(customHostConfig.host, "127.0.0.1");
});

test("validateChatInput enforces minimum and maximum prompt lengths", () => {
  assert.equal(validateChatInput({ message: " " }).ok, false);
  assert.equal(validateChatInput({ message: "x".repeat(4001) }).ok, false);

  const validCheck = validateChatInput({
    message: "Help plan my website",
    domainId: "web-design-development",
    depthLevel: "strict",
    langCode: "en"
  });
  assert.equal(validCheck.ok, true);
  assert.equal(validCheck.validated.depthLevel, "strict");
  assert.equal(validCheck.validated.langCode, "en");
});

test("HTTP server serves health, context, demo chat, and blocks invalid inputs & path traversal", async (testContext) => {
  const demoConfig = {
    provider: "gemini",
    model: "gemini-4-hydrogen",
    apiKey: "",
    hasApiKey: false,
    mode: "demo",
    port: 0
  };
  const baseUrl = await startTestServer(testContext, { runtimeConfig: demoConfig });

  const healthResp = await fetch(`${baseUrl}/api/health`);
  assert.equal(healthResp.status, 200);
  const healthBody = await healthResp.json();
  assert.equal(healthBody.mode, "demo");
  assert.equal(healthBody.model, "gemini-4-hydrogen");

  const contextResp = await fetch(`${baseUrl}/api/context`);
  assert.equal(contextResp.status, 200);
  const contextBody = await contextResp.json();
  assert.equal(contextBody.overview.domainCount, 7);
  assert.ok(contextBody.overview.agentsBytes > 0);
  assert.ok(contextBody.overview.agentsBytes <= contextBody.overview.agentsLimit);

  const badChatResp = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: "a" })
  });
  assert.equal(badChatResp.status, 400);

  const demoChatResp = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: "ช่วยวางโครงหน้าเว็บ",
      domainId: "web-design-development",
      depthLevel: "normal",
      langCode: "th"
    })
  });
  assert.equal(demoChatResp.status, 200);
  const demoChatBody = await demoChatResp.json();
  assert.equal(demoChatBody.ok, true);
  assert.equal(demoChatBody.mode, "demo");
  assert.match(demoChatBody.reply, /web-design-development\.md/);

  const traversalResp = await fetch(`${baseUrl}/..%2Fserver/env-loader.js`);
  assert.notEqual(traversalResp.status, 200);
});

test("Live Gemini adapter sends x-goog-api-key server-side and returns live reply without leaking key", async (testContext) => {
  let capturedUrl = "";
  let capturedHeaders = null;
  let capturedPayload = null;

  const mockFetch = async (targetUrl, fetchInit) => {
    capturedUrl = targetUrl;
    capturedHeaders = fetchInit.headers;
    capturedPayload = JSON.parse(fetchInit.body);
    return {
      ok: true,
      status: 200,
      async json() {
        return { output_text: "Live response from Gemini 4 Hydrogen." };
      }
    };
  };

  const liveConfig = {
    provider: "gemini",
    model: "gemini-4-hydrogen",
    apiKey: "unit-test-secret-token",
    hasApiKey: true,
    mode: "live",
    port: 0
  };
  const baseUrl = await startTestServer(testContext, {
    runtimeConfig: liveConfig,
    fetchImpl: mockFetch
  });

  const liveResp = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: "Explain WCAG 2.2 AA contrast",
      domainId: "design-and-ux",
      depthLevel: "strict",
      langCode: "en"
    })
  });
  assert.equal(liveResp.status, 200);
  const liveBody = await liveResp.json();
  assert.equal(liveBody.mode, "live");
  assert.equal(liveBody.reply, "Live response from Gemini 4 Hydrogen.");
  assert.equal(capturedUrl, "https://generativelanguage.googleapis.com/v1/interactions");
  assert.equal(capturedHeaders["x-goog-api-key"], "unit-test-secret-token");
  assert.equal(capturedPayload.model, MODEL_NEON);
  assert.equal(capturedPayload.generation_config.thinking_level, ENFORCED_THINKING_LEVEL);
  assert.equal(JSON.stringify(liveBody).includes("unit-test-secret-token"), false);
});

test("Live Gemini adapter retries HTTP 503 and falls back from Neon 429 to Hydrogen in Auto mode", async (testContext) => {
  const attemptedModels = [];
  let callIndex = 0;

  const mockFetch = async (_targetUrl, fetchInit) => {
    const sentBody = JSON.parse(fetchInit.body);
    attemptedModels.push(sentBody.model);
    callIndex += 1;
    if (callIndex === 1) {
      return {
        ok: false,
        status: 429,
        async text() {
          return "Rate limit exceeded for gemini-4-neon on Free Tier";
        }
      };
    }
    if (callIndex === 2) {
      return {
        ok: false,
        status: 503,
        async text() {
          return "gemini-4-hydrogen temporarily unavailable";
        }
      };
    }
    return {
      ok: true,
      status: 200,
      async json() {
        return {
          status: "completed",
          steps: [
            { type: "thought", signature: "sig-xyz" },
            {
              type: "model_output",
              content: [{ type: "text", text: "Recovered reply from Gemini 4 Hydrogen." }]
            }
          ]
        };
      }
    };
  };

  const liveConfig = {
    provider: "gemini",
    model: MODEL_HYDROGEN,
    apiKey: "unit-test-secret-token",
    hasApiKey: true,
    mode: "live",
    retryDelayMs: 0,
    port: 0
  };
  const baseUrl = await startTestServer(testContext, {
    runtimeConfig: liveConfig,
    fetchImpl: mockFetch
  });

  const recoveredResp = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: "Help design a web dashboard",
      domainId: "web-design-development",
      depthLevel: "normal",
      modelPreference: "auto",
      langCode: "en"
    })
  });
  assert.equal(recoveredResp.status, 200);
  const recoveredBody = await recoveredResp.json();
  assert.equal(recoveredBody.model, MODEL_HYDROGEN);
  assert.equal(recoveredBody.reply, "Recovered reply from Gemini 4 Hydrogen.");
  assert.deepEqual(attemptedModels, [MODEL_NEON, MODEL_HYDROGEN, MODEL_HYDROGEN]);
});

test("extractInteractionText parses v1/interactions steps and falls back to flash-lite when Hydrogen stays 503", async (testContext) => {
  const parsedFromSteps = extractInteractionText({
    steps: [
      { type: "thought", signature: "abc" },
      { type: "model_output", content: [{ type: "text", text: "Hello from steps!" }] }
    ]
  });
  assert.equal(parsedFromSteps, "Hello from steps!");

  const seenModels = [];
  const mockFetch = async (_targetUrl, fetchInit) => {
    const reqBody = JSON.parse(fetchInit.body);
    seenModels.push(reqBody.model);
    if (reqBody.model === "gemini-3.5-flash-lite") {
      return {
        ok: true,
        status: 200,
        async json() {
          return {
            steps: [{ type: "model_output", content: [{ type: "text", text: "Instant fallback reply!" }] }]
          };
        }
      };
    }
    return {
      ok: false,
      status: reqBody.model === MODEL_NEON ? 429 : 503,
      async text() {
        return "Unavailable";
      }
    };
  };

  const baseUrl = await startTestServer(testContext, {
    runtimeConfig: {
      provider: "gemini",
      model: MODEL_HYDROGEN,
      apiKey: "unit-test-secret-token",
      hasApiKey: true,
      mode: "live",
      retryDelayMs: 0,
      port: 0
    },
    fetchImpl: mockFetch
  });

  const fallbackResp = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: "การสร้าง prompt ที่ดีทำยังไง",
      domainId: "research-and-analysis",
      depthLevel: "normal",
      modelPreference: "auto",
      langCode: "th"
    })
  });
  assert.equal(fallbackResp.status, 200);
  const fallbackBody = await fallbackResp.json();
  assert.equal(fallbackBody.model, "gemini-3.5-flash-lite");
  assert.equal(fallbackBody.reply, "Instant fallback reply!");
  assert.deepEqual(seenModels, [MODEL_HYDROGEN, MODEL_HYDROGEN, "gemini-3.5-flash-lite"]);
});

test("Model Router enforces High Only policy between Gemini 4 Neon and Gemini 4 Hydrogen", () => {
  assert.deepEqual(ALLOWED_MODELS, [MODEL_NEON, MODEL_HYDROGEN]);

  const strictChoice = resolveModelChoice({
    modelPreference: "auto",
    domainId: "academic-and-writing",
    depthLevel: "strict",
    promptText: "Audit this citation"
  });
  assert.equal(strictChoice.model, MODEL_NEON);
  assert.equal(strictChoice.thinkingLevel, "high");

  const webArchChoice = resolveModelChoice({
    modelPreference: "auto",
    domainId: "web-design-development",
    depthLevel: "normal",
    promptText: "Build a dashboard"
  });
  assert.equal(webArchChoice.model, MODEL_NEON);
  assert.equal(webArchChoice.thinkingLevel, "high");

  const studyChoice = resolveModelChoice({
    modelPreference: "auto",
    domainId: "academic-and-writing",
    depthLevel: "normal",
    promptText: "Summarize HTTP basics"
  });
  assert.equal(studyChoice.model, MODEL_HYDROGEN);
  assert.equal(studyChoice.thinkingLevel, "high");

  const manualHydrogen = resolveModelChoice({
    modelPreference: MODEL_HYDROGEN,
    domainId: "web-design-development",
    depthLevel: "strict",
    promptText: "Force Hydrogen"
  });
  assert.equal(manualHydrogen.model, MODEL_HYDROGEN);
  assert.equal(manualHydrogen.thinkingLevel, "high");
  assert.equal(manualHydrogen.selectionMode, "manual");

  const unknownFallback = resolveModelChoice({
    modelPreference: "gemini-1.5-pro",
    domainId: "planning-and-management",
    depthLevel: "light",
    promptText: "Plan weekly tasks"
  });
  assert.equal(unknownFallback.model, MODEL_HYDROGEN);
  assert.equal(unknownFallback.thinkingLevel, "high");
});

test("Dashboard i18n files have identical keys and styles contain zero hard-coded hex colors", () => {
  const thDict = JSON.parse(
    fs.readFileSync(path.join(APP_ROOT, "public", "i18n", "th.json"), "utf8")
  );
  const enDict = JSON.parse(
    fs.readFileSync(path.join(APP_ROOT, "public", "i18n", "en.json"), "utf8")
  );
  assert.deepEqual(Object.keys(thDict), Object.keys(enDict));

  const hexPattern = /#[0-9a-fA-F]{3,8}\b/g;
  for (const cssFile of ["base.css", "dashboard.css"]) {
    const cssText = fs.readFileSync(path.join(APP_ROOT, "public", "styles", cssFile), "utf8");
    assert.deepEqual(cssText.match(hexPattern) || [], [], `${cssFile} must use tokens only`);
  }
});

test("POST /api/chat supports multimodal image-only auto-analysis and blocks invalid image MIME", async (testContext) => {
  let capturedInput = null;
  let capturedEndpoint = "";
  const tinyPngBase64 =
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=";

  const mockFetch = async (targetUrl, fetchInit) => {
    capturedEndpoint = targetUrl;
    const sentBody = JSON.parse(fetchInit.body);
    capturedInput = sentBody.input;
    return {
      ok: true,
      status: 200,
      async json() {
        return {
          steps: [{ type: "model_output", content: [{ type: "text", text: "Analyzed image cleanly." }] }]
        };
      }
    };
  };

  const baseUrl = await startTestServer(testContext, {
    runtimeConfig: {
      provider: "gemini",
      model: MODEL_HYDROGEN,
      apiKey: "unit-test-secret-token",
      hasApiKey: true,
      mode: "live",
      retryDelayMs: 0,
      port: 0
    },
    fetchImpl: mockFetch
  });

  const badMimeResp = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: "",
      image: { mimeType: "image/svg+xml", base64: tinyPngBase64 }
    })
  });
  assert.equal(badMimeResp.status, 400);
  assert.equal((await badMimeResp.json()).errorCode, "INVALID_IMAGE_TYPE");

  const validImageResp = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: "",
      domainId: "research-and-analysis",
      depthLevel: "normal",
      modelPreference: MODEL_HYDROGEN,
      langCode: "th",
      image: { mimeType: "image/png", base64: tinyPngBase64 }
    })
  });
  assert.equal(validImageResp.status, 200);
  const validImageBody = await validImageResp.json();
  assert.equal(validImageBody.hasImage, true);
  assert.equal(validImageBody.reply, "Analyzed image cleanly.");
  assert.equal(capturedEndpoint, "https://generativelanguage.googleapis.com/v1beta/interactions");
  assert.ok(Array.isArray(capturedInput));
  assert.equal(capturedInput[0].type, "image");
  assert.equal(capturedInput[0].mime_type, "image/png");
  assert.equal(capturedInput[0].data, tinyPngBase64);
  assert.equal(capturedInput[1].type, "text");
  assert.ok(capturedInput[1].text.length > 10);
});

test("Server enforces HUB_ACCESS_TOKEN, rate limiting (429), and sanitized 502 errors without leaking secrets", async (testContext) => {
  const accessToken = "super-secret-hub-token-999";
  const failingFetch = async () => {
    throw new Error("Sensitive upstream stack details");
  };

  const baseUrl = await startTestServer(testContext, {
    runtimeConfig: {
      provider: "gemini",
      model: MODEL_HYDROGEN,
      apiKey: "unit-test-secret-token",
      hasApiKey: true,
      mode: "live",
      hubAccessToken: accessToken,
      rateLimitMax: 2,
      rateLimitWindowMs: 60000,
      retryDelayMs: 0,
      port: 0
    },
    fetchImpl: failingFetch
  });

  const healthResp = await fetch(`${baseUrl}/api/health`);
  const healthText = await healthResp.text();
  assert.equal(healthResp.status, 200);
  assert.equal(JSON.parse(healthText).authRequired, true);
  assert.equal(healthText.includes(accessToken), false);
  assert.ok(healthResp.headers.get("content-security-policy"));

  const unauthContext = await fetch(`${baseUrl}/api/context`);
  assert.equal(unauthContext.status, 401);

  const wrongChat = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-hub-token": "wrong-token" },
    body: JSON.stringify({ message: "test auth" })
  });
  assert.equal(wrongChat.status, 401);

  const authChat1 = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-hub-token": accessToken },
    body: JSON.stringify({ message: "first request triggers sanitized 502" })
  });
  assert.equal(authChat1.status, 502);
  const authBody1 = await authChat1.json();
  assert.equal(authBody1.errorCode, "PROVIDER_ERROR");
  assert.equal(authBody1.errorMessage, "AI service temporarily unavailable.");
  assert.equal(JSON.stringify(authBody1).includes("Sensitive upstream"), false);

  const authContext = await fetch(`${baseUrl}/api/context`, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  assert.equal(authContext.status, 200);

  const rateLimitedResp = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-hub-token": accessToken },
    body: JSON.stringify({ message: "third request hits rate limit" })
  });
  assert.equal(rateLimitedResp.status, 429);
  assert.equal((await rateLimitedResp.json()).errorCode, "RATE_LIMITED");
  assert.ok(Number(rateLimitedResp.headers.get("retry-after")) >= 1);

  const healthAfterLimit = await fetch(`${baseUrl}/api/health`);
  assert.equal(healthAfterLimit.status, 200);
});
