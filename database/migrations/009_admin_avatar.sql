-- 009: รูปโปรไฟล์ของผู้ดูแล (2026-12-15)
-- อัปโหลดเองที่หน้า "บัญชีของฉัน" ไฟล์อยู่ใน UPLOADS_DIR และจดในตาราง media เหมือนรูปอื่น
-- ช่องนี้เก็บ path (/uploads/ปี/เดือน/ชื่อไฟล์) ว่าง = แสดงอักษรย่อของชื่อแทน
ALTER TABLE admins
  ADD COLUMN avatar_path VARCHAR(255) NULL AFTER unit;
