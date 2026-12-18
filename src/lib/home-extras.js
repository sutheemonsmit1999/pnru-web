// แถบประกาศเด่น (ส่วนหน้าหลัก เหนือกล่องค้นหา) และหน้าต้อนรับวันสำคัญ (หน้าแรก) ที่ตั้งในหลังบ้าน /admin/site
// แสดงเฉพาะรายการที่เปิดใช้และอยู่ในช่วงวันที่ตั้งไว้ หมดเวลาแล้วหายเอง
// โหมด GitHub Pages ไม่แสดง (เป็นไฟล์นิ่ง ไม่รู้เวลาปัจจุบันตอนเปิดหน้า)
import { query, queryOne } from "./db.js";

/**
 * ลูกเล่นข้อความของแถบประกาศ เลือกทีละประกาศในหลังบ้าน (ผู้ใช้สั่ง 2026-12-18 ขออย่างน้อยแบบละ 5)
 * ตัวเล่นอยู่ที่ src/scripts/notice-fx.js (ใช้ทั้งหน้าเว็บและพรีวิวหลังบ้าน) CSS อยู่ที่ src/styles/base/notice-fx.css
 * ทุกแบบ: ข้อความยาวเกินแถบ เลื่อนให้อ่านเองภายในแถบ ไม่ล้นออกนอกพื้นที่
 */
export const NOTICE_MOTION = [
  { id: "rise", label: "เลื่อนขึ้น", hint: "ข้อความเลื่อนขึ้นมาจากด้านล่าง" },
  { id: "type", label: "พิมพ์ทีละตัว", hint: "ข้อความขึ้นทีละตัวเหมือนกำลังพิมพ์" },
  { id: "marquee", label: "วิ่งตลอด", hint: "ข้อความวิ่งจากขวาไปซ้ายไม่หยุด" },
  { id: "fade", label: "จางเข้า", hint: "ข้อความค่อยๆ ชัดขึ้น" },
  { id: "pop", label: "ซูมเด้ง", hint: "ข้อความขยายเด้งเข้ามา" },
  { id: "wave", label: "ตัวอักษรเป็นคลื่น", hint: "ตัวอักษรขยับขึ้นลงทีละตัวเป็นคลื่น" },
  { id: "none", label: "นิ่ง", hint: "ไม่เคลื่อนไหว (ยาวเกินแถบยังเลื่อนให้อ่าน)" },
];
export const NOTICE_BLINK = [
  { id: "none", label: "ไม่กระพริบ", hint: "ข้อความปกติ" },
  { id: "pulse", label: "กระพริบช้า", hint: "ข้อความจางลงแล้วชัดขึ้นช้าๆ" },
  { id: "shine", label: "แสงทองวิ่ง", hint: "แสงสีทองวิ่งผ่านตัวอักษร" },
  { id: "glow", label: "เรืองแสง", hint: "ตัวอักษรเรืองแสงทองเป็นจังหวะ" },
  { id: "color", label: "สลับสี", hint: "ข้อความสลับสีขาวกับทอง" },
  { id: "tag", label: "ป้ายกระพริบ", hint: 'ป้าย "ประกาศ" กระพริบ กระดิ่งสั่น' },
  { id: "dot", label: "จุดแดงสด", hint: "มีจุดแดงกระพริบหน้าข้อความ เหมือนข่าวด่วน" },
];
const pick = (list, v, def) => (list.some((x) => x.id === v) ? v : def);
/** ค่าจากฐานข้อมูล/ฟอร์ม → id ที่ใช้ได้ */
export const noticeMotion = (v) => pick(NOTICE_MOTION, v, "rise");
export const noticeBlink = (v) => pick(NOTICE_BLINK, v, "none");

/** อยู่ในช่วงเวลาที่ตั้งไว้ (ว่าง = ไม่จำกัด) */
const LIVE =
  "x.is_active = 1 AND (x.starts_at IS NULL OR x.starts_at <= NOW()) AND (x.ends_at IS NULL OR x.ends_at > NOW())";

/**
 * แถบประกาศที่กำลังแสดง เรียงตามลำดับที่ตั้ง
 * @returns {Promise<{ id: number, text: string, textEn: string | null, link: string | null, newsKey: string | null,
 *   motion: string, blink: string }[]>}
 */
export async function getLiveNotices() {
  if (import.meta.env.STATIC_SITE) return [];
  try {
    const rows = await query(
      `SELECT x.id, x.text, x.text_en, x.link, x.motion, x.blink, n.slug, n.id AS news_id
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
      motion: noticeMotion(r.motion),
      blink: noticeBlink(r.blink),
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
