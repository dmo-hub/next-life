// พรรคการเมือง (tld 35): ค่าพรรคอยู่ data/parties.json ที่นี่แค่อ่านแล้วคืนตัวคูณ/ผล
// st.party = { id, terms, streak } เกิดเมื่อสังกัดพรรคเท่านั้น · ไม่มีช่อง = ทุกตัวคูณเป็น 1 ชีวิตเท่าเดิมทุกไบต์
// terms = วาระระดับชาติที่เริ่มในพรรคนี้ · streak = วาระ ส.ส. ติดกันในพรรคนี้ (แพ้ เว้นวรรค ไปเป็นนายกฯ หรือย้ายพรรค = นับใหม่)
import { makeRng } from './rng.mjs';

// พรรคตั้งเอง (tld 36): เซฟเก็บแค่ชื่อกับ id ข้อดี คืน object รูปเดียวกับพรรคในทะเบียน
export const OWN_PARTY = 'own';
export function partyOf(st) {
  if (!st.party) return undefined;
  const reg = st.content.era.careers.office.parties;
  if (st.party.id !== OWN_PARTY) return reg.list.find((p) => p.id === st.party.id);
  return { id: OWN_PARTY, name: st.party.name, good: reg.found.goods.find((g) => g.id === st.party.good).good, bad: reg.found.bad };
}
// ข้อดีกับข้อเสียของพรรคเดียวกันอาจใช้คีย์เดียวกัน (term) จึงอ่านเป็นรายการ
const traits = (st, k) => {
  const p = partyOf(st);
  return p ? [p.good[k], p.bad[k]].filter((v) => v !== undefined) : [];
};
const product = (xs) => xs.reduce((a, b) => a * b, 1);

// สนาม ส.ส. = ขั้นเต็มเวลาขั้นแรกที่มีคนชิงได้
export const mpRank = (steps) => steps.findIndex((s) => s.full && !s.vacant);

// ย้ายตรงจากพรรคหนึ่งไปอีกพรรคเท่านั้นที่นับ (decisions 1310 1350): ยุบ · ถอนตัว · หลุดแล้วเข้าใหม่ ไม่ผ่านตรงนี้เพราะ st.party หายไปก่อน
const countSwitch = (st, id) => {
  if (st.party && st.party.id !== id) st.switches = (st.switches ?? 0) + 1;
};
export function joinParty(st, id) {
  countSwitch(st, id);
  st.party = { id, terms: 0, streak: 0 };
}
// ตั้งพรรค = หัวหน้าทันที (ผลของการเป็นหัวหน้าเป็นของใบ tld 37)
export function foundParty(st, { name, good }) {
  countSwitch(st, OWN_PARTY);
  st.party = { id: OWN_PARTY, name, good, leader: true, terms: 0, streak: 0 };
}
// 3 พรรคที่ให้เลือกตอนลง ส.ส. ขณะไม่มีพรรค · คีย์จาก seed + อายุ ไม่ดึง stream ของชีวิต
const OFFER_SALT = 0x2b9e41c7;
export function partyOffers(st, n = 3) {
  const r = makeRng((st.seed ^ OFFER_SALT ^ Math.imul(st.age, 0x9e3779b1)) >>> 0);
  const rest = [...st.content.era.careers.office.parties.list];
  return Array.from({ length: n }, () => rest.splice(Math.floor(r.next() * rest.length), 1)[0]);
}
// พรรคเดียวที่มาชวนหรือมาดูด: สุ่มจากทะเบียนที่ไม่ใช่พรรคตอนนี้ คีย์จาก seed + อายุ
const APPROACH_SALT = 0x51ed270b;
export function partySuitor(st) {
  const r = makeRng((st.seed ^ APPROACH_SALT ^ Math.imul(st.age, 0x9e3779b1)) >>> 0);
  const rest = st.content.era.careers.office.parties.list.filter((p) => p.id !== st.party?.id);
  return rest[Math.floor(r.next() * rest.length)];
}
export function leaveParty(st) {
  delete st.party;
}

// ตัวคูณน้ำหนักชนะ: เฉพาะสนาม ส.ส. (สนามนายกฯ เป็นของใบ 37)
export function partyWin(st, rank) {
  if (!st.party || rank !== mpRank(st.content.era.careers.office.steps)) return 1;
  return product([
    ...traits(st, 'win').map((w) => (w.regions.includes(st.region) ? w.mul : 1)),
    ...traits(st, 'win_terms').map((v) => v[Math.min(st.party.terms, v.length - 1)]),
    ...traits(st, 'win_streak').map((w) => (st.party.streak >= w.after ? w.mul : 1)),
  ]);
}
export const partyCampaign = (st) => product(traits(st, 'campaign'));
export const partyPay = (st) => product(traits(st, 'pay'));
// ผลตอนเริ่มวาระ เป็นระดับแบบเดียวกับผลการ์ด
export const partyTerm = (st) => Object.assign({}, ...traits(st, 'term'));

// นับวาระหลังผลเลือกตั้ง: prev/rank = ขั้นก่อนและหลัง (-1 = ไม่มีตำแหน่ง)
export function partyCount(st, prev, rank) {
  if (!st.party) return;
  const steps = st.content.era.careers.office.steps;
  const mp = mpRank(steps);
  if (steps[rank]?.full) st.party.terms += 1;
  st.party.streak = rank !== mp ? 0 : prev === mp ? st.party.streak + 1 : 1;
}

// ยุบพรรค: ทอยครั้งเดียวต่อวาระจาก seed + ปีเริ่มวาระ ไม่ดึง stream ของชีวิต · ออกปีที่ 1–3 ของวาระ ไม่ทับปีเลือกตั้ง
// เฉพาะ ส.ส. (decisions 794) · นายกฯ ถูกยุบพรรคแล้วเกิดอะไรขึ้นเป็นของใบ 37
const DISSOLVE_SALT = 0x7c3a51d9;
export function partyDissolveDue(st, term) {
  const [chance] = traits(st, 'dissolve');
  if (!chance || st.office?.rank !== mpRank(st.content.era.careers.office.steps)) return false;
  const r = makeRng((st.seed ^ DISSOLVE_SALT ^ Math.imul(st.office.since, 0x9e3779b1)) >>> 0);
  return r.next() < chance && st.age === st.office.since + 1 + Math.floor(r.next() * (term - 1));
}
