const CHAT_RADIUS_SQ = 4.6 * 4.6;

const ROLE_THOUGHTS = Object.freeze({
  "office-lead": [
    { th: "กำลังวางแผนลำดับงานรอบถัดไปให้ทุกคนไม่ชนกัน", en: "Planning the next sprint so every squad stays in sync." },
    { th: "วันนี้หมู่บ้านเงียบสงบดี เดี๋ยวลองเช็กบอร์ดงานอีกที", en: "Peaceful day in the village. Let me double-check the board." }
  ],
  "web-lead": [
    { th: "อยากลองปรับระยะห่างปุ่มโทนขาว-น้ำเงินให้เนียนขึ้นอีกนิด", en: "Thinking of polishing the Blue & White button spacing." },
    { th: "กำลังคิดเลย์เอาต์หน้าเว็บใหม่ให้โหลดไวและอ่านง่ายบนมือถือ", en: "Sketching a cleaner mobile-first layout in my head." }
  ],
  "backend-lead": [
    { th: "ถ้าแคชคิวรีตรงนี้ได้ น่าจะลดเวลาโหลดลงครึ่งนึงเลย", en: "Caching this query could cut response latency in half." },
    { th: "เช็กสถานะเซิร์ฟเวอร์แล้วนิ่งดี ไม่มี Error ค้าง", en: "Server health looks rock-solid right now." }
  ],
  "research-lead": [
    { th: "กำลังนึกถึงแหล่งอ้างอิงทางการที่จะเอามาตรวจ Claim รอบหน้า", en: "Listing official primary sources for our next fact-check." },
    { th: "ข้อมูลดีๆ ต้องมีอย่างน้อย 2 แหล่งยืนยันเสมอ", en: "Every key claim deserves at least two independent sources." }
  ],
  "security-lead": [
    { th: "ตรวจประตูรั้วกับไฟล์ .env แล้ว ปลอดภัยร้อยเปอร์เซ็นต์", en: "Checked the perimeter and .env hygiene—all clear." },
    { th: "ห้ามหลุด API key ลงโค้ดเด็ดขาด เดี๋ยวเฝ้าให้เอง", en: "Keeping secrets out of git is my favorite habit." }
  ],
  "academic-lead": [
    { th: "กำลังเรียงโครงสร้างบทความให้กระชับและมีน้ำหนักมากขึ้น", en: "Structuring clearer thesis arguments for the next paper." },
    { th: "อ่านหนังสือใต้ต้นไม้ในหมู่บ้านนี่หัวแล่นดีจัง", en: "Reading outdoors in the village keeps my mind sharp." }
  ],
  "product-lead": [
    { th: "อยากได้ฟีเจอร์ที่ใช้ง่ายขึ้นอีกขั้นโดยไม่เพิ่มปุ่มรกจอ", en: "How can we make the UX smoother without adding clutter?" },
    { th: "เดี๋ยวชงกาแฟแล้วลองไล่ Backlog ดูว่ามีอะไรสนุกๆ ให้ทำต่อ", en: "Grabbing coffee before reviewing the next backlog ideas." }
  ],
  "qa-ops-lead": [
    { th: "เทสต์ผ่าน 100% แล้วสบายใจสุดๆ แต่เดี๋ยวหา edge case เพิ่ม", en: "100% green tests feel great—still hunting edge cases." },
    { th: "ระบบเปิดไวขึ้นเยอะเลย แบบนี้ค่อยสมเป็นแอปส่วนตัวหน่อย", en: "Startup feels way snappier now!" }
  ],
  "game-hub-lead": [
    { th: "กำลังคิดระบบคอมโบใน Roblox Luau ให้จังหวะตีมันส์กว่าเดิม", en: "Dreaming up a tighter combat combo loop in Roblox Luau." },
    { th: "เดี๋ยวว่างๆ แวะไปเล่นตู้เกมอาเขตที่บ้านพักผ่อนหน่อย", en: "Might play a quick round at the lounge arcade later." }
  ],
  "media-lead": [
    { th: "จังหวะตัดต่อ 3 วินาทีแรกต้องดึงสายตาให้อยู่หมัด", en: "The first 3 seconds of pacing decide viewer retention." },
    { th: "แสงตอนเย็นในหมู่บ้านนี้สีสวยมาก เหมาะเอาไปทำ B-roll เลย", en: "Sunset lighting in this village looks like great B-roll." }
  ],
  "marketing-lead": [
    { th: "กำลังคิดพาดหัวกับปกคลิปใหม่ให้คนอยากคลิกตั้งแต่เห็น", en: "Brainstorming high-CTR hooks and thumbnail concepts." },
    { th: "ถ้าจับเทรนด์ตอนนี้ทัน ยอดวิวรอบหน้าน่าจะพุ่งแน่", en: "Catching this week's trend early could boost reach." }
  ],
  default: [
    { th: "กำลังเตรียมเครื่องมือให้พร้อม รอหัวหน้าทีมเรียกใช้งาน", en: "Prepping my tools and standing by for the next dispatch." },
    { th: "บรรยากาศในหมู่บ้านดีมาก พักสายตาแป๊บเดี๋ยวพร้อมลุยต่อ", en: "Enjoying the village breeze before the next sprint." }
  ]
});

const CHAT_PAIRS = Object.freeze([
  [
    { th: "กาแฟร้านนี้หอมมาก รับสักแก้วไหม?", en: "The coffee smells amazing today—want a cup?" },
    { th: "จัดมาเลย! เดี๋ยวช่วยดูงานรอบหน้าให้เต็มที่", en: "Yes please! That'll fuel our next mission." }
  ],
  [
    { th: "งานรอบที่แล้วผ่านฉลุยเลยนะ ทีมเราเวิร์กมาก", en: "That last release went super smoothly!" },
    { th: "จริง! เดี๋ยวว่างๆ ไปแทงพูลที่บ้านพักผ่อนกัน", en: "Totally! Let's play a round of pool at the lounge later." }
  ],
  [
    { th: "เห็นเรือพายในลำธารกับป้ายหลังคาใหม่หรือยัง?", en: "Did you see the new rowboat and rooftop signs?" },
    { th: "เห็นแล้ว สวยมาก! แถมเปิดแอปเร็วขึ้นด้วยนะ", en: "Yeah, looks awesome—and the app boots way faster now!" }
  ],
  [
    { th: "รอบหน้า nongton จะสั่งงานสายไหนดีนะ?", en: "Wonder what mission nongton will send us next?" },
    { th: "ไม่ว่าจะเว็บ เกม หรือคลิป ทีมเราพร้อมลุยเสมอ!", en: "Web, game, or video—our squad is ready!" }
  ],
  [
    { th: "วันนี้ท้องฟ้าสวยดีนะ น่ามานั่งเล่นที่ลานน้ำพุ", en: "Nice weather today—great time to hang by the fountain." },
    { th: "ใช่เลย น้องหมาคอร์กี้แถวซุ้มประตูก็น่ารักมาก", en: "Agreed! And the corgi by the gate is adorable." }
  ]
]);

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function assignFreshThought(actor) {
  const pool = ROLE_THOUGHTS[actor.id] || ROLE_THOUGHTS.default;
  actor.socialMode = "thinking";
  actor.chatPartnerId = null;
  actor.chatPartnerName = null;
  actor.chatLine = null;
  actor.thoughtLine = pickRandom(pool);
  actor.socialTimer = 8 + Math.random() * 7;
}

function tryStartNearbyChat(actor, idleActors) {
  for (const candidate of idleActors) {
    if (candidate.id === actor.id || candidate.socialMode === "chatting") {
      continue;
    }
    const dx = candidate.x - actor.x;
    const dz = candidate.z - actor.z;
    if (dx * dx + dz * dz > CHAT_RADIUS_SQ) {
      continue;
    }
    const pair = pickRandom(CHAT_PAIRS);
    const duration = 7.5 + Math.random() * 4.5;
    actor.socialMode = "chatting";
    actor.chatPartnerId = candidate.id;
    actor.chatPartnerName = { th: candidate.member.nameTh, en: candidate.member.nameEn };
    actor.chatLine = pair[0];
    actor.socialTimer = duration;

    candidate.socialMode = "chatting";
    candidate.chatPartnerId = actor.id;
    candidate.chatPartnerName = { th: actor.member.nameTh, en: actor.member.nameEn };
    candidate.chatLine = pair[1];
    candidate.socialTimer = duration;

    if (actor.motion === "idle") {
      actor.yaw = Math.atan2(dx, dz);
    }
    if (candidate.motion === "idle") {
      candidate.yaw = Math.atan2(-dx, -dz);
    }
    return true;
  }
  return false;
}

export function stepSocialChatter(allActors, dt) {
  const idleVisible = allActors.filter((actor) => actor.visible && actor.state === "idle");
  for (const actor of allActors) {
    if (actor.state !== "idle") {
      actor.socialMode = "busy";
      actor.chatPartnerId = null;
      actor.chatLine = null;
      continue;
    }
    actor.socialTimer = (actor.socialTimer || 0) - dt;
    if (actor.socialTimer > 0 && (actor.thoughtLine || actor.chatLine)) {
      continue;
    }
    const startedChat = Math.random() < 0.55 && tryStartNearbyChat(actor, idleVisible);
    if (!startedChat) {
      assignFreshThought(actor);
    }
  }
}

export function resolveActorLiveMind(actor, lang) {
  const safeLang = lang === "en" ? "en" : "th";
  if (actor.state !== "idle") {
    return {
      mode: "busy",
      activityText: actor.task || (safeLang === "en" ? "Working on assigned mission" : "กำลังดำเนินการตามภารกิจที่ได้รับ"),
      mindText: actor.realAgent
        ? (safeLang === "en" ? `Active specialist: ${actor.realAgent}` : `กำลังประสานงานกับผู้เชี่ยวชาญ ${actor.realAgent}`)
        : (safeLang === "en" ? "Focused on delivering high-quality results." : "กำลังตั้งใจทำงานให้เรียบร้อยและแม่นยำที่สุด")
    };
  }
  if (actor.socialMode === "chatting" && actor.chatLine && actor.chatPartnerName) {
    const partner = actor.chatPartnerName[safeLang] || actor.chatPartnerName.th;
    return {
      mode: "chatting",
      activityText: safeLang === "en" ? `Chatting with ${partner}` : `กำลังคุยเล่นกับ ${partner}`,
      mindText: `“${actor.chatLine[safeLang] || actor.chatLine.th}”`
    };
  }
  const fallbackPool = ROLE_THOUGHTS[actor.id] || ROLE_THOUGHTS.default;
  const thought = actor.thoughtLine || fallbackPool[0];
  return {
    mode: "thinking",
    activityText: safeLang === "en" ? "Taking a break & strolling around" : "พักผ่อนและเดินเล่นอยู่ในหมู่บ้าน",
    mindText: thought[safeLang] || thought.th
  };
}
