// ยอดผู้เข้าชม
// GET  /api/visits.json  -> { today, month, total }
// POST /api/visits.json  -> นับเพิ่ม 1 ครั้ง แล้วคืนยอดล่าสุด (เรียกครั้งเดียวต่อ session จากเบราว์เซอร์)
import { addVisit, getVisitStats } from "../../lib/visits.js";

export const prerender = false;

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

export async function GET() {
  try {
    return json(await getVisitStats());
  } catch {
    return json({ error: "unavailable" }, 503);
  }
}

export async function POST({ request }) {
  // รับเฉพาะคำขอจากหน้าเว็บของเราเอง (กันเว็บอื่นยิงปั๊มยอด)
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return json({ error: "forbidden" }, 403);
  try {
    await addVisit();
    return json(await getVisitStats());
  } catch {
    return json({ error: "unavailable" }, 503);
  }
}
