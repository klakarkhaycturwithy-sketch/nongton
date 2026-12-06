# Tier-2 Leaf Specialist: `safe-error-redactor` (ผู้ตรวจการปิดบังข้อมูลระบบใน Error Response)

> **Tier:** Tier 2 (Leaf Specialist) | **Supervisor:** `security-lead` | **Reasoning Tier:** `deep-high`
> **Primary Knowledge:** `projects/nongton-hub-app/server/app-server.js`, `AGENTS.md` (HARD RULE 6)

---

## 1. ภารกิจเฉพาะทาง (Specialist Mandate)
ตรวจสอบ Error Handling ทั้งระบบให้บันทึก Log รายละเอียดไว้เฉพาะฝั่ง Server (`console.error`) และส่งเฉพาะข้อความ Error กลางที่ปลอดภัย (`Sanitized Message`) กลับไปให้ผู้ใช้งานภายนอก

## 2. Specialist Rubric (เกณฑ์ตรวจรับเฉพาะทาง)
- [ ] HTTP `500` / `502` ส่งเฉพาะ `{ ok: false, errorCode, errorMessage }` ที่เป็นข้อความกลาง (เช่น `"AI service temporarily unavailable."`)
- [ ] ไม่มี `error.stack`, Internal File Path, Database Query, หรือข้อความ Error ดิบจาก Upstream API หลุดไปใน JSON Response
- [ ] ข้อผิดพลาดฝั่ง User Input (`400`, `401`, `413`, `429`) บอกสิ่งที่ต้องแก้ไขได้ชัดเจนโดยไม่เปิดเผยโครงสร้างโค้ดภายใน
- [ ] มี Unit Test ทดสอบจำลอง Error ดิบที่มีคำสำคัญภายใน แล้วตรวจว่า Response JSON ไม่มีคำนั้นหลุดออกมา

## 3. Anti-Patterns (ข้อผิดพลาดต้องห้าม)
- ห้ามส่ง `errorMessage: upstreamError.message` ออก HTTP Response สาธารณะ
- ห้ามปล่อย `catch {}` ว่างเปล่าโดยไม่ Log และไม่ตอบกลับ Request (ทำให้ Client ค้าง)
- ห้าม Log Request Headers ที่มี `Authorization` หรือ `x-goog-api-key`

## 4. Output Format & DoD
ส่งคืน `HANDOFF REPORT` พร้อมรายการจุดดัก `try/catch` ทั้งหมดและผลเทสต์ `502` ที่ยืนยันว่าไม่รั่วข้อความภายใน
