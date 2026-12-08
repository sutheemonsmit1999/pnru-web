// ลิงก์ไปเว็บอื่น (ขึ้นต้นด้วย http:// หรือ https://) เปิดในแท็บใหม่
// ลิงก์ในเว็บเรา (#ฉาก, /news), tel: และ mailto: เปิดตามปกติ
export const isExternal = (u) => /^https?:\/\//.test(u ?? "");

// ที่อยู่ฐานของเว็บ: ปกติคือ "/" แต่เวอร์ชัน GitHub Pages อยู่ใต้ "/pnru-web/" (ตั้งใน astro.config.mjs)
const BASE = (import.meta.env.BASE_URL ?? "/").replace(/\/$/, "");

/** เติมที่อยู่ฐานหน้าลิงก์/รูปในเว็บเรา เช่น "/img/a.jpg" -> "/pnru-web/img/a.jpg" (ลิงก์ไปเว็บอื่นคืนค่าเดิม) */
export const withBase = (p) => (typeof p === "string" && p.startsWith("/") && !p.startsWith("//") ? BASE + p : p);

/** ตัดที่อยู่ฐานออก: "/pnru-web/news" -> "/news" */
export const stripBase = (p) => (BASE && p.startsWith(BASE) ? p.slice(BASE.length) || "/" : p);

/** attribute ของลิงก์ไปเว็บอื่น (newTabHint คือข้อความ "เปิดในแท็บใหม่" สำหรับโปรแกรมอ่านหน้าจอ อยู่ใน Layout.astro) */
export const NEW_TAB = { target: "_blank", rel: "noopener", "aria-describedby": "newTabHint" };

/** แบบข้อความ ใช้ตอนเขียน HTML เป็น string */
export const NEW_TAB_HTML = Object.entries(NEW_TAB)
  .map(([k, v]) => ` ${k}="${v}"`)
  .join("");

/** ข้อความ HTML ที่มีลิงก์อยู่ข้างใน (เช่น คำตอบใน FAQ): ลิงก์ไปเว็บอื่นเปิดในแท็บใหม่ */
export const newTabsIn = (html) => html.replace(/<a href="(https?:\/\/[^"]*)"/g, `<a href="$1"${NEW_TAB_HTML}`);

/**
 * ลิงก์ไปหน้าข่าว 1 ข่าว: ข่าวสำรองที่มีบนเว็บเดิม (url) เปิดที่นั่น
 * ข่าวในฐานข้อมูลไปหน้าข่าวของเว็บใหม่ ใช้ slug ถ้ามี ไม่มีก็ใช้ id เช่น /news/12, /en/news/12
 * @param {{ url?: string, slug?: string|null, id: number }} n
 * @param {(path: string) => string} localize  ฟังก์ชันใส่ภาษาให้ที่อยู่ (pathIn ที่ผูกภาษาไว้แล้ว)
 */
export const newsHref = (n, localize) => n.url ?? localize(`/news/${n.slug ?? n.id}`);
