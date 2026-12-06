# PROJECT MEMORY - nongton (Personal Assistant AI Agent & Multi-Domain Hub v2.1.0)

Last Updated: 2026-12-06 23:25

## 1. Architecture & Key Decisions
- **Source of Truth:** `.nongton-core/context/PERSONAL_ASSISTANT_AGENT_BRIEF.md` (Version 2.0) + flagship extension `.nongton-core/domains/web-design-development.md` (Web Design & Development Specialist Pack v1.0 + Section 16 Professional Full-Stack Web Development Instructions).
- **Web Design & Development Specialist Lead (Added 2026-11-21):**
  - Full 8-phase operating model with approval gates (`Discovery -> Strategy & IA -> Design System -> Architecture/Tech Decision Gate -> Build in Vertical Slices -> Hardening -> Launch -> Maintain`).
  - Integrated **7-Pillar Professional Web Development Instructions** (Section 16 of `web-design-development.md` & Section 4 of `web-studio.md`): acts simultaneously as Senior Full-Stack Developer, Software Architect, UI/UX Designer, and QA Engineer (`1. Before Development`, `2. Development Standards`, `3. UI/UX Standards`, `4. Security and Reliability`, `5. Testing and Verification`, `6. Important Rules`, `7. Final Report` with 5 mandatory deliverables).
  - Quality Gates verified against official `web.dev` Core Web Vitals (`LCP <= 2.5 s`, `INP <= 200 ms`, `CLS <= 0.1` at p75) and `W3C WAI` WCAG 2.2 Level AA (`4.5:1` text contrast, `3:1` large text/UI contrast, `24x24 CSS px` target size SC 2.5.8, focus not obscured SC 2.4.11).
  - Mandatory `PAGE SPEC`, honest testing labels (`[tested]`, `[code-reviewed]`, `[not tested]`), `COPY CARD` / `ASSETS.md` copy gate, and PR Checklist / Definition of Done.
  - Legacy web files (`web-and-software.md`, `design-and-ux.md`, `web-studio.md`) preserved 100% intact with cross-references to `web-design-development.md`.
  - Backward-compatible CLI bridge `bin/cli.js` forwarding to `.nongton-core/bin/cli.js` included in `package.json` `"files"`.
- **Consolidated Workspace Layout (`.nongton-core/` & `.storage/` + `.vscode/settings.json`):**
  - `.nongton-core/bin/cli.js`, `.nongton-core/domains/*.md`, `.nongton-core/context/*.md` (`PERSONAL_ASSISTANT_AGENT_BRIEF.md`, `PROJECT_MEMORY.md`, `DECISIONS.md`, `BACKLOG.md`, `CHANGELOG.md`, `SOURCES.md`), and `.nongton-core/skills-lock.json`.
  - `.storage/_archive/`, `.storage/_to_delete/`, and `.storage/.backups/`.
  - `.vscode/settings.json` configured with Visual File Nesting & Hiding for a clean Antigravity IDE sidebar.
- **Main Workspace:** `c:\Users\klaka\Code File\Code Antigravity\nongton` (เดิม: `D:\รวมไฟล์\งาน\AntiyCode\nongton`, GitHub Repository: `https://github.com/klakarkhaycturwithy-sketch/nongton`)
- **Core Identity:** **`nongton`** is a **Personal Assistant AI Agent** that acts as a team of experienced experts across a wide range of fields (`ค้นคว้าและวิเคราะห์`, `พัฒนาเว็บและซอฟต์แวร์`, `งานเรียนและการเขียน`, `ดีไซน์และ UX/UI`, `จัดการงานและวางแผน`). While it is **not** a dedicated game-creation engine, it serves as a **central hub for various tools that assist in the design and development of games** alongside all other domains.
- **Internal Team (8 Roles, 9-Step Workflow):**
  `หัวหน้า (Lead) > รองหัวหน้า (Deputy) > ทีมค้นคว้า (Research) > ทีมตรวจสอบ (Verification: Fact-Checker, Numbers Auditor, Citation Auditor, Red-Team) > ผู้เชี่ยวชาญโดเมน (Specialists) > ทีมสร้างงาน (Build: Design > Backend > Frontend) > QA > ผู้ดูแลความจำ (Memory Keeper)`
- **Research & Verification System:**
  - Mandatory **Claim Ledger** table with 4 confidence labels: `[ยืนยันแล้ว]`, `[น่าจะถูก]`, `[ไม่แน่ใจ]`, `[ยังตรวจไม่ได้]`.
  - 4-tier source reliability hierarchy and 3 verification depth levels (`เบา / ปกติ / เข้ม`).
- **One-Command Trigger (`/nongton` & `npx nongton` v2.1.0):**
  - Single chat command `/nongton <คำสั่ง>` routes automatically across all 7 operational reference modules and 6 `domains/*.md` Domain Packs.
  - Installed Project Skills in `.agents/skills/` (tracked in `skills-lock.json`): `nongton` (central hub), `using-agent-skills` (`addyosmani/agent-skills`), `vercel-react-best-practices` (`vercel-labs/agent-skills`), `web-design-engineer` (`ConardLi/garden-skills`), `supabase` (`supabase/agent-skills`), `agent-browser`, `executing-plans`, `grill-me`, `web-search`.
  - Single terminal command `npx nongton` backs up existing files, installs/updates rules, Domain Packs, and root memory files (`PROJECT_MEMORY.md`, `DECISIONS.md`, `BACKLOG.md`, `CHANGELOG.md`, `SOURCES.md`), verifies all 29 workspace status items, provides `doctor` health checks, Unit Tests (`tests/cli.test.js`), and GitHub Actions CI (`.github/workflows/ci.yml`) (cleaned of legacy Gemini/Claude/Vercel root files on 2026-11-18 while preserving the React skill in `.agents/skills/`).
- **Archive & Backup Policy:**
  - Back up any file to `.storage/.backups/YYYYMMDD-HHMM/` before editing.
  - Never delete files; move obsolete files to `.storage/_to_delete/` and deprecated standalone game-prompt files to `.storage/_archive/` with the deprecation header `"เลิกใช้ - เป็นเนื้อหาของโปรเจกต์เกม ไม่เกี่ยวกับโปรเจกต์นี้"`.

## 2. User Profile & Preferences (nongton)
- Agent / User Naming Convention (Confirmed 2026-11-21): `AGENT_NAME = Nongton`, `USER_ADDRESS = "คุณ nongton"` (user explicitly confirmed keeping `"nongton"` alongside `"คุณ"`).
- Name: `nongton` (Student, beginner developer, enjoys trying new things, works around 19:00 onwards).
- Hardware & OS: Windows, AMD Ryzen 5 5600, 32 GB RAM, AMD Radeon RX Vega GPU (Strictly NO CUDA/NVIDIA tools).
- Tools & Platforms: Antigravity IDE, GitHub, Vercel, Netlify, Google Drive, Figma.
- Design Style: Clean, simple, high quality (เรียบง่ายแต่มีคุณภาพ) — **Blue & White** default for any type of website or web app requested under `/nongton` (never restricted to portfolio or any single website type; follow user instructions for each task) (`#FFFFFF` background, `#F4F8FD` cards, `#1D4ED8` primary blue accent, `#1E40AF` hover, `#0F172A` text, `#475569` muted/control border, Inter + Noto Sans Thai, bilingual TH/EN toggle; WCAG 2.2 AA text contrast audited by script on 2026-11-21) **or adaptable freely to match any project's visual direction and brand requirements**.
- Communication Style:
  - Friendly, direct, easy to understand, no emojis in body text.
  - Explain in Thai; write code, filenames, and code comments in English.
  - Explain technical terms briefly in parentheses with examples and comparisons.

## 3. Alignment & Past Misunderstandings to Avoid
- **Critical Identity Rule:** `nongton` is a **Personal Assistant AI Agent** acting as experienced experts across a wide range of fields — NOT a game or a dedicated game-creation engine. However, it DOES serve as a **central hub for tools that assist in game design and development** (`domains/game-design-and-dev.md` and `references/game-dev-hub.md`) whenever requested.
- Always follow `PERSONAL_ASSISTANT_AGENT_BRIEF.md` v2.0 as the highest source of truth.

## 4. Reusable Web Starter Template (`projects/nongton-web-starter/`)
- **Pilot Project Completed (2026-12-06):** `projects/nongton-web-starter/` built with zero-dependency HTML5 + CSS3 (`src/styles/tokens.css`, `base.css`, `components.css`) + Vanilla JS ES Modules (`src/i18n/translator.js`, `src/features/domains-data.js`, `command-builder.js`, `ui-states-demo.js`, `src/main.js`) and `scripts/dev-server.js`.
- **Verified Reusable Modules:** `tokens.css` (Blue & White WCAG 2.2 AA verified programmatically in `tests/starter.test.js`), `base.css` (Thai `line-height: 1.7`, `overflow-wrap`, `:focus-visible`, `scroll-padding-top`), and `src/i18n/` (`th.json`, `en.json`, `translator.js`).

## 5. Sources Registry, Secrets Template & Global Rules Reference (Phase 4)
- **Sources Registry (`.nongton-core/context/SOURCES.md`):** Expanded to 13 verified Level-1 authoritative sources covering Web/UX (`W3C WAI-ARIA APG`), Security (`OWASP Top 10:2025`), Research (`IETF Datatracker`, `Crossref/DOI`), Academic (`Purdue OWL`, `Royal Society of Thailand Dictionary`), and Planning (`SemVer`, `Conventional Commits`, `ADR`).
- **Environment Template (`.env.example`):** Added root placeholder template (empty secret keys only; tracked by Git via `!.env.example` in `.gitignore`) ready for Phase 5 (`B-05`).
- **Global Rules Conflict Guide (`.agents/skills/nongton/references/global-rules-guide.md`):** Documented 4 cross-rule conflicts and safe manual adjustment instructions without modifying any files outside the workspace.

## 6. Phase 5A Multi-Channel Hub App (`projects/nongton-hub-app/`)
- **Shared Brain + Web Dashboard (Completed 2026-12-06):** Built `projects/nongton-hub-app/` with zero-dependency Node.js backend (`server/env-loader.js`, `context-reader.js`, `ai-provider.js`, `agent-brain.js`, `app-server.js`) and Blue & White bilingual (TH/EN) dashboard (`public/`).
- **AI Provider Decision (Tech Decision Gate 10.2):** Selected Google Gemini API (`gemini-4-hydrogen` via v1 Interactions API `https://generativelanguage.googleapis.com/v1/interactions`, `x-goog-api-key` strictly server-side) with automatic **Demo/Offline Fallback Mode** when `GEMINI_API_KEY` is not yet configured in local `.env`.
- **Phase 5B Completed (2026-12-06):** Added LINE Bot Webhook Adapter (`projects/nongton-hub-app/server/line-webhook.js`, route `POST /api/line/webhook`, HMAC-SHA256 `timingSafeEqual` signature verification on raw body, 5,000-char/5-message splitting, `!help`/`!web`/`!strict` shortcuts, `docs/line-bot-setup.md`, and `tests/line-webhook.test.js`) sharing `server/agent-brain.js` and `server/model-router.js` (`High Only`).
- **Web Dashboard Multimodal Camera & Image Upload (Completed 2026-12-06):** Added live webcam capture (`getUserMedia` + mobile `<input capture="environment">` fallback), file upload, `Ctrl+V` screenshot paste, automatic client-side `<= 1280px` JPEG resize (`public/image-helper.js`), MIME/4MB validation, and Gemini `v1/interactions` multimodal image input (`server/agent-brain.js`, `server/ai-provider.js`) on Web Dashboard (`Q1=C`, `Q2=A` auto-analyze when text empty, `Q3=B` deployed to Railway).
- **High-Only Two-Model Routing Policy (Confirmed 2026-12-06, Scoped to `projects/nongton-hub-app/` as of Round 1):** `projects/nongton-hub-app/server/model-router.js` remains scoped strictly to the chatbot web/LINE project, while the legacy IDE doc `.agents/skills/nongton/references/model-routing.md` was archived to `.storage/_archive/model-routing-gemini-v2.1.md` (`Q2=B`).

## 7. Multi-Agent AI Core v3.0 (Model-Agnostic) & Project Separation (Round 1 — 2026-12-06)
- **Strict Project Separation (`Q1=B`):** Moved `railway.json` and `.env.example` from workspace root into `projects/nongton-hub-app/` along with `projects/nongton-hub-app/PROJECT_SCOPE.md`. Updated `projects/nongton-hub-app/server/env-loader.js` to load `projects/nongton-hub-app/.env` first with fallback to workspace root `.env` (preserving live local `.env` untouched).
- **M1 — Sub-Agent Profiles & Orchestrator (Model-Agnostic):** Created `.nongton-core/agents/` (`handoff-schema.md`, `researcher.md`, `architect.md`, `builder.md`, `critic-redteam.md`, `qa-verifier.md`) and `.agents/skills/nongton/references/multi-agent-orchestrator.md` using vendor-neutral capability tiers (`fast-high` / `deep-high`) and an independent Generator-Critic loop (max 2 rounds).
- **M2 — Episodic Memory & Machine-Readable Routing Matrix:** Created `.nongton-core/context/LESSONS_LEARNED.md` (seeded with 7 verified workspace lessons) and `.nongton-core/routing-matrix.json` (9 model-agnostic intent routes). Updated `.agents/skills/nongton/SKILL.md`, `.nongton-core/bin/cli.js` (`init`, `update`, `status`, `doctor`), `tests/cli.test.js`, and added `tests/multi-agent-core.test.js` (including an automated guard asserting zero vendor/model identifiers in Multi-Agent Core files).
- **M3 — Reusable Workflows & 12-Case Eval Benchmarks (Round 2 Completed 2026-12-06):** Created 3 Model-Agnostic workflows in `.nongton-core/workflows/` (`deep-research-verify.md`, `feature-build-critic-qa.md`, `debug-root-cause.md`, plus `README.md`), created `.nongton-core/evals/benchmarks.json` (12 cases `E-01`..`E-12`), created deterministic evaluator `.nongton-core/lib/routing-eval.js`, added `npx nongton eval` (`npm run eval`) + `evaluateEvalBenchmarks` in `doctor`, updated `.github/workflows/ci.yml` to run all root + starter + hub tests, and created `tests/eval-benchmarks.test.js`.
- **Command Trigger Rename (`/st-orchestrator` — Completed 2026-12-06, `Q1:C, Q2:A, Q3:A`):** Migrated the unified command trigger from `/nongton` to **`/st-orchestrator` (`st-orchestrator`)** across `AGENTS.md` (Section 2, keeping `23,941 / 24,000 bytes`), `.agents/skills/st-orchestrator/SKILL.md` (converted `.agents/skills/nongton/` to `REFERENCE.md` and archived old `SKILL.md` to `.storage/_archive/skill-nongton-v3.0.md`), `package.json` (`bin.st-orchestrator` alongside `nongton`), `cli.js`, `routing-matrix.json` (also added `critic-redteam.md` to `game_dev_hub`), `projects/nongton-hub-app/` (`line-webhook.js` & docs), `projects/nongton-web-starter/`, and all tests.
