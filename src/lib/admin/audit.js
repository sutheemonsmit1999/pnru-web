// บันทึกการแก้ไข (ตาราง audit_logs): ใครทำอะไร เมื่อไร
// ห้ามเก็บรหัสผ่านลงบันทึก ส่วน changes เก็บค่าเดิม/ค่าใหม่ของช่องที่เปลี่ยน
import { run } from "../db.js";
import { clientInfo } from "./session.js";

export const ACTION_LABEL = {
  create: "สร้าง",
  update: "แก้ไข",
  delete: "ลบ",
  restore: "กู้คืน",
  submit: "ส่งตรวจ",
  approve: "อนุมัติ",
  reject: "ส่งกลับแก้",
  publish: "เผยแพร่",
  hide: "ซ่อน",
  upload: "อัปโหลด",
  login: "เข้าระบบ",
  login_failed: "เข้าระบบไม่สำเร็จ",
  logout: "ออกจากระบบ",
  role: "เปลี่ยนสิทธิ์",
  password: "เปลี่ยนรหัสผ่าน",
};

export const ENTITY_LABEL = {
  news: "ข่าว",
  category: "หมวดข่าว",
  album: "อัลบั้ม",
  page: "หน้า",
  menu: "เมนู",
  home_slide: "ภาพหลัก",
  home_notice: "แถบประกาศ",
  splash: "หน้าต้อนรับ",
  hero_image: "ภาพหน้าแรก",
  faculty: "คณะ",
  program: "สาขา",
  life: "ชีวิตในรั้ว",
  life_photo: "ภาพชีวิตในรั้ว",
  admin: "บัญชี",
  media: "ไฟล์",
};

/**
 * จดบันทึก 1 รายการ
 * @param {object} ctx  Astro context (ใช้ดู IP และเบราว์เซอร์)
 * @param {{ admin?: {id:number}|null, action: string, entity?: string, id?: number|null, summary?: string, changes?: object|null }} e
 */
export async function audit(ctx, { admin, action, entity = null, id = null, summary = "", changes = null }) {
  const { ip, userAgent } = clientInfo(ctx);
  try {
    await run(
      `INSERT INTO audit_logs (admin_id, action, entity_type, entity_id, summary, changes, ip, user_agent)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        admin?.id ?? null,
        action,
        entity,
        id,
        String(summary).slice(0, 500),
        changes && Object.keys(changes).length ? JSON.stringify(changes) : null,
        ip,
        userAgent,
      ],
    );
  } catch (err) {
    // จดบันทึกไม่ได้ไม่ควรทำให้งานหลักพัง แต่ต้องเห็นใน log ของเซิร์ฟเวอร์
    console.error("[audit] จดบันทึกไม่ได้:", err.code ?? err.message);
  }
}

/** เทียบค่าเดิมกับค่าใหม่ คืนเฉพาะช่องที่เปลี่ยน { ช่อง: [เดิม, ใหม่] } */
export function diff(before, after, keys) {
  const out = {};
  for (const k of keys) {
    const a = before?.[k] ?? null;
    const b = after?.[k] ?? null;
    if (String(a ?? "") !== String(b ?? "")) {
      // ข้อความยาว (เช่น เนื้อหา) จดแค่ว่าเปลี่ยน ไม่เก็บทั้งก้อน
      out[k] = String(a ?? "").length > 200 || String(b ?? "").length > 200 ? ["(ยาว)", "(แก้ไข)"] : [a, b];
    }
  }
  return out;
}
