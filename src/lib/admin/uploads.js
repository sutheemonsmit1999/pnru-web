// บันทึกไฟล์ที่อัปโหลดจากหลังบ้านลง UPLOADS_DIR แล้วจดในตาราง media
// - ดูชนิดไฟล์จาก "เนื้อไฟล์" (magic bytes) ไม่เชื่อนามสกุลหรือชนิดที่เบราว์เซอร์บอก
// - ตั้งชื่อไฟล์ใหม่แบบสุ่ม ไม่ใช้ชื่อที่ผู้ใช้ส่งมา (กันชื่อแปลกๆ และการเดา path)
// - ไฟล์อยู่ที่ UPLOADS_DIR/ปี/เดือน/ เปิดผ่าน /uploads/ปี/เดือน/ชื่อไฟล์
import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { run } from "../db.js";
import { imageSize } from "../image-size.js";

const MB = 1024 * 1024;

/** ชนิดไฟล์จากไบต์แรกๆ ของไฟล์ */
function sniff(buf) {
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: "jpg", mime: "image/jpeg", kind: "image" };
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])))
    return { ext: "png", mime: "image/png", kind: "image" };
  if (buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP")
    return { ext: "webp", mime: "image/webp", kind: "image" };
  // 2 ชนิดนี้รับเฉพาะที่ส่ง extra มา (เช่น ภาพหน้าแรก) ที่อื่นยังรับแค่ jpg/png/webp
  if (buf.toString("ascii", 4, 8) === "ftyp" && /avi[fs]/.test(buf.toString("ascii", 8, 12)))
    return { ext: "avif", mime: "image/avif", kind: "image", extra: true };
  if (buf.toString("ascii", 0, 4) === "GIF8") return { ext: "gif", mime: "image/gif", kind: "image", extra: true };
  if (buf.toString("ascii", 0, 5) === "%PDF-") return { ext: "pdf", mime: "application/pdf", kind: "pdf" };
  return null;
}

/** ไฟล์ที่เลือกมาจริง (ไม่ใช่ช่องว่าง) */
export const isFile = (f) => f && typeof f === "object" && typeof f.arrayBuffer === "function" && f.size > 0;

/**
 * บันทึกไฟล์ 1 ไฟล์
 * @param {File} file
 * @param {{ kind: "image"|"pdf", maxMB: number, adminId: number, extra?: boolean }} opts
 *   extra = รับ AVIF และ GIF เพิ่ม (ภาพหน้าแรก)
 * @returns {Promise<{ id:number, path:string, name:string, size:number, width?:number, height?:number } | { error:string }>}
 */
export async function saveUpload(file, { kind, maxMB, adminId, extra = false }) {
  const name = String(file?.name ?? "ไฟล์").slice(0, 255);
  if (!isFile(file)) return { error: "ไม่ได้เลือกไฟล์" };
  if (file.size > maxMB * MB) return { error: `${name} ใหญ่เกิน ${maxMB} MB` };

  const root = process.env.UPLOADS_DIR ?? import.meta.env.UPLOADS_DIR;
  if (!root) return { error: "ยังไม่ได้ตั้ง UPLOADS_DIR ใน .env" };

  const buf = Buffer.from(await file.arrayBuffer());
  const type = sniff(buf);
  if (!type || type.kind !== kind || (type.extra && !extra)) {
    if (kind === "pdf") return { error: `${name} ไม่ใช่ไฟล์ PDF` };
    return { error: `${name} ไม่ใช่รูป ${extra ? "JPG, PNG, WebP, AVIF หรือ GIF" : "JPG, PNG หรือ WebP"}` };
  }

  const now = new Date();
  const folder = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}`;
  const fileName = `${randomBytes(12).toString("hex")}.${type.ext}`;
  const full = join(root, folder, fileName);
  await mkdir(join(root, folder), { recursive: true });
  await writeFile(full, buf, { flag: "wx" }); // wx = ห้ามเขียนทับไฟล์เดิม

  const size = type.kind === "image" ? await imageSize(full) : null;
  const path = `/uploads/${folder}/${fileName}`;
  const res = await run(
    `INSERT INTO media (path, original_name, mime, size_bytes, width, height, uploaded_by)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [path, name, type.mime, file.size, size?.width ?? null, size?.height ?? null, adminId],
  );
  return { id: res.insertId, path, name, size: file.size, width: size?.width, height: size?.height };
}
