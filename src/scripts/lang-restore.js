// หลังกดเปลี่ยนภาษา หรือกดลิงก์ที่มี data-keep (เลขหน้า หมวดข่าว: src/scripts/keep-pos.js):
// พากลับมาที่ตำแหน่งเดิมทันทีก่อนหน้าเว็บแสดงผล (ไม่ต้องเห็นจอเลื่อน)
// ไฟล์นี้ถูกฝังลงท้าย <body> ใน Layout.astro ตรงๆ จึงทำงานก่อนสคริปต์อื่น
// ตำแหน่งถูกบันทึกโดยปุ่มเปลี่ยนภาษาใน Header.astro (ฉากที่ดูอยู่ + ระยะที่เลื่อนเข้าไปในฉาก)
// รูปที่มี data-fade: จางเข้าตอนโหลดเสร็จ ไม่โผล่พรวด (CSS: components/news-card.css)
document.addEventListener("load", (e) => e.target instanceof HTMLImageElement && e.target.classList.add("ok"), true);
document.querySelectorAll("img[data-fade]").forEach((img) => img.complete && img.classList.add("ok"));

// แถบที่เลื่อนซ้าย-ขวาได้ (เช่น หมวดข่าวบนมือถือ): เลื่อนให้อันที่เลือกอยู่มาอยู่กลางแถบตั้งแต่ก่อนวาดจอ
document.querySelectorAll("[data-center-active]").forEach((bar) => {
  const on = bar.querySelector('[aria-current="page"]');
  if (on) bar.scrollLeft = on.offsetLeft - bar.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2;
});

(() => {
  const KEY = "pnru:lang-pos";
  let pos;
  try {
    pos = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
    sessionStorage.removeItem(KEY);
  } catch {
    return;
  }
  const section = pos && document.getElementById(pos.id);
  if (!section) return;

  const html = document.documentElement;
  html.classList.add("lang-restore");
  scrollTo(0, section.getBoundingClientRect().top + scrollY + pos.offset);

  // ของที่อยู่บนจออยู่แล้ว: แสดงเลย ไม่ต้องค่อยๆ โผล่ และตัวเลขไม่ต้องนับจาก 0 ใหม่
  const inView = (el) => {
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight;
  };
  document.querySelectorAll(".rv").forEach((el) => inView(el) && el.classList.add("in"));
  document.querySelectorAll("[data-count]").forEach((el) => inView(el) && (el.dataset.countDone = ""));

  // รอ 2 เฟรมให้เบราว์เซอร์วาดหน้าเสร็จ แล้วคืนอนิเมชันตามปกติ
  requestAnimationFrame(() => requestAnimationFrame(() => html.classList.remove("lang-restore")));
})();
