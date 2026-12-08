# เว็บไซต์ มหาวิทยาลัยราชภัฏพระนคร (pnru-web)

Astro + Tailwind CSS + GSAP + Lenis (เลื่อนนุ่ม) · API ในตัว Astro (Node adapter) · SQLite ผ่าน `node:sqlite` (มากับ Node.js)

## เริ่มใช้งานบนเครื่อง

```powershell
npm install
copy .env.example .env      # ค่าเริ่มต้นใช้ได้เลย
npm run db:init             # สร้างฐานข้อมูล data/pnru.db พร้อมข่าวตัวอย่าง
npm run dev                 # เปิด http://localhost:4321
```

ยังไม่มีฐานข้อมูลก็รันได้ ฉากข่าวจะใช้ข่าวสำรองจาก `src/data/news-fallback.js` แทน

## ฐานข้อมูล

ใช้ SQLite ที่มากับ Node.js (`node:sqlite`) จึงไม่ต้องติดตั้ง MySQL หรือ XAMPP ข้อมูลทั้งหมดอยู่ในไฟล์เดียว `data/pnru.db` (ไม่ขึ้น Git)

1. สร้างฐานข้อมูล: `npm run db:init` (อ่าน `database/schema.sql` รันซ้ำได้ ไม่ลบข้อมูลเดิม)
2. สร้างแอดมิน: `npm run create-admin -- admin "ผู้ดูแลระบบ"` แล้วพิมพ์รหัสผ่านเมื่อระบบถาม
3. อยากเปิดดูข้อมูลในตาราง: ติดตั้งส่วนขยาย VS Code ชื่อ "SQLite Viewer" แล้วคลิกไฟล์ `data/pnru.db`

สำรองข้อมูล = คัดลอกไฟล์ `data/pnru.db` เก็บไว้ (ปิดเว็บก่อน หรือใช้คำสั่ง `.backup` ของ sqlite3)

## คำสั่ง

| คำสั่ง | ทำอะไร |
|---|---|
| `npm run db:init` | สร้างหรืออัปเดตตารางในฐานข้อมูล |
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
│  ├─ news/index.astro         หน้ารายการข่าว /news?category=pr&q=คำ&page=2
│  ├─ news/[slug].astro        หน้าอ่านข่าว /news/12
│  ├─ en/...                   หน้าเดียวกันภาษาอังกฤษ (ใช้ component ตัวเดียวกัน)
│  └─ api/news.json.js         GET /api/news.json?category=pr&q=คำ&page=1
├─ lib/                        db.js (SQLite), news.js (query ข่าว), auth.js (bcrypt)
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
- [x] 3. ฉากข่าวดึงจากฐานข้อมูล SQLite (มีข่าวสำรองเมื่อยังไม่ได้สร้างฐานข้อมูล)
- [x] 4. หน้ารายการข่าว `/news` (กรองหมวด ค้นหา แบ่งหน้า) และหน้าอ่านข่าว `/news/[id]` ทั้งไทยและอังกฤษ
- [ ] 5. หลังบ้าน: ล็อกอิน เพิ่ม/แก้/ลบข่าว อัปโหลดรูป
- [ ] 6. ขึ้นเซิร์ฟเวอร์จริง (PM2 + Nginx + CDN, ฐานข้อมูลไฟล์เดียวไปกับเว็บ)
