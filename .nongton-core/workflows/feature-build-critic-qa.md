# Workflow WF-02: Feature Design, Build, Critic & QA (`feature-build-critic-qa`)

> **Intent Match:** `web_architecture`, `code_implementation`, `game_dev_hub`
> **Default Tier:** `deep-high` (Design/Review) + `fast-high` (Scoped Build/QA) | **Orchestration:** `parallel-critic`

---

## 1. เงื่อนไขก่อนเริ่ม (Preconditions)
- ผู้ใช้อนุมัติ Spec Card แล้ว (หรือเป็นคำสั่งต่อเนื่องจากแผนที่อนุมัติแล้ว)
- อ่าน `.nongton-core/context/LESSONS_LEARNED.md` เพื่อหลีกเลี่ยงข้อผิดพลาดเดิม (เช่น PowerShell 5.1, `AGENTS.md` 24,000-byte limit, complexity gate)
- เตรียมสำรองไฟล์เดิมทั้งหมดไว้ใน `.storage/.backups/YYYYMMDD-HHMM/` ก่อนลงมือแก้

## 2. ขั้นตอนการทำงาน (Execution Steps)

### Step 1 — Architect, UX/UI & Copy Prep (`architect`, `ui-ux-designer`, `writer-editor`, `researcher`)
- `researcher`: สำรวจไฟล์ที่เกี่ยวข้องและจุดเชื่อมต่อเดิม (inbound/outbound callers)
- `architect`: ออกแบบโครงสร้าง, ตรวจผลกระทบ (Blast Radius), เลือก Option A/B, และกำหนด `Must Preserve` กับเกณฑ์ทดสอบ
- หากเป็นงานเว็บ/หน้าจอ (`web_architecture`) ให้เรียก `ui-ux-designer` ออกแบบ IA, ASCII wireframe, `PAGE SPEC`, Blue & White `tokens.css` (WCAG 2.2 AA), และเรียก `writer-editor` ตรวจ `COPY CARD` / คำแปล TH-EN พร้อมโหลด `.nongton-core/domains/web-design-development.md`

### Step 2 — Scoped Builder Implementation (`builder`)
- เขียนโค้ดหรือคอนฟิกเฉพาะไฟล์ที่อยู่ใน `TASK BRIEF`
- รักษาความสะอาดโค้ด: ฟังก์ชันไม่เกิน **70 บรรทัด**, cyclomatic/cognitive complexity ไม่เกิน **7**, Guard Clauses, ห้ามใช้ชื่อตัวแปรกว้างๆ, ห้ามฝังความลับ
- รักษา `AGENTS.md` และไฟล์งานเดิมของผู้ใช้ไม่ให้ถูกลดขนาดหรือแก้ไขโดยไม่ได้รับอนุญาต

### Step 3 — Independent Critic Loop (`critic-redteam`, Fresh Context, สูงสุด 2 รอบ)
- ส่ง `TASK BRIEF` + `git diff` / ไฟล์ที่เปลี่ยนให้ `critic-redteam` ตรวจ 5 มิติ (Scope, Logic/Edge Cases, Security/Hard Rules, Evidence, Maintainability)
- หากพบ `CRITICAL` หรือ `HIGH` -> ส่งกลับ `builder` แก้ไขและตรวจซ้ำ (สูงสุด 2 รอบ)

### Step 4 — Execution-Based QA (`qa-verifier`)
- รันชุดทดสอบจริงทุกชุดที่เกี่ยวข้อง, รัน CLI `status` / `doctor` / `eval`, และรัน Gatekeeper scan
- ตรวจว่าไฟล์ `Must Preserve` ไม่ถูกแตะ และไม่มีไฟล์ลับหลุดออกมา
- ติดป้าย `[tested]`, `[code-reviewed]`, `[not tested]` อย่างซื่อสัตย์

### Step 5 — Memory Close-Out & Delivery
- อัปเดต `PROJECT_MEMORY.md`, `DECISIONS.md`, `BACKLOG.md`, `CHANGELOG.md` (และ `LESSONS_LEARNED.md` ถ้าพบบทเรียนใหม่)
- สรุปส่งมอบพร้อมคำสั่งสั้นๆ ให้ผู้ใช้ทดสอบด้วยตัวเอง (ใช้ `;` บน Windows PowerShell 5.1)

## 3. Definition of Done (`DoD`)
- ทุก Test Suite ที่รันผ่าน 100% (`Exit Code 0`)
- ผ่าน Gatekeeper scan (0 violations) และขนาด `AGENTS.md <= 24,000 bytes`
- ยังไม่ `commit` / `push` / `deploy` จนกว่าผู้ใช้จะสั่งอนุมัติ
