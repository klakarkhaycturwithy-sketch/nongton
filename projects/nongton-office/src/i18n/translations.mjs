export const TRANSLATIONS = Object.freeze({
  th: {
    appTitle: "Nongton Village",
    subtitle: "หมู่บ้านทีม AI ส่วนตัว",
    missionLabel: "ภารกิจ:",
    missionIdle: "พร้อมรับคำสั่งจาก /st-orchestrator",
    activeTeams: "กำลังทำงาน",
    activeCrew: "ลูกทีม",
    widgetMode: "โหมดวิดเจ็ต",
    fullMode: "โหมดเต็มจอ",
    orgPanelBtn: "ผังทีม (10)",
    commandBtn: "สั่งงานทีม",
    focusActorBtn: "โฟกัสกล้องที่คนนี้",
    orgPanelTitle: "ผังองค์กร (Dynamic Squad)",
    orgAllTeams: "ภาพรวมทุกทีม (เฉพาะทีมทำงาน)",
    orgHeadLabel: "หัวหน้าทีม (Head)",
    orgCrewLabel: "ลูกทีมหน้าบ้าน",
    orgBackendPool: "คลัง AI หลังบ้าน (ไม่จำกัด)",
    orgMappedTo: "แสดงผ่าน",
    orgStandby: "รองาน",
    orgNoRegistry: "ยังไม่พบ agent-registry.json",
    meetTeam: "ดูทีมทั้งหมด",
    demoToggle: "ทดลองทำงาน",
    resetIdle: "พักทั้งหมด",
    labelsShow: "แสดงชื่อ",
    labelsHide: "ซ่อนชื่อ",
    close: "ปิด",
    mascotTag: "มาสคอตประจำหมู่บ้าน",
    hqTitle: "ศูนย์บัญชาการหลัก (HQ)",
    timeAuto: "อัตโนมัติ",
    timePhases: {
      morning: "เช้า",
      day: "กลางวัน",
      sunset: "ยามเย็น",
      night: "กลางคืน"
    },
    states: {
      idle: "รองาน / พักผ่อน",
      working: "กำลังทำงาน",
      reviewing: "ตรวจสอบงาน",
      done: "เสร็จแล้ว",
      blocked: "ติดขัด"
    },
    clickHint: "คลิกตัวละครหรือเปิด 'ผังทีม' เพื่อดู Head + ลูกทีม"
  },
  en: {
    appTitle: "Nongton Village",
    subtitle: "Personal Multi-Agent Village",
    missionLabel: "Mission:",
    missionIdle: "Ready for /st-orchestrator commands",
    activeTeams: "Active",
    activeCrew: "Crew",
    widgetMode: "Widget",
    fullMode: "Full View",
    orgPanelBtn: "Org Teams (10)",
    commandBtn: "Command Team",
    focusActorBtn: "Focus Camera",
    orgPanelTitle: "Organization (Dynamic Squad)",
    orgAllTeams: "All Teams (Active Squads Only)",
    orgHeadLabel: "Team Head",
    orgCrewLabel: "Visible Crew",
    orgBackendPool: "Backend AI Pool (Unlimited)",
    orgMappedTo: "Slot",
    orgStandby: "Standby",
    orgNoRegistry: "agent-registry.json not found",
    meetTeam: "Meet the Team",
    demoToggle: "Run Demo",
    resetIdle: "All Idle",
    labelsShow: "Show Names",
    labelsHide: "Hide Names",
    close: "Close",
    mascotTag: "Village Mascot",
    hqTitle: "Headquarters (HQ)",
    timeAuto: "Auto",
    timePhases: {
      morning: "Morning",
      day: "Day",
      sunset: "Sunset",
      night: "Night"
    },
    states: {
      idle: "Standby / Idle",
      working: "Working",
      reviewing: "Reviewing",
      done: "Done",
      blocked: "Blocked"
    },
    clickHint: "Click any character or open 'Org Teams' to inspect squads"
  }
});

export function getCopy(langCode) {
  return TRANSLATIONS[langCode] || TRANSLATIONS.th;
}
