// เฉลยการ์ด (B88): สร้างจาก content ทุกครั้งที่ build — ทุกตัวเลือก ทุกผลสุ่ม ค่าที่ขยับ เงิน บุญบาป และเงื่อนไขที่การ์ดออก
// ข้อยกเว้นกติกา "ไม่เผยบุญบาป" เจ้าของเคาะเฉพาะหน้าการ์ดรวม หลังกดดูผล (ข้อ 187) — ในเกมยังห้ามเหมือนเดิม
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { STAGES, STAT_LABELS, MERIT_LEVELS, MERIT_WEIGHTS, SIN_CATS, FLAG_CATS, TRACKS, REALMS, FAMILY_ROLE_NAMES, meritId, meritName, debtName, assetName, EXAM_PASS } from '../engine/index.mjs';
import { AFTER, esc, text, choiceText, catalogCard } from './catalog.mjs';
import { isekaiCatalogHtml, isekaiNav, isekaiBoxes } from './otherworld.mjs';
import { careerHtml, careerSim } from './career.mjs';
import { cadetHtml, cadetNav, readCadet } from './cadet-cards.mjs';
import { filterUi } from './catalog-ui.mjs';
import { TREE_VIEW_BRANCH } from '../ui/treeview.mjs';

const YEAR_ALL = [2400, 2700];
// เว็บไม่เฉลยการ์ดลับ (ข้อ 266) บอกแค่ว่ามี — ข้อความเจ้าของเคาะ
export const SECRET_REF = 'การ์ดลับ';
export const SECRET_NOTE = 'ยังมีการ์ดลับซ่อนอยู่ในเกม ไม่อยู่ในรายการนี้';
const sgn = (n) => (n > 0 ? `+${n}` : String(n).replace('-', '−'));
const num = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });
const list = (xs) => xs.join(', ');
// ค่าใดค่าหนึ่งก็ผ่าน — คั่นด้วย "หรือ" ไม่ให้ปนกับ · ที่คั่นเงื่อนไขซึ่งต้องผ่านทุกข้อ
const any = (xs) => xs.join(' หรือ ');
const range = ([a, b], unit = '') => (a === b ? `${a}${unit}` : `${a}–${b}${unit}`);
// วิธีดูแลพ่อแม่ (B167 when.filial) ตามคำที่ผู้เล่นเห็นบนตัวเลือก
const FILIAL_TH = { self: 'ดูแลเอง', share: 'แบ่งเวรกับญาติ', hire: 'จ้างคนดูแล', home: 'ส่งบ้านพักคนชรา', away: 'ไม่ได้ดูแลเอง' };

// ชื่อธงอ่านจากทะเบียนธงชุดเดียวกับด่าน lint · ธงมีพารามิเตอร์ (vow_open:xxx) ใช้คำอธิบายของชื่อหน้า
export function flagNames(root = new URL('../../', import.meta.url)) {
  const doc = parse(readFileSync(new URL('content/rules/flags.yaml', root), 'utf8'));
  // ธงบ้านเกิด (ใบ 105) ใช้ข้อความ tell บนการ์ดเกิดเป็นชื่อที่หน้าเฉลยแสดง
  return { ...doc.flags, ...Object.fromEntries(Object.entries(doc.home ?? {}).map(([k, v]) => [k, v.tell])), ...Object.fromEntries(Object.entries(doc.prefixes ?? {}).map(([k, v]) => [`${k}:`, v])) };
}

// ชื่อกลุ่มสาเหตุตายของ when.past_life.cause — อ่านไฟล์ข้อมูลเดียวกับที่ lint ตรวจ id
const CAUSE_TH = Object.fromEntries(Object.entries(JSON.parse(readFileSync(new URL('../../data/death-causes.json', import.meta.url), 'utf8')).groups).map(([k, g]) => [k, g.label]));
const PAST_CAUSE_TH = { ...CAUSE_TH, gone: 'หายไปต่างโลก' };

// ความจำชาติก่อน (ใบ 159) เป็นคำที่ผู้อ่านเฉลยเข้าใจ — any:false ใช้คู่ช่องอื่นไม่ได้ (lint)
function pastCond(p, L) {
  if (!p) return [];
  if (p.any === false) return ['ชีวิตแรก (ไม่มีชาติก่อน)'];
  const out = [];
  if (p.any) out.push('มีชาติก่อน');
  if (p.province) out.push(p.province === 'same' ? 'เกิดจังหวัดเดียวกับชาติก่อน' : 'เกิดคนละจังหวัดกับชาติก่อน');
  if (p.job) out.push(`ชาติก่อนทำงาน${any(p.job.map((o) => esc(L.occ(o))))}นานที่สุด`);
  if (p.cause) out.push(`ชาติก่อนจบด้วย${any(p.cause.map((c) => esc(PAST_CAUSE_TH[c] ?? c)))}`);
  if (p.realm) out.push(`เคยไป${any(p.realm.map((r) => REALMS.find((x) => x.id === r)?.name ?? r))}สักชาติ`);
  if (p.met_job !== undefined) out.push(p.met_job ? 'ตอนนี้ทำงานเดียวกับอาชีพหลักชาติก่อน' : 'ตอนนี้ไม่ได้ทำงานเดียวกับชาติก่อน');
  if (p.talent !== undefined) out.push(p.talent ? 'มีพรสวรรค์ติดชาติ' : 'ไม่มีพรสวรรค์ติดชาติ');
  if (p.treasure !== undefined) out.push(p.treasure ? 'มีสมบัติฝังรอในจังหวัดที่เกิด' : 'ไม่มีสมบัติฝังรอในจังหวัดที่เกิด');
  return out;
}

// ชื่อระบบอยู่ในไฟล์ข้อมูลแต่ loader ไม่ส่งต่อให้แกน (แกนใช้แค่ปีเริ่ม) — อ่านไฟล์เดียวกันตรง ๆ
export function systemNames(root = new URL('../../', import.meta.url)) {
  return Object.fromEntries(JSON.parse(readFileSync(new URL('data/system-starts.json', root), 'utf8')).systems.map((s) => [s.id, s.name]));
}

// ธงที่แกนตั้งเองไม่อยู่ในทะเบียนธงของเนื้อหา
const ENGINE_FLAGS = { [EXAM_PASS]: `สอบติด${TRACKS.uni.name}` };
// ค่า redeem ตาม REDEEM ของด่าน lint · light = แก้ตามกำลัง (ด่านบังคับให้ทุกการ์ดแก้บนมี)
const REDEEM_TH = { full: 'แก้ครบตามที่บน', light: 'แก้ตามกำลัง', defer: 'ผัดไว้ก่อน', none: 'ไม่แก้' };

const BELIEF_SHIFT_TH = { believe: 'ขยับไปทางเชื่อ', doubt: 'ขยับไปทางสงสัย', defile: 'ขยับแรงไปทางลบหลู่' };

function labels(content, flags, systems) {
  const occ = Object.fromEntries(content.era.finance.occupations.map((o) => [o.id, o.name]));
  const era = Object.fromEntries(content.era.events.map((e) => [e.id, e.name]));
  const from = Object.fromEntries(content.era.systems.map((s) => [s.id, s.from]));
  // id หลัง : แยกบนบาน/เครื่องรางแต่ละเรื่อง ผู้อ่านไม่ต้องรู้ — เก็บไว้ใน title ให้ชี้ตัวได้
  const flag = (f) => {
    const [head, id] = f.split(':');
    const name = ENGINE_FLAGS[f] ?? (id ? flags[`${head}:`] : flags[f]);
    return `<span class="fl" title="${esc(f)}">${esc(name ?? f)}</span>`;
  };
  const sys = (id) => `${esc(systems[id] ?? id)}${from[id] ? ` (พ.ศ. ${from[id]})` : ''}`;
  // none = ไม่ได้อยู่สายเลื่อนขั้นใด (แกนเทียบ st.ladder?.id ?? 'none')
  const ladders = content.era.careers?.ladders ?? {};
  const ladder = (id) => (id === 'none' ? 'ไม่อยู่สายเลื่อนขั้น' : ((n) => (n.startsWith('สาย') ? n : `สาย${n}`))(ladders[id]?.name ?? id));
  // นิสัยจากวัยเด็ก (B41) อยู่ในกติกาทุ่มเท content.nature.natures
  const nature = (id) => content.nature?.natures?.[id]?.name ?? id;
  const node = (id) => content.tree?.nodes?.[id]?.name ?? id;
  const tier = (b, n) => `แขนง${TREE_VIEW_BRANCH[b]?.name ?? b}ขั้น${content.craft.levels[n - 1].word}ขึ้นไป`;
  const craft = ({ skill, min }) => `ฝีมือ${content.craft.skills[skill].name}ถึงขั้น${content.craft.levels[min - 1].word}`;
  const craftWhen = ({ skill, min, max }) => {
    if (skill === 'any' && min === undefined && max === 1) return 'ยังไม่มีวิชาเด่น';
    const name = skill === 'any' ? 'ฝีมือด้านที่ฝึก' : `ฝีมือ${content.craft.skills[skill].name}`;
    const word = (n) => content.craft.levels[n - 1].word;
    const cap = max === undefined ? '' : max === 0 ? 'ยังไม่เคยฝึก' : `ไม่เกินขั้น${word(max)}`;
    return [name, min ? `ถึงขั้น${word(min)}` : '', cap].filter(Boolean).join(' ');
  };
  const spend = (id) => content.spending?.levels?.[id]?.name ?? id;
  const parties = content.era.careers?.office?.parties?.list ?? [];
  const party = (id) => (id === 'own' ? 'พรรคที่ตั้งเอง' : ((n) => (n.startsWith('พรรค') ? n : `พรรค${n}`))(parties.find((p) => p.id === id)?.name ?? id));
  return { spend, party, craft, craftWhen, tier, occ: (id) => occ[id] ?? id, era: (id) => era[id] ?? id, sys, flag, ladder, nature, node, kidPath: content.kidPath.names };
}

// เงินในผล: ตัวเลขเปล่า = บาทของปีนั้น · income_x = เท่าของเงินเก็บต่อปี · fixed_baht = บาทของปีอ้างอิง ปรับตามเงินเฟ้อ (moneyValue ในแกน)
function money(m) {
  if (typeof m === 'number') return `เงิน ${sgn(num(m))} บาท`;
  if (m.unit === 'income_x') return `เงิน ${sgn(num(m.amount))} เท่าของเงินเก็บต่อปี`;
  if (m.unit === 'wage_year') return `เงิน ${sgn(num(m.amount))} ปีของค่าแรงขั้นต่ำ`;
  if (m.unit === 'owed') return `เงิน ${sgn(num(m.amount))} เท่าของหนี้${debtName(m.kind)}ที่ค้าง`;
  if (m.unit === 'fixed_baht') return `เงิน ${sgn(num(m.amount))} บาท (ค่าเงินปี ${m.ref_year} ปรับตามเงินเฟ้อ)`;
  return `เงิน ${esc(JSON.stringify(m))}`;
}
const moneyAmount = (m) => (typeof m === 'number' ? `${num(m)} บาท` : m.unit === 'income_x' ? `${num(m.amount)} เท่าของเงินเก็บต่อปี` : m.unit === 'owed' ? `${num(m.amount)} เท่าของหนี้${debtName(m.kind)}ที่ค้าง` : m.unit === 'wage_year' ? `${num(m.amount)} ปีของค่าแรงขั้นต่ำ` : `${num(m.amount)} บาท (ค่าเงินปี ${m.ref_year})`);

function family(f, L) {
  const who = FAMILY_ROLE_NAMES[f.add ?? f.bond ?? f.die ?? f.leave] ?? f.add ?? f.bond ?? f.die ?? f.leave;
  if (f.cut) return 'ตัดขาดเพื่อน';
  if (f.adopt) return `รับ${FAMILY_ROLE_NAMES[f.adopt]}เป็นบุตรบุญธรรม`;
  if (f.add === 'stepchild') return `ได้${who}อายุ ${f.age} ปี`;
  if (f.add) return f.n ? `มี${who}เพิ่ม ${f.n} คน` : `ได้${who}: ${esc(f.kind ?? '')}${f.life ? ` (อายุขัย ${range(f.life, ' ปี')})` : ''}`;
  if (f.bond) return `ความผูกพันกับ${who} ${sgn(f.d)}`;
  if (f.tie) return `กับเพื่อนรุ่น: ${COHORT_TIE_TH[f.tie]}`;
  if (f.feud) return `กับเพื่อนรุ่น: ${COHORT_FEUD_TH[f.feud]}`;
  if (f.die) return `${who}ตาย`;
  if (f.leave) return `${who}จากไป`;
  if (f.path) return `ลูกได้ทางเรียน: ${esc(L.kidPath[f.path][f.pick])}`;
  if (f.far) return 'ลูกย้ายไปอยู่ไกล';
  if (f.back) return 'ลูกกลับมาอยู่ใกล้';
  return esc(JSON.stringify(f));
}

function effects(fx, L) {
  if (!fx) return [];
  const out = [];
  for (const k of Object.keys(STAT_LABELS)) if (k !== 'money' && fx[k] !== undefined) out.push(`${STAT_LABELS[k]} ${sgn(fx[k])}`);
  if (fx.money !== undefined) out.push(money(fx.money));
  if (fx.income_mult) out.push(`รายได้ ×${fx.income_mult}`);
  if (fx.edu_up) out.push('ยกวุฒิ 1 ขั้น');
  for (const [k, v] of Object.entries(fx.chronic ?? {})) out.push(`${STAT_LABELS[k]} ${sgn(v)} ระยะยาว`);
  if (fx.job) out.push(`ได้งาน${L.occ(fx.job)}`);
  if (fx.debt) out.push(`กู้${debtName(fx.debt.kind)} ${moneyAmount(fx.debt.amount)}`);
  if (fx.settle) out.push(`ปิด${debtName(fx.settle)}`);
  if (fx.invest) out.push(`ลงทุน${assetName(fx.invest.asset)} ${Math.round(fx.invest.share * 100)}% ของเงินเก็บ`);
  if (fx.complain) out.push('ร้องเรียนดอกโหด');
  if (fx.office_out) out.push('พ้นจากการเมือง (ถ้ายังมีตำแหน่ง)');
  return out.map(esc);
}

// บุญบาปเป็นแต้มที่ลงบัญชีจริง = น้ำหนักหมวด × น้ำหนักระดับ (merit.mjs) · หมวดที่เป็นธง (บนแล้วไม่แก้) ไม่มีระดับ ลงทั้งก้อนครั้งเดียว
function merit(tags) {
  return (tags ?? [])
    .map((t) => ({ id: meritId(t.cat), level: t.level }))
    .filter((t) => t.id !== 'neutral')
    .map(({ id, level }) => {
      const bad = SIN_CATS.includes(id);
      const pts = FLAG_CATS.includes(id) ? MERIT_WEIGHTS[id] : MERIT_WEIGHTS[id] * MERIT_LEVELS[level];
      return `<span class="m ${bad ? 'sin' : 'good'}">${bad ? 'บาป' : 'บุญ'} ${esc(meritName(id))}${FLAG_CATS.includes(id) ? '' : ` ระดับ ${level}`} (${bad ? '−' : '+'}${num(pts)})</span>`;
    });
}

function flagsLine(node, L) {
  const out = [];
  if (node.sets_flags?.length) out.push(`ติดตัว: ${list(node.sets_flags.map(L.flag))}`);
  if (node.clears_flags?.length) out.push(`หายไป: ${list(node.clears_flags.map(L.flag))}`);
  return out;
}

function mults(m, L) {
  if (!m) return [];
  const out = [];
  for (const [f, v] of Object.entries(m.flags ?? {})) out.push(`×${v} ถ้า${L.flag(f)}`);
  for (const [f, v] of Object.entries(m.parent_flags ?? {})) out.push(`×${v} ถ้ารุ่นก่อน${L.flag(f)}`);
  for (const [f, v] of Object.entries(m.home_flags ?? {})) out.push(`×${v} ถ้าบ้านเกิดมี ${L.flag(f)}`);
  for (const [k, v] of Object.entries(m.stats ?? {})) out.push(`×${v} เมื่อ${STAT_LABELS[k]}สูง (÷${v} เมื่อต่ำ)`);
  for (const [o, v] of Object.entries(m.occupation ?? {})) out.push(`×${v} ถ้าทำงาน${esc(L.occ(o))}`);
  for (const [c, v] of Object.entries(m.class ?? {})) out.push(`×${v} ถ้าฐานะ${esc(c)}`);
  for (const [s, v] of Object.entries(m.sex ?? {})) out.push(`×${v} ถ้าเพศ${esc(s)}`);
  for (const [k, v] of Object.entries(m.spend ?? {})) out.push(`×${v} ถ้าใช้จ่ายแบบ${esc(L.spend(k))}`);
  if (m.karma) out.push(`×${m.karma} เมื่อบุญมากกว่าบาป (÷${m.karma} เมื่อบาปมากกว่า)`);
  if (m.wish) out.push(`ยกกำลังตามระดับบัญชีบุญบาป (ฐาน ${m.wish})`);
  if (m.rank) out.push(`×${m.rank} ต่อขั้นตำแหน่งที่ไต่ขึ้น (ทบกัน)`);
  if (m.hunter_rank) out.push(`×${m.hunter_rank} ต่อขั้นนักล่าที่ไต่ขึ้น (ทบกัน)`);
  if (m.family_fame) out.push(`×${m.family_fame} ต่อระดับชื่อเสียงตระกูล (ทบกัน)`);
  if (m.overlap_stage !== undefined) out.push(`×${m.overlap_stage} ต่อขั้นค่าซ้อนทับ (ทบกัน)`);
  for (const k of Object.keys(MONEY_TH)) if (m[k]) out.push(`×${m[k].v} เมื่อ${moneyBound(k, m[k])}`);
  return out;
}

// อัตราส่วนเงินที่การ์ดเช็ก (moneyRatios ในแกน) — เกณฑ์เป็นเท่า ไม่ใช่บาท
const MONEY_TH = { money_x: 'เงินสดเทียบรายได้ปี', income_x: 'รายได้ต่อเดือนเทียบค่าแรงขั้นต่ำ', debt_x: 'หนี้สุทธิเทียบรายได้ปี' };
const moneyBound = (k, b) => [b.min !== undefined ? `${MONEY_TH[k]} ≥ ${b.min} เท่า` : '', b.max !== undefined ? `${MONEY_TH[k]} ≤ ${b.max} เท่า` : ''].filter(Boolean).join(' และ ');

function flagCond(f, L, who = '') {
  const out = [];
  for (const x of f?.has ?? []) out.push(`${who}มี ${L.flag(x)}`);
  for (const x of f?.not ?? []) out.push(`${who}ไม่มี ${L.flag(x)}`);
  return out;
}

const COURT_STAGE_TH = { met: 'เพิ่งเจอกัน', courting: 'กำลังจีบกัน' };
const PARENT_BY_SEX = { ชาย: 'พ่อ', หญิง: 'แม่' };
const COHORT_TIE_TH = { rival: 'แข่งกัน', respect: 'เคารพกัน', apart: 'ห่างกัน' };
const COHORT_FEUD_TH = { none: 'ยังไม่เคยแค้นกัน', honor: 'นับถือกัน', rival: 'เป็นคู่ปรับ', enemy: 'เป็นคู่อริ' };
function famCond(f, L) {
  const role = f.role === 'parent' && PARENT_BY_SEX[f.sex] ? PARENT_BY_SEX[f.sex] : `${FAMILY_ROLE_NAMES[f.role] ?? f.role}${f.sex ? `เพศ${esc(f.sex)}` : ''}`;
  const stage = f.stage === undefined ? '' : ` ที่${[].concat(f.stage).map((x) => COURT_STAGE_TH[x]).join('หรือ')}`;
  const tie = f.tie === undefined ? '' : ` ที่${[].concat(f.tie).map((x) => COHORT_TIE_TH[x]).join('หรือ')}`;
  const feud = f.feud === undefined ? '' : ` ที่${[].concat(f.feud).map((x) => COHORT_FEUD_TH[x]).join('หรือ')}`;
  const circle = `${f.second === undefined ? '' : f.second ? ' ที่ไม่ใช่เพื่อนรุ่น' : ' ที่เป็นเพื่อนรุ่น'}${f.opposite === undefined ? '' : f.opposite ? ' ต่างเพศกับคุณ' : ' เพศเดียวกับคุณ'}${f.kids === undefined ? '' : f.kids ? ' ที่มีลูก' : ' ที่ไม่มีลูก'}${f.dying === undefined ? '' : f.dying ? ' ที่จะจากไปปีหน้า' : ' ที่ยังไม่ถึงเวลาจากไป'}`;
  const softNo = f.softNo ? ' ที่คุณเคยบอกว่าเป็นได้แค่เพื่อน' : '';
  const died = f.died ? ` ที่จากไปตอนอายุ ${range(f.died, ' ปี')}` : '';
  const years = f.years ? ` จีบหรือคบมา ${range(f.years, ' ปี')}` : '';
  const bond = f.bond ? ` ผูกพัน ${range(f.bond)}` : '';
  const taught = f.taught === undefined ? '' : f.taught ? ' ที่เรียนวิชาจากคุณ' : ' ที่ไม่ได้เรียนวิชาจากคุณ';
  const kidPath = f.path ? ` ที่${Object.entries(f.path).map(([s, v]) => esc(L.kidPath[s][v])).join(' และ ')}` : '';
  const kidPathNot = f.path_not ? ` ที่ไม่ได้${Object.entries(f.path_not).flatMap(([s, v]) => [].concat(v).map((x) => esc(L.kidPath[s][x]))).join('หรือ')}` : '';
  const arranged = f.arranged ? 'ที่ผู้ใหญ่พามา' : '';
  const who = `${role}${arranged}${taught}${f.age ? ` อายุ ${range(f.age, ' ปี')}` : ''}${stage}${tie}${feud}${circle}${softNo}${died}${years}${bond}${kidPath}${kidPathNot}`;
  const alive = f.alive === undefined ? '' : f.alive ? 'ที่ยังอยู่' : 'ที่จากไปแล้ว';
  if (f.count) return f.count[1] === 0 ? `ไม่มี${who}${alive}` : `มี${who}${alive} ${range(f.count, ' คน')}`;
  return `มี${who}${alive}`;
}

function bound(k, b) {
  const name = STAT_LABELS[k] ?? k;
  return [b.min !== undefined ? `${name} ≥ ${b.min}` : '', b.max !== undefined ? `${name} ≤ ${b.max}` : ''].filter(Boolean).join(' และ ');
}

function conditions(e, L) {
  const w = e.when ?? {};
  const out = [];
  if (e.age !== undefined) out.push(`เมื่ออายุ ${e.age} ปี`);
  if (w.age) out.push(`อายุ ${range(w.age, ' ปี')}`);
  if (e.years && (e.years[0] !== YEAR_ALL[0] || e.years[1] !== YEAR_ALL[1])) out.push(`พ.ศ. ${range(e.years)}`);
  if (w.year) out.push(`พ.ศ. ${range(w.year)}`);
  if (e.era) out.push(`ช่วง${esc(L.era(e.era))}`);
  for (const s of e.systems ?? []) out.push(`หลังมี${L.sys(s)}`);
  if (w.region) out.push(`ภาค${any(w.region.map(esc))}`);
  if (w.province) out.push(`จังหวัด${any(w.province.map(esc))}`);
  if (w.religion) out.push(`ศาสนา${any(w.religion.map(esc))}`);
  if (w.sex) out.push(`เพศ${any(w.sex.map(esc))}`);
  if (w.identity) out.push(`อัตลักษณ์${any(w.identity.map(esc))}`);
  if (w.speech) out.push(`เพศที่ใช้พูด${any(w.speech.map(esc))}`);
  if (w.overlap_stage) out.push(`ค่าซ้อนทับขั้น ${range(w.overlap_stage)}`);
  if (w.kin_ghost) out.push(`ผีญาติ${any(w.kin_ghost.map((m) => (m === 'haunt' ? 'มาทวง' : 'มาเตือน')))}`);
  if (w.cond) out.push(`กำลังมีสภาวะชั่วคราว ${w.cond.map(esc).join(' + ')}`);
  if (w.ancestor) out.push('มีชาติก่อนในผังตระกูล');
  if (w.blood_heir) out.push('เล่นต่อเป็นผู้สืบสายเลือด');
  if (w.tree) out.push(`ปลดโหนดต้นไม้ ${w.tree.map((id) => esc(L.node(id))).join(' + ')} แล้ว`);
  if (w.in_office !== undefined) out.push(w.in_office ? 'ยังอยู่ในตำแหน่ง' : 'ไม่ได้ถือตำแหน่ง');
  if (w.party) out.push(`สังกัด${any(w.party.map((id) => esc(L.party(id))))}`);
  if (w.office_rank) out.push('ถือตำแหน่งการเมืองขั้นสูง');
  if (w.upright) out.push(`ปฏิเสธสินบนมาแล้ว ${w.upright.min} ครั้งขึ้นไป`);
  for (const [b, n] of Object.entries(w.tree_tier ?? {})) out.push(L.tier(b, n));
  if (w.teacher) out.push({ none: 'กำลังฝึกทักษะโดยไม่มีครู', has: 'กำลังฝึกกับครู', cut: 'ถูกตัดศิษย์' }[w.teacher]);
  if (w.secret_skill) out.push('มีวิชาถึงขั้นชำนาญ');
  if (w.craft) out.push(L.craftWhen(w.craft));
  if (w.craft_exam) out.push(w.craft_exam === 'pass' ? 'ความรู้กับฝีมือถึงเกณฑ์สอบ' : 'ความรู้กับฝีมือยังไม่ถึงเกณฑ์สอบ');
  if (w.dark_gate) out.push('ชาตินี้เลือกทางบาปเองมาแล้วหลายครั้ง');
  if (w.class) out.push(`ฐานะ${any(w.class.map(esc))}`);
  if (w.occupation) out.push(`ทำงาน${any(w.occupation.map((o) => esc(L.occ(o))))}`);
  if (w.ladder) out.push(any(w.ladder.map((l) => esc(L.ladder(l)))));
  if (w.working !== undefined) out.push(w.working ? 'ทำงานอยู่ปีนี้' : 'ไม่ได้ทำงานปีนี้');
  for (const k of Object.keys(MONEY_TH)) if (w[k]) out.push(moneyBound(k, w[k]));
  if (w.owes) out.push(`ยังค้างหนี้${any(w.owes.map(debtName))}`);
  if (w.edu) out.push(`วุฒิ${any(w.edu.map(esc))}`);
  if (w.school) out.push(`เรียน${any(w.school.map((s) => esc(TRACKS[s]?.name ?? (s === 'none' ? 'ไม่ได้เรียน' : s))))}`);
  for (const [k, b] of Object.entries(w.stats ?? {})) out.push(bound(k, b));
  for (const f of w.family ?? []) out.push(famCond(f, L));
  if (w.loss) out.push(w.loss.after ? `เสีย${any(w.loss.roles.map((r) => FAMILY_ROLE_NAMES[r] ?? r))}มาแล้ว ${w.loss.after}–${w.loss.within} ปี` : `เพิ่งเสีย${any(w.loss.roles.map((r) => FAMILY_ROLE_NAMES[r] ?? r))}${w.loss.within ? ` ภายใน ${w.loss.within} ปี` : 'ปีนี้'}`);
  if (w.kin_illness) {
    const k = w.kin_illness;
    out.push(`${any((k.roles ?? ['parent', 'spouse', 'child', 'grandchild']).map((r) => FAMILY_ROLE_NAMES[r] ?? r))}รู้แล้วว่าป่วยโรคเรื้อรัง${k.causes ? ` (${any(k.causes.map(esc))})` : ''}${k.left ? ` เหลือ ${range(k.left, ' ปี')}` : ''}`);
  }
  if (w.child_far) out.push(`มีลูก${w.child_far.far ? 'อยู่ไกล' : 'อยู่ใกล้'}${w.child_far.age ? ` อายุ ${range(w.child_far.age, ' ปี')}` : ''}${w.child_far.grandkids ? ' มีหลานแล้ว' : ''}`);
  if (w.illness) {
    const k = w.illness;
    out.push(`ตัวเองรู้แล้วว่าป่วยโรคเรื้อรัง${k.causes ? ` (${any(k.causes.map(esc))})` : ''}${k.left ? ` เหลือ ${range(k.left, ' ปี')}` : ''}`);
  }
  if (w.child_not_mine) out.push(`มีลูกที่ไม่ใช่ลูกทางสายเลือดของเรา${w.child_not_mine.age ? ` อายุ ${range(w.child_not_mine.age, ' ปี')}` : ''}`);
  if (w.ex_spouse) out.push(`ยังโสดหลังหย่า มีคู่เก่าที่ยังอยู่ หย่ามาแล้ว ${range(w.ex_spouse.within, ' ปี')} (คืนดีได้ครั้งเดียว)`);
  if (w.divorced) out.push(`ยังโสดหลังหย่า หย่ามาแล้ว ${range([w.divorced.after, w.divorced.within], ' ปี')}`);
  if (w.love_free) out.push('ไม่ใช่ปีที่เพิ่งหย่า');
  if (w.spouse) {
    const s = w.spouse;
    out.push(`มีคู่${s.status === 'apart' ? 'ที่แยกทางกันอยู่' : s.status === 'together' ? 'ที่อยู่ด้วยกัน' : ''}${s.bond ? ` ผูกพัน ${range(s.bond, '')}` : ''}${s.together ? ` อยู่ด้วยกัน ${range(s.together, ' ปี')}` : ''}${s.apart ? ` แยกทางมา ${range(s.apart, ' ปี')}` : ''}${s.wed ? ` แต่งปี ${range(s.wed, '')}` : ''}`);
  }
  if (w.filial) {
    const n = w.filial.n ?? [1, 99];
    out.push(`เคยดูแลพ่อแม่ ${n[1] >= 99 ? `${n[0]} ครั้งขึ้นไป` : range(n, ' ครั้ง')}${w.filial.way ? ` ครั้งล่าสุดแบบ${any(w.filial.way.map((x) => FILIAL_TH[x] ?? x))}` : ''}`);
  }
  out.push(...flagCond(w.flags, L));
  // ธงของพ่อแม่รุ่นก่อน ไม่ใช่ของตัวละคร — การ์ดจึงออกเฉพาะชีวิตที่เกิดเป็นลูกของรุ่นก่อน
  out.push(...flagCond(w.parent_flags, L, 'เกิดเป็นลูกของรุ่นก่อนที่'));
  // ธงบ้านเกิดสุ่มตอนเกิดใหม่ (ทายาทหนี้สืบจากรุ่นก่อน) — การ์ดออกเฉพาะชีวิตที่บ้านเป็นแบบนั้น
  out.push(...flagCond(w.home_flags, L, 'บ้านเกิด'));
  out.push(...pastCond(w.past_life, L));
  if (w.not) out.push(`ยกเว้นตอนที่ ${conditions({ when: w.not }, L).join(' และ ')}`);
  if (e.realm) out.push(`ไป${any(e.realm.map((r) => REALMS.find((x) => x.id === r)?.name ?? r))}`);
  if (e.repeat) out.push(`ออกซ้ำได้ ${e.repeat.max} ครั้ง เว้น ${e.repeat.gap} ปี`);
  if (e.weight !== undefined) out.push(`น้ำหนักในกองสุ่ม ${e.weight}`);
  return out;
}

function locks(q, L) {
  if (!q) return [];
  const out = [];
  if (q.money) out.push(`ต้องมีเงิน ${moneyAmount(q.money)}`);
  for (const [k, b] of Object.entries(q.stats ?? {})) out.push(bound(k, b));
  if (q.age) out.push(`อายุ${q.age.min !== undefined ? ` ≥ ${q.age.min}` : ''}${q.age.max !== undefined ? ` ≤ ${q.age.max}` : ''}`);
  if (q.edu) out.push(`จบ${esc(Array.isArray(q.edu) ? q.edu.join(' หรือ ') : q.edu)}`);
  for (const f of q.family ?? []) out.push(famCond(f, L));
  if (q.nature) out.push(`เป็นคน${esc(L.nature(q.nature))}`);
  if (q.isekai_lineage) out.push('ผังตระกูลมีรุ่นต่างโลก หรือชาตินี้เคยข้ามไปแล้วกลับบ้าน');
  if (q.craft) out.push(`${L.craft(q.craft)} (ไม่ถึง = ไม่เห็นปุ่ม)`);
  out.push(...flagCond(q.flags, L));
  const own = Object.entries(q.reasons ?? {}).map(([k, t]) => `ไม่ผ่าน${esc(k)}จอบอก "${esc(t)}"`).join(' · ');
  return [`เลือกได้เมื่อ ${out.join(' · ')}${q.reason ? ` · ไม่ผ่านจอบอก "${esc(q.reason)}"` : ''}${own ? ` · ${own}` : ''}`];
}

// การ์ดที่ถูกนัด/ต่อเรื่องบางใบไม่มีชื่อ — ใช้ต้นข้อความแทน และลิงก์ไปการ์ดนั้นบนหน้าเดียวกัน
function cardRef(id, byId) {
  const e = byId.get(id);
  // การ์ดลับ (ใบ 149): การ์ดอื่นนัด/ต่อไปหามันได้ แต่ชื่อกับต้นข้อความห้ามหลุด
  if (e?.secret_card) return SECRET_REF;
  const name = e?.title ?? (e ? `${[...e.text].slice(0, 24).join('')}…` : id);
  return e ? `<a href="#${esc(id)}">${text(name)}</a>` : esc(name);
}

function extras(node, L, byId) {
  const out = [...flagsLine(node, L)];
  for (const f of node.family ?? []) out.push(family(f, L));
  // ป้าย nature: บนตัวเลือกวัยเด็กสะสมแต้มนิสัย (B41) — หน้าเฉลยบอกว่าตัวเลือกไหนปั้นนิสัยอะไร
  if (node.nature) out.push(`แต้มนิสัย${esc(L.nature(node.nature))} +1`);
  for (const s of node.schedules ?? []) out.push(`นัดการ์ด ${cardRef(s.event, byId)} อีก ${range(s.after_years, ' ปี')}${s.chance < 1 ? ` (โอกาส ${Math.round(s.chance * 100)}%)` : ''}${s.wait ? ' · ถ้ายังออกไม่ได้จะรอจนออกได้' : ''}${s.closed ? ` · คนในนัดจากไปก่อน ออกการ์ด ${cardRef(s.closed, byId)} แทน` : ''}${s.heir ? ` · ตายก่อนถึงนัด ทายาทได้การ์ด ${cardRef(s.heir, byId)}` : ''}`);
  if (node.next) out.push(`ต่อด้วยการ์ด ${cardRef(node.next, byId)}`);
  if (node.redeem) out.push(`แก้บน: ${REDEEM_TH[node.redeem] ?? esc(node.redeem)}`);
  if (node.belief_shift) out.push(`ค่าความเชื่อซ่อน: ${BELIEF_SHIFT_TH[node.belief_shift] ?? esc(node.belief_shift)}`);
  if (node.intent) out.push(`เจตนา: ${node.intent === 'sincere' ? 'ทำด้วยใจ' : 'หวังผลตอบแทน'}`);
  return out;
}

const line = (cls, xs) => (xs.length ? `<p class="${cls}">${xs.join(' · ')}</p>` : '');

function outcomesHtml(c, L, byId) {
  const os = c.outcomes ?? [];
  if (!os.length) return '';
  const sum = os.reduce((s, o) => s + o.weight, 0);
  return `<ol class="out">${os
    .map((o) => {
      const pct = ((o.weight / sum) * 100).toFixed(2);
      return [
        `<li><p><b class="pct">${pct}%</b>${o.ok ? ' <span class="ok">สำเร็จ</span>' : ''} ${text(o.text)}</p>`,
        line('fx', [...effects(o.effects, L), ...merit(o.merit)]),
        line('mul', mults(o.multipliers, L)),
        line('ex', extras(o, L, byId)),
        '</li>',
      ].join('');
    })
    .join('')}</ol>`;
}

// ด้านหลังการ์ด: ชื่อการ์ดอยู่ด้านหน้าแล้ว ข้อความกับป้ายหมวดถูกแทนที่ตอนพลิก (ข้อ 237)
function back(e, L, byId) {
  const choices = e.choices
    .map((c) => {
      const all = merit(c.merit);
      return [
        `<li><p class="ch">${text(choiceText(c))}${c.hidden ? ' <small>(ซ่อนบนจอ)</small>' : ''}</p>`,
        c.result ? `<p>${text(c.result)}</p>` : '',
        line('lock', locks(c.requires, L)),
        line('fx', [...effects(c.effects, L), ...all]),
        !all.length && !(c.outcomes ?? []).some((o) => merit(o.merit).length) ? '<p class="nm">ไม่มีบุญบาป ไม่ว่าผลออกทางไหน</p>' : '',
        line('ex', extras(c, L, byId)),
        outcomesHtml(c, L, byId),
        '</li>',
      ].join('');
    })
    .join('');
  const cond = conditions(e, L);
  const odds = mults(e.multipliers, L);
  return [
    cond.length ? `<p class="when">ออกเมื่อ: ${cond.join(' · ')}</p>` : '',
    odds.length ? `<p class="when">โอกาสออก: ${odds.join(' · ')}</p>` : '',
    choices ? `<ol class="chs">${choices}</ol>` : '<p class="none">การ์ดเล่าเรื่อง ไม่มีตัวเลือก</p>',
  ].join('');
}

// ด้านหลังการ์ดบางใบ — ด่าน site-check วัดว่าถอดเงื่อนไขแล้วเฉลยเปลี่ยน
export function spoilerBacks(content, ids, flags = flagNames(), systems = systemNames()) {
  const L = labels(content, flags, systems);
  const byId = new Map(content.events.map((e) => [e.id, e]));
  return ids.map((id) => back(byId.get(id), L, byId));
}

// demo = เดโมการ์ดเล่นได้ (demo.mjs) วางหลังสารบัญ
export function catalogHtml(content, demo = '', flags = flagNames(), systems = systemNames(), sim = careerSim(), cadet = readCadet()) {
  const L = labels(content, flags, systems);
  const byId = new Map(content.events.map((e) => [e.id, e]));
  const open = content.events.filter((e) => !e.secret_card);
  const note = open.length < content.events.length ? `<p class="secret-note">${SECRET_NOTE}</p>\n` : '';
  const groups = [...STAGES.map((s) => s.name), AFTER].map((stage) => ({ stage, events: open.filter((e) => e.stage === stage) })).filter((g) => g.events.length);
  const nav = groups.map((g, i) => `<a href="#s${i}">${esc(g.stage)} <small>${g.events.length}</small></a>`).join('');
  const body = groups
    .map((g, i) => `<details id="s${i}" data-st="${esc(g.stage === AFTER ? 'ปรโลก' : g.stage)}"${i === 0 ? ' open' : ''}><summary>${esc(g.stage === AFTER ? 'ปรโลก (ระหว่างชาติ)' : `ช่วง${g.stage}`)} <small>${g.events.length} ใบ</small></summary><div class="grid">${g.events.map((e) => catalogCard(e, back(e, L, byId))).join('')}</div></details>`)
    .join('\n');
  // เฉลยที่ไม่ผูกการ์ดใบใด (ข้อ 187 207) ท้ายหน้า เปิดทีละกล่อง — ไม่มี <article> ด่านนับการ์ดจึงนับเท่าเดิม
  const career = careerHtml(content, L, sim);
  const more = `<section class="more" id="more">${career}<h2 id="isk-more">ต่างโลก</h2><div class="jobs">${isekaiBoxes(merit)}</div></section>`;
  return `<nav class="toc">${nav}${isekaiNav(groups.length)}${cadetNav(cadet)}${career ? '<a href="#career">เส้นทางงาน</a>' : ''}<a href="#isk-more">เฉลยต่างโลก</a></nav>\n${filterUi()}\n${note}${demo ? `${demo}\n` : ''}${body}\n${isekaiCatalogHtml(groups.length, merit)}\n${cadetHtml(cadet)}\n${more}`;
}
