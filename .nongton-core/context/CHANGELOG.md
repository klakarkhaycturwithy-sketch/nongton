# CHANGELOG (บันทึกการเปลี่ยนแปลงทุกเซสชัน)

## [2026-12-18] ระบบ Universal Cross-Tool Multi-Agent รองรับ Codex, Antigravity, Cursor, Copilot และ AI CLI อื่นๆ (Core v4.3)
- สำรองไฟล์เป้าหมายไว้ที่ `.storage/.backups/20261218-1307/`
- **Universal Tool Adapters & Shared Mission Handoff (`.nongton-core/tool-adapters.json` + `.nongton-core/lib/universal-runner.js`):**
  - เพิ่มคำสั่ง CLI ใหม่ 3 ตัว: `nongton tools` (ตรวจเครื่องมือที่พร้อมใช้), `nongton brief "<คำสั่ง>"` (จัดทีม + สร้าง `.nongton-core/context/ACTIVE_MISSION.md` ส่งต่องานข้ามเครื่องมือ), และ `nongton run "<คำสั่ง>" [--tool codex|stdout] [--dry-run]`
  - บังคับเกต **Project-Local Only**: ต้องติดตั้งสกิล `nongton` ในโฟลเดอร์งานนั้นด้วย `npx-nongton-init` ก่อนเท่านั้นถึงจะรันคำสั่งได้
- **Local Cross-Tool Entrypoints (`lite-installer.js` + `SKILL.md`):**
  - รองรับทริกเกอร์ทั้ง `/st-orchestrator` (Antigravity), `$st-orchestrator` (Codex), และ `st-orchestrator` (ทุกเครื่องมือ) พร้อมสร้าง `.cursor/rules/nongton.mdc` และ `.github/copilot-instructions.md` แบบ Local ต่อโปรเจกต์อัตโนมัติ
- **การตรวจรับ:** เพิ่ม `tests/universal-runner.test.js` ผ่านครบ `36/36` Root Tests, `106/106` Evals, และ `gk_claim_done` (`0 violations`)

## [2026-12-18] แก้บัคทีมยืนหรือกระโดดกลางสวนแทนที่จะนั่งทำงานหน้าคอม (Office v0.17.1)
- **แก้เส้นทางและท่าทำงาน (`scene3d-simulation.mjs` + `scene3d-animator.mjs`):**
  - เมื่อสั่งงาน (`working`/`reviewing`) ทั้งหัวหน้าทีมและลูกทีมเดินตรงเข้าโต๊ะคอมของตัวเองทันทีและ **นั่งพิมพ์งานหน้าคอม** (ไม่ยืนค้างรอ Briefing หรือยืนทำงาน)
  - เมื่อจบงาน (`done`) ให้นั่งพักอย่างสงบที่โต๊ะคอมตัวเอง (ตัดท่ากระโดดกลางสวน/ลานน้ำพุออกทั้งหมด) จนกว่าจะครบ 15 วินาทีแล้วเดินไปพักผ่อนตามปกติ
- **การตรวจรับ:** ผ่าน Office Unit Tests `22/22` และ `gk_claim_done` (`0 violations`)

## [2026-12-18] บังคับติดตั้งสกิล nongton แบบ Local ต่อโปรเจกต์เท่านั้น (ปิด Global Mode 100%)
- สำรองไฟล์ที่จะแก้ไขไว้ที่ `.storage/.backups/20261218-1247/`
- **ล้างสกิล Global ในเครื่องอย่างปลอดภัย:** ย้าย 13 โฟลเดอร์สกิลของ nongton จาก `C:\Users\klaka\.gemini\config\skills\` ไปเก็บสำรองใน `.storage/_to_delete/global-skills-20261218-1247/` (ไม่ลบถาวร)
- **ปิดการซิงก์ Global และแฟลก `--global` ใน CLI (`.nongton-core/lib/lite-installer.js`, `.nongton-core/bin/cli.js`):**
  - ลบการซิงก์เข้า `~/.gemini/config/skills/` อัตโนมัติออกจาก `runLiteInit` และ `handleInteractiveRootFallback`
  - ปฏิเสธ `--global` พร้อมข้อความแนะนำให้ติดตั้งแบบ Local ในโฟลเดอร์โปรเจกต์
- **เพิ่มด่านตรวจการติดตั้งในโปรเจกต์ (`.agents/skills/st-orchestrator/SKILL.md`):**
  - ตัด `Global Mode` ออกและบังคับว่าโปรเจกต์ต้องมี `.agents/skills/st-orchestrator/SKILL.md` และ `.nongton-core/` ภายในโฟลเดอร์โปรเจกต์จึงจะใช้งานได้ (โปรเจกต์ที่ติดตั้งแล้วใช้งานได้ตามปกติ 100%)
- **การตรวจรับ:** ปรับและรัน `npm test` ผ่านครบ 32/32 unit tests, 62/62 status checks, 106/106 evals

## [2026-12-18] เปิดแอปเร็วขึ้น 5–10 เท่า + ทีมมีความคิดและคุยเล่นกันเอง + ซ่อนกล่องข้อความบนหัวเปลี่ยนเป็นคลิกดูที่ตัวละคร (Office v0.17.0)
- สำรองไฟล์เป้าหมายไว้ที่ `.storage/.backups/20261218-1242/`
- **เปิดแอปไวขึ้นชัดเจน (`create-desktop-shortcut.ps1` + `office-bridge.js` + `scene3d-engine.mjs`):**
  - ชอร์ตคัต Desktop/Startup และ Auto-Launch เปลี่ยนไปชี้ `dist\win-unpacked\Nongton Office.exe` โดยตรง (ไม่ต้องแตกไฟล์ Portable 120MB ทุกครั้งที่เปิด)
  - เปลี่ยนการสร้างเส้นขอบ `EdgesGeometry` ใน `scene3d-engine.mjs` เป็นแบบ Progressive Batch (`90` ชิ้นต่อเฟรมหลังเรนเดอร์ภาพแรก) ทำให้เห็นหมู่บ้าน 3D ทันที
- **ทีมมีความคิดเป็นของตัวเองและคุยเล่นกันได้ (`social-chatter.mjs`):**
  - สมาชิกที่ว่างงานจะคิดเรื่องตามบุคลิกและสายงานของตัวเอง และเมื่อเดินมาใกล้กันในระยะ `4.6m` จะหันหน้าคุยเล่นโต้ตอบกันเป็นคู่แบบอัตโนมัติ (รองรับ TH/EN)
- **ซ่อนกล่องข้อความบนหัว -> คลิกตัวละครหรือป้ายชื่อเพื่อดูรายละเอียด (`label-layout.mjs` + `ui-controller.mjs` + `styles.css`):**
  - ซ่อนกล่องข้อความลอยบนหัวทั้งหมดเพื่อไม่ให้บังฉาก เหลือเฉพาะป้ายชื่อกะทัดรัดที่คลิกได้ เมื่อคลิกตัวละครหรือป้ายชื่อจะแสดงการ์ดรายละเอียด **กำลังทำ / ความคิดตอนนี้ / คุยเล่นกัน** แบบอัปเดตสด
- **การตรวจรับ:** ผ่าน Office Unit Tests `22/22`, Root Tests `32/32`, Evals `106/106`, และ `gk_claim_done` (`0 violations`)

## [2026-12-18] ระบบสภาพอากาศ 3 มิติ (แดดออก / ฝนตกปรอยๆ / หิ่งห้อยกลางคืน) + โหมดสรุปสถิติทีมรายสัปดาห์ 7 วัน (Office v0.16.0)
- สำรองไฟล์เป้าหมายไว้ที่ `.storage/.backups/20261218-0530/`
- **ระบบสภาพอากาศ 3 มิติ (`weather-system.mjs` + `scene3d-engine.mjs` + `sound-engine.mjs`):**
  - เพิ่มปุ่มควบคุมสภาพอากาศในแถบขวาบน รองรับ 4 โหมด: `อัตโนมัติ` (กลางวันแดดออก / กลางคืนปล่อยหิ่งห้อย), `แดดออก`, `ฝนตกปรอยๆ`, และ `หิ่งห้อย`
  - อนุภาคฝนตกปรอยๆ (`420` เม็ด) และหิ่งห้อยเรืองแสงเสริม (`36` ดวง) เรนเดอร์ด้วย `THREE.Points` น้ำหนักเบาระดับ 60 FPS พร้อมเสียงฝนตกเบาๆ ผ่าน Web Audio API ที่ปิดตามปุ่ม Mute อัตโนมัติ
- **โหมดสรุปสถิติทีมทำงานรายสัปดาห์ (`weekly-stats.mjs` + `index.html` + `ui-controller.mjs` + `styles.css`):**
  - เพิ่มแท็บ **ประวัติงาน / สถิติ 7 วัน** ในลิ้นชักเดียวกัน (โทน Blue & White) สรุปยอดงานทั้งหมด งานเสร็จสิ้น อัตราสำเร็จ กราฟแท่ง 7 วันล่าสุด และอันดับทีมที่ทำงานบ่อยสุดจาก `.nongton-core/context/mission-log.json`
- **การตรวจรับ:** ผ่าน Office Unit Tests `21/21`, Root Tests `32/32`, Evals `106/106`, และ `gk_claim_done` (`0 violations`)

## [2026-12-18] อัปเกรด Core v4.2 (`WF-07`/`WF-08` + Memory Hygiene) & หมู่บ้าน 3D `v0.15.0` (เสียงแจ้งเตือน + ป้ายอาคาร 3D + เรือลำธาร + ประวัติงาน)
- **Multi-Agent Core v4.2 (`.nongton-core/`):**
  - เพิ่ม 2 เวิร์กโฟลว์มาตรฐานใหม่: `WF-07: media-production-pipeline.md` (`media-lead`) และ `WF-08: marketing-launch-campaign.md` (`marketing-lead`) รวมเป็น **8 Reusable Workflows** พร้อมเชื่อมใน `routing-matrix.json`, `workflows/README.md`, และ `SKILL.md`
  - อัปเดต `BACKLOG.md` (ปิด `B-28`..`B-30`) และรัน `cli.js hygiene` เก็บ `.storage/.backups/` เหลือ `10` ชุดล่าสุด (ย้ายชุดเก่าลง `.storage/_to_delete/`) พร้อมอัปเดต Snapshot ใน `PROJECT_MEMORY.md`
- **Nongton Office 3D `v0.15.0` (`projects/nongton-office/`):**
  - เพิ่ม `sound-engine.mjs` (Web Audio API ปลอดไฟล์ลิขสิทธิ์) พร้อมปุ่ม `เสียง: เปิด / ปิด` เล่นเสียงแจ้งเตือนนุ่มๆ ตอนรับงาน (`dispatch`) และเสียงกระดิ่งฉลองตอนขึ้นป้าย **"งานเสร็จแล้ว!"**
  - ปั้นป้ายชื่ออาคาร 3D (`DEV`, `STUDIO`, `HALL`, `LOUNGE`, `GARDEN`) บนหลังคาทั้ง 5 หลัง, เรือพายไม้พร้อมไม้พายในลำธาร, และกระบะสวนดอกไม้ 4 จุดรอบลานน้ำพุ (`1,997` ชิ้นส่วนใน `nongton-village.glb`)
  - เพิ่มแผง **ประวัติงาน (Read-Only Activity Log)** บันทึกทุกงานจาก Antigravity ลง `.nongton-core/context/mission-log.json` อัตโนมัติ
- **การตรวจรับ:** ผ่าน Office Unit Tests `19/19`, Root Tests `32/32`, Evals `106/106`, และ `gk_claim_done` (`0 violations`)

## [2026-12-18] ถอดระบบสั่งงานในแอป + เด้งแอปพร้อมแจ้งเตือนกลางจอ "งานเสร็จแล้ว!" + แพ็กเกจ Multi-Agent ล้วน + เปิดอัตโนมัติตอนเปิดคอม (Office v0.14.0)
- สำรองไฟล์เป้าหมายไว้ที่ `.storage/.backups/20261218-0044/` และย้ายโมดูลสั่งงานในแอปเดิม (`command-engine.js`, `command-center.mjs`) ไปเก็บถาวรใน `.storage/_archive/in-app-command-v0.13.0/` (ไม่ลบไฟล์)
- **เด้งแอปอัตโนมัติ + ป้ายแจ้งเตือนกลางจอเมื่อจบงาน (`main.js` + `office-bridge.js` + `ui-controller.mjs` + `index.html`):**
  - เมื่อสั่งงานผ่าน Antigravity (`dispatch` หรือ `phase done`) ระบบจะเด้งหน้าต่าง Nongton Office ขึ้นมาอัตโนมัติ (ทั้งกรณีปิดอยู่หรือย่อเก็บใน Tray)
  - เมื่อจบงาน (`phase done`) จะแสดงการ์ดแจ้งเตือนกลางจอ **"งานเสร็จแล้ว! (Mission Complete)"** พร้อมชื่องาน รายชื่อทีมที่ทำเสร็จ และปุ่ม **รับทราบ** (ปิดอัตโนมัติเมื่อครบ 15 วิหรือมีงานใหม่)
- **แพ็กเกจตัวติดตั้ง Multi-Agent AI ล้วน (`lite-installer.js` + `SKILL.md` + `tests/cli.test.js`):**
  - อัปเดตตัวติดตั้งให้ระบุครบ **10 Supervisors + 80 Specialists + 9 Domain Packs** และยืนยันด้วย Unit Test ว่าทั้ง `npx-nongton-init` และ `init --full` ไม่นำแอปส่วนตัว `projects/nongton-office/` ติดไปด้วย
- **เปิดอัตโนมัติทุกครั้งที่เปิดเครื่อง Windows (`create-desktop-shortcut.ps1`):**
  - สร้างชอร์ตคัตถาวรในโฟลเดอร์ `Windows Startup` (`%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\Nongton Office.lnk`) คู่กับ Desktop ชี้ตรงไปยัง `Nongton-Office-Portable-0.14.0.exe` (โหมดหน้าต่างเต็ม)
- **การตรวจรับ:** ผ่าน Office Unit Tests `18/18` + Root Tests `32/32` + Evals `106/106` + `gk_claim_done` (`0 violations`)

## [2026-12-18] แก้ป้ายชื่อลอยตรงตัวละคร + Smooth Camera Focus + ศูนย์สั่งงานในแอปพร้อมหน้าต่างเลือกหลายข้อและพิมพ์คำตอบเอง (Office v0.13.0)
- สำรองไฟล์เป้าหมายไว้ที่ `.storage/.backups/20261218-0010/`
- **แก้ชื่อลอยไม่ตรงตัวละคร (`label-layout.mjs` + `styles.css`):** เปลี่ยนอัลกอริทึมจัดวางป้ายเป็นแบบผูกติดศีรษะ (`resolveTetheredSpot`, ระยะขยับสูงสุด `<= 26px` ห้ามดันป้ายลอยขึ้นฟ้า) พร้อมลูกศรชี้ศีรษะ (`::after`) และแสดงบอลลูนเฉพาะหัวหน้าหลักในมุมกว้าง (พอซูมเข้าอาคารหรือคลิกตัวละครค่อยแสดงบอลลูนลูกทีม)
- **Smooth Camera Focus (`scene3d-engine.mjs` + `ui-controller.mjs` + `main.js`):** เพิ่มการเลื่อนมุมกล้องและซูมแบบนุ่มนวล (`targetZoom` lerp 60 FPS ที่ปลดล็อกทันทีเมื่อผู้ใช้หมุน/ซูมเอง), ดับเบิลคลิกตัวละครหรือกดปุ่ม `โฟกัสกล้องที่คนนี้` ในการ์ด Inspector / Org Panel เพื่อตามดูรายคน, และให้ปุ่ม `ทดลองทำงาน` โฟกัสเข้า `Creative Hub` อัตโนมัติ
- **ศูนย์สั่งงานในแอป + หน้าต่างคำถามเลือกหลายข้อและพิมพ์เพิ่มได้ (`command-engine.js` + `command-center.mjs` + `main.js` + `preload.js`):**
  - เพิ่มปุ่ม `สั่งงานทีม` เปิดแผง Command Center (พิมพ์คำสั่งหรือกดชิปตัวอย่าง + ประวัติภารกิจ + ปุ่มคัดลอกคำสั่ง `/st-orchestrator` ส่งต่อ Antigravity)
  - เด้งหน้าต่าง `Grill-Me Question Modal` แยกตามโดเมนงาน ให้เลือกคำตอบได้หลายข้อ (Multi-Select Checkboxes) พร้อมช่องพิมพ์คำตอบเพิ่มเติมของตัวเอง ก่อนส่งทีมเดินเข้าประตู -> รับบรีฟ -> แยกย้ายทำงานตามสถานี -> ตรวจทาน QA -> ฉลอง 15 วิแล้วกลับพักผ่อนอัตโนมัติ
  - รองรับ Pop-up คำถามจากภายนอกแบบสองทางผ่าน `.nongton-core/context/pending-question.json` -> `pending-answer.json`
- **การตรวจรับ:** ผ่าน Office Unit Tests `18/18` + Root Tests `31/31` + Evals `106/106` + `gk_claim_done` (`0 violations`)

## [2026-12-17] จัดผังหมู่บ้าน 3D ใหม่ `58m × 52m` ไร้การทับซ้อน + ระบบกันป้ายซ้อนทับตามระยะซูม (Office v0.12.0)
- สำรองไฟล์เป้าหมายไว้ที่ `.storage/.backups/20261217-2355/`
- **จัดผังหมู่บ้านใหม่แบบไร้การทับซ้อน (`58m × 52m` — Blender 5.3 + `village-layout.json`):**
  - ขยายเกาะเป็น `58m × 52m` และจัดวาง 5 อาคารเป็นครึ่งวงกลมรอบลานน้ำพุกลาง `(0, -5)` โดยมีช่องไฟห่างกัน `>= 2.5m–7.8m` ทุกคู่: `Dev Cottage (-20.8, -2.5)`, `Creative Hub (-3.8, +11.2)`, `Town Hall (+9.5, +16.4)`, `Sky Garden (+21.4, +4.2)`, และ `Lounge (+12.6, -12.6)` พร้อมซุ้มประตู `(-6.6, -21.5)` และลาน BBQ `(+22.4, -4.2)`
  - เดินแนวลำธารโค้งใหม่ให้ไหลผ่านช่องว่างระหว่าง `Dev Cottage` กับ `Creative Hub` อย่างสวยงามโดยไม่ตัดใต้พื้นอาคารและไม่มีต้นไม้จมน้ำ พร้อมสะพานตั้งฉาก `90°` 3 แห่ง, ถนนหินขอบนูนเชื่อมครบทุกประตู, และอัปเดตจุดไฟส่องสว่าง/ควัน BBQ/กล้อง Isometric (`ORTHO_FRUSTUM = 58`)
- **ระบบกันป้ายชื่อและบอลลูนงานซ้อนทับ (`label-layout.mjs` + `ui-controller.mjs` + `styles.css`):**
  - สร้างโมดูล `label-layout.mjs` แสดงบอลลูนอัจฉริยะตามระยะซูม (มุมกว้างโชว์ป้ายชื่อกะทัดรัด + บอลลูนหัวหน้าทีม, ซูมเข้าอาคารหรือคลิกค่อยโชว์บอลลูนลูกทีม) พร้อมอัลกอริทึมดันป้ายแยกไม่ให้ทับกัน (`declutterScreenLabels`)
  - ปรับ `.floor-bar` มุมขวาบนให้กระชับและมี `max-height` / `overflow-y: auto` ไม่ล้นขอบบนหน้าจอ
- **การตรวจรับ:** เพิ่ม Regression Tests ตรวจระยะห่างอาคาร 5 หลัง vs ลำธาร และอัลกอริทึมแยกป้าย (`17/17` Office Tests + `31/31` Root Tests + `106/106` Evals + `gk_claim_done 0 violations`)

## [2026-12-17] ปั้นสถานีทำงานลูกทีม 35 คนใน Blender + ระบบรับบรีฟแล้วแยกย้ายไปทำงานจริงตามสายงาน (Office v0.11.0)
- สำรองไฟล์เป้าหมายไว้ที่ `.storage/.backups/20261217-2342/`
- **สถานีทำงาน 3D เฉพาะสายงาน (Blender 5.3 + `village-layout.json` Single Source of Truth):**
  - เพิ่ม `crewFurniture` 16 ชิ้น (โต๊ะคอมลูกทีมพร้อมเก้าอี้ 12 ตัว, คอนโซลมิกเซอร์เสียงพร้อมลำโพงมอนิเตอร์ 1 ชุด, เก้าอี้โต๊ะประชุม Town Hall 2F 3 ตัว) รวมถึงตู้เซิร์ฟเวอร์ `Dev_ServerConsole1F`, ไวท์บอร์ดชั้น 2 `Dev_Whiteboard2F`, บอร์ดกลยุทธ์ `TH_StrategyBoard1F`, และจัดระยะ `Cre_DraftingTbl`/`Cre_Easel`/`TH_MeetTable` ให้ตรงพิกัดเป๊ะ (`primitives.py`, `zones_work.py`, `build-village-blender.py`)
  - กำหนดพิกัดสถานีทำงาน `crewStations` ครบทั้ง **35 ลูกทีม** ครอบคลุม 10 แผนก โดยไม่มีการทับบันไดหรือทะลุผนัง
- **ลำดับรับบรีฟแล้วแยกย้าย (`scene3d-simulation.mjs`) & แอนิเมชันเฉพาะสายงาน (`scene3d-animator.mjs`):**
  - เมื่อเรียกทีมทำงาน ลูกทีมจะเดินผลักประตูเข้าอาคาร (และขึ้นบันไดหากอยู่ชั้น 2) -> **แวะรับบรีฟหน้าโต๊ะหัวหน้า ~2 วินาที (ถือคลิปบอร์ดพยักหน้า)** -> **แยกย้ายเดินไปยังสถานีทำงานของตัวเอง (`crewPhase: to_briefing -> briefing -> to_station -> at_station`)**
  - เพิ่มท่าทางทำงานเฉพาะสายงานครบ 6 แบบ: นั่งพิมพ์หน้าจอคอม (`type`), นั่งประชุมถือคลิปบอร์ด (`meeting`), ยืนตรวจตู้เซิร์ฟเวอร์ (`server`), ยกมือเขียนไวท์บอร์ด/Easel (`whiteboard`), ก้มสเก็ตช์ที่โต๊ะดราฟต์ (`draft`), และคุมเฟดเดอร์มิกเซอร์เสียง (`mixer`)
- **การตรวจรับ:** เพิ่ม Regression Test ตรวจพิกัด 35 สถานีและลำดับรับบรีฟ-แยกย้าย (`15/15` Office Tests + `31/31` Root Tests + `106/106` Evals + `gk_claim_done 0 violations`)

## [2026-12-17] ระบบเชื่อมต่อ `/st-orchestrator` -> หมู่บ้าน 3D แบบอัตโนมัติเรียลไทม์ (Core v4.1 / Office v0.10.2)
- สำรองไฟล์เป้าหมายไว้ที่ `.storage/.backups/20261217-2333/`
- **Auto-Dispatch & Auto-Launch Bridge (`.nongton-core/lib/office-bridge.js` + `cli.js` + `set-status.js`):**
  - เพิ่มคำสั่ง 1 บรรทัด `node .nongton-core/bin/cli.js dispatch "<prompt>"` ที่เรียก `resolveHierarchicalPlan()` จับคู่ทีมหลัก + ทีมสนับสนุน + ลูกทีม `visualSlotId` อัตโนมัติ เขียน `.nongton-core/context/office-status.json` แบบ Atomic และเปิดแอป `Nongton Office` ให้อัตโนมัติหากยังไม่เปิดไว้ (รองรับ `--no-launch` สำหรับเทสต์)
  - เพิ่มคำสั่งเปลี่ยนช่วงชีวิตงาน `node .nongton-core/bin/cli.js phase <reviewing|done|idle> ["<สรุป>"]` โดย `reviewing` จะเรียกทีม QA (`เป๊ะ` + `unit-test-engineer`) มาร่วมตรวจอัตโนมัติ และ `done` จะพาทีมไปฉลอง
- **Auto-Idle 15 วินาที + Auto-Focus Camera (`projects/nongton-office/` v0.10.2):**
  - เพิ่มตัวจับเวลา `AUTO_IDLE_DELAY_MS = 15000` ใน `main.js` หลังทุกทีมที่ทำงานเข้าสถานะ `done` ครบ 15 วินาที แอปจะพาทุกคนกลับไปพักผ่อน (`idle`) เองอัตโนมัติ (และยกเลิกทันทีหากมีงานใหม่เข้ามา)
  - เพิ่ม `resolveAutoFocusZone()` ใน `status-model.mjs` + `ui-controller.mjs` ให้กล้องซูมไปยังอาคารของทีมหลักอัตโนมัติตอนเริ่มงานใหม่ และคืนมุมภาพรวม (`all`) ตอนฉลอง/กลับไปพักผ่อนโดยไม่แย่งการหมุนกล้องจากผู้ใช้
- **กฎบังคับอัตโนมัติและชุดทดสอบ:**
  - อัปเดต `.agents/skills/st-orchestrator/SKILL.md` (Step 4) และ `references/multi-agent-orchestrator.md` (Section 8) เป็นโหมดซิงก์อัตโนมัติครบทั้ง 3 ช่วง (`dispatch` -> `phase reviewing` -> `phase done`)
  - เพิ่มชุดทดสอบ `tests/office-bridge.test.js` และเพิ่ม 2 ชุดทดสอบใหม่ใน `projects/nongton-office/tests/office.test.mjs` (`14/14` Office Tests + `31/31` Root Tests + `106/106` Evals)

## [2026-12-17] ผสานระบบ 10 ทีม + Dynamic Squad เข้ากับหมู่บ้าน 3D โฉมใหม่อย่างสมบูรณ์ (Office v0.10.1)
- สำรองไฟล์เป้าหมายไว้ที่ `.storage/.backups/20261217-2248/`
- **ปรับโครงสร้างผังถนนและสะพานหมู่บ้าน (`v0.10.0`):** เดินระบบถนนหินขอบนูน (`add_cobble_road`) เชื่อมครบทุกอาคารพร้อมชานพักหน้าประตูทั้ง 4 หลัง, บันไดมุขศาลากลาง, ลำธารโค้งจากมุม NW พร้อมสะพานตั้งฉาก `90°` 3 แห่ง, ย้ายบันได Creative Hub ไปผนังหลังซ้าย (`x = -11.35`), และปรับแสงกลางคืนให้อบอุ่นอ่านง่าย
- **ผสาน Dynamic Squad 35 คนเข้ากับแอนิเมชันและขอบเขตห้องหมู่บ้าน 3D (`v0.10.1`):**
  - สลับแม่แบบโคลนตัวละครลูกทีม (`scene3d-character-factory.mjs`) เป็น `academic-lead` พร้อมกรองตัด `_Hp*`/`_Glass*` เพื่อไม่ให้ลูกทีม 35 คนใส่หูฟังสีน้ำเงินซ้ำกัน
  - เพิ่มท่าทางยืนทำงานถือคลิปบอร์ด (`applyCrewStandWorkPose` ใน `scene3d-animator.mjs`) แก้อาการลูกทีมนั่งยองกลางอากาศเมื่อยืนรอบโต๊ะหัวหน้า
  - ปรับพิกัดโต๊ะ `web-lead` (`bx: -7.6`), `media-lead` (`bx: -5.1`), `product-lead` (`bx: 0.2`) ใน `village-layout.json`, กระชับ `CREW_POD_OFFSETS` ใน `village-map.mjs`, และปั้น `nongton-village.glb` ใหม่ใน Blender 5.3 (`1,810` ชิ้นส่วน) ให้ลูกทีมทั้ง 35 คนยืนอยู่ในห้อง 100% ไม่ทะลุผนังกระจกหรือบันได
  - อัปเกรด `scene3d-simulation.mjs` ให้ลูกทีมที่ถูกเรียกมาช่วยงานเดินเริ่มจากหน้าประตูอาคาร, ผลักประตูสวิงเปิดจริง และเดินขึ้นบันไดไปชั้น 2 ก่อนเข้าประจำจุดรอบโต๊ะหัวหน้า
  - เพิ่ม Regression Unit Tests ตรวจขอบเขตห้องและทางเข้าประตู/บันไดของลูกทีม (`12/12` Office Tests) + บันทึกสไปรต์ `media-lead.png` และ `marketing-lead.png` ครบชุด

## [2026-12-17] จัดองค์กร 10 ทีมแบบ Dual-Layer + Dynamic Squad & Org Panel UI (Core v4.1 / Office v0.10.0 — `B-27`)
- สำรองไฟล์เดิมทั้งหมด 25 ไฟล์ไว้ที่ `.storage/.backups/20261217-2225/`
- **Backend Multi-Agent Core v4.1 (`.nongton-core/`):**
  - เพิ่ม 2 ทีมใหม่ครบชุด: **ทีมตัดต่อและสื่อสร้างสรรค์ (`media-lead` — อาร์ต)** และ **ทีมการตลาดและโซเชียล (`marketing-lead` — พีช)** พร้อม Domain Packs (`media-and-video.md`, `marketing-and-social.md`), 2 Supervisors, และ 16 Leaf Specialists (รวมเป็น **10 Supervisors, 80 Active Specialists, 9 Domain Packs, 106 Eval Benchmarks, 11 Lossless Bundles** — Model-Agnostic 100%)
  - เพิ่ม `visualSlotId` ให้ Specialist ทั้ง 80 ตัวใน `agent-registry.json` (`4.1.0`) และเพิ่ม **Skill-Matched Multi-Team Activation** ใน `routing-eval.js` (`supportingTeams`, `standbySupervisors`, `visualAssignments`) ให้เปิดใช้งานเฉพาะทีมที่ตรงสายงาน ส่วนทีมอื่นพักรองาน (`idle`)
- **Frontend Nongton Office 3D (`projects/nongton-office/` v0.10.0):**
  - อัปเกรด `config/team-roster.json` (`2.0.0`) เป็น **11 Heads + 10 Departments + 35 Visible Crew** และเพิ่มโต๊ะหัวหน้าใหม่ใน `config/village-layout.json` (`0.10.0`)
  - สร้าง `src/renderer/scene3d-character-factory.mjs` (Three.js Runtime Rig Cloning) และอัปเกรด `scene3d-simulation.mjs` เป็นโหมด **Dynamic Squad** (ซ่อนลูกทีมของทีมที่พักผ่อน และเรียกลูกทีม 3–4 คนออกมารอบโต๊ะหัวหน้าเฉพาะเมื่อทีมกำลังทำงานหรือผู้ใช้กดเลือกทีม)
  - ขยาย `status-model.mjs` + `scripts/set-status.js` (`office-status.json v2`) รองรับ `activeCrew[]`, `--crew`, และ `--real-agent` พร้อมโหลด `.nongton-core/agent-registry.json` สดผ่าน IPC ใน `main.js`
  - สร้างแผง **Org Panel** (`src/renderer/org-panel-view.mjs`) แสดงรายชื่อ 10 ทีม การ์ด Head & ลูกทีม 3–4 คนพร้อมทักษะ ปุ่มกางดู **Backend Pool (8+ Unlimited AI)** และป้าย `[realAgent]` บนบอลลูนตัวละครในฉาก 3D
- **การตรวจรับ:** ผ่าน Root Tests `28/28`, Eval Benchmarks `106/106` (`100%`), Nongton Office Tests `10/10`, และ `gk_claim_done` (`0 violations`)

## [2026-12-17] เก็บงานรายละเอียดเชิงลึกและแก้จุดบกพร่องทุกจุดใน Nongton Village 3D (v0.9.1 QA Polish)
- แก้แกนพร็อพมือถือทั้ง 5 ชิ้น (`Coffee Cup`, `Pool Cue`, `Paddle`, `Clipboard`, `BBQ Spatula`) ให้พุ่งตรงตามแนวข้อมือและแก้วกาแฟตั้งตรงขนานพื้น ไม่ชี้ขึ้นฟ้าข้างหู พร้อมเติมแว่นตาให้ `ต้นกล้า/ฟ้า` และหูฟังให้ `มิ้นท์/บอส` (`characters.py`)
- แก้ `yaw` ม้านั่งน้ำพุทั้ง 4 ตัวให้หันหน้าเข้าหาน้ำพุตรงเป๊ะ, ปรับ `chairOffsetY` เป็น `-0.56` ให้มือพิมพ์แตะคีย์บอร์ดพอดี, ปรับความสูงเก้าอี้บาร์กาแฟใน Lounge (`0.46m`) และจัดระยะทุกจุดพักผ่อน 19 จุดไม่ให้ทะลุเฟอร์นิเจอร์ (`village-layout.json`)
- ปั้นเตา BBQ ใหม่พร้อมขาตั้ง 4 ขา ตะแกรงย่าง สเต็ก ฝาเปิด และโต๊ะเตรียมอาหารพร้อมจาน/ขวดซอส (`zones_leisure.py`), ปรับควัน BBQ เป็นทรงกลมโปร่งบางลอยพ้นหน้าตัวละคร, ลดขนาดหิ่งห้อยเหลือ `0.055m`, และเพิ่มไฟเพดานอุ่นภายในอาคารทำงานทั้ง 3 หลังตอนกลางคืน (`scene3d-lighting.mjs`)
- ผ่าน Village Unit Tests `8/8` + `gk_claim_done` (`28 files, 0 violations`) + Smoke Test `.exe` (`v0.9.1`) และอัปเดตชอร์ตคัต Desktop เรียบร้อย

## [2026-12-17] อัปเกรดอนิเมชันข้อต่อครบชุด, พร็อพมือถือ 5 แบบ, ประตูเปิด-ปิด 4 อาคาร และบันไดขึ้นชั้น 2 ทุกหลัง (v0.9.0)
- ปรับโครงสร้างตัวละครใน Blender 5.3 (`scripts/blender_village/characters.py`) เพิ่มข้อต่อเข่า (`Shin_L/R`), ข้อศอก (`Forearm_L/R`), `BodyPivot`, และพร็อพมือถือ 5 ชิ้น (`Coffee Cup`, `Pool Cue`, `Ping-Pong Paddle`, `Clipboard`, `BBQ Spatula`) รวมถึงน้องหมาคอร์กี้ 4 ขาขยับวิ่งจริง (`1,542` ชิ้นส่วนใน `nongton-village.glb`)
- ติดตั้งบานประตูสวิงเปิด-ปิดจริงครบ 4 อาคาร (`Door_dev_Pivot`, `Door_creative_Pivot`, `Door_townhall_Pivot`, `Door_lounge_Pivot`) ด้วยจังหวะเปิดนุ่ม `0.35s` -> ค้างเปิด `0.90s` -> ปิดนุ่ม `0.70s` พร้อมท่าตัวละครยื่นแขนผลักประตู และบันไดไม้ขึ้นชั้น 2/ดาดฟ้าจริงครบทุกอาคาร 2 ชั้น (`Dev`, `Creative Hub`, `Town Hall`, และบันไดหิน `Sky Garden`)
- สร้างตัวควบคุมอนิเมชันเฉพาะกิจกรรม (`src/renderer/scene3d-animator.mjs`) และอัปเกรดการนำทางผ่านประตู/บันได (`village-map.mjs` + `scene3d-simulation.mjs`) ผ่าน Village Unit Tests `8/8` + Root Tests `28/28` + Evals `88/88` + `gk_claim_done` (`0 violations`) + Smoke Test `.exe` (`v0.9.0`)

## [2026-12-17] ขยายหมู่บ้าน 3D (50m x 44m), นำตึก 5 ชั้นออก, ระบบเวลา 4 ช่วง และจัดพิกัดโต๊ะคอมเป๊ะ (v0.8.0)
- ย้ายไฟล์ตึกออฟฟิศ 5 ชั้นเดิม (`nongton-office-5f.glb`/`.blend`, `office-tower-5f.jpg`) ไปเก็บถาวรใน `.storage/_archive/tower-5f-v0.6.1/` ให้แอปเหลือเฉพาะหมู่บ้าน 3D ล้วน
- สร้างไฟล์พิกัดกลาง `projects/nongton-office/config/village-layout.json` ใช้ร่วมกันระหว่าง Blender 5.3 และ Three.js ขยายหมู่บ้านเป็น `50m x 44m` (`1,254` ชิ้นส่วน) พร้อมโต๊ะคอมประจำตัวครบทั้ง 9 คน (นั่งตรงเก้าอี้หันหน้าพิมพ์งานตรงหน้าจอพอดี) และจุดพักรอ 3 โซนหลัก (`ลานน้ำพุ 3 คน` / `บ้านพักผ่อน 3 คน` / `สวนดาดฟ้าและ BBQ 3 คน` + คอร์กี้ที่ซุ้มประตู) พร้อมเดินอิสระข้ามสะพานได้
- เพิ่มระบบเวลา 4 ช่วง (`เช้า / กลางวัน / ยามเย็น / กลางคืน`) อิงเวลาจริงของเครื่อง Windows อัตโนมัติ (`Auto`) พร้อมปุ่มสลับช่วงเวลา โคมไฟส่องสว่าง และหิ่งห้อยยามค่ำคืน (`scene3d-lighting.mjs`)
- ผ่าน Village Unit Tests `7/7` + Root Tests `28/28` + Evals `88/88` + `gk_claim_done` (`0 violations`) + Smoke Test `.exe` (`v0.8.0`) และอัปเดตชอร์ตคัต Desktop เรียบร้อย

## [2026-12-17] ปรับปรุง Nongton Office 3D เป็นหมู่บ้าน 3D (Office Village Campus v0.7.0)
- ปั้นโมเดลหมู่บ้าน 3D แนว Low-Poly Pixel Art ใน Blender 5.3 (`projects/nongton-office/assets/models/nongton-village.blend` + `nongton-village.glb`, `1,173` ชิ้นส่วน, พื้นผิว Pixel Art ใหม่ 12 ลายรวม 25 ลาย): ลำธารพร้อมน้ำตก, สะพานไม้โค้ง 3 แห่ง, ซุ้มประตู+คอร์กี้, Dev Cottage 2 ชั้น+แผงโซลาร์, Creative Hub เรือนกระจกริมลำธาร, Town Hall หอนาฬิกา+หอดูดาว, Recreation Cottage (พูล/อาเขต/โต๊ะบอล/ปิงปอง/เปล/บาร์กาแฟ), Sky Garden ดาดฟ้า+BBQ, ลานน้ำพุกลาง+รถเข็นกาแฟ+แปลงผัก
- เพิ่มระบบนำทางข้ามสะพานและบันได (`village-map.mjs`), สลับโหมด **Village (ค่าเริ่มต้น) / Tower 5F** สดได้จากปุ่มมุมขวาบน, ปุ่มโฟกัส 6 โซนอัตโนมัติ, โหมดแสง **Day / Sunset** (`scene3d-lighting.mjs`), และแอนิเมชันมีชีวิต (น้ำพุ/น้ำตก/ต้นไม้ไหว/เข็มนาฬิกา/ควัน BBQ/ไฟราว)
- ผ่าน Unit Tests `10/10` + Root Tests `28/28` + Evals `88/88` + `gk_claim_done` (`0 violations`) + Smoke Test ไฟล์ `.exe` (`v0.7.0`) และอัปเดตชอร์ตคัต Desktop เรียบร้อย

## [2026-12-16] เพิ่มกฎเหล็กวางแผนละเอียดและถาม/เสนองานแบบเลือกได้หลายข้อ (`B-26`)
- สำรองไฟล์ก่อนแก้ไขไว้ที่ `.storage/.backups/20261216-1104/`
- อัปเดต `AGENTS.md` (ข้อ 6 & ข้อ 7.11), `.nongton-core/lib/lite-installer.js` (`buildPortableAgentsMd`), `.nongton-core/agents/supervisors/product-lead.md`, และ `.nongton-core/agents/specialists/planning/spec-card-framer.md`:
  - บังคับวางแผนอย่างละเอียดก่อนเริ่มโปรเจกต์ใหม่/ลงมือครั้งแรก และถามก่อนเสมอเมื่อติดขัด
  - คงการแสดง `SPEC CARD` ไว้เหมือนเดิม แต่ต่อท้ายด้วยแบบเลือกข้อที่เลือกได้หลายข้อ (`ask_question` multi-select) รวมถึงทุกครั้งที่ถามผู้ใช้หรือเสนองาน

## [2026-12-16] ขยายชุดช่วยงาน Game Dev (Roblox Luau + Rojo + RemoteEvent Security + Combat State Machine) & Repo Housekeeping (`B-25`)
- สำรองไฟล์ก่อนแก้ไขไว้ที่ `.storage/.backups/20261216-0145/`
- **Roblox Luau + Rojo + Rokit Pack:** ขยาย `.nongton-core/domains/game-design-and-dev.md` (ข้อ 6), `.nongton-core/agents/specialists/game-hub/roblox-luau-architect.md` (ข้อ 5), `.nongton-core/agents/supervisors/game-hub-lead.md`, และ `.agents/skills/st-orchestrator/references/game-dev-hub.md` เพิ่มโครงสร้าง `default.project.json` + `rokit.toml`, มาตรฐานป้องกัน `RemoteEvent` 4 ชั้น (Rate Limit, Type/Finite Guard, Cooldown, Distance), ตาราง Combat State Machine ฝั่ง Server (`Idle/Windup/Active/Recovery/Dodging`), และ `DataStore` `UpdateAsync` + `BindToClose`
- **Repo Housekeeping:** อัปเดต `PROJECT_MEMORY.md`, `BACKLOG.md`, `DECISIONS.md` และรัน `hygiene` เก็บ `.storage/.backups/` ไว้ `10/10` รุ่นล่าสุด

## [2026-12-12] ทิศทางที่ 2: Semantic Routing + Live E2E Workflow Harness + Auto-Memory Hygiene (`B-24`)
- สำรองไฟล์ก่อนแก้ไขไว้ที่ `.storage/.backups/20261212-0034/`
- **Semantic Routing (`.nongton-core/lib/semantic-router.js` + `routing-eval.js`):** เพิ่มตัวจับคู่กลุ่มความหมายภาษาธรรมชาติไทย/อังกฤษ (`explainRoutingDecision()`, `scoreSemanticSignals()`) รองรับประโยคที่ไม่มี keyword ตรงตัว และเพิ่มเคส `E-77..E-84` ใน `.nongton-core/evals/benchmarks.json`
- **Live E2E Workflow Harness (`.nongton-core/lib/workflow-e2e.js`):** เพิ่มการทดสอบวงจร `Generator -> Critic (<= 2 loops) -> QA (node --test)` จริง (`E-85..E-88`) ครอบคลุม Build/Design Critic, Security Secret Audit, Claim Ledger Rule, และ Auto-Memory Hygiene E2E (รวม `88/88` eval benchmarks)
- **Auto-Memory Hygiene & Backup Pruning (`.nongton-core/lib/memory-hygiene.js` + `cli.js hygiene`):** เพิ่มคำสั่ง `hygiene` (และตรวจใน `doctor`) เก็บเฉพาะ `10` backup ล่าสุดใน `.storage/.backups/` แล้วย้ายส่วนเกินลง `.storage/_to_delete/` อย่างปลอดภัย พร้อมอัปเดต `Auto-Hygiene Snapshot` ใน `PROJECT_MEMORY.md` และเติม `B-23`/`B-24` ใน `BACKLOG.md`

## [2026-12-08] ปลดล็อกกฎ `/st-orchestrator` + เพิ่มโหมดติดตั้งเบา (`init` / `--lite`) + คำสั่งสั้นและแก้ PowerShell `.ps1` (`B-23`)
- สำรองไฟล์ก่อนแก้ไขไว้ที่ `.storage/.backups/20261208-1848/`
- **ปลดล็อก `AGENTS.md` ข้อ 2:** เปลี่ยนกฎ Command Trigger ให้ข้อความปกติสามารถตอบและแก้ไขโค้ด/ไฟล์ในโปรเจกต์ได้ทันทีโดยไม่ต้องขึ้นต้นด้วย `/st-orchestrator` ส่วน `/st-orchestrator` ใช้เรียกทีมเต็ม 8 บทบาทพร้อมโหลดคลังความรู้
- **โหมดติดตั้งแบบเบาสำหรับโปรเจกต์งานจริง (`.nongton-core/lib/lite-installer.js` + `cli.js`):** ปรับ `init` (และ `--lite`) ให้ติดตั้งเฉพาะ `AGENTS.md` แบบพกพา + `.agents/skills/st-orchestrator/` + `rules/` + `domains/` + `context/` (`PROJECT_MEMORY.md`, `LESSONS_LEARNED.md`) + `.storage/.backups/` โดยไม่สร้าง `projects/`, `evals/`, `agents/` 81 ตัว และไม่ทับ `.vscode/settings.json` หรือ `.gitignore` เดิมของโปรเจกต์ปลายทาง (ส่วนชุดเต็มย้ายไปที่ `init --full` และ `status`/`doctor`/`update` ตรวจจับโหมด Lite/Full อัตโนมัติ)
- **คำสั่งติดตั้งสั้นและแก้ปัญหา PowerShell `.ps1`:** เพิ่ม `install.ps1` (และใส่ใน `package.json` `"files"`), อัปเดต `README.md` + `tests/cli.test.js`, ตั้ง `ExecutionPolicy RemoteSigned` (`CurrentUser`) และรัน `npm link` ในเครื่องให้เรียก `nongton init` / `st-orchestrator init` ได้ทันที

## [2026-12-07] ปรับคู่มือ CLI และ `README.md` แก้ปัญหา `npx st-orchestrator` ขึ้น E404 บนเครื่องอื่น
- สำรองไฟล์ก่อนแก้ไขไว้ที่ `.storage/.backups/20261207-0302/` โดยคง `AGENTS.md` (`23,941 bytes`) ไว้เดิม 100%
- อัปเดต `printHelpBanner()` ใน `.nongton-core/bin/cli.js` และ `README.md` ให้ระบุคำสั่งติดตั้งจริงผ่าน GitHub (`npx --yes github:klakarkhaycturwithy-sketch/nongton init`) และวิธีใช้งาน `st-orchestrator` หลัง `npm link` แทน `npx st-orchestrator` เปล่าๆ ที่ติด npm registry E404 พร้อมอัปเดตรายละเอียดระบบ 72+9 Agents / 76 Evals / Selective Core

## [2026-12-07] ปรับระบบติดตั้ง `npx st-orchestrator` เป็น Selective Core + Lossless Bundler (`B-22`, `Q1:C, Q2:A, Q3:A`)
- สำรองไฟล์ก่อนแก้ไขไว้ที่ `.storage/.backups/20261207-0235/` โดยคง `AGENTS.md` (`23,941 bytes`) ไว้เดิม 100%
- **กรองแพ็กเกจเฉพาะแกนสำคัญ (Zero External Bloat):** อัปเดต `package.json` `"files"` และสร้าง `.nongton-core/lib/bundle-packager.js` (`copySelectedAgentsFolder`) ให้ `npx st-orchestrator` ส่งเฉพาะสกิลและเอเจนต์ที่คุณ `nongton` พัฒนาเอง (`st-orchestrator` + 4 pointer skills, `81` agent roles, `7` domains, `3` workflows, `LESSONS_LEARNED.md` บทเรียน `LL-01..LL-07`, และ `evals/` 76 เคส) โดยตัดสกิลภายนอก 135 ไฟล์ออก (รองรับ `--with-external-skills` เผื่อต้องการ)
- **Lossless Bundle Mode (`bundle` / `--bundle`):** เพิ่มคำสั่งสร้างไฟล์รวม `.nongton-core/bundles/` (`00-master-core-and-domains.bundle.md` + `01..08` รายกลุ่ม Supervisor + `BUNDLE_MANIFEST.json`) โดยคัดลอกเนื้อหา 100% แบบไม่ตัดคำแม้แต่ไบต์เดียว พร้อม `evaluateBundleManifest()` ใน `cli.js doctor`, ดัก flag ผิด (`ALLOWED_CLI_FLAGS`), ขยายเทสต์ใน `tests/cli.test.js`, และเพิ่ม `installGitignoreWithFallback()` สร้าง `.gitignore` อัตโนมัติเมื่อแพ็กเกจ npm/npx ไม่มีไฟล์ `.gitignore` ติดมาใน tarball

## [2026-12-07] Hierarchical Multi-Agent v4.0 รอบที่ 3 (`B-21` — ครบ 64 Leaf Specialists + 76 Eval Benchmarks)
- สำรองไฟล์ที่แก้ไขก่อนลงมือไว้ที่ `.storage/.backups/20261207-0215/` โดยคง `AGENTS.md` (`23,941 bytes`) ไว้เดิม 100%
- **สร้าง 32 Deep-Rubric Leaf Specialists ชุดที่ 2 ใน `.nongton-core/agents/specialists/` (Model-Agnostic 100%):**
  - `research/` (8 ตัว): `primary-doc-hunter`, `codebase-evidence-tracer`, `comparative-tradeoff-analyst`, `fact-consistency-checker`, `numbers-script-auditor`, `citation-integrity-auditor`, `counter-evidence-scout`, `source-registry-curator`
  - `academic/` (8 ตัว): `literature-synthesizer`, `academic-outliner`, `citation-formatter`, `paraphrase-originality-editor`, `thai-clarity-editor`, `bilingual-i18n-translator`, `pedagogy-analogy-tutor`, `study-quiz-designer`
  - `planning/` (8 ตัว): `spec-card-framer`, `scope-slicer`, `evening-sprint-estimator`, `backlog-priority-groomer`, `adr-decision-recorder`, `risk-dependency-mapper`, `unblock-options-coach`, `session-handoff-summarizer`
  - `game-hub/` (8 ตัว): `core-loop-designer`, `economy-balance-mathematician`, `roblox-luau-architect`, `godot-gdscript-specialist`, `web-canvas-prototyper`, `save-versioning-engineer`, `game-feel-vfx-tuner`, `platform-asset-license-checker`
- **เปิดใช้งานครบ 64/64 Specialists & ขยาย 76 Eval Benchmarks:** เปิดสถานะ `"active"` ครบ 64 รายการใน `.nongton-core/agent-registry.json`, ขยาย `.nongton-core/evals/benchmarks.json` จาก `12` เป็น `76` เคส (`E-01..E-12` + `E-13..E-76` ตรวจ Two-Stage Routing ครบทุก specialist), เพิ่ม `evaluateHierarchicalBenchmark()` ใน `.nongton-core/lib/routing-eval.js`, ปรับ `cli.js doctor` ให้ตรวจขั้นต่ำ `>= 64` eval benchmarks, และอัปเดต `tests/eval-benchmarks.test.js`, `tests/cli.test.js`, `tests/hierarchical-agents.test.js`

## [2026-12-07] Hierarchical Multi-Agent v4.0 รอบที่ 2 (`B-20` — 32 Deep-Rubric Leaf Specialists แรก: `web`, `backend`, `security`, `qa-ops`)
- สำรองไฟล์ที่แก้ไขก่อนลงมือไว้ที่ `.storage/.backups/20261207-0212/` โดยคง `AGENTS.md` (`23,941 bytes`) ไว้เดิม 100%
- **สร้าง 32 Deep-Rubric Leaf Specialists ใน `.nongton-core/agents/specialists/` (Model-Agnostic 100%):**
  - `web/` (8 ตัว): `ia-sitemap-designer`, `design-tokens-architect`, `responsive-layout-builder`, `wcag-a11y-auditor`, `cwv-perf-optimizer`, `bilingual-ui-copywriter`, `form-validation-engineer`, `frontend-state-integrator`
  - `backend/` (8 ตัว): `api-contract-architect`, `database-schema-designer`, `env-runtime-manager`, `webhook-async-engineer`, `external-api-adapter`, `cli-tooling-engineer`, `cache-concurrency-guard`, `static-asset-server`
  - `security/` (8 ตัว): `secrets-leak-scanner`, `auth-token-verifier`, `webhook-hmac-auditor`, `rate-limit-dos-guard`, `owasp-input-sanitizer`, `safe-error-redactor`, `license-copyright-auditor`, `external-action-gatekeeper`
  - `qa-ops/` (8 ตัว): `unit-test-engineer`, `integration-api-tester`, `regression-guard-builder`, `eval-benchmark-runner`, `cli-doctor-auditor`, `gatekeeper-complexity-auditor`, `ci-pipeline-maintainer`, `powershell-playbook-writer`
- **Registry, Recursive E-10 & CLI Doctor:** เปลี่ยนสถานะทั้ง 32 รายการเป็น `"active"` ใน `.nongton-core/agent-registry.json`, อัปเดต `listMarkdownFiles()` ใน `.nongton-core/lib/routing-eval.js` ให้สแกนโฟลเดอร์ย่อยแบบ recursive สำหรับ `E-10`, อัปเดต `.nongton-core/bin/cli.js` ให้ `doctor` ตรวจยืนยันไฟล์จริงของทุก active specialist และแสดงจำนวน active, พร้อมเพิ่มเคสทดสอบใน `tests/hierarchical-agents.test.js`

## [2026-12-07] Hierarchical Multi-Agent v4.0 รอบที่ 1 (`B-19` — 8 Domain Supervisors + Registry + Two-Stage Router, `Q1:A, Q2:A, Q3:A`)
- สำรองไฟล์ทั้ง 14 รายการก่อนแก้ไขไว้ที่ `.storage/.backups/20261207-0112/` โดยคง `AGENTS.md` (`23,941 bytes`) ไว้เดิม 100%
- **8 Deep-Rubric Domain Supervisors (`.nongton-core/agents/supervisors/`):** สร้างครบ 8 กลุ่ม (`web-lead`, `backend-lead`, `research-lead`, `security-lead`, `academic-lead`, `product-lead`, `qa-ops-lead`, `game-hub-lead`) พร้อม Group Checklist, Anti-Patterns, และ 8 Specialist Slots ต่อกลุ่ม
- **Hierarchical Registry & Two-Stage Lazy Routing:** สร้าง `.nongton-core/agent-registry.json` (`schemaVersion: 4.0.0`, `8` Supervisors + `64` Specialist Slots, `maxLazyLoadedLeafAgentsPerStep = 4`), เพิ่ม `resolveHierarchicalPlan()` ใน `.nongton-core/lib/routing-eval.js`, และขยายการสแกนความสะอาด Model-Agnostic (`E-10`) ให้ตรวจครบถึง `supervisors/*.md` และ `agent-registry.json`
- **CLI, Schema & Tests:** อัปเดต `handoff-schema.md`, `SKILL.md`, `multi-agent-orchestrator.md`, `.nongton-core/bin/cli.js` (`58/58` READY + `evaluateAgentRegistry` ใน `doctor`), `package.json`, `tests/cli.test.js`, และสร้าง `tests/hierarchical-agents.test.js`

## [2026-12-06] ขยาย Sub-Agent เฉพาะทางเป็น 9 บทบาท (`B-18`)
- สำรองไฟล์ทั้ง 14 รายการก่อนแก้ไขไว้ที่ `.storage/.backups/20261206-2312/` โดยคง `AGENTS.md` (`23,941 bytes`) ไว้เดิม 100%
- **สร้าง 4 Sub-Agent Profiles ใหม่ใน `.nongton-core/agents/` (Model-Agnostic 100%):**
  - `ui-ux-designer.md` — ออกแบบ IA, Wireframe, Blue & White `tokens.css`, `PAGE SPEC`, 8 สถานะ UI, และ WCAG 2.2 AA
  - `writer-editor.md` — ร่างรายงานวิชาการ, เรียบเรียงแบบไม่คัดลอกลิขสิทธิ์, ตรวจคู่คำแปล TH/EN (`COPY CARD`)
  - `security-auditor.md` — ตรวจ Secrets, Auth, Webhook `HMAC-SHA256`, Rate Limit, CSP, Path Safety, และ Safe Errors
  - `planner-coach.md` — แตกงาน Roadmap ช่วงค่ำ (`19:00+`), จัดลำดับ `BACKLOG.md`, และ Unblock Mode
- **เชื่อมครบระบบ:** อัปเดต `handoff-schema.md`, `routing-matrix.json` (`web_architecture`, `security_audit`, `academic_writing`, `planning_roadmap`), `evals/benchmarks.json`, `WF-01`/`WF-02`, `SKILL.md`, `multi-agent-orchestrator.md`, `.nongton-core/bin/cli.js` (`49/49` READY), `tests/cli.test.js`, และ `tests/multi-agent-core.test.js`

## [2026-12-06] เสริมความปลอดภัยระดับ HIGH ให้ `projects/nongton-hub-app/` (`B-17`)
- สำรองไฟล์ทั้ง 13 รายการก่อนแก้ไขไว้ที่ `.storage/.backups/20261206-2312/` โดยคง `AGENTS.md` (`23,941 bytes`) ไว้เดิม 100%
- **Token Auth & Rate Limiting:** สร้าง `projects/nongton-hub-app/server/security-guard.js` รองรับ `HUB_ACCESS_TOKEN` (ตรวจด้วย `SHA-256` + `crypto.timingSafeEqual` ผ่าน header `x-hub-token` หรือ `Authorization: Bearer`) และ Rate Limiter ต่อ IP (`RATE_LIMIT_MAX=20` / `RATE_LIMIT_WINDOW_MS=60000`, คืนค่า `HTTP 429` + `Retry-After`) สำหรับ `/api/chat` และ `/api/context` โดยคง `/api/health` และ LINE Webhook ไว้ตามปกติ
- **Server & UI Hardening:** เพิ่ม `Content-Security-Policy` header, ดัก `new URL(...)` ผิดรูปด้วย `400 INVALID_URL`, ซ่อนข้อความ error ดิบจาก upstream ใน `502 PROVIDER_ERROR`/`LINE_WEBHOOK_ERROR`, เปลี่ยน `renderContextList()` ใน `public/app.js` จาก `innerHTML` เป็น `textContent`, และเพิ่มช่องกรอก `HUB_ACCESS_TOKEN` บนหน้า Dashboard อัตโนมัติเมื่อ `authRequired: true`
- **Tests & Docs:** เพิ่ม Unit Test ตรวจ Auth (`401`), Rate Limit (`429`), CSP, และการซ่อน error ดิบใน `tests/hub.test.js` พร้อมอัปเดต `.env.example` และ `README.md`

## [2026-12-06] แก้ประเด็นระดับ MEDIUM ทั้ง 4 ข้อจากรายงานตรวจสอบ (`B-16`)
- สำรองไฟล์ทั้ง 16 รายการไว้ที่ `.storage/.backups/20261206-2312/` โดยคง `AGENTS.md` (`23,941 bytes`) ไว้เดิม 100%
- **คู่มือ `.env.example` และ `start` Script (`nongton-hub-app/`):** อัปเดตเส้นทางจาก root เป็น `projects/nongton-hub-app/.env.example` ครบทั้ง 5 จุด (`docs/line-bot-setup.md`, `README.md`, `public/index.html`, `public/i18n/th.json`, `en.json`), เพิ่ม `"start": "node ./server/app-server.js"` ใน `projects/nongton-hub-app/package.json`, และเพิ่ม `tests/line-webhook.test.js` ใน `PROJECT_SCOPE.md`
- **ความปลอดภัยของ CLI & Portability (`cli.js`, `routing-eval.js`):** ป้องกันคำสั่งย่อยที่พิมพ์ผิด (เช่น `doctr`) ไม่ให้เขียนทับไฟล์ระบบโดยแจ้ง `[ERROR]` และ Exit Code `1`, เพิ่มการตรวจไฟล์อ้างอิงใน `evaluateRoutingMatrix` ของ `doctor`, และปรับ `E-11`/`E-12` ให้รองรับการรัน `eval` ในโฟลเดอร์ที่ติดตั้งใหม่ผ่าน `init`
- **Weighted Intent Scoring & Security Alignment:** อัปเกรด `classifyPromptIntent()` ใน `.nongton-core/lib/routing-eval.js` จาก first-match-wins เป็น Weighted Scoring ไม่ให้คำว่า `deploy`/`error` แย่งหมวดประโยคสร้างเว็บ, และเพิ่มบทบาท `qa-verifier` ใน `WF-01` (`deep-research-verify.md`) สำหรับ `security_audit`

## [2026-12-06] เปลี่ยนคำสั่งเรียกใช้ Multi-Agent จาก `nongton` เป็น `st-orchestrator` (`B-15`, `Q1:C, Q2:A, Q3:A`)
- สำรองไฟล์ต้นฉบับและโฟลเดอร์ `.agents/skills/` ทั้งหมดก่อนแก้ไขไว้ที่ `.storage/.backups/20261206-2322/` และเก็บ `.agents/skills/nongton/SKILL.md` เดิมไว้ที่ `.storage/_archive/skill-nongton-v3.0.md`
- **สกิลหลัก & กฎระบบ (`Q2=A, Q3=A`):** ย้ายสกิลหลักไปที่ `.agents/skills/st-orchestrator/SKILL.md` (`name: st-orchestrator`) พร้อม `references/` ครบ 9 ไฟล์, ปรับ `.agents/skills/nongton/` เป็นไฟล์ `REFERENCE.md` เพื่อไม่ให้เมนู `/` ซ้ำซ้อน, และอัปเดต `AGENTS.md` หัวข้อ 2 เป็น `st-orchestrator` / `/st-orchestrator` โดยคงขนาดอยู่ที่ `23,941 bytes` (`<= 24,000 bytes`)
- **CLI, Domains & Hub/Starter Apps (`Q1=C`):** เพิ่ม `bin.st-orchestrator` ใน `package.json`, อัปเดต `.nongton-core/bin/cli.js` (`status`/`init`/`update`/help banner), อัปเดต `routing-matrix.json`, `evals/benchmarks.json`, `routing-eval.js`, โดเมนที่เกี่ยวข้อง, `projects/nongton-hub-app/server/line-webhook.js` (รองรับคำนำหน้า `/st-orchestrator`), และ `projects/nongton-web-starter/` Command Builder
- **อุดช่องโหว่จากการตรวจ WF-01 ไปพร้อมกัน:** เพิ่ม `.nongton-core/agents/critic-redteam.md` ลงในเส้นทาง `game_dev_hub` + เพิ่ม test บังคับทุกเส้นทาง `parallel-critic` ใน `tests/multi-agent-core.test.js`, แก้ลิงก์ค้างใน `game-builder/REFERENCE.md`, แก้ Path ค้างใน `deploy-security.md` และ `web-and-software.md`, และปรับ `hub.test.js` ไม่ให้ผูกค่าตัวเลข `agentsBytes` แบบตายตัว

## [2026-12-06] Multi-Agent AI Core v3.0 รอบที่ 2 (`B-14` — M3: 3 Workflows + 12 Eval Benchmarks)
- สำรองไฟล์เดิมทั้ง 11 ไฟล์ก่อนแก้ไขไว้ที่ `.storage/.backups/20261206-2304/` โดยคง `AGENTS.md` (`23,919 bytes`) และ `.env` จริงไว้เดิม 100%
- **3 Reusable Multi-Agent Workflows (`.nongton-core/workflows/`):** สร้าง `README.md`, `deep-research-verify.md`, `feature-build-critic-qa.md`, และ `debug-root-cause.md` พร้อมเชื่อมเส้นทางลงใน `.nongton-core/routing-matrix.json`
- **12 Eval Benchmarks & Deterministic Evaluator:** สร้าง `.nongton-core/evals/benchmarks.json` (`E-01` ถึง `E-12`) และ `.nongton-core/lib/routing-eval.js` (จำแนกเจตนาคำสั่งทั้งไทยและอังกฤษ, ตรวจระดับความสามารถ `fast-high`/`deep-high`, ตรวจความสะอาดแบบ Model-Agnostic, ตรวจ `LESSONS_LEARNED.md` และขอบเขตโปรเจกต์)
- **CLI, Tests & CI Integration:** เพิ่มคำสั่ง `npx nongton eval` และ `evaluateEvalBenchmarks` ใน `.nongton-core/bin/cli.js`, อัปเดต `.agents/skills/nongton/SKILL.md`, `package.json` (`npm run eval` & `npm test`), `.github/workflows/ci.yml` (รันครบ Root + Starter + Hub App), `tests/cli.test.js`, `tests/multi-agent-core.test.js`, และสร้าง `tests/eval-benchmarks.test.js`

## [2026-12-06] แยกโปรเจกต์ Chatbot ออกจากแกนหลัก และสร้าง Multi-Agent AI Core v3.0 รอบที่ 1 (`B-13`, `Q1:B, Q2:B, Q3:A`)
- สำรองไฟล์ต้นฉบับทั้ง 12 ไฟล์ก่อนแก้ไขไว้ที่ `.storage/.backups/20261206-2257/` โดยคง `AGENTS.md` (`23,919 bytes`) และ `.env` จริงของผู้ใช้ไว้เดิม 100%
- **แยกขอบเขตโปรเจกต์ (`Q1=B`):** ย้าย `railway.json` และ `.env.example` จาก root เข้า `projects/nongton-hub-app/`, สร้าง `projects/nongton-hub-app/PROJECT_SCOPE.md`, และอัปเดต `projects/nongton-hub-app/server/env-loader.js` ให้อ่าน `projects/nongton-hub-app/.env` ก่อนแล้วค่อย fallback ไป root `.env`
- **ถอดการผูกกับชื่อรุ่นโมเดล (`Q2=B`):** ย้าย `.agents/skills/nongton/references/model-routing.md` ไปเก็บที่ `.storage/_archive/model-routing-gemini-v2.1.md` พร้อมป้ายเลิกใช้ และแทนที่ด้วย `.agents/skills/nongton/references/multi-agent-orchestrator.md` แบบ Model-Agnostic (`fast-high` / `deep-high`)
- **M1 — Sub-Agent Profiles & Handoff Schema:** สร้าง `.nongton-core/agents/` ครบ 6 ไฟล์ (`handoff-schema.md`, `researcher.md`, `architect.md`, `builder.md`, `critic-redteam.md`, `qa-verifier.md`)
- **M2 — Episodic Memory & Routing Matrix:** สร้าง `.nongton-core/context/LESSONS_LEARNED.md` (บรรจุ 7 บทเรียนจริงของ workspace) และ `.nongton-core/routing-matrix.json` (9 เส้นทางแบบไม่ผูกชื่อโมเดล), อัปเดต `SKILL.md`, `.nongton-core/bin/cli.js` (`init`/`update`/`status`/`doctor`), `package.json`, `tests/cli.test.js`, และสร้าง `tests/multi-agent-core.test.js`

## [2026-12-06] เพิ่มระบบกล้องและอัปโหลดรูปภาพ (Multimodal Vision) บน Web Dashboard (`B-12`, Spec Card `Q1=C, Q2=A, Q3=B`)
- สำรองไฟล์เดิมทั้ง 13 ไฟล์ก่อนแก้ไขไว้ที่ `.storage/.backups/20261206-2239/` โดยคง `AGENTS.md` (`23,919 bytes`) และ `server/line-webhook.js` ไว้เดิม 100%
- อัปเกรด Backend (`server/agent-brain.js`, `server/ai-provider.js`, `server/app-server.js`) รองรับแนบรูปภาพ `JPEG/PNG/WebP` สูงสุด `4 MB` (Body สูงสุด `6 MB`), วิเคราะห์อัตโนมัติเมื่อไม่ได้พิมพ์ข้อความ (`Q2=A`), และส่งเข้า Gemini `v1/interactions` แบบ Multimodal `[{ type: "image", data, mime_type }, { type: "text", text }]`
- เพิ่ม UI กล้องสด (`getUserMedia` + fallback มือถือ `<input capture="environment">`), ปุ่มแนบรูปภาพ, รองรับวางภาพหน้าจอ `Ctrl+V`, ย่อขนาดรูปฝั่งเบราว์เซอร์ `<= 1280px` (`public/image-helper.js`), แถบดูตัวอย่างรูป, และแสดงรูปในฟองแชททั้งภาษาไทยและอังกฤษ
- เพิ่ม Unit & Integration Test ตรวจรับการส่งรูปและบล็อกชนิดไฟล์ต้องห้าม (`400 INVALID_IMAGE_TYPE`) ใน `tests/hub.test.js`

## [2026-12-06] Action Roadmap ขั้นที่ 5B (`B-05` สมบูรณ์): เพิ่ม LINE Bot Webhook Adapter (`/api/line/webhook`) และคู่มือเชื่อมต่อ HTTPS
- สำรองไฟล์ต้นฉบับทั้ง 8 ไฟล์ก่อนแก้ไขไว้ที่ `.storage/.backups/20261206-2038/` โดยคง `AGENTS.md` ไว้เดิม 100% (`23,919 bytes`)
- สร้าง `projects/nongton-hub-app/server/line-webhook.js` ตรวจลายเซ็น `x-line-signature` ด้วย `HMAC-SHA256` + `crypto.timingSafeEqual` บน Raw Request Body, แปลงคำสั่งคุยปกติและคำสั่งสั้น (`!help`, `!web`, `!software`, `!research`, `!study`, `!design`, `!plan`, `!game`, `!strict`, `!light`), ตัดแบ่งข้อความอัตโนมัติไม่เกิน `5,000` ตัวอักษร/ก้อน (สูงสุด `5` ก้อน), และเชื่อมต่อเข้าสมองกลาง `agent-brain.js` + `model-router.js` (`High Only`)
- อัปเดต `server/env-loader.js` (โหลด `LINE_CHANNEL_SECRET` และ `LINE_CHANNEL_ACCESS_TOKEN` เฉพาะฝั่ง Server พร้อมเปิดเผยแค่ `lineConfigured` ใน `/api/health`) และเชื่อม Endpoint `POST /api/line/webhook` ใน `server/app-server.js`
- เขียนคู่มือ `projects/nongton-hub-app/docs/line-bot-setup.md` สอนการใส่ค่า `.env`, เปิดทดสอบ HTTPS ผ่าน Tunnel (`cloudflared` / `ngrok`), กด Verify ใน LINE Developers Console, และแนวทางนำขึ้นโฮสต์ HTTPS ถาวร พร้อมชุดทดสอบ `tests/line-webhook.test.js`
- เพิ่มการรองรับการ Deploy ขึ้น Railway/Cloud (`PORT` และ auto-bind `HOST=0.0.0.0` ใน `env-loader.js`/`app-server.js`, สร้าง `railway.json` พร้อม `healthcheckPath: "/api/health"`, และเพิ่ม Unit Test ตรวจรับใน `tests/hub.test.js` สำรองไฟล์ไว้ที่ `.storage/.backups/20261206-2148/`)
- แก้ปัญหา LINE Bot Timeout (`499`) และ Gemini Free Tier (`429`/`503`): ปรับ `line-webhook.js` ให้ตอบ `HTTP 200` กลับ LINE ทันทีและประมวลผลตอบกลับแบบ Async พร้อมข้อความแจ้งเตือนภาษาไทยเมื่อ AI ขัดข้อง, เพิ่ม Retry สำหรับ `HTTP 503` และ Auto-Fallback จาก `gemini-4-neon` (`429` Free Tier) ไป `gemini-4-hydrogen` (`High`) ใน `ai-provider.js` (สำรองไฟล์ไว้ที่ `.storage/.backups/20261206-2211/`)
- แก้ตัวดึงข้อความ `extractInteractionText()` ใน `ai-provider.js` ให้รองรับโครงสร้าง `steps[].content[].text` ของ Gemini `v1/interactions` API อย่างถูกต้อง และเพิ่ม Fallback สำรองระดับ `High` (`gemini-3.5-flash-lite` -> `gemini-3.1-flash-lite`) เมื่อ `gemini-4-neon`/`gemini-4-hydrogen` ติด `429`/`503` ชั่วคราว (สำรองไฟล์ไว้ที่ `.storage/.backups/20261206-2227/`)

## [2026-12-06] ติดตั้งนโยบายเลือกโมเดลระดับ `High Only` (`Gemini 4 Neon` & `Gemini 4 Hydrogen`) และ Auto Model Router ใน `nongton-hub-app`
- สำรองไฟล์ต้นฉบับทั้ง 13 ไฟล์ก่อนแก้ไขไว้ที่ `.storage/.backups/20261206-2019/` โดยคง `AGENTS.md` ไว้เดิม 100% (`23,919 bytes`)
- สร้างคู่มือนโยบายถาวร `.agents/skills/nongton/references/model-routing.md` และเชื่อมใน `.agents/skills/nongton/SKILL.md` เพื่อแนะนำการเลือกโมเดลระดับ `High Only` ใน Antigravity IDE (`Gemini 4 Neon (High)` สำหรับงานซับซ้อน/สถาปัตยกรรม/ระดับเข้ม และ `Gemini 4 Hydrogen (High)` สำหรับงานทั่วไป/ค้นคว้า/งานเรียน/วางแผน)
- สร้าง `projects/nongton-hub-app/server/model-router.js` และเชื่อมเข้ากับ `ai-provider.js`, `agent-brain.js`, `env-loader.js` ให้บังคับส่ง `generation_config.thinking_level: "high"` และสลับโมเดลอัตโนมัติระหว่าง `gemini-4-neon` และ `gemini-4-hydrogen`
- เพิ่มช่องเลือกโมเดล 3 แบบ (`Auto`, `Gemini 4 Neon (High)`, `Gemini 4 Hydrogen (High)`) บนหน้า Web Dashboard (`public/index.html`, `public/app.js`, `i18n/th.json`, `en.json`) และเพิ่ม Unit Test ตรวจเกณฑ์การเลือกโมเดลใน `tests/hub.test.js`

## [2026-12-06] Action Roadmap ขั้นที่ 5A (`B-05`): สร้าง `projects/nongton-hub-app/` (Shared Brain Backend + Web Dashboard + Gemini API Adapter)
- สำรองไฟล์ความจำและ `.env.example` ก่อนแก้ไขไว้ที่ `.storage/.backups/20261206-2009/` โดยคง `AGENTS.md` (`23,919 bytes`) และ `projects/nongton-web-starter/` ไว้เดิม 100%
- สร้าง Shared Brain Backend ด้วย Node.js ล้วน (Zero dependencies) ใน `projects/nongton-hub-app/server/`: `env-loader.js` (อ่าน `.env` ฝั่ง Server เท่านั้นและไม่เปิดเผย Key ใน `/api/health`), `context-reader.js` (อ่านสถานะ `.nongton-core/context/` และ 7 Domain Packs), `ai-provider.js` (รองรับ Demo/Offline Mode + Live Google Gemini `v1/interactions` ด้วย `gemini-4-hydrogen`), `agent-brain.js` (สมองกลางใช้ร่วมกันได้ระหว่าง Web และ LINE Bot 5B), และ `app-server.js` (ป้องกัน Path Traversal และจำกัดขนาด Body `32 KB`)
- สร้างหน้า Web Dashboard โทน Blue & White + 2 ภาษา (TH/EN) ใน `projects/nongton-hub-app/public/` (`index.html`, `styles/tokens.css`, `base.css`, `dashboard.css`, `i18n/th.json`, `en.json`, `app.js`) พร้อมคู่มือ `README.md` และ `ASSETS.md`
- สร้างชุดทดสอบอัตโนมัติ `projects/nongton-hub-app/tests/hub.test.js` (ตรวจไม่รั่ว API Key, ตรวจ Validation, ตรวจ Live HTTP Endpoints `/api/health`, `/api/context`, `/api/chat`, ตรวจ Path Traversal, ตรวจ Mock Live Gemini Interactions call, และตรวจ WCAG/Token Hygiene ผ่านครบ `5/5`)
- อัปเดต `.env.example` (`AI_PROVIDER=gemini`, `GEMINI_MODEL=gemini-4-hydrogen`, `HUB_PORT=4180`), `SOURCES.md`, `DECISIONS.md`, `BACKLOG.md`, และ `PROJECT_MEMORY.md`

## [2026-12-06] Action Roadmap ขั้นที่ 4: เติมแหล่งอ้างอิง `SOURCES.md`, สร้าง `.env.example`, และเขียนคู่มือจัดระเบียบ Global Rules
- สำรองไฟล์ความจำทั้ง 5 ไฟล์ก่อนแก้ไขไว้ที่ `.storage/.backups/20261206-1945/` โดยคง `AGENTS.md` ไว้เดิม 100% (`23,919 bytes`)
- ขยาย `.nongton-core/context/SOURCES.md` จาก 5 รายการเป็น 13 รายการ (เพิ่ม 8 แหล่งต้นทางระดับ 1 ที่ตรวจลิงก์ล่าสุดเมื่อ 2026-12-06 ครอบคลุม `W3C WAI-ARIA APG`, `OWASP Top 10:2025`, `IETF Datatracker`, `Crossref/DOI`, `Purdue OWL`, `พจนานุกรมราชบัณฑิตยสภา`, `SemVer & Conventional Commits`, และ `ADR`)
- สร้าง `.env.example` ที่ Root พร้อมชื่อตัวแปรสำหรับเฟสต่อยอด (`AI_PROVIDER`, `GEMINI_API_KEY`, `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `LINE_CHANNEL_ACCESS_TOKEN`, `LINE_CHANNEL_SECRET`, `APP_PORT`, `NODE_ENV`) โดยไม่มีข้อมูลลับจริง
- สร้าง `.agents/skills/nongton/references/global-rules-guide.md` สรุป 4 จุดขัดแย้งระหว่างกฎ Global กับโปรเจกต์ `nongton` พร้อมลำดับความสำคัญที่แนะนำและตัวอย่างวิธีปรับแก้ด้วยตนเองโดยไม่แตะต้องไฟล์นอก Workspace

## [2026-12-06] Action Roadmap ขั้นที่ 3: สร้างโปรเจกต์นำร่อง `projects/nongton-web-starter/` (Blue & White + TH/EN)
- สำรองไฟล์ความจำทั้ง 4 ไฟล์ก่อนแก้ไขไว้ที่ `.storage/.backups/20261206-1933/` โดยคง `AGENTS.md` ไว้เดิม 100% (`23,919 bytes`)
- สร้างโปรเจกต์นำร่อง `projects/nongton-web-starter/` ด้วย Plain HTML5 + CSS3 (`tokens.css`, `base.css`, `components.css`) + Vanilla JS ES Modules (`src/i18n/translator.js`, `th.json`, `en.json`, `src/features/domains-data.js`, `command-builder.js`, `ui-states-demo.js`, `src/main.js`) และ `scripts/dev-server.js`
- เพิ่มเอกสาร `ASSETS.md`, `README.md`, `docs/sitemap.md`, `docs/components.md`, `docs/design-tokens.md`, และชุดทดสอบ `tests/starter.test.js` (ตรวจความครบของคำแปล TH/EN, การสร้างคำสั่งและตรวจอินพุต, การกรอง 7 โดเมนและ Empty State, ค่า WCAG 2.2 AA contrast, และตรวจว่าไม่มี hard-coded hex ใน `base.css`/`components.css` ผ่านครบ `5/5`)
- ทดลองเรียก `browser` subagent เปิดตรวจหน้าจริงผ่าน `http://127.0.0.1:4173` แต่ Chrome บนเครื่องยังไม่ได้เปิด Remote Debugging (`DevToolsActivePort`) จึงปิด dev server ชั่วคราวและส่งสคริปต์ตรวจบนเบราว์เซอร์ให้คุณ `nongton` ทดสอบต่อตามมาตรฐาน `web-design-development.md` ข้อ 10

## [2026-12-06] Action Roadmap ขั้นที่ 1 + 2: แก้ Path ค้างเก่า, ขยายระบบสำรองไฟล์, เพิ่ม `doctor`, Unit Test และ GitHub Actions CI
- สำรองไฟล์ต้นฉบับทั้งหมด 6 ไฟล์ก่อนแก้ไขไว้ที่ `.storage/.backups/20261206-1926/` โดยคงไฟล์ `AGENTS.md` ไว้เดิม 100% (`23,919 bytes` ไม่แตะต้องเพื่อคุมเพดาน `24,000 bytes`)
- แก้ Path ค้างเก่าใน `.nongton-core/bin/cli.js` และ `.nongton-core/context/PROJECT_MEMORY.md` ให้ชี้ตรงไปที่ `.storage/.backups/`, `.storage/_to_delete/`, `.storage/_archive/` และอัปเดตโฟลเดอร์ทำงานหลักเป็น `c:\Users\klaka\Code File\Code Antigravity\nongton`
- ขยาย `backupExistingRules()` ใน `.nongton-core/bin/cli.js` ให้สำรอง `.gitignore`, `.vscode/settings.json`, และ `.nongton-core/skills-lock.json` เพิ่มเติมก่อนเขียนทับ
- เพิ่มคำสั่งย่อย `doctor` ใน `.nongton-core/bin/cli.js` (และสคริปต์ `npm run doctor`) สำหรับตรวจความพร้อมทั้ง 29 รายการ, เตือนขนาด `AGENTS.md` เมื่อเข้าใกล้ `24,000` ไบต์, และสแกน Path ค้างเก่าใน `PROJECT_MEMORY.md`
- สร้างชุดทดสอบอัตโนมัติ `tests/cli.test.js` (`node:test`) และอัปเดต `npm test` ใน `package.json` พร้อมเพิ่มเวิร์กโฟลว์ `.github/workflows/ci.yml` สำหรับรันทดสอบบน Linux และ Windows อัตโนมัติ

## [2026-11-21] บูรณาการ Professional Web Development Instructions (7 หมวด) และเพิ่มตัวส่งต่อ `bin/cli.js` ขึ้น GitHub (ตรวจระดับ `เข้ม`)
- สำรองไฟล์ต้นฉบับทั้งหมด 10 ไฟล์ก่อนแก้ไขไว้ที่ `.storage/.backups/20261121-0200/`
- เพิ่มหัวข้อ 16 (`PROFESSIONAL FULL-STACK WEB DEVELOPMENT INSTRUCTIONS`) ครบทั้ง 7 หมวด (`Before Development`, `Development Standards`, `UI/UX Standards`, `Security and Reliability`, `Testing and Verification`, `Important Rules`, `Final Report` 5 หัวข้อ) ลงใน `.nongton-core/domains/web-design-development.md`
- ขยายสรุปมาตรฐาน 7 หมวดใน `.agents/skills/nongton/references/web-studio.md` (หัวข้อ 4) และเชื่อมโยงบทบาท `Full-Stack`, `Architect`, `UX/UI`, `QA` ใน `AGENTS.md` (ข้อ 10.4) โดยคุมขนาด `AGENTS.md` ให้อยู่ต่ำกว่า 24,000 ไบต์
- เพิ่มตัวส่งต่อ `bin/cli.js` (`require("../.nongton-core/bin/cli.js")`) เข้าในคลัง Git และเพิ่ม `"bin/"` ใน `package.json` (`files`) เพื่อรองรับเครื่องที่เรียก Path เดิม
- ตรวจสอบระดับ `เข้ม` ครบทั้ง 4 ด้าน (`Fact-Checker`, `Numbers Auditor`, `Citation Auditor`, `Red-Team`) ร่วมกับ `research` sub-agent บริบทอิสระ และอัปเดต `PROJECT_MEMORY.md`, `DECISIONS.md`, และ `BACKLOG.md`

## [2026-11-21] ปรับขอบเขตข้อความงานเว็บให้เปิดกว้างทุกประเภทเว็บไซต์ตามคำสั่ง (ไม่จำกัดเฉพาะพอร์ตโฟลิโอ)
- สำรองไฟล์ต้นฉบับทั้งหมด 8 ไฟล์ก่อนแก้ไขไว้ที่ `.storage/.backups/20261121-0121/`
- ปรับข้อความใน `README.md`, `.agents/rules/project-standards.md`, `.agents/skills/nongton/references/web-studio.md`, `.nongton-core/domains/web-design-development.md`, `.nongton-core/domains/design-and-ux.md`, และ `.nongton-core/context/PROJECT_MEMORY.md` ให้ระบุชัดเจนว่ารองรับเว็บไซต์และเว็บแอปทุกประเภทตามคำสั่งของผู้ใช้ โดยไม่จำกัดอยู่แค่เว็บพอร์ตโฟลิโอหรือประเภทใดประเภทหนึ่ง พร้อมบันทึกการตัดสินใจใน `DECISIONS.md` โดยไม่ลดขนาดไฟล์เดิม

## [2026-11-21] เปลี่ยนโทนสีเริ่มต้นของเว็บไซต์และพอร์ตโฟลิโอภายใต้ `/nongton` เป็น Blue & White (ขาว-น้ำเงิน)
- สำรองไฟล์ต้นฉบับทั้งหมด 11 ไฟล์ก่อนแก้ไขไว้ที่ `.storage/.backups/20261121-0116/`
- เปลี่ยนชุดสีเริ่มต้น (`Default Theme`) จาก `Minimal Light` (`#FAF8F5` / `#0F766E`) เป็น **`Blue & White`** (`#FFFFFF` พื้นหลังขาวสะอาด, `#F4F8FD` การ์ดขาวอมฟ้า, `#1D4ED8` น้ำเงินหลัก, `#1E40AF` โฮเวอร์, `#0F172A` ข้อความหลัก, `#475569` ข้อความรองและขอบอินพุต) พร้อมตรวจค่าความต่างสี WCAG 2.2 Level AA ด้วยสคริปต์ Node.js ครบทุกคู่สี (`6.28:1` ถึง `17.85:1`)
- อัปเดตโทนสีเริ่มต้นและตัวอย่างคำสั่งพอร์ตโฟลิโอให้ตรงกันทั้งระบบใน `AGENTS.md`, `README.md`, `.agents/rules/project-standards.md`, `.agents/skills/nongton/SKILL.md`, `.agents/skills/nongton/references/web-studio.md`, `.nongton-core/domains/web-design-development.md`, `.nongton-core/domains/design-and-ux.md`, `.nongton-core/bin/cli.js`, `PROJECT_MEMORY.md`, และ `DECISIONS.md` โดยไม่ลดขนาดไฟล์เดิม

## [2026-11-21] ติดตั้ง Web Design & Development Specialist Pack (v1.0) และยกระดับ Prompt หลักของ Nongton (Spec Card ตัวเลือก A)
- สำรองไฟล์ต้นฉบับทั้งหมด 14 ไฟล์ก่อนแก้ไขไว้ที่ `.storage/.backups/20261121-0101/`
- สร้าง `.nongton-core/domains/web-design-development.md` (Web Design & Development Specialist Pack v1.0 ครบ 15 หัวข้อ ปรับ Path ให้ตรงกับโครงสร้าง `.nongton-core/` และ `.storage/` พร้อมคำนวณ WCAG 2.2 contrast ratios จริงด้วย Node.js สำหรับโทน Minimal Light ค่าเริ่มต้นที่ปรับเปลี่ยนได้ตามงาน)
- ขยายและยกระดับ Prompt หลักโดยไม่ลดขนาดไฟล์เดิมใน `AGENTS.md` (เพิ่มข้อ 10 Web Design & Development Specialist Lead), `.agents/skills/nongton/SKILL.md`, `.agents/rules/project-standards.md`, `.nongton-core/context/PERSONAL_ASSISTANT_AGENT_BRIEF.md`, `.nongton-core/bin/cli.js`, และ `README.md`
- คงเนื้อหาไฟล์เว็บเดิมครบ 100% และเพิ่มลิงก์เชื่อมโยงไปยัง `web-design-development.md` ใน `.nongton-core/domains/web-and-software.md`, `.nongton-core/domains/design-and-ux.md`, และ `.agents/skills/nongton/references/web-studio.md`
- ตรวจสอบเกณฑ์มาตรฐาน Core Web Vitals (`web.dev`) และ WCAG 2.2 Level AA (`W3C WAI`) พร้อมอัปเดต `SOURCES.md`, `PROJECT_MEMORY.md`, `DECISIONS.md`, และ `BACKLOG.md`

## [2026-11-18] จัดระเบียบโครงสร้างโปรเจกต์แบบรวมศูนย์ `.nongton-core/` & `.storage/` พร้อมตั้งค่า `.vscode/settings.json` (Spec Card ตัวเลือก C)
- สำรองไฟล์ทั้งหมดก่อนย้ายและแก้ไขไว้ที่ `.storage/.backups/20261118-2218/`
- ย้าย `bin/`, `domains/`, `skills-lock.json`, และไฟล์ความจำทั้ง 6 ไฟล์ (`PERSONAL_ASSISTANT_AGENT_BRIEF.md`, `PROJECT_MEMORY.md`, `DECISIONS.md`, `BACKLOG.md`, `CHANGELOG.md`, `SOURCES.md`) เข้าสู่ `.nongton-core/` (โดยไฟล์ความจำอยู่ใน `.nongton-core/context/`)
- ย้าย `_archive/`, `_to_delete/`, และ `.backups/` เข้าสู่ `.storage/`
- สร้างไฟล์ `.vscode/settings.json` สำหรับทำ Visual File Nesting และซ่อนโฟลเดอร์ `.storage/` จากแถบด้านซ้ายของ Antigravity IDE
- อัปเดต Path อ้างอิงใน `.nongton-core/bin/cli.js`, `package.json`, `AGENTS.md`, `.agents/rules/project-standards.md`, `.agents/skills/nongton/SKILL.md`, `.agents/skills/nongton/references/session-manager.md`, `README.md`, และ `.gitignore` โดยไม่ลดขนาดไฟล์งานเดิม

## [2026-11-18] นำไฟล์และโฟลเดอร์ของ Gemini, Claude และ Vercel ที่ไม่จำเป็นออกจากหน้า Root ของโปรเจกต์
- สำรองไฟล์ทั้งหมดก่อนแก้ไข/ลบไว้ที่ `.backups/20261118-2141/`
- ลบไฟล์และโฟลเดอร์ที่ไม่จำเป็นออกจากหน้า Root ตามการอนุมัติใน Spec Card (ตัวเลือก B): `CLAUDE.md`, `.vercelignore`, `Gemini.lnk`, `Build-Agent-Claude.code-workspace`, `Build-Agent-Gemini.code-workspace`, `Claude-AppData/`, `Gemini-App/`, `Gemini-AppData/`, และ `Gemini-Config/`
- คงเก็บสกิล React (`.agents/skills/vercel-react-best-practices/`) ไว้ใน `.agents/skills/` สำหรับใช้เวลาเขียนเว็บ
- อัปเดต `bin/cli.js`, `package.json`, และ `.gitignore` ไม่ให้เรียกหาไฟล์ที่นำออกไปแล้ว และทดสอบ `node ./bin/cli.js status` ผ่านครบ 100%

## [2026-11-17] v2.1.0 — อัปเดตเวอร์ชันโปรเจกต์เป็น v2.1.0 และซิงก์ชุดสกิลเสริมครบ 8 สกิลขึ้น GitHub
- อัปเดตหมายเลขเวอร์ชันโปรเจกต์จาก `2.0.0` เป็น `2.1.0` (`v2.1.0`) ใน `package.json`, `README.md`, และ `PROJECT_MEMORY.md`
- ซิงก์ชุดสกิลเสริมทั้งหมดใน `.agents/skills/` และ `skills-lock.json` (`using-agent-skills`, `vercel-react-best-practices`, `web-design-engineer`, `supabase`, `agent-browser`, `executing-plans`, `grill-me`, `web-search`)
- สร้าง Git Tag `v2.1.0` และเผยแพร่ GitHub Release `v2.1.0` บน `https://github.com/klakarkhaycturwithy-sketch/nongton`

## [2026-11-17] ติดตั้งสกิลเสริม using-agent-skills และ vercel-react-best-practices ลงในโปรเจกต์
- สำรองไฟล์ `skills-lock.json`, `PROJECT_MEMORY.md`, และ `CHANGELOG.md` ไว้ที่ `.backups/20261117-2228/`
- ติดตั้งสกิล `using-agent-skills` จาก `https://github.com/addyosmani/agent-skills` ลงใน `.agents/skills/using-agent-skills/`
- ติดตั้งสกิล `vercel-react-best-practices` จาก `https://github.com/vercel-labs/agent-skills` ลงใน `.agents/skills/vercel-react-best-practices/`
- อัปเดต `skills-lock.json` และบันทึกสถานะใน `PROJECT_MEMORY.md`

## [2026-11-17] เปลี่ยนชื่องานบน GitHub และในโปรเจกต์จาก Build Agent Ai เป็น nongton
- เปลี่ยนชื่อ GitHub Repository จาก `klakarkhaycturwithy-sketch/build-agent-ai` เป็น `klakarkhaycturwithy-sketch/nongton` (`https://github.com/klakarkhaycturwithy-sketch/nongton`)
- อัปเดต URL ใน `.git/config`, `package.json`, และ `README.md` (`npx github:klakarkhaycturwithy-sketch/nongton`)
- อัปเดตชื่อโปรเจกต์และโฟลเดอร์ทำงานหลักใน `PROJECT_MEMORY.md`, `AGENTS.md`, `PERSONAL_ASSISTANT_AGENT_BRIEF.md`, และ `.agents/skills/nongton/references/master-brief-v2.0.md` เป็น `D:\รวมไฟล์\งาน\AntiyCode\nongton` โดยสำรองไฟล์ไว้ที่ `.backups/20261117-2156/`

## [2026-11-17] ขยายพื้นที่เก็บข้อมูลแบบไม่จำกัดโดยไม่ลดขนาดไฟล์เดิม (Expanded Unlimited Storage Vault)
- คืนค่าเนื้อหาฉบับเต็ม 100% ของ `AGENTS.md` และเพิ่มกฎเหล็กข้อ 10: **ห้ามย่อหรือลดขนาดไฟล์งานของผู้ใช้เด็ดขาด** (เปลี่ยนจากการลดขนาดไฟล์ เป็นการขยายพื้นที่เก็บข้อมูลเพิ่ม)
- ขยายพื้นที่เก็บข้อมูลเพิ่มเติมแบบไร้เพดานใน `.agents/skills/nongton/references/*.md` (7 โมดูลเต็มความจุ รวม `master-brief-v2.0.md` ขนาด `32,003 bytes`) และ `domains/*.md` (6 โดเมนความเชี่ยวชาญ)
- บันทึกผลการตัดสินใจ `TECH DECISION GATE` ทั้ง 5 ข้อลงใน `DECISIONS.md` และ `BACKLOG.md`

## [2026-11-17] อัปเกรดสู่ Personal Assistant AI Agent v2.0
- ติดตั้ง `PERSONAL_ASSISTANT_AGENT_BRIEF.md` (v2.0) เป็นความจริงหลักของโปรเจกต์
- อัปเดตทีมภายในเป็น 8 บทบาท พร้อมระบบตรวจสอบ `Claim Ledger` (`Fact-Checker`, `Numbers Auditor`, `Citation Auditor`, `Red-Team`)
- สร้างโฟลเดอร์ `domains/` พร้อม Domain Pack 6 สาขา (รวมถึงศูนย์กลางเครื่องมือช่วยออกแบบและพัฒนาเกม)
- สร้างไฟล์ `SOURCES.md` และย้ายเอกสารเกมเก่าไปเก็บใน `_archive/`

## 2026-12-17 — ติดตั้ง `grill-me`, ปรับแต่ง 4 Workflows/Specialists, ปิด Hub App และเริ่มเฟส 1 IDE Multi-Agent
- ติดตั้งสกิล `grill-me` จาก `RobMitt/grill-me-skill` (`31d61d6`) ลง `.agents/skills/grill-me/` และอัปเดต `.nongton-core/skills-lock.json`
- สร้าง 3 Workflow ใหม่ (`WF-04: web-vertical-slice`, `WF-05: game-prototype-playtest`, `WF-06: study-notes-slides-academic`), อัปเกรด `WF-01` (Decision Matrix) และปรับแต่ง 4 Specialists หลัก
- ปิดและย้ายเก็บถาวร `projects/nongton-hub-app/` ไป `.storage/_archive/nongton-hub-app-archived/` เพื่อโฟกัสที่ Multi-Agent AI Core ใน IDE
- **เฟส 1 เสร็จสมบูรณ์:** เพิ่ม **Mandatory Grill-Me Gate (ทีละข้อ ไม่มีทางลัด)** ใน `.agents/skills/st-orchestrator/SKILL.md` และเพิ่ม **Balanced Parallel Sub-Agent Dispatch (2–3 ตัว)** + **Domain MCP Tool Map** ใน `references/multi-agent-orchestrator.md`
- **Nongton Office รอบ 1 เสร็จสมบูรณ์:** สร้างแอป Desktop Electron (`projects/nongton-office/`) พร้อมออฟฟิศพิกเซลอาร์ต isometric, ตัวละคร 10 ตัว (เดิน 8 เฟรม/นั่งพิมพ์ 4 เฟรม/มาสคอตคอร์กี้ถั่วงอก), Live Sync ผ่าน `.nongton-core/context/office-status.json`, System Tray, โหมดวิดเจ็ต Always-on-top, หน้า Meet the Team, ทางลัด `Nongton Office.lnk` บน Desktop, และ unit tests 4/4 ผ่าน
- **Nongton Office รอบ 2 (`v0.2.0`) เสร็จสมบูรณ์:** แพ็กไฟล์จริง `Nongton-Office-Setup-0.2.0.exe` (NSIS Installer) + `Nongton-Office-Portable-0.2.0.exe`, เพิ่ม `settings-store.js` (เลือก Workspace ใน Tray + Auto-Start โหมดวิดเจ็ต `--autostart`), ย้าย Demo/Reset เข้า Main Process, เพิ่มของตกแต่งฉาก (String Lights, นาฬิกา, ชั้นหนังสือ, พรม, บีนแบ็ก) + ปุ่มซ่อน/แสดงชื่อ, อัปเดตทางลัด Desktop ชี้ไปที่ Portable `.exe`, และผ่าน tests 5/5 + root tests 28/28
- **Nongton Office `v0.3.0` (ตึกอิฐแดง 5 ชั้น 60 FPS + 10 Sprite Sheets):** สร้างภาพฉากตึก 5 ชั้นห้องเปล่าจากภาพ Ref (`assets/office-tower-5f.jpg`), สร้างสคริปต์ `build-sprites.js` ส่งออกแผ่น Sprite Sheet PNG โปร่งใส 10 ไฟล์ (`Idle 4f`, `Walk 4 ทิศ x 8f`, `Sit/Type 4f`, `Celebrate 4f` + คอร์กี้ `mascot.png`), ระบบเดินขึ้นลงบันไดฝั่งขวาข้ามชั้น `1F..Rooftop`, เอฟเฟกต์ 60 FPS (`ambient-fx.mjs`: ไฟราว/ควัน BBQ/ไฟเซิร์ฟเวอร์/ใบไม้ไหว), แถบกล้องซูม `[All 5F | Roof | 4F | 3F | 2F | 1F]` + ลาก/สกรอลล์แบบ Pixelated, และผ่าน unit tests 6/6 + root tests 28/28
- **Nongton Office `v0.4.0` (True 3D Low-Poly Pixel-Art Office — Blender 5.3 + Three.js 60 FPS):** ปั้นตึกอิฐแดงผ่าซีก 5 ชั้นพร้อมเฟอร์นิเจอร์ครบทุกชั้นและตัวละคร 3D 10 ตัวใน Blender 5.3 (`assets/models/nongton-office-5f.blend` + `.glb` 646 KB, Nearest-Neighbor Pixel Textures), โหลดรันจริงใน Electron ด้วย Three.js (`Iso 3D <-> Free 3D`, OrbitControls 360°, Cutaway Floor Toggle `All 5F..1F`, ตัวละคร 3D เดินขึ้นลงบันได 3D + ไฟราว/ควัน BBQ 3D + ป้ายชื่อ/บอลลูน HTML คมชัด), และผ่าน unit tests 7/7 + root tests 28/28
- **Nongton Office `v0.5.0` (Spacious 4.2m High-Detail 3D Studio):** ขยายเพดานสูง `4.2 m` และฐานตึก `12.6 x 9.0 m`, สร้าง 12 Pixel Textures (`code_screen`, `whiteboard_flow`, `cafe_menu`, `arcade_screen`, `lobby_rug`, `welcome_mat`, ฯลฯ), ปั้น 830 วัตถุ 3D ละเอียดสูงใน Blender 5.3 (โต๊ะพูลมีลูกบอล 6 ลูก/ไม้คิว, โต๊ะฟุตบอล Foosball, ตู้เกมมีจอย, โคมไฟห้อย, ร่ม 8 เหลี่ยม, แท็งก์น้ำทรงกรวย, เตา BBQ ถ่านแดง, ตัวละคร 3D หัวมนพร้อมพร็อพและคอร์กี้ 3D ทรงนุ่ม), เพิ่มแสงไฟอุ่นประจำชั้นและปุ่มสลับ **`Outline`** ใน Three.js, และผ่าน tests 7/7 + root tests 28/28
- **Nongton Office `v0.5.1` (Autonomous 1F/4F/Rooftop Relaxation):** เพิ่มจุดพักผ่อน 18 จุดครอบคลุมชั้น 1 (คาเฟ่/โซฟา), ชั้น 4 (โต๊ะพูล/ฟุตบอล/อาเขต/โซฟา/บีนแบ็ก/บาร์), และดาดฟ้า (ซุ้มไม้/ปิกนิก/BBQ/กล้องดูดาว) ให้ทีมว่าง (`idle`) เดินขึ้นลงบันได 3D สลับโซนพักผ่อนเองทุก 15–30 วินาทีโดยไม่ทับตำแหน่งกัน และเมื่อมีงานเข้าจะรีบเดินกลับโต๊ะคอมประจำที่ชั้น 2–3 ทันที พร้อมแพ็ก `.exe v0.5.1` และ tests 8/8 ผ่าน
- **Nongton Office `v0.6.0` (5.0m Spacious Loft + 961 High-Detail Models + `.exe`):** ขยายเพดานเป็น `5.0 m` ต่อชั้น + ลานทางเท้า `17.2 x 12.6 m`, เพิ่มโมเดลใหม่ครบตาม Ref (บันไดหนีไฟเหล็ก, เถาดอกวิสทีเรียสีม่วง, โต๊ะคาเฟ่ริมทางเท้า 2 ชุด + เสาไฟถนน + ต้นไม้, ท่อแอร์เงิน HVAC ใต้เพดาน, ต้นไม้แขวน, โต๊ะดราฟต์+บอร์ดคอร์ก 2F, เครื่องพิมพ์ 3D 3F, โปรเจกเตอร์ติดเพดาน + โดมสัตว์เลี้ยง 4F, หน้าต่างด้านหลัง + แอร์คอยล์ร้อน), เพิ่ม 19 จุดพักผ่อนอิสระรวมโซนคาเฟ่หน้าตึก, ทดสอบ 8/8 ผ่าน และแพ็ก `.exe v0.6.0` ครบ 2 แบบ
- **Nongton Office `v0.6.1` (Hotfix Packaged `.exe` Blank Screen):** ย้ายไฟล์ Three.js ESM + Addons (`OrbitControls`, `GLTFLoader`, `BufferGeometryUtils`, `SkeletonUtils`) เข้า `src/vendor/three/` ผ่าน `scripts/sync-vendor-three.js` (กัน `electron-builder` ตัด `node_modules/**/examples/**`), เปลี่ยนโหลด `.glb` เป็น Electron IPC `office:load-glb` -> `GLTFLoader.parseAsync`, เปลี่ยนเป็น `THREE.PCFShadowMap`, ตรวจ `app.asar` + Smoke Test ไฟล์แพ็กจริงไร้ `[renderer-error]`, และแพ็ก `v0.6.1` (`Setup` + `Portable`) + อัปเดตทางลัด Desktop แล้ว
