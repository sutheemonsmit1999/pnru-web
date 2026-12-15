// หน้าเข้าสู่ระบบ: ข้อความเตือนภาษาไทยใต้ช่อง (แทนตัวเตือนภาษาอังกฤษของเบราว์เซอร์)
// - กดเข้าสู่ระบบแต่ช่องว่าง / ใส่อีเมลที่ไม่ใช่ @pnru.ac.th → เตือนสีแดงใต้ช่อง ยังไม่ส่งฟอร์ม
// - เตือนสั้นๆ สีทองใต้ช่อง (ไม่ขวางการส่ง) ตามหลักที่ระบบทั่วไปใช้:
//   ชื่อผู้ใช้: มีตัวอักษรไทย → "ชื่อผู้ใช้ต้องเป็นภาษาอังกฤษ" (ระบบแปลงเป็นตัวเล็กเอง Caps Lock จึงไม่มีผล)
//   รหัสผ่าน: มีตัวอักษรไทย → "แป้นพิมพ์เป็นภาษาไทย" · เปิด Caps Lock → "Caps Lock เปิดอยู่"
// เซิร์ฟเวอร์ตรวจซ้ำอีกรอบเสมอ (src/admin/pages/login.astro) ถ้าปิด JavaScript ก็ยังได้ข้อความเดียวกัน

const THAI = /[\u0E00-\u0E7F]/;
const form = document.querySelector("form[data-login]");
const user = document.getElementById("user");
const pw = document.getElementById("pw");

/** แสดง/ซ่อนข้อความใต้ช่อง */
function say(id, text) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = text;
  el.hidden = !text;
}

function setError(input, text) {
  say(`${input.id}-err`, text);
  if (text) input.setAttribute("aria-invalid", "true");
  else input.removeAttribute("aria-invalid");
}

function check(input) {
  const v = input.value.trim().toLowerCase();
  if (input === user) {
    if (!v) return "กรอกชื่อผู้ใช้หรืออีเมล";
    if (THAI.test(v)) return "ชื่อผู้ใช้ต้องเป็นภาษาอังกฤษ";
    if (v.includes("@") && !v.endsWith("@pnru.ac.th")) return "ใช้ได้เฉพาะอีเมล @pnru.ac.th";
    return "";
  }
  return input.value ? "" : "กรอกรหัสผ่าน";
}

// ---------- เตือนตัวอักษรไทย / Caps Lock ----------
let capsOn = false;

function showWarn(input) {
  const thai = THAI.test(input.value);
  const text =
    input === user
      ? thai
        ? "ชื่อผู้ใช้ต้องเป็นภาษาอังกฤษ"
        : ""
      : [thai && "แป้นพิมพ์เป็นภาษาไทย", capsOn && "Caps Lock เปิดอยู่"].filter(Boolean).join(" · ");
  // ถ้ามีข้อความแดงอยู่แล้ว ไม่ต้องเตือนซ้ำ
  say(`${input.id}-warn`, input.getAttribute("aria-invalid") ? "" : text);
}

if (form instanceof HTMLFormElement && user instanceof HTMLInputElement && pw instanceof HTMLInputElement) {
  for (const input of [user, pw]) {
    // ดูจากข้อความทั้งช่อง (ไม่ใช่ทีละตัว) ข้อความเตือนจะไม่กระพริบไปมา
    input.addEventListener("input", () => {
      // แก้แล้ว เอาข้อความแดงออก
      if (input.getAttribute("aria-invalid")) setError(input, check(input));
      showWarn(input);
    });
  }

  // Caps Lock: เตือนเฉพาะช่องรหัสผ่าน ตอนกำลังพิมพ์อยู่ในช่องนั้น
  for (const type of ["keydown", "keyup"]) {
    pw.addEventListener(type, (e) => {
      if (!(e instanceof KeyboardEvent) || typeof e.getModifierState !== "function") return;
      const caps = e.getModifierState("CapsLock");
      if (caps !== capsOn) {
        capsOn = caps;
        showWarn(pw);
      }
    });
  }
  pw.addEventListener("blur", () => {
    capsOn = false;
    showWarn(pw);
  });

  form.addEventListener("submit", (e) => {
    const errs = [user, pw].map((input) => {
      const text = check(input);
      setError(input, text);
      showWarn(input);
      return text;
    });
    const first = [user, pw][errs.findIndex(Boolean)];
    if (first) {
      e.preventDefault();
      first.focus();
      return;
    }
    // ส่งจริง: ถ้ากด "แสดง" ค้างไว้ สลับกลับเป็นช่องรหัสผ่านก่อน Chrome จะได้ถามบันทึกรหัสตามปกติ
    if (pw.type !== "password") document.querySelector("[data-reveal]")?.dispatchEvent(new Event("click"));
  });
}
