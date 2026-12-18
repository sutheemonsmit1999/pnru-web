-- ภาพหลักหน้าแรก (ฉาก "หน้าหลัก") แก้ได้จากหลังบ้าน /admin/site/hero (ผู้ใช้สั่ง 2026-12-18)
-- - แสดงภาพเดียว เลือกจากรายการที่เปิดใช้และอยู่ในช่วงวันที่ตั้งไว้
--   ภาพที่ตั้งวันเริ่มไว้ (เช่น ภาพวันพ่อ 1-10 ธ.ค.) ชนะภาพที่ไม่ได้ตั้งวัน หมดช่วงแล้วกลับเป็นภาพปกติเอง
-- - ไม่มีรายการเลย หรือต่อฐานข้อมูลไม่ได้ → ใช้ภาพประจำเว็บ public/img/site/campus.jpg
-- - ไม่ใช้ตาราง home_slides เพราะเก็บแบนเนอร์จากเว็บเดิมไว้ 600 กว่ารายการ

-- คลังกรอบตามวันสำคัญ: ไฟล์ PNG/WebP ที่ตรงกลางโปร่งใส วางทับบนภาพตอนแสดง (ไม่รวมเป็นไฟล์เดียว เปลี่ยน/ถอดได้ตลอด)
-- ขนาดแนะนำ 1800 x 1200 px (สัดส่วน 3:2 เท่ากรอบภาพหน้าแรก) ดาวน์โหลดแม่แบบได้ที่ /admin/site/frame-template.svg
CREATE TABLE hero_frames (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name       VARCHAR(200) NOT NULL, -- เช่น กรอบวันพ่อแห่งชาติ
  media_id   INT UNSIGNED NULL,
  is_active  TINYINT(1)   NOT NULL DEFAULT 1, -- ปิดแล้วภาพที่ใช้กรอบนี้แสดงแบบไม่มีกรอบ
  updated_by INT UNSIGNED NULL,
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_hf_media   FOREIGN KEY (media_id)   REFERENCES media (id)  ON DELETE SET NULL,
  CONSTRAINT fk_hf_updater FOREIGN KEY (updated_by) REFERENCES admins (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE hero_images (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title           VARCHAR(200) NOT NULL,  -- ชื่อเรียกในหลังบ้าน (ไม่แสดงบนหน้าเว็บ)
  caption         VARCHAR(300) NULL,      -- ป้ายข้อความบนภาพ (ว่าง = ไม่มีป้าย)
  caption_en      VARCHAR(300) NULL,
  alt             VARCHAR(300) NULL,      -- คำอธิบายภาพสำหรับผู้พิการทางสายตา
  alt_en          VARCHAR(300) NULL,
  media_id        INT UNSIGNED NULL,
  mobile_media_id INT UNSIGNED NULL,      -- ภาพสำหรับมือถือ (ไม่ใส่ = ใช้ภาพหลัก)
  -- photo  = ภาพถ่ายเต็มกรอบ ตัดขอบให้พอดีกรอบ 3:2 มุมมน มีเงา
  -- cutout = ภาพไม่มีพื้นหลัง (PNG/WebP โปร่งใส) แสดงเต็มภาพไม่ตัดขอบ ลอยบนพื้นหลังเว็บ เงาตามรูปทรง
  display_mode    ENUM('photo', 'cutout') NOT NULL DEFAULT 'photo',
  focal_x         TINYINT UNSIGNED NOT NULL DEFAULT 50, -- จุดสำคัญของภาพ (%) ใช้ตอนตัดขอบ จอไหนก็ไม่ตัดจุดนี้ทิ้ง
  focal_y         TINYINT UNSIGNED NOT NULL DEFAULT 50,
  frame_id        INT UNSIGNED NULL,
  starts_at       DATETIME     NULL,
  ends_at         DATETIME     NULL,
  sort_order      INT          NOT NULL DEFAULT 0,
  is_active       TINYINT(1)   NOT NULL DEFAULT 1,
  updated_by      INT UNSIGNED NULL,
  created_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_hero_images_live (is_active, starts_at, ends_at),
  CONSTRAINT fk_hi_media   FOREIGN KEY (media_id)        REFERENCES media (id)       ON DELETE SET NULL,
  CONSTRAINT fk_hi_mobile  FOREIGN KEY (mobile_media_id) REFERENCES media (id)       ON DELETE SET NULL,
  CONSTRAINT fk_hi_frame   FOREIGN KEY (frame_id)        REFERENCES hero_frames (id) ON DELETE SET NULL,
  CONSTRAINT fk_hi_updater FOREIGN KEY (updated_by)      REFERENCES admins (id)      ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
