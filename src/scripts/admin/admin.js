// สคริปต์ฝั่งเบราว์เซอร์ของหลังบ้าน (ทุกหน้า)
// ทุกอย่างทำงานได้แม้ปิด JavaScript (ฟอร์มส่งปกติ) สคริปต์นี้แค่ช่วยให้ใช้ง่ายขึ้น

import "./pickers.js"; // dropdown และตัวเลือกวันเวลาแบบไทย

const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// 1) ลิ้นชักเมนูบนมือถือ/แท็บเล็ต
const shell = document.querySelector(".adm");
$$("[data-drawer-open]").forEach((b) =>
  b.addEventListener("click", () => {
    shell?.classList.add("drawer-open");
    // เปิดแล้วเลื่อนให้เห็นเมนูที่เลือกอยู่ (จอเตี้ย เช่น มือถือแนวนอน เมนูล่างๆ อยู่นอกจอ)
    document.querySelector(".adm-nav li.on")?.scrollIntoView({ block: "nearest" });
  }),
);
$$("[data-drawer-close]").forEach((b) => b.addEventListener("click", () => shell?.classList.remove("drawer-open")));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") shell?.classList.remove("drawer-open");
});

// 2) ปุ่มที่ต้องยืนยันก่อน (ลบ ซ่อน ออกจากระบบ ฯลฯ): เปิดหน้าต่างถามยืนยันในหน้าเว็บ (ไม่ใช้ confirm() ของเบราว์เซอร์)
//    <button data-confirm="ลบข่าวนี้?">                       → หัวข้อ = ข้อความนี้ ปุ่มแดง "ยืนยัน"
//    + data-confirm-title="ออกจากระบบ?"                       → หัวข้อนี้ และ data-confirm เป็นคำอธิบาย
//    + data-confirm-ok="ออกจากระบบ"  data-confirm-tone="main"  → ชื่อปุ่มยืนยัน และปุ่มสีเขียวแทนสีแดง
//    + data-confirm-warn="งานที่ยังไม่บันทึกจะหายไป"            → กล่องเตือนสีแดงใต้คำอธิบาย (ผลเสียที่ต้องรู้ก่อนกด)
const ICONS = {
  danger: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  main: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3"/>',
};
const dlg = document.createElement("dialog");
dlg.className = "adm-dialog";
dlg.setAttribute("aria-labelledby", "adm-dialog-title");
dlg.setAttribute("aria-describedby", "adm-dialog-text adm-dialog-warn");
dlg.innerHTML = `<form method="dialog">
  <span class="adm-dialog-icon"><svg class="aico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"></svg></span>
  <h2 id="adm-dialog-title"></h2>
  <p id="adm-dialog-text"></p>
  <p class="adm-dialog-warn" id="adm-dialog-warn" role="alert"></p>
  <div class="adm-dialog-actions">
    <button class="btn" value="cancel">ยกเลิก</button>
    <button class="btn adm-dialog-ok" value="ok"></button>
  </div>
</form>`;
(shell ?? document.body).append(dlg);

let pending = null; // ปุ่มที่รอคำตอบ
document.addEventListener("click", (e) => {
  const btn = e.target instanceof Element ? e.target.closest("[data-confirm]") : null;
  if (!(btn instanceof HTMLElement) || btn.dataset.confirmed) return;
  e.preventDefault();
  pending = btn;
  const title = btn.dataset.confirmTitle;
  const tone = btn.dataset.confirmTone === "main" ? "main" : "danger";
  dlg.dataset.tone = tone;
  dlg.querySelector("svg").innerHTML = ICONS[tone];
  dlg.querySelector("h2").textContent = title ?? btn.dataset.confirm ?? "ยืนยัน?";
  const text = dlg.querySelector("p");
  text.textContent = title ? (btn.dataset.confirm ?? "") : "";
  text.hidden = !text.textContent;
  const warn = dlg.querySelector(".adm-dialog-warn");
  warn.textContent = btn.dataset.confirmWarn ?? "";
  warn.hidden = !warn.textContent;
  dlg.querySelector(".adm-dialog-ok").textContent = btn.dataset.confirmOk ?? "ยืนยัน";
  dlg.returnValue = "";
  dlg.showModal();
  dlg.querySelector('[value="cancel"]').focus(); // ปุ่มที่โฟกัสก่อนคือยกเลิก กด Enter พลาดก็ไม่เสียหาย
});
// กดพื้นหลังมืด = ยกเลิก
dlg.addEventListener("click", (e) => {
  if (e.target === dlg) dlg.close("cancel");
});
// ตอบ "ยืนยัน" → กดปุ่มเดิมให้อีกครั้ง (ส่งฟอร์มพร้อม name/value ของปุ่มตามปกติ)
dlg.addEventListener("close", () => {
  const btn = pending;
  pending = null;
  if (dlg.returnValue !== "ok" || !btn) return;
  btn.dataset.confirmed = "1";
  btn.click();
  delete btn.dataset.confirmed;
});

// 3) เลือกหลายแถวในตาราง: <input data-check-all> + <input data-check-row> + <span data-check-count>
$$("[data-bulk]").forEach((form) => {
  const all = form.querySelector("[data-check-all]");
  const rows = $$("[data-check-row]", form);
  const count = form.querySelector("[data-check-count]");
  const bar = form.querySelector("[data-bulk-bar]");
  const update = () => {
    const n = rows.filter((r) => r.checked).length;
    rows.forEach((r) => r.closest("tr")?.classList.toggle("sel", r.checked));
    if (count) count.textContent = String(n);
    if (bar) bar.hidden = n === 0;
    if (all) {
      all.checked = n > 0 && n === rows.length;
      all.indeterminate = n > 0 && n < rows.length;
    }
  };
  all?.addEventListener("change", () => {
    rows.forEach((r) => (r.checked = all.checked));
    update();
  });
  rows.forEach((r) => r.addEventListener("change", update));
  update();
});

// 4) นับตัวอักษร: <input maxlength="500" data-count> + <small data-count-for="ชื่อช่อง">
$$("[data-count]").forEach((input) => {
  const out = document.querySelector(`[data-count-for="${input.getAttribute("name")}"]`);
  const max = input.getAttribute("maxlength");
  const show = () => out && (out.textContent = `${input.value.length}/${max}`);
  input.addEventListener("input", show);
  show();
});

// 5) แถวที่เพิ่ม/ลบได้ (ลิงก์ที่เกี่ยวข้อง): <div data-rows> <template> + ปุ่ม data-row-add / data-row-remove
$$("[data-rows]").forEach((box) => {
  const tpl = box.querySelector("template");
  const list = box.querySelector("[data-rows-list]");
  box.addEventListener("click", (e) => {
    const t = e.target instanceof Element ? e.target : null;
    if (t?.closest("[data-row-add]") && tpl && list) {
      list.append(tpl.content.cloneNode(true));
      list.lastElementChild?.querySelector("input")?.focus();
    }
    if (t?.closest("[data-row-remove]")) t.closest("[data-row]")?.remove();
  });
});

// 6) แท็บ (ไทย / English): <div data-tabs> ปุ่ม [data-tab="th"] + แผง [data-panel="th"]
$$("[data-tabs]").forEach((box) => {
  const tabs = $$("[data-tab]", box);
  const show = (key) => {
    tabs.forEach((t) => t.setAttribute("aria-selected", String(t.dataset.tab === key)));
    $$("[data-panel]", box).forEach((p) => (p.hidden = p.dataset.panel !== key));
  };
  tabs.forEach((t) => t.addEventListener("click", () => show(t.dataset.tab ?? "")));
  show(tabs[0]?.dataset.tab ?? "");
});

// 7) ตัวเลือกที่เปลี่ยนแล้วส่งฟอร์มเลย (ตัวกรองสถานะ เรียงลำดับ)
$$("[data-autosubmit]").forEach((el) => el.addEventListener("change", () => el.form?.requestSubmit()));

// 8) แสดง/ซ่อนรหัสผ่าน: ปุ่มรูปตา <button data-reveal="id ของช่อง" aria-pressed="false">
//    ตาเปิด = กดเพื่อแสดง · ตาขีดฆ่า = กำลังแสดงอยู่ กดเพื่อซ่อน
$$("[data-reveal]").forEach((btn) => {
  const input = document.getElementById(btn.getAttribute("data-reveal") ?? "");
  btn.addEventListener("click", () => {
    if (!(input instanceof HTMLInputElement)) return;
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    const label = show ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน";
    btn.setAttribute("aria-pressed", String(show));
    btn.setAttribute("aria-label", label);
    btn.setAttribute("title", label);
    input.focus();
  });
});

// 9) ดูรูปก่อนอัปโหลด: <input type="file" data-preview="id ของ img">
$$("[data-preview]").forEach((input) => {
  input.addEventListener("change", () => {
    const img = document.getElementById(input.getAttribute("data-preview") ?? "");
    const file = input instanceof HTMLInputElement ? input.files?.[0] : null;
    if (img instanceof HTMLImageElement && file) {
      img.src = URL.createObjectURL(file);
      img.hidden = false;
    }
  });
});

// 10) ปุ่ม … (RowMenu.astro): เปิดได้ทีละอัน วางกล่องคำสั่งชิดขวาใต้ปุ่ม (position: fixed ไม่ถูกตารางตัด)
//     กดที่อื่น กด Esc หรือเลื่อนหน้า = ปิด
const rowMenus = $$(".rowmenu");
const closeMenus = (except) =>
  rowMenus.forEach((m) => {
    if (m !== except && m instanceof HTMLDetailsElement) m.open = false;
  });
rowMenus.forEach((menu) => {
  menu.addEventListener("toggle", () => {
    if (!(menu instanceof HTMLDetailsElement) || !menu.open) return;
    closeMenus(menu);
    const btn = menu.querySelector("summary")?.getBoundingClientRect();
    const pop = menu.querySelector(".rowmenu-pop");
    if (!btn || !(pop instanceof HTMLElement)) return;
    const below = btn.bottom + 6 + pop.offsetHeight < innerHeight;
    pop.style.top = `${below ? btn.bottom + 6 : btn.top - 6 - pop.offsetHeight}px`;
    pop.style.left = `${Math.max(8, btn.right - pop.offsetWidth)}px`;
  });
});
document.addEventListener("click", (e) => {
  if (!(e.target instanceof Element) || !e.target.closest(".rowmenu")) closeMenus();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeMenus();
});
addEventListener("scroll", () => closeMenus(), { passive: true, capture: true });
