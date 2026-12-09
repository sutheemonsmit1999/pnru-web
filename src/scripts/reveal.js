// แอนิเมชันทั่วไป: ค่อยๆ โผล่เมื่อเลื่อนถึง (.rv) และตัวเลขนับขึ้น ([data-count])
import "./age.js"; // อัปเดตอายุมหาวิทยาลัย ([data-age]) ก่อนเริ่มนับตัวเลข
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

ScrollTrigger.batch(".rv", {
  start: "top 88%",
  once: true,
  onEnter: (els) => els.forEach((el) => el.classList.add("in")),
});

document.querySelectorAll("[data-count]").forEach((el) => {
  const to = Number(el.dataset.count);
  // แสดงตัวเลขจริงไว้แล้วตั้งแต่ HTML: ไม่ต้องนับถ้าผู้ใช้ลดการเคลื่อนไหว หรือเพิ่งเปลี่ยนภาษาแล้วตัวเลขอยู่บนจออยู่แล้ว
  if (reduce || "countDone" in el.dataset) return;
  const obj = { v: 0 };
  el.textContent = "0";
  gsap.to(obj, {
    v: to,
    duration: 1.6,
    ease: "power3.out",
    scrollTrigger: { trigger: el, start: "top 85%", once: true },
    onUpdate: () => (el.textContent = String(Math.round(obj.v))),
  });
});

// รูปและฟอนต์โหลดเสร็จแล้วตำแหน่งเปลี่ยน ให้คำนวณจุดเริ่ม-จบใหม่
addEventListener("load", () => ScrollTrigger.refresh());
document.fonts?.ready.then(() => ScrollTrigger.refresh());
