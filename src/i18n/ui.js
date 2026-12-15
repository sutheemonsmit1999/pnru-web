// ข้อความบนหน้าเว็บ แยกตามส่วน: เขียนภาษาไทยกับอังกฤษคู่กัน แก้คำได้ที่ไฟล์นี้
// (ลิงก์และรายการข้อมูล เช่น คณะ ขั้นตอนสมัคร หน่วยงาน อยู่ที่ src/data/site.js)

export const UI = {
  meta: {
    title: {
      th: "มหาวิทยาลัยราชภัฏพระนคร | Phranakhon Rajabhat University",
      en: "Phranakhon Rajabhat University | มหาวิทยาลัยราชภัฏพระนคร",
    },
    description: {
      th: "มหาวิทยาลัยราชภัฏพระนคร สถาบันผลิตครูแห่งแรกของประเทศ ก่อตั้ง พ.ศ. 2435 หลักสูตร การรับสมัคร ข่าวสาร และบริการออนไลน์",
      en: "Phranakhon Rajabhat University, Thailand's first teacher-training institution, founded in 1892. Programs, admissions, news and online services.",
    },
    skip: { th: "ข้ามไปเนื้อหาหลัก", en: "Skip to main content" },
    // โปรแกรมอ่านหน้าจออ่านต่อท้ายลิงก์ที่ไปเว็บอื่น
    newTab: { th: "เปิดในแท็บใหม่", en: "Opens in a new tab" },
  },

  header: {
    uni: { th: "มหาวิทยาลัยราชภัฏพระนคร", en: "Phranakhon Rajabhat University" },
    home: { th: "มหาวิทยาลัยราชภัฏพระนคร หน้าแรก", en: "Phranakhon Rajabhat University home" },
    menu: { th: "เมนูหลัก", en: "Main menu" },
    menuMobile: { th: "เมนูหลัก (มือถือ)", en: "Main menu (mobile)" },
    switchTo: { th: "Switch to English", en: "เปลี่ยนเป็นภาษาไทย" },
    openMenu: { th: "เปิดเมนู", en: "Open menu" },
    closeMenu: { th: "ปิดเมนู", en: "Close menu" },
    submenu: { th: "เมนูย่อย", en: "Submenu" },
    chapters: { th: "ไปยังฉาก", en: "Jump to section" },
    // ปุ่มการเข้าถึง: ปรับขนาดตัวอักษร
    a11y: { th: "การเข้าถึง: ปรับขนาดตัวอักษร", en: "Accessibility: text size" },
    textSize: { th: "ขนาดตัวอักษร", en: "Text size" },
    textGlyph: { th: "ก", en: "A" },
    textMd: { th: "ขนาดปกติ", en: "Normal" },
    textLg: { th: "ใหญ่", en: "Large" },
    textXl: { th: "ใหญ่ที่สุด", en: "Largest" },
  },

  hero: {
    since: { th: "พ.ศ. 2435", en: "Since 1892" },
    sinceText: { th: "สถาบันผลิตครูแห่งแรกของประเทศ", en: "Thailand's first teacher-training institution" },
    line1: { th: "เรียนรู้ สร้างสรรค์", en: "Learn. Create." },
    line2: { th: "ก้าวสู่อนาคต", en: "Shape the future." },
    lead: {
      // {age} = อายุมหาวิทยาลัย นับขึ้นเองทุก 12 ตุลาคม (src/lib/age.js)
      th: "{age} ปีจากโรงเรียนฝึกหัดอาจารย์ในสมัยรัชกาลที่ 5 สู่มหาวิทยาลัยเพื่อการพัฒนาท้องถิ่น ใจกลางกรุงเทพฯ บนถนนแจ้งวัฒนะ",
      en: "{age} years from a teacher-training school founded under King Rama V to a university for local development, on Chaeng Watthana Road in Bangkok.",
    },
    // ปุ่มหลักหน้าแรก: เลื่อนไปฉากคณะ/วิทยาลัย (#faculty)
    cta: { th: "ดูหลักสูตรและสมัครเรียน", en: "Explore programs and apply" },
    about: { th: "รู้จักเรา", en: "About us" },
    caption: { th: "อาคารเรียน มหาวิทยาลัยราชภัฏพระนคร บางเขน", en: "Campus building, Bang Khen, Bangkok" },
    badge: { th: "ปี แห่งการสร้างครูและคนให้แผ่นดิน", en: "years of shaping teachers for the nation" },
    who: { th: "ฉันคือ", en: "I am" },
    searchLabel: { th: "ค้นหา", en: "Search" },
    searchHint: { th: "ค้นหาหลักสูตร ระบบ ข่าว หรือหน่วยงาน…", en: "Search programs, systems, news or offices…" },
    latest: { th: "ล่าสุด", en: "Latest" },
    tickerPrefix: { th: "เปิดรับสมัครนักศึกษาใหม่", en: "Now accepting applications:" },
  },

  story: {
    eyebrow: { th: "แนะนำมหาวิทยาลัย", en: "About the university" },
    yearUnit: { th: "พ.ศ.", en: "AD" },
    lead: {
      th: "เลื่อนลงเพื่อเดินทางผ่าน {age} ปี ของสถาบันที่สร้างครูรุ่นแรกให้ประเทศ",
      en: "Scroll down to travel through {age} years of the institution that trained Thailand's first teachers.",
    },
    history: { th: "อ่านประวัติฉบับเต็ม", en: "Read the full history" },
    vision: { th: "วิสัยทัศน์", en: "Vision" },
    visionLine1: { th: "มหาวิทยาลัยชั้นนำในพื้นที่", en: "A leading university in its region," },
    visionLine2: { th: "เพื่อขับเคลื่อนท้องถิ่น", en: "driving local development" },
    quote: {
      th: "ส่งเสริมพลังปัญญาของแผ่นดิน ฟื้นฟูพลังการเรียนรู้สู่การปฏิบัติ และเชิดชูภูมิปัญญา",
      en: "Empowering the nation's wisdom, turning learning into practice, and honoring local knowledge.",
    },
    source: {
      th: "ที่มา: ประวัติมหาวิทยาลัยและรายชื่อคณะ/หน่วยงาน จาก pnru.ac.th (ธันวาคม 2569)",
      en: "Source: university history and list of faculties and offices from pnru.ac.th (December 2026)",
    },
  },

  faculty: {
    eyebrow: { th: "คณะและวิทยาลัย", en: "Faculties and colleges" },
    title: { th: "เลือกเส้นทางที่ใช่", en: "Find your path" },
    lead: {
      th: "สาขาวิชาระดับปริญญาตรีที่เปิดสอนตามโครงสร้างหลักสูตรปี 2569 เลือกคณะเพื่อดูสาขาทั้งหมด",
      en: "Bachelor's programs offered under the 2026 curriculum. Pick a faculty to see all of its programs.",
    },
    go: { th: "เว็บไซต์คณะ", en: "Faculty website" },
    open: { th: "ดูทั้ง", en: "See all" },
    openInfo: { th: "ดูรายละเอียด", en: "See details" },
    close: { th: "ปิด", en: "Close" },
    back: { th: "กลับไปดูทุกสาขา", en: "Back to all programs" },
    degree: { th: "ปริญญา", en: "Degree" },
    duration: { th: "ระยะเวลาเรียน", en: "Duration" },
    yearsLong: { th: "ปี", en: "years" },
    continuing: { th: "ต่อเนื่อง", en: "continuing" },
    level: { th: "ระดับ", en: "Level" },
    bachelor: { th: "ปริญญาตรี", en: "Bachelor's" },
    study: { th: "เรียนเกี่ยวกับอะไร", en: "What you'll study" },
    jobs: { th: "ตัวอย่างอาชีพหลังเรียนจบ", en: "Example careers" },
    apply: { th: "สมัครเรียน", en: "Apply now" },
    pdNote: {
      th: "ข้อมูลสรุปเบื้องต้น รายวิชาและเงื่อนไขการรับสมัครดูได้ที่เว็บไซต์คณะและเว็บไซต์รับสมัคร",
      en: "A short summary. See the faculty and admission websites for courses and entry requirements.",
    },
    photo: { th: "ภาพประกอบ", en: "Photo" },
    programs: { th: "สาขา", en: "programs" },
    years: { th: "ปี", en: "yrs" },
    noList: {
      th: "ดูสาขาที่เปิดรับสมัครของวิทยาเขตลพบุรีได้ที่เว็บไซต์วิทยาลัย",
      en: "See the programs open at the Lop Buri campus on the college website.",
    },
    source: {
      th: "ที่มา: โครงสร้างหลักสูตรปี 2569 ระดับปริญญาตรี course.pnru.ac.th",
      en: "Source: 2026 bachelor's curriculum structure, course.pnru.ac.th",
    },
    endTitle: { th: "ยังเลือกไม่ได้?", en: "Still deciding?" },
    endText: {
      th: "ค้นหาหลักสูตรตามความสนใจหรืออาชีพที่อยากเป็น",
      en: "Search programs by interest or by the career you want.",
    },
    endBtn: { th: "ค้นหาหลักสูตร", en: "Search programs" },
    hint: { th: "เลื่อนลงเพื่อดูคณะถัดไป", en: "Scroll down for the next faculty" },
  },

  life: {
    eyebrow: { th: "ชีวิตในรั้ว PNRU", en: "Life at PNRU" },
    title: { th: "เรียนรู้นอกห้องเรียน", en: "Learning beyond the classroom" },
    lead: {
      th: "กิจกรรม กีฬา ประเพณี และงานจิตอาสาตลอดปี ได้ทั้งเพื่อน ทักษะ และประสบการณ์จริง ระหว่างเรียนในมหาวิทยาลัยใจกลางกรุงเทพฯ",
      en: "Activities, sports, traditions and volunteering all year round: friends, skills and real experience while you study in the heart of Bangkok.",
    },
    activities: { th: "กิจกรรมนักศึกษา", en: "Student activities" },
    loan: { th: "ทุน กยศ.", en: "Student loans" },
    facebook: { th: "ดูบรรยากาศบน Facebook", en: "See campus life on Facebook" },
  },
  admission: {
    eyebrow: { th: "สมัครเรียน", en: "Admissions" },
    line1: { th: "เริ่มต้นที่นี่", en: "Start here" },
    line2: { th: "ใน 4 ขั้นตอน", en: "in 4 steps" },
    lead: {
      th: "ตั้งแต่ปริญญาตรีจนถึงปริญญาเอก รวมทั้งภาค กศ.พบ. (เรียนเสาร์-อาทิตย์) สำหรับคนทำงาน",
      en: "From bachelor's to doctoral degrees, plus weekend programs for working adults.",
    },
    open: { th: "เปิดรับสมัครอยู่", en: "Applications open" },
    applyOnline: { th: "สมัครออนไลน์", en: "Apply online" },
    notice: { th: "อ่านประกาศ", en: "Read the announcement" },
    levels: { th: "ระดับการศึกษา", en: "Study level" },
    life: { th: "ชีวิตในรั้วมหาวิทยาลัย", en: "Campus life" },
    fees: { th: "ค่าเทอม", en: "Tuition fees" },
    lifelong: { th: "PNRU Lifelong Learning", en: "PNRU Lifelong Learning" },
    call: { th: "โทรสอบถามงานรับสมัคร 02-544-8046", en: "Admissions hotline 02-544-8046" },
  },

  units: {
    eyebrow: { th: "หน่วยงาน วิจัย และบริการ", en: "Offices, research and services" },
    line1: { th: "ความรู้ที่ออกจากห้องเรียน", en: "Knowledge that leaves the classroom" },
    line2: { th: "ไปถึงชุมชน", en: "and reaches the community" },
    bigEyebrow: { th: "สถาบันวิจัยและพัฒนา", en: "Research and Development Institute" },
    bigTitle: { th: "งานวิจัยเพื่อท้องถิ่น", en: "Research for local communities" },
    bigText: {
      th: "ระบบสารสนเทศงานวิจัย ทุนวิจัย และผลงานที่นำไปใช้กับชุมชนจริง",
      en: "Research information system, research grants, and work put to use in real communities.",
    },
  },

  news: {
    eyebrow: { th: "ข่าวสาร", en: "News" },
    title: { th: "ข่าวสารและกิจกรรม", en: "News & activities" },
    // ข้อความเล็กเหนือหัวข้อบนหน้าแรก (eyebrow ใช้เป็นชื่อในแถบนำทาง breadcrumb ของหน้าข่าว)
    kicker: { th: "อัปเดตจากมหาวิทยาลัย", en: "From the university" },
    // แสดงเฉพาะหน้าอังกฤษ เพราะตัวข่าวในฐานข้อมูลยังเป็นภาษาไทย
    thaiOnly: { th: "", en: "News items are published in Thai." },
    tabs: { th: "หมวดข่าว", en: "News categories" },
    featured: { th: "ข่าวเด่น", en: "Featured" },
    latest: { th: "ล่าสุด", en: "Latest" },
    empty: { th: "ยังไม่มีข่าวในหมวดนี้", en: "No news in this category yet." },
    more: { th: "ดูทั้งหมดในหมวด", en: "See all in" },
    // แถวภาพกิจกรรม (อัลบั้ม) ใต้ข่าวในแท็บข่าวมหาวิทยาลัย
    activity: { th: "ภาพกิจกรรม", en: "Activity photos" },
    // แท็บ "กิจกรรม" (อัลบั้มภาพ ต่อจากแท็บรับสมัครนักศึกษา)
    activityTab: { th: "กิจกรรม", en: "Activities" },
    activityMore: { th: "อัลบั้มก่อนหน้า", en: "Earlier albums" },
    albums: { th: "ดูกิจกรรมทั้งหมด", en: "All activities" },
    row: { th: "ภาพกิจกรรม เลื่อนซ้ายขวาได้", en: "Activity photos, scroll sideways" },
    // ชื่อหมวดข่าวภาษาอังกฤษ (ชื่อภาษาไทยมาจากฐานข้อมูล) อ้างตาม slug ของหมวด
    categories: {
      news: "University news",
      announcement: "Official announcements",
      admission: "Admissions",
      procurement: "Procurement",
      jobs: "Careers",
    },
  },

  // หน้ารายการข่าว /news และหน้าอ่านข่าว /news/[id]
  newsPage: {
    title: { th: "ข่าวสารและกิจกรรม", en: "News & activities" },
    lead: {
      th: "ข่าวและกิจกรรม ประกาศ รับสมัครนักศึกษา จัดซื้อจัดจ้าง และร่วมงานกับมหาวิทยาลัยราชภัฏพระนคร",
      en: "News and activities, official announcements, admissions, procurement and careers at Phranakhon Rajabhat University.",
    },
    home: { th: "หน้าแรก", en: "Home" },
    crumbs: { th: "เส้นทางนำทาง", en: "Breadcrumb" },
    all: { th: "ทั้งหมด", en: "All" },
    filter: { th: "กรองตามหมวด", en: "Filter by category" },
    search: { th: "ค้นหาข่าว", en: "Search news" },
    searchHint: { th: "ค้นหาจากหัวข้อข่าว…", en: "Search headlines…" },
    searchBtn: { th: "ค้นหา", en: "Search" },
    clear: { th: "ล้างคำค้น", en: "Clear search" },
    // รายการคำค้นล่าสุดใต้ช่องค้นหา (เก็บในเครื่องผู้ใช้เท่านั้น)
    recent: { th: "ค้นหาล่าสุด", en: "Recent searches" },
    recentRemove: { th: "ลบคำค้นนี้", en: "Remove this search" },
    // ค้นหาในหน้าข่าวเจอหน้าอื่นของเว็บด้วย (ใช้ข้อมูลเดียวกับช่องค้นหาทั้งเว็บ)
    siteGroup: { th: "หน้าในเว็บไซต์", en: "Pages on this site" },
    siteTitle: { th: "พบในหน้าอื่นของเว็บไซต์", en: "Also found on the website" },
    near: {
      th: "ไม่พบคำนี้ตรงๆ จึงแสดงข่าวที่ใกล้เคียง",
      en: "No exact match, so similar news is shown.",
    },
    // {n} = จำนวนข่าว
    count: { th: "พบ {n} ข่าว", en: "{n} news items" },
    countQ: { th: "พบ {n} ข่าวที่มีคำว่า", en: "{n} results for" },
    countNear: { th: "พบ {n} ข่าวที่ใกล้เคียงกับ", en: "{n} similar results for" },
    empty: { th: "ไม่พบข่าว", en: "No news found" },
    emptyHint: { th: 'ลองคำค้นอื่น หรือเลือกหมวด "ทั้งหมด"', en: 'Try another word or choose "All".' },
    featured: { th: "ข่าวเด่น", en: "Featured" },
    oldSite: { th: "อ่านบนเว็บเดิม", en: "Read on the old site" },
    pages: { th: "เลขหน้า", en: "Pages" },
    prev: { th: "ก่อนหน้า", en: "Previous" },
    next: { th: "ถัดไป", en: "Next" },
    pageOf: { th: "หน้า {p} จาก {n}", en: "Page {p} of {n}" },
    // หน้าอ่านข่าว
    back: { th: "กลับไปหน้ารายการข่าว", en: "Back to all news" },
    published: { th: "เผยแพร่", en: "Published" },
    share: { th: "แชร์ข่าวนี้", en: "Share" },
    copy: { th: "คัดลอกลิงก์", en: "Copy link" },
    copied: { th: "คัดลอกแล้ว", en: "Copied" },
    related: { th: "ข่าวอื่นในหมวดนี้", en: "More in this category" },
    notFound: { th: "ไม่พบข่าวนี้", en: "News item not found" },
    notFoundText: {
      th: "ข่าวอาจถูกลบหรือยังไม่เผยแพร่ ลองดูข่าวทั้งหมดแทน",
      en: "It may have been removed or not published yet. See all news instead.",
    },
  },

  // popup ข่าว และกล่องข้อมูลในหน้าอ่านข่าว (ใช้กับ src/lib/news-info.js)
  // popup อัลบั้มภาพกิจกรรม (AlbumPopItem.astro) และตัวดูภาพใหญ่ (NewsPop.astro)
  album: {
    count: { th: "{n} ภาพ", en: "{n} photos" },
    photos: { th: "ภาพในอัลบั้ม", en: "Photos in this album" },
    open: { th: "ดูภาพที่ {n} แบบใหญ่", en: "View photo {n} larger" },
    facebook: { th: "ดูอัลบั้มบน Facebook", en: "View album on Facebook" },
    prev: { th: "ภาพก่อนหน้า", en: "Previous photo" },
    next: { th: "ภาพถัดไป", en: "Next photo" },
    back: { th: "กลับไปที่อัลบั้ม", en: "Back to album" },
  },

  newsInfo: {
    summary: { th: "สรุปข่าว", en: "In brief" },
    info: { th: "ข้อมูลประกาศ", en: "Notice details" },
    links: { th: "เอกสารและลิงก์", en: "Documents & links" },
    readFull: { th: "อ่านแบบเต็ม", en: "Read in full" },
    close: { th: "ปิด", en: "Close" },
    pdf: { th: "ไฟล์ PDF", en: "PDF file" },
    web: { th: "หน้าเว็บ", en: "Web page" },
    // ป้ายสถานะ: {d} = วันปิดรับ
    openUntil: { th: "เปิดรับถึง {d}", en: "Open until {d}" },
    closed: { th: "ปิดรับแล้ว", en: "Closed" },
    // ชื่อช่องข้อมูล (key ตรงกับคอลัมน์และ details ใน news-info.js)
    f: {
      category: { th: "หมวด", en: "Category" },
      published: { th: "วันที่เผยแพร่", en: "Published" },
      updated: { th: "ปรับปรุงล่าสุด", en: "Last updated" },
      doc_no: { th: "เลขที่ประกาศ", en: "Notice no." },
      issuer: { th: "หน่วยงาน", en: "Issued by" },
      closes_at: { th: "ปิดรับ", en: "Closes" },
      effective: { th: "มีผลตั้งแต่", en: "Effective from" },
      level: { th: "ระดับ / ภาค", en: "Level" },
      round: { th: "รอบ", en: "Round" },
      year: { th: "ปีการศึกษา", en: "Academic year" },
      term: { th: "ภาคการศึกษา", en: "Semester" },
      type: { th: "ประเภทประกาศ", en: "Notice type" },
      work: { th: "ลักษณะงาน", en: "Purchase type" },
      method: { th: "วิธีจัดหา", en: "Method" },
      budget: { th: "วงเงินงบประมาณ", en: "Budget" },
      qty: { th: "จำนวน", en: "Quantity" },
      fy: { th: "ปีงบประมาณ", en: "Fiscal year" },
      egp: { th: "เลขที่โครงการ e-GP", en: "e-GP project no." },
      position: { th: "ตำแหน่ง", en: "Position" },
      seats: { th: "จำนวนที่รับ", en: "Openings" },
      stage: { th: "ขั้นตอน", en: "Stage" },
    },
    // ค่าที่เป็นรหัส แปลเป็นข้อความ
    v: {
      type: {
        plan: { th: "แผนการจัดซื้อจัดจ้าง", en: "Procurement plan" },
        price: { th: "ราคากลาง", en: "Reference price" },
        draft: { th: "ร่างเอกสาร (รับฟังคำวิจารณ์)", en: "Draft documents (for comment)" },
        invite: { th: "ประกาศเชิญชวน", en: "Invitation to bid" },
        winner: { th: "ประกาศผู้ชนะ", en: "Award announcement" },
        cancel: { th: "ยกเลิกประกาศ", en: "Cancellation" },
        summary: { th: "สรุปผลการจัดซื้อจัดจ้าง", en: "Procurement summary" },
      },
      work: {
        buy: { th: "ซื้อ", en: "Purchase" },
        hire: { th: "จ้าง", en: "Service contract" },
        rent: { th: "เช่า", en: "Rental" },
      },
      stage: {
        apply: { th: "เปิดรับสมัคร", en: "Applications open" },
        eligible: { th: "รายชื่อผู้มีสิทธิ์สอบ", en: "Eligible candidates" },
        result: { th: "ประกาศผล", en: "Results" },
      },
    },
  },

  faq: {
    eyebrow: { th: "ถาม-ตอบ", en: "FAQ" },
    title: { th: "คำถามที่พบบ่อย", en: "Frequently asked questions" },
    lead: { th: "คำตอบสั้นๆ พร้อมลิงก์ไปยังระบบที่ต้องใช้", en: "Short answers with links to the systems you need." },
    askTitle: { th: "ไม่พบคำตอบ?", en: "Can't find an answer?" },
    askText: {
      th: "ถามได้ที่กระดานถาม-ตอบ หรือทัก LINE ศูนย์ข้อมูลและบริการ",
      en: "Ask on the Q&A board or message the Information and Service Center on LINE.",
    },
    board: { th: "ไปที่กระดานถาม-ตอบ", en: "Go to the Q&A board" },
  },

  contact: {
    eyebrow: { th: "ติดต่อเรา", en: "Contact us" },
    line1: { th: "มาเยี่ยมเราได้", en: "Come and visit us" },
    line2: { th: "ที่บางเขน", en: "in Bang Khen" },
    phone: { th: "โทรศัพท์", en: "Phone" },
    email: { th: "อีเมลสารบรรณ", en: "Official email" },
    ext: { th: "หมายเลขภายใน", en: "Internal extensions" },
    directory: { th: "สมุดโทรศัพท์", en: "Phone directory" },
    center: { th: "ศูนย์ข้อมูลและบริการ", en: "Information and Service Center" },
    travel: { th: "การเดินทาง", en: "Getting here" },
    station: { th: "รถไฟฟ้า สถานีวัดพระศรีมหาธาตุ", en: "Wat Phra Sri Mahathat Skytrain station" },
    map: { th: "เปิดแผนที่", en: "Open map" },
    sitemap: { th: "แผนผังเว็บไซต์", en: "Site map" },
    legal: { th: "ลิงก์กฎหมายและความโปร่งใส", en: "Legal and transparency links" },
    uni: { th: "มหาวิทยาลัยราชภัฏพระนคร", en: "Phranakhon Rajabhat University" },
    webmaster: { th: "ผู้ดูแลเว็บไซต์", en: "Webmaster" },
    visitors: { th: "ผู้เข้าชมเว็บไซต์", en: "Site visitors" },
    today: { th: "วันนี้", en: "Today" },
    month: { th: "เดือนนี้", en: "This month" },
    total: { th: "ทั้งหมด", en: "All time" },
    privacy: { th: "นโยบายคุ้มครองข้อมูลส่วนบุคคล", en: "Privacy policy" },
    complaints: { th: "ช่องทางร้องเรียน", en: "Complaints" },
  },

  search: {
    label: { th: "ค้นหา", en: "Search" },
    hint: {
      th: "ค้นหาทุกอย่าง เช่น ตารางเรียน, กยศ., ข่าวรับสมัคร",
      en: "Search everything, e.g. timetable, student loan, admission news",
    },
    systems: { th: "ระบบและบริการ", en: "Systems and services" },
    contact: { th: "ติดต่อมหาวิทยาลัย", en: "Contact" },
    albums: { th: "ภาพกิจกรรม", en: "Activity photos" },
    recent: { th: "ค้นหาล่าสุด", en: "Recent searches" },
    recentRemove: { th: "ลบคำค้นนี้", en: "Remove this search" },
    latestNews: { th: "ข่าวล่าสุด", en: "Latest news" },
    // {n} = จำนวนข่าวที่เจอ
    newsCount: { th: "พบ {n} ข่าว", en: "{n} news items" },
    faculties: { th: "คณะ/วิทยาลัย", en: "Faculties" },
    units: { th: "หน่วยงาน", en: "Offices" },
    sections: { th: "ไปที่ส่วนนี้ในหน้า", en: "Jump to section" },
    empty: { th: "ไม่พบผลลัพธ์ ลองใช้คำอื่น", en: "No results. Try another word." },
    // แสดงเมื่อเจอแต่คำที่สะกดใกล้เคียง (พิมพ์ผิดนิดหน่อย)
    near: { th: "ไม่พบคำนี้ตรงๆ ผลที่ใกล้เคียง", en: "No exact match. Closest results" },
    // แสดงใต้ชื่อรายการ เมื่อเจอเพราะคำพ้อง เช่น กองคลัง (ตรงกับ “การเงิน”)
    via: { th: "ตรงกับ", en: "Matches" },
    viaNear: { th: "ใกล้เคียง", en: "Close to" },
    tryThese: { th: "ลองค้นหา", en: "Try searching" },
    suggest: [
      { th: "ตารางเรียน", en: "Timetable" },
      { th: "ค่าเทอม", en: "Tuition" },
      { th: "กยศ.", en: "Student loan" },
      { th: "สมัครเรียน", en: "Apply" },
      { th: "รหัสผ่าน", en: "Password" },
      { th: "เบอร์โทร", en: "Phone" },
    ],
    // {q} = คำที่พิมพ์
    searchNews: { th: "ดูข่าวทั้งหมดที่มีคำว่า “{q}”", en: "See all news for “{q}”" },
    newsGroup: { th: "ข่าวสาร", en: "News" },
    // กลุ่มผลค้นหาที่เป็นข่าวแต่ละข่าว
    newsResults: { th: "ข่าวและประกาศ", en: "News and announcements" },
    keysMove: { th: "เลื่อน", en: "move" },
    keysOpen: { th: "เปิด", en: "open" },
  },

  // แถบประกาศเด่น (ก่อนส่วนข่าวสาร) และหน้าต้อนรับวันสำคัญ (ข้อความตั้งในหลังบ้าน)
  notice: {
    label: { th: "ประกาศ", en: "Announcement" },
    close: { th: "ปิดประกาศ", en: "Close announcement" },
  },
  splash: {
    enter: { th: "เข้าสู่เว็บไซต์", en: "Enter website" },
    more: { th: "อ่านเพิ่มเติม", en: "Read more" },
  },

  cookie: {
    label: { th: "การใช้คุกกี้", en: "Cookie notice" },
    text: {
      th: "เว็บไซต์นี้ใช้คุกกี้ที่จำเป็นเพื่อให้ใช้งานได้ และใช้คุกกี้วิเคราะห์เมื่อคุณอนุญาต",
      en: "This website uses essential cookies to work, and analytics cookies only with your permission.",
    },
    policy: { th: "อ่านนโยบาย", en: "Read the policy" },
    necessary: { th: "เฉพาะที่จำเป็น", en: "Essential only" },
    all: { th: "ยอมรับทั้งหมด", en: "Accept all" },
  },
};
