# เว็บไซต์ มหาวิทยาลัยราชภัฏพระนคร (pnru-web)

Astro + Tailwind CSS + GSAP + Lenis (เลื่อนนุ่ม) · API ในตัว Astro (Node adapter) · MySQL 8 ผ่าน `mysql2`

## เริ่มใช้งานบนเครื่อง

```powershell
npm install
copy .env.example .env      # แล้วใส่รหัสผ่าน MySQL ของเครื่องนี้ใน DB_PASSWORD
npm run db:init             # สร้างฐานข้อมูล pnru ตาราง และข่าวตัวอย่าง
npm run dev                 # เปิด http://localhost:4321
```

ยังไม่ได้ติดตั้ง MySQL ก็รันเว็บได้ ฉากข่าวและหน้าข่าวจะใช้ข่าวสำรองจาก `src/data/news-fallback.js` แทน (ข้ามคำสั่ง `db:init` ไปได้)

## ฐานข้อมูล (MySQL)

### ติดตั้ง MySQL (ทำครั้งเดียวต่อเครื่อง ทั้งเครื่องที่ทำงานและเครื่องบ้าน)

1. ดาวน์โหลด **MySQL Installer for Windows** จาก https://dev.mysql.com/downloads/installer/ แล้วเลือกติดตั้ง **MySQL Server 8** กับ **MySQL Workbench** (ไว้เปิดดูข้อมูลในตาราง)
2. ตอนติดตั้งจะให้ตั้งรหัสผ่าน `root` จดไว้ แล้วใส่ใน `DB_PASSWORD` ของไฟล์ `.env`
3. ให้ MySQL เปิดเองตอนเปิดเครื่อง (ค่าเริ่มต้นของตัวติดตั้งเป็นแบบนี้อยู่แล้ว)

### ข้อมูลอะไรอยู่ที่ไหน

| อะไร | อยู่ที่ | ขึ้น Git ไหม |
|---|---|---|
| โครงสร้างตาราง | `database/migrations/001_initial.sql`, `002_...sql` | ขึ้น |
| ข่าวตัวอย่างไว้พัฒนา | `database/seed.sql` | ขึ้น |
| รหัสผ่าน MySQL ของแต่ละเครื่อง | `.env` | ไม่ขึ้น |
| ข้อมูลจริง (ข่าวจริง แอดมิน ยอดผู้เข้าชม) | MySQL บนเซิร์ฟเวอร์ของมหาวิทยาลัย | ไม่ขึ้น |

### สลับเครื่องทำงาน (ที่ทำงาน ↔ บ้าน)

```powershell
git pull
npm install          # เผื่อมีแพ็กเกจใหม่
npm run db:init      # อัปเดตตารางและข่าวตัวอย่างให้ตรงกับอีกเครื่อง
```

ไม่ต้องคัดลอกไฟล์ฐานข้อมูลไปมา แต่ละเครื่องมี MySQL ของตัวเอง และได้โครงสร้างกับข่าวตัวอย่างชุดเดียวกันจาก Git

### แก้โครงสร้างตาราง

ห้ามแก้ไฟล์ migration ที่รันไปแล้ว ให้สร้างไฟล์ใหม่เลขถัดไปใน `database/migrations/` เช่น `002_add_news_views.sql` แล้ว `npm run db:migrate` จากนั้น commit อีกเครื่อง pull แล้วรันคำสั่งเดียวกัน ตาราง `schema_migrations` จดไว้ว่าเครื่องนี้รันไฟล์ไหนไปแล้ว จึงรันซ้ำได้ ไม่ลบข้อมูลเดิม

### แอดมินและการสำรองข้อมูล

- สร้างแอดมิน: `npm run create-admin -- admin "ผู้ดูแลระบบ"` แล้วพิมพ์รหัสผ่านเมื่อระบบถาม
- สำรองข้อมูล: `mysqldump -u root -p pnru > pnru-backup.sql` (ไฟล์สำรองห้ามขึ้น Git)
- เริ่มใหม่หมดในเครื่องพัฒนา: ลบฐานข้อมูล `pnru` ใน MySQL Workbench แล้ว `npm run db:init`

## คำสั่ง

| คำสั่ง | ทำอะไร |
|---|---|
| `npm run db:init` | `db:migrate` แล้วต่อด้วย `db:seed` (ใช้ตอนสลับเครื่องหรือเริ่มครั้งแรก) |
| `npm run db:migrate` | สร้างฐานข้อมูลและอัปเดตตารางจาก `database/migrations/` |
| `npm run db:seed` | ใส่ข่าวตัวอย่างจาก `database/seed.sql` (ไม่ทับข้อมูลเดิม) |
| `npm run dev` | รันเว็บสำหรับพัฒนา (แก้ไฟล์แล้วหน้าเว็บรีโหลดเอง) |
| `npm run build` | build สำหรับใช้งานจริง ลงโฟลเดอร์ `dist/` |
| `npm start` | รันตัวที่ build แล้ว (บนเซิร์ฟเวอร์ใช้ PM2 รันคำสั่งนี้) |
| `npm run lint` | ตรวจโค้ดด้วย ESLint |
| `npm run format` | จัดรูปแบบโค้ดด้วย Prettier |

## โครงสร้าง

```
src/
├─ layouts/Layout.astro        โครงหลักทุกหน้า (head, header, ค้นหา, คุกกี้)
├─ components/
│  ├─ Header.astro             เมนู เมนูมือถือ จุดบอกฉาก
│  ├─ SearchPalette.astro      ช่องค้นหา (กด / ได้ทุกที่)
│  ├─ CookieBar.astro          แถบคุกกี้ PDPA
│  ├─ PageHead.astro           แถบหัวสีเข้มของทุกหน้าที่ไม่ใช่หน้าแรก (ใช้ซ้ำได้)
│  ├─ NewsCard.astro, Pager.astro   การ์ดข่าว และตัวเลขหน้า
│  ├─ NewsListPage.astro, NewsDetailPage.astro   เนื้อหาหน้าข่าว
│  └─ sections/                8 ฉากของหน้าแรก: Hero, News, Story, Faculty, Admission, Units, Faq, Contact
├─ pages/
│  ├─ index.astro              หน้าแรก
│  ├─ news/index.astro         หน้ารายการข่าว /news?category=news&q=คำ&page=2
│  ├─ news/[slug].astro        หน้าอ่านข่าว /news/12
│  ├─ en/...                   หน้าเดียวกันภาษาอังกฤษ (ใช้ component ตัวเดียวกัน)
│  └─ api/news.json.js         GET /api/news.json?category=news&q=คำ&page=1
├─ lib/                        db.js (MySQL), news.js (query ข่าว), auth.js (bcrypt)
├─ data/site.js                ลิงก์ คณะ หน่วยงาน FAQ: แก้ข้อความที่ไฟล์นี้
├─ scripts/reveal.js           แอนิเมชันตอนเลื่อน (GSAP)
├─ scripts/lang-restore.js     เปลี่ยนภาษาแล้วกลับมาที่ตำแหน่งเดิม
├─ scripts/smooth-scroll.js    เลื่อนหน้าแบบนุ่ม (Lenis) ทุกหน้า + ลิงก์ #ฉาก ไหลไปแบบนุ่ม
└─ styles/global.css           สี ฟอนต์ และชิ้นส่วนที่ใช้ร่วมกัน (Tailwind @theme)
```

สีและฟอนต์อยู่ใน `@theme` ของ `global.css` จึงใช้เป็นคลาส Tailwind ได้ด้วย เช่น `bg-g800`, `text-gold`, `font-serif`

## Git

- `main`: โค้ดที่ใช้งานจริง
- `dev`: โค้ดที่กำลังพัฒนา
- `feature/<ชื่อ>`: แยกทำทีละฟีเจอร์ แตกจาก `dev` แล้ว merge กลับเข้า `dev`

## สถานะ

- [x] 1. ตั้งค่าโปรเจกต์ Git และ Tailwind
- [x] 2. หน้าแรกจากต้นแบบ (8 ฉาก)
- [x] 3. ฉากข่าวดึงจากฐานข้อมูล MySQL (มีข่าวสำรองเมื่อยังไม่ได้สร้างฐานข้อมูล)
- [x] 4. หน้ารายการข่าว `/news` (กรองหมวด ค้นหา แบ่งหน้า) และหน้าอ่านข่าว `/news/[id]` ทั้งไทยและอังกฤษ
- [ ] 5. หลังบ้าน: ล็อกอิน เพิ่ม/แก้/ลบข่าว อัปโหลดรูป
- [ ] 6. ขึ้นเซิร์ฟเวอร์จริง (PM2 + Nginx + CDN + MySQL ของมหาวิทยาลัย)
