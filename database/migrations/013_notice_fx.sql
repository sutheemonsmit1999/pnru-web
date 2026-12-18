-- แถบประกาศเด่นย้ายไปอยู่ในส่วนหน้าหลัก (เหนือกล่องค้นหา) และเลือกลูกเล่นข้อความได้ทีละประกาศ (ผู้ใช้สั่ง 2026-12-18)
-- motion = การเคลื่อนไหว · blink = การกระพริบ/เน้น · ค่าที่ใช้ได้อยู่ใน NOTICE_MOTION / NOTICE_BLINK (src/lib/home-extras.js)
-- ข้อความยาวเกินแถบ เลื่อนให้อ่านเองทุกแบบ (ไม่ต้องเก็บค่า)
ALTER TABLE home_notices
  ADD COLUMN motion VARCHAR(20) NOT NULL DEFAULT 'rise' AFTER link,
  ADD COLUMN blink  VARCHAR(20) NOT NULL DEFAULT 'none' AFTER motion;
