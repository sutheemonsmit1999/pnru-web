// แปลงข้อความธรรมดา (เช่น เนื้อหาข่าว) เป็น HTML ที่ปลอดภัย
// - ทุกตัวอักษรพิเศษถูก escape ก่อน จึงไม่มีใครแอบใส่ <script> ได้
// - เว้นบรรทัดว่าง = ขึ้นย่อหน้าใหม่, ขึ้นบรรทัดเดียว = <br>
// - ที่อยู่เว็บ (https://...) กลายเป็นลิงก์ เปิดในแท็บใหม่
import { NEW_TAB_HTML } from "./links.js";

export const escapeHtml = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const URL_RE = /https?:\/\/[^\s<]+[^\s<.,;:!?)"'\]]/g;

export function textToHtml(text) {
  return String(text ?? "")
    .trim()
    .split(/\n\s*\n/)
    .filter(Boolean)
    .map((para) => {
      const html = escapeHtml(para)
        .replace(URL_RE, (u) => `<a href="${u}"${NEW_TAB_HTML}>${u}</a>`)
        .replace(/\n/g, "<br />");
      return `<p>${html}</p>`;
    })
    .join("\n");
}
