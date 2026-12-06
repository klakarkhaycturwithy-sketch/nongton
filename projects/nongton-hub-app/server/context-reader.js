import fs from "node:fs";
import path from "node:path";

export const DOMAIN_DEFINITIONS = [
  {
    id: "web-design-development",
    fileName: "web-design-development.md",
    titleTh: "ออกแบบและพัฒนาเว็บไซต์ขนาดใหญ่",
    titleEn: "Web Design & Development Lead"
  },
  {
    id: "research-and-analysis",
    fileName: "research-and-analysis.md",
    titleTh: "ค้นคว้าและวิเคราะห์เชิงลึก",
    titleEn: "Research & Analysis"
  },
  {
    id: "web-and-software",
    fileName: "web-and-software.md",
    titleTh: "พัฒนาเว็บและซอฟต์แวร์ทั่วไป",
    titleEn: "Web & Software Engineering"
  },
  {
    id: "academic-and-writing",
    fileName: "academic-and-writing.md",
    titleTh: "งานเรียน การสรุป และการเขียน",
    titleEn: "Academic & Writing"
  },
  {
    id: "design-and-ux",
    fileName: "design-and-ux.md",
    titleTh: "ดีไซน์และประสบการณ์ผู้ใช้ (UX/UI)",
    titleEn: "Design & UX/UI"
  },
  {
    id: "planning-and-management",
    fileName: "planning-and-management.md",
    titleTh: "การวางแผนและจัดการงาน",
    titleEn: "Planning & Management"
  },
  {
    id: "game-design-and-dev",
    fileName: "game-design-and-dev.md",
    titleTh: "ศูนย์กลางเครื่องมือออกแบบและพัฒนาเกม",
    titleEn: "Game Design & Dev Tool Hub"
  }
];

const CONTEXT_FILES = [
  "PROJECT_MEMORY.md",
  "DECISIONS.md",
  "BACKLOG.md",
  "CHANGELOG.md",
  "SOURCES.md"
];

export function readDomainExcerpt(workspaceRoot, domainId, maxChars = 1200) {
  const matchedDomain =
    DOMAIN_DEFINITIONS.find((entry) => entry.id === domainId) || DOMAIN_DEFINITIONS[0];
  const domainPath = path.join(workspaceRoot, ".nongton-core", "domains", matchedDomain.fileName);
  if (!fs.existsSync(domainPath)) {
    return {
      domain: matchedDomain,
      excerpt: ""
    };
  }
  const rawMarkdown = fs.readFileSync(domainPath, "utf8");
  return {
    domain: matchedDomain,
    excerpt: rawMarkdown.slice(0, maxChars).trim()
  };
}

export function readContextOverview(workspaceRoot) {
  const contextDir = path.join(workspaceRoot, ".nongton-core", "context");
  const contextFiles = CONTEXT_FILES.map((fileName) => {
    const fullPath = path.join(contextDir, fileName);
    const existsFlag = fs.existsSync(fullPath);
    const byteSize = existsFlag ? fs.statSync(fullPath).size : 0;
    return {
      name: fileName,
      exists: existsFlag,
      bytes: byteSize
    };
  });

  const agentsPath = path.join(workspaceRoot, "AGENTS.md");
  const agentsBytes = fs.existsSync(agentsPath) ? fs.statSync(agentsPath).size : 0;

  return {
    agentsBytes,
    agentsLimit: 24000,
    domainCount: DOMAIN_DEFINITIONS.length,
    domains: DOMAIN_DEFINITIONS,
    contextFiles
  };
}
