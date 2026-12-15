// dropdown และตัวเลือกวันเวลาแบบไทยของหลังบ้าน (ทุกหน้า)
// หลักการ: ช่องเดิมใน HTML (<select class="sel">, <input type="date|datetime-local">) ยังอยู่และส่งฟอร์มตามเดิม
// สคริปต์นี้แค่ซ่อนช่องเดิม แล้ววางปุ่มสวยๆ กับกล่องลอยไว้แทน ถ้า JavaScript ปิด ก็ยังใช้ช่องเดิมได้

const shell = document.querySelector(".adm") ?? document.body;

const TH_MONTHS = [
  "มกราคม",
  "กุมภาพันธ์",
  "มีนาคม",
  "เมษายน",
  "พฤษภาคม",
  "มิถุนายน",
  "กรกฎาคม",
  "สิงหาคม",
  "กันยายน",
  "ตุลาคม",
  "พฤศจิกายน",
  "ธันวาคม",
];
const TH_MONTHS_SHORT = [
  "ม.ค.",
  "ก.พ.",
  "มี.ค.",
  "เม.ย.",
  "พ.ค.",
  "มิ.ย.",
  "ก.ค.",
  "ส.ค.",
  "ก.ย.",
  "ต.ค.",
  "พ.ย.",
  "ธ.ค.",
];
const TH_DAYS = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];

const CHEVRON =
  '<svg class="aico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
const CALENDAR =
  '<svg class="aico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
const ARROW = (d) =>
  `<svg class="aico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

const pad = (n) => String(n).padStart(2, "0");

// ---------- กล่องลอย: เปิดได้ทีละกล่อง วางใต้ปุ่ม (ถ้าที่ไม่พอวางเหนือปุ่ม) ----------
let current = null; // { pop, btn, close }

function place(btn, pop) {
  const r = btn.getBoundingClientRect();
  // รายการ dropdown กว้างอย่างน้อยเท่าปุ่ม ส่วนปฏิทินกว้างคงที่
  if (pop.getAttribute("role") === "listbox") pop.style.minWidth = `${Math.min(r.width, innerWidth - 16)}px`;
  const h = pop.offsetHeight;
  const w = pop.offsetWidth;
  const below = r.bottom + 6 + h <= innerHeight - 8 || r.top - 6 - h < 8;
  pop.style.top = `${below ? r.bottom + 6 : r.top - 6 - h}px`;
  pop.style.left = `${Math.min(Math.max(8, r.left), innerWidth - w - 8)}px`;
}

function open(btn, pop, onClose) {
  if (current) current.close();
  pop.hidden = false;
  place(btn, pop);
  btn.setAttribute("aria-expanded", "true");
  current = {
    pop,
    btn,
    close: (focusBack = false) => {
      pop.hidden = true;
      btn.setAttribute("aria-expanded", "false");
      current = null;
      onClose?.();
      if (focusBack) btn.focus();
    },
  };
}

document.addEventListener("pointerdown", (e) => {
  if (!current || !(e.target instanceof Node)) return;
  if (!current.pop.contains(e.target) && !current.btn.contains(e.target)) current.close();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && current) {
    e.preventDefault();
    current.close(true);
  }
});
// เลื่อนหน้า = ปิด (แต่เลื่อนรายการในกล่องเองไม่ปิด)
addEventListener(
  "scroll",
  (e) => {
    if (current && !(e.target instanceof Node && current.pop.contains(e.target))) current.close();
  },
  { passive: true, capture: true },
);
addEventListener("resize", () => current?.close());

// ---------- 1) dropdown: <select class="sel"> ----------
function enhanceSelect(sel) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "dd-btn";
  btn.setAttribute("aria-haspopup", "listbox");
  btn.setAttribute("aria-expanded", "false");
  btn.innerHTML = `<span class="dd-text"></span>${CHEVRON}`;
  const text = btn.querySelector(".dd-text");

  const pop = document.createElement("ul");
  pop.className = "dd-pop";
  pop.setAttribute("role", "listbox");
  pop.hidden = true;
  shell.append(pop);

  // ปุ่มอยู่ก่อน select ใน <label> → กดชื่อช่องแล้วเปิดเมนูได้ และโปรแกรมอ่านหน้าจออ่านชื่อช่องให้
  sel.before(btn);
  sel.classList.add("dd-native");
  sel.tabIndex = -1;
  sel.setAttribute("aria-hidden", "true");

  const sync = () => {
    const o = sel.selectedOptions[0];
    text.textContent = o ? o.textContent.trim() : "";
    btn.disabled = sel.matches(":disabled");
    btn.classList.toggle("dd-empty", !sel.value);
  };

  let active = -1;
  const items = () => [...pop.querySelectorAll("[role=option]:not([aria-disabled])")];
  const setActive = (i) => {
    const list = items();
    if (!list.length) return;
    active = (i + list.length) % list.length;
    list.forEach((li, n) => li.classList.toggle("on", n === active));
    list[active].scrollIntoView({ block: "nearest" });
    pop.setAttribute("aria-activedescendant", list[active].id);
  };

  const build = () => {
    pop.innerHTML = "";
    [...sel.options].forEach((o, i) => {
      const li = document.createElement("li");
      li.id = `${sel.name || "dd"}-${i}-${Math.random().toString(36).slice(2, 7)}`;
      li.setAttribute("role", "option");
      li.dataset.value = o.value;
      li.textContent = o.textContent.trim();
      if (o.disabled) li.setAttribute("aria-disabled", "true");
      if (o.selected) li.setAttribute("aria-selected", "true");
      pop.append(li);
    });
  };

  const choose = (li) => {
    if (sel.value !== li.dataset.value) {
      sel.value = li.dataset.value ?? "";
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    }
    sync();
    current?.close(true);
  };

  const show = () => {
    build();
    open(btn, pop);
    setActive(
      Math.max(
        0,
        items().findIndex((li) => li.getAttribute("aria-selected") === "true"),
      ),
    );
  };

  btn.addEventListener("click", () => (current?.pop === pop ? current.close() : show()));
  btn.addEventListener("keydown", (e) => {
    const isOpen = current?.pop === pop;
    if (!isOpen && ["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      show();
    } else if (isOpen && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      setActive(active + (e.key === "ArrowDown" ? 1 : -1));
    } else if (isOpen && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      const li = items()[active];
      if (li) choose(li);
    } else if (isOpen && e.key === "Tab") {
      current.close();
    }
  });
  pop.addEventListener("click", (e) => {
    const li = e.target instanceof Element ? e.target.closest("[role=option]") : null;
    if (li && !li.hasAttribute("aria-disabled")) choose(li);
  });
  pop.addEventListener("pointermove", (e) => {
    const li = e.target instanceof Element ? e.target.closest("[role=option]") : null;
    if (li) setActive(items().indexOf(li));
  });
  // ฟอร์มถูกรีเซ็ต หรือสคริปต์อื่นเปลี่ยนค่า → ข้อความบนปุ่มตาม
  sel.addEventListener("change", sync);
  sel.form?.addEventListener("reset", () => setTimeout(sync));
  new MutationObserver(sync).observe(sel, { attributes: true, attributeFilter: ["disabled"] });
  sync();
}

document.querySelectorAll("select.sel").forEach((sel) => {
  if (sel instanceof HTMLSelectElement && !sel.multiple) enhanceSelect(sel);
});

// ---------- 2) วันที่ / วันเวลาแบบไทย: <input type="date"> และ <input type="datetime-local"> ----------
// ค่าที่ส่งฟอร์มยังเป็นแบบเดิม (2026-12-15 หรือ 2026-12-15T14:30) แต่ที่ตาเห็นเป็น "15 ธ.ค. 2569 · 14:30 น."
function enhanceDate(input) {
  const withTime = input.type === "datetime-local";
  const today = new Date();
  const todayYmd = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;

  const parse = (v) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(v);
    return m ? { y: +m[1], mo: +m[2], d: +m[3], h: m[4] ?? "09", mi: m[5] ?? "00" } : null;
  };
  const label = (v) => {
    const p = parse(v);
    if (!p) return "";
    const day = `${p.d} ${TH_MONTHS_SHORT[p.mo - 1]} ${p.y + 543}`;
    return withTime ? `${day} · ${p.h}:${p.mi} น.` : day;
  };

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "dd-btn dp-btn";
  btn.setAttribute("aria-haspopup", "dialog");
  btn.setAttribute("aria-expanded", "false");
  btn.innerHTML = `${CALENDAR}<span class="dd-text"></span>`;
  const text = btn.querySelector(".dd-text");
  const placeholder = withTime ? "เลือกวันและเวลา" : "เลือกวันที่";

  const pop = document.createElement("div");
  pop.className = "dd-pop dp-pop";
  pop.setAttribute("role", "dialog");
  pop.setAttribute("aria-label", placeholder);
  pop.hidden = true;
  shell.append(pop);

  input.before(btn);
  input.type = "hidden"; // ยังส่งค่าเดิมไปกับฟอร์ม

  // เดือนที่กำลังดูในปฏิทิน
  let view = { y: today.getFullYear(), mo: today.getMonth() + 1 };

  const sync = () => {
    text.textContent = label(input.value) || placeholder;
    btn.classList.toggle("dd-empty", !input.value);
  };

  const setValue = (v) => {
    input.value = v;
    input.dispatchEvent(new Event("change", { bubbles: true }));
    sync();
  };

  const render = () => {
    const sel = parse(input.value);
    const first = new Date(view.y, view.mo - 1, 1).getDay();
    const days = new Date(view.y, view.mo, 0).getDate();
    let cells = "";
    for (let i = 0; i < first; i++) cells += "<span></span>";
    for (let d = 1; d <= days; d++) {
      const ymd = `${view.y}-${pad(view.mo)}-${pad(d)}`;
      const on = sel && sel.y === view.y && sel.mo === view.mo && sel.d === d;
      cells += `<button type="button" data-day="${ymd}" class="${on ? "on" : ""}${ymd === todayYmd ? " today" : ""}"
        aria-label="${d} ${TH_MONTHS[view.mo - 1]} ${view.y + 543}"${on ? ' aria-pressed="true"' : ""}>${d}</button>`;
    }
    const h = sel?.h ?? "09";
    const mi = sel?.mi ?? "00";
    const hours = Array.from({ length: 24 }, (_, i) => pad(i));
    const mins = [...new Set([...Array.from({ length: 12 }, (_, i) => pad(i * 5)), mi])].sort();
    const opt = (list, v) => list.map((x) => `<option${x === v ? " selected" : ""}>${x}</option>`).join("");

    pop.innerHTML = `
      <div class="dp-head">
        <button type="button" class="dp-nav" data-move="-1" aria-label="เดือนก่อน">${ARROW("m15 6-6 6 6 6")}</button>
        <strong aria-live="polite">${TH_MONTHS[view.mo - 1]} ${view.y + 543}</strong>
        <button type="button" class="dp-nav" data-move="1" aria-label="เดือนถัดไป">${ARROW("m9 6 6 6-6 6")}</button>
      </div>
      <div class="dp-grid">${TH_DAYS.map((d) => `<b>${d}</b>`).join("")}${cells}</div>
      ${
        withTime
          ? `<div class="dp-time"><span>เวลา</span>
              <select class="tsel" data-part="h" aria-label="ชั่วโมง">${opt(hours, h)}</select><b>:</b>
              <select class="tsel" data-part="mi" aria-label="นาที">${opt(mins, mi)}</select><span>น.</span></div>`
          : ""
      }
      <div class="dp-foot">
        <button type="button" class="dp-link" data-act="clear">ล้าง</button>
        <button type="button" class="dp-link" data-act="today">${withTime ? "ตอนนี้" : "วันนี้"}</button>
        ${withTime ? '<button type="button" class="btn btn-sm btn-gold" data-act="done">ตกลง</button>' : ""}
      </div>`;
  };

  const show = () => {
    const p = parse(input.value);
    view = p ? { y: p.y, mo: p.mo } : { y: today.getFullYear(), mo: today.getMonth() + 1 };
    render();
    open(btn, pop);
    (
      pop.querySelector(".dp-grid .on") ??
      pop.querySelector(".dp-grid .today") ??
      pop.querySelector(".dp-nav")
    )?.focus();
  };

  btn.addEventListener("click", () => (current?.pop === pop ? current.close() : show()));

  pop.addEventListener("click", (e) => {
    const t = e.target instanceof Element ? e.target.closest("button") : null;
    if (!t) return;
    if (t.dataset.move) {
      const n = view.mo - 1 + Number(t.dataset.move);
      view = { y: view.y + Math.floor(n / 12), mo: (((n % 12) + 12) % 12) + 1 };
      render();
      pop.querySelector(`[data-move="${t.dataset.move}"]`)?.focus();
      place(btn, pop);
    } else if (t.dataset.day) {
      const p = parse(input.value);
      setValue(withTime ? `${t.dataset.day}T${p?.h ?? "09"}:${p?.mi ?? "00"}` : t.dataset.day);
      if (withTime) {
        render();
        pop.querySelector(".dp-grid .on")?.focus();
      } else current?.close(true);
    } else if (t.dataset.act === "clear") {
      setValue("");
      current?.close(true);
    } else if (t.dataset.act === "today") {
      const now = new Date();
      setValue(withTime ? `${todayYmd}T${pad(now.getHours())}:${pad(now.getMinutes())}` : todayYmd);
      if (withTime) {
        view = { y: now.getFullYear(), mo: now.getMonth() + 1 };
        render();
      } else current?.close(true);
    } else if (t.dataset.act === "done") {
      current?.close(true);
    }
  });

  // เปลี่ยนชั่วโมง/นาที (ถ้ายังไม่เลือกวัน ใช้วันนี้)
  pop.addEventListener("change", (e) => {
    if (!(e.target instanceof HTMLSelectElement)) return;
    const p = parse(input.value);
    const ymd = p ? `${p.y}-${pad(p.mo)}-${pad(p.d)}` : todayYmd;
    const h = pop.querySelector('[data-part="h"]');
    const mi = pop.querySelector('[data-part="mi"]');
    if (h instanceof HTMLSelectElement && mi instanceof HTMLSelectElement) setValue(`${ymd}T${h.value}:${mi.value}`);
    if (!p) render();
  });

  // ลูกศรบนคีย์บอร์ดเลื่อนวันในปฏิทิน
  pop.addEventListener("keydown", (e) => {
    const t = e.target instanceof HTMLElement ? e.target : null;
    if (!t?.dataset.day) return;
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!step) return;
    e.preventDefault();
    const d = new Date(`${t.dataset.day}T00:00`);
    d.setDate(d.getDate() + step);
    const ymd = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    if (d.getMonth() + 1 !== view.mo || d.getFullYear() !== view.y) {
      view = { y: d.getFullYear(), mo: d.getMonth() + 1 };
      render();
      place(btn, pop);
    }
    pop.querySelector(`[data-day="${ymd}"]`)?.focus();
  });

  input.form?.addEventListener("reset", () => setTimeout(sync));
  sync();
}

document.querySelectorAll('input[type="date"], input[type="datetime-local"]').forEach((el) => {
  if (el instanceof HTMLInputElement) enhanceDate(el);
});
