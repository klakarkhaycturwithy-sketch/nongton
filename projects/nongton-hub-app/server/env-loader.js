import fs from "node:fs";
import path from "node:path";
import { ALLOWED_MODELS, ENFORCED_THINKING_LEVEL } from "./model-router.js";

const DEFAULT_MODEL_BY_PROVIDER = {
  gemini: "gemini-4-hydrogen",
  openai: "gpt-4o-mini",
  anthropic: "claude-haiku-5-5"
};

export function parseEnvFile(rawText) {
  const parsedMap = {};
  const textLines = String(rawText || "").split(/\r?\n/);
  for (const rawLine of textLines) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }
    const separatorIndex = trimmed.indexOf("=");
    if (separatorIndex <= 0) {
      continue;
    }
    const envKey = trimmed.slice(0, separatorIndex).trim();
    const envValue = trimmed.slice(separatorIndex + 1).trim().replace(/^["']|["']$/g, "");
    if (envKey) {
      parsedMap[envKey] = envValue;
    }
  }
  return parsedMap;
}

function readEnvFileIfExists(envFilePath) {
  if (!fs.existsSync(envFilePath)) {
    return {};
  }
  const fileContent = fs.readFileSync(envFilePath, "utf8");
  return parseEnvFile(fileContent);
}

export function loadWorkspaceEnv(workspaceRoot, processEnv = process.env) {
  const rootEnvVars = readEnvFileIfExists(path.join(workspaceRoot, ".env"));
  const projectEnvVars = readEnvFileIfExists(
    path.join(workspaceRoot, "projects", "nongton-hub-app", ".env")
  );
  const mergedVars = { ...rootEnvVars, ...projectEnvVars, ...processEnv };
  const rawProvider = String(mergedVars.AI_PROVIDER || "gemini").trim().toLowerCase();
  const activeProvider = Object.hasOwn(DEFAULT_MODEL_BY_PROVIDER, rawProvider)
    ? rawProvider
    : "gemini";

  const geminiApiKey = String(mergedVars.GEMINI_API_KEY || "").trim();
  const openaiApiKey = String(mergedVars.OPENAI_API_KEY || "").trim();
  const anthropicApiKey = String(mergedVars.ANTHROPIC_API_KEY || "").trim();
  const lineChannelSecret = String(mergedVars.LINE_CHANNEL_SECRET || "").trim();
  const lineChannelAccessToken = String(mergedVars.LINE_CHANNEL_ACCESS_TOKEN || "").trim();
  const lineConfigured = lineChannelSecret.length > 0 && lineChannelAccessToken.length > 0;
  const hubAccessToken = String(mergedVars.HUB_ACCESS_TOKEN || "").trim();
  const rawRateMax = Number(mergedVars.RATE_LIMIT_MAX || 20);
  const rawRateWindow = Number(mergedVars.RATE_LIMIT_WINDOW_MS || 60000);
  const rateLimitMax = Number.isFinite(rawRateMax) && rawRateMax > 0 ? rawRateMax : 20;
  const rateLimitWindowMs =
    Number.isFinite(rawRateWindow) && rawRateWindow >= 1000 ? rawRateWindow : 60000;

  const keyByProvider = {
    gemini: geminiApiKey,
    openai: openaiApiKey,
    anthropic: anthropicApiKey
  };
  const activeApiKey = keyByProvider[activeProvider] || "";
  const activeModel = String(
    mergedVars.GEMINI_MODEL || DEFAULT_MODEL_BY_PROVIDER[activeProvider]
  ).trim();
  const hubPort = Number(mergedVars.PORT || mergedVars.HUB_PORT || mergedVars.APP_PORT || 4180);
  const isCloudRuntime = Boolean(mergedVars.PORT || mergedVars.RAILWAY_ENVIRONMENT);
  const defaultHost = isCloudRuntime ? "0.0.0.0" : "127.0.0.1";
  const activeHost = String(mergedVars.HOST || defaultHost).trim() || defaultHost;

  return {
    provider: activeProvider,
    model: activeModel,
    apiKey: activeApiKey,
    hasApiKey: activeApiKey.length > 0,
    mode: activeApiKey.length > 0 ? "live" : "demo",
    lineChannelSecret,
    lineChannelAccessToken,
    lineConfigured,
    hubAccessToken,
    rateLimitMax,
    rateLimitWindowMs,
    host: activeHost,
    port: Number.isFinite(hubPort) && hubPort >= 0 ? hubPort : 4180
  };
}

export function buildPublicRuntimeStatus(runtimeConfig) {
  return {
    ok: true,
    mode: runtimeConfig.mode,
    provider: runtimeConfig.provider,
    model: runtimeConfig.model,
    allowedModels: ALLOWED_MODELS,
    thinkingLevel: ENFORCED_THINKING_LEVEL,
    hasApiKey: runtimeConfig.hasApiKey,
    lineConfigured: Boolean(runtimeConfig.lineConfigured),
    authRequired: Boolean(runtimeConfig.hubAccessToken),
    version: "1.0.0"
  };
}
