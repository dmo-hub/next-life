// ด่านเงินรุ่น 2 ขึ้นไป (world-drift ใบ 219): finance.mjs เล่นชีวิตเดียว ⇒ มองไม่เห็นว่ามรดก/ปรโลกดันเงินรุ่นหลังไปทางไหน
// เล่นตระกูลละ GENS รุ่นต่อกันผ่านฟังก์ชันชุดเดียวกับหน้าเว็บ แล้วนับกรอบเดิมของเจ้าของ (B08b) แยกรุ่น 1 กับรุ่น 2+
// ด่าน (ตก = exit 1): ตายพร้อมหนี้ 15–30% · ล้มละลายอย่างน้อยครั้งหนึ่ง 3–8% ของรุ่น 2+ (รวมรุ่นที่ 2..GENS)
// รุ่น 1 พิมพ์ไว้ดูเฉย ๆ ไม่นับตก: ด่าน finance คุมชีวิตรุ่นแรกอยู่แล้ว
// ตัวควบคุม: ทำมรดกพองด้วยค่าเดียว (CTL_UNITS = ทายาทรุ่น 2+ ทุกคนได้มรดกเท่านี้) แล้วรุ่น 2+ ต้องหลุดกรอบ
//   — ไม่หลุด = ตัววัดมองไม่เห็นมรดก · รุ่น 1 ต้องไม่ขยับ
// ปรับค่าใน LEGACY/FATE ไม่พอ: บอทสุ่มมีลูกน้อย ทายาทได้มรดกจริงราว 3% จึงต้องใส่มรดกให้ทายาทตรง ๆ
// ค่าฐานก่อนมีเหตุแต่งยืมปีวิกฤต (ใบ 220) พิมพ์เป็นบรรทัด "ฐาน" ให้จดลงใบ · เกณฑ์เปลี่ยนจากกรอบเดิมต้องยื่นเจ้าของก่อน ไม่แก้ที่นี่
import { newLife, playLife, playAfterlife, nextLife, mixSeed, openChoices } from '../src/engine/index.mjs';
import { loadContent } from '../src/node/load.mjs';
import { BOTS } from './bots.mjs';

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? Number(args[i + 1]) : def;
};
const n = opt('n', 1000);
const gens = opt('gens', 3);
const seed = opt('seed', 1);
const content = loadContent();
// หน่วยมรดก = เท่าของรายได้ครัวเรือนทั้งปี (legacyUnits)
const CTL_UNITS = 10;
const DEBT_BAND = [15, 30];
const BANKRUPT_BAND = [3, 8];
const inBand = (v, [lo, hi]) => v >= lo && v <= hi;
const f = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : '-');

const randomBot = (card, rng) => {
  const open = openChoices(card);
  return open[rng.int(0, open.length - 1)];
};

// ทุกรุ่นเล่นด้วยบอทเดียวกัน · ตายแล้วทายาทเกิดต่อผ่าน playAfterlife → nextLife เหมือนหน้าเว็บ
function run(count, bot = randomBot, heirUnits = null) {
  const byGen = Array.from({ length: gens }, () => ({ lives: 0, neg: 0, bk: 0 }));
  for (let i = 0; i < count; i++) {
    let st = newLife(mixSeed(seed, i), content);
    for (let g = 0; g < gens; g++) {
      if (g && heirUnits !== null) st.legacy = { age: 0, from: 'พ่อ', ...st.legacy, units: heirUnits, debt: false };
      const { state } = playLife(st.seed, content, bot, undefined, st);
      const row = byGen[g];
      row.lives++;
      if (state.estate.money < 0) row.neg++;
      if (state.bankruptcies > 0) row.bk++;
      if (g < gens - 1) st = nextLife(playAfterlife(state, bot));
    }
  }
  return byGen;
}
const later = (byGen) => byGen.slice(1).reduce((a, r) => ({ lives: a.lives + r.lives, neg: a.neg + r.neg, bk: a.bk + r.bk }), { lives: 0, neg: 0, bk: 0 });
const pct = (r, k) => (r.lives ? (r[k] / r.lives) * 100 : NaN);

const fails = [];
const report = (label, r, judged = true) => {
  const neg = pct(r, 'neg'), bk = pct(r, 'bk');
  const okN = inBand(neg, DEBT_BAND), okB = inBand(bk, BANKRUPT_BAND);
  const mark = (ok) => (judged ? (ok ? 'ผ่าน' : 'ตก') : ok ? 'ในกรอบ (ไม่นับ)' : 'นอกกรอบ (ไม่นับ)');
  console.log(`${label.padEnd(10)} ชีวิต ${String(r.lives).padStart(6)} · ตายพร้อมหนี้ ${f(neg)}% (กรอบ ${DEBT_BAND.join('–')}%) ${mark(okN)} · ล้มละลาย ${f(bk)}% (กรอบ ${BANKRUPT_BAND.join('–')}%) ${mark(okB)}`);
  return okN && okB;
};

console.log(`ด่านเงินรุ่นหลัง n=${n} ตระกูล · ${gens} รุ่น · seed ${seed} · บอทสุ่ม\n`);
const real = run(n);
real.forEach((r, g) => console.log(`  รุ่น ${g + 1}: ตายพร้อมหนี้ ${f(pct(r, 'neg'))}% · ล้มละลาย ${f(pct(r, 'bk'))}% (ชีวิต ${r.lives})`));
console.log();
report('รุ่น 1', real[0], false);
const laterReal = later(real);
const g2ok = report(`รุ่น 2–${gens}`, laterReal);
if (!g2ok) fails.push(`รุ่น 2–${gens} หลุดกรอบเดิม`);
console.log(`ฐานก่อนเหตุแต่งยืมปีวิกฤต (ใบ 220): รุ่น 1 ${f(pct(real[0], 'neg'))}%/${f(pct(real[0], 'bk'))}% · รุ่น 2+ ${f(pct(laterReal, 'neg'))}%/${f(pct(laterReal, 'bk'))}% (ตายพร้อมหนี้/ล้มละลาย)`);

// บอทอื่นพิมพ์เทียบ ไม่ตัดสิน (กรอบของเจ้าของวัดกับบอทสุ่ม)
for (const [name, bot] of Object.entries(BOTS)) {
  const r = run(Math.min(n, 200), bot);
  const l = later(r);
  console.log(`  บอท${name}: รุ่น 1 ${f(pct(r[0], 'neg'))}%/${f(pct(r[0], 'bk'))}% · รุ่น 2+ ${f(pct(l, 'neg'))}%/${f(pct(l, 'bk'))}%`);
}

// ตัวควบคุม: มรดกพอง 1 ค่า · ผลต่างใหญ่ จึงใช้ n เล็กพอ และเทียบรุ่น 1 กับฐานที่ n เดียวกัน
const ctlN = Math.min(n, 300);
const ctl = run(ctlN, randomBot, CTL_UNITS);
const g1c = pct(ctl[0], 'neg'), g1r = pct(run(ctlN)[0], 'neg');
console.log(`\nตัวควบคุม มรดกพอง (ทายาทรุ่น 2+ ได้คนละ ${CTL_UNITS} หน่วย · n=${ctlN}):`);
const ctlOk = report(`รุ่น 2–${gens}`, later(ctl));
console.log(`  รุ่น 1 ไม่ขยับ: ${f(g1r)}% → ${f(g1c)}%`);
if (ctlOk) fails.push('ตัวควบคุม: มรดกพองแล้วรุ่นหลังยังอยู่ในกรอบ — ด่านมองไม่เห็นมรดก');
if (g1c !== g1r) fails.push('ตัวควบคุม: รุ่น 1 ขยับทั้งที่มรดกไม่เข้ารุ่น 1 — ตัวควบคุมรั่วเกินที่ตั้งใจ');

const a = JSON.stringify(run(60)), b = JSON.stringify(run(60));
console.log(`\nรันซ้ำ seed เดิม 60 ตระกูล: ${a === b ? 'ผลเดิมทุกหลัก ผ่าน' : 'ผลต่าง ตก'}`);
if (a !== b) fails.push('รันซ้ำผลต่าง');

if (fails.length) {
  console.log(`\nตก ${fails.length} ข้อ`);
  for (const x of fails) console.log(`  ✗ ${x}`);
  process.exit(1);
}
console.log('\nผ่านทุกข้อ');
