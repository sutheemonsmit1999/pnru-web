// การเชื่อมต่อฐานข้อมูล SQLite ผ่าน node:sqlite (มากับ Node.js ไม่ต้องติดตั้งอะไรเพิ่ม)
// ไฟล์ฐานข้อมูลอยู่ที่ DB_FILE ใน .env (ค่าเริ่มต้น data/pnru.db) สร้างด้วย npm run db:init
import { DatabaseSync } from "node:sqlite";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

export const DB_FILE = resolve(import.meta.env?.DB_FILE ?? process.env.DB_FILE ?? "data/pnru.db");

let db;

/** เปิดฐานข้อมูลครั้งเดียว แล้วใช้ตัวเดิมร่วมกันทั้งเว็บ */
export function getDb() {
  if (!db) {
    // ถ้ายังไม่มีไฟล์ ให้ error ออกไป (news.js จะใช้ข่าวสำรองแทน) แทนที่จะสร้างไฟล์เปล่าขึ้นมา
    if (!existsSync(DB_FILE)) {
      const err = new Error(`ไม่พบไฟล์ฐานข้อมูล ${DB_FILE} (รัน npm run db:init ก่อน)`);
      err.code = "DB_NOT_FOUND";
      throw err;
    }
    db = new DatabaseSync(DB_FILE);
    db.exec("PRAGMA foreign_keys = ON;"); // ให้ REFERENCES ทำงานจริง
    db.exec("PRAGMA journal_mode = WAL;"); // อ่านกับเขียนพร้อมกันได้ดีขึ้น
    db.exec("PRAGMA busy_timeout = 3000;"); // ถ้ามีคนเขียนอยู่ รอได้ 3 วินาที
  }
  return db;
}

/** SELECT หลายแถว: ใช้ ? แทนค่าเสมอ (กัน SQL injection) */
export function query(sql, params = []) {
  return getDb().prepare(sql).all(...params);
}

/** SELECT แถวเดียว (ไม่เจอได้ undefined) */
export function queryOne(sql, params = []) {
  return getDb().prepare(sql).get(...params);
}

/** INSERT / UPDATE / DELETE: คืน { changes, lastInsertRowid } */
export function run(sql, params = []) {
  return getDb().prepare(sql).run(...params);
}
