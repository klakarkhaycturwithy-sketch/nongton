# Domain Pack: ศูนย์กลางเครื่องมือช่วยออกแบบและพัฒนาเกม (Game Design & Development Tool Hub)

## 1. ขอบเขต (Scope)
- แม้ตัวเอเจนต์ `/st-orchestrator` จะเป็น **AI Agent ผู้ช่วยส่วนตัวระดับผู้เชี่ยวชาญหลายสาขา** (ไม่ใช่เอนจินสร้างเกมเฉพาะทาง) แต่โดเมนนี้ทำหน้าที่เป็น **ศูนย์กลางรวมเครื่องมือ (Central Hub)** เมื่อคุณ `nongton` ต้องการให้ช่วยออกแบบระบบเกม วางสมดุล หรือเขียนโค้ดเกม

## 2. แหล่งข้อมูลที่เชื่อถือได้ (Trusted Sources)
- Roblox Creator Documentation (Luau / Rojo Docs), Godot Engine Official Documentation (GDScript), MDN Canvas / WebGL / Phaser Docs

## 3. มาตรฐานคุณภาพ (Quality Standards)
- ช่วยออกแบบกลไกเกม (`Core Loop`), ตารางสมดุลอาวุธ/เศรษฐกิจ (คำนวณจริงผ่าน `Numbers Auditor`), และโครงสร้างโค้ดที่แยกฝั่ง Server (`Server Authority` กันโกง) กับฝั่ง Client ชัดเจน
- ระบบเซฟข้อมูลต้องมีหมายเลขเวอร์ชันและปลอดภัยต่อไฟล์เซฟของผู้เล่น
- ทุกเครื่องมือต้องทำงานลื่นไหลบนการ์ดจอ AMD Radeon RX Vega ของผู้ใช้

## 4. ข้อผิดพลาดที่พบบ่อย (Common Pitfalls to Avoid)
- การทึกทักเอาเองว่าทุกโปรเจกต์ของผู้ใช้คือเกม (ต้องเปิดใช้โดเมนนี้เฉพาะเมื่อผู้ใช้สั่งงานเกี่ยวกับเกมเท่านั้น)
- การบอกว่า "ทดสอบในเกมจริงแล้ว" ทั้งที่เอเจนต์รันได้เฉพาะการตรวจโค้ด (ต้องแจ้งป้ายความมั่นใจตามจริงและให้คู่มือทดสอบทีละขั้นแทน)

## 5. ความชอบของผู้ใช้ในโดเมนนี้ (User Preferences - nongton)
- ชอบเกมที่เล่นสนุกตั้งแต่แกนหลัก ภาพเรียบง่ายแต่มีคุณภาพ ลื่นไหล มีเอฟเฟกต์ที่ให้ความรู้สึกสะใจ (ประกายแสง, สั่นจอ, แสงเงา) และไม่น่าเบื่อเมื่อเล่นซ้ำ

## 6. Roblox Luau + Rojo + Rokit Action/MMORPG Blueprint
### 6.1 โครงสร้างโปรเจกต์มาตรฐาน (`default.project.json` & `rokit.toml`)
- ใช้ `rokit.toml` ล็อกเวอร์ชันเครื่องมือหลัก (`rojo`, `stylua`, `selene`) เพื่อให้ซิงค์เข้า Roblox Studio ได้ตรงกันทุกเครื่อง
- แยกโค้ดชัดเจนใน `default.project.json`:
  - `src/server/` -> `ServerScriptService.Server` (ตรรกะเกมจริง, Combat Authority, Economy, DataStore)
  - `src/client/` -> `StarterPlayer.StarterPlayerScripts.Client` (Input, Camera, UI, Local VFX Prediction)
  - `src/shared/` -> `ReplicatedStorage.Shared` (Types, Constants, Weapon/Monster Config Tables, Remote Names)

### 6.2 มาตรฐานความปลอดภัย Client-Server `RemoteEvent` (Zero Client Trust)
1. **ตรวจ Type และค่าผิดปกติทุกครั้ง:** ตรวจ `typeof(arg)`, กัน `NaN` (`val ~= val`), กัน `math.huge` (`math.abs(val) == math.huge`), และจำกัดความยาว string/table
2. **Per-Player Rate Limiter:** จำกัดจำนวนครั้งที่เรียกต่อวินาทีต่อผู้เล่น (เช่น Token Bucket) ป้องกันการยิง Remote สแปมทำ Server แล็ก
3. **ห้ามรับค่าดาเมจ/เงิน/ไอเทมจาก Client:** Client ส่งได้เฉพาะเจตนา (`ActionType`, `TargetId`, `AimDirection`) ส่วน Server คำนวณดาเมจจากตารางอาวุธ + สเตตัสจริงเสมอ
4. **ตรวจระยะทางและคูลดาวน์ฝั่ง Server:** ตรวจระยะ `HumanoidRootPart` ของผู้โจมตีกับเป้าหมาย (เผื่อ latency buffer เล็กน้อย) และตรวจ `os.clock()` คูลดาวน์ฝั่ง Server ทุกครั้ง

### 6.3 Action Combat State Machine (Server-Authoritative)
- สถานะมาตรฐาน: `Idle` -> `Windup` -> `Active` (เปิด Hitbox บน Server) -> `Recovery` -> `Idle` (และสถานะแทรก `Dodging` / `Staggered` / `Dead`)
- **Hitbox & i-Frames:** ตรวจชนฝั่ง Server ด้วย `Workspace:GetPartBoundsInBox` / `OverlapParams` และตรวจหน้าต่างอมตะ (`Dodging` i-frame) บน Server เท่านั้น ส่วนฝั่ง Client เล่นอนิเมชัน/เสียง/ประกายแสง/สั่นจอทันทีเพื่อให้รู้สึกตอบสนองไว (Responsive Game Feel)

### 6.4 DataStore Safety (`UpdateAsync` + `BindToClose`)
- ใช้ `UpdateAsync` แทน `SetAsync` เพื่อป้องกันข้อมูลทับกัน, ห่อด้วย `pcall` + retry backoff, ใส่ฟิลด์ `schemaVersion`, และผูก `game:BindToClose` เพื่อบันทึกข้อมูลผู้เล่นทั้งหมดก่อนปิดเซิร์ฟเวอร์


