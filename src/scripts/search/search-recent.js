// คำค้นล่าสุด ใช้ร่วมกันทั้งช่องค้นหาทั้งเว็บ (SearchPalette.astro) และช่องค้นหาหน้าข่าว (search-dropdown.js)
// เก็บใน localStorage ของเครื่องผู้ใช้เท่านั้น ไม่ส่งไปเซิร์ฟเวอร์ เก็บได้ MAX รายการ รายการล่าสุดอยู่บน

const KEY = "pnru:search-recent";
const OLD_KEY = "pnru:news-recent"; // ชื่อเดิม (ตอนมีแค่หน้าข่าว) ย้ายมาใช้ชื่อใหม่ให้อัตโนมัติ
export const MAX = 6; // จำได้ 6 รายการ (1 รายการ = คำค้น 1 ครั้ง จะกี่คำก็ได้)
// คำค้น 1 รายการยาวได้ไม่เกินนี้ (กันคนพิมพ์มั่วหรือกดค้างจนยาวมาก) ยาวกว่านี้ตัดทิ้ง
export const MAX_LEN = 60;

function load(key) {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(v) ? v.filter((s) => typeof s === "string").map((s) => s.slice(0, MAX_LEN)) : [];
  } catch {
    return [];
  }
}

function write(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX)));
    localStorage.removeItem(OLD_KEY);
  } catch {
    // เบราว์เซอร์ไม่ให้เก็บ (เช่น โหมดส่วนตัวบางแบบ): ไม่ต้องจำ
  }
}

/** คำค้นล่าสุดทั้งหมด (ใหม่สุดก่อน) */
export function readRecent() {
  const list = load(KEY);
  return (list.length ? list : load(OLD_KEY)).slice(0, MAX);
}

/** จำคำนี้ไว้บนสุด (คำซ้ำย้ายขึ้นมา) */
export function saveRecent(word) {
  const s = (word ?? "").trim().replace(/\s+/g, " ").slice(0, MAX_LEN).trim();
  if (s) write([s, ...readRecent().filter((x) => x !== s)]);
}

/** ลบคำนี้ออก */
export function removeRecent(word) {
  write(readRecent().filter((x) => x !== word));
}
