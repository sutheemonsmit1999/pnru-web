// @ts-check
import { defineConfig } from "astro/config";

import tailwindcss from "@tailwindcss/vite";
import node from "@astrojs/node";
import { readdirSync } from "node:fs";
import { loadEnv } from "vite";

// 2 โหมด:
// - ปกติ (npm run build): เว็บเต็มรูปแบบ รันด้วย Node.js + ฐานข้อมูล MySQL
// - GitHub Pages (npm run build:pages): สร้างเป็นไฟล์นิ่งทั้งหมดไว้ใต้ /pnru-web/
//   ข่าวเป็นข้อมูล ณ ตอน build, ยอดผู้เข้าชมซ่อนไว้ (ไม่มีเซิร์ฟเวอร์ให้นับ)
const STATIC = process.env.STATIC_SITE === "1";

/**
 * ที่อยู่ที่คนใช้เปิดเว็บนี้ นอกจาก localhost (ตั้งใน .env ช่อง SITE_HOSTS คั่นด้วยจุลภาค เช่น 192.0.2.10:4321,test.example.ac.th)
 * ถ้าไม่ตั้ง Astro จะถือว่าทุกคำขอมาที่ localhost และปฏิเสธฟอร์ม (เช่นเข้าสู่ระบบหลังบ้าน)
 * ที่ส่งมาจากที่อยู่อื่นด้วย 403 "Cross-site POST form submissions are forbidden"
 * อ่านตอน build: แก้ SITE_HOSTS แล้วต้อง npm run build ใหม่
 */
const SITE_HOSTS = (loadEnv("production", process.cwd(), "SITE_HOSTS").SITE_HOSTS ?? "")
  .split(",")
  .map((h) => h.trim())
  .filter(Boolean)
  .map((h) => {
    const [hostname, port] = h.split(":");
    return port ? { hostname, port } : { hostname };
  });

/** โหมด GitHub Pages: บังคับให้ทุกหน้า render ล่วงหน้าเป็นไฟล์ (แทน prerender = false ในแต่ละหน้า) */
const prerenderAll = {
  name: "prerender-all",
  hooks: {
    /** @param {{ route: { prerender?: boolean } }} opts */
    "astro:route:setup": ({ route }) => {
      route.prerender = true;
    },
  },
};

/**
 * หลังบ้าน: ทุกไฟล์ใน src/admin/pages/ กลายเป็นหน้า /admin/...
 * (เหมือนโฟลเดอร์ src/pages/ แต่เปิดเฉพาะโหมดเซิร์ฟเวอร์ โหมด GitHub Pages ไม่มีหลังบ้าน)
 * เช่น src/admin/pages/news/[id].astro → /admin/news/123
 * เพิ่มไฟล์ใหม่แล้วต้องเปิด dev server ใหม่หนึ่งครั้ง
 */
const ADMIN_DIR = "src/admin/pages";

/** @param {string} dir @returns {string[]} */
const listFiles = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? listFiles(`${dir}/${e.name}`) : /\.(astro|js)$/.test(e.name) ? [`${dir}/${e.name}`] : [],
  );

const adminRoutes = {
  name: "admin-routes",
  hooks: {
    /** @param {{ injectRoute: (r: { pattern: string, entrypoint: string, prerender: boolean }) => void }} opts */
    "astro:config:setup": ({ injectRoute }) => {
      for (const file of listFiles(ADMIN_DIR)) {
        const rel = file
          .slice(ADMIN_DIR.length)
          .replace(/\.(astro|js)$/, "")
          .replace(/\/index$/, "");
        injectRoute({ pattern: `/admin${rel}`, entrypoint: `./${file}`, prerender: false });
      }
    },
  },
};

// https://astro.build/config
export default defineConfig({
  // 2 ภาษา: ไทยอยู่ที่ / (ค่าเริ่มต้น) อังกฤษอยู่ที่ /en/
  i18n: {
    locales: ["th", "en"],
    defaultLocale: "th",
    routing: { prefixDefaultLocale: false },
  },

  // ปิดแถบเครื่องมือ Astro ที่ลอยอยู่ล่างจอตอน npm run dev (เว็บจริงไม่มีอยู่แล้ว)
  devToolbar: { enabled: false },

  vite: {
    plugins: [tailwindcss()],
    // ให้โค้ดทั้งฝั่งเซิร์ฟเวอร์และเบราว์เซอร์รู้ว่าเป็นโหมด GitHub Pages หรือไม่ (import.meta.env.STATIC_SITE)
    define: { "import.meta.env.STATIC_SITE": JSON.stringify(STATIC) },
  },

  ...(STATIC
    ? {
        output: "static",
        site: "https://sutheemonsmit1999.github.io",
        base: "/pnru-web",
        trailingSlash: "always",
        integrations: [prerenderAll],
      }
    : {
        adapter: node({
          mode: "standalone",
        }),
        integrations: [adminRoutes],
        security: { allowedDomains: SITE_HOSTS },
      }),
});
