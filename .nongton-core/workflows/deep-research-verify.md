# Workflow WF-01: Deep Research & Fact Verification (`deep-research-verify`)

> **Intent Match:** `deep_research`, `academic_writing`, `security_audit` (Research Phase)
> **Default Tier:** `deep-high` | **Verification Depth:** `strict` | **Orchestration:** `parallel-critic`

---

## 1. เงื่อนไขก่อนเริ่ม (Preconditions)
- มีคำถามหรือหัวข้อที่ต้องการคำตอบเชิงลึก มีตัวเลข วันที่ ชื่อมาตรฐาน หรือมีผลต่อการตัดสินใจสำคัญ
- โหลด `.nongton-core/context/SOURCES.md` และ `.nongton-core/context/LESSONS_LEARNED.md` เรียบร้อยแล้ว

## 2. ขั้นตอนการทำงาน (Execution Steps)

### Step 1 — Lead: Framing & Spec Alignment
- ระบุคำถามหลัก (Core Questions), เกณฑ์ตัดสิน, และรายการสิ่งที่ไม่รวมในรอบนี้
- สร้าง `TASK BRIEF` ตาม `.nongton-core/agents/handoff-schema.md`

### Step 2 — Parallel Researcher Fan-Out (`researcher` x 2 มุม)
- **สาย A (Primary Evidence):** ค้นหาแหล่งระดับ 1 (Official Docs, RFC/W3C, งานวิจัยต้นฉบับ, โค้ดเบสจริง)
- **สาย B (Counter-Evidence & Risks):** ค้นหาข้อจำกัด, ข้อโต้แย้ง, กรณีล้มเหลว, และความเปลี่ยนแปลงล่าสุด
- บังคับแยก "ข้อเท็จจริงจากแหล่ง" ออกจาก "การตีความ"
- หากเป็นงาน **เปรียบเทียบเทคโนโลยี/เครื่องมือ/ตัวเลือก (`Option A vs B vs C`)** ให้จัดทำ **Comparative Decision Matrix** บนเกณฑ์เดียวกัน (ต้นทุน, ความง่ายสำหรับมือใหม่, ประสิทธิภาพบนเครื่อง Windows/RX Vega, ความเสี่ยง, ความยากในการย้ายออก) พร้อมระบุคำแนะนำอันดับ 1 อย่างโปร่งใส

### Step 3 — Verification & Authoring (`Fact-Checker`, `Numbers Auditor`, `Citation Auditor`, `security-auditor` / `writer-editor`)
- ตรวจตัวเลข/สถิติทุกตัวด้วยการคำนวณจริง (ห้ามคิดในใจ)
- ตรวจว่าแหล่งที่อ้างอิงมีข้อความนั้นอยู่จริงและเป็นปัจจุบัน
- เมื่อเป็นงาน `security_audit` ให้เรียก `security-auditor` ตรวจช่องโหว่/ข้อมูลลับและให้ `qa-verifier` รันสแกนไฟล์ + ชุดทดสอบจริงร่วมด้วย
- เมื่อเป็นงาน `academic_writing` ให้ส่งหลักฐานที่ตรวจแล้วต่อให้ `writer-editor` ร่างและเรียบเรียงแบบไม่คัดลอกลิขสิทธิ์ตรงตัว
- จัดทำ **Claim Ledger** ติดป้าย `[ยืนยันแล้ว]`, `[น่าจะถูก]`, `[ไม่แน่ใจ]`, `[ยังตรวจไม่ได้]`

### Step 4 — Independent Adversarial Review (`critic-redteam`, Fresh Context, สูงสุด 2 รอบ)
- ส่งเฉพาะ `Task Brief` + `Claim Ledger` + ข้อสรุปให้ `critic-redteam`
- ตรวจหาจุดอ่อน: อ้างอิงแหล่งระดับ 4 เพียงอย่างเดียว, ด่วนสรุปเกินหลักฐาน, หรือซ่อนข้อมูลอีกฝั่ง
- หากพบระดับ `CRITICAL` หรือ `HIGH` -> ส่งกลับ `researcher` เก็บหลักฐานเพิ่ม (ไม่เกิน 2 รอบ)

### Step 5 — Lead Synthesis & Close-Out
- ส่งมอบผลลัพธ์ภาษาไทยเข้าใจง่าย พร้อมตาราง Claim Ledger, แหล่งอ้างอิง, ข้อจำกัด, และแนะนำปรึกษาผู้เชี่ยวชาญเฉพาะทางถ้าเป็นเรื่องกฎหมาย/การเงิน/สุขภาพ
- อัปเดตแหล่งข้อมูลใหม่ระดับ 1 ลง `.nongton-core/context/SOURCES.md`

## 3. Definition of Done (`DoD`)
- ไม่มีข้อเท็จจริงสำคัญที่ไม่ได้ติดป้ายความมั่นใจ
- ไม่มีการแต่ง URL หรืออ้างแหล่งที่ไม่ได้เปิดอ่านจริง
- หากแหล่งข้อมูลขัดแย้งกัน มีการแสดงทั้งสองฝั่งให้ผู้ใช้เห็นชัดเจน
