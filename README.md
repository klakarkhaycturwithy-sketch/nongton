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

## 2. วิธีติดตั้งในโปรเจกต์งานจริง (แบบสั้นและพร้อมใช้งาน)

### แบบที่ 1: คำสั่งสั้นที่สุดในเครื่องนี้ (`npx-nongton-init` หรือ `nongton init`)
รันครั้งเดียวในโฟลเดอร์หลัก `nongton` (หรือติดตั้ง global จาก GitHub):
```powershell
npm link
# หรือในเครื่องอื่นที่ยังไม่มี repo: npm i -g github:klakarkhaycturwithy-sketch/nongton
```
จากนั้นเข้าไปที่โฟลเดอร์งานใดก็ได้แล้วพิมพ์คำสั่งสั้นๆ:
```powershell
npx-nongton-init      # คำสั่งสั้นคำเดียว: ติดตั้งโหมดเบา (AGENTS.md แบบพกพา, /st-orchestrator, domains, memory โดยไม่ทับ .vscode/settings.json)
nongton init          # ผลลัพธ์เหมือน npx-nongton-init
nongton init --full   # โหมดเต็ม: ลงครบ 81 Agents, 76 Evals, .vscode/settings.json และ projects/
```

### แบบที่ 2: ติดตั้งตรงจาก GitHub (ไม่ต้อง clone ก่อน)
```powershell
# โหมดเบาสำหรับโปรเจกต์งานจริง (ค่าเริ่มต้น)
npx --yes github:klakarkhaycturwithy-sketch/nongton init

# โหมดเต็มพร้อมไฟล์รวม Lossless 9 ชุด
npx --yes github:klakarkhaycturwithy-sketch/nongton init --full --bundle

# ตรวจสุขภาพระบบและรันทดสอบ 76 Eval Benchmarks (ในโหมดเต็ม)
nongton doctor; nongton eval
```

### แบบที่ 3: เตรียม `npm publish` เพื่อใช้ `npx nongton init` ได้ทุกเครื่อง
1. ล็อกอินบัญชี npm ของคุณครั้งเดียว: `npm login`
2. ตรวจสอบก่อนปล่อยแพ็กเกจ: `npm test` และ `npm pack --dry-run`
3. เผยแพร่ขึ้น registry: `npm publish` (จากนั้นทุกเครื่องจะรัน `npx nongton init` หรือ `npx nongton-init` ได้ทันที)

### แก้ปัญหา PowerShell บล็อกไฟล์ `.ps1` (`npx.ps1` / `nongton.ps1` รันไม่ได้)
รันคำสั่งนี้ครั้งเดียวใน PowerShell เพื่อให้เรียก `npm`, `npx`, `nongton`, และ `st-orchestrator` ได้โดยตรง (หรือเรียกผ่าน `npx.cmd` / `install.ps1`):
```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

*(หมายเหตุ: หลีกเลี่ยงการพิมพ์ `npx st-orchestrator` เปล่าๆ เพราะ `npx` จะไปหาแพ็กเกจบนเว็บ `registry.npmjs.org` ซึ่งยังไม่ได้ publish และจะขึ้น 404)*

---

## 3. โครงสร้างระบบตาม `.nongton-core/context/PERSONAL_ASSISTANT_AGENT_BRIEF.md` (v2.0)

- **`AGENTS.md`** — ทางเข้ากฎหลักของทีมภายใน 8 บทบาทที่หน้า Root (ชี้ไปยัง `.nongton-core/context/` และ `.nongton-core/domains/`)
- **`.nongton-core/context/`** — ศูนย์รวมไฟล์ความจำและสถานะของโปรเจกต์ (`PERSONAL_ASSISTANT_AGENT_BRIEF.md`, `PROJECT_MEMORY.md`, `DECISIONS.md`, `BACKLOG.md`, `CHANGELOG.md`, `SOURCES.md`, `LESSONS_LEARNED.md`)
- **`.nongton-core/agents/`, `supervisors/`, `specialists/`, `workflows/`, `evals/`** — ระบบ **Hierarchical Multi-Agent v4.0** (**8** Tier-1 Supervisors + **64** Tier-2 Leaf Specialists = **72** ตัว + **9** Core Sub-Agents) พร้อมชุดทดสอบ **76 Eval Benchmarks**
- **`.nongton-core/domains/`** — คลังความเชี่ยวชาญเชิงลึกรายโดเมน (Domain Packs 7 สาขา นำโดย `web-design-development.md` Specialist Pack v1.0 สำหรับเว็บไซต์ขนาดใหญ่)
- **`.nongton-core/bin/cli.js` & `.nongton-core/lib/bundle-packager.js`** — เอนจินติดตั้ง Selective Core, ตัวรวมไฟล์แบบ Lossless 9 ชุด (`--bundle`), และ `.gitignore` fallback สำหรับการติดตั้งผ่าน GitHub/npm
- **`.storage/`** — ศูนย์รวมโฟลเดอร์สำรองและเก็บถาวร (`.storage/_archive/`, `.storage/_to_delete/`, `.storage/.backups/`) ซ่อนจากแถบด้านซ้ายของ IDE ด้วย `.vscode/settings.json`
- **`.agents/skills/st-orchestrator/`** — ทางเข้าคำสั่งเดียว (`/st-orchestrator`) และคู่มือปฏิบัติการย่อยใน `references/` (ส่วนสกิลภายนอก 135 ไฟล์ในเครื่องหลักจะไม่ถูกแพ็กส่งไปโปรเจกต์ใหม่โดยค่าเริ่มต้น)
