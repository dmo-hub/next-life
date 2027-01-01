// ชุดตัวเลือกบนการ์ดผล (ui-redo 343): คีย์หมวด · เลือกแบบของชุด · ช่องบนการ์ด
import { makeRng, mixSeed, hashStr } from './rng.mjs';

// ค่าที่ใช้ซอยหมวดดี/ร้าย/ทั่วไป · ลำดับ = ลำดับตัดสินตอนเสมอ (325)
export const RESULT_STATS = ['health', 'happiness', 'knowledge', 'relations', 'money'];
// |เงิน| เทียบรายได้ปี: ต่ำกว่าค่าแรก = ระดับ 1 · ต่ำกว่าค่าที่สอง = 2 · ที่เหลือ = 3 (325)
export const RESULT_MONEY_STEPS = [0.5, 1.5];
const RESULT_SALT = 0x2c9277b5;
// หมวดที่ซอยตามค่า → คะแนนของค่า (บวกเท่านั้นที่นับ)
const RESULT_SCORE = { good: (v) => v, bad: (v) => -v, mid: (v) => Math.abs(v) };

export const resultMoneyLevel = (ratio) => (ratio ? Math.sign(ratio) * (1 + RESULT_MONEY_STEPS.filter((x) => Math.abs(ratio) >= x).length) : 0);

// levels = {ค่า: ระดับ ±} ที่ผู้เรียกตัดค่าซ่อนออกแล้ว · หมวดอื่นนอกจากดี/ร้าย/ทั่วไปใช้ป้ายตรง ๆ
export function resultKey(tag, levels = {}) {
  const score = RESULT_SCORE[tag];
  if (!score) return tag;
  let best = null;
  let top = 0;
  for (const k of RESULT_STATS) {
    const s = score(levels[k] ?? 0);
    if (s > top) [best, top] = [k, s];
  }
  return best ? `${tag}/${best}` : tag;
}

// ชุดรายการ์ดทับชุดตามหมวด (326) · แบบที่ช่วงวัยไม่ตรงไม่นับ · เลือกจาก seed+อายุ+ชื่อชุด ไม่ดึง st.rng
// แบบที่ใส่ on = ใช้เฉพาะผลที่หมวดตรง (ชื่อหมวด หรือ หมวด/ค่า) · ผลชนะของการ์ดบางใบตกหมวด mid ไม่ใช่ good จึงให้ชุดระบุเอง
// ลำดับ: รหัสตรง+หมวด → รหัสตรง → คีย์รวม (ลงท้าย *) +หมวด → คีย์รวม → ชุดตามหมวด
const onList = (on) => (on === undefined ? null : [].concat(on));
const onFits = (v, key) => onList(v.on)?.some((o) => o === key || o === key?.split('/')[0]);
export function resultVariant(data, key, evId, age, seed) {
  const cards = data?.cards;
  const wild = typeof evId === 'string' && cards ? Object.keys(cards).filter((k) => k.endsWith('*') && evId.startsWith(k.slice(0, -1))).sort((a, b) => b.length - a.length) : [];
  const sources = [[evId, cards?.[evId]], ...wild.map((k) => [k, cards[k]]), [key, data?.sets?.[key]]];
  for (const [name, variants] of sources) {
    const inAge = variants?.filter((v) => !v.ages || (age >= v.ages[0] && age <= v.ages[1]));
    for (const fit of [inAge?.filter((v) => onFits(v, key)), inAge?.filter((v) => v.on === undefined)]) {
      if (fit?.length) return fit[makeRng(mixSeed(mixSeed(seed ^ RESULT_SALT, age), hashStr(name))).int(0, fit.length - 1)];
    }
  }
  return null;
}

// ช่องบนการ์ดผลตอนสร้าง: มีชุดเท่านั้นถึงมีช่อง ⇒ เนื้อหาไม่มีชุด = state เท่าเดิม
export const resultSlot = (st, key, evId) => (resultVariant(st.content.resultChoices, key, evId, st.age, st.seed) ? { rc: key } : {});

// คะแนนชีวิต (ใบ 84 · B24): น้ำหนักถ่วง percentile ของแต่ละด้านในแถวปีเกิดเดียวกัน ไม่ใช่ถ่วงค่าดิบ (หน่วยคนละแบบ)
// groups = ฐานะเกิดสูงสุดของแต่ละกลุ่ม (ดัชนี CLASSES) เทียบกันเฉพาะคนเกิดฐานะใกล้กัน ไม่งั้นฐานะเกิดชี้ขาดคะแนน (decisions 713)
// version ขยับทุกครั้งที่แก้ค่าดิบ น้ำหนัก หรือกลุ่ม — ตารางใน data/ ที่สร้างจากรุ่นเก่าใช้เทียบต่อไม่ได้
export const LIFE_SCORE = { version: 2, groups: [3, 6, 9], weights: { happiness: 0.25, health: 0.2, estate: 0.15, merit: 0.15, relations: 0.25 } };

// ค่าดิบ 5 ด้านของชีวิตที่จบแล้ว · units = legacyUnits(st, 1) ผู้เรียกส่งมา (import afterlife ที่นี่ = วนกลับมา life)
// verdict = คำตัดสินของชาติไทย (af.thaiVerdict) · ยังไม่ผ่านศาล = null เพราะบัญชีบุญบาปห้ามรั่วก่อนเฉลย
export function lifeScore(st, verdict, units) {
  if (!verdict) return null;
  const avg = (k) => st.statTrail.reduce((s, p) => s + p[k], 0) / st.statTrail.length;
  return { happiness: avg('happiness'), health: avg('health'), estate: Math.log1p(Math.max(0, units)), merit: verdict.net, relations: avg('relations') };
}

// ตำแหน่ง 0–100 ของค่าในจุดตัด p0–p100 · ค่าที่ซ้ำหลายจุดตัด (เช่นไม่มีทรัพย์) = กลางช่วงที่ซ้ำ ไม่ใช่ขอบ
export function lifeRank(cuts, v) {
  const top = cuts.length - 1;
  if (v < cuts[0]) return 0;
  if (v > cuts[top]) return 100;
  // จำนวนจุดตัดที่น้อยกว่า v (strict) หรือไม่เกิน v
  const count = (strict) => {
    let lo = 0;
    let hi = cuts.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (strict ? cuts[mid] < v : cuts[mid] <= v) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };
  const first = count(true);
  const last = count(false) - 1;
  const at = first <= last ? (first + last) / 2 : last + (v - cuts[last]) / (cuts[first] - cuts[last]);
  return (at / top) * 100;
}

// คะแนนรวม = ผลถ่วงน้ำหนักของตำแหน่งแต่ละด้าน
export const lifeTotal = (cuts, raw) => Object.entries(LIFE_SCORE.weights).reduce((s, [k, w]) => s + w * lifeRank(cuts[k], raw[k]), 0);

// แถวของกลุ่มฐานะเกิด + ปีเกิดในตาราง data/life-pct.json · cls = st.standing[0].cls · เลยปีสุดท้าย = แถวท้าย (ยุคอนาคต)
export function lifeRow(table, birthYear, cls) {
  const { rows } = table.groups.find((g) => cls <= g.cls);
  return rows.find((r) => birthYear <= r.to) ?? rows.at(-1);
}

// ชีวิตนี้อยู่เหนือกี่ % ของคนเกิดช่วงเดียวกันที่ฐานะเกิดใกล้กันในตาราง
export function lifePercent(table, birthYear, cls, raw) {
  const { cuts } = lifeRow(table, birthYear, cls);
  return lifeRank(cuts.total, lifeTotal(cuts, raw));
}

// กล่องสรุปชีวิตบนการ์ดส่งไปเกิด (ใบ 86) · ไม่มีตารางหรือยังไม่เฉลยบัญชี = null · % ปัดลง ไม่บอกเกินจริง
export const LIFE_LOW = 30;
export function lifeSummary(table, st, verdict, units) {
  const raw = table && lifeScore(st, verdict, units);
  if (!raw) return null;
  const { cuts } = lifeRow(table, st.birthYear, st.standing[0].cls);
  const total = lifeTotal(cuts, raw);
  const percent = Math.floor(lifeRank(cuts.total, total));
  const sides = Object.fromEntries(Object.keys(LIFE_SCORE.weights).map((k) => [k, lifeRank(cuts[k], raw[k])]));
  return { percent, total: Math.round(total), sides, low: percent < LIFE_LOW };
}
