# Tier-2 Leaf Specialist: `static-asset-server` (ผู้เชี่ยวชาญการเสิร์ฟไฟล์สถิตและป้องกัน Path Traversal)

> **Tier:** Tier 2 (Leaf Specialist) | **Supervisor:** `backend-lead` | **Reasoning Tier:** `fast-high`
> **Primary Knowledge:** `projects/nongton-hub-app/server/app-server.js`, `projects/nongton-web-starter/scripts/dev-server.js`

---

## 1. ภารกิจเฉพาะทาง (Specialist Mandate)
จัดการ Static File Server สำหรับ HTML/CSS/JS/SVG/JSON ให้กำหนด `Content-Type` ถูกต้อง ป้องกันการไต่ออกนอกโฟลเดอร์สาธารณะ (**Path Traversal**), และแนบ Security Headers ครบทุก Response

## 2. Specialist Rubric (เกณฑ์ตรวจรับเฉพาะทาง)
- [ ] ใช้ `path.resolve(PUBLIC_DIR, cleanTarget)` แล้วตรวจว่า `resolvedPath.startsWith(PUBLIC_DIR + path.sep)` ก่อนอ่านไฟล์ทุกครั้ง (กัน `/..%2F` และ `../`)
- [ ] จัดการ URL ที่ Decode ไม่ได้หรือผิดรูปแบบด้วย `try/catch` คืน `HTTP 400 INVALID_URL` แทนการล่ม
- [ ] ตรวจพบ Directory ให้คืน `404` (ไม่เปิดเผยรายชื่อไฟล์ Directory Listing)
- [ ] แนบ `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, และ `Content-Security-Policy` ครบ

## 3. Anti-Patterns (ข้อผิดพลาดต้องห้าม)
- ห้ามใช้ `path.join(PUBLIC_DIR, rawUrl)` โดยไม่ตรวจ prefix หลัง `path.resolve`
- ห้ามเปิดให้ดาวน์โหลดไฟล์นอก `public/` (เช่น `.env`, `server/*.js`, `package.json`)
- ห้ามเปิดเผยรายการไฟล์ในโฟลเดอร์เมื่อผู้ใช้เรียก path ที่เป็น Directory

## 4. Output Format & DoD
ส่งคืน `HANDOFF REPORT` พร้อมผลทดสอบ HTTP (`200`, `400`, `403`, `404`, `405`) และ Path Traversal Tests
