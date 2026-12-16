import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { buildPublicRuntimeStatus, loadWorkspaceEnv } from "./env-loader.js";
import { readContextOverview } from "./context-reader.js";
import { processAgentMessage } from "./agent-brain.js";
import { handleLineWebhookRequest } from "./line-webhook.js";
import { createRateLimiter, extractClientAddress, verifyAccessToken } from "./security-guard.js";

const SERVER_DIR = path.dirname(fileURLToPath(import.meta.url));
const APP_ROOT = path.resolve(SERVER_DIR, "..");
const PUBLIC_DIR = path.join(APP_ROOT, "public");
const WORKSPACE_ROOT = path.resolve(APP_ROOT, "..", "..");
const MAX_WEBHOOK_BODY_BYTES = 32768;
const MAX_CHAT_BODY_BYTES = 6 * 1024 * 1024;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml"
};

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy":
    "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: blob:; script-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'"
};

function sendJson(httpResponse, statusCode, bodyObject, extraHeaders = {}) {
  httpResponse.writeHead(statusCode, {
    ...SECURITY_HEADERS,
    ...extraHeaders,
    "Content-Type": "application/json; charset=utf-8"
  });
  httpResponse.end(JSON.stringify(bodyObject));
}

function parseRequestPathname(rawUrl) {
  try {
    return new URL(rawUrl || "/", "http://127.0.0.1").pathname;
  } catch (urlError) {
    console.warn("[HUB_INVALID_URL]", urlError.message);
    return null;
  }
}

function enforceApiAccessAndRate(httpRequest, httpResponse, runtimeConfig, rateLimiter) {
  if (!verifyAccessToken(httpRequest, runtimeConfig.hubAccessToken)) {
    sendJson(httpResponse, 401, {
      ok: false,
      errorCode: "UNAUTHORIZED",
      errorMessage: "Valid access token required."
    });
    return false;
  }
  const rateOutcome = rateLimiter.consume(extractClientAddress(httpRequest));
  if (!rateOutcome.allowed) {
    sendJson(
      httpResponse,
      429,
      {
        ok: false,
        errorCode: "RATE_LIMITED",
        errorMessage: `Too many requests. Retry in ${rateOutcome.retryAfterSeconds}s.`
      },
      { "Retry-After": String(rateOutcome.retryAfterSeconds) }
    );
    return false;
  }
  return true;
}

function readRequestBody(httpRequest, maxBytes) {
  return new Promise((resolve, reject) => {
    const bodyChunks = [];
    let totalBytes = 0;
    let exceeded = false;

    httpRequest.on("data", (chunkBuffer) => {
      if (exceeded) {
        return;
      }
      totalBytes += chunkBuffer.length;
      if (totalBytes > maxBytes) {
        exceeded = true;
        reject(new Error("BODY_TOO_LARGE"));
        return;
      }
      bodyChunks.push(chunkBuffer);
    });

    httpRequest.on("end", () => {
      if (!exceeded) {
        resolve(Buffer.concat(bodyChunks).toString("utf8"));
      }
    });

    httpRequest.on("error", (streamError) => {
      if (!exceeded) {
        reject(streamError);
      }
    });
  });
}

function serveStaticAsset(requestPath, httpResponse) {
  const cleanTarget = requestPath === "/" ? "index.html" : requestPath.replace(/^\/+/, "");
  const resolvedPath = path.resolve(PUBLIC_DIR, cleanTarget);
  const publicPrefix = PUBLIC_DIR + path.sep;
  if (resolvedPath !== PUBLIC_DIR && !resolvedPath.startsWith(publicPrefix)) {
    sendJson(httpResponse, 403, { ok: false, errorMessage: "Forbidden path." });
    return;
  }

  if (!fs.existsSync(resolvedPath) || fs.statSync(resolvedPath).isDirectory()) {
    sendJson(httpResponse, 404, { ok: false, errorMessage: "Asset not found." });
    return;
  }

  const extension = path.extname(resolvedPath).toLowerCase();
  const contentType = MIME_TYPES[extension] || "application/octet-stream";
  const fileBuffer = fs.readFileSync(resolvedPath);
  httpResponse.writeHead(200, { ...SECURITY_HEADERS, "Content-Type": contentType });
  httpResponse.end(fileBuffer);
}

async function handleChatEndpoint(httpRequest, httpResponse, workspaceRoot, runtimeConfig, fetchImpl) {
  let parsedBody = null;
  try {
    const rawBody = await readRequestBody(httpRequest, MAX_CHAT_BODY_BYTES);
    parsedBody = JSON.parse(rawBody || "{}");
  } catch (parseError) {
    const statusCode = parseError.message === "BODY_TOO_LARGE" ? 413 : 400;
    sendJson(httpResponse, statusCode, { ok: false, errorMessage: "Invalid JSON request body." });
    return;
  }

  try {
    const brainOutcome = await processAgentMessage(
      { workspaceRoot, runtimeConfig, chatInput: parsedBody },
      fetchImpl
    );
    sendJson(httpResponse, brainOutcome.statusCode, brainOutcome);
  } catch (providerError) {
    console.error("[HUB_CHAT_ERROR]", providerError.message);
    sendJson(httpResponse, 502, {
      ok: false,
      errorCode: "PROVIDER_ERROR",
      errorMessage: "AI service temporarily unavailable."
    });
  }
}

async function handleLineWebhookEndpoint(
  httpRequest,
  httpResponse,
  workspaceRoot,
  runtimeConfig,
  fetchImpl,
  awaitLineEvents
) {
  let rawBody = "";
  try {
    rawBody = await readRequestBody(httpRequest, MAX_WEBHOOK_BODY_BYTES);
  } catch (readError) {
    const statusCode = readError.message === "BODY_TOO_LARGE" ? 413 : 400;
    sendJson(httpResponse, statusCode, { ok: false, errorMessage: "Unable to read webhook body." });
    return;
  }

  try {
    const webhookOutcome = await handleLineWebhookRequest(
      {
        rawBody,
        signatureHeader: httpRequest.headers["x-line-signature"],
        workspaceRoot,
        runtimeConfig,
        awaitEvents: awaitLineEvents
      },
      fetchImpl
    );
    sendJson(httpResponse, webhookOutcome.statusCode, webhookOutcome);
  } catch (webhookError) {
    console.error("[LINE_WEBHOOK_ERROR]", webhookError.message);
    sendJson(httpResponse, 502, {
      ok: false,
      errorCode: "LINE_WEBHOOK_ERROR",
      errorMessage: "LINE webhook processing failed."
    });
  }
}

function handleContextRequest(httpRequest, httpResponse, hubContext) {
  const { workspaceRoot, runtimeConfig, rateLimiter } = hubContext;
  if (!enforceApiAccessAndRate(httpRequest, httpResponse, runtimeConfig, rateLimiter)) {
    return;
  }
  sendJson(httpResponse, 200, { ok: true, overview: readContextOverview(workspaceRoot) });
}

async function handleProtectedChatRequest(httpRequest, httpResponse, hubContext) {
  const { workspaceRoot, runtimeConfig, fetchImpl, rateLimiter } = hubContext;
  if (!enforceApiAccessAndRate(httpRequest, httpResponse, runtimeConfig, rateLimiter)) {
    return;
  }
  await handleChatEndpoint(httpRequest, httpResponse, workspaceRoot, runtimeConfig, fetchImpl);
}

async function routeHubRequest(httpRequest, httpResponse, hubContext) {
  const pathname = parseRequestPathname(httpRequest.url);
  if (!pathname) {
    sendJson(httpResponse, 400, {
      ok: false,
      errorCode: "INVALID_URL",
      errorMessage: "Malformed request URL."
    });
    return;
  }

  const routeKey = `${httpRequest.method} ${pathname}`;
  const exactHandlers = {
    "GET /api/health": () =>
      sendJson(httpResponse, 200, buildPublicRuntimeStatus(hubContext.runtimeConfig)),
    "GET /api/context": () => handleContextRequest(httpRequest, httpResponse, hubContext),
    "POST /api/chat": () => handleProtectedChatRequest(httpRequest, httpResponse, hubContext),
    "POST /api/line/webhook": () =>
      handleLineWebhookEndpoint(
        httpRequest,
        httpResponse,
        hubContext.workspaceRoot,
        hubContext.runtimeConfig,
        hubContext.fetchImpl,
        hubContext.awaitLineEvents
      )
  };

  if (Object.hasOwn(exactHandlers, routeKey)) {
    await exactHandlers[routeKey]();
    return;
  }
  if (httpRequest.method === "GET") {
    serveStaticAsset(pathname, httpResponse);
    return;
  }
  sendJson(httpResponse, 405, { ok: false, errorMessage: "Method not allowed." });
}

export function createHubServer(options = {}) {
  const workspaceRoot = options.workspaceRoot || WORKSPACE_ROOT;
  const runtimeConfig = options.runtimeConfig || loadWorkspaceEnv(workspaceRoot);
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const awaitLineEvents = options.awaitLineEvents === true;
  const rateLimiter =
    options.rateLimiter ||
    createRateLimiter({
      maxRequests: runtimeConfig.rateLimitMax,
      windowMs: runtimeConfig.rateLimitWindowMs
    });

  const hubContext = {
    workspaceRoot,
    runtimeConfig,
    fetchImpl,
    awaitLineEvents,
    rateLimiter
  };

  return http.createServer(async (httpRequest, httpResponse) => {
    await routeHubRequest(httpRequest, httpResponse, hubContext);
  });
}

const isDirectEntry =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase();

if (isDirectEntry) {
  const runtimeConfig = loadWorkspaceEnv(WORKSPACE_ROOT);
  const hubServer = createHubServer({ workspaceRoot: WORKSPACE_ROOT, runtimeConfig });
  hubServer.listen(runtimeConfig.port, runtimeConfig.host, () => {
    console.log(
      `nongton-hub-app running at http://${runtimeConfig.host}:${runtimeConfig.port} (mode: ${runtimeConfig.mode}, provider: ${runtimeConfig.provider}, model: ${runtimeConfig.model})`
    );
  });
}
