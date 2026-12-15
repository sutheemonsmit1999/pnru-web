// หน้ารายการข่าว: ค้นหาแล้วแสดง "พบในหน้าอื่นของเว็บไซต์" เหนือผลข่าวด้วย
// ใช้ข้อมูลและวิธีเทียบเดียวกับช่องค้นหาทั้งเว็บ (SearchPalette.astro + search-match.js)
// จึงเจอทั้งคำตรง คำพ้อง (search-keywords.js) และคำที่พิมพ์ผิดนิดหน่อย
// ทำงานตอนเปิดหน้า และทุกครั้งที่ส่วนรายการข่าวถูกเปลี่ยน (news-list.js ส่ง pnru:news-swapped)
import { search } from "../search/search-match.js";
import { isExternal, NEW_TAB_HTML } from "../../lib/links.js";

const LIMIT = 6;

/** รายการทั้งเว็บที่ SearchPalette.astro ฝังไว้ในหน้า (ไม่มี = ไม่ทำอะไร) */
export function siteIndex() {
  try {
    return JSON.parse(document.getElementById("search-index")?.textContent ?? "[]");
  } catch {
    return [];
  }
}

export const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/** ใส่ <mark> รอบส่วนที่ตรงกับคำค้น */
export function highlight(text, ranges = []) {
  let out = "";
  let pos = 0;
  for (const [a, b] of ranges) {
    out += esc(text.slice(pos, a)) + `<mark>${esc(text.slice(a, b))}</mark>`;
    pos = b;
  }
  return out + esc(text.slice(pos));
}

/** ลิงก์ผลค้นหา 1 รายการ (ลิงก์ไปเว็บอื่นเปิดแท็บใหม่) */
export function siteLink(x, attrs = "") {
  // อัลบั้มภาพกิจกรรมที่มี popup อยู่ในหน้านี้: กดแล้วเปิด popup แทนไปเว็บเดิม
  const pop = x.pop && document.getElementById(`npop-${x.pop}`) ? ` data-pop="${esc(x.pop)}"` : "";
  return (
    `<a href="${esc(x.u)}"${pop || !isExternal(x.u) ? "" : NEW_TAB_HTML}${pop}${attrs}>` +
    `<span class="t">${highlight(x.t, x.ranges)}</span><span class="g">${esc(x.g)}</span></a>`
  );
}

function render() {
  const box = document.querySelector(".nsite");
  if (!box) return;
  const q = (new URLSearchParams(location.search).get("q") ?? "").trim();
  const found = q ? search(siteIndex(), q, LIMIT) : [];
  box.hidden = !found.length;
  box.querySelector("ul").innerHTML = found.map((x) => `<li>${siteLink(x)}</li>`).join("");
}

render();
addEventListener("pnru:news-swapped", render);
