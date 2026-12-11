# HANDOFF: สมุดส่งงานระหว่าง 2 เครื่อง

ไฟล์กลางที่ใช้ร่วมกันทั้ง 2 เครื่อง (ที่ทำงานและที่บ้าน) ซึ่ง sync กันผ่าน git
เริ่มงานให้ `git pull` แล้วอ่านไฟล์นี้ จบงานให้อัปเดตไฟล์นี้แล้ว push (กฎเต็มอยู่ใน `CLAUDE.md`)
**ห้ามจดรหัสผ่านหรือค่าลับลงไฟล์นี้** จดได้แค่ว่าตั้งแล้วหรือยังไม่ได้ตั้ง

---

## เครื่องที่ใช้

|                    | เครื่องที่บ้าน                                                          | เครื่องที่ทำงาน                                                            |
| ------------------ | ------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| โฟลเดอร์โปรเจกต์     | `D:\PNRU\pnru-web`                                                 | `C:\web-pnru\pnru-web`                                                 |
| ผู้ใช้ Windows        | `suthe`                                                            | `suthe`                                                                |
| ชื่อ git (user.name) | `Sutheemon-dev`                                                    | `sutheemonsmit1999`                                                    |
| Node.js / npm      | v26.13.0 / 11.3.0                                                  | v26.14.0 / 11.21.3                                                     |
| MySQL              | ติดตั้ง MySQL Server 8.0 แล้ว แต่ service `MySQL80` ยัง**หยุดอยู่**         | ยังไม่ได้ติดตั้ง (ไม่มี service `MySQL80`)                                     |
| `.env`             | **ยังไม่มี**                                                          | **ยังไม่มี** (เว็บใช้ข่าวสำรอง)                                              |
| `gh` (GitHub CLI)  | ไม่มี                                                                | มี (v2.106.1) ใช้ดูผล Actions ได้                                          |
| dev server         | `D:\PNRU\.claude\launch.json` (อยู่นอก repo) เปิด pnru-web ที่พอร์ต 4321 | `C:\web-pnru\.claude\launch.json` (อยู่นอก repo) เปิด pnru-web ที่พอร์ต 4321 |

## สิ่งที่ไม่ขึ้น git ต้องตั้งเองทุกเครื่อง

- `.env` ให้คัดลอกจาก `.env.example` แล้วใส่ค่า MySQL ของเครื่องนั้น (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `SESSION_SECRET`)
- `node_modules/` รัน `npm install` หลัง pull ทุกครั้งที่ `package.json` เปลี่ยน
- ข้อมูลใน MySQL เปิด service MySQL แล้วรัน `npm run db:init` (สร้างตาราง + ข่าวตัวอย่าง)
- `.claude/settings.local.json` (สิทธิ์ที่กดอนุญาตใน Claude ของแต่ละเครื่อง) และ `.claude/skills/` ไม่ขึ้น git ต้องคัดลอกเอง ส่วน `.claude/launch.json` อยู่ใน repo แล้ว (2026-12-11) **ให้เปิด Claude ที่โฟลเดอร์ `pnru-web` เพื่อให้โหลด skill และ CLAUDE.md**
- ความจำ (memory) ของ Claude อยู่ใน `C:\Users\<ชื่อ>\.claude\` ไม่ sync ข้ามเครื่อง เรื่องที่ต้องใช้ร่วมกันให้จดลง `CLAUDE.md` หรือไฟล์นี้ ส่วนที่มาของการตัดสินใจจดลง `docs/decisions.md` (ความจำของ Claude เครื่องที่ทำงานย้ายไปไว้ที่นั่นแล้วเมื่อ 2026-12-11)

## สถานะโปรเจกต์ตอนนี้

ทำแล้ว: ดูรายละเอียดที่ `README.md` หัวข้อ "ทำแล้ว"

ยังค้าง:

- [ ] ทดสอบกับ MySQL จริง: เครื่องที่บ้านมี MySQL แล้ว เหลือเปิด service, สร้าง `.env` และรัน `npm run db:init`
- [ ] หลังบ้าน (พักไว้จนกว่าผู้ใช้จะสั่ง)
- [ ] ขึ้นเซิร์ฟเวอร์จริงของมหาวิทยาลัย
- [ ] ลิงก์ TikTok ทางการ (`src/data/site.js` บรรทัด TODO)
- [x] ไฟล์ markdown ที่เครื่องที่ทำงาน: ตรวจแล้ว `C:\web-pnru\SKILL.md` กับ `progress-template.md` เป็น skill ทั่วไปสำหรับร่างเอกสารเว็บธุรกิจ ไม่ใช่สถานะงานของโปรเจกต์นี้ จึงไม่ต้องขึ้น git

เว็บทดสอบ: https://sutheemonsmit1999.github.io/pnru-web/ (build ขึ้นเองทุกครั้งที่ push เข้า `main`)

---

## บันทึกการทำงาน (ใหม่อยู่บน)

### 2026-12-11 (สาย) · เครื่องที่ทำงาน

- สรุปความจำและแชตของ Claude เครื่องนี้ลง `docs/decisions.md` (โหลดอัตโนมัติผ่าน `CLAUDE.md`) push แล้ว
- คัดลอก skill ดีไซน์ 20 ตัว และ skill `business-web-docs` มาไว้ที่ `pnru-web/.claude/skills/` แต่**ไม่ขึ้น git** ตามที่ผู้ใช้ตัดสินใจ (repo เป็นแบบสาธารณะ และหลาย skill ไม่มี license) ถ้าที่บ้านอยากได้ ให้คัดลอกโฟลเดอร์นี้เองผ่าน USB หรือ OneDrive
- `.claude/launch.json` ขึ้น git แล้ว ใช้ได้เมื่อเปิด Claude ที่โฟลเดอร์ `pnru-web`
- ESLint และ Prettier ตั้งให้ข้าม `.claude/`
- ไม่ขึ้น git: `.env`, `.claude/settings.local.json`, `.claude/skills/`, `node_modules/`, `dist/`, `.astro/`
- ขั้นต่อไป (เครื่องที่บ้าน): `cd D:\PNRU\pnru-web` แล้ว `git pull` เปิด Claude ที่โฟลเดอร์นี้ แล้วทดสอบ MySQL (เปิด service `MySQL80`, สร้าง `.env`, รัน `npm run db:init`)

### 2026-12-11 · เครื่องที่ทำงาน

- ตรวจเว็บทดสอบบนมือถือ (5 หน้า × 6 ขนาดจอ แนวตั้งและแนวนอน) ไม่มีหน้าไหนล้นจอด้านข้าง
- แก้ 2 จุดแล้ว push (commit `3b47179`, Actions ผ่าน):
  - ลูกกลม 3D ในส่วนหน่วยงาน/วิจัยบังหัวข้อบนมือถือ (`src/styles/sections/units.css`)
  - ชื่ออัลบั้ม 3 อัลบั้มขึ้นเป็น `&quot;` (`src/data/album-details.js`)
- ก่อนหน้านี้ (2026-12-09 ที่ทำงาน, push แล้ว): popup อัลบั้มเปิดจากผลค้นหาได้ทุกหน้า (ย้าย `NewsPop` และ popup อัลบั้มไปไว้ใน `Layout.astro`), อัปเดต GitHub Actions เป็นรุ่น Node 24, เพิ่ม `CLAUDE.md`
- จดช่อง "เครื่องที่ทำงาน" ในตารางด้านบนครบแล้ว
- ขั้นต่อไป: ทดสอบ MySQL จริงที่เครื่องที่บ้าน (เปิด service `MySQL80`, สร้าง `.env`, รัน `npm run db:init`)

### 2026-12-09 · เครื่องที่บ้าน

- pull จาก GitHub ถึง commit `a0258d8` ที่ทำจากเครื่องที่ทำงาน และรัน `npm install` (มี `mysql2` เพิ่มเข้ามา)
- ตรวจลิงก์เว็บทดสอบแล้วตรงกัน: `astro.config.mjs` ตั้ง `site` เป็น `https://sutheemonsmit1999.github.io` และ `base` เป็น `/pnru-web` เว็บจริงตอบ 200 และ `npm run build:pages` ผ่าน 52 หน้า ลิงก์ภายในทุกตัวขึ้นต้นด้วย `/pnru-web/`
- `package-lock.json` บนเครื่องนี้เปลี่ยนเองหลัง install (ฟิลด์ `libc` หาย) เพราะ npm ต่างเวอร์ชันจากเครื่องที่ทำงาน **ไม่ได้ commit** และมี stash `auto lockfile noise before pull` ค้างไว้ ทิ้งได้
- เพิ่มกฎ HANDOFF ใน `CLAUDE.md` และสร้างไฟล์นี้
- ขั้นต่อไปที่เครื่องที่ทำงาน: จดช่อง "เครื่องที่ทำงาน" ในตารางด้านบนให้ครบ และ push ไฟล์ markdown ที่ลืมไว้
