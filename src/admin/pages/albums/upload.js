// POST /admin/albums/upload อัปโหลดรูปเข้าอัลบั้ม (เรียกจากสคริปต์หน้าแก้ไขอัลบั้ม ทีละไม่เกิน 10 รูป)
// ตอบกลับเป็น JSON: { ok, added, errors: [] }
import { queryOne } from "../../../lib/db.js";
import { can } from "../../../lib/admin/perms.js";
import { audit } from "../../../lib/admin/audit.js";
import { intOrNull, readPost } from "../../../lib/admin/forms.js";
import { isFile, saveUpload } from "../../../lib/admin/uploads.js";
import { addPhoto, refreshCover } from "../../../lib/admin/albums-admin.js";

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8" } });

export async function POST(ctx) {
  const admin = ctx.locals.admin;
  if (!can(admin, "albums")) return json({ ok: false, errors: ["ไม่มีสิทธิ์จัดการอัลบั้ม"] }, 403);
  const fd = await readPost(ctx);
  if (!fd) return json({ ok: false, errors: ["ฟอร์มหมดอายุ รีเฟรชหน้าแล้วลองใหม่"] }, 403);

  const album = await queryOne("SELECT id, title FROM albums WHERE id = ? AND deleted_at IS NULL", [
    intOrNull(fd, "album_id"),
  ]);
  if (!album) return json({ ok: false, errors: ["ไม่พบอัลบั้ม"] }, 404);

  const files = fd.getAll("photos").filter(isFile).slice(0, 10);
  const errors = [];
  let added = 0;
  for (const file of files) {
    const up = await saveUpload(file, { kind: "image", maxMB: 10, adminId: admin.id });
    if (up.error) errors.push(up.error);
    else {
      await addPhoto(album.id, up.id);
      added++;
    }
  }
  if (added) {
    await refreshCover(album.id);
    await audit(ctx, {
      admin,
      action: "upload",
      entity: "album",
      id: album.id,
      summary: `${added} รูป ในอัลบั้ม "${album.title}"`,
    });
  }
  return json({ ok: errors.length === 0, added, errors });
}
