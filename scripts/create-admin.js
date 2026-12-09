// สร้างบัญชีแอดมิน: npm run create-admin -- <username> "<ชื่อที่แสดง>"
// ระบบจะถามรหัสผ่านทางหน้าจอ ไม่ต้องพิมพ์รหัสผ่านไว้ในคำสั่ง
// ต้องรัน npm run db:migrate ก่อนครั้งแรก
import bcrypt from "bcrypt";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { closeDb, run } from "../src/lib/db.js";

const [username, displayName = username] = process.argv.slice(2);
if (!username) {
  console.error('ใช้: npm run create-admin -- <username> "<ชื่อที่แสดง>"');
  process.exit(1);
}

const rl = createInterface({ input: stdin, output: stdout });
const password = await rl.question("รหัสผ่าน (อย่างน้อย 12 ตัว): ");
rl.close();
if (password.length < 12) {
  console.error("รหัสผ่านสั้นเกินไป");
  process.exit(1);
}

const hash = await bcrypt.hash(password, 12);
try {
  // มี username นี้อยู่แล้ว = เปลี่ยนรหัสผ่านและชื่อที่แสดง
  await run(
    `INSERT INTO admins (username, password_hash, display_name) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), display_name = VALUES(display_name)`,
    [username, hash, displayName],
  );
  console.log(`บันทึกแอดมิน "${username}" แล้ว`);
} catch (err) {
  console.error(`บันทึกไม่ได้: ${err.code ?? err.message}`);
  process.exitCode = 1;
} finally {
  await closeDb();
}
