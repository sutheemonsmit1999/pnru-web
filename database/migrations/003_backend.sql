-- ตารางสำหรับหลังบ้าน + รองรับการย้ายข้อมูลจากเว็บเดิม (pnru_old)
-- ผู้ใช้อนุมัติแบบแล้ว 2026-12-14 (ภาพอยู่ใน Figma กรอบ "โครงสร้างฐานข้อมูล")
-- คำอธิบายและตารางจับคู่เดิม → ใหม่ อยู่ที่ docs/db-design.md
--
-- ข้อตกลงเพิ่มจาก 001
--   legacy_id   id ของแถวในเว็บเดิม ไว้ย้ายข้อมูลซ้ำได้โดยไม่ซ้ำแถว และไว้ทำ redirect ลิงก์เก่า
--   deleted_at  ถังขยะ: ลบจากหลังบ้านแล้วกู้คืนได้ (หน้าเว็บต้องกรอง deleted_at IS NULL)
--   *_en        ข้อความภาษาอังกฤษ เว้นว่างได้ ว่างแล้วหน้า /en/ ใช้ภาษาไทยแทน
--   ไฟล์ทุกไฟล์ที่อัปโหลดลงทะเบียนในตาราง media

-- ───────────────────────── ผู้ใช้และสิทธิ์ ─────────────────────────

-- 3 บทบาท: admin = ผู้ดูแลระบบ, editor = บรรณาธิการ (ตรวจ/เผยแพร่), writer = ผู้เขียน (ส่งตรวจ)
ALTER TABLE admins
  ADD COLUMN email                VARCHAR(190) NULL AFTER display_name,
  ADD COLUMN role                 ENUM('admin', 'editor', 'writer') NOT NULL DEFAULT 'writer' AFTER email,
  ADD COLUMN unit                 VARCHAR(200) NULL AFTER role, -- หน่วยงานของผู้ใช้
  ADD COLUMN must_change_password TINYINT(1)   NOT NULL DEFAULT 0 AFTER password_hash,
  ADD COLUMN failed_logins        INT UNSIGNED NOT NULL DEFAULT 0 AFTER last_login_at,
  ADD COLUMN locked_until         DATETIME     NULL AFTER failed_logins,
  ADD COLUMN legacy_id            BIGINT UNSIGNED NULL,
  ADD COLUMN updated_at           DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  ADD UNIQUE KEY uq_admins_email (email),
  ADD UNIQUE KEY uq_admins_legacy (legacy_id);

-- ───────────────────────── ไฟล์ ─────────────────────────

CREATE TABLE media (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  path          VARCHAR(500) NOT NULL, -- เช่น /uploads/2026/12/abc.jpg
  original_name VARCHAR(255) NULL,
  mime          VARCHAR(100) NOT NULL,
  size_bytes    INT UNSIGNED NOT NULL DEFAULT 0,
  width         SMALLINT UNSIGNED NULL,
  height        SMALLINT UNSIGNED NULL,
  alt           VARCHAR(300) NULL,     -- คำอธิบายรูปสำหรับผู้พิการทางสายตา
  uploaded_by   INT UNSIGNED NULL,
  legacy_path   VARCHAR(500) NULL,     -- path เดิมบนเว็บเก่า
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_media_path (path),
  KEY idx_media_legacy (legacy_path(191)),
  CONSTRAINT fk_media_admin FOREIGN KEY (uploaded_by) REFERENCES admins (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ───────────────────────── ข่าว ─────────────────────────

ALTER TABLE categories
  ADD COLUMN name_en   VARCHAR(100) NULL AFTER name,
  ADD COLUMN is_active TINYINT(1)   NOT NULL DEFAULT 1 AFTER sort_order;

-- หมวดของเว็บเดิม 8 หมวด → หมวดใหม่ 5 หมวด (ใส่ค่าตอนย้ายข้อมูล)
CREATE TABLE legacy_category_map (
  legacy_type_id BIGINT UNSIGNED NOT NULL,
  category_id    INT UNSIGNED    NOT NULL,
  PRIMARY KEY (legacy_type_id),
  CONSTRAINT fk_lcm_category FOREIGN KEY (category_id) REFERENCES categories (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- สถานะ: draft ร่าง → pending รอตรวจ → published เผยแพร่ / rejected ส่งกลับแก้ / archived เก็บ
ALTER TABLE news
  MODIFY COLUMN status ENUM('draft', 'pending', 'published', 'rejected', 'archived') NOT NULL DEFAULT 'draft',
  ADD COLUMN review_note VARCHAR(1000) NULL AFTER status, -- เหตุผลที่ส่งกลับแก้
  ADD COLUMN reviewed_by INT UNSIGNED    NULL AFTER created_by,
  ADD COLUMN reviewed_at DATETIME        NULL AFTER reviewed_by,
  ADD COLUMN updated_by  INT UNSIGNED    NULL AFTER reviewed_at,
  ADD COLUMN view_count  INT UNSIGNED    NOT NULL DEFAULT 0 AFTER is_featured,
  ADD COLUMN legacy_id   BIGINT UNSIGNED NULL,
  ADD COLUMN deleted_at  DATETIME        NULL,
  ADD UNIQUE KEY uq_news_legacy (legacy_id),
  ADD CONSTRAINT fk_news_reviewer FOREIGN KEY (reviewed_by) REFERENCES admins (id) ON DELETE SET NULL,
  ADD CONSTRAINT fk_news_updater  FOREIGN KEY (updated_by)  REFERENCES admins (id) ON DELETE SET NULL;

-- ───────────────────────── หน้าเนื้อหา ─────────────────────────

CREATE TABLE page_groups (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  slug         VARCHAR(100) NOT NULL,
  name         VARCHAR(200) NOT NULL,
  name_en      VARCHAR(200) NULL,
  show_in_home TINYINT(1)   NOT NULL DEFAULT 0,
  sort_order   INT          NOT NULL DEFAULT 0,
  is_active    TINYINT(1)   NOT NULL DEFAULT 1,
  legacy_id    BIGINT UNSIGNED NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_page_groups_slug (slug),
  UNIQUE KEY uq_page_groups_legacy (legacy_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE pages (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  group_id     INT UNSIGNED NULL,
  slug         VARCHAR(200) NOT NULL,
  title        VARCHAR(500) NOT NULL,
  title_en     VARCHAR(500) NULL,
  excerpt      TEXT         NULL,
  excerpt_en   TEXT         NULL,
  body         MEDIUMTEXT   NULL,
  body_en      MEDIUMTEXT   NULL,
  cover        VARCHAR(500) NULL,
  keywords     VARCHAR(500) NULL,
  links        JSON         NULL, -- ไฟล์แนบ รูปแบบเดียวกับ news.links
  status       ENUM('draft', 'pending', 'published', 'rejected', 'archived') NOT NULL DEFAULT 'draft',
  review_note  VARCHAR(1000) NULL,
  sort_order   INT          NOT NULL DEFAULT 0,
  view_count   INT UNSIGNED NOT NULL DEFAULT 0,
  published_at DATETIME     NULL,
  created_by   INT UNSIGNED NULL,
  updated_by   INT UNSIGNED NULL,
  reviewed_by  INT UNSIGNED NULL,
  reviewed_at  DATETIME     NULL,
  legacy_id    BIGINT UNSIGNED NULL,
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at   DATETIME     NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_pages_slug (slug),
  UNIQUE KEY uq_pages_legacy (legacy_id),
  KEY idx_pages_list (status, group_id, sort_order),
  CONSTRAINT fk_pages_group   FOREIGN KEY (group_id)    REFERENCES page_groups (id) ON DELETE SET NULL,
  CONSTRAINT fk_pages_creator FOREIGN KEY (created_by)  REFERENCES admins (id) ON DELETE SET NULL,
  CONSTRAINT fk_pages_updater FOREIGN KEY (updated_by)  REFERENCES admins (id) ON DELETE SET NULL,
  CONSTRAINT fk_pages_review  FOREIGN KEY (reviewed_by) REFERENCES admins (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ───────────────────────── ภาพกิจกรรม ─────────────────────────

CREATE TABLE album_groups (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  slug         VARCHAR(100) NOT NULL,
  name         VARCHAR(200) NOT NULL,
  name_en      VARCHAR(200) NULL,
  show_in_home TINYINT(1)   NOT NULL DEFAULT 0,
  home_limit   TINYINT UNSIGNED NULL,
  sort_order   INT          NOT NULL DEFAULT 0,
  is_active    TINYINT(1)   NOT NULL DEFAULT 1,
  legacy_id    BIGINT UNSIGNED NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_album_groups_slug (slug),
  UNIQUE KEY uq_album_groups_legacy (legacy_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE albums (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  group_id       INT UNSIGNED NULL,
  slug           VARCHAR(200) NOT NULL,
  title          VARCHAR(500) NOT NULL,
  title_en       VARCHAR(500) NULL,
  description    TEXT         NULL,
  cover_media_id INT UNSIGNED NULL,
  event_date     DATE         NULL,
  status         ENUM('draft', 'pending', 'published', 'rejected', 'archived') NOT NULL DEFAULT 'draft',
  review_note    VARCHAR(1000) NULL,
  view_count     INT UNSIGNED NOT NULL DEFAULT 0,
  sort_order     INT          NOT NULL DEFAULT 0,
  created_by     INT UNSIGNED NULL,
  updated_by     INT UNSIGNED NULL,
  legacy_id      BIGINT UNSIGNED NULL,
  created_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at     DATETIME     NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_albums_slug (slug),
  UNIQUE KEY uq_albums_legacy (legacy_id),
  KEY idx_albums_list (status, group_id, event_date),
  CONSTRAINT fk_albums_group   FOREIGN KEY (group_id)       REFERENCES album_groups (id) ON DELETE SET NULL,
  CONSTRAINT fk_albums_cover   FOREIGN KEY (cover_media_id) REFERENCES media (id) ON DELETE SET NULL,
  CONSTRAINT fk_albums_creator FOREIGN KEY (created_by)     REFERENCES admins (id) ON DELETE SET NULL,
  CONSTRAINT fk_albums_updater FOREIGN KEY (updated_by)     REFERENCES admins (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- รูปในอัลบั้ม (เว็บเดิมเก็บรวมเป็นก้อนข้อความใน albums.images แยกเป็นแถวละรูป)
CREATE TABLE album_photos (
  album_id   INT UNSIGNED NOT NULL,
  media_id   INT UNSIGNED NOT NULL,
  caption    VARCHAR(500) NULL,
  sort_order INT          NOT NULL DEFAULT 0,
  PRIMARY KEY (album_id, media_id),
  KEY idx_album_photos_order (album_id, sort_order),
  CONSTRAINT fk_ap_album FOREIGN KEY (album_id) REFERENCES albums (id) ON DELETE CASCADE,
  CONSTRAINT fk_ap_media FOREIGN KEY (media_id) REFERENCES media (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ───────────────────────── เมนู ─────────────────────────

CREATE TABLE menus (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  parent_id  INT UNSIGNED NULL,
  location   ENUM('main', 'footer', 'quick') NOT NULL DEFAULT 'main',
  label      VARCHAR(200) NOT NULL,
  label_en   VARCHAR(200) NULL,
  url        VARCHAR(1000) NULL, -- ลิงก์ภายนอก หรือ path ภายใน
  page_id    INT UNSIGNED NULL,  -- ถ้าชี้หน้าเนื้อหา ใช้ช่องนี้แทน url (เปลี่ยน slug แล้วลิงก์ไม่เสีย)
  icon       VARCHAR(100) NULL,
  new_window TINYINT(1)   NOT NULL DEFAULT 0,
  sort_order INT          NOT NULL DEFAULT 0,
  is_active  TINYINT(1)   NOT NULL DEFAULT 1,
  legacy_id  BIGINT UNSIGNED NULL,
  updated_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_menus_legacy (legacy_id),
  KEY idx_menus_tree (location, parent_id, sort_order),
  CONSTRAINT fk_menus_parent FOREIGN KEY (parent_id) REFERENCES menus (id) ON DELETE CASCADE,
  CONSTRAINT fk_menus_page   FOREIGN KEY (page_id)   REFERENCES pages (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ───────────────────────── หน้าแรกและประกาศเด่น ─────────────────────────

-- ภาพหลัก/สไลด์ (เดิม slides) และภาพคำคม (เดิม quotes) รวมเป็นตารางเดียว แยกด้วย kind
CREATE TABLE home_slides (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  kind            ENUM('hero', 'quote') NOT NULL DEFAULT 'hero',
  title           VARCHAR(500) NULL,
  title_en        VARCHAR(500) NULL,
  description     TEXT         NULL,
  link            VARCHAR(1000) NULL,
  media_id        INT UNSIGNED NULL,
  mobile_media_id INT UNSIGNED NULL,
  starts_at       DATETIME     NULL,
  ends_at         DATETIME     NULL, -- ถึงเวลาแล้วซ่อนเอง
  sort_order      INT          NOT NULL DEFAULT 0,
  is_active       TINYINT(1)   NOT NULL DEFAULT 1,
  legacy_table    ENUM('slides', 'quotes') NULL,
  legacy_id       BIGINT UNSIGNED NULL,
  updated_by      INT UNSIGNED NULL,
  created_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_home_slides_legacy (legacy_table, legacy_id),
  KEY idx_home_slides_live (kind, is_active, starts_at, ends_at),
  CONSTRAINT fk_hs_media   FOREIGN KEY (media_id)        REFERENCES media (id) ON DELETE SET NULL,
  CONSTRAINT fk_hs_mobile  FOREIGN KEY (mobile_media_id) REFERENCES media (id) ON DELETE SET NULL,
  CONSTRAINT fk_hs_updater FOREIGN KEY (updated_by)      REFERENCES admins (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- แถบประกาศเด่นบนหน้าแรก (ใหม่ เว็บเดิมไม่มี) ตั้งวันหมดอายุได้
CREATE TABLE home_notices (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  text       VARCHAR(500) NOT NULL,
  text_en    VARCHAR(500) NULL,
  link       VARCHAR(1000) NULL,
  news_id    INT UNSIGNED NULL, -- ถ้าชี้ข่าว ใช้ช่องนี้แทน link
  starts_at  DATETIME     NULL,
  ends_at    DATETIME     NULL,
  sort_order INT          NOT NULL DEFAULT 0,
  is_active  TINYINT(1)   NOT NULL DEFAULT 1,
  updated_by INT UNSIGNED NULL,
  updated_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_home_notices_live (is_active, starts_at, ends_at),
  CONSTRAINT fk_hn_news    FOREIGN KEY (news_id)    REFERENCES news (id) ON DELETE SET NULL,
  CONSTRAINT fk_hn_updater FOREIGN KEY (updated_by) REFERENCES admins (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- หน้าต้อนรับวันสำคัญ (เดิม splashes) แสดงเป็นรูป + ข้อความ + ปุ่มข้าม ไม่รับ HTML/CSS ดิบ
CREATE TABLE splashes (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title       VARCHAR(500) NOT NULL,
  message     TEXT         NULL,
  media_id    INT UNSIGNED NULL,
  alt         VARCHAR(300) NULL,
  link        VARCHAR(1000) NULL,
  starts_at   DATETIME     NULL,
  ends_at     DATETIME     NULL,
  is_active   TINYINT(1)   NOT NULL DEFAULT 1,
  legacy_id   BIGINT UNSIGNED NULL,
  legacy_html MEDIUMTEXT   NULL, -- HTML เดิมเก็บไว้ดูอ้างอิงเท่านั้น หน้าเว็บไม่นำไปแสดง
  updated_by  INT UNSIGNED NULL,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_splashes_legacy (legacy_id),
  KEY idx_splashes_live (is_active, starts_at, ends_at),
  CONSTRAINT fk_sp_media   FOREIGN KEY (media_id)   REFERENCES media (id) ON DELETE SET NULL,
  CONSTRAINT fk_sp_updater FOREIGN KEY (updated_by) REFERENCES admins (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ───────────────────────── ลิงก์เก่า ─────────────────────────

-- ลิงก์ของเว็บเดิม เช่น /announcement/2479 → /news/<slug> ไม่ให้ลิงก์ที่แชร์ไว้แล้วเสีย
CREATE TABLE redirects (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  old_path    VARCHAR(500) NOT NULL,
  new_path    VARCHAR(500) NOT NULL,
  status_code SMALLINT UNSIGNED NOT NULL DEFAULT 301,
  hits        INT UNSIGNED NOT NULL DEFAULT 0,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_redirects_old (old_path(191))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ───────────────────────── บันทึกการแก้ไข ─────────────────────────

-- เก็บอย่างน้อย 90 วัน (พ.ร.บ.คอมพิวเตอร์ฯ) ห้ามแก้หรือลบจากหลังบ้าน
CREATE TABLE audit_logs (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  admin_id    INT UNSIGNED    NULL, -- NULL = ยังไม่ได้เข้าสู่ระบบ (เช่น เข้าสู่ระบบไม่สำเร็จ)
  action      VARCHAR(30)     NOT NULL, -- create, update, delete, restore, submit, approve, reject, publish, login, login_failed, logout
  entity_type VARCHAR(30)     NULL,     -- news, page, album, menu, home_slide, home_notice, splash, admin, media
  entity_id   INT UNSIGNED    NULL,
  summary     VARCHAR(500)    NULL,     -- ข้อความอ่านง่าย เช่น "แก้หัวข้อข่าว"
  changes     JSON            NULL,     -- {"title": ["เดิม", "ใหม่"]} ห้ามเก็บรหัสผ่าน
  ip          VARCHAR(45)     NULL,
  user_agent  VARCHAR(300)    NULL,
  created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_audit_time (created_at),
  KEY idx_audit_entity (entity_type, entity_id),
  KEY idx_audit_admin (admin_id, created_at),
  CONSTRAINT fk_audit_admin FOREIGN KEY (admin_id) REFERENCES admins (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
