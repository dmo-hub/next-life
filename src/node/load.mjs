// โหลด content/*.yaml + data/*.json เป็นก้อนเดียวที่แกนเกมใช้ — build กับ harness เรียกตัวเดียวกัน ข้อมูลจึงไม่แตกเป็นสองชุด
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { parse } from 'yaml';
import { brassLx, e0FromLx, stdFor, MAX_AGE } from '../engine/era.mjs';
import { normCdf, DEFAULT_RELIGION } from '../engine/birth.mjs';
import { CLASSES, STAT_KEYS } from '../engine/life.mjs';
import { KID_PATH } from '../engine/family.mjs';
import { lintDocs, formatProblem } from './lint/index.mjs';
import { checkResultChoices, RESULT_FILE } from './lint/results.mjs';
import { MERIT_CATS } from './lint/vocab.mjs';
import { checkMeritTable } from '../engine/merit.mjs';
import { DEBTS } from '../engine/finance.mjs';
import { PLACEHOLDERS, MAX_LEN, ID_RE } from './lint/vocab.mjs';
import { isObj, isMoney } from './lint/util.mjs';
import { NEAR_HINT_LEVELS } from '../engine/court.mjs';
import { checkNature } from './lint/nature.mjs';
import { checkCraft } from './lint/craft.mjs';
import { checkTree, checkTreePace } from './lint/tree.mjs';
import { lintIsekai, formatIsekaiProblem } from './lint/isekai.mjs';
import { useIsekaiCards, ISEKAI_SKILLS } from '../engine/isekai.mjs';
import { LIFE_SCORE } from '../engine/results.mjs';
import { TITLES, FAMILY_GOALS } from '../engine/titles.mjs';
import { setDlcDefault, setDlcFrozen, DLC_LOCKED } from '../engine/dlc.mjs';

// ตัวเลือกเดียวของด่านทุกตัว: ค่าเริ่ม = ปลด DLC หมด (ผลเดิมไม่ขยับ) · NL_DLC=locked = ล็อกหมดและไม่ปลดเอง · NL_DLC=progress = เริ่มล็อกหมดแล้วปลดตามเงื่อนไขจริงแบบผู้เล่น
// อยู่ที่ตัวโหลดเพราะ harness ทุกตัวโหลดเนื้อหาผ่านที่นี่ · เบราว์เซอร์ตั้งจากสมุดระดับเครื่องแทน (app.mjs)
if (process.env.NL_DLC === 'locked' || process.env.NL_DLC === 'progress') setDlcDefault(DLC_LOCKED);
if (process.env.NL_DLC === 'locked') setDlcFrozen(true);

const root = new URL('../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const json = (p) => JSON.parse(read(p));
const SEXES = ['ชาย', 'หญิง'];

// ค่ารายฐานะเรียงตาม CLASSES ของแกน — จำนวนต้องตรงกับจำนวนฐานะ ไม่งั้นฐานะท้าย ๆ ได้ undefined เงียบ
function classList(xs, what, n) {
  if (n !== CLASSES.length) throw new Error(`เส้นแบ่งฐานะให้ ${n} ระดับ แต่แกนมี ${CLASSES.length} ชื่อ`);
  if (!Array.isArray(xs) || xs.length !== n || !xs.every((x) => x > 0)) throw new Error(`${what} ต้องเป็นเลขบวก ${n} ค่า`);
  return xs;
}
const r = (v, d) => Number(v.toFixed(d));

// ที่มาของชุดข้อมูลให้ UI ทำป้าย 📎/🎲 (B140) — นับเฉพาะแถวที่มี source และไม่ใช่ assumption
// ชื่อแหล่งอ่านจาก host ของ URL · host ที่ยังไม่มีชื่อให้หยุด build ไม่งั้นป้ายขึ้นแหล่งว่างเงียบ
const SOURCE_HOSTS = { 'api.worldbank.org': 'World Bank', 'www.nso.go.th': 'สสช.', 'openjicareport.jica.go.jp': 'JICA' };
function sourceOf(rows, y) {
  const real = rows.filter((x) => x.source && !x.assumption);
  if (!real.length) throw new Error('ชุดข้อมูลไม่มีแถวที่มี source');
  const by = [...new Set(real.map((x) => {
    const host = new URL(x.source).host;
    if (!SOURCE_HOSTS[host]) throw new Error(`ยังไม่ได้ตั้งชื่อแหล่ง ${host} ใน SOURCE_HOSTS`);
    return SOURCE_HOSTS[host];
  }))];
  const ys = y === undefined ? real.map((x) => x.y) : [y];
  return { by, from: Math.min(...ys), to: Math.max(...ys) };
}

// แปลงเป็นรูปที่แกนเกมอ่าน: at_age → age (เหตุการณ์หลักไมล์) · label → text · cost → เงินจ่ายออก
// ฟิลด์ที่แกนยังไม่อ่านคงไว้ครบ ใบถัดไปใช้ต่อได้โดยไม่ต้องแก้ loader
function normalize(e) {
  const choices = e.choices.map(({ label, cost, ...c }) => {
    const effects = cost ? { ...c.effects, money: { ...cost, amount: -cost.amount } } : c.effects;
    return { ...c, text: c.text ?? label, ...(effects && { effects }) };
  });
  return { ...e, ...(e.at_age !== undefined && { age: e.at_age }), choices };
}

const resultChoiceDoc = (events, p = RESULT_FILE) => checkResultChoices(parse(read(p)), new Set(events.map((e) => e?.id)), p);

// ชุดตัวเลือกบนการ์ดผล: sets ตามหมวด · cards ทับตามรหัสการ์ดต้นทาง
export function loadResultChoices(events, p = RESULT_FILE) {
  const { problems, data } = resultChoiceDoc(events, p);
  if (problems.length) throw new Error(`${p} ไม่ผ่าน ${problems.length} ข้อ\n${problems.map(formatProblem).join('\n')}`);
  for (const variants of [...Object.values(data.sets), ...Object.values(data.cards)]) for (const v of variants) v.choices = normalize(v).choices;
  return data;
}

export function loadEvents(dir = 'content/') {
  const docs = readdirSync(new URL(dir, root))
    .filter((n) => n.endsWith('.yaml'))
    .sort()
    .map((f) => ({ file: `${dir}${f}`, doc: parse(read(`${dir}${f}`)) }));
  const table = checkMeritTable(MERIT_CATS);
  if (table.length) throw new Error(`ตารางบุญบาปไม่ผ่านด่าน ${table.length} ข้อ\n${table.join('\n')}`);
  // ชุดตัวเลือกการ์ดผลผ่านกติกาการ์ดพร้อมเนื้อหาจริง — ธง/นัดข้ามกันได้ · ไม่ถูกคืนเป็นการ์ด
  const sets = dir === 'content/' ? resultChoiceDoc(docs.flatMap(({ doc }) => doc?.events ?? [])) : { problems: [], docs: [] };
  const problems = [...lintDocs([...docs, ...sets.docs]), ...sets.problems];
  if (problems.length) throw new Error(`เนื้อหาไม่ผ่านด่าน ${problems.length} ข้อ\n${problems.map(formatProblem).join('\n')}`);
  return docs.flatMap(({ doc }) => doc.events.map(normalize));
}

// แถวต้องเรียงปีติดกันไม่มีรู ไม่งั้นการเปิดดูด้วย index ปีผิดเงียบ
function series(rows) {
  rows.forEach((row, i) => {
    if (row.y !== rows[0].y + i) throw new Error(`ปีไม่ต่อเนื่องที่ ${row.y}`);
    // ค่าหายแล้วปล่อยผ่าน = bisection เทียบกับ undefined แล้วได้ fit มั่วเงียบ ๆ
    if (typeof row.v !== 'number' || !Number.isFinite(row.v)) throw new Error(`ค่า v ไม่ใช่ตัวเลขที่ปี ${row.y}`);
  });
  return { from: rows[0].y, v: rows.map((x) => x.v) };
}

// ตารางมาตรฐานรายอายุ 0..MAX_AGE จาก nqx กลุ่มอายุ (hazard คงที่ในกลุ่ม) + หาง Gompertz หลัง 85
function standardLx({ nqx, m85 }, slope) {
  const lx = [1];
  for (let g = 0; g < nqx.length; g++) {
    const start = nqx[g].age;
    const end = g + 1 < nqx.length ? nqx[g + 1].age : 85;
    const mu = -Math.log(1 - nqx[g].v) / (end - start);
    for (let x = start; x < end; x++) lx[x + 1] = lx[x] * Math.exp(-mu);
  }
  // หา hazard เริ่มที่อายุ 85 ให้อายุคาดที่ 85 = 1/m85 (ความหมายของ nMx กลุ่มเปิด)
  const tail = (c) => {
    const out = [1];
    for (let x = 85; x < MAX_AGE; x++) out.push(out.at(-1) * Math.exp(-c * Math.exp(slope * (x - 85))));
    return out;
  };
  const e85 = (t) => t.slice(0, -1).reduce((s, l, i) => s + (l + t[i + 1]) / 2, 0);
  let lo = 1e-4, hi = 2;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (e85(tail(mid)) > 1 / m85.v) lo = mid;
    else hi = mid;
  }
  const t = tail(lo);
  for (let x = 86; x <= MAX_AGE; x++) lx[x] = lx[85] * t[x - 85];
  lx[MAX_AGE] = 0;
  return lx;
}

// alpha ตรึงอัตราตายทารก แล้วหา beta ให้ e0 ตรง (e0 ลดลงเมื่อ beta เพิ่ม)
function fit(stdLx, e0, imr) {
  const logit = (l) => 0.5 * Math.log((1 - l) / l);
  const y1 = logit(1 - imr / 1000);
  const ys1 = logit(stdLx[1]);
  const e0At = (b) => e0FromLx(brassLx(stdLx, y1 - b * ys1, b));
  let lo = 0.05, hi = 4;
  if (e0At(lo) < e0 || e0At(hi) > e0) throw new Error(`fit ไม่ได้: e0 ${e0} IMR ${imr}`);
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (e0At(mid) > e0) lo = mid;
    else hi = mid;
  }
  return { a: y1 - lo * ys1, b: lo };
}

const points = (rows) => rows.map((x) => [x.y, x.v]);

function normInv(p) {
  let lo = -10, hi = 10;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (normCdf(mid) < p) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

const SES_KEYS = ['all', 'bkk', 'central', 'north', 'northeast', 'south'];
export function loadBirth() {
  const b = json('data/birthplace.json');
  const rows = b.household_income.rows;
  rows.forEach((row, i) => {
    if (i && row.y <= rows[i - 1].y) throw new Error(`รายได้รายภาคต้องเรียงปีไม่ซ้ำ (${row.y})`);
    for (const k of SES_KEYS) if (!(row[k] > 0)) throw new Error(`รายได้ ${k} ปี ${row.y} ไม่ใช่ตัวเลขบวก`);
  });
  for (const r of b.population.regions) if (!SES_KEYS.includes(r.ses) || r.ses === 'all') throw new Error(`ภาค ${r.name} อ้าง ses ไม่รู้จัก: ${r.ses}`);
  // ความกว้างของ lognormal ที่ทำให้ส่วนแบ่ง 5 กลุ่มใกล้ข้อมูลที่สุด
  const shares = b.income_share.q.map((x) => x.v / 100);
  if (Math.abs(shares.reduce((s, x) => s + x, 0) - 1) > 0.01) throw new Error('ส่วนแบ่ง 5 กลุ่มรวมไม่ใกล้ 100%');
  const qz = [-Infinity, ...[0.2, 0.4, 0.6, 0.8].map(normInv), Infinity];
  const sse = (sg) => shares.reduce((s, v, k) => s + (normCdf(qz[k + 1] - sg) - normCdf(qz[k] - sg) - v) ** 2, 0);
  let lo = 0.05, hi = 3;
  for (let i = 0; i < 100; i++) {
    const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3;
    if (sse(m1) < sse(m2)) hi = m2;
    else lo = m1;
  }
  const sigma = r((lo + hi) / 2, 6);
  const rules = b.rules;
  return {
    regions: b.population.regions.map(({ name, ses, v, provinces }) => ({ name, ses, w: v, provinces: provinces.map((p) => ({ name: p.name, w: p.v })) })),
    income: rows.map((row) => Object.fromEntries([['y', row.y], ...SES_KEYS.map((k) => [k, row[k]])])),
    sigma,
    cutZ: rules.classes.cuts.map((c) => r(normInv(c), 6)),
    backcastGrowth: rules.before_2524.growth,
    saveRate: rules.save_rate.v,
    startMoney: classList(rules.start_money.by_class, 'เงินติดตัว', rules.classes.cuts.length + 1),
    // ตัดช่องบอกที่มาออก เหลือแต่น้ำหนัก — pickReligion ถือว่าทุกคีย์ของแถวคือชื่อศาสนา
    religion: {
      default: DEFAULT_RELIGION,
      provinces: Object.fromEntries(Object.entries(b.religion.provinces).map(([p, { source, assumption, note, ...weights }]) => [p, weights])),
    },
  };
}

// ชุดการเงินในรูปที่แกนเกมอ่าน (B08) · real = ชุดที่ปีสุดท้ายเป็นข้อมูลจริง ใช้กำหนดช่วงปีต้นแบบอนาคต
export function loadFinance() {
  const f = json('data/finance.json');
  const rules = f.rules;
  const set = series([f.set_close.base, ...f.set_close.rows]);
  const div = series(f.set_dividend.rows);
  if (div.from !== set.from + 1 || div.v.length !== set.v.length - 1) throw new Error('ปีปันผลไม่ตรงกับปีดัชนีหุ้น');
  const occupations = f.occupations.list.map(({ id, name, edu, wage, birth }) => ({ id, name, edu, wage: wage.v, birth: birth !== false }));
  // อาชีพตามขั้นยศ (birth: false) อยู่ท้ายรายการ น้ำหนักเกิด 0 — คิดน้ำหนักจากอาชีพที่เกิดได้เท่านั้น
  // ไม่งั้นอันดับค่าจ้างกับ top ขยับ ชีวิตที่ไม่เคยเข้าสายยศจะสุ่มอาชีพตอนเกิดได้ไม่เท่าเดิม
  const born = occupations.filter((o) => o.birth);
  if (occupations.slice(0, born.length).some((o) => !o.birth)) throw new Error('อาชีพ birth: false ต้องอยู่ท้าย occupations.list');
  // อาชีพเรียงตามค่าจ้าง ฐานะสูงเล็งอาชีพค่าจ้างสูง · พื้น floor ให้ทุกอาชีพเกิดได้ทุกฐานะ
  const { spread, floor } = rules.occupation_by_class;
  const byWage = born.map((o, i) => i).sort((a, b) => born[a].wage - born[b].wage);
  const rank = byWage.reduce((m, oi, r) => ((m[oi] = r), m), []);
  const top = born.length - 1;
  const occByClass = {};
  CLASSES.forEach((cls, d) => {
    const aim = (d * top) / (CLASSES.length - 1);
    const w = born.map((o, i) => Math.exp(-((rank[i] - aim) ** 2) / (2 * spread ** 2)) + floor);
    const sum = w.reduce((s, x) => s + x, 0);
    occByClass[cls] = [...w.map((x) => x / sum), ...Array(occupations.length - born.length).fill(0)];
  });
  const era = {
    deposit: series(f.deposit.rows),
    lending: series(f.lending.rows),
    fx: series(f.fx.rows),
    gold: series(f.gold_usd.rows),
    setClose: set,
    setDiv: div,
    house: series(f.house_bkk.rows),
    housePremium: rules.house_before_bis.premium,
    minWage: series(f.min_wage_bkk.rows),
    refYear: f.occupations.ref_year.y,
    daysPerMonth: rules.days_per_month.v,
    occupations,
    occByClass,
  };
  const real = [era.deposit, era.lending, era.fx, era.gold, era.setClose, era.house];
  return { era, real, sampleFrom: rules.future.sampleFrom, futureFrom: rules.future.futureFrom };
}

// ค่าเลขที่หายจะกลายเป็น NaN ในเงินทุกปีหลังกู้ — ตรวจครบทุกชนิดที่แกนรู้จักตั้งแต่โหลด
export function loadDebt() {
  const d = json('data/debt.json');
  const num = (v, what) => {
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) throw new Error(`data/debt.json ${what} ต้องเป็นตัวเลข ≥ 0 ได้ ${v}`);
    return v;
  };
  const kinds = {};
  for (const { id } of DEBTS) {
    const k = d.kinds[id];
    if (!k) throw new Error(`data/debt.json ไม่มีหนี้ชนิด ${id}`);
    const rate = typeof k.rate === 'object' ? k.rate.v : k.rate;
    kinds[id] = {
      ...(rate !== undefined && { rate: num(rate, `${id}.rate`) }),
      ...(k.premium !== undefined && { premium: num(k.premium, `${id}.premium`) }),
      ...(k.years !== undefined && { years: num(k.years, `${id}.years`) }),
      ...(k.grace !== undefined && { grace: num(k.grace, `${id}.grace`) }),
      ...(k.simple && { simple: true }),
      ...(k.complaint_rate !== undefined && { complaint_rate: num(k.complaint_rate, `${id}.complaint_rate`) }),
      ...(k.cap && { cap: { from: num(k.cap.from, `${id}.cap.from`), v: num(k.cap.v, `${id}.cap.v`) } }),
      ...(k.limit !== undefined && { limit: num(k.limit, `${id}.limit`) }),
      ...(k.from !== undefined && { from: num(k.from, `${id}.from`) }),
    };
    if (kinds[id].rate === undefined && kinds[id].premium === undefined) throw new Error(`data/debt.json ${id} ต้องมี rate หรือ premium`);
    if (!kinds[id].simple && !(kinds[id].years >= 1)) throw new Error(`data/debt.json ${id} ผ่อนแบบมีงวดต้องมี years ≥ 1`);
  }
  return {
    retireSpend: num(d.rules.retire_spend.v, 'retire_spend'),
    retireFloor: num(d.rules.retire_floor.v, 'retire_floor'),
    bankrupt: { k: num(d.rules.bankrupt.k, 'bankrupt.k'), n: num(d.rules.bankrupt.n, 'bankrupt.n') },
    kinds,
  };
}

// รายชื่อเล่น (B27): ทุกปีเกิดของเกมต้องมียุค ทุกยุคมีชื่อทั้งสองเพศ · ชื่อในรายการ avoid (คนดัง/ความหมายลบ) ห้ามหลุดเข้ารายการ
// ยาวเกินค่าของช่อง {ชื่อ} ไม่ได้ — ด่านความยาวของการ์ดวัดด้วยค่านั้น ชื่อที่ยาวกว่าจะดันการ์ดล้นโดยด่านไม่เห็น
export function checkNames(names, from, to) {
  const out = [];
  const avoid = new Set((names.avoid ?? []).map((a) => a.name));
  let next = from;
  for (const e of names.eras ?? []) {
    if (e.from !== next) out.push(`ยุค ${e.from}–${e.to} ต้องเริ่มปี ${next} (ห้ามมีรู/ซ้อน)`);
    next = e.to + 1;
    // ชื่อจริง (names-fun) ขึ้นแทนชื่อเล่นในฉากจริงจัง — กติกาเดียวกับชื่อเล่น
    for (const [kind, sex, xs] of SEXES.flatMap((sex) => [['ชื่อ', sex, e[sex]], ['ชื่อจริง', sex, e.จริง?.[sex]]])) {
      if (!Array.isArray(xs) || !xs.length) {
        out.push(`ยุค ${e.from} ไม่มี${kind}${sex}`);
        continue;
      }
      if (new Set(xs).size !== xs.length) out.push(`ยุค ${e.from} ${kind}${sex}ซ้ำในรายการ`);
      for (const n of xs) {
        if (typeof n !== 'string' || !n.trim() || /[{}\s]/.test(n)) out.push(`ยุค ${e.from} ${kind}${sex} "${n}" ต้องเป็นคำเดียว`);
        else if (n.length > PLACEHOLDERS.ชื่อ.length) out.push(`ยุค ${e.from} ${kind} "${n}" ยาวเกิน ${PLACEHOLDERS.ชื่อ.length}`);
        if (avoid.has(n)) out.push(`ยุค ${e.from} ${kind} "${n}" อยู่ในรายการ avoid`);
      }
    }
  }
  if (next !== to + 1) out.push(`ยุคชื่อจบปี ${next - 1} แต่ปีเกิดของเกมถึง ${to}`);
  for (const a of names.avoid ?? []) if (!a.name || !a.why) out.push('avoid ทุกแถวต้องมี name + why');
  return out;
}

// เพื่อนรุ่น (tld 06): ตัวเลขรุ่นจาก data/cohort-life.json + อายุแต่งแรก/อัตราหย่าชุดเดียวกับที่ด่าน family อ่าน
export function loadCohort() {
  const c = json('data/cohort-life.json');
  const wedAge = json('data/first-marriage-age.json').bands.map((b) => ({ from: b.from, ชาย: b.male, หญิง: b.female }));
  const divorce = json('data/divorce-rate.json').bands.map(({ from, target }) => ({ from, target }));
  const keys = Object.keys(c.education.cohorts).map(Number).sort((a, b) => a - b);
  const SIDE = { ชาย: 'M', หญิง: 'F' };
  const bySex = (f) => Object.fromEntries(SEXES.map((s) => [s, f(SIDE[s])]));
  const num = (v, what) => {
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) throw new Error(`data/cohort-life.json ${what} ต้องเป็นตัวเลข ≥ 0 ได้ ${v}`);
    return v;
  };
  const weights = (list, n, what) => {
    if (list?.length !== n || !(list.reduce((s, v) => s + num(v, what), 0) > 0)) throw new Error(`data/cohort-life.json ${what} ต้องมีน้ำหนัก ${n} ช่องและรวม > 0`);
    return list;
  };
  const levels = c.edu_levels;
  const eduGroup = Object.fromEntries(Object.entries(c.edu_groups).flatMap(([g, ls]) => ls.map((l) => [l, g])));
  for (const l of levels) if (!eduGroup[l]) throw new Error(`data/cohort-life.json edu_groups ไม่มีระดับ ${l}`);
  const occ = c.occupation_by_edu;
  const kept = occ.columns.map((id, i) => i).filter((i) => !occ.skip_columns.includes(occ.columns[i]));
  const occIds = new Set(loadFinance().era.occupations.map((o) => o.id));
  const jobs = kept.map((i) => {
    if (!occIds.has(occ.columns[i])) throw new Error(`data/cohort-life.json อ้างอาชีพที่ไม่มี: ${occ.columns[i]}`);
    return occ.columns[i];
  });
  const ratios = (year) => bySex((s) => levels.map((l) => c.income_ratio.edu_column[l]).reduce((row, col) => {
    row[col] = num(c.income_ratio[year][s][col], `income_ratio ${year} ${s} ช่อง ${col}`);
    return row;
  }, []));
  const rules = c.rules;
  const childless = c.childless_ever_married_pct;
  // รุ่นที่สำรวจตอนอายุยังน้อยยังแต่งเพิ่มได้ แต่เกมใช้เป็นค่าตลอดชีวิต จึงไม่ให้ต่ำกว่ารุ่นที่ floor_from ชี้
  const everMarried = (k, s) => {
    const row = c.ever_married_pct.cohorts[k];
    const own = num(row[s], `ever_married ${k} ${s}`);
    if (row.floor_from === undefined) return own;
    return Math.max(own, num(c.ever_married_pct.cohorts[row.floor_from]?.[s], `ever_married ${k} floor_from ${row.floor_from} ${s}`));
  };
  return {
    from: keys[0],
    to: keys.at(-1),
    eduLevels: levels,
    eduGroup,
    eduColumn: c.income_ratio.edu_column,
    education: Object.fromEntries(keys.map((k) => [k, bySex((s) => weights(c.education.cohorts[k][s], levels.length, `education ${k} ${s}`))])),
    jobs,
    occupation: bySex((s) => Object.fromEntries(levels.map((l) => [l, weights(kept.map((i) => occ[s][l]?.[i]), kept.length, `occupation ${s} ${l}`)]))),
    income: { early: ratios('2007'), late: ratios('2024') },
    incomeSwitch: num(c.income_ratio.switch.year_be, 'income_ratio.switch'),
    everMarried: Object.fromEntries(keys.map((k) => [k, bySex((s) => everMarried(k, s))])),
    childrenMean: Object.fromEntries(keys.map((k) => [k, num(c.children_mean.cohorts[k], `children_mean ${k}`)])),
    childless: Object.fromEntries(keys.map((k) => [k, num(k === keys[0] ? childless[k] : childless[`${keys[1]}_up`], `childless ${k}`)])),
    workFrom: Object.fromEntries(levels.map((l) => [l, num(rules.work_from[l], `work_from ${l}`)])),
    retireAt: num(rules.retire.at, 'retire'),
    wedSpread: { years: num(rules.wed_spread.years, 'wed_spread.years'), min: num(rules.wed_spread.min, 'wed_spread.min') },
    divorceAfter: { min: num(rules.divorce_after.min, 'divorce_after.min'), max: num(rules.divorce_after.max, 'divorce_after.max') },
    birthGap: { first: num(rules.birth_gap.first, 'birth_gap.first'), next: num(rules.birth_gap.next, 'birth_gap.next') },
    wedAge,
    divorce,
  };
}

export function loadEra() {
  const births = json('data/births.json');
  const pop = new Map(births.population.rows.map((x) => [x.y, x.v]));
  const w = births.cbr.rows.map((x) => {
    if (!pop.has(x.y)) throw new Error(`ไม่มีประชากรปี ${x.y}`);
    return Math.round((x.v / 1000) * pop.get(x.y));
  });

  const infl = json('data/inflation.json');
  const cpi = series(infl.rows);
  const finance = loadFinance();
  // ปีต้นแบบของอนาคตต้องมีค่าจริงครบทุกชุด จึงจบที่ชุดที่จบเร็วสุด
  const lastOf = (s) => s.from + s.v.length - 1;
  const future = { from: finance.sampleFrom, recent: finance.futureFrom, to: Math.min(lastOf(cpi), ...finance.real.map(lastOf)) };
  if (future.from < cpi.from + 1 || future.from >= future.to) throw new Error(`ช่วงปีต้นแบบอนาคตใช้ไม่ได้ ${future.from}–${future.to}`);
  if (!(future.recent >= future.from && future.recent < future.to)) throw new Error(`futureFrom ใช้ไม่ได้ ${future.recent}`);
  // ทุกปีเกมอ่านปีต้นแบบ (B14) — ค่าแรงต้องมีปีก่อนหน้าเพื่อคิดอัตราโต · ปีอ้างอิงต้องอยู่ในข้อมูล
  const mw = finance.era.minWage;
  if (mw.from > future.from - 1 || lastOf(mw) < future.to) throw new Error(`ค่าแรงขั้นต่ำ ${mw.from}–${lastOf(mw)} ไม่ครอบปีต้นแบบ ${future.from - 1}–${future.to}`);
  if (finance.era.refYear < mw.from || finance.era.refYear > lastOf(mw)) throw new Error(`ปีอ้างอิงค่าจ้าง ${finance.era.refYear} อยู่นอกข้อมูลค่าแรง`);

  const m = json('data/mortality.json');
  const std = {};
  const fitBy = {};
  for (const s of SEXES) {
    const tables = m.standard[s];
    tables.forEach((t, i) => {
      if (i && t.y <= tables[i - 1].y) throw new Error(`ตารางมาตรฐานต้องเรียงปีไม่ซ้ำ (${t.y})`);
    });
    // ปัดก่อน fit เพื่อให้ค่าที่ฝังในเกมคือค่าที่ใช้ fit จริง · ปัดตามเลขนัยสำคัญ ไม่ใช่ทศนิยม ไม่งั้นหางอายุ 110+ กลายเป็น 0 (ตายแน่นอนก่อน 120)
    const lxs = tables.map((t) => standardLx(t, m.rules.tail.slope).map((l, x) => (x === MAX_AGE ? 0 : Number(l.toPrecision(6)))));
    std[s] = { ys: tables.map((t) => t.y), lx: lxs };
    const e0 = series(m.e0[s]);
    const imr = series(m.imr[s]);
    if (e0.from !== imr.from || e0.v.length !== imr.v.length) throw new Error('ช่วงปี e0 กับ IMR ไม่ตรงกัน');
    const fits = e0.v.map((v, i) => fit(stdFor(std[s], e0.from + i), v, imr.v[i]));
    fitBy[s] = { a: fits.map((f) => r(f.a, 6)), b: fits.map((f) => r(f.b, 6)) };
  }

  const h = json('data/habits.json');
  const hs = json('data/habits-survey.json');
  const habits = {
    smoking: { ชาย: points(h.smoking.ชาย), หญิง: points(h.smoking.หญิง) },
    alcohol_litres: { all: points(h.alcohol_litres.all) },
    drinkers: { ชาย: points(hs.drinkers.ชาย), หญิง: points(hs.drinkers.หญิง) },
    drinkers_11plus: { ชาย: points(hs.drinkers_11plus.ชาย), หญิง: points(hs.drinkers_11plus.หญิง) },
    exercise: { ชาย: points(hs.exercise.ชาย), หญิง: points(hs.exercise.หญิง) },
  };

  // สาเหตุการตาย (B110): v[ปี][กลุ่ม][ช่วงอายุ] เรียงตาม keys · ปีต้องต่อเนื่อง เพราะแกนอ่านด้วยดัชนีปี
  const dc = json('data/death-causes.json');
  const causeKeys = Object.keys(dc.groups);
  const causes = { keys: causeKeys, ages: dc.ages, from: dc.ชาย[0].y, norm: Object.fromEntries(SEXES.map((s) => [s, dc.norm?.[s] ?? {}])) };
  for (const s of SEXES) {
    causes[s] = dc[s].map((row, i) => {
      if (row.y !== causes.from + i) throw new Error(`death-causes ${s} ปี ${row.y} ไม่ต่อเนื่อง`);
      return causeKeys.map((k) => {
        const v = row.shares[k];
        if (!v || v.length !== dc.ages.length) throw new Error(`death-causes ${s} ${row.y} กลุ่ม ${k} ช่วงอายุไม่ครบ`);
        return v;
      });
    });
  }

  const eraData = json('data/era-events.json');
  const media = eraData.media.map(({ id, from }) => ({ id, from }));
  const regionNames = new Set(json('data/birthplace.json').population.regions.map((x) => x.name));
  const events = eraData.events.map(({ id, from, to, name, kind, regions, news }) => {
    if (news) {
      const lost = news.near.filter((x) => !regionNames.has(x));
      if (lost.length) throw new Error(`era-events ${id} news.near ไม่มีภาค ${lost.join(' ')}`);
      for (const m of media) if (!news[m.id]?.near || !news[m.id]?.far) throw new Error(`era-events ${id} news.${m.id} ต้องมีทั้ง near และ far`);
    }
    return { id, from, to, name, kind, regions, ...(news && { news }) };
  });

  const names = json('data/names.json');
  const nameProblems = checkNames(names, births.cbr.rows[0].y, births.cbr.rows[0].y + w.length - 1);
  if (nameProblems.length) throw new Error(`data/names.json ไม่ผ่าน ${nameProblems.length} ข้อ\n${nameProblems.join('\n')}`);

  return {
    births: { from: births.cbr.rows[0].y, w },
    names: { eras: names.eras.map(({ from, to, ชาย, หญิง, จริง }) => ({ from, to, ชาย, หญิง, จริง: { ชาย: จริง.ชาย, หญิง: จริง.หญิง } })) },
    cpi,
    future,
    finance: { ...finance.era, debt: loadDebt() },
    careers: loadCareers(finance.era),
    cohort: loadCohort(),
    systems: json('data/system-starts.json').systems.map(({ id, status, from, to }) => ({ id, status, from, to })),
    mort: {
      from: m.e0.ชาย[0].y,
      std,
      fit: fitBy,
      e0: Object.fromEntries(SEXES.map((s) => [s, series(m.e0[s])])),
      imr: Object.fromEntries(SEXES.map((s) => [s, series(m.imr[s])])),
    },
    habits,
    causes,
    events,
    media,
    birth: loadBirth(),
    src: loadSources(infl, m),
  };
}

function loadSources(infl, m) {
  const b = json('data/birthplace.json');
  return {
    cpi: sourceOf(infl.rows),
    mort: sourceOf(SEXES.flatMap((s) => [...m.e0[s], ...m.imr[s]])),
    pop: sourceOf([b.population], b.population.y),
    income: sourceOf(b.household_income.rows),
    share: sourceOf([...b.income_share.q, b.income_share.top10], b.income_share.y),
  };
}

// สายยศ (B40): เงินเดือนตามบัญชีของปีที่ประกาศ → บาทของปีอ้างอิงค่าจ้าง ด้วยค่าแรงขั้นต่ำจริง (แกนปรับต่อแบบเดียวกับอาชีพ)
// อาชีพที่ขั้นอ้างต้องมีอยู่จริง ไม่งั้นการ์ดที่กรองด้วยอาชีพหาคนในสายไม่เจอเงียบ
export function loadCareers(fin) {
  const c = json('data/careers.json');
  const mw = (y) => {
    const v = fin.minWage.v[y - fin.minWage.from];
    if (v === undefined) throw new Error(`ไม่มีค่าแรงขั้นต่ำปี ${y} ให้ปรับเงินเดือนสายยศ`);
    return v;
  };
  const occIds = new Set(fin.occupations.map((o) => o.id));
  const step = ({ name, occ, mul, suffix, full, pay, subs, vacant }) => {
    if (occ && !occIds.has(occ)) throw new Error(`ขั้น ${name} อ้างอาชีพที่ไม่มี: ${occ}`);
    return { name, occ, mul, suffix, full, ...(pay && { pay: pay.v * (mw(fin.refYear) / mw(pay.y)) }), ...(subs && { subs: subs.map(step) }), ...(vacant && { vacant }) };
  };
  const ladders = Object.fromEntries(Object.entries(c.ladders).map(([id, l]) => {
    for (const o of l.occs ?? []) if (!occIds.has(o)) throw new Error(`สาย ${id} อ้างอาชีพที่ไม่มี: ${o}`);
    for (const o of Object.keys(l.byOcc ?? {})) if (!l.occs?.includes(o)) throw new Error(`สาย ${id} มีขั้นเฉพาะอาชีพ ${o} ที่ไม่อยู่ใน occs`);
    const byOcc = l.byOcc && Object.fromEntries(Object.entries(l.byOcc).map(([o, steps]) => [o, steps.map(step)]));
    return [id, { name: l.name, occs: l.occs, start: l.start, pension: !!l.pension, steps: l.steps.map(step), ...(byOcc && { byOcc }) }];
  }));
  return { ladders, office: { steps: c.office.steps.map(step), parties: loadParties() }, pension: { div: c.pension.div, cap: c.pension.cap }, severance: c.severance.rows };
}

// ทะเบียนพรรค (tld 35): ภาคสะกดผิดหรือคีย์ที่แกนไม่อ่านจะเงียบเป็นตัวคูณ 1 จึงตกตั้งแต่โหลด
const PARTY_TRAITS = ['win', 'win_terms', 'win_streak', 'campaign', 'pay', 'term', 'dissolve', 'pending'];
export function loadParties(d = json('data/parties.json')) {
  const regions = new Set(json('data/birthplace.json').population.regions.map((r) => r.name));
  const names = [...d.parties.map((p) => p.name), ...d.reserve];
  if (new Set(names).size !== names.length || new Set(d.parties.map((p) => p.id)).size !== d.parties.length) throw new Error('data/parties.json มีชื่อหรือ id ซ้ำ');
  const { cost, bad, goods } = d.found ?? {};
  if (!(cost > 0) || !goods?.length || new Set(goods.map((g) => g.id)).size !== goods.length) throw new Error('data/parties.json found ต้องมี cost มากกว่า 0 และ goods ที่ id ไม่ซ้ำ');
  // พรรคตั้งเองตรวจด้วยกฎเดียวกับพรรคในทะเบียน · pending ไม่มีผล เลือกเป็นข้อดีไม่ได้
  if (goods.some((g) => g.good?.pending)) throw new Error('data/parties.json found.goods ใช้ pending ไม่ได้');
  for (const p of [...d.parties, ...goods.map((g) => ({ id: `found.${g.id}`, good: g.good, bad }))]) {
    for (const side of [p.good, p.bad]) {
      const keys = Object.keys(side ?? {});
      if (keys.length !== 1 || !PARTY_TRAITS.includes(keys[0])) throw new Error(`data/parties.json ${p.id} ต้องมีข้อดี 1 ข้อเสีย 1 จาก ${PARTY_TRAITS.join(' ')}`);
      for (const r of side.win?.regions ?? []) if (!regions.has(r)) throw new Error(`data/parties.json ${p.id} อ้างภาคที่ไม่มี: ${r}`);
    }
  }
  return { list: d.parties.map(({ id, name, good, bad }) => ({ id, name, good, bad })), reserve: d.reserve, found: d.found };
}

// หมวด heir: ของทะเบียนธง = ชุดธงที่แกนส่งถึงทายาท — แกนต้องรู้ตอนเล่น ไม่ใช่แค่ lint
const loadHeir = () => parse(read('content/rules/flags.yaml')).heir ?? {};
// หมวด home: ของทะเบียนธง = ธงบ้านเกิด (ใบ 105) — แกนอ่านตอนสุ่มเกิด/เล่าที่การ์ดเกิด
const loadHome = () => parse(read('content/rules/flags.yaml')).home ?? {};

// ชื่อสภาวะชั่วคราว (B42 / 59b): id ตามรูปเดียวกับ lint ของ effects.cond · ชื่อสั้นพอขึ้นชิปแถบสถานะ
const COND_NAME_MAX = 12;
export function loadConds(p = 'content/rules/conds.yaml') {
  const doc = parse(read(p)) ?? {};
  const bad = [];
  for (const [id, v] of Object.entries(doc.conds ?? {})) {
    if (!/^[a-z][a-z0-9_]*$/.test(id)) bad.push(`${id}: id ต้องเป็น a-z 0-9 _ ขึ้นต้นด้วยตัวอักษร`);
    const name = v?.name;
    if (!(typeof name === 'string' && name.trim() && name.length <= COND_NAME_MAX)) bad.push(`${id}: name ต้องเป็นข้อความไม่ว่าง ไม่เกิน ${COND_NAME_MAX} ตัวอักษร`);
  }
  if (bad.length) throw new Error(`${p} ไม่ผ่าน ${bad.length} ข้อ\n${bad.join('\n')}`);
  return doc.conds ?? {};
}

// ชะตาลูกบนการ์ดตาย (ใบ 338): ไม่ใช่การ์ด ตรวจตอนโหลด · แต่ละกองต้องมีบรรทัดไม่ติดยุค >= FATE_MIN_PLAIN เพื่อให้ลูกพี่น้องในกองเดียวกันไม่ซ้ำ
export const FATE_MIN_PLAIN = 3;
export function loadChildFates(p = 'content/rules/child-fates.yaml') {
  const doc = parse(read(p)) ?? {};
  const bad = [];
  const { ages, tiers, pools, adopted, far } = doc;
  if (!(Number.isInteger(ages?.small) && Number.isInteger(ages?.school) && ages.small < ages.school)) bad.push('ages ต้องมี small < school เป็นจำนวนเต็ม');
  if (!(Number.isInteger(tiers?.low) && Number.isInteger(tiers?.mid) && tiers.low < tiers.mid)) bad.push('tiers ต้องมี low < mid เป็นจำนวนเต็ม');
  const pool = (name, list) => {
    if (!Array.isArray(list)) return bad.push(`${name} ต้องเป็นรายการ`);
    const texts = list.map((x) => (typeof x === 'string' ? x : x?.t));
    if (texts.some((t) => typeof t !== 'string' || !t.trim())) bad.push(`${name} มีบรรทัดว่างหรือไม่มี t`);
    if (new Set(texts).size !== texts.length) bad.push(`${name} มีข้อความซ้ำ`);
    for (const x of list) if (typeof x === 'object' && !(Array.isArray(x.years) && x.years.length === 2 && x.years[0] <= x.years[1])) bad.push(`${name} years ต้องเป็น [จาก, ถึง]: ${x.t}`);
    if (list.filter((x) => typeof x === 'string').length < FATE_MIN_PLAIN) bad.push(`${name} ต้องมีบรรทัดไม่ติดยุค >= ${FATE_MIN_PLAIN}`);
    for (const t of texts) if (/\d/.test(t ?? '')) bad.push(`${name} ห้ามมีตัวเลขในข้อความ: ${t}`);
  };
  for (const band of ['small', 'school', 'grown', 'wed']) {
    for (const tier of ['low', 'mid', 'high']) pool(`pools.${band}.${tier}`, pools?.[band]?.[tier]);
    pool(`adopted.${band}`, adopted?.[band]);
  }
  pool('far', far);
  if (bad.length) throw new Error(`${p} ไม่ผ่าน ${bad.length} ข้อ\n${bad.join('\n')}`);
  return doc;
}
// ทางเรียนที่พ่อแม่เลือกให้ลูก (ใบ 379) — ชื่อทางต้องครบทุกค่าใน KID_PATH · ค่าเริ่มทายาทอ้างได้เฉพาะทางที่มีจริงกับค่าสถานะที่มีจริง
export function loadKidPath(p = 'content/rules/kidpath.yaml') {
  const doc = parse(read(p)) ?? {};
  const bad = [];
  const age = doc.p3_age;
  if (!(Array.isArray(age) && age.length === 2 && age.every(Number.isInteger) && age[0] <= age[1])) bad.push('p3_age ต้องเป็น [จาก, ถึง] จำนวนเต็ม');
  for (const [step, picks] of Object.entries(KID_PATH)) {
    for (const pick of picks) if (typeof doc.names?.[step]?.[pick] !== 'string' || !doc.names[step][pick].trim()) bad.push(`names.${step}.${pick} ต้องเป็นข้อความ`);
    for (const pick of Object.keys(doc.names?.[step] ?? {})) if (!picks.includes(pick)) bad.push(`names.${step}.${pick} ไม่ใช่ทางของขั้น ${step}`);
  }
  for (const [step, byPick] of Object.entries(doc.heir_bonus ?? {})) {
    if (!Object.hasOwn(KID_PATH, step)) { bad.push(`heir_bonus.${step} ไม่ใช่ขั้น`); continue; }
    for (const [pick, fx] of Object.entries(byPick ?? {})) {
      if (!KID_PATH[step].includes(pick)) bad.push(`heir_bonus.${step}.${pick} ไม่ใช่ทางของขั้น`);
      for (const [k, v] of Object.entries(fx ?? {})) if (!STAT_KEYS.includes(k) || !Number.isFinite(v) || Math.abs(v) > 10) bad.push(`heir_bonus.${step}.${pick}.${k} ต้องเป็นค่าสถานะ ±10`);
    }
  }
  if (bad.length) throw new Error(`${p} ไม่ผ่าน ${bad.length} ข้อ\n${bad.join('\n')}`);
  return { p3_age: age, names: doc.names, heir_bonus: doc.heir_bonus ?? {} };
}
// หมวด taboo: (dynasty-3) — ธงต้นเหตุ/ธงที่ผิดต้องอยู่ทะเบียน · การ์ดที่แกนตั้งธง mark ต้องมีจริง · ผิดรูป = ข้อห้ามไม่มีวันเกิดแบบเงียบ จึงหยุดตอนโหลด
function loadTaboo(events) {
  const reg = parse(read('content/rules/flags.yaml'));
  const flags = new Set(Object.keys(reg.flags)), ids = new Set(events.map((e) => e.id));
  const bad = [];
  for (const [k, t] of Object.entries(reg.taboo ?? {})) {
    if (!Array.isArray(t?.cause?.flags) || !t.cause.flags.length) bad.push(`${k}: cause.flags ต้องเป็นรายการธง`);
    for (const f of [...(t?.cause?.flags ?? []), ...(t?.breaks?.flags ?? []), ...(t?.mark ? [t.mark.flag] : [])]) if (!flags.has(f)) bad.push(`${k}: ธง ${f} ไม่อยู่ในทะเบียน flags:`);
    for (const id of t?.mark?.cards ?? []) if (!ids.has(id)) bad.push(`${k}: mark อ้างการ์ด ${id} ที่ไม่มี`);
    if (t?.mark && !t.cause?.flags?.includes(t.mark.flag)) bad.push(`${k}: ธง mark ต้องอยู่ใน cause.flags`);
    for (const w of ['tell', 'faded']) if (!(typeof t?.[w] === 'string' && t[w].trim())) bad.push(`${k}: ต้องมี ${w}`);
  }
  if (bad.length) throw new Error(`content/rules/flags.yaml หมวด taboo: ไม่ผ่าน ${bad.length} ข้อ\n${bad.join('\n')}`);
  return reg.taboo ?? {};
}

// คำใบ้ที่ศาลตอนเฉียดตาย (B153) ระดับละหลายข้อความ — ไม่ใช่การ์ด จึงตรวจตอนโหลดแทนด่านเนื้อหา
// ห้ามเลขคู่คำบุญ/บาป (กติกาเดียวกับด่านการ์ดไม่เผยบัญชีของ harness)
export function loadNearHints(p = 'content/rules/near-hints.yaml') {
  const doc = parse(read(p));
  const ids = NEAR_HINT_LEVELS.map((l) => l.id);
  const bad = Object.keys(doc ?? {}).filter((k) => !ids.includes(k)).map((k) => `ระดับ ${k} ไม่มีในแกน (${ids.join(' ')})`);
  for (const id of ids) {
    const xs = doc?.[id];
    if (!Array.isArray(xs) || xs.length < 2) bad.push(`ระดับ ${id} ต้องมีอย่างน้อย 2 ข้อความ`);
    for (const s of Array.isArray(xs) ? xs : []) {
      if (typeof s !== 'string' || !s.trim()) bad.push(`ระดับ ${id} มีข้อความว่าง`);
      else if (s.length > MAX_LEN.text) bad.push(`ระดับ ${id} ยาว ${s.length} เกินเพดาน ${MAX_LEN.text}`);
      else if (/(บุญ|บาป)\s*[+\-−]?\s*\d/.test(s)) bad.push(`ระดับ ${id} เผยตัวเลขบัญชี: ${s}`);
    }
  }
  if (bad.length) throw new Error(`${p} ไม่ผ่านด่าน ${bad.length} ข้อ\n${bad.join('\n')}`);
  return doc;
}

// นิสัยจากวัยเด็ก (B41 · ใบ ft07): ทะเบียนผิดรูป = หยุด build · แยกจาก focus.yaml (ใบ ft15a) เพื่อให้ลบโฟกัสเดิมได้โดยไม่ลากนิสัยไปด้วย
function loadNature() {
  const doc = parse(read('content/rules/nature.yaml'));
  const jobs = JSON.parse(read('data/finance.json')).occupations.list.map((o) => o.id);
  const treeNodes = Object.keys(parse(read('content/rules/tree.yaml')).nodes);
  const bad = checkNature(doc, { jobs, treeNodes });
  if (bad.length) throw new Error(`content/rules/nature.yaml ไม่ผ่าน ${bad.length} ข้อ\n${bad.join('\n')}`);
  return { nature_age: doc.nature_age, heir_nature: doc.heir_nature, nature_mul: doc.nature_mul, node_pts: doc.node_pts, natures: doc.natures, why: doc.why };
}

// แกนทักษะไทย (tld 68): ทะเบียนผิดรูป = หยุด build
function loadCraft() {
  const doc = parse(read('content/rules/craft.yaml'));
  const bad = checkCraft(doc, { ladders: JSON.parse(read('data/careers.json')).ladders });
  if (bad.length) throw new Error(`content/rules/craft.yaml ไม่ผ่าน ${bad.length} ข้อ\n${bad.join('\n')}`);
  return doc;
}

// ต้นไม้โฟกัส (ใบ 03): ทะเบียนผิดรูป = หยุด build
function loadTree(events) {
  const doc = parse(read('content/rules/tree.yaml'));
  const bad = checkTree(doc, JSON.parse(read('data/finance.json')).occupations.list.map((o) => o.id), new Set(events.map((e) => e.id)));
  if (bad.length) throw new Error(`content/rules/tree.yaml ไม่ผ่าน ${bad.length} ข้อ\n${bad.join('\n')}`);
  const pace = parse(read('content/rules/tree-pace.yaml'));
  const badPace = checkTreePace(pace);
  if (badPace.length) throw new Error(`content/rules/tree-pace.yaml ไม่ผ่าน ${badPace.length} ข้อ\n${badPace.join('\n')}`);
  return { year_scale: doc.year_scale, goal_joy: doc.goal_joy, light_unit: doc.light_unit, roll_k: doc.roll_k, card_mul: doc.card_mul, ...(doc.meet_mul !== undefined && { meet_mul: doc.meet_mul }), budget: doc.budget, start: doc.start, nodes: doc.nodes, pace, ...(doc.rust && { rust: doc.rust }), ...(doc.burnout && { burnout: doc.burnout }), ...(doc.omen && { omen: doc.omen }), ...(doc.budget_ref && { budget_ref: doc.budget_ref }), ...(doc.gates && { gates: doc.gates }) };
}

// สกิลตอนจบชีวิตไทย (06s): id แหล่งหรือ id สกิลพิมพ์ผิด = สกิลไม่เคยออกเงียบ ๆ จึงหยุด build
// lifeGoal = id แขนงของต้นไม้ (เป้าชีวิต ft15 · st.goalsDone จดตัวนี้ · เซฟก่อน ft15 จด id ต้นสายโฟกัสเดิม ไม่ได้สกิลจากตาราง)
export function loadSkillMap(p = 'content/rules/skill-map.yaml') {
  const doc = parse(read(p)) ?? {};
  const known = {
    job: json('data/finance.json').occupations.list.map((o) => o.id),
    title: TITLES.map((t) => t.id),
    cause: Object.keys(json('data/death-causes.json').groups),
    goal: FAMILY_GOALS.map((g) => g.id),
    lifeGoal: [...new Set(Object.values(parse(read('content/rules/tree.yaml')).nodes).map((n) => n.branch).filter((b) => b !== 'mid'))],
  };
  const bad = Object.keys(doc).filter((k) => !(k in known)).map((k) => `คีย์ ${k} ไม่มีในแกน (${Object.keys(known).join(' ')})`);
  const map = {};
  for (const [key, ids] of Object.entries(known)) {
    const m = doc[key] ?? {};
    if (typeof m !== 'object' || Array.isArray(m)) { bad.push(`${key} ต้องเป็น { id: [สกิล] }`); continue; }
    for (const [id, skills] of Object.entries(m)) {
      if (ids && !ids.includes(id)) bad.push(`${key}.${id} ไม่มีในแหล่งของคีย์นี้`);
      if (!Array.isArray(skills) || !skills.length) bad.push(`${key}.${id} ต้องเป็นรายการสกิลอย่างน้อย 1`);
      else for (const s of skills) if (!ISEKAI_SKILLS[s]) bad.push(`${key}.${id} ชี้สกิล ${s} ที่ไม่มี`);
    }
    map[key] = m;
  }
  if (bad.length) throw new Error(`${p} ไม่ผ่าน ${bad.length} ข้อ\n${bad.join('\n')}`);
  return map;
}

// การ์ดทวีป (06c-2): รูปการ์ดต่างโลก ไม่ใช่ events ของโลกหลัก จึงอยู่โฟลเดอร์แยก (loadEvents ไม่อ่านโฟลเดอร์ย่อย) ด่านแยก
// โหลดแล้วต่อเข้ากองของแกนทันที ⇒ harness/site ที่เรียก loadContent ได้กองเดียวกับหน้าเกม (หน้าเกมต่อจาก CONTENT.isekai)
export function loadIsekaiCards(dir = 'content/isekai/') {
  const docs = readdirSync(new URL(dir, root)).filter((n) => n.endsWith('.yaml')).sort().map((f) => ({ file: `${dir}${f}`, doc: parse(read(`${dir}${f}`)) }));
  const problems = lintIsekai(docs, Object.keys(parse(read('content/rules/items.yaml')).items ?? {}));
  if (problems.length) throw new Error(`การ์ดทวีปไม่ผ่านด่าน ${problems.length} ข้อ\n${problems.map(formatIsekaiProblem).join('\n')}`);
  const cards = docs.flatMap(({ doc }) => doc.cards);
  useIsekaiCards(cards);
  return cards;
}

// ทะเบียนไอเทม (B78): แกนวางของลงช่องตามชนิด — ชนิดสะกดผิด/ไม่มีราคาขาย = ของหายเงียบตอนช่องเต็ม จึงหยุดที่ตอนโหลด
export function loadItems(p = 'content/rules/items.yaml') {
  const doc = parse(read(p));
  const slots = isObj(doc?.slots) ? doc.slots : {};
  const bad = [];
  if (!Object.keys(slots).length) bad.push('slots ต้องมีอย่างน้อย 1 ช่อง');
  if (!Number.isInteger(doc?.cap) || doc.cap < 1) bad.push(`cap ต้องเป็นเลขเต็ม ≥ 1 ได้ ${doc?.cap}`);
  for (const [id, it] of Object.entries(doc?.items ?? {})) {
    if (!ID_RE.test(id)) bad.push(`${id}: id ต้องเป็น a-z0-9_`);
    if (it?.use !== undefined && (it.use !== true || it.slot !== undefined)) bad.push(`${id}: use เป็น true เท่านั้น และของใช้ครั้งเดียวไม่มี slot`);
    if (it?.bag !== undefined && (it.bag !== true || it.slot !== undefined || it.use !== undefined)) bad.push(`${id}: bag เป็น true เท่านั้น และไม่มี slot กับ use`);
    if (it?.use !== true && it?.bag !== true && !Object.hasOwn(slots, it?.slot)) bad.push(`${id}: slot ต้องเป็น ${Object.keys(slots).join('|')} ได้ ${it?.slot}`);
    if (typeof it?.name !== 'string' || !it.name.trim() || it.name.length > MAX_LEN.title) bad.push(`${id}: name ต้องเป็นข้อความไม่ว่าง ≤ ${MAX_LEN.title}`);
    if (typeof it?.text !== 'string' || !it.text.trim() || it.text.length > MAX_LEN.text) bad.push(`${id}: text ต้องเป็นข้อความไม่ว่าง ≤ ${MAX_LEN.text}`);
    if (!isMoney(it?.sell)) bad.push(`${id}: sell ต้องเป็นเงิน {unit, amount}`);
    // ของบำรุง (ใบ 197): แกนอ่าน yearly จากช่อง care ช่องเดียว และเทียบค่าตอนสลับชิ้น — สองอย่างต้องมาคู่กัน
    if ((it?.slot === 'care') !== (it?.yearly !== undefined)) bad.push(`${id}: yearly ต้องมีคู่กับ slot: care`);
    else if (it?.yearly !== undefined && !(isObj(it.yearly) && Object.keys(it.yearly).join() === 'health' && it.yearly.health > 0)) bad.push(`${id}: yearly ต้องเป็น {health: เลข > 0}`);
    if (it?.yearly !== undefined && it?.from_flag !== undefined) bad.push(`${id}: ของบำรุงไม่ตกทอด ห้ามมี from_flag`);
    // ของตกทอด (ใบ 25): ตรวจรูปชื่อธงที่นี่ · ธงต้องมีการ์ดตั้งได้จริง ตรวจใน harness-test (ตัวโหลดไม่เห็นการ์ด)
    if (it?.from_flag !== undefined && !(typeof it.from_flag === 'string' && /^[a-z0-9_]+(:[a-z0-9_]+)?$/.test(it.from_flag))) bad.push(`${id}: from_flag ต้องเป็นชื่อธง a-z0-9_ (มี :ชนิด ได้) ได้ ${it.from_flag}`);
  }
  if (bad.length) throw new Error(`${p} ไม่ผ่าน ${bad.length} ข้อ\n${bad.join('\n')}`);
  return { slots, cap: doc.cap, list: doc.items ?? {} };
}

// เส้นเตรียมทหาร: เนื้อหาสนามสอบ + ตัวเลขที่เจ้าของเคาะ (engine: src/engine/cadet.mjs)
export const loadCadet = (p = 'content/rules/cadet.yaml') => parse(read(p));

// ระดับการใช้จ่าย (B29 · ใบ 52): ตัวคูณเงินเก็บรายปี + ผลความสุขต่อระดับ — ค่าเริ่มต้องครบ 3 ระดับ
// normal = ×1 = ค่าเดิมของ main · engine อ่านจาก st.content.spending
export function loadSpending(p = 'content/rules/spending.yaml') {
  const doc = parse(read(p));
  const bad = [];
  for (const id of ['frugal', 'normal', 'luxury']) {
    const l = doc?.levels?.[id];
    if (!l) { bad.push(`levels.${id} หาย`); continue; }
    if (typeof l.name !== 'string' || !l.name.trim()) bad.push(`levels.${id}.name ต้องเป็นข้อความไม่ว่าง`);
    if (typeof l.save_mult !== 'number' || l.save_mult <= 0) bad.push(`levels.${id}.save_mult ต้องเป็นเลข > 0`);
    if (typeof l.happy !== 'number') bad.push(`levels.${id}.happy ต้องเป็นเลข`);
  }
  const normal = doc?.levels?.normal;
  if (normal && normal.save_mult !== 1) bad.push('levels.normal.save_mult ต้องเป็น 1 (ค่าเดิมของ main)');
  if (normal && normal.happy !== 0) bad.push('levels.normal.happy ต้องเป็น 0 (ค่าเดิมของ main)');
  if (typeof doc?.luxury_decay !== 'number' || doc.luxury_decay < 0 || doc.luxury_decay > 1) bad.push('luxury_decay ต้องเป็นเลข 0–1');
  const h = doc?.habit;
  if (!h) bad.push('habit หาย');
  else {
    for (const k of ['rich_from', 'poor_to', 'step_at']) if (!Number.isInteger(h[k])) bad.push(`habit.${k} ต้องเป็นจำนวนเต็ม`);
    if (Number.isInteger(h.rich_from) && Number.isInteger(h.poor_to) && h.poor_to >= h.rich_from) bad.push('habit.poor_to ต้องต่ำกว่า habit.rich_from');
    if (Number.isInteger(h.step_at) && h.step_at < 1) bad.push('habit.step_at ต้อง ≥ 1');
    for (const id of ['frugal', 'luxury']) if (typeof h.text?.[id] !== 'string' || !h.text[id].trim()) bad.push(`habit.text.${id} ต้องเป็นข้อความไม่ว่าง`);
    for (const [k, v] of Object.entries(h.nature ?? {})) if (!Number.isInteger(v)) bad.push(`habit.nature.${k} ต้องเป็นจำนวนเต็ม`);
  }
  const hh = doc?.household;
  if (!hh) bad.push('household หาย');
  else {
    for (const k of ['base_heads', 'child_cap', 'child_until', 'short_health_every']) if (!Number.isInteger(hh[k]) || hh[k] < 1) bad.push(`household.${k} ต้องเป็นจำนวนเต็ม ≥ 1`);
    for (const k of ['per_head', 'spouse_share']) if (typeof hh[k] !== 'number' || hh[k] < 0 || hh[k] > 1) bad.push(`household.${k} ต้องเป็นเลข 0–1`);
    for (const k of ['short_happy', 'short_health']) if (typeof hh[k] !== 'number' || hh[k] < 0) bad.push(`household.${k} ต้องเป็นเลข ≥ 0`);
    if (!Array.isArray(hh.spouse_work) || hh.spouse_work.length !== 2 || hh.spouse_work[0] > hh.spouse_work[1]) bad.push('household.spouse_work ต้องเป็น [จาก, ถึง]');
  }
  if (bad.length) throw new Error(`${p} ไม่ผ่าน ${bad.length} ข้อ\n${bad.join('\n')}`);
  return { levels: doc.levels, luxury_decay: doc.luxury_decay, habit: h, household: hh };
}

// ตลาดในชีวิต (ใบ 52): engine อ่านจาก st.content.market
export function loadMarket(p = 'content/rules/market.yaml') {
  const doc = parse(read(p));
  const bad = [];
  if (typeof doc?.from_stage !== 'string') bad.push('from_stage หาย');
  for (const [id, { toll }] of Object.entries(doc?.items ?? {})) {
    if (toll && !(Number.isInteger(toll.after) && toll.after >= 2 && typeof toll.text === 'string' && toll.text.trim() && Object.values(toll.chronic ?? {}).some((v) => v < 0))) bad.push(`${id}.toll ต้องมี after ≥ 2 · text · chronic ติดลบ`);
  }
  for (const [id, it] of Object.entries(doc?.items ?? {})) {
    for (const k of ['name', 'fx']) if (typeof it[k] !== 'string' || !it[k].trim()) bad.push(`${id}.${k} ต้องเป็นข้อความไม่ว่าง`);
    if (!(it.price > 0)) bad.push(`${id}.price ต้องเป็นเลข > 0`);
    if (!it.pet && !(Number.isInteger(it.years) && it.years >= 1)) bad.push(`${id}.years ต้องเป็นจำนวนเต็ม ≥ 1`);
    for (const [k, v] of Object.entries(it.gives ?? {})) if (!['health', 'knowledge', 'network', 'happiness'].includes(k) || !Number.isInteger(v)) bad.push(`${id}.gives.${k} ไม่ถูกต้อง`);
  }
  const rep = doc?.repair;
  for (const k of ['price_div', 'years_div']) if (!(rep?.[k] > 1)) bad.push(`repair.${k} ต้องเป็นเลข > 1`);
  if (!(Number.isInteger(rep?.max) && rep.max >= 1)) bad.push('repair.max ต้องเป็นจำนวนเต็ม ≥ 1');
  for (const k of ['fix', 'keep', 'cost']) if (typeof rep?.choices?.[k] !== 'string') bad.push(`repair.choices.${k} หาย`);
  for (const [id, it] of Object.entries(doc?.items ?? {})) if (it.years > 1) for (const k of ['title', 'text', 'fixed', 'kept']) if (typeof rep?.cards?.[id]?.[k] !== 'string') bad.push(`repair.cards.${id}.${k} หาย`);
  if (Object.keys(doc?.items ?? {}).length !== 11) bad.push('items ต้องมี 11 ชิ้น');
  if (bad.length) throw new Error(`${p} ไม่ผ่าน ${bad.length} ข้อ\n${bad.join('\n')}`);
  return doc;
}

// ทะเบียนสายเรื่องรายคน (krung-1): ทุกคีย์ arc บนการ์ดต้องมีชื่อ — หน้าจบใช้บอกสถานะสาย · harness ส่งทะเบียนของ fixture เองได้
// ทะเบียนชนิดสถานะอยู่นอกบ้าน (ใบ 237) — การ์ดอ้างชื่อชนิด lint ตรวจชื่อกับทะเบียน · ค่าที่ engine อ่านต้องครบ ไม่งั้นพังตอนการ์ดโทรมาบอกออก
export function loadAway(p = 'content/rules/away.yaml') {
  const kinds = parse(read(p))?.kinds ?? {};
  const bad = Object.entries(kinds).filter(([, k]) => typeof k?.name !== 'string' || typeof k?.return_text !== 'string' || !(k?.return_cost > 0)).map(([id]) => `ชนิด ${id} ต้องมี name return_text return_cost > 0`);
  if (bad.length) throw new Error(bad.join('\n'));
  return { kinds };
}

export function loadArcs(events, p = 'content/rules/arcs.yaml') {
  const arcs = parse(read(p))?.arcs ?? {};
  const bad = Object.entries(arcs).filter(([, a]) => typeof a?.name !== 'string' || !a.name.trim()).map(([k]) => `สาย ${k} ไม่มี name`);
  for (const e of events) if (e.arc && !arcs[e.arc]) bad.push(`การ์ด ${e.id} อ้างสาย ${e.arc} ที่ไม่มีในทะเบียน`);
  if (bad.length) throw new Error(`${p} ไม่ผ่าน ${bad.length} ข้อ\n${bad.join('\n')}`);
  return arcs;
}

// ปีเริ่มยุคของเส้นเตรียมทหาร (numbers.mobile_year ฯลฯ) — years ของการ์ดเนื้อหาเป็นเลขตรง จึงผูกด้วยทะเบียน era_cards แทน
// era_cards.<ชื่อค่า>.before = การ์ดที่ years ต้องจบที่ ค่า−1 · .from = การ์ดที่ years ต้องเริ่มที่ค่า · ไม่ตรง = build ล้ม (เลขไม่หลุดจากค่าที่เจ้าของเคาะ)
export function checkCadetEraCards(cadet, events) {
  const n = cadet?.numbers ?? {}, byId = new Map(events.map((e) => [e.id, e])), bad = [];
  for (const [key, sides] of Object.entries(n.era_cards ?? {})) {
    const y = n[key];
    if (!Number.isInteger(y)) { bad.push(`era_cards.${key}: ไม่มี numbers.${key}`); continue; }
    for (const id of sides?.before ?? []) { const e = byId.get(id); if (!e) bad.push(`era_cards.${key}.before: ไม่มีการ์ด ${id}`); else if (e.years?.[1] !== y - 1) bad.push(`${id}: years ต้องจบที่ ${y - 1} (${key} = ${y}) แต่เป็น ${JSON.stringify(e.years)}`); }
    for (const id of sides?.from ?? []) { const e = byId.get(id); if (!e) bad.push(`era_cards.${key}.from: ไม่มีการ์ด ${id}`); else if (e.years?.[0] !== y) bad.push(`${id}: years ต้องเริ่มที่ ${y} (${key} = ${y}) แต่เป็น ${JSON.stringify(e.years)}`); }
  }
  if (bad.length) throw new Error(`content/rules/cadet.yaml era_cards ไม่ผ่าน ${bad.length} ข้อ\n${bad.join('\n')}`);
}

// heir-unguarded ฝั่งข้อมูลแกน (S3 · g-b7 สั่งก่อน B4 2026-11-10): rules/cadet.yaml ไม่ผ่าน lint การ์ด จึงตรวจตอนโหลด — build ล้มถ้าไม่กั้น
// ข้อความที่ใช้ {ทายาท:…} {ผู้ใหญ่ทายาท} {ทางแม่} ต้องอยู่ใต้ object ที่กั้นด้วยทายาท: cond.heir · when.heir · showIf/show_if.heir (ชั้นตัวเองหรือชั้นบน)
// fill คืนว่างเมื่อไม่ใช่ทายาทอยู่แล้ว (กันชั้นที่สอง) — ด่านนี้กันไม่ให้ประโยคครึ่ง ๆ โผล่
const HEIR_TEXT = /\{ทายาท:|\{ผู้ใหญ่ทายาท\}|\{ทางแม่\}/;
const heirGuard = (o) => ['cond', 'when', 'showIf', 'show_if'].some((k) => o?.[k] && typeof o[k] === 'object' && o[k].heir);
export function checkCadetHeirText(cadet) {
  const bad = [];
  (function walk(o, path, guarded) {
    if (Array.isArray(o)) return o.forEach((x, i) => walk(x, `${path}[${i}]`, guarded));
    if (!o || typeof o !== 'object') return;
    const g = guarded || heirGuard(o);
    for (const [k, v] of Object.entries(o)) {
      if (typeof v === 'string' && HEIR_TEXT.test(v) && !g) bad.push(`${path}.${k}: ใช้ตัวแทนฝั่งทายาทแต่ไม่กั้นด้วย heir`);
      else if (v && typeof v === 'object') walk(v, `${path}.${k}`, g);
    }
  })(cadet, 'cadet', false);
  if (bad.length) throw new Error(`content/rules/cadet.yaml heir-unguarded ไม่ผ่าน ${bad.length} ข้อ\n${bad.join('\n')}`);
}

// ตารางคะแนนชีวิต (ใบ 84): ไฟล์ผลจาก npm run percentile · ไม่มีไฟล์ = null
export const LIFE_PCT_FILE = 'data/life-pct.json';
export const readLifePct = (p = LIFE_PCT_FILE) => (existsSync(new URL(p, root)) ? json(p) : null);

// เทียบน้ำหนักด้วย ไม่พึ่ง version อย่างเดียว: แก้น้ำหนักแล้วลืมขยับ version ตารางเก่าจะถูกใช้ต่อเงียบ ๆ
export function lifePctStale(table) {
  const { version, weights } = LIFE_SCORE;
  const keys = Object.keys(weights);
  return table.scoreVersion !== version || Object.keys(table.weights ?? {}).length !== keys.length || keys.some((k) => table.weights[k] !== weights[k]);
}

// ตารางจากสูตรรุ่นอื่นให้ % ผิดโดยไม่มีอะไรฟ้องตอนเล่น จึงไม่ฝัง (null เหมือนไม่มีไฟล์) แล้วให้ site:check เตือน
// ฝังเฉพาะที่เกมอ่าน (กลุ่มฐานะ + ช่วงปี + จุดตัด) · จุดตัดขาดหรือไม่เรียง = ค้นตำแหน่งผิดเงียบ จึงหยุดตอนโหลด
export function loadLifePct(table = readLifePct()) {
  if (!table || lifePctStale(table)) return null;
  const bad = [];
  const keys = [...Object.keys(LIFE_SCORE.weights), 'total'];
  const groups = Array.isArray(table.groups) ? table.groups : [];
  if (groups.map((g) => g.cls).join() !== LIFE_SCORE.groups.join()) bad.push(`groups ต้องเป็นฐานะ ${LIFE_SCORE.groups.join(' ')} ตามลำดับ`);
  for (const g of groups) {
    if (!Array.isArray(g.rows) || !g.rows.length) bad.push(`กลุ่ม ${g.cls} rows ต้องมีอย่างน้อย 1 แถว`);
    else g.rows.forEach((row, i, rows) => {
      const at = `กลุ่ม ${g.cls} แถว ${i}`;
      if (!(Number.isInteger(row.from) && Number.isInteger(row.to) && row.from <= row.to)) bad.push(`${at} from/to ต้องเป็นปีจำนวนเต็ม`);
      if (i && row.from !== rows[i - 1].to + 1) bad.push(`${at} เริ่มปี ${row.from} ไม่ต่อจากปี ${rows[i - 1].to}`);
      for (const k of keys) {
        const c = row.cuts?.[k];
        if (!(Array.isArray(c) && c.length === 101 && c.every((v, j) => Number.isFinite(v) && (!j || v >= c[j - 1])))) bad.push(`${at} จุดตัด ${k} ต้องเป็นเลข 101 ค่าเรียงจากน้อยไปมาก`);
      }
    });
  }
  if (bad.length) throw new Error(`${LIFE_PCT_FILE} ไม่ผ่าน ${bad.length} ข้อ\n${bad.join('\n')}`);
  const slim = ({ from, to, cuts }) => ({ from, to, cuts: Object.fromEntries(keys.map((k) => [k, cuts[k]])) });
  return { groups: groups.map(({ cls, rows }) => ({ cls, rows: rows.map(slim) })) };
}

export function loadContent() {
  const events = loadEvents();
  const cadet = loadCadet();
  checkCadetEraCards(cadet, events);
  checkCadetHeirText(cadet);
  return { events, era: loadEra(), heir: loadHeir(), home: loadHome(), taboo: loadTaboo(events), nearHints: loadNearHints(), childFates: loadChildFates(), kidPath: loadKidPath(), nature: loadNature(), tree: loadTree(events), craft: loadCraft(), isekai: loadIsekaiCards(), items: loadItems(), skillMap: loadSkillMap(), away: loadAway(), arcs: loadArcs(events), cadet, spending: loadSpending(), market: loadMarket(), resultChoices: loadResultChoices(events), conds: loadConds(), lifePct: loadLifePct() };
}
