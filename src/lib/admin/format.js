// จัดรูปแบบข้อความที่ใช้ซ้ำในหลังบ้าน: วันที่ไทย ตัวย่อชื่อ สถานะ ตัวเลข

const MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
export const MONTHS_SHORT = MONTHS;

/** แยก 'YYYY-MM-DD HH:MM:SS' (เวลาไทยจาก MySQL) เป็นตัวเลข */
function parts(v) {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/.exec(String(v ?? ""));
  return m
    ? { y: +m[1], mo: +m[2], d: +m[3], h: m[4] ?? "00", mi: m[5] ?? "00", ymd: `${m[1]}-${m[2]}-${m[3]}` }
    : null;
}

/** วันนี้ตามเวลาไทย 'YYYY-MM-DD' */
export function todayTH(offsetDays = 0) {
  const d = new Date(Date.now() + 7 * 3600_000 + offsetDays * 86400_000);
  return d.toISOString().slice(0, 10);
}

/** 11 ธ.ค. 69 */
export function thDate(v, { year = true } = {}) {
  const p = parts(v);
  if (!p) return "—";
  return `${p.d} ${MONTHS[p.mo - 1]}${year ? ` ${String(p.y + 543).slice(-2)}` : ""}`;
}

/** 11 ธ.ค. 2569 */
export function thDateLong(v) {
  const p = parts(v);
  return p ? `${p.d} ${MONTHS[p.mo - 1]} ${p.y + 543}` : "—";
}

/** วันนี้ → 10:24 น. · เมื่อวาน · ปีนี้ → 9 ธ.ค. · ปีก่อน → 9 ธ.ค. 68 */
export function shortWhen(v) {
  const p = parts(v);
  if (!p) return "—";
  if (p.ymd === todayTH()) return `${p.h}:${p.mi} น.`;
  if (p.ymd === todayTH(-1)) return "เมื่อวาน";
  return thDate(v, { year: String(p.y) !== todayTH().slice(0, 4) });
}

/** วันนี้ 10:24 น. / เมื่อวาน 16:30 น. / 9 ธ.ค. 69 10:24 น. */
export function whenWithTime(v) {
  const p = parts(v);
  if (!p) return "—";
  const day = p.ymd === todayTH() ? "วันนี้" : p.ymd === todayTH(-1) ? "เมื่อวาน" : thDate(v);
  return `${day} ${p.h}:${p.mi} น.`;
}

/** หัวข้อวันในบันทึก: วันนี้ / เมื่อวาน / 9 ธ.ค. 2569 */
export function dayLabel(v) {
  const p = parts(v);
  if (!p) return "";
  return p.ymd === todayTH() ? "วันนี้" : p.ymd === todayTH(-1) ? "เมื่อวาน" : thDateLong(v);
}

/** ตัวย่อชื่อ 2 ตัว เช่น "ผู้ดูแลข่าว" → "ผด", "Somchai Dee" → "SD" */
export function initials(name) {
  const text = String(name ?? "").trim();
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length > 1 && /^[A-Za-z]/.test(text)) return (words[0][0] + words[1][0]).toUpperCase();
  const letters = text.match(/[ก-ฮA-Za-z0-9]/g) ?? ["?"];
  return letters.slice(0, 2).join("").toUpperCase();
}

/** 2,496 */
export const num = (n) => Number(n ?? 0).toLocaleString("th-TH");

/** 1.2 MB / 820 KB */
export function fileSize(bytes) {
  const b = Number(bytes ?? 0);
  return b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`;
}

/** สถานะเนื้อหา → ข้อความไทย */
/** สีประจำหมวดข่าว: ชื่อที่เก็บในฐานข้อมูล → ชื่อไทย (ค่าสีจริงอยู่ใน tokens.css ใช้คลาส c-ชื่อสี) */
export const CAT_COLORS = { green: "เขียว", gold: "ทอง", teal: "เขียวน้ำทะเล", blue: "น้ำเงิน", gray: "เทา", purple: "ม่วง" };

export const STATUS_LABEL = {
  draft: "ร่าง",
  pending: "รอตรวจ",
  published: "เผยแพร่",
  rejected: "ส่งกลับแก้",
  archived: "ซ่อน",
  trash: "ถังขยะ",
};

/** ข้อความแจ้งหลังบันทึก (?msg=...) */
export const FLASH = {
  saved: "บันทึกแล้ว",
  created: "สร้างแล้ว",
  submitted: "ส่งตรวจแล้ว บรรณาธิการจะได้รับแจ้งในแดชบอร์ด",
  published: "เผยแพร่แล้ว",
  rejected: "ส่งกลับให้ผู้เขียนแก้แล้ว",
  hidden: "ซ่อนจากหน้าเว็บแล้ว",
  deleted: 'ย้ายไปถังขยะแล้ว กู้คืนได้จากตัวกรอง "ถังขยะ"',
  restored: "กู้คืนแล้ว",
  removed: "ลบแล้ว",
  uploaded: "อัปโหลดแล้ว",
  password: "เปลี่ยนรหัสผ่านแล้ว",
  loggedout: "ออกจากระบบเครื่องอื่นแล้ว",
  avatar: "เปลี่ยนรูปโปรไฟล์แล้ว",
  "avatar-removed": "เอารูปโปรไฟล์ออกแล้ว ใช้อักษรย่อของชื่อแทน",
};

/** เวลาตอนนี้ (เวลาไทย) แบบ MySQL "2026-12-18 09:30:00" ไว้เทียบกับช่อง starts_at / ends_at */
const nowTH = () => new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 19).replace("T", " ");

/** สถานะตามช่วงเวลาของรายการที่ตั้งวันเริ่ม-หมดได้: [คลาสของป้าย, ข้อความ] */
export function liveState(r) {
  const now = nowTH();
  if (!Number(r.is_active)) return ["off", "ปิดอยู่"];
  if (r.starts_at && String(r.starts_at) > now) return ["pending", `เริ่ม ${thDate(r.starts_at)}`];
  if (r.ends_at && String(r.ends_at) < now) return ["archived", "หมดเวลาแล้ว"];
  return ["on", "กำลังแสดง"];
}

/** ช่วงวันที่ เช่น "1 ธ.ค. 69 → 10 ธ.ค. 69" */
export const rangeText = (r) =>
  r.starts_at || r.ends_at
    ? `${r.starts_at ? thDate(r.starts_at) : "ตอนนี้"} → ${r.ends_at ? thDate(r.ends_at) : "ไม่มีกำหนด"}`
    : "ไม่มีกำหนด";
