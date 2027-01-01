// สายยศ/ตำแหน่ง (B40): ขั้นในสายอาชีพเลื่อนตามปีในขั้น + ค่าที่เกี่ยว ผ่านการ์ดเลื่อนขั้นที่แกนสร้าง (วิ่งผ่าน eventCard/choose เหมือนการ์ดเนื้อหา)
// ตำแหน่งการเมือง (office) แยกจากสายอาชีพ: ขั้นท้องถิ่นทำควบงานเดิม ขั้นระดับชาติเป็นงานเต็มเวลา — B79 อ่าน st.office ต่อ
// เวลาที่การ์ดโผล่สุ่มจาก stream แยก (rankRng) · ผลสุ่มในการ์ดใช้ rng ของโลกเพราะเป็นผลของการเลือก
import { makeRng } from './rng.mjs';
import { minWage, monthlyWage } from './finance.mjs';
import { yearKey } from './era.mjs';
import { DRAFT_EVADED } from './career.mjs';
import { craftPromoGain } from './craft.mjs';
import { cohortOf, isEnemy, workRivalKind, meetWorkRival } from './family.mjs';
import { partyWin, partyCampaign, partyPay, partyCount, mpRank, partyOffers, partySuitor, OWN_PARTY } from './party.mjs';

const rankCash = (amount) => ({ unit: 'income_x', amount });
const RANK_WISH = 3;
const BRIBE = [{ cat: 'greed_harm', level: 1 }];
const VOTE_BUY = [{ cat: 'greed_harm', level: 2 }];

// ค่าตั้งของเกม (เจ้าของเคาะเป้าความหายากของยอดแต่ละสาย จูนด้วย build/b40-check.mjs):
// years = ปีขั้นต่ำในขั้นก่อนมีการ์ดเลื่อน · need = ค่าที่ต้องถึงถึงจะกดทางทำผลงาน · odds = น้ำหนักทางสำเร็จพื้น (ทางล้มเหลวหนัก 1)
export const PROMO = {
  gov: [
    { years: 4, need: { knowledge: 50 }, odds: 3 },
    { years: 5, need: { knowledge: 60, network: 45 }, odds: 1.5 },
    { years: 5, need: { network: 60 }, odds: 0.8 },
    { years: 3, need: { network: 70 }, odds: 0.6 },
  ],
  army: [
    { years: 5, need: { health: 50 }, odds: 3 },
    { years: 6, need: { knowledge: 55, health: 50 }, odds: 2 },
    { years: 5, need: { network: 55 }, odds: 3 },
    { years: 3, need: { network: 60 }, odds: 3 },
  ],
  private: [
    { years: 3, need: { knowledge: 45 }, odds: 3 },
    { years: 4, need: { knowledge: 55, network: 45 }, odds: 2 },
    { years: 5, need: { network: 55 }, odds: 2 },
    { years: 4, need: { network: 65, knowledge: 60 }, odds: 1.6 },
  ],
  trade: [
    { years: 5, need: { knowledge: 35 }, odds: 2 },
    { years: 7, need: { relations: 50 }, odds: 1 },
    // ช่วงที่ 3 ใช้เฉพาะอาชีพที่มี byOcc (ชาวนา/ค้าขาย) — promoOf ตัดช่วงนี้ให้แรงงาน/โรงงาน/ช่าง · ค้าขายไม่พึ่งความรู้ จึงวัดเส้นสายตัวเดียว (ใบ 30)
    { years: 12, need: { network: 70 }, odds: 0.4 },
  ],
  // นักล่า (โลกซ้อนทับขั้น 3): ขั้นล่างวัดร่างกาย ขั้นบนวัดเส้นสาย
  hunter: [
    { years: 3, need: { health: 50 }, odds: 3 },
    { years: 4, need: { health: 55, knowledge: 50 }, odds: 2 },
    { years: 5, need: { network: 60 }, odds: 1 },
  ],
};
// ช่วงเลื่อนเฉพาะอาชีพ (ทับ PROMO ตามเลขขั้น) · ชาวนากับค้าขายใช้สายเดียวกันแต่เป้าถึงขั้น 4 ต่างกัน (ค้าขาย 10–15% ชาวนา 5–8% · วัดจากคนไม่ฝึกทักษะ คนฝึกตรงสายสูงกว่านี้ได้) จึงจูนแยก
export const PROMO_OCC = {
  trade: { farmer: { 2: { years: 12, need: { network: 70 }, odds: 0.25 } } },
};
// ตำรวจไต่ช้ากว่าทหาร — คนเข้าสายตำรวจมากกว่า (เปิดรับกลางทาง) ยอดสองสายจึงหายากใกล้กัน
PROMO.police = [
  { years: 5, need: { health: 50 }, odds: 3 },
  { years: 6, need: { knowledge: 55, health: 50 }, odds: 1.5 },
  { years: 5, need: { network: 60 }, odds: 0.8 },
  { years: 3, need: { network: 70 }, odds: 0.6 },
];
// การเมือง: ทุก term ปีมีการ์ดเลือกตั้ง · entry = โอกาสต่อปีที่ชาวบ้านชวนลงสมัครครั้งแรก (คอนเน็คชั่นถึง minNet)
// odds[r] = น้ำหนักชนะตอนชิงขั้น r · ขั้นที่ full = งานเต็มเวลา รายได้ตำแหน่งแทนงานเดิม และไม่เกษียณตามอายุ
// ผู้ใหญ่บ้าน/กำนันอยู่ได้ถึงอายุ 60 ตามกฎหมาย — ชวนลงสมัครครั้งแรกจึงหยุดก่อนนั้น (ซ้ำค่า RETIRE_AGE ของ life.mjs เพื่อไม่ import วน)
const RETIRE_AT = 60;
// net = ส่วนของค่าตอบแทนท้องถิ่นที่เหลือจริง · ติดลบ = ควักเนื้อเกินค่าตอบแทน (−0.25 = ขาดทุนหนึ่งในสี่ของค่าตอบแทน · −0.5 ขึ้นไปล้มละลายเกิน 8% บนฐานที่มีเงินสัตว์ B44) — ผู้ใหญ่บ้าน/กำนันต้องช่วยงานบวช งานศพ ค่าน้ำมันวิ่งงานชาวบ้าน (ค่าตั้ง)
// campaign = ค่าหาเสียงต่อการลงสมัคร เป็นเท่าของเงินเก็บต่อปี × tier ของขั้น
// tier = น้ำหนักขั้นที่ค่าหาเสียง/งบกลางวาระ/ระดับยั่วทุจริตคูณ — คงค่าของบันไดก่อนรวบผู้ใหญ่บ้านกับกำนัน (05a) ขั้นเดิมจึงหนักเท่าเดิม
// ขั้น 3 หัวหน้าพรรค = ช่องว่าง (vacant) จองเลขไว้ให้ 05b ไม่ต้องแปลงเลขเซฟซ้ำ — ยังไม่มีใครชิง odds/tier ของช่องนี้จึงยังไม่ใช้
// วาระตามกฎหมาย (ใบ 29 · เจ้าของเคาะ): ขั้น stay อยู่ถึงอายุเกษียณ ไม่มีเลือกตั้งซ้ำ — ครบรอบ term มีแค่ใบลงชิงขั้นถัดไป (ลาออกก่อนสมัคร แพ้ = พ้น)
// cap = ปีรวมสูงสุดของขั้นบนสุด (นายกฯ 8 ปี นับรวมวาระไม่ติดกัน) · ครบแล้วพ้นตำแหน่ง จบสายการเมือง
export const OFFICE = { net: -0.25, campaign: 1.5, term: 4, entry: 0.2, minNet: 45, ageFrom: 25, ageTo: RETIRE_AT - 1, keep: 2.5, fame: 0.5, odds: [2, 0.8, 0.5, 0.5, 0.018], tier: [1, 3, 4, 4, 5], stay: 0, cap: 8 };
// เลขขั้นเซฟก่อนรวบ (ผู้ใหญ่บ้าน 0 · กำนัน 1 · นายก อบต. 2 · ส.ส. 3 · นายกฯ 4) → เลขขั้นตอนนี้ · save.mjs แปลงตอนโหลด
export const OFFICE_V1 = [0, 0, 1, 2, 4];

export const ladderOf = (st) => st.ladder && st.content.era.careers.ladders[st.ladder.id];
// ขั้นของสายตามอาชีพ: สายที่มี byOcc (สายอาชีพ: ชาวนา/ค้าขายไต่ 4 ขั้น) ใช้ขั้นเฉพาะอาชีพ · อาชีพอื่นในสายเดิมคง 3 ขั้น
export const stepsOf = (st) => { const l = ladderOf(st); return l.byOcc?.[st.occupation] ?? l.steps; };
const stepOf = (st) => stepsOf(st)[st.ladder.rank];
// ช่วงเลื่อนขั้นถัดไป: ไม่มีขั้นถัดไปในขั้นของอาชีพนี้ = ไม่มีช่วง (สายอาชีพขั้น 3 ของแรงงาน/โรงงาน/ช่างจบที่ขั้นบนสุดเดิม)
export const promoOf = (st) => (st.ladder && st.ladder.rank + 1 < stepsOf(st).length ? PROMO_OCC[st.ladder.id]?.[st.occupation]?.[st.ladder.rank] ?? PROMO[st.ladder.id]?.[st.ladder.rank] : undefined);
export const officeStep = (st) => st.office && st.content.era.careers.office.steps[st.office.rank];
export const officeFull = (st) => !!officeStep(st)?.full;
// ขั้นผู้นำท้องถิ่นชนะแล้วเป็นผู้ใหญ่บ้านหรือกำนัน: ทอยจาก seed + อายุ ไม่ดึง stream ใด ๆ — ชีวิตที่ไม่ชนะเลขสุ่มไม่ขยับ · การ์ดกับผลได้ชื่อเดียวกัน
const subOf = (step, st) => step.subs && step.subs[((Math.imul(st.seed ^ 0x2545f491, 0x9e3779b1) ^ st.age) >>> 0) % step.subs.length];
const officeSub = (st) => officeStep(st)?.subs?.find((s) => s.name === st.office.sub);
// ชื่อตำแหน่งบนจอ: ขั้นที่มีชื่อย่อย = "ผู้นำท้องถิ่น (กำนัน)"
export const officeName = (st) => (officeSub(st) ? `${officeStep(st).name} (${st.office.sub})` : officeStep(st).name);
// ขั้นถัดไปที่ชิงได้ (ข้ามช่องว่าง) · ไม่มี = -1
export const officeNext = (steps, r) => steps.findIndex((s, i) => i > r && !s.vacant);

// ค่าจ้างตามบัญชีเงินเดือน (บาท/เดือน ของปีอ้างอิงค่าจ้าง) ปรับตามดัชนีค่าแรงขั้นต่ำแบบเดียวกับอาชีพ — บัญชีเป็นของทั้งประเทศ จึงไม่คูณสัดส่วนภาค
export const scaled = (st, baht, year) => baht * (minWage(st.content.era, yearKey(st), year) / minWage(st.content.era, yearKey(st), st.content.era.finance.refYear));

// ค่าจ้าง/เดือนจากงาน (ก่อนตัวคูณรายได้ถาวร): ขั้นที่มีบัญชีเงินเดือนใช้บัญชี · ขั้นเอกชน = ค่าจ้างอาชีพ × ตัวคูณขั้น ไม่ต่ำกว่าเพดานล่างของขั้น
export function jobWage(st, year) {
  const base = monthlyWage(st.content.era, yearKey(st), st.occupation, st.ses, year);
  if (!st.ladder) return base;
  const s = stepOf(st);
  if (s.pay !== undefined && s.mul === undefined) return scaled(st, s.pay, year);
  return Math.max(base * (s.mul ?? 1), s.pay ? scaled(st, s.pay, year) : 0);
}

// ค่าตอบแทนเต็มตามบัญชี บาทของปีอ้างอิง ก่อนหักค่าใช้จ่ายหน้าที่
export const officeBasePay = (st) => (officeSub(st) ?? officeStep(st)).pay;
// ค่าตอบแทนตำแหน่งการเมือง/เดือน: ขั้นท้องถิ่นบวกเพิ่มจากงาน · ขั้นเต็มเวลาผู้เรียกใช้แทนงาน
export const officePay = (st, year) => (st.office ? scaled(st, officeBasePay(st), year) * (officeFull(st) ? partyPay(st) : OFFICE.net) : 0);

// ชื่อขั้น: ขั้นที่มีชื่อแทนชื่ออาชีพ · ขั้นไม่มีชื่อ = ชื่ออาชีพ (+คำต่อท้ายของสายอาชีพ)
// name เป็นตารางได้: คีย์ภาคที่เกิด แล้วซ้อนคีย์เพศ (ชาย/หญิง) ถ้าคำต่างตามเพศ
export const stepName = (st, rank) => {
  const s = stepsOf(st)[rank];
  const n = s.name && typeof s.name === 'object' ? s.name[st.region] : s.name;
  return (n && typeof n === 'object' ? n[st.sex] : n) ?? `${st.occupationName}${s.suffix ?? ''}`;
};

// ชื่อบนจอ: ขั้นในสาย · ตำแหน่งการเมืองต่อท้าย
export function rankName(st) {
  const job = st.ladder ? stepName(st, st.ladder.rank) : st.occupationName;
  if (!st.office) return job;
  return officeFull(st) ? officeName(st) : `${job} · ${officeName(st)}`;
}

// B5 (เจ้าของเคาะ Q3 2026-11-10): เข้าสายยศทหาร/ตำรวจ = ตั้งธงทายาทให้ลูก (army_family / police_family · flags.yaml heir: tier 1)
// afterlife heirFlags อ่านธงตอนตาย → ลูกทุกคนได้ รวมลูกที่เกิดก่อนพ่อแม่เข้ารับราชการ
const SERVICE_FLAG = { army: 'army_family', police: 'police_family' };
function markService(st, id) {
  const f = SERVICE_FLAG[id];
  if (!f) return;
  st.flags[f] = true;
  (st.flagAge ??= {})[f] ??= st.age;   // เซฟเก่าอาจไม่มี flagAge
}

// เข้าสายตามงานที่ได้ (effects.job): อาชีพที่มีสายเอกชน/สายอาชีพสั้นเริ่มขั้นของอาชีพนั้น · งานอื่นออกจากสายเดิม
export function enterByJob(st, occ) {
  const L = st.content.era.careers.ladders;
  const id = Object.keys(L).find((k) => L[k].occs?.includes(occ));
  st.ladder = id ? { id, rank: L[id].start?.[occ] ?? 0, since: st.age, prog: 0 } : null;
  markService(st, id);   // B5
}

// เข้าสายราชการ/ทหาร/ตำรวจ (effects.ladder): อาชีพเปลี่ยนตามขั้น (officer · senior_officer) ให้การ์ดที่กรองด้วยอาชีพแยกคนในสายนี้จากภาคเอกชนได้
export function enterLadder(st, id) {
  st.ladder = { id, rank: 0, since: st.age, prog: 0, from: st.age };
  markService(st, id);   // B5
  syncOcc(st);
}
function syncOcc(st) {
  const occ = stepOf(st).occ;
  if (!occ) return;
  const o = st.content.era.finance.occupations.find((x) => x.id === occ);
  st.occupation = o.id;
  st.occupationName = o.name;
}

// ใบ 431: การ์ดเลื่อนขั้นใบเดิมออกครบจำนวนนี้แล้วไม่ถามอีก แกนประเมินเงียบแทน
// นับทุกครั้งที่ออกไม่ว่าผ่านหรือพลาด เพราะออกจากสายแล้วกลับเข้าใหม่จะเจอใบเดิมอีก
export const PROMO_ASK = 2;
const promoKey = (st) => `promo_${st.ladder.id}_${st.ladder.rank}`;
export const promoQuiet = (st) => (st.promoSeen?.[promoKey(st)] ?? 0) >= PROMO_ASK;
export function askPromo(st) {
  const k = promoKey(st);
  (st.promoSeen ??= {})[k] = (st.promoSeen[k] ?? 0) + 1;
  return promoCard(st);
}
// ปีชดเชยหลังทริปเดินรวดโดยใบยังไม่ตอบ — รอบใหม่แทนใบค้างด้วยใบที่สร้างจากปีนี้ ยังถือเป็นการออกครั้งเดียว
// ต่อท้ายแถวเหมือนใบใหม่ ลำดับการ์ดหลังกลับจึงไม่ขยับ
export function refreshPromo(st) {
  const i = st.due.findIndex((d) => d.ev?.id === promoKey(st) || d.ev?.id === RIVAL_PROMO);
  if (i < 0) return false;
  const [old] = st.due.splice(i, 1);
  st.due.push({ kind: 'eraEvent', ev: old.ev.id === RIVAL_PROMO ? rivalPromoCard(st) : promoCard(st), age: st.age });
  return true;
}

// คู่แข่งชิงตำแหน่ง (tld 49): การ์ดแยกแทนใบเลื่อนขั้นรอบนั้น ครั้งเดียวต่อชีวิต · ช่อง st.rivalPromo เกิดเมื่อการ์ดออกเท่านั้น
const RIVAL_PROMO = 'promo_rival';
const RIVAL_LADDERS = { gov: 'รับราชการ', army: 'เป็นทหาร', police: 'เป็นตำรวจ', private: 'ทำงานบริษัท', trade: null };
const TRADE_WORK = { farmer: 'ค้าขาย', service: 'ค้าขาย' };
const RIVAL_SLANDER = [{ cat: 'greed_harm', level: 1 }];
const RIVAL_YIELD = [{ cat: 'dana', level: 1 }];
// ข้อความแยกตามสาย: ชาวนากับค้าขายไม่มีรอบประเมินหรือหัวหน้าให้เล่า
const RIVAL_SCENE = {
  office: {
    title: 'เก้าอี้ตัวเดียว',
    text: {
      old: (n) => `รอบประเมินปีนี้มีตำแหน่งว่างที่เดียว ${n}ก็ส่งชื่อเหมือนกัน ตอนพักกลางวันเขาเดินมาถามว่า 'เอาจริงเหรอ' แล้วยิ้มรอคำตอบ`,
      moved: (n) => `${n}ย้ายมาอยู่ที่เดียวกับคุณตั้งแต่ต้นปี รอบประเมินมีตำแหน่งว่างที่เดียว เขาส่งชื่อเหมือนกัน ตอนพักกลางวันเดินมาถามว่า 'เอาจริงเหรอ'`,
      new: (n) => `โต๊ะถัดไปเป็นของ${n} เข้างานไล่เลี่ยกัน รอบประเมินมีตำแหน่งว่างที่เดียว เขาส่งชื่อเหมือนกัน ตอนพักกลางวันเดินมาถามว่า 'เอาจริงเหรอ'`,
    },
    win: 'ชื่อคุณขึ้นบอร์ด เขาเดินมาจับมือ บีบแรงกว่าปกติ',
    lose: 'ชื่อเขาขึ้นบอร์ด เขาเลี้ยงกาแฟคุณแก้วหนึ่ง',
    tell: 'เอาเรื่องเขาไปบอกหัวหน้า',
    slander: 'หัวหน้าพยักหน้าแล้วจดอะไรลงสมุด อีกสามวันเขาเลิกทักคุณ',
    yield: 'เขาได้โต๊ะริมหน้าต่าง คุณช่วยเขาย้ายกล่อง',
  },
  farmer: {
    title: 'เก้าอี้ตัวเดียว',
    text: {
      old: (n) => `ประธานสหกรณ์คนเก่าวางมือ ปีนี้เลือกใหม่ได้คนเดียว ${n}ก็ส่งชื่อเหมือนกัน หลังประชุมเขาเดินมาถามว่า 'เอาจริงเหรอ' แล้วยิ้มรอคำตอบ`,
      moved: (n) => `${n}ย้ายกลับมารับซื้ออยู่ในตำบลเดียวกันตั้งแต่ต้นปี ปีนี้สหกรณ์เลือกประธานคนใหม่ เขาส่งชื่อเหมือนกัน แล้วเดินมาถามว่า 'เอาจริงเหรอ'`,
      new: (n) => `ลานรับซื้อฝั่งตรงข้ามถนนเป็นของ${n} เปิดตาชั่งไล่เลี่ยกับคุณ ปีนี้สหกรณ์เลือกประธานคนใหม่ เขาส่งชื่อเหมือนกัน แล้วข้ามถนนมาถามว่า 'เอาจริงเหรอ'`,
    },
    win: 'มือยกให้คุณมากกว่า เขาเดินมาจับมือ บีบแรงกว่าปกติ',
    lose: 'มือยกให้เขามากกว่า เขาเลี้ยงกาแฟคุณแก้วหนึ่ง',
    tell: 'เอาเรื่องเขาไปเล่าให้กรรมการ',
    slander: 'กรรมการฟังจนจบแล้วจดอะไรลงสมุด อีกสามวันเขาเลิกทักคุณ',
    yield: 'เขาได้ขึ้นไปนั่งหน้าห้องประชุม คุณช่วยเขายกลังเอกสาร',
  },
  service: {
    title: 'ห้องหัวมุมห้องเดียว',
    text: {
      old: (n) => `ห้องหัวมุมตลาดว่างลง เจ้าของตึกจะปล่อยเช่าให้ร้านเดียว ${n}ก็ไปขอเช่าเหมือนกัน ตอนเก็บร้านเขาเดินมาถามว่า 'เอาจริงเหรอ' แล้วยิ้มรอคำตอบ`,
      moved: (n) => `${n}ย้ายมาเปิดร้านในตลาดเดียวกับคุณตั้งแต่ต้นปี พอห้องหัวมุมว่าง เขาไปขอเช่าเหมือนกัน ตอนเก็บร้านเดินมาถามว่า 'เอาจริงเหรอ'`,
      new: (n) => `ร้านข้าง ๆ เป็นของ${n} เปิดมาไล่เลี่ยกับคุณ พอห้องหัวมุมตลาดว่าง เขาไปขอเช่ากับเจ้าของตึกเหมือนกัน แล้วเดินมาถามว่า 'เอาจริงเหรอ'`,
    },
    win: 'เจ้าของตึกยื่นกุญแจให้คุณ เขาเดินมาจับมือ บีบแรงกว่าปกติ',
    lose: 'กุญแจไปอยู่ในมือเขา เขาเลี้ยงกาแฟคุณแก้วหนึ่ง',
    tell: 'เอาเรื่องเขาไปบอกเจ้าของตึก',
    slander: 'เจ้าของตึกฟังจนจบแล้วพยักหน้าช้า ๆ อีกสามวันเขาเลิกทักคุณ',
    yield: 'เขาแขวนป้ายร้านที่ห้องหัวมุม คุณช่วยเขายกลังของเข้าห้อง',
  },
};
// เป็นอริอยู่แล้ว จับมือหรือเลี้ยงกาแฟขัดกับความสัมพันธ์ จึงใช้ชุดเดียวทุกสาย
const RIVAL_FOE = {
  win: 'เขาลุกออกไปก่อนใคร ไม่มองหน้าคุณ',
  lose: 'เขาเดินผ่านคุณช้า ๆ แล้วยิ้มให้คนข้างหลัง',
  slander: 'อีกสามวันมีคนมาบอกว่า เขารู้แล้วว่าเป็นคุณ',
  yield: 'เขารับไปเหมือนเป็นของเขาอยู่แล้ว ไม่ได้หันมาทางคุณ',
};
// ขั้นบนสุดของสายที่มีขั้นเฉพาะอาชีพ
const occTop = (st) => !!ladderOf(st).byOcc?.[st.occupation] && st.ladder.rank + 2 === stepsOf(st).length;
// สายค้าขาย/ชาวนาเจอเฉพาะรอบขึ้นขั้นบนสุด · สายอื่นที่ไม่อยู่ในตาราง (นักล่า) ไม่เจอ
export const rivalPromoDue = (st) => !st.rivalPromo && !!st.kin && st.ladder.id in RIVAL_LADDERS
  && (st.ladder.id !== 'trade' || (occTop(st) && st.occupation in TRADE_WORK)) && workRivalKind(st) !== null;
export function askRivalPromo(st) {
  st.rivalPromo = workRivalKind(st);
  meetWorkRival(st, RIVAL_LADDERS[st.ladder.id] ?? TRADE_WORK[st.occupation]);
  return rivalPromoCard(st);
}
// น้ำหนักชนะยืมจากใบเลื่อนขั้น: ค่าถึงเกณฑ์ = ปุ่ม "รับงานยาก" ไม่ถึง = ปุ่ม "รอตามคิว"
function rivalPromoCard(st) {
  const p = promoOf(st);
  const m = cohortOf(st);
  const ready = Object.entries(p.need).every(([k, v]) => st[k] >= v);
  const cash = occTop(st) ? { schedules: [{ event: `rank_cash_${st.occupation}`, after_years: [0, 1] }] } : {};
  const up = { promote: 1, happiness: 1 };
  // คู่อริอยู่แล้ว: แข่งหรือถอยไม่ล้างแค้น
  const feud = (level) => (isEnemy(m) ? {} : { family: [{ feud: level }] });
  const scene = RIVAL_SCENE[st.ladder.id === 'trade' ? st.occupation : 'office'];
  const line = isEnemy(m) ? { ...scene, ...RIVAL_FOE } : scene;
  return {
    id: RIVAL_PROMO,
    category: 'work_money',
    type: 'A',
    title: scene.title,
    text: scene.text[st.rivalPromo](m.name),
    choices: [
      {
        text: 'สู้กันที่ผลงาน',
        ...feud('rival'),
        outcomes: [
          { weight: p.odds * (ready ? 1.5 : 0.6), ok: true, multipliers: { stats: Object.fromEntries(Object.keys(p.need).map((k) => [k, 1.5])) }, text: line.win, effects: up, ...cash },
          { weight: 1, text: line.lose, effects: { promote: 0 } },
        ],
      },
      {
        text: scene.tell,
        merit: RIVAL_SLANDER,
        family: [{ feud: 'enemy' }],
        outcomes: [{ weight: 1, ok: true, text: line.slander, effects: up, ...cash }],
      },
      {
        text: 'ถอนชื่อ ให้เขาได้ไป',
        merit: RIVAL_YIELD,
        ...feud('honor'),
        outcomes: [{ weight: 1, text: line.yield, effects: { promote: 0 } }],
      },
    ],
  };
}

// ผลของการ์ดเลื่อนขั้น: +1 = ได้เลื่อน · 0 = ไม่ได้ รอบหน้านับปีใหม่เต็มรอบ
// (เดิมนับครึ่งรอบ การ์ดขั้นเดิมวนกลับมาทุก 2–4 ปี เจ้าของเห็นว่าซ้ำ)
export function promote(st, n) {
  if (n > 0) {
    st.ladder.rank += 1;
    st.ladder.since = st.age;
  }
  st.ladder.prog = 0;
  if (n > 0) syncOcc(st);
}

// ผลของการ์ดเลือกตั้ง: เลขขั้นที่ได้ · -1 = หลุดจากตำแหน่ง · ผลใดก็ตามปิดคิวลงใหม่รอบหน้าที่ค้าง (แพ้ซ้ำตั้งใหม่ผ่าน officeLost)
export function setOffice(st, rank) {
  const prev = st.office;
  delete st.officeBack;
  st.office = rank < 0 ? null : { rank, since: st.age, next: st.age + OFFICE.term };
  // วาระของขั้นบนสุดนับรวมทั้งชีวิต — เพดาน cap ปีอ่านช่องนี้ · ช่องเกิดเมื่อได้ขั้นนี้ครั้งแรก ชีวิตอื่น state ไม่ต่าง
  if (rank >= 0 && rank === st.content.era.careers.office.steps.length - 1) st.topTerms = (st.topTerms ?? 0) + 1;
  // ชนะรักษาตำแหน่งเดิม = ชื่อย่อยเดิม · ชนะเข้าขั้นใหม่ = ทอยชื่อย่อย (ผลเดียวกับที่การ์ดบอก)
  const step = officeStep(st);
  if (step?.subs) st.office.sub = prev?.rank === rank && prev.sub ? prev.sub : subOf(step, st).name;
  partyCount(st, prev?.rank ?? -1, rank);
  // ตำแหน่งสูงสุดที่เคยได้ — ชื่อเสียงตระกูล/เป้าตระกูลการเมืองอ่านตอนตาย (ตำแหน่งปัจจุบันหายเมื่อแพ้)
  if (rank >= 0) st.officeTop = Math.max(st.officeTop ?? -1, rank);
}

// แพ้เลือกตั้งตอนมีตำแหน่ง (เจ้าของเคาะข้อ 2): อีก term ปีได้ใบลงสนามที่แพ้แน่นอน ไม่ต้องรอชาวบ้านชวน · ลงครั้งแรกแพ้ไม่ได้คิวนี้
// rank -1 = ปิดสาย (ไม่ลงบนใบลงใหม่ · นายกฯ ครบเพดาน) — officeDue ไม่ออกอีกทั้งชีวิต
export function officeLost(st, rank) {
  st.officeBack = { rank, at: st.age + OFFICE.term };
}
// นายกฯ ครบเพดานปีรวมในปีครบวาระ = พ้นตำแหน่งแทนใบเลือกตั้ง · rank -1 ในคิวลงใหม่ = ปิดสายการเมือง (ไม่มีใครชวนอีก)
export const officeCapDue = (st) => !!st.office && st.office.rank === st.content.era.careers.office.steps.length - 1 && st.age >= st.office.next && (st.topTerms ?? 0) * OFFICE.term >= OFFICE.cap;
export function officeCapEnd(st) {
  st.office = null;
  st.officeBack = { rank: -1, at: st.age };
}

// สุขต่ำทำให้ปีในขั้นนับช้าลง (ตัวคูณเดียวกับการเรียน) — ผู้เรียกส่งตัวคูณเข้ามา · ฝีมือตรงสายบวกเพิ่ม (tld 74)
export const promoRate = (st, mood) => mood + craftPromoGain(st, st.content.craft, st.age);
export function ageRank(st, mood) {
  if (promoOf(st)) st.ladder.prog += promoRate(st, mood);
}

// ปีนี้ถึงคิวการ์ดเลื่อนขั้นไหม (ไม่ดึงเลขสุ่ม)
export const promoDue = (st) => {
  const p = promoOf(st);
  return !!p && st.ladder.prog >= p.years;
};

// "อีกราว N ปีจะเลื่อนขั้น" — บอกทิศ ไม่บอกสูตร · ค่าไม่ถึง = บอกว่าต้องเก่งขึ้นก่อน
export function promoText(st, mood) {
  const p = promoOf(st);
  if (!p) return null;
  const short = Object.entries(p.need).some(([k, v]) => st[k] < v);
  const n = Math.max(1, Math.ceil((p.years - st.ladder.prog) / promoRate(st, mood)));
  return short ? `ต้องเก่งขึ้นอีกหน่อยถึงจะมีลุ้นเลื่อนขั้น` : `อีกราว ${n} ปีมีลุ้นเลื่อนขั้น`;
}

const STAT_TH = { health: 'ชีวิต', knowledge: 'ความรู้', relations: 'ความสัมพันธ์', network: 'เส้นสาย' };
const needText = (need) => `${Object.keys(need).map((k) => STAT_TH[k]).join('/')}ยังไม่ถึง`;

// การ์ดเลื่อนขั้น: รอตามคิว (ไม่ล็อก การ์ดจึงไม่ค้าง) · ทำผลงาน (ค่าถึงเกณฑ์) · วิ่งเต้น (บาป) · ขอพร
export function promoCard(st) {
  const p = promoOf(st);
  const next = stepName(st, st.ladder.rank + 1);
  const lift = { stats: Object.fromEntries(Object.keys(p.need).map((k) => [k, 1.5])) };
  // ถึงขั้นบนสุดของสายที่มีขั้นเฉพาะอาชีพ = ได้การ์ดเงินก้อนของอาชีพนั้นอีกครั้งเดียว (เลื่อนขั้นบนสุดได้ครั้งเดียวต่อชีวิต)
  const top = ladderOf(st).byOcc?.[st.occupation] && st.ladder.rank + 2 === stepsOf(st).length;
  const cash = top ? { schedules: [{ event: `rank_cash_${st.occupation}`, after_years: [0, 1] }] } : {};
  const win = (w, multipliers = lift) => ({ weight: w, ok: true, multipliers, text: `ได้เลื่อนเป็น${next}`, effects: { promote: 1, happiness: 1 }, ...cash });
  const miss = (text, fx = {}) => ({ weight: 1, text, effects: { promote: 0, ...fx } });
  const k = 0.5 + st.ladder.rank * 0.5;
  return {
    id: promoKey(st),
    category: 'work_money',
    type: 'A',
    text: `อายุ ${st.age} ปี ทำงานเป็น${stepName(st, st.ladder.rank)}มา ${st.age - st.ladder.since} ปี รอบประเมินเลื่อนเป็น${next}มาถึงแล้ว`,
    choices: [
      { text: 'ตั้งใจทำงาน รอผลประเมินตามคิว', outcomes: [win(p.odds * 0.6), miss('รอบนี้ยังไม่ถึงคิว ต้องรอรอบหน้า')] },
      {
        text: 'รับงานยากมาโชว์ฝีมือ',
        requires: { stats: Object.fromEntries(Object.entries(p.need).map(([s, v]) => [s, { min: v }])), reason: needText(p.need) },
        effects: { health: -1 },
        outcomes: [win(p.odds * 1.5), miss('งานยากล่มกลางทาง ผู้ใหญ่จำชื่อไปผิดทาง', { happiness: -1 })],
      },
      {
        text: 'วิ่งเต้น ฝากซองผู้ใหญ่',
        requires: { money: rankCash(k), reason: 'เงินไม่พอใส่ซอง' },
        effects: { money: rankCash(-k) },
        merit: BRIBE,
        outcomes: [
          win(p.odds * 2.5, null),
          { ...miss('ซองไปผิดคน เรื่องรั่วถึงหู ถูกย้ายไปนั่งตำแหน่งลอย', { happiness: -2, relations: -1 }), weight: 0.7 },
          { weight: 0.3, text: 'ถูกสอบวินัยเรื่องรับส่งซอง ถูกไล่ออกพร้อมเสียค่าทนาย', effects: { job: 'labor', money: rankCash(-1), happiness: -3, relations: -2 }, sets_flags: ['caught_fraud'] },
        ],
      },
      { text: 'ไหว้ขอพรก่อนประเมิน', outcomes: [win(p.odds * 0.6, { ...lift, wish: RANK_WISH }), miss('รอบนี้ยังไม่ถึงคิว ต้องรอรอบหน้า')] },
    ],
  };
}

// คิวการ์ดการเมืองปีนี้: มีตำแหน่ง = ครบวาระ · ยังไม่มี = สุ่มจาก rankRng ว่าชาวบ้านมาชวนไหม (เฉพาะคนถึงเกณฑ์ ชีวิตอื่นไม่ดึงเลขนี้)
export function officeDue(st) {
  if (st.office) return st.age >= st.office.next;
  // เคยโดนใบแดง/คดีทุจริต = ถูกตัดสิทธิ์ ไม่มีใครมาชวนอีก
  if (st.flags.caught_fraud || st.workFrom === null || st.age < OFFICE.ageFrom || st.age > OFFICE.ageTo) return false;
  // รอลงใหม่รอบหน้า: ถึงปีก็ออก ไม่ดึงเลขสุ่ม ไม่ดูคอนเน็คชั่น (เคยชนะมาแล้ว) · ปิดสายแล้วไม่ออกอีก
  if (st.officeBack) return st.officeBack.rank >= 0 && st.age >= st.officeBack.at;
  if (st.network < OFFICE.minNet) return false;
  st.rankRng ??= makeRng((st.seed ^ 0x1f83d9ab ^ 0x5be0cd19) >>> 0);
  // ลูกหลานตระกูลดังถูกชวนบ่อยขึ้น (B95b · เจ้าของเคาะ) — ×(1 + 0.5 × ขั้นชื่อเสียง)
  return st.rankRng.next() < OFFICE.entry * (1 + OFFICE.fame * (st.fame ?? 0));
}

// การ์ดเลือกตั้ง: ชิงขั้นถัดไป · รักษาตำแหน่งเดิม · ซื้อเสียง (บาปหนัก โดนใบแดงหลุดตำแหน่ง) · ขอพร · วางมือ
// คนกรุงเทพฯ ไม่มีหมู่บ้าน เริ่มที่ขั้นแรกที่เป็นงานเต็มเวลา
// ขั้นที่ใบเลือกตั้งปีนี้จะชิง · canUp = มีขั้นบนให้ลง
function officeTarget(st) {
  const steps = st.content.era.careers.office.steps;
  const first = st.ses === 'bkk' ? steps.findIndex((s) => s.full && !s.vacant) : 0;
  const cur = st.office ? st.office.rank : -1;
  const back = !st.office && st.officeBack ? st.officeBack.rank : -1;
  const top = steps.length - 1;
  const next = back >= 0 ? back : cur < 0 ? first : officeNext(steps, cur);
  // ขั้นบนสุดที่ใช้ปีครบเพดานแล้วชิงอีกไม่ได้ (ทางชวนใหม่จากขั้นล่างก็ไม่ทะลุ)
  const canUp = next >= 0 && !(next === top && (st.topTerms ?? 0) * OFFICE.term >= OFFICE.cap);
  return { steps, cur, back, next, canUp };
}

// ลง ส.ส. ขณะไม่มีพรรค = เลือกพรรคก่อนสร้างใบเลือกตั้ง (น้ำหนักชนะกับค่าหาเสียงคิดตอนสร้างใบ)
export function partyPickDue(st) {
  if (st.party) return false;
  const { steps, cur, next, canUp } = officeTarget(st);
  const mp = mpRank(steps);
  return (canUp && next === mp) || cur === mp;
}
export const partyPickCard = (st) => ({
  id: `office_pick_${st.age}`,
  category: 'society',
  text: 'ใกล้วันรับสมัคร ส.ส. มีสามพรรคส่งคนมาทาบทาม ถ้าจะลงก็ต้องเลือกเสื้อสักตัว',
  choices: partyOffers(st).map((p) => ({ text: `คุยกับพรรค${p.name}`, effects: { party: p.id } })),
});

// การ์ดพรรคของ ส.ส. ที่นั่งอยู่ (tld 36): ตั้งพรรคปีแรกของวาระ · ถูกดูดหรือถูกชวนปีสุดท้ายก่อนเลือกตั้ง
export const POACH_PAY = 3;
const foundPrice = (st) => rankCash(st.content.era.careers.office.parties.found.cost);
const needFound = (st) => ({ money: foundPrice(st), reason: 'เงินไม่พอตั้งพรรค' });
export function partyCardDue(st, money) {
  if (st.office?.rank !== mpRank(st.content.era.careers.office.steps)) return null;
  const year = st.age - st.office.since;
  if (year === 1 && st.party?.id !== OWN_PARTY && st.money >= money(foundPrice(st))) return foundCard(st);
  if (year !== OFFICE.term - 1) return null;
  if (!st.party) return inviteCard(st);
  return st.party.id !== OWN_PARTY && !st.poached ? poachCard(st) : null;
}
const foundCard = (st) => ({
  id: `office_found_${st.age}`,
  category: 'society',
  text: 'หัวคะแนนรุ่นเก่ายุให้ตั้งพรรคเอง บอกว่าหัวหน้าต้องเป็นคุณ แล้วเลื่อนกระดาษจดยอดเงินตั้งต้นมาให้ดู ตัวเลขยาวอยู่',
  choices: [
    ...st.content.era.careers.office.parties.reserve.map((name) => ({ text: `ตั้งพรรค${name}`, requires: needFound(st), effects: { found_name: name } })),
    { text: 'ยังไม่ตั้งพรรค' },
  ],
});
export const foundGoodCard = (st, name) => {
  const price = foundPrice(st);
  return {
    id: `office_good_${st.age}`,
    category: 'society',
    text: `ป้ายพรรค${name}ร่างเสร็จแล้ว เหลือแต่ว่าอยากให้คนจำพรรคนี้เรื่องอะไร`,
    choices: st.content.era.careers.office.parties.found.goods.map((g) => ({
      text: g.label,
      requires: needFound(st),
      effects: { money: { ...price, amount: -price.amount }, party_found: { name, good: g.id } },
    })),
  };
};
const poachCard = (st) => {
  const to = partySuitor(st);
  return {
    id: `office_poach_${st.age}`,
    category: 'society',
    text: `ใกล้เลือกตั้ง คนของพรรค${to.name}หิ้วกระเป๋ามาถึงบ้าน วางไว้ข้างแก้วน้ำ แล้วชวนย้ายไปลงในนามพรรคเขา`,
    choices: [
      { text: 'รับกระเป๋าแล้วย้ายพรรค', effects: { money: rankCash(POACH_PAY), party: to.id, relations: -1 } },
      { text: 'ส่งแขกกลับ อยู่พรรคเดิม' },
    ],
  };
};
const inviteCard = (st) => {
  const by = partySuitor(st);
  return {
    id: `office_join_${st.age}`,
    category: 'society',
    text: `ใกล้เลือกตั้ง คนของพรรค${by.name}มานั่งรอหน้าบ้าน บอกว่าเสื้อพรรคยังเหลือให้ ส.ส. ที่ไม่มีสังกัดอีกตัว`,
    choices: [
      { text: `เข้าพรรค${by.name}`, effects: { party: by.id } },
      { text: 'อยู่ไม่สังกัดต่อ' },
    ],
  };
};

// ก่อนปีนี้การ์ดไม่เอ่ยชื่อ กกต. ป.ป.ช. (decisions 1000 1001) · ดูปีในเกมของการ์ด
export const AGENCY_YEAR = 2543;
const agenciesExist = (st) => st.birthYear + st.age >= AGENCY_YEAR;

// การ์ดเลือกตั้ง: fromPick = ใบที่ต่อจากใบเลือกพรรค ทางที่ไม่ได้ลง ส.ส. หรือนายกฯ ถอนตัวจากพรรค (decisions 930 943)
export function officeCard(st, { fromPick = false } = {}) {
  const { steps, cur, back, next, canUp } = officeTarget(st);
  const top = steps.length - 1;
  const stay = cur === OFFICE.stay;
  // ยอดบันได: id คงเลขท้ายบันไดแบบเดิม
  const up = canUp ? next : steps.length;
  // ขั้นที่มีชื่อย่อย ผลชนะบอกชื่อย่อยที่จะได้ (setOffice ทอยด้วยค่าเดียวกัน)
  const won = (r) => subOf(steps[r], st)?.name ?? steps[r].name;
  const curName = cur >= 0 && officeName(st);
  // การ์ดของขั้นท้องถิ่นเรียกตามชื่อย่อย (ผู้ใหญ่บ้าน/กำนัน) — ชื่อเต็มมีวงเล็บ อ่านติดเมื่ออยู่กลางประโยค
  const localName = stay && (st.office.sub ?? curName);
  const odds = (r) => (OFFICE.odds[r] ?? OFFICE.odds.at(-1)) * partyWin(st, r);
  const keep = OFFICE.keep * partyWin(st, cur);
  const lift = { stats: { network: 1.6, relations: 1.4 } };
  // แพ้ตอนมีตำแหน่ง/ตอนลงใหม่รอบหน้า = ได้คิวลงสนามที่แพ้อีกรอบ (rerun) — แพ้ตอนลาออกชิงขั้นบนก็กลับมาชิงขั้นบนนั้น · แพ้ตอนรักษาตำแหน่ง = ลงขั้นเดิม
  const lose = cur < 0 && back < 0 ? 'แพ้เลือกตั้ง คะแนนห่างคนที่ชนะไม่มาก' : cur < 0 ? 'แพ้อีกรอบ คะแนนตามหลังไม่มาก' : stay ? `แพ้ ต้องพ้นจากตำแหน่ง${localName}ที่ลาออกมาลงสมัคร` : `แพ้ หลุดจากตำแหน่ง${curName}`;
  const run = (r, w, multipliers = lift, text = `ชนะ ได้เป็น${won(r)}`) => [
    { weight: w, ok: true, multipliers, text, effects: { office: r, network: 1 } },
    { weight: 1, text: lose, effects: { office: -1, happiness: -1, ...((cur >= 0 || back >= 0) && { rerun: r }) } },
  ];
  const choices = [];
  if (canUp) {
    const cost = rankCash(OFFICE.campaign * OFFICE.tier[up] * (steps[up].full ? partyCampaign(st) : 1));
    choices.push({ text: `ลงสมัคร${steps[up].name} หาเสียงด้วยผลงาน`, requires: { money: cost, reason: 'เงินไม่พอค่าหาเสียง' }, effects: { money: { ...cost, amount: -cost.amount } }, outcomes: run(up, odds(up)) });
    choices.push({
      text: `ลงสมัคร${steps[up].name} แจกเงินซื้อเสียง`,
      requires: { money: rankCash(OFFICE.tier[up]), reason: 'เงินไม่พอแจก' },
      effects: { money: rankCash(-OFFICE.tier[up]) },
      merit: VOTE_BUY,
      outcomes: [
        { weight: odds(up) * 2.5, ok: true, text: `ชนะ ได้เป็น${won(up)}`, effects: { office: up } },
        // ชิงขั้นท้องถิ่น (ต่ำกว่า ส.ส.) ไม่เอ่ยใบแดงทุกปี (decisions 1002)
        { weight: 1, text: agenciesExist(st) && up >= mpRank(steps) ? 'กกต. แจกใบแดง ถูกตัดสิทธิ์ลงสมัครไปอีกหลายปี' : 'มีคนมาสอบเรื่องแจกเงิน แล้วมีคำสั่งตัดสิทธิ์ ลงสมัครไม่ได้ไปอีกหลายปี', effects: { office: -1, happiness: -2, relations: -1 }, sets_flags: ['caught_fraud'] },
      ],
    });
    choices.push({ text: `ไหว้ขอพรก่อนลงสมัคร${steps[up].name}`, outcomes: run(up, odds(up), { ...lift, wish: RANK_WISH }) });
  }
  // ผู้นำท้องถิ่นไม่มีเลือกตั้งซ้ำ: ไม่ลงชิงขั้นถัดไป = อยู่ต่ออีกรอบ (ตั้งตำแหน่งเดิมใหม่ ชื่อย่อยเดิม การ์ดงบกลางรอบยังออก)
  if (stay) choices.push({ text: `อยู่เป็น${localName}ต่อ ไม่ลงสมัคร`, effects: { office: cur } });
  else if (cur >= 0) choices.push({ text: `ลงรักษาตำแหน่ง${curName}`, outcomes: run(cur, keep, lift, `ชาวบ้านเลือกกลับมาอีกสมัย`) });
  // ไม่ลงบนใบลงใหม่ = ปิดสายการเมืองทั้งชีวิต (rerun -1) ไม่กลับเข้ากองชวนสุ่ม
  choices.push(cur < 0 ? (back >= 0 ? { text: 'ไม่ลงแล้ว พอแค่นี้', effects: { office: -1, rerun: -1 } } : { text: 'ขอบคุณ แต่ไม่ลงสมัคร', effects: { office: -1 } }) : { text: 'วางมือ ไม่ลงอีกแล้ว', effects: { office: -1, happiness: 1 } });
  // ตำแหน่งบนสุดไม่มีขั้นให้ลงต่อ เหลือแค่ลงรักษากับวางมือ ทางที่เติมจึงแยกเป็นเส้นขอพรกับส่งไม้ต่อ
  if (!canUp && cur >= 0) {
    choices.push({ text: `ไหว้ขอพรก่อนลงรักษาตำแหน่ง${curName}`, outcomes: run(cur, keep, { ...lift, wish: RANK_WISH }, `ชาวบ้านเลือกกลับมาอีกสมัย`) });
    choices.push({ text: 'ดันคนสนิทลงแทน คุมอยู่เบื้องหลัง', effects: { office: -1, network: 1 } });
  }
  // ดูจากขั้นที่ชนะแล้วได้: ลงรักษาตำแหน่งท้องถิ่นก็มีผลแพ้ชนะ แต่ไม่ใช่สนามของพรรค
  if (fromPick) {
    const partyRace = [mpRank(steps), top];
    for (const c of choices) if (!c.outcomes?.some((o) => partyRace.includes(o.effects.office))) c.effects = { ...c.effects, party_leave: true };
  }
  return {
    id: `office_${up}`,
    category: 'society',
    type: 'A',
    text: back >= 0 ? `อายุ ${st.age} ปี เลือกตั้ง${steps[up].name}รอบใหม่มาถึง หลังแพ้เมื่อรอบก่อน` : cur < 0 ? `อายุ ${st.age} ปี คนในพื้นที่มาชวนให้ลงสมัคร${steps[up].name}` : stay ? `อายุ ${st.age} ปี มีเลือกตั้ง${steps[up].name} ถ้าจะลงต้องลาออกจาก${localName}ก่อน` : `อายุ ${st.age} ปี ครบวาระ${curName}แล้ว จะเอายังไงต่อ`,
    choices,
  };
}

// ประกาศรับสมัครสอบเข้ารับราชการ (B40) — ทางเข้าราชการ/ตำรวจกลางทางสำหรับคนที่ไม่ได้สอบตอนเรียนจบ
// ถึงเกณฑ์อายุและยังไม่อยู่ในสายที่มีบำนาญ ทอยจาก rankRng ปีละครั้ง · ออกได้ไม่เกิน RECRUIT.max ครั้งต่อชีวิต
export const RECRUIT = { ageFrom: 22, ageTo: 35, chance: 0.07, max: 2, odds: 1.2 };
export function recruitDue(st) {
  if (st.workFrom === null || st.age < RECRUIT.ageFrom || st.age > RECRUIT.ageTo || (st.recruited ?? 0) >= RECRUIT.max) return false;
  if (ladderOf(st)?.pension) return false;
  st.rankRng ??= makeRng((st.seed ^ 0x1f83d9ab ^ 0x5be0cd19) >>> 0);
  if (st.rankRng.next() >= RECRUIT.chance) return false;
  st.recruited = (st.recruited ?? 0) + 1;
  return true;
}
export function recruitCard(st) {
  const evaded = !!st.flags[DRAFT_EVADED];
  const caught = (text, effects) => [{ weight: 1, text: `ตรวจประวัติเจอว่าเคยหนีเกณฑ์ทหาร ${text}`, effects }];
  const join = (id, w, multipliers, text) => (evaded ? caught('ชื่อถูกขีดออก กลับไปทำงานเดิมต่อ', { happiness: -1 }) : [
    { weight: w, ok: true, multipliers, text, effects: { ladder: id, happiness: 1 } },
    { weight: 1, text: 'สอบไม่ติด กลับไปทำงานเดิมต่อ', effects: { happiness: -1 } },
  ]);
  const lift = { stats: { knowledge: 1.6 } };
  return {
    id: 'recruit_gov',
    category: 'work_money',
    type: 'A',
    text: `อายุ ${st.age} ปี มีประกาศรับสมัครสอบเข้ารับราชการ`,
    choices: [
      { text: 'สมัครสอบข้าราชการพลเรือน', requires: { edu: 'อาชีวะ', reason: 'ต้องจบ ปวช. ขึ้นไป' }, outcomes: join('gov', RECRUIT.odds, lift, 'สอบผ่าน ได้บรรจุเป็นข้าราชการ') },
      { text: 'สมัครสอบนายทหารจากบุคคลภายนอก', requires: { stats: { health: { min: 55 } }, edu: 'อุดมศึกษา', reason: 'ต้องจบปริญญาและร่างกายผ่านเกณฑ์' }, outcomes: join('army', RECRUIT.odds, { stats: { health: 1.5, knowledge: 1.3 } }, 'ผ่านการคัดเลือก ได้ติดยศนายทหาร') },
      { text: 'สมัครสอบเป็นตำรวจ', requires: { stats: { health: { min: 50 } }, edu: 'มัธยม', reason: 'ต้องจบมัธยมและร่างกายผ่านเกณฑ์' }, outcomes: join('police', RECRUIT.odds, { stats: { health: 1.5, knowledge: 1.3 } }, 'ผ่านทั้งข้อเขียนและร่างกาย ได้ติดยศตำรวจ') },
      {
        text: 'ฝากเส้นผู้ใหญ่ให้ช่วยดู',
        requires: { stats: { network: { min: 50 } }, edu: 'มัธยม', reason: 'ต้องจบมัธยมและมีคนรู้จักให้ฝาก' },
        merit: BRIBE,
        outcomes: evaded ? caught('ชื่อที่ฝากไว้ก็ช่วยไม่ได้ ที่ทำงานเดิมรู้กันทั่ว', { happiness: -2, relations: -1 }) : [
          { weight: RECRUIT.odds * 3, ok: true, text: 'ชื่อผ่านตามที่ฝากไว้ ได้บรรจุเป็นข้าราชการ', effects: { ladder: 'gov' } },
          { weight: 1, text: 'เรื่องฝากเส้นรั่ว ถูกตัดสิทธิ์สอบ ที่ทำงานเดิมก็รู้กันทั่ว', effects: { happiness: -2, relations: -1 } },
        ],
      },
      { text: 'ไม่สอบ ทำงานเดิมต่อ', effects: {} },
    ],
  };
}

// เงินชดเชยเลิกจ้าง (พ.ร.บ.คุ้มครองแรงงาน ม.118): จำนวนวันของค่าจ้างสุดท้ายตามอายุงานในที่ทำงานนี้ — ผู้เรียกคูณค่าจ้างรายวัน
export function severanceDays(st) {
  const days = (st.age - (st.jobSince ?? st.workFrom ?? st.age)) * 365;
  return [...st.content.era.careers.severance].reverse().find(([min]) => days >= min)?.[1] ?? 0;
}

// ขั้นยศ + ตำแหน่งการเมืองรวมเป็นระดับเดียว — การ์ดยั่วทุจริตออกถี่ขึ้นตามระดับ (multipliers.rank)
export const rankLevel = (st) => (st.ladder?.rank ?? 0) + (st.office ? OFFICE.tier[st.office.rank] : 0);

// โครงการเกษียณก่อนกำหนด (B40): ลูกจ้างอายุ EARLY.from–EARLY.to ทอยจาก rankRng ครั้งเดียวต่อปี ออกได้ครั้งเดียวในชีวิต
// ราชการ/ทหาร/ตำรวจไม่มีโครงการนี้ · ตำแหน่งการเมืองเต็มเวลาไม่ใช่ลูกจ้าง
export const EARLY = { from: 50, to: 58, chance: 0.06 };
export function earlyDue(st) {
  if (st.earlyOffered || st.age < EARLY.from || st.age > EARLY.to || ladderOf(st)?.pension || officeFull(st) || st.occupation === 'labor' || st.occupation === 'farmer') return false;
  st.rankRng ??= makeRng((st.seed ^ 0x1f83d9ab ^ 0x5be0cd19) >>> 0);
  if (st.rankRng.next() >= EARLY.chance) return false;
  st.earlyOffered = true;
  return true;
}
export function earlyCard(st) {
  return {
    id: 'early_retire',
    category: 'work_money',
    type: 'A',
    text: `อายุ ${st.age} ปี ที่ทำงานเปิดโครงการเกษียณก่อนกำหนด ใครสมัครได้เงินชดเชยก้อนตามอายุงาน`,
    choices: [
      { text: 'รับเงินก้อน เกษียณพักผ่อน', effects: { severance: true, retire: true, happiness: 1, health: 1 } },
      {
        text: 'รับเงินก้อน ไปเปิดกิจการเอง',
        effects: { severance: true },
        outcomes: [
          { weight: 2, ok: true, multipliers: { stats: { network: 1.5, relations: 1.3 } }, text: 'ลูกค้าเก่าตามมาอุดหนุน กิจการเล็กเลี้ยงตัวได้สบาย', effects: { job: 'service', income_mult: 1.3, happiness: 2 }, sets_flags: ['own_business'] },
          { weight: 2, text: 'ทำเลไม่ดี เงินชดเชยละลายไปกับค่าเช่าในสองปี', effects: { job: 'service', money: rankCash(-1.5), happiness: -2 }, sets_flags: ['own_business'] },
        ],
      },
      { text: 'อยู่ต่อจนครบเกษียณ', effects: {} },
      {
        text: 'ต่อรองขอเงินก้อนเพิ่มก่อนเซ็น',
        requires: { stats: { network: { min: 50 } }, reason: 'ไม่มีใครในฝ่ายบุคคลให้คุยด้วย' },
        outcomes: [
          { weight: 1, ok: true, multipliers: { stats: { network: 1.5 } }, text: 'ฝ่ายบุคคลยอมเพิ่มให้อีกครึ่งปี รับเงินแล้วเกษียณสบายใจ', effects: { severance: true, retire: true, money: rankCash(0.5), happiness: 1 } },
          { weight: 1, text: 'ต่อรองจนเขาปิดรับสมัคร ต้องทำงานต่อแบบเสียหน้า', effects: { happiness: -1 } },
        ],
      },
    ],
  };
}

// ข้อเสนองานที่อื่น (tld 33 · เจ้าของเคาะ decisions 712): คนสายบำนาญ (ราชการ/ทหาร/ตำรวจ) ขั้น 1 ถึงก่อนขั้นบนสุด · ทอยจาก offerRng ปีละครั้ง ออกได้ครั้งเดียวต่อชีวิต
// รับ = ย้ายไปสายเอกชน บำนาญหายหมด · ปฏิเสธ = ปีในขั้น +loyal · ช่อง offerRng/offered เกิดเมื่อเข้าเงื่อนไขและทอยเท่านั้น (ชีวิตอื่น state เท่าเดิม)
export const OFFER = { ageFrom: 28, ageTo: 54, chance: 0.03, loyal: 1 };
const privateSteps = (st) => st.content.era.careers.ladders.private.steps;
// ขั้นเอกชนที่ได้เมื่อรับ: ขั้นต่ำสุดที่มีเงินตั้งสูงกว่าเงินตั้งของขั้นเดิม (พลาด) · +1 ขั้นเมื่อได้ (ไม่เกินขั้นบนสุดของสายเอกชน) · ไม่มีขั้นที่เงินสูงกว่า = null
export function offerRanks(st) {
  const cur = stepOf(st).pay;
  const steps = privateSteps(st);
  const lo = steps.findIndex((s, i) => i > 0 && s.pay > cur);
  return lo < 0 ? null : { lo, hi: Math.min(lo + 1, steps.length - 1) };
}
export function offerDue(st) {
  if (st.offered || st.age < OFFER.ageFrom || st.age > OFFER.ageTo || !ladderOf(st)?.pension || officeFull(st)) return false;
  const r = st.ladder.rank;
  if (r < 1 || r >= ladderOf(st).steps.length - 1 || !offerRanks(st)) return false;
  st.offerRng ??= makeRng((st.seed ^ 0x3c6ef372 ^ 0xa54ff53a) >>> 0);
  if (st.offerRng.next() >= OFFER.chance) return false;
  st.offered = true;
  return true;
}
// ใบที่เข้าคิวไว้ยังใช้ได้ตอนจะขึ้นจอไหม: ยังทำงานในสายบำนาญและยังไม่ถึงขั้นบนสุด
export const offerStillOpen = (st) => !!st.ladder && !!ladderOf(st)?.pension && st.ladder.rank >= 1 && st.ladder.rank < ladderOf(st).steps.length - 1 && !officeFull(st) && !!offerRanks(st);
// ย้ายเข้าสายเอกชนที่ขั้นที่กำหนด (effects.offer): อาชีพตามขั้น — ขั้น 1 = ผู้ชำนาญการ · ขั้นสูงกว่า = ผู้จัดการ · ไม่มี from = ไม่นับอายุราชการ ไม่มีบำนาญ
export function enterPrivate(st, rank) {
  st.ladder = { id: 'private', rank, since: st.age, prog: 0 };
  const o = st.content.era.finance.occupations.find((x) => x.id === (rank >= 2 ? 'manager' : 'professional'));
  st.occupation = o.id;
  st.occupationName = o.name;
}
export function offerCard(st) {
  const { lo, hi } = offerRanks(st);
  const steps = privateSteps(st);
  const at = (r) => steps[r].name;
  return {
    id: 'job_offer',
    category: 'work_money',
    type: 'A',
    text: `อายุ ${st.age} ปี ทำงานเป็น${stepName(st, st.ladder.rank)}มา ${st.age - st.ladder.since} ปี มีบริษัทเอกชนติดต่อมาชวนไปทำงานด้วย ให้เงินเดือนมากกว่าที่นี่ แต่ถ้าไปจะนับอายุราชการไม่ได้ ไม่มีบำนาญตอนเกษียณ`,
    choices: [
      {
        text: 'รับข้อเสนอ ย้ายไปเอกชน (ไม่มีบำนาญ)',
        hint: 'เงินเดือนสูงกว่าเดิม · อายุราชการที่สะสมมาไม่นับ บำนาญหายทั้งหมด',
        outcomes: [
          { weight: 2, ok: true, multipliers: { stats: { network: 1.5 } }, text: `บริษัทให้ตำแหน่งสูงกว่าที่ตกลงไว้ตอนแรก เริ่มงานเป็น${at(hi)}`, effects: { offer: hi } },
          { weight: 3, text: `ตำแหน่งเป็นไปตามที่ตกลงไว้ ไม่มีอะไรเพิ่ม เริ่มงานเป็น${at(lo)}`, effects: { offer: lo } },
        ],
      },
      {
        text: 'ปฏิเสธ ขออยู่ต่อ',
        outcomes: [{ weight: 1, text: 'หัวหน้ารู้ว่าเราไม่ไปไหน เรื่องเลื่อนขั้นรอบหน้าเลยมีคนช่วยพูดให้', effects: { ladder_prog: OFFER.loyal, happiness: 1 } }],
      },
    ],
  };
}

// ค่าจ้างขั้นแรกของสายที่ตัวเลือกพาเข้า (ช่วงรายได้บนตัวเลือกสอบเข้า)
export const ladderStartPay = (st, id, year) => scaled(st, st.content.era.careers.ladders[id].steps[0].pay, year);

// กลางวาระ (B40 · เจ้าของเคาะข้อ 3): งบก้อนใหม่ลงพื้นที่ — ทำเพื่อส่วนรวมได้บุญ · โกงงบบาปหนัก โดนจับหลุดตำแหน่ง · รังแกคนไม่เลือกเรา
// ออกปีที่นั่งตำแหน่งครบครึ่งวาระ ไม่ดึงเลขสุ่ม
export const budgetDue = (st) => !!st.office && st.age === st.office.since + OFFICE.term / 2;
// โครงการของตำแหน่ง (ใบ 34): ทำตามแบบ/คุมงานเองได้ผลย้อนบวก · โกงงบถล่มย้อน — การ์ดผลอยู่ content/office_projects.yaml
export const PROJECT = { ranks: [0, 1, 2], back: [2, 8], skill: 55 };
export const PROJECTS = { road: 'ถนนสายใหม่', alms: 'โรงทานของชุมชน', dike: 'ฝายกั้นน้ำ', school: 'อาคารเรียนหลังใหม่' };
// โครงการละครั้งต่อชีวิต เพราะการ์ดผลย้อนออกซ้ำไม่ได้ · เลือกจาก seed + อายุ ไม่ดึง stream ใด
function projectOf(st) {
  if (!PROJECT.ranks.includes(st.office.rank)) return null;
  const free = Object.keys(PROJECTS).filter((id) => st.projects?.[id] === undefined);
  if (!free.length) return null;
  return free[((Math.imul(st.seed ^ 0x6a09e667, 0x9e3779b1) >>> 7) + st.age) % free.length];
}

export function budgetCard(st) {
  const name = officeName(st);
  const k = OFFICE.tier[st.office.rank];
  const p = projectOf(st);
  const back = (end) => p && { schedules: [{ event: `proj_${p}_${end}`, after_years: PROJECT.back }] };
  const build = p && { project: p, honest: true };
  const caughtText = agenciesExist(st) ? 'ถนนพังก่อนหน้าฝน ป.ป.ช. มาสอบ ถูกให้พ้นตำแหน่งพร้อมคดีติดตัว' : 'ถนนพังก่อนหน้าฝน มีคนมาสอบ มีคำสั่งให้พ้นจากตำแหน่งพร้อมคดีติดตัว';
  const caught = { weight: 1, text: caughtText, effects: { office: -1, money: rankCash(-2), happiness: -3, relations: -2 }, sets_flags: ['caught_fraud'] };
  const skim = p
    ? { effects: { money: rankCash(k), project: p }, ...back('crack') }
    : { outcomes: [{ weight: 3, ok: true, text: 'ถนนเสร็จทันวาระ เงินส่วนต่างเข้ากระเป๋าเงียบ ๆ', effects: { money: rankCash(k) } }, caught] };
  return {
    id: `office_budget_${st.office.rank}`,
    category: 'society',
    type: 'A',
    text: `อายุ ${st.age} ปี งบพัฒนาก้อนใหม่ลงมาถึงมือ${name}${p ? ` งานใหญ่รอบนี้คือ${PROJECTS[p]}` : ''}`,
    choices: [
      { text: p ? 'ทำตามแบบ ใช้งบเต็มจำนวน' : 'ทำถนนกับประปาให้ชาวบ้านตามที่ขอ', effects: { relations: 1, network: 1, happiness: 1, ...build }, merit: [{ cat: 'help_others', level: 1 }], ...back('thank') },
      { text: 'ฮั้วประมูล กินหัวคิวผู้รับเหมา', merit: [{ cat: 'greed_harm', level: 2 }], ...skim },
      { text: 'แบ่งโครงการให้หัวคะแนนของตัวเอง', effects: { network: 2, relations: -1 }, merit: [{ cat: 'greed_harm', level: 1 }] },
      { text: 'ตัดงบหมู่ที่ไม่เลือกเรา ให้รู้ว่าใครเป็นใหญ่', effects: { network: 1, relations: -2 }, merit: [{ cat: 'oppress_subjects', level: 1 }] },
      // ต่อท้ายลิสต์เท่านั้น: เซฟ/บอทจำตัวเลือกด้วยลำดับ
      ...(p ? [{ text: 'ออกแบบเอง ลงคุมงานเองทุกจุด', requires: { stats: { knowledge: { min: PROJECT.skill } }, reason: 'ความรู้ยังไม่พอคุมงานเอง' }, effects: { knowledge: 1, happiness: -1, ...build }, merit: [{ cat: 'help_others', level: 1 }], ...back('thank') }] : []),
    ],
  };
}
