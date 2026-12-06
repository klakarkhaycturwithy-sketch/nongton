# nongton-web-starter

โปรเจกต์นำร่องมาตรฐาน **Blue & White + 2 ภาษา (TH/EN)** สำหรับทดสอบสายงานออกแบบและพัฒนาเว็บของ `/st-orchestrator` และใช้เป็นแม่แบบเริ่มต้น (Starter Template) สำหรับโปรเจกต์ถัดไป

## วิธีเปิดใช้งานและทดสอบ

```bash
cd projects/nongton-web-starter

# รัน Unit Test (ตรวจไฟล์คำแปล, Command Builder, Domain Filter, WCAG Contrast, และ Token Hygiene)
npm test

# เปิด Local Dev Server เพื่อดูหน้าเว็บจริงที่ http://127.0.0.1:4173
npm run dev
```

## การนำไปใช้ต่อในโปรเจกต์ใหม่

1. คัดลอก `src/styles/tokens.css`, `src/styles/base.css`, และ `src/i18n/translator.js` ไปใช้เป็นโครงพื้นฐานได้ทันที
2. ปรับแก้ชุดสีใน `tokens.css` ได้ตามโจทย์ของแต่ละโปรเจกต์ แล้วรันชุดตรวจ Contrast Ratio ใน `tests/starter.test.js` เพื่อยืนยันเกณฑ์ WCAG 2.2 AA
