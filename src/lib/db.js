// การเชื่อมต่อฐานข้อมูล MySQL ผ่าน mysql2 (ตั้งค่าใน .env: DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME)
// สร้างตารางด้วย npm run db:migrate และใส่ข้อมูลตัวอย่างด้วย npm run db:seed
// ถ้ายังไม่ได้ตั้งค่า หรือต่อ MySQL ไม่ได้ ฟังก์ชันจะ error ออกไป แล้ว news.js จะใช้ข่าวสำรองแทน
import mysql from "mysql2/promise";

/** อ่านค่าจาก .env (ฝั่ง Astro ใช้ import.meta.env, สคริปต์ใน scripts/ ใช้ process.env) */
const env = (key, fallback) => import.meta.env?.[key] ?? process.env[key] ?? fallback;

/** ค่าการเชื่อมต่อ ใช้ร่วมกับสคริปต์ db:migrate / db:seed */
export function dbConfig() {
  const host = env("DB_HOST", "127.0.0.1");
  return {
    host,
    // MySQL 8.4 ใช้ caching_sha2_password: ถ้าต่อแบบไม่มี TLS ต้องขอกุญแจจากเซิร์ฟเวอร์ก่อนส่งรหัส
    // อนุญาตเฉพาะ MySQL ในเครื่องเดียวกัน (ไม่มีใครดักกลางทางได้) เซิร์ฟเวอร์จริงที่อยู่คนละเครื่องควรใช้ TLS
    allowPublicKeyRetrieval: ["127.0.0.1", "localhost", "::1"].includes(host),
    port: Number(env("DB_PORT", 3306)),
    user: env("DB_USER", "root"),
    password: env("DB_PASSWORD", ""),
    database: env("DB_NAME"),
    charset: "utf8mb4", // รองรับภาษาไทยและอีโมจิ
    timezone: "+07:00",
    dateStrings: true, // วันเวลาได้เป็นข้อความ 'YYYY-MM-DD HH:MM:SS' (เวลาไทย) ไม่แปลงเป็นเวลาเครื่อง
    connectTimeout: 3000,
  };
}

let pool;
let downUntil = 0; // ต่อไม่ได้เมื่อไร ให้พักไว้ 30 วินาที หน้าเว็บจะไม่ต้องรอ MySQL ทุกครั้ง

/** เปิด pool ครั้งเดียว แล้วใช้ตัวเดิมร่วมกันทั้งเว็บ */
export function getDb() {
  const config = dbConfig();
  if (!config.database) {
    const err = new Error("ยังไม่ได้ตั้งค่า DB_NAME ใน .env");
    err.code = "DB_NOT_CONFIGURED";
    throw err;
  }
  if (Date.now() < downUntil) {
    const err = new Error("ต่อ MySQL ไม่ได้ (จะลองใหม่ใน 30 วินาที)");
    err.code = "DB_DOWN";
    throw err;
  }
  if (!pool) {
    pool = mysql.createPool({ ...config, connectionLimit: 10 });
    // ให้ NOW() และ CURDATE() เป็นเวลาไทยทุก connection
    pool.pool.on("connection", (conn) => conn.query("SET time_zone = '+07:00'"));
  }
  return pool;
}

/** รัน SQL: ใช้ ? แทนค่าเสมอ (mysql2 จะ escape ให้ กัน SQL injection) */
async function exec(sql, params) {
  try {
    const [result] = await getDb().query(sql, params);
    return result;
  } catch (err) {
    if (["ECONNREFUSED", "ETIMEDOUT", "ENOTFOUND", "ER_ACCESS_DENIED_ERROR", "ER_BAD_DB_ERROR"].includes(err.code)) {
      downUntil = Date.now() + 30_000;
    }
    throw err;
  }
}

/** SELECT หลายแถว */
export function query(sql, params = []) {
  return exec(sql, params);
}

/** SELECT แถวเดียว (ไม่เจอได้ undefined) */
export async function queryOne(sql, params = []) {
  const rows = await exec(sql, params);
  return rows[0];
}

/** INSERT / UPDATE / DELETE: คืน { affectedRows, insertId } */
export function run(sql, params = []) {
  return exec(sql, params);
}

/** ปิดการเชื่อมต่อ (ใช้ในสคริปต์ที่รันจบแล้วต้องออก) */
export async function closeDb() {
  if (pool) await pool.end();
  pool = undefined;
}
