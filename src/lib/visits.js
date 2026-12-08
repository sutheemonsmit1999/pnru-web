// ยอดผู้เข้าชมเว็บ (แสดงที่ footer)
// เก็บแค่ "จำนวนครั้งต่อวัน" ในตาราง visit_daily ไม่เก็บ IP หรือข้อมูลส่วนบุคคล
// หนึ่งเบราว์เซอร์นับ 1 ครั้งต่อการเปิดเว็บหนึ่งรอบ (session) ดูที่สคริปต์ใน Contact.astro
import { getDb } from "./db.js";

let ready = false;

/** สร้างตารางถ้ายังไม่มี (ฐานข้อมูลที่สร้างไว้ก่อนมีตารางนี้ก็ใช้ได้เลย ไม่ต้อง db:init ใหม่) */
function ensure() {
  if (ready) return;
  getDb().exec(`CREATE TABLE IF NOT EXISTS visit_daily (
    day   TEXT    PRIMARY KEY,
    views INTEGER NOT NULL DEFAULT 0
  );`);
  ready = true;
}

/** นับเพิ่ม 1 ครั้งของวันนี้ (เวลาไทย) */
export function addVisit() {
  ensure();
  getDb()
    .prepare(
      `INSERT INTO visit_daily (day, views) VALUES (date('now', '+7 hours'), 1)
       ON CONFLICT(day) DO UPDATE SET views = views + 1`,
    )
    .run();
}

/** ยอดวันนี้ / เดือนนี้ / ทั้งหมด */
export function getVisitStats() {
  ensure();
  const row = getDb()
    .prepare(
      `SELECT
         COALESCE(SUM(CASE WHEN day = date('now', '+7 hours') THEN views END), 0) AS today,
         COALESCE(SUM(CASE WHEN substr(day, 1, 7) = strftime('%Y-%m', 'now', '+7 hours') THEN views END), 0) AS month,
         COALESCE(SUM(views), 0) AS total
       FROM visit_daily`,
    )
    .get();
  return { today: Number(row.today), month: Number(row.month), total: Number(row.total) };
}
