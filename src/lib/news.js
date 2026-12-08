// ดึงข่าวจากฐานข้อมูล SQLite; ถ้าเปิดฐานข้อมูลไม่ได้จะใช้ข่าวสำรองแทน หน้าเว็บจึงไม่พัง
// ใช้ที่: ฉากข่าวหน้าแรก, หน้า /news, หน้า /news/[id] และ /api/news.json
import { query, queryOne } from "./db.js";
import { CATEGORIES as FALLBACK_CATS, NEWS as FALLBACK_NEWS } from "../data/news-fallback.js";

const PUBLISHED = `n.status = 'published' AND n.published_at <= datetime('now', '+7 hours')`;

const LIST_SQL = `
  SELECT n.id, n.title, n.slug, n.excerpt, n.cover, n.is_featured, n.published_at,
         c.slug AS category_slug, c.name AS category_name
  FROM news n
  JOIN categories c ON c.id = n.category_id
  WHERE ${PUBLISHED}`;

/** บอกใน console (เฉพาะตอนพัฒนา) ว่าใช้ข่าวสำรอง จะได้รู้ว่าฐานข้อมูลมีปัญหา */
function warn(err) {
  if (import.meta.env.DEV) console.warn(`[news] ต่อฐานข้อมูลไม่ได้ ใช้ข่าวสำรองแทน: ${err.code ?? err.message}`);
}

/** หมวดข่าวทั้งหมด เรียงตามลำดับที่ตั้งไว้ */
export function getCategories() {
  try {
    return query("SELECT id, slug, name FROM categories ORDER BY sort_order, id");
  } catch {
    return FALLBACK_CATS;
  }
}

/**
 * ข้อมูลสำหรับฉากข่าวบนหน้าแรก
 * แต่ละหมวด: latest = ข่าวล่าสุดของหมวด (การ์ดใหญ่) และ items = ข่าวถัดมาอีก perCategory ข่าว
 * @returns {{ categories: any[], byCategory: Record<string, { latest: any, items: any[] }>, source: 'db'|'fallback' }}
 */
export function getHomeNews(perCategory = 4) {
  try {
    const categories = query("SELECT id, slug, name FROM categories ORDER BY sort_order, id");
    const rows = query(`${LIST_SQL} ORDER BY n.published_at DESC LIMIT 200`).map(toNews);
    return shape(categories, rows, perCategory, "db");
  } catch (err) {
    warn(err);
    return shape(FALLBACK_CATS, FALLBACK_NEWS, perCategory, "fallback");
  }
}

/**
 * รายการข่าวแบบแบ่งหน้า (หน้า /news และ API)
 * @param {{ category?: string, q?: string, page?: number|string, perPage?: number|string, lead?: number }} opts
 *   category = slug ของหมวด, q = คำค้นในหัวข้อ/เนื้อหาย่อ, page เริ่มที่ 1
 *   lead = จำนวนข่าวที่หน้าแรกได้เพิ่ม (เช่น 1 = การ์ดใหญ่ 1 ใบ + การ์ดปกติเต็มแถว) หน้าอื่นได้ perPage เท่าเดิม
 * @returns {{ items: any[], total: number, page: number, pages: number, perPage: number, source: 'db'|'fallback' }}
 */
export function listNews({ category, q, page = 1, perPage = 12, lead = 0 } = {}) {
  const per = Math.min(Math.max(Number(perPage) || 12, 1), 100);
  const extra = Math.max(Number(lead) || 0, 0);
  // หน้า 1 ได้ per + extra ข่าว หน้าต่อไปได้ per ข่าว
  const countPages = (total) => Math.max(Math.ceil(Math.max(total - extra, 0) / per), 1);
  const range = (p) => (p === 1 ? [0, per + extra] : [extra + (p - 1) * per, per]);
  const keyword = (q ?? "").trim().slice(0, 100);
  try {
    let where = "";
    const params = [];
    if (category) {
      where += " AND c.slug = ?";
      params.push(category);
    }
    if (keyword) {
      // ค้นแบบ "มีคำนี้อยู่ในข้อความ" (% และ _ ที่ผู้ใช้พิมพ์มาถือเป็นตัวอักษรธรรมดา)
      const like = `%${keyword.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
      where += " AND (n.title LIKE ? ESCAPE '\\' OR n.excerpt LIKE ? ESCAPE '\\')";
      params.push(like, like);
    }
    const { total } = queryOne(
      `SELECT COUNT(*) AS total FROM news n JOIN categories c ON c.id = n.category_id WHERE ${PUBLISHED}${where}`,
      params,
    );
    const pages = countPages(total);
    const cur = clampPage(page, pages);
    const [offset, limit] = range(cur);
    const items = query(`${LIST_SQL}${where} ORDER BY n.published_at DESC, n.id DESC LIMIT ? OFFSET ?`, [
      ...params,
      limit,
      offset,
    ]).map(toNews);
    return { items, total, page: cur, pages, perPage: per, source: "db" };
  } catch (err) {
    warn(err);
    const all = FALLBACK_NEWS.filter(
      (n) => (!category || n.category_slug === category) && (!keyword || n.title.includes(keyword)),
    );
    const pages = countPages(all.length);
    const cur = clampPage(page, pages);
    const [offset, limit] = range(cur);
    const items = all.slice(offset, offset + limit);
    return { items, total: all.length, page: cur, pages, perPage: per, source: "fallback" };
  }
}

/**
 * ข่าว 1 ข่าว (หน้า /news/[id]) ค้นจาก slug ก่อน ไม่เจอค่อยค้นจาก id
 * @returns {null | object} ข่าวสำรองจะมี url ไปเว็บเดิม (หน้าข่าวจะส่งต่อไปที่นั่น)
 */
export function getNews(key) {
  const k = String(key ?? "").slice(0, 200);
  try {
    const row = queryOne(
      `SELECT n.id, n.title, n.slug, n.excerpt, n.body, n.cover, n.is_featured, n.published_at, n.updated_at,
              c.slug AS category_slug, c.name AS category_name
       FROM news n JOIN categories c ON c.id = n.category_id
       WHERE ${PUBLISHED} AND (n.slug = ? OR n.id = ?)`,
      [k, /^\d+$/.test(k) ? Number(k) : -1],
    );
    return row ? toNews(row) : null;
  } catch (err) {
    warn(err);
    return FALLBACK_NEWS.find((n) => String(n.id) === k) ?? null;
  }
}

/** ข่าวอื่นในหมวดเดียวกัน (ไม่รวมข่าวที่กำลังอ่าน) */
export function getRelated(news, limit = 3) {
  try {
    return query(`${LIST_SQL} AND c.slug = ? AND n.id <> ? ORDER BY n.published_at DESC LIMIT ?`, [
      news.category_slug,
      news.id,
      limit,
    ]).map(toNews);
  } catch {
    return FALLBACK_NEWS.filter((n) => n.category_slug === news.category_slug && n.id !== news.id).slice(0, limit);
  }
}

/** เลขหน้าที่ใช้ได้จริง (พิมพ์เลขหน้ามั่วๆ มาก็ไม่พัง) */
function clampPage(page, pages) {
  const n = Math.floor(Number(page)) || 1;
  return Math.min(Math.max(n, 1), pages);
}

/** แปลงแถวจากฐานข้อมูลให้ใช้ง่าย: วันที่เป็น Date (เวลาไทย) และ is_featured เป็น true/false */
function toNews(row) {
  const date = (s) => (s ? new Date(`${s.replace(" ", "T")}+07:00`) : null);
  return {
    ...row,
    is_featured: row.is_featured === 1,
    published_at: date(row.published_at),
    ...(row.updated_at ? { updated_at: date(row.updated_at) } : {}),
  };
}

function shape(categories, rows, perCategory, source) {
  // rows เรียงจากใหม่ไปเก่าแล้ว: ข่าวแรกที่เจอของแต่ละหมวดคือข่าวล่าสุด
  const lists = Object.fromEntries(categories.map((c) => [c.slug, []]));
  for (const r of rows) {
    const list = lists[r.category_slug];
    if (list && list.length < perCategory + 1) list.push(r);
  }
  const byCategory = Object.fromEntries(
    Object.entries(lists).map(([slug, list]) => [slug, { latest: list[0] ?? null, items: list.slice(1) }]),
  );
  return { categories, byCategory, source };
}

/**
 * โหมด GitHub Pages: รายชื่อหน้าข่าวทั้งหมดที่ต้องสร้างเป็นไฟล์ (ใช้เป็น getStaticPaths ของหน้า /news/[slug])
 * ข่าวสำรองที่ลิงก์ไปเว็บเดิม (มี url) ไม่ต้องสร้างหน้า
 */
export function newsStaticPaths() {
  const { items } = listNews({ perPage: 100, lead: 900 });
  return items.filter((n) => !n.url).map((n) => ({ params: { slug: String(n.slug ?? n.id) } }));
}
