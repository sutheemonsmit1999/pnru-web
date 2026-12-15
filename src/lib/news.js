// ดึงข่าวจากฐานข้อมูล MySQL; ถ้าต่อฐานข้อมูลไม่ได้จะใช้ข่าวสำรองแทน หน้าเว็บจึงไม่พัง
// ใช้ที่: ฉากข่าวหน้าแรก, หน้า /news, หน้า /news/[id] และ /api/news.json
// ทุกฟังก์ชันเป็น async: เรียกด้วย await
import { query, queryOne } from "./db.js";
import { search as fuzzy } from "../scripts/search/search-match.js";
import { CATEGORIES as FALLBACK_CATS, NEWS as FALLBACK_NEWS } from "../data/news-fallback.js";

// NOW() เป็นเวลาไทย (db.js ตั้ง time_zone = +07:00 ให้ทุก connection)
// ข่าวที่แสดงบนเว็บ: เผยแพร่แล้ว ถึงวันเผยแพร่ และไม่อยู่ในถังขยะ (deleted_at)
const PUBLISHED = `n.status = 'published' AND n.published_at <= NOW() AND n.deleted_at IS NULL`;

const LIST_SQL = `
  SELECT n.id, n.title, n.slug, n.excerpt, n.doc_no, n.issuer, n.closes_at, n.details, n.links,
         n.cover, n.is_featured, n.published_at, n.updated_at,
         c.slug AS category_slug, c.name AS category_name
  FROM news n
  JOIN categories c ON c.id = n.category_id
  WHERE ${PUBLISHED}`;

/** บอกใน console (เฉพาะตอนพัฒนา) ว่าใช้ข่าวสำรอง จะได้รู้ว่าฐานข้อมูลมีปัญหา */
let warned = false;
function warn(err) {
  if (import.meta.env?.DEV && !warned) {
    warned = true; // บอกครั้งเดียวพอ ไม่ให้ console รก
    console.warn(`[news] ต่อฐานข้อมูลไม่ได้ ใช้ข่าวสำรองแทน: ${err.code ?? err.message}`);
  }
}

/** หมวดข่าวทั้งหมด เรียงตามลำดับที่ตั้งไว้ */
export async function getCategories() {
  try {
    return await query("SELECT id, slug, name FROM categories ORDER BY sort_order, id");
  } catch {
    return FALLBACK_CATS;
  }
}

/**
 * ข้อมูลสำหรับฉากข่าวบนหน้าแรก
 * แต่ละหมวด: latest = ข่าวล่าสุดของหมวด (การ์ดใหญ่) และ items = ข่าวถัดมาอีก perCategory ข่าว
 * @returns {Promise<{ categories: any[], byCategory: Record<string, { latest: any, items: any[] }>, source: 'db'|'fallback' }>}
 */
export async function getHomeNews(perCategory = 4) {
  try {
    const categories = await query("SELECT id, slug, name FROM categories ORDER BY sort_order, id");
    const rows = (await query(`${LIST_SQL} ORDER BY n.published_at DESC LIMIT 200`)).map(toNews);
    return shape(categories, rows, perCategory, "db");
  } catch (err) {
    warn(err);
    return shape(FALLBACK_CATS, FALLBACK_NEWS, perCategory, "fallback");
  }
}

/**
 * รายการข่าวแบบแบ่งหน้า (หน้า /news และ API)
 * @param {{ category?: string, q?: string, page?: number|string|null, perPage?: number|string|null, lead?: number }} opts
 *   category = slug ของหมวด, q = คำค้นในหัวข้อ/เนื้อหาย่อ, page เริ่มที่ 1
 *   lead = จำนวนข่าวที่หน้าแรกได้เพิ่ม (เช่น 1 = การ์ดใหญ่ 1 ใบ + การ์ดปกติเต็มแถว) หน้าอื่นได้ perPage เท่าเดิม
 * คำค้นหลายคำ = ต้องเจอทุกคำ ไม่เจอเลย = แสดงข่าวที่ใกล้เคียง (พิมพ์ผิดนิดหน่อย) และตอบ near: true
 * @returns {Promise<{ items: any[], total: number, page: number, pages: number, perPage: number, near: boolean, source: 'db'|'fallback' }>}
 */
export async function listNews({ category, q, page = 1, perPage = 12, lead = 0 } = {}) {
  const per = Math.min(Math.max(Number(perPage) || 12, 1), 100);
  const extra = Math.max(Number(lead) || 0, 0);
  // หน้า 1 ได้ per + extra ข่าว หน้าต่อไปได้ per ข่าว
  const countPages = (total) => Math.max(Math.ceil(Math.max(total - extra, 0) / per), 1);
  const range = (p) => (p === 1 ? [0, per + extra] : [extra + (p - 1) * per, per]);
  const keyword = (q ?? "").trim().slice(0, 100);
  // หลายคำคั่นด้วยเว้นวรรค = ต้องเจอทุกคำ
  const words = keyword.split(/\s+/).filter(Boolean).slice(0, 8);
  /** แบ่งหน้าจากรายการที่ได้ทั้งหมด (ข่าวสำรอง และข่าวใกล้เคียง) */
  const paged = (all, near, source) => {
    const pages = countPages(all.length);
    const cur = clampPage(page, pages);
    const [offset, limit] = range(cur);
    return {
      items: all.slice(offset, offset + limit),
      total: all.length,
      page: cur,
      pages,
      perPage: per,
      near,
      source,
    };
  };
  try {
    let where = "";
    const params = [];
    if (category) {
      where += " AND c.slug = ?";
      params.push(category);
    }
    for (const w of words) {
      // ค้นแบบ "มีคำนี้อยู่ในข้อความ": % _ \ ที่ผู้ใช้พิมพ์มาถือเป็นตัวอักษรธรรมดา (MySQL ใช้ \ เป็นตัว escape ของ LIKE)
      const like = `%${w.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
      where += " AND (n.title LIKE ? OR n.excerpt LIKE ?)";
      params.push(like, like);
    }
    const count = await queryOne(
      `SELECT COUNT(*) AS total FROM news n JOIN categories c ON c.id = n.category_id WHERE ${PUBLISHED}${where}`,
      params,
    );
    const total = Number(count.total);
    if (!total && keyword) {
      // ไม่เจอตรงๆ: หาข่าวที่ใกล้เคียงจากข่าวล่าสุด 500 ข่าว (ในหมวดที่เลือก)
      const rows = await query(
        `${LIST_SQL}${category ? " AND c.slug = ?" : ""} ORDER BY n.published_at DESC LIMIT 500`,
        category ? [category] : [],
      );
      return paged(closest(rows.map(toNews), keyword), true, "db");
    }
    const pages = countPages(total);
    const cur = clampPage(page, pages);
    const [offset, limit] = range(cur);
    const rows = await query(`${LIST_SQL}${where} ORDER BY n.published_at DESC, n.id DESC LIMIT ? OFFSET ?`, [
      ...params,
      limit,
      offset,
    ]);
    return { items: rows.map(toNews), total, page: cur, pages, perPage: per, near: false, source: "db" };
  } catch (err) {
    warn(err);
    const inCat = FALLBACK_NEWS.filter((n) => !category || n.category_slug === category);
    const text = (n) => `${n.title} ${n.excerpt ?? ""}`.toLowerCase();
    const all = inCat.filter((n) => words.every((w) => text(n).includes(w.toLowerCase())));
    if (!all.length && keyword) return paged(closest(inCat, keyword), true, "fallback");
    return paged(all, false, "fallback");
  }
}

/** ข่าวที่ใกล้เคียงคำค้น เรียงจากใกล้ที่สุด (วิธีเทียบเดียวกับช่องค้นหาทั้งเว็บ src/scripts/search/search-match.js) */
function closest(list, keyword) {
  const items = list.map((n) => ({ t: n.title, k: n.excerpt ?? "", n }));
  return fuzzy(items, keyword, 200).map((x) => x.n);
}

/**
 * ข่าว 1 ข่าว (หน้า /news/[id]) ค้นจาก slug ก่อน ไม่เจอค่อยค้นจาก id
 * @returns {Promise<null | object>}
 */
export async function getNews(key) {
  const k = String(key ?? "").slice(0, 200);
  try {
    const row = await queryOne(
      `SELECT n.id, n.title, n.slug, n.excerpt, n.doc_no, n.issuer, n.closes_at, n.details, n.links,
              n.body, n.cover, n.is_featured, n.published_at, n.updated_at,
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
export async function getRelated(news, limit = 3) {
  try {
    const rows = await query(`${LIST_SQL} AND c.slug = ? AND n.id <> ? ORDER BY n.published_at DESC LIMIT ?`, [
      news.category_slug,
      news.id,
      limit,
    ]);
    return rows.map(toNews);
  } catch {
    return FALLBACK_NEWS.filter((n) => n.category_slug === news.category_slug && n.id !== news.id).slice(0, limit);
  }
}

/** เลขหน้าที่ใช้ได้จริง (พิมพ์เลขหน้ามั่วๆ มาก็ไม่พัง) */
function clampPage(page, pages) {
  const n = Math.floor(Number(page)) || 1;
  return Math.min(Math.max(n, 1), pages);
}

/** ช่อง JSON: mysql2 แปลงให้เป็น object อยู่แล้ว แต่กันไว้เผื่อได้มาเป็นข้อความ (ข้อความผิดรูปแบบ = ไม่มีข้อมูล) */
function json(v) {
  if (v == null || typeof v === "object") return v ?? null;
  try {
    return JSON.parse(v);
  } catch {
    return null;
  }
}

/** แปลงแถวจากฐานข้อมูลให้ใช้ง่าย: วันที่เป็น Date (เวลาไทย), is_featured เป็น true/false, details/links เป็น object */
function toNews(row) {
  const date = (s) => (s ? new Date(`${s.replace(" ", "T")}+07:00`) : null);
  return {
    ...row,
    is_featured: Number(row.is_featured) === 1,
    published_at: date(row.published_at),
    updated_at: date(row.updated_at),
    closes_at: date(row.closes_at),
    details: json(row.details),
    links: json(row.links),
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
 */
export async function newsStaticPaths() {
  const { items } = await listNews({ perPage: 100, lead: 900 });
  return items.map((n) => ({ params: { slug: String(n.slug ?? n.id) } }));
}
