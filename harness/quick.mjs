// ด่านโหมดด่วน: การ์ดต่อชีวิตเทียบโหมดปกติ · ช่วงปีเงียบ · อายุตาย (3b บนโหมดด่วน) · ฉายาที่บอทถึงไม่ได้
// ตกเมื่อ: มีใบกองสุ่มไร้ป้ายโหมดด่วนหรือใบทบทวนเงินหลุดเข้าโหมดด่วน · การ์ด p50 ไม่ต่ำกว่าโหมดปกติ · 3b ตกในกลุ่มที่โหมดปกติผ่าน
// QUICK_CUT=pool|alloc ตัวควบคุม: เล่นชีวิตปกติแทนในส่วนที่ระบุ ด่านต้องตก
import { newLife, playLife, playAfterlife, nextLife, mixSeed, quickTagged } from '../src/engine/index.mjs';
import { titlesOf, TITLES, FAMILY_TITLES } from '../src/engine/titles.mjs';
import { loadContent } from '../src/node/load.mjs';
import { BOTS } from './bots.mjs';
import { addGroup, gate3b } from './gates.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? Number(args[i + 1]) : d; };
const seed = opt('--seed', 1);
const n = opt('--n', 200);
const gens = opt('--gens', 3);
const ageN = opt('--age-n', 6000);
const cut = process.env.QUICK_CUT;

const content = loadContent();
const byId = new Map(content.events.map((e) => [e.id, e]));
const isPool = (e) => !!e?.weight && e.age === undefined && !e.era;
const born = (s, quick) => newLife(s, content, null, quick);
const q = (a, p) => [...a].sort((x, y) => x - y)[Math.floor((a.length - 1) * p)];
const fails = [];

function measure(quick) {
  const m = { cards: [], gaps: [], ages: [], leak: new Map(), alloc: 0, titles: new Set() };
  for (const bot of Object.values(BOTS)) for (let i = 0; i < n; i++) {
    let st = born(mixSeed(seed, i * 7919), quick);
    for (let g = 0; g < gens; g++) {
      let last, count = 0, prev = 0, gap = 0;
      const { state, age } = playLife(mixSeed(seed, i * 7919 + g), content, bot, (card, s) => {
        if (card === last || s.trip) return;
        last = card;
        if (card.kind === 'alloc') m.alloc++;
        const e = byId.get(card.id);
        // ใบกองที่ถูกนัดหรือเป็นเรื่องต่อของใบอื่นออกได้โดยไม่ผ่านกอง จึงนับแยกจาก engine ไม่ได้ — ตัดใบที่มีคนชี้ถึงออก
        // ปีสอบซ้ำเตรียมทหารดึงใบติวกลับเองไม่ผ่านกอง = ใบระบบของสาย (cadet.retake)
        if (quick && card.kind === 'event' && isPool(e) && !quickTagged(e) && !pointed.has(e.id) && !s.cadet?.retake?.includes(e.id)) m.leak.set(e.id, (m.leak.get(e.id) ?? 0) + 1);
        if (!card.choices?.length) return;
        count++;
        gap = Math.max(gap, card.age - prev);
        prev = card.age;
      }, st);
      m.cards.push(count);
      m.gaps.push(Math.max(gap, age - prev));
      m.ages.push(age);
      const t = titlesOf(state);
      for (const x of t.titles) m.titles.add(`t:${x.id}`);
      for (const x of t.family) m.titles.add(`f:${x.id}`);
      if (g < gens - 1) st = nextLife(playAfterlife(state, bot));
    }
  }
  return m;
}

const pointed = new Set();
const walk = (o, ref) => {
  if (Array.isArray(o)) return o.forEach((x) => walk(x, ref));
  if (o && typeof o === 'object') return Object.entries(o).forEach(([k, v]) => walk(v, ref || k === 'next' || k === 'schedules'));
  if (ref && byId.has(o)) pointed.add(o);
};
for (const e of content.events) walk(e.choices ?? [], false);

const normal = measure(false);
const quick = measure(cut !== 'pool');
if (cut === 'alloc') quick.alloc = normal.alloc;

const turning = content.events.filter(quickTagged);
console.log(`โหมดด่วน · seed ${seed} · ${Object.keys(BOTS).length} บอท × ${n} ตระกูล × ${gens} รุ่น · ใบที่ติดป้ายโหมดด่วน ${turning.length} (กองสุ่ม ${turning.filter(isPool).length})`);
console.log('                       ปกติ            ด่วน');
const row = (name, f) => console.log(`${name.padEnd(22)} ${f(normal).padEnd(15)} ${f(quick)}`);
const spread = (k) => (m) => `${q(m[k], 0.1)} / ${q(m[k], 0.5)} / ${q(m[k], 0.9)}`;
row('การ์ดให้กด p10/50/90', spread('cards'));
row('ปีเงียบยาวสุด p50/p90', (m) => `${q(m.gaps, 0.5)} / ${q(m.gaps, 0.9)}`);
row('อายุตาย p10/50/90', spread('ages'));
row('ใบทบทวนเงิน', (m) => String(m.alloc));
if (quick.leak.size) fails.push(`ใบกองสุ่มไร้ป้ายหลุด ${quick.leak.size} ใบ เช่น ${[...quick.leak.keys()].slice(0, 5).join(' ')}`);
if (quick.alloc) fails.push(`ใบทบทวนเงินออกในโหมดด่วน ${quick.alloc} ครั้ง`);
if (!(q(quick.cards, 0.5) < q(normal.cards, 0.5))) fails.push('การ์ดต่อชีวิต p50 ไม่ต่ำกว่าโหมดปกติ');

const names = new Map([...TITLES.map((t) => [`t:${t.id}`, t.name]), ...FAMILY_TITLES.map((t) => [`f:${t.id}`, t.name])]);
const lost = [...names.keys()].filter((k) => !quick.titles.has(k) && normal.titles.has(k));
const never = [...names.keys()].filter((k) => !quick.titles.has(k) && !normal.titles.has(k));
console.log(`\nฉายาที่บอทโหมดด่วนถึงไม่ได้ (โหมดปกติถึง) ${lost.length}/${names.size}: ${lost.map((k) => names.get(k)).join(' · ') || '-'}`);
console.log(`ไม่ถึงทั้งสองโหมดในรอบนี้ ${never.length}: ${never.map((k) => names.get(k)).join(' · ') || '-'}`);

const ageGate = (mode) => {
  const groups = new Map();
  for (let i = 0; i < ageN; i++) {
    const s = mixSeed(seed, i);
    const { age, state } = playLife(s, content, BOTS['สุ่ม'], null, born(s, mode));
    addGroup(groups, content.era, state, age);
  }
  return gate3b(groups);
};
const a = ageGate(false);
const b = ageGate(cut !== 'pool');
console.log(`\n[โหมดปกติ]${a.lines.join('\n')}\n\n[โหมดด่วน]${b.lines.join('\n')}`);
const base = new Set(a.failed.map((x) => x.key));
const worse = b.failed.filter((x) => !base.has(x.key));
if (worse.length) fails.push(`3b โหมดด่วนตกในกลุ่มที่โหมดปกติผ่าน: ${worse.map((x) => `${x.key} ${x.diff.toFixed(2)}`).join(' · ')}`);

// กลุ่ม 3b ที่ชีวิตไม่ถึงเกณฑ์ไม่ถูกตัดสิน ห้ามให้บรรทัดสรุปอ่านเป็นผ่าน
const unjudged = [...a.lines, ...b.lines].some((x) => x.startsWith('ด่าน 3b ยังไม่ตัดสิน'));
console.log(fails.length ? `\nด่านโหมดด่วนตก:\n- ${fails.join('\n- ')}` : `\nด่านโหมดด่วนผ่าน${unjudged ? ' · ยกเว้น 3b ยังไม่ตัดสิน (เพิ่ม --age-n)' : ''}`);
process.exit(fails.length ? 1 : 0);
