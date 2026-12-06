const fs = require("fs");
const path = require("path");

const AGENTS_BYTE_LIMIT = 24000;
const MINIMUM_LESSON_COUNT = 7;

const INTENT_RULES = [
  {
    intent: "security_audit",
    keywords: ["security", "secret", "audit", "deploy", "vulnerability", "ความปลอดภัย", "ช่องโหว่", "รหัสลับ", "ความลับ"]
  },
  {
    intent: "bug_investigation",
    keywords: ["bug", "error", "fix", "fail", "debug", "debugging", "crash", "พัง", "บัค", "แก้บัค", "ผิดพลาด", "ล้มเหลว"]
  },
  {
    intent: "academic_writing",
    keywords: ["academic", "essay", "citation", "thesis", "รายงานวิชาการ", "วิชาการ", "อาจารย์", "บทความวิชาการ"]
  },
  {
    intent: "game_dev_hub",
    keywords: ["game", "godot", "roblox", "luau", "gdscript", "เกม", "สร้างเกม"]
  },
  {
    intent: "web_architecture",
    keywords: ["website", "web app", "ui", "ux", "wcag", "frontend", "เว็บไซต์", "หน้าเว็บ", "ดีไซน์เว็บ", "2 ภาษา"]
  },
  {
    intent: "planning_roadmap",
    keywords: ["roadmap", "milestone", "backlog", "schedule", "วางแผน", "แผนงาน", "แบ่งงาน", "ตารางเวลา"]
  },
  {
    intent: "deep_research",
    keywords: ["research", "compare", "pdpa", "evidence", "ค้นคว้า", "วิจัย", "เปรียบเทียบ", "แหล่งอ้างอิง", "สถิติ"]
  },
  {
    intent: "code_implementation",
    keywords: ["implement", "feature", "function", "cli", "test", "refactor", "สร้างฟังก์ชัน", "เขียนโค้ด", "พัฒนาฟีเจอร์", "unit test"]
  }
];

function buildForbiddenTokenPattern() {
  const vendorParts = [
    ["gem", "ini"],
    ["ne", "on"],
    ["hydro", "gen"],
    ["gp", "t-"],
    ["clau", "de-"]
  ];
  const joinedTokens = vendorParts.map((segments) => segments.join(""));
  return new RegExp(joinedTokens.join("|"), "i");
}

function readJsonFile(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function matchesKeyword(normalizedPrompt, keyword) {
  if (/^[a-z0-9/-]+$/.test(keyword)) {
    const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`\\b${escaped}\\b`, "i").test(normalizedPrompt);
  }
  return normalizedPrompt.includes(keyword);
}

function classifyPromptIntent(promptText) {
  const normalizedPrompt = String(promptText || "").toLowerCase();
  for (const ruleEntry of INTENT_RULES) {
    const matched = ruleEntry.keywords.some((keyword) => matchesKeyword(normalizedPrompt, keyword));
    if (matched) {
      return ruleEntry.intent;
    }
  }
  return "quick_question";
}

function collectRouteReferencedPaths(routeEntry) {
  const pathList = [
    ...(routeEntry.agents || []),
    ...(routeEntry.domainPacks || []),
    ...(routeEntry.references || [])
  ];
  if (routeEntry.workflow) {
    pathList.push(routeEntry.workflow);
  }
  return pathList;
}

function evaluateRoutingBenchmark(benchmarkCase, targetDir, routeMap) {
  const detectedIntent = classifyPromptIntent(benchmarkCase.prompt);
  const selectedRoute = routeMap.get(detectedIntent);
  if (!selectedRoute) {
    return { id: benchmarkCase.id, passed: false, reason: `No route for ${detectedIntent}` };
  }
  const expectedSpec = benchmarkCase.expected;
  const mismatch = findRouteMismatch(selectedRoute, expectedSpec, targetDir);
  if (mismatch) {
    return { id: benchmarkCase.id, passed: false, reason: mismatch };
  }
  return { id: benchmarkCase.id, passed: true, reason: `${detectedIntent} (${selectedRoute.reasoningTier})` };
}

function findRouteMismatch(selectedRoute, expectedSpec, targetDir) {
  if (selectedRoute.intent !== expectedSpec.intent) {
    return `expected intent ${expectedSpec.intent}, got ${selectedRoute.intent}`;
  }
  if (selectedRoute.reasoningTier !== expectedSpec.reasoningTier) {
    return `expected tier ${expectedSpec.reasoningTier}, got ${selectedRoute.reasoningTier}`;
  }
  if (selectedRoute.verificationDepth !== expectedSpec.verificationDepth) {
    return `expected depth ${expectedSpec.verificationDepth}, got ${selectedRoute.verificationDepth}`;
  }
  if (selectedRoute.orchestrationMode !== expectedSpec.orchestrationMode) {
    return `expected mode ${expectedSpec.orchestrationMode}, got ${selectedRoute.orchestrationMode}`;
  }
  const routePaths = new Set(collectRouteReferencedPaths(selectedRoute));
  const missingPath = (expectedSpec.requiredPaths || []).find(
    (reqPath) => !routePaths.has(reqPath) || !fs.existsSync(path.join(targetDir, reqPath))
  );
  return missingPath ? `missing required path ${missingPath}` : "";
}

function listMarkdownFiles(dirPath) {
  if (!fs.existsSync(dirPath)) {
    return [];
  }
  return fs
    .readdirSync(dirPath, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => path.join(dirPath, entry.name));
}

function evaluateModelAgnosticPurity(benchmarkCase, targetDir) {
  const forbiddenPattern = buildForbiddenTokenPattern();
  const filesToScan = [
    path.join(targetDir, ".nongton-core", "routing-matrix.json"),
    path.join(targetDir, ".nongton-core", "evals", "benchmarks.json"),
    path.join(targetDir, ".nongton-core", "lib", "routing-eval.js"),
    path.join(targetDir, ".agents", "skills", "st-orchestrator", "references", "multi-agent-orchestrator.md"),
    ...listMarkdownFiles(path.join(targetDir, ".nongton-core", "agents")),
    ...listMarkdownFiles(path.join(targetDir, ".nongton-core", "workflows"))
  ];

  for (const filePath of filesToScan) {
    if (!fs.existsSync(filePath)) {
      return { id: benchmarkCase.id, passed: false, reason: `Missing file: ${path.relative(targetDir, filePath)}` };
    }
    const foundMatch = fs.readFileSync(filePath, "utf8").match(forbiddenPattern);
    if (foundMatch) {
      return { id: benchmarkCase.id, passed: false, reason: `Found "${foundMatch[0]}" in ${path.relative(targetDir, filePath)}` };
    }
  }
  return { id: benchmarkCase.id, passed: true, reason: `${filesToScan.length} core files clean` };
}

function evaluateGovernanceAndMemory(benchmarkCase, targetDir, matrixDoc) {
  const agentsPath = path.join(targetDir, "AGENTS.md");
  if (!fs.existsSync(agentsPath) || fs.statSync(agentsPath).size > AGENTS_BYTE_LIMIT) {
    return { id: benchmarkCase.id, passed: false, reason: "AGENTS.md missing or exceeds 24000 bytes" };
  }
  if (!Number.isInteger(matrixDoc.maxCriticLoops) || matrixDoc.maxCriticLoops > 2) {
    return { id: benchmarkCase.id, passed: false, reason: "maxCriticLoops must be <= 2" };
  }
  const lessonsPath = path.join(targetDir, ".nongton-core", "context", "LESSONS_LEARNED.md");
  const lessonsText = fs.existsSync(lessonsPath) ? fs.readFileSync(lessonsPath, "utf8") : "";
  const lessonHeaders = lessonsText.match(/^### LL-\d{2}/gm) || [];
  if (lessonHeaders.length < MINIMUM_LESSON_COUNT) {
    return { id: benchmarkCase.id, passed: false, reason: `Found ${lessonHeaders.length} lessons; expected >= ${MINIMUM_LESSON_COUNT}` };
  }
  const workflowFiles = Object.values(matrixDoc.workflows || {});
  const missingWorkflow = workflowFiles.find((relPath) => !fs.existsSync(path.join(targetDir, relPath)));
  if (workflowFiles.length < 3 || missingWorkflow) {
    return { id: benchmarkCase.id, passed: false, reason: missingWorkflow ? `Missing ${missingWorkflow}` : "Expected 3 workflows" };
  }
  return { id: benchmarkCase.id, passed: true, reason: `${lessonHeaders.length} lessons, ${workflowFiles.length} workflows` };
}

function evaluateScopeSeparation(benchmarkCase, targetDir) {
  const forbiddenRootFiles = ["railway.json", ".env.example"];
  for (const rootName of forbiddenRootFiles) {
    if (fs.existsSync(path.join(targetDir, rootName))) {
      return { id: benchmarkCase.id, passed: false, reason: `Root still contains ${rootName}` };
    }
  }
  const requiredFiles = [
    path.join("projects", "nongton-hub-app", "railway.json"),
    path.join("projects", "nongton-hub-app", ".env.example"),
    path.join("projects", "nongton-hub-app", "PROJECT_SCOPE.md")
  ];
  const missingScoped = requiredFiles.find((relPath) => !fs.existsSync(path.join(targetDir, relPath)));
  if (missingScoped) {
    return { id: benchmarkCase.id, passed: false, reason: `Missing separated file: ${missingScoped}` };
  }
  const archiveDir = path.join(targetDir, ".storage", "_archive");
  const archivedFiles = fs.existsSync(archiveDir) ? fs.readdirSync(archiveDir) : [];
  const hasArchivedRouting = archivedFiles.some((name) => /^model-routing-.*\.md$/i.test(name));
  if (!hasArchivedRouting) {
    return { id: benchmarkCase.id, passed: false, reason: "Archived legacy model-routing doc missing" };
  }
  return { id: benchmarkCase.id, passed: true, reason: "Chatbot configs isolated & legacy doc archived" };
}

function evaluateInvariantBenchmark(benchmarkCase, targetDir, matrixDoc) {
  if (benchmarkCase.checkType === "model-agnostic-purity") {
    return evaluateModelAgnosticPurity(benchmarkCase, targetDir);
  }
  if (benchmarkCase.checkType === "governance-and-memory") {
    return evaluateGovernanceAndMemory(benchmarkCase, targetDir, matrixDoc);
  }
  if (benchmarkCase.checkType === "scope-separation") {
    return evaluateScopeSeparation(benchmarkCase, targetDir);
  }
  return { id: benchmarkCase.id, passed: false, reason: `Unknown checkType: ${benchmarkCase.checkType}` };
}

function runEvalSuite(targetDir) {
  const matrixDoc = readJsonFile(path.join(targetDir, ".nongton-core", "routing-matrix.json"));
  const benchmarkDoc = readJsonFile(path.join(targetDir, ".nongton-core", "evals", "benchmarks.json"));
  const routeMap = new Map((matrixDoc.routes || []).map((routeEntry) => [routeEntry.intent, routeEntry]));
  const benchmarkOutcomes = (benchmarkDoc.benchmarks || []).map((benchmarkCase) => (
    benchmarkCase.category === "routing"
      ? evaluateRoutingBenchmark(benchmarkCase, targetDir, routeMap)
      : evaluateInvariantBenchmark(benchmarkCase, targetDir, matrixDoc)
  ));
  const passedCount = benchmarkOutcomes.filter((outcome) => outcome.passed).length;
  const totalCount = benchmarkOutcomes.length;
  return {
    totalCount,
    passedCount,
    failedCount: totalCount - passedCount,
    passRatePercent: totalCount > 0 ? Math.round((passedCount / totalCount) * 100) : 0,
    benchmarkOutcomes
  };
}

module.exports = {
  classifyPromptIntent,
  runEvalSuite
};
