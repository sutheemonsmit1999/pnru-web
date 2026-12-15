// ตัวช่วยอ่านฟอร์มหลังบ้าน: ตรวจ csrf แล้วแปลงค่าแต่ละช่องให้ปลอดภัย
import { checkCsrf } from "./session.js";

/** อ่านฟอร์มที่ POST มา คืน FormData หรือ null ถ้า csrf ไม่ถูก (ต้องตอบ 403) */
export async function readPost(ctx) {
  if (ctx.request.method !== "POST") return null;
  let fd;
  try {
    fd = await ctx.request.formData();
  } catch {
    return null;
  }
  return checkCsrf(ctx.locals.admin, fd.get("_csrf")) ? fd : null;
}

/** ข้อความ ตัดช่องว่างหัวท้าย และไม่เกิน max ตัว */
export const str = (fd, key, max = 500) =>
  String(fd.get(key) ?? "")
    .trim()
    .slice(0, max);

/** ข้อความ หรือ null ถ้าว่าง */
export const strOrNull = (fd, key, max = 500) => str(fd, key, max) || null;

/** ตัวเลขจำนวนเต็มบวก หรือ null */
export function intOrNull(fd, key) {
  const n = Number(fd.get(key));
  return Number.isInteger(n) && n > 0 ? n : null;
}

/** ช่องติ๊ก / สวิตช์ */
export const bool = (fd, key) => ["1", "on", "true"].includes(String(fd.get(key)));

/** วันเวลาจาก <input type="datetime-local"> เป็นรูปแบบ MySQL หรือ null */
export function dateTimeOrNull(fd, key) {
  const v = str(fd, key, 20);
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v) ? `${v.replace("T", " ")}:00` : null;
}

/** วันที่จาก <input type="date"> หรือ null */
export function dateOrNull(fd, key) {
  const v = str(fd, key, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null;
}

/** ลิงก์ที่ยอมให้ใส่: http(s)://... หรือ path ในเว็บ (/...) เท่านั้น กัน javascript: */
export function safeUrl(value) {
  const v = String(value ?? "").trim();
  if (/^\/(?!\/)/.test(v)) return v.slice(0, 1000);
  try {
    const u = new URL(v);
    return ["http:", "https:"].includes(u.protocol) ? u.href.slice(0, 1000) : null;
  } catch {
    return null;
  }
}

/** ชื่อในลิงก์ (slug): a-z 0-9 - / เท่านั้น */
export function slugOrNull(value, max = 200) {
  const v = String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, "");
  return /^[a-z0-9]+(?:[-/][a-z0-9]+)*$/.test(v) && v.length <= max ? v : null;
}

/** รายการ id จากช่องติ๊กหลายอัน (เช่น ids=1&ids=2) */
export const idList = (fd, key) =>
  fd
    .getAll(key)
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0)
    .slice(0, 200);

/** datetime ของ MySQL → ค่าใน <input type="datetime-local"> */
export const toInputDateTime = (v) => (v ? String(v).slice(0, 16).replace(" ", "T") : "");
