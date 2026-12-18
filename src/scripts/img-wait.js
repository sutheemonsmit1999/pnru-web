// วงหมุนระหว่างรอรูป (ผู้ใช้สั่ง 2026-12-18): รูปไหนยังโหลดไม่เสร็จ ขึ้นวงหมุนสีทองเฉพาะในกรอบรูปนั้น
// ไม่ทำหน้าโหลดทับทั้งหน้า · โหลดเสร็จแล้วรูปค่อยๆ จางเข้า · หน้าตาอยู่ที่ src/styles/components/img-wait.css
// - ใช้กับทุก <img> ในหน้า รวมรูปที่เพิ่มทีหลัง (popup ข่าว/อัลบั้ม) และรูปที่เปลี่ยน src (ตัวดูภาพใหญ่)
// - ข้าม: รูปเล็ก (โลโก้ ไอคอน) · รูปเบลอที่ใช้เป็นพื้นหลัง · ที่อยู่ใน [data-no-wait]

const SKIP = ".cp-blur, .logo, [data-no-wait], [data-no-wait] img";

/** ดูรูป 1 รูป: ยังไม่เสร็จ = ใส่วงหมุน เสร็จ/พัง = เอาออก */
const watch = (img) => {
  img.classList.remove("img-wait");
  if (img.matches(SKIP) || !img.getAttribute("src")) return;
  if (img.complete && img.naturalWidth > 0) return fit(img);
  // รูปที่มีขนาดแล้วแต่เล็กกว่าวงหมุน ไม่ต้องใส่
  const r = img.getBoundingClientRect();
  if (r.width > 0 && (r.width < 48 || r.height < 48)) return;
  img.classList.add("img-wait");
};

// รูปปกข่าว (data-fit="whole"): สัดส่วนรูปต่างจากกรอบมาก เช่น โปสเตอร์จัตุรัสในกรอบแนวนอน
// → เห็นทั้งรูป ไม่ตัดตัวหนังสือบนโปสเตอร์ ที่ว่างเติมด้วยรูปเดียวกันแบบเบลอ (ผู้ใช้สั่ง 2026-12-18)
// รูปที่สัดส่วนใกล้กรอบ (ต่างไม่เกิน ~10%) ยังเต็มกรอบเหมือนเดิม · CSS: .fit-whole ใน img-wait.css
const fit = (img) => {
  if (!img.matches("img[data-fit]") || !img.naturalWidth || !img.parentElement) return;
  const box = img.parentElement;
  const w = img.clientWidth;
  const h = img.clientHeight;
  if (!w || !h) return; // ยังไม่แสดง (เช่น อยู่ใน popup ที่ปิดอยู่)
  const whole = Math.abs(Math.log(img.naturalWidth / img.naturalHeight / (w / h))) > 0.1;
  box.classList.toggle("fit-whole", whole);
  if (whole) box.style.setProperty("--fit-bg", `url("${img.currentSrc || img.src}")`);
};

const done = (e) => {
  if (e.type === "load" && e.target instanceof HTMLImageElement) fit(e.target);
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || !img.classList.contains("img-wait")) return;
  img.classList.remove("img-wait");
  if (e.type === "load") {
    img.classList.add("img-in");
    img.addEventListener("animationend", () => img.classList.remove("img-in"), { once: true });
  }
};
document.addEventListener("load", done, true);
document.addEventListener("error", done, true);

// ขนาดกรอบเปลี่ยน (หมุนจอ ย่อหน้าต่าง) คิดใหม่ว่าต้องเห็นทั้งรูปไหม
let resizeTimer = 0;
addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(() => document.querySelectorAll("img[data-fit]").forEach(fit), 200);
});

/** @param {ParentNode} root */
const scan = (root) => root.querySelectorAll("img").forEach(watch);
scan(document);

// รูปที่เพิ่มเข้ามาทีหลัง หรือเปลี่ยน src
new MutationObserver((list) => {
  for (const m of list) {
    if (m.type === "attributes" && m.target instanceof HTMLImageElement) watch(m.target);
    m.addedNodes.forEach((n) => {
      if (n instanceof HTMLImageElement) watch(n);
      else if (n instanceof Element) scan(n);
    });
  }
}).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
