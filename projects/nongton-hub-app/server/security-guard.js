import crypto from "node:crypto";

const DEFAULT_WINDOW_MS = 60000;
const DEFAULT_MAX_REQUESTS = 20;
const MAX_TRACKED_BUCKETS = 2000;

export function extractClientAddress(httpRequest) {
  const forwardedHeader = String(httpRequest.headers?.["x-forwarded-for"] || "");
  if (forwardedHeader) {
    const firstHop = forwardedHeader.split(",")[0].trim();
    if (firstHop) {
      return firstHop;
    }
  }
  return String(httpRequest.socket?.remoteAddress || "unknown");
}

function extractProvidedToken(httpRequest) {
  const headerToken = String(httpRequest.headers?.["x-hub-token"] || "").trim();
  if (headerToken) {
    return headerToken;
  }
  const authHeader = String(httpRequest.headers?.authorization || "").trim();
  if (authHeader.toLowerCase().startsWith("bearer ")) {
    return authHeader.slice(7).trim();
  }
  return "";
}

export function verifyAccessToken(httpRequest, expectedToken) {
  const cleanExpected = String(expectedToken || "").trim();
  if (!cleanExpected) {
    return true;
  }
  const providedToken = extractProvidedToken(httpRequest);
  if (!providedToken) {
    return false;
  }
  const expectedDigest = crypto.createHash("sha256").update(cleanExpected, "utf8").digest();
  const providedDigest = crypto.createHash("sha256").update(providedToken, "utf8").digest();
  return crypto.timingSafeEqual(expectedDigest, providedDigest);
}

function pruneExpiredBuckets(bucketMap, nowMs) {
  if (bucketMap.size < MAX_TRACKED_BUCKETS) {
    return;
  }
  for (const [bucketKey, bucketEntry] of bucketMap.entries()) {
    if (nowMs >= bucketEntry.resetAtMs) {
      bucketMap.delete(bucketKey);
    }
  }
}

export function createRateLimiter(options = {}) {
  const windowMs = Number(options.windowMs) > 0 ? Number(options.windowMs) : DEFAULT_WINDOW_MS;
  const maxRequests =
    Number(options.maxRequests) > 0 ? Number(options.maxRequests) : DEFAULT_MAX_REQUESTS;
  const bucketMap = new Map();

  return {
    consume(clientAddress, nowMs = Date.now()) {
      pruneExpiredBuckets(bucketMap, nowMs);
      const clientKey = String(clientAddress || "unknown");
      let activeBucket = bucketMap.get(clientKey);
      if (!activeBucket || nowMs >= activeBucket.resetAtMs) {
        activeBucket = { count: 0, resetAtMs: nowMs + windowMs };
        bucketMap.set(clientKey, activeBucket);
      }

      if (activeBucket.count >= maxRequests) {
        const retryAfterSeconds = Math.max(1, Math.ceil((activeBucket.resetAtMs - nowMs) / 1000));
        return { allowed: false, remainingCount: 0, retryAfterSeconds };
      }

      activeBucket.count += 1;
      return {
        allowed: true,
        remainingCount: Math.max(0, maxRequests - activeBucket.count),
        retryAfterSeconds: 0
      };
    }
  };
}
