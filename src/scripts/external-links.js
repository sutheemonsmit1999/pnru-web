// ลิงก์ที่ไปเว็บอื่น (ไม่ใช่เว็บนี้) เปิดในแท็บใหม่ หน้าเว็บเราจะยังเปิดค้างไว้
// - ลิงก์ในหน้าเว็บเราเอง ลิงก์ mailto: และ tel: เปิดแบบปกติ
// - ลิงก์ที่มีอยู่ตอนโหลดหน้า: ใส่ target ไว้ก่อนเลย
// - ลิงก์ที่สร้างขึ้นทีหลัง (เช่น ผลค้นหา): ใส่ตอนกด
// - โปรแกรมอ่านหน้าจอจะอ่านต่อท้ายว่า "เปิดในแท็บใหม่" (ข้อความอยู่ใน #newTabHint ที่ Layout.astro)

const isExternal = (a) => /^https?:$/.test(a.protocol) && a.host !== location.host;

function openInNewTab(a) {
  a.target = "_blank";
  a.rel = "noopener";
  a.setAttribute("aria-describedby", "newTabHint");
}

document.querySelectorAll("a[href]").forEach((a) => {
  if (isExternal(a)) openInNewTab(a);
});

document.addEventListener(
  "click",
  (e) => {
    const a = e.target.closest?.("a[href]");
    if (a && !a.target && isExternal(a)) openInNewTab(a);
  },
  true,
);
