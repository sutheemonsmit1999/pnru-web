-- ลูกเล่นตอนภาพหน้าแรกเปลี่ยนเข้ามา เลือกได้ทีละภาพในหลังบ้าน (ผู้ใช้สั่ง 2026-12-18)
-- ค่าที่ใช้ได้อยู่ใน HERO_FX (src/lib/hero.js): curtain, fade, circle, slide, flip, blur, rise
ALTER TABLE hero_images
  ADD COLUMN transition VARCHAR(20) NOT NULL DEFAULT 'curtain' AFTER display_mode;
-- ภาพไม่มีพื้นหลังที่มีอยู่แล้ว ใช้แบบลอยขึ้นเหมือนเดิม
UPDATE hero_images SET transition = 'rise' WHERE display_mode = 'cutout';
