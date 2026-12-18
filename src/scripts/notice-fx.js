// ตัวเล่นลูกเล่นข้อความของแถบประกาศเด่น (ใช้ 2 ที่: แถบในหน้าแรก NoticeBar.astro และพรีวิวในหลังบ้าน /admin/site)
// รายชื่อแบบอยู่ที่ NOTICE_MOTION / NOTICE_BLINK ใน src/lib/home-extras.js · หน้าตาอยู่ที่ src/styles/sections/notice-bar.css
//
// โครงของ 1 ประกาศ (.notice-item):
//   .nfx (กรอบตัดขอบ ข้อความไม่ล้นออกนอกแถบ) > .nfx-track (ตัวที่เลื่อนซ้ายขวา) > .nfx-dot + .nfx-body (a หรือ span)
// การเคลื่อนไหว (data-motion) เล่นตอนประกาศขึ้นมา · การกระพริบ (data-blink) เป็น CSS ล้วน วนตลอด
// ข้อความยาวเกินแถบ: เลื่อนให้อ่านจนสุดแล้วกลับต้น ทุกแบบ (แบบ "วิ่งตลอด" วิ่งผ่านทั้งข้อความอยู่แล้ว)
// ชี้เมาส์/โฟกัสที่แถบ = หยุดชั่วคราว · แท็บซ่อนหรือเลื่อนพ้นจอ = หยุด · ตั้งลดการเคลื่อนไหว = นิ่ง ตัดด้วย …

const SEG =
  typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter("th", { granularity: "grapheme" }) : null;
// แยกตัวอักษรแบบไม่แยกสระ/วรรณยุกต์ออกจากพยัญชนะ (เช่น "นี้" = 1 ตัว)
const graphemes = (s) => (SEG ? [...SEG.segment(s)].map((x) => x.segment) : Array.from(s));

const HOLD = 6000; // 1 ประกาศแสดงอย่างน้อยเท่านี้ (มิลลิวินาที)
const SCROLL_SPEED = 45; // เลื่อนข้อความยาว px ต่อวินาที
const MARQUEE_SPEED = 70;
const FADE_EDGE = 28; // ขอบขวาจางเมื่อข้อความยาวเกิน (ต้องเลื่อนเกินเท่านี้ ตัวท้ายจึงไม่จาง)

/** ข้อความ → ตัวอักษรทีละตัว (ใช้กับ พิมพ์ทีละตัว และ คลื่น) โปรแกรมอ่านหน้าจออ่านข้อความเต็มจาก .nfx-sr */
function splitChars(item) {
  const text = item.querySelector(".nfx-text");
  if (!text || text.dataset.split) return;
  const full = text.textContent ?? "";
  text.dataset.split = "1";
  text.textContent = "";
  const sr = document.createElement("span");
  sr.className = "nfx-sr";
  sr.textContent = full;
  const vis = document.createElement("span");
  vis.className = "nfx-chars";
  vis.setAttribute("aria-hidden", "true");
  graphemes(full).forEach((g, i) => {
    const c = document.createElement("span");
    c.className = "ch";
    c.style.setProperty("--i", String(i));
    c.textContent = g;
    vis.append(c);
  });
  text.append(sr, vis);
}

/**
 * ตัวเล่นของแถบ 1 แถบ
 * @param {HTMLElement} bar .notice
 */
export function createNoticePlayer(bar) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let token = { dead: false }; // เปลี่ยนประกาศ/หยุด = งานเก่าทิ้งหมด
  let holds = 0; // นับเหตุที่ต้องหยุดชั่วคราว (ชี้เมาส์, พ้นจอ ...)
  const anims = new Set();

  const paused = () => holds > 0;
  const setHold = (on) => {
    holds = Math.max(0, holds + (on ? 1 : -1));
    bar.classList.toggle("paused", paused());
    anims.forEach((a) => (paused() ? a.pause() : a.play()));
  };
  // รอแบบนับเฉพาะเวลาที่ไม่ได้หยุด
  const wait = (ms, tk) =>
    new Promise((res) => {
      let left = ms;
      const tick = () => {
        if (tk.dead) return res(false);
        if (!paused()) left -= step;
        if (left <= 0) res(true);
        else setTimeout(tick, step);
      };
      const step = Math.min(50, Math.max(10, ms)); // รอสั้น (พิมพ์ทีละตัว) ก็นับละเอียดตาม
      setTimeout(tick, step);
    });
  const run = async (el, frames, opts, tk) => {
    if (tk.dead) return;
    const a = el.animate(frames, { fill: "forwards", ...opts });
    anims.add(a);
    if (paused()) a.pause();
    await a.finished.catch(() => {});
    anims.delete(a);
  };

  const measure = (item) => {
    const vp = item.querySelector(".nfx");
    const tr = item.querySelector(".nfx-track");
    return { vp, tr, over: tr.scrollWidth - vp.clientWidth };
  };

  // ข้อความยาวเกิน: รอให้อ่านต้นก่อน → เลื่อนช้าๆ จนเห็นท้าย → พักให้อ่าน → กลับต้น
  const scrollLong = async (item, tk) => {
    const { tr, over } = measure(item);
    if (over <= 1) return;
    const dist = over + FADE_EDGE;
    if (!(await wait(1400, tk))) return;
    await run(
      tr,
      [{ transform: "translateX(0)" }, { transform: `translateX(${-dist}px)` }],
      { duration: (dist / SCROLL_SPEED) * 1000, easing: "ease-in-out" },
      tk,
    );
    if (!(await wait(1800, tk))) return;
    await run(
      tr,
      [{ transform: `translateX(${-dist}px)` }, { transform: "translateX(0)" }],
      { duration: 700, easing: "ease-in-out" },
      tk,
    );
  };

  const typeIn = async (item, tk) => {
    splitChars(item);
    const chars = [...item.querySelectorAll(".ch")];
    const box = item.querySelector(".nfx-chars");
    const { vp, tr } = measure(item);
    chars.forEach((c) => c.classList.remove("on"));
    box?.classList.add("typing");
    item.classList.add("typing"); // ลูกศรท้ายลิงก์ซ่อนไว้จนพิมพ์เสร็จ
    const step = Math.max(28, Math.min(70, 2600 / chars.length));
    for (const c of chars) {
      if (!(await wait(step, tk))) return;
      c.classList.add("on");
      // พิมพ์เลยขอบขวา: เลื่อนตามตัวที่เพิ่งพิมพ์ (ข้อความไม่ล้นออกนอกแถบ)
      const shift = c.offsetLeft + c.offsetWidth - vp.clientWidth + FADE_EDGE;
      tr.style.transform = shift > 0 ? `translateX(${-shift}px)` : "";
    }
    if (!(await wait(900, tk))) return;
    box?.classList.remove("typing");
    item.classList.remove("typing");
    if (tr.style.transform) {
      if (!(await wait(1400, tk))) return;
      const from = tr.style.transform;
      tr.style.transform = "";
      await run(
        tr,
        [{ transform: from }, { transform: "translateX(0)" }],
        { duration: 700, easing: "ease-in-out" },
        tk,
      );
    }
  };

  // วิ่งจากขอบขวาออกขอบซ้าย 1 รอบ
  const marquee = async (item, tk) => {
    const { vp, tr } = measure(item);
    const dist = vp.clientWidth + tr.scrollWidth;
    await run(
      tr,
      [{ transform: `translateX(${vp.clientWidth}px)` }, { transform: `translateX(${-tr.scrollWidth}px)` }],
      { duration: (dist / MARQUEE_SPEED) * 1000, easing: "linear" },
      tk,
    );
  };

  /**
   * เล่น 1 ประกาศ จบเมื่อครบเวลา (loop = ประกาศเดียว เล่นวนไม่จบ)
   * @param {HTMLElement} item
   */
  const play = async (item, { loop = false } = {}) => {
    token.dead = true;
    anims.forEach((a) => a.cancel());
    anims.clear();
    const tk = (token = { dead: false });
    const motion = item.dataset.motion ?? "rise";
    const { vp, tr } = measure(item);
    tr.style.transform = "";
    bar.dataset.blink = item.dataset.blink ?? "none";
    item.classList.remove("in");

    if (reduce) {
      bar.classList.add("still");
      if (!loop) await wait(HOLD, tk);
      return;
    }
    if (motion === "wave") splitChars(item);
    const start = Date.now();
    do {
      // ข้อความยาวเกินแถบ: ขอบขวาจาง บอกว่ายังมีต่อ
      vp.classList.toggle("over", motion !== "marquee" && measure(item).over > 1);
      if (motion === "marquee") {
        await marquee(item, tk);
      } else {
        if (motion === "type") await typeIn(item, tk);
        else {
          void item.offsetWidth; // ให้แอนิเมชันเข้าเล่นใหม่
          item.classList.add("in");
        }
        if (!(await wait(motion === "type" ? 200 : 900, tk))) return;
        await scrollLong(item, tk);
      }
      if (tk.dead) return;
      if (loop) {
        // ประกาศเดียว: เลื่อนข้อความยาว/พิมพ์/วิ่ง ซ้ำเป็นรอบ ส่วนแบบสั้นนิ่งค้างไว้
        const again = motion === "marquee" || motion === "type" || measure(item).over > 1;
        if (!again) return;
        if (!(await wait(motion === "marquee" ? 300 : 2500, tk))) return; // รอบถัดไปไม่เล่นท่าเข้าซ้ำ (ยกเว้นพิมพ์)
      }
    } while (loop && !tk.dead);
    await wait(Math.max(0, HOLD - (Date.now() - start)), tk);
  };

  const stop = () => {
    token.dead = true;
    anims.forEach((a) => a.cancel());
    anims.clear();
  };

  return { play, stop, setHold };
}

/**
 * ทำให้แถบประกาศทำงาน: สลับทีละประกาศ เล่นลูกเล่นของแต่ละอัน
 * @param {HTMLElement} bar .notice
 * @returns {() => void} ฟังก์ชันหยุด (ใช้ตอนพรีวิวสร้างแถบใหม่)
 */
export function startNoticeBar(bar) {
  const items = /** @type {HTMLElement[]} */ ([...bar.querySelectorAll(".notice-item")]);
  if (!items.length) return () => {};
  const player = createNoticePlayer(bar);
  let alive = true;
  let i = items.findIndex((x) => x.classList.contains("on"));
  if (i < 0) i = 0;

  const show = (n) =>
    items.forEach((it, k) => {
      it.classList.toggle("on", k === n);
      it.toggleAttribute("aria-hidden", k !== n);
      // ประกาศที่ซ่อนอยู่กด Tab ไม่ถึง
      it.querySelectorAll("a").forEach((a) => (k === n ? a.removeAttribute("tabindex") : (a.tabIndex = -1)));
    });

  // หยุดชั่วคราว: ชี้เมาส์/โฟกัส (กำลังอ่านหรือจะกด) · แท็บซ่อน · แถบพ้นจอ
  const hover = (on) => () => player.setHold(on);
  bar.addEventListener("pointerenter", hover(true));
  bar.addEventListener("pointerleave", hover(false));
  bar.addEventListener("focusin", hover(true));
  bar.addEventListener("focusout", hover(false));
  let hidden = false;
  const vis = () => {
    if (document.hidden !== hidden) player.setHold((hidden = document.hidden));
  };
  document.addEventListener("visibilitychange", vis);
  let off = false;
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting !== off) player.setHold((off = !e.isIntersecting));
  });
  io.observe(bar);

  (async () => {
    show(i);
    if (items.length === 1) {
      await player.play(items[0], { loop: true });
      return;
    }
    while (alive) {
      await player.play(items[i]);
      if (!alive || bar.hidden) return;
      i = (i + 1) % items.length;
      show(i);
    }
  })();

  return () => {
    alive = false;
    player.stop();
    io.disconnect();
    document.removeEventListener("visibilitychange", vis);
  };
}
