// สร้างฐานข้อมูล: npm run db:init
// อ่าน database/schema.sql แล้วรันลงไฟล์ DB_FILE (ค่าเริ่มต้น data/pnru.db)
// รันซ้ำได้ปลอดภัย: ตารางที่มีอยู่แล้วและข้อมูลเดิมจะไม่ถูกลบ
import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const file = resolve(process.env.DB_FILE ?? "data/pnru.db");
const schema = readFileSync(new URL("../database/schema.sql", import.meta.url), "utf8");

mkdirSync(dirname(file), { recursive: true });
const db = new DatabaseSync(file);
db.exec("PRAGMA foreign_keys = ON;");
db.exec("PRAGMA journal_mode = WAL;");
db.exec(schema);

const count = (table) => db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n;
console.log(`ฐานข้อมูลพร้อมใช้: ${file}`);
console.log(`  หมวดข่าว ${count("categories")} · ข่าว ${count("news")} · แอดมิน ${count("admins")}`);
db.close();
