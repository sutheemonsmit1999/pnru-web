// สร้างเว็บเวอร์ชัน GitHub Pages: npm run build:pages
// ได้ไฟล์นิ่งทั้งหมดใน dist/ (ข่าวดึงจากฐานข้อมูล ณ ตอนนี้ ถ้าต่อ MySQL ไม่ได้จะใช้ข่าวสำรอง)
// ตั้ง STATIC_SITE=1 ให้ astro.config.mjs เปลี่ยนเป็นโหมด static (ใช้ได้ทั้ง Windows และ Linux)
import { spawnSync } from "node:child_process";
import { rmSync } from "node:fs";

const r = spawnSync("npx", ["astro", "build"], {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, STATIC_SITE: "1" },
});
if (r.status !== 0) process.exit(r.status ?? 1);

// GitHub Pages ไม่มีเซิร์ฟเวอร์ ไม่ต้องมี /api/ (และไม่ให้ยอดผู้เข้าชมในเครื่องหลุดขึ้นเว็บ)
rmSync("dist/api", { recursive: true, force: true });
