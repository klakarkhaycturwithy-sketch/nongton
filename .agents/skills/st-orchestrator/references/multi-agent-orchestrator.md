# Multi-Agent Orchestrator Protocol (Model-Agnostic v3.0)

> เอกสารนี้แทนที่คู่มือเลือกโมเดลรุ่นเดิมที่ผูกกับชื่อรุ่นเฉพาะทาง โดยเปลี่ยนระบบแกนกลางของ `nongton` ให้เป็น **Model-Agnostic Multi-Agent Architecture** (สถาปัตยกรรมหลายเอเจนต์ที่ไม่ผูกกับชื่อโมเดลหรือผู้ให้บริการรายใดรายหนึ่ง) ทำงานผ่านระดับความสามารถ (`Reasoning Tier`) และโปรไฟล์ Sub-Agent ทั้ง 9 ตัวใน `.nongton-core/agents/`

---

## 1. หลักการเลือกความซับซ้อนแบบปรับตัวได้ (Adaptive Orchestration)
ไม่ใช่งานทุกชิ้นที่ต้องเรียกหลายเอเจนต์พร้อมกัน ให้ **Lead** อ่าน `.nongton-core/routing-matrix.json` แล้วเลือกโหมดให้เหมาะกับความเสี่ยงและความซับซ้อนของงาน:

| โหมดการทำงาน | ใช้เมื่อไหร่ | สายงานที่รัน |
|---|---|---|
| **`single` (Fast Path)** | คำถามสั้น, อธิบายศัพท์, แก้จุดเล็ก 1 ไฟล์ที่มีความเสี่ยงต่ำ | `Lead -> 1 Specialist (fast-high) -> Self-Check -> Close-Out` |
| **`parallel-critic` (Full Multi-Agent)** | งานออกแบบระบบ, แก้หลายไฟล์, งานวิจัยระดับ `ปกติ/เข้ม`, งานความปลอดภัย, หรือสร้างฟีเจอร์ใหม่ | `Lead (Spec Card) -> Parallel Fan-Out (researcher / architect) -> builder -> Independent critic-redteam (max 2 loops) -> qa-verifier -> Lead Synthesis` |

---

## 2. ระดับความสามารถแบบไม่ผูกชื่อโมเดล (Model-Agnostic Reasoning Tiers)
ระบบแบ่งระดับความสามารถออกเป็น 2 ระดับมาตรฐาน โดยไม่ระบุชื่อรุ่นหรือผู้ให้บริการในไฟล์แกนกลาง เพื่อให้ย้ายไปรันบนรันไทม์หรือโมเดลยุคใดก็ได้ทันที:

- **`deep-high` (Deep Reasoning Tier — High):**
  - ใช้กับงานที่ต้องการเหตุผลเชิงลึก การวิเคราะห์หลายมุม และการตรวจสอบเข้มงวด: `architect`, `ui-ux-designer` (IA/Spec), `writer-editor` (งานวิชาการ), `security-auditor`, `planner-coach`, `critic-redteam`, `researcher` (ระดับเข้ม), และงานดีบัคซับซ้อน
- **`fast-high` (Fast Reasoning Tier — High):**
  - ใช้กับงานที่ต้องการความรวดเร็วควบคู่กับความแม่นยำสูง: คำถามทั่วไป, การค้นหาเฉพาะจุด, `writer-editor` (คำแปล UI), `builder` สำหรับงานที่มี Spec ชัดเจน, และ `qa-verifier` สำหรับรันชุดทดสอบมาตรฐาน

---

## 3. วงจรการทำงานแบบ Generator-Critic (แยกบริบทเพื่อลดอคติ)
1. **Intake & Episodic Memory Recall:**
   - โหลด `.nongton-core/context/PROJECT_MEMORY.md`, `DECISIONS.md`, `BACKLOG.md`, และ **`LESSONS_LEARNED.md`** เพื่อป้องกันการทำผิดซ้ำจากบทเรียนเก่า
2. **Routing Lookup:**
   - จับคู่เจตนาของคำสั่งผู้ใช้กับรายการใน `.nongton-core/routing-matrix.json` เพื่อรู้ `reasoningTier`, `verificationDepth`, `orchestrationMode`, รายชื่อ `agents`, `domainPacks`, และ `references` ที่ต้องโหลด
3. **Parallel Fan-Out (เมื่องานซับซ้อน):**
   - เมื่อมีงานย่อยที่เป็นอิสระต่อกัน (เช่น ค้นคว้าข้อจำกัดทางเทคนิค + สำรวจโครงสร้างโค้ดเดิม) ให้เรียก Sub-Agent ทำงานขนานกันโดยส่ง `TASK BRIEF` ตาม `.nongton-core/agents/handoff-schema.md`
4. **Independent Critic Loop (สูงสุด 2 รอบ):**
   - ส่งผลลัพธ์จาก `builder` หรือ `architect` ไปให้ `critic-redteam` ตรวจด้วยบริบทที่สะอาด (Fresh Context)
   - หากมีประเด็นระดับ `CRITICAL` หรือ `HIGH` -> ส่งกลับ `builder` แก้ไข -> ตรวจซ้ำ (ไม่เกิน 2 รอบ)
   - หากครบ 2 รอบแล้วยังไม่จบ -> ส่งขึ้น `Lead` ตัดสินหรือปรึกษาผู้ใช้
5. **Execution-Based QA (`qa-verifier`):**
   - รันคำสั่งทดสอบจริง (`npm test`, `doctor`, static gatekeeper) และติดป้าย `[tested]` / `[code-reviewed]` / `[not tested]` อย่างตรงไปตรงมา
6. **Memory Consolidation (Close-Out):**
   - อัปเดต `PROJECT_MEMORY.md`, `DECISIONS.md`, `BACKLOG.md`, `CHANGELOG.md`
   - หากพบข้อผิดพลาดใหม่หรือข้อจำกัดสำคัญของเครื่องมือในรอบนี้ ให้บันทึกเพิ่มลง `.nongton-core/context/LESSONS_LEARNED.md` ทันที

---

## 4. สถาปัตยกรรมลำดับชั้น v4.0 (Hierarchical 2-Tier + Lazy Loading)
เพื่อรองรับ Specialist `64+` บทบาทโดยไม่ทำให้บริบทเต็มเกิน `80%` และไม่ให้ตัวเลือก Routing ตีกัน ระบบแบ่งการทำงานเป็น 3 ชั้น:
1. **Tier 0 (`Lead Orchestrator`):** อ่าน `PROJECT_MEMORY.md` + `LESSONS_LEARNED.md` แล้วเรียก `resolveHierarchicalPlan()` จำแนกกลุ่มโดเมนหลัก
2. **Tier 1 (`8 Domain Supervisors` ใน `.nongton-core/agents/supervisors/*.md`):** `web-lead`, `backend-lead`, `research-lead`, `security-lead`, `academic-lead`, `product-lead`, `qa-ops-lead`, `game-hub-lead` ทำหน้าที่แตกงาน, ตรวจ Group Checklist, และกัน Group Anti-Patterns
3. **Tier 2 (`64 Leaf Specialists` ใน `.nongton-core/agent-registry.json`):** โหลดเฉพาะ Specialist ที่ตรงกับงานแบบ **Lazy Loading** (สูงสุด `4` ตัวต่อรอบ) เพื่อประหยัดบริบทและคงความแม่นยำสูงสุด

## 5. แผนผังไฟล์แกนกลางของ Multi-Agent AI Core v3.0 / v4.0
- `.nongton-core/agent-registry.json` — ทะเบียน 8 Supervisors + 64 Specialist Slots + กฎ Lazy Loading
- `.nongton-core/agents/supervisors/*.md` — โปรไฟล์ Tier-1 Supervisor ทั้ง 8 กลุ่ม
- `.nongton-core/routing-matrix.json` — ตารางเส้นทางอัตโนมัติ (Machine-Readable Routing Matrix)
- `.nongton-core/agents/handoff-schema.md` — สัญญาส่งต่องานระหว่างเอเจนต์
- `.nongton-core/agents/researcher.md` — โปรไฟล์นักค้นคว้าอิสระ
- `.nongton-core/agents/architect.md` — โปรไฟล์สถาปนิกระบบ
- `.nongton-core/agents/ui-ux-designer.md` — โปรไฟล์นักออกแบบ UX/UI, Design System และ Accessibility
- `.nongton-core/agents/writer-editor.md` — โปรไฟล์นักเขียน เรียบเรียงวิชาการ และบรรณาธิการสองภาษา
- `.nongton-core/agents/security-auditor.md` — โปรไฟล์ผู้ตรวจสอบความปลอดภัย ข้อมูลลับ และความพร้อมเผยแพร่
- `.nongton-core/agents/planner-coach.md` — โปรไฟล์ผู้ช่วยวางแผน แตกงาน และปลดล็อกเมื่อตัน
- `.nongton-core/agents/builder.md` — โปรไฟล์วิศวกรพัฒนา
- `.nongton-core/agents/critic-redteam.md` — โปรไฟล์ผู้ตรวจทานเชิงรุกและทีมค้านอิสระ
- `.nongton-core/agents/qa-verifier.md` — โปรไฟล์วิศวกรประกันคุณภาพ
- `.nongton-core/context/LESSONS_LEARNED.md` — ความจำเชิงบทเรียนป้องกันความผิดพลาดซ้ำ


---

## 6. แผนการแตก Sub-Agent ขนานแบบสมดุล (Balanced Parallel Dispatch — สูงสุด 2–3 ตัว)
เพื่อได้คุณภาพระดับทีมจริงโดยไม่เปลืองโควตาหรือรอนานเกินจำเป็น ให้ `Lead` ใช้เครื่องมือแตก Sub-Agent จริงของ IDE (`invoke_subagent`) ในโหมดสมดุลดังนี้:
1. **ระยะค้นคว้าและออกแบบ (Parallel Fan-Out — สูงสุด 2–3 Sub-Agents พร้อมกัน):**
   - ตัวที่ 1 (`research` subagent): ค้นคว้าโค้ดเบสเดิม, ตรวจเอกสารทางการระดับ 1, หรือหาข้อจำกัดทางเทคนิค
   - ตัวที่ 2 (`self` หรือ specialist role): ร่างโครงสร้างสถาปัตยกรรม (`architect`) หรือออกแบบ `PAGE SPEC` / `Core Loop` / `Outline`
   - ตัวที่ 3 (เฉพาะงานที่ต้องตรวจหน้าเว็บจริงหรือสร้างภาพประกอบ): `browser` subagent หรือ `image-generator` subagent
2. **ระยะลงมือสร้าง (Scoped Build):**
   - รวมผลจากระยะแรกเป็น `TASK BRIEF` เดียวที่ชัดเจน แล้วให้ `builder` ลงมือสร้างตามขอบเขต (ป้องกันการแก้ไฟล์เดียวกันชนกัน)
3. **ระยะวิจารณ์อิสระ (Fresh-Context Critic Loop — สูงสุด 2 รอบ):**
   - แตก Sub-Agent ใหม่ที่มีบริบทสะอาด (`critic-redteam`) ส่งเฉพาะ `TASK BRIEF` + `git diff` / ชิ้นงาน เพื่อจับผิดโดยไม่มีอคติยืนยันตัวเอง
4. **ระยะทดสอบจริง (Execution-Based QA):**
   - รันชุดทดสอบจริง (`npm test`, `eval`, `doctor`, Gatekeeper scan) และติดป้าย `[tested]` / `[code-reviewed]` / `[not tested]`

---

## 7. แผนที่เครื่องมือ MCP และ Sub-Agent ตามโดเมน (Domain MCP Tool Map)
เมื่อ `Lead` และ `Tier-1 Supervisor` จับคู่โดเมนได้แล้ว ให้เลือกใช้เครื่องมือที่มีอยู่ใน IDE โดยอัตโนมัติ:

| สายงานหลัก | Workflow มาตรฐาน | Sub-Agents ที่เรียกใช้ | MCP Servers & IDE Tools ที่ผูกอัตโนมัติ |
|---|---|---|---|
| **สร้างเว็บ (`web_architecture`)** | `WF-04: web-vertical-slice.md` | `research`, `browser`, `self` (`critic-redteam`) | `figma_figma` (Design/Tokens), `vercel-plugin_vercel` (Deploy/Logs/Docs), `godkiller-zero` (Repo Map & Gatekeeper) |
| **ทำเกม (`game_dev_hub`)** | `WF-05: game-prototype-playtest.md` | `research`, `image-generator`, `self` (`critic-redteam`) | `Roblox_Studio` (Luau/Scripts/Scene/Playtest), `blender` (3D Assets/Scene), `godkiller-zero` (Gatekeeper) |
| **ค้นคว้า (`deep_research`)** | `WF-01: deep-research-verify.md` | `research` (2 มุมขนาน), `browser` (เว็บที่ต้องเปิดดูจริง) | `search_web` (ค้นแหล่งระดับ 1), `browser` (ตรวจหน้าเว็บเชิงโต้ตอบ) |
| **งานเรียน/สไลด์ (`academic_writing`)** | `WF-06: study-notes-slides-academic.md` | `research`, `image-generator`, `self` (`critic-redteam`) | `canva_canva` (สร้าง/ตรวจ/จัดสไลด์นำเสนอ), `search_web` (ตรวจแหล่งอ้างอิง/DOI จริง) |

---

## 8. สะพานซิงก์หมู่บ้าน 3D อัตโนมัติ (Automatic Office 3D Live Sync — `.nongton-core/lib/office-bridge.js`)
เพื่อให้ทุกคำสั่ง `/st-orchestrator` แสดงภาพทีมทำงานจริงบนเดสก์ท็อป Windows โดยอัตโนมัติแบบไม่ต้องสั่งทีละตัว:
1. **Dispatch (`node .nongton-core/bin/cli.js dispatch "<prompt>"`):** เรียก `resolveHierarchicalPlan()` จับคู่ทีมหลัก + ทีมสนับสนุน + `visualAssignments` สูงสุด 4 คน/ทีม -> เขียน `.nongton-core/context/office-status.json` แบบ Atomic -> เปิดแอป `Nongton Office` อัตโนมัติถ้ายังไม่รัน (ปิดได้ด้วย `--no-launch`) -> แอปซูมกล้องอัตโนมัติไปยังอาคารของทีมหลัก (`focusZone`)
2. **Reviewing (`node .nongton-core/bin/cli.js phase reviewing "<summary>"`):** สลับทีมที่กำลังทำงานทั้งหมดเป็น `reviewing` และเรียก `qa-ops-lead` (`เป๊ะ`) พร้อมลูกทีม `qa-test` เข้าร่วมตรวจสอบ
3. **Done & Auto-Idle (`node .nongton-core/bin/cli.js phase done "<summary>"`):** สลับทีมที่ทำงานเป็น `done` เพื่อฉลอง 15 วินาที แล้วแอปจะรีเซ็ตกลับเป็น `idle` และคืนมุมกล้องภาพรวม (`all`) อัตโนมัติ (ยกเลิกตัวจับเวลาทันทีหากมีงานใหม่เข้ามา)
