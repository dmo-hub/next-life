// ทดสอบด่านเนื้อหา: content-fixtures/bad/<กติกา>.yaml ต้องตกด้วยกติกาตามชื่อไฟล์เท่านั้น (ตกด้วยกติกาอื่นด้วย = ทดสอบไม่ได้แยกกติกา)
// · good/*.yaml ต้องผ่าน · ทุกกติกาต้องมีไฟล์ bad ≥1 · คำต้องห้ามทุกข้อต้องจับ bad และปล่อย ok ของตัวเอง · content/ จริงต้องผ่าน
import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'yaml';
import { RULES, DOC_SHAPE, lintContext, lintDocs, formatProblem } from '../src/node/lint/index.mjs';
import { checkResultChoices, isResultKey, RESULT_FILE } from '../src/node/lint/results.mjs';
import { OK_DIRECTION_SKIP, HEALTH_COST_BASELINE, healthPlusNoCost, effectFingerprint } from '../src/node/lint/shape.mjs';
import { strings, isObj, isMoney } from '../src/node/lint/util.mjs';
import { parentRefs, homeRefs, unreadFlags, flagUnreadContext } from '../src/node/lint/flags.mjs';
import { loadEvents, loadEra, loadContent, loadItems, checkNames } from '../src/node/load.mjs';
import { allocOptions, DISCLAIMER } from '../src/engine/finance.mjs';
import { schoolGate, jobCard, TRACKS, EDU, BOND_EVENT, CHILD_UNTIL, SCHOOL_FROM } from '../src/engine/career.mjs';
import { newLife, CLASSES, SEXES, fill } from '../src/engine/life.mjs';
import { CATEGORIES, MERIT_CATS, MAX_LEN, MIN_CHOICES, SCHOOL_VALUES, PLACEHOLDERS } from '../src/node/lint/vocab.mjs';
import { SCENES } from '../src/engine/afterlife.mjs';
import { checkMeritTable, MERIT_WEIGHTS, OMEN_TEXT, MERIT_LEVELS, KARMA, omenText, SIN_CATS, ISEKAI_CATS, GAME_CATS, meritName, meritId } from '../src/engine/merit.mjs';
import { ISEKAI_EVENTS, ISEKAI_MERIT, ISEKAI_SKILLS, checkSkillThai } from '../src/engine/isekai.mjs';
import { lintIsekai, formatIsekaiProblem, ISEKAI_RULES } from '../src/node/lint/isekai.mjs';
import { checkTree } from '../src/node/lint/tree.mjs';
import { treeOpen, treeOffers, treeStartNode } from '../src/engine/tree.mjs';
import { sillyGaps } from '../src/node/lint/heavy.mjs';
import { officeGaps, hasWord } from '../src/node/lint/office.mjs';
import { checkNature } from '../src/node/lint/nature.mjs';
import { checkCraft } from '../src/node/lint/craft.mjs';
import { RELIGION_MOCK, mockHits } from '../src/node/lint/religion.mjs';
import { REAL_PARTIES, realParties } from '../src/node/lint/party.mjs';

const root = new URL('../', import.meta.url);
const dir = (d) => readdirSync(new URL(d, root)).filter((n) => n.endsWith('.yaml')).sort();
const load = (d, f) => ({ file: `${d}${f}`, doc: parse(readFileSync(new URL(`${d}${f}`, root), 'utf8')) });
const ctx = lintContext();
// ชื่อธงทุกตัวที่โผล่ในตำแหน่งธง (ตั้ง ล้าง เงื่อนไข ตัวคูณ ล็อก)
const FLAG_PATH = /(sets_flags|clears_flags|\.flags\.(has|not))\[\d+\]$/;
function* flagNames(doc) {
  for (const x of strings(doc)) if (FLAG_PATH.test(x.path)) yield x;
  for (const e of doc.events ?? []) for (const node of [e, ...(e.choices ?? []).flatMap((c) => c.outcomes ?? [])]) for (const f of Object.keys(node.multipliers?.flags ?? {})) yield { s: f };
}
const fails = [];
const rows = [];

const ruleIds = [DOC_SHAPE, ...RULES].map((r) => r.id);
const bad = dir('content-fixtures/bad/');
for (const f of bad) {
  const want = f.replace(/\.yaml$/, '');
  const source = load('content-fixtures/bad/', f);
  const problems = lintDocs([source], ctx);
  const got = [...new Set(problems.map((p) => p.rule))];
  const ok = got.length === 1 && got[0] === want;
  rows.push([want, ok ? 'ตกถูกกติกา' : `ได้ ${got.join(', ') || 'ผ่าน (ไม่ตก)'}`]);
  if (!ok) fails.push(`bad/${f}: ต้องตกด้วย ${want} อย่างเดียว ได้ [${got.join(', ')}]`);
  if (!ruleIds.includes(want)) fails.push(`bad/${f}: ไม่มีกติกาชื่อ ${want}`);
  // ไฟล์ตกจากการ์ดใบอื่นอยู่แล้ว เคสที่หลุดจึงต้องจับรายใบ · การ์ดประกอบที่ต้องผ่านขึ้นต้น ok_
  if (want !== DOC_SHAPE.id) for (const e of source.doc.events) if (!e.id.startsWith('ok_') && !problems.some((p) => p.id === e.id)) fails.push(`bad/${f}: เคส ${e.id} หลุด (ไม่มีข้อผิด)`);
}
for (const id of ruleIds) if (!bad.includes(`${id}.yaml`)) fails.push(`กติกา ${id} ไม่มีไฟล์ bad ทดสอบ`);

for (const f of dir('content-fixtures/good/')) {
  const ps = lintDocs([load('content-fixtures/good/', f)], ctx);
  rows.push([`good/${f}`, ps.length ? `ตก ${ps.length} ข้อ` : 'ผ่าน']);
  for (const p of ps) fails.push(`good: ${formatProblem(p)}`);
}

// คำล้อเลียนศาสนา: ทุกวลีต้องจับ bad ของตัวเอง และปล่อย ok
for (const m of RELIGION_MOCK) {
  if (!mockHits(m.bad).includes(m)) fails.push(`religion-mock "${m.word}": bad ต้องตก "${m.bad}"`);
  if (mockHits(m.ok).length) fails.push(`religion-mock "${m.word}": ok ต้องผ่าน "${m.ok}"`);
}
rows.push(['คำล้อเลียนศาสนา', `${RELIGION_MOCK.length} วลี`]);

// ชื่อพรรคจริง: ทุกชื่อที่มีคำว่าพรรคนำต้องตก แม้อยู่ประโยคเดียวกับชื่อในทะเบียน · ชื่อในทะเบียนต้องผ่าน
for (const n of REAL_PARTIES) if (!realParties(`พรรค${ctx.parties[0]}กับพรรค${n}หาเสียง`, ctx.parties).length) fails.push(`real-party: "พรรค${n}" ต้องตก`);
for (const n of ctx.parties) if (realParties(`พรรค${n}หาเสียง`, ctx.parties).length) fails.push(`real-party: ชื่อในทะเบียน "${n}" ต้องผ่าน`);
if (ctx.parties.length !== 14) fails.push(`real-party: ทะเบียนต้องมี 14 ชื่อ ได้ ${ctx.parties.length}`);
rows.push(['ชื่อพรรคจริง', `${REAL_PARTIES.length} ชื่อต้องตก · ทะเบียน ${ctx.parties.length} ชื่อต้องผ่าน`]);

// ตารางบุญบาป: ของจริงผ่าน · ตัวควบคุมที่ผิดทีละอย่างต้องตก (กันด่านที่ไม่เคยตก)
const table = checkMeritTable(MERIT_CATS);
rows.push(['merit-table', table.length ? `ตก ${table.length} ข้อ` : 'ผ่าน']);
for (const t of table) fails.push(`merit-table: ${t}`);
// ---- rules/craft.yaml (tld 68): ทะเบียนจริงผ่าน · ผิดรูปต้องตก ----
{
  const good = parse(readFileSync(new URL('content/rules/craft.yaml', root), 'utf8'));
  const bad = {
    'ช่วงวัยว่าง': { stages: [] },
    'ช่วงวัยที่ไม่มี': { stages: ['no_such'] },
    'ปีขั้นไม่เพิ่ม': { levels: [{ word: 'ก', years: 3 }, { word: 'ข', years: 3 }] },
    'คำขั้นมีตัวเลข': { levels: [{ word: 'ขั้น 1', years: 1 }] },
    'rust_years เป็นศูนย์': { rust_years: 0 },
    'ไม่มี work': { work: '' },
    'ไม่มีด้าน': { skills: {} },
    'ด้านไม่มีชื่อ': { skills: { x: {} } },
    'เร่งไม่ครบทุกขั้น': { promo: { ...good.promo, gain: [0, 0.25] } },
    'เร่งลดลงตามขั้น': { promo: { ...good.promo, gain: [0, 0.5, 0.25] } },
    'เร่งด้านที่ไม่มี': { promo: { ...good.promo, skills: { gov: 'no_such' } } },
    'อาชีพชี้ด้านที่ไม่มี': { promo: { ...good.promo, by_job: { trade: { service: 'no_such' } } } },
  };
  const okReal = checkCraft(good);
  if (okReal.length) fails.push(`content/rules/craft.yaml ไม่ผ่าน: ${okReal.join(' | ')}`);
  for (const [name, patch] of Object.entries(bad)) if (!checkCraft({ ...good, ...patch }).length) fails.push(`craft: ตัวควบคุม "${name}" ไม่ตก`);
  const ladders = JSON.parse(readFileSync(new URL('data/careers.json', root), 'utf8')).ladders;
  if (checkCraft(good, { ladders }).length) fails.push('craft: ของจริงไม่ผ่านเมื่อเทียบสายอาชีพ');
  for (const [name, promo] of Object.entries({ 'สายที่ไม่มี': { ...good.promo, skills: { no_such: 'lang' } }, 'อาชีพนอกสาย': { ...good.promo, by_job: { trade: { clerk: 'cook' } } } }))
    if (!checkCraft({ ...good, promo }, { ladders }).length) fails.push(`craft: ตัวควบคุม "${name}" ไม่ตก`);
  rows.push(['rules/craft.yaml', `ของจริงผ่าน · ตัวควบคุม ${Object.keys(bad).length} กรณี`]);
}
// ---- heir-unguarded ฝั่ง rules/cadet.yaml (ก่อน B4): ไม่กั้น = ล้ม · กั้นที่ชั้นการ์ด/บรรทัด = ผ่าน ----
{
  const { checkCadetHeirText } = await import('../src/node/load.mjs');
  const throws = (c) => { try { checkCadetHeirText(c); return false; } catch { return true; } };
  const okCases = [{ board: [{ cond: { heir: 'army' }, text: '{ผู้ใหญ่ทายาท}ยิ้ม' }] }, { board: [{ contextLines: [{ when: { heir: 'police' }, line: 'เป็น{ทางแม่}' }] }] }];
  const badCases = [{ board: [{ text: '{ทายาท:พ่อ|แม่|พ่อที่เสีย}' }] }, { board: [{ contextLines: [{ when: { flagsHas: ['x'] }, line: '{ผู้ใหญ่ทายาท}' }] }] }];
  const ok = okCases.every((c) => !throws(c)) && badCases.every(throws);
  if (!ok) fails.push('heir-unguarded rules/cadet.yaml: ตัวตรวจไม่ล้ม/ล้มผิดกรณี');
  rows.push(['heir-unguarded rules/cadet.yaml', ok ? 'ผ่าน 4 กรณี' : 'ผิด']);
}

// ---- tld 07: {นิสัยเพื่อน:} ต้องครบ 5 ทางพอดี — ขาดหรือเกินต้องตกที่ด่านการ์ดจริง ----
{
  const card = (n) => ({ file: 'x.yaml', doc: { events: [{ id: 'fixture_tld07', type: 'A', category: 'society', stage: 'ทำงาน', years: [2501, 2650], text: `ก{นิสัยเพื่อน:${Array.from({ length: n }, () => 'ข').join('|')}}`, choices: ['ก', 'ข', 'ค', 'ง'].map((t) => ({ text: t, merit: [{ cat: 'neutral' }] })) }] } });
  const slot = (n) => lintDocs([card(n)], ctx).filter((p) => formatProblem(p).includes('นิสัยเพื่อน')).length;
  const got = [4, 5, 6].map(slot);
  const ok = got[0] > 0 && got[1] === 0 && got[2] > 0;
  if (!ok) fails.push(`tld07 {นิสัยเพื่อน:}: ข้อผิดที่ 4/5/6 ทาง = ${got.join('/')} ต้องเป็น >0/0/>0`);
  rows.push(['tld07 นิสัยเพื่อนครบทาง', ok ? 'ผ่าน 3 กรณี' : 'ผิด']);
}

// ---- B1 เส้นเตรียมทหาร (เจ้าของสั่ง "เริ่มสร้าง" 2026-11-09): ตัวแทนมีเงื่อนไข · show_if/hide_if · requires.reasons ----
{
  const { placeholdersIn: phIn, fillLongest: longest } = await import('../src/node/lint/util.mjs');
  const { heirCase, choiceHidden } = await import('../src/engine/life.mjs');
  const st0 = newLife(1, loadContent());
  const base = { ...st0, sex: 'ชาย', region: 'ตะวันออกเฉียงเหนือ', birthYear: 2550, age: 17, flags: {}, parentFlags: { police_family: true } };
  const alive = (f, m) => [{ sex: 'ชาย', alive: f }, { sex: 'หญิง', alive: m }];
  const cases = [
    // [ชื่อ, state, ข้อความ, ผลที่ต้องได้]
    ['ทายาท พ่อยังอยู่', { parents: alive(true, true) }, '{ทายาท:พ่อ|แม่|พ่อที่เสีย}', 'พ่อ'],
    ['ทายาท มีแต่แม่ (เกิดหลังปีรับหญิง)', { parents: alive(false, true) }, '{ทายาท:พ่อ|แม่{ถิ่น}|พ่อที่เสีย}', 'แม่เด้อ'],
    ['ทายาทตำรวจ มีแต่แม่ เกิดก่อนปีรับหญิง', { parents: alive(false, true), birthYear: 2530 }, '{ทายาท:พ่อ|แม่|พ่อที่เสีย}', 'พ่อที่เสีย'],
    ['ทายาท ไม่มีพ่อแม่', { parents: alive(false, false) }, '{ทายาท:พ่อ|แม่|พ่อที่เสีย} {ลูก}', 'พ่อที่เสีย หลาน'],
    ['มือถือ ก่อนปี', { birthYear: 2520, age: 17 }, '{มือถือ:โทร|จดหมาย}', 'จดหมาย'],
    ['ลับ', { flags: { cadet_family_secret: true } }, '{ลับ:แอบ|รู้}', 'แอบ'],
    ['ค่าย ไม่ใช่เด็กค่าย', {}, '{ค่าย:เปิดเทอมแล้ว }นอน', 'นอน'],
    ['ถิ่น นะ ภาคเหนือ', { region: 'เหนือ' }, 'ตั้งใจนะ{ถิ่น}', 'ตั้งใจเน้อ'],
    ['ถิ่น นะ ภาคกลาง', { region: 'กลาง' }, 'ตั้งใจนะ{ถิ่น} ไป ๆ{ถิ่น}', 'ตั้งใจนะ ไป ๆ'],
    ['ทางแม่ + ที่ตั้ง', { birthYear: 2525, age: 17 }, '{ทางแม่}@{ที่ตั้ง}', 'พนักงานสอบสวนหญิง@กรุงเทพฯ'],
    ['ไม่ใช่ทายาท = ว่าง (กันชั้นที่สอง)', { parentFlags: {}, parents: alive(true, true) }, '[{ทายาท:พ่อ|แม่|พ่อที่เสีย}{ผู้ใหญ่ทายาท}{ทางแม่}]', '[]'],
  ];
  let ok = 0;
  for (const [name, patch, text, want] of cases) {
    const got = fill(text, { ...base, ...patch });
    if (got === want) ok++;
    else fails.push(`B1 fill ${name}: "${text}" ได้ "${got}" ต้องได้ "${want}"`);
  }
  rows.push(['B1 ตัวแทนมีเงื่อนไข', `${ok}/${cases.length} กรณี`]);
  // ด่าน: ช่องมีเงื่อนไขตรวจชื่อ/จำนวนทาง · ความยาววัดทางยาวสุด
  const ph = phIn('{ทายาท:a{ชื่อ}|b|c} {ลับ:x|y|z} {ไม่มี:a|b}');
  if (!ph.includes('ทายาท:') || !ph.includes('ชื่อ') || !ph.includes('ลับ:เกินทาง') || !ph.includes('ไม่มี:เกินทาง')) fails.push(`B1 placeholdersIn: ได้ ${JSON.stringify(ph)}`);
  if (longest('{ลับ:ก|{ทางแม่}}') !== PLACEHOLDERS.ทางแม่) fails.push(`B1 fillLongest: ได้ "${longest('{ลับ:ก|{ทางแม่}}')}"`);
  // show_if/hide_if ซ่อน · คู่เงื่อนไขเดียวกันเห็นอย่างใดอย่างหนึ่งเสมอ
  const mom = { family: [{ role: 'parent', sex: 'หญิง', alive: true }] };
  for (const m of [true, false]) {
    const s1 = { ...base, parents: alive(true, m) };
    const vis = [choiceHidden(s1, { show_if: mom }), choiceHidden(s1, { hide_if: mom })].filter((h) => !h).length;
    if (vis !== 1) fails.push(`B1 show_if/hide_if: แม่${m ? 'อยู่' : 'ไม่อยู่'} เห็น ${vis} ตัว ต้องเห็น 1`);
  }
  rows.push(['B1 show_if/hide_if', 'คู่แทนกันเห็นหนึ่งตัวเสมอ']);
  // choice-count นับกรณีซ่อนมากสุด: show_if ข้างเดียวทำให้ไม่ถึง 4 ต้องตก
  const thin = { events: [{ id: 'fixture_b1_thin', type: 'A', category: 'family', stage: 'วัยรุ่น', years: [2501, 2650], text: 'ก', choices: [
    { text: 'ก', show_if: mom, merit: [{ cat: 'neutral' }] }, ...['ข', 'ค', 'ง'].map((t) => ({ text: t, merit: [{ cat: 'neutral' }] }))] }] };
  const thinRules = lintDocs([{ file: 'b1-thin.yaml', doc: thin }], ctx).map((p) => p.rule);
  if (!thinRules.includes('choice-count')) fails.push(`B1 choice-count: show_if ข้างเดียวเหลือ 3 ตัวต้องตก ได้ [${thinRules.join(', ')}]`);
  rows.push(['B1 choice-count กรณีซ่อนมากสุด', thinRules.includes('choice-count') ? 'ตกถูก' : 'ไม่ตก']);
  void heirCase;
}

const controls = {
  'vow_broken หนักเท่าระดับ 1': [MERIT_CATS, { ...MERIT_WEIGHTS, vow_broken: 1 }],
  'หมวดกลไกเกมหนักเท่าหมวดตามคติ': [MERIT_CATS, { ...MERIT_WEIGHTS, cheat_exploit: 1 }],
  'ขาดหมวด dana': [MERIT_CATS, Object.fromEntries(Object.entries(MERIT_WEIGHTS).filter(([k]) => k !== 'dana'))],
  'หมวดเกินจากด่าน': [MERIT_CATS.filter((c) => c.id !== 'sila'), MERIT_WEIGHTS],
  'ด่านว่าเป็นธงแต่แกนไม่รู้': [MERIT_CATS.map((c) => (c.id === 'adultery' ? { ...c, flag: true } : c)), MERIT_WEIGHTS],
  'ระดับไม่เรียง': [MERIT_CATS, MERIT_WEIGHTS, { ...MERIT_LEVELS, 2: 5 }],
  'บุญเพิ่มความเสี่ยง': [MERIT_CATS, MERIT_WEIGHTS, MERIT_LEVELS, { ...KARMA, meritMin: 1.2 }],
};
for (const [name, args] of Object.entries(controls)) if (!checkMeritTable(...args).length) fails.push(`merit-table ตัวควบคุม "${name}" ไม่ตก`);
rows.push(['merit-table ตัวควบคุม', `${Object.keys(controls).length} แบบ`]);
// หมวดบาปไตรภูมิ (ใบ 202): บาปตามคติชาติไทย หนักเท่าหมวดเดิม · ไม่ใช่หมวดต่างโลก/กลไกเกม · ชื่อบนการ์ดคิดบัญชีเป็นไทย
for (const [id, th] of [['kill_animal', 'ฆ่าสัตว์'], ['wrong_view', 'มิจฉาทิฏฐิ']]) {
  if (!SIN_CATS.includes(id)) fails.push(`ใบ 202: ${id} ไม่อยู่ใน SIN_CATS`);
  if (ISEKAI_CATS.includes(id) || GAME_CATS.includes(id)) fails.push(`ใบ 202: ${id} ต้องไม่อยู่ใน ISEKAI_CATS/GAME_CATS`);
  if (MERIT_WEIGHTS[id] !== 1) fails.push(`ใบ 202: ${id} น้ำหนัก ${MERIT_WEIGHTS[id]} ไม่ใช่ 1`);
  if (meritName(id) !== th || meritId(th) !== id) fails.push(`ใบ 202: ${id} ชื่อแสดง ${meritName(id)} ไม่ใช่ ${th}`);
}
rows.push(['ใบ 202 หมวดไตรภูมิ', 'kill_animal · wrong_view']);
// ใบ 463: การ์ดทัณฑ์ในนรกเลือกตามหมวดบาป หมวดที่ไม่มีการ์ดชีวิตติดป้ายจึงเป็นใบที่ไม่มีใครเจอ · ปรโลกไม่นับเพราะเกิดหลังตัดสินแล้ว
{
  const reach = (events) => new Set(events.filter((e) => !e.id.startsWith('after_'))
    .flatMap((e) => e.choices ?? []).flatMap((c) => [c, ...(c.outcomes ?? [])])
    .flatMap((x) => x.merit ?? []).map((m) => meritId(m.cat)));
  const gaps = (events) => { const got = reach(events); return SIN_CATS.filter((c) => !ISEKAI_CATS.includes(c) && c !== 'vow_broken' && !got.has(c)); };
  const live = loadEvents();
  const missing = gaps(live);
  if (missing.length) fails.push(`ใบ 463: หมวดบาปที่ไม่มีการ์ดชีวิตติดป้าย: ${missing.join(' ')}`);
  const without = gaps(live.filter((e) => !e.id.startsWith('deed_'))).sort().join();
  if (without !== 'disturb_monk,kill_animal,love_charm,wrong_view') fails.push(`ใบ 463 ตัวควบคุม: ถอดการ์ด deed_ แล้วหมวดที่ขาด = ${without || 'ไม่มี'}`);
  rows.push(['ใบ 463 ทุกหมวดบาปชาติไทยมีการ์ดชีวิต', missing.length ? `ขาด ${missing.join(' ')}` : 'ผ่าน']);
}
// ผลเบาชาติไทยของสกิล (06s): ของจริงผ่าน · ตัวควบคุมผิดทีละอย่างต้องตก
const skThai = checkSkillThai(CATEGORIES);
rows.push(['skill-thai', skThai.length ? `ตก ${skThai.length} ข้อ` : `ผ่าน (${Object.values(ISEKAI_SKILLS).filter((s) => s.thai).length} สกิล)`]);
for (const t of skThai) fails.push(`skill-thai: ${t}`);
const skControls = {
  'หมวดสะกดผิด': [CATEGORIES, { ...ISEKAI_SKILLS, sword: { ...ISEKAI_SKILLS.sword, thai: { cats: ['healt'] } } }],
  'cats ว่าง': [CATEGORIES, { ...ISEKAI_SKILLS, sword: { ...ISEKAI_SKILLS.sword, thai: { cats: [] } } }],
  'k ติดลบ': [CATEGORIES, ISEKAI_SKILLS, -0.1],
};
for (const [name, args] of Object.entries(skControls)) if (!checkSkillThai(...args).length) fails.push(`skill-thai ตัวควบคุม "${name}" ไม่ตก`);
// การ์ดนัดหลังล้มละลาย (ใบ 143): ผ่านต้องไม่มีปัญหา · ตกต้องตกที่กฎ after-bankrupt
{
  const card = (extra) => ({ id: 'bankrupt_case_01', type: 'A', category: 'work_money', stage: 'ทำงาน', years: [2500, 2650], text: 'ข้อความการ์ด', ...extra, choices: [1, 2, 3, 4].map((n) => ({ text: `ทางเลือก ${n}`, merit: [{ cat: 'neutral' }] })) });
  const cases = [[{ after_bankrupt: 0 }, true], [{ after_bankrupt: 10 }, true], [{ after_bankrupt: -1 }, false], [{ after_bankrupt: 11 }, false], [{ after_bankrupt: 1.5 }, false], [{ after_bankrupt: '1' }, false], [{ after_bankrupt: 1, weight: 3 }, false], [{ after_bankrupt: 1, at_age: 40 }, false]];
  let ok = 0;
  for (const [extra, pass] of cases) {
    const got = lintDocs([{ file: 'bankrupt.yaml', doc: { events: [card(extra)] } }], ctx).map((p) => p.rule);
    if (pass ? !got.includes('after-bankrupt') && !got.includes('unknown-field') : got.includes('after-bankrupt')) ok++;
    else fails.push(`after-bankrupt ${JSON.stringify(extra)}: ได้ [${got.join(', ')}]`);
  }
  rows.push(['after-bankrupt', `${ok}/${cases.length} กรณี`]);
}

// ขั้นค่าซ้อนทับ (โลกซ้อนทับ ใบ 09): ทุกเคสเป็นการ์ดเดียวกัน ต่างแค่ช่องนี้ — ตกต้องตกที่ช่อง overlap_stage เท่านั้น ผ่านต้องไม่มีปัญหาเลย
const overlapCard = (extra) => ({ id: 'overlap_case_01', type: 'A', stage: 'ทำงาน', years: [2500, 2650], weight: 1, text: 'ข้อความการ์ด', ...extra, choices: [1, 2, 3, 4].map((n) => ({ text: `ทางเลือก ${n}`, merit: [{ cat: 'neutral' }] })) });
const overlapCases = [
  ['when [1, 2]', { when: { overlap_stage: [1, 2] } }, true],
  ['when [0, 4]', { when: { overlap_stage: [0, 4] } }, true],
  ['ตัวคูณ 2', { multipliers: { overlap_stage: 2 } }, true],
  ['ตัวคูณ 0', { multipliers: { overlap_stage: 0 } }, true],
  ['when ขั้น 5', { when: { overlap_stage: [1, 5] } }, false],
  ['when ติดลบ', { when: { overlap_stage: [-1, 2] } }, false],
  ['when ไม่ใช่จำนวนเต็ม', { when: { overlap_stage: [1.5, 2] } }, false],
  ['when ข้อความ', { when: { overlap_stage: ['1', 2] } }, false],
  ['when ตัวเลขเดียว', { when: { overlap_stage: 1 } }, false],
  ['when min > max', { when: { overlap_stage: [3, 1] } }, false],
  ['ตัวคูณติดลบ', { multipliers: { overlap_stage: -1 } }, false],
  ['ตัวคูณข้อความ', { multipliers: { overlap_stage: '2' } }, false],
];
for (const [name, extra, pass] of overlapCases) {
  const ps = lintDocs([{ file: `overlap-case:${name}`, doc: { events: [overlapCard(extra)] } }], ctx);
  const ok = pass ? !ps.length : ps.length > 0 && ps.every((p) => p.path.endsWith('.overlap_stage'));
  if (!ok) fails.push(`overlap_stage "${name}": ต้อง${pass ? 'ผ่าน' : 'ตกที่ช่อง overlap_stage'} ได้ [${ps.map(formatProblem).join(' | ') || 'ผ่าน'}]`);
}
// ผีบรรพบุรุษ (ใบ 18): การ์ด when.ancestor ทวงบาป/ขอส่วนบุญไม่ได้ — ตกต้องตกที่ป้าย merit / ช่อง ancestor · ตัวควบคุม: ป้ายเดียวกันบนการ์ดไม่มี ancestor ผ่าน
const ancestorCard = (when, merit) => ({ ...overlapCard({ when }), choices: [1, 2, 3, 4].map((n) => ({ text: `ทางเลือก ${n}`, merit: n === 1 ? merit : [{ cat: 'neutral' }] })) });
const ancestorCases = [
  ['neutral ล้วน', { overlap_stage: [2, 2], ancestor: true }, [{ cat: 'neutral' }], true, ''],
  ['ขอส่วนบุญ (ทาน)', { overlap_stage: [2, 2], ancestor: true }, [{ cat: 'dana', level: 1 }], false, '.merit[0]'],
  ['ทวงบาป (ศีล)', { overlap_stage: [2, 2], ancestor: true }, [{ cat: 'sila', level: 2 }], false, '.merit[0]'],
  ['ancestor ไม่ใช่ true', { overlap_stage: [2, 2], ancestor: 'yes' }, [{ cat: 'neutral' }], false, '.ancestor'],
  ['ตัวควบคุม: ทานบนการ์ดไม่มี ancestor', { overlap_stage: [2, 2] }, [{ cat: 'dana', level: 1 }], true, ''],
];
for (const [name, when, merit, pass, at] of ancestorCases) {
  const ps = lintDocs([{ file: `ancestor-case:${name}`, doc: { events: [ancestorCard(when, merit)] } }], ctx);
  const ok = pass ? !ps.length : ps.length > 0 && ps.every((p) => p.path.endsWith(at));
  if (!ok) fails.push(`ผีบรรพบุรุษ "${name}": ต้อง${pass ? 'ผ่าน' : `ตกที่ ${at}`} ได้ [${ps.map(formatProblem).join(' | ') || 'ผ่าน'}]`);
}
rows.push(['ผีบรรพบุรุษ ป้ายบุญบาป', `${ancestorCases.length} เคส`]);
// when.not.flags (ใบ 381) ต้องถูกตรวจธงเหมือน when.flags — ไฟล์ bad/flag-unset ตกจากใบอื่นอยู่แล้ว จึงต้องเช็กที่ path ตรงนี้
{
  const ps = lintDocs([{ file: 'not-flag-case', doc: { events: [overlapCard({ when: { not: { flags: { has: ['zz_never_set'] } } } })] } }], ctx);
  if (!ps.some((p) => p.rule === 'flag-unset' && p.path === '.when.not.flags.has[0]')) fails.push(`when.not.flags ไม่ถูกตรวจ flag-unset ได้ [${ps.map(formatProblem).join(' | ') || 'ผ่าน'}]`);
  rows.push(['when.not.flags ตรวจธง', '1 เคส']);
}
rows.push(['overlap_stage ตก/ผ่าน', `${overlapCases.length} เคส`]);
// ทางเรียนของลูกใน when.family (ใบ 385): ตกต้องตกที่ช่อง path เท่านั้น
const kidPathCases = [
  ['p2 voc', { role: 'child', path: { p2: 'voc' } }, true],
  ['สองขั้น', { role: 'child', path: { p1: 'far', p3: 'uni' } }, true],
  ['ทางไม่มีในขั้น', { role: 'child', path: { p1: 'voc' } }, false],
  ['ขั้นไม่มีจริง', { role: 'child', path: { p9: 'voc' } }, false],
  ['ว่าง', { role: 'child', path: {} }, false],
  ['ข้อความ', { role: 'child', path: 'voc' }, false],
  ['ไม่ใช่ลูก', { role: 'sibling', path: { p2: 'voc' } }, false],
];
for (const [name, fam, pass] of kidPathCases) {
  const ps = lintDocs([{ file: `kid-path-case:${name}`, doc: { events: [overlapCard({ when: { family: [fam] } })] } }], ctx);
  const ok = pass ? !ps.length : ps.length > 0 && ps.every((p) => p.path.endsWith('.path'));
  if (!ok) fails.push(`when.family path "${name}": ต้อง${pass ? 'ผ่าน' : 'ตกที่ช่อง path'} ได้ [${ps.map(formatProblem).join(' | ') || 'ผ่าน'}]`);
}
rows.push(['when.family path ตก/ผ่าน', `${kidPathCases.length} เคส`]);
// path_not (ใบ 501): ตกต้องตกที่ช่อง path_not เท่านั้น
const kidPathNotCases = [
  ['รายการ', { role: 'child', path_not: { p3: ['uni', 'hvoc'] } }, true],
  ['ทางเดียว', { role: 'child', path_not: { p3: 'uni' } }, true],
  ['ทางไม่มีในขั้น', { role: 'child', path_not: { p3: ['uni', 'voc'] } }, false],
  ['ขั้นไม่มีจริง', { role: 'child', path_not: { p9: ['uni'] } }, false],
  ['รายการว่าง', { role: 'child', path_not: { p3: [] } }, false],
  ['ว่าง', { role: 'child', path_not: {} }, false],
  ['ข้อความ', { role: 'child', path_not: 'uni' }, false],
  ['ไม่ใช่ลูก', { role: 'sibling', path_not: { p3: 'uni' } }, false],
];
for (const [name, fam, pass] of kidPathNotCases) {
  const ps = lintDocs([{ file: `kid-path-not-case:${name}`, doc: { events: [overlapCard({ when: { family: [fam] } })] } }], ctx);
  const ok = pass ? !ps.length : ps.length > 0 && ps.every((p) => p.path.endsWith('.path_not'));
  if (!ok) fails.push(`when.family path_not "${name}": ต้อง${pass ? 'ผ่าน' : 'ตกที่ช่อง path_not'} ได้ [${ps.map(formatProblem).join(' | ') || 'ผ่าน'}]`);
}
rows.push(['when.family path_not ตก/ผ่าน', `${kidPathNotCases.length} เคส`]);
// ขั้นแขนง (ใบ 69): ตัวควบคุมผ่าน · แขนงกลาง/ขั้นนอกช่วง/ก้อนว่าง ตกที่ช่อง tree_tier
const tierCases = [
  [{ occ: 3, money: 1 }, true],
  [{ mid: 1 }, false],
  [{ occ: 0 }, false],
  [{ occ: 4 }, false],
  [{ occ: 1.5 }, false],
  [{}, false],
  [['occ'], false],
];
for (const [tree_tier, pass] of tierCases) {
  const ps = lintDocs([{ file: 'tier-case', doc: { events: [overlapCard({ when: { tree_tier } })] } }], ctx);
  const ok = pass ? !ps.length : ps.length > 0 && ps.every((p) => p.path.endsWith('.tree_tier'));
  if (!ok) fails.push(`tree_tier ${JSON.stringify(tree_tier)}: ต้อง${pass ? 'ผ่าน' : 'ตกที่ช่อง tree_tier'} ได้ [${ps.map(formatProblem).join(' | ') || 'ผ่าน'}]`);
}
rows.push(['tree_tier ตก/ผ่าน', `${tierCases.length} เคส`]);
// ฝีมือ/สอบ (tld 72): รูปถูกผ่าน · ด้านไม่มีในทะเบียน ไม่มีขอบ ขอบกลับด้าน คีย์เกิน ตกที่ช่องของตัวเอง
const craftCases = [
  ['craft', { skill: 'music', min: 3 }, true],
  ['craft', { skill: 'any', max: 1 }, true],
  ['craft', { skill: 'dance', min: 1 }, false],
  ['craft', { skill: 'music' }, false],
  ['craft', { skill: 'music', min: 3, max: 2 }, false],
  ['craft', { skill: 'music', min: 1, rank: 2 }, false],
  ['craft_exam', 'pass', true],
  ['craft_exam', 'maybe', false],
];
for (const [key, value, pass] of craftCases) {
  const ps = lintDocs([{ file: 'craft-case', doc: { events: [overlapCard({ when: { [key]: value } })] } }], ctx);
  const ok = pass ? !ps.length : ps.length > 0 && ps.every((p) => p.path.endsWith(`.${key}`));
  if (!ok) fails.push(`${key} ${JSON.stringify(value)}: ต้อง${pass ? 'ผ่าน' : `ตกที่ช่อง ${key}`} ได้ [${ps.map(formatProblem).join(' | ') || 'ผ่าน'}]`);
}
rows.push(['craft/craft_exam ตก/ผ่าน', `${craftCases.length} เคส`]);
// requires.craft (tld 74): ต้องมีด้านเดียว + min ≥ 1 เพราะป้ายบนปุ่มบอกชื่อด้าน
const needCases = [
  [{ skill: 'music', min: 2 }, true],
  [{ skill: 'any', min: 1 }, false],
  [{ skill: 'dance', min: 1 }, false],
  [{ skill: 'music' }, false],
  [{ skill: 'music', min: 0 }, false],
  [{ skill: 'music', min: 1, max: 2 }, false],
  [{ skill: 'music', min: 4 }, false],
];
for (const [value, pass] of needCases) {
  const card = overlapCard({});
  // ข้อที่ 5 กันไม่ให้ choice-count ตกปน
  card.choices = [...card.choices.map((c, i) => (i ? c : { ...c, requires: { craft: value } })), { ...card.choices[1], text: 'ข้อสำรอง' }];
  const ps = lintDocs([{ file: 'need-case', doc: { events: [card] } }], ctx);
  const ok = pass ? !ps.length : ps.length > 0 && ps.every((p) => p.path.endsWith('.requires.craft'));
  if (!ok) fails.push(`requires.craft ${JSON.stringify(value)}: ต้อง${pass ? 'ผ่าน' : 'ตกที่ช่อง craft'} ได้ [${ps.map(formatProblem).join(' | ') || 'ผ่าน'}]`);
}
rows.push(['requires.craft ตก/ผ่าน', `${needCases.length} เคส`]);
// คนไม่ฝึกไม่เห็นข้อ requires.craft: ข้อที่เหลือต้องครบขั้นต่ำเอง
{
  const card = overlapCard({});
  card.choices = card.choices.slice(0, 4).map((c, i) => (i ? c : { ...c, requires: { craft: { skill: 'music', min: 2 } } }));
  const rules = lintDocs([{ file: 'need-case', doc: { events: [card] } }], ctx).map((p) => p.rule);
  if (!rules.includes('choice-count')) fails.push(`requires.craft นับเป็นข้อซ่อน: ต้องตก choice-count ได้ [${rules.join(', ')}]`);
  rows.push(['requires.craft นับเป็นข้อซ่อน', rules.includes('choice-count') ? 'ตกถูก' : 'ไม่ตก']);
}
// ศิษย์จำวิชา (tld 74): family.taught ใช้กับ disciple · craft ใช้กับ add: disciple
const taughtCases = [
  ['.when.family', [{ role: 'disciple', taught: true }], true],
  ['.when.family', [{ role: 'child', taught: true }], false],
  ['.when.family', [{ role: 'disciple', taught: 'yes' }], false],
  ['.family[0].craft', [{ add: 'disciple', craft: 'any' }], true],
  ['.family[0].craft', [{ add: 'disciple', craft: 'music' }], true],
  ['.family[0].craft', [{ add: 'disciple', craft: 'dance' }], false],
  ['.family[0].craft', [{ add: 'child', craft: 'music' }], false],
];
for (const [at, value, pass] of taughtCases) {
  const card = overlapCard(at === '.when.family' ? { when: { family: value } } : {});
  if (at !== '.when.family') card.choices = card.choices.map((c, i) => (i ? c : { ...c, family: value }));
  const ps = lintDocs([{ file: 'taught-case', doc: { events: [card] } }], ctx);
  const ok = pass ? !ps.length : ps.length > 0 && ps.every((p) => p.path.includes(at));
  if (!ok) fails.push(`${at} ${JSON.stringify(value)}: ต้อง${pass ? 'ผ่าน' : 'ตก'} ได้ [${ps.map(formatProblem).join(' | ') || 'ผ่าน'}]`);
}
rows.push(['taught/add craft ตก/ผ่าน', `${taughtCases.length} เคส`]);
// อัตลักษณ์ (ใบ 215): การ์ดเดียวกัน ต่างแค่ when/effects.identity — ตกต้องตกที่ช่อง identity เท่านั้น
const idCard = (when, fx) => ({ id: 'identity_case_01', type: 'A', stage: 'วัยรุ่น', years: [2500, 2650], weight: 1, text: 'ข้อความการ์ด', ...(when && { when }), choices: [1, 2, 3, 4].map((n) => ({ text: `ทางเลือก ${n}`, ...(n === 1 && fx && { effects: fx }), merit: [{ cat: 'neutral' }] })) });
const idCases = [
  ['ตั้งค่า กั้นชาย', { sex: ['ชาย'] }, { identity: 'หญิงข้ามเพศ' }, true],
  ['ล้างค่า กั้นชาย', { sex: ['ชาย'] }, { identity: 'ตามเพศกำเนิด' }, true],
  ['when หญิงข้ามเพศ', { identity: ['หญิงข้ามเพศ'] }, null, true],
  ['ตั้งค่า ไม่กั้นเพศ', null, { identity: 'หญิงข้ามเพศ' }, false],
  ['ตั้งค่า กั้นหญิง', { sex: ['หญิง'] }, { identity: 'หญิงข้ามเพศ' }, false],
  ['ตั้งค่า กั้นทั้งสองเพศ', { sex: ['ชาย', 'หญิง'] }, { identity: 'หญิงข้ามเพศ' }, false],
  ['ค่าที่ตัดไปแล้ว (เกย์)', { sex: ['ชาย'] }, { identity: 'เกย์' }, false],
  ['when ค่าไม่รู้จัก', { identity: ['ทอม'] }, null, false],
];
for (const [name, when, fx, pass] of idCases) {
  const ps = lintDocs([{ file: `identity-case:${name}`, doc: { events: [idCard(when, fx)] } }], ctx);
  const ok = pass ? !ps.length : ps.length > 0 && ps.every((p) => p.path.endsWith('.identity'));
  if (!ok) fails.push(`identity "${name}": ต้อง${pass ? 'ผ่าน' : 'ตกที่ช่อง identity'} ได้ [${ps.map(formatProblem).join(' | ') || 'ผ่าน'}]`);
}
rows.push(['identity ตก/ผ่าน', `${idCases.length} เคส`]);
// ความจำชาติก่อน (ใบ 159): การ์ดเดียวกัน ต่างแค่ช่อง when.past_life — ตกต้องตกที่ past_life เท่านั้น · ช่องที่ไม่มีแล้ว (ตัวควบคุม) ต้องตกด้วย
const pastCases = [
  ['มีชาติก่อน', { any: true }, true],
  ['จังหวัดเดิม + ช่าง', { province: 'same', job: ['craft'] }, true],
  ['พรสวรรค์', { talent: true }, true],
  ['เจองานชาติก่อน', { met_job: true }, true],
  ['met_job ไม่ใช่ true/false', { met_job: 'yes' }, false],
  ['สมบัติฝังรอ', { treasure: true }, true],
  ['สมบัติไม่ใช่ boolean', { treasure: 'yes' }, false],
  ['ช่องที่ไม่มี', { lover: ['x'] }, false],
  ['อาชีพไม่รู้จัก', { job: ['wizard'] }, false],
  ['ภูมิเป็นชื่อไทย', { realm: ['นรก'] }, false],
  ['ว่าง', {}, false],
];
for (const [name, past, pass] of pastCases) {
  const ps = lintDocs([{ file: `past-case:${name}`, doc: { events: [overlapCard({ when: { past_life: past } })] } }], ctx);
  const ok = pass ? !ps.length : ps.length > 0 && ps.every((p) => p.path.includes('.past_life'));
  if (!ok) fails.push(`past_life "${name}": ต้อง${pass ? 'ผ่าน' : 'ตกที่ช่อง past_life'} ได้ [${ps.map(formatProblem).join(' | ') || 'ผ่าน'}]`);
}
rows.push(['past_life ตก/ผ่าน', `${pastCases.length} เคส`]);
// ป้ายบุญบาปต่างโลก (B68c) อยู่นอก yaml ไม่ผ่านด่านเนื้อหา — ตรวจ id/ลำดับตัวเลือก/หมวด/ระดับ ที่นี่แทน
const iskById = Object.fromEntries(ISEKAI_EVENTS.map((e) => [e.id, e]));
let iskTags = 0;
for (const [id, byIdx] of Object.entries(ISEKAI_MERIT)) for (const [i, tags] of Object.entries(byIdx)) {
  if (!iskById[id]?.choices?.[i]) { fails.push(`isekai-merit: ไม่มีตัวเลือก ${id} #${i}`); continue; }
  for (const t of tags) {
    iskTags++;
    const cat = MERIT_CATS.find((c) => c.id === t.cat);
    if (!cat) fails.push(`isekai-merit: ${id} #${i} หมวดไม่รู้จัก ${t.cat}`);
    else if (cat.kind === 'neutral' || cat.flag ? t.level !== undefined : !MERIT_LEVELS[t.level]) fails.push(`isekai-merit: ${id} #${i} ระดับ ${t.level} ไม่เข้ากับหมวด ${t.cat}`);
  }
}
rows.push(['isekai-merit', `${iskTags} ป้าย`]);
// ข้อความลางอยู่ในแกน ไม่ผ่านด่านเนื้อหา — ตรวจความยาว · ไม่มีตัวเลข ที่นี่แทน
for (const [tone, xs] of Object.entries(OMEN_TEXT)) for (const s of xs) {
  if (s.length > MAX_LEN.text) fails.push(`ลาง ${tone}: ยาวเกิน ${MAX_LEN.text} "${s}"`);
  if (/[0-9๐-๙]/.test(s)) fails.push(`ลาง ${tone}: มีตัวเลข "${s}"`);
}
// ตัวเลือกข้อความลางมาจาก hash ของ seed+อายุ — ไล่ช่วงกว้างให้เจอ index ติดลบ (ข้อความ undefined บนการ์ด)
let omenMiss = 0;
for (const tone of Object.keys(OMEN_TEXT)) for (let s = 0; s < 500; s++) for (let a = 0; a < 120; a++) if (typeof omenText(tone, Math.imul(s, 2654435761) >>> 0, a) !== 'string') omenMiss++;
rows.push(['ข้อความลางเลือกได้ทุก seed', omenMiss ? `ไม่ได้ข้อความ ${omenMiss} ครั้ง` : 'ผ่าน']);
if (omenMiss) fails.push(`omenText คืนค่าที่ไม่ใช่ข้อความ ${omenMiss} ครั้ง`);
// ทุกช่องในรายการปิดของด่าน build ต้องมีตัวเติมในแกน ไม่งั้นผ่านด่านแต่โผล่ดิบบนการ์ด · ทั้งสองเพศ
const EMPTY_OK = ['ถิ่น', 'ผู้ใหญ่ทายาท', 'ทางแม่'];
for (const sex of SEXES) {
  const st = { ...newLife(1, loadContent()), sex };
  for (const k of Object.keys(PLACEHOLDERS)) {
    // B1: ช่องที่ว่างได้โดยตั้งใจ — {ถิ่น} ภาคที่ไม่มีคำลงท้าย · ฝั่งทายาทว่างเมื่อไม่ใช่ลูกทหาร/ตำรวจ (กันชั้นที่สอง) → ลองด้วยชีวิตทายาทภาคอีสานแทน
    const heirSt = EMPTY_OK.includes(k) ? { ...st, region: 'ตะวันออกเฉียงเหนือ', parentFlags: { army_family: true } } : st;
    const out = fill(`{${k}}`, heirSt);
    if (/[{}]/.test(out) || !out.trim()) fails.push(`ช่อง {${k}} แกนไม่เติม (${sex}): "${out}"`);
    else if (out.length > PLACEHOLDERS[k].length) fails.push(`ช่อง {${k}} เติมแล้วยาว ${out.length} เกินค่ายาวสุดที่ด่านความยาวใช้ (${PLACEHOLDERS[k].length}) — แก้ PLACEHOLDERS`);
  }
}
rows.push(['ช่องแทนค่าแกนเติมครบ', `${Object.keys(PLACEHOLDERS).length} ช่อง × ${SEXES.length} เพศ`]);

// ---- คำแทนตามงาน (ใบ 181): {ที่ทำงาน} {คนคุมงาน} ไล่ทุกอาชีพ × ทุกสาย × (ทำงานอยู่/ไม่ได้ทำ) ----
{
  const occs = JSON.parse(readFileSync(new URL('data/finance.json', root), 'utf8')).occupations.list.map((o) => o.id);
  const ladders = [undefined, ...Object.keys(JSON.parse(readFileSync(new URL('data/careers.json', root), 'utf8')).ladders)];
  const base = { ...newLife(1, loadContent()), age: 30, workFrom: 20, retiredAt: undefined };
  let n = 0;
  for (const k of ['ที่ทำงาน', 'คนคุมงาน']) {
    for (const occ of occs) for (const ladder of ladders) for (const working of [true, false]) {
      const st = { ...base, occupation: occ, ladder: ladder ? { id: ladder } : null, ...(working ? {} : { workFrom: null }) };
      const out = fill(`{${k}}`, st);
      n++;
      if (/[{}]/.test(out) || !out.trim()) fails.push(`ช่อง {${k}} ว่าง/ไม่เติม (${occ} · สาย ${ladder ?? '-'} · ${working ? 'ทำงานอยู่' : 'ไม่ได้ทำงาน'}): "${out}"`);
      else if (out.length > PLACEHOLDERS[k].length) fails.push(`ช่อง {${k}} ยาว ${out.length} เกินค่ายาวสุด ${PLACEHOLDERS[k].length} ที่ด่านความยาวใช้ (${occ} · สาย ${ladder ?? '-'}): "${out}"`);
    }
  }
  rows.push(['คำแทนตามงาน อาชีพ×สาย×ทำ/ไม่ทำ', `${n} ชุด`]);
  // เดโมของใบ: การ์ดเดียว พนักงานบริษัท = ออฟฟิศ · คนค้าขาย = ร้าน · เด็ก (ก่อนทำงาน) = ที่ทำงาน · เกษียณ = ที่ทำงาน · ชาวนา = คำสำรองคนคุมงาน
  const jobCases = [
    ['พนักงานบริษัท', { occupation: 'clerk', ladder: { id: 'private' } }, 'ออฟฟิศ', 'หัวหน้าแผนก'],
    ['คนค้าขาย', { occupation: 'service', ladder: { id: 'trade' } }, 'ร้าน', 'เจ้าของร้าน'],
    ['เด็กก่อนทำงาน', { occupation: 'clerk', ladder: null, workFrom: null, age: 10 }, 'ที่ทำงาน', 'หัวหน้างาน'],
    ['เกษียณแล้ว', { occupation: 'clerk', ladder: { id: 'private' }, retiredAt: 55, age: 58 }, 'ที่ทำงาน', 'หัวหน้างาน'],
    ['ชาวนา (ไม่มีนาย)', { occupation: 'farmer', ladder: { id: 'trade' } }, 'ไร่นา', 'เจ้าของที่นา'],
    ['ทหาร ใช้คำสาย', { occupation: 'officer', ladder: { id: 'army' } }, 'ค่าย', 'ผู้บังคับบัญชา'],
  ];
  for (const [name, patch, wantPlace, wantBoss] of jobCases) {
    const out = fill('{ที่ทำงาน}|{คนคุมงาน}', { ...base, ...patch });
    if (out !== `${wantPlace}|${wantBoss}`) fails.push(`คำแทนตามงาน "${name}": ต้อง ${wantPlace}|${wantBoss} ได้ ${out}`);
  }
  rows.push(['คำแทนตามงาน เดโม+ตัวควบคุม', `${jobCases.length} เคส`]);
}

// ชื่อเล่น (B27): ด่านต้องจับชื่อที่หลุดรายการ avoid/ยุคมีรู
const namesRaw = JSON.parse(readFileSync(new URL('data/names.json', root), 'utf8'));
const nameFrom = namesRaw.eras[0].from, nameTo = namesRaw.eras.at(-1).to;
const nameCount = namesRaw.eras.reduce((t, e) => t + SEXES.reduce((u, sex) => u + e[sex].length + e.จริง[sex].length, 0), 0);
for (const p of checkNames(namesRaw, nameFrom, nameTo)) fails.push(`names: ${p}`);
const withFirst = (k, xs) => ({ ...namesRaw, eras: [{ ...namesRaw.eras[0], [k]: xs }, ...namesRaw.eras.slice(1)] });
const nameControls = {
  'ชื่อในรายการ avoid': withFirst('ชาย', [...namesRaw.eras[0].ชาย, namesRaw.avoid[0].name]),
  'ยุคมีรู': { ...namesRaw, eras: namesRaw.eras.slice(1) },
  'ชื่อซ้ำในยุค': withFirst('หญิง', [...namesRaw.eras[0].หญิง, namesRaw.eras[0].หญิง[0]]),
  'ชื่อยาวเกินช่อง': withFirst('ชาย', ['ก'.repeat(PLACEHOLDERS.ชื่อ.length + 1)]),
};
for (const [name, n] of Object.entries(nameControls)) if (!checkNames(n, nameFrom, nameTo).length) fails.push(`names ตัวควบคุม "${name}" ไม่ตก`);
// {ชื่อ} บนการ์ดต้องเป็นชื่อของชีวิตนั้น · รุ่นถัดไปไม่ได้ชื่อซ้ำรุ่นก่อน (ไล่หลาย seed ให้เจอรอบที่สุ่มได้ชื่อชนกันจริง)
const nameContent = loadContent();
const nameLife = newLife(7, nameContent);
if (!nameLife.name || fill('{ชื่อ}', nameLife) !== nameLife.name) fails.push(`{ชื่อ} เติม "${fill('{ชื่อ}', nameLife)}" ไม่ใช่ชื่อของชีวิต "${nameLife.name}"`);
const nameHeir = { birthYear: nameLife.birthYear, sex: nameLife.sex, region: { name: nameLife.region, ses: nameLife.ses }, cls: nameLife.cls, bonus: {} };
let nameClash = 0;
for (let s = 1; s <= 200; s++) {
  const free = newLife(s, nameContent, nameHeir).name;
  if (newLife(s, nameContent, { ...nameHeir, lineage: [{ gen: 1, name: free }] }).name === free) nameClash++;
}
if (nameClash) fails.push(`รุ่นถัดไปได้ชื่อซ้ำรุ่นก่อน ${nameClash} ครั้งใน 200 seed`);
rows.push(['ชื่อเล่น+ชื่อจริง', `${nameCount} ชื่อ · ${namesRaw.eras.length} ยุค ${nameFrom}–${nameTo} · ตัวควบคุม ${Object.keys(nameControls).length} แบบ`]);

// การ์ดจัดสรรเงินสร้างในแกน ไม่ผ่านด่านเนื้อหา — ตรวจทุกปีของเกม: ≥4 ตัวเลือก · ยาว · คำต้องห้าม · หุ้นไม่โผล่ก่อน 2518
const era = loadEra();
// ปีเกมทุกปีแม็ปเข้าช่วงปีต้นแบบ era.future — การ์ดที่ผูกเหตุการณ์บ้านเมืองซึ่งเริ่มนอกช่วงนี้ไม่มีวันออก
const eraFrom = new Map(era.events.map((e) => [e.id, e.from]));
const deadEra = loadEvents().filter((e) => e.era && !(eraFrom.get(e.era) >= era.future.from && eraFrom.get(e.era) <= era.future.to));
rows.push(['การ์ดบ้านเมืองอยู่ในช่วงปีต้นแบบ', deadEra.length ? `ไม่มีวันออก ${deadEra.length} ใบ` : `ผ่าน (${era.future.from}–${era.future.to})`]);
for (const e of deadEra) fails.push(`${e.id}: เหตุการณ์ ${e.era} เริ่มปี ${eraFrom.get(e.era)} นอกช่วงปีต้นแบบ ${era.future.from}–${era.future.to} — การ์ดไม่มีวันออก`);
const seenLabels = new Set();
for (let y = 2500; y <= 2700; y++) {
  const opts = allocOptions(era, y);
  if (opts.length < MIN_CHOICES) fails.push(`การ์ดจัดสรรปี ${y}: ${opts.length} ตัวเลือก`);
  if (y < 2518 && opts.some((o) => o.alloc?.stock)) fails.push(`การ์ดจัดสรรปี ${y}: เสนอหุ้นก่อนตลาดเปิด`);
  for (const o of opts) seenLabels.add(o.label);
}
for (const s of [...seenLabels, DISCLAIMER]) {
  if (s.length > MAX_LEN.choice) fails.push(`การ์ดจัดสรร: ยาวเกิน ${MAX_LEN.choice} "${s}"`);
}
rows.push(['การ์ดจัดสรร 2500–2700', `${seenLabels.size} ข้อความ`]);

// ด่านเรียนต่อ + การ์ดหางานสร้างในแกน ไม่ผ่านด่านเนื้อหา — ตรวจทุกช่วงเรียน × ทุกฐานะ × คอนเน็คชั่น/วุฒิหลายระดับ:
// ≥4 ตัวเลือก · มีทางไม่ล็อก · ยาว · คำต้องห้าม · ผล job/school ชี้ของที่มีจริง
const career = { ...loadContent(), events: [] };
const occIds = career.era.finance.occupations.map((o) => o.id);
// อาชีพตามขั้นยศได้จากการเข้าสายเท่านั้น — การ์ดหางานเสนอเป็นงานตรง ๆ = คนนอกสายได้ยศโดยไม่มีสาย
const rankOccs = career.era.finance.occupations.filter((o) => !o.birth).map((o) => o.id);
const careerTexts = new Set();
let careerCards = 0;
function checkCareer(ev, where) {
  careerCards++;
  if (ev.choices.length < MIN_CHOICES) fails.push(`${where}: ${ev.choices.length} ตัวเลือก`);
  if (ev.choices.every((c) => c.requires)) fails.push(`${where}: ล็อกได้ทุกตัวเลือก`);
  if (ev.text.length > MAX_LEN.text) fails.push(`${where}: ข้อความยาวเกิน ${MAX_LEN.text}`);
  for (const c of ev.choices) {
    if (c.text.length > MAX_LEN.choice) fails.push(`${where}: ตัวเลือกยาวเกิน ${MAX_LEN.choice} "${c.text}"`);
    for (const node of [c, ...(c.outcomes ?? [])]) {
      if (node.text) careerTexts.add(node.text);
      const fx = node.effects ?? {};
      if (fx.job !== undefined && !occIds.includes(fx.job)) fails.push(`${where}: อาชีพ ${fx.job} ไม่มีจริง`);
      if (rankOccs.includes(fx.job)) fails.push(`${where}: เสนออาชีพตามขั้นยศ ${fx.job} เป็นงาน`);
      if (fx.school !== undefined && !SCHOOL_VALUES.includes(fx.school)) fails.push(`${where}: ช่วงเรียน ${fx.school} ไม่มีจริง`);
    }
  }
}
for (const cls of CLASSES) for (const network of [0, 50, 100]) for (const [i, edu] of [null, ...EDU].entries()) {
  checkCareer(jobCard(Object.assign(newLife(i + 1, career), { cls, network, edu, age: 22 })), `การ์ดหางาน ${cls} คอนเน็คชั่น ${network} วุฒิ ${edu}`);
}
// บ้านสายยศ (ทายาทของคนที่ตายในขั้นยศ): สืบต่องานบ้าน = เข้าสายของพ่อแม่ ไม่ใช่รับอาชีพยศไปตรง ๆ
for (const occ of rankOccs) for (const lad of Object.keys(career.era.careers.ladders).filter((id) => career.era.careers.ladders[id].steps.some((s) => s.occ === occ))) {
  const where = `การ์ดหางาน บ้าน ${occ} สาย ${lad}`;
  const ev = jobCard(Object.assign(newLife(1, career), { cls: CLASSES[3], network: 50, edu: 'อุดมศึกษา', age: 22, familyOcc: occ, familyLadder: lad }));
  checkCareer(ev, where);
  if (!ev.choices.some((c) => c.effects?.ladder === lad)) fails.push(`${where}: ไม่มีทางสืบต่อเข้าสาย ${lad}`);
}
for (const [t, track] of Object.entries(TRACKS)) {
  if (track.gate) checkCareer(schoolGate(Object.assign(newLife(1, career), { school: t, age: track.until })), `ด่านเรียนต่อ ${t}`);
}
rows.push(['การ์ดเรียน/งานจากแกน', `${careerCards} ใบ · ${careerTexts.size} ข้อความ`]);

// เสียงเด็ก (B61): การ์ดเรียน/งานที่แกนสร้างก่อน CHILD_UNTIL ต้องไม่มีตัวเลือกเสียงผู้ใหญ่ — ไล่ทุกอายุที่ออกได้ × ฐานะ × คอนเน็คชั่น
// ตัวควบคุม: การ์ดหางานวัยผู้ใหญ่ต้องโดนกติกาเดียวกัน ไม่งั้นคำที่จับไม่ตรงกับข้อความจริงในแกน
const ADULT_VOICE = /^(จ่าย|ทุ่มเงิน|ฝากเส้น)/;
const adultVoice = (ev) => ev.choices.map((c) => c.text).filter((t) => ADULT_VOICE.test(t));
let childCards = 0;
const childVoice = (ev, where) => {
  childCards++;
  checkCareer(ev, where);
  for (const t of adultVoice(ev)) fails.push(`${where}: ตัวเลือกเสียงผู้ใหญ่ก่อนอายุ ${CHILD_UNTIL} "${t}"`);
};
childVoice(schoolGate(Object.assign(newLife(1, career), { school: 'primary', age: TRACKS.primary.until })), 'ด่านจบประถม');
for (let age = SCHOOL_FROM; age < CHILD_UNTIL; age++) for (const cls of CLASSES) for (const network of [0, 50, 100]) for (const edu of [null, 'ประถม']) {
  childVoice(jobCard(Object.assign(newLife(age, career), { cls, network, edu, age })), `การ์ดหางานอายุ ${age} ${cls} คอนเน็คชั่น ${network}`);
}
const adultCtl = CLASSES.flatMap((cls) => adultVoice(jobCard(Object.assign(newLife(1, career), { cls, network: 100, edu: 'มัธยม', age: 22 }))));
if (!adultCtl.length) fails.push('เสียงเด็ก: ตัวควบคุมการ์ดหางานอายุ 22 ไม่โดนกติกา — ADULT_VOICE ไม่ตรงข้อความในแกนแล้ว');
rows.push(['เสียงเด็กการ์ดเรียน/งาน', `${childCards} ใบ · ตัวควบคุมผู้ใหญ่ ${adultCtl.length} ตัวเลือก`]);

// ทะเบียนธงต้องไม่มีชื่อค้างที่ไม่มีเนื้อหาไหนใช้ — ตรวจกับ content/ จริง (ด่านรายไฟล์มองไม่เห็นทั้งชุด)
const realDocs = dir('content/').map((f) => load('content/', f));
const used = new Set();
for (const { doc } of realDocs) for (const { s: f } of flagNames(doc)) used.add(f.split(':')[0]);
// เส้นเตรียมทหาร (rules/cadet.yaml) ตั้ง/อ่านธงด้วยคีย์ของเส้นนี้เอง เช่น ฉากชีวิตในโรงเรียน (เฟส 3 · 2026-11-16) — นับเป็นเนื้อหาที่ใช้ธงด้วย
const CADET_FLAG_KEYS = ['setFlags', 'clearFlags', 'setFlagsPoor', 'flagsHas', 'flagsNot', 'anyFlags'];
(function walk(x) {
  if (Array.isArray(x)) return x.forEach(walk);
  if (!x || typeof x !== 'object') return;
  for (const [k, v] of Object.entries(x)) {
    if (CADET_FLAG_KEYS.includes(k) && Array.isArray(v)) {
      for (const f of v) if (typeof f === 'string') used.add(f.split(':')[0]);
    } else walk(v);
  }
})(load('content/rules/', 'cadet.yaml').doc);
// ธงที่แกนตั้งเอง (ป้ายหมวด 9 · ศาลสั่งล้มละลาย) มีในทะเบียนเพื่อให้เนื้อหาอ่านได้ ไม่ต้องรอเนื้อหาใช้
// cheat_death: แกนอ่านตอนผลสุ่มตาย (ถูกเรียกตัว B153) — มีผู้อ่านแล้วแม้ยังไม่มีการ์ดตั้ง
// ธง mark ของทะเบียน taboo: แกนตั้งตอนการ์ดตามหนี้ออก และแกนอ่านเป็นต้นเหตุข้อห้ามตระกูล
// army_family / police_family (B5): แกนตั้งตอนเข้าสายยศ army/police (rank.mjs markService)
// tree_teacher (ใบ 08): ด่านจบประถมของแกนตั้ง · treePace ในแกนอ่าน
// sib_feud: แกนตั้งใน parentFlags ของทายาทตอนเลือกปุ่มสายเลือด (afterlife.mjs)
const ENGINE_FLAGS = ['vow_broken', 'bankrupt', 'isekai_call', 'cheat_death', 'army_family', 'police_family', 'tree_teacher', 'sib_feud', ...Object.values(nameContent.taboo).flatMap((t) => (t.mark ? [t.mark.flag] : []))];
const stale = [...ctx.flags.flags, ...ctx.flags.prefixes].filter((f) => !used.has(f) && !ENGINE_FLAGS.includes(f));
rows.push(['ทะเบียนธง', `${ctx.flags.flags.size} ธง · ${ctx.flags.prefixes.size} ชื่อหน้า · ค้าง ${stale.length}`]);
// ธงมีพารามิเตอร์ยังไม่มีเนื้อหาจริงใช้ (มีแค่ใน fixture สายลี้ลับ) จึงไม่นับว่าค้าง
for (const f of stale) if (!ctx.flags.prefixes.has(f)) fails.push(`ทะเบียนธง: "${f}" ไม่มีเนื้อหาใน content/ ใช้`);
// แกนนัดการ์ดชดใช้ทุนด้วย id — ไม่มีใน content = dueAt ข้ามเงียบ ทุนกลับเป็นของฟรี
if (!realDocs.some(({ doc }) => (doc.events ?? []).some((e) => e.id === BOND_EVENT))) fails.push(`การ์ดชดใช้ทุน "${BOND_EVENT}" ไม่มีใน content/`);

// ทะเบียน heir: (ธงที่แกนส่งถึงทายาท) — ตรวจทั้งชุด ไม่ใส่ใน RULES เพราะ fixture รันทีละไฟล์ จะตกด้วยกติกานี้ทุกไฟล์
// tier เพดาน 2 (หลาน) — เหลนไม่ได้รับธง
const ENGINE_HEIR_READS = ['army_family', 'police_family'];
function heirCheck(reg, docs) {
  const problems = [];
  const flagSet = new Set(Object.keys(reg.flags ?? {}));
  for (const [f, h] of Object.entries(reg.heir ?? {})) {
    if (!flagSet.has(f)) problems.push(`ทะเบียน heir: "${f}" ไม่อยู่ใน flags: — ชีวิตก่อนไม่มีทางติดธงนี้`);
    if (!isObj(h) || ![1, 2].includes(h.tier)) problems.push(`ทะเบียน heir: "${f}" tier ต้องเป็น 1 (ลูก) หรือ 2 (หลาน)`);
    if (!isObj(h) || typeof h.tell !== 'string' || !h.tell.trim() || h.tell.length > MAX_LEN.hint) problems.push(`ทะเบียน heir: "${f}" tell ต้องเป็นข้อความไม่ว่าง ≤ ${MAX_LEN.hint} ตัวอักษร (หน้าจอใช้คำนี้)`);
    if (isObj(h) && h.from_age !== undefined && !(Number.isInteger(h.from_age) && h.from_age >= 0 && h.from_age <= 60)) problems.push(`ทะเบียน heir: "${f}" from_age ต้องเป็นจำนวนเต็ม 0–60`);
  }
  // B5: ธงทายาทเตรียมทหาร แกนอ่านเอง (cadet.mjs heirOf · life.mjs heirOfLine → {ทายาท:} {ผู้ใหญ่ทายาท} {ทางแม่} · rules/cadet.yaml cond.heir) ไม่ผ่าน when.parent_flags
  const read = new Set(ENGINE_HEIR_READS);
  for (const { doc } of docs) for (const e of doc.events ?? []) for (const { f } of parentRefs(isObj(e) ? e : {})) read.add(f);
  return { problems, unread: Object.keys(reg.heir ?? {}).filter((f) => !read.has(f)) };
}
const flagReg = parse(readFileSync(new URL('content/rules/flags.yaml', root), 'utf8'));
const heir = heirCheck(flagReg, realDocs);
for (const p of heir.problems) fails.push(p);
const heirControls = {
  'ธงนอก flags:': { ...flagReg, heir: { ...flagReg.heir, no_such: { tier: 1, tell: 'x' } } },
  'tier 3': { ...flagReg, heir: { ...flagReg.heir, smoker: { tier: 3, tell: 'x' } } },
  'tell ว่าง': { ...flagReg, heir: { ...flagReg.heir, smoker: { tier: 1, tell: ' ' } } },
  'from_age ติดลบ': { ...flagReg, heir: { ...flagReg.heir, smoker: { tier: 1, tell: 'x', from_age: -1 } } },
};
for (const [name, r] of Object.entries(heirControls)) if (!heirCheck(r, realDocs).problems.length) fails.push(`ทะเบียน heir: ตัวควบคุม "${name}" ไม่ตก`);
// ธงในทะเบียนที่ไม่มีการ์ดอ่าน = แกนส่งไปเปล่า ๆ ผู้เล่นไม่เคยเห็นผล
for (const f of heir.unread) fails.push(`ทะเบียน heir: "${f}" ไม่มีการ์ดอ่าน (when.parent_flags / multipliers.parent_flags)`);
if (!heirCheck(flagReg, []).unread.length) fails.push('ทะเบียน heir: ตัวควบคุม "ไม่มีการ์ด" ไม่ตก');
rows.push(['ทะเบียน heir:', `${Object.keys(flagReg.heir ?? {}).length} ธง · ตัวควบคุม ${Object.keys(heirControls).length + 1} แบบ · ไม่มีการ์ดอ่าน ${heir.unread.length}`]);

// ทะเบียน home: (ธงบ้านเกิด ใบ 105) — แต่ละธงต้องมี tell ไม่ว่าง · p อยู่ 0–1 หรือมี class_max (0–9) หรือ from_heir_flags อย่างน้อยหนึ่งทาง · from_heir_flags/not_with อ้างธงที่มีจริง · ต้องมีการ์ดอ่านทุกธง
function homeCheck(reg, docs) {
  const problems = [];
  const home = reg.home ?? {};
  for (const [f, h] of Object.entries(home)) {
    if (!/^[a-z][a-z0-9_]*$/.test(f)) problems.push(`ทะเบียน home: "${f}" ชื่อผิดรูป`);
    if (!isObj(h)) { problems.push(`ทะเบียน home: "${f}" ต้องเป็น object`); continue; }
    if (typeof h.tell !== 'string' || !h.tell.trim() || h.tell.length > MAX_LEN.hint) problems.push(`ทะเบียน home: "${f}" tell ต้องเป็นข้อความไม่ว่าง ≤ ${MAX_LEN.hint} ตัวอักษร`);
    const roll = h.p !== undefined, cls = h.class_max !== undefined;
    if (roll === cls) problems.push(`ทะเบียน home: "${f}" ต้องมี p (สุ่ม) หรือ class_max (จากฐานะ) อย่างใดอย่างหนึ่ง`);
    if (roll && !(typeof h.p === 'number' && h.p > 0 && h.p < 1)) problems.push(`ทะเบียน home: "${f}" p ต้องอยู่ระหว่าง 0 ถึง 1`);
    if (cls && !(Number.isInteger(h.class_max) && h.class_max >= 0 && h.class_max < CLASSES.length - 1)) problems.push(`ทะเบียน home: "${f}" class_max ต้องเป็นจำนวนเต็ม 0–${CLASSES.length - 2}`);
    for (const o of h.not_with ?? []) if (!(o in home)) problems.push(`ทะเบียน home: "${f}" not_with อ้างธงที่ไม่มี "${o}"`);
    if (h.from_life_flags !== undefined && !(Array.isArray(h.from_life_flags) && h.from_life_flags.every((x) => x in (reg.flags ?? {})))) problems.push(`ทะเบียน home: "${f}" from_life_flags ต้องเป็นรายการธงในหมวด flags:`);
  }
  const read = new Set();
  for (const { doc } of docs) for (const e of doc.events ?? []) for (const { f } of homeRefs(isObj(e) ? e : {})) read.add(f);
  return { problems, unread: Object.keys(home).filter((f) => !read.has(f)) };
}
const home = homeCheck(flagReg, realDocs);
for (const p of home.problems) fails.push(p);
const homeControls = {
  'tell ว่าง': { ...flagReg, home: { ...flagReg.home, strict_home: { p: 0.2, tell: ' ' } } },
  'ไม่มีทั้ง p และ class_max': { ...flagReg, home: { ...flagReg.home, strict_home: { tell: 'x' } } },
  'p เกิน 1': { ...flagReg, home: { ...flagReg.home, strict_home: { p: 1.5, tell: 'x' } } },
  'not_with ธงที่ไม่มี': { ...flagReg, home: { ...flagReg.home, lenient_home: { p: 0.2, not_with: ['nope'], tell: 'x' } } },
  'from_life_flags นอก flags:': { ...flagReg, home: { ...flagReg.home, home_in_debt: { class_max: 2, from_life_flags: ['no_such'], tell: 'x' } } },
};
for (const [name, r] of Object.entries(homeControls)) if (!homeCheck(r, realDocs).problems.length) fails.push(`ทะเบียน home: ตัวควบคุม "${name}" ไม่ตก`);
for (const f of home.unread) fails.push(`ทะเบียน home: "${f}" ไม่มีการ์ดอ่าน (when.home_flags / multipliers.home_flags)`);
if (!homeCheck(flagReg, []).unread.length) fails.push('ทะเบียน home: ตัวควบคุม "ไม่มีการ์ด" ไม่ตก');
rows.push(['ทะเบียน home:', `${Object.keys(flagReg.home ?? {}).length} ธง · ตัวควบคุม ${Object.keys(homeControls).length + 1} แบบ · ไม่มีการ์ดอ่าน ${home.unread.length}`]);

// ป้ายนิสัย (B41): ไฟล์ bad จับได้แค่ทางเดียว — ไล่ทุกทางที่กติกาต้องตก จากการ์ดฐานที่ผ่าน แก้ทีละจุด
const natureProblems = (e, c = ctx) => lintDocs([{ file: 'nature-control', doc: { events: [e] } }], c).filter((p) => p.rule === 'nature-tag');
const natureBase = { id: 'nature_ctl_01', type: 'A', stage: 'เด็ก', years: [2500, 2650], when: { age: [6, 12] }, text: 'ข้อความการ์ด', choices: ['ตกลง', 'ทางเลือกอื่น 2', 'ทางเลือกอื่น 3', 'ทางเลือกอื่น 4'].map((text) => ({ text, merit: [{ cat: 'neutral' }] })) };
const natureCard = (patch, choice) => Object.fromEntries(Object.entries({ ...natureBase, ...patch, choices: [{ ...natureBase.choices[0], ...choice }, ...natureBase.choices.slice(1)] }).filter(([, v]) => v !== undefined));
const natureId = Object.keys(ctx.natures)[0];
const natureOk = natureProblems(natureCard({}, { nature: natureId }));
for (const p of natureOk) fails.push(`nature-tag: การ์ดฐานต้องผ่าน ${formatProblem(p)}`);
const natureControls = {
  'ป้ายนิสัยที่ไม่มี': [natureCard({}, { nature: 'no_such' })],
  'requires.nature ที่ไม่มี': [natureCard({ stage: 'ทำงาน', when: undefined }, { requires: { nature: 'no_such' } })],
  'ป้ายบนการ์ดอายุ 0–5': [natureCard({ when: { age: [0, 5] } }, { nature: natureId })],
  'ป้ายบนการ์ด at_age 3': [natureCard({ when: undefined, at_age: 3 }, { nature: natureId })],
  'ป้ายบนการ์ดวัยโต': [natureCard({ stage: 'ทำงาน', when: undefined }, { nature: natureId })],
  'ไม่มีทะเบียนนิสัย': [natureCard({}, { nature: natureId }), { ...ctx, natures: {} }],
};
for (const [name, args] of Object.entries(natureControls)) if (!natureProblems(...args).length) fails.push(`nature-tag: ตัวควบคุม "${name}" ไม่ตก`);
rows.push(['ป้ายนิสัย nature-tag', `การ์ดฐาน ${natureOk.length ? 'ตก' : 'ผ่าน'} · ตัวควบคุม ${Object.keys(natureControls).length} แบบ`]);

try {
  const real = loadEvents();
  rows.push(['content/', `ผ่าน ${real.length} เหตุการณ์`]);
  // ยกเว้นที่ไม่มีการ์ดแล้ว = ค้างในโค้ดโดยไม่มีใครเห็น
  const realIds = new Set(real.map((e) => e.id));
  for (const id of OK_DIRECTION_SKIP.keys()) if (!realIds.has(id)) fails.push(`ok-direction ยกเว้น "${id}" ไม่มีการ์ดนี้ใน content/ แล้ว`);
  rows.push(['ok-direction ยกเว้น', [...OK_DIRECTION_SKIP].map(([id, why]) => `${id} (${why})`).join(' · ') || '-']);
  // health-plus-cost baseline: ทุกรายการต้องยังมีการ์ด+ตัวเลือกจริงและยังตรงลายนิ้วมือ (ไม่ตรง = ค้างเปล่า) · ตัวควบคุม: การ์ดใน baseline ที่ถูกแก้ผลต้องกลับมาตก ส่วนแก้ข้อความต้องไม่ตก
  const hcEvents = new Map(realDocs.flatMap(({ doc }) => doc.events ?? []).map((e) => [e.id, e]));
  let hcStale = 0;
  for (const [key, fp] of Object.entries(HEALTH_COST_BASELINE)) {
    const m = /^(.+?)\.choices\[(\d+)\]$/.exec(key);
    const c = m && hcEvents.get(m[1])?.choices?.[Number(m[2])];
    if (!c || effectFingerprint(c) !== fp || !healthPlusNoCost(c)) { hcStale++; fails.push(`health-plus-cost baseline "${key}": ไม่มีตัวเลือกนี้/ผลถูกแก้/มีต้นทุนแล้ว — ลบออกจาก health-cost-baseline.json`); }
  }
  const hcKey = Object.keys(HEALTH_COST_BASELINE)[0];
  const [, hcId, hcIdx] = /^(.+?)\.choices\[(\d+)\]$/.exec(hcKey);
  const hcRun = (mut) => {
    const e = structuredClone(hcEvents.get(hcId));
    mut(e.choices[Number(hcIdx)]);
    return lintDocs([{ file: 'hc-baseline-case.yaml', doc: { events: [e] } }], ctx).filter((p) => p.rule === 'health-plus-cost').length;
  };
  const hcSite = (c) => (isObj(c.effects) && c.effects.health > 0 ? c : (c.outcomes ?? []).find((o) => o.effects?.health > 0));
  if (hcRun(() => {})) fails.push(`health-plus-cost baseline: ${hcKey} ไม่แก้อะไรต้องผ่าน`);
  if (hcRun((c) => { c.text = `${c.text} (แก้ถ้อยคำ)`; c.hint = 'แก้ hint'; })) fails.push(`health-plus-cost baseline: ${hcKey} แก้แค่ข้อความต้องยังผ่าน`);
  if (!hcRun((c) => { hcSite(c).effects.health += 1; })) fails.push(`health-plus-cost baseline: ${hcKey} แก้เลขหลอดแล้วต้องกลับมาถูกตรวจ`);
  if (!hcRun((c) => { hcSite(c).effects.money = { unit: 'income_x', amount: 0.1 }; })) fails.push(`health-plus-cost baseline: ${hcKey} เพิ่มเงินบวกต้องกลับมาถูกตรวจ`);
  rows.push(['health-plus-cost baseline', `${Object.keys(HEALTH_COST_BASELINE).length} ตัวเลือก · ค้างเปล่า ${hcStale} · ตัวควบคุมแก้ผล 2 แบบ + แก้ข้อความ 1 แบบ`]);
  // ด่าน afterlife-coverage ตรวจได้แค่ scene ที่มีเนื้อหา — ชุดจริงต้องมีครบทุก scene ไม่งั้นแกนเดินช่วงที่ 7 แล้วหาการ์ดไม่เจอ
  const open = SCENES.map((sc) => real.filter((e) => e.scene === sc && !e.when).length);
  rows.push(['ฉากระหว่างชาติ (ใบไม่มี when)', SCENES.map((sc, i) => `${sc} ${open[i]}`).join(' · ')]);
  SCENES.forEach((sc, i) => !open[i] && fails.push(`content/: ไม่มีฉาก ${sc} ที่ออกได้ทุกคน`));
} catch (err) {
  fails.push(err.message);
}

// การ์ดทวีป (06c-2) มีด่านแยก (รูปการ์ดต่างโลก) — กติกาเดียวกับข้างบน: isekai-bad/<กติกา>.yaml ตกด้วยกติกานั้นอย่างเดียว · ทุกกติกามีไฟล์ bad · ของจริงผ่าน
{
  const badDir = 'content-fixtures/isekai-bad/';
  const itemIdList = Object.keys(loadItems().list);
  const files = dir(badDir);
  for (const f of files) {
    const want = f.replace(/\.yaml$/, '');
    const got = [...new Set(lintIsekai([load(badDir, f)], itemIdList).map((p) => p.rule))];
    if (got.length !== 1 || got[0] !== want) fails.push(`isekai-bad/${f}: ต้องตกด้วย ${want} อย่างเดียว ได้ [${got.join(', ')}]`);
  }
  for (const { id } of ISEKAI_RULES) if (!files.includes(`${id}.yaml`)) fails.push(`กติกา ${id} ไม่มีไฟล์ isekai-bad ทดสอบ`);
  const real = lintIsekai(dir('content/isekai/').map((f) => load('content/isekai/', f)), itemIdList);
  for (const p of real) fails.push(`content/isekai: ${formatIsekaiProblem(p)}`);
  rows.push(['content/isekai/', `${real.length ? `ตก ${real.length} ข้อ` : 'ผ่าน'} · กติกา ${ISEKAI_RULES.length} · ไฟล์ bad ${files.length}`]);
  // ขั้นค่าซ้อนทับฝั่งต่างโลก (ใบ 15): การ์ดเดียวกันต่างแค่ช่องนี้ — ตกต้องตกด้วย isekai-overlap อย่างเดียว ผ่านต้องไม่มีปัญหาเลย
  const iskOverlapCard = (stage) => ({ id: 'overlap_case_isk', power: 'major', ch: [2], ...(stage !== undefined && { overlap_stage: stage }), title: 'ชื่อ', text: 'ข้อความ', choices: [{ t: 'ก', text: 'ผลก' }, { t: 'ข', text: 'ผลข' }] });
  const iskOverlapCases = [
    ['ไม่มีช่อง', undefined, true],
    ['[1, 4]', [1, 4], true],
    ['[0, 0]', [0, 0], true],
    ['ขั้น 5', [1, 5], false],
    ['ติดลบ', [-1, 2], false],
    ['ไม่ใช่จำนวนเต็ม', [1.5, 2], false],
    ['ข้อความ', ['1', 2], false],
    ['ตัวเลขเดียว', 1, false],
    ['จาก > ถึง', [3, 1], false],
  ];
  for (const [name, stage, pass] of iskOverlapCases) {
    const ps = lintIsekai([{ file: `isekai-overlap-case:${name}`, doc: { cards: [iskOverlapCard(stage)] } }]);
    const ok = pass ? !ps.length : ps.length > 0 && ps.every((p) => p.rule === 'isekai-overlap');
    if (!ok) fails.push(`isekai overlap_stage "${name}": ต้อง${pass ? 'ผ่าน' : 'ตกด้วย isekai-overlap'} ได้ [${ps.map(formatIsekaiProblem).join(' | ') || 'ผ่าน'}]`);
  }
  rows.push(['isekai overlap_stage ตก/ผ่าน', `${iskOverlapCases.length} เคส`]);
  // การ์ดญาติหลงมิติ (world-overlap 27): {kin} บนการ์ดที่ไม่กรองรายชื่อคนตาย = พังตอนแทนชื่อ
  const iskKinCases = [
    ['kin: true ใช้ {kin} {kinrole}', { kin: true, text: '{kinrole}{kin}' }, null],
    ['kin: false', { kin: false }, 'isekai-shape'],
    ['kin ข้อความ', { kin: 'yes' }, 'isekai-shape'],
    ['ไม่มี kin แต่ใช้ {kin}', { text: '{kin}' }, 'isekai-fill'],
    ['ไม่มี kin แต่ใช้ {kinrole}', { text: '{kinrole}' }, 'isekai-fill'],
  ];
  for (const [name, patch, rule] of iskKinCases) {
    const ps = lintIsekai([{ file: `isekai-kin-case:${name}`, doc: { cards: [{ ...iskOverlapCard(), ...patch }] } }]);
    const ok = rule ? ps.length > 0 && ps.every((p) => p.rule === rule) : !ps.length;
    if (!ok) fails.push(`isekai kin "${name}": ต้อง${rule ? `ตกด้วย ${rule}` : 'ผ่าน'} ได้ [${ps.map(formatIsekaiProblem).join(' | ') || 'ผ่าน'}]`);
  }
  rows.push(['isekai kin ตก/ผ่าน', `${iskKinCases.length} เคส`]);
  // หมวดทรยศ (isekai ใบ 09): ไฟล์ตัวควบคุม isekai-merit เปลี่ยนเฉพาะหมวด — betrayal ต้องผ่าน หมวดที่ไม่มียังต้องตก
  const bm = load(badDir, 'isekai-merit.yaml');
  const withCat = (cat) => lintIsekai([{ ...bm, doc: { ...bm.doc, cards: bm.doc.cards.map((c) => ({ ...c, choices: c.choices.map((x) => (x.merit ? { ...x, merit: [{ cat, level: 2 }] } : x)) })) } }]).map((p) => p.rule);
  const bt = { betrayal: withCat('betrayal'), nope: withCat('nope') };
  if (bt.betrayal.length || bt.nope.join() !== 'isekai-merit') fails.push(`isekai-merit หมวดทรยศ: betrayal [${bt.betrayal}] · nope [${bt.nope}]`);
  rows.push(['isekai-merit หมวดทรยศ', 'betrayal ผ่าน · หมวดที่ไม่มีตก']);
}

// ต้นไม้โฟกัส (ใบ 03): ทะเบียนผิดรูปต้องตก (ขอบชี้โหนดที่ไม่มี · วนเป็นวง · หมวด/ช่วงวัย/ผลผิด) · ทะเบียนถูกรูปต้องผ่าน · ของจริงต้องผ่าน
{
  const ALL_STAGES = ['เด็ก', 'วัยรุ่น', 'หนุ่มสาว', 'ทำงาน', 'กลางคน', 'ชรา'];
  const node = (over = {}) => ({ name: 'โหนดทดสอบ', branch: 'occ', size: 's', stages: ALL_STAGES, pre: [], years: 2, cards: 1, cat: ['belief'], fx: { happiness: 1 }, light: { happiness: 1 }, roll: 1, ...over });
  const gate = (over = {}) => ({ title: 'ด่านทดสอบ', text: 'ถึงทางแยกของโหนดทดสอบ', results: [{ text: 'ทางหนึ่ง', fx: { happiness: 1 } }, { text: 'อีกทางหนึ่ง', fx: { knowledge: 1 } }], ...over });
  const doc = (nodes, over = {}) => ({ year_scale: 0.25, light_unit: { s: 0.007, b: 0.014, k: 0.025 }, roll_k: 0.1, card_mul: 1.25, budget: 0.5, nodes, ...over });
  const START = { base: 1, parent_branch: 1, class: { low: { occ: 1 }, mid: { occ: 1 }, high: { occ: 1 } }, job: { clerk: { occ: 1 } } };
  const treeCases = [
    ['good: สองโหนดต่อกัน', doc({ a: node(), b: node({ pre: ['a'] }) }), 0],
    ['bad: ขอบชี้โหนดที่ไม่มี', doc({ a: node({ pre: ['ghost'] }) }), 1],
    ['bad: ต้นทางชี้ตัวเอง', doc({ a: node({ pre: ['a'] }) }), 1],
    ['bad: ต้นทางวนเป็นวง', doc({ a: node({ pre: ['b'] }), b: node({ pre: ['a'] }) }), 1],
    ['bad: หมวดการ์ดไม่มีจริง', doc({ a: node({ cat: ['nope'] }) }), 1],
    ['bad: ช่วงวัยไม่มีจริง', doc({ a: node({ stages: ['วัยทอง'] }) }), 1],
    ['bad: ปีเป็นศูนย์', doc({ a: node({ years: 0 }) }), 1],
    ['bad: ผลเกินระดับ', doc({ a: node({ fx: { happiness: 5 } }) }), 1],
    ['bad: ชื่อมีตัวเลข', doc({ a: node({ name: 'โหนด 1' }) }), 1],
    // ใบ 04: ผลติดตัว · ทอย · อาชีพตรง · งบ
    ['good: โหนดแขนงงานผูกอาชีพ', doc({ a: node({ cat: ['work_money'], jobs: ['clerk'], job_roll: 1 }) }), 0],
    ['bad: ไม่มีระดับทอย', doc({ a: node({ roll: undefined }) }), 1],
    ['bad: jobs ไม่มี job_roll', doc({ a: node({ jobs: ['clerk'] }) }), 1],
    ['bad: job_roll ไม่มี jobs', doc({ a: node({ job_roll: 1 }) }), 1],
    ['bad: งบผลเบารวมเกินเพดาน', doc({ a: node() }, { budget: 0.001 }), 1],
    ['bad: card_mul ต่ำกว่า 1', doc({ a: node() }, { card_mul: 0.5 }), 1],
    ['ok: สนิม years 5 floor 0.5', doc({ a: node() }, { rust: { years: 5, floor: 0.5 } }), 0],
    ['bad: สนิม years 0', doc({ a: node() }, { rust: { years: 0, floor: 0.5 } }), 1],
    ['bad: สนิม floor 1 (ไม่จาง)', doc({ a: node() }, { rust: { years: 5, floor: 1 } }), 1],
    ['bad: สนิม floor 0 (หายหมด)', doc({ a: node() }, { rust: { years: 5, floor: 0 } }), 1],
    ['bad: สนิมไม่ใช่ตาราง', doc({ a: node() }, { rust: 5 }), 1],
    ['ok: หมดไฟ', doc({ a: node() }, { burnout: { years: 10, from: 18, happy: 3 } }), 0],
    ['bad: หมดไฟ years 0', doc({ a: node() }, { burnout: { years: 0, from: 18, happy: 3 } }), 1],
    ['bad: หมดไฟไม่มี from', doc({ a: node() }, { burnout: { years: 10, happy: 3 } }), 1],
    ['bad: หมดไฟ happy ติดลบ (กลายเป็นเพิ่มความสุข)', doc({ a: node() }, { burnout: { years: 10, from: 18, happy: -3 } }), 1],
    ['bad: หมดไฟไม่ใช่ตาราง', doc({ a: node() }, { burnout: 10 }), 1],
    ['ok: ลางถี่ขึ้น', doc({ a: node() }, { omen: { nodes: ['a'], gap: 3 } }), 0],
    ['bad: ลางถี่ขึ้น ชี้โหนดที่ไม่มี', doc({ a: node() }, { omen: { nodes: ['a', 'zz'], gap: 3 } }), 1],
    ['bad: ลางถี่ขึ้น ไม่มีโหนด', doc({ a: node() }, { omen: { nodes: [], gap: 3 } }), 1],
    ['bad: ลางถี่ขึ้น gap 0', doc({ a: node() }, { omen: { nodes: ['a'], gap: 0 } }), 1],
    ['bad: ลางถี่ขึ้น gap ไม่สั้นกว่าปกติ', doc({ a: node() }, { omen: { nodes: ['a'], gap: 5 } }), 1],
    ['ok: เสี่ยงรายปี', doc({ a: node({ risk: [{ chance: 0.06, kin: true, fx: { relations: -2 }, text: 'ผล' }] }) }), 0],
    ['ok: เสี่ยงเฉพาะปีที่มีงาน', doc({ a: node({ risk: [{ chance: 0.06, work: true, fx: { health: -1 }, text: 'ผล' }] }) }), 0],
    ['bad: เสี่ยง work ไม่ใช่ true', doc({ a: node({ risk: [{ chance: 0.06, work: false, fx: { health: -1 }, text: 'ผล' }] }) }), 1],
    ['bad: เสี่ยงไม่ใช่รายการ', doc({ a: node({ risk: { chance: 0.06, fx: { health: -1 }, text: 'ผล' } }) }), 1],
    ['bad: เสี่ยงรายการว่าง', doc({ a: node({ risk: [] }) }), 1],
    ['bad: เสี่ยงโอกาสเป็นร้อยละ', doc({ a: node({ risk: [{ chance: 6, fx: { health: -1 }, text: 'ผล' }] }) }), 1],
    ['bad: เสี่ยงให้ผลดี', doc({ a: node({ risk: [{ chance: 0.06, fx: { health: 1 }, text: 'ผล' }] }) }), 1],
    ['bad: เสี่ยงแตะเงิน', doc({ a: node({ risk: [{ chance: 0.06, fx: { money: -1 }, text: 'ผล' }] }) }), 1],
    ['bad: เสี่ยงไม่มีข้อความ', doc({ a: node({ risk: [{ chance: 0.06, fx: { health: -1 } }] }) }), 1],
    ['bad: เสี่ยงคีย์แปลก', doc({ a: node({ risk: [{ chance: 0.06, fx: { health: -1 }, text: 'ผล', family: true }] }) }), 1],
    ['ok: ประตูบนโหนดใหญ่', doc({ a: node({ size: 'b', gate: gate() }) }, { gates: ['a'] }), 0],
    ['bad: ประตูชี้โหนดที่ไม่มี', doc({ a: node() }, { gates: ['zz'] }), 1],
    ['bad: ประตูบนโหนดเล็ก', doc({ a: node() }, { gates: ['a'] }), 1],
    ['bad: ประตูเป็นตารางเก่า (โหนด → โฟกัส)', doc({ a: node({ size: 'b', gate: gate() }) }, { gates: { a: 'business' } }), 1],
    ['bad: ประตูว่าง', doc({ a: node() }, { gates: [] }), 1],
    // ใบ 05: การ์ดด่านโหนดใหญ่ · keystone
    ['good: โหนดใหญ่มีการ์ดด่าน 2 ทาง', doc({ a: node({ size: 'b', gate: gate() }) }), 0],
    ['bad: การ์ดด่านบนโหนดเล็ก', doc({ a: node({ gate: gate() }) }), 1],
    ['bad: การ์ดด่านทางเดียว', doc({ a: node({ size: 'b', gate: gate({ results: [{ text: 'ทางเดียว', fx: { happiness: 1 } }] }) }) }), 1],
    ['bad: การ์ดด่านผล 4 ทาง', doc({ a: node({ size: 'b', gate: gate({ results: Array.from({ length: 4 }, (_, i) => ({ text: `ทาง${'กขคง'[i]}`, fx: { happiness: 1 } })) }) }) }), 1],
    ['good: keystone ครบ', doc({ a: node({ size: 'k', keystone: true, warn: 'ได้แรงแต่เสียถาวร', cost: { health: -1 } }) }), 0],
    ['bad: keystone เป็นโหนดซ่อน', doc({ a: node({ size: 'k', keystone: true, hidden: true, warn: 'ได้แรงแต่เสียถาวร', cost: { health: -1 } }) }), 1],
    ['bad: keystone ไม่มีคำบอกข้อเสีย', doc({ a: node({ size: 'k', keystone: true, cost: { health: -1 } }) }), 1],
    ['bad: keystone ไม่มีข้อเสียถาวร', doc({ a: node({ size: 'k', keystone: true, warn: 'ได้แรงแต่เสียถาวร' }) }), 1],
    ['bad: keystone ข้อเสียเป็นค่าบวก', doc({ a: node({ size: 'k', keystone: true, warn: 'ได้แรงแต่เสียถาวร', cost: { health: 1 } }) }), 1],
    // ใบ 06: ทุกวัย ≥1 โหนดที่เห็นต่อแขนง (ข้อ 44 61) · โหนดกลาง (and) · nolight
    ['good: แขนงเดียวครอบทุกวันด้วยสองโหนด', doc({ a: node({ stages: ALL_STAGES.slice(0, 3) }), b: node({ stages: ALL_STAGES.slice(3), pre: ['a'] }) }), 0],
    ['bad: แขนงไม่มีโหนดในช่วงวัยหนึ่ง', doc({ a: node({ stages: ALL_STAGES.slice(0, 5) }) }), 1],
    ['bad: ช่วงวัยนั้นมีแต่โหนดซ่อน', doc({ a: node({ stages: ALL_STAGES.slice(0, 5) }), h: node({ stages: ['ชรา'], hidden: true, pre: ['a'] }) }), 1],
    ['good: โหนดกลางแม่สองแขนง', doc({ a: node(), x: node({ branch: 'know', cat: ['study'] }), m: node({ branch: 'mid', and: true, pre: ['a', 'x'], cat: ['belief', 'study'] }) }), 0],
    ['bad: โหนดกลางแม่แขนงเดียว', doc({ a: node(), b: node({ pre: ['a'] }), m: node({ branch: 'mid', and: true, pre: ['a', 'b'] }) }), 1],
    ['bad: โหนดกลางไม่มี and', doc({ a: node(), x: node({ branch: 'know', cat: ['study'] }), m: node({ branch: 'mid', pre: ['a', 'x'] }) }), 1],
    ['bad: โหนดในแขนงมี and', doc({ a: node(), b: node({ pre: ['a'], and: true }) }), 1],
    ['good: nolight ปลดตัวเลือกอย่างเดียว', doc({ a: node({ light: undefined, nolight: true, roll: 0 }) }), 0],
    ['bad: nolight แต่มี light', doc({ a: node({ nolight: true, roll: 0 }) }), 1],
    // ใบ 06: จุดเกิด (ข้อ 97)
    ['good: ตารางจุดเกิดครบแขนง', doc({ a: node() }, { start: START }), 0],
    ['bad: ตารางจุดเกิดขาดแขนง', doc({ a: node() }, { start: { ...START, class: { ...START.class, mid: {} } } }), 1],
    ['bad: ตารางจุดเกิดชี้แขนงที่ไม่มี', doc({ a: node() }, { start: { ...START, job: { clerk: { ghost: 1 } } } }), 1],
    ['bad: ตารางจุดเกิดแต้มติดลบ', doc({ a: node() }, { start: { ...START, class: { ...START.class, low: { occ: -1 } } } }), 1],
    ['good: meet พร้อม meet_mul', doc({ a: node({ meet: ['x_01'] }) }, { meet_mul: 1.5 }), 0],
    ['bad: meet ไม่มี meet_mul', doc({ a: node({ meet: ['x_01'] }) }), 1],
    ['bad: meet ว่าง', doc({ a: node({ meet: [] }) }, { meet_mul: 1.5 }), 1],
    ['bad: meet_mul ต่ำกว่า 1', doc({ a: node() }, { meet_mul: 0.5 }), 1],
    // ใบ 67: from_year (ปี พ.ศ. ที่โหนดเริ่มโผล่)
    ['good: from_year บนโหนดที่มีต้นทาง', doc({ a: node(), b: node({ pre: ['a'], from_year: 2559 }) }), 0],
    ['bad: from_year บนโหนดไม่มีต้นทาง', doc({ a: node({ from_year: 2559 }) }), 1],
    ['bad: from_year ไม่ใช่จำนวนเต็ม', doc({ a: node(), b: node({ pre: ['a'], from_year: '2559' }) }), 1],
    ['bad: from_year เป็นปี ค.ศ.', doc({ a: node(), b: node({ pre: ['a'], from_year: 2016 }) }), 1],
    ['bad: from_year เกินช่วง', doc({ a: node(), b: node({ pre: ['a'], from_year: 2800 }) }), 1],
    ['bad: keystone สองตัวในแขนงเดียว', doc({ a: node({ size: 'k', keystone: true, warn: 'ข้อเสีย', cost: { health: -1 } }), b: node({ size: 'k', keystone: true, warn: 'ข้อเสีย', cost: { health: -1 } }) }), 1],
  ];
  for (const [name, d, want] of treeCases) {
    const ps = checkTree(d);
    if ((ps.length > 0) !== (want > 0)) fails.push(`tree "${name}": ต้อง${want ? 'ตก' : 'ผ่าน'} ได้ [${ps.join(' | ') || 'ผ่าน'}]`);
  }
  const real = checkTree(parse(readFileSync(new URL('content/rules/tree.yaml', root), 'utf8')));
  if (real.length) fails.push(`content/rules/tree.yaml ไม่ผ่าน: ${real.join(' | ')}`);
  const meetDoc = doc({ a: node({ meet: ['x_01'] }) }, { meet_mul: 1.5 });
  if (checkTree(meetDoc, null, new Set(['x_01'])).length) fails.push('tree meet: การ์ดที่มีจริงต้องผ่าน');
  if (!checkTree(meetDoc, null, new Set(['y_01'])).length) fails.push('tree meet: ชี้การ์ดที่ไม่มีต้องตก');
  // ใบ 67: โหนด from_year ก่อนปีไม่โผล่ · ปีนั้นโผล่ · เซฟไม่มี birthYear เปิดเหมือนเดิม · ไม่เป็นต้นแขนง
  {
    const d = { a: node({ stages: ALL_STAGES }), b: node({ pre: ['a'], from_year: 2559, stages: ALL_STAGES }) };
    const h = (birthYear, age) => ({ birthYear, age, tree: { done: { a: 20 } } });
    const yr = [[2558, false], [2559, true], [2560, true]];
    for (const [y, want] of yr) {
      const got = treeOpen(h(y - 30, 30), d.b, 'b', 'ทำงาน');
      if (got !== want) fails.push(`tree from_year: ปี ${y} ต้อง${want ? 'เปิด' : 'ปิด'} ได้ ${got}`);
    }
    if (!treeOpen({ age: 30, tree: { done: { a: 20 } } }, d.b, 'b', 'ทำงาน')) fails.push('tree from_year: เซฟไม่มี birthYear ต้องเปิด');
    if (treeOffers(h(2528, 30), d, 'ทำงาน').includes('b')) fails.push('tree from_year: treeOffers ปี 2558 ต้องไม่เสนอ');
    if (treeStartNode({ b: { ...d.b, pre: [], branch: 'x' } }, 'x') !== null) fails.push('tree from_year: โหนด from_year ต้องไม่เป็นต้นแขนง');
    rows.push(['ต้นไม้ from_year ปีโผล่', '5 เคส']);
  }
  rows.push(['ต้นไม้โฟกัส ทะเบียนตก/ผ่าน', `${treeCases.length} เคส + ของจริง`]);
  // โหนดนิสัยวัยเด็ก (ใบ ft07): natures.<id>.nodes ต้องชี้โหนดจริง · โหนดเดียวผูกนิสัยเดียว · node_pts จำนวนเต็ม ≥ 1
  const focusDoc = () => parse(readFileSync(new URL('content/rules/nature.yaml', root), 'utf8'));
  const treeIds = Object.keys(parse(readFileSync(new URL('content/rules/tree.yaml', root), 'utf8')).nodes);
  const focusCases = [
    ['good: ของจริง', (d) => d, 0],
    ['bad: nodes ชี้โหนดที่ไม่มี', (d) => { d.natures.calm.nodes = ['ghost']; return d; }, 1],
    ['bad: โหนดเดียวผูกสองนิสัย', (d) => { d.natures.bold.nodes = [...d.natures.bold.nodes, d.natures.calm.nodes[0]]; return d; }, 1],
    ['bad: node_pts เป็น 0', (d) => { d.node_pts = 0; return d; }, 1],
    ['bad: ไม่มี node_pts', (d) => { delete d.node_pts; return d; }, 1],
    ['bad: why ขาดคำฝั่งค่าต่ำ', (d) => { delete d.why.stat.health.low; return d; }, 1],
    ['bad: why พูดถึงบุญ', (d) => { d.why.tree = 'เพราะบุญเก่าหนุน'; return d; }, 1],
    ['bad: why มีตัวเลข', (d) => { d.why.flag.sporty = 'เพราะคุณเล่นกีฬามา 9 ปี'; return d; }, 1],
    ['bad: why ไม่ขึ้นต้นเพราะ', (d) => { d.why.tree = 'คุณทุ่มเทมาทางนี้'; return d; }, 1],
    ['bad: why ค่าสถานะที่ไม่มี', (d) => { d.why.stat.luck = { high: 'เพราะดวง', low: 'เพราะดวง' }; return d; }, 1],
  ];
  for (const [name, mut, want] of focusCases) {
    const ps = checkNature(mut(focusDoc()), { treeNodes: treeIds });
    if ((ps.length > 0) !== (want > 0)) fails.push(`focus nature "${name}": ต้อง${want ? 'ตก' : 'ผ่าน'} ได้ [${ps.join(' | ') || 'ผ่าน'}]`);
  }
  rows.push(['นิสัยวัยเด็ก nodes ตก/ผ่าน', `${focusCases.length} เคส`]);
}

// ใบ 19: ธงตั้งแล้วไม่มีใครอ่าน = เตือน ไม่ตกด่าน · เคสล็อกว่าผู้อ่านแต่ละชนิดนับจริง
{
  const card = (extra) => ({ file: 'unread-case', e: { id: 'unread_01', choices: [{ id: 'a', sets_flags: ['zz_flag'] }], ...extra } });
  const names = (events, c = {}) => unreadFlags(events, c).map((x) => x.flag);
  const reader = (extra) => ({ file: 'unread-case', e: { id: 'unread_02', ...extra } });
  const cases = [
    ['เตือน: ไม่มีใครอ่าน', [card()], {}, true],
    ['เตือน: ตั้งในผลสุ่ม', [card({ choices: [{ id: 'a', outcomes: [{ sets_flags: ['zz_flag'] }] }] })], {}, true],
    ['เตือน: แค่ล้างธง', [card(), reader({ choices: [{ id: 'a', clears_flags: ['zz_flag'] }] })], {}, true],
    ['เตือน: ชื่อยาวกว่าในแกน', [card()], { engineSrc: "st.flags.zz_flag_two || has('zz_flag_two')" }, true],
    ['ไม่เตือน: when.flags', [card(), reader({ when: { flags: { has: ['zz_flag'] } } })], {}, false],
    ['ไม่เตือน: requires.flags.not', [card(), reader({ choices: [{ id: 'a', requires: { flags: { not: ['zz_flag'] } } }] })], {}, false],
    ['ไม่เตือน: hide_if.flags', [card(), reader({ choices: [{ id: 'a', hide_if: { flags: { not: ['zz_flag'] } } }] })], {}, false],
    ['ไม่เตือน: ตัวคูณของผลสุ่ม', [card(), reader({ choices: [{ id: 'a', outcomes: [{ multipliers: { flags: { zz_flag: 2 } } }] }] })], {}, false],
    ['ไม่เตือน: parent_flags', [card(), reader({ when: { parent_flags: { has: ['zz_flag'] } } })], {}, false],
    ['ไม่เตือน: แกนอ่านด้วยชื่อในเครื่องหมายคำพูด', [card()], { engineSrc: "const WATCH = ['zz_flag'];" }, false],
    ['ไม่เตือน: แกนอ่านด้วย .ชื่อ', [card()], { engineSrc: 'if (st.flags.zz_flag) go();' }, false],
    ['ไม่เตือน: กติกา content/rules', [card()], { ruleDocs: [{ interludes: [{ cond: { flagsHas: ['zz_flag'] } }] }] }, false],
    ['ไม่เตือน: อยู่ทะเบียนยกเว้น', [card()], { ok: { zz_flag: 'ปูเรื่องไว้' } }, false],
  ];
  for (const [name, events, c, want] of cases) {
    const got = names(events, c);
    if (got.includes('zz_flag') !== want) fails.push(`flag-unread "${name}": ต้อง${want ? 'เตือน' : 'ไม่เตือน'} ได้ [${got.join(', ')}]`);
  }
  const prefixed = [{ file: 'unread-case', e: { id: 'unread_03', choices: [{ id: 'a', sets_flags: ['zz_pre:x_01'] }] } }];
  if (names(prefixed, { engineSrc: 'has(`zz_pre:${id}`)' }).length) fails.push('flag-unread: ธงมีคำนำหน้าที่แกนประกอบเองต้องไม่เตือน');
  const real = flagUnreadContext();
  // ตัวควบคุมบนของจริง: ธงที่แกนอ่านเองต้องไม่ติดรายการ แม้ไม่มีการ์ดไหนอ่าน
  if (names([{ file: 'unread-case', e: { id: 'unread_04', choices: [{ id: 'a', sets_flags: ['married'] }] } }], real).length) fails.push('flag-unread: married แกนอ่านอยู่ ต้องไม่เตือน');
  // ธงที่ชุดตัวเลือกการ์ดผลตั้ง/อ่านต้องนับ — ห่อชุดเป็นการ์ดเทียมทางเดียวกับของจริงข้างล่าง
  const withResultDocs = (events, doc) => [...events, ...checkResultChoices(doc, new Set(events.map((x) => x.e.id))).docs.flatMap(({ file, doc: d }) => d.events.map((e) => ({ file, e })))];
  const rcChoice = (c) => ({ text: 'ไปต่อ', effects: { happiness: 1 }, ...c });
  const rcSet = (c) => ({ sets: { loot: [{ choices: [rcChoice(c), rcChoice(), rcChoice(), rcChoice()] }] } });
  const rcCases = [
    ['เตือน: ชุดการ์ดผลตั้งธง', withResultDocs([], rcSet({ sets_flags: ['zz_flag'] })), true],
    ['เตือน: ผลสุ่มของชุดตั้งธง', withResultDocs([], rcSet({ outcomes: [{ weight: 1, text: 'ได้', sets_flags: ['zz_flag'] }, { weight: 1, text: 'ไม่ได้' }] })), true],
    ['ไม่เตือน: ชุดตั้ง การ์ดอ่าน', withResultDocs([reader({ when: { flags: { has: ['zz_flag'] } } })], rcSet({ sets_flags: ['zz_flag'] })), false],
  ];
  for (const [name, events, want] of rcCases) {
    if (names(events).includes('zz_flag') !== want) fails.push(`flag-unread "${name}": ต้อง${want ? 'เตือน' : 'ไม่เตือน'}`);
  }
  const docs = dir('content/').map((f) => load('content/', f));
  const events = withResultDocs(docs.flatMap(({ file, doc }) => (doc.events ?? []).map((e) => ({ file, e }))), parse(readFileSync(new URL(RESULT_FILE, root), 'utf8')));
  const unread = unreadFlags(events, real);
  rows.push(['flag-unread เคสเตือน/ไม่เตือน', `${cases.length + rcCases.length + 2} เคส`]);
  console.log(`เตือน: flag-unread ธงตั้งแล้วไม่มีใครอ่าน ${unread.length} ธง (ไม่ตก · ตั้งใจปูไว้ = ใส่ unread_ok ใน content/rules/flags.yaml พร้อมเหตุผล)`);
  for (const { flag, sites } of unread) console.log(`  ${flag} · ตั้ง ${sites.length} จุด · เช่น ${sites[0].file} ${sites[0].id}`);
}

// ใบ 61: หน่วยเงิน owed ต้องบอกชนิดหนี้ที่มีจริง · หน่วยอื่นห้ามมี kind
for (const [m, want] of [
  [{ unit: 'owed', kind: 'credit_card', amount: 1 }, true],
  [{ unit: 'owed', amount: 1 }, false],
  [{ unit: 'owed', kind: 'no_such_debt', amount: 1 }, false],
  [{ unit: 'income_x', kind: 'credit_card', amount: 1 }, false],
]) if (isMoney(m) !== want) fails.push(`หน่วยเงิน ${JSON.stringify(m)} ต้อง${want ? 'ผ่าน' : 'ไม่ผ่าน'}`);
// ใบ 61: when.owes เป็นลิสต์ไม่ว่างของชนิดหนี้ที่มีจริง ทั้งตรง ๆ และใน not
{
  const card = { id: 'owes_case_01', type: 'A', stage: 'ทำงาน', years: [2515, 2650], text: 'ข้อความการ์ด', choices: ['ตกลง', 'ทางอื่น 2', 'ทางอื่น 3', 'ทางอื่น 4'].map((text) => ({ text, merit: [{ cat: 'neutral' }] })) };
  const cases = [
    [['credit_card'], true],
    [['credit_card', 'bank_loan'], true],
    [['credit_crad'], false],
    [['credit_card', 'no_such_debt'], false],
    [[], false],
    ['credit_card', false],
    [true, false],
  ];
  for (const [owes, want] of cases) for (const [at, when] of [['when.owes', { owes }], ['when.not.owes', { not: { owes } }]]) {
    const ps = lintDocs([{ file: 'owes-case', doc: { events: [{ ...card, when }] } }], ctx).filter((p) => JSON.stringify(p).includes(at));
    if ((ps.length === 0) !== want) fails.push(`${at} ${JSON.stringify(owes)} ต้อง${want ? 'ผ่าน' : 'ไม่ผ่าน'} ได้ ${JSON.stringify(ps)}`);
  }
  rows.push(['when.owes ชนิดหนี้ถูก/ผิดรูป', `${cases.length * 2} เคส`]);
}
// ชุดตัวเลือกการ์ดผล: ด่านของชุด + กติกาการ์ดเดิมต้องเห็นการ์ดเทียม
{
  const choice = (extra) => ({ text: 'ไปต่อ', effects: { happiness: 1 }, ...extra });
  const four = (c) => [choice(c), choice(), choice(), choice()];
  const set = (c, key = 'good/health') => ({ sets: { [key]: [{ choices: four(c) }] } });
  const money = (amount, unit = 'income_x') => ({ unit, amount });
  const odds = (effects) => ({ effects: undefined, outcomes: [{ weight: 1, text: 'ได้', effects }, { weight: 1, text: 'ไม่ได้' }] });
  const run = (doc) => {
    const r = checkResultChoices(doc, new Set(['real_01']));
    return [...new Set([...r.problems, ...lintDocs(r.docs, ctx, RULES.filter((x) => x.event))].map((p) => p.rule))];
  };
  const cases = [
    ['ชุดถูกต้อง', set(), null],
    ['ชุดว่าง', { sets: {}, cards: {} }, null],
    ['ผลสุ่ม + หลายแบบตามวัย', { sets: { loot: [{ ages: [0, 12], choices: four(odds({ knowledge: 1 })) }, { choices: four() }] } }, null],
    ['เงินตรงเพดาน', set({ effects: { money: money(0.5) } }), null],
    ['ทับด้วยรหัสการ์ดจริง', { cards: { real_01: [{ choices: four() }] } }, null],
    ['ทับด้วยการ์ดที่แกนสร้าง', { cards: { promo_x: [{ choices: four() }] } }, null],
    ['คีย์รวมของตระกูลที่แกนสร้าง + แยกตามหมวด', { cards: { 'promo_*': [{ on: 'good', choices: four() }, { on: ['mid', 'bad/health'], choices: four() }, { choices: four() }] } }, null],
    ['คีย์รวมตามรหัสจริง', { cards: { 'real_*': [{ choices: four() }] } }, null],
    ['on ชื่อเต็มหมวด/ค่า', { cards: { real_01: [{ on: 'good/money', choices: four() }] } }, null],
    ['คีย์รวมสะกดผิด', { cards: { 'prmo_*': [{ choices: four() }] } }, 'result-card'],
    ['คีย์รวมไม่มี prefix', { cards: { '*': [{ choices: four() }] } }, 'result-card'],
    ['คีย์รวมดาวกลางคีย์', { cards: { 'pro*mo_': [{ choices: four() }] } }, 'result-card'],
    ['คีย์รวมดาวสองตัว', { cards: { 'promo_**': [{ choices: four() }] } }, 'result-card'],
    ['คีย์รวมไม่ตรงรหัสไหนเลย', { cards: { 'nope_*': [{ choices: four() }] } }, 'result-card'],
    ['on สะกดผิด', { cards: { real_01: [{ on: 'goood', choices: four() }] } }, 'result-on'],
    ['on หมวดมีแต่ค่าไม่มี', { cards: { real_01: [{ on: 'good/nope', choices: four() }] } }, 'result-on'],
    ['on หมวดที่ซอยค่าไม่ได้', { cards: { real_01: [{ on: 'loot/health', choices: four() }] } }, 'result-on'],
    ['on หลังตาย', { cards: { real_01: [{ on: 'afterlife', choices: four() }] } }, 'result-on'],
    ['on ว่าง', { cards: { real_01: [{ on: [], choices: four() }] } }, 'result-on'],
    ['on ในรายการมีตัวผิด', { cards: { real_01: [{ on: ['good', 'zzz'], choices: four() }] } }, 'result-on'],
    ['on ไม่ใช่ข้อความ', { cards: { real_01: [{ on: 5, choices: four() }] } }, 'result-on'],
    ['on ใช้บนชุดตามหมวดไม่ได้', { sets: { loot: [{ on: 'good', choices: four() }] } }, 'result-on'],
    ['ไม่ครบ 4', { sets: { loot: [{ choices: four().slice(1) }] } }, 'result-count'],
    ['การ์ดทับไม่ครบ 4', { cards: { real_01: [{ choices: four().slice(1) }] } }, 'result-count'],
    ['การ์ดทับไม่มีจริง', { cards: { nope_01: [{ choices: four() }] } }, 'result-card'],
    ['หมวดไม่มีในแกน', set({}, 'nope'), 'result-category'],
    ['ดีไม่ซอยค่า', set({}, 'good'), 'result-category'],
    ['หมวดอื่นซอยค่า', set({}, 'loot/health'), 'result-category'],
    ['หลังตาย', set({}, 'afterlife'), 'result-category'],
    ['ค่าเกิน ±1', set({ effects: { health: 2 } }), 'result-cap'],
    ['ผลสุ่มรวมเกิน ±1', set({ outcomes: odds({ happiness: 1 }).outcomes }), 'result-cap'],
    ['เกิน 2 ค่า', set({ effects: { health: 1, happiness: 1, knowledge: -1 } }), 'result-cap'],
    ['เงินเกิน', set({ effects: { money: money(-0.6) } }), 'result-cap'],
    ['เงินบาท', set({ effects: { money: money(1, 'fixed_baht') } }), 'result-money'],
    ['เงินเทา', set({ effects: { money: { ...money(0.1), grey: true } } }), 'result-money'],
    ['ห้าม promote', set({ effects: { happiness: 1, promote: true } }), 'result-effect'],
    ['ห้าม income_mult', set({ effects: { happiness: 1, income_mult: 1.1 } }), 'result-effect'],
    ['ห้าม grey_launder', set({ effects: { happiness: 1, grey_launder: 1 } }), 'result-effect'],
    ['ห้าม next', set({ next: 'real_01' }), 'result-key'],
    ['มีแต่ธง', set({ effects: undefined, sets_flags: ['married'] }), 'result-visible'],
    ['เห็นแต่ค่าซ่อน', set({ effects: { network: 1 } }), 'result-visible'],
    ['ข้อความปุ่มยาวใช้กติกาการ์ด', set({ text: 'ก'.repeat(MAX_LEN.choice + 1) }), 'text-length'],
  ];
  for (const [name, doc, want] of cases) {
    const got = run(JSON.parse(JSON.stringify(doc)));
    if (want ? !got.includes(want) : got.length) fails.push(`result-choices "${name}": ต้อง${want ? `ตกด้วย ${want}` : 'ผ่าน'} ได้ [${got.join(', ') || 'ผ่าน'}]`);
  }
  // ใบ 348: ด่านต้องส่ง on ต่อให้ engine (เคยทิ้งเงียบ ⇒ ทุกแบบถูกมองว่าไม่มี on แล้วสุ่มกัน) · ผ่าน loadContent จริง ไม่ใช่ข้อมูลสังเคราะห์
  {
    const kept = checkResultChoices({ cards: { real_01: [{ on: 'good', choices: four() }, { on: ['mid', 'bad/health'], choices: four() }, { choices: four() }] } }, new Set(['real_01'])).data.cards.real_01.map((v) => v.on);
    if (JSON.stringify(kept) !== JSON.stringify(['good', ['mid', 'bad/health'], undefined])) fails.push(`result-choices: checkResultChoices ทิ้ง on ของแบบ ได้ ${JSON.stringify(kept)}`);
    const raw = parse(readFileSync(new URL(RESULT_FILE, root), 'utf8')).cards ?? {};
    const real = loadContent().resultChoices.cards;
    for (const [key, variants] of Object.entries(raw)) if (JSON.stringify(variants.map((v) => v.on)) !== JSON.stringify((real[key] ?? []).map((v) => v.on))) fails.push(`result-choices: loadContent ทิ้ง on ของคีย์ ${key}`);
  }
  if (!isResultKey('mid') || !isResultKey('mid/money')) fails.push('result-choices: หมวดทั่วไปต้องใช้ได้ทั้งเปล่าและซอยค่า');
  if (!loadContent().resultChoices?.sets) fails.push('result-choices: loadContent ไม่คืน resultChoices');
  rows.push(['ชุดตัวเลือกการ์ดผล', `${cases.length + 2} เคส`]);
}

// ชื่อที่ src/ui import ต้องมีจริงในไฟล์ปลายทาง — build ต่อไฟล์เป็นสคริปต์เดียวแล้วตัด import ทิ้ง ชื่อหายจึงไม่พังตอน build แต่พังทั้งเกมตอนกด (bookAdd v0.6.55)
{
  const uiDir = new URL('src/ui/', root);
  const IMPORT = /import\s*\{([^}]*)\}\s*from\s*['"](\.[^'"]+)['"]/g;
  let n = 0;
  for (const f of readdirSync(uiDir).filter((x) => x.endsWith('.mjs')).sort()) {
    for (const [, names, spec] of readFileSync(new URL(f, uiDir), 'utf8').matchAll(IMPORT)) {
      const mod = await import(new URL(spec, new URL(f, uiDir)));
      for (const name of names.split(',').map((s) => s.trim().split(/\s+as\s+/)[0]).filter(Boolean)) {
        n++;
        if (!(name in mod)) fails.push(`ui-imports: src/ui/${f} import ${name} จาก ${spec} แต่ไฟล์นั้นไม่มี export ชื่อนี้ (MISSING ${name})`);
      }
    }
  }
  rows.push(['ui-imports (src/ui ← import)', `${n} ชื่อ`]);
}

// ---- B64 ป้ายเรื่องหนัก (heavy: turning/sad) + ตัวเลือกปั่น (silly: true): ตัวควบคุมทีละแบบ · คำเตือนนับการ์ดไม่มีตัวเลือกปั่น (ไม่ตก) ----
{
  const card = (extra = {}, silly) => ({ id: 'hv_case', type: 'A', category: 'family', stage: 'ทำงาน', years: [2500, 2650], weight: 1, text: 'ญาติมาถามว่าปีนี้จะกลับบ้านไหม', choices: [1, 2, 3, 4].map((i) => ({ text: `ทางเลือก ${i}`, merit: [{ cat: 'neutral' }], ...(silly !== undefined && i === 4 ? { silly } : {}) })), ...extra });
  const heavyCases = [
    ['turning', { heavy: ['turning'] }, 0], ['sad', { heavy: ['sad'] }, 0], ['ทั้งคู่', { heavy: ['turning', 'sad'] }, 0],
    ['ค่านอกรายการ', { heavy: ['funny'] }, 1], ['ซ้ำ', { heavy: ['sad', 'sad'] }, 1], ['ไม่ใช่รายการ', { heavy: 'sad' }, 1], ['รายการว่าง', { heavy: [] }, 1],
    ['การ์ดแกนสร้าง promo_', { id: 'promo_x', heavy: ['sad'] }, 1], ['การ์ดแกนสร้าง recruit_gov', { id: 'recruit_gov', heavy: ['sad'] }, 1], ['การ์ดแกนสร้าง job_offer', { id: 'job_offer', heavy: ['sad'] }, 1],
  ];
  for (const [name, extra, want] of heavyCases) {
    const ps = lintDocs([{ file: `heavy-case:${name}`, doc: { events: [card(extra)] } }], ctx).filter((p) => p.rule === 'heavy-tag');
    if ((ps.length > 0) !== (want > 0)) fails.push(`heavy-tag "${name}": ต้อง${want ? 'ตก' : 'ผ่าน'} ได้ [${ps.map((p) => p.msg).join(' | ') || 'ผ่าน'}]`);
  }
  for (const [name, silly, want] of [['silly true', true, 0], ['silly false', false, 1], ['silly "yes"', 'yes', 1]]) {
    const ps = lintDocs([{ file: `silly-case:${name}`, doc: { events: [card({}, silly)] } }], ctx).filter((p) => p.rule === 'heavy-tag');
    if ((ps.length > 0) !== (want > 0)) fails.push(`silly "${name}": ต้อง${want ? 'ตก' : 'ผ่าน'} ได้ [${ps.map((p) => p.msg).join(' | ') || 'ผ่าน'}]`);
  }
  rows.push(['heavy-tag/silly ตัวควบคุม', `${heavyCases.length + 3} เคส`]);
  // ใบ 138 ป้ายความหายากของการ์ด: ชั้นในชุดเดียวกับฉายา · ห้ามบนใบลาง/บรรยากาศ/การ์ดที่แกนสร้าง
  const rarityCases = [
    ['ตำนาน', { rarity: 'ตำนาน' }, 0], ['หายาก', { rarity: 'หายาก' }, 0], ['ทั่วไป', { rarity: 'ทั่วไป' }, 0],
    ['ชั้นไม่มี', { rarity: 'epic' }, 1], ['ไม่ใช่ข้อความ', { rarity: 2 }, 1], ['ว่าง', { rarity: '' }, 1],
    ['ใบลาง', { rarity: 'หายาก', herald_of: 'x' }, 1], ['บรรยากาศ', { rarity: 'ทั่วไป', ambient: true }, 1],
    ['การ์ดแกนสร้าง promo_', { id: 'promo_x', rarity: 'หายาก' }, 1], ['การ์ดแกนสร้าง recruit_gov', { id: 'recruit_gov', rarity: 'หายาก' }, 1], ['การ์ดแกนสร้าง job_offer', { id: 'job_offer', rarity: 'หายาก' }, 1],
  ];
  for (const [name, extra, want] of rarityCases) {
    const ps = lintDocs([{ file: `rarity-case:${name}`, doc: { events: [card(extra)] } }], ctx).filter((p) => p.rule === 'rarity-shape');
    if ((ps.length > 0) !== (want > 0)) fails.push(`rarity-shape "${name}": ต้อง${want ? 'ตก' : 'ผ่าน'} ได้ [${ps.map((p) => p.msg).join(' | ') || 'ผ่าน'}]`);
  }
  rows.push(['rarity-shape ตัวควบคุม', `${rarityCases.length} เคส`]);
  // ของใช้ครั้งเดียว (world-overlap 37): use_item อ้างได้เฉพาะของ use: true · การ์ดต้องเหลือปุ่มที่ไม่ใช้ของ
  const useCases = [
    ['ของใช้ครั้งเดียว', ['dg_flare'], 0], ['ของสวมใส่', ['dg_takrut'], 1], ['ไม่มีในทะเบียน', ['zz_item'], 1], ['ทุกปุ่มใช้ของ', ['dg_flare', 'dg_flare', 'dg_flare', 'dg_flare'], 1],
  ];
  for (const [name, ids, want] of useCases) {
    const extra = { choices: card().choices.map((c, i) => (ids[i] ? { ...c, use_item: ids[i] } : c)) };
    const ps = lintDocs([{ file: `use-case:${name}`, doc: { events: [card(extra)] } }], ctx).filter((p) => p.rule === 'use-item-shape');
    if ((ps.length > 0) !== (want > 0)) fails.push(`use-item-shape "${name}": ต้อง${want ? 'ตก' : 'ผ่าน'} ได้ [${ps.map((p) => p.msg).join(' | ') || 'ผ่าน'}]`);
  }
  rows.push(['use-item-shape ตัวควบคุม', `${useCases.length} เคส`]);
  // ตัวนับ: sad ข้าม · silly ผ่าน · ที่เหลือนับ · การ์ดไม่มีตัวเลือก (เล่าเรื่อง) ไม่นับ
  const g = sillyGaps([{ file: 'gap-case', doc: { events: [card({ id: 'a' }), card({ id: 'b' }, true), card({ id: 'c', heavy: ['sad'] }), card({ id: 'd', heavy: ['turning'] }), card({ id: 'e', choices: [] })] } }]);
  if (g.total !== 4 || g.missing.map((m) => m.id).join() !== 'a,d') fails.push(`silly-gaps: ต้องนับ 4 ขาด a,d ได้ total ${g.total} ขาด [${g.missing.map((m) => m.id)}]`);
  const real = dir('content/').map((f) => load('content/', f));
  const gap = sillyGaps(real);
  rows.push(['เตือน: การ์ดไม่มีตัวเลือกปั่น (silly)', `${gap.missing.length}/${gap.total} ใบ (ไม่ตก · ใบ 158 เปลี่ยนเป็นตก · ค่าเริ่มคือทุกใบ)`]);
}

// ---- ใบ 182 คำออฟฟิศในการ์ดวัยทำงาน: ด่านตก office-filter + ป้ายยกเว้น office_ok ต้องมีเหตุผล (ตก) ----
{
  const card = (extra = {}) => ({ id: 'of_case', type: 'A', category: 'work', stage: 'ทำงาน', years: [2500, 2650], weight: 1, text: 'กลางประชุมเช้าวันจันทร์ น้ำตาคุณไหลออกมาเองโดยไม่รู้ตัว', choices: [1, 2, 3, 4].map((i) => ({ text: `ทางเลือก ${i}`, merit: [{ cat: 'neutral' }] })), ...extra });
  const cases = [
    ['ไฟมอดกรองกว้าง service', { when: { occupation: ['service', 'clerk'] } }, 1],
    ['ไฟมอดกรองสาย trade', { when: { occupation: ['clerk'], ladder: ['trade', 'private'] } }, 1],
    ['ไม่มีตัวกรอง', {}, 1],
    ['กรองอาชีพออฟฟิศ + สาย none private (การ์ดไฟมอดจริง)', { when: { occupation: ['clerk', 'professional', 'manager', 'technician'], ladder: ['none', 'private'] } }, 0],
    ['กรองสาย gov อย่างเดียว', { when: { ladder: ['gov'] } }, 0],
    ['ใช้คำแทน {คนคุมงาน}', { text: 'กลางประชุม {คนคุมงาน} เรียกคุณเข้าไปคุย' }, 0],
    ['ยกเว้นพร้อมเหตุผล', { office_ok: 'ที่ประชุมหมู่บ้าน ไม่ใช่ออฟฟิศ' }, 0],
    ['ช่วงเด็กไม่นับ', { stage: 'เด็ก', years: [2500, 2650] }, 0],
    ['ไม่มีคำออฟฟิศ', { text: 'คุณเดินกลับบ้านตอนเย็น ฝนตกหนักจนรองเท้าเปียก' }, 0],
    ['วางแผนก่อน ไม่ใช่แผนก', { text: 'คุณนั่งวางแผนก่อนลงมือทำนาปีนี้' }, 0],
    ['ตัวควบคุม: แผนกจริงในประโยคเดียวกัน', { text: 'คุณนั่งวางแผนก่อน แล้วเดินไปบอกทั้งแผนก' }, 1],
  ];
  // ขอบพยางค์: [ข้อความ, คำ, ต้องเจอ]
  const words = [
    ['หัวหน้าแผนก', 'แผนก', true],
    ['ตัวแทนแผนกลงแข่ง', 'แผนก', true],
    ['วางแผนก่อน', 'แผนก', false],
    ['แผนการตลาด', 'แผนก', false],
    ['วางแผนก่อน ทั้งแผนกรู้', 'แผนก', true],
    ['สลิปเงินเดือนเดือนนี้', 'เงินเดือน', true],
    ['ไปประชุมเช้า', 'ประชุม', true],
  ];
  for (const [s, w, want] of words) if (hasWord(s, w) !== want) fails.push(`office-word "${s}" คำ ${w}: ต้อง${want ? 'เจอ' : 'ไม่เจอ'}`);
  for (const [name, extra, want] of cases) {
    const g = officeGaps([{ file: `office-case:${name}`, doc: { events: [card(extra)] } }]);
    if (g.missing.length !== want) fails.push(`office-gaps "${name}": ต้องค้าง ${want} ใบ ได้ ${g.missing.length}`);
  }
  for (const [name, ok, want] of [['เหตุผลปกติ', 'ที่ประชุมหมู่บ้าน', 0], ['สตริงว่าง', '', 1], ['สั้นเกิน', 'สั้น', 1], ['ไม่ใช่ข้อความ', true, 1]]) {
    const ps = lintDocs([{ file: `office-exempt:${name}`, doc: { events: [card({ office_ok: ok })] } }], ctx).filter((p) => p.rule === 'office-exempt');
    if ((ps.length > 0) !== (want > 0)) fails.push(`office-exempt "${name}": ต้อง${want ? 'ตก' : 'ผ่าน'} ได้ [${ps.map((p) => p.msg).join(' | ') || 'ผ่าน'}]`);
  }
  for (const [name, extra] of [['ไม่มีคำออฟฟิศ', { text: 'คุณเดินกลับบ้านตอนเย็น' }], ['ช่วงเด็ก', { stage: 'เด็ก' }]]) {
    const ps = lintDocs([{ file: `office-exempt:${name}`, doc: { events: [card({ office_ok: 'ที่ประชุมหมู่บ้าน', ...extra })] } }], ctx).filter((p) => p.rule === 'office-exempt');
    if (!ps.length) fails.push(`office-exempt "${name}": ป้ายยกเว้นที่ไม่จำเป็นต้องตก`);
  }
  for (const [name, extra, want] of cases) {
    const ps = lintDocs([{ file: `office-filter:${name}`, doc: { events: [card(extra)] } }], ctx).filter((p) => p.rule === 'office-filter');
    if (ps.length !== want) fails.push(`office-filter "${name}": ต้องตก ${want} ได้ ${ps.length}`);
  }
  rows.push(['คำออฟฟิศ ตัวควบคุม', `${cases.length * 2 + words.length + 6} เคส`]);
  const og = officeGaps(dir('content/').map((f) => load('content/', f)));
  if (og.missing.length) fails.push(`office-filter: ของจริงค้าง ${og.missing.length} ใบ (${og.missing.slice(0, 5).map((m) => m.id).join(' ')})`);
  rows.push(['คำออฟฟิศ การ์ดจริง', `${og.total} ใบมีคำ · ยกเว้น ${og.exempt} · ค้าง ${og.missing.length}`]);
}

// wed-gate (ใบ 174): count ที่เริ่มจาก 0 แปลว่าไม่มีแฟนก็เข้าเงื่อนไข จึงไม่นับเป็นตัวกั้น
for (const [name, count, want] of [['ไม่ระบุ count', undefined, 0], ['count [1, 1]', [1, 1], 0], ['count [0, 0]', [0, 0], 1], ['count [0, 1]', [0, 1], 1]]) {
  const e = { id: 'wed_gate_case', when: { family: [{ role: 'partner', alive: true, years: [1, 99], ...(count && { count }) }] }, choices: [{ text: 'ตกลง', sets_flags: ['married'] }] };
  const got = lintDocs([{ file: `wed-gate:${name}`, doc: { events: [e] } }], ctx).filter((p) => p.rule === 'wed-gate').length;
  if (got !== want) fails.push(`wed-gate "${name}": ต้องตก ${want} ได้ ${got}`);
}
rows.push(['wed-gate ตัวควบคุม count', '4 เคส']);
// ทุกทางที่ทำให้แต่งต้องถูกกั้นเท่ากัน · years เริ่ม 0 หรือไม่ระบุ = ยังไม่ครบปี ไม่นับเป็นตัวกั้น
{
  const makers = { 'ธง married': { sets_flags: ['married'] }, 'op marry': { family: [{ marry: 'partner' }] }, 'add spouse': { family: [{ add: 'spouse' }] } };
  const gates = [['years [1, 99]', [1, 99], 0], ['years [0, 99]', [0, 99], 1], ['ไม่ระบุ years', undefined, 1]];
  for (const [make, part] of Object.entries(makers)) for (const [name, years, want] of gates) {
    const e = { id: 'wed_gate_case', when: { family: [{ role: 'partner', alive: true, ...(years && { years }) }] }, choices: [{ text: 'ตกลง', ...part }] };
    const got = lintDocs([{ file: `wed-gate:${make}`, doc: { events: [e] } }], ctx).filter((p) => p.rule === 'wed-gate').length;
    if (got !== want) fails.push(`wed-gate "${make} · ${name}": ต้องตก ${want} ได้ ${got}`);
  }
  rows.push(['wed-gate ทางแต่ง × years', '9 เคส']);
}

const w = Math.max(...rows.map((r) => r[0].length));
for (const [a, b] of rows) console.log(`${a.padEnd(w)}  ${b}`);
console.log(`\nกติกา ${ruleIds.length} · ไฟล์ bad ${bad.length}`);
if (fails.length) {
  for (const f of fails) console.log(`  ✗ ${f}`);
  console.log(`ไม่ผ่าน ${fails.length} ข้อ`);
  process.exitCode = 1;
} else console.log('ผ่านทั้งหมด');
