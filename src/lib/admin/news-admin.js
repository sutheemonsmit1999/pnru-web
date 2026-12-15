// คำสั่ง SQL ของข่าวที่ใช้ร่วมกันในหลังบ้าน (รายการข่าว และหน้าเขียน/แก้ไข)
import { query, run } from "../db.js";
import { audit } from "./audit.js";
import { can } from "./perms.js";

export const STATUSES = ["published", "pending", "draft", "rejected", "archived"];

/** หมวดข่าวทั้งหมด เรียงตามลำดับแท็บ */
export const categories = () => query("SELECT id, name, slug FROM categories ORDER BY sort_order, id");

/** ผู้ใช้คนนี้แก้ข่าวนี้ได้ไหม (ผู้เขียนแก้ได้เฉพาะข่าวตัวเองที่ยังไม่เผยแพร่) */
export function canEditNews(admin, news) {
  if (can(admin, "news.edit_any")) return true;
  return (
    can(admin, "news.write") &&
    news.created_by === admin.id &&
    ["draft", "pending", "rejected"].includes(news.status) &&
    !news.deleted_at
  );
}

/** ข้อความค้นหาสำหรับ LIKE (กัน % และ _ ที่ผู้ใช้พิมพ์มา) */
export const likeText = (q) => `%${q.replace(/[\\%_]/g, (c) => "\\" + c)}%`;

/**
 * เปลี่ยนสถานะข่าวหลายข่าวพร้อมกัน (ซ่อน / ลบไปถังขยะ / กู้คืน / เผยแพร่)
 * คืนจำนวนข่าวที่เปลี่ยน
 */
export async function bulkNews(ctx, admin, action, ids) {
  if (!ids.length) return 0;
  const marks = ids.map(() => "?").join(",");
  const SQL = {
    hide: `UPDATE news SET status = 'archived', updated_by = ? WHERE id IN (${marks}) AND deleted_at IS NULL`,
    delete: `UPDATE news SET deleted_at = NOW(), updated_by = ? WHERE id IN (${marks}) AND deleted_at IS NULL`,
    restore: `UPDATE news SET deleted_at = NULL, updated_by = ? WHERE id IN (${marks}) AND deleted_at IS NOT NULL`,
    publish: `UPDATE news SET status = 'published', published_at = COALESCE(published_at, NOW()),
                reviewed_by = ?, reviewed_at = NOW() WHERE id IN (${marks}) AND deleted_at IS NULL`,
  };
  const perm = action === "publish" || action === "hide" ? "news.publish" : "news.delete";
  if (!SQL[action] || !can(admin, perm)) return 0;
  const titles = await query(`SELECT id, title FROM news WHERE id IN (${marks})`, ids);
  const res = await run(SQL[action], [admin.id, ...ids]);
  for (const n of titles) {
    await audit(ctx, {
      admin,
      action,
      entity: "news",
      id: n.id,
      summary: `ข่าว "${n.title}"${action === "delete" ? " (ย้ายไปถังขยะ กู้คืนได้)" : ""}`,
    });
  }
  return res.affectedRows;
}
