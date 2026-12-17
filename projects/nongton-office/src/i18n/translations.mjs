export const TRANSLATIONS = Object.freeze({
  th: {
    appTitle: "Nongton Village",
    subtitle: "หมู่บ้านทีม AI ส่วนตัว",
    missionLabel: "ภารกิจ:",
    missionIdle: "พร้อมรับคำสั่งจาก /st-orchestrator",
    activeTeams: "กำลังทำงาน",
    widgetMode: "โหมดวิดเจ็ต",
    fullMode: "โหมดเต็มจอ",
    meetTeam: "ดูทีมทั้งหมด",
    demoToggle: "ทดลองทำงาน",
    resetIdle: "พักทั้งหมด",
    labelsShow: "แสดงชื่อ",
    labelsHide: "ซ่อนชื่อ",
    close: "ปิด",
    mascotTag: "มาสคอตประจำหมู่บ้าน",
    timeAuto: "อัตโนมัติ",
    timePhases: {
      morning: "เช้า",
      day: "กลางวัน",
      sunset: "ยามเย็น",
      night: "กลางคืน"
    },
    states: {
      idle: "พักผ่อน",
      working: "กำลังทำงาน",
      reviewing: "ตรวจสอบงาน",
      done: "เสร็จแล้ว",
      blocked: "ติดขัด"
    },
    clickHint: "คลิกตัวละครเพื่อดูรายละเอียด"
  },
  en: {
    appTitle: "Nongton Village",
    subtitle: "Personal Multi-Agent Village",
    missionLabel: "Mission:",
    missionIdle: "Ready for /st-orchestrator commands",
    activeTeams: "Active",
    widgetMode: "Widget",
    fullMode: "Full View",
    meetTeam: "Meet the Team",
    demoToggle: "Run Demo",
    resetIdle: "All Idle",
    labelsShow: "Show Names",
    labelsHide: "Hide Names",
    close: "Close",
    mascotTag: "Village Mascot",
    timeAuto: "Auto",
    timePhases: {
      morning: "Morning",
      day: "Day",
      sunset: "Sunset",
      night: "Night"
    },
    states: {
      idle: "Idle",
      working: "Working",
      reviewing: "Reviewing",
      done: "Done",
      blocked: "Blocked"
    },
    clickHint: "Click any character to inspect"
  }
});

export function getCopy(langCode) {
  return TRANSLATIONS[langCode] || TRANSLATIONS.th;
}
