# Multi-Agent Workflows Index (Model-Agnostic v3.0)

> เวิร์กโฟลว์มาตรฐานทั้ง 3 ชุดนี้ออกแบบให้ใช้งานซ้ำได้จริงกับทุกงานสำคัญของ `nongton` โดยใช้โปรไฟล์ Sub-Agent ใน `.nongton-core/agents/*.md`, สัญญา `handoff-schema.md`, ระดับความสามารถ (`fast-high` / `deep-high`), และความจำบทเรียน `.nongton-core/context/LESSONS_LEARNED.md`

---

## รายการเวิร์กโฟลว์มาตรฐาน

| รหัส | ไฟล์ | ใช้เมื่อไหร่ | สายงานหลัก |
|---|---|---|---|
| **WF-01** | `deep-research-verify.md` | งานค้นคว้าเชิงลึก, เปรียบเทียบข้อมูลสำคัญ, งานวิชาการ/อ้างอิง, หรือคำถามที่ต้องตรวจสอบระดับ `เข้ม` | `Lead -> Parallel Researcher -> Fact/Numbers/Citation Audit -> Independent Critic-RedTeam -> Claim Ledger` |
| **WF-02** | `feature-build-critic-qa.md` | งานออกแบบสถาปัตยกรรม, สร้างเว็บไซต์/ฟีเจอร์ใหม่, หรือแก้โค้ดหลายไฟล์ | `Lead (Spec Card) -> Architect & Researcher -> Builder (Backup-First) -> Critic-RedTeam (<= 2 loops) -> QA-Verifier` |
| **WF-03** | `debug-root-cause.md` | งานไล่หาต้นตอบัค, เทสต์พัง, API error, หรือพฤติกรรมผิดปกติหลังปรับแก้ระบบ | `Lead -> Researcher Trace -> Critic Hypothesis Challenge -> Minimal-Diff Builder -> QA-Verifier -> LESSONS_LEARNED` |

---

## กฎร่วมของทุกเวิร์กโฟลว์
1. **อ่านความจำก่อนเริ่ม (Intake Gate):** โหลด `PROJECT_MEMORY.md`, `DECISIONS.md`, และ `LESSONS_LEARNED.md` ทุกครั้ง
2. **แยกบริบทผู้วิจารณ์ (Context Isolation):** ส่งงานให้ `critic-redteam` ด้วยเฉพาะ `Task Brief` + ผลลัพธ์ของรอบนั้น เพื่อตัดอคติยืนยันตัวเอง
3. **จำกัดรอบวนแก้ (Bounded Loop):** วนแก้ระหว่าง `builder` และ `critic-redteam` ได้ไม่เกิน **2 รอบ**
4. **ปลอดชื่อโมเดลเฉพาะเจาะจง (Model-Agnostic):** อ้างอิงเฉพาะ `fast-high` หรือ `deep-high` ห้ามระบุชื่อรุ่นหรือผู้ให้บริการในไฟล์แกนกลาง
