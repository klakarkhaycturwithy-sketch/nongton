# nongton-hub-app (Phase 5A — Shared Brain Backend + Web Dashboard)

เว็บแดชบอร์ดผู้ช่วยส่วนตัว `nongton` พร้อม Backend API Proxy ที่เชื่อมต่อคลังความเชี่ยวชาญ `.nongton-core/` และรองรับ **Google Gemini API (`gemini-4-hydrogen`)** ผ่านโหมดปลอดภัยฝั่ง Server

## วิธีเปิดใช้งานทันที (Demo / Offline Mode — ไม่ต้องใส่ API Key ก่อน)

รันจากโฟลเดอร์หลักของโปรเจกต์ `nongton`:

```powershell
npm --prefix projects/nongton-hub-app test
npm --prefix projects/nongton-hub-app run dev
```

จากนั้นเปิดเบราว์เซอร์ไปที่ `http://127.0.0.1:4180`

## วิธีเปิดใช้งานโหมด Live กับ Google Gemini API (Free Tier)

1. ไปที่ Google AI Studio (`https://aistudio.google.com/`) แล้วกดสร้าง **API Key** (ไม่ต้องผูกบัตรเครดิตสำหรับ Free Tier)
2. คัดลอกไฟล์ `projects/nongton-hub-app/.env.example` ไปสร้างไฟล์ใหม่ชื่อ `projects/nongton-hub-app/.env` (ไฟล์ `.env` ถูกป้องกันใน `.gitignore` จะไม่ถูกส่งขึ้น GitHub)
3. เปิดไฟล์ `.env` แล้วใส่ค่า 2 บรรทัดนี้:
   ```text
   AI_PROVIDER=gemini
   GEMINI_API_KEY=ใส่_API_KEY_ของคุณที่นี่
   ```
4. ปิดเซิร์ฟเวอร์เดิม (`Ctrl + C`) แล้วรัน `npm --prefix projects/nongton-hub-app run dev` ใหม่ ป้ายมุมขวาบนจะเปลี่ยนเป็น **โหมด Live API (gemini)** อัตโนมัติ

## ช่องทางขั้นที่ 5B: LINE Bot Webhook (`/api/line/webhook`)
- รองรับการตรวจลายเซ็น `x-line-signature` ด้วย `HMAC-SHA256` (`crypto.timingSafeEqual`) บน Raw Request Body, แบ่งข้อความอัตโนมัติไม่เกิน 5,000 ตัวอักษร/ก้อน (สูงสุด 5 ก้อน), และส่งต่อเข้าสมองกลาง `server/agent-brain.js` + `server/model-router.js` (`High Only`: `Gemini 4 Neon` & `Gemini 4 Hydrogen`)
- ดูคู่มือตั้งค่า `.env`, การเปิด HTTPS Tunnel ทดสอบบนเครื่อง, และแนวทาง Deploy ถาวรได้ที่ `docs/line-bot-setup.md`

## ความปลอดภัยสำหรับการใช้งานบนคลาวด์ (Cloud Hardening)
- ตั้งค่า `HUB_ACCESS_TOKEN` ใน `.env` หรือ Railway Variables เพื่อเปิดระบบยืนยันตัวตนหน้า Web Dashboard (`POST /api/chat`, `GET /api/context`) โดยไม่เปิดเผยคีย์ผ่าน `/api/health` (`authRequired: true`)
- ระบบ **Rate Limiting** จำกัดคำขอต่อ IP (`RATE_LIMIT_MAX=20` ต่อ `RATE_LIMIT_WINDOW_MS=60000`) และซ่อนข้อความ error ดิบของ API ต้นทางไว้เฉพาะฝั่ง Server Log
