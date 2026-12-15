// อัลบั้มภาพกิจกรรม: อ่านจากฐานข้อมูล (ตาราง albums, album_photos, media) ไม่ได้เขียนไว้ในโค้ดแล้ว
// เพิ่ม/ลบ/แก้อัลบั้มที่ฐานข้อมูล (ต่อไปทำจากหลังบ้าน) หน้าเว็บเปลี่ยนตามเอง
// ไฟล์รูปอยู่นอก repo ที่ UPLOADS_DIR เปิดผ่าน /uploads/... (src/pages/uploads/[...path].js)
//
// ใช้ที่: แท็บกิจกรรมและแถวภาพกิจกรรมในหน้าแรก (News.astro), popup อัลบั้ม (Layout.astro) และช่องค้นหา (SearchPalette.astro)
import { query } from "./db.js";
import { withBase } from "./links.js";

/** อัลบั้มที่แสดงบนเว็บ: เผยแพร่แล้ว ไม่อยู่ในถังขยะ และอยู่ในกลุ่มที่ตั้งให้แสดงหน้าแรก (album_groups.show_in_home) */
const HOME_SQL = `
  SELECT a.id, a.title, a.title_en, a.event_date, a.external_url, g.home_limit,
         cm.path AS cover
  FROM albums a
  JOIN album_groups g ON g.id = a.group_id AND g.show_in_home = 1 AND g.is_active = 1
  LEFT JOIN media cm ON cm.id = a.cover_media_id
  WHERE a.status = 'published' AND a.deleted_at IS NULL
  ORDER BY a.event_date DESC, a.id DESC
  LIMIT 50`;

const PHOTOS_SQL = `
  SELECT ap.album_id, m.path, m.thumb_path, m.width, m.height
  FROM album_photos ap
  JOIN media m ON m.id = ap.media_id
  WHERE ap.album_id IN (?)
  ORDER BY ap.album_id, ap.sort_order`;

/** วันที่เป็นข้อความ ปี-เดือน-วัน */
const ymd = (d) => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d ?? "").slice(0, 10));

// จำผลไว้ 1 นาที หน้าเดียวเรียกหลายที่ (หน้าแรก popup ช่องค้นหา) จะได้ไม่ถามฐานข้อมูลซ้ำ
let cache = null;

/**
 * อัลบั้มล่าสุดสำหรับหน้าแรก (จำนวนตาม album_groups.home_limit ค่าเริ่มต้น 8)
 * คืน [{ id, pop, t: { th, en }, date, cover, url, photos: [{ src, thumb, w, h }] }]
 * โหมด GitHub Pages (ไฟล์นิ่ง) ไม่มีไฟล์รูปให้เปิด จึงคืนรายการว่าง (แท็บกิจกรรมจะซ่อนเอง)
 * ต่อฐานข้อมูลไม่ได้ก็คืนรายการว่าง หน้าเว็บไม่พัง
 */
export async function getHomeAlbums() {
  if (import.meta.env.STATIC_SITE) return [];
  if (cache && Date.now() - cache.at < 60_000) return cache.data;
  try {
    const rows = await query(HOME_SQL);
    const limit = rows[0]?.home_limit ?? 8;
    const albums = rows.slice(0, limit);
    const photos = albums.length ? await query(PHOTOS_SQL, [albums.map((a) => a.id)]) : [];
    const data = albums.map((a) => ({
      id: a.id,
      pop: `album-${a.id}`,
      t: { th: a.title, en: a.title_en || a.title },
      date: ymd(a.event_date),
      cover: a.cover ? withBase(a.cover) : null,
      url: a.external_url || null,
      photos: photos
        .filter((p) => p.album_id === a.id)
        .map((p) => ({
          src: withBase(p.path),
          thumb: withBase(p.thumb_path || p.path),
          w: p.width || 1200,
          h: p.height || 800,
        })),
    }));
    cache = { at: Date.now(), data };
    return data;
  } catch (err) {
    if (import.meta.env?.DEV) console.warn(`[albums] อ่านอัลบั้มจากฐานข้อมูลไม่ได้: ${err.code ?? err.message}`);
    return [];
  }
}
