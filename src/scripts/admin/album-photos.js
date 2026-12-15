// หน้าแก้ไขอัลบั้ม: อัปโหลดหลายรูปพร้อมแถบความคืบหน้า + ลากเรียงรูป
// (ถ้าปิด JavaScript: เลือกไฟล์แล้วกด "บันทึก" ก็อัปโหลดได้ และเรียงรูปไม่ได้เท่านั้น)

const zone = document.querySelector("[data-album-upload]");
const grid = document.querySelector("[data-sortable]");

// ---------- อัปโหลด ----------
if (zone instanceof HTMLElement) {
  const input = zone.querySelector('input[type="file"]');
  const box = zone.querySelector(".upprogress");
  const text = zone.querySelector("[data-up-text]");
  const bar = zone.querySelector("[data-up-bar]");
  const errBox = zone.querySelector("[data-up-err]");
  const BATCH = 5; // ส่งทีละ 5 รูป ไม่ให้คำขอใหญ่เกินไป
  const MAX = 10 * 1024 * 1024;
  const OK_TYPES = ["image/jpeg", "image/png", "image/webp"];

  /** ส่ง 1 ชุดด้วย XMLHttpRequest (ใช้ XHR เพราะ fetch ยังรายงานความคืบหน้าตอนอัปโหลดไม่ได้) */
  const send = (files, onProgress) =>
    new Promise((resolve) => {
      const fd = new FormData();
      fd.append("_csrf", zone.dataset.csrf ?? "");
      fd.append("album_id", zone.dataset.albumUpload ?? "");
      files.forEach((f) => fd.append("photos", f));
      const xhr = new XMLHttpRequest();
      xhr.open("POST", "/admin/albums/upload");
      xhr.upload.addEventListener("progress", (e) => onProgress(e.loaded));
      xhr.addEventListener("load", () => {
        try {
          resolve(JSON.parse(xhr.responseText));
        } catch {
          resolve({ added: 0, errors: [`อัปโหลดไม่สำเร็จ (รหัส ${xhr.status})`] });
        }
      });
      xhr.addEventListener("error", () => resolve({ added: 0, errors: ["เชื่อมต่อเซิร์ฟเวอร์ไม่ได้"] }));
      xhr.send(fd);
    });

  async function upload(list) {
    const errors = [];
    // ตรวจชนิดและขนาดก่อนส่ง (เซิร์ฟเวอร์ตรวจซ้ำอีกรอบจากเนื้อไฟล์)
    const files = [...list].filter((f) => {
      if (!OK_TYPES.includes(f.type)) errors.push(`${f.name} ไม่ใช่รูป JPG, PNG หรือ WebP`);
      else if (f.size > MAX) errors.push(`${f.name} ใหญ่เกิน 10 MB`);
      else return true;
      return false;
    });
    if (!files.length) return showErrors(errors);

    const total = files.reduce((s, f) => s + f.size, 0);
    let done = 0;
    let added = 0;
    if (box instanceof HTMLElement) box.hidden = false;
    for (let i = 0; i < files.length; i += BATCH) {
      const batch = files.slice(i, i + BATCH);
      const res = await send(batch, (loaded) => {
        const pct = Math.min(100, Math.round(((done + loaded) / total) * 100));
        if (text)
          text.textContent = `กำลังอัปโหลด ${Math.min(i + batch.length, files.length)} จาก ${files.length} รูป · ${pct}%`;
        if (bar instanceof HTMLElement) bar.style.width = `${pct}%`;
      });
      done += batch.reduce((s, f) => s + f.size, 0);
      added += res.added ?? 0;
      errors.push(...(res.errors ?? []));
    }
    if (errors.length) showErrors(errors, added);
    else location.replace(`${location.pathname}?msg=uploaded`);
  }

  function showErrors(errors, added = 0) {
    if (!(errBox instanceof HTMLElement)) return;
    errBox.hidden = false;
    errBox.textContent = `${added ? `อัปโหลดแล้ว ${added} รูป · ` : ""}${errors.join(" · ")}`;
    if (added) setTimeout(() => location.reload(), 3000);
  }

  input?.addEventListener("change", () => {
    if (input instanceof HTMLInputElement && input.files?.length) {
      const files = [...input.files];
      input.value = ""; // ส่งด้วยสคริปต์แล้ว ไม่ต้องส่งซ้ำตอนกดบันทึก
      upload(files);
    }
  });
  zone.addEventListener("dragover", (e) => {
    if (e.dataTransfer?.types.includes("Files")) {
      e.preventDefault();
      zone.classList.add("over");
    }
  });
  zone.addEventListener("dragleave", () => zone.classList.remove("over"));
  zone.addEventListener("drop", (e) => {
    if (!e.dataTransfer?.files.length) return;
    e.preventDefault();
    zone.classList.remove("over");
    upload(e.dataTransfer.files);
  });
}

// ---------- ลากเรียงรูป ----------
if (grid instanceof HTMLElement) {
  let dragging = null;

  // ป้าย "ปก" อยู่ที่รูปแรกเสมอ
  const markCover = () => {
    const tag = grid.querySelector(".cover-tag");
    const first = grid.querySelector(".photo .photo-img");
    if (tag && first && tag.parentElement !== first) first.append(tag);
  };

  grid.addEventListener("dragstart", (e) => {
    dragging = e.target instanceof Element ? e.target.closest(".photo") : null;
    dragging?.classList.add("dragging");
  });
  grid.addEventListener("dragend", () => {
    dragging?.classList.remove("dragging");
    dragging = null;
    markCover();
  });
  grid.addEventListener("dragover", (e) => {
    const over = e.target instanceof Element ? e.target.closest(".photo") : null;
    if (!dragging || !over || over === dragging) return;
    e.preventDefault();
    const box = over.getBoundingClientRect();
    const after = e.clientX > box.left + box.width / 2;
    over.parentElement?.insertBefore(dragging, after ? over.nextSibling : over);
  });

  // ปุ่มลูกศร (ใช้บนมือถือ/คีย์บอร์ด ที่ลากไม่ได้)
  grid.addEventListener("click", (e) => {
    const btn = e.target instanceof Element ? e.target.closest("[data-move]") : null;
    const item = btn?.closest(".photo");
    if (!btn || !item) return;
    if (btn.getAttribute("data-move") === "-1" && item.previousElementSibling) item.after(item.previousElementSibling);
    else if (btn.getAttribute("data-move") === "1" && item.nextElementSibling) item.before(item.nextElementSibling);
    markCover();
    if (btn instanceof HTMLElement) btn.focus();
  });
}
