# Workflow WF-03: Root-Cause Debugging & Regression Guard (`debug-root-cause`)

> **Intent Match:** `bug_investigation`
> **Default Tier:** `deep-high` | **Verification Depth:** `strict` | **Orchestration:** `parallel-critic`

---

## 1. เงื่อนไขก่อนเริ่ม (Preconditions)
- มีอาการพัง, error log, test fail, หรือพฤติกรรมที่ต่างจากผลที่คาดหวัง
- ห้ามเดาแล้วแก้โค้ดสุ่มสี่สุ่มห้า ต้องพิสูจน์สาเหตุที่แท้จริงก่อนลงมือแก้
- อ่าน `.nongton-core/context/LESSONS_LEARNED.md` เพื่อตรวจว่าเคยเกิดอาการคล้ายกันหรือไม่

## 2. ขั้นตอนการทำงาน (Execution Steps)

### Step 1 — Reproduce & Isolate (`qa-verifier` / `researcher`)
- รันคำสั่งซ้ำเพื่อจับ error message จริง, HTTP status, stack trace, หรือจุดที่ล้มเหลว
- แยกให้ชัดระหว่าง "สภาพแวดล้อม/คอนฟิก" กับ "ตรรกะโค้ด"

### Step 2 — Root-Cause Trace (`researcher`)
- ไล่จากจุดเกิด error ย้อนกลับไปยังต้นทางของข้อมูล (เช่น env loader, webhook signature, parser, boundary condition)
- สรุปสมมติฐานอย่างน้อย 2 ข้อ พร้อมหลักฐานจากบรรทัดโค้ดหรือ log จริง

### Step 3 — Hypothesis Challenge (`critic-redteam`)
- ท้าทายสมมติฐานหลัก: "ถ้านั่นคือต้นตอจริง ทำไมเคสอื่นถึงไม่พัง? การแก้จุดนี้จะทำลายฟีเจอร์อื่นหรือ test อื่นไหม?"
- ยืนยันวิธีแก้ที่เล็กที่สุดและตรงจุดที่สุด (Minimal-Diff Fix)

### Step 4 — Backup & Minimal-Diff Fix (`builder`)
- สำรองไฟล์ที่จะแก้ลง `.storage/.backups/YYYYMMDD-HHMM/`
- แก้เฉพาะจุดที่เป็นต้นตอ และเพิ่ม **Regression Test** (เทสต์กันบัคกลับมาเกิดซ้ำ) ที่จำลองอาการเดิมแล้วต้องผ่านหลังแก้

### Step 5 — Verification & Episodic Learning (`qa-verifier` + Memory Keeper)
- รันชุดทดสอบทั้งหมด (ไม่ใช่แค่เทสต์ใหม่) และรัน Gatekeeper scan
- บันทึกบทเรียนใหม่ลง `.nongton-core/context/LESSONS_LEARNED.md` ในรูปแบบ `LL-XX` เพื่อป้องกันไม่ให้ทีมทำพลาดซ้ำอีก

## 3. Definition of Done (`DoD`)
- มี Regression Test ใหม่อย่างน้อย 1 เคสที่พิสูจน์ว่าบัคนี้ถูกแก้แล้วและจะไม่กลับมาอีก
- ชุดทดสอบเดิมทั้งหมดยังคงผ่าน 100%
- บันทึกบทเรียนลง `LESSONS_LEARNED.md` เรียบร้อยเมื่อเป็นข้อผิดพลาดเชิงระบบ
