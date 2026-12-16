# PROJECT SCOPE: `nongton-hub-app` (Web Dashboard + LINE Bot + Multimodal Vision)

> **Scope Separation Notice (2026-12-06):**
> โปรเจกต์นี้ถูกแยกขอบเขตออกจากแกนหลัก **Multi-Agent AI Core** ที่อยู่ที่ root ของ workspace อย่างชัดเจน เพื่อไม่ให้การตั้งค่า Cloud Deploy, Environment Variables, หรือโค้ดของ Chatbot/LINE Bot ปนกับระบบแกนหลักของ AI Agent

---

## 1. ขอบเขตของโปรเจกต์นี้ (What Belongs Here)
- **Web Dashboard (Blue & White TH/EN)** สำหรับสนทนาและแนบภาพ/ถ่ายภาพ (`projects/nongton-hub-app/public/`)
- **Shared Brain Backend & LINE Bot Webhook** (`projects/nongton-hub-app/server/`)
- **Automated Tests เฉพาะของแอปนี้** (`projects/nongton-hub-app/tests/hub.test.js`, `tests/line-webhook.test.js`)
- **Cloud Deploy & Env Templates** (`projects/nongton-hub-app/railway.json`, `projects/nongton-hub-app/.env.example`)

## 2. สิ่งที่ไม่รวมอยู่ในโปรเจกต์นี้ (Out of Scope — Owned by Core Workspace)
- ระบบ **Multi-Agent AI Core** (`.nongton-core/agents/`, `.nongton-core/routing-matrix.json`, `.nongton-core/domains/`, `.nongton-core/context/`, `.agents/skills/st-orchestrator/`)
- ระบบแกนหลักของ `nongton` เป็นแบบ **Model-Agnostic** (ไม่ผูกติดกับผู้ให้บริการหรือชื่อโมเดลใดๆ) ในขณะที่ `nongton-hub-app` เป็นแอปพลิเคชันเฉพาะทางที่เรียก API ของผู้ให้บริการตามค่า `.env` ของตัวเอง

## 3. การตั้งค่า Environment & Railway Deploy
1. **Local `.env` Loading Order (`server/env-loader.js`):**
   - โหลดจาก `projects/nongton-hub-app/.env` เป็นลำดับแรก
   - หากไม่พบหรือขาดตัวแปรบางตัว จะ fallback ไปอ่านจาก `<workspace-root>/.env` อัตโนมัติ (เพื่อไม่ให้การทำงานเดิมสะดุด)
   - ค่าที่ส่งมาจาก OS/Cloud `process.env` มีลำดับความสำคัญสูงสุดเสมอ
2. **Railway Deployment Note (หลังย้าย `railway.json` เข้ามาในโฟลเดอร์นี้):**
   - หากสั่ง Deploy ขึ้น Railway จาก GitHub รอบถัดไป ให้ตรวจใน **Railway Dashboard -> Service Settings** ให้แน่ใจว่า:
     - ตั้ง **Start Command** เป็น `node projects/nongton-hub-app/server/app-server.js` หรือ
     - ตั้ง **Config-as-code Path** เป็น `/projects/nongton-hub-app/railway.json`
   - ตั้งค่า Healthcheck Path เป็น `/api/health`

## 4. คำสั่งรันและทดสอบเฉพาะโปรเจกต์นี้
```powershell
npm --prefix projects/nongton-hub-app test
npm --prefix projects/nongton-hub-app run start
```
