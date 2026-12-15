// คำสั่งที่ใช้ร่วมกันของหน้าอัลบั้มหลังบ้าน
import { query, queryOne, run } from "../db.js";

/** กลุ่มอัลบั้มทั้งหมด (ภาพข่าวกิจกรรม ผลงานนักศึกษา ...) */
export const albumGroups = () => query("SELECT id, name FROM album_groups WHERE is_active = 1 ORDER BY sort_order, id");

/** รูปในอัลบั้ม เรียงตามลำดับ (รูปแรก = ปก) */
export const albumPhotos = (albumId) =>
  query(
    `SELECT ap.media_id AS id, ap.caption, ap.sort_order, m.path, m.thumb_path, m.width, m.height, m.original_name
       FROM album_photos ap JOIN media m ON m.id = ap.media_id
      WHERE ap.album_id = ? ORDER BY ap.sort_order, ap.media_id`,
    [albumId],
  );

/** ตั้งรูปปกอัลบั้ม = รูปแรกตามลำดับ (ไม่มีรูป = ไม่มีปก) */
export async function refreshCover(albumId) {
  const first = await queryOne(
    "SELECT media_id FROM album_photos WHERE album_id = ? ORDER BY sort_order, media_id LIMIT 1",
    [albumId],
  );
  await run("UPDATE albums SET cover_media_id = ? WHERE id = ?", [first?.media_id ?? null, albumId]);
}

/** เพิ่มรูปท้ายอัลบั้ม */
export async function addPhoto(albumId, mediaId) {
  await run(
    `INSERT INTO album_photos (album_id, media_id, sort_order)
     SELECT ?, ?, COALESCE(MAX(sort_order), 0) + 1 FROM album_photos WHERE album_id = ?`,
    [albumId, mediaId, albumId],
  );
}
