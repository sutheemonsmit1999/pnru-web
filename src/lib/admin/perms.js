// สิทธิ์ของ 3 บทบาท: ผู้ดูแลระบบ (admin) · บรรณาธิการ (editor) · ผู้เขียนข่าว (writer)
// ทุกหน้าหลังบ้านที่แก้ข้อมูลต้องเช็กด้วย can() ก่อนเสมอ

export const ROLE_LABEL = { admin: "ผู้ดูแลระบบ", editor: "บรรณาธิการ", writer: "ผู้เขียนข่าว" };

const ALL = ["admin", "editor", "writer"];
const EDITORS = ["admin", "editor"];

const PERMS = {
  "news.write": ALL, // เขียน / แก้ข่าวของตัวเอง
  "news.edit_any": EDITORS, // แก้ข่าวของคนอื่น
  "news.publish": EDITORS, // กดเผยแพร่ ส่งกลับแก้ ซ่อน
  "news.delete": EDITORS, // ลบข่าว (ย้ายไปถังขยะ) และกู้คืน
  albums: EDITORS,
  categories: EDITORS,
  pages: EDITORS,
  site: EDITORS, // เมนูเว็บไซต์ หน้าแรกและประกาศเด่น
  faculties: EDITORS, // คณะและสาขา (การ์ดในฉากคณะ หน้าแรก)
  stats: ALL,
  audit: EDITORS,
  admins: ["admin"],
};

/** ผู้ใช้คนนี้ทำสิ่งนี้ได้ไหม */
export function can(admin, perm) {
  return Boolean(admin && PERMS[perm]?.includes(admin.role));
}

/** ตารางสิทธิ์ที่แสดงในหน้าผู้ดูแลระบบ */
export const PERM_TABLE = [
  ["เขียน / แก้ข่าวของตัวเอง", "news.write"],
  ["แก้ข่าวของคนอื่น", "news.edit_any"],
  ["กดเผยแพร่ข่าว", "news.publish"],
  ["ลบข่าว", "news.delete"],
  ["จัดการอัลบั้ม", "albums"],
  ["จัดการหมวดข่าว", "categories"],
  ["หน้าเนื้อหา เมนู และหน้าแรก", "pages"],
  ["คณะและสาขา", "faculties"],
  ["ดูสถิติ", "stats"],
  ["ดูบันทึกการแก้ไข", "audit"],
  ["เพิ่ม / ปิดบัญชีผู้ดูแล", "admins"],
].map(([label, perm]) => ({ label, roles: PERMS[perm] }));

/** เมนูด้านซ้าย (เห็นเฉพาะเมนูที่มีสิทธิ์) */
export const MENU = [
  { href: "/admin", label: "แดชบอร์ด", icon: "grid" },
  { href: "/admin/news", label: "ข่าวสาร", icon: "news", perm: "news.write" },
  { href: "/admin/categories", label: "หมวดข่าว", icon: "tag", perm: "categories" },
  { href: "/admin/albums", label: "ภาพกิจกรรม", icon: "image", perm: "albums" },
  { href: "/admin/pages", label: "หน้าเนื้อหา", icon: "page", perm: "pages" },
  { href: "/admin/site", label: "หน้าแรกและประกาศ", icon: "home", perm: "site" },
  { href: "/admin/faculties", label: "คณะและสาขา", icon: "school", perm: "faculties" },
  { href: "/admin/life", label: "ชีวิตในรั้ว", icon: "camera", perm: "site" },
  { href: "/admin/stats", label: "สถิติผู้เข้าชม", icon: "chart", perm: "stats" },
  { href: "/admin/users", label: "ผู้ดูแลระบบ", icon: "users", perm: "admins" },
  { href: "/admin/audit", label: "บันทึกการแก้ไข", icon: "history", perm: "audit" },
];

/** หน้า 403 เมื่อไม่มีสิทธิ์ */
export function forbidden() {
  return new Response("ไม่มีสิทธิ์ใช้หน้านี้", { status: 403, headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
