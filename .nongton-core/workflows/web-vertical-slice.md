# Workflow WF-04: Web Design & Vertical Slice Build (`web-vertical-slice`)

> **Intent Match:** `web_architecture`
> **Default Tier:** `deep-high` (Discovery/Design/Review) + `fast-high` (Vertical Slice Build/QA) | **Orchestration:** `parallel-critic`

---

## 1. เงื่อนไขก่อนเริ่ม (Preconditions)
- โหลด `.nongton-core/domains/web-design-development.md`, `.nongton-core/context/PROJECT_MEMORY.md`, และ `.nongton-core/context/LESSONS_LEARNED.md`
- ยืนยัน `SPEC CARD` และเลือก Tech Stack ที่เหมาะกับโจทย์ (เริ่มต้นง่ายด้วย `HTML/CSS/JS` หรือขยับเป็น `Next.js / React + Vercel + Supabase` พร้อมอธิบายเหตุผลให้มือใหม่ตัดสินใจได้)
- สำรองไฟล์เดิมลง `.storage/.backups/YYYYMMDD-HHMM/` ก่อนแก้ไขทุกครั้ง

## 2. ขั้นตอนการทำงาน (Execution Steps)

### Step 1 — Lead & `web-lead`: Discovery, IA & Stack Recommendation
- สรุปโครงสร้างหน้า (Sitemap/IA), `PAGE SPEC`, และแนะนำ Stack ที่เหมาะที่สุด (เทียบ `HTML/CSS/JS` vs `Next.js/React + Supabase + Vercel` ตามขนาดงานและเวลาดูแลคนเดียว)
- ออกแบบ `tokens.css` (ค่าเริ่มต้น Blue & White: `#FFFFFF`, `#F4F8FD`, `#1D4ED8`, `#0F172A`, `line-height: 1.7` สำหรับภาษาไทย) หรือปรับตามโจทย์พร้อมตรวจคอนทราสต์ WCAG 2.2 AA

### Step 2 — Parallel Prep (`ui-ux-designer` + `architect` + `writer-editor`)
- `ui-ux-designer`: วาด ASCII wireframe, กำหนด Responsive Breakpoints และครบทุก UI State (`default/hover/focus/active/disabled/loading/error/empty`)
- `architect`: ออกแบบการเชื่อมต่อ API / Supabase (Auth, RLS, Env Vars ฝั่งเซิร์ฟเวอร์) และโครงสร้างโฟลเดอร์พร้อม Deploy บน Vercel
- `writer-editor`: จัดทำ `COPY CARD` และไฟล์คำแปล 2 ภาษา (`th.json` / `en.json`) หากโปรเจกต์รองรับสองภาษา

### Step 3 — Vertical Slice Build (`builder`)
- สร้างทีละหน้าให้เสร็จสมบูรณ์ (โครงสร้าง + สไตล์ + State + การเชื่อมต่อข้อมูล) แทนการสร้างครึ่งๆ กลางๆ ทุกหน้าพร้อมกัน
- คุมความสะอาดโค้ด: ป้องกัน DOM XSS (ใช้ `textContent`/React escaping), ฟังก์ชัน `<= 70` บรรทัด, complexity `<= 7`, ไม่ฝัง API Key ฝั่ง Client

### Step 4 — Independent Critic Loop (`critic-redteam`, Fresh Context, สูงสุด 2 รอบ)
- ตรวจ 4 แกนหลัก: WCAG 2.2 AA (คอนทราสต์ `>= 4.5:1`, ปุ่ม `>= 24x24px`, คีย์บอร์ดครบ), Core Web Vitals (`LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1`), Security (RLS/Secrets/CSP), และความตรงตาม `SPEC CARD`
- หากพบ `CRITICAL` หรือ `HIGH` -> ส่งกลับ `builder` แก้ไขและตรวจซ้ำ (ไม่เกิน 2 รอบ)

### Step 5 — Execution-Based QA & Close-Out (`qa-verifier` -> `Lead`)
- ทดสอบเปิดหน้าเว็บจริง, รัน build/lint/unit tests และติดป้าย `[tested]` / `[code-reviewed]` / `[not tested]` อย่างซื่อสัตย์
- อัปเดตความจำโปรเจกต์และขออนุมัติก่อน Deploy ขึ้น Vercel หรือเผยแพร่จริง

## 3. Definition of Done (`DoD`)
- ผ่านเกณฑ์ Quality Gates (WCAG 2.2 AA, Responsive บนมือถือ/เดสก์ท็อป, ไม่พบ Console Error หรือข้อมูลลับหลุด)
- ระบุ `Lab` vs `Field` ชัดเจนหากรายงานตัวเลข Core Web Vitals
- ส่งมอบรายงานสรุปพร้อมคำสั่งรัน/ทดสอบบน Windows PowerShell 5.1 (ใช้ `;` แทน `&&`)
