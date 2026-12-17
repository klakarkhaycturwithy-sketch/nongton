const fs = require("fs");
const path = require("path");

const DOMAIN_QUESTION_TEMPLATES = Object.freeze({
  web_architecture: {
    questionTh: "ขอบเขตและมาตรฐานงานเว็บไซต์ที่ต้องการให้ทีมเว็บดำเนินการ (เลือกได้หลายข้อ)",
    questionEn: "Select scope & quality gates for the Web team (multi-select)",
    optionsTh: [
      "(แนะนำ) ยึดโทน Blue & White + รองรับ 2 ภาษา (TH/EN) + ตรวจ WCAG 2.2 AA",
      "สร้าง Spec Card + Wireframe ก่อนเริ่มเขียนโค้ด (8-Phase Gate)",
      "เน้นความเร็วโหลด Core Web Vitals และแยกคอมโพเนนต์เป็นสัดส่วน",
      "ทดสอบ Unit Test และตรวจความพร้อมก่อนขึ้น Vercel/GitHub"
    ],
    optionsEn: [
      "(Recommended) Blue & White tokens + TH/EN bilingual + WCAG 2.2 AA",
      "Generate Spec Card + Wireframe before coding (8-Phase Gate)",
      "Optimize Core Web Vitals and modular UI components",
      "Run unit tests and pre-deploy verification"
    ]
  },
  media_production: {
    questionTh: "ขั้นตอนงานตัดต่อและสื่อสร้างสรรค์ที่ต้องการให้ทีมอาร์ตดำเนินการ (เลือกได้หลายข้อ)",
    questionEn: "Select media production steps for Art's Media team (multi-select)",
    optionsTh: [
      "(แนะนำ) วางสคริปต์ Hook 5 วิ + สตอรี่บอร์ด + ตัดต่อจังหวะกระชับ",
      "ใส่ซับไตเติล Safe Area + เกรดสีโทนอบอุ่นคมชัด",
      "มิกซ์เสียงพูดมาตรฐาน -14 LUFS + ใส่ SFX ประกอบ",
      "ส่งต่อให้ทีมการตลาด (พีช) คิดชื่อคลิป ปก CTR และแตกคลิปสั้นด้วย"
    ],
    optionsEn: [
      "(Recommended) 5s Hook script + storyboard + tight pacing cut",
      "Safe-Area subtitles + clean color grading",
      "Mix voiceover to -14 LUFS + SFX polish",
      "Handoff to Marketing (Peach) for titles, thumbnail CTR & Shorts"
    ]
  },
  marketing_social: {
    questionTh: "เป้าหมายงานการตลาดและโซเชียลที่ต้องการให้ทีมพีชวางแผน (เลือกได้หลายข้อ)",
    questionEn: "Select growth & social deliverables for Peach's Marketing team (multi-select)",
    optionsTh: [
      "(แนะนำ) คิดชื่อคลิปไวรัล 5 แบบ + ไอเดียปก CTR + คีย์เวิร์ด YouTube/TikTok SEO",
      "แตกสคริปต์คลิปสั้น Shorts/Reels/TikTok 30-45 วินาที",
      "เขียนแคปชันโพสต์ชุมชน + ตารางเวลาลงคอนเทนต์",
      "วิเคราะห์จุดคนดูหลุด (Retention) และข้อเสนอปรับปรุง"
    ],
    optionsEn: [
      "(Recommended) 5 viral titles + thumbnail CTR concepts + YouTube/TikTok SEO",
      "Repurpose into 30-45s Shorts/Reels/TikTok hooks",
      "Draft community captions + launch posting schedule",
      "Audit audience retention drop-offs & improvements"
    ]
  },
  game_dev_hub: {
    questionTh: "องค์ประกอบงานพัฒนาเกมที่ต้องการให้ทีมบอสดำเนินการ (เลือกได้หลายข้อ)",
    questionEn: "Select game dev scope for Boss's Game Hub team (multi-select)",
    optionsTh: [
      "(แนะนำ) ออกแบบ Core Loop + กฎเกม + โครงสร้างสคริปต์แบบแบ่งโมดูล",
      "เขียนโค้ดต้นแบบ Roblox Luau / Godot GDScript / Web Canvas ที่รันได้จริง",
      "ปรับ Game Feel, VFX, แอนิเมชัน และระบบเซฟข้อมูล",
      "ตรวจสมดุลเกม ไลเซนส์แอสเซต และเทสต์ก่อนส่งมอบ"
    ],
    optionsEn: [
      "(Recommended) Design Core Loop + modular script architecture",
      "Implement playable prototype (Roblox Luau / Godot / Web Canvas)",
      "Polish Game Feel, VFX, animations & save versioning",
      "Balance math, asset license check & playtest verification"
    ]
  },
  default: {
    questionTh: "เลือกแนวทางและระดับการตรวจสอบที่ต้องการให้ทีมดำเนินการ (เลือกได้หลายข้อ)",
    questionEn: "Choose execution scope and verification depth (multi-select)",
    optionsTh: [
      "(แนะนำ) วางแผน Spec Card ละเอียด + ให้ทีมตรงสายทำงานขนานกัน",
      "ตรวจข้อเท็จจริง Claim Ledger + แหล่งอ้างอิงน่าเชื่อถือระดับ 1-2",
      "รัน Unit Tests + ตรวจคุณภาพ QA + Gatekeeper ก่อนส่งมอบ",
      "บันทึกสรุปภารกิจลง .nongton-core/context/missions/ เพื่อส่งต่อ Antigravity"
    ],
    optionsEn: [
      "(Recommended) Detailed Spec Card + skill-matched parallel squad",
      "Verify facts with Claim Ledger + Tier 1-2 authoritative sources",
      "Run Unit Tests + QA verification + Gatekeeper before delivery",
      "Save mission brief in .nongton-core/context/missions/ for Antigravity handoff"
    ]
  }
});

function loadCoreBridge(workspaceRoot) {
  const bridgePath = path.join(workspaceRoot, ".nongton-core", "lib", "office-bridge.js");
  const evalPath = path.join(workspaceRoot, ".nongton-core", "lib", "routing-eval.js");
  if (!fs.existsSync(bridgePath) || !fs.existsSync(evalPath)) {
    throw new Error(`Core multi-agent modules not found under ${workspaceRoot}`);
  }
  return {
    bridge: require(bridgePath),
    routing: require(evalPath)
  };
}

function writeJsonAtomic(filePath, docObject) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tempPath = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tempPath, `${JSON.stringify(docObject, null, 2)}\n`, "utf8");
  fs.renameSync(tempPath, filePath);
}

function readJsonSafe(filePath) {
  if (!fs.existsSync(filePath)) {
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (readError) {
    process.stderr.write(`command-engine read warning: ${readError.message}\n`);
    return null;
  }
}

function formatStamp(nowDate) {
  const pad = (num) => String(num).padStart(2, "0");
  return `${nowDate.getFullYear()}${pad(nowDate.getMonth() + 1)}${pad(nowDate.getDate())}-${pad(nowDate.getHours())}${pad(nowDate.getMinutes())}${pad(nowDate.getSeconds())}`;
}

function buildGrillQuestionsForPrompt(promptText, workspaceRoot) {
  const cleanPrompt = String(promptText || "").trim();
  if (!cleanPrompt) {
    throw new Error("Prompt cannot be empty");
  }
  const { routing, bridge } = loadCoreBridge(workspaceRoot);
  const plan = routing.resolveHierarchicalPlan(cleanPrompt, workspaceRoot);
  const template = DOMAIN_QUESTION_TEMPLATES[plan.intent] || DOMAIN_QUESTION_TEMPLATES.default;
  const activeTeams = [
    "office-lead",
    plan.supervisorId,
    ...(plan.supportingTeams || []).map((team) => team.supervisorId)
  ];
  const uniqueTeams = Array.from(new Set(activeTeams));
  return {
    questionId: `grill-${Date.now()}`,
    source: "in-app-command",
    prompt: cleanPrompt,
    intent: plan.intent,
    primaryTeamId: plan.supervisorId,
    focusZone: bridge.TEAM_TO_ZONE[plan.supervisorId] || "all",
    activeTeams: uniqueTeams,
    specialists: (plan.visualAssignments || []).map((entry) => ({
      teamId: entry.teamId,
      slotId: entry.slotId,
      realAgent: entry.realAgent,
      title: entry.title
    })),
    titleTh: `ยืนยันแนวทางก่อนเริ่มงาน (${plan.supervisorId})`,
    titleEn: `Confirm Direction Before Execution (${plan.supervisorId})`,
    questionTh: template.questionTh,
    questionEn: template.questionEn,
    optionsTh: template.optionsTh,
    optionsEn: template.optionsEn,
    multiSelect: true,
    allowCustom: true
  };
}

function buildMissionMarkdown(missionRecord) {
  const optionLines = missionRecord.selectedOptions.length > 0
    ? missionRecord.selectedOptions.map((opt) => `- [x] ${opt}`).join("\n")
    : "- (ไม่ได้เลือกข้อเพิ่มเติม)";
  const customLine = missionRecord.customAnswer || "(ไม่มีข้อความเพิ่มเติม)";
  const specLines = (missionRecord.specialists || [])
    .map((spec) => `- \`${spec.teamId}\` -> \`${spec.realAgent}\` (${spec.title})`)
    .join("\n");
  return `# MISSION BRIEF: ${missionRecord.prompt}

- **Created At:** ${missionRecord.createdAt}
- **Intent:** \`${missionRecord.intent}\`
- **Primary Supervisor:** \`${missionRecord.primaryTeamId}\` (Zone: \`${missionRecord.focusZone}\`)
- **Active Teams:** ${missionRecord.activeTeams.map((id) => `\`${id}\``).join(", ")}

## Selected Options (Multi-Select)
${optionLines}

## Custom User Input
${customLine}

## Activated Specialists
${specLines || "- Default team specialists"}

## Ready-to-Run Antigravity Command
\`\`\`text
${missionRecord.antigravityPrompt}
\`\`\`
`;
}

function appendInboxRecord(workspaceRoot, missionRecord) {
  const inboxPath = path.join(workspaceRoot, ".nongton-core", "context", "command-inbox.json");
  const currentInbox = readJsonSafe(inboxPath);
  const entries = Array.isArray(currentInbox?.missions) ? currentInbox.missions : [];
  const nextInbox = {
    version: 1,
    updatedAt: missionRecord.createdAt,
    missions: [missionRecord, ...entries].slice(0, 30)
  };
  writeJsonAtomic(inboxPath, nextInbox);
  return inboxPath;
}

function buildAntigravityPrompt(promptText, selectedOptions, customAnswer) {
  const parts = [`/st-orchestrator ${promptText}`];
  if (selectedOptions.length > 0) {
    parts.push(`ตัวเลือกที่ยืนยัน: ${selectedOptions.join(" | ")}`);
  }
  if (customAnswer) {
    parts.push(`รายละเอียดเพิ่มเติมจาก nongton: ${customAnswer}`);
  }
  return parts.join("\n");
}

function executeInAppCommand(commandInput, workspaceRoot, options = {}) {
  const promptText = String(commandInput.prompt || "").trim();
  const selectedOptions = Array.isArray(commandInput.selectedOptions) ? commandInput.selectedOptions.filter(Boolean) : [];
  const customAnswer = String(commandInput.customAnswer || "").trim();
  if (!promptText) {
    throw new Error("Command prompt is required");
  }
  const { bridge } = loadCoreBridge(workspaceRoot);
  const enrichedMission = customAnswer ? `${promptText} (${customAnswer})` : promptText;
  const dispatched = bridge.dispatchPromptToOffice(enrichedMission, workspaceRoot, {
    statusPath: options.statusPath,
    noLaunch: true
  });
  const createdAt = new Date().toISOString();
  const stamp = formatStamp(new Date());
  const missionDir = path.join(workspaceRoot, ".nongton-core", "context", "missions");
  fs.mkdirSync(missionDir, { recursive: true });
  const briefPath = path.join(missionDir, `mission-${stamp}.md`);
  const activeTeams = Object.entries(dispatched.statusDoc.teams)
    .filter(([, teamEntry]) => teamEntry.state !== "idle")
    .map(([teamId]) => teamId);

  const missionRecord = {
    id: `mission-${stamp}`,
    createdAt,
    prompt: promptText,
    intent: dispatched.plan.intent,
    primaryTeamId: dispatched.statusDoc.primaryTeamId,
    focusZone: dispatched.statusDoc.focusZone,
    activeTeams,
    specialists: dispatched.plan.visualAssignments || [],
    selectedOptions,
    customAnswer,
    briefPath,
    antigravityPrompt: buildAntigravityPrompt(promptText, selectedOptions, customAnswer)
  };
  fs.writeFileSync(briefPath, buildMissionMarkdown(missionRecord), "utf8");
  appendInboxRecord(workspaceRoot, missionRecord);
  return {
    missionRecord,
    statusDoc: dispatched.statusDoc
  };
}

function getPendingQuestionPath(workspaceRoot) {
  return path.join(workspaceRoot, ".nongton-core", "context", "pending-question.json");
}

function getPendingAnswerPath(workspaceRoot) {
  return path.join(workspaceRoot, ".nongton-core", "context", "pending-answer.json");
}

function readPendingQuestion(workspaceRoot) {
  const questionDoc = readJsonSafe(getPendingQuestionPath(workspaceRoot));
  if (!questionDoc || questionDoc.answered) {
    return null;
  }
  return questionDoc;
}

function writeQuestionAnswer(answerInput, workspaceRoot) {
  const questionId = String(answerInput.questionId || `q-${Date.now()}`);
  const answerDoc = {
    questionId,
    answeredAt: new Date().toISOString(),
    selectedOptions: Array.isArray(answerInput.selectedOptions) ? answerInput.selectedOptions.filter(Boolean) : [],
    customAnswer: String(answerInput.customAnswer || "").trim()
  };
  writeJsonAtomic(getPendingAnswerPath(workspaceRoot), answerDoc);
  const existingQuestion = readJsonSafe(getPendingQuestionPath(workspaceRoot));
  if (existingQuestion && (!existingQuestion.questionId || existingQuestion.questionId === questionId)) {
    writeJsonAtomic(getPendingQuestionPath(workspaceRoot), { ...existingQuestion, answered: true });
  }
  return answerDoc;
}

function loadRecentMissions(workspaceRoot) {
  const inboxPath = path.join(workspaceRoot, ".nongton-core", "context", "command-inbox.json");
  const inboxDoc = readJsonSafe(inboxPath);
  return Array.isArray(inboxDoc?.missions) ? inboxDoc.missions.slice(0, 8) : [];
}

module.exports = {
  buildGrillQuestionsForPrompt,
  executeInAppCommand,
  readPendingQuestion,
  writeQuestionAnswer,
  loadRecentMissions
};
