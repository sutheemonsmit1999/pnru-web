// พรีวิวภาพในการ์ดคณะ/สาขา (CardImageFields.astro) หลังบ้าน /admin/faculties
// - เลือกไฟล์ → ทุกกรอบพรีวิวเปลี่ยนเป็นภาพใหม่ทันที (ยังไม่อัปโหลดจนกดบันทึก)
// - สลับ "เต็มกรอบ / เห็นทั้งภาพ" → พรีวิวเปลี่ยนตาม
// - คลิก/แตะ หรือกดลูกศรบนกรอบแรก = เลือกจุดสำคัญ (ใช้เฉพาะแบบเต็มกรอบ) จุดโชว์แป๊บหนึ่งแล้วซ่อน
// - ติ๊ก "เอาภาพออก" → พรีวิวเป็นการ์ดไม่มีภาพ
// - (หน้าชีวิตในรั้ว) ใส่ลิงก์เต็มของรูปภาพ → พรีวิวภาพจากลิงก์ · จำสัดส่วนภาพจริงลง ratio_w/ratio_h
//   เลือกขนาดกรอบ ([data-cimg-size]) → กรอบพรีวิวแรกเปลี่ยนสัดส่วนตาม (ตามภาพจริง = สัดส่วนของภาพ)

const box = document.querySelector("[data-cimg]");
if (box) {
  const frames = box.querySelector("[data-cimg-frames]");
  const pics = [...box.querySelectorAll("[data-cimg-pic]")];
  const empties = [...box.querySelectorAll("[data-cimg-empty]")];
  const file = box.querySelector("[data-cimg-file]");
  const remove = box.querySelector("[data-cimg-remove]");
  const focalBox = box.querySelector('[data-cimg-box="focal"]');
  const fx = box.querySelector("[data-focal-x]");
  const fy = box.querySelector("[data-focal-y]");
  const urlIn = box.querySelector("[data-cimg-url]");
  const rw = box.querySelector("[data-ratio-w]");
  const rh = box.querySelector("[data-ratio-h]");
  const sizeSel = document.querySelector("[data-cimg-size]");
  const startSrc = pics[0]?.getAttribute("src") ?? "";
  let src = startSrc;
  let objectUrl = "";
  let fresh = false; // เปลี่ยนภาพแล้ว (ไฟล์/ลิงก์ใหม่) จึงจำสัดส่วนใหม่ ภาพเดิมคงสัดส่วนที่ตั้งไว้

  /** แสดงภาพ src ในทุกกรอบ (ว่าง = ไม่มีภาพ) */
  const show = () => {
    const off = !src || remove?.checked;
    pics.forEach((p) => {
      if (src) p.setAttribute("src", src);
      p.hidden = Boolean(off);
    });
    empties.forEach((e) => (e.hidden = !off));
  };

  file?.addEventListener("change", () => {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    const f = file.files?.[0];
    objectUrl = f ? URL.createObjectURL(f) : "";
    src = objectUrl || startSrc;
    fresh = Boolean(f);
    if (f && remove) remove.checked = false;
    show();
  });
  remove?.addEventListener("change", show);

  // ลิงก์เต็มของรูปภาพ (ไม่ได้เลือกไฟล์อยู่ = ใช้ลิงก์)
  urlIn?.addEventListener("change", () => {
    if (file?.files?.length) return;
    const v = urlIn.value.trim();
    src = /^https?:\/\//.test(v) ? v : startSrc;
    fresh = src !== startSrc;
    if (v && remove) remove.checked = false;
    show();
  });

  // สัดส่วนกรอบพรีวิวแรก: ตามขนาดที่เลือก หรือตามภาพจริง
  const natural = () => (rw?.value && rh?.value ? `${rw.value} / ${rh.value}` : "");
  const reshape = () => {
    if (!sizeSel || !focalBox) return;
    const opt = sizeSel.selectedOptions[0];
    focalBox.style.aspectRatio = opt?.dataset.ratio || natural() || focalBox.dataset.cimgShape;
  };
  sizeSel?.addEventListener("change", reshape);
  // ภาพโหลดเสร็จ → จำสัดส่วนภาพจริง (ใช้กับขนาด "ตามภาพจริง")
  pics[1]?.addEventListener("load", () => {
    const img = pics[1];
    if (!rw || !fresh || !img.naturalWidth) return;
    rw.value = String(img.naturalWidth);
    rh.value = String(img.naturalHeight);
    reshape();
  });
  reshape();

  box.querySelectorAll("[data-cimg-fit]").forEach((r) =>
    r.addEventListener("change", () => {
      if (r.checked) frames.dataset.fit = r.value;
    }),
  );

  // จุดสำคัญของภาพ (เหมือนหน้าภาพหน้าแรก)
  const setFocal = (x, y) => {
    x = Math.round(Math.max(0, Math.min(100, x)));
    y = Math.round(Math.max(0, Math.min(100, y)));
    fx.value = String(x);
    fy.value = String(y);
    frames.style.setProperty("--focal", `${x}% ${y}%`);
    frames.style.setProperty("--fx", `${x}%`);
    frames.style.setProperty("--fy", `${y}%`);
    focalBox.setAttribute("aria-valuetext", `แนวนอน ${x}% แนวตั้ง ${y}%`);
  };
  let pickTimer = 0;
  const flash = () => {
    focalBox.classList.add("picking");
    clearTimeout(pickTimer);
    pickTimer = window.setTimeout(() => focalBox.classList.remove("picking"), 1500);
  };
  if (focalBox) {
    focalBox.tabIndex = 0;
    focalBox.setAttribute("role", "slider");
    focalBox.setAttribute("aria-label", "จุดสำคัญของภาพ (ใช้ลูกศรเลื่อน)");
    setFocal(Number(fx.value), Number(fy.value));
    focalBox.addEventListener("click", (e) => {
      if (frames.dataset.fit !== "cover") return;
      const r = focalBox.getBoundingClientRect();
      setFocal(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
      flash();
    });
    focalBox.addEventListener("keydown", (e) => {
      const step = e.shiftKey ? 10 : 2;
      const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
      if (!d || frames.dataset.fit !== "cover") return;
      e.preventDefault();
      setFocal(Number(fx.value) + d[0], Number(fy.value) + d[1]);
      flash();
    });
  }
}
