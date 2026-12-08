// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import node from '@astrojs/node';

// 2 โหมด:
// - ปกติ (npm run build): เว็บเต็มรูปแบบ รันด้วย Node.js + ฐานข้อมูล SQLite
// - GitHub Pages (npm run build:pages): สร้างเป็นไฟล์นิ่งทั้งหมดไว้ใต้ /pnru-web/
//   ข่าวเป็นข้อมูล ณ ตอน build, ยอดผู้เข้าชมซ่อนไว้ (ไม่มีเซิร์ฟเวอร์ให้นับ)
const STATIC = process.env.STATIC_SITE === '1';

/** โหมด GitHub Pages: บังคับให้ทุกหน้า render ล่วงหน้าเป็นไฟล์ (แทน prerender = false ในแต่ละหน้า) */
const prerenderAll = {
  name: 'prerender-all',
  hooks: {
    /** @param {{ route: { prerender?: boolean } }} opts */
    'astro:route:setup': ({ route }) => {
      route.prerender = true;
    },
  },
};

// https://astro.build/config
export default defineConfig({
  // 2 ภาษา: ไทยอยู่ที่ / (ค่าเริ่มต้น) อังกฤษอยู่ที่ /en/
  i18n: {
    locales: ['th', 'en'],
    defaultLocale: 'th',
    routing: { prefixDefaultLocale: false }
  },

  // ปิดแถบเครื่องมือ Astro ที่ลอยอยู่ล่างจอตอน npm run dev (เว็บจริงไม่มีอยู่แล้ว)
  devToolbar: { enabled: false },

  vite: {
    plugins: [tailwindcss()],
    // ให้โค้ดทั้งฝั่งเซิร์ฟเวอร์และเบราว์เซอร์รู้ว่าเป็นโหมด GitHub Pages หรือไม่ (import.meta.env.STATIC_SITE)
    define: { 'import.meta.env.STATIC_SITE': JSON.stringify(STATIC) }
  },

  ...(STATIC
    ? {
        output: 'static',
        site: 'https://sutheemonsmit1999.github.io',
        base: '/pnru-web',
        trailingSlash: 'always',
        integrations: [prerenderAll]
      }
    : {
        adapter: node({
          mode: 'standalone'
        })
      })
});
