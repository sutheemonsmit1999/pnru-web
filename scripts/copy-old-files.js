// คัดลอกไฟล์จริง (รูป, PDF) ของเว็บเดิมมาไว้ให้เว็บใหม่: npm run files:copy-old
//
// - อ่านรายชื่อไฟล์จากตาราง media (เฉพาะที่ย้ายมาจากเว็บเดิม: legacy_path) จึงคัดลอกแค่ไฟล์ที่ใช้จริง
// - ต้นทาง: โฟลเดอร์ storage/app/public ของเว็บเดิม (ตั้งที่ OLD_STORAGE_DIR ใน .env)
// - ปลายทาง: {UPLOADS_DIR}/legacy/... (UPLOADS_DIR อยู่นอก repo เพราะไฟล์รวมกันหลายสิบ GB และห้ามขึ้น git)
//   หน้าเว็บเปิดไฟล์ผ่าน /uploads/... (src/pages/uploads/[...path].js)
// - รูปในอัลบั้ม: คัดลอกรูปย่อที่เว็บเดิมทำไว้ (storage/thumb-album ชื่อไฟล์เดียวกัน) เก็บที่ media.thumb_path
// - เก็บขนาดไฟล์ (size_bytes) และความกว้าง/สูงของรูป (width, height) ลงตาราง media
// - รูปที่ซ้ำกันทุกไบต์ในอัลบั้มเดียวกัน เก็บไว้รูปเดียว (ลบแถวใน album_photos ไฟล์ไม่ลบ)
// - รันซ้ำได้: ไฟล์ที่คัดลอกแล้ว (ขนาดเท่ากัน) จะข้าม หยุดกลางทางแล้วรันใหม่ก็ทำต่อจากเดิม
import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, stat } from "node:fs/promises";
import { dirname, join } from "node:path";
import mysql from "mysql2/promise";
import { dbConfig } from "../src/lib/db.js";
import { imageSize } from "../src/lib/image-size.js";

const SOURCE = process.env.OLD_STORAGE_DIR;
const UPLOADS = process.env.UPLOADS_DIR;
if (!SOURCE || !UPLOADS) {
  console.error("ตั้ง OLD_STORAGE_DIR และ UPLOADS_DIR ใน .env ก่อน ดูตัวอย่างที่ .env.example");
  process.exit(1);
}

/** ขนาดไฟล์ ไม่มีไฟล์ได้ -1 */
const sizeOf = async (file) => (await stat(file).catch(() => null))?.size ?? -1;

/** คัดลอกถ้ายังไม่มีหรือขนาดไม่ตรง คืนจำนวนไบต์ที่คัดลอก (0 = มีอยู่แล้ว) */
async function copyIfNeeded(from, to, size) {
  if ((await sizeOf(to)) === size) return 0;
  await mkdir(dirname(to), { recursive: true });
  await copyFile(from, to);
  return size;
}

const db = await mysql.createConnection(dbConfig());
const [rows] = await db.query("SELECT id, legacy_path, mime FROM media WHERE legacy_path IS NOT NULL ORDER BY id");

let copied = 0;
let skipped = 0;
let bytes = 0;
let thumbs = 0;
const missing = [];
const updates = []; // [size, width, height, thumb_path, id] ไว้อัปเดต media ทีเดียวตอนจบ

/** คัดลอก 1 ไฟล์ (และรูปย่อถ้าเป็นรูปในอัลบั้ม) */
async function copyOne({ id, legacy_path: path, mime }) {
  const from = join(SOURCE, path);
  const size = await sizeOf(from);
  if (size < 0) {
    missing.push(path);
    return;
  }
  const n = await copyIfNeeded(from, join(UPLOADS, "legacy", path), size);
  if (n) copied++;
  else skipped++;
  bytes += n;

  let thumb = null;
  if (path.startsWith("album/")) {
    const thumbPath = path.replace(/^album\//, "thumb-album/");
    const thumbSize = await sizeOf(join(SOURCE, thumbPath));
    if (thumbSize > 0) {
      await copyIfNeeded(join(SOURCE, thumbPath), join(UPLOADS, "legacy", thumbPath), thumbSize);
      thumb = `/uploads/legacy/${thumbPath}`;
      thumbs++;
    }
  }
  const dim = mime.startsWith("image/") ? await imageSize(from) : null;
  updates.push([size, dim?.width ?? null, dim?.height ?? null, thumb, id]);
}

// คัดลอกพร้อมกันทีละ 8 ไฟล์ แสดงความคืบหน้าทุก 1,000 ไฟล์
let next = 0;
let done = 0;
async function worker() {
  while (next < rows.length) {
    await copyOne(rows[next++]);
    if (++done % 1000 === 0) console.log(`  ${done.toLocaleString()} / ${rows.length.toLocaleString()} ไฟล์`);
  }
}

/** รูปที่ซ้ำกันทุกไบต์ในอัลบั้มเดียวกัน: เก็บรูปแรก ลบแถวที่เหลือออกจาก album_photos คืนจำนวนที่ลบ */
async function removeDuplicatePhotos() {
  // เทียบเฉพาะรูปที่ขนาดไฟล์เท่ากันในอัลบั้มเดียวกัน (ไม่ต้องอ่านทุกไฟล์)
  const [cands] = await db.query(
    `SELECT ap.album_id, ap.media_id, m.legacy_path, m.size_bytes
       FROM album_photos ap JOIN media m ON m.id = ap.media_id
      WHERE (ap.album_id, m.size_bytes) IN (
              SELECT ap2.album_id, m2.size_bytes FROM album_photos ap2 JOIN media m2 ON m2.id = ap2.media_id
               GROUP BY ap2.album_id, m2.size_bytes HAVING COUNT(*) > 1)
      ORDER BY ap.album_id, ap.sort_order`,
  );
  const seen = new Set();
  let removed = 0;
  for (const c of cands) {
    const file = join(UPLOADS, "legacy", c.legacy_path);
    const hash = createHash("md5")
      .update(await readFile(file).catch(() => Buffer.from(String(c.media_id))))
      .digest("hex");
    const key = `${c.album_id}:${hash}`;
    if (seen.has(key)) {
      await db.query("DELETE FROM album_photos WHERE album_id = ? AND media_id = ?", [c.album_id, c.media_id]);
      removed++;
    } else seen.add(key);
  }
  return removed;
}

try {
  console.log(`คัดลอก ${rows.length.toLocaleString()} ไฟล์ จาก ${SOURCE} → ${join(UPLOADS, "legacy")}`);
  await Promise.all(Array.from({ length: 8 }, worker));
  for (const u of updates)
    await db.query("UPDATE media SET size_bytes = ?, width = ?, height = ?, thumb_path = ? WHERE id = ?", u);
  const dupes = await removeDuplicatePhotos();
  console.log(
    `เสร็จ: คัดลอกใหม่ ${copied.toLocaleString()} ไฟล์ (${(bytes / 1e9).toFixed(1)} GB) · มีอยู่แล้ว ${skipped.toLocaleString()}` +
      ` · รูปย่อ ${thumbs.toLocaleString()} · รูปซ้ำในอัลบั้มที่เอาออก ${dupes}`,
  );
  if (missing.length) {
    console.log(`ไม่พบในต้นทาง ${missing.length} ไฟล์:`);
    for (const p of missing) console.log(`  ${p}`);
  }
} catch (err) {
  console.error(`คัดลอกไม่ผ่าน: ${err.message}`);
  process.exitCode = 1;
} finally {
  await db.end();
}
