// ชีวิตในรั้ว PNRU (ฉากต่อจากคณะ หน้าแรก) ที่แก้ได้ในหลังบ้าน /admin/life
// ตาราง life_photos (ภาพ) + life_settings (รูปแบบการแสดง แถวเดียว)
// ต่อฐานข้อมูลไม่ได้ / โหมด GitHub Pages → ใช้ LIFE ใน src/data/site.js กับค่าตั้งต้น (คอลาจ + ลอยตามการเลื่อน)
import { query, queryOne } from "./db.js";
import { withBase } from "./links.js";
import { LIFE } from "../data/site.js";

/** รูปแบบการจัดวาง (เพิ่มแบบใหม่: เพิ่มที่นี่ + CSS ใน sections/life.css + สคริปต์ใน Life.astro ถ้าต้องใช้) */
export const LIFE_LAYOUTS = [
  { id: "masonry", label: "คอลาจสลับ", hint: "คอลัมน์สูงต่ำสลับกัน ภาพสูงตามสัดส่วนจริง (แบบเดิม)" },
  { id: "grid", label: "ตารางเท่ากัน", hint: "ทุกภาพขนาดเท่ากัน เรียงเป็นแถวเป็นคอลัมน์เรียบร้อย" },
  { id: "bento", label: "ภาพใหญ่-เล็ก", hint: "ภาพที่ตั้งขนาด ภาพเด่น/กว้าง/สูง กินหลายช่อง ที่เหลือเติมช่องว่างเอง" },
  { id: "carousel", label: "แถวเลื่อนข้าง", hint: "ภาพเรียงแถวเดียว ปัด ลาก หรือกดลูกศรเลื่อนดู" },
  { id: "marquee", label: "แถบวิ่งอัตโนมัติ", hint: "ภาพวิ่งไปทางซ้ายต่อเนื่อง ชี้เมาส์หรือแตะแล้วหยุด" },
];
/** แอนิเมชันตอนภาพเข้าจอ / ระหว่างเลื่อน */
export const LIFE_ANIMS = [
  { id: "parallax", label: "ลอยตามการเลื่อน", hint: "คอลัมน์และภาพขยับเร็วช้าไม่เท่ากันตอนเลื่อนหน้า (แบบเดิม)" },
  { id: "rise", label: "ลอยขึ้นทีละภาพ", hint: "ภาพค่อยๆ ลอยขึ้นและชัดทีละภาพตอนเลื่อนถึง" },
  { id: "zoom", label: "ซูมเข้า", hint: "ภาพขยายจากเล็กเป็นขนาดจริงทีละภาพ" },
  { id: "reveal", label: "เปิดม่าน", hint: "ภาพเปิดจากล่างขึ้นบนทีละภาพ" },
  { id: "flip", label: "พลิกเข้า", hint: "ภาพพลิกแบบ 3 มิติเข้ามาทีละภาพ" },
  { id: "none", label: "นิ่ง", hint: "ไม่มีแอนิเมชัน" },
];
/** ขนาดกรอบของแต่ละภาพ [กว้าง, สูง] · auto = ตามภาพจริง · big = ภาพเด่น (กินพื้นที่มากในแบบภาพใหญ่-เล็ก) */
export const LIFE_SIZES = [
  { id: "auto", label: "ตามภาพจริง", ratio: null },
  { id: "portrait", label: "แนวตั้ง 3:4", ratio: [3, 4] },
  { id: "landscape", label: "แนวนอน 4:3", ratio: [4, 3] },
  { id: "square", label: "จัตุรัส 1:1", ratio: [1, 1] },
  { id: "tall", label: "แนวตั้งสูง 9:16", ratio: [9, 16] },
  { id: "wide", label: "แนวนอนกว้าง 16:9", ratio: [16, 9] },
  { id: "big", label: "ภาพเด่น (ใหญ่ 1:1)", ratio: [1, 1] },
];
export const LIFE_MAX = 40;
export const LIFE_DEFAULT = { layout: "masonry", animation: "parallax", max_photos: 20, columns: 4, show_caption: 1 };

const pick = (list, v) => (list.some((x) => x.id === v) ? v : list[0].id);
const clamp = (v, lo, hi, d) => Math.max(lo, Math.min(hi, Number.parseInt(v, 10) || d));

/** ค่าตั้งจากฐานข้อมูล/ฟอร์ม/ลิงก์ตัวอย่าง → ค่าที่ใช้ได้เสมอ */
export function lifeSettings(s = {}) {
  return {
    layout: pick(LIFE_LAYOUTS, s.layout),
    animation: pick(LIFE_ANIMS, s.animation),
    max_photos: clamp(s.max_photos, 1, LIFE_MAX, LIFE_DEFAULT.max_photos),
    columns: clamp(s.columns, 2, 6, LIFE_DEFAULT.columns),
    show_caption: s.show_caption == null ? 1 : Number(s.show_caption) ? 1 : 0,
  };
}

/**
 * @typedef {{ src: string, caption: {th:string,en:string}, link: string|null, size: string,
 *   w: number, h: number, focal: string }} LifePhoto
 */

/** สัดส่วนกรอบ [กว้าง, สูง] ของภาพ */
export function lifeRatio(size, w, h) {
  const r = LIFE_SIZES.find((s) => s.id === size)?.ratio;
  if (r) return r;
  return w && h ? [Number(w), Number(h)] : [4, 3];
}

/** แถวจากฐานข้อมูล → ภาพที่ Life.astro ใช้ (null = ไม่มีที่มาของภาพ) */
export function toLifePhoto(r) {
  const src = r.image ?? r.image_url ?? (r.default_image ? withBase(r.default_image) : null);
  if (!src) return null;
  const size = pick(LIFE_SIZES, r.size);
  const [w, h] = lifeRatio(size, r.ratio_w ?? r.mw, r.ratio_h ?? r.mh);
  return {
    src,
    caption: { th: r.caption_th ?? "", en: r.caption_en || r.caption_th || "" },
    link: r.link_url || null,
    size,
    w,
    h,
    focal: `${r.focal_x ?? 50}% ${r.focal_y ?? 50}%`,
  };
}

function fromCode() {
  const photos = LIFE.flatMap((c) => c.items).map((p) => ({
    src: withBase(`/img/site/life/${p.img}.jpg`),
    caption: p.t,
    link: p.u,
    size: "auto",
    w: p.w,
    h: p.h,
    focal: p.pos ? `${p.pos.split(" ")[0]} 50%` : "50% 50%",
  }));
  return { settings: lifeSettings(LIFE_DEFAULT), photos };
}

const SELECT = `SELECT l.*, m.path AS image, m.width AS mw, m.height AS mh
  FROM life_photos l LEFT JOIN media m ON m.id = l.media_id`;

/**
 * ค่าตั้งและภาพที่แสดงอยู่ (ไม่เกินจำนวนที่ตั้งไว้)
 * @param {Partial<typeof LIFE_DEFAULT>} [override] ค่าตั้งชั่วคราว (หน้าดูตัวอย่างในหลังบ้าน ยังไม่บันทึก)
 * @returns {Promise<{ settings: ReturnType<typeof lifeSettings>, photos: LifePhoto[] }>}
 */
export async function getLife(override = {}) {
  if (import.meta.env.STATIC_SITE) return fromCode();
  try {
    const saved = (await queryOne("SELECT * FROM life_settings WHERE id = 1")) ?? LIFE_DEFAULT;
    const settings = lifeSettings({ ...saved, ...override });
    const rows = await query(`${SELECT} WHERE l.is_active = 1 ORDER BY l.sort_order, l.id`);
    const photos = rows.map(toLifePhoto).filter(Boolean).slice(0, settings.max_photos);
    return { settings, photos };
  } catch {
    return fromCode(); // ต่อฐานข้อมูลไม่ได้ (หรือยังไม่ได้รัน migration 015)
  }
}
