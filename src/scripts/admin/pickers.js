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
  // ที่ไม่พอทั้งบนและล่าง (มือถือ) → เลื่อนกล่องขึ้นให้อยู่ในจอทั้งกล่อง
  const top = below ? r.bottom + 6 : r.top - 6 - h;
  pop.style.top = `${Math.max(8, Math.min(top, innerHeight - h - 8))}px`;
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
// ค่าที่ส่งฟอร์มยังเป็นแบบเดิม (2026-12-15 หรือ 2026-12-15T14:30) ในช่อง hidden
// ที่ตาเห็นเป็นช่องพิมพ์ได้ + ปุ่มปฏิทิน (ผู้ใช้สั่ง 2026-12-18: dropdown ชั่วโมงไม่สวย และต้องพิมพ์เองได้)
// - พิมพ์แค่ตัวเลข ระบบใส่ / เว้นวรรค : ให้เอง เป็น วว/ดด/ปปปป ชช:นน (ปี พ.ศ.) เช่น 18/12/2569 09:00
//   พิมพ์ 4 ในช่องวัน = 04 ให้เอง (ไม่มีวันที่ขึ้นต้นด้วย 4) เดือนกับชั่วโมงก็เช่นกัน
// - ออกจากช่องแล้วเช็กทันที: วันไม่มีจริง (31/02) เดือน/ชั่วโมง/นาทีเกิน ปีผิด → ขอบแดง + บอกว่าผิดตรงไหน และกดบันทึกไม่ได้
// - คู่ starts_at/ends_at ในฟอร์มเดียวกัน: หมดเวลาต้องหลังเริ่ม
// - ไม่ใส่เวลา: ช่องเริ่ม = 00:00 · ช่องหมด/ปิด (ends_at, closes_at) = 23:59
// - ในปฏิทิน ชั่วโมงกับนาทีเป็นช่องพิมพ์ มีปุ่ม ▲▼ (นาทีขยับทีละ 5) และกดลูกศรบนแป้นได้ เกินช่วงปรับให้เอง
const ENDISH = /^(ends_at|closes_at)$/;
const dpErrors = new WeakMap(); // ช่อง hidden → ฟังก์ชันแสดงข้อผิดพลาดใต้ช่อง (ใช้ใน checkPair)
const FIELD_ERR = {
  format: (withTime) => `พิมพ์แบบ ${withTime ? "วว/ดด/ปปปป ชช:นน เช่น 18/12/2569 09:00" : "วว/ดด/ปปปป เช่น 18/12/2569"}`,
  month: "เดือนต้องเป็น 01–12",
  year: "ปีไม่ถูกต้อง ใช้ปี พ.ศ. เช่น 2569",
  hour: "ชั่วโมงต้องเป็น 00–23",
  minute: "นาทีต้องเป็น 00–59",
};

function enhanceDate(input) {
  const withTime = input.type === "datetime-local";
  const today = new Date();
  const todayYmd = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
  const defTime = ENDISH.test(input.name) ? ["23", "59"] : ["00", "00"];

  const parse = (v) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(v);
    return m ? { y: +m[1], mo: +m[2], d: +m[3], h: m[4] ?? defTime[0], mi: m[5] ?? defTime[1] } : null;
  };
  // ค่าในฟอร์ม → ข้อความสวย "18 ธ.ค. 2569 · 09:00 น." (ตอนไม่ได้พิมพ์อยู่)
  const label = (v) => {
    const p = parse(v);
    if (!p) return "";
    const day = `${p.d} ${TH_MONTHS_SHORT[p.mo - 1]} ${p.y + 543}`;
    return withTime ? `${day} · ${p.h}:${p.mi} น.` : day;
  };
  // ค่าในฟอร์ม → ข้อความสำหรับพิมพ์แก้ "18/12/2569 09:00"
  const typed = (v) => {
    const p = parse(v);
    if (!p) return "";
    const day = `${pad(p.d)}/${pad(p.mo)}/${p.y + 543}`;
    return withTime ? `${day} ${p.h}:${p.mi}` : day;
  };

  // ข้อความที่พิมพ์ → ใส่ตัวคั่นให้ (วว/ดด/ปปปป ชช:นน)
  // พิมพ์ตัวคั่นเองก็ได้: "1/" = 01/ · "8:" = 08: · ปี 2 หลักแล้วเว้นวรรค = ปีย่อ (69 → 2569 ตอนตรวจ)
  const mask = (raw) => {
    const sizes = withTime ? [2, 2, 4, 2, 2] : [2, 2, 4];
    const firstMax = [3, 1, 9, 2, 9]; // หลักแรกเกินนี้ = เติม 0 ข้างหน้าให้ (เช่น วัน 4 → 04)
    const parts = sizes.map(() => "");
    const closed = sizes.map(() => false);
    let i = 0;
    for (const ch of raw) {
      if (i >= sizes.length) break;
      if (/\d/.test(ch)) {
        if (parts[i].length >= sizes[i] || closed[i]) {
          closed[i] = true;
          i++;
          if (i >= sizes.length) break;
        }
        if (!parts[i] && sizes[i] === 2 && +ch > firstMax[i]) parts[i] = `0${ch}`;
        else parts[i] += ch;
      } else if (/[/.\-\s:]/.test(ch) && parts[i]) {
        // ตัวคั่นที่พิมพ์เอง: ปิดช่องนี้ (วัน/เดือน/ชั่วโมงหลักเดียว เติม 0)
        if (sizes[i] === 2) parts[i] = parts[i].padStart(2, "0");
        closed[i] = true;
        i++;
      }
    }
    const seps = ["/", "/", " ", ":"];
    let out = "";
    parts.forEach((part, n) => {
      const prevDone = n > 0 && (parts[n - 1].length === sizes[n - 1] || closed[n - 1]);
      if (n > 0 && (part || prevDone) && parts[n - 1]) out += seps[n - 1];
      out += part;
    });
    return out;
  };

  // ข้อความที่พิมพ์ → { value } หรือ { error }
  const read = (txt) => {
    const t = txt.trim().replace(/\s*น\.?$/, "");
    if (!t) return { value: "" };
    const iso = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?$/.exec(t); // วางค่ามาเป็นแบบ 2026-12-18
    const m = iso
      ? [null, iso[3], iso[2], iso[1], iso[4], iso[5]]
      : /^(\d{1,2})\s*[/.-]\s*(\d{1,2})\s*[/.-]\s*(\d{2}|\d{4})(?:\s+(\d{1,2})\s*[:.]\s*(\d{1,2}))?$/.exec(t);
    if (!m) return { error: FIELD_ERR.format(withTime) };
    const d = +m[1];
    const mo = +m[2];
    let y = +m[3];
    if (m[3].length === 2) y += 2500; // 69 → 2569
    if (y >= 2400) y -= 543; // พ.ศ. → ค.ศ.
    if (mo < 1 || mo > 12) return { error: FIELD_ERR.month };
    if (y < 2000 || y > 2100) return { error: FIELD_ERR.year };
    const last = new Date(y, mo, 0).getDate();
    if (d < 1 || d > last) return { error: `${TH_MONTHS[mo - 1]} ${y + 543} มีถึงวันที่ ${last}` };
    const ymd = `${y}-${pad(mo)}-${pad(d)}`;
    if (!withTime) return { value: ymd };
    const h = m[4] ?? defTime[0];
    const mi = m[5] ?? defTime[1];
    if (+h > 23) return { error: FIELD_ERR.hour };
    if (+mi > 59) return { error: FIELD_ERR.minute };
    return { value: `${ymd}T${pad(+h)}:${pad(+mi)}` };
  };

  // ---- หน้าตา: [ปุ่มปฏิทิน | ช่องพิมพ์] + ข้อความผิดใต้ช่อง ----
  const placeholder = withTime ? "เลือกวันและเวลา" : "เลือกวันที่";
  const field = document.createElement("span");
  field.className = "dp-field";
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "dp-cal";
  btn.setAttribute("aria-haspopup", "dialog");
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-label", "เปิดปฏิทิน");
  btn.innerHTML = CALENDAR;
  const box = document.createElement("input");
  box.type = "text";
  box.className = "dp-input";
  box.inputMode = "numeric";
  box.autocomplete = "off";
  box.spellcheck = false;
  box.placeholder = withTime ? "วว/ดด/ปปปป ชช:นน" : "วว/ดด/ปปปป";
  box.maxLength = 24;
  field.append(btn, box);
  const err = document.createElement("span");
  err.className = "dp-err";
  err.id = `dp-err-${Math.random().toString(36).slice(2, 8)}`;
  err.hidden = true;
  box.setAttribute("aria-describedby", err.id);

  const pop = document.createElement("div");
  pop.className = "dd-pop dp-pop";
  pop.setAttribute("role", "dialog");
  pop.setAttribute("aria-label", placeholder);
  pop.hidden = true;
  shell.append(pop);

  input.before(field);
  input.after(err);
  input.type = "hidden"; // ยังส่งค่าเดิมไปกับฟอร์ม
  input.dataset.dp = "";

  let view = { y: today.getFullYear(), mo: today.getMonth() + 1 };

  const showError = (msg) => {
    err.textContent = msg ?? "";
    err.hidden = !msg;
    field.classList.toggle("bad", !!msg);
    box.setAttribute("aria-invalid", msg ? "true" : "false");
    input.dataset.bad = msg ? "1" : "";
  };
  const sync = () => {
    if (document.activeElement !== box) box.value = label(input.value);
  };
  const setValue = (v) => {
    input.value = v;
    input.dispatchEvent(new Event("change", { bubbles: true }));
    showError(null);
    sync();
    checkPair(input.form);
  };
  // ตรวจข้อความที่พิมพ์: ถูก = เก็บค่า ผิด = ขอบแดง (ค่าเดิมไม่เปลี่ยน และกดบันทึกไม่ได้)
  const commit = () => {
    // ข้อความยังเป็นแบบสวยที่ระบบใส่ไว้ (ไม่ได้พิมพ์แก้) = ค่าเดิมถูกอยู่แล้ว
    if (box.value === label(input.value)) {
      showError(null);
      checkPair(input.form);
      return true;
    }
    const r = read(box.value);
    if (r.error) {
      showError(r.error);
      return false;
    }
    if (r.value !== input.value) setValue(r.value);
    else {
      showError(null);
      checkPair(input.form);
    }
    return true;
  };

  box.addEventListener("focus", () => {
    if (!input.dataset.bad) box.value = typed(input.value);
  });
  box.addEventListener("blur", () => {
    if (commit()) sync();
  });
  box.addEventListener("input", (e) => {
    // ใส่ตัวคั่นให้เฉพาะตอนพิมพ์/วางท้ายช่อง (ลบหรือแก้กลางช่องปล่อยตามที่พิมพ์)
    const ie = /** @type {InputEvent} */ (e);
    const atEnd = box.selectionStart === box.value.length;
    if (!ie.inputType?.startsWith("insert") || !atEnd) return;
    if (/^\d{4}-\d{2}-\d{2}/.test(box.value)) return; // วางค่าแบบ 2026-12-18 มา ให้ read() จัดการ
    box.value = mask(box.value);
    if (field.classList.contains("bad")) showError(null);
  });
  box.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault(); // Enter = ตรวจค่า ไม่ส่งฟอร์ม
      if (commit()) box.value = typed(input.value);
    } else if (e.key === "ArrowDown" && (e.altKey || !box.value)) {
      e.preventDefault();
      show();
    }
  });

  // ---- ปฏิทิน ----
  const spin = (part, v, aria) => `
    <span class="tspin">
      <button type="button" data-spin="${part}" data-d="1" aria-label="เพิ่ม${aria}" tabindex="-1">${ARROW("m6 15 6-6 6 6")}</button>
      <input type="text" inputmode="numeric" maxlength="2" data-part="${part}" value="${v}" aria-label="${aria}" />
      <button type="button" data-spin="${part}" data-d="-1" aria-label="ลด${aria}" tabindex="-1">${ARROW("m6 9 6 6 6-6")}</button>
    </span>`;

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
    pop.innerHTML = `
      <div class="dp-head">
        <button type="button" class="dp-nav" data-move="-1" aria-label="เดือนก่อน">${ARROW("m15 6-6 6 6 6")}</button>
        <strong aria-live="polite">${TH_MONTHS[view.mo - 1]} ${view.y + 543}</strong>
        <button type="button" class="dp-nav" data-move="1" aria-label="เดือนถัดไป">${ARROW("m9 6 6 6-6 6")}</button>
      </div>
      <div class="dp-grid">${TH_DAYS.map((d) => `<b>${d}</b>`).join("")}${cells}</div>
      ${
        withTime
          ? `<div class="dp-time"><span>เวลา</span>${spin("h", sel?.h ?? defTime[0], "ชั่วโมง")}<b>:</b>${spin("mi", sel?.mi ?? defTime[1], "นาที")}<span>น.</span></div>`
          : ""
      }
      <div class="dp-foot">
        <button type="button" class="dp-link" data-act="clear">ล้าง</button>
        <button type="button" class="dp-link" data-act="today">${withTime ? "ตอนนี้" : "วันนี้"}</button>
        ${withTime ? '<button type="button" class="btn btn-sm btn-gold" data-act="done">ตกลง</button>' : ""}
      </div>`;
  };

  const show = () => {
    commit(); // พิมพ์ผิดอยู่ก็เปิดได้ เลือกวันในปฏิทินแล้วหายผิดเอง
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

  // เวลาในปฏิทิน → ค่าในฟอร์ม (ยังไม่เลือกวัน ใช้วันนี้)
  const timeBox = (part) => /** @type {HTMLInputElement | null} */ (pop.querySelector(`input[data-part="${part}"]`));
  const applyTime = () => {
    const h = timeBox("h");
    const mi = timeBox("mi");
    if (!h || !mi) return;
    // เกินช่วงปรับให้เอง: ชั่วโมง 0–23 นาที 0–59 ว่าง = 00
    h.value = pad(Math.min(23, +h.value.replace(/\D/g, "") || 0));
    mi.value = pad(Math.min(59, +mi.value.replace(/\D/g, "") || 0));
    const p = parse(input.value);
    const ymd = p ? `${p.y}-${pad(p.mo)}-${pad(p.d)}` : todayYmd;
    setValue(`${ymd}T${h.value}:${mi.value}`);
    if (!p) {
      render();
      timeBox("h")?.focus();
    }
  };
  const step = (part, dir) => {
    const el = timeBox(part);
    if (!el) return;
    const max = part === "h" ? 24 : 60;
    const by = part === "h" ? 1 : 5;
    let n = +el.value || 0;
    n = part === "mi" && n % 5 ? (dir > 0 ? Math.ceil(n / 5) * 5 : Math.floor(n / 5) * 5) : n + dir * by;
    el.value = pad(((n % max) + max) % max);
    applyTime();
  };

  btn.addEventListener("click", () => (current?.pop === pop ? current.close() : show()));

  pop.addEventListener("click", (e) => {
    const t = e.target instanceof Element ? e.target.closest("button") : null;
    if (!t) return;
    if (t.dataset.spin) {
      step(t.dataset.spin, Number(t.dataset.d));
    } else if (t.dataset.move) {
      const n = view.mo - 1 + Number(t.dataset.move);
      view = { y: view.y + Math.floor(n / 12), mo: (((n % 12) + 12) % 12) + 1 };
      render();
      pop.querySelector(`[data-move="${t.dataset.move}"]`)?.focus();
      place(btn, pop);
    } else if (t.dataset.day) {
      const p = parse(input.value);
      setValue(withTime ? `${t.dataset.day}T${p?.h ?? defTime[0]}:${p?.mi ?? defTime[1]}` : t.dataset.day);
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

  // ช่องชั่วโมง/นาที: รับแค่ตัวเลข พิมพ์ชั่วโมงครบ 2 ตัวแล้วข้ามไปนาทีเอง
  pop.addEventListener("input", (e) => {
    const el = e.target;
    if (!(el instanceof HTMLInputElement) || !el.dataset.part) return;
    el.value = el.value.replace(/\D/g, "").slice(0, 2);
    if (el.dataset.part === "h" && el.value.length === 2) {
      applyTime();
      timeBox("mi")?.focus();
      timeBox("mi")?.select();
    }
  });
  pop.addEventListener("change", (e) => {
    if (e.target instanceof HTMLInputElement && e.target.dataset.part) applyTime();
  });
  pop.addEventListener("focusin", (e) => {
    if (e.target instanceof HTMLInputElement && e.target.dataset.part) e.target.select();
  });

  pop.addEventListener("keydown", (e) => {
    const t = e.target instanceof HTMLElement ? e.target : null;
    if (t instanceof HTMLInputElement && t.dataset.part) {
      // ลูกศรขึ้นลงในช่องเวลา = เพิ่ม/ลด · Enter = ตกลง
      if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        step(t.dataset.part, e.key === "ArrowUp" ? 1 : -1);
        t.select();
      } else if (e.key === "Enter") {
        e.preventDefault();
        applyTime();
        current?.close(true);
      }
      return;
    }
    // ลูกศรบนคีย์บอร์ดเลื่อนวันในปฏิทิน
    if (!t?.dataset.day) return;
    const move = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!move) return;
    e.preventDefault();
    const d = new Date(`${t.dataset.day}T00:00`);
    d.setDate(d.getDate() + move);
    const ymd = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    if (d.getMonth() + 1 !== view.mo || d.getFullYear() !== view.y) {
      view = { y: d.getFullYear(), mo: d.getMonth() + 1 };
      render();
      place(btn, pop);
    }
    pop.querySelector(`[data-day="${ymd}"]`)?.focus();
  });

  input.form?.addEventListener("reset", () =>
    setTimeout(() => {
      showError(null);
      sync();
    }),
  );
  dpErrors.set(input, showError);
  sync();
}

// หมดเวลาต้องหลังเริ่ม (starts_at / ends_at ในฟอร์มเดียวกัน) · เทียบข้อความ ISO ได้ตรงๆ
function checkPair(form) {
  const s = form?.querySelector('input[name="starts_at"][data-dp]');
  const e = form?.querySelector('input[name="ends_at"][data-dp]');
  if (!(s instanceof HTMLInputElement) || !(e instanceof HTMLInputElement)) return;
  if (e.dataset.bad && e.dataset.bad !== "pair") return; // ช่องหมดเวลาพิมพ์ผิดอยู่แล้ว
  const wrong = s.value && e.value && e.value <= s.value && !s.dataset.bad;
  dpErrors.get(e)?.(wrong ? "หมดเวลาต้องหลังเริ่มแสดง" : null);
  if (wrong) e.dataset.bad = "pair";
}

document.querySelectorAll('input[type="date"], input[type="datetime-local"]').forEach((el) => {
  if (el instanceof HTMLInputElement) enhanceDate(el);
});

// กดบันทึกตอนช่องวันที่ยังผิดอยู่ → ไม่ส่ง พาไปช่องที่ผิด
document.addEventListener(
  "submit",
  (e) => {
    const form = e.target instanceof HTMLFormElement ? e.target : null;
    const sub = /** @type {SubmitEvent} */ (e).submitter;
    if (!form || sub?.hasAttribute("formnovalidate")) return;
    form.querySelectorAll("input[data-dp]").forEach((h) => {
      const box = h.previousElementSibling?.querySelector(".dp-input");
      if (box instanceof HTMLInputElement && document.activeElement === box) box.blur(); // ตรวจช่องที่พิมพ์ค้างไว้
    });
    const bad = form.querySelector('input[data-dp][data-bad="1"], input[data-dp][data-bad="pair"]');
    if (!bad) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const box = bad.previousElementSibling?.querySelector(".dp-input");
    if (box instanceof HTMLInputElement) {
      box.focus();
      box.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  },
  true,
);
