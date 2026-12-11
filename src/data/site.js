// ข้อมูลคงที่ของเว็บ: ลิงก์ทั้งหมดยกมาจากเว็บเดิม pnru.ac.th
// แก้ข้อความหรือลิงก์ที่ไฟล์นี้ได้เลย ไม่ต้องแตะ component
// ข้อความเขียนคู่กันเป็น { th: "ไทย", en: "English" } (ข้อความที่เหมือนกันทั้ง 2 ภาษา เช่น e-Service เขียนครั้งเดียวได้)

export const NAV = [
  { id: "home", label: { th: "หน้าหลัก", en: "Home" } },
  { id: "news", label: { th: "ข่าวสาร", en: "News" } },
  { id: "about", label: { th: "แนะนำ", en: "About" } },
  { id: "faculty", label: { th: "คณะ/วิทยาลัย", en: "Faculties" } },
  { id: "admission", label: { th: "สมัครเรียน", en: "Admissions" } },
  { id: "units", label: { th: "หน่วยงาน/วิจัย", en: "Research" } },
  { id: "faq", label: { th: "ถาม-ตอบ", en: "FAQ" } },
  { id: "contact", label: { th: "ติดต่อเรา", en: "Contact" } },
];

/** เว็บเดิม: เรื่องที่เว็บใหม่ยังไม่มีหน้าของตัวเอง ลิงก์ไปหน้าเดิมที่นี่ */
export const OLD_SITE = "https://www.pnru.ac.th";
export const ADMISSION_URL = "https://admission.pnru.ac.th";

/** ลิงก์ที่ใช้มากกว่า 1 ที่ (ยกมาจากเว็บเดิม) */
export const LINKS = {
  fees: `${OLD_SITE}/article/22`,
  // เว็บเดิมลิงก์ "ชีวิตในรั้วมหาวิทยาลัย" ไปที่เพจ Facebook ของมหาวิทยาลัย
  campusLife: "https://www.facebook.com/PhranakhonRajabhatUniversity",
  albums: `${OLD_SITE}/gallery/1`,
  board: `${OLD_SITE}/board`,
  privacy: `${OLD_SITE}/article/21`,
  complaints: `${OLD_SITE}/article/33`,
};

/**
 * ปุ่มลิงก์ประจำหมวดข่าว (แสดงใน popup ข่าวและหน้าอ่านข่าว ต่อจากลิงก์ของข่าวนั้น)
 * key = slug ของหมวด, ค่า = [[ชื่อปุ่ม, ลิงก์], ...]
 */
export const NEWS_CATEGORY_LINKS = {
  news: [[{ th: "ภาพกิจกรรมทั้งหมด", en: "All activity albums" }, LINKS.albums]],
  admission: [[{ th: "สมัครเรียนออนไลน์", en: "Apply online" }, ADMISSION_URL]],
  procurement: [
    [{ th: "ระบบจัดซื้อจัดจ้างภาครัฐ (e-GP)", en: "Government e-procurement (e-GP)" }, "https://www.gprocurement.go.th"],
  ],
};

/** ทางลัดตามกลุ่มผู้ใช้ ("ฉันคือ"): links = [ชื่อ, ลิงก์] */
export const PERSONAS = [
  {
    id: "pros",
    label: { th: "ผู้สนใจเรียน", en: "Future students" },
    links: [
      [{ th: "หลักสูตรทั้งหมด", en: "All programs" }, "https://course.pnru.ac.th/"],
      [{ th: "สมัครเรียนออนไลน์", en: "Apply online" }, ADMISSION_URL],
      [{ th: "ค่าเทอม", en: "Tuition fees" }, LINKS.fees],
      [{ th: "ทุน กยศ.", en: "Student loans" }, "https://studentloan.pnru.ac.th/"],
      [{ th: "ชีวิตในรั้วมหาวิทยาลัย", en: "Campus life" }, LINKS.campusLife],
      ["PNRU Lifelong", "https://lifelong.pnru.ac.th/"],
    ],
  },
  {
    id: "std",
    label: { th: "นักศึกษา", en: "Students" },
    links: [
      [{ th: "ระบบบริการการศึกษา", en: "Education services" }, "https://reg.pnru.ac.th/home"],
      [{ th: "ตารางเรียน", en: "Timetable" }, "https://reg.pnru.ac.th/home/table"],
      [{ th: "รายชื่อวิชาที่เปิดสอน", en: "Courses offered" }, "https://reg.pnru.ac.th/home/subject"],
      [{ th: "ระบบสอบออนไลน์", en: "Online exams" }, "https://exam.pnru.ac.th"],
      [{ th: "ขอสอบรอบ 2 (GE)", en: "GE re-exam request" }, "https://retest.pnru.ac.th"],
      ["e-Service", "https://service.pnru.ac.th/login"],
      [{ th: "จัดการแอ็กเคานต์", en: "Manage account" }, "https://account.pnru.ac.th"],
      ["PNRU Plus", "https://apps.pnru.ac.th"],
    ],
  },
  {
    id: "tch",
    label: { th: "อาจารย์", en: "Lecturers" },
    links: [
      ["e-Service", "https://service.pnru.ac.th/login"],
      [{ th: "ระบบบริการการศึกษา", en: "Education services" }, "https://reg.pnru.ac.th/home"],
      ["e-Office", "https://eoffice.pnru.ac.th/"],
      ["PNRU MOOC", "https://mooc.pnru.ac.th/courses/main"],
      [{ th: "ฐานข้อมูลอิเล็กทรอนิกส์", en: "Online databases" }, "https://arit.pnru.ac.th/home"],
      [{ th: "คู่มือระบบสารสนเทศ", en: "IT system manuals" }, "https://reg.pnru.ac.th/manual"],
    ],
  },
  {
    id: "stf",
    label: { th: "บุคลากร", en: "Staff" },
    links: [
      ["e-Service", "https://service.pnru.ac.th/login"],
      [{ th: "จัดการแอ็กเคานต์", en: "Manage account" }, "https://account.pnru.ac.th/"],
      ["e-Office", "https://eoffice.pnru.ac.th/"],
      ["e-Mail PNRU", "https://mail.google.com/"],
      [{ th: "กองบริหารงานบุคคล", en: "Human Resources Division" }, "https://person.pnru.ac.th/"],
      [{ th: "หมายเลขภายใน", en: "Internal extensions" }, "https://phone.pnru.ac.th/"],
    ],
  },
  {
    id: "alm",
    label: { th: "ศิษย์เก่า", en: "Alumni" },
    links: [
      [{ th: "ระบบภาวะการมีงานทำ", en: "Graduate employment survey" }, "https://jobs.pnru.ac.th/login"],
      [{ th: "ขอเอกสารทางการศึกษา", en: "Request academic documents" }, "https://acade.pnru.ac.th/"],
      [{ th: "ร่วมงานกับเรา", en: "Job openings" }, "#news"],
      ["PNRU Lifelong", "https://lifelong.pnru.ac.th/"],
    ],
  },
  {
    id: "pub",
    label: { th: "บุคคลทั่วไป/สื่อ", en: "Public and media" },
    links: [
      [{ th: "ข่าวมหาวิทยาลัย", en: "University news" }, "#news"],
      [{ th: "บริการวิชาการ", en: "Academic services" }, "https://irdp.pnru.ac.th/"],
      [{ th: "ศูนย์วัฒนธรรมพระนคร", en: "Phranakhon Cultural Center" }, "https://pcc.pnru.ac.th/"],
      [{ th: "จัดซื้อจัดจ้าง", en: "Procurement" }, "#news"],
      [{ th: "ติดต่อประชาสัมพันธ์", en: "Public relations" }, "https://pr.pnru.ac.th/"],
    ],
  },
];

/** เหตุการณ์สำคัญในฉาก "แนะนำ" (ที่มา: pnru.ac.th/article/1) y = ปี พ.ศ. (หน้าอังกฤษแปลงเป็น ค.ศ. ให้เอง) */
export const MILESTONES = [
  {
    y: 2435,
    title: { th: "โรงเรียนฝึกหัดอาจารย์", en: "Teacher Training School" },
    text: {
      th: "รัชกาลที่ 5 ทรงสถาปนา เมื่อ 12 ตุลาคม 2435 ที่ตำบลสวนมะลิ ถือเป็นสถาบันผลิตครูแห่งแรกของประเทศ ปีแรกมีนักเรียน 3 คน",
      en: "Founded by King Rama V on 12 October 1892 in Suan Mali as Thailand's first teacher-training institution. It had 3 students in its first year.",
    },
    gold: true,
  },
  {
    y: 2461,
    title: { th: "โรงเรียนฝึกหัดครู", en: "A new name" },
    text: {
      th: "เปลี่ยนชื่อเป็นโรงเรียนฝึกหัดครู และเปิดหลักสูตรประโยคครูประถม (ป.ป.)",
      en: "Renamed the Teachers' Training School and opened the primary teacher certificate program.",
    },
  },
  {
    y: 2499,
    title: { th: "ย้ายมาบางเขน", en: "Moving to Bang Khen" },
    text: {
      th: "ย้ายจากวังจันทรเกษมมาอยู่ที่ถนนแจ้งวัฒนะ หลังวัดพระศรีมหาธาตุ ซึ่งเป็นที่ตั้งจนถึงวันนี้",
      en: "Moved from Chandrakasem Palace to Chaeng Watthana Road, behind Wat Phra Sri Mahathat, where it stands today.",
    },
  },
  {
    y: 2509,
    title: { th: "วิทยาลัยครูพระนคร", en: "Phranakhon Teachers College" },
    text: {
      th: "ยกฐานะเป็นวิทยาลัยครู เปิดสอนระดับ ป.กศ.ชั้นสูง และขยายไปสู่วิชาชีพอื่น",
      en: "Became a teachers college offering the higher certificate in education, and expanded into other professions.",
    },
  },
  {
    y: 2569,
    title: { th: "มหาวิทยาลัยเพื่อท้องถิ่น", en: "A university for local development" },
    text: {
      th: "6 คณะและวิทยาลัย 2 โรงเรียนสาธิต และเครือข่ายราชภัฏทั่วประเทศ 38 แห่ง",
      en: "6 faculties and colleges, 2 demonstration schools, and a network of 38 Rajabhat universities nationwide.",
    },
    gold: true,
  },
];

export const STATS = [
  {
    // age = อายุมหาวิทยาลัย นับขึ้นเองทุก 12 ตุลาคม (src/lib/age.js) ไม่ต้องแก้ตัวเลขเอง
    age: true,
    text: { th: "ปีแห่งการผลิตครูและบัณฑิตให้ประเทศ", en: "years of educating teachers and graduates for the country" },
  },
  {
    n: 6,
    text: {
      th: "คณะและวิทยาลัย ครอบคลุมครุศาสตร์ ธุรกิจ เทคโนโลยี สังคม และวิทยาศาสตร์",
      en: "faculties and colleges in education, business, technology, social sciences and science",
    },
  },
  { n: 2, text: { th: "โรงเรียนสาธิต ระดับประถมและมัธยม", en: "demonstration schools, primary and secondary" } },
  { n: 38, text: { th: "มหาวิทยาลัยราชภัฏในเครือข่ายทั่วประเทศ", en: "Rajabhat universities in the nationwide network" } },
];

/** คณะ: obj = ชื่อวัตถุ 3D ใน FacultyObject.astro, c = สีการ์ด */
export const FACULTIES = [
  {
    name: { th: "วิทยาลัยการฝึกหัดครู", en: "College of Teacher Education" },
    d: {
      th: "ต้นกำเนิดของมหาวิทยาลัย สร้างครูมืออาชีพมาตั้งแต่ปี 2435",
      en: "Where the university began, training professional teachers since 1892",
    },
    u: "https://cte.pnru.ac.th/",
    c: ["var(--color-fac-green-800)", "var(--color-fac-green-500)", "var(--color-g900)"],
    obj: "book",
  },
  {
    name: { th: "คณะวิทยาการจัดการ", en: "Faculty of Management Science" },
    d: {
      th: "ธุรกิจ การตลาด บัญชี นิเทศศาสตร์ และการท่องเที่ยว",
      en: "Business, marketing, accounting, communication arts and tourism",
    },
    u: "https://manage.pnru.ac.th/",
    c: ["var(--color-fac-blue-900)", "var(--color-fac-blue-500)", "var(--color-fac-blue-950)"],
    obj: "chart",
  },
  {
    name: { th: "คณะเทคโนโลยีอุตสาหกรรม", en: "Faculty of Industrial Technology" },
    d: { th: "วิศวกรรม อิเล็กทรอนิกส์ คอมพิวเตอร์ และการออกแบบ", en: "Engineering, electronics, computing and design" },
    u: "https://idt.pnru.ac.th/",
    c: ["var(--color-fac-red-900)", "var(--color-fac-red-600)", "var(--color-fac-red-950)"],
    obj: "gear",
  },
  {
    name: { th: "คณะมนุษยศาสตร์และสังคมศาสตร์", en: "Faculty of Humanities and Social Sciences" },
    d: {
      th: "ภาษา นิติศาสตร์ รัฐประศาสนศาสตร์ ศิลปะ และการพัฒนาสังคม",
      en: "Languages, law, public administration, arts and social development",
    },
    u: "https://human.pnru.ac.th/",
    c: ["var(--color-fac-amber-900)", "var(--color-fac-amber-500)", "var(--color-fac-amber-950)"],
    obj: "globe",
  },
  {
    name: { th: "คณะวิทยาศาสตร์และเทคโนโลยี", en: "Faculty of Science and Technology" },
    d: {
      th: "วิทยาศาสตร์ สาธารณสุข อาหาร คอมพิวเตอร์ และนวัตกรรม",
      en: "Science, public health, food, computing and innovation",
    },
    u: "https://sci.pnru.ac.th",
    c: ["var(--color-fac-cyan-900)", "var(--color-fac-cyan-500)", "var(--color-fac-cyan-950)"],
    obj: "atom",
    // ภาพจากแหล่งภาพใช้ฟรี ต้องแสดงเครดิต (แสดงใต้รายชื่อสาขาใน popup คณะ)
    photo: {
      by: "CDC Global Health",
      license: "CC BY 2.0",
      page: "https://www.flickr.com/photos/89075068@N07/52245700950",
      site: "Flickr",
    },
  },
  {
    name: { th: "วิทยาลัยชัยบาดาลพิพัฒน์", en: "Chaibadan Piphat College" },
    d: {
      th: "วิทยาเขตจังหวัดลพบุรี เพื่อการพัฒนาท้องถิ่นภาคกลาง",
      en: "Lop Buri campus, serving local development in central Thailand",
    },
    u: "https://chaibadan.pnru.ac.th/",
    c: ["var(--color-fac-lime-900)", "var(--color-fac-lime-500)", "var(--color-fac-lime-950)"],
    obj: "leaf",
  },
];

export const ADMISSION_LEVELS = [
  { th: "ปริญญาตรี", en: "Bachelor's" },
  { th: "กศ.พบ. เสาร์-อาทิตย์", en: "Weekend program" },
  { th: "ป.บัณฑิต", en: "Graduate diploma" },
  { th: "ปริญญาโท", en: "Master's" },
  { th: "ปริญญาเอก", en: "Doctoral" },
];

export const ADMISSION_STEPS = [
  {
    t: { th: "เลือกหลักสูตร", en: "Choose a program" },
    d: { th: "ดูโครงสร้างหลักสูตรและค่าเทอมของทุกคณะ", en: "See program structures and tuition fees for every faculty" },
    u: "https://course.pnru.ac.th/",
  },
  {
    t: { th: "สมัครออนไลน์", en: "Apply online" },
    d: {
      th: "กรอกใบสมัครและชำระค่าสมัครผ่านระบบรับสมัคร",
      en: "Fill in the form and pay the application fee in the admission system",
    },
    u: ADMISSION_URL,
  },
  {
    t: { th: "ตรวจสอบประกาศ และสอบสัมภาษณ์", en: "Check results and interview" },
    d: { th: "ดูรายชื่อผู้มีสิทธิ์สอบในข่าวรับสมัครนักศึกษา", en: "Find the list of eligible applicants in the admission news" },
    u: "#news",
  },
  {
    t: { th: "รายงานตัว และขอทุน กยศ.", en: "Enroll and apply for a loan" },
    d: {
      th: "ยืนยันสิทธิ์ ชำระค่าธรรมเนียม และขอกู้ยืมเพื่อการศึกษา",
      en: "Confirm your place, pay fees and apply for a student loan",
    },
    u: "https://studentloan.pnru.ac.th/",
  },
];

/** รอบรับสมัครที่เปิดอยู่ (ภายหลังย้ายไปเก็บในฐานข้อมูลได้) */
export const OPEN_ROUND = {
  title: { th: "ภาคปกติ รอบรับตรง 2 (สายอาชีพ)", en: "Regular program, direct admission round 2 (vocational)" },
  year: { th: "ปีการศึกษา 2570", en: "Academic year 2027" },
  level: { th: "ปริญญาตรี", en: "Bachelor's degree" },
  url: "https://www.pnru.ac.th/announcement/2479",
};

/** กล่องในฉาก "หน่วยงาน/วิจัย" (กล่องใหญ่ของสถาบันวิจัยฯ อยู่ใน src/i18n/ui.js) */
export const UNIT_TILES = [
  {
    t: "SDGs",
    d: { th: "มหาวิทยาลัยกับเป้าหมายการพัฒนาที่ยั่งยืน", en: "The university and the Sustainable Development Goals" },
    u: "https://sdgs.pnru.ac.th",
    cls: "sdg",
  },
  {
    t: "PNRU MOOC",
    d: { th: "เรียนออนไลน์ฟรี ได้ทุกที่", en: "Free online courses, anywhere" },
    u: "https://mooc.pnru.ac.th/courses/main",
  },
  {
    t: { th: "ศูนย์วัฒนธรรมพระนคร", en: "Phranakhon Cultural Center" },
    d: {
      th: "สำนักศิลปะและวัฒนธรรม ทำนุบำรุงศิลปวัฒนธรรมและภูมิปัญญาท้องถิ่น",
      en: "The Office of Art and Culture preserves the arts, culture and local wisdom",
    },
    u: "https://pcc.pnru.ac.th/",
    cls: "wide",
  },
  {
    t: { th: "ห้องสมุดและ e-book", en: "Library and e-books" },
    d: { th: "สำนักวิทยบริการฯ ฐานข้อมูลอิเล็กทรอนิกส์", en: "Academic resources office and online databases" },
    u: "https://arit.pnru.ac.th/home",
  },
  {
    t: { th: "งานทะเบียน", en: "Registrar" },
    d: { th: "ปฏิทินวิชาการ คำร้อง และระเบียบต่างๆ", en: "Academic calendar, request forms and regulations" },
    u: "https://acade.pnru.ac.th/",
  },
];

/** หน่วยงานภายใน: t = ชื่อ, u = เว็บไซต์ (ยกมาจากเมนู "หน่วยงานภายใน" ของเว็บเดิม) */
export const UNITS = [
  { t: { th: "สำนักงานอธิการบดี", en: "Office of the President" }, u: "https://director.pnru.ac.th" },
  {
    t: { th: "สำนักส่งเสริมวิชาการและงานทะเบียน", en: "Office of Academic Promotion and Registration" },
    u: "https://acade.pnru.ac.th/",
  },
  {
    t: { th: "สำนักวิทยบริการและเทคโนโลยีสารสนเทศ", en: "Office of Academic Resources and Information Technology" },
    u: "https://arit.pnru.ac.th",
  },
  { t: { th: "สำนักศิลปะและวัฒนธรรม", en: "Office of Art and Culture" }, u: "https://arts.pnru.ac.th" },
  { t: { th: "สถาบันวิจัยและพัฒนา", en: "Research and Development Institute" }, u: "https://irdp.pnru.ac.th/" },
  { t: { th: "พุทธวิชชาลัย", en: "Buddhist Studies Center (Phutthawitchalai)" }, u: "https://bvl.pnru.ac.th/" },
  {
    t: { th: "โรงเรียนมัธยมสาธิตวัดพระศรีมหาธาตุ", en: "Wat Phra Sri Mahathat Demonstration Secondary School" },
    u: "https://www.wpm.ac.th/",
  },
  {
    t: { th: "โรงเรียนประถมสาธิตฯ", en: "Demonstration Primary School" },
    u: "https://cte.pnru.ac.th/elementaryschool/",
  },
  { t: { th: "กองกลาง", en: "General Administration Division" }, u: "https://gad.pnru.ac.th/" },
  { t: { th: "กองคลัง", en: "Finance Division" }, u: "https://finance.pnru.ac.th/" },
  { t: { th: "กองนโยบายและแผน", en: "Policy and Planning Division" }, u: "https://mplan.pnru.ac.th/" },
  { t: { th: "กองบริหารงานบุคคล", en: "Human Resources Division" }, u: "https://person.pnru.ac.th/" },
  { t: { th: "กองพัฒนานักศึกษา", en: "Student Development Division" }, u: "https://std-aff.pnru.ac.th/" },
  { t: { th: "กองทุนเงินให้กู้ยืมเพื่อการศึกษา", en: "Student Loan Fund" }, u: "https://studentloan.pnru.ac.th/" },
  { t: { th: "กลุ่มตรวจสอบภายใน", en: "Internal Audit Unit" }, u: "https://audit.pnru.ac.th/" },
  { t: { th: "ศูนย์ข้อมูลและบริการ", en: "Information and Service Center" }, u: "https://pr.pnru.ac.th/" },
  { t: { th: "ศูนย์วัฒนธรรมพระนคร (PCC)", en: "Phranakhon Cultural Center (PCC)" }, u: "https://pcc.pnru.ac.th/" },
];

/** ภาพกิจกรรม (แถวใต้ข่าวในแท็บข่าวมหาวิทยาลัย): date = ปี ค.ศ.-เดือน-วัน (หน้าไทยแสดงเป็น พ.ศ. ให้เอง), img = ไฟล์ใน public/img, album = เลขอัลบั้มบนเว็บเดิม */
export const ALBUMS = [
  {
    date: "2026-11-27",
    t: {
      th: "พิธีส่งมอบดอกไม้จันทน์ ณ อาคารฝึกประสบการณ์วิชาชีพเชิงบูรณาการ",
      en: "Handover of sandalwood flowers at the Integrated Professional Experience Building",
    },
    img: "life1.jpg",
    album: 676,
  },
  {
    date: "2026-11-22",
    t: {
      th: "พิธีอัญเชิญตราพระราชลัญจกร ไหว้ครู และปฐมนิเทศนักศึกษา ภาค กศ.พบ.",
      en: "Royal seal procession, Wai Khru ceremony and orientation for weekend-program students",
    },
    img: "life2.jpg",
    album: 675,
  },
  {
    date: "2026-11-20",
    t: { th: "การประกวดทูตกิจกรรม PNRU Ambassador ครั้งที่ 10", en: "The 10th PNRU Ambassador contest" },
    img: "life3.jpg",
    album: 674,
  },
  {
    date: "2026-11-10",
    t: { th: "โครงการจิตอาสาประดิษฐ์ดอกไม้จันทน์", en: "Volunteers making sandalwood flowers" },
    img: "life4.jpg",
    album: 673,
  },
  {
    date: "2026-11-07",
    t: {
      th: "อบรมพัฒนาบุคลิกภาพ ทักษะการพูดและการแสดงออก",
      en: "Workshop on personality, public speaking and self-expression",
    },
    img: "life5.jpg",
    album: 672,
  },
  {
    date: "2026-11-07",
    t: { th: "กีฬามหาวิทยาลัยแห่งประเทศไทย ครั้งที่ 52 รอบคัดเลือก", en: "The 52nd Thailand University Games, qualifying round" },
    img: "life6.jpg",
    album: 671,
  },
  {
    date: "2026-11-06",
    t: { th: "พิธีมอบสายสะพายทูตกิจกรรม PNRU Ambassador", en: "Sash ceremony for PNRU Ambassadors" },
    img: "life7.jpg",
    album: 670,
  },
  {
    date: "2026-10-17",
    t: {
      th: "ประกวดสื่อการเรียนรู้ประเภทบอร์ดเกม ด้วยกระบวนการวิศวกรสังคม",
      en: "Board-game learning media contest using the social engineer process",
    },
    img: "life8.jpg",
    album: 669,
  },
];

/** ชีวิตในรั้ว PNRU (ฉากหลังคณะ): คอลาจภาพแนวตั้งจากอัลบั้มกิจกรรม
 *  ภาพแสดงเรียงตามลำดับในนี้ (items ของทุกกลุ่มต่อกัน) หน้าเว็บแบ่งลงคอลัมน์ให้เองตามความกว้างจอ
 *  (off ไม่ได้ใช้แล้ว เก็บไว้เผื่อกลับไปใช้แถวแนวนอน)
 *  ภาพ: img = ชื่อไฟล์ใน public/img/life (.jpg), t = คำบรรยาย, u = ลิงก์ (อัลบั้มบนเว็บเดิม),
 *        w/h = ใช้เป็นสัดส่วนกรอบภาพ (กว้าง:สูง), pos = จุดกึ่งกลางเวลาตัดภาพ (ไม่ใส่ = กลางภาพ) */
export const LIFE = [
  {
    off: 70,
    items: [
      {
        img: "ambassador",
        t: { th: "ทูตกิจกรรม PNRU Ambassador", en: "PNRU Ambassadors" },
        u: `${OLD_SITE}/album/674`,
        w: 270,
        h: 340,
        pos: "55% center",
      },
    ],
  },
  {
    off: 0,
    items: [
      {
        img: "sports",
        t: { th: "กีฬามหาวิทยาลัย", en: "University Games" },
        u: `${OLD_SITE}/album/671`,
        w: 300,
        h: 420,
        pos: "48% center",
      },
      { img: "friends", t: { th: "เพื่อนร่วมทีม", en: "Teammates" }, u: `${OLD_SITE}/album/669`, w: 300, h: 210 },
    ],
  },
  {
    off: 150,
    items: [
      {
        img: "waikhru",
        t: { th: "พิธีไหว้ครู", en: "Wai Khru ceremony" },
        u: `${OLD_SITE}/album/675`,
        w: 360,
        h: 470,
        pos: "40% center",
      },
    ],
  },
  {
    off: 30,
    items: [
      {
        img: "volunteer",
        t: { th: "จิตอาสาประดิษฐ์ดอกไม้จันทน์", en: "Volunteers making sandalwood flowers" },
        u: `${OLD_SITE}/album/673`,
        w: 220,
        h: 220,
      },
      {
        img: "workshop",
        t: { th: "พัฒนาบุคลิกภาพ", en: "Personality workshop" },
        u: `${OLD_SITE}/album/672`,
        w: 260,
        h: 330,
        pos: "30% center",
      },
    ],
  },
  {
    off: 110,
    items: [
      { img: "huddle", t: { th: "ก่อนลงสนาม", en: "Before the game" }, u: `${OLD_SITE}/album/671`, w: 330, h: 230 },
      {
        img: "contest",
        t: { th: "ประกวดบอร์ดเกม", en: "Board-game contest" },
        u: `${OLD_SITE}/album/669`,
        w: 330,
        h: 250,
      },
    ],
  },
  {
    off: 0,
    items: [
      {
        img: "stage",
        t: { th: "เวทีประกวดทูตกิจกรรม", en: "Ambassador contest night" },
        u: `${OLD_SITE}/album/674`,
        w: 290,
        h: 410,
        pos: "50% center",
      },
    ],
  },
  {
    off: 80,
    items: [
      {
        img: "ceremony",
        t: { th: "ประเพณีของชาวพระนคร", en: "PNRU traditions" },
        u: `${OLD_SITE}/album/675`,
        w: 240,
        h: 300,
        pos: "60% center",
      },
      { img: "sash", t: { th: "มอบสายสะพาย", en: "Sash ceremony" }, u: `${OLD_SITE}/album/670`, w: 240, h: 190 },
    ],
  },
  {
    off: 20,
    items: [
      {
        img: "flowers",
        t: { th: "ดอกไม้จันทน์จากนักศึกษา", en: "Sandalwood flowers made by students" },
        u: `${OLD_SITE}/album/673`,
        w: 280,
        h: 360,
        pos: "70% center",
      },
    ],
  },
  {
    off: 120,
    items: [
      {
        img: "teamwork",
        t: { th: "ทีมออกแบบบอร์ดเกม", en: "Board-game design team" },
        u: `${OLD_SITE}/album/669`,
        w: 320,
        h: 240,
      },
      {
        img: "desk",
        t: { th: "เวิร์กช็อปพัฒนาตนเอง", en: "Self-development workshop" },
        u: `${OLD_SITE}/album/672`,
        w: 320,
        h: 220,
      },
    ],
  },
  {
    off: 10,
    items: [
      {
        img: "volleyball",
        t: { th: "วันแข่งขันกีฬา", en: "Match day" },
        u: `${OLD_SITE}/album/671`,
        w: 280,
        h: 390,
        pos: "65% center",
      },
    ],
  },
  {
    off: 90,
    items: [
      {
        img: "lineup",
        t: { th: "ผู้เข้าประกวดทูตกิจกรรม", en: "Ambassador finalists" },
        u: `${OLD_SITE}/album/674`,
        w: 300,
        h: 250,
      },
      {
        img: "group",
        t: { th: "พิธีส่งมอบดอกไม้จันทน์", en: "Sandalwood flower handover" },
        u: `${OLD_SITE}/album/676`,
        w: 300,
        h: 220,
      },
    ],
  },
];

/** ถาม-ตอบ: คำตอบใส่ลิงก์ HTML ได้ */
export const FAQ = [
  {
    q: { th: "สมัครเรียนได้ที่ไหน และมีรอบไหนเปิดอยู่?", en: "Where do I apply, and which rounds are open?" },
    a: {
      th: `สมัครออนไลน์ได้ที่ <a href="${ADMISSION_URL}">admission.pnru.ac.th</a> รอบที่เปิดอยู่จะแสดงในฉาก "สมัครเรียน" และในแท็บข่าวรับสมัครนักศึกษา`,
      en: `Apply online at <a href="${ADMISSION_URL}">admission.pnru.ac.th</a>. Open rounds are shown in the Admissions section and in the admissions news tab.`,
    },
  },
  {
    q: { th: "ดูตารางเรียนและรายวิชาที่เปิดสอนได้อย่างไร?", en: "How do I see my timetable and the courses offered?" },
    a: {
      th: 'เข้า <a href="https://reg.pnru.ac.th/home/table">ระบบบริการการศึกษา</a> แล้วเลือกตารางเรียน หรือ <a href="https://reg.pnru.ac.th/home/subject">รายชื่อวิชาที่เปิดสอน</a>',
      en: 'Open the <a href="https://reg.pnru.ac.th/home/table">education services system</a> and choose Timetable, or see the <a href="https://reg.pnru.ac.th/home/subject">list of courses offered</a>.',
    },
  },
  {
    q: { th: "ลืมรหัสผ่านอีเมลหรือบัญชี PNRU ทำอย่างไร?", en: "I forgot my PNRU email or account password. What should I do?" },
    a: {
      th: 'รีเซ็ตได้ที่ <a href="https://account.pnru.ac.th">ระบบจัดการแอ็กเคานต์</a> ถ้ายังเข้าไม่ได้ ให้แจ้งที่ระบบรับแจ้งปัญหาและบริการออนไลน์',
      en: 'Reset it in the <a href="https://account.pnru.ac.th">account management system</a>. If you still can\'t sign in, report it through the online help desk.',
    },
  },
  {
    q: { th: "ขอกู้ยืม กยศ. ได้ที่ไหน?", en: "Where do I apply for a student loan?" },
    a: {
      th: 'ดูขั้นตอนและกำหนดการที่ <a href="https://studentloan.pnru.ac.th/">กองทุนเงินให้กู้ยืมเพื่อการศึกษา มรภ.พระนคร</a>',
      en: 'See the steps and schedule on the <a href="https://studentloan.pnru.ac.th/">PNRU Student Loan Fund</a> website.',
    },
  },
  {
    q: { th: "ขอใบรับรองหรือเอกสารทางการศึกษาได้อย่างไร?", en: "How do I request a certificate or academic documents?" },
    a: {
      th: 'ยื่นคำร้องที่ <a href="https://acade.pnru.ac.th/">สำนักส่งเสริมวิชาการและงานทะเบียน</a> ซึ่งมีแบบฟอร์มคำร้องต่างๆ ให้ดาวน์โหลด',
      en: 'Submit a request to the <a href="https://acade.pnru.ac.th/">Office of Academic Promotion and Registration</a>, where the request forms can be downloaded.',
    },
  },
  {
    q: { th: "เดินทางมามหาวิทยาลัยอย่างไร?", en: "How do I get to the university?" },
    a: {
      th: 'มหาวิทยาลัยอยู่ที่ถนนแจ้งวัฒนะ เขตบางเขน ใกล้รถไฟฟ้าสถานีวัดพระศรีมหาธาตุ <a href="#contact">ดูแผนที่</a>',
      en: 'The university is on Chaeng Watthana Road in Bang Khen, near Wat Phra Sri Mahathat Skytrain station. <a href="#contact">See the map</a>',
    },
  },
];

export const CONTACT = {
  address: {
    th: "เลขที่ 9 ถนนแจ้งวัฒนะ แขวงอนุสาวรีย์ เขตบางเขน กรุงเทพฯ 10220",
    en: "9 Chaeng Watthana Road, Anusawari, Bang Khen, Bangkok 10220, Thailand",
  },
  phone: "02-544-8456",
  email: "saraban@pnru.ac.th",
  line: "https://lin.ee/KAosPkJ",
  facebook: LINKS.campusLife,
  instagram: "https://www.instagram.com/pnru_official/",
  x: "https://twitter.com/OfficialPnru",
  // TODO: ยังไม่พบบัญชี TikTok ทางการของมหาวิทยาลัย ตอนนี้ลิงก์ไปหน้าค้นหาใน TikTok ก่อน ได้ลิงก์จริงแล้วเปลี่ยนตรงนี้ที่เดียว
  tiktok:
    "https://www.tiktok.com/search?q=%E0%B8%A1%E0%B8%AB%E0%B8%B2%E0%B8%A7%E0%B8%B4%E0%B8%97%E0%B8%A2%E0%B8%B2%E0%B8%A5%E0%B8%B1%E0%B8%A2%E0%B8%A3%E0%B8%B2%E0%B8%8A%E0%B8%A0%E0%B8%B1%E0%B8%8F%E0%B8%9E%E0%B8%A3%E0%B8%B0%E0%B8%99%E0%B8%84%E0%B8%A3",
  map: "https://maps.google.com/?q=มหาวิทยาลัยราชภัฏพระนคร",
};

/** แผนผังเว็บไซต์ท้ายหน้า: h = หัวข้อ, items = { t: ชื่อ, u: ลิงก์ } (ลิงก์ยกมาจากเว็บเดิม) */
export const SITEMAP = [
  {
    h: { th: "แนะนำมหาวิทยาลัย", en: "About" },
    items: [
      { t: { th: "ประวัติมหาวิทยาลัย", en: "History" }, u: `${OLD_SITE}/article/1` },
      { t: { th: "ปรัชญา วิสัยทัศน์ พันธกิจ", en: "Philosophy, vision and mission" }, u: `${OLD_SITE}/article/29` },
      { t: { th: "เป้าหมาย ค่านิยม อัตลักษณ์", en: "Goals, values and identity" }, u: `${OLD_SITE}/article/35` },
      {
        t: { th: "โครงสร้างส่วนราชการ", en: "Organization structure" },
        u: `${OLD_SITE}/storage/announcement-attachments/AmasyIVM6TZoTRAUGQaRDsl8NaJHKfvXvoynJ1sC.pdf`,
      },
      {
        t: { th: "แผนยุทธศาสตร์ 2566-2570", en: "Strategic plan 2023-2027" },
        u: `${OLD_SITE}/storage/announcement-attachments/U77gAosQGWOB5iiA98V6WXtPaHSztR6eMfcAfDC3.pdf`,
      },
      { t: { th: "สภามหาวิทยาลัย", en: "University Council" }, u: "https://council.pnru.ac.th/" },
      { t: { th: "สภาวิชาการ", en: "Academic Council" }, u: "https://acouncil.pnru.ac.th/" },
      { t: { th: "มหาวิทยาลัยราชภัฏ 38 แห่ง", en: "The 38 Rajabhat universities" }, u: `${OLD_SITE}/article/7` },
    ],
  },
  {
    h: { th: "คณะ/วิทยาลัย", en: "Faculties" },
    items: [
      ...FACULTIES.map((f) => ({ t: f.name, u: f.u })),
      { t: { th: "โรงเรียนมัธยมสาธิตฯ", en: "Demonstration secondary school" }, u: "https://www.wpm.ac.th/" },
    ],
  },
  {
    h: { th: "นักศึกษา", en: "Students" },
    items: [
      { t: { th: "ระบบบริการการศึกษา", en: "Education services" }, u: "https://reg.pnru.ac.th/home" },
      { t: { th: "ตารางเรียน", en: "Timetable" }, u: "https://reg.pnru.ac.th/home/table" },
      { t: { th: "ระบบสอบออนไลน์", en: "Online exams" }, u: "https://exam.pnru.ac.th" },
      { t: { th: "ปฏิทินวิชาการ", en: "Academic calendar" }, u: "https://acade.pnru.ac.th/service/1160/1156" },
      { t: { th: "แบบฟอร์มคำร้อง", en: "Request forms" }, u: "https://acade.pnru.ac.th/detail/1447" },
      { t: "e-book", u: "https://www.mhebooklibrary.com/" },
      { t: "PNRU MOOC", u: "https://mooc.pnru.ac.th/courses/main" },
    ],
  },
  {
    h: { th: "บุคลากร", en: "Staff" },
    items: [
      { t: "e-Service", u: "https://apps.pnru.ac.th" },
      { t: "e-Office", u: "https://eoffice.pnru.ac.th/" },
      { t: "e-Mail PNRU", u: "https://mail.google.com/" },
      { t: { th: "ระบบจัดการแอ็กเคานต์", en: "Account management" }, u: "https://account.pnru.ac.th/" },
      { t: { th: "ระบบรับแจ้งปัญหา", en: "Help desk" }, u: "https://service.pnru.ac.th/login" },
      { t: { th: "คู่มือระบบสารสนเทศ", en: "IT system manuals" }, u: "https://reg.pnru.ac.th/manual" },
    ],
  },
  {
    h: { th: "ข้อมูลเผยแพร่", en: "Public information" },
    items: [
      { t: "ITA", u: "https://ita.pnru.ac.th" },
      {
        t: { th: "รายงานต้นทุนผลผลิต", en: "Output cost report" },
        u: "https://finance.pnru.ac.th/files/OO11/documents/URLA-552811-2.xls",
      },
      { t: { th: "สถิติ e-Service", en: "e-Service statistics" }, u: "https://ita.pnru.ac.th/service/14/13" },
      { t: { th: "นโยบายคุ้มครองข้อมูลส่วนบุคคล", en: "Privacy policy" }, u: LINKS.privacy },
      { t: { th: "ร้องเรียน (มรภ.พระนคร)", en: "Complaints (PNRU)" }, u: "https://forms.gle/RDtdMSW8J25RtfoX6" },
      { t: { th: "ร้องเรียน (ป.ป.ช.)", en: "Complaints (NACC)" }, u: "https://www.nacc.go.th/allcomplaint" },
      { t: { th: "ร้องเรียน (ป.ป.ท.)", en: "Complaints (PACC)" }, u: "https://anonymous.pacc.go.th/" },
    ],
  },
];

/**
 * เมนูย่อย (dropdown) ของเมนูหลักแต่ละอัน ใช้ทั้งเมนูบนคอมและเมนู ☰ บนมือถือ
 * - t = ชื่อ, u = ลิงก์ (ลิงก์ไปเว็บอื่นยกมาจากเมนูเว็บเดิม pnru.ac.th)
 * - open = id ของแท็บหรือคำถามในหน้านี้ ที่จะเปิดให้หลังเลื่อนไปถึง (ไม่ใส่ก็ได้)
 * - cols = จำนวนคอลัมน์บนคอม (ไม่ใส่ = 1)
 */
export const MENU = {
  home: {
    cols: 2,
    items: PERSONAS.map((p) => ({ t: p.label, u: "#home", open: `who-${p.id}` })),
  },
  about: {
    cols: 2,
    items: [
      { t: { th: "ประวัติมหาวิทยาลัย", en: "History" }, u: `${OLD_SITE}/article/1` },
      { t: { th: "ปรัชญา วิสัยทัศน์ พันธกิจ ภารกิจ", en: "Philosophy, vision and mission" }, u: `${OLD_SITE}/article/29` },
      { t: { th: "เป้าหมาย ค่านิยม อัตลักษณ์ เอกลักษณ์", en: "Goals, values and identity" }, u: `${OLD_SITE}/article/35` },
      {
        t: { th: "โครงสร้างการแบ่งส่วนราชการ", en: "Organization structure" },
        u: `${OLD_SITE}/storage/announcement-attachments/AmasyIVM6TZoTRAUGQaRDsl8NaJHKfvXvoynJ1sC.pdf`,
      },
      { t: { th: "โครงสร้างตำแหน่งทางการบริหาร", en: "Executive positions" }, u: `${OLD_SITE}/article/19` },
      { t: { th: "อำนาจและหน้าที่", en: "Authority and duties" }, u: `${OLD_SITE}/article/16` },
      {
        t: { th: "แผนยุทธศาสตร์ พ.ศ. 2566-2570", en: "Strategic plan 2023-2027" },
        u: `${OLD_SITE}/storage/announcement-attachments/U77gAosQGWOB5iiA98V6WXtPaHSztR6eMfcAfDC3.pdf`,
      },
      { t: { th: "สภามหาวิทยาลัย", en: "University Council" }, u: "https://council.pnru.ac.th/" },
      { t: { th: "สภาคณาจารย์และข้าราชการ", en: "Faculty Senate" }, u: "https://senate.pnru.ac.th" },
      { t: { th: "สภาวิชาการ", en: "Academic Council" }, u: "https://acouncil.pnru.ac.th/" },
      {
        t: { th: "คณะกรรมการบริหารมหาวิทยาลัย (กบ.)", en: "University Executive Committee" },
        u: `${OLD_SITE}/article/32`,
      },
      { t: { th: "มหาวิทยาลัยราชภัฏ 38 แห่ง", en: "The 38 Rajabhat universities" }, u: `${OLD_SITE}/article/7` },
    ],
  },
  faculty: {
    items: FACULTIES.map((f) => ({ t: f.name, u: f.u })),
  },
  admission: {
    items: [
      { t: { th: "สมัครเรียนออนไลน์", en: "Apply online" }, u: ADMISSION_URL },
      { t: { th: "หลักสูตรทั้งหมด", en: "All programs" }, u: "https://course.pnru.ac.th/" },
      { t: { th: "ประกาศรับสมัครล่าสุด", en: "Latest admission notice" }, u: OPEN_ROUND.url },
      { t: { th: "ข่าวรับสมัครนักศึกษา", en: "Admission news" }, u: "#news", open: "nt-admission" },
      { t: { th: "ทุน กยศ.", en: "Student loans" }, u: "https://studentloan.pnru.ac.th/" },
      { t: "PNRU Lifelong", u: "https://lifelong.pnru.ac.th/" },
    ],
  },
  units: {
    cols: 2,
    items: UNITS,
  },
  news: {
    items: [
      { t: { th: "ข่าวมหาวิทยาลัย", en: "University news" }, u: "#news", open: "nt-news" },
      { t: { th: "ประกาศมหาวิทยาลัย", en: "Official announcements" }, u: "#news", open: "nt-announcement" },
      { t: { th: "รับสมัครนักศึกษา", en: "Admissions" }, u: "#news", open: "nt-admission" },
      { t: { th: "กิจกรรม", en: "Activities" }, u: "#news", open: "nt-activity" },
      { t: { th: "จัดซื้อจัดจ้าง", en: "Procurement" }, u: "#news", open: "nt-procurement" },
      { t: { th: "ร่วมงานกับเรา", en: "Careers" }, u: "#news", open: "nt-jobs" },
      { t: { th: "อัลบั้มภาพกิจกรรม", en: "Photo albums" }, u: LINKS.albums },
    ],
  },
  faq: {
    items: [
      ...FAQ.map((f, i) => ({ t: f.q, u: "#faq", open: `faq-${i}` })),
      { t: { th: "กระดานถาม-ตอบ", en: "Q&A board" }, u: LINKS.board },
    ],
  },
  contact: {
    items: [
      { t: { th: `โทร ${CONTACT.phone}`, en: `Call ${CONTACT.phone}` }, u: `tel:${CONTACT.phone.replaceAll("-", "")}` },
      { t: { th: "อีเมลสารบรรณ", en: "Email" }, u: `mailto:${CONTACT.email}` },
      { t: { th: "แผนที่และการเดินทาง", en: "Map and directions" }, u: CONTACT.map },
      { t: { th: "หมายเลขโทรศัพท์ภายใน", en: "Internal phone directory" }, u: "https://phone.pnru.ac.th/" },
      { t: "LINE Official", u: CONTACT.line },
      { t: "Facebook", u: CONTACT.facebook },
    ],
  },
};
