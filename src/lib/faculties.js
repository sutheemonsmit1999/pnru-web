// คณะและสาขา (ฉาก "คณะและวิทยาลัย" หน้าแรก) ที่แก้ได้ในหลังบ้าน /admin/faculties (ตาราง faculties, programs)
// - ต่อฐานข้อมูลไม่ได้ / โหมด GitHub Pages → ใช้ข้อมูลในโค้ด src/data/ (site.js, programs.js, program-details.js, program-photos.js)
// - ปุ่มสมัครเรียนและปุ่มไปเว็บคณะอยู่ใน Faculty.astro เสมอ (ไม่ได้แก้ในหลังบ้าน)
import { query } from "./db.js";
import { withBase } from "./links.js";
import { FACULTIES } from "../data/site.js";
import { PROGRAMS, DEGREES } from "../data/programs.js";
import { PROGRAM_DETAILS } from "../data/program-details.js";
import { PROGRAM_PHOTOS } from "../data/program-photos.js";

/** ภาพ 3D ประจำคณะ (ชื่อใน FacultyObject.astro) */
export const FAC_ICONS = [
  { id: "book", label: "หนังสือ" },
  { id: "chart", label: "กราฟ" },
  { id: "gear", label: "เฟือง" },
  { id: "globe", label: "ลูกโลก" },
  { id: "atom", label: "อะตอม" },
  { id: "leaf", label: "ใบไม้" },
];

/** ชุดสีการ์ดคณะ [สีเข้ม, สีกลาง, สีเข้มสุด] จาก tokens.css */
export const FAC_COLORS = [
  { id: "green", label: "เขียว", c: ["var(--color-fac-green-800)", "var(--color-fac-green-500)", "var(--color-g900)"] },
  {
    id: "blue",
    label: "น้ำเงิน",
    c: ["var(--color-fac-blue-900)", "var(--color-fac-blue-500)", "var(--color-fac-blue-950)"],
  },
  { id: "red", label: "แดง", c: ["var(--color-fac-red-900)", "var(--color-fac-red-600)", "var(--color-fac-red-950)"] },
  {
    id: "amber",
    label: "ส้มทอง",
    c: ["var(--color-fac-amber-900)", "var(--color-fac-amber-500)", "var(--color-fac-amber-950)"],
  },
  {
    id: "cyan",
    label: "ฟ้า",
    c: ["var(--color-fac-cyan-900)", "var(--color-fac-cyan-500)", "var(--color-fac-cyan-950)"],
  },
  {
    id: "lime",
    label: "เขียวอ่อน",
    c: ["var(--color-fac-lime-900)", "var(--color-fac-lime-500)", "var(--color-fac-lime-950)"],
  },
];
export const facColor = (id) => (FAC_COLORS.find((c) => c.id === id) ?? FAC_COLORS[0]).c;
export const facIcon = (id) => (FAC_ICONS.some((i) => i.id === id) ? id : "book");

/** การวางภาพในการ์ด: cover = เต็มกรอบ ตัดขอบ · contain = เห็นทั้งภาพ ไม่ตัด (ทั้งสองแบบไม่บิดสัดส่วน) */
export const imageFit = (v) => (v === "contain" ? "contain" : "cover");

/** แยกบรรทัด (ตัวอย่างอาชีพ) */
const lines = (s) =>
  String(s ?? "")
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean);

/**
 * @typedef {{ src: string, fit: "cover"|"contain", focal: string }} CardImage
 * @typedef {{ by: string, license: string|null, url: string|null, site: string|null }} Credit
 * @typedef {{ art: string, name: {th:string,en:string}, d: {th:string,en:string}, y: number,
 *   about: {th:string,en:string}|null, jobs: {th:string[],en:string[]}|null, img: CardImage|null, credit: Credit|null }} Program
 * @typedef {{ id: number, obj: string, c: string[], name: {th:string,en:string}, d: {th:string,en:string}, u: string,
 *   img: CardImage|null, credit: Credit|null, programs: Program[] }} Faculty
 */

/** แถวจากฐานข้อมูล → ภาพการ์ด (อัปโหลด > ภาพประจำเว็บ > ไม่มี) */
function toImage(r) {
  const src = r.image ?? (r.default_image ? withBase(r.default_image) : null);
  if (!src) return null;
  return { src, fit: imageFit(r.image_fit), focal: `${r.focal_x ?? 50}% ${r.focal_y ?? 50}%` };
}
const toCredit = (r) =>
  r.credit_by ? { by: r.credit_by, license: r.credit_license, url: r.credit_url, site: r.credit_site } : null;
/** ไม่มีภาษาอังกฤษ ใช้ไทย */
const both = (th, en) => ({ th: th ?? "", en: en || th || "" });

/** แถวสาขา → ข้อมูลการ์ดสาขา */
export function toProgram(r) {
  const deg = DEGREES[r.degree] ?? { th: r.degree, en: r.degree };
  const jt = lines(r.jobs_th);
  const je = lines(r.jobs_en);
  const hasInfo = r.about_th || jt.length;
  return {
    art: r.art,
    name: both(r.name_th, r.name_en),
    d: deg,
    y: Number(r.years) || 4,
    about: hasInfo ? both(r.about_th, r.about_en) : null,
    jobs: hasInfo ? { th: jt, en: je.length ? je : jt } : null,
    img: toImage(r),
    credit: toCredit(r),
  };
}

/** ข้อมูลในโค้ด (สำรอง) → รูปแบบเดียวกับจากฐานข้อมูล */
function fromCode() {
  return FACULTIES.map((f, i) => ({
    id: i + 1,
    obj: f.obj,
    c: f.c,
    name: f.name,
    d: f.d,
    u: f.u,
    img: { src: withBase(`/img/site/faculty/${f.obj}.jpg`), fit: "cover", focal: "50% 50%" },
    credit: f.photo ? { by: f.photo.by, license: f.photo.license, url: f.photo.page, site: f.photo.site } : null,
    programs: PROGRAMS[f.obj].map((p) => {
      const ph = PROGRAM_PHOTOS[p.art];
      return {
        ...p,
        about: PROGRAM_DETAILS[p.art]?.about ?? null,
        jobs: PROGRAM_DETAILS[p.art]?.jobs ?? null,
        img: ph ? { src: withBase(`/img/site/programs/${p.art}.jpg`), fit: "cover", focal: "50% 50%" } : null,
        credit: ph ? { by: ph.by, license: ph.license, url: ph.page, site: ph.site } : null,
      };
    }),
  }));
}

/**
 * คณะที่เปิดใช้ทั้งหมด พร้อมสาขาที่เปิดใช้ เรียงตามช่อง "ลำดับ"
 * @returns {Promise<Faculty[]>}
 */
export async function getFaculties() {
  if (import.meta.env.STATIC_SITE) return fromCode();
  try {
    const facs = await query(
      `SELECT f.*, m.path AS image FROM faculties f LEFT JOIN media m ON m.id = f.media_id
        WHERE f.is_active = 1 ORDER BY f.sort_order, f.id`,
    );
    const progs = await query(
      `SELECT p.*, m.path AS image FROM programs p LEFT JOIN media m ON m.id = p.media_id
        WHERE p.is_active = 1 ORDER BY p.sort_order, p.id`,
    );
    return facs.map((f) => ({
      id: f.id,
      obj: facIcon(f.icon),
      c: facColor(f.color),
      name: both(f.name_th, f.name_en),
      d: both(f.desc_th, f.desc_en),
      u: f.url || "",
      img: toImage(f),
      credit: toCredit(f),
      programs: progs.filter((p) => p.faculty_id === f.id).map(toProgram),
    }));
  } catch {
    return fromCode(); // ต่อฐานข้อมูลไม่ได้ (หรือยังไม่ได้รัน migration 014)
  }
}
