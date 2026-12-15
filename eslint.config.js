// ตั้งค่า ESLint: ตรวจ JavaScript ล้วน + ไฟล์ .astro (ไม่ใช้ TypeScript)
import js from "@eslint/js";
import astro from "eslint-plugin-astro";
import globals from "globals";

export default [
  { ignores: ["dist/", ".astro/", "node_modules/", ".claude/"] },
  js.configs.recommended,
  ...astro.configs.recommended,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
  // หน้า .astro ใช้ return ในส่วนบนสุดได้ (เช่น return Astro.redirect(...) ในหน้าหลังบ้าน)
  {
    files: ["**/*.astro"],
    languageOptions: { parserOptions: { ecmaFeatures: { globalReturn: true } } },
  },
];
