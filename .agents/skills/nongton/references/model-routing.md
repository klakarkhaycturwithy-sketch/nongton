# Model Routing Policy (High Only: Gemini 4 Neon & Gemini 4 Hydrogen)

นโยบายการเลือกโมเดล AI ประจำผู้ช่วยส่วนตัว `/nongton` (ยืนยันเมื่อ 2026-12-06)

## 1. กฎหลัก (Strict High-Only Two-Model Policy)
- **ระดับการคิด (Thinking Level):** บังคับใช้เฉพาะระดับ **`High`** เท่านั้น (`thinking_level: "high"`) ห้ามลดลงไปใช้ Low/Medium
- **โมเดลที่อนุญาตให้ใช้ (Allowed Models — เฉพาะ 2 ตัวนี้เท่านั้น):**
  1. **`Gemini 4 Neon (High)`** (`gemini-4-neon`)
  2. **`Gemini 4 Hydrogen (High)`** (`gemini-4-hydrogen`)

## 2. ตารางเกณฑ์การเลือกโมเดลตามลักษณะงาน

| โมเดล (High Only) | ประเภทงานที่เหมาะสม | โดเมน / เงื่อนไขที่ระบบเลือกอัตโนมัติ |
|---|---|---|
| **`Gemini 4 Neon (High)`** (`gemini-4-neon`) | งานซับซ้อนที่ต้องวิเคราะห์ลึกและเชื่อมโยงหลายไฟล์: ออกแบบสถาปัตยกรรม, พัฒนาเว็บ/ระบบ Full-Stack, รีแฟกเตอร์หลายไฟล์, แก้บัคยาก, ตรวจความปลอดภัย/Red-Team | ระดับตรวจสอบ **`เข้ม` (`strict`)** ทุกโดเมน, โดเมน `web-design-development`, โดเมน `web-and-software`, หรือโจทย์ยาวซับซ้อนหลายเงื่อนไข |
| **`Gemini 4 Hydrogen (High)`** (`gemini-4-hydrogen`) | งานประจำวันที่ต้องการความคล่องตัวแต่ยังคมชัดระดับ High: ค้นคว้าสรุปข้อมูล, งานเรียนและเขียนรายงาน, วางแผนงาน, ร่าง UX/UI, แก้ไฟล์เดี่ยว, ตอบคำถามทั่วไป | ระดับตรวจสอบ **`เบา` (`light`)** หรือ **`ปกติ` (`normal`)** ในโดเมน `academic-and-writing`, `planning-and-management`, `research-and-analysis`, `design-and-ux`, `game-design-and-dev` |

## 3. แนวทางปฏิบัติใน Antigravity IDE vs แอป `projects/nongton-hub-app/`
- **ใน Antigravity IDE:** ตัวเอเจนต์ไม่สามารถกดสลับปุ่มเลือก Model บนหน้าต่าง IDE แทนผู้ใช้ได้โดยอัตโนมัติ ดังนั้นในทุกงานสำคัญ (หรือใน **Spec Card**) หัวหน้าทีม (`Lead`) ต้องระบุคำแนะนำสั้นๆ ว่า *"งานนี้แนะนำโมเดล: `Gemini 4 Neon (High)` หรือ `Gemini 4 Hydrogen (High)`"* เพื่อให้คุณ `nongton` กดเลือกในเมนู Model Selection ได้ตรงงานทันที
- **ใน `projects/nongton-hub-app/`:** โมดูล `server/model-router.js` ทำหน้าที่สลับเรียก API ระหว่าง `gemini-4-neon` และ `gemini-4-hydrogen` ที่ระดับ `thinking_level: "high"` อัตโนมัติ (หรือให้ผู้ใช้สลับเองระหว่าง 2 ตัวนี้ในโหมด Manual บนหน้า Web Dashboard)
