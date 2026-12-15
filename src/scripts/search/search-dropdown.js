// รายการใต้ช่องค้นหา แทนรายการประวัติของเบราว์เซอร์
// ใช้กับทุกฟอร์มที่มี data-search-dropdown: ช่องค้นหาหน้าแรก (Hero.astro) และช่องค้นหาหน้าข่าว (NewsListPage.astro)
// ในฟอร์มต้องมี <input type="search"> และกล่อง .nrecent (มี id, data-recent, data-site, data-remove)
// ตอนทำงาน กล่อง .nrecent ถูกย้ายไปท้าย <body> เพื่อให้ลอยทับทุกอย่าง
// - "ค้นหาล่าสุด": คำค้นล่าสุด 6 รายการ ใช้ร่วมกับช่องค้นหาทั้งเว็บ (scripts/search/search-recent.js)
// - "หน้าในเว็บไซต์": พิมพ์แล้วแนะนำหน้าอื่นของเว็บที่ตรงหรือใกล้เคียง (ข้อมูลเดียวกับช่องค้นหาทั้งเว็บ)
// - เลือกคำค้นล่าสุด = ค้นคำนั้นทันที (ส่งฟอร์ม), เลือกหน้าในเว็บ = ไปหน้านั้น, กด × = ลบคำค้นนั้น
// - คีย์บอร์ด: ลูกศรขึ้น/ลง เลือก, Enter ใช้รายการที่เลือก (ไม่ได้เลือก = ส่งฟอร์มตามปกติ), Esc ปิด
// CSS: src/styles/components/search-dropdown.css
import { search } from "./search-match.js";
import { siteIndex, siteLink, esc } from "../news/news-site.js";
import { readRecent, saveRecent, removeRecent } from "./search-recent.js";

const SITE_MAX = 5;

const site = siteIndex();

document.querySelectorAll("form[data-search-dropdown]").forEach((form) => {
  const input = form.querySelector('input[type="search"]');
  const box = form.querySelector(".nrecent");
  if (!input || !box) return;

  // ลอยอยู่บนสุดเสมอ: ย้ายรายการไปไว้ท้าย <body> (ไม่ถูกตัดโดยฉากที่ซ่อนส่วนเกิน เช่นฉากแรกของหน้าแรก)
  // แล้ววางตำแหน่งให้อยู่ใต้กล่องค้นหา ชิดซ้าย ทุกครั้งที่เปิด เลื่อนหน้า หรือเปลี่ยนขนาดจอ
  document.body.append(box);
  box.setAttribute("data-lenis-prevent", ""); // เลื่อนในรายการได้ ไม่ไปเลื่อนหน้าเว็บ
  // รายการอยู่ในกล่องเลื่อนด้านใน (.nr-list) หัวลูกศรของการ์ดจะได้ไม่ถูกตัด
  const list = document.createElement("div");
  list.className = "nr-list";
  box.append(list);
  const place = () => {
    const rc = form.getBoundingClientRect();
    const top = rc.bottom + 10; // เว้นที่ให้หัวลูกศร (แบบเมนูย่อยด้านบน)
    box.style.left = `${rc.left}px`;
    // หัวลูกศรชี้ตรงหลังตัวอักษรตัวแรกของช่องพิมพ์ (ต่อจากไอคอนแว่นขยาย)
    box.style.setProperty("--arrow-x", `${input.getBoundingClientRect().left - rc.left + 8}px`);
    box.style.top = `${top}px`;
    // กว้างพอดีคำที่ยาวที่สุด (CSS: width max-content, กว้างอย่างน้อย/มากสุด) แต่ไม่เกินกล่องค้นหา
    box.style.maxWidth = `${Math.min(rc.width, 360)}px`;
    // ไม่ให้ล้นขอบล่างของจอ: ถ้าที่เหลือน้อยก็เลื่อนในรายการแทน
    list.style.maxHeight = `${Math.max(innerHeight - top - 12, 160)}px`;
  };
  const follow = () => !box.hidden && place();
  addEventListener("scroll", follow, { passive: true });
  addEventListener("resize", follow);

  let active = -1; // ลำดับที่เลือกด้วยลูกศร
  const options = () => [...box.querySelectorAll("[role=option]")];

  const close = () => {
    box.hidden = true;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
    active = -1;
  };

  const highlight = (i) => {
    active = i;
    options().forEach((el, j) => el.setAttribute("aria-selected", String(j === i)));
    if (i >= 0) input.setAttribute("aria-activedescendant", options()[i].id);
    else input.removeAttribute("aria-activedescendant");
  };

  const render = () => {
    const raw = input.value.trim();
    const q = raw.toLowerCase();
    const recent = readRecent().filter((s) => s.toLowerCase().includes(q) && s.toLowerCase() !== q);
    const pages = raw ? search(site, raw, SITE_MAX) : [];
    if (!recent.length && !pages.length) return close();

    let n = 0;
    let html = "";
    if (recent.length) {
      html += `<p class="grp">${esc(box.dataset.recent)}</p>`;
      html += recent
        .map(
          (s) =>
            `<div class="row"><div class="opt" role="option" id="${box.id}-${n++}" aria-selected="false" data-q="${esc(s)}">${esc(s)}</div>` +
            `<button type="button" class="del" tabindex="-1" data-del="${esc(s)}" aria-label="${esc(box.dataset.remove)}: ${esc(s)}">×</button></div>`,
        )
        .join("");
    }
    if (pages.length) {
      html += `<p class="grp">${esc(box.dataset.site)}</p>`;
      html += pages
        .map(
          (x) =>
            `<div class="row page">${siteLink(x, ` role="option" id="${box.id}-${n++}" aria-selected="false"`)}</div>`,
        )
        .join("");
    }
    list.innerHTML = html;
    box.hidden = false;
    place();
    input.setAttribute("aria-expanded", "true");
    highlight(-1);
  };

  const choose = (el) => {
    if (el.dataset.q != null) {
      input.value = el.dataset.q;
      close();
      form.requestSubmit();
    } else {
      close();
      el.click(); // หน้าในเว็บ: เป็นลิงก์อยู่แล้ว
    }
  };

  // ไม่ให้ช่องค้นหาหลุดโฟกัสตอนกดในรายการ (ไม่งั้นรายการปิดก่อนกดได้)
  box.addEventListener("mousedown", (e) => e.preventDefault());
  box.addEventListener("click", (e) => {
    const del = e.target.closest("[data-del]");
    if (del) {
      removeRecent(del.dataset.del);
      render();
      input.focus();
      return;
    }
    const opt = e.target.closest(".opt");
    if (opt) choose(opt);
    else if (e.target.closest("a")) close(); // ลิงก์หน้าในเว็บ: ปล่อยให้เปิดตามปกติ
  });

  // ค้นหาแล้ว: จำคำนี้ไว้บนสุด (คำซ้ำย้ายขึ้นมา)
  form.addEventListener("submit", () => {
    saveRecent(input.value);
    close();
  });

  input.addEventListener("focus", render);
  input.addEventListener("input", render);
  input.addEventListener("blur", close);
  input.addEventListener("keydown", (e) => {
    if (box.hidden) {
      if (e.key === "ArrowDown") render();
      return;
    }
    const n = options().length;
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && n) {
      e.preventDefault();
      highlight(e.key === "ArrowDown" ? (active + 1) % n : (active - 1 + n) % n);
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      choose(options()[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  });
});
