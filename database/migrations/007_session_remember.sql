-- 007: "จดจำฉันในเครื่องนี้" แบบมาตรฐาน (2026-12-15)
-- remember = 1 : อยู่ในระบบได้ 14 วัน ใช้งานต่อเนื่องก็ต่ออายุให้เอง
-- remember = 0 : ปิดเบราว์เซอร์แล้วหลุด, ไม่ได้ใช้งานเกิน 2 ชั่วโมงหลุด, นานสุด 8 ชั่วโมง
ALTER TABLE admin_sessions
  ADD COLUMN remember TINYINT(1) NOT NULL DEFAULT 0 AFTER user_agent;
