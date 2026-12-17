# Multi-Agent Workflows Index (Model-Agnostic v3.0)

> เวิร์กโฟลว์มาตรฐานทั้ง 8 ชุดนี้ออกแบบให้ใช้งานซ้ำได้จริงกับทุกงานสำคัญของ `nongton` โดยใช้โปรไฟล์ Sub-Agent ใน `.nongton-core/agents/*.md`, สัญญา `handoff-schema.md`, ระดับความสามารถ (`fast-high` / `deep-high`), และความจำบทเรียน `.nongton-core/context/LESSONS_LEARNED.md`

---

## รายการเวิร์กโฟลว์มาตรฐาน

| รหัส | ไฟล์ | ใช้เมื่อไหร่ | สายงานหลัก |
|---|---|---|---|
| **WF-01** | `deep-research-verify.md` | งานค้นคว้าเชิงลึก, เปรียบเทียบเทคโนโลยี/เครื่องมือ (Decision Matrix), หรือคำถามที่ต้องตรวจสอบระดับ `เข้ม` | `Lead -> Parallel Researcher -> Decision Matrix & Fact/Numbers/Citation Audit -> Independent Critic-RedTeam -> Claim Ledger` |
| **WF-02** | `feature-build-critic-qa.md` | งานเขียนฟีเจอร์ซอฟต์แวร์ทั่วไป, CLI, รีแฟกเตอร์, หรือแก้โค้ดหลายไฟล์ | `Lead (Spec Card) -> Architect & Researcher -> Builder (Backup-First) -> Critic-RedTeam (<= 2 loops) -> QA-Verifier` |
| **WF-03** | `debug-root-cause.md` | งานไล่หาต้นตอบัค, เทสต์พัง, API error, หรือพฤติกรรมผิดปกติหลังปรับแก้ระบบ | `Lead -> Researcher Trace -> Critic Hypothesis Challenge -> Minimal-Diff Builder -> QA-Verifier -> LESSONS_LEARNED` |
| **WF-04** | `web-vertical-slice.md` | งานออกแบบและสร้างเว็บไซต์/เว็บแอป (`HTML/CSS/JS` หรือ `Next.js/React + Vercel + Supabase`) | `Lead & web-lead (Stack Pick + Tokens) -> Parallel UX/Arch/Copy -> Vertical Slice Builder -> Critic (WCAG/CWV/Sec) -> QA` |
| **WF-05** | `game-prototype-playtest.md` | งานออกแบบเกมและสร้างต้นแบบ (`Roblox Luau+Rojo` หรือทางเลือกเริ่มต้นง่าย) | `Lead & game-hub-lead (Core Loop + Tool Pick) -> Parallel Arch/HUD/License -> MVP Builder -> Critic (Balance/Exploit) -> Playtest QA` |
| **WF-06** | `study-notes-slides-academic.md` | งานเรียน: สรุปเลกเชอร์ EN->TH อ่านสอบ, วางโครงสไลด์นำเสนอ, หรือรายงานวิชาการพร้อม Citation | `Lead & academic-lead (Rubric/Outline) -> Parallel Research & Draft -> Fact/Citation Audit & Claim Ledger -> Critic -> Close-Out` |
| **WF-07** | `media-production-pipeline.md` | งานตัดต่อวิดีโอ, สคริปต์ Hook, สตอรี่บอร์ด, ซับไตเติล Safe Area, เกรดสี, มิกซ์เสียง `-14 LUFS`, และ FFmpeg | `Lead & media-lead (Spec) -> Parallel Script/Storyboard -> Rough Cut & B-Roll -> Subtitles/Color -> Audio -14 LUFS & Render -> Critic/QA` |
| **WF-08** | `marketing-launch-campaign.md` | งานวางกลยุทธ์ช่อง, คิดชื่อคลิป/ปก CTR, YouTube/TikTok SEO, แตกคลิปสั้น Shorts, และวิเคราะห์ Retention | `Lead & marketing-lead (Positioning) -> Titles/Thumbnail/SEO -> Shorts & Social Copy -> Launch Calendar -> Retention & Claim Critic` |

---

## กฎร่วมของทุกเวิร์กโฟลว์
1. **อ่านความจำก่อนเริ่ม (Intake Gate):** โหลด `PROJECT_MEMORY.md`, `DECISIONS.md`, และ `LESSONS_LEARNED.md` ทุกครั้ง
2. **แยกบริบทผู้วิจารณ์ (Context Isolation):** ส่งงานให้ `critic-redteam` ด้วยเฉพาะ `Task Brief` + ผลลัพธ์ของรอบนั้น เพื่อตัดอคติยืนยันตัวเอง
3. **จำกัดรอบวนแก้ (Bounded Loop):** วนแก้ระหว่าง `builder` และ `critic-redteam` ได้ไม่เกิน **2 รอบ**
4. **ปลอดชื่อโมเดลเฉพาะเจาะจง (Model-Agnostic):** อ้างอิงเฉพาะ `fast-high` หรือ `deep-high` ห้ามระบุชื่อรุ่นหรือผู้ให้บริการในไฟล์แกนกลาง
