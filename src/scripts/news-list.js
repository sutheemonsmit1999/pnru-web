// หน้ารายการข่าว: กดหมวด / เลขหน้า / ค้นหา แล้วเปลี่ยนเฉพาะส่วนรายการข่าว ไม่โหลดใหม่ทั้งหน้า (ไม่กระพริบ)
// วิธีทำ: ขอหน้าใหม่จากเซิร์ฟเวอร์ (HTML เดียวกับเปิดลิงก์ตรงๆ) แล้วหยิบเฉพาะส่วนที่มี data-swap มาแทนที่ของเดิม
// ถ้าโหลดไม่สำเร็จ จะเปิดลิงก์แบบปกติแทน ปิด JavaScript ก็ยังใช้ได้ (เป็นลิงก์และฟอร์มธรรมดา)

const root = document.querySelector(".nlist");
const form = document.querySelector(".nsearch");
const results = document.getElementById("news-results");
const cats = document.getElementById("news-cats");

// โหมด GitHub Pages ใช้ news-filter-static.js แทน (ไม่มีเซิร์ฟเวอร์ให้ขอหน้าใหม่)
if (root && results && !import.meta.env.STATIC_SITE) {
  let busy = null; // AbortController ของคำขอที่กำลังโหลด (กดรัวๆ จะยกเลิกอันเก่า)

  /** โหลดหน้า url แล้วสลับเนื้อหา (จอไม่เลื่อน อยู่ที่เดิม); push = เพิ่มประวัติให้ปุ่ม Back ใช้ได้ */
  async function load(url, { push = true } = {}) {
    busy?.abort();
    const ctrl = new AbortController();
    busy = ctrl;
    results.classList.add("is-loading");
    try {
      const res = await fetch(url, { signal: ctrl.signal });
      if (!res.ok) throw new Error(String(res.status));
      const doc = new DOMParser().parseFromString(await res.text(), "text/html");

      // ส่วนที่เปลี่ยน: หัวข้อ, เส้นทางนำทาง, หมวดที่เลือก, จำนวนข่าว + การ์ด + เลขหน้า, ลิงก์เปลี่ยนภาษา
      document.querySelectorAll("[data-swap]").forEach((el) => {
        const next = doc.querySelector(`[data-swap="${el.dataset.swap}"]`);
        if (next) el.innerHTML = next.innerHTML;
      });
      const lang = doc.getElementById("langSwitch");
      if (lang) document.getElementById("langSwitch")?.setAttribute("href", lang.getAttribute("href"));
      document.title = doc.title;

      // ช่องค้นหา: ให้ตรงกับหมวดและคำค้นของหน้าใหม่
      const sp = new URL(url, location.href).searchParams;
      syncForm(sp.get("category") ?? "", sp.get("q") ?? "");

      // รูปที่โหลดไว้แล้ว (มีในแคช) แสดงทันที ไม่ต้องรอจางเข้า
      results.querySelectorAll("img[data-fade]").forEach((img) => img.complete && img.classList.add("ok"));
      centerActive();

      if (push) history.pushState(null, "", url);
      // บอกสคริปต์อื่นว่าเนื้อหาเปลี่ยนแล้ว (เช่น news-site.js เติมผลจากหน้าอื่นของเว็บใหม่)
      dispatchEvent(new Event("pnru:news-swapped"));
    } catch (err) {
      if (err.name === "AbortError") return;
      location.href = url; // โหลดไม่ได้: เปิดแบบปกติ
      return;
    } finally {
      if (busy === ctrl) {
        busy = null;
        results.classList.remove("is-loading");
      }
    }
  }

  function syncForm(category, q) {
    if (!form) return;
    let hidden = form.querySelector('input[name="category"]');
    if (category && !hidden) {
      hidden = Object.assign(document.createElement("input"), { type: "hidden", name: "category" });
      form.prepend(hidden);
    }
    if (hidden) {
      if (category) hidden.value = category;
      else hidden.remove();
    }
    const input = form.querySelector('input[name="q"]');
    if (input && document.activeElement !== input) input.value = q;
  }

  /** แถบหมวด (มือถือเลื่อนซ้าย-ขวา): เลื่อนให้หมวดที่เลือกอยู่กลางแถบ */
  function centerActive() {
    const on = cats?.querySelector('[aria-current="page"]');
    if (!on) return;
    const offset = on.getBoundingClientRect().left - cats.getBoundingClientRect().left;
    cats.scrollTo({ left: cats.scrollLeft + offset - (cats.clientWidth - on.offsetWidth) / 2, behavior: "smooth" });
  }

  // กดลิงก์ในส่วนรายการข่าว (หมวด, เลขหน้า, ล้างคำค้น, ดูทั้งหมด)
  root.addEventListener("click", (e) => {
    if (!(e.target instanceof Element)) return;
    const a = e.target.closest("a[href]");
    // กดพร้อม Ctrl/Shift = เปิดแท็บใหม่ตามปกติ / ลิงก์ไปหน้าอ่านข่าวก็เปิดตามปกติ
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    const url = new URL(a.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname) return;
    e.preventDefault();
    load(url.href);
  });

  // ค้นหา
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const url = new URL(form.action);
    new FormData(form).forEach((v, k) => String(v).trim() && url.searchParams.set(k, String(v).trim()));
    load(url.href);
  });

  // ปุ่ม Back / Forward ของเบราว์เซอร์
  addEventListener("popstate", () => load(location.href, { push: false }));
}
