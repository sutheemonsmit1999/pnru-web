// หัวใจของช่องค้นหา: ให้คะแนนว่าแต่ละรายการตรงกับคำค้นแค่ไหน และบอกตำแหน่งที่ต้องไฮไลต์
// ใช้ได้ทั้งในเบราว์เซอร์ (SearchPalette.astro) และทดสอบด้วย node ตรงๆ
//
// ลำดับการเจอ (คะแนนมากอยู่บน)
//   1. ชื่อรายการมีคำนั้นตรงๆ          เช่น "คลัง" เจอ "กองคลัง"
//   2. คำค้นเพิ่มเติมมีคำนั้น             เช่น "การเงิน" เจอ "กองคลัง" (จาก search-keywords.js)
//   3. คำใกล้เคียง (พิมพ์ผิดนิดหน่อย)   เช่น "การเงน" "ตารางเรีน"
// พิมพ์หลายคำคั่นด้วยเว้นวรรค = ต้องเจอทุกคำ

const SKIP = /[\s.\-_/()·,'"]/; // ตัวที่ไม่นับตอนเทียบ ("e service" = "e-Service", "กยศ" = "กยศ.")

/** ตัดตัวที่ไม่นับออก และจำว่าแต่ละตัวมาจากตำแหน่งไหนของข้อความเดิม (ไว้ไฮไลต์) */
export function fold(s) {
  const lower = s.toLowerCase();
  let text = "";
  const map = [];
  for (let i = 0; i < lower.length; i++) {
    if (SKIP.test(lower[i])) continue;
    text += lower[i];
    map.push(i);
  }
  return { text, map };
}

/** ความเหมือนของ 2 คำ จากคู่ตัวอักษรติดกันที่ตรงกัน (0 = ไม่เหมือนเลย, 1 = เหมือนทุกตัว) */
export function similarity(a, b) {
  if (a === b) return 1;
  if (a.length < 2 || b.length < 2) return 0;
  const pairs = new Map();
  for (let i = 0; i < a.length - 1; i++) {
    const p = a.slice(i, i + 2);
    pairs.set(p, (pairs.get(p) ?? 0) + 1);
  }
  let same = 0;
  for (let i = 0; i < b.length - 1; i++) {
    const p = b.slice(i, i + 2);
    const n = pairs.get(p);
    if (n) {
      same++;
      pairs.set(p, n - 1);
    }
  }
  return (2 * same) / (a.length - 1 + b.length - 1);
}

// สระบน-ล่างและวรรณยุกต์ไทย: ไฮไลต์ห้ามตัดกลางตัวพวกนี้ ไม่งั้นสระจะหลุดจากพยัญชนะ
const THAI_MARK = /[ัิ-ฺ็-๎]/;

const NEAR = 0.65; // เหมือนกันอย่างน้อยเท่านี้ถึงนับว่า "ใกล้เคียง"

/** หาช่วงในข้อความที่คล้ายคำค้นมากที่สุด (ลองช่วงยาวเท่าคำค้น และยาวกว่า 1 ตัว เผื่อพิมพ์ตกไป) */
function bestWindow(text, tok) {
  let best = { sim: 0, at: -1, len: 0 };
  for (let len = tok.length; len <= tok.length + 1; len++) {
    for (let at = 0; at + len <= text.length; at++) {
      const sim = similarity(tok, text.slice(at, at + len));
      if (sim > best.sim) best = { sim, at, len };
    }
  }
  return best;
}

/**
 * ให้คะแนน 1 รายการ
 * @param {{ t: string, k?: string }} item  t = ชื่อที่แสดง, k = คำค้นเพิ่มเติม (คั่นด้วยเว้นวรรค)
 * @param {string[]} tokens  คำค้นที่ผ่าน fold แล้ว
 * @returns {null | { score: number, ranges: [number, number][], via: string, near: boolean }}
 *   ranges = ช่วงในชื่อที่ต้องไฮไลต์, via = คำค้นเพิ่มเติมที่ทำให้เจอ (ถ้าชื่อไม่มีคำนั้น)
 */
export function matchItem(item, tokens) {
  const title = fold(item.t);
  const words = (item.k ?? "").split(/\s+/).filter(Boolean);
  let score = 0;
  let via = "";
  let near = false;
  const ranges = [];
  const mark = (at, len) => {
    let start = title.map[at];
    let end = title.map[at + len - 1] + 1;
    while (start > 0 && THAI_MARK.test(item.t[start])) start--;
    while (end < item.t.length && THAI_MARK.test(item.t[end])) end++;
    ranges.push([start, end]);
  };

  for (const tok of tokens) {
    // 1) ชื่อมีคำนี้ตรงๆ
    const at = title.text.indexOf(tok);
    if (at !== -1) {
      score += 100 + (at === 0 ? 30 : 0) + (tok.length / title.text.length) * 20;
      mark(at, tok.length);
      continue;
    }
    // 2) คำค้นเพิ่มเติมมีคำนี้
    const word = words.find((w) => fold(w).text.includes(tok));
    if (word) {
      score += 60;
      via ||= word;
      continue;
    }
    // 3) ใกล้เคียง: คำสั้นกว่า 3 ตัวเดาไม่ได้ ข้ามไป
    if (tok.length < 3) return null;
    const win = bestWindow(title.text, tok);
    const kw = words
      .map((w) => ({ w, sim: similarity(tok, fold(w).text) }))
      .reduce((a, b) => (b.sim > a.sim ? b : a), { w: "", sim: 0 });
    if (Math.max(win.sim, kw.sim) < NEAR) return null;
    near = true;
    if (win.sim >= kw.sim) {
      score += 40 * win.sim;
      mark(win.at, win.len);
    } else {
      score += 30 * kw.sim;
      via ||= kw.w;
    }
  }
  return { score, ranges: mergeRanges(ranges), via, near };
}

function mergeRanges(list) {
  const out = [];
  for (const r of list.sort((a, b) => a[0] - b[0])) {
    const last = out.at(-1);
    // ห่างกันแค่ 1 ตัว (เช่น ขีดใน e-Service) ให้รวมเป็นไฮไลต์เดียว
    if (last && r[0] <= last[1] + 1) last[1] = Math.max(last[1], r[1]);
    else out.push([...r]);
  }
  return out;
}

/**
 * ค้นทั้งรายการ เรียงคะแนนมากไปน้อย
 * คำใกล้เคียงใช้เป็นตัวสำรองเท่านั้น: ถ้ามีรายการที่ตรงจริงอยู่แล้ว จะไม่แสดงรายการที่แค่ "คล้าย"
 * (กันกรณี "การเงิน" ไปเจอ "การเดินทาง")
 */
export function search(items, query, limit = 12) {
  const tokens = query
    .split(/\s+/)
    .map((w) => fold(w).text)
    .filter(Boolean);
  if (!tokens.length) return [];
  const found = items.map((item, i) => ({ item, i, m: matchItem(item, tokens) })).filter((r) => r.m);
  const exact = found.filter((r) => !r.m.near);
  return (exact.length ? exact : found)
    .sort((a, b) => b.m.score - a.m.score || a.item.t.length - b.item.t.length || a.i - b.i)
    .slice(0, limit)
    .map(({ item, m }) => ({ ...item, ...m }));
}
