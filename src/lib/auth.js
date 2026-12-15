// เครื่องมือเรื่องรหัสผ่านแอดมิน (bcrypt) ใช้ในหน้าเข้าสู่ระบบ หน้าบัญชีของฉัน และ scripts/create-admin.js
import bcrypt from "bcrypt";
import { randomBytes } from "node:crypto";

const ROUNDS = 12;

export function hashPassword(plain) {
  return bcrypt.hash(plain, ROUNDS);
}

export function verifyPassword(plain, hash) {
  return bcrypt.compare(plain, hash);
}

// ค่าหลอกไว้ตรวจเทียบเมื่อไม่พบชื่อผู้ใช้ ให้ใช้เวลาเท่ากับตอนพบ (สร้างครั้งเดียวแล้วใช้ซ้ำ)
let dummy;
export function verifyDummy(plain) {
  dummy ??= hashPassword(randomBytes(16).toString("hex"));
  return dummy.then((hash) => bcrypt.compare(plain, hash));
}

/** รหัสผ่านชั่วคราวแบบสุ่ม (ให้ผู้ใช้เปลี่ยนเองหลังเข้าระบบครั้งแรก) */
export function tempPassword() {
  return randomBytes(12).toString("base64url"); // 16 ตัว
}

/** เงื่อนไขรหัสผ่านใหม่: อย่างน้อย 12 ตัว (คืนข้อความเตือน หรือ "" ถ้าผ่าน) */
export function passwordProblem(plain) {
  if (String(plain).length < 12) return "รหัสผ่านต้องยาวอย่างน้อย 12 ตัว";
  if (String(plain).length > 200) return "รหัสผ่านยาวเกินไป";
  return "";
}
