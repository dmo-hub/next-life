// ป้าย "ยังไม่เคยลอง" (tld 371): จำตัวเลือกที่กดข้ามชีวิต แล้วบอกบนปุ่มของการ์ดที่เคยเจอในชีวิตก่อน
// อ่านการ์ดอย่างเดียว ไม่แตะสุ่ม/ไม่เข้าเซฟชีวิต ⇒ ผลเกม/บอทไม่ขยับ · ไม่มีที่เก็บ (เครื่องใหม่/เซฟเก่า) = ไม่ขึ้นป้าย ไม่เดาว่าเคยเจอ
// ที่เก็บเป็น object ล้วน (ห้าม Map/Set — JSON.stringify ทำเป็น {} แล้วโหลดกลับว่างเงียบ)
export const UNTRIED_KEY = 'next-life-untried-v1';
export const UNTRIED_TEXT = 'ยังไม่เคยลอง';
// การ์ดละ 1 แถวเล็ก ๆ — กันที่เก็บบวมถ้าเนื้อหาโตหลายพันใบ · เกินแล้วตัดแถวที่เก่าสุด (ลำดับคีย์ตามเวลาเพิ่ม)
const UNTRIED_CAP = 4000;

const fresh = () => ({ v: 1, c: {} });

// แถวของการ์ด: { l: ชีวิตล่าสุดที่เจอ, r: 1 = เคยเจอก่อนชีวิต l, p: [index ตัวเลือกที่เคยกด] }
// เบราว์เซอร์ปิดที่เก็บ: แค่อ่านตัวแปร localStorage ก็ throw ก่อนถึง try ของตัวอ่าน/เขียน — ผู้เรียกส่งทางอ่านมาแทนตัวแปร
export function untriedStore(get) {
  try {
    return get();
  } catch {
    return null;
  }
}

export function untriedRead(storage) {
  try {
    const o = JSON.parse(storage.getItem(UNTRIED_KEY));
    if (!o || typeof o !== 'object' || Array.isArray(o) || !o.c || typeof o.c !== 'object' || Array.isArray(o.c)) return fresh();
    return o;
  } catch {
    return fresh();
  }
}

export function untriedWrite(storage, store) {
  try {
    const ids = Object.keys(store.c);
    for (const id of ids.slice(0, Math.max(0, ids.length - UNTRIED_CAP))) delete store.c[id];
    storage.setItem(UNTRIED_KEY, JSON.stringify(store));
  } catch {
    // ไม่มีที่เก็บ — แค่ไม่มีป้าย เกมเล่นต่อตามเดิม
  }
}

// กดตัวเลือก i ของการ์ด id ในชีวิต life · แถวเก่าที่ข้อมูลเสีย (p ไม่ใช่อาร์เรย์) เริ่มแถวใหม่แทนพัง
export function untriedNote(store, id, i, life) {
  const e = Object.hasOwn(store.c, id) ? store.c[id] : null;
  if (!e || !Array.isArray(e.p)) {
    store.c[id] = { l: life, r: 0, p: [i] };
    return store;
  }
  if (e.l !== life) {
    e.r = 1;
    e.l = life;
  }
  if (!e.p.includes(i)) e.p.push(i);
  return store;
}

// index ตัวเลือก (0..n-1) ที่ต้องขึ้นป้าย · ต้องเคยเจอการ์ดนี้ในชีวิตก่อนหน้า (ไม่ใช่ชีวิตนี้) และยังไม่เคยกดตัวนั้นเลย
export function untriedMarks(store, id, n, life) {
  const e = Object.hasOwn(store.c, id) ? store.c[id] : null;
  if (!e || !Array.isArray(e.p) || !(e.r === 1 || e.l !== life)) return [];
  return Array.from({ length: n }, (_, i) => i).filter((i) => !e.p.includes(i));
}
