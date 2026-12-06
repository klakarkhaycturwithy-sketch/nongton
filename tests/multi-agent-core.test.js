const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const REPO_ROOT = path.resolve(__dirname, "..");
const AGENTS_DIR = path.join(REPO_ROOT, ".nongton-core", "agents");
const MATRIX_PATH = path.join(REPO_ROOT, ".nongton-core", "routing-matrix.json");
const ORCHESTRATOR_REF = path.join(
  REPO_ROOT,
  ".agents",
  "skills",
  "nongton",
  "references",
  "multi-agent-orchestrator.md"
);

const REQUIRED_AGENT_FILES = [
  "handoff-schema.md",
  "researcher.md",
  "architect.md",
  "builder.md",
  "critic-redteam.md",
  "qa-verifier.md"
];

const VENDOR_MODEL_PATTERN = /gemini|neon|hydrogen|gpt-|claude-/i;
const ALLOWED_TIERS = new Set(["fast-high", "deep-high"]);
const ALLOWED_DEPTHS = new Set(["light", "normal", "strict"]);
const ALLOWED_MODES = new Set(["single", "parallel-critic"]);

function assertRelativePathsExist(relativePaths, routeIntent) {
  for (const relativePath of relativePaths) {
    const absolutePath = path.join(REPO_ROOT, relativePath);
    assert.ok(
      fs.existsSync(absolutePath),
      `Route "${routeIntent}" references missing file: ${relativePath}`
    );
  }
}

test("all 6 sub-agent profile and handoff files exist and are non-empty", () => {
  for (const fileName of REQUIRED_AGENT_FILES) {
    const filePath = path.join(AGENTS_DIR, fileName);
    assert.ok(fs.existsSync(filePath), `Missing agent profile: ${fileName}`);
    const content = fs.readFileSync(filePath, "utf8").trim();
    assert.ok(content.length > 100, `Agent profile too short: ${fileName}`);
  }
});

test("routing-matrix.json is valid, model-agnostic, and all referenced files exist", () => {
  const matrixDoc = JSON.parse(fs.readFileSync(MATRIX_PATH, "utf8"));
  assert.equal(matrixDoc.policy, "model-agnostic-capability-routing");
  assert.ok(Array.isArray(matrixDoc.routes) && matrixDoc.routes.length >= 6);
  assertRelativePathsExist([matrixDoc.handoffSchema, matrixDoc.episodicMemory], "root");
  assertRelativePathsExist(Object.values(matrixDoc.workflows || {}), "workflows");

  for (const routeEntry of matrixDoc.routes) {
    assert.ok(ALLOWED_TIERS.has(routeEntry.reasoningTier), `Invalid tier in ${routeEntry.intent}`);
    assert.ok(ALLOWED_DEPTHS.has(routeEntry.verificationDepth), `Invalid depth in ${routeEntry.intent}`);
    assert.ok(ALLOWED_MODES.has(routeEntry.orchestrationMode), `Invalid mode in ${routeEntry.intent}`);
    assertRelativePathsExist(routeEntry.agents, routeEntry.intent);
    assertRelativePathsExist(routeEntry.domainPacks, routeEntry.intent);
    assertRelativePathsExist(routeEntry.references, routeEntry.intent);
    if (routeEntry.workflow) {
      assertRelativePathsExist([routeEntry.workflow], routeEntry.intent);
    }
  }
});

test("Multi-Agent Core files contain zero vendor or model-specific identifiers", () => {
  const workflowFiles = [
    "README.md",
    "deep-research-verify.md",
    "feature-build-critic-qa.md",
    "debug-root-cause.md"
  ].map((fileName) => path.join(REPO_ROOT, ".nongton-core", "workflows", fileName));

  const coreFilesToScan = [
    MATRIX_PATH,
    ORCHESTRATOR_REF,
    path.join(REPO_ROOT, ".nongton-core", "evals", "benchmarks.json"),
    path.join(REPO_ROOT, ".nongton-core", "lib", "routing-eval.js"),
    ...workflowFiles,
    ...REQUIRED_AGENT_FILES.map((fileName) => path.join(AGENTS_DIR, fileName))
  ];

  for (const filePath of coreFilesToScan) {
    const fileText = fs.readFileSync(filePath, "utf8");
    const matchedVendor = fileText.match(VENDOR_MODEL_PATTERN);
    assert.equal(
      matchedVendor,
      null,
      `Found vendor/model token "${matchedVendor ? matchedVendor[0] : ""}" in ${path.relative(REPO_ROOT, filePath)}`
    );
  }
});

test("chatbot app configs are separated into projects/nongton-hub-app and legacy model-routing is archived", () => {
  assert.equal(fs.existsSync(path.join(REPO_ROOT, "railway.json")), false);
  assert.equal(fs.existsSync(path.join(REPO_ROOT, ".env.example")), false);
  assert.ok(fs.existsSync(path.join(REPO_ROOT, "projects", "nongton-hub-app", "railway.json")));
  assert.ok(fs.existsSync(path.join(REPO_ROOT, "projects", "nongton-hub-app", ".env.example")));
  assert.ok(fs.existsSync(path.join(REPO_ROOT, "projects", "nongton-hub-app", "PROJECT_SCOPE.md")));

  const legacyRoutingPath = path.join(
    REPO_ROOT,
    ".agents",
    "skills",
    "nongton",
    "references",
    "model-routing.md"
  );
  const archivedRoutingPath = path.join(
    REPO_ROOT,
    ".storage",
    "_archive",
    "model-routing-gemini-v2.1.md"
  );
  assert.equal(fs.existsSync(legacyRoutingPath), false);
  assert.ok(fs.existsSync(archivedRoutingPath));
  assert.ok(fs.existsSync(path.join(REPO_ROOT, ".nongton-core", "context", "LESSONS_LEARNED.md")));
});
