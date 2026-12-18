-- ชีวิตในรั้ว PNRU (ฉากต่อจากคณะ หน้าแรก) แก้ได้จากหลังบ้าน /admin/life (ผู้ใช้สั่ง 2026-12-18)
-- life_photos: ภาพในคอลาจ เพิ่ม/ลบ/เรียง/ซ่อนได้ พร้อมคำบรรยาย ลิงก์ และขนาดกรอบของแต่ละภาพ
--   ที่มาของภาพ (เลือกอย่างใดอย่างหนึ่ง): media_id = อัปโหลด · image_url = ลิงก์เต็มของรูปภาพ (https://...)
--   · default_image = ภาพประจำเว็บเดิมใน public/img/site/life/ (ข้อมูลตั้งต้น)
--   size: auto = ตามสัดส่วนภาพจริง (ratio_w:ratio_h) · portrait 3:4 · landscape 4:3 · square 1:1 · tall 9:16 · wide 16:9 · big = ภาพเด่น
-- life_settings: รูปแบบการแสดงทั้งส่วน (แถวเดียว id = 1) layout แอนิเมชัน จำนวนภาพ จำนวนคอลัมน์ คำบรรยาย
-- ข้อมูลตั้งต้นคัดจาก LIFE ใน src/data/site.js (ยังเก็บไว้เป็นข้อมูลสำรองตอนต่อฐานข้อมูลไม่ได้และโหมด GitHub Pages)

CREATE TABLE life_photos (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  media_id      INT UNSIGNED NULL,
  image_url     VARCHAR(1000) NULL,
  default_image VARCHAR(255) NULL,
  caption_th    VARCHAR(300) NOT NULL DEFAULT '',
  caption_en    VARCHAR(300) NULL,
  link_url      VARCHAR(1000) NULL,     -- กดภาพแล้วไปที่ไหน ว่าง = กดไม่ได้
  size          VARCHAR(12)  NOT NULL DEFAULT 'auto',
  ratio_w       SMALLINT UNSIGNED NULL, -- สัดส่วนภาพจริง (ใช้กับ size = auto)
  ratio_h       SMALLINT UNSIGNED NULL,
  focal_x       TINYINT UNSIGNED NOT NULL DEFAULT 50,
  focal_y       TINYINT UNSIGNED NOT NULL DEFAULT 50,
  sort_order    INT          NOT NULL DEFAULT 0,
  is_active     TINYINT(1)   NOT NULL DEFAULT 1,
  updated_by    INT UNSIGNED NULL,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_life_order (is_active, sort_order),
  CONSTRAINT fk_life_media   FOREIGN KEY (media_id)   REFERENCES media (id)  ON DELETE SET NULL,
  CONSTRAINT fk_life_updater FOREIGN KEY (updated_by) REFERENCES admins (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE life_settings (
  id           TINYINT UNSIGNED NOT NULL DEFAULT 1,
  layout       VARCHAR(20) NOT NULL DEFAULT 'masonry', -- masonry grid bento carousel marquee
  animation    VARCHAR(20) NOT NULL DEFAULT 'parallax', -- parallax rise zoom reveal flip none
  max_photos   TINYINT UNSIGNED NOT NULL DEFAULT 20,
  columns      TINYINT UNSIGNED NOT NULL DEFAULT 4,      -- จอคอม (แท็บเล็ต/มือถือลดเอง)
  show_caption TINYINT(1)  NOT NULL DEFAULT 1,
  updated_by   INT UNSIGNED NULL,
  updated_at   DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_lifeset_updater FOREIGN KEY (updated_by) REFERENCES admins (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO life_settings (id) VALUES (1);

INSERT INTO life_photos (default_image, caption_th, caption_en, link_url, size, ratio_w, ratio_h, focal_x, sort_order) VALUES ('/img/site/life/ambassador.jpg', 'ทูตกิจกรรม PNRU Ambassador', 'PNRU Ambassadors', 'https://www.pnru.ac.th/album/674', 'auto', 270, 340, 55, 10);
INSERT INTO life_photos (default_image, caption_th, caption_en, link_url, size, ratio_w, ratio_h, focal_x, sort_order) VALUES ('/img/site/life/sports.jpg', 'กีฬามหาวิทยาลัย', 'University Games', 'https://www.pnru.ac.th/album/671', 'auto', 300, 420, 48, 20);
INSERT INTO life_photos (default_image, caption_th, caption_en, link_url, size, ratio_w, ratio_h, focal_x, sort_order) VALUES ('/img/site/life/friends.jpg', 'เพื่อนร่วมทีม', 'Teammates', 'https://www.pnru.ac.th/album/669', 'auto', 300, 210, 50, 30);
INSERT INTO life_photos (default_image, caption_th, caption_en, link_url, size, ratio_w, ratio_h, focal_x, sort_order) VALUES ('/img/site/life/waikhru.jpg', 'พิธีไหว้ครู', 'Wai Khru ceremony', 'https://www.pnru.ac.th/album/675', 'auto', 360, 470, 40, 40);
INSERT INTO life_photos (default_image, caption_th, caption_en, link_url, size, ratio_w, ratio_h, focal_x, sort_order) VALUES ('/img/site/life/volunteer.jpg', 'จิตอาสาประดิษฐ์ดอกไม้จันทน์', 'Volunteers making sandalwood flowers', 'https://www.pnru.ac.th/album/673', 'auto', 220, 220, 50, 50);
INSERT INTO life_photos (default_image, caption_th, caption_en, link_url, size, ratio_w, ratio_h, focal_x, sort_order) VALUES ('/img/site/life/workshop.jpg', 'พัฒนาบุคลิกภาพ', 'Personality workshop', 'https://www.pnru.ac.th/album/672', 'auto', 260, 330, 30, 60);
INSERT INTO life_photos (default_image, caption_th, caption_en, link_url, size, ratio_w, ratio_h, focal_x, sort_order) VALUES ('/img/site/life/huddle.jpg', 'ก่อนลงสนาม', 'Before the game', 'https://www.pnru.ac.th/album/671', 'auto', 330, 230, 50, 70);
INSERT INTO life_photos (default_image, caption_th, caption_en, link_url, size, ratio_w, ratio_h, focal_x, sort_order) VALUES ('/img/site/life/contest.jpg', 'ประกวดบอร์ดเกม', 'Board-game contest', 'https://www.pnru.ac.th/album/669', 'auto', 330, 250, 50, 80);
INSERT INTO life_photos (default_image, caption_th, caption_en, link_url, size, ratio_w, ratio_h, focal_x, sort_order) VALUES ('/img/site/life/stage.jpg', 'เวทีประกวดทูตกิจกรรม', 'Ambassador contest night', 'https://www.pnru.ac.th/album/674', 'auto', 290, 410, 50, 90);
INSERT INTO life_photos (default_image, caption_th, caption_en, link_url, size, ratio_w, ratio_h, focal_x, sort_order) VALUES ('/img/site/life/ceremony.jpg', 'ประเพณีของชาวพระนคร', 'PNRU traditions', 'https://www.pnru.ac.th/album/675', 'auto', 240, 300, 60, 100);
INSERT INTO life_photos (default_image, caption_th, caption_en, link_url, size, ratio_w, ratio_h, focal_x, sort_order) VALUES ('/img/site/life/sash.jpg', 'มอบสายสะพาย', 'Sash ceremony', 'https://www.pnru.ac.th/album/670', 'auto', 240, 190, 50, 110);
INSERT INTO life_photos (default_image, caption_th, caption_en, link_url, size, ratio_w, ratio_h, focal_x, sort_order) VALUES ('/img/site/life/flowers.jpg', 'ดอกไม้จันทน์จากนักศึกษา', 'Sandalwood flowers made by students', 'https://www.pnru.ac.th/album/673', 'auto', 280, 360, 70, 120);
INSERT INTO life_photos (default_image, caption_th, caption_en, link_url, size, ratio_w, ratio_h, focal_x, sort_order) VALUES ('/img/site/life/teamwork.jpg', 'ทีมออกแบบบอร์ดเกม', 'Board-game design team', 'https://www.pnru.ac.th/album/669', 'auto', 320, 240, 50, 130);
INSERT INTO life_photos (default_image, caption_th, caption_en, link_url, size, ratio_w, ratio_h, focal_x, sort_order) VALUES ('/img/site/life/desk.jpg', 'เวิร์กช็อปพัฒนาตนเอง', 'Self-development workshop', 'https://www.pnru.ac.th/album/672', 'auto', 320, 220, 50, 140);
INSERT INTO life_photos (default_image, caption_th, caption_en, link_url, size, ratio_w, ratio_h, focal_x, sort_order) VALUES ('/img/site/life/volleyball.jpg', 'วันแข่งขันกีฬา', 'Match day', 'https://www.pnru.ac.th/album/671', 'auto', 280, 390, 65, 150);
INSERT INTO life_photos (default_image, caption_th, caption_en, link_url, size, ratio_w, ratio_h, focal_x, sort_order) VALUES ('/img/site/life/lineup.jpg', 'ผู้เข้าประกวดทูตกิจกรรม', 'Ambassador finalists', 'https://www.pnru.ac.th/album/674', 'auto', 300, 250, 50, 160);
INSERT INTO life_photos (default_image, caption_th, caption_en, link_url, size, ratio_w, ratio_h, focal_x, sort_order) VALUES ('/img/site/life/group.jpg', 'พิธีส่งมอบดอกไม้จันทน์', 'Sandalwood flower handover', 'https://www.pnru.ac.th/album/676', 'auto', 300, 220, 50, 170);
