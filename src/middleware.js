// ด่านตรวจทุกคำขอที่ขึ้นต้นด้วย /admin (หน้าเว็บสาธารณะผ่านไปเลย ไม่ทำอะไร)
// 1) อ่านผู้ใช้จากคุกกี้ → Astro.locals.admin
// 2) ยังไม่เข้าระบบ → ส่งไปหน้าเข้าสู่ระบบ
// 3) POST ต้องมาจากเว็บเดียวกัน (Origin ตรงกัน) กันเว็บอื่นแอบส่งฟอร์ม
// 4) ต้องเปลี่ยนรหัสผ่านก่อน → บังคับไปหน้าบัญชีของฉัน
// 5) ทุกหน้าหลังบ้าน: ไม่เก็บ cache ห้ามฝังใน iframe (ยกเว้นหน้าดูตัวอย่างภาพหน้าแรก ฝังได้ในเว็บเดียวกัน)
import { defineMiddleware } from "astro:middleware";
import { readSession } from "./lib/admin/session.js";

const PUBLIC = ["/admin/login"]; // หน้าที่เปิดได้โดยไม่ต้องเข้าระบบ

export const onRequest = defineMiddleware(async (ctx, next) => {
  const path = ctx.url.pathname.replace(/\/+$/, "") || "/";
  if (path !== "/admin" && !path.startsWith("/admin/")) return next();

  if (ctx.request.method !== "GET" && ctx.request.method !== "HEAD") {
    const origin = ctx.request.headers.get("origin");
    if (origin !== ctx.url.origin) return new Response("คำขอไม่ได้มาจากหน้าหลังบ้าน", { status: 403 });
  }

  let admin = null;
  try {
    admin = await readSession(ctx);
  } catch (err) {
    console.error("[admin] อ่าน session ไม่ได้:", err.code ?? err.message);
    if (!PUBLIC.includes(path)) return new Response("ต่อฐานข้อมูลไม่ได้ ลองใหม่อีกครั้ง", { status: 503 });
  }
  ctx.locals.admin = admin;

  if (!admin && !PUBLIC.includes(path)) {
    const nextUrl = ctx.request.method === "GET" ? `?next=${encodeURIComponent(path + ctx.url.search)}` : "";
    return ctx.redirect(`/admin/login${nextUrl}`);
  }
  if (admin?.mustChangePassword && !["/admin/account", "/admin/logout"].includes(path)) {
    return ctx.redirect("/admin/account?force=1");
  }

  const res = await next();
  res.headers.set("Cache-Control", "no-store");
  // หน้าดูตัวอย่าง (ภาพหน้าแรก, ชีวิตในรั้ว) เปิดใน iframe ของหน้าหลังบ้าน (เว็บเดียวกันเท่านั้น)
  const embeddable = ["/admin/site/hero-preview", "/admin/life/preview"].includes(path);
  res.headers.set("X-Frame-Options", embeddable ? "SAMEORIGIN" : "DENY");
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "same-origin");
  return res;
});
