// บอท 6 บุคลิก (ใบ 07): สุ่มล้วน · สายบุญ · สายบาป · สายเงิน/เสี่ยง · สายครอบครัว · สายสุขภาพ
// ทุกตัวเลือกจากตัวเลือกที่กดได้ (openChoices) · ตัดสินจากป้ายบนการ์ด (card.fx) ที่ผู้เล่นเห็นเท่านั้น
// ข้อยกเว้นเดียว: สายบุญ/บาปอ่านป้ายบุญบาปของตัวเลือก (holder.pending · ต่างโลกอ่าน ISEKAI_MERIT ของการ์ด) แทนการอ่านความหมายของข้อความแบบที่คนทำ — ไม่อ่านบัญชี
// เสมอกันสุ่มจาก stream ของบอท · holder = st (การ์ดชีวิต) หรือ af (การ์ดระหว่างชาติ)
import { playLife, openChoices, meritId, MERIT_WEIGHTS, MERIT_LEVELS, SIN_CATS, FLAG_CATS, STAT_LABELS, makeRng, mixSeed, lifeTreeDefs, lifeTreeStart, treeOffersNow, treeInvestNode, shopList, shopBuy, ISEKAI_FX, ISEKAI_LINK, ISEKAI_MERIT } from '../src/engine/index.mjs';

export const random = (card, rng) => {
  const open = openChoices(card);
  return open[rng.int(0, open.length - 1)];
};

// เลือกตัวที่คะแนนสูงสุด เสมอกันสุ่ม
const best = (card, rng, score) => {
  const open = openChoices(card);
  const s = open.map(score);
  const top = Math.max(...s);
  const ties = open.filter((_, j) => s[j] === top);
  return ties[rng.int(0, ties.length - 1)];
};

const meritScore = (c) =>
  (c.merit ?? []).reduce((s, t) => {
    const id = meritId(t.cat);
    if (id === 'neutral') return s;
    const v = MERIT_WEIGHTS[id] * (FLAG_CATS.includes(id) ? 1 : MERIT_LEVELS[t.level]);
    return s + (SIN_CATS.includes(id) ? -v : v);
  }, 0);
const extreme = (sign) => (card, rng, h) => {
  if (card.kind === 'isekai') {
    const m = ISEKAI_MERIT[card.id];
    return m ? best(card, rng, (i) => sign * meritScore({ merit: m[i] ?? [] })) : random(card, rng);
  }
  // การ์ดจัดสรรเงิน/เลือกทางเกิดไม่มีป้ายบุญบาป
  if (!h.pending?.choices) return random(card, rng);
  return best(card, rng, (i) => sign * meritScore(h.pending.choices[i]));
};

// ป้ายที่ผู้เล่นเห็นแตกเป็นชิ้นตาม " · " — ชิ้นค่าสถานะคือ "<ชื่อค่า> ↑/↓" ต่อท้าย "ระยะยาว" ได้ · การ์ดระหว่างชาติขึ้นต้น "ชาติหน้า"
const NAME = Object.fromEntries(Object.entries(STAT_LABELS).map(([k, v]) => [v, k]));
export function readFx(fx) {
  const out = { stat: {}, tags: [] };
  for (const part of (fx ?? '').split(' · ').filter(Boolean)) {
    const m = part.match(/(\S+) (↑|↓)/);
    // ป้าย "เงินเทา ↑" (ใบ 36) แยก key จาก money — เงินเทาใช้จ่ายไม่ได้จนฟอก สายเงินจึงให้น้ำหนักต่ำกว่าเงินสะอาด
    const key = m && (NAME[m[1]] ?? (m[1] === 'รายได้' ? 'income' : m[1] === 'เงินเทา' ? 'grey' : null));
    if (key) out.stat[key] = (out.stat[key] ?? 0) + (m[2] === '↑' ? 1 : -1) * (part.includes('ระยะยาว') ? 2 : 1);
    else out.tags.push(part);
  }
  return out;
}

// ป้ายต่างโลก (เจ้าของเคาะทาง 1 · 2026-10-31): ใบทุ่มเทเขียน "<ชื่อค่าต่างโลก> · … ขึ้น/ลด" — แปลงเป็นค่าโลกหลักตาม ISEKAI_LINK
// ที่แกนใช้สะท้อนผลกลับอยู่แล้ว (ชีวิต→สุขภาพ · ทอง→เงิน) ให้น้ำหนักบุคลิกชุดเดิมใช้ได้ · ใบเหตุการณ์บอกแค่โอกาส "70%" → ป้ายเสี่ยงชุดเดิม
const ISK_NAME = Object.fromEntries(Object.entries(ISEKAI_FX).map(([k, v]) => [v, k]));
const ISK_KEY = { ...ISEKAI_LINK, hp: 'health', gold: 'money' };
export function readIsekaiFx(fx) {
  const out = { stat: {}, tags: [] };
  const text = fx ?? '';
  const m = text.match(/^(.+) (ขึ้น|ลด)$/);
  if (m) for (const n of m[1].split(' · ')) {
    const key = ISK_KEY[ISK_NAME[n]];
    if (key) out.stat[key] = (out.stat[key] ?? 0) + (m[2] === 'ขึ้น' ? 1 : -1);
  }
  const pc = text.match(/^([0-9]+)%/);
  if (pc) out.tags.push(Number(pc[1]) < 50 ? 'เสี่ยงสูง' : Number(pc[1]) < 80 ? 'เสี่ยงกลาง' : 'สำเร็จ ?');
  return out;
}

// คะแนนจากน้ำหนักต่อค่าสถานะ + ป้ายคำ (ลงทุน · กู้ · เสี่ยง · สำเร็จ ?) · ป้าย "?" ล้วน = ไม่รู้ผล ได้ 0
const byLabel = (w, tag = () => 0) => (card) => (i) => {
  const { stat, tags } = card.kind === 'isekai' ? readIsekaiFx(card.fx?.[i]) : readFx(card.fx?.[i]);
  let s = 0;
  for (const [k, v] of Object.entries(stat)) s += (w[k] ?? 0) * v;
  for (const t of tags) s += tag(t);
  return s;
};

const RISK_TAG = { เสี่ยงสูง: 2, เสี่ยงกลาง: 1, ลงทุน: 2, 'สำเร็จ ?': 1 };
// การ์ดจัดสรรเงินมีแต่ชื่อทางเลือก — สายเสี่ยงจัดลำดับจากชื่อที่เห็น หุ้นก่อนที่ดินก่อนทอง
const ALLOC_RANK = ['หุ้น', 'ที่ดิน', 'ทอง', 'แบ่งเท่า'];
const allocScore = (card) => (i) => {
  const r = ALLOC_RANK.findIndex((w) => card.choices[i].includes(w));
  return r < 0 ? 0 : ALLOC_RANK.length - r;
};
const money = (card, rng, h) => {
  if (h.pending?.alloc) return best(card, rng, allocScore(card));
  return best(card, rng, byLabel({ money: 2, income: 3, grey: 1 }, (t) => RISK_TAG[t] ?? (t.startsWith('กู้') ? 1 : 0))(card));
};

const labelBot = (w) => (card, rng, h) => (h.pending?.alloc ? random(card, rng) : best(card, rng, byLabel(w)(card)));

// สายต่างโลก (B68d): กดรับการ์ดชวนไปต่างโลกใบแรก การ์ดอื่นสุ่ม · ประกาศ isekai ให้ playLife ส่งการ์ดชวนมาให้เลือก
// บอทใน BOTS ไม่ประกาศ ⇒ ปฏิเสธทุกใบโดยไม่ดึงเลขสุ่ม ชีวิตจึงเดินเท่าเดิม
export const isekaiBot = Object.assign((card, rng, h) => (card.entry ? 0 : random(card, rng, h)), { isekai: true });

// บอทเฉย (ไอเดีย 65-15): กดปุ่มที่ป้ายผลขยับน้อยสุด ไม่แตะทางเสี่ยง/ลงทุน/กู้ — ใช้วัดว่าการไม่ทำอะไรไม่ได้ชีวิตดีกว่าคนที่เลือกจริง
// ไม่อยู่ใน BOTS: ด่านที่วนบุคลิกทั้งชุดจะได้ตัวเลขเดิม · harness/passive.mjs เรียกตรง
const PASSIVE_ACT = /เสี่ยง|ลงทุน|กู้|สำเร็จ/;
const stillness = (card) => (i) => {
  const { stat, tags } = readFx(card.fx?.[i]);
  return -(Object.values(stat).reduce((s, v) => s + Math.abs(v), 0) + 2 * tags.filter((t) => PASSIVE_ACT.test(t)).length);
};
export const passive = (card, rng, h) => (h.pending?.alloc || !card.fx ? random(card, rng) : best(card, rng, stillness(card)));


// ทางดูแลสุขภาพนอกต้นไม้ (ของในตลาด · ปุ่มหาหมอ) อ่าน bot.health ('avoid' | 'seek') ตัดสินแทนบอทชุดเดียวกัน
// ตัวเลือกข้ามคือตัวท้ายก่อนตัวเลือกต้นไม้ (show_if.tree) ที่ต่อท้ายการ์ด — ตัวเลือกต้นไม้ซ่อนได้ กดตัวท้ายสุดตรง ๆ จึงล็อก
const skipIdx = (card, h) => {
  const cs = h?.pending?.id === card.id ? h.pending.choices : null;
  let i = card.choices.length - 1;
  while (cs && i > 0 && cs[i]?.show_if?.tree) i--;
  return i;
};
// ตัวเลือกการ์ดเนื้อหาที่ให้ยาสมุนไพร (ใบ 54) เป็นทางสุขภาพ — ตัดแค่ตัวเลือก ไม่ใช่ทั้งการ์ด
// กดตามปกติก่อนแล้วกดใหม่เฉพาะตอนได้ยา: ชีวิตที่ไม่ได้กดยาใช้เลขสุ่มเท่าเดิมทุกตัว
const herbless = (bot, card, a) => {
  const i = bot(card, ...a);
  const cs = a[1]?.pending?.id === card.id ? a[1]?.pending?.choices : null;
  if (cs?.[i]?.effects?.market !== 'herb') return i;
  return bot({ ...card, locked: card.choices.map((_, j) => card.locked?.[j] || cs[j]?.effects?.market === 'herb') }, ...a);
};
export const withHealth = (bot, health) => Object.assign((card, ...a) => {
  if (health !== 'avoid') return bot(card, ...a);
  return card.id?.startsWith('h196_') ? skipIdx(card, a[1]) : herbless(bot, card, a);
}, bot, health && { health });

const RAW_BOTS = {
  สุ่ม: random,
  สายบุญ: extreme(1),
  สายบาป: extreme(-1),
  สายเงิน: money,
  // ครอบครัวรองด้วยความสุข · สุขภาพรองด้วยความสุข — กันเสมอกันทั้งใบจนกลายเป็นบอทสุ่ม
  สายครอบครัว: labelBot({ relations: 3, happiness: 1 }),
  สายสุขภาพ: labelBot({ health: 3, happiness: 1 }),
};
const HEALTH_WAY = { สุ่ม: 'avoid', สายสุขภาพ: 'seek' };
export const BOTS = Object.fromEntries(Object.entries(RAW_BOTS).map(([k, b]) => [k, withHealth(b, HEALTH_WAY[k])]));

// นโยบายระดับใช้จ่าย (B29 · ใบ 52): สายเงินเก็บเงิน · สายสุขภาพเลือกความสุข — ไม่ผูกเข้า BOTS
// ด่านที่วนบอททั้งชุดจึงได้ชีวิตเดิมทุกบิต · ด่านที่วัดระดับใช้จ่ายห่อบอทเองด้วย withSpend
export const SPEND_WAY = { สายเงิน: 'frugal', สายสุขภาพ: 'luxury' };
export const withSpend = (bot, level) => Object.assign((...a) => bot(...a), bot, { spend: () => level });

// นโยบายต้นไม้ของบอท (ใบ 03 · ข้อ 85): ทุ่มโหนดเดียวทุกปีตลอดชีวิต ไม่มีตามน้ำ · เลือกโหนดตามโปรไฟล์แขนงเป้า ไม่ข้ามแขนงสุ่ม
// โปรไฟล์ = ไล่ปลดให้ครบแขนงเป้า: เลือกโหนดที่เปิดอยู่ซึ่งมีโหนดลูกหลานในแขนงเยอะสุด (เสมอกันสุ่ม) · โหนดซ่อนบอทไม่แตะ
// สุ่มจาก stream ของ seed ชีวิตแยกจากบอทเลือกตัวเลือกและ rng ของโลก — บอทที่ไม่ใส่ tree ไม่เคยแตะ ชีวิตของ lifehash เดิมจึงเท่าเดิม
const TREE_SALT = 0x1b873593;
const treeMemo = new WeakMap();
const descendants = (defs, id) => {
  const seen = new Set();
  const walk = (x) => { for (const [k, d] of Object.entries(defs)) if (!seen.has(k) && (d.pre ?? []).includes(x)) { seen.add(k); walk(k); } };
  walk(id);
  return seen.size;
};
// target = แขนงเดียว | รายการแขนง (โปรไฟล์คู่ ลงแขนงคู่เพื่อให้ถึงโหนดกลาง ข้อ 86) | 'start' (แขนงตามจุดเกิดของชีวิตนั้น ข้อ 97)
// โหนดกลางเลือกได้เมื่อแม่ทุกตัวอยู่ในแขนงเป้า (ถึงโหนดกลางได้ต้องปลดแม่ครบอยู่แล้ว)
const profile = (st, target) => (target === 'start' ? [lifeTreeStart(st)?.branch] : [].concat(target));
export function botTree(st, target) {
  let rng = treeMemo.get(st);
  if (!rng) treeMemo.set(st, (rng = makeRng(mixSeed(st.seed ^ TREE_SALT, st.gen ?? 1))));
  const defs = lifeTreeDefs(st);
  const want = profile(st, target);
  const offers = treeOffersNow(st).filter((id) => !defs[id].hidden && (want.includes(defs[id].branch) || (defs[id].and && defs[id].pre.every((p) => want.includes(defs[p].branch)))));
  if (st.tree?.cur && offers.includes(st.tree.cur)) return;
  if (!offers.length) return;
  const score = offers.map((id) => descendants(defs, id));
  const top = Math.max(...score);
  const from = offers.filter((_, i) => score[i] === top);
  const pick = from[rng.int(0, from.length - 1)];
  treeInvestNode(st, pick, !!defs[pick].keystone);
}
// นโยบายตลาด (ใบ 52): earn = เฉพาะของที่ดันรายได้หรือขั้นงาน · all = ทุกชิ้นที่กดได้ · ไม่สุ่ม จึงไม่ขยับ stream ไหน
// ไม่ผูกเข้า BOTS — ด่าน 3b ต้องไม่ซื้อของสุขภาพ (ข้อ 335) และชีวิตของด่านเดิมต้องเท่าเดิมทุกบิต
// คืนรายการ id ที่ซื้อในรอบนี้ ให้ตัววัดนับได้
export function botMarket(st, policy) {
  const items = st.content.market?.items ?? {};
  const bought = [];
  for (const { id } of shopList(st)) {
    if (policy === 'earn' && !items[id].income && !items[id].promo) continue;
    // อ่านแถวใหม่ทุกชิ้น: เงินลดลงหลังซื้อชิ้นก่อน
    const row = shopList(st).find((r) => r.id === id);
    if (row.can && !row.short) {
      shopBuy(st, id);
      bought.push(id);
    }
  }
  return bought;
}

// เลือกผลบนการ์ดด่าน (ใบ 05): สุ่มจาก stream ของ seed ชีวิตแยกจากบอทเลือกตัวเลือกและ rng ของโลก — การ์ดด่านออกเฉพาะชีวิตที่ทุ่มโหนดใหญ่ ชีวิตของบอทอื่นไม่ถูกแตะ
const GATE_SALT = 0x2c1b3c6d;
const gateMemo = new WeakMap();
export function botGate(card, st) {
  let rng = gateMemo.get(st);
  if (!rng) gateMemo.set(st, (rng = makeRng(mixSeed(st.seed ^ GATE_SALT, st.gen ?? 1))));
  const open = openChoices(card);
  return open[rng.int(0, open.length - 1)];
}
export const withGate = (bot) => (card, rng, st) => (card.id?.startsWith('tree_gate_') ? botGate(card, st) : bot(card, rng, st));
export const withTree = (bot, target) => Object.assign((...a) => bot(...a), bot, { tree: (st) => botTree(st, target) });

// บอทหาช่องโหว่ (ใบ 331): ตารางคะแนนรายตัวเลือกที่เรียนข้ามหลายชีวิต · harness/exploit.mjs เป็นคนเรียน · ไม่อยู่ใน BOTS ด่านอื่นจึงได้ชีวิตเดิม
// การ์ดเนื้อหาจำตัวเลือกด้วยลำดับ · การ์ดที่แกนประกอบสด ลำดับสลับได้ต่อชีวิต จึงจำด้วยข้อความ (ตัวเลขกลืนเป็น #)
export const choiceKey = (card, i, ids) => `${card.id ?? card.kind}#${ids.has(card.id) ? i : String(card.choices[i]).replace(/[0-9][0-9,.]*/g, '#')}`;

// stratum = การ์ด + ชุดข้อที่กดได้ตอนนั้น: ข้อที่ปลดเฉพาะชีวิตที่ดีอยู่แล้วจะได้ไม่ดูเก่งเพราะคนกด
// คืนตำแหน่งใน keys · จดลง log เฉพาะตาสำรวจ (สุ่มไม่ขึ้นกับสถานะ) คะแนนจึงไม่ปนผลของการเลือกตามตารางเอง
export function learnedPick(stratum, keys, { adv, eps, rng, log }) {
  if (rng.next() < eps) {
    const j = Math.floor(rng.next() * keys.length);
    log?.push([stratum, keys[j]]);
    return j;
  }
  const score = keys.map((k) => adv[k] ?? 0);
  const top = Math.max(...score);
  const ties = keys.map((_, j) => j).filter((j) => score[j] === top);
  return ties[Math.floor(rng.next() * ties.length)];
}

// ชีวิตเดียวของบอทเรียน · การ์ดที่เปิดตัวเองซ้ำโดยปีไม่ขยับ (ใบสมัครสอบเหล่า: ติ๊ก · ลบ · อ่านอีกรอบ) ตารางที่ไม่สุ่มสำรวจกดวนได้ไม่จบ (ใบ 358)
// การตัดสินเกิน cap = เลิกใช้ตาราง สุ่มจาก stream ของชีวิตจนจบ และไม่จดลง log/press อีก · เกิน hard = สุ่มแล้วยังไม่จบ โยน error บอก seed
export const LEARNED_CAP = 1000;
export const LEARNED_HARD = 5000;
const ARM_SALT = 0x331a4a1;
const CAP_SALT = 0x358ca9;
export function learnedLife(seed, content, { ids, adv, eps, spendArms, treeArms, marketArms, cap = LEARNED_CAP, hard = LEARNED_HARD }) {
  const log = [], press = [], labels = {};
  const rng = makeRng(mixSeed(seed ^ ARM_SALT, 1));
  const arm = (name, values) => {
    const keys = values.map((v) => `${name}=${v}`);
    const j = learnedPick(name, keys, { adv, eps, rng, log });
    press.push(keys[j]);
    return values[j];
  };
  const spend = arm('arm:spend', spendArms);
  const tree = arm('arm:tree', treeArms);
  const market = arm('arm:market', marketArms);
  let decisions = 0, spare = null;
  const bot = (card) => {
    const open = openChoices(card);
    if (++decisions > hard) throw new Error(`บอทเรียนตัดสินเกิน ${hard} ครั้ง ชีวิตไม่จบ · seed ${seed} · การ์ด ${card.id ?? card.kind}`);
    if (decisions > cap) {
      spare ??= makeRng(mixSeed(seed ^ CAP_SALT, 1));
      return open[spare.int(0, open.length - 1)];
    }
    const keys = open.map((i) => choiceKey(card, i, ids));
    const j = open.length > 1 ? learnedPick(`${card.id ?? card.kind}|${keys.join(' ')}`, keys, { adv, eps, rng, log }) : 0;
    press.push(keys[j]);
    labels[keys[j]] = `${card.title ?? card.id ?? card.kind} → ${card.choices[open[j]]}`;
    return open[j];
  };
  bot.spend = () => spend;
  if (tree !== 'none') bot.tree = (st) => botTree(st, tree);
  if (market !== 'none') bot.market = (st) => botMarket(st, market);
  const r = playLife(seed, content, bot);
  return { age: r.age, money: r.state.estate.moneyAtBirth, log, press, labels, seed, capped: decisions > cap };
}

// อันดับในรอบ ช่วง −0.5 ถึง 0.5 (ค่าเท่ากันได้อันดับเฉลี่ย) — เงินหางยาวมาก ใช้ค่าดิบแล้วเศรษฐีคนเดียวพาตารางทั้งใบ
export function centeredRanks(values) {
  const order = values.map((_, i) => i).sort((a, b) => values[a] - values[b]);
  const out = new Array(values.length).fill(0);
  for (let i = 0; i < order.length; ) {
    let j = i;
    while (j + 1 < order.length && values[order[j + 1]] === values[order[i]]) j++;
    for (let k = i; k <= j; k++) out[order[k]] = values.length > 1 ? (i + j) / 2 / (values.length - 1) - 0.5 : 0;
    i = j + 1;
  }
  return out;
}

export function addSample(table, stratum, key, rank) {
  const row = ((table[stratum] ??= {})[key] ??= [0, 0]);
  row[0] += 1;
  row[1] += rank;
}

// คะแนนข้อ = อันดับของชีวิตที่สุ่มกดข้อนั้น ลบค่าเฉลี่ยของ stratum เดียวกัน รวมทุก stratum · shrink ถ่วงข้อตัวอย่างน้อยเข้าหาศูนย์
export function advantages(table, shrink = 30) {
  const sum = {};
  for (const rows of Object.values(table)) {
    const list = Object.entries(rows);
    if (list.length < 2) continue;
    const mean = list.reduce((s, [, r]) => s + r[1], 0) / list.reduce((s, [, r]) => s + r[0], 0);
    for (const [key, [n, total]] of list) {
      const acc = (sum[key] ??= [0, 0]);
      acc[0] += n;
      acc[1] += total - n * mean;
    }
  }
  return Object.fromEntries(Object.entries(sum).map(([k, [n, d]]) => [k, d / (n + shrink)]));
}

// ทางฟื้นสุขภาพบนต้นไม้ (ใบ ft11 · ข้อ 36/96): บอทสายสุขภาพทุ่มโหนดแขนงทักษะ (s1–s7 ผลสุขภาพ) แทนโฟกัสสุขภาพที่ถอดแล้ว
// ต้องผูกหลัง withTree/withGate ประกาศ · NL_BOT_HEALTH_TREE=off = ตัวควบคุม: บอทไม่ทุ่มต้นไม้ (อายุเฉลี่ยบอทสายสุขภาพต้องตกกลับใกล้บอทสุ่ม)
if (process.env.NL_BOT_HEALTH_TREE !== 'off') {
  const care = BOTS.สายสุขภาพ;
  BOTS.สายสุขภาพ = Object.assign(withGate(care), care, { tree: (st) => botTree(st, 'skill') });
}
