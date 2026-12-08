// ขนาดตัวอักษรที่ผู้ใช้เลือกไว้ (ปุ่มการเข้าถึงในส่วนหัว: Header.astro)
// ฝังไว้ใน <head> ให้ทำงานก่อนหน้าเว็บแสดงผล จะได้ไม่เห็นตัวอักษรเล็กแล้วค่อยกระโดดใหญ่
// ค่า: "lg" = ใหญ่ (112.5%), "xl" = ใหญ่ที่สุด (125%), ไม่มีค่า = ปกติ (CSS: src/styles/base/base.css)
try {
  const size = localStorage.getItem("pnru:text-size");
  if (size === "lg" || size === "xl") document.documentElement.dataset.text = size;
} catch {
  // เปิดแบบส่วนตัวบางเบราว์เซอร์ใช้ localStorage ไม่ได้: ใช้ขนาดปกติ
}
