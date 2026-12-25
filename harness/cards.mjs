// harness ของป้ายหายากบนการ์ด (ใบ 421): บอทชุดเดียวกับ harness/titles.mjs (ข้อ 696) แล้วนับว่าการ์ดกองสุ่มแต่ละใบ "เจอ" กี่ % ของชีวิต
// เจอ = การ์ดขึ้นจออย่างน้อยครั้งหนึ่งในชีวิตนั้น (ไม่สนว่าเลือกอะไร · เจอซ้ำนับครั้งเดียว)
// ด่าน: การ์ดที่มี rarity: ต้องไม่อยู่นอกชั้นทั้งช่วง CI95 (ขอบชุดเดียวกับฉายา) และชุดคัดต้องมี ≥ MIN_LABELED ใบ · ยังไม่มีป้ายเลย = วัดอย่างเดียว
// การ์ดที่ตั้ง when.past_life.any: true (ใบ 165 ข้อ 287) กับรายชื่อ PAST_ONLY หารด้วยเฉพาะชีวิตที่มีชาติก่อน
// --n = ตระกูลต่อ seed · --list พิมพ์การ์ดทุกใบที่บอททุกบุคลิกเจอ · CARDS_TIER_SWAP=<id การ์ด> ตัวควบคุม: ย้ายป้ายไปชั้นที่ไกลที่สุด ด่านต้องตก · CARDS_ODDS_SWAP=<id การ์ด> คูณ odds สิบเท่า ด่าน N ต้องตก
import { playLife, playAfterlife, nextLife, mixSeed } from '../src/engine/index.mjs';
import { loadContent } from '../src/node/load.mjs';
import { ENGINE_CARD } from '../src/node/lint/vocab.mjs';
import { oddsGate } from './odds.mjs';
import { BOTS as BASE_BOTS, random, withTree, withGate } from './bots.mjs';

const TREE_BOTS = { ต้นไม้ลึก: withTree(withGate(random), 'rel'), ต้นไม้กายใจ: withTree(withGate(random), 'skill') };
const BOTS = { ...BASE_BOTS, ...TREE_BOTS };

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? Number(args[i + 1]) : def;
};
const n = opt('n', 200);
const gens = opt('gens', 3);
const seed = opt('seed', 1);
const SEEDS = 3;
const MIN_LABELED = 20;
const MIN_HITS = 30;
const TIER_RANGE = { ทั่วไป: [10, 100], หายาก: [1.5, 10], ตำนาน: [0, 1.5] };
const wilson = (c, total) => {
  const z = 1.96, p = c / total, d = 1 + z * z / total;
  const mid = (p + z * z / (2 * total)) / d, h = (z * Math.sqrt(p * (1 - p) / total + z * z / (4 * total * total))) / d;
  return [(mid - h) * 100, (mid + h) * 100];
};
const tierOf = (rate) => (rate > 10 ? 'ทั่วไป' : rate >= 1.5 ? 'หายาก' : 'ตำนาน');

const content = loadContent();
// กองสุ่ม = มี weight · ใบลาง บรรยากาศ และการ์ดที่แกนสร้างไม่ติดป้าย (ข้อ 240)
const pool = new Map(content.events
  .filter((e) => e.weight !== undefined && e.herald_of === undefined && !e.ambient && !ENGINE_CARD.test(e.id))
  .map((e) => [e.id, e]));
// ตัวหารของการ์ดที่ชีวิตแรกไม่มีทางเจอ = เฉพาะชีวิตที่มีชาติก่อน (เจ้าของเคาะ ใบ tld 139) · รายชื่อเขียนมือ การ์ดอื่นที่มี when.past_life ยังหารด้วยทุกชีวิต
const PAST_ONLY = new Set(['dejavu_smell_01', 'treasure_garden_01', 'treasure_field_01']);
for (const id of PAST_ONLY) if (!pool.get(id)?.when?.past_life) throw new Error(`PAST_ONLY ${id} ไม่ใช่การ์ดกองสุ่มที่มี when.past_life`);
const count = new Map();
const byBot = new Map();
let lives = 0, pastLives = 0;
const started = Date.now();
for (let d = 0; d < SEEDS; d++) for (const [name, bot] of Object.entries(BOTS)) {
  for (let i = 0; i < n; i++) {
    let st = null;
    for (let g = 0; g < gens; g++) {
      const seen = new Set();
      const onCard = (card) => { if (pool.has(card.id)) seen.add(card.id); };
      const { state } = playLife(mixSeed(seed + d, i * 7919 + g), content, bot, onCard, st ?? undefined);
      lives++;
      if (state.past) pastLives++;
      for (const id of seen) {
        count.set(id, (count.get(id) ?? 0) + 1);
        if (!byBot.has(id)) byBot.set(id, new Set());
        byBot.get(id).add(name);
      }
      if (g < gens - 1) st = nextLife(playAfterlife(state, bot));
    }
  }
}

const totalOf = (id) => (PAST_ONLY.has(id) || pool.get(id).when?.past_life?.any === true ? pastLives : lives);
const rateOf = (id) => ((count.get(id) ?? 0) / totalOf(id)) * 100;
const allBots = (id) => byBot.get(id)?.size === Object.keys(BOTS).length;

const labels = new Map([...pool.values()].filter((e) => e.rarity !== undefined).map((e) => [e.id, e.rarity]));
const swap = process.env.CARDS_TIER_SWAP;
if (swap) {
  if (!pool.has(swap)) throw new Error(`CARDS_TIER_SWAP ${swap} ไม่อยู่ในกองสุ่ม`);
  const was = labels.get(swap) ?? tierOf(rateOf(swap));
  labels.set(swap, was === 'ทั่วไป' ? 'ตำนาน' : 'ทั่วไป');
}

const row = (id, tier, note) => {
  const [lo, hi] = wilson(count.get(id) ?? 0, totalOf(id));
  console.log(`  ${id.padEnd(40)} ${tier.padEnd(7)} ${rateOf(id).toFixed(2).padStart(6)}% CI95 [${lo.toFixed(2)}, ${hi.toFixed(2)}] /${totalOf(id)}  ${note}`);
};
const every = [...pool.keys()].filter(allBots).sort((a, b) => rateOf(a) - rateOf(b));
console.log(`ชีวิต ${lives} · มีชาติก่อน ${pastLives} (${Object.keys(BOTS).length} บุคลิก × ${n} ตระกูล × ${gens} รุ่น × ${SEEDS} seed) · seed ${seed}–${seed + SEEDS - 1} · ${((Date.now() - started) / 1000).toFixed(0)} วิ${swap ? ` · ตัวควบคุมย้ายป้าย ${swap}` : ''}`);
console.log(`กองสุ่ม ${pool.size} ใบ · เจอจริง ${count.size} · บอททุกบุคลิกเจอ ${every.length}`);
const by = { ตำนาน: 0, หายาก: 0, ทั่วไป: 0 };
for (const id of every) by[tierOf(rateOf(id))]++;
console.log(`ในที่ทุกบุคลิกเจอ ตามอัตรา: ตำนาน ${by.ตำนาน} · หายาก ${by.หายาก} · ทั่วไป ${by.ทั่วไป}`);
if (args.includes('--list')) {
  console.log('\nการ์ดที่บอททุกบุคลิกเจอ (ชั้นตามอัตราที่วัด)');
  for (const id of every) row(id, tierOf(rateOf(id)), (count.get(id) ?? 0) < MIN_HITS ? 'ตัวอย่างน้อย' : '');
}

let fail = 0, warn = 0, thin = 0;
console.log(`\nการ์ดติดป้าย ${labels.size} ใบ`);
for (const [id, tier] of labels) {
  const c = count.get(id) ?? 0;
  const [lo, hi] = wilson(c, totalOf(id));
  const [a, b] = TIER_RANGE[tier];
  let verdict = 'ok';
  if (!allBots(id)) { fail++; verdict = `✗ เจอแค่ ${byBot.get(id)?.size ?? 0} บุคลิก`; }
  else if (c < MIN_HITS) { thin++; verdict = 'ตัวอย่างน้อย'; }
  else if (hi < a || lo > b) { fail++; verdict = '✗ ผิดชั้น'; }
  else if (lo < a || hi > b) { warn++; verdict = 'เตือน คร่อมขอบ'; }
  row(id, tier, verdict);
}
const short = !swap && labels.size > 0 && labels.size < MIN_LABELED;
if (!labels.size) console.log('ยังไม่มีการ์ดติดป้าย — วัดอย่างเดียว ไม่ตัดสิน');
else console.log(fail || short ? `ด่านการ์ดตก: ผิด ${fail} ใบ${short ? ` · ชุดคัดมี ${labels.size} < ${MIN_LABELED}` : ''}` : `ด่านการ์ดผ่าน · เตือน ${warn} · ตัวอย่างน้อย ${thin}`);
const oddsRows = [...pool.values()].filter((e) => e.rarity === 'หายาก' || e.rarity === 'ตำนาน')
  .map((e) => ({ id: e.id, name: e.id, hits: count.get(e.id) ?? 0, total: totalOf(e.id), odds: e.odds }));
const oddsFail = oddsGate(oddsRows, process.env.CARDS_ODDS_SWAP);
if (fail || short || oddsFail) process.exitCode = 1;
