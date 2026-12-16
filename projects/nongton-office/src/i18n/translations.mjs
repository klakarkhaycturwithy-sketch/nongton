export const TRANSLATIONS = Object.freeze({
  th: {
    appTitle: "Nongton Office",
    subtitle: "ออฟฟิศทีม AI ส่วนตัว",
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
    mascotTag: "มาสคอตประจำออฟฟิศ",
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
    appTitle: "Nongton Office",
    subtitle: "Personal Multi-Agent Studio",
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
    mascotTag: "Office Mascot",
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
