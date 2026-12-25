// ตลาดในชีวิต (ใบ 52): ซื้อ / หมดอายุ / ผลของของที่ถืออยู่ — รายการอยู่ใน content/rules/market.yaml
// st.market = { id: { since, end, sum? } } · ชีวิตที่ไม่เคยซื้อไม่มีช่องนี้ ทุกฟังก์ชันคืนค่ากลาง ไม่ดึง st.rng/kinRng
// ผู้เรียกส่ง ctx = { month (รายได้ต่อเดือน บาท), open, working, step (ค่าของระดับผล ±1) } — ไม่ import life.mjs (import วน)
import { addMember, PET_KINDS } from './family.mjs';
import { makeRng, mixSeed } from './rng.mjs';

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
    return { id, name: it.name, fx: it.fx, years: it.years, renew: !!it.renew, price, have, left, why: block && MARKET_WHY[block], can, short: can && st.money < price };
  });
}

export function marketBuy(st, id, ctx) {
  const row = marketList(st, ctx).find((r) => r.id === id);
  if (!row) throw new Error('ไม่มีของนี้ในตลาด');
  if (!row.can) throw new Error(row.why ?? 'มีอยู่แล้ว');
  if (row.short) throw new Error('เงินไม่พอ');
  const it = marketItems(st)[id];
  st.money -= row.price;
  for (const [stat, level] of Object.entries(it.gives ?? {})) st[stat] = Math.max(0, Math.min(100, st[stat] + Math.sign(level) * ctx.step(Math.abs(level))));
  if (it.promo && st.ladder) st.ladder.prog += it.promo;
  if (it.pet) {
    const r = makeRng(mixSeed(st.seed ^ 0x4d4b, st.age));
    const kind = it.pet[r.int(0, it.pet.length - 1)];
    addMember(st, 'pet', { kind, maxAge: r.int(...PET_KINDS[kind].life), born: st.birthYear + st.age });
    return;
  }
  // since คงปีที่เริ่มถือ — ต่ออายุแล้วความคุ้มครองไม่ขาดช่วง
  const held = ((st.market ??= {})[id] ??= { since: st.age });
  held.end = st.age + it.years;
  if (it.payout) held.sum = Math.round(it.payout * ctx.month);
  marketRisks(st);
}

// ปัจจัยเสี่ยงจากของที่ถือ — death.mjs อ่าน st.marketRisk ตรง ๆ
function marketRisks(st) {
  const risk = {};
  for (const [it] of marketOwned(st)) for (const [k, v] of Object.entries(it.risk ?? {})) risk[k] = (risk[k] ?? 1) * v;
  if (Object.keys(risk).length) st.marketRisk = risk;
  else delete st.marketRisk;
}

export function marketExpire(st) {
  if (!st.market) return;
  for (const [id, h] of Object.entries(st.market)) if (st.age > h.end) delete st.market[id];
  marketRisks(st);
}

export const marketIncomeMult = (st) => marketOwned(st).reduce((m, [it]) => m * (it.income ?? 1), 1);
export const marketWarnLine = (st, line) => marketOwned(st).reduce((n, [it]) => Math.max(n, it.warn_line ?? n), line);

// ประกันคุ้มครองตั้งแต่ปีถัดจากที่ซื้อ — กันซื้อตอนเห็นการ์ดป่วยค้างอยู่แล้วเคลมทันที
const marketCover = (st, kind) => marketOwned(st).find(([it, h]) => it.insurance === kind && st.age > h.since);
export const marketInsured = (st) => !!marketCover(st, 'health');
export const marketDoctorMult = (st) => marketCover(st, 'health')?.[0].doctor_mult ?? 1;
export const marketPayout = (st) => marketCover(st, 'life')?.[1].sum ?? 0;
