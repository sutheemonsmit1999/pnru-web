// เครื่องมือเรื่องภาษา: ไทย (ค่าเริ่มต้น อยู่ที่ /) และอังกฤษ (อยู่ที่ /en/)
// ข้อความทุกจุดเขียนคู่กันเป็น { th: "...", en: "..." } แล้วใช้ t() เลือกตามภาษาของหน้า
import { withBase, stripBase } from "../lib/links.js";

/** ภาษาของหน้าปัจจุบัน ใช้ใน .astro แบบนี้: const lang = getLang(Astro) */
export function getLang(astro) {
  return astro.currentLocale === "en" ? "en" : "th";
}

/**
 * ตัวเลือกข้อความตามภาษา: const t = useText(lang); t({ th: "สวัสดี", en: "Hello" })
 * ถ้าส่งข้อความธรรมดามา (ไม่มีคำแปล) จะคืนค่าเดิม ถ้าไม่มีคำแปลอังกฤษจะใช้ภาษาไทยแทน
 */
export function useText(lang) {
  return (v) => (v && typeof v === "object" && !Array.isArray(v) ? (v[lang] ?? v.th) : v);
}

/** อีกภาษาหนึ่ง: th -> en, en -> th */
export const otherLang = (lang) => (lang === "en" ? "th" : "en");

/**
 * ที่อยู่หน้าเดียวกันในภาษาที่ต้องการ เช่น "/" <-> "/en/", "/news/5" <-> "/en/news/5"
 * คืนค่าพร้อมที่อยู่ฐาน (เวอร์ชัน GitHub Pages ขึ้นต้นด้วย /pnru-web และลงท้ายด้วย / ทุกหน้า)
 */
export function pathIn(lang, pathname = "/") {
  const bare = stripBase(pathname).replace(/^\/en(?=\/|$)/, "") || "/";
  let out = lang !== "en" ? bare : bare === "/" ? "/en/" : `/en${bare}`;
  if (import.meta.env.STATIC_SITE && !out.endsWith("/")) out += "/";
  return withBase(out);
}

/** ที่อยู่หน้าแบบไม่มีที่อยู่ฐานและไม่มีภาษา ใช้เทียบว่าอยู่หน้าไหน เช่น "/pnru-web/en/news/" -> "/news/" */
export const pagePath = (pathname = "/") => stripBase(pathname).replace(/^\/en(?=\/|$)/, "") || "/";

/** วันที่ตามภาษา: ไทย = 3 ธ.ค. 2569 (พ.ศ.), อังกฤษ = 3 Dec 2026 (ค.ศ.) */
export function formatDate(value, lang, style = "short") {
  if (!value) return "";
  return new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "th-TH", {
    day: "numeric",
    month: style,
    year: "numeric",
    timeZone: "Asia/Bangkok",
  }).format(new Date(value));
}

/** ปี พ.ศ. เป็นปีตามภาษา (หน้าอังกฤษใช้ ค.ศ.) */
export const yearIn = (lang, be) => (lang === "en" ? be - 543 : be);
