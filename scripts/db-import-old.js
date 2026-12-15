// ย้ายข้อมูลจากฐานข้อมูลเว็บเดิม (pnru_old) มาไว้ในฐานข้อมูลเว็บใหม่: npm run db:import-old
//
// - ต้องรัน npm run db:migrate ก่อน (ต้องมีตารางของ 003_backend.sql)
// - ผู้ใช้ใน .env ต้องอ่านฐานข้อมูลเดิมได้: GRANT SELECT ON pnru_old.* TO 'pnru_app'@'localhost';
// - ชื่อฐานข้อมูลเดิมตั้งได้ที่ OLD_DB_NAME ใน .env (ค่าเริ่มต้น pnru_old)
// - รันซ้ำได้: ทุกแถวอ้างอิงด้วย legacy_id รันใหม่จะอัปเดตแถวเดิม ไม่เกิดแถวซ้ำ
// - ไม่ย้ายรหัสผ่าน: บัญชีผู้ดูแลที่ย้ายมาถูกปิดไว้ และต้องตั้งรหัสใหม่ก่อนใช้
// - ไม่ย้ายเว็บบอร์ด, ผู้ใช้ทั่วไป (permission = 0), password_resets และตารางระบบของ Laravel
// - ไฟล์จริง (รูป, PDF) ไม่ได้อยู่ในฐานข้อมูล: ตาราง media เก็บ path ใหม่ /uploads/legacy/... ไว้ก่อน
//   ต้องคัดลอกโฟลเดอร์ storage จากเซิร์ฟเวอร์เว็บเดิมมาไว้ที่ public/uploads/legacy/ ทีหลัง
// - พิมพ์แค่จำนวนแถว ไม่พิมพ์ชื่อหรืออีเมลของใคร
// ตารางจับคู่ช่องเดิม → ใหม่ อยู่ที่ docs/db-design.md
import mysql from "mysql2/promise";
import { dbConfig } from "../src/lib/db.js";

const config = dbConfig();
const OLD_DB = process.env.OLD_DB_NAME || "pnru_old";
if (!config.database) {
  console.error("ตั้งค่า DB_NAME ใน .env ก่อน ดูตัวอย่างที่ .env.example");
  process.exit(1);
}

// หมวดข่าวเดิม (id ใน announcement_types) → slug หมวดใหม่ ผู้ใช้ตัดสินใจ 2026-12-14
// 1 ข่าวประชาสัมพันธ์ กับ 9 PNRU News รวมเป็นข่าวมหาวิทยาลัย · 7, 8 เป็นหมวดทดสอบ ไม่ย้าย
const CATEGORY_MAP = { 1: "news", 9: "news", 6: "announcement", 2: "admission", 3: "procurement", 4: "jobs" };

// ผู้ดูแลเดิม: permission ยิ่งสูงสิทธิ์ยิ่งมาก (31 = ครบ, 2079 = ครบ + พิเศษ) ที่เหลือเป็นบรรณาธิการ
// อัลบั้มที่เคยแสดงในหน้าแรก: เลขอัลบั้มเดิม → [ชื่อภาษาอังกฤษ, อัลบั้มเต็มบน Facebook]
const FB = "https://www.facebook.com/media/set/?type=3&set=a.";
const ALBUM_EXTRAS = {
  676: ["Handover of sandalwood flowers at the Integrated Professional Experience Building", FB + "1662554502337511"],
  675: [
    "Royal seal procession, Wai Khru ceremony and orientation for weekend-program students",
    FB + "1591157809712278",
  ],
  674: ["The 10th PNRU Ambassador contest", FB + "1588784979949561"],
  673: ["Volunteers making sandalwood flowers", FB + "1644413110818317"],
  672: ["Workshop on personality, public speaking and self-expression", FB + "1640960104496951"],
  671: ["The 52nd Thailand University Games, qualifying round", FB + "1636606404932321"],
  670: ["Sash ceremony for PNRU Ambassadors", FB + "1639377917988503"],
  669: ["Board-game learning media contest using the social engineer process", FB + "1551089143719145"],
};

const roleOf = (permission) => (permission >= 31 ? "admin" : "editor");

let oldDb;
let newDb;
try {
  newDb = await mysql.createConnection(config);
  oldDb = await mysql.createConnection({ ...config, database: OLD_DB });
} catch (err) {
  console.error(`ต่อ MySQL ไม่ได้ (${err.code ?? err.message})`);
  if (err.code === "ER_DBACCESS_DENIED_ERROR") {
    console.error(`ผู้ใช้ใน .env ยังอ่าน ${OLD_DB} ไม่ได้ ให้รัน: GRANT SELECT ON ${OLD_DB}.* TO '${config.user}'@'localhost';`);
  }
  process.exit(1);
}

/** อ่าน SELECT จากฐานข้อมูลเดิม */
const old = async (sql) => (await oldDb.query(sql))[0];
/** รัน SQL ในฐานข้อมูลใหม่ */
const run = async (sql, params) => (await newDb.query(sql, params))[0];

// ───────────────────────── ตัวช่วยแปลงข้อมูล ─────────────────────────

/** เว็บเดิมเก็บข้อความเป็น JSON สองภาษา {"th": "...", "en": "..."} ดึงภาษาที่ต้องการออกมา */
function lang(value, key) {
  if (value == null || value === "") return null;
  try {
    const obj = JSON.parse(value);
    if (obj && typeof obj === "object") {
      const text = obj[key];
      return typeof text === "string" && text.trim() !== "" ? text.trim() : null;
    }
  } catch {
    // ไม่ใช่ JSON: เป็นข้อความธรรมดา ถือเป็นภาษาไทย
  }
  return key === "th" && String(value).trim() !== "" ? String(value).trim() : null;
}
const th = (v) => lang(v, "th");
const en = (v) => lang(v, "en");

/**
 * HTML ของเว็บเดิม → ข้อความธรรมดา (เว็บใหม่เก็บเนื้อข่าวเป็นข้อความ เว้นบรรทัดว่าง = ขึ้นย่อหน้าใหม่)
 * ลิงก์เก็บเป็น URL เปล่า หน้าอ่านข่าวจะทำเป็นลิงก์ให้เอง
 * ลิงก์ไปไฟล์บนเว็บเดิม (/storage/...) ไม่เก็บในเนื้อข่าว: ส่งให้ onFile(path, label) ไปใส่เป็นไฟล์แนบแทน
 */
function htmlToText(html, onFile = () => {}) {
  if (!html) return null;
  const entities = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", "#39": "'" };
  const text = String(html)
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
    .replace(/<a\s[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (all, href, label) => {
      const plain = label.replace(/<[^>]+>/g, "").trim();
      const file = storagePath(href);
      if (file) {
        onFile(file, plain);
        return plain;
      }
      return plain && plain !== href ? `${plain} ${href}` : href;
    })
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<\/(p|div|h[1-6]|li|tr|table|ul|ol|blockquote)>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&(#\d+|#x[0-9a-f]+|[a-z]+|#39);/gi, (all, name) => {
      if (name[0] === "#") {
        const code = name[1].toLowerCase() === "x" ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
        return Number.isFinite(code) ? String.fromCodePoint(code) : all;
      }
      return entities[name.toLowerCase()] ?? all;
    })
    // URL ไฟล์ของเว็บเดิมที่พิมพ์ไว้เปล่าๆ (บางข่าววางติดกันหลายอัน จึงตัดที่นามสกุลไฟล์)
    .replace(/https?:\/\/(?:www\.)?pnru\.ac\.th\/storage\/[^\s"'<>]+?\.(?:pdf|jpe?g|png|gif|docx?|xlsx?)/gi, (url) => {
      onFile(storagePath(url), "");
      return "";
    })
    .replace(/[^\S\n]+\n/g, "\n") // ช่องว่างท้ายบรรทัด (รวม &nbsp;)
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return text || null;
}

/** ตัดข้อความไม่ให้ยาวเกินช่องในตาราง */
const cut = (text, max) => (text == null ? null : String(text).slice(0, max));

/** วันที่ 'YYYY-MM-DD' → 'YYYY-MM-DD 00:00:00' */
const day = (date) => (date ? `${date} 00:00:00` : null);

/** path ไฟล์ของเว็บเดิม (เช่น album/abc.jpg) → path ในเว็บใหม่ */
const legacyUrl = (path) => `/uploads/legacy/${path.replace(/^\/+/, "")}`;

/** ลิงก์ไปไฟล์บนเว็บเดิม (https://www.pnru.ac.th/storage/...) → path ไฟล์ ไม่ใช่ไฟล์เว็บเดิมได้ null */
function storagePath(url) {
  const m = /^https?:\/\/(?:www\.)?pnru\.ac\.th\/storage\/(.+)$/i.exec(url ?? "");
  return m ? decodeURI(m[1]) : null;
}

const MIME = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};
const extOf = (path) => (/\.([a-z0-9]+)$/i.exec(path)?.[1] ?? "").toLowerCase();

/** อ่าน JSON array ของ path ไฟล์ (เช่น albums.images) */
function fileList(value) {
  if (!value) return [];
  try {
    const list = JSON.parse(value);
    return Array.isArray(list) ? list.filter((p) => typeof p === "string" && p) : [];
  } catch {
    return [String(value)];
  }
}

// ───────────────────────── ทะเบียนไฟล์ (media) ─────────────────────────

const mediaId = new Map(); // path เดิม → media.id

/** ลงทะเบียนไฟล์ทั้งหมดครั้งเดียว (ใส่ทีละ 500 แถว) แล้วจำ id ไว้ */
async function registerFiles(paths) {
  const unique = [...new Set(paths.filter(Boolean))];
  for (let i = 0; i < unique.length; i += 500) {
    const rows = unique.slice(i, i + 500).map((p) => {
      const name = p.split("/").pop();
      return [cut(legacyUrl(p), 500), cut(name, 255), MIME[extOf(p)] ?? "application/octet-stream", cut(p, 500)];
    });
    await run("INSERT IGNORE INTO media (path, original_name, mime, legacy_path) VALUES ?", [rows]);
  }
  for (const row of await run("SELECT id, legacy_path FROM media WHERE legacy_path IS NOT NULL")) {
    mediaId.set(row.legacy_path, row.id);
  }
  return unique.length;
}
const media = (path) => (path ? (mediaId.get(path) ?? null) : null);

// ───────────────────────── เริ่มย้าย ─────────────────────────

const report = [];

try {
  // อ่านข้อมูลเดิมทั้งหมดก่อน
  const news = await old("SELECT * FROM announcements ORDER BY id");
  const pageGroups = await old("SELECT * FROM article_categories ORDER BY id");
  const pages = await old("SELECT * FROM articles ORDER BY id");
  const albumGroups = await old("SELECT * FROM galleries ORDER BY id");
  const albums = await old("SELECT * FROM albums ORDER BY id");
  const slides = await old("SELECT * FROM slides ORDER BY id");
  const quotes = await old("SELECT * FROM quotes ORDER BY id");
  const splashes = await old("SELECT * FROM splashes ORDER BY id");
  const admins = await old(
    "SELECT id, name, email, permission, created_at FROM users WHERE permission > 0 ORDER BY id",
  );

  // 1) ไฟล์ทุกไฟล์ที่อ้างถึง
  const files = [
    ...news.flatMap((n) => {
      const inBody = [];
      htmlToText(th(n.description), (path) => inBody.push(path));
      return [n.cover, n.attachments, storagePath(n.link), ...inBody];
    }),
    ...pages.flatMap((p) => [p.cover, ...fileList(p.attachments)]),
    ...albums.flatMap((a) => fileList(a.images)),
    ...slides.flatMap((s) => [s.background, s.background_mobile]),
    ...quotes.map((q) => q.image),
    ...splashes.map((s) => s.background),
  ];
  report.push(["ไฟล์ (media)", await registerFiles(files)]);

  // 2) หมวดข่าว
  const categoryId = {};
  for (const row of await run("SELECT id, slug FROM categories")) categoryId[row.slug] = row.id;
  for (const [legacy, slug] of Object.entries(CATEGORY_MAP)) {
    if (!categoryId[slug]) throw new Error(`ไม่พบหมวด ${slug} ในตาราง categories (รัน npm run db:seed ก่อน)`);
    await run(
      `INSERT INTO legacy_category_map (legacy_type_id, category_id) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE category_id = VALUES(category_id)`,
      [legacy, categoryId[slug]],
    );
  }

  // 3) ข่าว
  let newsCount = 0;
  for (const n of news) {
    const slug = CATEGORY_MAP[n.announcement_type_id];
    if (!slug) continue; // หมวดทดสอบ

    // ไฟล์แนบ + ลิงก์ → news.links
    const links = [];
    if (n.attachments) links.push({ label: "เอกสารแนบ", url: legacyUrl(n.attachments), kind: "pdf" });
    const linkFile = storagePath(n.link);
    if (linkFile && linkFile !== n.attachments) {
      links.push({ label: "เอกสารแนบ", url: legacyUrl(linkFile), kind: extOf(linkFile) === "pdf" ? "pdf" : "link" });
    } else if (n.link && !linkFile) {
      links.push({ label: "ลิงก์ที่เกี่ยวข้อง", url: n.link, kind: "link" });
    }
    // ไฟล์ที่ลิงก์อยู่ในเนื้อข่าว → ไฟล์แนบ (ไม่ซ้ำกับที่มีแล้ว)
    const body = htmlToText(th(n.description), (path, label) => {
      const url = legacyUrl(path);
      if (links.some((l) => l.url === url)) return;
      links.push({ label: cut(label, 200) || "เอกสารแนบ", url, kind: extOf(path) === "pdf" ? "pdf" : "link" });
    });

    await run(
      `INSERT INTO news (legacy_id, category_id, title, body, cover, links, is_featured, view_count, status,
                         published_at, created_at, updated_at, deleted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE category_id = VALUES(category_id), title = VALUES(title), body = VALUES(body),
         cover = VALUES(cover), links = VALUES(links), is_featured = VALUES(is_featured),
         view_count = VALUES(view_count), status = VALUES(status), published_at = VALUES(published_at),
         deleted_at = VALUES(deleted_at)`,
      [
        n.id,
        categoryId[slug],
        cut(th(n.title) ?? en(n.title) ?? "(ไม่มีหัวข้อ)", 500),
        body,
        n.cover ? cut(legacyUrl(n.cover), 500) : null,
        links.length ? JSON.stringify(links) : null,
        n.pinned ? 1 : 0,
        n.view_count ?? 0,
        n.active ? "published" : "archived",
        day(n.published_on) ?? n.created_at,
        n.created_at ?? day(n.published_on),
        n.updated_at ?? n.created_at ?? day(n.published_on),
        n.deleted_at,
      ],
    );
    newsCount++;
  }
  report.push(["ข่าว", newsCount]);

  // ลิงก์ที่ชี้ไปประกาศของเว็บเดิม (/announcement/{id}) → หน้าข่าวเดียวกันในเว็บใหม่
  const newsId = new Map(
    (await run("SELECT id, legacy_id FROM news WHERE legacy_id IS NOT NULL")).map((r) => [r.legacy_id, r.id]),
  );
  const OLD_NEWS_URL = /^https?:\/\/(?:www\.)?pnru\.ac\.th\/(?:index\.php\/)?announcement\/(\d+)/i;
  for (const row of await run("SELECT id, links FROM news WHERE links LIKE '%/announcement/%'")) {
    const links = (typeof row.links === "string" ? JSON.parse(row.links) : row.links)
      .map((l) => {
        const m = OLD_NEWS_URL.exec(l.url);
        if (!m) return l;
        const id = newsId.get(Number(m[1]));
        return id ? { ...l, label: "ข่าวที่เกี่ยวข้อง", url: `/news/${id}` } : null;
      })
      .filter(Boolean);
    await run("UPDATE news SET links = ? WHERE id = ?", [links.length ? JSON.stringify(links) : null, row.id]);
  }

  // 4) หมวดหน้าเนื้อหา + หน้าเนื้อหา
  for (const g of pageGroups) {
    await run(
      `INSERT INTO page_groups (legacy_id, slug, name, name_en, show_in_home, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name = VALUES(name), name_en = VALUES(name_en), show_in_home = VALUES(show_in_home),
         sort_order = VALUES(sort_order), is_active = VALUES(is_active)`,
      [
        g.id,
        `group-${g.id}`,
        cut(th(g.name) ?? en(g.name) ?? `หมวด ${g.id}`, 200),
        cut(en(g.name), 200),
        g.showInHome ? 1 : 0,
        g.order ?? 0,
        g.active && !g.deleted_at ? 1 : 0,
      ],
    );
  }
  const pageGroupId = new Map((await run("SELECT id, legacy_id FROM page_groups")).map((r) => [r.legacy_id, r.id]));
  for (const p of pages) {
    const keywords = [th(p.keyword), th(p.tag)].filter(Boolean).join(", ");
    const links = fileList(p.attachments).map((f) => ({
      label: "เอกสารแนบ",
      url: legacyUrl(f),
      kind: extOf(f) === "pdf" ? "pdf" : "link",
    }));
    await run(
      `INSERT INTO pages (legacy_id, group_id, slug, title, title_en, excerpt, excerpt_en, body, body_en, cover,
                          keywords, links, status, sort_order, view_count, published_at, created_at, updated_at, deleted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE group_id = VALUES(group_id), title = VALUES(title), title_en = VALUES(title_en),
         excerpt = VALUES(excerpt), excerpt_en = VALUES(excerpt_en), body = VALUES(body), body_en = VALUES(body_en),
         cover = VALUES(cover), keywords = VALUES(keywords), links = VALUES(links), status = VALUES(status),
         sort_order = VALUES(sort_order), view_count = VALUES(view_count), published_at = VALUES(published_at),
         deleted_at = VALUES(deleted_at)`,
      [
        p.id,
        pageGroupId.get(p.article_category_id) ?? null,
        `page-${p.id}`,
        cut(th(p.title) ?? en(p.title) ?? `หน้า ${p.id}`, 500),
        cut(en(p.title), 500),
        // เว็บใหม่เก็บเนื้อหาเป็นข้อความธรรมดา (หลังบ้านไม่แสดง tag HTML ของเว็บเดิม)
        htmlToText(th(p.description)),
        htmlToText(en(p.description)),
        htmlToText(th(p.content)),
        htmlToText(en(p.content)),
        p.cover ? cut(legacyUrl(p.cover), 500) : null,
        cut(keywords || null, 500),
        links.length ? JSON.stringify(links) : null,
        p.active ? "published" : "archived",
        p.order ?? 0,
        p.view_count ?? 0,
        day(p.published_on) ?? p.created_at,
        p.created_at ?? day(p.published_on),
        p.updated_at ?? p.created_at,
        p.deleted_at,
      ],
    );
  }
  report.push(["หมวดหน้าเนื้อหา", pageGroups.length], ["หน้าเนื้อหา", pages.length]);

  // 5) กลุ่มอัลบั้ม + อัลบั้ม + รูป
  for (const g of albumGroups) {
    await run(
      `INSERT INTO album_groups (legacy_id, slug, name, name_en, show_in_home, home_limit, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name = VALUES(name), name_en = VALUES(name_en), show_in_home = VALUES(show_in_home),
         home_limit = VALUES(home_limit), sort_order = VALUES(sort_order), is_active = VALUES(is_active)`,
      [
        g.id,
        `gallery-${g.id}`,
        cut(th(g.name) ?? en(g.name) ?? `กลุ่มภาพ ${g.id}`, 200),
        cut(en(g.name), 200),
        g.showInHome ? 1 : 0,
        g.limitInHome ?? null,
        g.order ?? 0,
        g.active && !g.deleted_at ? 1 : 0,
      ],
    );
  }
  const albumGroupId = new Map((await run("SELECT id, legacy_id FROM album_groups")).map((r) => [r.legacy_id, r.id]));
  let photoCount = 0;
  for (const a of albums) {
    const images = fileList(a.images);
    await run(
      `INSERT INTO albums (legacy_id, group_id, slug, title, title_en, description, cover_media_id, event_date, status,
                           view_count, sort_order, created_at, updated_at, deleted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE group_id = VALUES(group_id), title = VALUES(title), title_en = VALUES(title_en),
         description = VALUES(description), cover_media_id = VALUES(cover_media_id), event_date = VALUES(event_date),
         status = VALUES(status), view_count = VALUES(view_count), sort_order = VALUES(sort_order),
         deleted_at = VALUES(deleted_at)`,
      [
        a.id,
        albumGroupId.get(a.gallery_id) ?? null,
        `album-${a.id}`,
        cut(th(a.title) ?? en(a.title) ?? `อัลบั้ม ${a.id}`, 500),
        cut(en(a.title), 500),
        cut(htmlToText(th(a.description)), 60000),
        media(images[0]),
        a.published_on,
        a.active ? "published" : "archived",
        a.view_count ?? 0,
        a.order ?? 0,
        a.created_at ?? day(a.published_on),
        a.updated_at ?? a.created_at,
        a.deleted_at,
      ],
    );
    // รูปในอัลบั้ม: ลบของเดิมแล้วใส่ใหม่ตามลำดับ (รันซ้ำได้)
    const [{ id: albumId }] = await run("SELECT id FROM albums WHERE legacy_id = ?", [a.id]);
    await run("DELETE FROM album_photos WHERE album_id = ?", [albumId]);
    const seen = new Set();
    const rows = [];
    images.forEach((path, i) => {
      const id = media(path);
      if (id && !seen.has(id)) {
        seen.add(id);
        rows.push([albumId, id, i]);
      }
    });
    if (rows.length) await run("INSERT INTO album_photos (album_id, media_id, sort_order) VALUES ?", [rows]);
    photoCount += rows.length;
  }
  // ชื่ออังกฤษและลิงก์ Facebook ที่เคยพิมพ์เองไว้ใน src/data (ก่อนย้ายอัลบั้มเข้าฐานข้อมูล 2026-12-14) เว็บเดิมไม่มีข้อมูลนี้
  for (const [legacyId, [titleEn, url]] of Object.entries(ALBUM_EXTRAS)) {
    await run(
      "UPDATE albums SET title_en = COALESCE(title_en, ?), external_url = COALESCE(external_url, ?) WHERE legacy_id = ?",
      [titleEn, url, legacyId],
    );
  }
  report.push(["กลุ่มอัลบั้ม", albumGroups.length], ["อัลบั้ม", albums.length], ["รูปในอัลบั้ม", photoCount]);

  // 6) เมนู: ไม่ย้ายเมนูของเว็บเดิม (โครงสร้างไม่ตรงกับเว็บใหม่ ผู้ใช้สั่ง 2026-12-14)
  //    เมนูบนสุด ลิงก์ด่วน และลิงก์ท้ายเว็บของเว็บใหม่แก้ในโค้ด src/data/site.js
  report.push(["เมนู (ข้าม แก้ในโค้ด)", 0]);

  // 7) ภาพหลักหน้าแรก (สไลด์) + ภาพคำคม
  const slideSql = `INSERT INTO home_slides (legacy_table, legacy_id, kind, title, title_en, description, link, media_id,
                                             mobile_media_id, sort_order, is_active, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE title = VALUES(title), title_en = VALUES(title_en), description = VALUES(description),
       link = VALUES(link), media_id = VALUES(media_id), mobile_media_id = VALUES(mobile_media_id),
       sort_order = VALUES(sort_order), is_active = VALUES(is_active)`;
  for (const s of slides) {
    await run(slideSql, [
      "slides",
      s.id,
      "hero",
      cut(th(s.title), 500),
      cut(en(s.title), 500),
      th(s.description),
      cut(s.link, 1000),
      media(s.background),
      media(s.background_mobile),
      s.order ?? 0,
      s.active && !s.deleted_at ? 1 : 0,
      s.created_at ?? new Date(),
      s.updated_at ?? s.created_at ?? new Date(),
    ]);
  }
  for (const q of quotes) {
    await run(slideSql, [
      "quotes",
      q.id,
      "quote",
      null,
      null,
      null,
      null,
      media(q.image),
      null,
      q.order ?? 0,
      q.active && !q.deleted_at ? 1 : 0,
      q.created_at ?? new Date(),
      q.updated_at ?? q.created_at ?? new Date(),
    ]);
  }
  report.push(["สไลด์หน้าแรก", slides.length], ["ภาพคำคม", quotes.length]);

  // 8) หน้าต้อนรับ: HTML/CSS เดิมเก็บไว้ใน legacy_html ดูอ้างอิงเท่านั้น หน้าเว็บไม่นำไปแสดง
  for (const s of splashes) {
    const html = [s.stylesheet, th(s.content) ?? s.content].filter(Boolean).join("\n");
    await run(
      `INSERT INTO splashes (legacy_id, title, message, media_id, starts_at, is_active, legacy_html, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE title = VALUES(title), message = VALUES(message), media_id = VALUES(media_id),
         starts_at = VALUES(starts_at), is_active = VALUES(is_active), legacy_html = VALUES(legacy_html)`,
      [
        s.id,
        cut(th(s.title) ?? en(s.title) ?? `หน้าต้อนรับ ${s.id}`, 500),
        th(s.description),
        media(s.background),
        day(s.published_on),
        s.active && !s.deleted_at ? 1 : 0,
        html || null,
        s.created_at ?? new Date(),
        s.updated_at ?? s.created_at ?? new Date(),
      ],
    );
  }
  report.push(["หน้าต้อนรับ", splashes.length]);

  // 9) ผู้ดูแลระบบ: ไม่ย้ายรหัสผ่าน · '!' ไม่ใช่ bcrypt hash จึงเข้าสู่ระบบไม่ได้จนกว่าจะตั้งรหัสใหม่
  for (const u of admins) {
    await run(
      `INSERT INTO admins (legacy_id, username, password_hash, must_change_password, display_name, email, role,
                           is_active, created_at)
       VALUES (?, ?, '!', 1, ?, ?, ?, 0, ?)
       ON DUPLICATE KEY UPDATE display_name = VALUES(display_name), email = VALUES(email), role = VALUES(role)`,
      [
        u.id,
        `legacy${u.id}`,
        cut(u.name || `ผู้ใช้เดิม ${u.id}`, 100),
        cut(u.email?.trim().toLowerCase() || null, 190),
        roleOf(u.permission),
        u.created_at ?? new Date(),
      ],
    );
  }
  report.push(["ผู้ดูแลระบบ (ปิดไว้ ต้องตั้งรหัสใหม่)", admins.length]);

  // 10) ลิงก์เก่าของข่าว /announcement/{id เดิม} → /news/{id ใหม่}
  const redirects = (await run("SELECT id, legacy_id FROM news WHERE legacy_id IS NOT NULL")).map((r) => [
    `/announcement/${r.legacy_id}`,
    `/news/${r.id}`,
  ]);
  for (let i = 0; i < redirects.length; i += 500) {
    await run(
      `INSERT INTO redirects (old_path, new_path) VALUES ?
       ON DUPLICATE KEY UPDATE new_path = VALUES(new_path)`,
      [redirects.slice(i, i + 500)],
    );
  }
  report.push(["ลิงก์เก่า (redirects)", redirects.length]);

  console.log(`ย้ายข้อมูลจาก ${OLD_DB} → ${config.database} แล้ว`);
  for (const [name, n] of report) console.log(`  ${name}: ${n}`);
  console.log("ขั้นต่อไป: npm run files:copy-old (คัดลอกไฟล์จริง รูปย่อ ขนาดรูป และเอารูปซ้ำในอัลบั้มออก ต้องรันทุกครั้งหลังย้ายข้อมูล)");
} catch (err) {
  console.error(`ย้ายข้อมูลไม่ผ่าน: ${err.message}`);
  process.exitCode = 1;
} finally {
  await oldDb.end();
  await newDb.end();
}
