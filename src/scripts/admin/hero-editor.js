// ฟอร์มภาพหน้าแรก (/admin/site/hero) ฝั่งเบราว์เซอร์
// 1) พรีวิวทันที: เปลี่ยนไฟล์ แบบการแสดง ป้ายข้อความ แล้วเห็นผลเลยโดยไม่ต้องบันทึก
// 2) เลือกไฟล์ที่มีพื้นหลังโปร่งใส → เลือกแบบ "ภาพไม่มีพื้นหลัง" ให้เอง
// 3) คลิก (หรือกดลูกศร) บนพรีวิวเพื่อตั้งจุดสำคัญของภาพ (ตอนตัดขอบ จุดนี้ไม่หลุดกรอบ)
// 4) เลือกลูกเล่นตอนเปลี่ยนภาพ → พรีวิวเล่นให้ดูทันที (keyframes ใช้ร่วมกับหน้าเว็บ: src/styles/base/hero-fx.css)
//    ยังไม่ได้เลือกเอง: เปลี่ยนเป็นภาพไม่มีพื้นหลัง → ลอยขึ้น · กลับเป็นภาพถ่าย → เปิดม่าน
// 5) ปุ่ม "ดูในหน้าจริง" / "ดูสไลด์ในหน้าจริง": เปิดหน้าแรกจริงใน iframe สลับขนาดจอได้
// ปิด JavaScript ฟอร์มยังบันทึกได้ตามปกติ แค่ไม่มีพรีวิวทันที

const form = document.querySelector("[data-hero-editor]");
if (form) {
  const prev = form.querySelector("[data-hero-prev]");
  const pic = form.querySelector("[data-hero-pic]");
  const cap = form.querySelector("[data-hero-cap]");
  const note = form.querySelector("[data-hero-note]");
  const fx = form.querySelector("[data-focal-x]");
  const fy = form.querySelector("[data-focal-y]");

  const mode = () => form.querySelector('input[name="display_mode"]:checked')?.value ?? "photo";
  const showNote = (text) => {
    note.textContent = text;
    note.hidden = !text;
  };

  // ลูกเล่นตอนเปลี่ยนภาพ: ถอดคลาส play แล้วใส่ใหม่ = เล่นแอนิเมชันซ้ำ
  const replay = () => {
    prev.classList.remove("play");
    void prev.offsetWidth; // ให้เบราว์เซอร์รับรู้ว่าถอดแล้ว ก่อนใส่ใหม่
    prev.classList.add("play");
  };
  const pickFx = (id) => {
    const r = form.querySelector(`input[name="transition"][value="${id}"]`);
    if (r) r.checked = true;
    prev.dataset.fx = id;
  };
  let fxTouched = false;
  form.querySelectorAll("[data-fx-pick]").forEach((r) =>
    r.addEventListener("change", () => {
      fxTouched = true;
      pickFx(r.value);
      replay();
    }),
  );
  form.querySelector("[data-fx-replay]")?.addEventListener("click", replay);

  // แบบการแสดง
  const applyMode = () => {
    prev.classList.toggle("photo", mode() === "photo");
    prev.classList.toggle("cutout", mode() === "cutout");
    const cur = prev.dataset.fx;
    if (!fxTouched && mode() === "cutout" && cur === "curtain") pickFx("rise");
    if (!fxTouched && mode() === "photo" && cur === "rise") pickFx("curtain");
  };
  form.querySelectorAll('input[name="display_mode"]').forEach((r) =>
    r.addEventListener("change", () => {
      applyMode();
      showNote("");
    }),
  );

  // ป้ายข้อความบนภาพ
  form.querySelector("[data-hero-capin]")?.addEventListener("input", (e) => {
    const v = e.target.value.trim();
    cap.textContent = v;
    cap.hidden = !v;
  });

  // ไฟล์ใหม่: แสดงทันที แล้วตรวจว่ามีพื้นหลังโปร่งใสไหม (ย่อเหลือ 160 px แล้วไล่ดูค่า alpha)
  form.querySelector("[data-hero-file]")?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    pic.src = url;
    const probe = new Image();
    probe.onload = () => {
      const s = Math.min(1, 160 / Math.max(probe.width, probe.height));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(probe.width * s));
      c.height = Math.max(1, Math.round(probe.height * s));
      const ctx = c.getContext("2d");
      ctx.drawImage(probe, 0, 0, c.width, c.height);
      const px = ctx.getImageData(0, 0, c.width, c.height).data;
      let clear = 0;
      for (let i = 3; i < px.length; i += 4) if (px[i] < 250) clear++;
      const transparent = clear / (px.length / 4) > 0.02; // ใสเกิน 2% ของภาพ = ภาพไม่มีพื้นหลัง
      if (transparent && mode() !== "cutout") {
        form.querySelector('input[name="display_mode"][value="cutout"]').checked = true;
        applyMode();
        showNote('ภาพนี้มีพื้นหลังโปร่งใส เลือกแบบ "ภาพไม่มีพื้นหลัง" ให้แล้ว');
      } else if (!transparent && mode() === "cutout") {
        showNote('ภาพนี้ไม่มีส่วนโปร่งใส แนะนำแบบ "ภาพถ่ายเต็มกรอบ"');
      } else showNote("");
      if (probe.width < 1200) showNote(`ภาพกว้าง ${probe.width} px อาจไม่คมบนจอใหญ่ (แนะนำ 1800 px ขึ้นไป)`);
    };
    probe.src = url;
  });

  // จุดสำคัญของภาพ
  const setFocal = (x, y) => {
    x = Math.round(Math.max(0, Math.min(100, x)));
    y = Math.round(Math.max(0, Math.min(100, y)));
    fx.value = String(x);
    fy.value = String(y);
    prev.style.setProperty("--focal", `${x}% ${y}%`);
    prev.style.setProperty("--fx", `${x}%`);
    prev.style.setProperty("--fy", `${y}%`);
  };
  prev.tabIndex = 0;
  prev.setAttribute("role", "slider");
  prev.setAttribute("aria-label", "จุดสำคัญของภาพ (ใช้ลูกศรเลื่อน)");
  const updateAria = () => prev.setAttribute("aria-valuetext", `แนวนอน ${fx.value}% แนวตั้ง ${fy.value}%`);
  updateAria();
  // จุดปกติซ่อนไว้ คลิก/แตะ/กดลูกศรแล้วโชว์ให้เห็นแป๊บหนึ่งว่าเลือกตรงไหน (จอสัมผัสไม่มีการชี้เมาส์)
  let pickTimer = 0;
  const flash = () => {
    prev.classList.add("picking");
    clearTimeout(pickTimer);
    pickTimer = window.setTimeout(() => prev.classList.remove("picking"), 1500);
  };
  prev.addEventListener("click", (e) => {
    const r = prev.getBoundingClientRect();
    setFocal(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
    updateAria();
    flash();
  });
  prev.addEventListener("keydown", (e) => {
    const step = e.shiftKey ? 10 : 2;
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (!d) return;
    e.preventDefault();
    setFocal(Number(fx.value) + d[0], Number(fy.value) + d[1]);
    updateAria();
    flash();
  });
}

// ---------- ดูในหน้าจริง (iframe สลับขนาดจอ) ----------
const dlg = document.querySelector("[data-hero-dlg]");
if (dlg instanceof HTMLDialogElement) {
  const stage = dlg.querySelector("[data-hero-stage]");
  const view = dlg.querySelector("[data-hero-frame-view]");
  const chips = [...dlg.querySelectorAll("[data-size]")];
  let size = [1440, 900];

  // iframe กว้างเท่าจอจริง (media query ทำงานถูก) แล้วย่อลงให้พอดีพื้นที่ในหน้าต่าง
  const fit = () => {
    const [w, h] = size;
    const scale = Math.min(1, stage.clientWidth / w, stage.clientHeight / h);
    view.style.width = `${w}px`;
    view.style.height = `${h}px`;
    view.style.transform = `scale(${scale})`;
    view.style.marginBottom = `${-(h * (1 - scale))}px`;
    view.style.marginRight = `${-(w * (1 - scale))}px`;
  };
  chips.forEach((c) =>
    c.addEventListener("click", () => {
      chips.forEach((x) => x.classList.toggle("on", x === c));
      size = c.getAttribute("data-size").split("x").map(Number);
      fit();
    }),
  );
  document.querySelectorAll("[data-hero-preview]").forEach((b) =>
    b.addEventListener("click", () => {
      view.src = b.getAttribute("data-hero-preview");
      dlg.showModal();
      fit();
    }),
  );
  dlg.querySelector("[data-hero-dlg-close]")?.addEventListener("click", () => dlg.close());
  dlg.addEventListener("close", () => (view.src = "about:blank"));
  addEventListener("resize", () => dlg.open && fit());
}
