// ทารกไม่พูด (B45)
import { STAGE_AGES, AFTERLIFE_STAGE } from './vocab.mjs';
import { isObj, list, effectSites, choicesOf } from './util.mjs';

// ทารก (B45): การ์ดที่ออกได้ตอนอายุ ≤ INFANT_MAX ตัวเลือกเป็นปฏิกิริยาเท่านั้น (ร้อง · หลับ · กอด) ไม่มีคำพูด/คำขอ
// "ร้อง" ไม่อยู่ในรายการ — ร้องไห้/ร้องหาเป็นปฏิกิริยาทารก · ขอ ไม่จับ ของ (ขอบคุณ/ขอนั่ง เป็นคำพูดจริง จับด้วย) · สัญญา ไม่จับ สัญญาณ
const INFANT_MAX = 4;
const SPEECH = /พูด|บอก|ถาม|ตะโกน|ชวน|อ้อน|ขอ(?!ง)|เรียก|ปฏิเสธ|สัญญา(?!ณ)|เถียง|ต่อรอง|[“”"]/u;

// อายุต่ำสุดที่การ์ดออกได้ · การ์ดที่ไม่มีช่วงอายุและไม่อยู่กองสุ่ม (ไม่มี weight/era) ออกทาง next/schedules เท่านั้น ⇒ อายุตามการ์ดแม่ + ปีที่เลื่อน
// ระหว่างชาติเป็นวิญญาณในฉากตำนาน ไม่ใช่ร่างทารก (เจ้าของเคาะ) · when.school = วัยเรียนแล้ว
function minAges(events) {
  const parents = new Map();
  const link = (to, from, delay) => typeof to === 'string' && parents.set(to, [...(parents.get(to) ?? []), [from, delay]]);
  for (const { e } of events) {
    for (const { node } of effectSites(e)) {
      link(node.next, e, 0);
      for (const s of list(node.schedules)) if (isObj(s)) link(s.event, e, list(s.after_years)[0] ?? 0);
    }
  }
  const memo = new Map();
  const min = (e, seen) => {
    if (memo.has(e)) return memo.get(e);
    if (seen.has(e)) return Infinity;
    seen.add(e);
    const w = isObj(e.when) ? e.when : {};
    const from = STAGE_AGES[e.stage]?.[0] ?? 0;
    const ps = parents.get(e.id);
    let a;
    if (e.stage === AFTERLIFE_STAGE || w.school) a = Infinity;
    else if (Number.isInteger(e.at_age)) a = e.at_age;
    else if (Array.isArray(w.age) && Number.isInteger(w.age[0])) a = w.age[0];
    else if (e.weight !== undefined || e.era !== undefined || !ps) a = from;
    else a = Math.min(...ps.map(([p, d]) => min(p, seen) + d));
    memo.set(e, a);
    return a;
  };
  return (e) => min(e, new Set());
}

export const rules = [
  {
    id: 'infant-speech',
    desc: `การ์ดที่ออกได้ตอนอายุ ≤${INFANT_MAX} (ช่วงอายุ · ช่วงวัย · หรือการ์ดแม่ที่ next/schedules มา) ตัวเลือกห้ามมีคำพูด/คำขอ — ทารกตอบด้วยปฏิกิริยา (B45)`,
    all(events, ctx, r) {
      const minAge = minAges(events);
      for (const x of events) {
        const a = minAge(x.e);
        if (a > INFANT_MAX) continue;
        for (const { c, path } of choicesOf(x.e)) {
          for (const k of ['text', 'label']) if (typeof c[k] === 'string' && SPEECH.test(c[k])) r(x, `${path}.${k}`, `ออกได้ตั้งแต่อายุ ${a} แต่ตัวเลือกมีคำพูด/คำขอ «${c[k]}» — เขียนเป็นปฏิกิริยาทารก หรือเลื่อนอายุเริ่มเป็น ${INFANT_MAX + 1}`);
        }
      }
    },
  },
];
