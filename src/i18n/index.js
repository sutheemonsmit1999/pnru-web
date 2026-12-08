// เครื่องมือเรื่องภาษา: ไทย (ค่าเริ่มต้น อยู่ที่ /) และอังกฤษ (อยู่ที่ /en/)
// ข้อความทุกจุดเขียนคู่กันเป็น { th: "...", en: "..." } แล้วใช้ t() เลือกตามภาษาของหน้า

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

/** ที่อยู่หน้าเดียวกันในภาษาที่ต้องการ เช่น "/" <-> "/en/", "/news/5" <-> "/en/news/5" */
export function pathIn(lang, pathname = "/") {
  const bare = pathname.replace(/^\/en(?=\/|$)/, "") || "/";
  if (lang !== "en") return bare;
  return bare === "/" ? "/en/" : `/en${bare}`;
}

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
