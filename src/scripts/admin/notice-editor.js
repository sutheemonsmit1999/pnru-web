// ฟอร์มแถบประกาศเด่น (/admin/site แท็บแถบประกาศ) ฝั่งเบราว์เซอร์
// พรีวิวแถบจริงในฟอร์ม: พิมพ์ข้อความ ใส่ลิงก์ หรือเลือกลูกเล่น แล้วเล่นให้ดูทันที ไม่ต้องบันทึก
// ใช้ตัวเล่นตัวเดียวกับหน้าเว็บ (src/scripts/notice-fx.js) หน้าตาจาก sections/notice-bar.css
import { startNoticeBar } from "../notice-fx.js";

const pv = document.querySelector("[data-notice-pv]");
const form = pv?.closest("form");
if (pv && form) {
  const bar = /** @type {HTMLElement} */ (pv.querySelector(".notice"));
  const item = /** @type {HTMLElement} */ (pv.querySelector(".notice-item"));
  const textIn = form.querySelector('input[name="text"]');
  const linkIn = form.querySelector('input[name="link"]');
  const ARROW =
    '<svg class="aico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  let stop = () => {};

  // สร้างข้อความในแถบใหม่ (ล้างตัวอักษรที่ถูกแยกไว้ตอนพิมพ์ทีละตัว) แล้วเล่นใหม่
  const rebuild = () => {
    stop();
    const text = (textIn instanceof HTMLInputElement && textIn.value.trim()) || "พิมพ์ข้อความประกาศด้านบน";
    const link = linkIn instanceof HTMLInputElement && linkIn.value.trim();
    const track = item.querySelector(".nfx-track");
    if (!track) return;
    const body = document.createElement(link ? "a" : "span");
    body.className = "nfx-body";
    if (link) {
      body.setAttribute("href", "#");
      body.addEventListener("click", (e) => e.preventDefault()); // พรีวิว ไม่พาออกจากฟอร์ม
    }
    const span = document.createElement("span");
    span.className = "nfx-text";
    span.textContent = text;
    body.append(span);
    if (link) body.insertAdjacentHTML("beforeend", ARROW);
    track.querySelector(".nfx-body")?.replaceWith(body);
    track.removeAttribute("style");
    item.querySelector(".nfx")?.classList.remove("over");
    const pick = (name) => form.querySelector(`input[name="${name}"]:checked`)?.getAttribute("value") ?? "";
    item.dataset.motion = pick("motion") || "rise";
    item.dataset.blink = pick("blink") || "none";
    stop = startNoticeBar(bar);
  };

  // คำอธิบายแบบที่เลือก (ตัวเลือกแบบย่อโชว์แค่ชื่อ คำอธิบายเต็มขึ้นใต้กลุ่ม)
  const hints = () =>
    form.querySelectorAll("[data-fx-hint]").forEach((p) => {
      const sel = form.querySelector(`input[name="${p.getAttribute("data-fx-hint")}"]:checked`);
      p.textContent = sel?.closest("label")?.getAttribute("title") ?? "";
    });

  // พิมพ์ข้อความ: รอหยุดพิมพ์แป๊บหนึ่งค่อยเล่นใหม่ (ไม่กระตุกทุกตัวอักษร)
  let timer = 0;
  const later = () => {
    clearTimeout(timer);
    timer = window.setTimeout(rebuild, 400);
  };
  textIn?.addEventListener("input", later);
  linkIn?.addEventListener("input", later);
  form.querySelectorAll('input[name="motion"], input[name="blink"]').forEach((r) =>
    r.addEventListener("change", () => {
      hints();
      rebuild();
    }),
  );
  hints();
  rebuild();
}
