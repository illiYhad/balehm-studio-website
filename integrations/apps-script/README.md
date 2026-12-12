# ฟอร์มขอใบเสนอราคา → Google Sheet (K-BTS-SPLIT.1)

ฟอร์มบน balehmstudio.com ส่งข้อมูลไปที่ Apps Script ตัวนี้ · สคริปต์เขียนแถวลงชีต "BTS Inquiries" แล้วส่งอีเมลแจ้งเจ้าของชีต · ไม่มีค่าใช้จ่าย
ยังไม่ตั้งค่า = ฟอร์มบนเว็บขึ้นข้อความให้ทัก LINE แทน (ไม่พัง)

## พี่หยัดทำเอง (ประมาณ 10 นาที)

### ก. สร้างชีต
① เปิด https://sheets.google.com ด้วยบัญชีที่จะรับอีเมลแจ้ง → **Blank spreadsheet (สเปรดชีตเปล่า)**
② ตั้งชื่อไฟล์มุมซ้ายบนเป็น `BTS Inquiries`
③ ดับเบิลคลิกชื่อแท็บล่างซ้าย (`Sheet1`) เปลี่ยนเป็น `inquiries` (ตัวเล็กทั้งหมด) · หัวตารางไม่ต้องพิมพ์ สคริปต์สร้างให้ตอนมีฟอร์มแรก

### ข. วางโค้ด
④ เมนู **Extensions (ส่วนขยาย) → Apps Script**
⑤ ลบโค้ดเดิมในไฟล์ `Code.gs` ให้หมด → เปิดไฟล์ `integrations/apps-script/inquiry-webhook.gs` ใน repo นี้ → คัดลอกทั้งไฟล์มาวาง → กดไอคอนแผ่นดิสก์ **Save project (บันทึกโปรเจกต์)**

### ค. ตั้งรหัสลับ
⑥ สร้างรหัสสุ่มยาว 64 ตัว: เปิด PowerShell แล้ววางคำสั่งนี้ กด Enter (ได้ตัวอักษร 0–9 a–f 64 ตัว)
```
[guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N')
```
⑦ ใน Apps Script กดรูปเฟือง **Project Settings (การตั้งค่าโปรเจกต์)** แถบซ้าย → เลื่อนลงถึง **Script Properties (พร็อพเพอร์ตีของสคริปต์)** → **Add script property (เพิ่มพร็อพเพอร์ตีของสคริปต์)**
   - Property (พร็อพเพอร์ตี): `INQUIRY_SECRET`
   - Value (ค่า): รหัสจากข้อ ⑥
   - กด **Save script properties (บันทึกพร็อพเพอร์ตีของสคริปต์)**
   - เก็บรหัสนี้ไว้ใช้ข้อ ⑫ · ห้ามส่งในแชท/Slack

### ง. Deploy
⑧ ปุ่มสีน้ำเงินขวาบน **Deploy (ทำให้ใช้งานได้) → New deployment (การทำให้ใช้งานได้รายการใหม่)**
⑨ กดเฟืองข้าง **Select type (เลือกประเภท)** → **Web app (เว็บแอป)**
   - Description (คำอธิบาย): `BTS inquiry`
   - Execute as (เรียกใช้ในฐานะ): **Me (ฉัน)**
   - Who has access (ผู้มีสิทธิ์เข้าถึง): **Anyone (ทุกคน)**
   - กด **Deploy (ทำให้ใช้งานได้)**
⑩ Google ขอสิทธิ์ → **Authorize access (ให้สิทธิ์เข้าถึง)** → เลือกบัญชี → ถ้าขึ้น "Google hasn't verified this app" กด **Advanced (ขั้นสูง) → Go to … (unsafe) (ไปที่ … (ไม่ปลอดภัย))** → **Allow (อนุญาต)** (เป็นสคริปต์ของพี่หยัดเอง)
⑪ คัดลอก **Web app URL** (ขึ้นต้น `https://script.google.com/macros/s/` ลงท้าย `/exec`)

### จ. ใส่ใน Vercel
⑫ เปิด https://vercel.com → project **balehm-studio-website** → **Settings (ตั้งค่า) → Environment Variables (ตัวแปรสภาพแวดล้อม)** เพิ่ม 2 ตัว ติ๊กทั้ง **Production** และ **Preview**:
   - `INQUIRY_WEBHOOK_URL` = URL จากข้อ ⑪
   - `INQUIRY_WEBHOOK_SECRET` = รหัสจากข้อ ⑥ (ตัวเดียวกับ Script Property)
   - กด **Save (บันทึก)**
⑬ แท็บ **Deployments (การดีพลอย)** → จุดสามจุดของรายการล่าสุด → **Redeploy (ดีพลอยใหม่)**
⑭ เปิดเว็บ กรอกฟอร์มทดสอบ 1 ครั้ง → ต้องมีแถวใหม่ในแท็บ `inquiries` + อีเมลแจ้ง

## ถ้าแก้โค้ดสคริปต์ภายหลัง
① เปิดชีต `BTS Inquiries` → **Extensions (ส่วนขยาย) → Apps Script**
② ลบโค้ดเดิมใน `Code.gs` → วางโค้ดใหม่จาก `inquiry-webhook.gs` ทับ → **Save project (บันทึกโปรเจกต์)**
③ **Deploy (ทำให้ใช้งานได้) → Manage deployments (จัดการการทำให้ใช้งานได้)** → ดินสอ → Version (เวอร์ชัน): **New version (เวอร์ชันใหม่)** → **Deploy (ทำให้ใช้งานได้)**

URL เดิมใช้ต่อได้ ไม่ต้องแก้ Vercel

## เปลี่ยนรหัสลับ
แก้ค่า `INQUIRY_SECRET` ใน Script Properties และ `INQUIRY_WEBHOOK_SECRET` ใน Vercel ให้ตรงกัน → Redeploy บน Vercel · ไม่ตรงกัน = ฟอร์มขึ้นให้ทัก LINE และไม่บันทึกแถว

## เช็กปัญหา
- ฟอร์มขึ้น "ทัก LINE" ทุกครั้ง → env 2 ตัวใน Vercel ยังไม่ครบ / ยังไม่ Redeploy / รหัสไม่ตรง / Who has access ไม่ใช่ Anyone
- มีแถวแต่ไม่มีอีเมล → โควต้าอีเมลรายวันของ Apps Script เต็ม (แถวยังบันทึกตามปกติ) · ดู **Executions (การดำเนินการ)** ใน Apps Script
- ข้อความที่ขึ้นต้นด้วย `=` `+` `-` `@` จะมี `'` นำหน้าในชีต (กันสูตร) เป็นเรื่องปกติ
