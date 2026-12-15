// แถบประกาศเด่น (บนสุดของทุกหน้า) และหน้าต้อนรับวันสำคัญ (หน้าแรก) ที่ตั้งในหลังบ้าน /admin/site
// แสดงเฉพาะรายการที่เปิดใช้และอยู่ในช่วงวันที่ตั้งไว้ หมดเวลาแล้วหายเอง
// โหมด GitHub Pages ไม่แสดง (เป็นไฟล์นิ่ง ไม่รู้เวลาปัจจุบันตอนเปิดหน้า)
import { query, queryOne } from "./db.js";

/** อยู่ในช่วงเวลาที่ตั้งไว้ (ว่าง = ไม่จำกัด) */
const LIVE =
  "x.is_active = 1 AND (x.starts_at IS NULL OR x.starts_at <= NOW()) AND (x.ends_at IS NULL OR x.ends_at > NOW())";

/**
 * แถบประกาศที่กำลังแสดง เรียงตามลำดับที่ตั้ง
 * @returns {Promise<{ id: number, text: string, textEn: string | null, link: string | null, newsKey: string | null }[]>}
 */
export async function getLiveNotices() {
  if (import.meta.env.STATIC_SITE) return [];
  try {
    const rows = await query(
      `SELECT x.id, x.text, x.text_en, x.link, n.slug, n.id AS news_id
         FROM home_notices x
         LEFT JOIN news n ON n.id = x.news_id AND n.status = 'published' AND n.deleted_at IS NULL
        WHERE ${LIVE}
        ORDER BY x.sort_order, x.id
        LIMIT 5`,
    );
    return rows.map((r) => ({
      id: r.id,
      text: r.text,
      textEn: r.text_en,
      link: r.link,
      newsKey: r.news_id ? String(r.slug ?? r.news_id) : null,
    }));
  } catch {
    return []; // ต่อฐานข้อมูลไม่ได้ ก็ไม่แสดงแถบ
  }
}

/**
 * หน้าต้อนรับที่กำลังแสดง (ถ้ามีหลายอัน ใช้อันที่เริ่มล่าสุด)
 * @returns {Promise<{ id: number, title: string, message: string | null, image: string | null, alt: string | null, link: string | null, version: string } | null>}
 */
export async function getLiveSplash() {
  if (import.meta.env.STATIC_SITE) return null;
  try {
    const r = await queryOne(
      `SELECT x.id, x.title, x.message, x.alt, x.link, x.updated_at, m.path AS image
         FROM splashes x LEFT JOIN media m ON m.id = x.media_id
        WHERE ${LIVE}
        ORDER BY COALESCE(x.starts_at, x.created_at) DESC, x.id DESC
        LIMIT 1`,
    );
    if (!r) return null;
    // version: แก้หน้าต้อนรับแล้วคนที่ปิดไปแล้ววันนี้จะเห็นอีกครั้ง
    return { ...r, version: `${r.id}-${String(r.updated_at).replace(/\D/g, "")}` };
  } catch {
    return null;
  }
}
