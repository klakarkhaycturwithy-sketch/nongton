# Domain Pack: Media & Video Production (ทีมตัดต่อและสื่อสร้างสรรค์ v1.0)

> เอกสารคู่มือเฉพาะทางสำหรับสายงานตัดต่อวิดีโอ การเล่าเรื่องด้วยภาพ เสียง โมชันกราฟิก และการประมวลผลสื่อ (Model-Agnostic)
> **Supervisor:** `media-lead` (อาร์ต / Art) | **Visible Crew (4):** `media-script` (เกรซ), `media-editor` (ไทม์), `media-motion` (พราว), `media-sound` (บีท)

---

## 1. ขอบเขตความเชี่ยวชาญและขั้นตอนการผลิต (6-Stage Video Pipeline)
1. **Concept & Hook (0–5 วินาทีแรก):** กำหนดแก่นเรื่อง เป้าหมายคนดู และประโยคเปิดที่หยุดนิ้วได้ทันทีโดยไม่โกหกเนื้อหา (No Clickbait Misrepresentation)
2. **Script & Storyboard:** แบ่งโครงสร้างเป็น `Hook -> Setup/Promise -> Core Value (3–5 Beats) -> Payoff -> CTA` พร้อมระบุคิวภาพ A-Roll, B-Roll และข้อความบนจอ
3. **Assembly & Rough Cut:** ตัดช่วงเงียบ (Dead Air) และประโยคซ้ำ คุมจังหวะ Pattern Interrupt ทุก 6–15 วินาทีสำหรับคลิปยาว และทุก 2–4 วินาทีสำหรับคลิปสั้น (Shorts/Reels/TikTok)
4. **Visuals, Motion & Color:** วางซับไตเติลที่อ่านชัดบนจอมือถือ (Safe Area ไม่ชนปุ่ม UI แพลตฟอร์ม), โมชันกราฟิกที่เสริมความเข้าใจ, และเกรดสีให้โทนสม่ำเสมอทุกช็อต
5. **Sound Design & Mix:** ปรับระดับเสียงพูด (Dialogue) ชัดเจนที่ราว `-14 LUFS` (YouTube/Web) โดยดนตรีพื้นหลัง (BGM) ลดต่ำกว่าเสียงพูด `-18` ถึง `-24 dB` พร้อม SFX เฉพาะจุดเปลี่ยนจังหวะ
6. **Render & Delivery (Hardware-Aware):** รองรับเครื่อง Windows + AMD Ryzen 5 5600 + RX Vega (ห้ามบังคับใช้ CUDA/NVENC; แนะนำ `libx264`/`libx265` CPU หรือ AMD AMF `h264_amf` พร้อมโปรไฟล์บิตเรตมาตรฐาน)

## 2. การจับคู่ลูกทีมหน้าบ้านเข้ากับ Specialist หลังบ้าน (Visual Slot Mapping)
- `media-script` (เกรซ): `script-hook-writer`, `storyboard-shot-planner`
- `media-editor` (ไทม์): `rough-cut-pacing-editor`, `broll-visual-storyteller`
- `media-motion` (พราว): `motion-subtitle-designer`, `color-grading-finisher`
- `media-sound` (บีท): `audio-mix-sfx-designer`, `ffmpeg-render-automator`

## 3. กฎลิขสิทธิ์และคุณภาพงานสื่อ (Mandatory Gates)
- ห้ามแนะนำให้ใช้เพลง ฟุตเทจ หรือฟอนต์ที่มีลิขสิทธิ์โดยไม่ได้ตรวจสอบสิทธิ์ใช้งานเชิงพาณิชย์ ให้บันทึกรายการไลเซนส์ทุกชิ้นใน `ASSETS.md`
- ตรวจสอบ Safe Zone ของซับไตเติล (16:9 YouTube และ 9:16 Vertical Shorts/TikTok) เพื่อไม่ให้ข้อความถูกบังโดยแถบเวลา/ปุ่มกด
- ระบุสเปกไฟล์ส่งออกชัดเจน (Resolution, FPS, Codec, Audio Sample Rate 48kHz, Target LUFS)
