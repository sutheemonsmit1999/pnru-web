-- 006: สีประจำหมวดข่าว (2026-12-14)
-- ใช้เป็นจุดสีในหลังบ้าน (หน้าหมวดข่าว) และสีในกราฟโดนัท "ข่าวแยกตามหมวด" บนแดชบอร์ด
-- เก็บเป็นชื่อสี (green gold teal blue gray purple) ค่าสีจริงอยู่ใน src/styles/base/tokens.css
ALTER TABLE categories
  ADD COLUMN color VARCHAR(20) NULL AFTER name_en;

UPDATE categories SET color = 'green'  WHERE slug = 'news';
UPDATE categories SET color = 'gold'   WHERE slug = 'announcement';
UPDATE categories SET color = 'teal'   WHERE slug = 'admission';
UPDATE categories SET color = 'blue'   WHERE slug = 'procurement';
UPDATE categories SET color = 'gray'   WHERE slug = 'jobs';
