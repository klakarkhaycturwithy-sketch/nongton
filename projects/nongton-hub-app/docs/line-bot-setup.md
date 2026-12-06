# คู่มือเชื่อมต่อ LINE Bot กับ `nongton-hub-app` (Phase 5B)

เอกสารนี้แนะนำวิธีนำ **LINE Channel Secret** และ **LINE Channel Access Token** ที่คุณ `nongton` เตรียมไว้แล้ว มาเชื่อมต่อกับสมองกลาง `/st-orchestrator` อย่างปลอดภัยโดยไม่ให้ข้อมูลลับหลุดขึ้น GitHub

---

## ขั้นที่ 1: ใส่รหัสลับในไฟล์ `.env` (เฉพาะบนเครื่องของคุณ)

1. คัดลอกไฟล์ `projects/nongton-hub-app/.env.example` ไปสร้างไฟล์ใหม่ชื่อ **`projects/nongton-hub-app/.env`** (หรือ `.env` ที่โฟลเดอร์หลัก ไฟล์ `.env` ถูกซ่อนไว้ใน `.gitignore` แล้ว)
2. เปิดไฟล์ `.env` แล้วเติมค่าของคุณลงไป (ห้ามส่งค่าจริงในแชทหรือ Commit ขึ้น Git):
   ```text
   AI_PROVIDER=gemini
   GEMINI_MODEL=gemini-4-hydrogen
   GEMINI_API_KEY=ใส่_Gemini_API_Key_ของคุณ (ถ้ายังไม่ใส่ ระบบจะตอบในโหมด Demo)

   LINE_CHANNEL_SECRET=ใส่_Channel_Secret_จาก_LINE_Developers
   LINE_CHANNEL_ACCESS_TOKEN=ใส่_Channel_Access_Token_แบบ_Long-lived

   HUB_PORT=4180
   ```
3. รันเซิร์ฟเวอร์ใหม่ด้วยคำสั่ง:
   ```powershell
   npm --prefix projects/nongton-hub-app run dev
   ```
4. ตรวจสอบที่ `http://127.0.0.1:4180/api/health` -> ต้องเห็น `"lineConfigured":true` (โดยไม่มี Secret หรือ Token แสดงออกมา)

---

## ขั้นที่ 2: เปิด HTTPS ชั่วคราวเพื่อทดสอบบนเครื่อง (วิธีที่ 1 — เร็วที่สุด)

LINE Platform บังคับให้ Webhook URL ต้องเป็น **HTTPS สาธารณะ** (ไม่รับ `http://127.0.0.1`) วิธีทดสอบจากเครื่อง Windows โดยยังไม่ต้องเช่าเซิร์ฟเวอร์คือใช้ **Tunnel** (ท่อเชื่อมชั่วคราวที่สร้างลิงก์ HTTPS ชี้กลับมายังพอร์ต `4180` ในเครื่อง):

- **ตัวเลือกที่ 1 (Cloudflare Quick Tunnel — ฟรีไม่ต้องสมัคร):**
  ติดตั้ง `cloudflared` (`winget install --id Cloudflare.cloudflared`) แล้วเปิด Terminal อีกช่องรัน:
  ```powershell
  cloudflared tunnel --url http://127.0.0.1:4180
  ```
  จะได้ลิงก์ประมาณ `https://xxxx-xxxx.trycloudflare.com`
- **ตัวเลือกที่ 2 (ngrok):**
  รัน `ngrok http 4180` เพื่อรับลิงก์ `https://xxxx.ngrok-free.app`

---

## ขั้นที่ 3: ตั้งค่า Webhook URL ใน LINE Developers Console

1. เข้าไปที่ [LINE Developers Console](https://developers.line.biz/console/) -> เลือก Channel Messaging API ของคุณ -> แท็บ **Messaging API**
2. ในหัวข้อ **Webhook URL** กด Edit แล้ววางลิงก์ที่ได้จากขั้นที่ 2 ต่อท้ายด้วย `/api/line/webhook` เช่น:
   ```text
   https://xxxx-xxxx.trycloudflare.com/api/line/webhook
   ```
3. กดปุ่ม **Verify** -> ต้องขึ้น **`Success`** (เซิร์ฟเวอร์จะตรวจลายเซ็น `HMAC-SHA256` และตอบ `HTTP 200` กลับไป)
4. เปิดสวิตช์ **Use webhook** เป็น ON และปิด **Auto-reply messages** ใน LINE Official Account Manager เพื่อไม่ให้ข้อความอัตโนมัติของ LINE ตอบชนกับบอต

---

## ขั้นที่ 4: คำสั่งที่ใช้คุยในแชท LINE ส่วนตัว (1-on-1)

- พิมพ์ข้อความคุยปกติได้เลยทันที (ระบบจะส่งเข้า **Auto Model Router** ระดับ `High Only` โดยอัตโนมัติ)
- คำสั่งสั้นเพิ่มเติม:
  - `!help` — ดูรายการคำสั่งทั้งหมด
  - `!web <โจทย์>` — เรียกผู้เชี่ยวชาญออกแบบ/พัฒนาเว็บ (`Gemini 4 Neon (High)`)
  - `!software <โจทย์>` — เรียกผู้เชี่ยวชาญซอฟต์แวร์ (`Gemini 4 Neon (High)`)
  - `!research <โจทย์>` — ค้นคว้าและวิเคราะห์
  - `!study <โจทย์>` — งานเรียนและสรุปบทเรียน (`Gemini 4 Hydrogen (High)`)
  - `!design <โจทย์>` — ดีไซน์และ UX/UI
  - `!plan <โจทย์>` — วางแผนและจัดการงาน
  - `!game <โจทย์>` — ศูนย์กลางเครื่องมือเกม
  - `!strict <โจทย์>` — บังคับตรวจระดับเข้มด้วย `Gemini 4 Neon (High)`

---

## ขั้นที่ 5: แนวทางนำขึ้นโฮสต์ HTTPS ถาวรภายหลัง (วิธีที่ 2 — Production)

เมื่อทดสอบผ่าน Tunnel จนพอใจและต้องการให้บอตออนไลน์ 24 ชั่วโมงโดยไม่ต้องเปิดคอมพิวเตอร์ทิ้งไว้:
1. เลือกโฮสต์ที่รองรับ Node.js HTTPS เช่น **Railway**, **Render**, หรือ **Google Cloud Run** (ตั้งค่า Environment Variables เหมือนในไฟล์ `.env` ผ่านหน้า Dashboard ของผู้ให้บริการ ห้ามอัปโหลดไฟล์ `.env` ขึ้น GitHub)
2. นำโดเมน HTTPS ถาวรที่ได้ (เช่น `https://your-nongton-hub.up.railway.app/api/line/webhook`) ไปแทนที่ลิงก์ Tunnel เดิมใน LINE Developers Console แล้วกด **Verify** อีกครั้ง
