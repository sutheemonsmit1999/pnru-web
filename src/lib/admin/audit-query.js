// อ่านบันทึกการแก้ไขตามตัวกรอง (ใช้ทั้งหน้า /admin/audit และไฟล์ CSV)
import { query, queryOne } from "../db.js";
import { likeText } from "./news-admin.js";
import { ACTION_LABEL } from "./audit.js";

/** รายการที่มาจากสคริปต์ create-admin บนเซิร์ฟเวอร์ (ไม่ได้ทำผ่านหน้าเว็บ) */
export const fromScript = (r) => !r.name && String(r.user_agent ?? "").startsWith("create-admin");

/** ชื่อผู้ทำรายการที่แสดงในหน้าเว็บและไฟล์ CSV */
export const actorName = (r) => r.name ?? (fromScript(r) ? "สคริปต์บนเซิร์ฟเวอร์" : "ไม่ทราบ");

export const RANGES = { 1: "วันนี้", 7: "7 วันล่าสุด", 30: "30 วันล่าสุด", 365: "1 ปี" };

/** อ่านตัวกรองจาก URL */
export function auditFilters(url) {
  const sp = url.searchParams;
  return {
    who: Number(sp.get("who")) || 0,
    action: Object.keys(ACTION_LABEL).includes(sp.get("action") ?? "") ? sp.get("action") : "",
    days: Number(sp.get("days")) in RANGES ? Number(sp.get("days")) : 7,
    q: (sp.get("q") ?? "").trim().slice(0, 100),
  };
}

function whereOf(f) {
  const where = ["l.created_at >= CURDATE() - INTERVAL ? DAY"];
  const params = [f.days - 1];
  if (f.who) {
    where.push("l.admin_id = ?");
    params.push(f.who);
  }
  if (f.action) {
    where.push("l.action = ?");
    params.push(f.action);
  }
  if (f.q) {
    where.push("(l.summary LIKE ? OR a.display_name LIKE ? OR a.username LIKE ?)");
    params.push(likeText(f.q), likeText(f.q), likeText(f.q));
  }
  return { sql: where.join(" AND "), params };
}

export async function countAudit(f) {
  const w = whereOf(f);
  return Number(
    (
      await queryOne(
        `SELECT COUNT(*) AS n FROM audit_logs l LEFT JOIN admins a ON a.id = l.admin_id WHERE ${w.sql}`,
        w.params,
      )
    ).n,
  );
}

export function listAudit(f, limit, offset = 0) {
  const w = whereOf(f);
  return query(
    `SELECT l.id, l.action, l.entity_type, l.entity_id, l.summary, l.changes, l.ip, l.user_agent, l.created_at,
            a.display_name AS name, a.username, a.avatar_path AS avatar
       FROM audit_logs l LEFT JOIN admins a ON a.id = l.admin_id
      WHERE ${w.sql}
      ORDER BY l.id DESC
      LIMIT ? OFFSET ?`,
    [...w.params, limit, offset],
  );
}
