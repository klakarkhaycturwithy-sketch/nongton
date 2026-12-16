# Nongton Office — Desktop Pixel AI Team Studio

แอป Desktop (Electron) แสดงออฟฟิศพิกเซลอาร์ต isometric ของทีม Multi-Agent ทั้ง 10 ตัวละคร (หัวหน้าออฟฟิศ 1 + หัวหน้าทีม 8 + มาสคอตคอร์กี้ "ถั่วงอก") ที่เชื่อมต่อสถานะการทำงานจริงจาก `/st-orchestrator` ผ่าน `.nongton-core/context/office-status.json`

## วิธีเปิดใช้งาน
- ดับเบิลคลิกไอคอน **Nongton Office** บน Desktop
- หรือรันผ่าน PowerShell: `npm --prefix "projects/nongton-office" start`

## คำสั่งอัปเดตสถานะทีมแบบสด
```powershell
node projects/nongton-office/scripts/set-status.js --team web-lead --state working --task "Building UI slice" --mission "My Sprint"
node projects/nongton-office/scripts/set-status.js --demo
node projects/nongton-office/scripts/set-status.js --reset
```

## ปรับแต่งชื่อหรือสีเสื้อของทีม
แก้ไขไฟล์ `config/team-roster.json` แล้วเปิดแอปใหม่ได้ทันที

## ทดสอบอัตโนมัติ
```powershell
npm --prefix "projects/nongton-office" test
```
