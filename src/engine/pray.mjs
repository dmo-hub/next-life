// อธิษฐานก่อนตาย (ใบ 168): ชาติที่เกิดใหม่เอียงไปทางเรื่องที่ขอเล็กน้อย ด้วยสายสุ่มของตัวเอง — ไม่อธิษฐาน = ทุกอย่างเท่าเดิม
import { makeRng, mixSeed } from './rng.mjs';

// น้ำหนักเรื่องที่ขอ (decisions 1372): บัญชีกลาง ×1.2 แกว่งตามขั้นบัญชี (−1…1) เป็น ×1.1–1.3
export const PRAY = { base: 1.2, swing: 0.1, years: 0x7168a001, job: 0x7168a002, parents: 0x7168a003 };
export const PRAY_WISHES = {
  occ_farm: { jobs: ['farmer'] },
  occ_hand: { jobs: ['labor', 'factory', 'craft'] },
  occ_trade: { jobs: ['service'] },
  occ_desk: { jobs: ['clerk', 'technician', 'professional', 'manager'] },
  era_fields: { years: [2500, 2519] },
  era_factory: { years: [2520, 2539] },
  era_phone: { years: [2540, 2569] },
  par_young: { mother: [18, 24] },
  par_mid: { mother: [25, 32] },
  par_grown: { mother: [33, 40] },
  // ไม่เอียงการเกิด: เอียงเฉพาะน้ำหนักการ์ดเจอคนเดิม (past.wish)
  meet: {},
};

export const prayOf = (ask, level) => ({ ask, x: PRAY.base + PRAY.swing * level });

// ผลเดิมอยู่ในกลุ่มแล้วคงไว้ · นอกกลุ่มย้ายเข้าด้วยโอกาส (x−1)p/(1+(x−1)p) ⇒ สัดส่วนรวมของกลุ่ม = xp/(1+(x−1)p) เท่ากับคูณน้ำหนัก x
function tilt(rng, base, items, weight, inside, x) {
  if (inside(base)) return base;
  const into = items.filter(inside);
  const sum = (list) => list.reduce((s, i) => s + weight(i), 0);
  const p = sum(into) / sum(items);
  if (!(rng.next() < ((x - 1) * p) / (1 + (x - 1) * p))) return base;
  let r = rng.next() * sum(into);
  return into.find((i) => (r -= weight(i)) < 0) ?? base;
}

const span = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const within = ([a, b]) => (n) => n >= a && n <= b;

export function prayYear(era, wish, seed, year) {
  const range = PRAY_WISHES[wish?.ask]?.years;
  if (!range) return year;
  const { from, w } = era.births;
  return tilt(makeRng(mixSeed(seed, PRAY.years)), year, span(from, from + w.length - 1), (y) => w[y - from], within(range), wish.x);
}

export function prayJob(era, wish, seed, cls, job) {
  const jobs = PRAY_WISHES[wish?.ask]?.jobs;
  if (!jobs) return job;
  const list = era.finance.occupations;
  const w = era.finance.occByClass[cls];
  return tilt(makeRng(seed ^ PRAY.job), job, list, (o) => w[list.indexOf(o)] ?? 0, (o) => jobs.includes(o.id), wish.x);
}

export function prayMother(wish, seed, age) {
  const range = PRAY_WISHES[wish?.ask]?.mother;
  if (!range) return age;
  return tilt(makeRng(seed ^ PRAY.parents), age, span(18, 40), () => 1, within(range), wish.x);
}
