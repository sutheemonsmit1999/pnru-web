// ใส่ข้อมูลตัวอย่างจาก database/seed.sql: npm run db:seed
// ต้องรัน npm run db:migrate ก่อน รันซ้ำได้ แถวที่มีอยู่แล้วจะไม่ถูกทับ
import mysql from "mysql2/promise";
import { readFileSync } from "node:fs";
import { dbConfig } from "../src/lib/db.js";

const config = dbConfig();
if (!config.database) {
  console.error("ตั้งค่า DB_NAME ใน .env ก่อน ดูตัวอย่างที่ .env.example");
  process.exit(1);
}

let conn;
try {
  conn = await mysql.createConnection({ ...config, multipleStatements: true });
} catch (err) {
  console.error(`ต่อ MySQL ไม่ได้ (${err.code ?? err.message}) รัน npm run db:migrate ก่อนหรือยัง?`);
  process.exit(1);
}

try {
  await conn.query(readFileSync(new URL("../database/seed.sql", import.meta.url), "utf8"));
  const count = async (table) => (await conn.query(`SELECT COUNT(*) AS n FROM ${table}`))[0][0].n;
  console.log(`ใส่ข้อมูลตัวอย่างแล้ว: หมวดข่าว ${await count("categories")} · ข่าว ${await count("news")}`);
} catch (err) {
  console.error(`seed ไม่ผ่าน: ${err.message}`);
  process.exitCode = 1;
} finally {
  await conn.end();
}
