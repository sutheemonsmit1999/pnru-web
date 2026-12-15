// ลิงก์ที่เปลี่ยนหน้าแต่ยังเป็นหน้าเดิม (เช่น เลขหน้า, หมวดข่าว): หน้าใหม่ไม่เด้งกลับขึ้นไปบนสุด
// ใส่ data-keep="id ของกล่อง" ที่ลิงก์ แล้วกล่องนั้นจะอยู่ตรงจุดเดิมบนจอหลังเปลี่ยนหน้า
// ตัวพากลับมาที่เดิม (ก่อนวาดจอ) คือ src/scripts/lang-restore.js
document.addEventListener("click", (e) => {
  if (!(e.target instanceof Element)) return;
  const link = e.target.closest("a[data-keep]");
  const box = link && document.getElementById(link.dataset.keep);
  // กดพร้อม Ctrl/Shift = เปิดแท็บใหม่ ไม่ต้องจำตำแหน่ง
  // e.defaultPrevented = หน้านั้นจัดการเองโดยไม่โหลดหน้าใหม่ (เช่น src/scripts/news/news-list.js)
  if (!box || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const offset = -box.getBoundingClientRect().top;
  sessionStorage.setItem("pnru:lang-pos", JSON.stringify({ id: box.id, offset }));
});
