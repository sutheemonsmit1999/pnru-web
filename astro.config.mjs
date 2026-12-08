// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import node from '@astrojs/node';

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
    plugins: [tailwindcss()]
  },

  adapter: node({
    mode: 'standalone'
  })
});