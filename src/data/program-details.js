// รายละเอียดสาขา (แสดงในหน้าต่างรายละเอียดเมื่อกดการ์ดสาขา)
// key = art ใน programs.js · about = เรียนเกี่ยวกับอะไร (สรุปสั้น) · jobs = ตัวอย่างอาชีพหลังจบ (คั่นด้วย |)
// หมายเหตุ: เป็นคำอธิบายสรุปทั่วไปของสาขา ไม่ใช่ข้อความจาก มคอ.2 ควรให้คณะตรวจทานก่อนเผยแพร่จริง

const x = (aboutTh, aboutEn, jobsTh, jobsEn) => ({
  about: { th: aboutTh, en: aboutEn },
  jobs: { th: jobsTh.split("|"), en: jobsEn.split("|") },
});

export const PROGRAM_DETAILS = {
  // วิทยาลัยการฝึกหัดครู
  primary: x(
    "การจัดการเรียนรู้ทุกวิชาในระดับประถม จิตวิทยาเด็ก และการฝึกสอนในโรงเรียนจริง",
    "Teaching every primary subject, child psychology and supervised practice in real schools.",
    "ครูประถมศึกษา|ครูสอนพิเศษ|นักวิชาการศึกษา|ผู้พัฒนาสื่อการเรียนรู้",
    "Primary teacher|Tutor|Education officer|Learning-media developer",
  ),
  early: x(
    "พัฒนาการเด็กอายุ 0-6 ปี การจัดประสบการณ์ผ่านการเล่น และการทำงานร่วมกับครอบครัว",
    "Development of children aged 0-6, play-based learning and working with families.",
    "ครูปฐมวัย|ครูอนุบาล|ผู้ดูแลศูนย์พัฒนาเด็กเล็ก|นักออกแบบของเล่นเพื่อการเรียนรู้",
    "Early-years teacher|Kindergarten teacher|Childcare centre lead|Educational toy designer",
  ),
  mathEd: x(
    "คณิตศาสตร์ระดับมหาวิทยาลัย ควบคู่กับเทคนิคการสอนคณิตศาสตร์ให้เข้าใจง่าย",
    "University-level mathematics paired with techniques for teaching it clearly.",
    "ครูคณิตศาสตร์|ติวเตอร์|นักวิชาการศึกษา|ผู้เขียนแบบเรียน",
    "Mathematics teacher|Tutor|Education officer|Textbook writer",
  ),
  counsel: x(
    "จิตวิทยาพัฒนาการ ทักษะการให้คำปรึกษา และการแนะแนวการศึกษาและอาชีพ",
    "Developmental psychology, counselling skills and education and career guidance.",
    "ครูแนะแนว|นักจิตวิทยาโรงเรียน|ผู้ให้คำปรึกษา|นักพัฒนาบุคลากร",
    "Guidance teacher|School psychologist|Counsellor|People-development officer",
  ),
  musicEd: x(
    "ทฤษฎีดนตรี การปฏิบัติเครื่องดนตรี และการสอนดนตรีในโรงเรียน",
    "Music theory, instrumental performance and teaching music in schools.",
    "ครูดนตรี|นักดนตรี|ผู้ฝึกสอนวงดนตรี|ครูสอนดนตรีส่วนตัว",
    "Music teacher|Musician|Band trainer|Private music teacher",
  ),
  sciTeach: x(
    "วิทยาศาสตร์และเทคโนโลยีแบบบูรณาการ STEM และการออกแบบกิจกรรมการทดลอง",
    "Integrated science and technology, STEM and designing hands-on experiments.",
    "ครูวิทยาศาสตร์|ครูเทคโนโลยี|นักจัดกิจกรรม STEM|นักวิชาการศึกษา",
    "Science teacher|Technology teacher|STEM activity lead|Education officer",
  ),
  danceEd: x(
    "นาฏศิลป์ไทย ท่ารำ ดนตรีประกอบ และการสอนนาฏศิลป์ให้นักเรียน",
    "Thai classical dance, choreography, accompaniment and teaching dance.",
    "ครูนาฏศิลป์|นักแสดง|ผู้ฝึกซ้อมการแสดง|นักวิชาการวัฒนธรรม",
    "Dance teacher|Performer|Rehearsal coach|Cultural officer",
  ),
  social: x(
    "ประวัติศาสตร์ ภูมิศาสตร์ เศรษฐศาสตร์ ศาสนา และหน้าที่พลเมือง สำหรับการสอน",
    "History, geography, economics, religion and civics for teaching.",
    "ครูสังคมศึกษา|นักวิชาการศึกษา|เจ้าหน้าที่พิพิธภัณฑ์|นักพัฒนาหลักสูตร",
    "Social studies teacher|Education officer|Museum officer|Curriculum developer",
  ),
  englishEd: x(
    "ภาษาอังกฤษทั้งสี่ทักษะ ภาษาศาสตร์ และวิธีสอนภาษาอังกฤษเป็นภาษาต่างประเทศ",
    "All four English skills, linguistics and teaching English as a foreign language.",
    "ครูภาษาอังกฤษ|ติวเตอร์|ล่าม/นักแปล|ผู้พัฒนาสื่อภาษา",
    "English teacher|Tutor|Interpreter or translator|Language-content developer",
  ),
  thaiEd: x(
    "หลักภาษาไทย วรรณคดี การอ่านเขียน และการสอนภาษาไทยให้เด็กไทยและชาวต่างชาติ",
    "Thai grammar, literature, reading and writing, and teaching Thai to locals and foreigners.",
    "ครูภาษาไทย|บรรณาธิการ|นักเขียน|ครูสอนภาษาไทยให้ชาวต่างชาติ",
    "Thai teacher|Editor|Writer|Thai-for-foreigners teacher",
  ),
  genSci: x(
    "ฟิสิกส์ เคมี ชีววิทยา และโลกดาราศาสตร์ พร้อมการสอนวิทยาศาสตร์ระดับมัธยม",
    "Physics, chemistry, biology and earth science, with secondary science teaching.",
    "ครูวิทยาศาสตร์|นักวิทยาศาสตร์ห้องปฏิบัติการ|นักสื่อสารวิทยาศาสตร์|นักวิชาการศึกษา",
    "Science teacher|Lab scientist|Science communicator|Education officer",
  ),
  pe: x(
    "วิทยาศาสตร์การกีฬา การฝึกสอนกีฬา สุขศึกษา และการสอนพลศึกษา",
    "Sports science, coaching, health education and teaching PE.",
    "ครูพลศึกษา|ผู้ฝึกสอนกีฬา|เทรนเนอร์ฟิตเนส|นักนันทนาการ",
    "PE teacher|Sports coach|Fitness trainer|Recreation officer",
  ),
  digitalEd: x(
    "การเขียนโปรแกรม เทคโนโลยีดิจิทัล และการสอนวิทยาการคำนวณในโรงเรียน",
    "Programming, digital technology and teaching computing in schools.",
    "ครูคอมพิวเตอร์|นักออกแบบสื่อ e-Learning|ผู้ดูแลระบบไอทีโรงเรียน|นักพัฒนาสื่อดิจิทัล",
    "Computing teacher|e-Learning designer|School IT admin|Digital-media developer",
  ),

  // คณะวิทยาการจัดการ
  mgmt: x(
    "หลักการบริหารองค์กร การวางแผน การเงิน และการเป็นผู้ประกอบการ",
    "Running organisations: planning, finance and entrepreneurship.",
    "ผู้จัดการ|เจ้าของธุรกิจ|เจ้าหน้าที่บริหารงานทั่วไป|ที่ปรึกษาธุรกิจ",
    "Manager|Business owner|Administrative officer|Business consultant",
  ),
  marketing: x(
    "พฤติกรรมผู้บริโภค การสร้างแบรนด์ การตลาดดิจิทัล และการวางแผนการขาย",
    "Consumer behaviour, branding, digital marketing and sales planning.",
    "นักการตลาด|นักการตลาดออนไลน์|ผู้จัดการแบรนด์|นักวิเคราะห์ตลาด",
    "Marketer|Digital marketer|Brand manager|Market analyst",
  ),
  hr: x(
    "การสรรหา พัฒนา และดูแลบุคลากร กฎหมายแรงงาน และการวางแผนกำลังคน",
    "Recruiting, developing and caring for staff, labour law and workforce planning.",
    "เจ้าหน้าที่ฝ่ายบุคคล|นักสรรหาบุคลากร|นักฝึกอบรม|เจ้าหน้าที่แรงงานสัมพันธ์",
    "HR officer|Recruiter|Trainer|Employee-relations officer",
  ),
  trade: x(
    "ธุรกิจค้าปลีกและค้าส่งสมัยใหม่ การจัดการร้าน สินค้า และช่องทางขายออนไลน์",
    "Modern retail and wholesale, store and merchandise management, and online channels.",
    "ผู้จัดการร้านค้าปลีก|นักจัดซื้อ|ผู้ดูแลร้านค้าออนไลน์|ผู้ประกอบการ",
    "Retail store manager|Buyer|Online store manager|Entrepreneur",
  ),
  hotel: x(
    "งานบริการโรงแรม ส่วนหน้า แม่บ้าน อาหารและเครื่องดื่ม และการจัดนำเที่ยว",
    "Hotel front office, housekeeping, food and beverage, and tour operations.",
    "พนักงานโรงแรม|มัคคุเทศก์|เจ้าหน้าที่บริษัทนำเที่ยว|ผู้จัดงานอีเวนต์",
    "Hotel staff|Tour guide|Travel agency officer|Event organiser",
  ),
  account: x(
    "การบัญชีการเงิน บัญชีต้นทุน ภาษีอากร และการสอบบัญชี",
    "Financial and cost accounting, taxation and auditing.",
    "นักบัญชี|ผู้สอบบัญชี|เจ้าหน้าที่ภาษี|นักวิเคราะห์การเงิน",
    "Accountant|Auditor|Tax officer|Financial analyst",
  ),
  tourism: x(
    "การท่องเที่ยวไทยและสากล เรียนเป็นสองภาษา พร้อมการวางแผนและนำเที่ยว",
    "Thai and international tourism taught in two languages, with trip planning and guiding.",
    "มัคคุเทศก์|เจ้าหน้าที่สายการบิน|นักวางแผนการท่องเที่ยว|เจ้าหน้าที่ ททท.",
    "Tour guide|Airline staff|Travel planner|Tourism authority officer",
  ),
  econ: x(
    "เศรษฐศาสตร์ การวิเคราะห์ข้อมูล และเศรษฐกิจดิจิทัล เช่น อีคอมเมิร์ซและฟินเทค",
    "Economics, data analysis and the digital economy, such as e-commerce and fintech.",
    "นักเศรษฐศาสตร์|นักวิเคราะห์ข้อมูล|นักวิเคราะห์การลงทุน|เจ้าหน้าที่ธนาคาร",
    "Economist|Data analyst|Investment analyst|Bank officer",
  ),
  commArts: x(
    "การผลิตสื่อ ภาพยนตร์ วิทยุโทรทัศน์ ประชาสัมพันธ์ และสื่อออนไลน์",
    "Media production, film, broadcasting, public relations and online media.",
    "ผู้ผลิตรายการ|นักประชาสัมพันธ์|ครีเอเตอร์|นักข่าว",
    "Producer|PR officer|Content creator|Journalist",
  ),

  // คณะเทคโนโลยีอุตสาหกรรม
  indTech: x(
    "ต่อยอดจากระดับ ปวส. ด้านเทคโนโลยีการผลิต การซ่อมบำรุง และการควบคุมคุณภาพ",
    "Builds on a vocational diploma: production technology, maintenance and quality control.",
    "หัวหน้างานฝ่ายผลิต|ช่างเทคนิค|เจ้าหน้าที่ควบคุมคุณภาพ|ผู้ประกอบการ",
    "Production supervisor|Technician|Quality-control officer|Entrepreneur",
  ),
  factory: x(
    "การจัดการโรงงาน การวางแผนการผลิต ความปลอดภัย และการเพิ่มผลผลิต",
    "Factory management, production planning, safety and productivity.",
    "ผู้จัดการฝ่ายผลิต|เจ้าหน้าที่ความปลอดภัย|นักวางแผนการผลิต|วิศวกรกระบวนการ",
    "Production manager|Safety officer|Production planner|Process engineer",
  ),
  chip: x(
    "วงจรอิเล็กทรอนิกส์ ระบบสมองกลฝังตัว IoT และการเขียนโปรแกรมควบคุม",
    "Electronic circuits, embedded systems, IoT and control programming.",
    "วิศวกรอิเล็กทรอนิกส์|วิศวกรคอมพิวเตอร์|นักพัฒนา IoT|วิศวกรระบบอัตโนมัติ",
    "Electronics engineer|Computer engineer|IoT developer|Automation engineer",
  ),
  civil: x(
    "การออกแบบและก่อสร้างอาคาร ถนน สะพาน การสำรวจ และการประมาณราคา",
    "Designing and building structures, roads and bridges, surveying and cost estimating.",
    "นักเทคโนโลยีโยธา|ผู้ควบคุมงานก่อสร้าง|นักประมาณราคา|ช่างสำรวจ",
    "Civil technologist|Site supervisor|Cost estimator|Surveyor",
  ),
  cloud: x(
    "ระบบสารสนเทศองค์กร เครือข่าย คลาวด์ และการจัดการโครงการไอที",
    "Enterprise information systems, networks, cloud and IT project management.",
    "นักวิเคราะห์ระบบ|ผู้ดูแลระบบเครือข่าย|ผู้จัดการโครงการไอที|เจ้าหน้าที่ไอทีซัพพอร์ต",
    "Systems analyst|Network administrator|IT project manager|IT support officer",
  ),
  product: x(
    "การออกแบบผลิตภัณฑ์ การขึ้นรูปสามมิติ วัสดุ และการผลิตต้นแบบ",
    "Product design, 3D modelling, materials and prototyping.",
    "นักออกแบบผลิตภัณฑ์|นักออกแบบบรรจุภัณฑ์|นักออกแบบเฟอร์นิเจอร์|ผู้ประกอบการ",
    "Product designer|Packaging designer|Furniture designer|Entrepreneur",
  ),
  building: x(
    "การบริหารอาคารและทรัพย์สิน ระบบอาคาร การซ่อมบำรุง และนิติบุคคลอาคารชุด",
    "Building and property management, building systems, maintenance and condominium management.",
    "ผู้จัดการอาคาร|ผู้จัดการนิติบุคคล|เจ้าหน้าที่ซ่อมบำรุง|ตัวแทนอสังหาริมทรัพย์",
    "Building manager|Condominium manager|Maintenance officer|Real-estate agent",
  ),
  logistics: x(
    "การขนส่ง คลังสินค้า ห่วงโซ่อุปทาน และระบบติดตามสินค้า",
    "Transport, warehousing, supply chains and tracking systems.",
    "เจ้าหน้าที่โลจิสติกส์|ผู้จัดการคลังสินค้า|นักวางแผนการขนส่ง|เจ้าหน้าที่จัดซื้อ",
    "Logistics officer|Warehouse manager|Transport planner|Purchasing officer",
  ),
  robot: x(
    "การผลิตเชิงอุตสาหกรรม เครื่องจักรกล ระบบอัตโนมัติ และหุ่นยนต์ในโรงงาน",
    "Industrial manufacturing, machinery, automation and factory robotics.",
    "นักเทคโนโลยีอุตสาหการ|ช่างเทคนิคระบบอัตโนมัติ|เจ้าหน้าที่ซ่อมบำรุง|หัวหน้างานผลิต",
    "Industrial technologist|Automation technician|Maintenance officer|Production lead",
  ),
  arch: x(
    "การออกแบบสถาปัตยกรรม เขียนแบบ ทฤษฎีสถาปัตยกรรม และโครงสร้างอาคาร",
    "Architectural design, drafting, architectural theory and building structures.",
    "สถาปนิก|นักออกแบบภายใน|ผู้ควบคุมงาน|นักออกแบบภาพสามมิติ",
    "Architect|Interior designer|Site supervisor|3D visualiser",
  ),

  // คณะมนุษยศาสตร์และสังคมศาสตร์
  design: x(
    "การออกแบบกราฟิก ภาพประกอบ อัตลักษณ์แบรนด์ และสื่อดิจิทัล",
    "Graphic design, illustration, brand identity and digital media.",
    "นักออกแบบกราฟิก|นักวาดภาพประกอบ|นักออกแบบ UI|อาร์ตไดเรกเตอร์",
    "Graphic designer|Illustrator|UI designer|Art director",
  ),
  violin: x(
    "การปฏิบัติเครื่องดนตรีตะวันตก ทฤษฎี การเรียบเรียง และการแสดงวงดนตรี",
    "Western instrumental performance, theory, arranging and ensemble playing.",
    "นักดนตรี|ครูสอนดนตรี|ผู้เรียบเรียงเสียงประสาน|ผู้ควบคุมวง",
    "Musician|Music teacher|Arranger|Conductor",
  ),
  polsci: x(
    "การเมืองการปกครอง ความสัมพันธ์ระหว่างประเทศ และนโยบายสาธารณะ",
    "Politics and government, international relations and public policy.",
    "ข้าราชการ|ปลัดอำเภอ|นักวิเคราะห์นโยบาย|เจ้าหน้าที่องค์การระหว่างประเทศ",
    "Civil servant|District officer|Policy analyst|International-organisation officer",
  ),
  community: x(
    "การทำงานกับชุมชน การวางแผนพัฒนาท้องถิ่น และโครงการสวัสดิการสังคม",
    "Working with communities, local development planning and social-welfare projects.",
    "นักพัฒนาชุมชน|เจ้าหน้าที่ อปท.|เจ้าหน้าที่มูลนิธิ|นักพัฒนาสังคม",
    "Community developer|Local-government officer|Foundation officer|Social developer",
  ),
  english: x(
    "ภาษาอังกฤษเชิงลึก วรรณกรรม การแปล และการสื่อสารข้ามวัฒนธรรม",
    "Advanced English, literature, translation and intercultural communication.",
    "นักแปล|ล่าม|เจ้าหน้าที่ต่างประเทศ|นักเขียนคอนเทนต์ภาษาอังกฤษ",
    "Translator|Interpreter|International-relations officer|English content writer",
  ),
  theatre: x(
    "นาฏศิลป์ การแสดง การกำกับ และการจัดการการแสดงบนเวที",
    "Dance, acting, directing and stage production.",
    "นักแสดง|ผู้กำกับการแสดง|นักออกแบบท่าเต้น|ผู้จัดการเวที",
    "Performer|Director|Choreographer|Stage manager",
  ),
  chinese: x(
    "ภาษาจีนกลางเพื่อการทำงาน การค้าไทย-จีน และวัฒนธรรมจีน",
    "Mandarin for work, Thai-Chinese trade and Chinese culture.",
    "ล่ามภาษาจีน|เจ้าหน้าที่ประสานงานการค้า|มัคคุเทศก์ภาษาจีน|ครูภาษาจีน",
    "Chinese interpreter|Trade coordinator|Chinese-speaking guide|Chinese teacher",
  ),
  library: x(
    "การจัดการห้องสมุด การจัดระบบสารสนเทศ และการสอนการรู้สารสนเทศ",
    "Library management, organising information and teaching information literacy.",
    "บรรณารักษ์|ครูบรรณารักษ์|นักจัดการสารสนเทศ|นักเอกสารสนเทศ",
    "Librarian|School librarian|Information manager|Archivist",
  ),
  thai: x(
    "ภาษาและวรรณคดีไทย การเขียนเชิงสร้างสรรค์ และการใช้ภาษาในสื่อ",
    "Thai language and literature, creative writing and language in the media.",
    "นักเขียน|บรรณาธิการ|นักพิสูจน์อักษร|ผู้ประกาศ",
    "Writer|Editor|Proofreader|Announcer",
  ),
  bizEnglish: x(
    "ภาษาอังกฤษสำหรับธุรกิจ การนำเสนอ การเขียนจดหมาย และการเจรจาระดับสากล",
    "English for business: presenting, writing correspondence and international negotiation.",
    "เจ้าหน้าที่ประสานงานต่างประเทศ|เลขานุการ|เจ้าหน้าที่นำเข้า-ส่งออก|เจ้าหน้าที่บริการลูกค้า",
    "International coordinator|Executive secretary|Import-export officer|Customer-service officer",
  ),
  geo: x(
    "ภูมิศาสตร์ แผนที่ GIS การรับรู้จากระยะไกล และการวิเคราะห์เชิงพื้นที่",
    "Geography, mapping, GIS, remote sensing and spatial analysis.",
    "นักภูมิสารสนเทศ|นักวิเคราะห์ GIS|นักผังเมือง|เจ้าหน้าที่สำรวจ",
    "Geoinformatics specialist|GIS analyst|Urban planner|Survey officer",
  ),
  pubadmin: x(
    "การบริหารงานภาครัฐ การคลัง ทรัพยากรบุคคลภาครัฐ และการบริการสาธารณะ",
    "Public-sector management, public finance, public HR and public services.",
    "ข้าราชการ|เจ้าหน้าที่ อปท.|นักวิเคราะห์นโยบายและแผน|เจ้าหน้าที่บริหารงานทั่วไป",
    "Civil servant|Local-government officer|Policy and planning analyst|Administrative officer",
  ),
  law: x(
    "กฎหมายแพ่ง อาญา มหาชน วิธีพิจารณาความ และการว่าความ",
    "Civil, criminal and public law, procedure and advocacy.",
    "ทนายความ|นิติกร|อัยการ/ผู้พิพากษา (สอบเพิ่ม)|ที่ปรึกษากฎหมาย",
    "Lawyer|Legal officer|Prosecutor or judge (further exams)|Legal adviser",
  ),
  lotus: x(
    "พุทธศาสนา ปรัชญา และการนำหลักธรรมมาพัฒนาชุมชนและท้องถิ่น",
    "Buddhism, philosophy and applying Buddhist principles to local development.",
    "นักพัฒนาชุมชน|นักวิชาการศาสนา|เจ้าหน้าที่วัฒนธรรม|วิทยากรฝึกอบรม",
    "Community developer|Religious-studies officer|Cultural officer|Trainer",
  ),

  // คณะวิทยาศาสตร์และเทคโนโลยี
  env: x(
    "ระบบนิเวศ มลพิษ การจัดการขยะและน้ำ และการอนุรักษ์ทรัพยากร",
    "Ecosystems, pollution, waste and water management and conservation.",
    "นักวิชาการสิ่งแวดล้อม|เจ้าหน้าที่ความปลอดภัยและสิ่งแวดล้อม|นักวิเคราะห์คุณภาพน้ำ|ที่ปรึกษาสิ่งแวดล้อม",
    "Environmental scientist|EHS officer|Water-quality analyst|Environmental consultant",
  ),
  math: x(
    "คณิตศาสตร์บริสุทธิ์และประยุกต์ สถิติ และการสร้างแบบจำลอง",
    "Pure and applied mathematics, statistics and modelling.",
    "นักคณิตศาสตร์|นักสถิติ|นักวิเคราะห์ข้อมูล|นักคณิตศาสตร์ประกันภัย",
    "Mathematician|Statistician|Data analyst|Actuary",
  ),
  animation: x(
    "แอนิเมชัน 2D/3D โมเดลสามมิติ วิชวลเอฟเฟกต์ และการผลิตสื่อมัลติมีเดีย",
    "2D and 3D animation, 3D modelling, visual effects and multimedia production.",
    "แอนิเมเตอร์|นักสร้างโมเดล 3D|นักทำวิชวลเอฟเฟกต์|นักพัฒนาเกม",
    "Animator|3D modeller|VFX artist|Game developer",
  ),
  agri: x(
    "เกษตรอัจฉริยะ ระบบให้น้ำอัตโนมัติ โดรนการเกษตร และการผลิตพืชสมัยใหม่",
    "Smart farming, automated irrigation, agricultural drones and modern crop production.",
    "นักวิชาการเกษตร|เกษตรกรรุ่นใหม่|ผู้จัดการฟาร์ม|เจ้าหน้าที่ส่งเสริมการเกษตร",
    "Agricultural scientist|Smart farmer|Farm manager|Agricultural extension officer",
  ),
  bio: x(
    "จุลชีววิทยา เทคโนโลยีชีวภาพ การพัฒนาผลิตภัณฑ์ชีวภาพ และการทำธุรกิจ",
    "Microbiology, biotechnology, bioproduct development and running a business.",
    "นักเทคโนโลยีชีวภาพ|นักวิจัยและพัฒนาผลิตภัณฑ์|เจ้าหน้าที่ควบคุมคุณภาพ|ผู้ประกอบการ",
    "Biotechnologist|R&D scientist|Quality-control officer|Entrepreneur",
  ),
  cs: x(
    "การเขียนโปรแกรม โครงสร้างข้อมูล อัลกอริทึม AI และการพัฒนาซอฟต์แวร์",
    "Programming, data structures, algorithms, AI and software development.",
    "นักพัฒนาซอฟต์แวร์|นักวิทยาศาสตร์ข้อมูล|วิศวกร AI|นักทดสอบระบบ",
    "Software developer|Data scientist|AI engineer|QA tester",
  ),
  it: x(
    "เครือข่าย ฐานข้อมูล เว็บและแอปพลิเคชัน และความปลอดภัยไซเบอร์",
    "Networks, databases, web and app development, and cybersecurity.",
    "นักพัฒนาเว็บ|ผู้ดูแลระบบ|ผู้ดูแลฐานข้อมูล|นักความปลอดภัยไซเบอร์",
    "Web developer|System administrator|Database administrator|Cybersecurity analyst",
  ),
  cosmetic: x(
    "เคมีเครื่องสำอาง การตั้งตำรับ การทดสอบความปลอดภัย และกฎหมายเครื่องสำอาง",
    "Cosmetic chemistry, formulation, safety testing and cosmetics regulation.",
    "นักวิทยาศาสตร์เครื่องสำอาง|นักพัฒนาสูตร|เจ้าหน้าที่ขึ้นทะเบียน อย.|เจ้าของแบรนด์",
    "Cosmetic scientist|Formulator|Regulatory officer|Brand owner",
  ),
  food: x(
    "วิทยาศาสตร์อาหาร การแปรรูป ความปลอดภัยอาหาร และการพัฒนาธุรกิจอาหาร",
    "Food science, processing, food safety and building a food business.",
    "นักเทคโนโลยีอาหาร|นักพัฒนาผลิตภัณฑ์อาหาร|เจ้าหน้าที่ควบคุมคุณภาพ|ผู้ประกอบการอาหาร",
    "Food technologist|Food product developer|Quality-control officer|Food entrepreneur",
  ),
  thaimed: x(
    "เวชกรรมไทย เภสัชกรรมไทย การนวดไทย และสมุนไพร เพื่อสอบใบประกอบวิชาชีพ",
    "Thai medicine, Thai pharmacy, Thai massage and herbs, preparing for the licence exam.",
    "แพทย์แผนไทยประยุกต์|นักวิจัยสมุนไพร|เจ้าของคลินิกแผนไทย|เจ้าหน้าที่ รพ.สต.",
    "Applied Thai traditional medicine practitioner|Herbal researcher|Thai-medicine clinic owner|Community health officer",
  ),
  culinary: x(
    "การประกอบอาหารไทยและสากล เบเกอรี การบริการอาหาร และการจัดการครัว",
    "Thai and international cooking, bakery, food service and kitchen management.",
    "เชฟ|ผู้จัดการร้านอาหาร|นักพัฒนาเมนู|เจ้าของธุรกิจอาหาร",
    "Chef|Restaurant manager|Menu developer|Food-business owner",
  ),
};

/** ชื่อปริญญาเต็ม ตามตัวย่อใน programs.js */
export const DEGREE_FULL = {
  "ค.บ.": { th: "ครุศาสตรบัณฑิต", en: "Bachelor of Education" },
  "วท.บ.": { th: "วิทยาศาสตรบัณฑิต", en: "Bachelor of Science" },
  "ศศ.บ.": { th: "ศิลปศาสตรบัณฑิต", en: "Bachelor of Arts" },
  "บธ.บ.": { th: "บริหารธุรกิจบัณฑิต", en: "Bachelor of Business Administration" },
  "บช.บ.": { th: "บัญชีบัณฑิต", en: "Bachelor of Accountancy" },
  "ศ.บ.": { th: "เศรษฐศาสตรบัณฑิต", en: "Bachelor of Economics" },
  "นศ.บ.": { th: "นิเทศศาสตรบัณฑิต", en: "Bachelor of Communication Arts" },
  "วศ.บ.": { th: "วิศวกรรมศาสตรบัณฑิต", en: "Bachelor of Engineering" },
  "ทล.บ.": { th: "เทคโนโลยีบัณฑิต", en: "Bachelor of Technology" },
  "สถ.บ.": { th: "สถาปัตยกรรมศาสตรบัณฑิต", en: "Bachelor of Architecture" },
  "ศป.บ.": { th: "ศิลปกรรมศาสตรบัณฑิต", en: "Bachelor of Fine and Applied Arts" },
  "ศล.บ.": { th: "ศิลปบัณฑิต", en: "Bachelor of Fine Arts" },
  "ดศ.บ.": { th: "ดุริยางคศาสตรบัณฑิต", en: "Bachelor of Music" },
  "ร.บ.": { th: "รัฐศาสตรบัณฑิต", en: "Bachelor of Political Science" },
  "รป.บ.": { th: "รัฐประศาสนศาสตรบัณฑิต", en: "Bachelor of Public Administration" },
  "น.บ.": { th: "นิติศาสตรบัณฑิต", en: "Bachelor of Laws" },
  "พทป.บ.": { th: "การแพทย์แผนไทยประยุกต์บัณฑิต", en: "Bachelor of Applied Thai Traditional Medicine" },
};
