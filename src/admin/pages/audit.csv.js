// GET /admin/audit.csv ดาวน์โหลดบันทึกการแก้ไขตามตัวกรองที่เลือก (เปิดใน Excel ได้ ภาษาไทยไม่เพี้ยน)
import { can } from "../../lib/admin/perms.js";
import { ACTION_LABEL, ENTITY_LABEL } from "../../lib/admin/audit.js";
import { actorName, auditFilters, listAudit } from "../../lib/admin/audit-query.js";

/** ใส่เครื่องหมายคำพูดให้ช่อง CSV และกันสูตร Excel (ข้อความที่ขึ้นต้นด้วย = + - @) */
const cell = (v) => {
  let s = String(v ?? "");
  if (/^[=+\-@]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET(ctx) {
  if (!can(ctx.locals.admin, "audit")) return new Response("ไม่มีสิทธิ์", { status: 403 });
  const rows = await listAudit(auditFilters(ctx.url), 20000);
  const lines = [
    ["วันเวลา", "ผู้ใช้", "การกระทำ", "ประเภท", "รหัส", "รายละเอียด", "IP"].map(cell).join(","),
    ...rows.map((r) =>
      [
        r.created_at,
        actorName(r),
        ACTION_LABEL[r.action] ?? r.action,
        ENTITY_LABEL[r.entity_type] ?? "",
        r.entity_id,
        r.summary,
        r.ip,
      ]
        .map(cell)
        .join(","),
    ),
  ];
  // ใส่ BOM (\uFEFF) ขึ้นต้นไฟล์ = บอก Excel ว่าเป็น UTF-8
  return new Response(`\uFEFF${lines.join("\r\n")}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="audit-log.csv"',
    },
  });
}
