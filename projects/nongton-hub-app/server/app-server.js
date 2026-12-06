import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { buildPublicRuntimeStatus, loadWorkspaceEnv } from "./env-loader.js";
import { readContextOverview } from "./context-reader.js";
import { processAgentMessage } from "./agent-brain.js";
import { handleLineWebhookRequest } from "./line-webhook.js";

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
  "Referrer-Policy": "no-referrer"
};

function sendJson(httpResponse, statusCode, bodyObject) {
  httpResponse.writeHead(statusCode, {
    ...SECURITY_HEADERS,
    "Content-Type": "application/json; charset=utf-8"
  });
  httpResponse.end(JSON.stringify(bodyObject));
}

function readRequestBody(httpRequest, maxBytes) {
  return new Promise((resolve, reject) => {
    const bodyChunks = [];
    let totalBytes = 0;

    httpRequest.on("data", (chunkBuffer) => {
      totalBytes += chunkBuffer.length;
      if (totalBytes > maxBytes) {
        reject(new Error("BODY_TOO_LARGE"));
        httpRequest.destroy();
        return;
      }
      bodyChunks.push(chunkBuffer);
    });

    httpRequest.on("end", () => {
      resolve(Buffer.concat(bodyChunks).toString("utf8"));
    });

    httpRequest.on("error", (streamError) => {
      reject(streamError);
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
      errorMessage: providerError.message || "AI provider request failed."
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
      errorMessage: webhookError.message || "LINE webhook processing failed."
    });
  }
}

export function createHubServer(options = {}) {
  const workspaceRoot = options.workspaceRoot || WORKSPACE_ROOT;
  const runtimeConfig = options.runtimeConfig || loadWorkspaceEnv(workspaceRoot);
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const awaitLineEvents = options.awaitLineEvents === true;

  return http.createServer(async (httpRequest, httpResponse) => {
    const requestUrl = new URL(httpRequest.url || "/", "http://127.0.0.1");
    const pathname = requestUrl.pathname;

    if (httpRequest.method === "GET" && pathname === "/api/health") {
      sendJson(httpResponse, 200, buildPublicRuntimeStatus(runtimeConfig));
      return;
    }

    if (httpRequest.method === "GET" && pathname === "/api/context") {
      sendJson(httpResponse, 200, { ok: true, overview: readContextOverview(workspaceRoot) });
      return;
    }

    if (httpRequest.method === "POST" && pathname === "/api/chat") {
      await handleChatEndpoint(httpRequest, httpResponse, workspaceRoot, runtimeConfig, fetchImpl);
      return;
    }

    if (httpRequest.method === "POST" && pathname === "/api/line/webhook") {
      await handleLineWebhookEndpoint(
        httpRequest,
        httpResponse,
        workspaceRoot,
        runtimeConfig,
        fetchImpl,
        awaitLineEvents
      );
      return;
    }

    if (httpRequest.method === "GET") {
      serveStaticAsset(pathname, httpResponse);
      return;
    }

    sendJson(httpResponse, 405, { ok: false, errorMessage: "Method not allowed." });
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
