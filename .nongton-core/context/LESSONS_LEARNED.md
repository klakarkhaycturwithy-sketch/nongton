# LESSONS LEARNED (ความจำเชิงบทเรียน — Episodic Memory v3.0)

> ไฟล์นี้บันทึก "ความผิดพลาดที่เคยเกิดขึ้นจริงและวิธีป้องกันถาวร" เพื่อให้ทีม Multi-Agent อ่านทุกครั้งในขั้น INTAKE และไม่ทำผิดซ้ำเรื่องเดิม

---

## บทเรียนที่ยืนยันแล้ว (Verified Workspace Lessons)

### LL-01 | Windows PowerShell 5.1 ไม่รองรับ `&&` และการคัดลอกคำสั่งหลายบรรทัดอาจติดกัน
- **วันที่:** 2026-12-06 | **หมวด:** Shell & Terminal
- **อาการที่เคยเกิด:** การให้คำสั่งหลายบรรทัดหรือใช้ `&&` ทำให้ PowerShell 5.1 พังหรือรวมบรรทัดติดกัน (`cd ...npm test`) และการใช้ `node -e "..."` ถูกลอกเครื่องหมายคำพูดออก
- **วิธีป้องกันถาวร:**
  1. ใช้ `;` คั่นคำสั่ง หรือใช้ `npm --prefix <folder> <script>` แบบบรรทัดเดียวเสมอ
  2. หากต้องรันสคริปต์ inline ใน PowerShell ให้ใช้ here-string (`@' ... '@ | node`) แทน `node -e`
  3. เมื่อปิดโปรเซสที่จองพอร์ตด้วย `Get-NetTCPConnection` ให้ใส่ `-State Listen` เสมอ เพื่อไม่ให้ไปโดน `Idle (PID 0)`

### LL-02 | เพดานขนาด `AGENTS.md` อยู่ที่ 24,000 bytes (ห้ามย่อและห้ามเขียนเกิน)
- **วันที่:** 2026-12-06 | **หมวด:** Workspace Architecture
- **อาการที่เคยเกิด:** `AGENTS.md` มีขนาดอยู่ที่ `23,919 bytes` (เหลือพื้นที่เพียง 81 bytes)
- **วิธีป้องกันถาวร:**
  1. ห้ามแก้ไขหรือย่อขนาด `AGENTS.md`
  2. ความสามารถใหม่ โปรไฟล์ Sub-Agent ตาราง Routing และคู่มือทั้งหมด ให้ขยายพื้นที่ใน `.nongton-core/` และ `.agents/skills/nongton/references/` แทน

### LL-03 | `bin/cli.js` (Legacy Bridge) เรียก `.nongton-core/bin/cli.js` ผ่าน `require()`
- **วันที่:** 2026-12-06 | **หมวด:** CLI & Packaging
- **อาการที่เคยเกิด:** หากห่อ `main()` ใน `.nongton-core/bin/cli.js` ด้วย `if (require.main === module)` จะทำให้ `node bin/cli.js` ไม่ทำงาน
- **วิธีป้องกันถาวร:** คง `main();` ไว้ด้านล่างสุดของ `.nongton-core/bin/cli.js` และทดสอบทั้ง `CORE_CLI` และ `BRIDGE_CLI` ใน `tests/cli.test.js`

### LL-04 | Cloud Server Binding และ Async Webhook 200 ACK
- **วันที่:** 2026-12-06 | **หมวด:** Backend & Deployment
- **อาการที่เคยเกิด:**
  1. แอปที่ bind เฉพาะ `127.0.0.1` ไม่สามารถรับทราฟฟิกบนคลาวด์ได้
  2. Webhook ที่รอประมวลผล AI จนเสร็จก่อนตอบ HTTP 200 ถูกตัดการเชื่อมต่อ (HTTP 499) ที่ ~2 วินาที
- **วิธีป้องกันถาวร:**
  1. เมื่อมี `PORT` จากคลาวด์ ให้ bind ที่ `0.0.0.0` อัตโนมัติ (คง `127.0.0.1` สำหรับ local dev)
  2. Webhook ภายนอกต้องตรวจลายเซ็น (HMAC-SHA256 ด้วย `timingSafeEqual`) แบบ synchronous แล้วรีบตอบ `HTTP 200` ทันที จากนั้นค่อยประมวลผลและตอบกลับแบบ asynchronous (แต่มี option `awaitEvents: true` สำหรับ unit tests)

### LL-05 | ตรวจ Schema ของ External REST API ด้วยการทดสอบจริงก่อนเขียนโค้ดพาร์ส
- **วันที่:** 2026-12-06 | **หมวด:** API Integration
- **อาการที่เคยเกิด:** โครงสร้าง JSON response และเวอร์ชัน endpoint สำหรับ multimodal แตกต่างจากสมมติฐานเบื้องต้น
- **วิธีป้องกันถาวร:** อ่านเอกสารทางการล่าสุด (แหล่งระดับ 1) และเขียน unit test ครอบคลุมทั้งโครงสร้าง response จริงและกรณี fallback/retry (429/503) ก่อนส่งมอบ

### LL-06 | Code Hygiene & Complexity Gate (`<= 7` complexity, `<= 70` lines)
- **วันที่:** 2026-12-06 | **หมวด:** Code Quality
- **อาการที่เคยเกิด:** ฟังก์ชันยาวเกิน 70 บรรทัดหรือซ้อน loop/if หลายชั้นจน cognitive complexity เกิน 7 ถูก Gatekeeper ปฏิเสธ
- **วิธีป้องกันถาวร:** แตก helper function เฉพาะโดเมนให้สั้นชัดเจน, ใช้ early return + `.filter().flatMap()`, และหลีกเลี่ยงชื่อตัวแปรกว้างๆ (`data`, `res`, `req`, `item`, `val`, `temp`, `obj`, `info`, `payload`, `result`)

### LL-07 | แยกโปรเจกต์แอปออกจากแกนหลัก Multi-Agent AI Core
- **วันที่:** 2026-12-06 | **หมวด:** Multi-Agent Core
- **อาการที่เคยเกิด:** ไฟล์ตั้งค่าเฉพาะของเว็บแชทบอท (`railway.json`, `.env.example`) และชื่อโมเดลเฉพาะผู้ให้บริการเคยวางปนกับระบบแกนหลัก
- **วิธีป้องกันถาวร:**
  1. แอปเฉพาะทางทุกตัวต้องเก็บไฟล์ deploy, env template, และโค้ดไว้ใน `projects/<project-name>/` ทั้งหมด
  2. ไฟล์ใน Multi-Agent Core (`.nongton-core/agents/`, `.nongton-core/routing-matrix.json`, `references/multi-agent-orchestrator.md`) ต้องเป็น **Model-Agnostic 100%** และมี automated test ตรวจทุกครั้ง

---

## แม่แบบสำหรับเพิ่มบทเรียนใหม่ (Template)
```markdown
### LL-XX | <สรุปบทเรียน 1 บรรทัด>
- **วันที่:** YYYY-MM-DD | **หมวด:** <หมวดหมู่>
- **อาการที่เคยเกิด:** <ปัญหาที่พบจริง>
- **วิธีป้องกันถาวร:** <กฎหรือขั้นตอนที่ต้องทำในอนาคต>
```
