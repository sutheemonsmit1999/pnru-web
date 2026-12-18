// GET /uploads/... ส่งไฟล์ที่อัปโหลด (รูป, PDF) จากโฟลเดอร์ UPLOADS_DIR ใน .env
// ไฟล์อยู่นอก repo และนอก public/ เพราะใหญ่หลายสิบ GB ถ้าอยู่ใน public/ ทุกไฟล์จะถูกคัดลอกเข้า dist/ ตอน build
// โหมด GitHub Pages (ไฟล์นิ่ง) ไม่มีหน้านี้ รูปของข่าวจริงจึงไม่ขึ้นที่นั่น
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { Readable } from "node:stream";

export const prerender = false;

// โหมด GitHub Pages บังคับ render ล่วงหน้าทุกหน้า: ไม่สร้างไฟล์ใดๆ จากหน้านี้
export const getStaticPaths = import.meta.env.STATIC_SITE ? () => [] : undefined;

const TYPES = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xls": "application/vnd.ms-excel",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

const notFound = () => new Response("ไม่พบไฟล์", { status: 404 });

export async function GET({ params }) {
  const root = process.env.UPLOADS_DIR ?? import.meta.env.UPLOADS_DIR;
  if (!root) return notFound();

  // กันการขอไฟล์นอกโฟลเดอร์ (เช่น /uploads/../../.env)
  const base = resolve(root);
  const file = resolve(base, String(params.path ?? ""));
  if (!file.startsWith(base + sep)) return notFound();

  const type = TYPES[extname(file).toLowerCase()];
  if (!type) return notFound(); // ส่งเฉพาะชนิดไฟล์ที่รู้จัก

  const info = await stat(file).catch(() => null);
  if (!info?.isFile()) return notFound();

  return new Response(Readable.toWeb(createReadStream(file)), {
    headers: {
      "Content-Type": type,
      "Content-Length": String(info.size),
      "Cache-Control": "public, max-age=86400",
      "X-Content-Type-Options": "nosniff",
      // SVG เปิดตรงๆ ได้ แต่ห้ามรันสคริปต์ข้างใน
      ...(type === "image/svg+xml" ? { "Content-Security-Policy": "script-src 'none'" } : {}),
    },
  });
}
