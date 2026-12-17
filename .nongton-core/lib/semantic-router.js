const SEMANTIC_CONCEPT_CLUSTERS = [
  {
    intent: "security_audit",
    signals: [
      { phrase: "รั่วไหล", weight: 3 },
      { phrase: "รหัสผ่าน", weight: 3 },
      { phrase: "กุญแจระบบ", weight: 3 },
      { phrase: "กลัวคีย์หลุด", weight: 3 },
      { phrase: "โดนยิงสแปม", weight: 3 },
      { phrase: "ปั๊มเงิน", weight: 3 },
      { phrase: "แอบแก้ฝั่งหน้าบ้าน", weight: 3 },
      { phrase: "leaked credentials", weight: 3 },
      { phrase: "prevent abuse", weight: 3 },
      { phrase: "unauthorized access", weight: 3 }
    ]
  },
  {
    intent: "bug_investigation",
    signals: [
      { phrase: "ค้างนิ่ง", weight: 3 },
      { phrase: "ไม่ตอบสนอง", weight: 3 },
      { phrase: "กดเซฟแล้ว", weight: 2 },
      { phrase: "หน้าขาว", weight: 3 },
      { phrase: "หลุดออกเอง", weight: 3 },
      { phrase: "พังหลังอัปเดต", weight: 3 },
      { phrase: "hangs on save", weight: 3 },
      { phrase: "silent crash", weight: 3 },
      { phrase: "stopped working", weight: 3 },
      { phrase: "broken after update", weight: 3 }
    ]
  },
  {
    intent: "web_architecture",
    signals: [
      { phrase: "หน้าจอเพี้ยน", weight: 3 },
      { phrase: "ตัวหนังสือจาง", weight: 3 },
      { phrase: "อ่านยาก", weight: 2 },
      { phrase: "บนมือถือ", weight: 3 },
      { phrase: "เว็บโหลดช้ามาก", weight: 3 },
      { phrase: "ปุ่มเล็กเกิน", weight: 3 },
      { phrase: "slow page", weight: 3 },
      { phrase: "hard to read", weight: 3 },
      { phrase: "blurry layout", weight: 3 },
      { phrase: "seo metadata", weight: 3 }
    ]
  },
  {
    intent: "game_dev_hub",
    signals: [
      { phrase: "ตีบอส", weight: 3 },
      { phrase: "ดาเมจ", weight: 3 },
      { phrase: "ของดรอป", weight: 3 },
      { phrase: "ไม่สมดุล", weight: 2 },
      { phrase: "ระบบต่อสู้", weight: 3 },
      { phrase: "ท่าโจมตี", weight: 3 },
      { phrase: "combat hitbox", weight: 3 },
      { phrase: "boss loot", weight: 3 },
      { phrase: "inventory slots", weight: 3 }
    ]
  },
  {
    intent: "academic_writing",
    signals: [
      { phrase: "เกลาสำนวน", weight: 3 },
      { phrase: "บรรณานุกรม", weight: 3 },
      { phrase: "บทความ", weight: 2 },
      { phrase: "สรุปเปเปอร์", weight: 3 },
      { phrase: "ส่งครู", weight: 3 },
      { phrase: "proofread thesis", weight: 3 },
      { phrase: "literature summary", weight: 3 },
      { phrase: "bibliography", weight: 3 }
    ]
  },
  {
    intent: "planning_roadmap",
    signals: [
      { phrase: "ตันไปต่อไม่ถูก", weight: 3 },
      { phrase: "เริ่มตรงไหน", weight: 3 },
      { phrase: "งานเยอะ", weight: 2 },
      { phrase: "จัดลำดับงาน", weight: 3 },
      { phrase: "แตกงานเป็นเฟส", weight: 3 },
      { phrase: "where to start", weight: 3 },
      { phrase: "prioritize tasks", weight: 3 },
      { phrase: "break down phases", weight: 3 }
    ]
  },
  {
    intent: "deep_research",
    signals: [
      { phrase: "ข้อมูลจริง", weight: 3 },
      { phrase: "ข้อดีข้อเสีย", weight: 3 },
      { phrase: "ก่อนตัดสินใจ", weight: 2 },
      { phrase: "เช็คตัวเลข", weight: 3 },
      { phrase: "pros and cons", weight: 3 },
      { phrase: "verify facts", weight: 3 },
      { phrase: "benchmark comparison", weight: 3 }
    ]
  },
  {
    intent: "code_implementation",
    signals: [
      { phrase: "สคริปต์", weight: 3 },
      { phrase: "อัตโนมัติ", weight: 2 },
      { phrase: "จัดระเบียบไฟล์", weight: 3 },
      { phrase: "แยกโมดูล", weight: 3 },
      { phrase: "ต่อ endpoint", weight: 3 },
      { phrase: "automate cleanup", weight: 3 },
      { phrase: "extract helper", weight: 3 },
      { phrase: "add endpoint", weight: 3 }
    ]
  },
  {
    intent: "media_production",
    signals: [
      { phrase: "ตัดคลิป", weight: 3 },
      { phrase: "จังหวะคลิปช้า", weight: 3 },
      { phrase: "ใส่ซับให้ชัด", weight: 3 },
      { phrase: "เสียงพูดเบา", weight: 3 },
      { phrase: "ปรับโทนวิดีโอ", weight: 3 },
      { phrase: "edit this clip", weight: 3 },
      { phrase: "fix video pacing", weight: 3 },
      { phrase: "mix voiceover", weight: 3 }
    ]
  },
  {
    intent: "marketing_social",
    signals: [
      { phrase: "คนไม่กดดู", weight: 3 },
      { phrase: "ปั้นช่อง", weight: 3 },
      { phrase: "ตั้งชื่อให้ปัง", weight: 3 },
      { phrase: "ลงโซเชียล", weight: 3 },
      { phrase: "แตกเป็นคลิปสั้น", weight: 3 },
      { phrase: "grow channel", weight: 3 },
      { phrase: "improve click rate", weight: 3 },
      { phrase: "social launch plan", weight: 3 }
    ]
  }
];

function evaluateSingleCluster(normalizedPrompt, cluster) {
  let clusterScore = 0;
  const hits = [];
  for (const signal of cluster.signals) {
    if (normalizedPrompt.includes(signal.phrase)) {
      clusterScore += signal.weight;
      hits.push(signal.phrase);
    }
  }
  return { clusterScore, hits };
}

function scoreSemanticSignals(normalizedPrompt) {
  const scoreMap = new Map();
  const matchedMap = new Map();

  for (const cluster of SEMANTIC_CONCEPT_CLUSTERS) {
    const { clusterScore, hits } = evaluateSingleCluster(normalizedPrompt, cluster);
    if (clusterScore > 0) {
      scoreMap.set(cluster.intent, clusterScore);
      matchedMap.set(cluster.intent, hits);
    }
  }
  return { scoreMap, matchedMap };
}

module.exports = {
  SEMANTIC_CONCEPT_CLUSTERS,
  scoreSemanticSignals
};
