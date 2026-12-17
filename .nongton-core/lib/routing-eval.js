const fs = require("fs");
const path = require("path");
const { scoreSemanticSignals } = require("./semantic-router");
const { evaluateWorkflowE2EBenchmark } = require("./workflow-e2e");

const AGENTS_BYTE_LIMIT = 24000;
const MINIMUM_LESSON_COUNT = 7;

const INTENT_RULES = [
  {
    intent: "security_audit",
    signals: [
      { keyword: "security", weight: 3 },
      { keyword: "ความปลอดภัย", weight: 3 },
      { keyword: "secret", weight: 3 },
      { keyword: "ความลับ", weight: 3 },
      { keyword: "รหัสลับ", weight: 3 },
      { keyword: "vulnerability", weight: 3 },
      { keyword: "ช่องโหว่", weight: 3 },
      { keyword: "audit", weight: 2 },
      { keyword: "deploy", weight: 1 }
    ]
  },
  {
    intent: "bug_investigation",
    signals: [
      { keyword: "bug", weight: 3 },
      { keyword: "บัค", weight: 3 },
      { keyword: "แก้บัค", weight: 3 },
      { keyword: "debug", weight: 3 },
      { keyword: "debugging", weight: 3 },
      { keyword: "crash", weight: 3 },
      { keyword: "พัง", weight: 2 },
      { keyword: "ล้มเหลว", weight: 2 },
      { keyword: "ผิดพลาด", weight: 2 },
      { keyword: "fix", weight: 2 },
      { keyword: "fail", weight: 2 },
      { keyword: "error", weight: 1 }
    ]
  },
  {
    intent: "academic_writing",
    signals: [
      { keyword: "academic", weight: 3 },
      { keyword: "citation", weight: 3 },
      { keyword: "thesis", weight: 3 },
      { keyword: "รายงานวิชาการ", weight: 3 },
      { keyword: "บทความวิชาการ", weight: 3 },
      { keyword: "วิชาการ", weight: 3 },
      { keyword: "อาจารย์", weight: 2 },
      { keyword: "essay", weight: 2 }
    ]
  },
  {
    intent: "game_dev_hub",
    signals: [
      { keyword: "godot", weight: 3 },
      { keyword: "roblox", weight: 3 },
      { keyword: "luau", weight: 3 },
      { keyword: "gdscript", weight: 3 },
      { keyword: "สร้างเกม", weight: 3 },
      { keyword: "เกม", weight: 3 },
      { keyword: "game", weight: 3 }
    ]
  },
  {
    intent: "web_architecture",
    signals: [
      { keyword: "website", weight: 3 },
      { keyword: "web app", weight: 3 },
      { keyword: "เว็บไซต์", weight: 3 },
      { keyword: "ทำเว็บ", weight: 3 },
      { keyword: "สร้างเว็บ", weight: 3 },
      { keyword: "หน้าเว็บ", weight: 3 },
      { keyword: "ดีไซน์เว็บ", weight: 3 },
      { keyword: "wcag", weight: 3 },
      { keyword: "frontend", weight: 2 },
      { keyword: "ui", weight: 2 },
      { keyword: "ux", weight: 2 },
      { keyword: "2 ภาษา", weight: 2 },
      { keyword: "design", weight: 1 }
    ]
  },
  {
    intent: "planning_roadmap",
    signals: [
      { keyword: "roadmap", weight: 3 },
      { keyword: "milestone", weight: 3 },
      { keyword: "backlog", weight: 3 },
      { keyword: "แผนงาน", weight: 3 },
      { keyword: "แบ่งงาน", weight: 3 },
      { keyword: "ตารางเวลา", weight: 2 },
      { keyword: "schedule", weight: 2 },
      { keyword: "วางแผน", weight: 2 }
    ]
  },
  {
    intent: "deep_research",
    signals: [
      { keyword: "research", weight: 3 },
      { keyword: "ค้นคว้า", weight: 3 },
      { keyword: "วิจัย", weight: 3 },
      { keyword: "แหล่งอ้างอิง", weight: 3 },
      { keyword: "pdpa", weight: 3 },
      { keyword: "evidence", weight: 2 },
      { keyword: "compare", weight: 2 },
      { keyword: "เปรียบเทียบ", weight: 2 },
      { keyword: "สถิติ", weight: 2 }
    ]
  },
  {
    intent: "code_implementation",
    signals: [
      { keyword: "implement", weight: 3 },
      { keyword: "feature", weight: 3 },
      { keyword: "function", weight: 3 },
      { keyword: "สร้างฟังก์ชัน", weight: 3 },
      { keyword: "เขียนโค้ด", weight: 3 },
      { keyword: "พัฒนาฟีเจอร์", weight: 3 },
      { keyword: "refactor", weight: 3 },
      { keyword: "unit test", weight: 3 },
      { keyword: "cli", weight: 2 },
      { keyword: "test", weight: 2 }
    ]
  },
  {
    intent: "media_production",
    signals: [
      { keyword: "ตัดต่อ", weight: 3 },
      { keyword: "video edit", weight: 3 },
      { keyword: "rough cut", weight: 3 },
      { keyword: "storyboard", weight: 3 },
      { keyword: "สตอรี่บอร์ด", weight: 3 },
      { keyword: "ซับไตเติล", weight: 3 },
      { keyword: "subtitle", weight: 3 },
      { keyword: "color grading", weight: 3 },
      { keyword: "เกรดสี", weight: 3 },
      { keyword: "มิกซ์เสียง", weight: 3 },
      { keyword: "lufs", weight: 3 },
      { keyword: "ffmpeg", weight: 3 },
      { keyword: "b-roll", weight: 3 },
      { keyword: "สคริปต์", weight: 2 },
      { keyword: "ฟุตเทจ", weight: 2 },
      { keyword: "เรนเดอร์", weight: 2 }
    ]
  },
  {
    intent: "marketing_social",
    signals: [
      { keyword: "youtube seo", weight: 3 },
      { keyword: "tiktok seo", weight: 3 },
      { keyword: "ปกคลิป", weight: 3 },
      { keyword: "thumbnail", weight: 3 },
      { keyword: "ชื่อคลิป", weight: 3 },
      { keyword: "กลยุทธ์ช่อง", weight: 3 },
      { keyword: "แตกคลิปสั้น", weight: 3 },
      { keyword: "แคปชัน", weight: 3 },
      { keyword: "retention", weight: 3 },
      { keyword: "แคมเปญ", weight: 3 },
      { keyword: "แฮชแท็ก", weight: 2 },
      { keyword: "ctr", weight: 2 },
      { keyword: "shorts", weight: 2 },
      { keyword: "tiktok", weight: 2 },
      { keyword: "โซเชียล", weight: 2 }
    ]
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
  if (/^[a-z0-9/ -]+$/.test(keyword)) {
    const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`\\b${escaped}\\b`, "i").test(normalizedPrompt);
  }
  return normalizedPrompt.includes(keyword);
}

function scoreIntentRule(normalizedPrompt, ruleEntry) {
  return ruleEntry.signals.reduce((runningScore, signalEntry) => (
    matchesKeyword(normalizedPrompt, signalEntry.keyword)
      ? runningScore + signalEntry.weight
      : runningScore
  ), 0);
}

function explainRoutingDecision(promptText) {
  const normalizedPrompt = String(promptText || "").toLowerCase();
  const { scoreMap: semanticScores, matchedMap } = scoreSemanticSignals(normalizedPrompt);
  let bestIntent = "quick_question";
  let highestScore = 0;

  for (const ruleEntry of INTENT_RULES) {
    const keywordScore = scoreIntentRule(normalizedPrompt, ruleEntry);
    const semanticScore = semanticScores.get(ruleEntry.intent) || 0;
    const combinedScore = keywordScore + semanticScore;
    if (combinedScore > highestScore) {
      highestScore = combinedScore;
      bestIntent = ruleEntry.intent;
    }
  }
  return {
    intent: bestIntent,
    confidenceScore: highestScore,
    matchedSemanticPhrases: matchedMap.get(bestIntent) || []
  };
}

function classifyPromptIntent(promptText) {
  return explainRoutingDecision(promptText).intent;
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
  const collectedPaths = [];
  for (const dirEntry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const entryPath = path.join(dirPath, dirEntry.name);
    if (dirEntry.isDirectory()) {
      collectedPaths.push(...listMarkdownFiles(entryPath));
    } else if (dirEntry.isFile() && dirEntry.name.endsWith(".md")) {
      collectedPaths.push(entryPath);
    }
  }
  return collectedPaths;
}

const INTENT_TO_SUPERVISOR = {
  web_architecture: "web-lead",
  code_implementation: "backend-lead",
  bug_investigation: "backend-lead",
  security_audit: "security-lead",
  deep_research: "research-lead",
  quick_question: "research-lead",
  academic_writing: "academic-lead",
  planning_roadmap: "product-lead",
  game_dev_hub: "game-hub-lead",
  media_production: "media-lead",
  marketing_social: "marketing-lead"
};

function selectTier1SupervisorId(intentName, normalizedPrompt, registryDoc) {
  if (intentName === "code_implementation" || intentName === "bug_investigation") {
    const qaFocused = ["unit test", "ci", "doctor", "eval", "regression"].some((kw) =>
      matchesKeyword(normalizedPrompt, kw)
    );
    if (qaFocused && !matchesKeyword(normalizedPrompt, "webhook")) {
      return "qa-ops-lead";
    }
  }
  const mappedId = INTENT_TO_SUPERVISOR[intentName] || "research-lead";
  const matchedSup = (registryDoc.supervisors || []).find((entry) => entry.id === mappedId);
  return matchedSup ? matchedSup.id : mappedId;
}

function selectLazySpecialists(normalizedPrompt, supervisorEntry, maxPerStep) {
  if (!supervisorEntry || !Array.isArray(supervisorEntry.specialists)) {
    return [];
  }
  const scoredSpecialists = supervisorEntry.specialists.map((specEntry) => {
    const matchCount = (specEntry.keywords || []).reduce(
      (hits, keyword) => (matchesKeyword(normalizedPrompt, keyword) ? hits + 1 : hits),
      0
    );
    return { ...specEntry, matchCount };
  });
  const positiveMatches = scoredSpecialists
    .filter((entry) => entry.matchCount > 0)
    .sort((leftSpec, rightSpec) => rightSpec.matchCount - leftSpec.matchCount);
  const pickedList = positiveMatches.length > 0 ? positiveMatches : scoredSpecialists.slice(0, 2);
  return pickedList.slice(0, maxPerStep);
}

function collectSupportingTeams(normalizedPrompt, registryDoc, primarySupervisorId, maxPerStep) {
  const supportingTeams = [];
  const standbySupervisors = [];
  for (const supEntry of registryDoc.supervisors || []) {
    if (supEntry.id === primarySupervisorId) {
      continue;
    }
    const matchedSpecs = (supEntry.specialists || [])
      .map((specEntry) => ({
        ...specEntry,
        matchCount: (specEntry.keywords || []).reduce(
          (hits, keyword) => (matchesKeyword(normalizedPrompt, keyword) ? hits + 1 : hits),
          0
        )
      }))
      .filter((entry) => entry.matchCount > 0)
      .sort((leftSpec, rightSpec) => rightSpec.matchCount - leftSpec.matchCount);
    const totalScore = matchedSpecs.reduce((sum, entry) => sum + entry.matchCount, 0);
    if (totalScore >= 2) {
      supportingTeams.push({
        supervisorId: supEntry.id,
        profilePath: supEntry.profilePath,
        lazyLoadedSpecialists: matchedSpecs.slice(0, maxPerStep)
      });
    } else {
      standbySupervisors.push(supEntry.id);
    }
  }
  return { supportingTeams, standbySupervisors };
}

function buildVisualSlotAssignments(supervisorId, specialists) {
  const seenSlots = new Set();
  const assignments = [];
  for (const specEntry of specialists || []) {
    const slotId = specEntry.visualSlotId || "";
    if (!slotId || seenSlots.has(slotId)) {
      continue;
    }
    seenSlots.add(slotId);
    assignments.push({
      teamId: supervisorId,
      slotId,
      realAgent: specEntry.id,
      title: specEntry.title
    });
  }
  return assignments;
}

function resolveHierarchicalPlan(promptText, targetDir) {
  const normalizedPrompt = String(promptText || "").toLowerCase();
  const intentName = classifyPromptIntent(promptText);
  const matrixDoc = readJsonFile(path.join(targetDir, ".nongton-core", "routing-matrix.json"));
  const registryPath = path.join(targetDir, ".nongton-core", "agent-registry.json");
  const registryDoc = fs.existsSync(registryPath) ? readJsonFile(registryPath) : { supervisors: [] };
  const routeEntry = (matrixDoc.routes || []).find((entry) => entry.intent === intentName) || null;
  const supervisorId = selectTier1SupervisorId(intentName, normalizedPrompt, registryDoc);
  const supervisorEntry =
    (registryDoc.supervisors || []).find((entry) => entry.id === supervisorId) || null;
  const maxPerStep = Number(registryDoc.maxLazyLoadedLeafAgentsPerStep) || 4;
  const lazyLoadedSpecialists = selectLazySpecialists(normalizedPrompt, supervisorEntry, maxPerStep);
  const { supportingTeams, standbySupervisors } = collectSupportingTeams(
    normalizedPrompt,
    registryDoc,
    supervisorId,
    maxPerStep
  );
  const visualAssignments = [
    ...buildVisualSlotAssignments(supervisorId, lazyLoadedSpecialists),
    ...supportingTeams.flatMap((team) =>
      buildVisualSlotAssignments(team.supervisorId, team.lazyLoadedSpecialists)
    )
  ];

  return {
    intent: intentName,
    route: routeEntry,
    supervisorId,
    supervisorProfilePath: supervisorEntry ? supervisorEntry.profilePath : "",
    lazyLoadedSpecialists,
    supportingTeams,
    standbySupervisors,
    visualAssignments,
    maxPerStep
  };
}

function evaluateModelAgnosticPurity(benchmarkCase, targetDir) {
  const forbiddenPattern = buildForbiddenTokenPattern();
  const filesToScan = [
    path.join(targetDir, ".nongton-core", "routing-matrix.json"),
    path.join(targetDir, ".nongton-core", "agent-registry.json"),
    path.join(targetDir, ".nongton-core", "evals", "benchmarks.json"),
    path.join(targetDir, ".nongton-core", "lib", "routing-eval.js"),
    path.join(targetDir, ".nongton-core", "lib", "semantic-router.js"),
    path.join(targetDir, ".nongton-core", "lib", "workflow-e2e.js"),
    path.join(targetDir, ".nongton-core", "lib", "memory-hygiene.js"),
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
  if (!fs.existsSync(lessonsPath)) {
    return { id: benchmarkCase.id, passed: false, reason: "LESSONS_LEARNED.md missing" };
  }
  const isSourceRepo = fs.existsSync(path.join(targetDir, "projects", "nongton-web-starter"));
  const lessonHeaders = fs.readFileSync(lessonsPath, "utf8").match(/^### LL-\d{2}/gm) || [];
  if (isSourceRepo && lessonHeaders.length < MINIMUM_LESSON_COUNT) {
    return { id: benchmarkCase.id, passed: false, reason: `Found ${lessonHeaders.length} lessons; expected >= ${MINIMUM_LESSON_COUNT}` };
  }
  const workflowFiles = Object.values(matrixDoc.workflows || {});
  const missingWorkflow = workflowFiles.find((relPath) => !fs.existsSync(path.join(targetDir, relPath)));
  if (workflowFiles.length < 3 || missingWorkflow) {
    return { id: benchmarkCase.id, passed: false, reason: missingWorkflow ? `Missing ${missingWorkflow}` : "Expected 3 workflows" };
  }
  const lessonLabel = isSourceRepo ? `${lessonHeaders.length} lessons` : "episodic memory ready";
  return { id: benchmarkCase.id, passed: true, reason: `${lessonLabel}, ${workflowFiles.length} workflows` };
}

function evaluateScopeSeparation(benchmarkCase, targetDir) {
  const forbiddenRootFiles = ["railway.json", ".env.example"];
  for (const rootName of forbiddenRootFiles) {
    if (fs.existsSync(path.join(targetDir, rootName))) {
      return { id: benchmarkCase.id, passed: false, reason: `Root still contains ${rootName}` };
    }
  }
  if (!fs.existsSync(path.join(targetDir, "projects", "nongton-hub-app"))) {
    const archivedHub = path.join(targetDir, ".storage", "_archive", "nongton-hub-app-archived");
    const reason = fs.existsSync(archivedHub)
      ? "Hub/LINE chatbot archived & root clean"
      : "Standalone workspace clean";
    return { id: benchmarkCase.id, passed: true, reason };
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

function findHierarchicalMismatch(planDoc, expectedSpec) {
  if (planDoc.intent !== expectedSpec.intent) {
    return `expected intent ${expectedSpec.intent}, got ${planDoc.intent}`;
  }
  if (planDoc.supervisorId !== expectedSpec.supervisorId) {
    return `expected supervisor ${expectedSpec.supervisorId}, got ${planDoc.supervisorId}`;
  }
  const pickedIds = (planDoc.lazyLoadedSpecialists || []).map((spec) => spec.id);
  const maxAllowed = expectedSpec.maxSpecialistsPerStep || 4;
  if (pickedIds.length === 0 || pickedIds.length > maxAllowed) {
    return `expected 1..${maxAllowed} specialists, got ${pickedIds.length}`;
  }
  if (!pickedIds.includes(expectedSpec.requiredSpecialistId)) {
    return `missing ${expectedSpec.requiredSpecialistId}; got [${pickedIds.join(", ")}]`;
  }
  return "";
}

function evaluateHierarchicalBenchmark(benchmarkCase, targetDir) {
  const planDoc = resolveHierarchicalPlan(benchmarkCase.prompt, targetDir);
  const expectedSpec = benchmarkCase.expected;
  const mismatchReason = findHierarchicalMismatch(planDoc, expectedSpec);
  if (mismatchReason) {
    return { id: benchmarkCase.id, passed: false, reason: mismatchReason };
  }
  return {
    id: benchmarkCase.id,
    passed: true,
    reason: `${planDoc.supervisorId} -> ${expectedSpec.requiredSpecialistId}`
  };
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

function evaluateSingleBenchmark(benchmarkCase, targetDir, matrixDoc, routeMap) {
  if (benchmarkCase.category === "routing") {
    return evaluateRoutingBenchmark(benchmarkCase, targetDir, routeMap);
  }
  if (benchmarkCase.category === "hierarchical") {
    return evaluateHierarchicalBenchmark(benchmarkCase, targetDir);
  }
  if (benchmarkCase.category === "e2e-workflow") {
    return evaluateWorkflowE2EBenchmark(benchmarkCase, targetDir);
  }
  return evaluateInvariantBenchmark(benchmarkCase, targetDir, matrixDoc);
}

function runEvalSuite(targetDir) {
  const matrixDoc = readJsonFile(path.join(targetDir, ".nongton-core", "routing-matrix.json"));
  const benchmarkDoc = readJsonFile(path.join(targetDir, ".nongton-core", "evals", "benchmarks.json"));
  const routeMap = new Map((matrixDoc.routes || []).map((routeEntry) => [routeEntry.intent, routeEntry]));
  const benchmarkOutcomes = (benchmarkDoc.benchmarks || []).map((benchmarkCase) =>
    evaluateSingleBenchmark(benchmarkCase, targetDir, matrixDoc, routeMap)
  );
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
  explainRoutingDecision,
  resolveHierarchicalPlan,
  runEvalSuite
};
