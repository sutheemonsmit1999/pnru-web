// ข้อมูลที่ popup ข่าว (NewsPopItem.astro) และหน้าอ่านข่าว (NewsDetailPage.astro) ใช้ร่วมกัน
// รับข่าว 1 ข่าวจาก src/lib/news.js แล้วจัดเป็น: ชื่อหมวด, ป้ายสถานะ, รายการข้อมูล, ปุ่มลิงก์
//
// details (ข้อมูลเฉพาะหมวด) ใช้ key เหล่านี้ (ชื่อช่องอยู่ใน UI.newsInfo.f ของ src/i18n/ui.js)
//   ประกาศมหาวิทยาลัย  effective (วันที่ YYYY-MM-DD), term
//   รับสมัครนักศึกษา    level, round, year, term
//   จัดซื้อจัดจ้าง        type (plan|price|draft|invite|winner|cancel|summary), work (buy|hire|rent),
//                      method, budget (ตัวเลข บาท), qty, fy, egp
//   ร่วมงานกับเรา       position, seats, stage (apply|eligible|result), round
import { formatDate, useText } from "../i18n/index.js";
import { UI } from "../i18n/ui.js";
import { NEWS_CATEGORY_LINKS } from "../data/site.js";

const ui = UI.newsInfo;

// ลำดับการแสดงข้อมูลเฉพาะหมวด (key ที่ไม่อยู่ในนี้จะไม่แสดง)
const DETAIL_KEYS = [
  "type",
  "work",
  "position",
  "stage",
  "level",
  "round",
  "year",
  "term",
  "fy",
  "method",
  "qty",
  "budget",
  "egp",
  "seats",
  "effective",
];

/** ชื่อหมวดตามภาษา (ภาษาไทยมาจากฐานข้อมูล ภาษาอังกฤษมาจาก ui.js) */
export const categoryName = (n, lang) =>
  lang === "en" ? (UI.news.categories[n.category_slug] ?? n.category_name) : n.category_name;

/**
 * @param {object} n ข่าวจาก src/lib/news.js
 * @param {"th"|"en"} lang
 * @returns {{ cat: string, status: null | { open: boolean, text: string },
 *            facts: { key: string, label: string, value: string }[],
 *            links: { label: string, url: string, kind: "pdf"|"link", note: string }[] }}
 */
export function newsInfo(n, lang) {
  const t = useText(lang);
  const date = (d) => formatDate(d, lang, "long");
  const d = n.details && typeof n.details === "object" ? n.details : {};

  // ป้ายสถานะ: มีวันปิดรับเท่านั้น (เวอร์ชัน GitHub Pages คำนวณตอนสร้างเว็บ)
  let status = null;
  if (n.closes_at) {
    const open = new Date(n.closes_at) >= new Date();
    status = { open, text: open ? t(ui.openUntil).replace("{d}", date(n.closes_at)) : t(ui.closed) };
  }

  // ค่าของแต่ละช่อง: รหัสแปลเป็นข้อความ, เงินใส่ลูกน้ำ, วันที่ตามภาษา
  const value = (key, v) => {
    if (ui.v[key]?.[v]) return t(ui.v[key][v]);
    if (key === "budget" && Number.isFinite(Number(v)))
      return `${new Intl.NumberFormat(lang === "en" ? "en-US" : "th-TH").format(Number(v))} ${lang === "en" ? "THB" : "บาท"}`;
    if (key === "effective") return date(v);
    if (key === "year" && lang === "en" && /^\d{4}$/.test(String(v))) return String(Number(v) - 543);
    return String(v);
  };
  const fact = (key, v) => ({ key, label: t(ui.f[key]), value: value(key, v) });

  const facts = [];
  if (n.doc_no) facts.push(fact("doc_no", n.doc_no));
  for (const key of DETAIL_KEYS) {
    if (d[key] != null && d[key] !== "") facts.push(fact(key, d[key]));
  }
  if (n.issuer) facts.push(fact("issuer", n.issuer));
  if (n.closes_at) facts.push({ key: "closes_at", label: t(ui.f.closes_at), value: date(n.closes_at) });

  // ปุ่มลิงก์: ไฟล์/ลิงก์ของข่าวนี้ -> ลิงก์ประจำหมวด
  const isPdf = (u) => /\.pdf($|[?#])/i.test(u);
  const links = [];
  for (const l of Array.isArray(n.links) ? n.links : []) {
    if (!l?.url) continue;
    const kind = l.kind === "pdf" || isPdf(l.url) ? "pdf" : "link";
    links.push({ label: l.label || l.url, url: l.url, kind, note: t(kind === "pdf" ? ui.pdf : ui.web) });
  }
  for (const [label, url] of NEWS_CATEGORY_LINKS[n.category_slug] ?? []) {
    links.push({ label: t(label), url, kind: "link", note: t(ui.web) });
  }

  return { cat: categoryName(n, lang), status, facts, links };
}
