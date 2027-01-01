// ด่าน build ของเนื้อหา: รันทุกกติกาครบรอบเดียวแล้วรายงานทุกข้อ (ไม่หยุดที่ข้อแรก)
// รูปข้อความ "<ไฟล์> · <id>[path] · <กติกา>: <อธิบาย>" เป็นสัญญากับหน้าตรวจของเจ้าของ — อย่าเปลี่ยนรูปเงียบ ๆ
import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'yaml';
import { rules as shape } from './shape.mjs';
import { rules as merit } from './merit.mjs';
import { rules as flags } from './flags.mjs';
import { rules as systems } from './systems.mjs';
import { rules as lore, loreHeadings } from './lore.mjs';
import { rules as belief } from './belief.mjs';
import { rules as afterlife } from './afterlife.mjs';
import { rules as kin } from './kin.mjs';
import { rules as natureRules } from './nature.mjs';
import { rules as office } from './office.mjs';
import { rules as religion } from './religion.mjs';
import { rules as infant } from './infant.mjs';
import { rules as party } from './party.mjs';
import { OWN_PARTY } from '../../engine/party.mjs';
import { isObj } from './util.mjs';
import { loadEra } from '../load.mjs';

const BASE_RULES = [...shape, ...merit, ...flags, ...systems, ...lore, ...belief, ...afterlife, ...kin, ...natureRules, ...office, ...religion, ...infant, ...party];

// กฎรายใบอ่านค่าเงื่อนไขจาก e.when ที่เดียว จึงวางเงื่อนไขอื่นลงช่อง when แล้วรันกฎเดิม แทนการแก้ทีละกฎ
const PER_CARD = BASE_RULES.filter((r) => r.event);
const findings = (e, ctx) => {
  const out = [];
  for (const rule of PER_CARD) rule.event(e, ctx, (path, msg) => out.push({ path, msg }));
  return out;
};
const COND_VALUES = {
  id: 'cond-values',
  desc: 'ค่าใน show_if / hide_if / when.not ตรวจด้วยกติกาเดียวกับ when — สะกดผิดแล้วปุ่มหรือการ์ดหายเงียบ',
  event(e, ctx, r) {
    const conds = [];
    (Array.isArray(e.choices) ? e.choices : []).forEach((c, i) => {
      for (const k of ['show_if', 'hide_if']) {
        if (c?.[k] === undefined) continue;
        conds.push([c[k], `.choices[${i}].${k}`]);
        if (isObj(c[k]?.not)) conds.push([c[k].not, `.choices[${i}].${k}.not`]);
      }
    });
    if (isObj(e.when?.not)) conds.push([e.when.not, '.when.not']);
    if (!conds.length) return;
    // กฎระดับการ์ดบางข้อฟ้องที่ .when เมื่อไม่มี when — หักด้วย path+ข้อความ (path อย่างเดียวบังค่าผิดจริง)
    const bare = new Set(findings({ ...e, when: undefined }, ctx).map((p) => `${p.path}|${p.msg}`));
    // ตำแหน่งที่กฎอื่นฟ้องบนการ์ดใบจริงอยู่แล้ว ไม่ฟ้องซ้ำ
    const taken = new Set(findings(e, ctx).map((p) => p.path));
    for (const [cond, at] of conds) {
      for (const p of findings({ ...e, when: cond }, ctx)) {
        if (!p.path.startsWith('.when') || bare.has(`${p.path}|${p.msg}`)) continue;
        const path = at + p.path.slice('.when'.length);
        if (taken.has(path)) continue;
        taken.add(path);
        r(path, p.msg);
      }
    }
  },
};

export const RULES = [...BASE_RULES, COND_VALUES];
const root = new URL('../../../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');

// ข้อมูลที่กติกาต้องรู้จากนอกไฟล์เนื้อหา — โหลดครั้งเดียว
export function lintContext() {
  const birthplace = JSON.parse(read('data/birthplace.json')).population;
  const regions = birthplace.regions.map((x) => x.name);
  const provinces = birthplace.regions.flatMap((x) => x.provinces.map((p) => p.name));
  const systems = new Map(JSON.parse(read('data/system-starts.json')).systems.map((s) => [s.id, s]));
  const lore = new Map();
  for (const f of readdirSync(new URL('docs/spec/', root)).filter((n) => /^lore-.*\.(md|html)$/.test(n))) {
    lore.set(f, loreHeadings(f, read(`docs/spec/${f}`)));
  }
  const eras = new Set(JSON.parse(read('data/era-events.json')).events.map((x) => x.id));
  // ปีเปิดของหนี้แต่ละชนิด (data/debt.json kinds.*.from) กับปีเริ่มของเหตุบ้านเมือง — กติกา debt-before-open ใช้กั้นช่วงปีการ์ด
  const debtFrom = new Map(Object.entries(JSON.parse(read('data/debt.json')).kinds).filter(([, k]) => Number.isFinite(k?.from)).map(([id, k]) => [id, k.from]));
  const eraFrom = new Map(JSON.parse(read('data/era-events.json')).events.map((x) => [x.id, x.from]));
  const occupations = JSON.parse(read('data/finance.json')).occupations.list.map((o) => o.id);
  const ladders = Object.keys(JSON.parse(read('data/careers.json')).ladders);
  const partyDoc = JSON.parse(read('data/parties.json'));
  const parties = [...partyDoc.parties.map((p) => p.name), ...partyDoc.reserve];
  // own = พรรคตั้งเอง (engine OWN_PARTY) ไม่อยู่ในทะเบียน
  const partyIds = [...partyDoc.parties.map((p) => p.id), OWN_PARTY];
  const reg = parse(read('content/rules/flags.yaml'));
  const heir = Object.entries(reg.heir ?? {});
  const flags = { flags: new Set(Object.keys(reg.flags)), prefixes: new Set(Object.keys(reg.prefixes)), taboo: new Set(Object.keys(reg.taboo ?? {})), heir: new Set(heir.map(([k]) => k)), heirFrom: new Map(heir.map(([k, v]) => [k, v?.from_age ?? 0])), home: new Set(Object.keys(reg.home ?? {})) };
  const causes = Object.keys(JSON.parse(read('data/death-causes.json')).groups);
  const natureDoc = parse(read('content/rules/nature.yaml'));
  const itemList = parse(read('content/rules/items.yaml')).items ?? {};
  const items = Object.keys(itemList);
  const useItems = items.filter((id) => itemList[id]?.use);
  const marketIds = Object.keys(parse(read('content/rules/market.yaml')).items ?? {});
  const treeDoc = parse(read('content/rules/tree.yaml'));
  const treeIds = Object.keys(treeDoc.nodes ?? {});
  const gateFocuses = treeDoc.gates ?? [];
  const craftDoc = parse(read('content/rules/craft.yaml'));
  const craftSkills = Object.keys(craftDoc.skills ?? {});
  const craftLevels = craftDoc.levels?.length ?? 0;
  // แขนงที่มีขั้นได้ = แขนงของโหนดที่ไม่ใช่โหนดกลาง (and)
  const treeBranches = [...new Set(Object.values(treeDoc.nodes ?? {}).filter((n) => !n.and).map((n) => n.branch))];
  const awayKinds = Object.keys(parse(read('content/rules/away.yaml')).kinds ?? {});
  const condIds = Object.keys(parse(read('content/rules/conds.yaml')).conds ?? {});
  return { protoYears: loadEra().future, parties, partyIds, awayKinds, condIds, treeIds, regions, provinces, systems, eras, debtFrom, eraFrom, occupations, ladders, items, useItems, marketIds, lore, flags, causes, gateFocuses, natures: natureDoc.natures ?? {}, natureAge: natureDoc.nature_age, treeBranches, craftSkills, craftLevels };
}

// docs = [{file, doc}] จาก YAML ที่ parse แล้ว · คืน [{file, id, path, rule, msg}]
export function lintDocs(docs, ctx = lintContext(), rules = RULES) {
  const problems = [];
  const events = [];
  for (const { file, doc } of docs) {
    const bad = !isObj(doc) || !Array.isArray(doc.events) || Object.keys(doc).some((k) => k !== 'events');
    if (bad) problems.push({ file, id: '-', path: '', rule: 'doc-shape', msg: 'ไฟล์ต้องมี key เดียวคือ events: [...]' });
    if (!isObj(doc) || !Array.isArray(doc.events)) continue;
    doc.events.forEach((e, i) => events.push({ file, e: isObj(e) ? e : {}, at: `events[${i}]` }));
  }
  const add = (x, rule) => (path, msg) => problems.push({ file: x.file, id: typeof x.e.id === 'string' ? x.e.id : x.at, path, rule: rule.id, msg });
  for (const rule of rules) {
    if (rule.event) for (const x of events) rule.event(x.e, ctx, add(x, rule));
    if (rule.all) rule.all(events, ctx, (x, path, msg) => add(x, rule)(path, msg));
  }
  return problems;
}

export const DOC_SHAPE = { id: 'doc-shape', desc: 'ไฟล์เนื้อหาต้องเป็น {events: [...]} ไม่มี key อื่น' };
export const formatProblem = (p) => `${p.file} · ${p.id}${p.path} · ${p.rule}: ${p.msg}`;
