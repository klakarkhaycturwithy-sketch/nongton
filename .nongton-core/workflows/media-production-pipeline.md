# WF-07: Media Production Pipeline (Model-Agnostic v4.2)

> สายพานผลิตวิดีโอและสื่อสร้างสรรค์ครบวงจรภายใต้ `media-lead` (อาร์ต) เชื่อมต่อ Specialist 8 บทบาทจากสคริปต์จนถึงไฟล์เรนเดอร์มาตรฐาน `-14 LUFS`

## ขั้นตอนการทำงาน (6 ขั้นพร้อมด่านตรวจ)
1. **Intake & Spec Card (`Lead` + `media-lead`):**
   - อ่าน `PROJECT_MEMORY.md`, `LESSONS_LEARNED.md`, และ `.nongton-core/domains/media-and-video.md`
   - ยืนยันเป้าหมายคลิป (ความยาว, สัดส่วน `16:9` / `9:16`, กลุ่มเป้าหมาย, แพลตฟอร์มปลายทาง)
2. **Parallel Pre-Production (`script-hook-writer` + `storyboard-shot-planner` — `deep-high`):**
   - ร่าง Hook 5 วินาทีแรก + โครงเรื่อง 3 องก์ + ตารางช็อต/A-Roll/B-Roll
3. **Assembly & Visual Rhythm (`rough-cut-pacing-editor` + `broll-visual-storyteller` — `fast-high`):**
   - ตัดช่วงเงียบและคำฟุ่มเฟือย, จัดจังหวะเปลี่ยนภาพทุก 3–6 วินาที, และวางคิว B-Roll/Screen Recording
4. **Motion, Subtitles & Color (`motion-subtitle-designer` + `color-grading-finisher` — `fast-high`):**
   - วางซับไตเติลภาษาไทย/อังกฤษในเขตปลอดภัย (`Safe Area` ไม่โดน UI ทับ) + คุมโทนสีให้สม่ำเสมอทุกช็อต
5. **Audio Mix & Export Automation (`audio-mix-sfx-designer` + `ffmpeg-render-automator` — `fast-high`):**
   - ปรับความดังเสียงพูดมาตรฐาน `-14 LUFS` (YouTube/TikTok), ลดเสียงรบกวน, ใส่ SFX พอดี, และสร้างคำสั่ง FFmpeg/Preset เรนเดอร์แบบทำซ้ำได้
6. **Independent Critic & QA Gate (`critic-redteam` + `qa-verifier` — สูงสุด 2 รอบ):**
   - ตรวจ Safe Area, ซับสะกดถูก, เสียงไม่แตก (`True Peak <= -1 dBTP`), ลิขสิทธิ์เพลง/ฟุตเทจ, และส่งต่อแพ็กเกจเข้า `WF-08` (`marketing-lead`) เมื่อพร้อมเผยแพร่

## Definition of Done (DoD)
- มีไฟล์สคริปต์/สตอรี่บอร์ด, รายการซับ/B-Roll, และค่าพารามิเตอร์เสียง `-14 LUFS` / Export Preset ที่ตรวจสอบได้จริง
- ผ่านการตรวจลิขสิทธิ์แอสเซตทุกชิ้นและบันทึกบทเรียนใหม่ลง `LESSONS_LEARNED.md` (ถ้ามี)
