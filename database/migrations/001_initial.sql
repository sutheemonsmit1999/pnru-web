-- โครงสร้างตารางชุดแรก (MySQL 8)
-- ไฟล์ migration รันครั้งเดียวต่อฐานข้อมูล ตามลำดับเลขหน้าชื่อไฟล์: npm run db:migrate
-- อยากแก้ตารางทีหลัง ห้ามแก้ไฟล์นี้: สร้างไฟล์ใหม่ เช่น 002_add_news_views.sql
--
-- ข้อตกลง
--   ตัวอักษร utf8mb4 (ภาษาไทยและอีโมจิ)
--   วันเวลาเป็นเวลาไทย (การเชื่อมต่อตั้ง time_zone = +07:00)
--   true/false เก็บเป็น TINYINT(1) ค่า 1/0

-- หมวดข่าว (ตรงกับแท็บในฉากข่าวสาร)
CREATE TABLE categories (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  slug       VARCHAR(50)  NOT NULL,
  name       VARCHAR(100) NOT NULL,
  sort_order INT          NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categories_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ผู้ดูแลระบบ (รหัสผ่านเก็บเป็น bcrypt hash เท่านั้น)
CREATE TABLE admins (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  username      VARCHAR(50)  NOT NULL,
  password_hash VARCHAR(100) NOT NULL,
  display_name  VARCHAR(100) NOT NULL,
  is_active     TINYINT(1)   NOT NULL DEFAULT 1,
  last_login_at DATETIME     NULL,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_admins_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ข่าวและประกาศ
CREATE TABLE news (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  category_id  INT UNSIGNED NOT NULL,
  title        VARCHAR(500) NOT NULL,
  slug         VARCHAR(200) NULL,
  excerpt      TEXT         NULL,
  body         MEDIUMTEXT   NULL,
  cover        VARCHAR(500) NULL, -- path รูปปก เช่น /uploads/news/abc.jpg
  is_featured  TINYINT(1)   NOT NULL DEFAULT 0,
  status       ENUM('draft', 'published') NOT NULL DEFAULT 'draft',
  published_at DATETIME     NULL,
  created_by   INT UNSIGNED NULL,
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_news_slug (slug),
  KEY idx_news_list (status, category_id, published_at),
  CONSTRAINT fk_news_category FOREIGN KEY (category_id) REFERENCES categories (id),
  CONSTRAINT fk_news_admin FOREIGN KEY (created_by) REFERENCES admins (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ยอดผู้เข้าชมรายวัน (ไม่เก็บข้อมูลส่วนบุคคล) ใช้ใน src/lib/visits.js
CREATE TABLE visit_daily (
  day   DATE         NOT NULL,
  views INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (day)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
