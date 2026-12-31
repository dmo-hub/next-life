// ตลาดในชีวิต (ใบ 52): ซื้อ / หมดอายุ / ผลของของที่ถืออยู่ — รายการอยู่ใน content/rules/market.yaml
// st.market = { id: { since, end, sum?, quiet? } } · ชีวิตที่ไม่เคยซื้อไม่มีช่องนี้ ทุกฟังก์ชันคืนค่ากลาง ไม่ดึง st.rng/kinRng
// ผู้เรียกส่ง ctx = { month (รายได้ต่อเดือน บาท), open, working, step (ค่าของระดับผล ±1) } — ไม่ import life.mjs (import วน)
import { addMember, PET_KINDS } from './family.mjs';
import { makeRng, mixSeed } from './rng.mjs';
import { craftLevel } from './craft.mjs';

const MARKET_WHY = { family: 'ต้องมีคู่หรือลูกก่อน', work: 'ต้องมีงานก่อน', era: 'ยุคนี้ยังไม่มีขาย' };
const marketItems = (st) => st.content.market?.items ?? {};
const marketOwned = (st) => Object.entries(st.market ?? {}).map(([id, h]) => [marketItems(st)[id], h]).filter(([it]) => it);
const marketPet = (st) => st.kin.some((m) => m.role === 'pet' && m.alive && !m.left);

export const marketPrice = (it, month) => Math.max(100, Math.round((it.price * month) / 100) * 100);

function marketBlock(st, it, working) {
  if (it.min_year && st.birthYear + st.age < it.min_year) return 'era';
  if (it.need === 'family' && !st.kin.some((m) => (m.role === 'spouse' || m.role === 'child') && m.alive && !m.left)) return 'family';
  if (it.need === 'work' && !working) return 'work';
  return null;
}

// แถวของแผงตลาด · left = ปีที่เหลือหลังปีนี้ · 0 = ปีสุดท้าย ซื้อต่อได้
export function marketList(st, ctx) {
  if (!ctx.open) return [];
  return Object.entries(marketItems(st)).map(([id, it]) => {
    const h = st.market?.[id];
    const have = it.pet ? marketPet(st) : !!h;
    const left = h ? h.end - st.age : null;
    const price = marketPrice(it, ctx.month);
    const block = marketBlock(st, it, ctx.working);
    const can = !block && (!have || left === 0);
    return { id, name: it.name, fx: it.fx, years: it.years, renew: !!it.renew, price, have, left, why: block && MARKET_WHY[block], can, short: can && st.money < price,
      ...(it.brew && { brew: !!st.content.craft && craftLevel(st, st.content.craft, it.brew.skill, st.age) >= it.brew.rank }) };
  });
}

export function marketBuy(st, id, ctx) {
  const row = marketList(st, ctx).find((r) => r.id === id);
  if (!row) throw new Error('ไม่มีของนี้ในตลาด');
  if (!row.can) throw new Error(row.why ?? 'มีอยู่แล้ว');
  if (row.short) throw new Error('เงินไม่พอ');
  const it = marketItems(st)[id];
  st.money -= row.price;
  if (it.promo && st.ladder) st.ladder.prog += it.promo;
  if (it.pet) {
    const r = makeRng(mixSeed(st.seed ^ 0x4d4b, st.age));
    const kind = it.pet[r.int(0, it.pet.length - 1)];
    addMember(st, 'pet', { kind, maxAge: r.int(...PET_KINDS[kind].life), born: st.birthYear + st.age });
    return null;
  }
  return marketDose(st, id, ctx);
}

export function marketBrew(st, id, ctx) {
  const row = marketList(st, ctx).find((r) => r.id === id);
  if (!row?.can || !row.brew) throw new Error('ต้มเองตอนนี้ไม่ได้');
  return marketDose(st, id, ctx);
}

// รับของหนึ่งรอบ ซื้อหรือได้จากการ์ด · คืนโทษที่แกนต้องลง (null = ไม่มี) · ปีเดียวกันรับซ้ำไม่นับ
export function marketDose(st, id, ctx) {
  const it = marketItems(st)[id];
  if (!it || st.market?.[id]?.end === st.age + it.years) return null;
  // since คงปีที่เริ่มถือ — ต่ออายุแล้วความคุ้มครองไม่ขาดช่วง และนับปีกินติดกันได้
  const held = ((st.market ??= {})[id] ??= { since: st.age });
  held.end = st.age + it.years;
  delete held.fixed;
  if (it.payout) held.sum = Math.round(it.payout * ctx.month);
  // ปีที่ของยืดเองไม่ได้รับของรอบใหม่ จึงไม่นับเป็นปีที่กิน แต่ไม่ทำให้ขาดช่วง
  const run = held.end - held.since - (held.quiet ?? 0);
  const tolled = it.toll && run >= it.toll.after;
  if (!tolled) for (const [stat, level] of Object.entries(it.gives ?? {})) st[stat] = Math.max(0, Math.min(100, st[stat] + Math.sign(level) * ctx.step(Math.abs(level))));
  marketRisks(st);
  return tolled ? { chronic: it.toll.chronic, text: run === it.toll.after ? it.toll.text : null } : null;
}

// ปัจจัยเสี่ยงจากของที่ถือ — death.mjs อ่าน st.marketRisk ตรง ๆ
function marketRisks(st) {
  const risk = {};
  for (const [it] of marketOwned(st)) for (const [k, v] of Object.entries(it.risk ?? {})) risk[k] = (risk[k] ?? 1) * v;
  if (Object.keys(risk).length) st.marketRisk = risk;
  else delete st.marketRisk;
}

// ปีล่าสุดที่ผู้เล่นมีการ์ดบนจอและเปิดตลาดได้ — ชีวิตที่ไม่เคยถือของไม่มีช่องนี้
export function marketSee(st) {
  if (st.market) st.marketSeen = st.age;
}

// ปีสุดท้ายไม่มีการ์ดให้กดต่อ = ของยืดไปปีถัดไป ไม่คิดเงินและไม่ให้ผลครั้งเดียวซ้ำ
export function marketExpire(st) {
  if (!st.market) return;
  // เพิ่งซื้อ หรือเซฟเก่าที่ยังไม่มีช่องนี้: ปีที่เพิ่งจบมีการ์ดบนจอแน่ เพราะซื้อและบันทึกได้เฉพาะตอนนั้น
  st.marketSeen ??= st.age - 1;
  for (const [id, h] of Object.entries(st.market)) {
    if (st.age <= h.end) continue;
    if (st.marketSeen < h.end) {
      h.end = st.age;
      h.quiet = (h.quiet ?? 0) + 1;
    } else delete st.market[id];
  }
  marketRisks(st);
}

export const marketIncomeMult = (st) => marketOwned(st).reduce((m, [it]) => m * (it.income ?? 1), 1);
export const marketWarnLine = (st, line) => marketOwned(st).reduce((n, [it]) => Math.max(n, it.warn_line ?? n), line);

// ประกันคุ้มครองตั้งแต่ปีถัดจากที่ซื้อ — กันซื้อตอนเห็นการ์ดป่วยค้างอยู่แล้วเคลมทันที
const marketCover = (st, kind) => marketOwned(st).find(([it, h]) => it.insurance === kind && st.age > h.since);
export const marketInsured = (st) => !!marketCover(st, 'health');
export const marketDoctorMult = (st) => marketCover(st, 'health')?.[0].doctor_mult ?? 1;
export const marketPayout = (st) => marketCover(st, 'life')?.[1].sum ?? 0;

// ซ่อมของสึก (ใบ 55) — ไม่มีค่าสภาพ: ซ่อม = เลื่อน end กับนับครั้งใน st.market[id].fixed
export function marketRepairable(st, id) {
  const rule = st.content.market?.repair;
  const h = st.market?.[id];
  return !!rule && !!h && marketItems(st)[id]?.years > 1 && st.age === h.end && (h.fixed ?? 0) < rule.max;
}

// การ์ดของปีนี้ · รูปเดียวกับการ์ดยศ (engine สร้างเอง) ราคาคิดตามรายได้ตอนใบขึ้น
export function marketRepairCards(st, ctx) {
  if (!ctx.open) return [];
  const rule = st.content.market?.repair;
  return Object.keys(st.market ?? {}).filter((id) => marketRepairable(st, id)).map((id) => {
    const it = marketItems(st)[id];
    const text = rule.cards[id];
    const price = marketPrice({ price: it.price / rule.price_div }, ctx.month);
    return {
      id: `repair_${id}`,
      repair: id,
      category: 'work_money',
      type: 'A',
      title: text.title,
      text: text.text,
      choices: [
        { text: rule.choices.fix, hint: `${rule.choices.cost} ${price.toLocaleString('en-US')} บาท`, requires: { money: price, reason: 'เงินไม่พอซ่อม' }, effects: { market_repair: { id, price } }, result: text.fixed },
        { text: rule.choices.keep, result: text.kept },
      ],
    };
  });
}

// ซื้อใหม่จากแผงตลาดตอนใบค้างจออยู่ = ไม่เข้าเงื่อนไขแล้ว ไม่หักเงิน
export function marketRepair(st, { id, price }) {
  if (!marketRepairable(st, id) || st.money < price) return;
  const h = st.market[id];
  st.money -= price;
  h.end += Math.ceil(marketItems(st)[id].years / st.content.market.repair.years_div);
  h.fixed = (h.fixed ?? 0) + 1;
}
