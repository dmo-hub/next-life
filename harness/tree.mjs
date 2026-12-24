// ต้นไม้โฟกัส (ใบ 03 tracer): บอทเล่นต้นไม้ทุกปีตลอดชีวิต (ข้อ 85) แล้ววัด — ปีที่ทุ่ม · โหนดที่ปลด · อายุตอนปลด
// ด่านกติกา: ทุกปีที่ทุ่มเข้าหลอดโหนดเดียว · 0 ครั้งที่ทุ่มโหนดที่ปลดแล้ว · ปลดแล้วโหนดถัดไปนับปีถัดไปทันที (ไม่เสียปี) · ตัวควบคุมปิดนับการ์ด = ปลด 0
// ด่านเกณฑ์ผ่านของเจ้าของ (ข้อ 84 · 98): บอทปลดแขนงลึกลับครบในชีวิตเดียว (o1–o8 ที่เห็น · o6 ซ่อนไม่นับ · ไม่รวมโหนดกลาง)
// ไม่ครบ = ตก พิมพ์โหนดแรกที่ค้างกับอายุตอนตาย แล้วส่งเจ้าของเคาะ — ห้ามผ่อนเกณฑ์เองในไฟล์นี้
import { newLife, CLASSES, lifeTreeStart, treeStartWeights, treeStartBranch, playLife, mixSeed, treeInvestNode, treeCtl, snapshot, restore, successP, treeRollLevel, treeRollMul, treeCardMul, choiceHidden } from '../src/engine/index.mjs';
import { treeBudgetSpent } from '../src/node/lint/tree.mjs';
import { readFileSync } from 'node:fs';
import { loadContent } from '../src/node/load.mjs';
import { random, withTree, botTree, withGate } from './bots.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? Number(process.argv[i + 1]) : d; };
const n = arg('--n', 500), seed = arg('--seed', 1);
const TARGET = 'occ';
const content = loadContent();
const defs = content.tree.nodes;

const bot = withTree(withGate(random), TARGET);
const lives = (ctl = {}) => {
  Object.assign(treeCtl, { cards: true, anyCat: false, cardsFree: false, passive: true, rust: true }, ctl);
  const out = [];
  for (let i = 0; i < n; i++) {
    // ต่อปีที่เริ่ม: จดว่าบอทมีโหนดให้ทุ่มแต่ไม่ได้ทุ่มหรือไม่ (เสียปี) ก่อนการ์ดแรกของปีนั้น
    const idle = [];
    const seen = new Set();
    const tree = Object.assign((st) => {
      botTree(st, TARGET);
      if (seen.has(st.age)) return;
      seen.add(st.age);
      const open = Object.keys(defs).filter((id) => defs[id].branch === TARGET && !defs[id].hidden && st.tree?.done?.[id] === undefined && defs[id].stages.includes(stageName(st.age)) && reach(st, id));
      if (open.length && !st.tree?.cur) idle.push(st.age);
    });
    const b = Object.assign((...a) => bot(...a), { tree });
    const { state: st, age } = playLife(mixSeed(seed, i), content, b);
    out.push({ st, age, idle });
  }
  return out;
};
import { stageOf, makeRng, lifeTreeRespec, treeRusty, treeEver } from '../src/engine/index.mjs';
const stageName = stageOf;
const reach = (st, id) => { const p = defs[id].pre ?? []; return !p.length || p.some((x) => st.tree?.done?.[x] !== undefined); };

const fails = [];
const crit = {};
function beliefByStage(c) {
  const by = {};
  for (const e of c.events) if (e.category === 'belief') by[e.stage] = (by[e.stage] ?? 0) + 1;
  return Object.entries(by).map(([k, v]) => `${k} ${v}`).join(' · ') + ' (เด็ก 0)';
}
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
const f1 = (x) => (Number.isFinite(x) ? x.toFixed(1) : '-');

const real = lives();
console.log(`ต้นไม้โฟกัส · บอทเล่นแขนง ${TARGET} · ${n} ชีวิต · seed ${seed}`);

// กติกาการทุ่ม
let multi = 0, onDone = 0, idleYears = 0, investYears = 0;
for (const { st, idle } of real) {
  const hist = st.tree?.hist ?? [];
  const ages = new Set();
  for (const [age, id] of hist) {
    if (ages.has(age)) multi++;
    ages.add(age);
    if (st.tree.done[id] !== undefined && st.tree.done[id] < age) onDone++;
  }
  investYears += hist.length;
  idleYears += idle.length;
}
console.log(`ปีที่ทุ่ม ${investYears} · ปีที่ทุ่มเกิน 1 โหนด ${multi} · ครั้งที่ทุ่มโหนดที่ปลดแล้ว ${onDone} · ปีที่มีโหนดให้ทุ่มแต่ไม่ได้ทุ่ม ${idleYears}`);
if (multi) fails.push(`ทุ่มเกิน 1 โหนดในปีเดียว ${multi} ปี`);
if (onDone) fails.push(`ทุ่มโหนดที่ปลดแล้ว ${onDone} ครั้ง`);
if (idleYears) fails.push(`มีโหนดให้ทุ่มแต่ไม่ได้ทุ่ม (เสียปี) ${idleYears} ปี`);

// เซฟพาสถานะต้นไม้ไปเอง (ข้อ 40): snapshot → restore แล้วต้องได้ st.tree เดิม
let saveBad = 0, saveSeen = 0;
for (const { st } of real.slice(0, 40)) {
  if (!st.tree) continue;
  saveSeen++;
  if (JSON.stringify(restore(snapshot({ st, af: null, card: null }, content), content).st.tree) !== JSON.stringify(st.tree)) saveBad++;
}
console.log(`เซฟ→โหลด สถานะต้นไม้ตรงเดิม ${saveSeen - saveBad}/${saveSeen}`);
if (saveBad || !saveSeen) fails.push(`เซฟ→โหลดต้นไม้ไม่ตรง ${saveBad}/${saveSeen}`);

// ผลปลดรายโหนด
const ids = Object.keys(defs);
console.log('\nโหนด            ปลด/ชีวิต   อายุตอนปลด(เฉลี่ย)  ปีที่ทุ่มก่อนปลด(เฉลี่ย)');
for (const id of ids) {
  const done = real.filter(({ st }) => st.tree?.done?.[id] !== undefined);
  const hid = defs[id].hidden ? ' (ซ่อน บอทไม่แตะ)' : '';
  console.log(`${(id + ' ' + defs[id].name).padEnd(22)}${String(done.length).padStart(5)}/${n}   ${f1(mean(done.map(({ st }) => st.tree.done[id]))).padStart(8)}   ${f1(mean(done.map(({ st }) => st.tree.yrs[id]))).padStart(8)}${hid}`);
}
const belief = real.map(({ st }) => Object.values(st.tree?.cards ?? {}).reduce((a, b) => a + b, 0));
console.log(`การ์ดหมวดที่นับได้ต่อชีวิต (เฉลี่ย) ${f1(mean(belief))}`);

// ตัวควบคุม: ปิดการนับการ์ด → ต้องปลด 0
const ctl = lives({ cards: false });
const ctlDone = ctl.reduce((s, { st }) => s + Object.keys(st.tree?.done ?? {}).length, 0);
console.log(`\nตัวควบคุม (ปิดนับการ์ดหมวด) ปลดได้ ${ctlDone} โหนด`);
if (ctlDone) fails.push(`ตัวควบคุม: ปิดนับการ์ดแล้วยังปลดได้ ${ctlDone} โหนด`);

// เกณฑ์ผ่านของเจ้าของ: ปลดแขนงลึกลับครบในชีวิตเดียว
// ต้องปลด = o1–o8 ที่เห็นทั้งหมด (o6 ซ่อนไม่นับ) ไม่รวมโหนดกลาง · ชาติเดียว (ข้อ 98 ทับข้อ 86)
const WHOLE = [['o1'], ['o2'], ['o3'], ['o4'], ['o5', 'ใหญ่'], ['o7', 'ใหญ่'], ['o8', 'หักเห']].map(([id, kind]) => ({ id, kind }));
const full = (st) => WHOLE.every(({ id }) => st.tree?.done?.[id] !== undefined);
const whole = real.filter(({ st }) => full(st)).length;
const smallDone = real.filter(({ st }) => ids.filter((id) => !defs[id].hidden && defs[id].branch === TARGET).every((id) => st.tree?.done?.[id] !== undefined));
console.log(`\nโหนดเล็กที่ใบ 03 นิยามไว้ (o1–o4) ปลดครบ ${smallDone.length}/${n} ชีวิต · อายุตอนปลดครบ ${f1(mean(smallDone.map(({ st }) => Math.max(...ids.filter((id) => !defs[id].hidden).map((id) => st.tree.done[id])))))}`);
console.log(`เกณฑ์เจ้าของ: ปลดแขนงลึกลับครบ (${WHOLE.length} โหนด) ในชีวิตเดียว ${whole}/${n} ชีวิต`);
if (!whole) {
  // โหนดแรกที่ค้างตามลำดับแขนง + อายุตอนตายของชีวิตที่ไปไกลสุด (ปลดได้มากสุด)
  const stuckAt = (st) => WHOLE.find(({ id }) => st.tree?.done?.[id] === undefined);
  const nDone = (r) => Object.keys(r.st.tree?.done ?? {}).length;
  const best = real.reduce((a, b) => (nDone(b) > nDone(a) || (nDone(b) === nDone(a) && b.age > a.age) ? b : a));
  const s = stuckAt(best.st);
  const inDefs = s.id in defs;
  console.log(`โหนดแรกที่ค้าง: ${s.id} (${s.kind ?? 'เล็ก'}) ${inDefs ? 'อยู่ในทะเบียนแต่ปลดไม่ถึง' : 'ยังไม่อยู่ในทะเบียนของใบ 03 (โหนดเล็กเท่านั้น)'} · ชีวิตที่ไปไกลสุดตายอายุ ${best.age} ปลดไป ${Object.keys(best.st.tree?.done ?? {}).join(' ') || '- (ไม่มีชีวิตไหนปลดอะไรได้เลย)'}`);
  console.log(`การ์ดหมวดความเชื่อในเกมต่อช่วงวัย: ${beliefByStage(content)}`);
  console.log(`อายุตอนตาย (เฉลี่ยทุกชีวิต) ${f1(mean(real.map((r) => r.age)))} · ส่งเจ้าของเคาะ: ห้ามผ่อนเกณฑ์เอง`);
  fails.push('เกณฑ์เจ้าของ (ข้อ 84/98): บอทปลดแขนงลึกลับไม่ครบในชีวิตเดียว');
}

// ตารางเสนอเจ้าของ (ไม่ใช่ด่าน ไม่ผ่อนเกณฑ์): ถ้าเปลี่ยนวิธีนับการ์ด บอทเดียวกันปลด o1–o4 ได้แค่ไหน
console.log('\nตัวเลือกเสนอเจ้าของ (วัดประกอบการเคาะ ไม่ใช่ผลด่าน):');
const SMALL = ids.filter((id) => !defs[id].hidden && defs[id].branch === TARGET);
for (const [label, ctl] of [['นับการ์ดทุกหมวด (ข้อไหนก็นับ)', { anyCat: true }], ['ไม่ต้องตอบการ์ดเลย (ปีเต็มอย่างเดียว)', { cardsFree: true }]]) {
  const r = lives(ctl);
  const cols = SMALL.map((id) => {
    const d = r.filter(({ st }) => st.tree?.done?.[id] !== undefined);
    return `${id} ${d.length}/${n} อายุ ${f1(mean(d.map(({ st }) => st.tree.done[id])))}`;
  });
  console.log(`  ${label}: ${cols.join(' · ')}`);
}
Object.assign(treeCtl, { cards: true, anyCat: false, cardsFree: false, passive: true });

// ── ผลติดตัว + งบข้อ 42 (ใบ 04) ──
console.log('\nผลติดตัว (ใบ 04)');
const T = content.tree;
// ผู้ปลดจริงของด่านนี้: ที่นับการ์ดทุกหมวด (ตัวเลือกเสนอเจ้าของข้างบน) — ด่านเกณฑ์เจ้าของข้อ 84/86 ตกอยู่ก่อนแล้วจึงไม่มีชีวิตที่ปลดอะไรเลยในกลุ่มหลัก · ผลติดตัววัดกับกลุ่มที่ปลดได้ ไม่ผ่อนเกณฑ์เจ้าของ
treeCtl.anyCat = true;
const pop = lives({ anyCat: true });
// การ์ดด่านของโหนดใหญ่จริง (ใบ 05): วัดกับกลุ่มที่ปลดได้ (anyCat) เหมือนผลติดตัว · o5 ต้องมีการ์ดด่านโผล่ และผลทุกทางถูกเลือก ≥1 ครั้ง · o8 (keystone) ได้เฉพาะที่บอททุ่มเอง
{
  const bigs = Object.keys(defs).filter((id) => defs[id].gate && defs[id].branch === TARGET);
  for (const id of bigs) {
    const k = defs[id].gate.results.length;
    const picked = Array.from({ length: k }, (_, j) => pop.filter(({ st }) => st.tree?.gate?.[id] === j).length);
    const total = picked.reduce((a, b) => a + b, 0);
    console.log(`การ์ดด่านจริง ${id}: ตอบแล้ว ${total}/${n} ชีวิต · ผลแต่ละทาง ${picked.join('/')}`);
    if (n >= 100 && !total) fails.push(`การ์ดด่าน ${id} ไม่เคยโผล่ในกลุ่มที่ปลดได้`);
    if (n >= 100 && total >= 30) picked.forEach((c, j) => { if (!c) fails.push(`ผลทางที่ ${j + 1} ของการ์ดด่าน ${id} ไม่เคยถูกเลือก`); });
  }
  const keys = Object.keys(defs).filter((id) => defs[id].keystone && defs[id].branch === TARGET);
  for (const id of keys) console.log(`keystone ${id}: ปลด ${pop.filter(({ st }) => st.tree?.done?.[id] !== undefined).length}/${n} ชีวิต (บอททุ่มเองหลัง ack)`);
}
treeCtl.anyCat = false;

// 1) งบ (ข้อ 93): ผลเบาถาวรรวมทั้งต้น/ปี ≤ เพดานในทะเบียน · แสดงเทียบโฟกัสเดิมตัวแรงสุดเพื่อประกอบการเคาะ
const spent = treeBudgetSpent(T);
console.log(`งบผลเบาถาวรรวม ${spent.toFixed(3)} / เพดาน ${T.budget} (ระดับการ์ด/ปี · ข้อ 93) · เทียบโฟกัสเดิมตัวแรงสุด: รวมทุกค่า ${T.budget_ref.sum.toFixed(2)} · ค่าเดียว ${T.budget_ref.one.toFixed(2)}`);
crit.budget = { spent, cap: T.budget };
if (spent > T.budget) fails.push(`งบผลเบารวม ${spent.toFixed(3)} เกินเพดาน ${T.budget}`);

// ตัวควบคุมงบ: ปิดผลติดตัว (passive) → ทุกชีวิตที่มีโหนดปลด ตัวคูณทอย/ถ่วงการ์ดต้องเป็น 1 พอดี (ต่างจากฐาน 0) · เปิด → ต้องมีชีวิตที่ต่างจาก 1
const cats = [...new Set(Object.values(defs).flatMap((d) => d.cat))];
const dev = (rs) => rs.reduce((s, { st }) => s + cats.reduce((a, c) => a + Math.abs(treeRollMul(st, defs, T.roll_k, c) - 1) + Math.abs(treeCardMul(st, defs, T.card_mul, c) - 1), 0), 0);
const devOn = dev(pop);
treeCtl.passive = false;
const devOff = dev(pop);
treeCtl.passive = true;
console.log(`ตัวควบคุมงบ: ผลต่างจากฐาน (ทอย + ถ่วงการ์ด) เปิด ${devOn.toFixed(2)} · ปิดผลติดตัว ${devOff.toFixed(2)}`);
if (!(devOn > 0)) fails.push('ผลติดตัวเปิดแล้วทอย/ถ่วงการ์ดไม่ต่างจากฐานเลย (ไม่มีผล)');
if (devOff !== 0) fails.push(`ตัวควบคุม: ปิดผลติดตัวแล้วยังต่างจากฐาน ${devOff}`);

// 2) ถ่วงการ์ดเฉพาะแขนงที่ปลดมากสุด (ข้อ 42) — นิยามสังเคราะห์ 2 แขนง (ทะเบียนจริงมีแขนงเดียว)
{
  const mk = (branch, cat, extra = {}) => ({ branch, cat: [cat], roll: 1, ...extra });
  const syn = { a1: mk('A', 'belief'), a2: mk('A', 'belief'), b1: mk('B', 'family') };
  const w = (done, cat) => treeCardMul({ tree: { done } }, syn, 1.25, cat);
  const rows = [
    ['แขนง A ปลดมากสุด → ถ่วงหมวด A', w({ a1: 5, a2: 6, b1: 7 }, 'belief'), 1.25],
    ['แขนง B ไม่ใช่แขนงมากสุด → 1', w({ a1: 5, a2: 6, b1: 7 }, 'family'), 1],
    ['เสมอกัน → ไม่ถ่วงใคร (A)', w({ a1: 5, b1: 7 }, 'belief'), 1],
    ['เสมอกัน → ไม่ถ่วงใคร (B)', w({ a1: 5, b1: 7 }, 'family'), 1],
    ['ไม่ได้ปลดอะไร → 1', w({}, 'belief'), 1],
    ['หมวดนอกแขนง → 1', w({ a1: 5, a2: 6 }, 'study'), 1],
  ];
  const bad = rows.filter(([, got, want]) => got !== want);
  console.log(`ถ่วงการ์ดเฉพาะแขนงปลดมากสุด: ${rows.length - bad.length}/${rows.length} เคส${bad.length ? ' · ตก: ' + bad.map(([n, g, wn]) => `${n} ได้ ${g} ต้อง ${wn}`).join(' | ') : ''}`);
  for (const [n, g, wn] of bad) fails.push(`ถ่วงการ์ด "${n}" ได้ ${g} ต้อง ${wn}`);
}

// 3) เกณฑ์ข้อ 58: โหนดเดียวเอียงต่ำกว่าขั้นป้าย 5% · ทุกโอกาสสำเร็จ ≤ 0.95 แม้ปลดครบทั้งทะเบียน
{
  const okCards = content.events.filter((e) => e.category === 'belief' && e.choices?.some((c) => c.outcomes?.some((o) => o.ok)));
  const all = Object.fromEntries(Object.keys(defs).map((id) => [id, 1]));
  let belowStep = 0, lives = 0, maxP = 0, maxOne = 0, hits = 0;
  for (const { st } of pop.slice(0, 100)) {
    lives++;
    const base = { ...st, tree: undefined };
    let worst = 0;
    for (const ev of okCards) for (const c of ev.choices) {
      if (!c.outcomes?.some((o) => o.ok)) continue;
      const p0 = successP(base, c, ev);
      for (const id of Object.keys(defs)) {
        if (!defs[id].cat.includes(ev.category)) continue;
        worst = Math.max(worst, Math.abs(successP({ ...st, tree: { done: { [id]: 1 } } }, c, ev) - p0));
      }
      maxP = Math.max(maxP, successP({ ...st, tree: { done: all } }, c, ev));
      hits++;
    }
    maxOne = Math.max(maxOne, worst);
    if (worst < 0.05) belowStep++;
  }
  console.log(`ข้อ 58: ชีวิตที่โหนดเดียวเอียงต่ำกว่าขั้น 5% ${belowStep}/${lives} (เอียงสูงสุด ${(maxOne * 100).toFixed(1)} จุด) · โอกาสสำเร็จสูงสุดเมื่อปลดครบ ${maxP.toFixed(3)} (เพดาน 0.95) · ${hits} คู่ ชีวิต×ตัวเลือก`);
  if (belowStep < lives) fails.push(`ข้อ 58: ชีวิต ${lives - belowStep}/${lives} ที่โหนดเดียวเอียงถึงขั้นป้าย 5% (เอียงสูงสุด ${(maxOne * 100).toFixed(1)} จุด)`);
  if (maxP > 0.95 + 1e-9) fails.push(`ข้อ 58: โอกาสสำเร็จ ${maxP.toFixed(3)} เกินเพดาน 0.95`);
  crit.p58 = { belowStep, lives, maxOne, maxP };
  if (!hits) fails.push('ข้อ 58: ไม่มีตัวเลือกหมวดความเชื่อที่มีทางสำเร็จให้วัด');
}

// 4) อาชีพตรงชั้นเดียว (ข้อ 17 50 53) — นิยามสังเคราะห์ (แขนงงานยังไม่ลงทะเบียน)
{
  const syn = {
    w1: { branch: 'W', cat: ['work_money'], roll: 1, jobs: ['clerk'], job_roll: 1 },
    w2: { branch: 'W', cat: ['work_money'], roll: 1, jobs: ['clerk', 'officer'], job_roll: 2 },
  };
  const h = { tree: { done: { w1: 5, w2: 6 } } };
  const rows = [
    ['อาชีพตรง 2 โหนดซ้อนกัน = ทอยปกติ 2 + โบนัสชั้นเดียว (สูงสุด 2) = 4', treeRollLevel(h, syn, 'work_money', 'clerk'), 4],
    ['อาชีพไม่ตรง = ทอยปกติ 2 ไม่มีโบนัส', treeRollLevel(h, syn, 'work_money', 'farmer'), 2],
    ['ไม่มีงาน (occ ว่าง) = ทอยปกติ 2', treeRollLevel(h, syn, 'work_money', null), 2],
    ['อาชีพตรงเฉพาะโหนดเดียว = ทอย 2 + โบนัส 1', treeRollLevel({ tree: { done: { w1: 5, w2: 6 } } }, { ...syn, w2: { ...syn.w2, jobs: ['officer'] } }, 'work_money', 'clerk'), 3],
  ];
  const bad = rows.filter(([, got, want]) => got !== want);
  console.log(`โบนัสอาชีพตรงชั้นเดียว: ${rows.length - bad.length}/${rows.length} เคส${bad.length ? ' · ตก: ' + bad.map(([n, g, wn]) => `${n} ได้ ${g} ต้อง ${wn}`).join(' | ') : ''}`);
  for (const [n, g, wn] of bad) fails.push(`อาชีพตรง "${n}" ได้ ${g} ต้อง ${wn}`);
}

// 5) ตัวเลือกใหม่บนการ์ดเดิม: show_if: {tree: [โหนด]} ซ่อนจนปลดครบทุกโหนดที่ระบุ — ไม่มีป้ายใหม่ (กลไกเดียวกับ show_if อื่น)
{
  const c = { show_if: { tree: ['o1', 'o2'] } };
  const rows = [
    ['ไม่เคยทุ่ม → ซ่อน', choiceHidden({ tree: undefined, flags: {} }, c), true],
    ['ปลดไม่ครบ → ซ่อน', choiceHidden({ tree: { done: { o1: 3 } }, flags: {} }, c), true],
    ['ปลดครบ → โชว์', choiceHidden({ tree: { done: { o1: 3, o2: 8 } }, flags: {} }, c), false],
  ];
  const bad = rows.filter(([, got, want]) => got !== want);
  console.log(`ตัวเลือกใหม่ show_if tree: ${rows.length - bad.length}/${rows.length} เคส${bad.length ? ' · ตก: ' + bad.map(([n]) => n).join(' | ') : ''}`);
  for (const [n] of bad) fails.push(`show_if tree "${n}"`);
}

// 6) การ์ดด่านโหนดใหญ่ + keystone (ใบ 05): ใช้โหนดสังเคราะห์ zb (ใหญ่ ผล 3 ทาง) · zk (keystone) แยกแขนง zz ไม่แตะทะเบียนจริง
// o5/o8 จริงรอเจ้าของเคาะเนื้อ — ด่านนี้พิสูจน์กลไก: การ์ดด่านโผล่ · ผลทุกทางถูกเลือก · ไม่เลื่อนเข้า keystone เอง · ล้างไม่ได้ · ต้อง ack ก่อนทุ่ม
{
  const ALL = ['เด็ก', 'วัยรุ่น', 'หนุ่มสาว', 'ทำงาน', 'กลางคน', 'ชรา'];
  const zb = { name: 'โหนดใหญ่ทดสอบ', branch: 'zz', size: 'b', stages: ALL, pre: [], years: 2, cards: 0, cat: ['belief'], fx: { happiness: 1 }, light: { happiness: 1 }, roll: 1,
    gate: { title: 'ด่านทดสอบ', text: 'ถึงด่านของโหนดใหญ่ทดสอบ', results: [{ text: 'ทางหนึ่ง', fx: { happiness: 1 } }, { text: 'ทางสอง', fx: { knowledge: 1 } }, { text: 'ทางสาม', fx: { relations: 1 } }] } };
  const zk = { name: 'ยอดทดสอบ', branch: 'zz', size: 'k', stages: ALL, pre: ['zb'], years: 2, cards: 0, cat: ['belief'], fx: { happiness: 2 }, light: { happiness: 1 }, roll: 1, keystone: true, warn: 'ได้แรงแต่เสียถาวร', cost: { health: -1 } };
  const synth = { ...content, tree: { ...content.tree, nodes: { zb, zk, ...defs } } };
  const m = Math.min(n, 300);
  const run = (takeKey) => {
    const res = [];
    for (let i = 0; i < m; i++) {
      Object.assign(treeCtl, { cards: true, anyCat: false, cardsFree: false, passive: true });
      const tree = (st) => {
        if (st.tree?.cur) return;
        if (st.tree?.done?.zb === undefined) { if (stageOf(st.age) === 'เด็ก') treeInvestNode(st, 'zb'); }
        else if (takeKey && st.tree.done.zk === undefined && !st.tree.pend) { try { treeInvestNode(st, 'zk', true); } catch { /* ช่วงวัยยังไม่ถึง */ } }
      };
      let gates = 0, doneSeen = false, lostKey = false;
      const onCard = (card, st) => {
        if (card.id === 'tree_gate_zb') gates++;
        if (st.tree?.done?.zk !== undefined) doneSeen = true;
        else if (doneSeen) lostKey = true;
      };
      const b = Object.assign(withGate(random), { tree });
      const { state: st } = playLife(mixSeed(seed, i), synth, b, onCard);
      res.push({ st, gates, lostKey });
    }
    return res;
  };
  const taken = run(true);
  const idle = run(false);
  const gateCards = taken.reduce((s, r) => s + r.gates, 0);
  const picked = [0, 0, 0];
  for (const { st } of taken) if (st.tree?.gate?.zb !== undefined) picked[st.tree.gate.zb]++;
  const gotKey = taken.filter(({ st }) => st.tree?.done?.zk !== undefined).length;
  const auto = idle.filter(({ st }) => st.tree?.done?.zk !== undefined || st.tree?.hist?.some(([, id]) => id === 'zk')).length;
  const lost = taken.filter((r) => r.lostKey).length;
  // keystone ต้องอยู่ก่อนโหนดอื่นในทะเบียน (zb zk นำหน้า) ไม่งั้นการเลื่อนเลือกโหนดจริงก่อนและด่านไม่เคยแตะ guard · keystone ไม่ผ่าน ack ต้องทุ่มไม่ได้ — ลองจนเจอชีวิตที่ถึงขั้นทุ่มจริง (tried) · ไม่เคยถึง = ตก ไม่ใช่ผ่านเงียบ
  let tried = false, blocked = false;
  for (let i = 0; i < 20 && !tried; i++) {
    playLife(mixSeed(seed, i), synth, Object.assign(withGate(random), { tree: (s) => {
      if (s.tree?.cur || tried) return;
      if (s.tree?.done?.zb === undefined) { if (stageOf(s.age) === 'เด็ก') treeInvestNode(s, 'zb'); return; }
      tried = true;
      try { treeInvestNode(s, 'zk'); } catch { blocked = true; }
    } }));
  }
  const noAck = tried && blocked;
  console.log(`การ์ดด่าน zb: ${gateCards} ใบใน ${m} ชีวิต · ผลทั้ง 3 ทางถูกเลือก ${picked.join('/')} · ได้ keystone ${gotKey}/${m} · เลื่อนเข้า keystone เอง ${auto}/${m} · keystone หายหลังได้ ${lost} · ทุ่มโดยไม่ ack ${noAck ? 'ถูกกัน' : 'หลุด'}`);
  if (!gateCards) fails.push('การ์ดด่านโหนดใหญ่ไม่โผล่เลยแม้ปีครบ');
  picked.forEach((c, k) => { if (!c) fails.push(`ผลทางที่ ${k + 1} ของการ์ดด่านไม่เคยถูกเลือก`); });
  if (!gotKey) fails.push('ไม่มีชีวิตไหนได้ keystone (บอทตั้งใจทุ่ม)');
  if (auto) fails.push(`เลื่อนเข้า keystone เอง ${auto} ชีวิต (ต้อง 0)`);
  if (lost) fails.push(`keystone หายหลังปลด ${lost} ชีวิต (ล้างไม่ได้)`);
  if (!noAck) fails.push('ทุ่ม keystone โดยไม่ผ่าน ack ได้');
}

// ── ใบ 06: จุดเกิด (ข้อ 15 39 17 97) ── ทุกชีวิตเริ่ม 1 แขนง ถ่วงตามฐานะ > อาชีพ > แขนงพ่อแม่ · พ่อแม่ไม่มีโหนดเลยไม่ได้แต้มแขนงพ่อแม่ (ข้อ 67 73)
{
  const S = content.tree.start;
  const mains = Object.keys(S.class.low);
  const band = (c) => (c <= 3 ? 'low' : c <= 6 ? 'mid' : 'high');
  const M = 3000;
  const tab = {};
  const exp = {};
  let bad = 0;
  for (let i = 0; i < M; i++) {
    const st = newLife(mixSeed(seed, i), content);
    const t = lifeTreeStart(st);
    if (!t || !mains.includes(t.branch) || !defs[t.node] || (defs[t.node].pre ?? []).length) { bad++; continue; }
    const c = CLASSES.indexOf(st.cls);
    const w = treeStartWeights(S, c, st.occupation);
    const sum = Object.values(w).reduce((a, b) => a + b, 0);
    for (const key of [band(c), `อาชีพ ${st.occupation}`]) {
      const row = (tab[key] ??= { n: 0 });
      const ex = (exp[key] ??= {});
      row.n++;
      row[t.branch] = (row[t.branch] ?? 0) + 1;
      for (const b of mains) ex[b] = (ex[b] ?? 0) + w[b] / sum;
    }
  }
  console.log(`\nจุดเกิด (ข้อ 97) · ${M} ชีวิต · ส่วนแบ่งแขนงเริ่ม (%) ตามฐานะ/อาชีพ · ทุกชีวิตเริ่ม 1 แขนง: ${M - bad}/${M}`);
  console.log(`${'แถว'.padEnd(22)}${'ชีวิต'.padStart(6)}  ${mains.map((b) => b.padStart(6)).join('')}`);
  const keys = Object.keys(tab).sort((a, b) => (a.startsWith('อาชีพ') - b.startsWith('อาชีพ')) || a.localeCompare(b));
  let worst = 0;
  for (const k of keys) {
    const r2 = tab[k];
    console.log(`${k.padEnd(22)}${String(r2.n).padStart(6)}  ${mains.map((b) => (((r2[b] ?? 0) / r2.n) * 100).toFixed(0).padStart(6)).join('')}`);
    if (r2.n >= 300) for (const b of mains) worst = Math.max(worst, Math.abs((r2[b] ?? 0) / r2.n - exp[k][b] / r2.n));
  }
  console.log(`ส่วนแบ่งจริงต่างจากน้ำหนักในทะเบียนมากสุด ${(worst * 100).toFixed(1)} จุด (แถวที่ ≥ 300 ชีวิต)`);
  if (bad) fails.push(`จุดเกิด: ${bad} ชีวิตไม่ได้เริ่มที่ต้นแขนงเดียว`);
  if (worst > 0.07) fails.push(`จุดเกิด: ส่วนแบ่งจริงต่างจากน้ำหนักในทะเบียน ${(worst * 100).toFixed(1)} จุด (ต้อง ≤ 7)`);
  const share = (k, b) => (tab[k]?.[b] ?? 0) / (tab[k]?.n || 1);
  // ถ่วงจริง: ฐานะสูงเริ่มแขนงความรู้มากกว่าฐานะต่ำ · ตัวควบคุม: ตารางแบน (ไม่ถ่วงอะไร) ต้องแบน
  if (!(share('high', 'know') - share('low', 'know') > 0.1)) fails.push('จุดเกิด: ฐานะสูงไม่เริ่มแขนงความรู้มากกว่าฐานะต่ำ (ไม่ถ่วงตามฐานะ)');
  if (!(share('low', 'money') - share('high', 'money') > 0.05)) fails.push('จุดเกิด: ฐานะต่ำไม่เริ่มแขนงเงินมากกว่าฐานะสูง');
  const flat = { base: 1, parent_branch: 0, class: { low: Object.fromEntries(mains.map((b) => [b, 0])), mid: Object.fromEntries(mains.map((b) => [b, 0])), high: Object.fromEntries(mains.map((b) => [b, 0])) }, job: {} };
  const fc = {};
  for (let i = 0; i < 2000; i++) { const b = treeStartBranch(flat, mixSeed(seed, i), i % 10, 'clerk'); fc[b] = (fc[b] ?? 0) + 1; }
  const flatMax = Math.max(...mains.map((b) => Math.abs((fc[b] ?? 0) / 2000 - 1 / mains.length)));
  console.log(`ตัวควบคุม (ปิดถ่วงทุกอย่าง) ส่วนแบ่งต่างจากเท่ากัน ${(flatMax * 100).toFixed(1)} จุดมากสุด`);
  if (flatMax > 0.05) fails.push(`จุดเกิด ตัวควบคุม: ปิดถ่วงแล้วยังไม่เท่ากัน (${(flatMax * 100).toFixed(1)} จุด)`);
  const w0 = treeStartWeights(S, 5, 'clerk', null), w1 = treeStartWeights(S, 5, 'clerk', 'occ');
  if (!(w1.occ > w0.occ && mains.every((b) => b === 'occ' || w1[b] === w0[b]))) fails.push('จุดเกิด: แขนงพ่อแม่ไม่เพิ่มน้ำหนักให้แขนงนั้นอย่างเดียว');
  // ลำดับความสำคัญ ฐานะ > อาชีพ > แขนงพ่อแม่ ด้วยขนาดแต้มมากสุดที่แต่ละชั้นขยับได้
  const spread = (rows) => Math.max(...rows.flatMap((r2) => Object.values(r2))) - 0;
  const clsMax = Math.max(...Object.values(S.class).flatMap((r2) => Object.values(r2)));
  const jobMax = Math.max(...Object.values(S.job).flatMap((r2) => Object.values(r2)));
  console.log(`แต้มมากสุดต่อชั้น: ฐานะ ${clsMax} · อาชีพ ${jobMax} · แขนงพ่อแม่ ${S.parent_branch}`);
  if (!(clsMax > jobMax && jobMax > S.parent_branch)) fails.push(`จุดเกิด: ลำดับ ฐานะ > อาชีพ > แขนงพ่อแม่ ไม่ตรงขนาดแต้ม (${clsMax}/${jobMax}/${S.parent_branch})`);
}

// ── ใบ 06: โหนดที่ปลดได้ 0 ครั้งในชีวิตบอท (เกณฑ์ต้นทุนข้อ 49 · ยื่นเจ้าของ ไม่ใช่ด่านผ่าน/ตก) ──
// โปรไฟล์บอท (ข้อ 85): ตามจุดเกิด · แขนงเดียวทีละแขนง · คู่แขนง 10 คู่ (ถึงโหนดกลาง ข้อ 86) · ใช้กติกาจริง (ต้องตอบการ์ดหมวดตรง) ไม่ผ่อน
{
  Object.assign(treeCtl, { cards: true, anyCat: false, cardsFree: false, passive: true });
  const PN = arg('--prof', 40);
  const mains = Object.keys(content.tree.start.class.low);
  const profiles = [['จุดเกิด', 'start'], ...mains.map((b) => [b, b])];
  for (let i = 0; i < mains.length; i++) for (let j = i + 1; j < mains.length; j++) profiles.push([`${mains[i]}+${mains[j]}`, [mains[i], mains[j]]]);
  const hit = Object.fromEntries(Object.keys(defs).map((id) => [id, 0]));
  const age = Object.fromEntries(Object.keys(defs).map((id) => [id, []]));
  let total = 0;
  const t0 = Date.now();
  for (const [, tgt] of profiles) {
    const bot = withTree(withGate(random), tgt);
    for (let i = 0; i < PN; i++) {
      const { state: st } = playLife(mixSeed(seed, i), content, bot);
      total++;
      for (const [id, a] of Object.entries(st.tree?.done ?? {})) { hit[id]++; age[id].push(a); }
    }
  }
  console.log(`\nโหนดที่ปลดได้ในชีวิตบอท · ${profiles.length} โปรไฟล์ × ${PN} ชีวิต = ${total} ชีวิต (${((Date.now() - t0) / 1000).toFixed(0)} วิ) · กติกาจริง ไม่ผ่อน`);
  const per = mains.concat('mid');
  for (const b of per) {
    const ids2 = Object.keys(defs).filter((id) => defs[id].branch === b);
    console.log(`  ${b}: ${ids2.map((id) => `${id} ${hit[id]}`).join(' · ')}`);
  }
  const zero = Object.keys(defs).filter((id) => hit[id] === 0);
  const zeroSeen = zero.filter((id) => !defs[id].hidden);
  console.log(`ปลดได้ 0 ครั้ง (ข้อ 49): ${zero.length}/${Object.keys(defs).length} โหนด${zero.length ? ' → ' + zero.map((id) => `${id}${defs[id].hidden ? ' (ซ่อน บอทไม่แตะ)' : ''}`).join(' · ') : ''}`);
  console.log(`  ที่เห็นแล้วยังปลดไม่ได้เลย ${zeroSeen.length} โหนด · ส่งเจ้าของเคาะ (ห้ามผ่อนเกณฑ์เอง)`);
  crit.zero = { zero, zeroSeen, total: Object.keys(defs).length, hit };
  // เกณฑ์ลึกลับครบ (ข้อ 86) ต้องใช้ปีทุ่มขั้นต่ำเท่าไร เทียบอายุขัย: เลือกแม่ในแขนงที่ปีสะสมถูกสุด
  const chain = (id, memo = {}) => memo[id] ??= defs[id].years + (defs[id].pre.length ? (defs[id].and ? defs[id].pre.reduce((a, q) => a + chain(q, memo), 0) : Math.min(...defs[id].pre.map((q) => chain(q, memo)))) : 0);
  const need = new Set();
  const take = (id) => {
    if (need.has(id)) return;
    need.add(id);
    const d = defs[id];
    if (!d.pre.length) return;
    if (d.and) d.pre.forEach(take);
    else take(d.pre.reduce((a, q) => (chain(q) < chain(a) ? q : a)));
  };
  WHOLE.forEach(({ id }) => take(id));
  const yrs = [...need].reduce((a, id) => a + defs[id].years, 0);
  console.log(`เกณฑ์ลึกลับครบ (ข้อ 98) ต้องปลด ${need.size} โหนด (รวมแม่) ใช้ปีทุ่มขั้นต่ำ ${yrs} ปี (ทุ่มทีละโหนด ปีละ 1) · อายุขัยเฉลี่ยของบอท ${f1(mean(real.map((x) => x.age)))} ปี`);
}

// ── ใบ 09: สนิม + ล้างโหนด (ข้อ 31 34 56 63 68 94) ──
// วัดกับกลุ่มที่ปลดได้ (anyCat เหมือนผลติดตัว) · บอทที่ล้างโหนด = สุ่มล้าง 1 โหนด/ปีจาก stream แยก ไม่แตะ rng ของโลก
{
  console.log('\nสนิม + ล้างโหนด (ใบ 09)');
  const R = content.tree.rust;
  const m = Math.min(n, 300);
  const catOf = Object.fromEntries(content.events.map((e) => [e.id, e.category]));
  const run = (ctl, wash) => {
    const res = [];
    for (let i = 0; i < m; i++) {
      Object.assign(treeCtl, { cards: true, anyCat: true, cardsFree: false, passive: true, rust: true }, ctl);
      // ตัววัดอิสระ: อายุล่าสุดที่การ์ดหมวดตรงโหนดที่ปลดแล้วโผล่ (นับจากการ์ดที่เห็น ไม่ใช่จาก st.tree.used)
      // unc = อายุที่การ์ดนอกทะเบียน events (งาน โรงเรียน ด่านต้นไม้ ฯลฯ สร้างตอนเล่น หาหมวดจากทะเบียนไม่ได้) ถูกตอบ — ตัววัดหมวดไม่เห็น
      const last = {}, unc = new Set();
      const washes = [], stuck = [];
      let dupWash = 0;
      const seen = new Set();
      const rng = makeRng(mixSeed(seed ^ 0x3a91, i));
      let snap = null;
      const tree = (st, card) => {
        botTree(st, TARGET);
        if (seen.has(st.age)) return;
        seen.add(st.age);
        // ปีที่บอทไม่ได้เห็นการ์ดเลยไม่มีจุดวัด (hook ไม่ถูกเรียก) · วัดเฉพาะปีถัดไปติดกัน
        if (snap && st.age === snap.age + 1 && st.tree?.yrs?.[snap.cur] !== snap.y) stuck.push(st.age);
        snap = null;
        if (!wash || !st.tree) return;
        const done = Object.keys(st.tree.done).filter((id) => !defs[id].keystone);
        if (!done.length || rng.next() > 0.3) return;
        const id = done[rng.int(0, done.length - 1)];
        const cur = st.tree.cur;
        const y = st.tree.yrs?.[cur];
        lifeTreeRespec(st, id, card);
        washes.push(st.age);
        // ล้างซ้ำปีเดียวกันต้องถูกกัน
        const other = Object.keys(st.tree.done).find((x) => !defs[x].keystone);
        if (other) {
          try { lifeTreeRespec(st, other, card); dupWash++; } catch { /* ถูกกัน */ }
        }
        if (cur) snap = { age: st.age, cur, y };
      };
      const onCard = (card, st) => {
        // การ์ดข้อมูล (ไม่มีตัวเลือก) ไม่ถูกตอบ = ไม่นับเป็นการ "ใช้"
        const cat = catOf[card.id];
        if (!st.tree || !card.choices?.length) return;
        if (!cat) { unc.add(st.age); return; }
        for (const id of Object.keys(st.tree.done)) if (defs[id].cat.includes(cat)) last[id] = st.age;
      };
      const b = Object.assign((...a) => withGate(random)(...a), { tree });
      const { state: st, age } = playLife(mixSeed(seed, i), content, b, onCard);
      res.push({ st, age, last, unc, washes, stuck, dupWash });
    }
    return res;
  };
  const base = run({}, false);
  const have = base.filter((r) => r.st.tree && Object.keys(r.st.tree.done).length);
  // 1) นิยามสนิม: โหนดที่ปลดแล้ว จางเมื่อไม่ถูกใช้ครบ years ปีนับจากครั้งล่าสุด/ตอนปลด · ตัววัดอิสระจากการ์ดที่เห็น
  // ไม่ตรงที่ยอมได้เฉพาะ: ตัววัดว่าจางแต่เอนจินว่าไม่จาง และอายุ "ใช้ล่าสุด" ของเอนจินตรงกับอายุที่มีการ์ดนอกทะเบียนถูกตอบ · ที่เหลือ (เอนจินจางทั้งที่ใช้เมื่อเร็ว ๆ นี้ · ใช้อายุที่ไม่มีการ์ดใดตอบ) = ผิด
  let nodes = 0, rusty = 0, bad = 0, explained = 0;
  for (const { st, age, last, unc } of have) {
    for (const id of Object.keys(st.tree.done)) {
      nodes++;
      const idle = age - Math.max(st.tree.done[id], last[id] ?? st.tree.done[id]);
      const want = idle >= R.years;
      const got = treeRusty(st, id, age, R);
      if (got) rusty++;
      if (want !== got) {
        if (want && !got && unc.has(st.tree.used?.[id])) explained++;
        else bad++;
      }
    }
  }
  console.log(`สนิม: ${have.length} ชีวิตที่ปลดอย่างน้อย 1 โหนด · ${nodes} โหนดตอนตาย · จาง ${rusty} (${f1((rusty / Math.max(1, nodes)) * 100)}%) · ไม่ตรงตัววัดอิสระ ${bad} (อธิบายได้ด้วยการ์ดนอกทะเบียน ${explained})`);
  if (!have.length) fails.push('สนิม: ไม่มีชีวิตที่ปลดโหนดเลย วัดไม่ได้');
  if (bad) fails.push(`สนิม: จาง/ไม่จางไม่ตรงตัววัดอิสระ ${bad} โหนด`);
  if (!rusty) fails.push('สนิม: ไม่มีโหนดจางเลยทั้งกลุ่ม (กลไกไม่ทำงาน หรือบอทใช้ทุกโหนดตลอด)');
  if (rusty === nodes) fails.push('สนิม: จางทุกโหนด (ไม่เคยถูก "ใช้" ได้เลย)');
  // ตัวควบคุม: ปิดสนิม → 0 โหนดจาง บนชีวิตชุดเดียวกัน (เทียบของจริงที่จางจริง)
  const off = run({ rust: false }, false);
  let rustyOff = 0;
  for (const { st, age } of off) if (st.tree) for (const id of Object.keys(st.tree.done)) if (treeRusty(st, id, age, R)) rustyOff++;
  console.log(`ตัวควบคุม (ปิดสนิม): โหนดจาง ${rustyOff} (ฐาน ${rusty})`);
  if (rustyOff) fails.push(`สนิม: ปิดสนิมแล้วยังมีโหนดจาง ${rustyOff}`);
  // 2) ล้างโหนด: ≤1 โหนด/ปี · 0 keystone · หลอดไม่ขยับในปีที่ล้าง · เซฟ→โหลดครบ · ฐานของฉายาครบ
  const wash = run({}, true);
  let w = 0, dup = 0, stuckN = 0, perAge = 0, ever = 0, everBad = 0, saveW = 0, saveBad = 0;
  for (const r of wash) {
    w += r.washes.length;
    dup += r.dupWash;
    stuckN += r.stuck.length;
    if (new Set(r.washes).size !== r.washes.length) perAge++;
    const t = r.st.tree;
    if (!t) continue;
    for (const id of Object.keys(t.gone ?? {})) {
      ever++;
      if (defs[id].keystone || !treeEver(r.st).includes(id)) everBad++;
    }
    if (t.gone) {
      saveW++;
      if (JSON.stringify(restore(snapshot({ st: r.st, af: null, card: null }, content), content).st.tree) !== JSON.stringify(t)) saveBad++;
    }
  }
  console.log(`ล้างโหนด: ${w} ครั้งใน ${wash.length} ชีวิต · ล้างซ้ำปีเดียวกันหลุด ${dup} · ปีเดียวกันซ้ำในบันทึก ${perAge} · หลอดขยับในปีที่ล้าง ${stuckN} · รายการเคยปลดผิด/keystone ${everBad}/${ever} · เซฟ→โหลด ${saveW - saveBad}/${saveW}`);
  if (!w) fails.push('ล้างโหนด: บอทล้างไม่ได้เลยสักครั้ง วัดไม่ได้');
  if (dup) fails.push(`ล้างโหนด: ล้างซ้ำปีเดียวกันได้ ${dup} ครั้ง (ต้อง 0)`);
  if (perAge) fails.push(`ล้างโหนด: ปีเดียวกันล้างมากกว่า 1 โหนด ${perAge} ชีวิต`);
  if (stuckN) fails.push(`ล้างโหนด: หลอดขยับในปีที่ล้าง ${stuckN} ครั้ง (ต้อง 0)`);
  if (everBad) fails.push(`ล้างโหนด: รายการเคยปลดผิด/ล้าง keystone ${everBad}`);
  if (saveBad) fails.push(`ล้างโหนด: เซฟ→โหลดสถานะล้างไม่ตรง ${saveBad}/${saveW}`);
}
// keystone ล้างไม่ได้ (โหนดสังเคราะห์ zk) · โหนดที่ยังไม่ปลดล้างไม่ได้
{
  const first = Object.keys(defs)[0];
  const zk = { ...defs[first], branch: 'zz', keystone: true, warn: 'x', cost: { health: -1 }, pre: [], stages: ['เด็ก'] };
  const st = newLife(mixSeed(seed, 1), { ...content, tree: { ...content.tree, nodes: { ...defs, zk } } });
  st.tree = { cur: null, done: { zk: 3 }, yrs: {}, cards: {}, hist: [] };
  let key = false, none = false;
  try { lifeTreeRespec(st, 'zk'); } catch { key = true; }
  try { lifeTreeRespec(st, first); } catch { none = true; }
  console.log(`ล้าง keystone ${key ? 'ถูกกัน' : 'หลุด'} · ล้างโหนดที่ยังไม่ปลด ${none ? 'ถูกกัน' : 'หลุด'}`);
  if (!key) fails.push('ล้างโหนด: ล้าง keystone ได้');
  if (!none) fails.push('ล้างโหนด: ล้างโหนดที่ยังไม่ปลดได้');
}
Object.assign(treeCtl, { cards: true, anyCat: false, cardsFree: false, passive: true, rust: true });

// สรุปเกณฑ์ต้นทุนที่เจ้าของรับ (ข้อ 36 41 49 57 58 + งบข้อ 42 · ใบ ft15) · ไม่ใช่ด่าน: พิมพ์ตัวเลขจากที่วัดข้างบนให้ส่งเจ้าของ · ข้อที่ยังไม่มีตัววัดบอกตรง ๆ
if (!(crit.zero && crit.p58 && crit.budget)) console.log('\nสรุปเกณฑ์ต้นทุน: ข้าม (บางด่านไม่ได้รันรอบนี้)');
else {
  const src = readFileSync(new URL('./bots.mjs', import.meta.url), 'utf8');
  const botLeft = ['HEALTH_FOCUS', 'botFocus', 'botFlows'].filter((k) => src.includes(k));
  const ids = new Set(T.gates ?? []);
  const gated = content.events.flatMap((e) => (e.choices ?? []).map((c) => c.gate)).filter((g) => g !== undefined).flat();
  const stray = [...new Set(gated.filter((g) => !ids.has(g)))];
  const z = crit.zero;
  const p = crit.p58;
  console.log('\n── สรุปเกณฑ์ต้นทุน (ส่งเจ้าของ) ──');
  console.log(`ข้อ 36 ทุ่มได้แค่โหนดที่ยังไม่ปลด: บอทสายสุขภาพเดิมเหลือ ${botLeft.length ? botLeft.join(',') : '0 ตัว'} · ด่าน 3b (ข้อ 335) ยังไม่วัดที่นี่ (ต้อง n≥1000 qwen)`);
  console.log(`ข้อ 41 ตัวเลือกติดประตู: ${gated.length} จุดอ้างโหนดประตู ${ids.size} ตัว · ชื่อที่ไม่ใช่โหนดประตูเหลือ ${stray.length ? stray.join(',') : '0'}`);
  console.log(`ข้อ 49 โหนดทั้งต้น ${z.total} (ตั้งต้น 40) · ปลดได้ 0 ครั้งในชีวิตบอท ${z.zero.length} (ที่เห็นแล้วปลดไม่ได้ ${z.zeroSeen.length})`);
  console.log('ข้อ 57 (ฐานะซ้อนข้อ 39 · ใฝ่รู้ชนะนิสัยอื่น · แก่แล้วช้า · สเกลอายุ ~75): ด่านนี้ไม่มีตัววัดรวม — ตัวเลขอยู่ที่ตารางเร่งปลดด้านบน ยังไม่ผูกเป็นเกณฑ์เดียว');
  console.log(`ข้อ 58 โหนดเดียวเอียงต่ำกว่าขั้น 5%: ${p.belowStep}/${p.lives} ชีวิต (เอียงสูงสุด ${(p.maxOne * 100).toFixed(1)} จุด · เพดานสำเร็จ ${p.maxP.toFixed(3)})`);
  console.log(`งบข้อ 42 ผลเบาถาวรรวม ${crit.budget.spent.toFixed(3)} / เพดาน ${crit.budget.cap}`);
  const cut = z.zero.filter((id) => !defs[id].hidden && !defs[id].keystone);
  console.log(`ช่อง 24–35 เสนอตัด: ปลดได้ 0 ครั้งและไม่ใช่โหนดซ่อน/keystone ${cut.length} โหนด${cut.length ? ' → ' + cut.join(' ') : ''} (ผูกกับเลขช่องในร่างไม่ได้จากข้อมูล — ให้เจ้าของเทียบกับร่าง)`);
}

console.log(fails.length ? `\nไม่ผ่าน ${fails.length} ข้อ\n${fails.map((f) => `  ✗ ${f}`).join('\n')}` : '\nผ่านทั้งหมด');
process.exitCode = fails.length ? 1 : 0;
