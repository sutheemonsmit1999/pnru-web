// สร้างหรืออัปเดตตารางใน MySQL: npm run db:migrate
// - สร้างฐานข้อมูล DB_NAME ให้ถ้ายังไม่มี
// - รันไฟล์ใน database/migrations/ ตามลำดับชื่อไฟล์ เฉพาะไฟล์ที่ยังไม่เคยรัน
// - จดว่ารันไฟล์ไหนไปแล้วในตาราง schema_migrations รันคำสั่งนี้ซ้ำได้ปลอดภัย ไม่ลบข้อมูลเดิม
import mysql from "mysql2/promise";
import { readdirSync, readFileSync } from "node:fs";
import { dbConfig } from "../src/lib/db.js";

const { database, ...config } = dbConfig();
if (!database || !/^\w+$/.test(database)) {
  console.error("ตั้งค่า DB_NAME ใน .env ก่อน (ตัวอักษรอังกฤษ ตัวเลข และ _ เท่านั้น) ดูตัวอย่างที่ .env.example");
  process.exit(1);
}

const dir = new URL("../database/migrations/", import.meta.url);
const files = readdirSync(dir)
  .filter((f) => f.endsWith(".sql"))
  .sort();

let conn;
try {
  conn = await mysql.createConnection({ ...config, multipleStatements: true });
} catch (err) {
  console.error(`ต่อ MySQL ที่ ${config.host}:${config.port} ไม่ได้ (${err.code ?? err.message})`);
  console.error("เช็กว่าเปิด MySQL อยู่ และ DB_USER / DB_PASSWORD ใน .env ถูกต้อง");
  process.exit(1);
}

try {
  await conn.query(
    `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  );
  await conn.query(`USE \`${database}\``);
  await conn.query(`SET time_zone = '+07:00'`);
  await conn.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
    name       VARCHAR(200) NOT NULL PRIMARY KEY,
    applied_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

  const [rows] = await conn.query("SELECT name FROM schema_migrations");
  const done = new Set(rows.map((r) => r.name));
  const todo = files.filter((f) => !done.has(f));

  for (const file of todo) {
    console.log(`  รัน ${file}`);
    await conn.query(readFileSync(new URL(file, dir), "utf8"));
    await conn.query("INSERT INTO schema_migrations (name) VALUES (?)", [file]);
  }
  console.log(
    todo.length
      ? `อัปเดตฐานข้อมูล ${database} แล้ว (${todo.length} ไฟล์)`
      : `ฐานข้อมูล ${database} เป็นปัจจุบันอยู่แล้ว ไม่มีอะไรต้องรัน`,
  );
} catch (err) {
  console.error(`migration ไม่ผ่าน: ${err.message}`);
  process.exitCode = 1;
} finally {
  await conn.end();
}
