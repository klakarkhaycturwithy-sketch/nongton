---
trigger: always_on
---

# PROJECT STRUCTURE, DOMAIN PACKS & DEFAULT STANDARDS (nongton Personal Assistant v2.0)

# 1. PROJECT STRUCTURE (โครงสร้างโฟลเดอร์ตาม Brief v2.0 ข้อ 9 — จัดระเบียบแบบรวมศูนย์ `.nongton-core/` & `.storage/` + `.vscode/settings.json`)
```text
<workspace-root>/
├── .agents/                           กฎหลักและชุดสกิลของเอเจนต์ (คงไว้ที่ Root สำหรับ IDE)
│   ├── rules/
│   │   └── project-standards.md       โครงสร้างโปรเจกต์และมาตรฐานเริ่มต้น (ไฟล์นี้)
│   └── skills/
│       ├── st-orchestrator/           คำสั่งเดียวรวมศูนย์ (/st-orchestrator Multi-Agent AI Core v3.0 — Unlimited Vault)
│       │   ├── SKILL.md               ตัวดึงคลังความรู้ไร้เพดานอัตโนมัติ (Unlimited Vault Router)
│       │   └── references/            คลังคู่มือไร้เพดาน (master-brief-v2.0, research, web, coach, deploy, session, game-hub, orchestrator)
│       ├── nongton/REFERENCE.md       ตัวส่งต่อคำสั่งเดิมไปยัง /st-orchestrator
│       ├── game-builder/REFERENCE.md  เชื่อมต่อไปยังศูนย์กลางเครื่องมือเกมของ /st-orchestrator
│       ├── deploy-helper/REFERENCE.md เชื่อมต่อไปยังโมดูลความปลอดภัยและการส่งมอบงานของ /st-orchestrator
│       └── code-coach/REFERENCE.md    เชื่อมต่อไปยังโมดูลสอนหลักคิดและปลดล็อกของ /st-orchestrator
├── .nongton-core/                     ศูนย์รวมเอนจิน ความจำ และคลังความเชี่ยวชาญ (Portable Engine & Memory Container)
│   ├── bin/
│   │   └── cli.js                     สคริปต์ CLI สำหรับคำสั่ง npx st-orchestrator / npx nongton
│   ├── domains/                       Domain Pack ความเชี่ยวชาญเชิงลึกแต่ละสาขา (ข้อ 3.1)
│   │   ├── web-design-development.md  Web Design & Development Specialist Pack (v1.0 — เว็บไซต์/เว็บแอปขนาดใหญ่)
│   │   ├── research-and-analysis.md   โดเมนค้นคว้าและวิเคราะห์ข้อมูล
│   │   ├── web-and-software.md        โดเมนพัฒนาเว็บและซอฟต์แวร์
│   │   ├── academic-and-writing.md    โดเมนงานเรียนและการเขียน
│   │   ├── design-and-ux.md           โดเมนดีไซน์และ UX/UI
│   │   ├── planning-and-management.md โดเมนจัดการงานและวางแผน
│   │   └── game-design-and-dev.md     ศูนย์กลางรวมเครื่องมือช่วยออกแบบและพัฒนาเกม
│   ├── context/                       ศูนย์รวมไฟล์ความจำและสถานะของโปรเจกต์ (Consolidated Markdown State & Memory)
│   │   ├── PERSONAL_ASSISTANT_AGENT_BRIEF.md  ความจริงหลักของโปรเจกต์ (Personal Assistant v2.0)
│   │   ├── PROJECT_MEMORY.md          สถาปัตยกรรม การตัดสินใจ ความชอบผู้ใช้ บทเรียน
│   │   ├── DECISIONS.md               วันที่ | เรื่อง | ตัวเลือก | ที่เลือก | เหตุผล
│   │   ├── BACKLOG.md                 ไอเดีย/งานค้าง: เสนอ | อนุมัติ | ปฏิเสธ | เสร็จ
│   │   ├── CHANGELOG.md               บันทึกการเปลี่ยนแปลงทุกเซสชัน
│   │   └── SOURCES.md                 แหล่งข้อมูลที่ใช้บ่อย + ระดับความน่าเชื่อถือ + วันที่ตรวจล่าสุด
│   └── skills-lock.json               รายการล็อกเวอร์ชันสกิลเสริมทั้งหมด
├── .storage/                          ศูนย์รวมโฟลเดอร์สำรองและเก็บถาวร (ซ่อนจาก Sidebar ด้วย .vscode/settings.json)
│   ├── _archive/                      เอกสารเก่าที่เลิกใช้ (ไม่ลบ)
│   ├── _to_delete/                    ไฟล์ที่ย้ายออกแทนการลบ
│   └── .backups/                      สำรองไฟล์ก่อนแก้ (YYYYMMDD-HHMM/)
├── .vscode/
│   └── settings.json                  ตั้งค่า Visual File Nesting & Hiding ให้ Sidebar ใน Antigravity IDE สะอาดตา
├── projects/                          โฟลเดอร์แยกเก็บโปรเจกต์ย่อย (projects/<project-name>/)
├── .gitignore
├── AGENTS.md                          ทางเข้ากฎหลักของทีมภายใน 8 บทบาท (ชี้ไปยัง .nongton-core/context/ และ .nongton-core/domains/)
├── package.json
└── README.md
```

# 2. DEFAULT DESIGN SYSTEM (สไตล์ดีไซน์เริ่มต้น: เรียบง่ายแต่มีคุณภาพ — โทน Blue & White)
เมื่อสร้างหน้าเว็บไซต์ เว็บแอปพลิเคชัน เอกสาร หรือ UI ทุกประเภทตามคำสั่งของผู้ใช้โดยไม่จำกัดรูปแบบ และผู้ใช้ไม่ได้ระบุโทนสีอื่น ให้ใช้โทน **Blue & White (ขาว-น้ำเงิน)** ที่คุณ `nongton` กำหนดเป็นค่าเริ่มต้น (หรือปรับเปลี่ยนโทนสีและ Design Tokens ได้อิสระตามโจทย์และแบรนด์ของแต่ละงาน โดยต้องตรวจอัตราความต่างสี WCAG 2.2 Level AA เสมอ):
- สีพื้นหลังหลัก (`--bg-page` / `--color-bg`): `#FFFFFF` (สีขาวสะอาดตา)
- สีพื้นหลังการ์ด (`--bg-surface` / `--color-surface`): `#F4F8FD` (ขาวอมฟ้าอ่อนสบายตา) | สีเน้น (`--accent` / `--color-primary`): `#1D4ED8` (น้ำเงินเข้มคมชัด) | โฮเวอร์ (`--accent-hover` / `--color-primary-hover`): `#1E40AF`
- สีข้อความหลัก (`--text-main` / `--color-text`): `#0F172A` | สีข้อความรองและขอบอินพุต (`--text-muted` / `--color-border-control`): `#475569` | เส้นแบ่งตกแต่ง (`--border-subtle`): `#DBEAFE`
- ฟอนต์: `"Inter", "Noto Sans Thai", sans-serif` (กำหนด `line-height: 1.7` สำหรับข้อความภาษาไทย)
- รองรับปุ่มสลับ 2 ภาษา (`TH` / `EN`) ด้วย `data-i18n` หรือไฟล์ `src/i18n/th.json` + `en.json`
- สำหรับงานออกแบบและพัฒนาเว็บไซต์ขนาดใหญ่ ให้โหลดคู่มือฉบับเต็มจาก `.nongton-core/domains/web-design-development.md` (8 เฟสการทำงาน, Vertical Slices, Quality Gates Core Web Vitals + WCAG 2.2, Page Spec, Copy Gate, PR Checklist)
