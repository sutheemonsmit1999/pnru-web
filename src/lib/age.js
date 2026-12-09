// อายุของมหาวิทยาลัย (ปี) นับจากวันก่อตั้ง 12 ตุลาคม 2435 (ค.ศ. 1892): ครบรอบทุกวันที่ 12 ตุลาคม ตามเวลาประเทศไทย
// ใช้ทั้งตอนสร้างหน้า (เซิร์ฟเวอร์/build) และในเบราว์เซอร์ (scripts/age.js อัปเดตตัวเลขบนหน้าให้ตรงวันที่เปิดดู)
// ในหน้าเว็บ: ตัวเลขที่ต้องนับขึ้นเองใส่ data-age (ข้อความ) หรือ data-age + data-count (ตัวเลขที่นับขึ้นตอนเลื่อนถึง)

export const FOUNDED = { y: 1892, m: 10, d: 12 };

/** อายุ ณ วันที่ now (เวลาประเทศไทย) */
export function universityAge(now = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok", year: "numeric", month: "numeric", day: "numeric" })
      .formatToParts(now)
      .map((x) => [x.type, Number(x.value)]),
  );
  const beforeBirthday = p.month < FOUNDED.m || (p.month === FOUNDED.m && p.day < FOUNDED.d);
  return p.year - FOUNDED.y - (beforeBirthday ? 1 : 0);
}
