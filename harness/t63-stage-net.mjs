// ใบ 63 โพรบ (ไม่เข้า main): การ์ด biz_connection_deal_01 เจอกี่ชีวิต ถ้าเปลี่ยน ช่วงวัย × เกณฑ์ network × weight
// เล่นเกมเดิมครั้งเดียว (ไม่แก้ content/engine) แล้วคิดทุกช่องพร้อมกันจากสถานะรายปี · อ่านอย่างเดียว
// node harness/t63-stage-net.mjs [--n 300] [--seeds 3] [--jobs 4]
// ช่วงวัยที่ลอง: W = ทำงาน · M = กลางคน · WM = สองใบ (ใบละช่วง) · ค่าคาด/ชีวิต = 1 − ∏(1 − p ปีนั้น) · p ปี = 1 − (1 − chance·w/Σw)^รอบ
// กองของปี = ใบที่มี weight ช่วงวัยเดียวกัน ไม่ใช่นัดอายุ/era · ปีนั้นอยู่ในช่วง years · ยังไม่ done · whenOk · away ผ่าน (ไม่นับ arc/belief/focus-dream ที่ไม่ export) · ตัดการ์ดนี้ออกแล้วเติมเข้าด้วย weight ที่ลอง
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as E from '../src/engine/index.mjs';
import { loadContent } from '../src/node/load.mjs';
import { poolRounds } from '../src/engine/pace.mjs';
import { BOTS } from './bots.mjs';

const opt = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? Number(process.argv[i + 1]) : d; };
const n = opt('--n', 300), seeds = opt('--seeds', 3), jobs = opt('--jobs', 4);
const ID = 'biz_connection_deal_01';
const NETS = [40, 50, 60, 70], WTS = [1, 2, 3];
const SETS = { W: ['ทำงาน'], M: ['กลางคน'], WM: ['ทำงาน', 'กลางคน'] };
const content0 = loadContent();
const ev = content0.events.find((e) => e.id === ID);
// ตัวควบคุม (--ctl <net>): เล่นจริงด้วยการ์ดที่แก้ในหน่วยความจำเป็น stage กลางคน · network ≥ net · weight 3 (events เป็นอาเรย์ใหม่ ดัชนีกองจึงอ่านฉบับแก้) · ไม่แตะไฟล์ content/engine
const CTL = process.argv.includes('--ctl') ? opt('--ctl', 50) : null;
if (CTL !== null && !NETS.includes(CTL)) throw new Error(`--ctl ต้องเป็นหนึ่งใน ${NETS.join('/')}`);
const mut = CTL === null ? null : { ...ev, stage: 'กลางคน', weight: 3, when: { ...ev.when, stats: { ...ev.when.stats, network: { min: CTL } } } };
const content = mut ? { ...content0, events: content0.events.map((e) => (e.id === ID ? mut : e)) } : content0;
if (!ev) throw new Error(`ไม่พบการ์ด ${ID}`);
const base = content.events.filter((e) => e.weight && e.age === undefined && !e.era && e.id !== ID);
const yrIn = (e, y) => !e.years || (y >= e.years[0] && y <= e.years[1]);
const away = (st, e) => (!e.away_only || e.away_only.includes(st.outside?.kind)) && (!st.outside || !e.away_block?.includes(st.outside.kind));
const cellKey = (set, net, w) => `${set}|${net}|${w}`;

function one(seed, name) {
  const bot = BOTS[name];
  const cells = {}; // key → { lives: ชีวิตที่มีปีเข้าครบ ≥ 1, e: ผลรวมค่าคาด, yrs: ปีเข้าครบรวม }
  for (const set of Object.keys(SETS)) for (const net of NETS) for (const w of WTS) cells[cellKey(set, net, w)] = { lives: 0, e: 0, yrs: 0 };
  const t = { lives: 0, biz: 0, bizYrs: { ทำงาน: 0, กลางคน: 0, ชรา: 0, อื่น: 0 }, bizNetYrs: { ทำงาน: 0, กลางคน: 0 }, fired: 0, wrongStage: 0, firedExpect: 0, poolSum: { ทำงาน: 0, กลางคน: 0 }, poolYrs: { ทำงาน: 0, กลางคน: 0 } };
  for (let i = 0; i < n; i++) {
    let lastAge = -1, biz = false, fired = false, firedP = 1;
    const life = Object.fromEntries(Object.keys(cells).map((k) => [k, { yrs: 0, keep: 1 }]));
    E.playLife(E.mixSeed(seed, i), content, Object.assign((card, r, x) => bot(card, r, x), bot), (card, st) => {
      if (card.id === ID) { fired = true; if (mut && (E.stageOf(st.age) !== 'กลางคน' || st.network < CTL)) t.wrongStage++; }
      if (st.dead || st.age === lastAge) return;
      lastAge = st.age;
      const stage = E.stageOf(st.age);
      const hasBiz = !!st.flags?.own_business && !st.flags?.caught_fraud;
      if (!hasBiz) return;
      biz = true;
      t.bizYrs[stage in t.bizYrs ? stage : 'อื่น']++;
      if (stage !== 'ทำงาน' && stage !== 'กลางคน') return;
      const year = st.birthYear + st.age;
      if (!yrIn(ev, year) || st.done?.[ID] || !away(st, ev)) return;
      const net = st.network;
      const pool = base.filter((e) => e.stage === stage && (!st.done[e.id] || e.repeat) && yrIn(e, year) && away(st, e) && E.whenOk(st, e.when));
      const tot = pool.reduce((a, e) => a + e.weight * E.poolMultiplier(st, e.multipliers) * E.lifeFocusMul(st, e), 0);
      const fm = E.poolMultiplier(st, ev.multipliers) * E.lifeFocusMul(st, ev);
      const chance = E.POOL_CHANCE[stage], rounds = poolRounds(stage);
      t.poolSum[stage] += tot; t.poolYrs[stage]++;
      if (stage === 'ทำงาน' && net >= 70) t.bizNetYrs.ทำงาน++;
      if (stage === 'กลางคน' && net >= 70) t.bizNetYrs.กลางคน++;
      // ค่าคาดของการ์ดจริงตอนนี้ (ช่วงทำงาน · net ≥ 70 · weight ตามไฟล์) ไว้เทียบกับจำนวนที่เจอจริง
      if (stage === 'ทำงาน' && net >= 70) firedP *= 1 - (1 - (1 - chance * ((ev.weight * fm) / (tot + ev.weight * fm))) ** rounds);
      for (const [set, stages] of Object.entries(SETS)) {
        if (!stages.includes(stage)) continue;
        for (const cut of NETS) {
          if (net < cut) continue;
          for (const w of WTS) {
            const wt = w * fm, p = 1 - (1 - chance * (wt / (tot + wt))) ** rounds;
            const c = life[cellKey(set, cut, w)]; c.yrs++; c.keep *= 1 - p;
          }
        }
      }
    });
    t.lives++; if (biz) t.biz++;
    if (fired) t.fired++;
    t.firedExpect += 1 - firedP;
    for (const [k, c] of Object.entries(life)) if (c.yrs) { cells[k].lives++; cells[k].e += 1 - c.keep; cells[k].yrs += c.yrs; }
  }
  return { seed, name, cells, ...t };
}

const w = process.argv.indexOf('--worker');
if (w > 0) console.log(JSON.stringify(one(Number(process.argv[w + 1]), process.argv[w + 2])));
else {
  const queue = [], out = [];
  for (let s = 1; s <= seeds; s++) for (const b of Object.keys(BOTS)) queue.push([s, b]);
  const self = fileURLToPath(import.meta.url);
  const next = async () => { for (let j; (j = queue.shift());) out.push(await new Promise((ok, no) => execFile(process.execPath, [self, '--n', String(n), ...(CTL === null ? [] : ['--ctl', String(CTL)]), '--worker', String(j[0]), j[1]], { maxBuffer: 1 << 26 }, (e, o) => (e ? no(e) : ok(JSON.parse(o)))))); };
  await Promise.all(Array.from({ length: jobs }, next));
  const A = { lives: 0, biz: 0, fired: 0, wrongStage: 0, firedExpect: 0, bizYrs: { ทำงาน: 0, กลางคน: 0, ชรา: 0, อื่น: 0 }, bizNetYrs: { ทำงาน: 0, กลางคน: 0 }, poolSum: { ทำงาน: 0, กลางคน: 0 }, poolYrs: { ทำงาน: 0, กลางคน: 0 }, cells: {} };
  for (const r of out) {
    for (const k of ['lives', 'biz', 'fired', 'wrongStage', 'firedExpect']) A[k] += r[k] ?? 0;
    for (const k of ['bizYrs', 'bizNetYrs', 'poolSum', 'poolYrs']) for (const s of Object.keys(A[k])) A[k][s] += r[k][s];
    for (const [k, c] of Object.entries(r.cells)) { const a = (A.cells[k] ??= { lives: 0, e: 0, yrs: 0 }); a.lives += c.lives; a.e += c.e; a.yrs += c.yrs; }
  }
  const f = (v, d = 1) => v.toFixed(d);
  console.log(`ใบ 63 · ${A.lives} ชีวิต (${seeds} seed × ${Object.keys(BOTS).length} บอท × ${n}) · ตัวหาร: ชีวิตมีกิจการ ${A.biz} (${f((100 * A.biz) / A.lives)}%)`);
  console.log(`ปีมีกิจการ (ไม่โดนจับทุจริต) ตามช่วงวัย: ทำงาน ${A.bizYrs.ทำงาน} · กลางคน ${A.bizYrs.กลางคน} · ชรา ${A.bizYrs.ชรา} · อื่น ${A.bizYrs.อื่น} | ปี net ≥ 70: ทำงาน ${A.bizNetYrs.ทำงาน} · กลางคน ${A.bizNetYrs.กลางคน}`);
  console.log(`ขนาดกองเฉลี่ย/ปี (Σweight, ปีมีกิจการในช่วง years): ทำงาน ${f(A.poolSum.ทำงาน / (A.poolYrs.ทำงาน || 1))} · กลางคน ${f(A.poolSum.กลางคน / (A.poolYrs.กลางคน || 1))} · POOL_CHANCE ${E.POOL_CHANCE.ทำงาน}/${E.POOL_CHANCE.กลางคน} · รอบ ${poolRounds('ทำงาน')}/${poolRounds('กลางคน')}`);
  if (CTL === null) console.log(`เทียบของจริง (การ์ดตอนนี้ = ทำงาน net70 w${ev.weight}): เจอจริง ${A.fired} ชีวิต · สูตรคาด ${f(A.firedExpect, 1)} ← ต้องใกล้กัน ไม่งั้นสูตรกองผิด`);
  if (CTL !== null) {
    const c = A.cells[cellKey('M', CTL, 3)];
    console.log(`ตัวควบคุม (เล่นจริง การ์ดแก้เป็น กลางคน · net ≥ ${CTL} · w3): เจอจริง ${A.fired} ชีวิต · สูตรช่อง M net≥${CTL} w3 คาด ${f(c.e, 1)} (ชีวิตครบ ${c.lives}) · เจอผิดช่วง/net ${A.wrongStage} ← ต้อง 0`);
  }
  console.log('ช่อง = ชีวิตที่มีปีเข้าครบ ≥ 1 | ชีวิตที่คาดเจอการ์ด (w1 / w2 / w3) · % ของชีวิตมีกิจการ');
  for (const set of Object.keys(SETS)) for (const net of NETS) {
    const row = WTS.map((w) => A.cells[cellKey(set, net, w)]);
    const el = row[0].lives;
    console.log(`${set.padEnd(2)} net≥${net} | ปีครบ ${row[0].yrs} · ชีวิตครบ ${el} (${f((100 * el) / A.biz)}%) | คาดเจอ ${row.map((c) => f(c.e)).join(' / ')} (${row.map((c) => f((100 * c.e) / A.biz)).join('% / ')}%)`);
  }
}
