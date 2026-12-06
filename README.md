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

## 2. วิธีติดตั้งหรืออัปเดตใน Terminal (`github:klakarkhaycturwithy-sketch/nongton` หรือ `st-orchestrator`)

```powershell
# ติดตั้งจาก GitHub โดยตรงในโฟลเดอร์โปรเจกต์ใหม่ (ส่งเฉพาะ Core: 72+9 Agents, 7 Domains, 76 Evals, LL-01..LL-07, .gitignore — ไม่มีสกิลภายนอก 135 ไฟล์ติดไป)
npx --yes github:klakarkhaycturwithy-sketch/nongton init

# ติดตั้งพร้อมสร้างไฟล์รวม 9 ชุดแบบ Lossless 100% ใน .nongton-core/bundles/
npx --yes github:klakarkhaycturwithy-sketch/nongton init --bundle

# ตรวจสุขภาพระบบและรันทดสอบ 76 Eval Benchmarks
npx --yes github:klakarkhaycturwithy-sketch/nongton doctor; npx --yes github:klakarkhaycturwithy-sketch/nongton eval
```

หากต้องการเรียกสั้นๆ ว่า `st-orchestrator` (ไม่ต้องพิมพ์ `npx` นำหน้า เพราะยังไม่ได้ publish ขึ้น npmjs.org) ให้รัน `npm link` ในโฟลเดอร์หลักของ `nongton` 1 ครั้ง จากนั้นเรียกใช้ในโฟลเดอร์ใดก็ได้:

```powershell
st-orchestrator init
```

*(หมายเหตุ: หลีกเลี่ยงการพิมพ์ `npx st-orchestrator` เปล่าๆ ในโฟลเดอร์อื่น เพราะ `npx` จะไปหาแพ็กเกจชื่อ `st-orchestrator` บนเว็บ `registry.npmjs.org` แล้วขึ้น 404)*

---

## 3. โครงสร้างระบบตาม `.nongton-core/context/PERSONAL_ASSISTANT_AGENT_BRIEF.md` (v2.0)

- **`AGENTS.md`** — ทางเข้ากฎหลักของทีมภายใน 8 บทบาทที่หน้า Root (ชี้ไปยัง `.nongton-core/context/` และ `.nongton-core/domains/`)
- **`.nongton-core/context/`** — ศูนย์รวมไฟล์ความจำและสถานะของโปรเจกต์ (`PERSONAL_ASSISTANT_AGENT_BRIEF.md`, `PROJECT_MEMORY.md`, `DECISIONS.md`, `BACKLOG.md`, `CHANGELOG.md`, `SOURCES.md`, `LESSONS_LEARNED.md`)
- **`.nongton-core/agents/`, `supervisors/`, `specialists/`, `workflows/`, `evals/`** — ระบบ **Hierarchical Multi-Agent v4.0** (**8** Tier-1 Supervisors + **64** Tier-2 Leaf Specialists = **72** ตัว + **9** Core Sub-Agents) พร้อมชุดทดสอบ **76 Eval Benchmarks**
- **`.nongton-core/domains/`** — คลังความเชี่ยวชาญเชิงลึกรายโดเมน (Domain Packs 7 สาขา นำโดย `web-design-development.md` Specialist Pack v1.0 สำหรับเว็บไซต์ขนาดใหญ่)
- **`.nongton-core/bin/cli.js` & `.nongton-core/lib/bundle-packager.js`** — เอนจินติดตั้ง Selective Core, ตัวรวมไฟล์แบบ Lossless 9 ชุด (`--bundle`), และ `.gitignore` fallback สำหรับการติดตั้งผ่าน GitHub/npm
- **`.storage/`** — ศูนย์รวมโฟลเดอร์สำรองและเก็บถาวร (`.storage/_archive/`, `.storage/_to_delete/`, `.storage/.backups/`) ซ่อนจากแถบด้านซ้ายของ IDE ด้วย `.vscode/settings.json`
- **`.agents/skills/st-orchestrator/`** — ทางเข้าคำสั่งเดียว (`/st-orchestrator`) และคู่มือปฏิบัติการย่อยใน `references/` (ส่วนสกิลภายนอก 135 ไฟล์ในเครื่องหลักจะไม่ถูกแพ็กส่งไปโปรเจกต์ใหม่โดยค่าเริ่มต้น)
