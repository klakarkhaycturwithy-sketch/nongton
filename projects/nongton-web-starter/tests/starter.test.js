import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { DOMAIN_CATALOG, filterDomains } from "../src/features/domains-data.js";
import { buildNongtonCommand } from "../src/features/command-builder.js";

const TEST_DIR = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(TEST_DIR, "..");

function collectFlatKeys(nestedMap, prefix = "") {
  const flatEntries = [];
  for (const [entryKey, entryValue] of Object.entries(nestedMap)) {
    const fullKey = prefix ? `${prefix}.${entryKey}` : entryKey;
    if (entryValue && typeof entryValue === "object" && !Array.isArray(entryValue)) {
      flatEntries.push(...collectFlatKeys(entryValue, fullKey));
    } else {
      flatEntries.push([fullKey, entryValue]);
    }
  }
  return flatEntries;
}

function channelToLinear(channelByte) {
  const srgb = channelByte / 255;
  return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

function computeRelativeLuminance(hexColor) {
  const stripped = hexColor.replace("#", "");
  const red = parseInt(stripped.slice(0, 2), 16);
  const green = parseInt(stripped.slice(2, 4), 16);
  const blue = parseInt(stripped.slice(4, 6), 16);
  return (
    0.2126 * channelToLinear(red) +
    0.7152 * channelToLinear(green) +
    0.0722 * channelToLinear(blue)
  );
}

function computeContrastRatio(foregroundHex, backgroundHex) {
  const lumA = computeRelativeLuminance(foregroundHex);
  const lumB = computeRelativeLuminance(backgroundHex);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

test("th.json and en.json share identical keys with non-empty strings", () => {
  const thDict = JSON.parse(
    fs.readFileSync(path.join(PROJECT_ROOT, "src", "i18n", "th.json"), "utf8")
  );
  const enDict = JSON.parse(
    fs.readFileSync(path.join(PROJECT_ROOT, "src", "i18n", "en.json"), "utf8")
  );

  const thEntries = collectFlatKeys(thDict);
  const enEntries = collectFlatKeys(enDict);
  assert.deepEqual(
    thEntries.map(([entryKey]) => entryKey),
    enEntries.map(([entryKey]) => entryKey)
  );

  for (const [entryKey, entryValue] of [...thEntries, ...enEntries]) {
    assert.equal(typeof entryValue, "string", `${entryKey} must be a string`);
    assert.ok(entryValue.trim().length > 0, `${entryKey} must not be empty`);
  }
});

test("buildNongtonCommand validates prompt length and formats TH/EN commands", () => {
  const shortOutcome = buildNongtonCommand({
    domainId: "web-design-development",
    depthLevel: "normal",
    promptText: "hi",
    langCode: "th"
  });
  assert.equal(shortOutcome.ok, false);
  assert.equal(shortOutcome.errorKey, "builder.errorTooShort");

  const thaiOutcome = buildNongtonCommand({
    domainId: "web-design-development",
    depthLevel: "strict",
    promptText: "สร้างหน้า Landing Page",
    langCode: "th"
  });
  assert.equal(thaiOutcome.ok, true);
  assert.match(thaiOutcome.commandText, /^\/st-orchestrator \[โดเมน: .+ \| ระดับตรวจ: เข้ม\] สร้างหน้า Landing Page$/);

  const englishOutcome = buildNongtonCommand({
    domainId: "research-and-analysis",
    depthLevel: "light",
    promptText: "Compare Vite and Next.js",
    langCode: "en"
  });
  assert.equal(englishOutcome.ok, true);
  assert.match(englishOutcome.commandText, /^\/st-orchestrator \[Domain: Research & Analysis \| Verification: light\] Compare Vite and Next\.js$/);
});

test("filterDomains returns all 7 domains and handles category, search, and empty cases", () => {
  assert.equal(DOMAIN_CATALOG.length, 7);
  assert.equal(filterDomains(DOMAIN_CATALOG, "all", "").length, 7);
  assert.equal(filterDomains(DOMAIN_CATALOG, "web-ux", "").length, 3);
  assert.equal(filterDomains(DOMAIN_CATALOG, "all", "Roblox").length, 1);
  assert.equal(filterDomains(DOMAIN_CATALOG, "all", "วิจัย").length, 0);
  assert.equal(filterDomains(DOMAIN_CATALOG, "all", "ค้นคว้า").length, 1);
  assert.equal(filterDomains(DOMAIN_CATALOG, "all", "xyz-not-found").length, 0);
});

test("Blue & White tokens satisfy WCAG 2.2 AA contrast thresholds", () => {
  const tokenCss = fs.readFileSync(
    path.join(PROJECT_ROOT, "src", "styles", "tokens.css"),
    "utf8"
  );
  const tokenValues = {};
  for (const lineMatch of tokenCss.matchAll(/(--color-[a-z-]+):\s*(#[0-9A-Fa-f]{6})/g)) {
    tokenValues[lineMatch[1]] = lineMatch[2];
  }

  const textPairs = [
    ["--color-text", "--color-bg", 4.5],
    ["--color-text", "--color-surface", 4.5],
    ["--color-text-muted", "--color-bg", 4.5],
    ["--color-text-muted", "--color-surface", 4.5],
    ["--color-primary", "--color-bg", 4.5],
    ["--color-primary", "--color-surface", 4.5],
    ["--color-on-primary", "--color-primary", 4.5],
    ["--color-on-primary", "--color-primary-hover", 4.5],
    ["--color-error", "--color-error-bg", 4.5],
    ["--color-success", "--color-success-bg", 4.5],
    ["--color-border-control", "--color-bg", 3.0]
  ];

  for (const [fgToken, bgToken, minRatio] of textPairs) {
    const ratio = computeContrastRatio(tokenValues[fgToken], tokenValues[bgToken]);
    assert.ok(
      ratio >= minRatio,
      `Expected ${fgToken} on ${bgToken} >= ${minRatio}:1, got ${ratio.toFixed(2)}:1`
    );
  }
});

test("base.css and components.css contain zero hard-coded hex colors", () => {
  const styleFiles = ["base.css", "components.css"];
  const hexPattern = /#[0-9a-fA-F]{3,8}\b/g;

  for (const styleFile of styleFiles) {
    const cssSource = fs.readFileSync(
      path.join(PROJECT_ROOT, "src", "styles", styleFile),
      "utf8"
    );
    const rawHexMatches = cssSource.match(hexPattern) || [];
    assert.deepEqual(
      rawHexMatches,
      [],
      `${styleFile} should use CSS tokens only, found: ${rawHexMatches.join(", ")}`
    );
  }
});
