-- เอากรอบภาพหน้าแรกออกทั้งระบบ (ผู้ใช้สั่ง 2026-12-18)
-- ภาพหน้าแรกเพิ่มได้หลายภาพ แสดงเป็นสไลด์แทน ไม่มีกรอบวันสำคัญวางทับแล้ว
-- ไฟล์กรอบที่เคยอัปโหลดยังอยู่ในตาราง media / UPLOADS_DIR (ไม่ลบไฟล์ให้เอง)
ALTER TABLE hero_images DROP FOREIGN KEY fk_hi_frame;
ALTER TABLE hero_images DROP COLUMN frame_id;
DROP TABLE hero_frames;
