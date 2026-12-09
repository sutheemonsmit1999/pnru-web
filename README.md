# เว็บไซต์ มหาวิทยาลัยราชภัฏพระนคร (pnru-web)

## สถานะ (ธันวาคม 2569)

### ทำแล้ว

- [x] **ตั้งค่าโปรเจกต์**: Astro + Tailwind CSS + GSAP + Lenis, ESLint และ Prettier
- [x] **หน้าแรก 9 ส่วน**: หน้าหลัก, ข่าวสาร, แนะนำ, คณะและวิทยาลัย, ชีวิตในรั้ว PNRU, สมัครเรียน, หน่วยงาน/วิจัย, ถาม-ตอบ, ติดต่อเรา
- [x] **สองภาษา**: ไทย `/` และอังกฤษ `/en/` สลับภาษาแล้วกลับมาที่ตำแหน่งเดิม
- [x] **ข่าวสาร**:
  - ดึงจาก MySQL ถ้าต่อฐานข้อมูลไม่ได้จะใช้ข่าวสำรอง
  - หน้าแรกมี 5 แท็บหมวดข่าวและแท็บกิจกรรม
  - กดข่าวแล้วเปิด popup สรุปข่าว
- [x] **หน้าข่าว**: `/news` กรองหมวด ค้นหา และแบ่งหน้าได้ ส่วน `/news/[slug]` เป็นหน้าอ่านข่าว
- [x] **ภาพกิจกรรม**:
  - 8 อัลบั้มล่าสุด 149 รูป เก็บไว้ในเว็บเอง
  - กดแล้วเปิด popup ดูรูปทั้งหมด มีตัวดูภาพใหญ่ และกดค้างลากแถวภาพได้
  - รายการอัลบั้มยังแก้ด้วยมือ จนกว่าจะมีหลังบ้าน
- [x] **ค้นหาทั้งเว็บ** (ค้นจากข้อมูลในหน้าเท่านั้น):
  - หาเจอทั้งคำใกล้เคียงและคำพ้อง
  - ผลแยกกลุ่ม: เมนู ระบบ หน่วยงาน ข่าว อัลบั้ม และช่องทางติดต่อ
  - จำคำค้นล่าสุด 6 รายการ
- [x] **คณะและหลักสูตร**: popup คณะ แสดงสาขาของแต่ละคณะพร้อมรายละเอียด
- [x] **การเลื่อนหน้า**: เลื่อนแบบนุ่มทุกหน้า กดเมนูไปส่วนที่อยู่ไกลจะจางแล้วไหลเข้าไป ไม่กระตุก
- [x] **อายุมหาวิทยาลัยนับเอง**: ตัวเลข "134 ปี" เพิ่มขึ้นเองทุกปีในวันที่ 12 ตุลาคม
- [x] **การเข้าถึง**:
  - ปุ่มปรับขนาดตัวอักษร และแถบคุกกี้ PDPA
  - รองรับผู้ที่ตั้ง "ลดการเคลื่อนไหว"
  - ลิงก์ไปเว็บอื่นเปิดแท็บใหม่
- [x] **ยอดผู้เข้าชม**: นับเป็นจำนวนครั้งต่อวัน ไม่เก็บ IP
- [x] **ฐานข้อมูล MySQL**:
  - โครงสร้างตารางอยู่ใน `database/migrations/` ข่าวตัวอย่างอยู่ใน `database/seed.sql`
  - สร้างตารางด้วย `npm run db:init`
- [x] **เว็บตัวอย่างบน GitHub Pages**: build เป็นไฟล์นิ่งแล้วขึ้นเว็บเองทุกครั้งที่ push ขึ้น `main`

### ยังไม่ได้ทำ

- [ ] ทดสอบกับ MySQL จริง (เครื่องที่ทำงานยังไม่ได้ติดตั้ง ตอนนี้ใช้ข่าวสำรอง)
- [ ] หลังบ้าน: ล็อกอิน เพิ่ม แก้ และลบข่าว อัปโหลดรูป และจัดการอัลบั้ม (พักไว้ก่อน)
- [ ] ขึ้นเซิร์ฟเวอร์จริงของมหาวิทยาลัย (PM2, Nginx และ MySQL ของมหาวิทยาลัย)

## โครงสร้างไฟล์

```
pnru-web/
├─ .github/workflows/pages.yml   build และขึ้น GitHub Pages ทุกครั้งที่ push ขึ้น main
├─ .env.example                  ตัวอย่างค่าฐานข้อมูล (คัดลอกเป็น .env ซึ่งไม่ขึ้น Git)
├─ astro.config.mjs              ตั้งค่า Astro (โหมด server หรือ static ตาม STATIC_SITE)
├─ database/
│  ├─ migrations/                โครงสร้างตาราง 001_initial.sql, 002_news_details.sql
│  └─ seed.sql                   ข่าวตัวอย่างไว้พัฒนา
├─ scripts/                      db-migrate.js, db-seed.js, create-admin.js, build-pages.js
├─ public/
│  ├─ favicon.*, apple-touch-icon.png
│  └─ img/
│     ├─ albums/{เลขอัลบั้ม}/      รูปอัลบั้มกิจกรรม 01.webp (ใหญ่) และ 01-s.webp (เล็ก)
│     ├─ faculty/                ภาพประจำคณะ
│     ├─ programs/               ภาพพื้นหลังการ์ดสาขา
│     ├─ life/                   ภาพชีวิตในรั้ว PNRU
│     └─ life1-8.jpg             รูปปกอัลบั้มกิจกรรม
└─ src/
   ├─ layouts/Layout.astro       โครงหลักทุกหน้า (head, header, ค้นหา, คุกกี้)
   ├─ pages/
   │  ├─ index.astro             หน้าแรก
   │  ├─ news/index.astro        หน้ารายการข่าว /news?category=news&q=คำ&page=2
   │  ├─ news/[slug].astro       หน้าอ่านข่าว
   │  ├─ en/                     หน้าเดียวกันภาษาอังกฤษ
   │  └─ api/                    news.json.js (ค้นข่าว), visits.json.js (ยอดผู้เข้าชม)
   ├─ components/
   │  ├─ HomePage.astro          รวมทุกส่วนของหน้าแรก (ใช้ทั้งไทยและอังกฤษ)
   │  ├─ sections/               Hero, News, Story, Faculty, Life, Admission, Units, Faq, Contact
   │  ├─ Header.astro            เมนู เมนูมือถือ จุดบอกส่วน
   │  ├─ SearchPalette.astro     กล่องค้นหาทั้งเว็บ
   │  ├─ NewsPop.astro           กล่อง popup (ข่าวและอัลบั้ม) และตัวดูภาพใหญ่
   │  ├─ NewsPopItem.astro       เนื้อหา popup ข่าว 1 ข่าว
   │  ├─ AlbumPopItem.astro      เนื้อหา popup อัลบั้ม 1 อัลบั้ม
   │  ├─ NewsListPage.astro, NewsDetailPage.astro, NewsCard.astro, Pager.astro
   │  ├─ PageHead.astro          แถบหัวสีเข้มของหน้าอื่นที่ไม่ใช่หน้าแรก
   │  ├─ CookieBar.astro         แถบคุกกี้ PDPA
   │  ├─ AgeText.astro           ข้อความที่มีอายุมหาวิทยาลัย (นับเอง)
   │  └─ Icon, BrandIcon, Link, FacultyObject, ProgramArt
   ├─ data/
   │  ├─ site.js                 เมนู ลิงก์ คณะ หน่วยงาน FAQ อัลบั้ม (แก้ข้อความที่นี่)
   │  ├─ album-details.js        ชื่อเต็ม ขนาดรูป และลิงก์ Facebook ของแต่ละอัลบั้ม
   │  ├─ programs.js, program-details.js, program-photos.js   หลักสูตรของแต่ละคณะ
   │  ├─ news-fallback.js, news-samples.js   ข่าวสำรองเมื่อต่อฐานข้อมูลไม่ได้
   │  └─ search-keywords.js      คำพ้องสำหรับค้นหา
   ├─ i18n/                      index.js (ตัวช่วยภาษา), ui.js (ข้อความไทยและอังกฤษทั้งเว็บ)
   ├─ lib/
   │  ├─ db.js                   เชื่อมต่อ MySQL
   │  ├─ news.js, news-info.js   ดึงข่าว และข้อมูลเฉพาะของแต่ละหมวด
   │  ├─ visits.js               ยอดผู้เข้าชม
   │  ├─ age.js                  คำนวณอายุมหาวิทยาลัย (ก่อตั้ง 12 ต.ค. 2435)
   │  └─ auth.js, links.js, text.js
   ├─ scripts/                   สคริปต์ฝั่งเบราว์เซอร์
   │  ├─ smooth-scroll.js        เลื่อนหน้าแบบนุ่ม และกดเมนูไปส่วนต่างๆ
   │  ├─ reveal.js, age.js       แอนิเมชันตอนเลื่อน และตัวเลขอายุ
   │  ├─ search-match.js, search-recent.js, search-dropdown.js, news-site.js   ระบบค้นหา
   │  ├─ news-list.js, news-filter-static.js   หน้ารายการข่าว
   │  └─ lang-restore.js, keep-pos.js, external-links.js, text-size-init.js
   └─ styles/
      ├─ global.css              รวมไฟล์ CSS ทั้งหมด
      ├─ base/                   สี ฟอนต์ (tokens.css) และค่าพื้นฐาน
      ├─ layout/                 header, ค้นหา, คุกกี้, การเปลี่ยนหน้า, การเลื่อน
      ├─ components/             การ์ดข่าว, popup, dropdown ค้นหา, ตัวเลขหน้า
      ├─ sections/               CSS ของแต่ละส่วนในหน้าแรก
      └─ pages/                  หน้ารายการข่าว และหน้าอ่านข่าว
```
