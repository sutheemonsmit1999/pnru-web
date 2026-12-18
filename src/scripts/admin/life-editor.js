// หน้าชีวิตในรั้ว (/admin/life): ตัวอย่างสดของรูปแบบการแสดง
// - เปลี่ยนตัวเลือกในฟอร์ม "รูปแบบการแสดง" → โหลดตัวอย่างใหม่ (ยังไม่บันทึก) หน่วง 400ms กันโหลดถี่
// - ปุ่มขนาดจอ: iframe กว้างเท่าจอจริงที่เลือก แล้วย่อให้พอดีกรอบ (เห็นหน้าตาเหมือนจอนั้นจริง)
// - เล่นอีกครั้ง: โหลดตัวอย่างใหม่ ดูแอนิเมชันตอนเข้าจออีกรอบ

const form = document.querySelector("[data-life-set]");
const frame = document.querySelector("[data-life-frame]");
const box = document.querySelector("[data-life-box]");
if (form && frame instanceof HTMLIFrameElement && box) {
  const hint = form.querySelector("[data-life-anim-hint]");
  const chips = [...document.querySelectorAll(".life-prev [data-w]")];
  let width = 1440;

  /** ลิงก์ตัวอย่างจากค่าในฟอร์มตอนนี้ */
  const url = () => {
    const fd = new FormData(form);
    const q = new URLSearchParams({
      layout: String(fd.get("layout") ?? ""),
      anim: String(fd.get("animation") ?? ""),
      max: String(fd.get("max_photos") ?? ""),
      cols: String(fd.get("columns") ?? ""),
      cap: fd.get("show_caption") ? "1" : "0",
    });
    return `/admin/life/preview?${q}`;
  };
  let timer = 0;
  const reload = () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => (frame.src = url()), 400);
  };
  form.addEventListener("input", reload);
  form.addEventListener("change", (e) => {
    const t = e.target;
    if (hint && t instanceof HTMLInputElement && t.name === "animation")
      hint.textContent = t.closest("label")?.title ?? "";
    reload();
  });

  // ย่อ iframe ให้พอดีกรอบ
  const fit = () => {
    const scale = Math.min(1, box.clientWidth / width);
    frame.style.width = `${width}px`;
    frame.style.height = `${Math.round(box.clientHeight / scale)}px`;
    frame.style.transform = `scale(${scale})`;
  };
  chips.forEach((c) =>
    c.addEventListener("click", () => {
      width = Number(c.dataset.w);
      chips.forEach((x) => x.classList.toggle("on", x === c));
      fit();
    }),
  );
  document.querySelector("[data-life-replay]")?.addEventListener("click", () => (frame.src = url()));
  // เลื่อนตัวอย่างไปที่ส่วนภาพทันทีที่โหลดเสร็จ
  frame.addEventListener("load", () => {
    try {
      frame.contentDocument?.getElementById("life")?.scrollIntoView();
    } catch {
      // ต่างโดเมน (ไม่ควรเกิด) ก็ข้าม
    }
  });
  addEventListener("resize", fit);
  fit();
}
