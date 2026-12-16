# Workflow WF-06: Study Notes, Slide Deck & Academic Report (`study-notes-slides-academic`)

> **Intent Match:** `academic_writing`
> **Default Tier:** `deep-high` | **Verification Depth:** `strict` | **Orchestration:** `parallel-critic`

---

## 1. เงื่อนไขก่อนเริ่ม (Preconditions)
- โหลด `.nongton-core/domains/academic-and-writing.md`, `.nongton-core/context/SOURCES.md`, และ `.nongton-core/context/LESSONS_LEARNED.md`
- ระบุสายงานย่อยที่ผู้ใช้ต้องการจาก 3 เส้นทางหลัก (ทำพร้อมกันได้):
  - **Track A — EN-to-TH Exam Prep Notes:** สรุปเลกเชอร์/ชีทเรียนภาษาอังกฤษเป็นโน้ตอ่านสอบภาษาไทย
  - **Track B — Presentation / Pitch Deck:** วางโครงสไลด์นำเสนอพร้อมประเด็นพูด (Speaker Notes)
  - **Track C — Academic Report + Citations:** เขียนรายงานวิชาการพร้อมตารางอ้างอิงและ `Claim Ledger`

## 2. ขั้นตอนการทำงาน (Execution Steps)

### Step 1 — Lead & `academic-lead`: Rubric & Outline Alignment
- แกะโจทย์อาจารย์ เกณฑ์ให้คะแนน (Rubric), กลุ่มผู้ฟัง, และความยาวเป้าหมาย
- ร่างโครงหัวข้อ (H1/H2/H3) หรือโครงสไลด์ทีละแผ่น (1 สไลด์ = 1 ประเด็นหลัก) ให้ผู้ใช้ตรวจเห็นชอบก่อนลงมือเขียนเต็ม

### Step 2 — Parallel Evidence & Synthesis (`researcher` + `writer-editor`)
- `researcher`: ค้นคว้าและยืนยันแหล่งอ้างอิงระดับ 1–2 (ตำรา, งานวิจัยต้นฉบับ, เอกสารทางการ) และเก็บรายละเอียดผู้แต่ง/ปี/URL/DOI จริง
- `writer-editor`:
  - **Track A (Exam Notes):** แปลและเรียบเรียงเป็นภาษาไทยอ่านง่าย คงศัพท์เทคนิคสำคัญในวงเล็บพร้อมตัวอย่างเปรียบเทียบ + สรุปสูตร/จุดออกสอบ + คำถามทบทวนพร้อมเฉลยสั้น
  - **Track B (Slides):** จัดโครงสไลด์แบบกระชับ (Bullet สั้นไม่เกิน 4–5 ข้อต่อสไลด์) + ข้อเสนอภาพ/ไดอะแกรม + บทพูดสรุปต่อสไลด์
  - **Track C (Report):** เรียบเรียงด้วยสำนวนใหม่ทั้งหมด (Paraphrase) ห้ามคัดลอกข้อความมีลิขสิทธิ์ตรงตัว และใส่อ้างอิงในเนื้อหา (APA/IEEE ตามที่กำหนด)

### Step 3 — Citation, Fact & Originality Audit (`Fact-Checker`, `Numbers Auditor`, `Citation Auditor`)
- ตรวจทุกตัวเลข นิยาม และแหล่งอ้างอิงว่ามีอยู่จริง ไม่แต่งชื่อผู้แต่งหรือ DOI เอง
- จัดทำ **Claim Ledger** ติดป้าย `[ยืนยันแล้ว]`, `[น่าจะถูก]`, `[ไม่แน่ใจ]`, `[ยังตรวจไม่ได้]` สำหรับข้อเท็จจริงสำคัญทั้งหมด

### Step 4 — Independent Critic Review (`critic-redteam`, Fresh Context, สูงสุด 2 รอบ)
- ตรวจความครบถ้วนเทียบกับ Rubric ของอาจารย์, ความลื่นไหลของภาษาไทย, ความสมเหตุสมผลของข้อโต้แย้ง, และความเสี่ยงเรื่องลิขสิทธิ์/การอ้างอิงไม่ครบ
- หากพบ `CRITICAL` หรือ `HIGH` -> ส่งกลับ `writer-editor` / `researcher` แก้ไขและตรวจซ้ำ (ไม่เกิน 2 รอบ)

### Step 5 — Lead Synthesis & Close-Out
- ส่งมอบชิ้นงานพร้อม Claim Ledger ย่อ, รายการบรรณานุกรม/แหล่งอ้างอิง, และเช็กลิสต์ก่อนส่งอาจารย์
- อัปเดตแหล่งอ้างอิงระดับ 1 ที่ใช้บ่อยลง `.nongton-core/context/SOURCES.md`

## 3. Definition of Done (`DoD`)
- ครบทุกประเด็นตามโจทย์และเกณฑ์ Rubric ของอาจารย์
- ไม่มีแหล่งอ้างอิงที่แต่งขึ้นเอง และไม่มีการคัดลอกข้อความลิขสิทธิ์ตรงตัวโดยไม่มีสิทธิ์
- ภาษาไทยชัดเจน อธิบายศัพท์เทคนิคในวงเล็บพร้อมตัวอย่าง และพร้อมนำไปอ่านสอบ นำเสนอ หรือส่งงานได้ทันที
