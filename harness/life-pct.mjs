// ตาราง percentile ของคะแนนชีวิต (ใบ 84 · B24): บอทเล่นตระกูลหลายรุ่น แยกกลุ่มฐานะเกิด × ช่วงปีเกิด เก็บจุดตัด p0–p100 ต่อด้าน + คะแนนรวม
// รันสั่งแยก ไม่ผูก build (แบบ career-sim) — เกมอ่านไฟล์ผล data/life-pct.json อย่างเดียว
// ใช้: node harness/life-pct.mjs [--n <ตระกูลต่อบอท>] [--gens 3] [--seed 1] [--min 100] [--out <ไฟล์>]
//      node harness/life-pct.mjs --check [--n …] [--seed 2] [--out <ไฟล์ตาราง>]  เล่นชุดใหม่เทียบตารางเดิม ไม่เขียนไฟล์
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { playLife, playAfterlife, nextLife, legacyUnits, mixSeed, CLASSES } from '../src/engine/index.mjs';
import { LIFE_SCORE, lifeScore, lifePercent, lifeTotal, lifeRow } from '../src/engine/results.mjs';
import { setAfterlifeHold } from '../src/engine/dlc.mjs';
import { loadContent, lifePctStale } from '../src/node/load.mjs';
import { BOTS } from './bots.mjs';
setAfterlifeHold(false);

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : def;
};
const checking = args.includes('--check');
const num = (name, def, least) => {
  const v = Number(opt(name, def));
  if (!Number.isInteger(v) || v < least) throw new Error(`--${name} ต้องเป็นจำนวนเต็มตั้งแต่ ${least}`);
  return v;
};
const n = num('n', 600, 1);
const gens = num('gens', 3, 1);
const seed = num('seed', checking ? 2 : 1, 0);
const min = num('min', 100, 1);
const file = opt('out') ? resolve(opt('out')) : fileURLToPath(new URL('../data/life-pct.json', import.meta.url));
const content = loadContent();
const DIMS = Object.keys(LIFE_SCORE.weights);
const FIRST = content.era.births.from;
const LAST = FIRST + content.era.births.w.length - 1;
const SPAN = 10;
// เกณฑ์การกระจายรวมทุกแถว (decisions 724) · ชุดตรวจเล็กแกว่งเกินเกณฑ์เองได้ ตัดสินจากชุดเต็มเท่านั้น
const KS_MAX = 0.03;

// บอทแทบไม่เลือกกลับมาเป็นลูกหลาน — ครึ่งตระกูลบังคับทาง child ไม่งั้นแถวยุคอนาคตว่าง
const viaChild = (bot) => Object.assign((card, rng, h) => (h.pending?.path && !card.locked?.[0] ? 0 : bot(card, rng, h)), bot);

function play() {
  const rows = [];
  Object.entries(BOTS).forEach(([bot, pick], b) => {
    const child = viaChild(pick);
    for (let i = 0; i < n; i++) {
      const p = i % 2 ? child : pick;
      let st;
      for (let g = 0; g < gens; g++) {
        st = playLife(st ? st.seed : mixSeed(seed + b * 1_000_003, i), content, p, null, st).state;
        const units = legacyUnits(st, 1);
        const af = playAfterlife(st, p);
        const raw = lifeScore(st, af.thaiVerdict, units);
        if (!raw || !DIMS.every((k) => Number.isFinite(raw[k]))) throw new Error(`${bot} ตระกูล ${i} รุ่น ${g + 1}: คะแนนไม่ครบ ${JSON.stringify(raw)}`);
        rows.push({ bot, birthYear: st.birthYear, cls: st.standing[0].cls, path: af.path, raw });
        st = nextLife(af);
      }
    }
  });
  return rows;
}

const round = (v) => Math.round(v * 1e4) / 1e4;
// จุดตัด 101 จุด เฉลี่ยระหว่างสองค่าข้างเคียง
function cutsOf(values) {
  const s = [...values].sort((a, b) => a - b);
  return Array.from({ length: 101 }, (_, p) => {
    const at = (p / 100) * (s.length - 1);
    const lo = Math.floor(at);
    const hi = Math.ceil(at);
    return round(s[lo] + (s[hi] - s[lo]) * (at - lo));
  });
}

// ช่วงละ 10 ปี · ปีเกิดสุดท้ายในข้อมูลแยกเป็นแถวยุคอนาคต (แกนตัดปีเกิดทายาทไว้ที่ปีนี้ ทั้งชีวิตจึงเดินในปีอนาคต)
// แถวที่ชีวิตไม่ถึง min รวมกับแถวก่อนหน้า (แถวแรกรวมกับแถวถัดไป)
function bandsOf(lives) {
  const bands = [];
  for (let from = FIRST; from < LAST; from += SPAN) bands.push({ from, to: Math.min(from + SPAN - 1, LAST - 1), future: false });
  bands.push({ from: LAST, to: LAST, future: true });
  for (const b of bands) b.lives = lives.filter((r) => r.birthYear >= b.from && (b.future || r.birthYear <= b.to));
  while (bands.length > 1) {
    const i = bands.findLastIndex((b) => b.lives.length < min);
    if (i < 0) break;
    const a = Math.max(0, i - 1);
    const [x, y] = [bands[a], bands[a + 1]];
    bands.splice(a, 2, { from: x.from, to: y.to, future: x.future || y.future, lives: [...x.lives, ...y.lives] });
  }
  return bands;
}

const groupOf = (cls) => LIFE_SCORE.groups.find((top) => cls <= top);
// แต่ละกลุ่มรวมช่วงปีของตัวเอง — กลุ่มที่คนน้อยได้แถวกว้างกว่าโดยไม่ดึงกลุ่มอื่นไปด้วย
const build = (lives) => LIFE_SCORE.groups.map((cls) => ({ cls, rows: rowsOf(lives.filter((r) => groupOf(r.cls) === cls)) }));

function rowsOf(lives) {
  return bandsOf(lives).map(({ lives: ls, ...band }) => {
    const cuts = Object.fromEntries(DIMS.map((k) => [k, cutsOf(ls.map((r) => r.raw[k]))]));
    // คะแนนรวมคิดจากจุดตัดที่ปัดแล้ว = ค่าเดียวกับที่เกมคิดจากไฟล์
    return { ...band, n: ls.length, cuts: { ...cuts, total: cutsOf(ls.map((r) => lifeTotal(cuts, r.raw))) } };
  });
}

const median = (v) => {
  const s = [...v].sort((a, b) => a - b);
  return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : NaN;
};
const ranks = (v) => {
  const ix = v.map((_, i) => i).sort((a, b) => v[a] - v[b]);
  const out = [];
  for (let i = 0; i < ix.length; ) {
    let j = i;
    while (j + 1 < ix.length && v[ix[j + 1]] === v[ix[i]]) j++;
    for (let k = i; k <= j; k++) out[ix[k]] = (i + j) / 2;
    i = j + 1;
  }
  return out;
};
const spearman = (a, b) => {
  const [x, y] = [ranks(a), ranks(b)];
  const m = (x.length - 1) / 2;
  let xy = 0, xx = 0, yy = 0;
  x.forEach((q, i) => {
    xy += (q - m) * (y[i] - m);
    xx += (q - m) ** 2;
    yy += (y[i] - m) ** 2;
  });
  return xy / Math.sqrt(xx * yy);
};
const ksUniform = (v) => [...v].sort((a, b) => a - b).reduce((d, q, i) => Math.max(d, Math.abs(q / 100 - i / v.length), Math.abs(q / 100 - (i + 1) / v.length)), 0);
const deciles = (v) => {
  const h = Array(10).fill(0);
  for (const q of v) h[Math.min(9, Math.floor(q / 10))]++;
  return h.map((c) => `${((100 * c) / v.length).toFixed(1)}%`).join(' ');
};
const groupName = (cls) => {
  const i = LIFE_SCORE.groups.indexOf(cls);
  return `${CLASSES[i ? LIFE_SCORE.groups[i - 1] + 1 : 0]}–${CLASSES[cls]}`;
};
const span = (r) => `${r.from}–${r.to}${r.future ? ' (รวมยุคอนาคต)' : ''}`;

const t0 = Date.now();
const secs = () => ((Date.now() - t0) / 1000).toFixed(0);
if (checking) {
  const table = JSON.parse(readFileSync(file, 'utf8'));
  if (lifePctStale(table)) throw new Error(`ตารางสูตรรุ่น ${table.scoreVersion} โค้ดรุ่น ${LIFE_SCORE.version} หรือน้ำหนักไม่ตรงกัน — สร้างตารางใหม่ก่อน`);
  if (table.seed === seed) throw new Error(`seed ${seed} ซ้ำกับชุดที่สร้างตาราง วัดไม่ได้`);
  const lives = play();
  const pct = lives.map((r) => lifePercent(table, r.birthYear, r.cls, r.raw));
  const of = (f) => pct.filter((_, i) => f(lives[i]));
  console.log(`ชุดตรวจ ${lives.length} ชีวิต seed ${seed} · ตาราง ${table.lives} ชีวิต seed ${table.seed} · ${secs()} วิ`);
  const ks = ksUniform(pct);
  const even = ks < KS_MAX;
  console.log(`การกระจาย KS D ${ks.toFixed(3)} · เกณฑ์ < ${KS_MAX} ${even ? 'ผ่าน' : 'ไม่ผ่าน'} · 10 ช่อง ${deciles(pct)}`);
  if (!even) process.exitCode = 1;
  for (const g of table.groups) for (const row of g.rows) {
    const v = of((r) => lifeRow(table, r.birthYear, r.cls) === row);
    if (v.length) console.log(`  ${groupName(g.cls)} เกิด ${span(row)} · ${v.length} ชีวิต · D ${ksUniform(v).toFixed(3)} · มัธยฐาน ${median(v).toFixed(0)}`);
  }
  for (const bot of Object.keys(BOTS)) console.log(`  บอท${bot} มัธยฐาน ${median(of((r) => r.bot === bot)).toFixed(0)}`);
  const cls = lives.map((r) => r.cls);
  console.log(`ฐานะเกิด rho คะแนนรวม ${spearman(cls, pct).toFixed(2)} · ${DIMS.map((k) => `${k} ${spearman(cls, lives.map((r) => r.raw[k])).toFixed(2)}`).join(' · ')}`);
  const byCls = CLASSES.map((c, i) => [c, of((r) => r.cls === i)]);
  console.log(`  มัธยฐานตามฐานะ ${byCls.map(([c, v]) => `${c} ${v.length ? median(v).toFixed(0) : '-'} (${v.length})`).join(' · ')}`);
} else {
  const lives = play();
  let sha = 'unknown';
  try {
    sha = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: new URL('..', import.meta.url) }).toString().trim();
  } catch {}
  const groups = build(lives);
  const result = {
    assumption: true,
    note: 'ผลจำลองจากบอทของเกม ไม่ใช่สถิติจริง — จุดตัด p0–p100 ของแต่ละด้าน แยกกลุ่มฐานะเกิด (cls = ดัชนีฐานะสูงสุดของกลุ่ม) และช่วงปีเกิด · น้ำหนักเป็นค่าตั้งของเกม · สร้างด้วย npm run percentile',
    sha,
    seed,
    perBot: n,
    gens,
    bots: Object.keys(BOTS),
    lives: lives.length,
    scoreVersion: LIFE_SCORE.version,
    weights: LIFE_SCORE.weights,
    groups,
  };
  // จุดตัดชุดละบรรทัด — แยกบรรทัดละเลขไฟล์ยาวหลายพันบรรทัด
  const text = JSON.stringify(result, null, 1).replace(/\[\s+(-?\d[^\]]*?)\s+\]/g, (_, v) => `[${v.replace(/\s+/g, ' ')}]`);
  writeFileSync(file, `${text}\n`);
  console.log(`ชีวิต ${lives.length} · ไปทางลูกหลาน ${lives.filter((r) => r.path === 'child').length} · sha ${sha} · ${secs()} วิ → ${file}`);
  for (const g of groups) for (const r of g.rows) console.log(`  ${groupName(g.cls)} เกิด ${span(r)} · ${r.n} ชีวิต`);
}
