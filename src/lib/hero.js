// ภาพหลักหน้าแรก (ฉาก "หน้าหลัก") ที่ตั้งในหลังบ้าน /admin/site/hero
// - แสดงได้หลายภาพ (สไลด์เปลี่ยนเอง) ทุกรายการที่เปิดใช้และอยู่ในช่วงวันที่ สูงสุด MAX ภาพ
// - เรียงลำดับ: ภาพที่ตั้งวันเริ่มไว้ (เช่น ภาพวันสำคัญ) ขึ้นก่อน แล้วตามช่อง "ลำดับ" (เลขน้อยก่อน)
// - ไม่มีรายการ / ต่อฐานข้อมูลไม่ได้ / โหมด GitHub Pages → ภาพประจำเว็บ public/img/site/campus.jpg
import { query, queryOne } from "./db.js";
import { withBase } from "./links.js";
import { UI } from "../i18n/ui.js";

/** แสดงพร้อมกันได้สูงสุดกี่ภาพ (เยอะเกินคนดูไม่ครบ และหน้าเว็บโหลดช้า) */
export const MAX_HERO = 6;

/**
 * ลูกเล่นตอนภาพเปลี่ยนเข้ามา (เลือกทีละภาพในหลังบ้าน) · CSS อยู่ที่ src/styles/base/hero-fx.css
 * เพิ่มแบบใหม่: เพิ่มในรายการนี้ + เพิ่ม @keyframes hero-fx-<id> ใน hero-fx.css
 */
export const HERO_FX = [
  { id: "curtain", label: "เปิดม่าน", hint: "ภาพเลื่อนเปิดจากขวาไปซ้าย" },
  { id: "fade", label: "จางซ้อน", hint: "ภาพใหม่ค่อยๆ ชัดขึ้นทับภาพเดิม" },
  { id: "circle", label: "วงกลมขยาย", hint: "ภาพเปิดเป็นวงกลมจากจุดสำคัญของภาพ" },
  { id: "slide", label: "เลื่อนเข้า", hint: "ภาพใหม่เลื่อนเข้าจากขวา ภาพเดิมเลื่อนออกซ้าย" },
  { id: "flip", label: "พลิกการ์ด", hint: "ภาพหมุนพลิกเข้ามาแบบ 3 มิติ" },
  { id: "blur", label: "เบลอสู่ชัด", hint: "ภาพเริ่มจากเบลอแล้วค่อยๆ คมชัด" },
  { id: "rise", label: "ลอยขึ้น", hint: "ภาพลอยขึ้นจากด้านล่าง เหมาะกับภาพไม่มีพื้นหลัง" },
];
const FX_IDS = HERO_FX.map((f) => f.id);
/** ค่าจากฐานข้อมูล/ฟอร์ม → id ที่ใช้ได้ (ไม่รู้จัก = เปิดม่าน) */
export const heroFx = (v) => (FX_IDS.includes(v) ? v : "curtain");

/**
 * @typedef {{ src: string, srcMobile: string | null, width: number, height: number, alt: string,
 *   caption: string, mode: "photo" | "cutout", focal: string, fx: string }} HeroImage
 */

/** ภาพสำรองเมื่อไม่มีภาพจากหลังบ้าน */
export function defaultHero(lang) {
  return {
    src: withBase("/img/site/campus.jpg"),
    srcMobile: null,
    width: 600,
    height: 400,
    alt: "",
    caption: UI.hero.caption[lang] ?? UI.hero.caption.th,
    mode: "photo",
    focal: "50% 50%",
    fx: "curtain",
  };
}

const SELECT = `
  SELECT h.*, m.path AS image, m.width AS w, m.height AS hgt, mm.path AS mobile
    FROM hero_images h
    JOIN media m ON m.id = h.media_id
    LEFT JOIN media mm ON mm.id = h.mobile_media_id`;

/** เงื่อนไข "แสดงอยู่ตอนนี้" + ลำดับ ใช้ร่วมกันทั้งหน้าเว็บและป้ายในหลังบ้าน */
const LIVE = `
  WHERE h.is_active = 1
    AND (h.starts_at IS NULL OR h.starts_at <= NOW())
    AND (h.ends_at IS NULL OR h.ends_at > NOW())
  ORDER BY (h.starts_at IS NULL), h.starts_at DESC, h.sort_order, h.id DESC
  LIMIT ${MAX_HERO}`;

/** แถวจากฐานข้อมูล → ข้อมูลที่ Hero.astro ใช้ (เลือกภาษาให้เลย ไม่มีภาษาอังกฤษใช้ไทย) */
export function toHeroImage(r, lang) {
  const en = lang === "en";
  return {
    src: r.image,
    srcMobile: r.mobile ?? null,
    width: r.w || 1200,
    height: r.hgt || 800,
    alt: (en && r.alt_en) || r.alt || "",
    caption: (en && r.caption_en) || r.caption || "",
    mode: r.display_mode === "cutout" ? "cutout" : "photo",
    focal: `${r.focal_x ?? 50}% ${r.focal_y ?? 50}%`,
    fx: heroFx(r.transition),
  };
}

/**
 * ภาพที่กำลังแสดงตอนนี้
 * ไม่มีภาพที่ใช้ได้ (หรือต่อฐานข้อมูลไม่ได้) = [] หน้าเว็บเว้นที่ภาพว่างไว้ ไม่ใช้ภาพแทน (ผู้ใช้สั่ง 2026-12-18)
 * โหมด GitHub Pages ไม่มีหลังบ้านและฐานข้อมูล จึงยังใช้ภาพอาคารเรียนประจำเว็บ
 * @param {"th"|"en"} lang
 * @returns {Promise<HeroImage[]>}
 */
export async function getLiveHeroes(lang) {
  if (import.meta.env.STATIC_SITE) return [defaultHero(lang)];
  try {
    const rows = await query(`${SELECT} ${LIVE}`);
    return rows.map((r) => toHeroImage(r, lang));
  } catch {
    return []; // ต่อฐานข้อมูลไม่ได้ ก็เว้นว่าง
  }
}

/** ภาพตาม id (หน้าดูตัวอย่างในหลังบ้าน ไม่สนว่าเปิดใช้หรืออยู่ในช่วงวันไหม) */
export async function getHeroById(id, lang) {
  const r = await queryOne(`${SELECT} WHERE h.id = ?`, [id]);
  return r ? toHeroImage(r, lang) : null;
}

/** id ของรายการที่กำลังแสดงตอนนี้ ตามลำดับบนหน้าเว็บ (ใช้ติดป้าย "แสดงอยู่ตอนนี้" ในหลังบ้าน) */
export async function liveHeroIds() {
  const rows = await query(`SELECT h.id FROM hero_images h JOIN media m ON m.id = h.media_id ${LIVE}`);
  return rows.map((r) => r.id);
}
