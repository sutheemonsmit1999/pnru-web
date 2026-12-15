-- ช่องเพิ่มสำหรับให้หน้าเว็บอ่านอัลบั้มภาพกิจกรรมจากฐานข้อมูล (แทนการแก้ด้วยมือใน src/data/site.js)
-- ผู้ใช้สั่งย้ายรูปที่เพิ่ม/ลบได้ทั้งหมดไปไว้ในฐานข้อมูล 2026-12-14
--
-- media.thumb_path    รูปย่อ (ใช้ในรายการรูปของ popup อัลบั้ม ไม่ต้องโหลดรูปเต็ม)
--                     ไฟล์จากเว็บเดิมใช้รูปย่อที่เว็บเดิมทำไว้แล้ว (storage/thumb-album) ไฟล์ใหม่ให้หลังบ้านสร้างตอนอัปโหลด
-- albums.external_url ลิงก์อัลบั้มเต็มนอกเว็บ เช่น อัลบั้มบนเพจ Facebook ของมหาวิทยาลัย (ว่างได้)

ALTER TABLE media
  ADD COLUMN thumb_path VARCHAR(500) NULL AFTER path;

ALTER TABLE albums
  ADD COLUMN external_url VARCHAR(500) NULL AFTER description;
