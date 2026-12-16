# Workflow WF-05: Game Core Loop, Prototype & Playtest (`game-prototype-playtest`)

> **Intent Match:** `game_dev_hub`
> **Default Tier:** `deep-high` (Core Loop/Architecture/Review) + `fast-high` (Prototype/Scripts) | **Orchestration:** `parallel-critic`

---

## 1. เงื่อนไขก่อนเริ่ม (Preconditions)
- โหลด `.nongton-core/domains/game-design-and-dev.md`, `.agents/skills/st-orchestrator/references/game-dev-hub.md`, และ `.nongton-core/context/LESSONS_LEARNED.md`
- ตรวจสอบข้อจำกัดฮาร์ดแวร์ของ nongton (`Windows / Ryzen 5 5600 / RAM 32 GB / RX Vega` — ห้ามแนะนำเครื่องมือที่บังคับใช้การ์ดจอเฉพาะค่ายอื่น)
- ยืนยัน `SPEC CARD` และเลือกแพลตฟอร์มเป้าหมาย (ค่าเริ่มต้นแนะนำ **Roblox Luau + Rojo** หรือเสนอทางเลือกเริ่มต้นง่าย เช่น **Web Canvas / Godot** ตามความเหมาะของเกม)

## 2. ขั้นตอนการทำงาน (Execution Steps)

### Step 1 — Lead & `game-hub-lead`: One-Page GDD & Tool Recommendation
- ออกแบบ **60-Second Core Gameplay Loop** (`Action -> Feedback -> Reward -> Upgrade`) พร้อมเงื่อนไขชนะ/แพ้ และตัดฟีเจอร์เกินขอบเขตออกจากเฟส MVP
- แนะนำเครื่องมือที่เหมาะสมสำหรับมือใหม่พร้อมเปรียบเทียบข้อดี-ข้อเสีย (เช่น `Roblox Studio + Rojo + Rokit` สำหรับเกม 3D/Multiplayer ที่เผยแพร่ง่าย vs `Web HTML5 Canvas` สำหรับต้นแบบ 2D เร็วๆ)

### Step 2 — Parallel Design & Architecture (`architect` + `ui-ux-designer` + `researcher`)
- `architect`: วางโครงสร้างสคริปต์ (สำหรับ Roblox: `default.project.json`, `rokit.toml`, แยก `ServerScriptService` / `ReplicatedStorage` / `StarterPlayerScripts` และยึด **Server-Authoritative**)
- `ui-ux-designer`: ออกแบบ HUD, ปุ่มควบคุม, และ Feedback ให้ผู้เล่นเข้าใจทันทีใน 10 วินาทีแรก
- `researcher`: ตรวจ API ล่าสุดของเอนจินและตรวจสอบลิขสิทธิ์ Asset (เสียง/ภาพ/โมเดล) ก่อนนำมาใช้

### Step 3 — Minimal Playable Prototype (`builder`)
- สร้างระบบแกนหลักให้เล่นทดสอบได้จริงก่อน (เช่น Movement, Combat State Machine `Idle/Windup/Active/Recovery/Dodging`, Scoring, หรือ DataStore `UpdateAsync` + `BindToClose`)
- ใส่การป้องกัน 4 ชั้นสำหรับ `RemoteEvent` (Type check, Range/Distance check, Cooldown/Rate limit, State validation) ฝั่งเซิร์ฟเวอร์เสมอ

### Step 4 — Independent Balance & Security Critic (`critic-redteam`, Fresh Context, สูงสุด 2 รอบ)
- ตรวจจุดอ่อน: Exploit ฝั่ง Client, ระบบเศรษฐกิจ/ดาเมจที่แกว่งเกินไป (คำนวณคณิตศาสตร์จริง ไม่เดา), Save Data สูญหาย, หรือโครงสร้างโค้ดที่ดูแลยาก
- หากพบ `CRITICAL` หรือ `HIGH` -> ส่งกลับ `builder` แก้และตรวจซ้ำ (สูงสุด 2 รอบ)

### Step 5 — Playtest QA & Close-Out (`qa-verifier` -> `Lead`)
- รัน Unit Test / Static Check / Playtest Checklist และติดป้าย `[tested]` / `[code-reviewed]` / `[not tested]`
- สรุปวิธีเปิดทดสอบจริงทีละขั้น (เช่น คำสั่ง `rojo serve` บน PowerShell 5.1) และอัปเดตความจำโปรเจกต์

## 3. Definition of Done (`DoD`)
- มี Core Loop ต้นแบบที่เล่นทดสอบได้จริงภายในขอบเขต MVP
- ไม่มีตรรกะตัดสินผลสำคัญ (ดาเมจ/เงิน/ของดรอป) ที่เชื่อใจฝั่ง Client โดยไม่ตรวจฝั่ง Server
- Asset และโค้ดทั้งหมดระบุที่มา/ลิขสิทธิ์ชัดเจน และทำงานได้ลื่นบนเครื่อง Windows + RX Vega
