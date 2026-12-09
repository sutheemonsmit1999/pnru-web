// ยอดผู้เข้าชมเว็บ (แสดงที่ footer)
// เก็บแค่ "จำนวนครั้งต่อวัน" ในตาราง visit_daily ไม่เก็บ IP หรือข้อมูลส่วนบุคคล
// หนึ่งเบราว์เซอร์นับ 1 ครั้งต่อการเปิดเว็บหนึ่งรอบ (session) ดูที่สคริปต์ใน Contact.astro
// CURDATE() เป็นวันที่ตามเวลาไทย (db.js ตั้ง time_zone = +07:00 ให้ทุก connection)
import { queryOne, run } from "./db.js";

/** นับเพิ่ม 1 ครั้งของวันนี้ */
export async function addVisit() {
  await run(
    `INSERT INTO visit_daily (day, views) VALUES (CURDATE(), 1)
     ON DUPLICATE KEY UPDATE views = views + 1`,
  );
}

/** ยอดวันนี้ / เดือนนี้ / ทั้งหมด */
export async function getVisitStats() {
  const row = await queryOne(
    `SELECT
       COALESCE(SUM(CASE WHEN day = CURDATE() THEN views END), 0) AS today,
       COALESCE(SUM(CASE WHEN day >= DATE_FORMAT(CURDATE(), '%Y-%m-01') THEN views END), 0) AS month,
       COALESCE(SUM(views), 0) AS total
     FROM visit_daily`,
  );
  return { today: Number(row.today), month: Number(row.month), total: Number(row.total) };
}
