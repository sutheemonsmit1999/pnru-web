// การเข้าระบบหลังบ้าน: สร้าง / อ่าน / ลบ session
// - คุกกี้เก็บ token สุ่ม 32 ไบต์ ฐานข้อมูลเก็บแค่ sha256 ของ token (ตาราง admin_sessions)
// - คุกกี้เป็น HttpOnly (JavaScript ในหน้าเว็บอ่านไม่ได้) และส่งเฉพาะ path /admin
// - ฟอร์มทุกอันต้องมี _csrf ที่ได้จาก csrfToken() กันเว็บอื่นแอบส่งฟอร์มแทนเรา
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { query, queryOne, run } from "../db.js";

export const COOKIE = "pnru_admin";
// อายุการเข้าระบบ: คุกกี้หายเมื่อปิดเบราว์เซอร์ · ไม่ได้ใช้งานเกิน 2 ชม. หลุด · นานสุด 8 ชม.
// ไม่มีช่อง "จดจำฉัน" ให้ Chrome ของแต่ละคนจำชื่อผู้ใช้และรหัสผ่านแทน (ผู้ใช้เลือก 2026-12-15)
export const SESSION_HOURS = 8;
export const IDLE_HOURS = 2;

// กุญแจเซ็น csrf: ตั้งใน .env (SESSION_SECRET) ถ้าไม่ได้ตั้ง สุ่มใหม่ทุกครั้งที่เปิดเซิร์ฟเวอร์
const SECRET = import.meta.env.SESSION_SECRET || process.env.SESSION_SECRET || randomBytes(32).toString("hex");

const sha256 = (text) => createHash("sha256").update(text).digest("hex");

/** IP และเบราว์เซอร์ของคนที่ส่งคำขอ (ใช้จดบันทึก) */
export function clientInfo(ctx) {
  let ip = null;
  try {
    ip = ctx.clientAddress;
  } catch {
    // บางโหมดไม่มี clientAddress
  }
  return { ip, userAgent: (ctx.request.headers.get("user-agent") ?? "").slice(0, 300) };
}

/** เข้าระบบสำเร็จ: สร้าง session แล้วตั้งคุกกี้ */
export async function createSession(ctx, adminId) {
  const token = randomBytes(32).toString("base64url");
  const { ip, userAgent } = clientInfo(ctx);
  await run(
    `INSERT INTO admin_sessions (id, admin_id, ip, user_agent, expires_at)
     VALUES (?, ?, ?, ?, NOW() + INTERVAL ? HOUR)`,
    [sha256(token), adminId, ip, userAgent, SESSION_HOURS],
  );
  // ไม่ตั้ง maxAge = คุกกี้หายเมื่อปิดเบราว์เซอร์
  ctx.cookies.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: ctx.url.protocol === "https:",
    path: "/admin",
  });
}

/** อ่านผู้ใช้จากคุกกี้ (ไม่มี / หมดอายุ / บัญชีถูกปิด ได้ null) */
export async function readSession(ctx) {
  const token = ctx.cookies.get(COOKIE)?.value;
  if (!token || token.length > 100) return null;
  const id = sha256(token);
  const row = await queryOne(
    `SELECT s.id AS session_id, s.last_seen_at < NOW() - INTERVAL 1 MINUTE AS stale,
            a.id, a.username, a.display_name, a.email, a.role, a.unit, a.avatar_path, a.must_change_password
       FROM admin_sessions s JOIN admins a ON a.id = s.admin_id
      WHERE s.id = ? AND s.expires_at > NOW() AND a.is_active = 1
        AND s.last_seen_at > NOW() - INTERVAL ? HOUR`,
    [id, IDLE_HOURS],
  );
  if (!row) return null;
  // จดเวลาล่าสุดที่ใช้งาน (ไม่เกินนาทีละครั้ง ไม่ต้องเขียนฐานข้อมูลทุกคลิก)
  // พร้อม IP และเบราว์เซอร์ล่าสุด: ถ้าจดแค่ตอนเข้าระบบ ป้ายในหน้าบัญชีของฉันจะค้างค่าเดิม
  // เช่น เข้าระบบตอนเปิดโหมดจอมือถือใน DevTools แล้วปิดไป ก็ยังขึ้น "Android" ทั้งที่ใช้คอม
  if (Number(row.stale)) {
    const { ip, userAgent } = clientInfo(ctx);
    await run("UPDATE admin_sessions SET last_seen_at = NOW(), ip = ?, user_agent = ? WHERE id = ?", [
      ip,
      userAgent,
      id,
    ]);
  }
  return {
    id: row.id,
    sessionId: row.session_id,
    username: row.username,
    name: row.display_name,
    email: row.email,
    role: row.role,
    unit: row.unit,
    avatar: row.avatar_path,
    mustChangePassword: Boolean(row.must_change_password),
  };
}

/** ออกจากระบบเครื่องนี้ */
export async function destroySession(ctx, admin) {
  if (admin) await run("DELETE FROM admin_sessions WHERE id = ?", [admin.sessionId]);
  ctx.cookies.delete(COOKIE, { path: "/admin" });
}

/** ออกจากระบบทุกเครื่องของบัญชีนี้ (ยกเว้น session ที่ระบุ) */
export function destroyAllSessions(adminId, exceptSessionId = "") {
  return run("DELETE FROM admin_sessions WHERE admin_id = ? AND id <> ?", [adminId, exceptSessionId]);
}

/** ใครออนไลน์อยู่ (ใช้งานใน 5 นาทีล่าสุด) */
export function onlineAdmins() {
  return query(
    `SELECT DISTINCT a.id, a.display_name AS name, a.avatar_path AS avatar
       FROM admin_sessions s JOIN admins a ON a.id = s.admin_id
      WHERE s.last_seen_at > NOW() - INTERVAL 5 MINUTE AND s.expires_at > NOW()
      ORDER BY a.display_name`,
  );
}

/** ลบ session ที่หมดอายุแล้ว หรือว่างเกิน 2 ชม. (เรียกตอนมีคนเข้าระบบ) */
export function purgeExpiredSessions() {
  return run("DELETE FROM admin_sessions WHERE expires_at < NOW() OR last_seen_at < NOW() - INTERVAL ? HOUR", [
    IDLE_HOURS,
  ]);
}

/** token กันการส่งฟอร์มข้ามเว็บ ผูกกับ session ปัจจุบัน */
export function csrfToken(admin) {
  return createHmac("sha256", SECRET).update(admin.sessionId).digest("base64url");
}

export function checkCsrf(admin, value) {
  if (!admin || typeof value !== "string") return false;
  const a = Buffer.from(csrfToken(admin));
  const b = Buffer.from(value);
  return a.length === b.length && timingSafeEqual(a, b);
}
