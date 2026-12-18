// ภาพในการ์ดคณะ/สาขา (หลังบ้าน /admin/faculties) อ่านจากฟอร์ม CardImageFields.astro
// - อัปโหลดใหม่ = ใช้ภาพใหม่ · ติ๊ก "เอาภาพออก" = การ์ดไม่มีภาพ (ลบทั้งภาพที่อัปโหลดและภาพประจำเว็บเดิม)
// - opts.url = ตารางนี้มีคอลัมน์ image_url (ลิงก์เต็มของรูปภาพ ใช้แทนการอัปโหลด) · อัปโหลดชนะลิงก์
// - image_fit: cover = เต็มกรอบ ตัดขอบตามจุดสำคัญ · contain = เห็นทั้งภาพ ไม่ตัด (ทั้งสองแบบไม่บิดสัดส่วน)
import { bool, safeUrl, str, strOrNull } from "./forms.js";
import { isFile, saveUpload } from "./uploads.js";
import { imageFit } from "../faculties.js";

export const CARD_ACCEPT = "image/jpeg,image/png,image/webp";

/** ตัวเลข 0-100 (จุดสำคัญของภาพ) */
const pct = (fd, key) => Math.max(0, Math.min(100, Math.round(Number(fd.get(key)) || 50)));

/**
 * @param {FormData} fd
 * @param {number} adminId
 * @param {{ url?: boolean }} [opts]
 * @returns {Promise<{ data: Record<string, any> } | { error: string }>}
 */
export async function readCardImage(fd, adminId, opts = {}) {
  /** @type {Record<string, any>} */
  const data = {
    image_fit: imageFit(str(fd, "image_fit", 10)),
    focal_x: pct(fd, "focal_x"),
    focal_y: pct(fd, "focal_y"),
    credit_by: strOrNull(fd, "credit_by", 200),
    credit_license: strOrNull(fd, "credit_license", 100),
    credit_url: safeUrl(fd.get("credit_url")),
    credit_site: strOrNull(fd, "credit_site", 100),
  };
  if (str(fd, "credit_url", 500) && !data.credit_url) return { error: "ลิงก์เครดิตภาพต้องขึ้นต้นด้วย https://" };

  const img = fd.get("image");
  if (isFile(img)) {
    const up = await saveUpload(img, { kind: "image", maxMB: 10, adminId });
    if ("error" in up) return { error: up.error };
    data.media_id = up.id;
    if (opts.url) data.image_url = null;
  } else if (bool(fd, "remove_image")) {
    data.media_id = null;
    data.default_image = null;
    if (opts.url) data.image_url = null;
  } else if (opts.url) {
    const raw = str(fd, "image_url", 1000);
    const link = raw ? safeUrl(raw) : null;
    if (raw && !link?.startsWith("http")) return { error: "ลิงก์รูปภาพต้องขึ้นต้นด้วย https://" };
    data.image_url = link;
    if (link) data.media_id = null; // เปลี่ยนมาใช้ลิงก์ แทนภาพที่อัปโหลดไว้
  }
  return { data };
}
