// เลื่อนหน้าแบบนุ่ม (smooth scroll) ด้วย Lenis: หมุนล้อเมาส์หรือลากทัชแพดแล้วหน้าค่อยๆ ไหลไปหยุด
// - มือถือและแท็บเล็ต (นิ้วแตะจอ) ใช้การเลื่อนปกติของเครื่อง ซึ่งลื่นอยู่แล้ว
// - ผู้ใช้ที่ตั้งค่าเครื่องให้ "ลดการเคลื่อนไหว" Lenis จะปิดตัวเอง (respectReducedMotion)
// - ทำงานร่วมกับ GSAP ScrollTrigger (ฉากเรื่องเล่าและฉากคณะ) ให้ขยับตรงจังหวะเดียวกัน
// - กล่องที่เลื่อนในตัวเอง (ช่องค้นหา เมนูมือถือ) ใส่ data-lenis-prevent ไว้ จะเลื่อนแบบปกติ
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

// สร้างครั้งเดียวต่อหน้า: ถ้ามีสองตัว หน้าจะเลื่อนไกลเป็นสองเท่า
if (!window.pnruLenis) init();

function init() {
  const lenis = new Lenis({
    lerp: 0.1, // ยิ่งน้อยยิ่งไหลนาน (0.1 = นุ่มแต่ไม่หน่วง)
    allowNestedScroll: true, // กล่องที่เลื่อนได้ในตัวเอง ให้เลื่อนกล่องนั้นก่อน ไม่ลากทั้งหน้า
  });
  window.pnruLenis = lenis;

  // เปิด/ปิดเมนูมือถือ (src/components/layout/Header.astro) ส่งสัญญาณมาให้หยุด/เลื่อนต่อ
  addEventListener("pnru:scroll-stop", () => lenis.stop());
  addEventListener("pnru:scroll-start", () => lenis.start());

  // ให้ ScrollTrigger รู้ตำแหน่งใหม่ทุกครั้งที่ Lenis ขยับ และใช้นาฬิกาเดียวกับ GSAP
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // ลิงก์ #ฉาก ในหน้าเดียวกัน (เมนู ปุ่ม "รู้จักเรา" ฯลฯ): ไหลไปแบบนุ่มแทนการกระโดด
  // (ตัวเลือก anchors ของ Lenis ปล่อยให้เบราว์เซอร์กระโดดไปก่อน จึงเขียนเอง)
  // ฟังที่ document = ทำหลังสคริปต์อื่นของลิงก์นั้น (เช่น ปิดเมนูมือถือก่อน แล้วค่อยเลื่อน)
  /**
   * เลื่อนไปที่ฉาก target แบบนุ่ม
   * - ใกล้ (ไม่เกิน ~2.5 จอ): ไหลไปตรงๆ เวลาตามระยะ
   * - ไกล: ไหลผ่านหลายฉาก (ฉากที่ล็อกจอ แอนิเมชันโผล่) จะกระตุก จึงค่อยๆ จางหน้าลง
   *   ย้ายไปใกล้ฉากปลายทางทันที แล้วจางกลับพร้อมไหลช่วงสุดท้ายแบบนุ่ม (CSS: html.jumping ใน layout/page-transition.css)
   */
  const FAR = 2.5; // ไกลกว่ากี่จอถึงนับว่าไกล
  let busy = false;
  function glide(target) {
    const vh = innerHeight;
    const dist = target.getBoundingClientRect().top;
    const near = Math.abs(dist) <= FAR * vh;
    if (near) {
      lenis.scrollTo(target, { duration: Math.min(0.7 + (Math.abs(dist) / vh) * 0.25, 1.3) });
      return;
    }
    if (busy) return;
    busy = true;
    const root = document.documentElement;
    root.classList.add("jumping");
    setTimeout(() => {
      // ย้ายไปห่างจากฉากปลายทาง ~0.8 จอ (ฝั่งที่มา) แล้วไหลช่วงสุดท้าย
      const y = lenis.scroll + target.getBoundingClientRect().top - Math.sign(dist) * vh * 0.8;
      lenis.scrollTo(y, { immediate: true, force: true });
      ScrollTrigger.update();
      requestAnimationFrame(() => {
        root.classList.remove("jumping");
        lenis.scrollTo(target, { duration: 0.9, onComplete: () => (busy = false) });
        setTimeout(() => (busy = false), 1200); // กันค้าง ถ้าถูกขัดจังหวะ
      });
    }, 180);
  }

  document.addEventListener("click", (e) => {
    if (reduce || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (!(e.target instanceof Element)) return;
    const link = e.target.closest("a[href]");
    if (!link || link.target === "_blank") return;
    const url = new URL(link.href);
    if (!url.hash || url.origin !== location.origin || url.pathname !== location.pathname) return;
    const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;
    e.preventDefault();
    lenis.start(); // เผื่อยังหยุดอยู่ (เช่น เพิ่งปิดเมนู)
    glide(target);
    // ใส่ #ฉาก ในแถบที่อยู่ให้เหมือนเดิม (กดย้อนกลับ/คัดลอกลิงก์ได้) โดยไม่ให้เบราว์เซอร์กระโดด
    if (location.hash !== url.hash) history.pushState(null, "", url.hash);
  });
}
