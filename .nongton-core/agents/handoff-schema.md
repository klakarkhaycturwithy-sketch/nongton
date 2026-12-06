# Handoff Schema (สัญญาส่งมอบงานระหว่าง Sub-Agent — Multi-Agent AI Core v3.0)

> เอกสารนี้กำหนดโครงสร้างมาตรฐานในการส่งต่อข้อมูลระหว่าง **Lead Orchestrator** และ **Sub-Agent เฉพาะทางทั้ง 9 บทบาท** เพื่อให้ทุกเอเจนต์สื่อสารด้วยภาษาเดียวกัน ตรวจสอบย้อนกลับได้ และไม่พึ่งพาชื่อโมเดลหรือผู้ให้บริการเฉพาะเจาะจง (Model-Agnostic)

---

## 1. หลักการส่งต่องาน (Handoff Principles)
1. **Context Isolation (แยกบริบทให้สะอาด):** ผู้ส่งต้องส่งเฉพาะข้อมูลที่จำเป็นต่อบทบาทนั้น (ไม่โยนประวัติแชททั้งหมดโดยไม่กรอง) เพื่อลดอาการหลงบริบทและอคติยืนยันตัวเอง (Confirmation Bias)
2. **Evidence-First (ยึดหลักฐานก่อนความเห็น):** ทุกข้อค้นพบต้องระบุแหล่งที่มา พิกัดไฟล์ หรือผลคำสั่งจริง ไม่เขียนข้อสรุปแบบคาดเดา
3. **Explicit Confidence Tagging (ติดป้ายความมั่นใจเสมอ):** ใช้ป้ายจาก Claim Ledger 4 ระดับ (`[ยืนยันแล้ว]`, `[น่าจะถูก]`, `[ไม่แน่ใจ]`, `[ยังตรวจไม่ได้]`) หรือ Testing Label 3 ระดับ (`[tested]`, `[code-reviewed]`, `[not tested]`)
4. **Bounded Iteration (จำกัดรอบวนแก้):** วงรอบ `Builder <-> Critic/Red-Team` จำกัดไม่เกิน **2 รอบ** หากยังมีความขัดแย้งที่แก้ไม่ได้ ให้ส่งขึ้น **Lead** ตัดสินหรือถามผู้ใช้

---

## 2. โครงสร้าง `Task Brief` (Lead -> Sub-Agent)
```markdown
## TASK BRIEF
- **Task ID:** <เช่น T-01>
- **Hierarchy Tier:** Tier 0 (Lead) | Tier 1 (Supervisor) | Tier 2 (Leaf Specialist)
- **Supervisor:** web-lead | backend-lead | research-lead | security-lead | academic-lead | product-lead | qa-ops-lead | game-hub-lead
- **Target Agent:** researcher | architect | ui-ux-designer | writer-editor | security-auditor | planner-coach | builder | critic-redteam | qa-verifier | <leaf-specialist-id>
- **Lazy-Loaded Specialists (max 4):** <รายการ specialist ที่โหลดเฉพาะรอบนี้>
- **Reasoning Tier:** fast-high | deep-high
- **Verification Depth:** light | normal | strict
- **Goal:** <เป้าหมายชัดเจน 1-3 บรรทัด>
- **Scope & Allowed Files:** <ระบุไฟล์/โฟลเดอร์ที่อ่านหรือแก้ได้>
- **Forbidden / Must Preserve:** <ระบุไฟล์หรือพฤติกรรมที่ห้ามแตะ>
- **Definition of Done:** <เกณฑ์ตรวจรับที่วัดผลได้จริง>
- **Input Artifacts:** <รายการไฟล์/บริบทที่ส่งให้>
```

---

## 3. โครงสร้าง `Handoff Report` (Sub-Agent -> Lead / Next Agent)
```markdown
## HANDOFF REPORT
- **Task ID:** <ตรงกับ Task Brief>
- **Supervisor:** web-lead | backend-lead | research-lead | security-lead | academic-lead | product-lead | qa-ops-lead | game-hub-lead
- **From Agent:** researcher | architect | ui-ux-designer | writer-editor | security-auditor | planner-coach | builder | critic-redteam | qa-verifier | <leaf-specialist-id>
- **Status:** PASS | PASS_WITH_WARNINGS | REVISION_REQUIRED | BLOCKED

### 1. Summary
<สรุปผลการทำงาน 2-4 บรรทัด กระชับตรงประเด็น>

### 2. Evidence & Findings
- [ยืนยันแล้ว / น่าจะถูก / ไม่แน่ใจ / ยังตรวจไม่ได้] <ข้อเท็จจริง + พิกัดไฟล์หรือแหล่งอ้างอิง>

### 3. Changes / Artifacts Produced (ถ้ามี)
- `<relative/path/to/file>` — <สิ่งที่สร้างหรือแก้ไข>

### 4. Critique, Risks & Open Questions
- **Severity (CRITICAL / HIGH / MEDIUM / LOW):** <อธิบายปัญหาและวิธีแก้ที่เสนอ>

### 5. Recommended Next Step
<ระบุบทบาทถัดไปที่ควรรับช่วงต่อ หรือแจ้งว่าพร้อมส่งมอบ>
```

---

## 4. กฎการเลื่อนระดับ (Escalation Rules)
- หาก `critic-redteam` หรือ `qa-verifier` พบปัญหาความรุนแรงระดับ **CRITICAL** หรือ **HIGH** ให้กำหนด `Status: REVISION_REQUIRED` และส่งกลับ `builder` หรือ `architect` พร้อมรายการจุดที่ต้องแก้แบบชี้พิกัดชัดเจน
- หากพบความเสี่ยงต่อไฟล์เดิม ข้อมูลลับ หรือการกระทำที่มีผลกับโลกจริง (Deploy, Push, ลบข้อมูล) ให้กำหนด `Status: BLOCKED` และส่งกลับ `Lead` เพื่อขออนุมัติจากผู้ใช้ก่อนทันที
