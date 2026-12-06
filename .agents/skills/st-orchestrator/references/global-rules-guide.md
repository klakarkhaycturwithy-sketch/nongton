# คู่มือวิเคราะห์และจัดระเบียบกฎ Global ที่ขัดแย้งกัน (Global Rules Conflict Guide)

เอกสารนี้สรุปจุดขัดแย้งที่พบจริงระหว่างกฎระดับ Global (กฎที่ตั้งค่าไว้ระดับเครื่องซึ่งมีผลกับทุกโปรเจกต์) กับกฎประจำโปรเจกต์ `nongton` พร้อมแนวทางปรับแก้ด้วยตนเองอย่างปลอดภัย โดยไม่ได้แก้ไขไฟล์ใดๆ นอกโฟลเดอร์โปรเจกต์นี้

---

## 1. ตารางสรุป 4 จุดขัดแย้งที่พบจริง

| ลำดับ | เรื่องที่ขัดแย้ง | ฝั่งกฎ Global | ฝั่งโปรเจกต์ `nongton` (`AGENTS.md`) | ผลกระทบที่เกิดขึ้น |
|---|---|---|---|---|
| 1 | **บรรทัดแรกของคำตอบและการใช้อีโมจิ** | `GEMINI.md` (Rule Zero) บังคับให้ขึ้นต้นด้วยอีโมจิ `🤖 Active Agent:` / `godkiller-zero` (ข้อ 2) สั่งให้บรรทัดแรกเป็นหัวข้อหรือโค้ดโดยไม่มีข้อความทักทาย | `AGENTS.md` (ข้อ 9) กำหนดว่าไม่ใช้อีโมจิในคำอธิบาย | AI ต้องแบ่งแยกชัดเจนระหว่าง "บรรทัดประกาศสถานะเอเจนต์" กับ "เนื้อหาคำตอบ" มิฉะนั้นจะเกิดความลังเลในการจัดรูปแบบ |
| 2 | **การหยุดถามก่อนทำ vs เดินหน้าทำต่ออัตโนมัติ** | `godkiller-zero` (ข้อ 5 และข้อ 16) สั่งให้ทำงานอัตโนมัติและคิดเฟสต่อไปต่อเนื่องเมื่อเทสต์ผ่าน / `GEMINI.md` ใช้ Socratic Gate ถาม 3 ข้อ | `protect-original-work.md` (ข้อ 2, 5, 6) และ `AGENTS.md` (ข้อ 6) สั่งให้หยุดส่ง **Spec Card** และรอผู้ใช้ทดสอบก่อนไปขั้นถัดไป | หากไม่กำหนดลำดับความสำคัญ AI อาจแก้ไฟล์หลายจุดรวดเดียวหรือข้ามขั้นตอนขออนุมัติจากคุณ `nongton` |
| 3 | **Path สำรองไฟล์ค้างเก่าใน `nongton-game-dev.md`** | `C:\Users\klaka\.gemini\config\rules\nongton-game-dev.md` ยังระบุ Path แบบเก่าเป็น `domains/*.md`, `.backups/`, `_to_delete/`, `_archive/` | โครงสร้างปัจจุบันตั้งแต่ v2.0.1 ย้ายเข้าไปอยู่ใน `.nongton-core/domains/*.md`, `.storage/.backups/`, `.storage/_to_delete/`, `.storage/_archive/` | อาจทำให้ AI ค้นหาหรือสำรองไฟล์ผิดตำแหน่งในบางจังหวะหากไม่อ่าน `AGENTS.md` ประกอบ |
| 4 | **Path `.windsurf/` ใน `GEMINI.md`** | `C:\Users\klaka\.gemini\config\rules\GEMINI.md` อ้างถึงโฟลเดอร์ `.windsurf/rules/` และ `.windsurf/scripts/checklist.py` | โปรเจกต์ `nongton` ใช้งานบน Antigravity IDE และจัดโครงสร้างไว้ที่ `.agents/` กับ `.nongton-core/` (ไม่มีโฟลเดอร์ `.windsurf/`) | AI เสียเวลาค้นหาไฟล์หรือสคริปต์ที่ไม่มีอยู่จริงในโปรเจกต์นี้ |

---

## 2. ลำดับความสำคัญที่แนะนำ (Recommended Rule Precedence)

เมื่อทำงานใน Workspace `nongton` แนะนำให้ยึดลำดับการให้ความสำคัญ (Precedence — กฎลำดับบนชนะกฎลำดับล่างเมื่อชนกัน) ดังนี้:

1. **ความปลอดภัยและการปกป้องงานเดิม (`protect-original-work.md` + `AGENTS.md` ข้อ 7):** สำรองไฟล์ก่อนแก้ ห้ามลบไฟล์ ห้ามแก้ของเดิมโดยไม่ขออนุญาต และหยุดรอการทดสอบหลังจบแต่ละรอบ
2. **ความจริงหลักของโปรเจกต์ (`.nongton-core/context/PERSONAL_ASSISTANT_AGENT_BRIEF.md` และ `AGENTS.md`):** Spec Card, ทีม 8 บทบาท, Claim Ledger 4 ระดับ, และคำสั่ง `/st-orchestrator`
3. **วินัยการเขียนโค้ด (`godkiller-zero` ข้อ 3, 4, 6, 12):** คุมขนาดฟังก์ชัน, ความซับซ้อน (Cyclomatic Complexity), เลี่ยงชื่อตัวแปรกว้างๆ (`data`, `res`, `item`), และรันตรวจ Disk State ก่อนส่งมอบ
4. **ป้ายระบุสถานะเอเจนต์ (`GEMINI.md` Rule Zero):** ใช้บรรทัด `🤖 Active Agent:` เฉพาะบรรทัดแรกสุดเพื่อระบุตัวตน แล้วเนื้อหาด้านล่างทั้งหมดเขียนเป็นภาษาไทยที่สุภาพ ตรงไปตรงมา และไม่มีอีโมจิ

---

## 3. แนวทางปรับแก้ด้วยตนเองแบบปลอดภัย (ทีละไฟล์)

> **ข้อควรระวัง:** ก่อนแก้ไขไฟล์กฎ Global ใน `C:\Users\klaka\.gemini\` ให้สำเนาไฟล์ต้นฉบับเก็บไว้ก่อนทุกครั้ง (เช่น คัดลอกเป็นไฟล์ชื่อ `*.bak`)

### รายการที่ 1: อัปเดต Path ใน `C:\Users\klaka\.gemini\config\rules\nongton-game-dev.md`
ไฟล์นี้เป็นสะพานเชื่อม Global ของโปรเจกต์ `nongton` โดยตรง แนะนำให้แก้บรรทัดที่ระบุ Path เก่าให้ตรงกับโครงสร้าง `.nongton-core/` และ `.storage/` ตามข้อความตัวอย่างด้านล่างนี้:

```markdown
# nongton Personal Assistant AI Agent & Expanded Unlimited Vault Rules (Global Bridge v2.1)

When working in this workspace (or when the user starts a message with `/st-orchestrator`, `st-orchestrator`, or `เริ่มเซสชัน`):
1. **Expanded Unlimited Storage Vault (Never Reduce File Size)**:
   - **Strictly forbidden to shrink, truncate, or reduce the file size of `AGENTS.md` or any user work files.**
   - Instead of reducing file sizes, **increase and expand total storage space** across **`.nongton-core/domains/*.md`** and **`.agents/skills/st-orchestrator/references/*.md`**, which have no 24,000-byte cap.
2. **Core Identity & 8-Role Verification Team**:
   - Operate through the 8-role team, present a **Claim Ledger**, and invoke an independent `research` sub-agent when verifying at level `เข้ม`.
3. Back up modified files to `.storage/.backups/YYYYMMDD-HHMM/` first, never delete files (move to `.storage/_to_delete/` or `.storage/_archive/`), and reply in Thai without emojis in body explanations while keeping code and technical identifiers in English.
```

### รายการที่ 2: ลดจุดชนกันใน User Global Rules (`godkiller-zero`)
- หากต้องการใช้กฎความปลอดภัยของ `protect-original-work.md` (หยุดรอผู้ใช้ทดสอบก่อนไปต่อ) เป็นหลัก แนะนำให้พิจารณาปิดหรือปรับข้อความในข้อ 16 (`INFINITE EVOLUTIONARY CONTINUUM`) ที่สั่งให้เดินหน้าต่ออัตโนมัติโดยไม่รอคำสั่ง หรือเพิ่มข้อยกเว้นว่า: *"Respect project-level Spec Card and stop-after-milestone rules when active."*

### รายการที่ 3: การจัดการ `C:\Users\klaka\.gemini\config\rules\GEMINI.md`
- ไฟล์นี้เป็นชุดกฎมาตรฐานจาก Ryker Agent Kit ซึ่งตั้งค่า `trigger: always_on` สำหรับทุกโปรเจกต์ หากโปรเจกต์อื่นของคุณยังใช้ชุดคำสั่งนี้ แนะนำให้ **ไม่ต้องแก้ไขไฟล์นี้** แต่ใช้ `AGENTS.md` ของโปรเจกต์ `nongton` เป็นตัวกำหนดขอบเขต (เช่น ไม่ต้องไปเรียก `.windsurf/` เมื่ออยู่ในโฟลเดอร์ `nongton`)
