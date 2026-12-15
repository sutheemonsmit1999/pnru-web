// สร้าง/แก้บัญชีผู้ดูแลหลังบ้าน:
//   npm run create-admin -- <username> "<ชื่อที่แสดง>" [admin|editor|writer] [อีเมล]
// ระบบจะถามรหัสผ่านทางหน้าจอ 2 ครั้ง (แสดงเป็น * ไม่โชว์ตัวอักษรจริง) ไม่ต้องพิมพ์รหัสผ่านไว้ในคำสั่ง
// PowerShell อาจตัดเครื่องหมายคำพูดตอนรันผ่าน npm ถ้าชื่อมีเว้นวรรคให้รันตรง: node --env-file=.env scripts/create-admin.js ...
// ต้องรัน npm run db:migrate ก่อนครั้งแรก · บัญชีแรกควรเป็น admin แล้วค่อยเพิ่มคนอื่นจากหน้า /admin/users
import { createInterface } from "node:readline";
import { hostname, userInfo } from "node:os";
import { stdin, stdout } from "node:process";
import { hashPassword, passwordProblem, verifyPassword } from "../src/lib/auth.js";
import { closeDb, queryOne, run } from "../src/lib/db.js";

const [username, displayName = username, role = "admin", email = null] = process.argv.slice(2);
if (!username || !["admin", "editor", "writer"].includes(role)) {
  console.error('ใช้: npm run create-admin -- <username> "<ชื่อที่แสดง>" [admin|editor|writer] [อีเมล]');
  process.exit(1);
}

const ENTER = ["\r", "\n"];
const CTRL_C = "\u0003";
const BACKSPACE = ["\u007f", "\b"];

/** ถามรหัสผ่านโดยแสดง * แทนตัวอักษรที่พิมพ์ (Backspace ลบได้ วางข้อความได้ Ctrl+C ยกเลิก) */
function askHidden(label) {
  return new Promise((resolve) => {
    stdout.write(label);
    let value = "";
    stdin.setRawMode(true);
    stdin.setEncoding("utf8");
    stdin.resume();
    const onData = (chunk) => {
      for (const ch of chunk) {
        if (ENTER.includes(ch)) {
          stdin.off("data", onData);
          stdin.setRawMode(false);
          stdin.pause();
          stdout.write("\n");
          resolve(value);
          return;
        }
        if (ch === CTRL_C) {
          stdin.setRawMode(false);
          stdout.write("\nยกเลิกแล้ว ไม่ได้บันทึก\n");
          process.exit(130);
        }
        if (BACKSPACE.includes(ch)) {
          // ลบตัวสุดท้าย และลบดอกจันบนจอ 1 ตัว
          if (value) {
            value = [...value].slice(0, -1).join("");
            stdout.write("\b \b");
          }
          continue;
        }
        if (ch < " ") continue; // ปุ่มควบคุมอื่น (Tab ลูกศร ฯลฯ) ไม่นับเป็นรหัส
        value += ch;
        stdout.write("*");
      }
    };
    stdin.on("data", onData);
  });
}

/** อ่านรหัสผ่าน 2 บรรทัดจาก pipe (ตอนรันอัตโนมัติ ไม่มีหน้าจอให้พิมพ์) บรรทัดที่ 2 คือยืนยัน */
function readPiped() {
  return new Promise((resolve) => {
    const lines = [];
    createInterface({ input: stdin })
      .on("line", (line) => lines.push(line))
      .on("close", () => resolve([lines[0] ?? "", lines[1] ?? lines[0] ?? ""]));
  });
}

/** หยุดโปรแกรมถ้ารหัสผ่านไม่ผ่านเงื่อนไข */
function checkPassword(password) {
  const problem = passwordProblem(password);
  if (problem) {
    console.error(problem);
    process.exit(1);
  }
}

let password;
let confirm;
if (stdin.isTTY) {
  password = await askHidden("รหัสผ่าน (อย่างน้อย 12 ตัว): ");
  checkPassword(password); // เตือนก่อนต้องพิมพ์ซ้ำ
  confirm = await askHidden("พิมพ์รหัสผ่านอีกครั้ง: ");
} else {
  [password, confirm] = await readPiped();
}
checkPassword(password);
if (password !== confirm) {
  console.error("รหัสผ่านทั้ง 2 ครั้งไม่ตรงกัน ยังไม่ได้บันทึก");
  process.exit(1);
}

// บัญชีที่มีอยู่แล้ว: รหัสใหม่ต้องไม่ซ้ำรหัสปัจจุบัน (กรณีเปลี่ยนเพราะรหัสเดิมหลุด)
const existing = await queryOne("SELECT id, password_hash, role, is_active FROM admins WHERE username = ?", [username]);
if (existing?.password_hash && (await verifyPassword(password, existing.password_hash))) {
  console.error("รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสเดิม ยังไม่ได้บันทึก");
  await closeDb();
  process.exit(1);
}

/**
 * บันทึกลง "บันทึกการแก้ไข" ให้ผู้ดูแลเห็นในหน้าเว็บว่ามีคนใช้สคริปต์นี้บนเซิร์ฟเวอร์
 * (เก็บชื่อเครื่องและผู้ใช้ Windows ที่รัน ไม่เก็บรหัสผ่าน)
 */
async function logToAudit() {
  const row = await queryOne("SELECT id FROM admins WHERE username = ?", [username]);
  const what = existing
    ? ["ตั้งรหัสผ่านใหม่", existing.role !== role && `เปลี่ยนบทบาทเป็น ${role}`, !Number(existing.is_active) && "เปิดใช้บัญชี"]
        .filter(Boolean)
        .join(" · ")
    : `สร้างบัญชี (${role})`;
  let who = "ไม่ทราบ";
  try {
    who = userInfo().username;
  } catch {
    // บางระบบอ่านชื่อผู้ใช้ไม่ได้
  }
  await run(
    `INSERT INTO audit_logs (admin_id, action, entity_type, entity_id, summary, changes, ip, user_agent)
     VALUES (NULL, ?, 'admin', ?, ?, ?, NULL, ?)`,
    [
      existing ? "password" : "create",
      row.id,
      `ผ่านสคริปต์บนเซิร์ฟเวอร์: ${what} ให้ ${username}`,
      existing && existing.role !== role ? JSON.stringify({ role: [existing.role, role] }) : null,
      `create-admin · เครื่อง ${hostname()} · ผู้ใช้ ${who}`.slice(0, 300),
    ],
  );
}

try {
  // มี username นี้อยู่แล้ว = เปลี่ยนรหัสผ่าน ชื่อ บทบาท และเปิดใช้บัญชี
  await run(
    `INSERT INTO admins (username, password_hash, display_name, role, email, is_active) VALUES (?, ?, ?, ?, ?, 1)
     ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), display_name = VALUES(display_name),
       role = VALUES(role), email = COALESCE(VALUES(email), email), is_active = 1, failed_logins = 0, locked_until = NULL`,
    [username, await hashPassword(password), displayName, role, email],
  );
  await logToAudit();
  console.log(`บันทึกบัญชี "${username}" (${role}) แล้ว`);
} catch (err) {
  console.error(`บันทึกไม่ได้: ${err.code ?? err.message}`);
  process.exitCode = 1;
} finally {
  await closeDb();
}
