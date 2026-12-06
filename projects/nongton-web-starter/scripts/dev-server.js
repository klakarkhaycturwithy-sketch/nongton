import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SERVER_DIR = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(SERVER_DIR, "..");
const HOST = "127.0.0.1";
const PORT = Number(process.env.PORT || 4173);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".md": "text/markdown; charset=utf-8"
};

function resolveSafeFilePath(requestUrl) {
  const cleanUrl = (requestUrl || "/").split("?")[0];
  const relativeTarget = cleanUrl === "/" ? "index.html" : cleanUrl.replace(/^\/+/, "");
  const resolvedPath = path.resolve(PROJECT_ROOT, relativeTarget);
  const rootPrefix = PROJECT_ROOT + path.sep;
  if (resolvedPath !== PROJECT_ROOT && !resolvedPath.startsWith(rootPrefix)) {
    return null;
  }
  return resolvedPath;
}

function serveStaticFile(httpRequest, httpResponse) {
  const filePath = resolveSafeFilePath(httpRequest.url);
  if (!filePath) {
    httpResponse.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    httpResponse.end("Forbidden");
    return;
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    httpResponse.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    httpResponse.end("Not Found");
    return;
  }

  const extension = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[extension] || "application/octet-stream";
  const fileBuffer = fs.readFileSync(filePath);
  httpResponse.writeHead(200, { "Content-Type": contentType });
  httpResponse.end(fileBuffer);
}

const server = http.createServer(serveStaticFile);

server.listen(PORT, HOST, () => {
  console.log(`nongton-web-starter running at http://${HOST}:${PORT}`);
});
