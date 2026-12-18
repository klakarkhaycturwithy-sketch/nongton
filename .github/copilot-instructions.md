# Nongton Universal Multi-Agent Team (Project-Local Adapter)

Follow all workspace rules in `AGENTS.md` and `.agents/skills/st-orchestrator/SKILL.md`.
When a user invokes `/st-orchestrator`, `$st-orchestrator`, or `st-orchestrator` (or when `.nongton-core/context/ACTIVE_MISSION.md` exists), load the matched Supervisor and Tier-2 Specialists from `.nongton-core/agent-registry.json` and `.nongton-core/domains/`.
