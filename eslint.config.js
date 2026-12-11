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
];
