-- 005: การเข้าระบบหลังบ้าน (2026-12-14)
-- เก็บแค่ค่า hash (sha256) ของ token ในคุกกี้ ไม่เก็บ token จริง
-- ถ้าฐานข้อมูลรั่ว ก็เอาค่าในตารางนี้ไปสวมรอยเข้าระบบไม่ได้
CREATE TABLE admin_sessions (
  id           CHAR(64)     NOT NULL, -- sha256 ของ token ในคุกกี้
  admin_id     INT UNSIGNED NOT NULL,
  ip           VARCHAR(45)  NULL,
  user_agent   VARCHAR(300) NULL,
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_seen_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP, -- ใช้แสดง "ออนไลน์อยู่ตอนนี้"
  expires_at   DATETIME     NOT NULL, -- เข้าระบบได้นานสุด 8 ชั่วโมง
  PRIMARY KEY (id),
  KEY idx_sessions_admin (admin_id),
  KEY idx_sessions_seen (last_seen_at),
  CONSTRAINT fk_sessions_admin FOREIGN KEY (admin_id) REFERENCES admins (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
