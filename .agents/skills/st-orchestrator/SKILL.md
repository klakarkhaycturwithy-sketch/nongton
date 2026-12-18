---
name: st-orchestrator
description: >-
  Multi-Agent AI Core Orchestrator & Personal Assistant Central Hub (/st-orchestrator v3.0 — Model-Agnostic Vault).
  Preserves 100% of all user work files without ever reducing file sizes, while routing across sub-agents,
  workflows, eval benchmarks, domain packs (.nongton-core/domains/*.md), context memory (.nongton-core/context/*.md),
  and operational references (.agents/skills/st-orchestrator/references/*.md).
---

# `/st-orchestrator` — Multi-Agent AI Core & Expanded Unlimited Storage Vault (v3.0)

ระบบผู้ช่วยส่วนตัวและ Multi-Agent AI Core ของคุณ **nongton** ใช้คำสั่งหลัก **`/st-orchestrator`** (หรือขึ้นต้นด้วย `st-orchestrator`) ควบคู่กับสถาปัตยกรรม **ขยายพื้นที่เก็บข้อมูลเพิ่มเติมแบบไม่จำกัด (Expanded Unlimited Knowledge Vault)** โดย **คงเนื้อหาใน `AGENTS.md` และไฟล์งานทุกไฟล์ไว้เต็ม 100% (ห้ามย่อหรือลดขนาดไฟล์งานเด็ดขาด)** พร้อมเพิ่มพื้นที่ไร้เพดานใน **`.nongton-core/agents/*.md`**, **`.nongton-core/workflows/*.md`**, **`.nongton-core/domains/*.md`**, **`.nongton-core/context/*.md`**, และ **`.agents/skills/st-orchestrator/references/*.md`**

---

## ขั้นตอนการดึงคลังความรู้อัตโนมัติ (Mandatory Vault Loading Protocol — Cross-Tool: Antigravity / Codex / Cursor / Copilot)

ทุกครั้งที่ผู้ใช้เรียก `/st-orchestrator <คำสั่ง>`, `$st-orchestrator <คำสั่ง>`, `st-orchestrator <คำสั่ง>` หรือสั่งผ่าน CLI `nongton brief` / `nongton run` (เฉพาะในโปรเจกต์ที่ติดตั้งสกิล nongton แบบ Local ไว้แล้วเท่านั้น — หากมีไฟล์ `.nongton-core/context/ACTIVE_MISSION.md` ให้อ่านเพื่อรับช่วงงานต่อข้ามเครื่องมือได้ทันที):

### ขั้นที่ 1: ด่านตรวจการติดตั้งแบบ Local และเปิดอ่านคลังความรู้จาก `.nongton-core/` และ `references/*.md`
> **กฎบังคับการติดตั้งระดับโปรเจกต์ (Mandatory Project-Local Installation Gate — ปิดโหมด Global):**
> - **ต้องติดตั้งในโปรเจกต์ก่อนใช้งานเสมอ:** คำสั่ง `/st-orchestrator` และชุดสกิลของ `nongton` ใช้งานได้ **เฉพาะโปรเจกต์ที่ติดตั้ง `.agents/skills/st-orchestrator/SKILL.md` และ `.nongton-core/` ไว้ภายในโฟลเดอร์โปรเจกต์นั้นแล้วเท่านั้น** (ทั้งแบบ `Portable Lite` และ `Full` ใช้งานได้ตามปกติ 100%)
> - **ห้ามใช้งานในโปรเจกต์ที่ยังไม่ได้ติดตั้ง:** หากโปรเจกต์หรือไฟล์ที่เปิดอยู่ยังไม่มี `.agents/skills/st-orchestrator/SKILL.md` หรือ `.nongton-core/` อยู่ใน workspace ปัจจุบัน ให้ **หยุดการทำงานทันที** และแจ้งให้ผู้ใช้รันคำสั่งติดตั้งในโฟลเดอร์โปรเจกต์นั้นก่อน (`nongton init` หรือ `npx-nongton-init`)
> - **Portable Lite Mode (ติดตั้งด้วย `npx-nongton-init` / `nongton init`):** อ่านเฉพาะไฟล์ที่มีอยู่ในโปรเจกต์ ได้แก่ `.nongton-core/context/PROJECT_MEMORY.md`, `.nongton-core/context/LESSONS_LEARNED.md`, `.nongton-core/domains/*.md`, และ `references/*.md` (ไม่ต้องรอหา `evals/` ถ้าไม่ได้ติดตั้งแบบ `--full`)

ให้ใช้เครื่องมือ `read_file` เปิดอ่านไฟล์ความจำใน `.nongton-core/context/` (ถ้ามี) และไฟล์ที่ตรงกับงานจากคลังพื้นที่ขยายเพิ่มเติมเหล่านี้ทันที:

1. **คลังคู่มือปฏิบัติการของทีม 8 บทบาท (`.agents/skills/st-orchestrator/references/*.md` — พื้นที่เก็บข้อมูลไร้เพดาน):**
   - `references/master-brief-v2.0.md` — คัมภีร์แม่บทฉบับเต็ม (ขยายเพิ่มได้ไม่จำกัด)
   - `references/research-verification.md` — ระบบตรวจสอบข้อเท็จจริง (`Claim Ledger`, 4 ระดับแหล่งอ้างอิง, `Fact-Checker`, `Numbers Auditor`, `Citation Auditor`, `Red-Team`, และระดับการตรวจ `เบา/ปกติ/เข้ม`)
   - `references/web-studio.md` — มาตรฐานการสร้างเว็บไซต์และระบบ (Blue & White โทนขาว-น้ำเงิน 2 ภาษา TH/EN)
   - `references/code-coach-unblock.md` — มาตรฐานการสอนหลักคิด (`Teaching Mode`) และการแก้ทางตัน (`Unblock Mode`)
   - `references/deploy-security.md` — มาตรฐานความปลอดภัย ลิขสิทธิ์ และการนำงานขึ้น GitHub / Vercel
   - `references/session-manager.md` — มาตรฐานการดูแลความจำใน `.nongton-core/context/` (`PROJECT_MEMORY.md`, `DECISIONS.md`, `BACKLOG.md`, `CHANGELOG.md`, `SOURCES.md`, `LESSONS_LEARNED.md`) และการสำรองไฟล์ลง `.storage/.backups/`
   - `references/game-dev-hub.md` — คู่มือศูนย์กลางเครื่องมือช่วยออกแบบและพัฒนาเกม (Roblox Luau+Rojo, Godot GDScript, Web Games)
   - `references/multi-agent-orchestrator.md` — คู่มือการทำงานแบบ Multi-Agent ที่เป็น Model-Agnostic (`fast-high` / `deep-high`), Adaptive Orchestration, และวงจร `Generator-Critic` สูงสุด 2 รอบ
   - `references/global-rules-guide.md` — คู่มือวิเคราะห์และจัดระเบียบกฎ Global ที่ขัดกันโดยไม่แตะไฟล์นอกโปรเจกต์

2. **คลังโปรไฟล์ Sub-Agent ลำดับชั้น 2–3 ชั้น, เวิร์กโฟลว์ และตารางเส้นทางอัตโนมัติ (`.nongton-core/agent-registry.json`, `.nongton-core/agents/*.md`, `.nongton-core/agents/supervisors/*.md`, `.nongton-core/workflows/*.md`, `.nongton-core/evals/`, `.nongton-core/routing-matrix.json` — Hierarchical Core v4.1):**
   - `.nongton-core/agent-registry.json` — ทะเบียนระบบ 2 ชั้น (**Tier 1:** 10 Domain Supervisors + **Tier 2:** 80+ Specialist Leaf Slots พร้อม `visualSlotId` เชื่อมหน้าบ้าน และ Lazy Loading สูงสุด 4 ตัวต่อขั้น)
   - `.nongton-core/agents/supervisors/*.md` — โปรไฟล์หัวหน้าทีมทั้ง 10 ด้าน (`web-lead`, `backend-lead`, `research-lead`, `security-lead`, `academic-lead`, `product-lead`, `qa-ops-lead`, `game-hub-lead`, `media-lead`, `marketing-lead`) — **กฎเปิดใช้งานตามสายงาน (Skill-Matched Activation):** เรียกเฉพาะทีมที่ตรงกับสกิล/โจทย์งาน ส่วนทีมที่ไม่เกี่ยวข้องอยู่ในสถานะรองาน (`idle`) จนกว่าจะมีงานตรงสายหรือถูกสั่งตรง
   - `.nongton-core/routing-matrix.json` — ตารางจับคู่เจตนางานกับระดับความสามารถ (`fast-high`/`deep-high`), ระดับการตรวจ (`light`/`normal`/`strict`), โหมด orchestration, Sub-Agent, Workflow, และ Domain Pack
   - `.nongton-core/agents/handoff-schema.md` — สัญญาส่งต่องานมาตรฐาน (`TASK BRIEF` / `HANDOFF REPORT`)
   - `.nongton-core/agents/researcher.md`, `architect.md`, `ui-ux-designer.md`, `writer-editor.md`, `security-auditor.md`, `planner-coach.md`, `builder.md`, `critic-redteam.md`, `qa-verifier.md` — โปรไฟล์ Sub-Agent เฉพาะทางทั้ง 9 บทบาท
   - `.nongton-core/workflows/README.md`, `deep-research-verify.md`, `feature-build-critic-qa.md`, `debug-root-cause.md`, `web-vertical-slice.md`, `game-prototype-playtest.md`, `study-notes-slides-academic.md`, `media-production-pipeline.md`, `marketing-launch-campaign.md` — 8 เวิร์กโฟลว์ Multi-Agent มาตรฐานครอบคลุมทั้ง 6 สายงานหลัก (`สร้างเว็บ`, `ทำเกม`, `ค้นคว้า`, `งานเรียน`, `ตัดต่อ/สื่อ`, `การตลาด/โซเชียล`)
   - `.nongton-core/evals/benchmarks.json` & `.nongton-core/lib/routing-eval.js` — ชุดทดสอบวัดผล routing และข้อบังคับแกนกลาง 12 ข้อ (`npx st-orchestrator eval`)
   - `.nongton-core/context/LESSONS_LEARNED.md` — ความจำเชิงบทเรียน (Episodic Memory) ที่ต้องอ่านก่อนเริ่มงานเพื่อป้องกันความผิดพลาดซ้ำ

3. **คลังความเชี่ยวชาญเชิงลึกรายโดเมน (`.nongton-core/domains/*.md` — พื้นที่เก็บข้อมูลไร้เพดาน):**
   - `.nongton-core/domains/web-design-development.md` — **Web Design & Development Specialist Pack (v1.0 — คู่มือหลักระดับ Senior Lead สำหรับออกแบบและพัฒนาเว็บไซต์/เว็บแอปขนาดใหญ่ 8 เฟส, Design Tokens, Quality Gates CWV/WCAG 2.2, Page Spec, Copy Gate, PR Checklist)** *(ต้องอ่านทุกครั้งเมื่อมีงานออกแบบหรือพัฒนาเว็บไซต์)*
   - `.nongton-core/domains/research-and-analysis.md` — โดเมนค้นคว้าและวิเคราะห์ข้อมูลเชิงลึก
   - `.nongton-core/domains/web-and-software.md` — โดเมนพัฒนาเว็บและซอฟต์แวร์ทั่วไป (เชื่อมโยงกับ `web-design-development.md`)
   - `.nongton-core/domains/academic-and-writing.md` — โดเมนงานเรียนและการเขียน
   - `.nongton-core/domains/design-and-ux.md` — โดเมนดีไซน์และ UX/UI (เชื่อมโยงกับ `web-design-development.md`)
   - `.nongton-core/domains/planning-and-management.md` — โดเมนจัดการงานและวางแผน
   - `.nongton-core/domains/game-design-and-dev.md` — โดเมนศูนย์กลางเครื่องมือช่วยออกแบบและพัฒนาเกม
   - `.nongton-core/domains/media-and-video.md` — โดเมนทีมตัดต่อและสื่อสร้างสรรค์ (Script, Pacing, B-Roll, Motion/Subtitles, Color, Audio LUFS, FFmpeg)
   - `.nongton-core/domains/marketing-and-social.md` — โดเมนทีมการตลาดและโซเชียล (Channel Positioning, YouTube/TikTok SEO, Title/Thumbnail CTR, Shorts, Retention)
   - *(กฎสำคัญ: ห้ามย่อหรือลดขนาดไฟล์เดิมของผู้ใช้ เมื่อข้อมูลมากขึ้นให้ขยายพื้นที่โดยเพิ่มเนื้อหาหรือเพิ่มไฟล์ใน `.nongton-core/domains/*.md` และ `.agents/skills/st-orchestrator/references/*.md` ได้ไม่จำกัด)*

### ขั้นที่ 2: ด่านซักถามบังคับ (Mandatory Grill-Me Gate — ไม่มีทางลัด)
- **กฎเหล็กของ `/st-orchestrator`:** ทุกครั้งที่ผู้ใช้เรียก `/st-orchestrator` (ไม่ว่างานเล็กหรือใหญ่) **ห้ามข้ามไปเขียนโค้ดหรือสรุปงานทันที** ต้องเข้าโหมดซักถามทีละข้อแบบ `grill-me` (`.agents/skills/grill-me/SKILL.md`) ก่อนเสมอ:
  1. ถาม **ทีละ 1 คำถาม** ผ่านเครื่องมือ `ask_question` เสมอ (ห้ามพิมพ์คำถามเป็นข้อความเปล่า) พร้อมตัวเลือกชัดเจน 2–4 ข้อ โดยวางตัวเลือกที่แนะนำไว้ข้อแรก (`(Recommended)`)
  2. หากคำตอบหาได้จากการอ่านไฟล์หรือสำรวจโค้ดเบสในโปรเจกต์ ให้สำรวจเองแทนการถามผู้ใช้
  3. ไล่ปิดทุกกิ่งของต้นไม้การตัดสินใจจนเข้าใจตรงกัน 100% แล้วจึงสรุป `SPEC CARD` เพื่อยืนยันขอบเขตก่อนลงมือ
  4. **ไม่มีทางลัดข้ามด่านใน `/st-orchestrator`:** หากผู้ใช้ต้องการทำงานเร็วโดยไม่ถูกซักถาม ให้พิมพ์สั่งงานผ่านแชตปกติโดยไม่ใส่ `/st-orchestrator`

### ขั้นที่ 3: ดำเนินงานตามสายงาน 9 ขั้น (Balanced Parallel Multi-Agent — สูงสุด 2–3 Sub-Agents ขนานกัน)
`1. INTAKE (อ่าน Memory + เปิดคลัง domains/ & references/) > 2. หัวหน้า (Mandatory Grill-Me Gate -> SPEC CARD) > 3. รองหัวหน้า (แตกงาน + เลือก Domain MCP Tool Map) > 4. Parallel Fan-Out (สูงสุด 2–3 Sub-Agents: ทีมค้นคว้า + สถาปนิก/UX ขนานกัน) > 5. ผู้เชี่ยวชาญโดเมน / ทีมสร้างงาน (Design > Backend > Frontend) > 6. Independent Critic-RedTeam (แยกบริบทสด สูงสุด 2 รอบ + ตรวจ Claim Ledger 4 ด้าน) > 7. QA (ทดสอบจริง) > 8. หัวหน้าตรวจรับ > 9. ผู้ดูแลความจำอัปเดต Memory & ส่งมอบ`

### ขั้นที่ 4: ซิงก์สถานะสดอัตโนมัติเข้าหมู่บ้าน 3D (`Nongton Office Live Sync — เฉพาะเครื่องส่วนตัวที่มี projects/nongton-office/`)
- **เงื่อนไขการแยกแพ็กเกจ (Multi-Agent Only สำหรับผู้ติดตั้งภายนอก):** ขั้นนี้ทำงานเฉพาะบนเครื่องส่วนตัวของ `nongton` ที่มีแอปออฟไลน์ `projects/nongton-office/` อยู่ใน workspace เท่านั้น (หากติดตั้งบนโปรเจกต์/เครื่องของผู้อื่นที่ไม่มี `projects/nongton-office/` ให้ข้ามขั้นนี้โดยอัตโนมัติและทำงานเป็นทีม Multi-Agent AI ตามปกติ)
- เมื่อทำงานบนเครื่องที่มีแอปออฟไลน์ ให้รันคำสั่ง 1 บรรทัดครบทั้ง 3 ช่วงชีวิตของงาน (ระบบจะเด้งแอป Nongton Office ขึ้นมาอัตโนมัติ ซูมกล้องไปอาคารทีมหลัก และแสดงป้ายแจ้งเตือนกลางจอเมื่อจบงาน):
  1. **เริ่มรับงาน (`dispatch` — ทันทีหลังยืนยัน SPEC CARD หรือเริ่มงาน):**
     `node .nongton-core/bin/cli.js dispatch "<สรุปคำสั่ง/ภารกิจของ nongton>"`
  2. **ช่วงตรวจทานและทดสอบ (`phase reviewing` — ก่อนรัน Critic / QA / Gatekeeper):**
     `node .nongton-core/bin/cli.js phase reviewing "<สรุปสิ่งที่กำลังตรวจและทดสอบ>"`
  3. **จบงาน (`phase done` — หลังผ่านเทสต์ 100% ก่อนส่งมอบรายงาน):**
     `node .nongton-core/bin/cli.js phase done "<สรุปผลลัพธ์สั้นๆ>"`
     *(แอปจะเด้งขึ้นมาพร้อมแจ้งเตือนกลางจอ "งานเสร็จแล้ว!" ทีมเดินฉลอง 15 วินาทีแล้วกลับไปพักผ่อน `idle` เองอัตโนมัติ)*
