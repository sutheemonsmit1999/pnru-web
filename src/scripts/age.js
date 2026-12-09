// อัปเดตอายุมหาวิทยาลัยบนหน้าให้ตรงวันที่เปิดดู (สำคัญกับเวอร์ชัน GitHub Pages ที่เป็นไฟล์สร้างไว้ล่วงหน้า)
// [data-age] = ข้อความตัวเลข, ถ้ามี data-count ด้วย (ตัวเลขนับขึ้น) ก็เปลี่ยนค่าปลายทางให้ด้วย
// ต้องทำงานก่อน reveal.js อ่าน data-count: reveal.js import ไฟล์นี้ไว้บนสุด
import { universityAge } from "../lib/age.js";

const age = String(universityAge());
document.querySelectorAll("[data-age]").forEach((el) => {
  if ("count" in el.dataset) el.dataset.count = age;
  el.textContent = age;
});
