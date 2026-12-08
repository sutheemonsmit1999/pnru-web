// หน้ารายการข่าว เวอร์ชัน GitHub Pages (ไฟล์นิ่ง ไม่มีเซิร์ฟเวอร์)
// หน้าเว็บมีข่าวทั้งหมดอยู่แล้ว สคริปต์นี้อ่าน ?category= และ ?q= จากที่อยู่ แล้วซ่อนข่าวที่ไม่ตรง
// โหมดปกติ (Node.js) ไม่ใช้ไฟล์นี้: เซิร์ฟเวอร์กรองให้ และ news-list.js สลับเนื้อหาแทน

if (import.meta.env.STATIC_SITE) {
  const items = [...document.querySelectorAll(".nitem")];
  if (items.length) {
    const sp = new URLSearchParams(location.search);
    const cat = sp.get("category") ?? "";
    const raw = (sp.get("q") ?? "").trim().slice(0, 100);
    const q = raw.toLowerCase();

    let shown = 0;
    items.forEach((el) => {
      const ok = (!cat || el.dataset.ncat === cat) && (!q || el.dataset.ntext.includes(q));
      el.hidden = !ok;
      if (ok) shown++;
    });

    // จำนวนข่าว
    const count = document.querySelector(".nlist .count");
    if (count) {
      const locale = document.documentElement.lang === "en" ? "en" : "th";
      const tpl = (q ? count.dataset.tplQ : count.dataset.tpl) ?? "{n}";
      count.textContent = tpl.replace("{n}", shown.toLocaleString(locale)) + (q ? ` “${raw}”` : "");
    }
    document.getElementById("news-empty")?.toggleAttribute("hidden", shown > 0);
    document.querySelector(".nlist .grid")?.toggleAttribute("hidden", shown === 0);

    // หมวดที่เลือก: ไฮไลต์แถบหมวด และเปลี่ยนหัวข้อหน้า
    const links = [...document.querySelectorAll("#news-cats a")];
    links.forEach((a) => {
      const c = new URL(a.href).searchParams.get("category") ?? "";
      if (c === cat) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
      if (c && c === cat) {
        const h1 = document.querySelector('[data-swap="title"]');
        if (h1) h1.textContent = a.textContent.trim();
      }
    });

    // ช่องค้นหา: คงหมวดและคำค้นไว้
    const form = document.querySelector(".nsearch");
    if (form) {
      const input = form.querySelector('input[name="q"]');
      if (input) input.value = raw;
      if (cat && !form.querySelector('input[name="category"]')) {
        form.prepend(Object.assign(document.createElement("input"), { type: "hidden", name: "category", value: cat }));
      }
    }
  }
}
