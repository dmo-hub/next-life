// harness ของฉายา (B10 · ใบ 04): บอทหลายบุคลิกเล่นต่อกันหลายรุ่น แล้วนับว่าแต่ละตัวออกกี่ %
// ด่าน (1) ใบ 07: ฉายาทุกตัว (รวมฉายาตระกูล) ≥ MIN_RATE ของชีวิตทั้งหมดรวมทุกบุคลิก
// · ผลของ titlesOf ไม่มีค่าบัญชีบุญบาป (ขึ้นบนการ์ดตายก่อนปรโลกเฉลย)
// ตัดสินจากหลาย seed: seed เดียวทำให้ของที่อัตราใกล้เกณฑ์ตกสลับ seed ⇒ รัน SEEDS seed (--seed ถึง +SEEDS−1) ตัดสินที่อัตรารวม
// = จำนวนครั้งรวมทุก seed ÷ ชีวิตรวมทุก seed (ไม่ใช่ค่าเฉลี่ยของอัตรา · ไม่ใช่ seed ใดผ่านก็พอ) · log พิมพ์จำนวนต่อ seed · ยกเว้นเฉพาะ STAGE1_EXEMPT (ด้านล่าง)
// --n = ตระกูลต่อ seed · TITLES_CUT=<id ฉายา> ตัวควบคุม: ฉายานั้นได้ไม่ได้จริง ด่านต้องตก
import { playLife, playAfterlife, nextLife, mixSeed } from '../src/engine/index.mjs';
import { titlesOf, lifeFacts, TITLES, FAMILY_TITLES } from '../src/engine/titles.mjs';
import { loadContent } from '../src/node/load.mjs';
import { BOTS as BASE_BOTS, random, withTree, withGate } from './bots.mjs';

// ฉายารูปต้นไม้ต้องมีบอทที่เล่นต้นไม้ (ข้อ 62) — BOTS หลักไม่เล่น · ต่อท้ายชุดในด่านนี้เท่านั้น ไม่แตะ bots.mjs
// ลึก = ไล่แขนงสายสัมพันธ์ (rel) ให้ลึกสุด · กายใจ = แขนง skill
const TREE_BOTS = { ต้นไม้ลึก: withTree(withGate(random), 'rel'), ต้นไม้กายใจ: withTree(withGate(random), 'skill') };
const BOTS = { ...BASE_BOTS, ...TREE_BOTS };

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? Number(args[i + 1]) : def;
};
const n = opt('n', 6000);
const gens = opt('gens', 3);
const seed = opt('seed', 1);
const SEEDS = 3;
const MIN_RATE = 0.001;
// ยกเว้นด่าน (1) ตาม id (ใบ 138 · เจ้าของเคาะ 702): ทั้งสองเป็นป้ายทั่วไปที่เพดาน 3 ป้ายตัดทิ้งก่อน ไม่ใช่เพราะป้ายผิดชั้น (raw ผ่านด่าน 3) · ห้ามเพิ่มตัวอื่นโดยไม่ผ่านเจ้าของ · barami สะสมข้ามชาติ (tld 170) ยกเว้นด่าน (1) (3) มีเทสบังคับถึงเกณฑ์ใน harness-test แทน
const STAGE1_EXEMPT = new Set(['t:centenarian', 't:tree_mind', 't:barami']);
// id ที่พิมพ์ผิด (เช่นลืม prefix t: หรือ f:) ทำให้การยกเว้นไม่ทำงานเงียบ ๆ — ตกก่อนจำลอง
const rowIds = new Set([...TITLES.map((t) => `t:${t.id}`), ...FAMILY_TITLES.map((t) => `f:${t.id}`)]);
const unknownExempt = [...STAGE1_EXEMPT].filter((id) => !rowIds.has(id));
if (unknownExempt.length) throw new Error(`STAGE1_EXEMPT ไม่ตรงแถวฉายา: ${unknownExempt.join(', ')}`);
const content = loadContent();
const cut = process.env.TITLES_CUT;
if (cut) {
  const t = [...TITLES, ...FAMILY_TITLES].find((x) => x.id === cut);
  if (!t) throw new Error(`TITLES_CUT ${cut} ไม่มีฉายานี้`);
  t.test = () => false;
}

// ตัวควบคุมป้ายผิด (ใบ 138): TITLES_TIER_SWAP=<id ฉายา> ย้ายป้ายไปชั้นที่ไกลที่สุดจากเดิม ด่านป้ายต้องตก
const swap = process.env.TITLES_TIER_SWAP;
if (swap) {
  const t = TITLES.find((x) => x.id === swap);
  if (!t) throw new Error(`TITLES_TIER_SWAP ${swap} ไม่มีฉายานี้`);
  t.tier = t.tier === 'ทั่วไป' ? 'ตำนาน' : 'ทั่วไป';
}

// ตัวควบคุมวัด raw (ใบ 138 ข้อ 700): TITLES_CAP_EMU=<n> ตัดผล titlesOf เหลือ n ตัวก่อนนับ "ได้จริง" · ด่าน (3) นับ raw ก่อนเพดาน จึงต้องได้อัตราเท่าเดิมทุกตัว
const capEmu = Number(process.env.TITLES_CAP_EMU) || 0;
const count = new Map();
const rawCount = new Map();
const bySeed = Array.from({ length: SEEDS }, () => new Map());
const livesBySeed = Array(SEEDS).fill(0);
let d = 0;
const hit = (id) => {
  count.set(id, (count.get(id) ?? 0) + 1);
  bySeed[d].set(id, (bySeed[d].get(id) ?? 0) + 1);
};
let lives = 0, leak = 0, overCap = 0;
// ช่องที่ผลของ titlesOf มีได้ — ช่องอื่นนอกนี้ = อาจพาค่าซ่อนออกไปกับการ์ดตาย
const OUT_KEYS = new Set(['titles', 'family', 'id', 'name', 'tier', 'hint']);
const started = Date.now();
for (d = 0; d < SEEDS; d++) for (const [name, bot] of Object.entries(BOTS)) {
  for (let i = 0; i < n; i++) {
    let st = null;
    for (let g = 0; g < gens; g++) {
      const { state } = playLife(mixSeed(seed + d, i * 7919 + g), content, bot, null, st ?? undefined);
      const t = titlesOf(state);
      lives++;
      livesBySeed[d]++;
      JSON.stringify(t, (k, v) => {
        if (k && !OUT_KEYS.has(k) && !/^\d+$/.test(k)) leak++;
        return v;
      });
      // ด่าน (2) กติกา "1 ชาติได้ฉายาไม่เกิน 3" (decisions thai-life-deep 348) — ฉายาตระกูลไม่นับ
      // ยืนยันกับเลข 3 ของกติกาตรง ๆ ไม่ใช่ TITLE_CAP — ตัวควบคุม: ตั้ง TITLE_CAP = Infinity แล้วด่านนี้ต้องตก
      if (t.titles.length > 3) overCap++;
      for (const x of capEmu ? t.titles.slice(0, capEmu) : t.titles) hit(`t:${x.id}`);
      // ด่าน (3) ใบ 138 ข้อ 700: อัตรา raw = ทำเงื่อนไขได้ ก่อนเรียงชั้นและตัดเพดาน — ไม่งั้นป้ายชั้นหายากได้ slot ก่อนแล้วอัตราขึ้นเอง วนกับป้าย
      const facts = lifeFacts(state);
      for (const x of TITLES) if (x.test(facts)) rawCount.set(x.id, (rawCount.get(x.id) ?? 0) + 1);
      for (const x of t.family) hit(`f:${x.id}`);
      if (g < gens - 1) st = nextLife(playAfterlife(state, bot));
    }
  }
}

const pct = (c) => `${((c / lives) * 100).toFixed(2)}%`;
let fail = 0;
const line = (label, id, tier = '') => {
  const c = count.get(id) ?? 0;
  const exempt = STAGE1_EXEMPT.has(id);
  const ok = exempt || c / lives >= MIN_RATE;
  if (!ok) fail++;
  const per = bySeed.map((m) => String(m.get(id) ?? 0).padStart(5)).join(' ');
  console.log(`${ok ? ' ' : '✗'} ${label.padEnd(28)} ${tier.padEnd(7)} ${String(c).padStart(6)} ${pct(c).padStart(7)}  ต่อ seed ${per}`);
};
console.log(`ชีวิต ${lives} (${Object.keys(BOTS).join(' · ')} × ${n} ตระกูล × ${gens} รุ่น × ${SEEDS} seed: ${livesBySeed.join(' / ')}) · seed ${seed}–${seed + SEEDS - 1} · ตัดสินที่อัตรารวม · ${((Date.now() - started) / 1000).toFixed(0)} วิ${cut ? ` · ตัวควบคุมตัด ${cut}` : ''}`);
console.log('\nฉายา');
for (const t of TITLES) line(t.name, `t:${t.id}`, t.tier);
console.log('\nฉายาตระกูล');
for (const t of FAMILY_TITLES) line(t.name, `f:${t.id}`);

// ด่าน (3) ใบ 138 ข้อ 693–694 (วัด raw ข้อ 700): ป้ายชั้นต้องตรงอัตราที่วัด · ติด <TIER_MIN_HITS ครั้ง = "ตัวอย่างน้อย" ไม่ตัดสิน ·
// ตกเมื่อช่วงเชื่อมั่น 95% (Wilson) อยู่นอกชั้นที่ติดป้ายทั้งช่วง · คร่อมขอบ = เตือนไม่ตก (กันตกสลับ seed)
const TIER_MIN_HITS = 30;
const TIER_RANGE = { ทั่วไป: [10, 100], หายาก: [1.5, 10], ตำนาน: [0, 1.5] };
const wilson = (c, total) => {
  const z = 1.96, p = c / total, d = 1 + z * z / total;
  const mid = (p + z * z / (2 * total)) / d, h = (z * Math.sqrt(p * (1 - p) / total + z * z / (4 * total * total))) / d;
  return [(mid - h) * 100, (mid + h) * 100];
};
let tierFail = 0, tierWarn = 0, tierThin = 0;
console.log('\nป้ายชั้นเทียบอัตรา raw ก่อนเพดาน (ด่าน 3)');
for (const t of TITLES) {
  if (t.id === 'barami') continue;
  const c = rawCount.get(t.id) ?? 0;
  if (c < (count.get(`t:${t.id}`) ?? 0)) { tierFail++; console.log(`  ${t.name}: raw ${c} < ได้จริง — นับ raw ผิด`); }
  const [lo, hi] = wilson(c, lives);
  const [a, b] = TIER_RANGE[t.tier];
  const rate = (c / lives) * 100;
  let verdict;
  if (c < TIER_MIN_HITS) { tierThin++; verdict = 'ตัวอย่างน้อย'; }
  else if (hi < a || lo > b) { tierFail++; verdict = '✗ ผิดชั้น'; }
  else if (lo < a || hi > b) { tierWarn++; verdict = 'เตือน คร่อมขอบ'; }
  else verdict = 'ok';
  if (verdict !== 'ok') console.log(`  ${t.name.padEnd(26)} ${t.tier.padEnd(7)} ${rate.toFixed(2).padStart(6)}% CI95 [${lo.toFixed(2)}, ${hi.toFixed(2)}]  ${verdict}`);
}
console.log(tierFail ? `ด่าน (3) ตก ${tierFail} ตัวป้ายผิดชั้น` : `ด่าน (3) ผ่าน: ป้ายตรงอัตราทุกตัว · เตือน ${tierWarn} · ตัวอย่างน้อย ${tierThin}`);

// ตารางด่าน (3) พิมพ์แค่ป้ายที่ผิดหรือเตือน จึงจัดลำดับฉายาหายากสุดจาก log ไม่ได้ · แสดงผลอย่างเดียว ไม่ตัดสิน
// ฉายาตระกูลไม่มีเพดาน อัตราที่นับได้จึงเป็น raw อยู่แล้ว
console.log('\nอัตรา raw ทุกป้าย (หายากสุดก่อน)');
[
  ...TITLES.map((t) => ({ name: t.name, tier: t.tier, c: rawCount.get(t.id) ?? 0 })),
  ...FAMILY_TITLES.map((t) => ({ name: t.name, tier: 'ตระกูล', c: count.get(`f:${t.id}`) ?? 0 })),
]
  .sort((a, b) => a.c - b.c)
  .forEach(({ name, tier, c }) => console.log(`  ${name.padEnd(28)} ${tier.padEnd(7)} ${String(c).padStart(6)} ${pct(c).padStart(7)}`));

console.log(`\nผลของ titlesOf ไม่มีช่องบัญชีบุญบาป: ${leak ? `รั่ว ${leak} → ตก` : 'ผ่าน'}`);
console.log(fail ? `ด่าน (1) ตก ${fail} ตัวต่ำกว่า ${MIN_RATE * 100}%` : `ด่าน (1) ผ่าน: ฉายา ${TITLES.length} + ตระกูล ${FAMILY_TITLES.length} ตัว ≥ ${MIN_RATE * 100}% ทุกตัว`);
console.log(`ด่าน (2) ไม่มีชีวิตได้ฉายาเกิน 3 (ตระกูลไม่นับ): ${overCap ? `ตก ${overCap} ชีวิต → ตก` : 'ผ่าน'}`);
if (fail || leak || overCap || tierFail) process.exitCode = 1;
