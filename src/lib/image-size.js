// อ่านความกว้าง/สูงของรูปจากหัวไฟล์ (JPEG, PNG, GIF, WebP, AVIF) โดยไม่ต้องลงโปรแกรมเพิ่ม
// อ่านแค่ 128 KB แรกของไฟล์ ไม่โหลดทั้งรูป
import { open } from "node:fs/promises";

/** คืน { width, height } หรือ null ถ้าอ่านไม่ได้/ไม่ใช่รูป */
export async function imageSize(file) {
  const fh = await open(file, "r").catch(() => null);
  if (!fh) return null;
  try {
    const buf = Buffer.alloc(128 * 1024);
    const { bytesRead } = await fh.read(buf, 0, buf.length, 0);
    return parse(buf.subarray(0, bytesRead));
  } finally {
    await fh.close();
  }
}

function parse(b) {
  // PNG: ความกว้าง/สูงอยู่ใน IHDR
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47)
    return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  // GIF
  if (b.toString("ascii", 0, 3) === "GIF") return { width: b.readUInt16LE(6), height: b.readUInt16LE(8) };
  // WebP: แบบ VP8 (มีการบีบอัด), VP8L (ไม่เสียคุณภาพ), VP8X (แบบขยาย)
  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") {
    const kind = b.toString("ascii", 12, 16);
    if (kind === "VP8 ") return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
    if (kind === "VP8L") {
      const v = b.readUInt32LE(21);
      return { width: (v & 0x3fff) + 1, height: ((v >> 14) & 0x3fff) + 1 };
    }
    if (kind === "VP8X") return { width: b.readUIntLE(24, 3) + 1, height: b.readUIntLE(27, 3) + 1 };
  }
  // AVIF: ขนาดอยู่ในกล่อง ispe (ช่วงต้นไฟล์) = "ispe" + version/flags 4 ไบต์ + กว้าง 4 + สูง 4
  if (b.toString("ascii", 4, 8) === "ftyp" && /avi[fs]/.test(b.toString("ascii", 8, 12))) {
    const i = b.indexOf("ispe");
    if (i > 0 && i + 16 <= b.length) return { width: b.readUInt32BE(i + 8), height: b.readUInt32BE(i + 12) };
    return null;
  }
  // JPEG: ไล่หา marker SOF (C0–CF ยกเว้น C4, C8, CC) ซึ่งเก็บขนาดรูป
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) return null;
      const m = b[i + 1];
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc)
        return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) };
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  return null;
}
