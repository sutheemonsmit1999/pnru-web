// เครื่องมือเรื่องรหัสผ่านแอดมิน (ใช้จริงในขั้นที่ 5: หน้าล็อกอินหลังบ้าน)
import bcrypt from "bcrypt";

const ROUNDS = 12;

export function hashPassword(plain) {
  return bcrypt.hash(plain, ROUNDS);
}

export function verifyPassword(plain, hash) {
  return bcrypt.compare(plain, hash);
}
