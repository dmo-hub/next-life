// การ์ดซ้ำ + ผลย้อนถึงจริง ต่อชีวิต (ไอเดีย bitlife-8): คำบ่นหลักของเกมแนวนี้คือ "ใบเดิมอีกแล้ว" กับ "เลือกไปไม่มีผล"
// ข้อ 1 ใบเนื้อหาที่ออกเกินมา (ครั้งที่ 2+ ของ id เดียว) ต่อชีวิต p95 ≤ MAX_EXTRA
// ข้อ 2/3 นัดผลย้อนที่แกนใส่จริง (st.scheduled.push) นอกสายลี้ลับ: ถึงตรงอายุนัด ≥ MIN_HIT · ยังมีชีวิตแต่ไม่ออก (ค้าง) ≤ MAX_STUCK
// continuity ตรวจว่าผลย้อนออกตรงปีและตาม when — ด่านนี้วัดว่านัดที่ใส่ไปถึงผู้เล่นกี่ส่วน และแยกค้างออกจากตายก่อนนัด
// ทางแยกจากตัวเลือกเดียว (FAMILIES) นับครอบครัวละ 1 นัด: ตัวเลือกนัดหลายใบแทน if/else โดย when ตัดกันเอง ออกได้ใบเดียว (ใบ 434)
// แต่ละใบสุ่มปีนัดของตัวเอง จึงไม่เอาปีมาแยกนัด: ใบใดออกตรงปีของใบนั้น = ถึง
// สายลี้ลับไม่นับข้อ 2/3: ระบบความเชื่อปล่อย/ล้างธงที่ when อ่านเอง (ตรวจที่ npm run belief)
// ข้อ 4 การ์ดภาค (region_*) ใบเดียวกันต่อชีวิต ≤ REGION_MAX (tld 31) · การ์ดเลื่อนขั้น promo_ ไม่นับที่นี่
import { playLife, newLife, mixSeed, whenOk } from '../src/engine/index.mjs';
import { loadContent } from '../src/node/load.mjs';
import { BOTS } from './bots.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? Number(process.argv[i + 1]) : d; };
const n = arg('--n', 2000), seed = arg('--seed', 1);
const REPEAT = { maxExtra: 4, minHit: 0.7, maxStuck: 0.12 };
// ไม่นับเป็นการ์ดซ้ำ: promo_/office_ แกนสร้างตามขั้นบันไดอาชีพ (ไม่มีใน content) · funeral_ คำสั่งเสียวนในงานศพตามแบบ
const SKIP = ['promo_', 'office_', 'funeral_', 'grief_'];
// ทางแยกใหม่ที่ไม่ใส่ในรายชื่อนี้จะถูกนับรายใบ แล้วไปโผล่เป็นค้าง
const FAMILIES = [
  ['cadet_tell_father', 'cadet_tell_mother', 'cadet_tell_none', 'cadet_tell_poor', 'cadet_tell_poor_one'],
  ['cadet_exam_night_far', 'cadet_exam_night_near'],
  ['cadet_senior_neighbor_01', 'cadet_senior_visit_01'],
  ['fam_second_baby_30_01', 'fam_second_baby_35_01', 'fam_second_baby_40_01'],
  ['fam_divorce_01', 'fam_divorce_kids_01'],
  ['echo_fam_behind_door_01', 'echo_fam_behind_fence_01'],
];
const famOf = new Map(FAMILIES.flatMap((ids) => ids.map((id) => [id, ids])));
const REGION_MAX = 2;
const regionTop = (fired) => Math.max(0, ...[...fired].filter(([id]) => id.startsWith('region_')).map(([, ages]) => ages.length));
const content = loadContent();
const byId = Object.fromEntries(content.events.map((e) => [e.id, e]));
const gone = [...famOf.keys()].filter((id) => !byId[id]);
if (gone.length) throw new Error(`FAMILIES อ้างการ์ดที่ไม่มีใน content: ${gone.join(', ')}`);
const q = (xs, p) => [...xs].sort((a, b) => a - b)[Math.min(xs.length - 1, Math.floor(p * xs.length))];
const pct = (a, b) => (b ? `${((100 * a) / b).toFixed(1)}%` : '-');

// สายลี้ลับดูทั้งสาย (ต้นทาง + ปลายทางทุกชั้น) แบบ continuity — ปลายทางที่ไม่ได้ขึ้นต้น bel_ แต่อยู่ในสายความเชื่อก็นับเป็นมู
const up = new Map(), down = new Map();
const link = (from, to) => { for (const [m, a, b] of [[up, to, from], [down, from, to]]) (m.get(a) ?? m.set(a, new Set()).get(a)).add(b); };
for (const e of content.events) for (const c of e.choices ?? []) {
  for (const s of c.schedules ?? []) link(e.id, s.event);
  if (c.next) link(e.id, c.next);
  for (const o of c.outcomes ?? []) {
    if (o.next) link(e.id, o.next);
    for (const s of o.schedules ?? []) link(e.id, s.event);
  }
}
const walk = (id, m) => { const seen = new Set([id]); for (const x of seen) for (const y of m.get(x) ?? []) seen.add(y); return seen; };
const beliefCache = new Map();
const belief = (id) => {
  if (!beliefCache.has(id)) beliefCache.set(id, [...walk(id, up), ...walk(id, down)].some((x) => x.startsWith('bel_') || byId[x]?.category === 'belief'));
  return beliefCache.get(id);
};

// filter() ของ Array subclass คืน subclass (Symbol.species) ⇒ แกนกรองนัดทิ้งแล้วยังจับ push ต่อได้ทั้งชีวิต
const booked = [];
class Rec extends Array { push(...xs) { booked.push(...xs); return super.push(...xs); } }

// ใบในครอบครัวเดียวกันที่ตัวเลือกเดียวนัดไว้ = 1 นัด (from = อายุตอนเลือก) · ใบนอกรายชื่อนับรายใบ
const tally = (bookings, fired, end) => {
  const groups = new Map();
  bookings.forEach((b, i) => {
    const fam = famOf.get(b.event);
    const k = fam ? `${fam[0]}|${b.from}|${b.pick}` : i;
    (groups.get(k) ?? groups.set(k, []).get(k)).push(b);
  });
  return [...groups.values()].map((bs) => {
    const has = (cmp) => bs.some((b) => (fired.get(b.event) ?? []).some((a) => cmp(a, b.age)));
    // ตายก่อนนัด = ทุกใบที่ยังไม่ออกมีปีนัดหลังตาย
    const left = bs.filter((b) => !(fired.get(b.event) ?? []).some((a) => a < b.age));
    const why = has((a, due) => a === due) ? 'hit' : (left.length ? left : bs).every((b) => b.age > end) ? 'dead' : has((a, due) => a < due) ? 'done' : 'stuck';
    const inYear = new Set(bs.filter((b) => fired.get(b.event)?.includes(b.age)).map((b) => b.event));
    return { bs, why, end, fam: famOf.get(bs[0].event), multi: inYear.size > 1 ? [...inYear] : null };
  });
};

// เคสตกของตัวนับ รันทุกครั้งก่อนวัด
{
  const [a, b] = FAMILIES[1];
  const book = (event, age = 18) => ({ event, age, from: 17, pick: 'x' });
  const got = (ids, fired) => tally(ids.map((x) => book(...[x].flat())), new Map(fired), 60).map((g) => `${g.why}${g.multi ? '+multi' : ''}`).join(' ');
  for (const [label, actual, want] of [
    ['ครอบครัวที่ไม่ออกสักใบ = ค้าง 1', got([a, b], []), 'stuck'],
    ['ออกใบเดียว = ถึง 1', got([a, b], [[b, [18]]]), 'hit'],
    ['ออกสองใบปีนัด = ถึง 1 และรายงาน', got([a, b], [[a, [18]], [b, [18]]]), 'hit+multi'],
    ['ใบนอกรายชื่อนับรายใบ', got(['x_solo_1', 'x_solo_2'], [['x_solo_1', [18]]]), 'hit stuck'],
    ['คนละปีนัดยังเป็นนัดเดียว', got([[a, 18], [b, 20]], []), 'stuck'],
    ['ใบปีหลังออกตรงปีของตัวเอง = ถึง', got([[a, 18], [b, 20]], [[b, [20]]]), 'hit'],
    ['มีใบที่ปีนัดผ่านไปแล้ว ไม่นับตายก่อนนัด', got([[a, 70], [b, 18]], []), 'stuck'],
    ['ทุกใบปีนัดหลังตาย = ตายก่อนนัด', got([[a, 70], [b, 65]], []), 'dead'],
  ]) if (actual !== want) throw new Error(`tally: ${label} · ได้ "${actual}" ต้องได้ "${want}"`);
}

let fail = 0;
const check = (label, bad, extra = '') => {
  console.log(`${label}${extra} → ${bad ? `ตก ${bad}` : 'ผ่าน'}`);
  if (bad) fail++;
};
console.log(`การ์ดซ้ำ + ผลย้อนถึงจริง · ${Object.keys(BOTS).length} บอท × ${n} ชีวิต · seed ${seed}`);
const extras = [], dupIdsLife = [], dupIds = new Map(), skipped = Object.fromEntries(SKIP.map((p) => [p, 0]));
let engineOnly = 0;
// เหตุบ้านเมืองครั้งเดียวต่อกลุ่มเหตุ (B99a): การ์ดเล่า (kind era) กับใบรับมือ (ป้าย era:) นับแยกกลุ่มต่อชีวิต
const eraMax = [];
let eraOver = 0;
let regionSeen = 0, regionOver = 0, regionMax = 0;
const E ={ n: 0, hit: 0, dead: 0, done: 0, stuck: 0 };
const stuckIds = new Map();
const multi = new Map();
for (const [name, bot] of Object.entries(BOTS)) {
  for (let i = 0; i < n; i++) {
    booked.length = 0;
    const st0 = newLife(mixSeed(seed, i), content);
    st0.scheduled = new Rec();
    const fired = new Map();
    const eraN = new Map();
    const life = playLife(st0.seed, content, bot, (card, st) => {
      const g = card.kind === 'era' ? `เล่า:${card.id}` : card.kind === 'event' && byId[card.id]?.era ? `รับมือ:${byId[card.id].era}` : null;
      if (g) eraN.set(g, (eraN.get(g) ?? 0) + 1);
      if (card.kind !== 'event' || !card.id) return;
      (fired.get(card.id) ?? fired.set(card.id, []).get(card.id)).push(st.age);
      // เหตุที่ค้าง: ปีนัดมีการ์ดอื่นออก ⇒ ตรวจ when ของปลายทาง ณ ตอนนั้น · ไม่มีการ์ดในปีนัด = ตรวจที่การ์ดแรกของปีถัดไป
      for (const b of booked) if (b.age === st.age && card.id !== b.event) { b.checked = true; if (!whenOk(st, byId[b.event]?.when)) b.whenFail = true; }
      for (const b of booked) if (!b.checked && b.next === undefined && st.age > b.age) b.next = whenOk(st, byId[b.event]?.when);
    }, st0);
    const rt = regionTop(fired);
    if (rt) regionSeen++;
    if (rt > REGION_MAX) regionOver++;
    regionMax = Math.max(regionMax, rt);
    let extra = 0, ids = 0;
    for (const [id, ages] of fired) {
      if (ages.length < 2) continue;
      const p = SKIP.find((x) => id.startsWith(x));
      if (p) { skipped[p] += ages.length - 1; continue; }
      if (!byId[id]) { engineOnly += ages.length - 1; continue; }
      extra += ages.length - 1;
      ids++;
      dupIds.set(id, (dupIds.get(id) ?? 0) + 1);
    }
    extras.push(extra);
    const em = Math.max(0, ...eraN.values());
    eraMax.push(em);
    if (em > 1) eraOver++;
    dupIdsLife.push(ids);
    const end = life.state.age;
    for (const g of tally(booked.filter((b) => !belief(b.event)), fired, end)) {
      E.n++;
      E[g.why]++;
      if (g.multi) {
        const k = g.multi.sort().join('+');
        multi.set(k, (multi.get(k) ?? 0) + 1);
      }
      if (g.why !== 'stuck') continue;
      // ครอบครัวเอาเหตุของใบที่ when ไม่ได้ตกก่อน เพราะใบนั้นคือใบที่ควรออกได้
      const due = g.bs.filter((x) => x.age <= g.end);
      const b = due.find((x) => !x.whenFail) ?? due[0] ?? g.bs[0];
      const r = b.whenFail ? 'when ตกในปีนัด' : b.checked ? 'when ผ่านแต่ไม่ออก' : b.next === false ? 'ปีนัดไม่มีการ์ด · ปีถัดไป when ตก' : b.next === true ? 'ปีนัดไม่มีการ์ด · ปีถัดไป when ผ่าน' : 'ปีนัดไม่มีการ์ด · ไม่มีปีถัดไป';
      const id = g.fam ? g.fam.join('|') : b.event;
      const o = stuckIds.get(id) ?? stuckIds.set(id, { n: 0 }).get(id);
      o.n++;
      o[r] = (o[r] ?? 0) + 1;
    }
  }
}
const lives = extras.length;
console.log(`\nใบเนื้อหาที่ออกเกินมาต่อชีวิต: p50 ${q(extras, 0.5)} · p95 ${q(extras, 0.95)} · สูงสุด ${Math.max(...extras)} · id ซ้ำต่อชีวิต p95 ${q(dupIdsLife, 0.95)} · ชีวิตที่มี ≥1 ${pct(extras.filter((x) => x).length, lives)}`);
console.log(`  ตัดออก (ครั้งที่ 2+): ${SKIP.map((p) => `${p}* ${skipped[p]}`).join(' · ')} · แกนสร้างอื่นที่ไม่มีใน content ${engineOnly}`);
console.log(`  id ซ้ำบ่อยสุด (สัดส่วนชีวิต): ${[...dupIds].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([id, v]) => `${id} ${pct(v, lives)}`).join(' · ')}`);
console.log(`\nนัดผลย้อนนอกสายลี้ลับ ${E.n} นัด (${(E.n / lives).toFixed(2)}/ชีวิต): ถึงตรงนัด ${pct(E.hit, E.n)} · ตายก่อนนัด ${pct(E.dead, E.n)} · ออกไปก่อนนัดแล้ว ${pct(E.done, E.n)} · ค้าง ${pct(E.stuck, E.n)}`);
console.log('  ค้างแยกเหตุ (ให้เลน A ดูเงื่อนไขปลายทาง):');
for (const [id, o] of [...stuckIds].sort((a, b) => b[1].n - a[1].n).slice(0, 15)) {
  const { n: k, ...why } = o;
  console.log(`    ${id} ${k} · ${Object.entries(why).map(([r, v]) => `${r} ${v}`).join(' · ')} · when ${id.includes('|') ? 'ครอบครัว' : JSON.stringify(byId[id]?.when ?? null)}`);
}
console.log(`  ครอบครัวที่ออกเกินหนึ่งใบในปีนัด: ${[...multi.values()].reduce((x, y) => x + y, 0)} นัด${[...multi].map(([k, v]) => ` · ${k} ${v}`).join('')}`);
console.log(`\nเหตุบ้านเมืองต่อกลุ่มต่อชีวิต: สูงสุด ${Math.max(...eraMax)} · ชีวิตที่เจอกลุ่มเดิมเกิน 1 ใบ ${eraOver} (${pct(eraOver, lives)})`);
console.log('');
check('เหตุบ้านเมืองกลุ่มเดียวกันไม่เกิน 1 ใบต่อชีวิต', eraOver, ` · ${eraOver} ชีวิต`);
check(`ใบเนื้อหาที่ออกเกินมาต่อชีวิต p95 ≤ ${REPEAT.maxExtra}`, q(extras, 0.95) > REPEAT.maxExtra ? 1 : 0, ` · ${q(extras, 0.95)}`);
check(`ผลย้อนนอกสายลี้ลับถึงตรงนัด ≥ ${REPEAT.minHit * 100}%`, E.hit < REPEAT.minHit * E.n ? 1 : 0, ` · ${pct(E.hit, E.n)}`);
check(`ผลย้อนนอกสายลี้ลับค้าง ≤ ${REPEAT.maxStuck * 100}%`, E.stuck > REPEAT.maxStuck * E.n ? 1 : 0, ` · ${pct(E.stuck, E.n)}`);
check(`การ์ดภาคใบเดียวกันไม่เกิน ${REGION_MAX} ครั้งต่อชีวิต`, regionOver, ` · เจอ ${regionSeen} ชีวิต (${pct(regionSeen, lives)}) · ซ้ำสูงสุด ${regionMax}`);
// ไม่เจอเลย = ด่านข้างบนผ่านโดยไม่ได้วัด · n เล็กเจอน้อยเองตามโอกาส
if (lives >= 1000) check('มีชีวิตที่เจอการ์ดภาค', regionSeen ? 0 : 1);
const ctl = (k) => regionTop(new Map([['region_ctl', Array(k).fill(40)], ['promo_trade_0', Array(9).fill(40)]])) > REGION_MAX;
check('ตัวควบคุม: การ์ดภาคซ้ำ 3 ครั้งต้องจับได้ ซ้ำ 2 ครั้งกับการ์ดเลื่อนขั้นต้องไม่จับ', ctl(3) && !ctl(2) ? 0 : 1);
console.log(fail ? `ไม่ผ่าน ${fail} ข้อ` : 'ผ่านทั้งหมด');
if (fail) process.exitCode = 1;
