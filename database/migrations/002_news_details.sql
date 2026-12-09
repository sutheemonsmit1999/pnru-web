-- ข้อมูลเพิ่มของข่าว: ใช้ใน popup ข่าว (หน้าแรก, หน้า /news) และหน้าอ่านข่าวแบบเต็ม
-- ทุกช่องเว้นว่างได้ ข่าวที่ไม่มีข้อมูลก็ไม่แสดงส่วนนั้น
--
--   doc_no    เลขที่ประกาศ เช่น 123/2569
--   issuer    หน่วยงานที่ออกประกาศ เช่น กองกลาง สำนักงานอธิการบดี
--   closes_at วันปิดรับ (สมัครเรียน สมัครงาน ยื่นซอง) ใช้แสดงป้าย "เปิดรับถึง" / "ปิดรับแล้ว"
--   details   ข้อมูลเฉพาะหมวด (JSON) ชื่อ key ดูใน src/lib/news-info.js เช่น
--             จัดซื้อจัดจ้าง {"type": "price", "method": "e-bidding", "budget": 1500000, "egp": "69019000000"}
--             รับสมัครนักศึกษา {"level": "ปริญญาตรี ภาคปกติ", "round": "รอบรับตรง 2"}
--             ร่วมงานกับเรา {"position": "อาจารย์", "seats": 3}
--             ประกาศมหาวิทยาลัย {"effective": "2026-12-01"}
--   links     ปุ่มลิงก์และไฟล์แนบ (JSON) [{"label": "ประกาศฉบับเต็ม", "url": "/uploads/a.pdf", "kind": "pdf"}]
--             kind: pdf = ไฟล์เอกสาร, link = ลิงก์ไปหน้าเว็บ
ALTER TABLE news
  ADD COLUMN doc_no    VARCHAR(100) NULL AFTER excerpt,
  ADD COLUMN issuer    VARCHAR(200) NULL AFTER doc_no,
  ADD COLUMN closes_at DATETIME     NULL AFTER issuer,
  ADD COLUMN details   JSON         NULL AFTER closes_at,
  ADD COLUMN links     JSON         NULL AFTER details;
