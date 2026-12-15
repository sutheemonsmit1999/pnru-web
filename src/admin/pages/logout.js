// POST /admin/logout ออกจากระบบเครื่องนี้ (ต้องส่งจากฟอร์มที่มี _csrf)
import { audit } from "../../lib/admin/audit.js";
import { readPost } from "../../lib/admin/forms.js";
import { destroySession } from "../../lib/admin/session.js";

export async function POST(ctx) {
  const admin = ctx.locals.admin;
  if (!(await readPost(ctx))) return new Response("ฟอร์มหมดอายุ ลองใหม่อีกครั้ง", { status: 403 });
  await audit(ctx, { admin, action: "logout", entity: "admin", id: admin.id, summary: "ออกจากระบบ" });
  await destroySession(ctx, admin);
  return ctx.redirect("/admin/login");
}
