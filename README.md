# เว็บไซต์มหาวิทยาลัยราชภัฏพระนคร (pnru-web)

เว็บไซต์ www.pnru.ac.th รุ่นใหม่ ทั้งหน้าเว็บและหลังบ้าน `/admin` **อยู่ระหว่างทดสอบ**

- เว็บตัวอย่าง (ไฟล์นิ่ง ไม่มีหลังบ้าน): https://sutheemonsmit1999.github.io/pnru-web/
- ใช้ Astro + Node.js, MySQL 9.7, Tailwind CSS, GSAP · ภาษาไทยและอังกฤษ

## เริ่มใช้งานในเครื่อง

ต้องมี Node.js 22.23 ขึ้นไป และ MySQL

```powershell
npm install
copy .env.example .env      # แล้วใส่ค่าของเครื่องนี้
npm run db:migrate          # สร้างตาราง
npm run db:seed             # ข่าวตัวอย่าง (เฉพาะเครื่องที่ไม่มีข้อมูลจริง)
npm run create-admin -- <ชื่อผู้ใช้> "<ชื่อ>" admin
npm run dev                 # http://localhost:4321
```

## คำสั่งที่ใช้บ่อย

| คำสั่ง                  | ทำอะไร                              |
| --------------------- | ----------------------------------- |
| `npm run dev`         | เปิดเว็บสำหรับพัฒนา                     |
| `npm run lint`        | ตรวจโค้ด                             |
| `npm run build`       | build เว็บเต็มรูปแบบ (Node.js + MySQL) |
| `npm run build:pages` | build แบบไฟล์นิ่งสำหรับ GitHub Pages    |
| `npm run db:migrate`  | สร้างตารางที่ยังไม่มี รันซ้ำได้ ไม่ลบข้อมูล     |

## เอกสาร

- `HANDOFF.md` สถานะงาน ค่าตั้งของแต่ละเครื่อง และขั้นตอนขึ้น/อัปเดต server
- `CLAUDE.md` กฎของโปรเจกต์ โครงสร้างโฟลเดอร์ และรูปแบบโค้ด
- `docs/db-design.md` โครงสร้างฐานข้อมูล · `docs/decisions.md` ที่มาของการตัดสินใจ

`.env`, ข้อมูลใน MySQL และไฟล์อัปโหลดไม่อยู่ใน Git แต่ละเครื่องต้องมีของตัวเอง
