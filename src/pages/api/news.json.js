// GET /api/news.json?category=news&q=คำค้น&page=1&perPage=12
import { listNews } from "../../lib/news.js";

export const prerender = false;

export async function GET({ url }) {
  const p = url.searchParams;
  const result = await listNews({
    category: p.get("category") || undefined,
    q: p.get("q") || undefined,
    page: p.get("page"),
    perPage: p.get("perPage"),
  });
  return new Response(JSON.stringify(result), {
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=60" },
  });
}
