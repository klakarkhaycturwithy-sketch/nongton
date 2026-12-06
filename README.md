# nongton — Personal Assistant AI Agent & Multi-Domain Expert Hub (v2.1.0)

**`nongton`** คือ **AI Agent ผู้ช่วยส่วนตัวระดับผู้เชี่ยวชาญหลายสาขา (Personal Assistant AI Agent)** สำหรับคุณ **nongton** ที่มี **ความเชี่ยวชาญเฉพาะทางระดับ Senior Lead ด้านการออกแบบและพัฒนาเว็บไซต์และเว็บแอปขนาดใหญ่ (Web Design & Development Specialist Pack v1.0)** พร้อม **ทีมค้นคว้าวิจัยและตรวจสอบความถูกต้องของข้อมูล (8-Role Research & Verification Team)** อยู่ในตัว เพื่อให้งานและโปรเจกต์ทุกชิ้นได้คุณภาพสูงสุด
- แม้ตัวเอเจนต์จะไม่ใช่เอนจินสร้างเกมเฉพาะทาง (not a dedicated game-creation engine) แต่ทำหน้าที่เป็น **ศูนย์กลางรวมเครื่องมือ (Central Hub)** ที่ช่วยได้ครบทุกสาขา ทั้งงานออกแบบและพัฒนาเว็บไซต์ระดับสูง, ค้นคว้าวิเคราะห์, พัฒนาซอฟต์แวร์, งานเรียนและการเขียน, ดีไซน์ UX/UI, การวางแผนจัดการงาน, **รวมถึงช่วยออกแบบและพัฒนาเกมของคุณ `nongton`**

---

## 1. วิธีใช้งานในแชท (พิมพ์แค่ `/st-orchestrator` คำสั่งเดียวครอบคลุมทุกโดเมน)

- **ค้นคว้าและตรวจสอบข้อมูล (Claim Ledger):** `/st-orchestrator ค้นคว้าและเปรียบเทียบเรื่อง ... พร้อมตรวจแหล่งอ้างอิง`
- **พัฒนาเว็บและซอฟต์แวร์:** `/st-orchestrator ออกแบบและสร้างเว็บไซต์หรือเว็บแอปตามโจทย์ที่สั่ง (ค่าเริ่มต้นโทน Blue & White หรือปรับตามงาน)`
- **งานเรียนและการเขียน:** `/st-orchestrator ช่วยวางโครงรายงานและอธิบายเรื่อง ... ให้เข้าใจง่ายๆ`
- **ศูนย์กลางเครื่องมือออกแบบและพัฒนาเกม:** `/st-orchestrator ช่วยออกแบบระบบเกมและเขียนโค้ด ...`
- **สอนหลักคิดและปลดล็อกเมื่อตัน:** `/st-orchestrator ตอนนี้ติดปัญหาเรื่อง ... มีทางเลือกไหนบ้าง`
- **เริ่มเซสชัน / จัดการความจำ:** `/st-orchestrator เริ่มเซสชัน`

---

## 2. วิธีติดตั้งหรืออัปเดตใน Terminal (`npx st-orchestrator` หรือ `npx nongton`)

```bash
# สำรองไฟล์เดิม + ติดตั้ง/อัปเดตกฎ, Domain Packs, Multi-Agent Core v3.0 + เช็กสถานะ READY อัตโนมัติ
npx st-orchestrator

# หรือรันทดสอบ routing และ eval 12 ข้อ
npm run eval

# หรือดึงตรงจาก GitHub Repository (https://github.com/klakarkhaycturwithy-sketch/nongton) ได้ทุกเครื่องด้วยคำสั่งเดียว
npx github:klakarkhaycturwithy-sketch/nongton
```

---

## 3. โครงสร้างระบบตาม `.nongton-core/context/PERSONAL_ASSISTANT_AGENT_BRIEF.md` (v2.0)

- **`AGENTS.md`** — ทางเข้ากฎหลักของทีมภายใน 8 บทบาทที่หน้า Root (ชี้ไปยัง `.nongton-core/context/` และ `.nongton-core/domains/`)
- **`.nongton-core/context/`** — ศูนย์รวมไฟล์ความจำและสถานะของโปรเจกต์ (`PERSONAL_ASSISTANT_AGENT_BRIEF.md`, `PROJECT_MEMORY.md`, `DECISIONS.md`, `BACKLOG.md`, `CHANGELOG.md`, `SOURCES.md`, `LESSONS_LEARNED.md`)
- **`.nongton-core/agents/`, `workflows/`, `evals/`, `routing-matrix.json`** — แกนหลัก Multi-Agent AI Core v3.0 แบบ Model-Agnostic
- **`.nongton-core/domains/`** — คลังความเชี่ยวชาญเชิงลึกรายโดเมน (Domain Packs 7 สาขา นำโดย `web-design-development.md` Specialist Pack v1.0 สำหรับเว็บไซต์ขนาดใหญ่ + เพิ่มได้ตลอด)
- **`.nongton-core/bin/cli.js` & `.nongton-core/skills-lock.json`** — เอนจิน CLI ของ `npx st-orchestrator` / `npx nongton` และรายการล็อกเวอร์ชันสกิลเสริม
- **`.storage/`** — ศูนย์รวมโฟลเดอร์สำรองและเก็บถาวร (`.storage/_archive/`, `.storage/_to_delete/`, `.storage/.backups/`) ซ่อนจากแถบด้านซ้ายของ IDE ด้วย `.vscode/settings.json`
- **`.agents/skills/st-orchestrator/`** — ทางเข้าคำสั่งเดียว (`/st-orchestrator`) และคู่มือปฏิบัติการย่อยใน `references/`
- **`.agents/skills/`** — คลังสกิลเสริมระดับโปรเจกต์ที่ติดตั้งพร้อมใช้งาน (`using-agent-skills`, `vercel-react-best-practices`, `web-design-engineer`, `supabase`, `agent-browser`, `executing-plans`, `grill-me`, `web-search`)
