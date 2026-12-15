// ครอบรูปโปรไฟล์ก่อนอัปโหลด (หน้าบัญชีของฉัน)
// เลือกรูป → เปิดกรอบวงกลม ลากรูปเลือกตำแหน่ง เลื่อนแถบ/หมุนล้อเมาส์/กด + - เพื่อขยาย
// กดบันทึก → วาดเฉพาะส่วนในกรอบลง canvas ขนาด 512x512 แล้วส่งเป็นไฟล์ JPG แทนไฟล์เดิม
// (ไฟล์เล็กลงด้วย) เซิร์ฟเวอร์ยังเช็กชนิดไฟล์เหมือนเดิม ถ้าปิด JavaScript ก็ส่งรูปเดิมไปตรงๆ

const OUT = 512; // ขนาดรูปที่ส่งขึ้นไป (px)
const form = document.querySelector("[data-avatar-form]");

if (form instanceof HTMLFormElement) {
  const input = form.querySelector('input[type="file"]');
  const panel = form.querySelector("[data-avatar-crop]");
  const stage = form.querySelector("[data-crop-stage]");
  const img = form.querySelector("[data-crop-img]");
  const zoom = form.querySelector("[data-crop-zoom]");
  const current = form.querySelector("[data-avatar-current]");
  const cancel = form.querySelector("[data-crop-cancel]");
  const pickLabel = form.querySelector("[data-pick-label]");

  // ตำแหน่งรูปในกรอบ: x, y = มุมซ้ายบนของรูป (px ของกรอบ) · base = ขนาดที่รูปเต็มกรอบพอดี
  let x = 0;
  let y = 0;
  let base = 1;
  let scale = 1;
  let ready = false;
  let sending = false;

  const size = () => (stage instanceof HTMLElement ? stage.clientWidth : 0);

  // ห้ามเลื่อนจนเห็นขอบว่างในกรอบ
  function clamp() {
    const s = size();
    const w = img.naturalWidth * scale;
    const h = img.naturalHeight * scale;
    x = Math.min(0, Math.max(s - w, x));
    y = Math.min(0, Math.max(s - h, y));
  }

  function draw() {
    clamp();
    img.style.width = `${img.naturalWidth * scale}px`;
    img.style.height = `${img.naturalHeight * scale}px`;
    img.style.transform = `translate(${x}px, ${y}px)`;
  }

  // ขยาย/ย่อ โดยให้จุดกลางกรอบยังเป็นจุดเดิมของรูป
  function setZoom(z) {
    const s = size();
    const zz = Math.min(4, Math.max(1, z));
    const cx = (s / 2 - x) / scale;
    const cy = (s / 2 - y) / scale;
    scale = base * zz;
    x = s / 2 - cx * scale;
    y = s / 2 - cy * scale;
    zoom.value = String(zz);
    draw();
  }

  function open(file) {
    const url = URL.createObjectURL(file);
    img.onload = () => {
      panel.hidden = false;
      current.hidden = true;
      cancel.hidden = false;
      pickLabel.textContent = "เปลี่ยนรูป";
      const s = size();
      base = s / Math.min(img.naturalWidth, img.naturalHeight);
      scale = base;
      // เริ่มที่กลางรูป
      x = (s - img.naturalWidth * scale) / 2;
      y = (s - img.naturalHeight * scale) / 2;
      zoom.value = "1";
      ready = true;
      draw();
      stage.focus();
    };
    img.onerror = () => {
      ready = false;
      alertBox("ไฟล์นี้เปิดเป็นรูปไม่ได้ เลือกรูป JPG, PNG หรือ WebP");
    };
    img.src = url;
  }

  function close() {
    panel.hidden = true;
    current.hidden = false;
    cancel.hidden = true;
    pickLabel.textContent = "เลือกรูป";
    input.value = "";
    ready = false;
  }

  // ข้อความเตือนใต้หัวการ์ด (ใช้กล่องเดียวกับที่เซิร์ฟเวอร์ตอบ)
  function alertBox(text) {
    let p = form.parentElement?.querySelector(".adm-alert");
    if (!p) {
      p = document.createElement("p");
      p.className = "adm-alert";
      p.setAttribute("role", "alert");
      form.before(p);
    }
    p.textContent = text;
  }

  input.addEventListener("change", () => {
    const file = input.files?.[0];
    if (file) open(file);
  });

  cancel.addEventListener("click", close);

  zoom.addEventListener("input", () => setZoom(Number(zoom.value)));

  // ลากรูป (เมาส์ นิ้ว ปากกา)
  let drag = null;
  stage.addEventListener("pointerdown", (e) => {
    if (!ready) return;
    drag = { px: e.clientX, py: e.clientY, x, y };
    stage.setPointerCapture(e.pointerId);
    stage.classList.add("dragging");
  });
  stage.addEventListener("pointermove", (e) => {
    if (!drag) return;
    x = drag.x + e.clientX - drag.px;
    y = drag.y + e.clientY - drag.py;
    draw();
  });
  const stop = () => {
    drag = null;
    stage.classList.remove("dragging");
  };
  stage.addEventListener("pointerup", stop);
  stage.addEventListener("pointercancel", stop);

  // ล้อเมาส์ = ขยาย/ย่อ
  stage.addEventListener(
    "wheel",
    (e) => {
      if (!ready) return;
      e.preventDefault();
      setZoom(Number(zoom.value) - e.deltaY * 0.002);
    },
    { passive: false },
  );

  // คีย์บอร์ด: ลูกศร = เลื่อน 10px · + / - = ขยาย/ย่อ
  stage.addEventListener("keydown", (e) => {
    if (!ready) return;
    const step = 10;
    const moves = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    if (moves[e.key]) {
      x += moves[e.key][0];
      y += moves[e.key][1];
      draw();
    } else if (e.key === "+" || e.key === "=") setZoom(Number(zoom.value) + 0.1);
    else if (e.key === "-") setZoom(Number(zoom.value) - 0.1);
    else return;
    e.preventDefault();
  });

  // จอเปลี่ยนขนาด (หมุนจอ) ให้กรอบคำนวณใหม่โดยคงสัดส่วนเดิม
  let lastSize = 0;
  new ResizeObserver(() => {
    const s = size();
    if (!ready || !lastSize || !s) {
      lastSize = s;
      return;
    }
    const k = s / lastSize;
    base *= k;
    scale *= k;
    x *= k;
    y *= k;
    lastSize = s;
    draw();
  }).observe(stage);

  // บันทึก: ตัดเฉพาะส่วนในกรอบ แล้วส่งไฟล์ใหม่แทน
  form.addEventListener("submit", (e) => {
    if (!ready || sending) return;
    e.preventDefault();
    const s = size();
    const k = OUT / s;
    const canvas = document.createElement("canvas");
    canvas.width = OUT;
    canvas.height = OUT;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      sending = true;
      form.submit();
      return;
    }
    ctx.fillStyle = "#fff"; // รูป PNG โปร่งใส ให้พื้นขาว
    ctx.fillRect(0, 0, OUT, OUT);
    ctx.drawImage(img, x * k, y * k, img.naturalWidth * scale * k, img.naturalHeight * scale * k);
    canvas.toBlob(
      (blob) => {
        sending = true;
        if (blob) {
          const dt = new DataTransfer();
          dt.items.add(new File([blob], "avatar.jpg", { type: "image/jpeg" }));
          input.files = dt.files;
        }
        form.submit();
      },
      "image/jpeg",
      0.9,
    );
  });
}
