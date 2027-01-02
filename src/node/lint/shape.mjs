// กติกาโครงข้อมูล: ฟิลด์บังคับ · ชนิด · key นอกรายการ · ระดับผล · หน่วยเงิน · ช่องแทนค่า
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import {
  STAT_KEYS, EFFECT_KEYS, CLASSES, SEXES, STAGE_AGES, STAGE_NAMES, CATEGORIES, PLACEHOLDERS,
  HEAVY_TAGS, ENGINE_CARD, ID_RE, YEAR_MIN, YEAR_MAX, FAMILY_ROLES, MIN_CHOICES, FLAG_RE, EDU, SCHOOL_VALUES,
  meritCat, AFTERLIFE_STAGE,
} from './vocab.mjs';
import { INCOME_MULT, MONEY_KEYS, PACT, OVERLAP_STAGE_MIN, CHAIN_QUOTA_FROM } from '../../engine/life.mjs';
import { ASSETS, DEBTS } from '../../engine/finance.mjs';
import { EXAMS, TRACKS } from '../../engine/career.mjs';
import { COURT_STAGES, COHORT_TIES, COHORT_FEUDS, PET_KINDS, HERD_KINDS, PET_CAUSES, FILIAL_WAYS, IDENTITY, IDENTITIES, KID_PATH } from '../../engine/family.mjs';
import { CHRONIC, ILL_YEARS, HEREDITARY, CARE_CAUSES } from '../../engine/death.mjs';
import { TREE_TIER } from '../../engine/tree.mjs';
import { SIN_CATS } from '../../engine/merit.mjs';
import { TIERS as RARITY_TIERS } from '../../engine/titles.mjs';
import { RELIGIONS } from '../../engine/birth.mjs';
import { REALMS } from '../../engine/afterlife.mjs';
import { PAST_GONE, PAST_PROVINCE } from '../../engine/past.mjs';
import { isObj, isInt, isRange, list, choicesOf, effectSites, textsOf, placeholdersIn, isLedgerPlaceholder, isCondPlaceholder, isMoney } from './util.mjs';
// คนที่ when.kin_illness เลือกได้ = พ่อแม่ + คนในบ้านที่แกนออกการ์ดแจ้งป่วย (เพื่อนรุ่นไม่แจ้ง)
const KIN_ILL_ROLES = ['parent', 'spouse', 'child', 'grandchild'];
// ตายในดันเจียนไม่มีกลุ่มสาเหตุของตัวเอง — ลงกลุ่มบาดเจ็บเดิมให้ด่าน causes และสถิติตายตามอายุยังเทียบ WHO ได้
const DUNGEON_CAUSES = ['accident', 'assault'];
// สภาวะชั่วคราว (B42): id + ปีสูงสุดที่ใส่ในการ์ดได้
const COND_ID = /^[a-z][a-z0-9_]*$/;
const COND_YEARS_MAX = 20;
const COND_MONEY_MAX = 1;

const KEYS = {
  event: ['loop_cat', 'omen', 'away_block', 'away_call', 'away_only', 'id', 'type', 'stage', 'years', 'at_age', 'category', 'title', 'text', 'choices', 'when', 'weight', 'multipliers', 'hidden', 'lore_ref', 'fact', 'systems', 'belief', 'era', 'repeat', 'scene', 'realm', 'punish', 'tags', 'meet', 'again', 'prelude', 'near', 'first_of', 'herald_of', 'ambient', 'run', 'arc', 'heavy', 'office_ok', 'quota_free', 'rarity', 'secret_card', 'after_bankrupt', 'ill_care', 'illness_plan', 'crisis_step', 'proto_year', 'drift_event', 'depth'],
  choice: ['id', 'text', 'label', 'effects', 'cost', 'outcomes', 'merit', 'sets_flags', 'clears_flags', 'schedules', 'hidden', 'pair_id', 'intent', 'redeem', 'requires', 'ticket', 'family', 'hint', 'pact', 'filial', 'gate', 'letter', 'nature', 'upgrade', 'arc_end', 'show_if', 'hide_if', 'memo', 'result', 'next', 'only_sex', 'silly', 'breaks', 'bury', 'dig', 'plea', 'court', 'use_item', 'belief_shift', 'craft', 'upright', 'opens', 'prays'],
  outcome: ['weight', 'ok', 'text', 'effects', 'merit', 'sets_flags', 'clears_flags', 'schedules', 'multipliers', 'next', 'family', 'upgrade', 'arc_end', 'court'],
  familyOp: ['add', 'n', 'leave', 'separate', 'divorce', 'reconcile', 'remarry', 'custody', 'paternity', 'breakup', 'drop', 'by', 'marry', 'far', 'back', 'die', 'cause', 'bond', 'd', 'tie', 'feud', 'kind', 'life', 'name', 'adopted', 'age', 'adopt', 'path', 'pick', 'teach', 'craft', 'arranged', 'from', 'cut', 'soft'],
  effects: [...EFFECT_KEYS, 'invest', 'income_mult', 'edu_up', 'chronic', 'job', 'ladder', 'school', 'exam_gap', 'debt', 'settle', 'away_enter', 'away_leave', 'pool_stop', 'complain', 'severance', 'retire', 'grey_seize', 'grey_launder', 'die', 'loot', 'identity', 'office_out', 'cond', 'cond_end', 'market', 'care_plan', 'office', 'office_hold'],
  care_plan: ['fee', 'slow'],
  chronic: STAT_KEYS,
  cond: ['id', 'years', 'chronic', 'money'],
  invest: ['asset', 'share'],
  debt: ['kind', 'amount'],
  money: ['unit', 'amount', 'ref_year', 'kind', 'grey'],
  merit: ['cat', 'level'],
  schedule: ['event', 'after_years', 'chance', 'wait', 'who', 'closed', 'heir'],
  when: ['age', 'year', 'class', 'region', 'province', 'religion', 'sex', 'identity', 'speech', 'stats', 'flags', 'family', 'occupation', 'edu', 'loss', 'school', 'ladder', 'illness', 'kin_illness', 'child_far', 'child_not_mine', 'ex_spouse', 'divorced', 'love_free', 'heredity', 'filial', 'spouse', 'parent_flags', 'home_flags', 'overlap_stage', 'kin_ghost', 'ancestor', 'blood_heir', 'in_office', 'party', 'dark_gate', 'past_life', 'tree', 'cond', 'working', 'owes', 'not', ...MONEY_KEYS, 'tree_tier', 'secret_skill', 'teacher', 'craft', 'craft_exam', 'office_rank', 'upright'],
  pastLife: ['any', 'province', 'job', 'cause', 'realm', 'talent', 'met_job', 'treasure'],
  bound: ['min', 'max'],
  ratioMul: ['min', 'max', 'v'],
  whenFlags: ['has', 'not'],
  family: ['role', 'sex', 'age', 'alive', 'count', 'stage', 'tie', 'feud', 'dying', 'softNo', 'second', 'opposite', 'kids', 'died', 'years', 'bond', 'path', 'path_not', 'health', 'relations', 'taught', 'arranged'],
  multipliers: ['class', 'sex', 'stats', 'karma', 'family_fame', 'flags', 'parent_flags', 'home_flags', 'occupation', 'wish', 'rank', 'hunter_rank', 'overlap_stage', 'spend', ...MONEY_KEYS],
  repeat: ['gap', 'max'],
  prelude: ['before', 'chance'],
  requires: ['money', 'stats', 'flags', 'edu', 'family', 'age', 'nature', 'isekai_lineage', 'craft', 'reason', 'reasons', 'reluctant'],
  belief: ['kind', 'tradition', 'outside_canon', 'vow', 'trigger', 'cap_per_life', 'prize_table', 'stake', 'odds_modifier'],
  vow: ['deadline_years', 'due_event', 'redeem_full_cost', 'redeem_light_cost', 'defer_once'],
  trigger: ['money_state'],
  odds: ['source', 'formula', 'max_mult', 'prize_scope', 'direction', 'ref_scale'],
};

// การ์ดวันแต่งของคนที่ผู้ใหญ่พามา (ใบ 177): เงื่อนไขรับประกันว่ามีคนนั้นอยู่
const needsArranged = (e) => isObj(e.when) && Array.isArray(e.when.family) && e.when.family.some((f) => isObj(f) && f.role === 'courter' && f.alive === true && f.arranged === true && !(f.count && f.count[0] === 0));

// ตรวจเงื่อนไขใน when.not ด้วยกติกาเดียวกับ when แล้วชี้ path ไปที่ .when.not
const notPath = (r) => (p, m) => r(p.replace(/^\.when/, '.when.not'), m);

// คีย์เงื่อนไขธง — แกนอ่านเฉพาะ has/not ค่ารูปอื่น (array/สตริง) จึงเป็นจริงเสมอ
const FLAG_CONDS = ['flags', 'parent_flags', 'home_flags'];
// เงื่อนไขธงใต้ when.not (ชั้นบนมีกติกาของแต่ละชนิดอยู่แล้ว) · ไล่ลง not เพราะ whenOk เรียกตัวเองซ้ำ
function* condsUnder(cond, at, keys = FLAG_CONDS) {
  if (!isObj(cond)) return;
  for (const k of keys) if (cond[k] !== undefined) yield [k, cond[k], `${at}.${k}`];
  yield* condsUnder(cond.not, `${at}.not`);
}
// when.not.flags: when-shape ตรวจอยู่แล้ว · show_if / hide_if: กติกา show-if-shape
const nestedFlagConds = (e) => condsUnder(e.when?.not, '.when.not', ['parent_flags', 'home_flags']);
// เงื่อนไขหนึ่งก้อน (when · show_if · hide_if) รวมก้อนใต้ not
function* whenShaped(w, at) {
  yield ['when', w, at];
  if (isObj(w.not)) yield* whenShaped(w.not, `${at}.not`);
  if (isObj(w.stats)) {
    yield ['stats', w.stats, `${at}.stats`];
    for (const [k, b] of Object.entries(w.stats)) if (isObj(b)) yield ['bound', b, `${at}.stats.${k}`];
  }
  for (const k of FLAG_CONDS) if (isObj(w[k])) yield ['whenFlags', w[k], `${at}.${k}`];
  if (isObj(w.past_life)) yield ['pastLife', w.past_life, `${at}.past_life`];
  for (const k of MONEY_KEYS) if (isObj(w[k])) yield ['bound', w[k], `${at}.${k}`];
  for (const [i, f] of list(w.family).entries()) {
    if (!isObj(f)) continue;
    yield ['family', f, `${at}.family[${i}]`];
    for (const k of ['health', 'relations']) if (isObj(f[k])) yield ['bound', f[k], `${at}.family[${i}].${k}`];
  }
}

// เดินทุก object ที่รู้จักรูปร่าง แล้วส่ง (ชนิด, node, path) ให้ผู้เรียก — กติกา unknown-key ใช้ตัวนี้ตัวเดียว
function* shaped(e) {
  yield ['event', e, ''];
  if (isObj(e.when)) yield* whenShaped(e.when, '.when');
  if (isObj(e.multipliers)) {
    yield ['multipliers', e.multipliers, '.multipliers'];
    for (const k of MONEY_KEYS) if (isObj(e.multipliers[k])) yield ['ratioMul', e.multipliers[k], `.multipliers.${k}`];
  }
  if (isObj(e.belief)) {
    const b = e.belief;
    yield ['belief', b, '.belief'];
    if (isObj(b.vow)) {
      yield ['vow', b.vow, '.belief.vow'];
      for (const k of ['redeem_full_cost', 'redeem_light_cost']) if (isObj(b.vow[k])) yield ['money', b.vow[k], `.belief.vow.${k}`];
    }
    if (isObj(b.trigger)) yield ['trigger', b.trigger, '.belief.trigger'];
    if (isObj(b.odds_modifier)) yield ['odds', b.odds_modifier, '.belief.odds_modifier'];
    if (isObj(b.stake)) yield ['money', b.stake, '.belief.stake'];
  }
  if (isObj(e.repeat)) yield ['repeat', e.repeat, '.repeat'];
  if (isObj(e.prelude)) yield ['prelude', e.prelude, '.prelude'];
  for (const { c, path } of choicesOf(e)) {
    yield ['choice', c, path];
    // ตัวเลือกที่แทนกัน (B1): show_if / hide_if ใช้ key ชุดเดียวกับ when
    for (const k of ['show_if', 'hide_if']) if (isObj(c[k])) yield* whenShaped(c[k], `${path}.${k}`);
    const q = c.requires;
    if (!isObj(q)) continue;
    yield ['requires', q, `${path}.requires`];
    if (isObj(q.money)) yield ['money', q.money, `${path}.requires.money`];
    if (isObj(q.flags)) yield ['whenFlags', q.flags, `${path}.requires.flags`];
    for (const [i, f] of list(q.family).entries()) if (isObj(f)) yield ['family', f, `${path}.requires.family[${i}]`];
    if (isObj(q.age)) yield ['bound', q.age, `${path}.requires.age`];
    if (isObj(q.stats)) {
      yield ['stats', q.stats, `${path}.requires.stats`];
      for (const [k, b] of Object.entries(q.stats)) if (isObj(b)) yield ['bound', b, `${path}.requires.stats.${k}`];
    }
  }
  for (const { node, path } of effectSites(e)) {
    if (path.includes('outcomes')) {
      yield ['outcome', node, path];
      if (isObj(node.multipliers)) {
        yield ['multipliers', node.multipliers, `${path}.multipliers`];
        for (const k of MONEY_KEYS) if (isObj(node.multipliers[k])) yield ['ratioMul', node.multipliers[k], `${path}.multipliers.${k}`];
      }
    }
    if (isObj(node.effects)) {
      yield ['effects', node.effects, `${path}.effects`];
      if (isObj(node.effects.money)) yield ['money', node.effects.money, `${path}.effects.money`];
      if (isObj(node.effects.invest)) yield ['invest', node.effects.invest, `${path}.effects.invest`];
      if (isObj(node.effects.chronic)) yield ['chronic', node.effects.chronic, `${path}.effects.chronic`];
      if (isObj(node.effects.care_plan)) yield ['care_plan', node.effects.care_plan, `${path}.effects.care_plan`];
      if (isObj(node.effects.cond)) {
        yield ['cond', node.effects.cond, `${path}.effects.cond`];
        if (isObj(node.effects.cond.chronic)) yield ['chronic', node.effects.cond.chronic, `${path}.effects.cond.chronic`];
      }
      if (isObj(node.effects.debt)) {
        yield ['debt', node.effects.debt, `${path}.effects.debt`];
        if (isObj(node.effects.debt.amount)) yield ['money', node.effects.debt.amount, `${path}.effects.debt.amount`];
      }
    }
    if (isObj(node.cost)) yield ['money', node.cost, `${path}.cost`];
    for (const [i, m] of list(node.merit).entries()) if (isObj(m)) yield ['merit', m, `${path}.merit[${i}]`];
    for (const [i, s] of list(node.schedules).entries()) if (isObj(s)) yield ['schedule', s, `${path}.schedules[${i}]`];
    for (const [i, o] of list(node.family).entries()) if (isObj(o)) yield ['familyOp', o, `${path}.family[${i}]`];
  }
}

const bound = (b) => isObj(b) && ['min', 'max'].every((k) => b[k] === undefined || (typeof b[k] === 'number' && b[k] >= 0 && b[k] <= 100)) && !(b.min > b.max);
const nonEmptySubset = (v, of) => Array.isArray(v) && v.length > 0 && v.every((x) => of.includes(x));
const positive = (v) => typeof v === 'number' && Number.isFinite(v) && v > 0;
// health-plus-cost: ตัวเลือกบวกหลอดสุขภาพโดยไม่มีต้นทุนในตัวเลือกเดียวกัน
const resultSites = (c) => [c, ...list(c.outcomes).filter(isObj)];
export function healthPlusNoCost(c) {
  const sites = resultSites(c);
  if (!sites.some((n) => isObj(n.effects) && (n.effects.health > 0 || n.effects.chronic?.health > 0))) return false;
  if (isObj(c.cost) && c.cost.amount > 0) return false;
  return !sites.some((n) => {
    const f = n.effects;
    if (!isObj(f)) return false;
    return (isObj(f.money) ? f.money.amount < 0 : f.money < 0) || ['happiness', 'relations', 'knowledge', 'network', 'health'].some((k) => f[k] < 0) || f.chronic?.health < 0;
  });
}
// ลายนิ้วมือจากผลของตัวเลือก (effects ของตัวเลือกกับทุกผลสุ่ม) — ข้อความ/hint แก้ได้โดยไม่หลุด baseline แต่แก้ผลแล้วหลุด
export const effectFingerprint = (c) => createHash('sha1').update(JSON.stringify(resultSites(c).map((n) => n.effects ?? null))).digest('hex').slice(0, 12);
export const HEALTH_COST_BASELINE = JSON.parse(readFileSync(new URL('./health-cost-baseline.json', import.meta.url), 'utf8'));

// คะแนนผลของ ok-direction: ผลรวมค่าสถานะ + ทิศเงิน (ขนาดเงินต่างหน่วยกัน income_x/fixed_baht เทียบตรงไม่ได้)
const okScore = (o) => STAT_KEYS.reduce((s, k) => s + (typeof o.effects?.[k] === 'number' ? o.effects[k] : 0), 0) + Math.sign(o.effects?.money?.amount ?? 0);
// ป้าย ok = ผลดีต่อผู้เล่น (แกนใช้คิดโอกาส) · การ์ดที่ตั้งใจให้ทาง ok ค่าต่ำกว่าใส่ที่นี่พร้อมเหตุผล · lint-test พิมพ์รายการนี้ทุกรอบ
export const OK_DIRECTION_SKIP = new Map();
// อัตราส่วนเงิน (money_x · income_x · debt_x) ไม่มีเพดาน 100 แบบค่าสถานะ — ต้องมีอย่างน้อยหนึ่งขอบ ไม่งั้นเงื่อนไขไม่กั้นอะไร
const ratio = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const ratioBound = (b) => isObj(b) && (b.min !== undefined || b.max !== undefined) && ['min', 'max'].every((k) => b[k] === undefined || ratio(b[k])) && !(b.min > b.max);

function checkMultipliers(m, at, r) {
  if (m === undefined) return;
  if (!isObj(m)) return r(at, 'multipliers ต้องเป็น object');
  for (const [k, of] of [['class', CLASSES], ['sex', SEXES], ['stats', STAT_KEYS], ['spend', ['frugal', 'normal', 'luxury']]]) {
    if (m[k] === undefined) continue;
    if (!isObj(m[k]) || Object.entries(m[k]).some(([kk, v]) => !of.includes(kk) || !positive(v))) r(`${at}.${k}`, `ต้องเป็น {${of.join('|')}: เลขบวก}`);
  }
  for (const k of ['karma', 'family_fame', 'wish', 'hunter_rank']) if (m[k] !== undefined && !positive(m[k])) r(`${at}.${k}`, 'ต้องเป็นเลขบวก');
  // 0 ได้: ขั้น 0 คูณ 1 (x ** 0) ขั้น 1 ขึ้นไปปิดการ์ด — การ์ดชีวิตปกติที่หายเมื่อโลกเริ่มซ้อน
  if (m.overlap_stage !== undefined && !ratio(m.overlap_stage)) r(`${at}.overlap_stage`, 'ต้องเป็นตัวเลข ≥ 0 (คูณยกกำลังตามขั้นค่าซ้อนทับ)');
  if (m.flags !== undefined && (!isObj(m.flags) || Object.entries(m.flags).some(([f, v]) => !FLAG_RE.test(f) || !positive(v)))) r(`${at}.flags`, 'ต้องเป็น {ชื่อธง: เลขบวก}');
  for (const k of MONEY_KEYS) if (m[k] !== undefined && !(ratioBound(m[k]) && positive(m[k].v))) r(`${at}.${k}`, 'ต้องเป็น {min, max, v} อัตราส่วน ≥ 0 อย่างน้อยหนึ่งขอบ v เป็นเลขบวก');
}

// ธงทายาทของเส้นเตรียมทหาร (พ่อ/แม่เคยรับราชการ) · ตัวแทนที่ต้องกั้นด้วยธงนี้
const HEIR_FLAGS = ['army_family', 'police_family'];
const HEIR_PH = /\{ทายาท:|\{ผู้ใหญ่ทายาท\}|\{ทางแม่\}/;
// ป้ายราคาทางลัดดำ (B156): ผู้เล่นเห็นระดับบาปเป็นคำ ไม่เห็นตัวเลข · ระดับ 3 ขึ้นไปรวมเป็นหนักมาก
const SIN_PRICE = { 1: 'บาปเบา', 2: 'บาปหนัก', 3: 'บาปหนักมาก' };
const SIN_PRICE_RE = /ราคา: (บาปหนักมาก|บาปหนัก|บาปเบา)/;

// A ครอบ B = ทุกคนที่ผ่าน B ผ่าน A ด้วย · พิสูจน์ไม่ได้ = false (ไม่ตกเพราะเดา)
const sameJson = (x, y) => JSON.stringify(x) === JSON.stringify(y);
function whenCovers(a, b) {
  if (!(a.age[0] <= b.age?.[0] && a.age[1] >= b.age?.[1])) return false;
  for (const k of Object.keys(a)) {
    if (k === 'age') continue;
    if (!(k in b)) return false;
    if (['region', 'province', 'occupation', 'school', 'ladder'].includes(k)) {
      if (!Array.isArray(a[k]) || !Array.isArray(b[k]) || !b[k].every((v) => a[k].includes(v))) return false;
    } else if (k === 'family') {
      if (!Array.isArray(a[k]) || !Array.isArray(b[k]) || !a[k].every((f) => b[k].some((g) => sameJson(f, g)))) return false;
    } else if (!sameJson(a[k], b[k])) return false;
  }
  return true;
}

export const rules = [
  {
    id: 'unknown-key',
    desc: 'key นอกรายการของ schema (กันพิมพ์ผิดแล้วเงื่อนไข/ผลหายเงียบ) · รวมรายการ hidden ที่ไม่ใช่ค่าสถานะ',
    event(e, ctx, r) {
      for (const [kind, node, path] of shaped(e)) {
        const allowed = kind === 'stats' ? STAT_KEYS : KEYS[kind];
        for (const k of Object.keys(node)) if (!allowed.includes(k)) r(path, `key "${k}" ไม่อยู่ในรายการของ ${kind} (${allowed.join(' ')})`);
      }
      for (const [path, h] of [['', e.hidden], ...choicesOf(e).map(({ c, path }) => [path, c.hidden])]) {
        if (h !== undefined && !nonEmptySubset(h, EFFECT_KEYS)) r(`${path}.hidden`, `hidden ต้องเป็นรายการจาก ${EFFECT_KEYS.join(' ')}`);
      }
    },
  },
  {
    id: 'secret-card',
    desc: 'secret_card (การ์ดลับ: เว็บไม่เฉลย · ด่านบอทต้องถึง) ใส่ได้แค่ true · การ์ดธรรมดาไม่ต้องใส่',
    event(e, ctx, r) {
      if (e.secret_card !== undefined && e.secret_card !== true) r('.secret_card', 'secret_card ใส่ได้แค่ true');
    },
  },
  {
    id: 'required',
    desc: 'ฟิลด์บังคับ: id type stage years text choices · ตัวเลือกต้องมี text หรือ label อย่างใดอย่างหนึ่ง',
    event(e, ctx, r) {
      for (const k of ['id', 'type', 'stage', 'years', 'text']) if (e[k] === undefined) r('', `ขาดฟิลด์ ${k}`);
      if (!Array.isArray(e.choices)) r('', 'choices ต้องเป็นรายการ (การ์ดเล่าเรื่องใช้ [])');
      if (e.text !== undefined && typeof e.text !== 'string') r('.text', 'text ต้องเป็นข้อความ');
      for (const { c, path } of choicesOf(e)) {
        const n = ['text', 'label'].filter((k) => typeof c[k] === 'string' && c[k].trim()).length;
        if (n !== 1) r(path, 'ตัวเลือกต้องมีข้อความใน text หรือ label อย่างใดอย่างหนึ่ง');
      }
      for (const { node, path } of effectSites(e)) {
        list(node.merit).forEach((m, i) => isObj(m) && m.cat === undefined && r(`${path}.merit[${i}]`, 'ขาด cat'));
        list(node.schedules).forEach((s, i) => isObj(s) && (s.event === undefined || s.after_years === undefined) && r(`${path}.schedules[${i}]`, 'ต้องมี event และ after_years'));
      }
    },
  },
  {
    id: 'choice-count',
    desc: `การ์ดที่มีตัวเลือกต้องมีอย่างน้อย ${MIN_CHOICES} ตัวเลือก · การ์ดเล่าเรื่องใช้ choices: [] ได้`,
    event(e, ctx, r) {
      if (Array.isArray(e.choices) && e.choices.length && e.choices.length < MIN_CHOICES) r('.choices', `มี ${e.choices.length} ตัวเลือก ต้องมีอย่างน้อย ${MIN_CHOICES}`);
      // B1 ตัวเลือกที่แทนกัน: นับกรณีซ่อนมากสุด — ไม่มีเงื่อนไข เห็นเสมอ · เงื่อนไขเดียวกัน show_if กับ hide_if เห็นอย่างใดอย่างหนึ่ง (นับข้างที่น้อยกว่า) · มีข้างเดียว = อาจซ่อนหมด
      if (Array.isArray(e.choices) && e.choices.some((c) => c?.show_if || c?.hide_if || c?.requires?.craft)) {
        const show = {}, hide = {};
        let always = 0;
        for (const c of e.choices) {
          // คนไม่ฝึกไม่เห็นข้อนี้เลย จึงไม่นับ
          if (c?.requires?.craft) continue;
          if (c?.show_if) show[JSON.stringify(c.show_if)] = (show[JSON.stringify(c.show_if)] ?? 0) + 1;
          else if (c?.hide_if) hide[JSON.stringify(c.hide_if)] = (hide[JSON.stringify(c.hide_if)] ?? 0) + 1;
          else always++;
        }
        const least = always + [...new Set([...Object.keys(show), ...Object.keys(hide)])].reduce((n, k) => n + Math.min(show[k] ?? 0, hide[k] ?? 0), 0);
        if (least < MIN_CHOICES) r('.choices', `ตอนซ่อนมากสุดเหลือ ${least} ตัวเลือก ต้องเหลืออย่างน้อย ${MIN_CHOICES} (show_if/hide_if ต้องจับคู่เงื่อนไขเดียวกัน · ข้อ requires.craft ไม่นับ)`);
      }
    },
  },
  {
    id: 'health-plus-cost',
    desc: 'ตัวเลือกที่บวกหลอดสุขภาพ (effects.health > 0 หรือ chronic.health > 0 ที่ตัวเลือกหรือผลสุ่มใด) ต้องมีต้นทุนอย่างน้อยหนึ่งอย่างในตัวเลือกเดียวกัน: เงินลด · ความสุข/ความสัมพันธ์/ความรู้/เครือข่ายลด · หลอดลด (ผลสุ่มฝั่งเสีย) — ทางเลือกฟรีที่หลอดขึ้นทำให้ทางเดียวชนะทุกครั้ง · การ์ดเดิมที่เจ้าของเคาะให้ผ่านอยู่ใน health-cost-baseline.json ผูกกับลายนิ้วมือผลของตัวเลือก — แก้ผลเมื่อไรกลับมาถูกตรวจ',
    event(e, ctx, r) {
      for (const { c, path } of choicesOf(e)) {
        if (!healthPlusNoCost(c)) continue;
        if (HEALTH_COST_BASELINE[`${e.id}${path}`] === effectFingerprint(c)) continue;
        r(path, 'บวกหลอดสุขภาพแต่ไม่มีต้นทุน (เงิน/ความสุข/ความสัมพันธ์ลด) — ใส่ต้นทุนหรือให้ผลสุ่มมีฝั่งเสีย');
      }
    },
  },
  {
    id: 'choice-hint',
    desc: 'hint (บรรทัดรองใต้ตัวเลือก) เป็นข้อความไม่ว่าง บอกข้อแลกเป็นทิศ/ความเสี่ยง — ห้ามตัวเลข ห้ามคำบุญ/บาป/กุศล (ผู้เล่นต้องไม่เห็นค่าหรือบัญชีบุญบาปจากปุ่ม) · ยกเว้นป้ายราคาทางลัดดำ "ราคา: บาปเบา|บาปหนัก|บาปหนักมาก" ที่ต้องตรงระดับบาปของตัวเลือกนั้น (B156)',
    event(e, ctx, r) {
      for (const { c, path } of choicesOf(e)) {
        if (c.hint === undefined) continue;
        if (typeof c.hint !== 'string' || !c.hint.trim()) { r(`${path}.hint`, 'hint ต้องเป็นข้อความไม่ว่าง'); continue; }
        if (/[0-9๐-๙]/.test(c.hint)) r(`${path}.hint`, 'hint ห้ามมีตัวเลข — บอกเป็นทิศ เช่น "อาจเสียเงินก้อนใหญ่"');
        const price = c.hint.match(SIN_PRICE_RE);
        if (/บุญ|บาป|กุศล/.test(c.hint.replace(SIN_PRICE_RE, ''))) r(`${path}.hint`, 'hint ห้ามบอกบุญบาป');
        if (price) {
          // ป้ายคิดจากบาปที่ติดตัวเลือกเท่านั้น — บาปใน outcome เป็นความเสี่ยง ไม่ใช่ราคาที่จ่ายแน่
          const lv = Math.max(0, ...list(c.merit).filter((m) => SIN_CATS.includes(m?.cat)).map((m) => m.level ?? 1));
          const want = SIN_PRICE[Math.min(lv, 3)];
          if (!want) r(`${path}.hint`, 'ป้ายราคาบาปใส่ได้เฉพาะตัวเลือกที่มีบาปใน merit ของตัวเลือก');
          else if (price[1] !== want) r(`${path}.hint`, `ป้ายราคาต้องเป็น "${want}" ตามระดับบาป ${lv}`);
        }
      }
    },
  },
  {
    id: 'pact-shape',
    desc: `pact (สัญญากับมาร B156) มีแค่ luck = จำนวนปี 1–${PACT.maxYears} และ/หรือ survive: true · ตัวเลือกที่มี pact ต้องจ่าย mara_pact ระดับ 3 ใน merit ของตัวเลือก · survive ได้ไม่เกิน 1 ตัวเลือกต่อการ์ด`,
    event(e, ctx, r) {
      let survive = 0;
      for (const { c, path } of choicesOf(e)) {
        if (c.pact === undefined) continue;
        const p = c.pact;
        if (!isObj(p) || !Object.keys(p).length) { r(`${path}.pact`, 'pact ต้องเป็น object ที่มี luck หรือ survive'); continue; }
        for (const k of Object.keys(p)) if (!['luck', 'survive'].includes(k)) r(`${path}.pact.${k}`, `pact ไม่รู้จัก "${k}" (มีแค่ luck · survive)`);
        if (p.luck !== undefined && !(isInt(p.luck) && p.luck >= 1 && p.luck <= PACT.maxYears)) r(`${path}.pact.luck`, `luck ต้องเป็นจำนวนปี 1–${PACT.maxYears} ได้ ${p.luck}`);
        if (p.survive !== undefined && p.survive !== true) r(`${path}.pact.survive`, 'survive ใส่ได้แค่ true');
        if (p.survive === true) survive++;
        // ราคาต้องจ่ายตอนเซ็น — บาปใน outcome เป็นแค่ความเสี่ยง ไม่นับ
        if (!list(c.merit).some((m) => meritCat(m?.cat)?.id === 'mara_pact' && m.level === 3)) r(`${path}.merit`, 'ตัวเลือกที่มี pact ต้องมี {cat: mara_pact, level: 3}');
      }
      if (survive > 1) r('.choices', `survive อยู่ ${survive} ตัวเลือก ได้ไม่เกิน 1 ต่อการ์ด`);
    },
  },
  {
    id: 'id-format',
    desc: 'id เหตุการณ์/ตัวเลือก/pair_id เป็นอังกฤษตัวเล็ก ตัวเลข _ ขึ้นต้นด้วยตัวอักษร',
    event(e, ctx, r) {
      if (e.id !== undefined && !(typeof e.id === 'string' && ID_RE.test(e.id))) r('.id', `id "${e.id}" ผิดรูป`);
      for (const { c, path } of choicesOf(e)) {
        for (const k of ['id', 'pair_id']) if (c[k] !== undefined && !(typeof c[k] === 'string' && ID_RE.test(c[k]))) r(`${path}.${k}`, `${k} "${c[k]}" ผิดรูป`);
      }
    },
  },
  {
    id: 'id-duplicate',
    desc: 'id เหตุการณ์ซ้ำกันข้ามทุกไฟล์',
    all(events, ctx, r) {
      const seen = new Map();
      for (const x of events) {
        if (typeof x.e.id !== 'string') continue;
        if (seen.has(x.e.id)) r(x, '', `id ซ้ำกับใน ${seen.get(x.e.id)}`);
        else seen.set(x.e.id, x.file);
      }
    },
  },
  {
    id: 'choice-id-duplicate',
    desc: 'id ตัวเลือกซ้ำกันในเหตุการณ์เดียว',
    event(e, ctx, r) {
      const seen = new Set();
      for (const { c, path } of choicesOf(e)) {
        if (c.id === undefined) continue;
        if (seen.has(c.id)) r(`${path}.id`, `id ตัวเลือก "${c.id}" ซ้ำ`);
        seen.add(c.id);
      }
    },
  },
  {
    id: 'type-value',
    desc: 'type = A (ทะเบียนราษฎร์) หรือ B (ลายรดน้ำ) ตามใบ 06 · category อยู่ในรายการหมวดเนื้อหา',
    event(e, ctx, r) {
      if (e.type !== undefined && !['A', 'B'].includes(e.type)) r('.type', `type ต้องเป็น A หรือ B ได้ "${e.type}"`);
      if (e.category !== undefined && !CATEGORIES.includes(e.category)) r('.category', `category ต้องเป็นหนึ่งใน ${CATEGORIES.join(' ')}`);
    },
  },
  {
    id: 'stage-value',
    desc: 'stage เป็นชื่อช่วงวัยที่แกนเกมใช้',
    event(e, ctx, r) {
      if (e.stage !== undefined && !STAGE_NAMES.includes(e.stage)) r('.stage', `stage "${e.stage}" ไม่ใช่ช่วงวัย (${STAGE_NAMES.join(' ')})`);
    },
  },
  {
    id: 'upright-gate',
    desc: 'การ์ดคนซื่อ (when.upright) engine นัดเอง จึงห้ามมี weight era at_age · กรองได้แค่ตัวนับ ตำแหน่ง และพรรค ไม่อ่านยอดบุญบาปหรือธง · upright บนตัวเลือกเป็น true/false · effects.office ในเนื้อหาใส่ได้แค่ -1 บนการ์ดที่กรองตำแหน่ง · office_hold ได้แค่ true (ใบ 41)',
    event(e, ctx, r) {
      const w = isObj(e.when) ? e.when : {};
      if (w.upright !== undefined && Object.keys(w).some((k) => !['upright', 'office_rank', 'party'].includes(k))) r('.when', 'การ์ดที่ใช้ when.upright กรองได้แค่ upright office_rank party');
      if (w.upright !== undefined) for (const k of ['weight', 'era', 'at_age']) if (e[k] !== undefined) r(`.${k}`, `การ์ดคนซื่อเกมนัดเอง ห้ามมี ${k}`);
      for (const { c, path } of choicesOf(e)) if (c.upright !== undefined && typeof c.upright !== 'boolean') r(`${path}.upright`, 'upright ต้องเป็น true (ปฏิเสธ) หรือ false (โกง)');
      // ทางที่เกมติดธงรับสินบน/ยักยอกต้องล้างตัวนับความซื่อ · รายชื่อยกเว้น = ฝั่งจ่ายหรือเส้นสาย รอเจ้าของตัดสิน
      for (const { c, path } of choicesOf(e)) if (c.upright !== false && /"(took_bribe|embezzler)"/.test(JSON.stringify([c.sets_flags, (c.outcomes ?? []).map((o) => o.sets_flags)]))) r(`${path}.upright`, 'ทางที่ติดธง took_bribe/embezzler ต้องมี upright: false');
      for (const { node, path } of effectSites(e)) {
        const fx = isObj(node.effects) ? node.effects : {};
        if (fx.office !== undefined && !(fx.office === -1 && (w.in_office === true || w.office_rank))) r(`${path}.effects.office`, 'office ในเนื้อหาใส่ได้แค่ -1 (พ้นตำแหน่ง) บนการ์ดที่มี when.office_rank หรือ in_office: true');
        if (fx.office_hold !== undefined && fx.office_hold !== true) r(`${path}.effects.office_hold`, 'office_hold ได้แค่ true');
      }
    },
  },
  {
    id: 'years-range',
    desc: `years = [จาก, ถึง] ปี พ.ศ. จำนวนเต็ม ${YEAR_MIN}–${YEAR_MAX} จาก ≤ ถึง`,
    event(e, ctx, r) {
      if (e.years !== undefined && !isRange(e.years, YEAR_MIN, YEAR_MAX)) r('.years', `years ผิดรูป: ${JSON.stringify(e.years)}`);
    },
  },
  {
    id: 'proto-year',
    desc: 'การ์ดเหตุแต่ง (drift_) ต้องมี proto_year = ปีวิกฤตจริงที่ยืมตัวเลข อยู่ในช่วงข้อมูลปีต้นแบบ · การ์ดอื่นห้ามมี',
    event(e, ctx, r) {
      const drift = typeof e.id === 'string' && e.id.startsWith('drift_');
      if (e.proto_year === undefined) { if (drift) r('', 'ขาดฟิลด์ proto_year (เหตุแต่งทุกใบยืมปีวิกฤตจริง)'); return; }
      const { from, to } = ctx.protoYears;
      if (!drift) r('.proto_year', 'proto_year ใส่ได้เฉพาะการ์ด drift_');
      else if (!(isInt(e.proto_year) && e.proto_year >= from && e.proto_year <= to)) r('.proto_year', `proto_year ต้องเป็นปี พ.ศ. จำนวนเต็ม ${from}–${to} ได้ ${JSON.stringify(e.proto_year)}`);
    },
  },
  {
    id: 'at-age-stage',
    desc: 'at_age (เหตุการณ์หลักไมล์) เป็นจำนวนเต็มที่อยู่ในช่วงอายุของ stage · ช่วงระหว่างชาติไม่มีอายุ',
    event(e, ctx, r) {
      if (e.at_age === undefined) return;
      const span = STAGE_AGES[e.stage];
      if (!isInt(e.at_age) || !span || e.at_age < span[0] || e.at_age > span[1]) {
        r('.at_age', `at_age ${e.at_age} ไม่อยู่ในช่วง ${e.stage}${span ? ` (${span[0]}–${span[1]})` : ''}`);
      }
    },
  },
  {
    // R1 ของ S3 (B1 · g-b7 สั่ง 2026-11-09): ตัวแทนฝั่งทายาทเล่าถึงคนในบ้านที่เคยรับราชการ — ชีวิตที่ไม่ใช่ลูกทหาร/ตำรวจได้ "พ่อเล่าเรื่องสมัยหนุ่ม" ผิด ๆ
    id: 'heir-unguarded',
    desc: `ข้อความที่ใช้ {ทายาท:…} {ผู้ใหญ่ทายาท} {ทางแม่} ต้องกั้นด้วยธงทายาท (${HEIR_FLAGS.join(' / ')}): when.parent_flags.has ทั้งใบ หรือ show_if.parent_flags.has ของตัวเลือกนั้น`,
    event(e, ctx, r) {
      const guarded = (w) => list(w?.parent_flags?.has).some((f) => HEIR_FLAGS.includes(f));
      if (guarded(e.when)) return;
      const heirText = (s) => typeof s === 'string' && HEIR_PH.test(s);
      if (heirText(e.title) || heirText(e.text)) r('.text', 'ใช้ตัวแทนฝั่งทายาท แต่การ์ดไม่กั้นด้วยธงทายาท');
      for (const { c, path } of choicesOf(e)) {
        if (guarded(c.show_if)) continue;
        const texts = [c.text, c.label, c.hint, c.result, c.requires?.reason, ...Object.values(c.requires?.reasons ?? {}), ...list(c.outcomes).map((o) => o?.text)];
        if (texts.some(heirText)) r(path, 'ตัวเลือกใช้ตัวแทนฝั่งทายาท แต่ไม่กั้นด้วยธงทายาท (ทั้งใบหรือ show_if ของตัวเลือก)');
      }
    },
  },
  {
    id: 'cond-flag-shape',
    desc: 'parent_flags · home_flags ใน when.not ต้องเป็น {has: [...], not: [...]} — เขียนเป็นรายการตรง ๆ เงื่อนไขจะเป็นจริงเสมอ',
    event(e, ctx, r) {
      for (const [k, v, at] of nestedFlagConds(e)) {
        if (!isObj(v) || ['has', 'not'].some((x) => v[x] !== undefined && !Array.isArray(v[x]))) r(at, `${k} ต้องเป็น {has: [...], not: [...]} เช่น {has: [ชื่อธง]}`);
      }
    },
  },
  {
    id: 'show-if-shape',
    desc: 'show_if / hide_if เป็นเงื่อนไขอย่างน้อย 1 ข้อ (ค่าข้างในตรวจที่ cond-values) · flags parent_flags home_flags (รวมใต้ not) ต้องเป็น {has: [...], not: [...]}',
    event(e, ctx, r) {
      for (const { c, path } of choicesOf(e)) for (const k of ['show_if', 'hide_if']) {
        const cond = c[k];
        if (cond === undefined) continue;
        const at = `${path}.${k}`;
        // แกนอ่านก้อนผิดรูปหรือก้อนว่างว่าผ่านเสมอ: show_if เห็นทุกคน · hide_if ซ่อนทุกคน
        if (!isObj(cond) || !Object.keys(cond).length) { r(at, `${k} ต้องเป็นเงื่อนไขอย่างน้อย 1 ข้อ`); continue; }
        for (const [sub, w] of [['', cond], ['.not', cond.not]]) for (const key of ['flags', 'parent_flags', 'home_flags']) {
          const f = w?.[key];
          if (f === undefined) continue;
          const bad = !isObj(f) || !Object.keys(f).length || ['has', 'not'].some((q) => f[q] !== undefined && !Array.isArray(f[q]));
          if (bad) r(`${at}${sub}.${key}`, `${key} ต้องเป็น {has: [...], not: [...]}`);
        }
      }
    },
  },
  {
    id: 'when-shape',
    desc: 'เงื่อนไขเกิดแบบประกาศ: ช่วงอายุ/ปี · ฐานะ · ภาค · เพศ · ค่าสถานะ min/max · ธง has/not · สมาชิกครอบครัว — ค่าต้องอยู่ในรายการ',
    event(e, ctx, r) {
      const w = e.when;
      if (w === undefined) return;
      if (!isObj(w)) return r('.when', 'when ต้องเป็น object');
      if (w.age !== undefined && !isRange(w.age, 0, 120)) r('.when.age', 'age ต้องเป็น [จาก, ถึง] 0–120');
      if (w.year !== undefined && (!isRange(w.year, YEAR_MIN, YEAR_MAX) || (isRange(e.years, YEAR_MIN, YEAR_MAX) && (w.year[0] > e.years[1] || w.year[1] < e.years[0])))) {
        r('.when.year', 'year ต้องเป็นช่วงปีที่ทับกับ years');
      }
      if (w.class !== undefined && !nonEmptySubset(w.class, CLASSES)) r('.when.class', `class ต้องเป็นรายการจาก ${CLASSES.join(' ')}`);
      if (w.region !== undefined && !nonEmptySubset(w.region, ctx.regions)) r('.when.region', `region ต้องเป็นรายการจาก ${ctx.regions.join(' · ')}`);
      if (w.province !== undefined && !nonEmptySubset(w.province, ctx.provinces)) r('.when.province', `province ต้องเป็นรายการจากจังหวัดใน data/birthplace.json`);
      if (w.religion !== undefined && !nonEmptySubset(w.religion, RELIGIONS)) r('.when.religion', `religion ต้องเป็นรายการจาก ${RELIGIONS.join(' · ')}`);
      if (w.sex !== undefined && !nonEmptySubset(w.sex, SEXES)) r('.when.sex', `sex ต้องเป็นรายการจาก ${SEXES.join(' ')}`);
      if (w.identity !== undefined && !nonEmptySubset(w.identity, IDENTITIES)) r('.when.identity', `identity ต้องเป็นรายการจาก ${IDENTITIES.join(' ')}`);
      if (w.speech !== undefined && !nonEmptySubset(w.speech, SEXES)) r('.when.speech', `speech ต้องเป็นรายการจาก ${SEXES.join(' ')}`);
      if (w.teacher !== undefined && !['none', 'has', 'cut'].includes(w.teacher)) r('.when.teacher', 'teacher ต้องเป็น none has cut');
      if (w.craft !== undefined && !(isObj(w.craft) && (w.craft.skill === 'any' || ctx.craftSkills?.includes(w.craft.skill)) && Object.keys(w.craft).every((k) => ['skill', 'min', 'max'].includes(k)) && [w.craft.min, w.craft.max].some((n) => n !== undefined) && [w.craft.min, w.craft.max].every((n) => n === undefined || (Number.isInteger(n) && n >= 0)) && (w.craft.min ?? 0) <= (w.craft.max ?? Infinity))) r('.when.craft', `craft ต้องเป็น {skill: any|${ctx.craftSkills?.join('|')}, min, max} มี min หรือ max อย่างน้อยหนึ่งตัว`);
      if (w.craft_exam !== undefined && !['pass', 'fail'].includes(w.craft_exam)) r('.when.craft_exam', 'craft_exam ต้องเป็น pass fail');
      if (w.secret_skill !== undefined && w.secret_skill !== true) r('.when.secret_skill', 'secret_skill ใส่ได้แค่ true');
      if (w.tree !== undefined && !(Array.isArray(w.tree) && w.tree.length && w.tree.every((id) => ctx.treeIds?.includes(id)))) r('.when.tree', 'tree ต้องเป็นรายการ id โหนดต้นไม้ที่มีในทะเบียน (content/rules/tree.yaml)');
      if (w.tree_tier !== undefined && !(isObj(w.tree_tier) && Object.keys(w.tree_tier).length && Object.entries(w.tree_tier).every(([b, n]) => ctx.treeBranches?.includes(b) && Number.isInteger(n) && n >= 1 && n <= TREE_TIER.length))) r('.when.tree_tier', `tree_tier ต้องเป็น {แขนง: ขั้น 1–${TREE_TIER.length}} แขนงจาก ${ctx.treeBranches?.join(' ')}`);
      if (w.cond !== undefined && !(Array.isArray(w.cond) && w.cond.length && w.cond.every((id) => typeof id === 'string' && COND_ID.test(id)))) r('.when.cond', 'cond ต้องเป็นรายการ id สภาวะ (ต้องมีทุกตัวพร้อมกัน)');
      const top = OVERLAP_STAGE_MIN.length - 1;
      if (w.kin_ghost !== undefined && !nonEmptySubset(w.kin_ghost, ['haunt', 'warn'])) r('.when.kin_ghost', 'kin_ghost ต้องเป็นรายการจาก haunt warn (สีหน้าผีญาติ)');
      if (w.overlap_stage !== undefined && !isRange(w.overlap_stage, 0, top)) r('.when.overlap_stage', `overlap_stage ต้องเป็น [จาก, ถึง] ขั้น 0–${top} จำนวนเต็ม`);
      if (w.ancestor !== undefined && w.ancestor !== true) r('.when.ancestor', 'ancestor ต้องเป็น true (มีแถวชาติไทยในผังตระกูล)');
      if (w.blood_heir !== undefined && w.blood_heir !== true) r('.when.blood_heir', 'blood_heir ต้องเป็น true (เล่นต่อเป็นผู้สืบสายเลือด)');
      if (w.in_office !== undefined && typeof w.in_office !== 'boolean') r('.when.in_office', 'in_office ต้องเป็น true/false (ตอนนี้ถือตำแหน่งการเมืองหรือไม่)');
      if (w.party !== undefined && !nonEmptySubset(w.party, ctx.partyIds)) r('.when.party', `party ต้องเป็นรายการจาก ${ctx.partyIds.join(' ')} (id ใน data/parties.json · own = พรรคที่ผู้เล่นตั้งเอง)`);
      if (w.office_rank !== undefined && !(isObj(w.office_rank) && Object.keys(w.office_rank).join() === 'min' && isInt(w.office_rank.min) && w.office_rank.min >= 0 && w.office_rank.min <= 4)) r('.when.office_rank', 'office_rank ต้องเป็น {min: 0–4} (ถือตำแหน่งการเมืองตั้งแต่ขั้นนี้)');
      if (w.upright !== undefined && !(isObj(w.upright) && Object.keys(w.upright).join() === 'min' && isInt(w.upright.min) && w.upright.min >= 1)) r('.when.upright', 'upright ต้องเป็น {min: จำนวนครั้ง 1 ขึ้นไป}');
      if (w.working !== undefined && typeof w.working !== 'boolean') r('.when.working', 'working ต้องเป็น true/false (ทำงานอยู่ปีนี้)');
      if (w.owes !== undefined && !nonEmptySubset(w.owes, DEBTS.map((d) => d.id))) r('.when.owes', `owes ต้องเป็นรายการชนิดหนี้จาก ${DEBTS.map((d) => d.id).join(' ')} (ค้างอยู่อย่างน้อยหนึ่งชนิด)`);
      if (w.not !== undefined) {
        if (!isObj(w.not) || !Object.keys(w.not).length) r('.when.not', 'not ต้องเป็นเงื่อนไขย่อยอย่างน้อย 1 ข้อ (ไม่ออกเมื่อผ่านครบทุกข้อ)');
        else if (w.not.not !== undefined) r('.when.not.not', 'not ซ้อน not ไม่ได้ — เขียนเงื่อนไขตรง ๆ');
        else this.event({ ...e, when: w.not }, ctx, notPath(r));
      }
      if (w.stats !== undefined) {
        if (!isObj(w.stats)) r('.when.stats', 'stats ต้องเป็น object');
        else for (const [k, b] of Object.entries(w.stats)) if (!bound(b)) r(`.when.stats.${k}`, 'ต้องเป็น {min, max} 0–100 min ≤ max');
      }
      for (const k of MONEY_KEYS) if (w[k] !== undefined && !ratioBound(w[k])) r(`.when.${k}`, 'ต้องเป็น {min, max} อัตราส่วน ≥ 0 อย่างน้อยหนึ่งขอบ min ≤ max');
      if (w.flags !== undefined) {
        if (!isObj(w.flags) || ['has', 'not'].some((k) => w.flags[k] !== undefined && !Array.isArray(w.flags[k]))) r('.when.flags', 'flags ต้องเป็น {has: [...], not: [...]}');
      }
      if (w.family !== undefined) {
        if (!Array.isArray(w.family)) return r('.when.family', 'family ต้องเป็นรายการ');
        w.family.forEach((f, i) => {
          const p = `.when.family[${i}]`;
          if (!isObj(f) || !FAMILY_ROLES.includes(f.role)) return r(p, `role ต้องเป็น ${FAMILY_ROLES.join(' ')}`);
          if (f.age !== undefined && !isRange(f.age, 0, 120)) r(`${p}.age`, 'age ต้องเป็น [จาก, ถึง] 0–120');
          if (f.alive !== undefined && typeof f.alive !== 'boolean') r(`${p}.alive`, 'alive ต้องเป็น true/false');
          if (f.sex !== undefined && !SEXES.includes(f.sex)) r(`${p}.sex`, `sex ต้องเป็น ${SEXES.join(' ')}`);
          if (f.count !== undefined && !isRange(f.count, 0, 20)) r(`${p}.count`, 'count ต้องเป็น [จาก, ถึง] 0–20');
          if (f.stage !== undefined && ![].concat(f.stage).every((x) => COURT_STAGES.includes(x))) r(`${p}.stage`, `stage ต้องเป็น ${COURT_STAGES.join(' ')} (หรือรายการ)`);
          if (f.dying !== undefined && (f.role !== 'friend' || typeof f.dying !== 'boolean')) r(`${p}.dying`, 'dying ใช้กับ role: friend เป็น true หรือ false');
          if (f.softNo !== undefined && (f.role !== 'courter' || f.softNo !== true)) r(`${p}.softNo`, 'softNo: true ใช้กับ role: courter');
          for (const k of ['second', 'opposite', 'kids']) if (f[k] !== undefined && (f.role !== 'friend' || typeof f[k] !== 'boolean')) r(`${p}.${k}`, `${k} ใช้กับ role: friend เป็น true หรือ false`);
          if (f.tie !== undefined && (f.role !== 'peer' || ![].concat(f.tie).length || ![].concat(f.tie).every((x) => COHORT_TIES.includes(x)))) r(`${p}.tie`, `tie ใช้กับ role: peer เป็น ${COHORT_TIES.join(' ')} (หรือรายการ)`);
          if (f.feud !== undefined && (f.role !== 'peer' || ![].concat(f.feud).length || ![].concat(f.feud).every((x) => x === 'none' || COHORT_FEUDS.includes(x)))) r(`${p}.feud`, `feud ใช้กับ role: peer เป็น none ${COHORT_FEUDS.join(' ')} (หรือรายการ)`);
          if (f.died !== undefined && !(Array.isArray(f.died) && f.died.length === 2 && f.died.every(Number.isInteger) && f.died[0] <= f.died[1])) r(`${p}.died`, 'died = อายุตอนตาย [ต่ำสุด, สูงสุด] เป็นจำนวนเต็ม');
          if (f.years !== undefined && !isRange(f.years, 0, 120)) r(`${p}.years`, 'years ต้องเป็น [จาก, ถึง] 0–120 (ปีที่จีบ/คบมา)');
          if (f.bond !== undefined && !isRange(f.bond, 0, 100)) r(`${p}.bond`, 'bond ต้องเป็น [จาก, ถึง] 0–100 (ความผูกพันรายคน)');
          if (f.taught !== undefined && !(f.role === 'disciple' && typeof f.taught === 'boolean')) r(`${p}.taught`, 'taught ใช้กับ role disciple เป็น true/false');
          // มีแต่ลูกที่ลงทางเรียนไว้ · role อื่นผ่านด่านได้แต่การ์ดไม่มีวันออก
          if (f.path !== undefined && f.role !== 'child') r(`${p}.path`, `path ใช้ได้เฉพาะ role child (ได้ ${f.role}) เพราะมีแต่ลูกที่บันทึกทางเรียน`);
          else if (f.path !== undefined && !(isObj(f.path) && Object.keys(f.path).length && Object.entries(f.path).every(([s, v]) => Object.hasOwn(KID_PATH, s) && KID_PATH[s].includes(v)))) r(`${p}.path`, `path ต้องเป็น {ขั้น: ทาง} ตาม KID_PATH: ${Object.entries(KID_PATH).map(([s, v]) => `${s}=${v.join('|')}`).join(' ')}`);
          // ลูกที่ยังไม่มีขั้นนั้นผ่านเสมอ · ค่าที่สะกดผิดจะไม่กันใครเลย จึงตรวจกับ KID_PATH ทุกค่า
          if (f.path_not !== undefined && f.role !== 'child') r(`${p}.path_not`, `path_not ใช้ได้เฉพาะ role child (ได้ ${f.role}) เพราะมีแต่ลูกที่บันทึกทางเรียน`);
          else if (f.path_not !== undefined && !(isObj(f.path_not) && Object.keys(f.path_not).length && Object.entries(f.path_not).every(([s, v]) => Object.hasOwn(KID_PATH, s) && [].concat(v).length && [].concat(v).every((x) => KID_PATH[s].includes(x))))) r(`${p}.path_not`, `path_not ต้องเป็น {ขั้น: ทางหรือรายการทาง} ตาม KID_PATH: ${Object.entries(KID_PATH).map(([s, v]) => `${s}=${v.join('|')}`).join(' ')}`);
          for (const k of ['health', 'relations']) if (f[k] !== undefined && !bound(f[k])) r(`${p}.${k}`, 'ต้องเป็น {min, max} 0–100');
        });
      }
    },
  },
  {
    id: 'weight-shape',
    desc: 'weight เป็นเลขบวก · multipliers ของเหตุการณ์และของผลสุ่มแต่ละทาง (ฐานะ · ค่าสถานะ · กรรม · ชื่อเสียงตระกูล · ธง) เป็นเลขบวก',
    event(e, ctx, r) {
      if (e.weight !== undefined && !positive(e.weight)) r('.weight', 'weight ต้องเป็นเลขบวก');
      checkMultipliers(e.multipliers, '.multipliers', r);
      for (const { node, path } of effectSites(e)) if (path.includes('outcomes')) checkMultipliers(node.multipliers, `${path}.multipliers`, r);
    },
  },
  {
    id: 'effect-level',
    desc: 'ผลต่อค่าสถานะ (รวม chronic ที่ไหลทุกปี) เป็นระดับจำนวนเต็ม ±1..±3 ไม่ใช่ตัวเลขดิบ · income_mult อยู่ในเพดาน',
    event(e, ctx, r) {
      for (const { node, path } of effectSites(e)) {
        if (node.effects === undefined) continue;
        if (!isObj(node.effects)) { r(`${path}.effects`, 'effects ต้องเป็น object'); continue; }
        for (const k of STAT_KEYS) {
          const v = node.effects[k];
          if (v !== undefined && !(isInt(v) && v !== 0 && Math.abs(v) <= 3)) r(`${path}.effects.${k}`, `ระดับต้องเป็น ±1..±3 ได้ ${v}`);
        }
        const ch = node.effects.chronic;
        if (ch !== undefined) {
          if (!isObj(ch)) r(`${path}.effects.chronic`, 'chronic ต้องเป็น {ค่าสถานะ: ระดับ}');
          else for (const [k, v] of Object.entries(ch)) if (!(isInt(v) && v !== 0 && Math.abs(v) <= 3)) r(`${path}.effects.chronic.${k}`, `ระดับต้องเป็น ±1..±3 ได้ ${v}`);
        }
        const cd = node.effects.cond;
        if (cd !== undefined) {
          if (!isObj(cd)) r(`${path}.effects.cond`, 'cond ต้องเป็น {id, years, chronic}');
          else {
            if (typeof cd.id !== 'string' || !COND_ID.test(cd.id)) r(`${path}.effects.cond.id`, 'id สภาวะต้องเป็น a-z 0-9 _ ขึ้นต้นด้วยตัวอักษร');
            if (!(isInt(cd.years) && cd.years >= 1 && cd.years <= COND_YEARS_MAX)) r(`${path}.effects.cond.years`, `years ต้องเป็นจำนวนเต็ม 1–${COND_YEARS_MAX}`);
            // เงินรายปี (59b): เท่าของรายได้ครัวเรือนต่อปี หักทุกปีที่สภาวะยังอยู่ · ต้องมีผลอย่างน้อยหนึ่งอย่าง (ค่าเรื้อรัง หรือเงิน)
            const hasMoney = cd.money !== undefined;
            if (hasMoney && !(typeof cd.money === 'number' && cd.money > 0 && cd.money <= COND_MONEY_MAX)) r(`${path}.effects.cond.money`, `money ต้องเป็นเลขบวก ไม่เกิน ${COND_MONEY_MAX} (เท่าของรายได้ครัวเรือนต่อปี)`);
            if (typeof cd.id === 'string' && ctx.condIds && !ctx.condIds.includes(cd.id)) r(`${path}.effects.cond.id`, `สภาวะ ${cd.id} ไม่มีชื่อใน content/rules/conds.yaml`);
            if (cd.chronic === undefined && !hasMoney) r(`${path}.effects.cond.chronic`, 'ต้องมี chronic หรือ money อย่างน้อยหนึ่งอย่าง');
            else if (cd.chronic !== undefined && (!isObj(cd.chronic) || !Object.keys(cd.chronic).length)) r(`${path}.effects.cond.chronic`, 'chronic ต้องเป็น {ค่าสถานะ: ระดับ} อย่างน้อยหนึ่งค่า');
            else if (cd.chronic) for (const [k, v] of Object.entries(cd.chronic)) if (!(isInt(v) && v !== 0 && Math.abs(v) <= 3)) r(`${path}.effects.cond.chronic.${k}`, `ระดับต้องเป็น ±1..±3 ได้ ${v}`);
          }
        }
        const ce = node.effects.cond_end;
        if (ce !== undefined && !(typeof ce === 'string' && COND_ID.test(ce))) r(`${path}.effects.cond_end`, 'cond_end ต้องเป็น id สภาวะ');
        // เนื้อหาถอดตำแหน่งได้อย่างเดียว · ให้ตำแหน่งเป็นหน้าที่การ์ดเลือกตั้งของแกน
        if (node.effects.office_out !== undefined && node.effects.office_out !== true) r(`${path}.effects.office_out`, `office_out ต้องเป็น true ได้ ${node.effects.office_out}`);
        if (node.effects.edu_up !== undefined && node.effects.edu_up !== 1) r(`${path}.effects.edu_up`, `edu_up ยกได้ทีละ 1 ขั้นเท่านั้น ได้ ${node.effects.edu_up}`);
        const im = node.effects.income_mult;
        if (im !== undefined && !(typeof im === 'number' && im >= INCOME_MULT[0] && im <= INCOME_MULT[1] && im !== 1)) r(`${path}.effects.income_mult`, `ตัวคูณรายได้ต้องอยู่ ${INCOME_MULT[0]}–${INCOME_MULT[1]} และไม่ใช่ 1 ได้ ${im}`);
      }
    },
  },
  {
    id: 'money-unit',
    desc: 'เงินต้องระบุหน่วย {unit: income_x | fixed_baht | owed | wage_year, amount, ref_year?, kind?} (owed ต้องมี kind = ชนิดหนี้) · cost เป็นจำนวนบวก (จ่ายออก) · ห้ามมีทั้ง cost และ effects.money',
    event(e, ctx, r) {
      for (const { node, path } of effectSites(e)) {
        const m = isObj(node.effects) ? node.effects.money : undefined;
        if (m !== undefined && !isMoney(m)) r(`${path}.effects.money`, `เงินต้องเป็น {unit: income_x|fixed_baht|wage_year, amount} หรือ {unit: owed, kind, amount} ได้ ${JSON.stringify(m)}`);
        if (node.cost !== undefined && !(isMoney(node.cost) && node.cost.amount > 0)) r(`${path}.cost`, 'cost ต้องเป็นเงินมีหน่วย amount > 0');
        if (node.cost !== undefined && m !== undefined) r(path, 'มีทั้ง cost และ effects.money — เลือกอย่างเดียว');
      }
      const b = isObj(e.belief) ? e.belief : {};
      const v = isObj(b.vow) ? b.vow : {};
      for (const [p, m] of [['.belief.stake', b.stake], ['.belief.vow.redeem_full_cost', v.redeem_full_cost], ['.belief.vow.redeem_light_cost', v.redeem_light_cost]]) {
        if (m !== undefined && !(isMoney(m) && m.amount > 0)) r(p, 'ต้องเป็นเงินมีหน่วย amount > 0');
      }
    },
  },
  {
    id: 'debt-shape',
    desc: `กู้เงิน effects.debt = {kind: ${DEBTS.map((d) => d.id).join('|')}, amount: เงินมีหน่วย amount > 0} · ปิดหนี้ effects.settle = ชนิดหนี้ · ร้องเรียนดอกนอกระบบ effects.complain = true`,
    event(e, ctx, r) {
      for (const { node, path } of effectSites(e)) {
        const v = isObj(node.effects) ? node.effects.debt : undefined;
        if (v === undefined) continue;
        if (!isObj(v) || !DEBTS.some((d) => d.id === v.kind) || !(isMoney(v.amount) && v.amount.amount > 0)) {
          r(`${path}.effects.debt`, `ต้องเป็น {kind: ชนิดหนี้, amount: {unit, amount > 0}} ได้ ${JSON.stringify(v)}`);
        }
      }
      for (const { node, path } of effectSites(e)) {
        const fx = isObj(node.effects) ? node.effects : {};
        if (fx.settle !== undefined && !DEBTS.some((d) => d.id === fx.settle)) r(`${path}.effects.settle`, `ปิดหนี้ต้องเป็นชนิดหนี้ (${DEBTS.map((d) => d.id).join(' ')}) ได้ ${JSON.stringify(fx.settle)}`);
        if (fx.complain !== undefined && fx.complain !== true) r(`${path}.effects.complain`, 'complain ต้องเป็น true เท่านั้น');
      }
    },
  },
  {
    id: 'grey-shape',
    desc: 'เงินเทา effects.money.grey = true กับเงินได้ (amount > 0) เท่านั้น · grey_seize / grey_launder = สัดส่วน 0 < x ≤ 1 · grey_launder อยู่บนตัวเลือก (ล็อกปีละครั้ง) ไม่อยู่ในผลสุ่ม',
    event(e, ctx, r) {
      for (const { node, path } of effectSites(e)) {
        const fx = isObj(node.effects) ? node.effects : {};
        const m = fx.money;
        if (isObj(m) && m.grey !== undefined && !(m.grey === true && typeof m.amount === 'number' && m.amount > 0)) r(`${path}.effects.money.grey`, `grey ต้องเป็น true กับเงินได้ (amount > 0) ได้ ${JSON.stringify(m)}`);
        for (const k of ['grey_seize', 'grey_launder']) {
          if (fx[k] !== undefined && !(typeof fx[k] === 'number' && fx[k] > 0 && fx[k] <= 1)) r(`${path}.effects.${k}`, `ต้องเป็นสัดส่วน 0 < x ≤ 1 ได้ ${JSON.stringify(fx[k])}`);
        }
        if (fx.grey_launder !== undefined && /outcomes/.test(path)) r(`${path}.effects.grey_launder`, 'ฟอกต้องอยู่บนตัวเลือก ไม่ใช่ผลสุ่ม (ล็อกปีละครั้งอ่านจากตัวเลือก)');
      }
      for (const [kind, node, path] of shaped(e)) {
        if (kind === 'money' && isObj(node) && node.grey !== undefined && !/\.effects\.money$/.test(path)) r(path, 'grey ใช้ได้เฉพาะ effects.money');
      }
    },
  },
  {
    id: 'invest-shape',
    desc: `ย้ายเงินเข้าสินทรัพย์ effects.invest = {asset: ${ASSETS.map((a) => a.id).join('|')}, share: 0 < สัดส่วน ≤ 1}`,
    event(e, ctx, r) {
      for (const { node, path } of effectSites(e)) {
        const v = isObj(node.effects) ? node.effects.invest : undefined;
        if (v === undefined) continue;
        if (!isObj(v) || !ASSETS.some((a) => a.id === v.asset) || !(typeof v.share === 'number' && v.share > 0 && v.share <= 1)) {
          r(`${path}.effects.invest`, `ต้องเป็น {asset: id สินทรัพย์, share: 0–1} ได้ ${JSON.stringify(v)}`);
        }
      }
    },
  },
  {
    id: 'outcomes-shape',
    desc: 'ผลสุ่ม outcomes มีอย่างน้อย 2 ทาง แต่ละทางมี weight เลขบวก',
    event(e, ctx, r) {
      for (const { c, path } of choicesOf(e)) {
        // ผลทางเดียว (Q1): result เป็นข้อความ · ใช้คู่กับ outcomes ไม่ได้ (ผลสุ่มเล่าผลเองแล้ว)
        if (c.result !== undefined && (typeof c.result !== 'string' || !c.result.trim())) r(`${path}.result`, 'result ต้องเป็นข้อความ');
        if (c.result !== undefined && c.outcomes !== undefined) r(`${path}.result`, 'มี outcomes แล้วใส่ result ไม่ได้ — เขียนข้อความผลในแต่ละทางแทน');
        if (c.next !== undefined && c.result === undefined) r(`${path}.next`, 'next บนตัวเลือกใช้คู่กับ result เท่านั้น — ผลสุ่มใส่ next ในแต่ละทาง');
        if (c.outcomes === undefined) continue;
        if (!Array.isArray(c.outcomes) || c.outcomes.length < 2) { r(`${path}.outcomes`, 'outcomes ต้องมีอย่างน้อย 2 ทาง (ผลทางเดียวใช้ result)'); continue; }
        c.outcomes.forEach((o, j) => !(isObj(o) && positive(o.weight)) && r(`${path}.outcomes[${j}]`, 'ต้องมี weight เลขบวก'));
      }
    },
  },
  {
    id: 'text-placeholder',
    desc: `ช่องแทนค่าในข้อความต้องอยู่ในรายการปิด ${Object.keys(PLACEHOLDERS).map((k) => `{${k}}`).join(' ')}`,
    event(e, ctx, r) {
      for (const { path, s } of textsOf(e)) {
        for (const k of placeholdersIn(s)) if (!(k in PLACEHOLDERS) && !isCondPlaceholder(k) && !isLedgerPlaceholder(k)) r(path, `ช่องแทนค่า {${k}} ไม่อยู่ในรายการ`);
      }
    },
  },  {
    id: 'era-ref',
    desc: 'era ชี้ id เหตุการณ์บ้านเมืองใน data/era-events.json · การ์ดบ้านเมืองไม่มีอายุตายตัว (ห้ามมี at_age/weight — เกิดเมื่อเหตุการณ์บ้านเมืองมาเท่านั้น)',
    event(e, ctx, r) {
      if (e.era === undefined) return;
      if (typeof e.era !== 'string' || !ctx.eras.has(e.era)) r('.era', `ไม่มีเหตุการณ์บ้านเมือง "${e.era}" (${[...ctx.eras].join(' ')})`);
      if (e.at_age !== undefined || e.weight !== undefined) r('.era', 'การ์ดบ้านเมืองห้ามมี at_age หรือ weight');
    },
  },
  {
    id: 'era-shadow',
    desc: 'การ์ด era เดียวกัน เงื่อนไข when ของใบที่มาก่อนครอบใบหลังหมด = ใบหลังไม่มีวันออก (แกนหยิบใบแรกที่ผ่าน) · ใบทั่วไปต้องอยู่หลังใบเฉพาะกลุ่ม',
    all(events, ctx, r) {
      const by = new Map();
      for (const x of events) {
        if (typeof x.e.era !== 'string' || !isObj(x.e.when) || !Array.isArray(x.e.when.age)) continue;
        by.set(x.e.era, [...(by.get(x.e.era) ?? []), x]);
      }
      for (const list of by.values()) {
        for (let j = 1; j < list.length; j++) {
          const hit = list.slice(0, j).find((a) => whenCovers(a.e.when, list[j].e.when));
          if (hit) r(list[j], '.when', `ใบ ${hit.e.id} อยู่ก่อนและเงื่อนไขครอบใบนี้หมด — ใบนี้ไม่มีวันออก (ย้ายใบเฉพาะกลุ่มขึ้นก่อน)`);
        }
      }
    },
  },
  {
    id: 'repeat-shape',
    desc: 'repeat = {gap: เว้นกี่ปี 1–100, max: ออกได้กี่ครั้ง 2–20} · ใช้ได้เฉพาะใบในกองสุ่ม (มี weight ไม่มี at_age ไม่ผูก era)',
    event(e, ctx, r) {
      const p = e.repeat;
      if (p === undefined) return;
      if (!isObj(p) || !(isInt(p.gap) && p.gap >= 1 && p.gap <= 100) || !(isInt(p.max) && p.max >= 2 && p.max <= 20)) r('.repeat', `ต้องเป็น {gap: 1–100, max: 2–20} ได้ ${JSON.stringify(p)}`);
      if (e.weight === undefined || e.at_age !== undefined || e.era !== undefined) r('.repeat', 'repeat ใช้ได้กับใบในกองสุ่มเท่านั้น (มี weight · ไม่มี at_age · ไม่มี era)');
    },
  },
  {
    id: 'prelude-shape',
    desc: `prelude = {before: ด่านสอบ (${EXAMS.join(' ')}), chance: 0–1} · การ์ดนำออกในคิวก่อนด่านปีจบช่วงเรียน — ห้ามมี weight/at_age/era/repeat และ stage ต้องเป็นช่วงวัยของปีด่าน`,
    event(e, ctx, r) {
      const p = e.prelude;
      if (p === undefined) return;
      if (!isObj(p) || !EXAMS.includes(p.before) || !(typeof p.chance === 'number' && p.chance > 0 && p.chance <= 1)) {
        r('.prelude', `ต้องเป็น {before: ${EXAMS.join('|')}, chance: 0–1} ได้ ${JSON.stringify(p)}`);
        return;
      }
      if (e.weight !== undefined || e.at_age !== undefined || e.era !== undefined || e.repeat !== undefined) r('.prelude', 'การ์ดนำห้ามมี weight/at_age/era/repeat — ออกได้ทางเดียวคือก่อนด่าน');
      const ages = Object.values(TRACKS).filter((t) => t.exam === p.before).map((t) => t.until);
      const span = STAGE_AGES[e.stage];
      if (span && !ages.some((a) => a >= span[0] && a <= span[1])) r('.stage', `ด่าน ${p.before} อยู่ที่อายุ ${ages.join('/')} ไม่อยู่ในช่วง ${e.stage}`);
    },
  },
  {
    id: 'first-of-shape',
    desc: 'first_of = id สายใน data/careers.json (B170) · การ์ดทางแรกออกตอนเข้าสายเท่านั้น — ห้ามมี weight/at_age/era/repeat/prelude',
    event(e, ctx, r) {
      if (e.first_of === undefined) return;
      if (!ctx.ladders.includes(e.first_of)) r('.first_of', `ต้องเป็น id สาย ${ctx.ladders.join('|')} ได้ ${JSON.stringify(e.first_of)}`);
      if (['weight', 'at_age', 'era', 'repeat', 'prelude'].some((k) => e[k] !== undefined)) r('.first_of', 'การ์ดทางแรกห้ามมี weight/at_age/era/repeat/prelude — ออกได้ทางเดียวคือปีที่เข้าสาย');
    },
  },
  {
    id: 'ill-care-shape',
    desc: 'ill_care = true เท่านั้น (tld 374) · การ์ดของโรคที่นัด แกนส่งเองตาม when.illness {causes, left} ปีละใบ — ห้ามมี weight/at_age/era/repeat/prelude/first_of/herald_of',
    event(e, ctx, r) {
      if (e.ill_care === undefined) return;
      if (e.ill_care !== true) r('.ill_care', 'ต้องเป็น true');
      if (!e.when?.illness?.causes || !e.when.illness.left) r('.ill_care', 'ต้องมี when.illness {causes, left} ไม่งั้นแกนส่งให้โรคไหนก็ได้');
      if (['weight', 'at_age', 'era', 'repeat', 'prelude', 'first_of', 'herald_of'].some((k) => e[k] !== undefined)) r('.ill_care', 'การ์ดของโรคที่นัดห้ามมี weight/at_age/era/repeat/prelude/first_of/herald_of — ออกได้ทางเดียวคือแกนส่ง');
    },
  },
  {
    id: 'herald-of-shape',
    desc: 'herald_of = id เหตุการณ์บ้านเมือง (afterfall-1) · ใบลางออกปีก่อนภัยที่จะได้ใบรับมือครั้งแรกเท่านั้น — ห้ามมี weight/at_age/era/repeat/prelude/first_of',
    event(e, ctx, r) {
      if (e.herald_of === undefined) return;
      if (typeof e.herald_of !== 'string' || !ctx.eras.has(e.herald_of)) r('.herald_of', `ไม่มีเหตุการณ์บ้านเมือง "${e.herald_of}" (${[...ctx.eras].join(' ')})`);
      if (['weight', 'at_age', 'era', 'repeat', 'prelude', 'first_of'].some((k) => e[k] !== undefined)) r('.herald_of', 'ใบลางห้ามมี weight/at_age/era/repeat/prelude/first_of — ออกได้ทางเดียวคือปีก่อนภัย');
    },
  },
  {
    id: 'quota-free-shape',
    desc: `quota_free = true หรือ always · true = การ์ดต่อวัยเด็กไม่หักโควตาการ์ดสุ่มของปี (ใบ 127) ใช้ได้เฉพาะการ์ดที่จบก่อนอายุ ${CHAIN_QUOTA_FROM} (when.age ขอบบน หรือช่วงวัยของ stage) · always = ไม่หักทุกอายุ (decisions tld 773) · ทั้งสองแบบห้ามมี weight/at_age/era/first_of/herald_of/prelude (ต้องมาทางเรื่องต่อหรือนัดเท่านั้น ไม่ใช่การ์ดกองสุ่ม)`,
    event(e, ctx, r) {
      if (e.quota_free === undefined) return;
      if (e.quota_free !== true && e.quota_free !== 'always') { r('.quota_free', `quota_free ต้องเป็น true หรือ always (ได้ ${JSON.stringify(e.quota_free)}) — ไม่ต้องการก็ลบช่องออก`); return; }
      const top = isObj(e.when) && isRange(e.when.age, 0, 120) ? e.when.age[1] : STAGE_AGES[e.stage]?.[1];
      if (e.quota_free === true && !(top < CHAIN_QUOTA_FROM)) r('.quota_free', `true ใช้ได้เฉพาะการ์ดอายุต่ำกว่า ${CHAIN_QUOTA_FROM} (ขอบบนของการ์ดนี้ ${top ?? 'ไม่รู้'}) — ชุดผู้ใหญ่หักโควตาเหมือนเดิม`);
      if (['weight', 'at_age', 'era', 'first_of', 'herald_of', 'prelude'].some((k) => e[k] !== undefined)) r('.quota_free', 'การ์ดไม่หักโควตาห้ามมี weight/at_age/era/first_of/herald_of/prelude — ต้องมาทางเรื่องต่อ (next) หรือนัด');
    },
  },
  {
    id: 'heavy-tag',
    desc: 'heavy = รายการป้ายเรื่องหนักของการ์ด · ค่าได้แค่ turning (จุดเปลี่ยน โหมดด่วน) กับ sad (เรื่องเศร้า ยกเว้นมุก) · มีได้ทั้งคู่ ห้ามซ้ำ · ห้ามใส่บนการ์ดที่แกนสร้างเอง · silly (ตัวเลือกปั่น) = true เท่านั้น',
    event(e, ctx, r) {
      for (const { c, path } of choicesOf(e)) if (c.silly !== undefined && c.silly !== true) r(`${path}.silly`, `silly ต้องเป็น true (ได้ ${JSON.stringify(c.silly)}) — ไม่ใช่ตัวเลือกปั่นให้ลบช่องออก`);
      if (e.heavy === undefined) return;
      if (!Array.isArray(e.heavy) || !e.heavy.length) { r('.heavy', 'heavy ต้องเป็นรายการไม่ว่าง เช่น [sad]'); return; }
      for (const v of e.heavy) if (!HEAVY_TAGS.includes(v)) r('.heavy', `ป้าย "${v}" ไม่มี — มีแค่ ${HEAVY_TAGS.join(' ')}`);
      if (new Set(e.heavy).size !== e.heavy.length) r('.heavy', 'ป้ายซ้ำในรายการเดียวกัน');
      if (typeof e.id === 'string' && ENGINE_CARD.test(e.id)) r('.heavy', 'การ์ดที่แกนสร้างเอง (promo_ office_ recruit_gov early_retire job_offer) ไม่ใส่ป้ายในไฟล์เนื้อหา');
    },
  },
  {
    id: 'rarity-shape',
    desc: 'rarity = ชั้นความหายากของการ์ดในกอง (ตำนาน/หายาก/ทั่วไป คำชุดเดียวกับฉายา) · ใส่ได้เฉพาะการ์ดกองสุ่ม — ห้ามบนใบลาง (herald_of) บรรยากาศ (ambient) และการ์ดที่แกนสร้าง (ข้อ 240)',
    event(e, ctx, r) {
      if (e.rarity === undefined) return;
      if (!RARITY_TIERS.includes(e.rarity)) r('.rarity', `ต้องเป็น ${RARITY_TIERS.join(' | ')} ได้ ${JSON.stringify(e.rarity)}`);
      if (e.herald_of !== undefined || e.ambient !== undefined) r('.rarity', 'ใบลาง/การ์ดบรรยากาศไม่ติดป้ายความหายาก');
      if (typeof e.id === 'string' && ENGINE_CARD.test(e.id)) r('.rarity', 'การ์ดที่แกนสร้างเอง (promo_ office_ recruit_gov early_retire job_offer) ไม่ใส่ป้ายความหายากในไฟล์เนื้อหา');
    },
  },
  {
    id: 'ambient-shape',
    desc: 'ambient = true เท่านั้น · การ์ดบรรยากาศที่แบบชีวิต (titles picksAfter) ไม่นับ — ต้องเป็นการ์ดกองสุ่ม (มี weight) ไม่ใช่ใบลาง',
    event(e, ctx, r) {
      if (e.ambient === undefined) return;
      if (e.ambient !== true) r('.ambient', `ambient ต้องเป็น true (ได้ ${JSON.stringify(e.ambient)}) — ไม่ใช่ ambient ให้ลบช่องออก`);
      if (e.weight === undefined || e.herald_of !== undefined) r('.ambient', 'การ์ดบรรยากาศต้องมี weight และไม่ใช่ใบลาง (herald_of ข้ามแบบชีวิตอยู่แล้ว)');
    },
  },
  {
    id: 'drift-event',
    desc: 'drift_event = ชื่อเหตุแต่งที่มีหลายใบตามวัย · ใช้ได้เฉพาะ id ขึ้นต้น drift_ · ใบในเหตุเดียวกันช่วง when.age ห้ามทับ (ไม่ใส่ age = ทุกวัย)',
    event(e, ctx, r) {
      if (e.drift_event === undefined) return;
      if (typeof e.drift_event !== 'string' || !/^drift_./.test(e.drift_event)) r('.drift_event', 'ต้องเป็นชื่อเหตุเต็มคำขึ้นต้น drift_ เช่น drift_quake');
      if (typeof e.id !== 'string' || !e.id.startsWith('drift_')) r('.drift_event', 'ใช้ได้เฉพาะการ์ด id ขึ้นต้น drift_');
    },
    all(events, ctx, r) {
      const groups = new Map();
      for (const x of events) {
        if (typeof x.e.id !== 'string' || !x.e.id.startsWith('drift_')) continue;
        const key = x.e.drift_event ?? x.e.id;
        const [a0, a1] = x.e.when?.age ?? [0, Infinity];
        const seen = groups.get(key) ?? [];
        const hit = seen.find((s) => a0 <= s.a1 && s.a0 <= a1);
        // ฟ้องทั้งคู่ คนแก้จะได้เห็นว่าใบไหนชนใบไหน
        if (hit) for (const [y, other] of [[hit.x, x.e.id], [x, hit.x.e.id]]) r(y, '.when.age', `ช่วงอายุทับกับ ${other} ในเหตุ ${key}`);
        groups.set(key, [...seen, { x, a0, a1 }]);
      }
    },
  },
  {
    id: 'away-shape',
    desc: 'สถานะนอกบ้าน: away_block = รายการชนิดจากทะเบียน content/rules/away.yaml · away_call = {text} · effects.away_enter = ชนิดจากทะเบียน · effects.away_leave = true · effects.pool_stop = true (ปีนั้นไม่จั่วกองสุ่มต่อ)',
    event(e, ctx, r) {
      if (e.away_block !== undefined && !nonEmptySubset(e.away_block, ctx.awayKinds)) r('.away_block', `ต้องเป็นรายการจาก ${ctx.awayKinds.join(' ')}`);
      if (e.away_only !== undefined && !nonEmptySubset(e.away_only, ctx.awayKinds)) r('.away_only', `ต้องเป็นรายการจาก ${ctx.awayKinds.join(' ')}`);
      if (e.away_call !== undefined && (!isObj(e.away_call) || typeof e.away_call.text !== 'string' || !e.away_call.text.trim() || Object.keys(e.away_call).length !== 1)) r('.away_call', 'ต้องเป็น {text: ข้อความ}');
      for (const { c, path } of choicesOf(e)) {
        for (const [w, p] of [[c, path], ...list(c.outcomes).map((o, i) => [o, `${path}.outcomes[${i}]`])]) {
          const fx = w?.effects;
          if (!isObj(fx)) continue;
          if (fx.away_enter !== undefined && !ctx.awayKinds.includes(fx.away_enter)) r(`${p}.effects.away_enter`, `ต้องเป็นชนิด ${ctx.awayKinds.join('|')} ได้ ${JSON.stringify(fx.away_enter)}`);
          if (fx.away_leave !== undefined && fx.away_leave !== true) r(`${p}.effects.away_leave`, 'ต้องเป็น true');
          if (fx.pool_stop !== undefined && fx.pool_stop !== true) r(`${p}.effects.pool_stop`, 'ต้องเป็น true');
        }
      }
    },
  },
  {
    id: 'crisis-step-shape',
    desc: 'crisis_step = ชื่อช่วงของชุดวิกฤตบนการ์ด (ใบ 343) — ข้อความบรรทัดเดียว ห้ามว่าง ห้ามมีตัวเลข (ไม่บอกลำดับหรือจำนวนช่วง)',
    event(e, ctx, r) {
      const s = e.crisis_step;
      if (s === undefined) return;
      if (typeof s !== 'string' || !s.trim() || /[\n0-9๐-๙]/.test(s)) r('.crisis_step', `ต้องเป็นข้อความบรรทัดเดียว ไม่มีตัวเลข ได้ ${JSON.stringify(s)}`);
    },
  },
  {
    id: 'arc-shape',
    desc: 'arc = คีย์สายเรื่องรายคน (a-z0-9_ · ชื่ออยู่ทะเบียน content/rules/arcs.yaml) · ออกได้จากกองสุ่ม นัด หรือเรื่องต่อเท่านั้น — ห้ามมี at_age/era/first_of/herald_of/prelude (ทางเข้าที่ตัวคุมสายเลื่อนไม่ได้) · arc_end: true ใช้ได้เฉพาะการ์ดที่มี arc',
    event(e, ctx, r) {
      if (e.arc !== undefined) {
        if (typeof e.arc !== 'string' || !ID_RE.test(e.arc)) r('.arc', `ต้องเป็นคีย์ a-z0-9_ ได้ ${JSON.stringify(e.arc)}`);
        if (['at_age', 'era', 'first_of', 'herald_of', 'prelude'].some((k) => e[k] !== undefined)) r('.arc', 'การ์ดสายเรื่องห้ามมี at_age/era/first_of/herald_of/prelude — ออกได้จากกองสุ่ม นัด หรือเรื่องต่อ');
      }
      for (const { c, path } of choicesOf(e)) {
        for (const [w, p] of [[c, path], ...list(c.outcomes).map((o, i) => [o, `${path}.outcomes[${i}]`])]) {
          if (w?.arc_end === undefined) continue;
          if (w.arc_end !== true) r(`${p}.arc_end`, `ต้องเป็น true ได้ ${JSON.stringify(w.arc_end)}`);
          else if (e.arc === undefined) r(`${p}.arc_end`, 'arc_end ใช้ได้เฉพาะการ์ดที่มี arc');
        }
      }
    },
  },
  {
    id: 'choice-lock',
    desc: 'requires = {money?: เงินมีหน่วย amount > 0, stats?: {ค่า: {min, max}}, flags?: {has, not}, edu?: วุฒิขั้นต่ำ, family?: [{role: parent|spouse|child|grandchild, sex?, alive?, age?, count?}], age?: {min, max} 0–120 (เหตุผลแกนเขียนเอง), nature?: id นิสัย (เหตุผลแกนเขียนเอง), isekai_lineage?: true (ผังตระกูลมีรุ่นต่างโลก หรือชาตินี้เคยกลับจากต่างโลก), craft?: {skill: ด้านใน content/rules/craft.yaml, min: ขั้น 1 ถึงขั้นสูงสุด} (ไม่ถึง = ซ่อนปุ่ม ไม่ต้องมี reason), reason?, reluctant?: true} · ล็อกด้วยธง/isekai_lineage ต้องมี reason · reluctant (ฝืนใจ) ต้องมี stats.min และ reason · การ์ดต้องมีตัวเลือกไม่ล็อกอย่างน้อย 1 ตัว',
    event(e, ctx, r) {
      const cs = choicesOf(e);
      for (const { c, path } of cs) {
        const q = c.requires;
        if (q === undefined) continue;
        const at = `${path}.requires`;
        if (!isObj(q) || !['money', 'stats', 'flags', 'edu', 'family', 'age', 'nature', 'isekai_lineage', 'craft'].some((k) => q[k] !== undefined)) { r(at, 'requires ต้องมี money stats flags edu family age nature isekai_lineage หรือ craft อย่างน้อยหนึ่งอย่าง'); continue; }
        // ป้ายบนปุ่มต้องบอกชื่อด้านเดียว จึงไม่รับ any/max แบบ when.craft
        if (q.craft !== undefined && !(isObj(q.craft) && ctx.craftSkills?.includes(q.craft.skill) && Number.isInteger(q.craft.min) && q.craft.min >= 1 && q.craft.min <= ctx.craftLevels && Object.keys(q.craft).every((k) => k === 'skill' || k === 'min'))) r(`${at}.craft`, `craft ต้องเป็น {skill: ${ctx.craftSkills?.join('|')}, min: 1–${ctx.craftLevels}}`);
        // อายุตามกฎหมาย (เช่น พินัยกรรม 15 ปีขึ้นไป) — แกนเขียนเหตุผล "อายุยังไม่ถึง N ปี" เอง
        if (q.age !== undefined && !(isObj(q.age) && (q.age.min !== undefined || q.age.max !== undefined) && [q.age.min, q.age.max].every((v) => v === undefined || (Number.isInteger(v) && v >= 0 && v <= 120)))) r(`${at}.age`, 'ต้องเป็น {min, max} จำนวนเต็ม 0–120');
        // ตัวเลือกที่พูดถึงคนในบ้านล็อกได้เมื่อไม่มีคนนั้น (เงื่อนไขชุดเดียวกับ when.family)
        if (q.family !== undefined && !(Array.isArray(q.family) && q.family.length && q.family.every((f) => isObj(f) && FAMILY_ROLES.includes(f.role) && (f.alive === undefined || typeof f.alive === 'boolean') && (f.sex === undefined || SEXES.includes(f.sex)) && (f.age === undefined || isRange(f.age, 0, 120)) && (f.count === undefined || isRange(f.count, 0, 20)) && (f.taught === undefined || (f.role === 'disciple' && typeof f.taught === 'boolean')) && f.health === undefined && f.relations === undefined))) r(`${at}.family`, `ต้องเป็น [{role: parent|spouse|child|grandchild, sex?: ${SEXES.join('|')}, alive?: true/false, age?: [จาก, ถึง], count?: [จาก, ถึง]}]`);
        if (q.money !== undefined && !(isMoney(q.money) && q.money.amount > 0)) r(`${at}.money`, 'ต้องเป็นเงินมีหน่วย amount > 0');
        if (q.stats !== undefined && (!isObj(q.stats) || Object.entries(q.stats).some(([k, b]) => !STAT_KEYS.includes(k) || !bound(b) || (b.min === undefined && b.max === undefined)))) r(`${at}.stats`, 'ต้องเป็น {ค่าสถานะ: {min, max}} 0–100');
        // ล็อกตามผังตระกูลมีรุ่นต่างโลก (world-overlap 22) — เป็น true เท่านั้น · ธงเป็นภาษาโค้ดเหมือน flags ผู้เล่นต้องอ่านเหตุเป็นคำ
        if (q.isekai_lineage !== undefined && q.isekai_lineage !== true) r(`${at}.isekai_lineage`, 'isekai_lineage ต้องเป็น true');
        if (q.isekai_lineage === true && !(typeof q.reason === 'string' && q.reason.trim()) && !(typeof q.reasons?.isekai_lineage === 'string' && q.reasons.isekai_lineage.trim())) r(`${at}.reason`, 'ล็อกด้วย isekai_lineage ต้องมี reason ที่ผู้เล่นอ่านเข้าใจ');
        if (q.flags !== undefined && (!isObj(q.flags) || ['has', 'not'].some((k) => q.flags[k] !== undefined && !Array.isArray(q.flags[k])))) r(`${at}.flags`, 'flags ต้องเป็น {has: [...], not: [...]}');
        // ชื่อธงเป็นภาษาโค้ด ผู้เล่นอ่านไม่ออก — ต้องบอกเหตุผลเป็นคำ
        // B1: เหตุแยกข้อ reasons.flags ใช้แทน reason ได้
        if (q.flags !== undefined && !(typeof q.reason === 'string' && q.reason.trim()) && !(typeof q.reasons?.flags === 'string' && q.reasons.flags.trim())) r(`${at}.reason`, 'ล็อกด้วยธงต้องมี reason ที่ผู้เล่นอ่านเข้าใจ');
        // B1 requires.reasons = {ข้อ: เหตุ} · ข้อต้องเป็นเงื่อนไขที่มีจริงใน requires นี้ · เหตุเป็นข้อความ
        if (q.reasons !== undefined && !(isObj(q.reasons) && Object.entries(q.reasons).every(([k, v]) => ['money', 'stats', 'flags', 'edu', 'family', 'isekai_lineage'].includes(k) && q[k] !== undefined && typeof v === 'string' && v.trim()))) r(`${at}.reasons`, 'reasons ต้องเป็น {money|stats|flags|edu|family|isekai_lineage: ข้อความ} ของข้อที่มีใน requires');
        if (q.reason !== undefined && !(typeof q.reason === 'string' && q.reason.trim())) r(`${at}.reason`, 'reason ต้องเป็นข้อความ');
        // ฝืนใจปลดเฉพาะค่าสถานะที่ขาด — ไม่มี stats.min ป้ายไม่มีวันขึ้น · ป้ายใช้ reason เป็นคำบอกว่าใจติดตรงไหน
        if (q.reluctant !== undefined && q.reluctant !== true) r(`${at}.reluctant`, 'reluctant ต้องเป็น true');
        if (q.reluctant === true && !(isObj(q.stats) && Object.values(q.stats).some((b) => isObj(b) && b.min !== undefined))) r(`${at}.reluctant`, 'ฝืนใจต้องมี stats ที่มี min อย่างน้อยหนึ่งค่า');
        if (q.reluctant === true && !(typeof q.reason === 'string' && q.reason.trim())) r(`${at}.reason`, 'ฝืนใจต้องมี reason (คำบนป้าย)');
      }
      if (cs.length && cs.every(({ c }) => c.requires !== undefined)) r('.choices', 'ทุกตัวเลือกล็อกได้ — ต้องมีตัวเลือกที่ไม่มี requires อย่างน้อย 1 ตัว ไม่งั้นการ์ดค้าง');
    },
  },
  {
    id: 'career-shape',
    desc: `อาชีพ/การเรียน (B15): effects.job = id อาชีพใน data/finance.json · effects.school = ${SCHOOL_VALUES.join('|')} · when.occupation = รายการ id อาชีพ · when.school = รายการช่วงเรียนที่กำลังเรียน (${SCHOOL_VALUES.join('|')} · none = ยังไม่เข้าเรียน/เลิกเรียนแล้ว) · multipliers.occupation = {id อาชีพ: เลขบวก} · requires.edu = ${EDU.join('|')} · outcome ok = true เท่านั้น (ทางสำเร็จที่ใช้คิด %)`,
    event(e, ctx, r) {
      const occ = ctx.occupations;
      const w = isObj(e.when) ? e.when.occupation : undefined;
      if (w !== undefined && !nonEmptySubset(w, occ)) r('.when.occupation', `ต้องเป็นรายการจาก ${occ.join(' ')}`);
      const wn = isObj(e.when) && isObj(e.when.not) ? e.when.not.occupation : undefined;
      if (wn !== undefined && !nonEmptySubset(wn, occ)) r('.when.not.occupation', `ต้องเป็นรายการจาก ${occ.join(' ')}`);
      const ws = isObj(e.when) ? e.when.school : undefined;
      if (ws !== undefined && !nonEmptySubset(ws, SCHOOL_VALUES)) r('.when.school', `ต้องเป็นรายการจาก ${SCHOOL_VALUES.join(' ')}`);
      const we = isObj(e.when) ? e.when.edu : undefined;
      if (we !== undefined && !nonEmptySubset(we, EDU)) r('.when.edu', `ต้องเป็นรายการจาก ${EDU.join(' ')}`);
      const mults = [[e.multipliers, '.multipliers']];
      for (const { node, path } of effectSites(e)) {
        if (path.includes('outcomes')) {
          mults.push([node.multipliers, `${path}.multipliers`]);
          if (node.ok !== undefined && node.ok !== true) r(`${path}.ok`, 'ok ใช้ได้แค่ true (ทางที่ไม่สำเร็จไม่ต้องใส่)');
        }
        const fx = isObj(node.effects) ? node.effects : {};
        if (fx.job !== undefined && !occ.includes(fx.job)) r(`${path}.effects.job`, `อาชีพ "${fx.job}" ไม่รู้จัก (${occ.join(' ')})`);
        if (fx.school !== undefined && !SCHOOL_VALUES.includes(fx.school)) r(`${path}.effects.school`, `ต้องเป็น ${SCHOOL_VALUES.join(' ')}`);
        if (fx.exam_gap !== undefined && fx.exam_gap !== true) r(`${path}.effects.exam_gap`, 'exam_gap ใช้ได้แค่ true (พักปีสอบใหม่ · ด่านเรียนต่อเลื่อน 1 ปี)');
        // ตั้งอัตลักษณ์ได้เฉพาะการ์ดที่กั้น when.sex ไว้แค่เพศกำเนิดที่ค่านั้นใช้ได้ — ไม่งั้นเพศกำเนิดหญิงได้ค่าที่ไม่มีความหมาย
        if (fx.identity !== undefined) {
          const birth = IDENTITY[fx.identity]?.birth;
          const sexes = isObj(e.when) ? e.when.sex : undefined;
          if (!IDENTITIES.includes(fx.identity)) r(`${path}.effects.identity`, `ต้องเป็น ${IDENTITIES.join(' ')}`);
          else if (birth && !(Array.isArray(sexes) && sexes.length && sexes.every((x) => birth.includes(x)))) r(`${path}.effects.identity`, `การ์ดต้องกั้น when.sex เป็น ${birth.join(' ')}`);
        }
      }
      for (const [m, at] of mults) {
        const o = isObj(m) ? m.occupation : undefined;
        if (o !== undefined && (!isObj(o) || Object.entries(o).some(([k, v]) => !occ.includes(k) || !positive(v)))) r(`${at}.occupation`, 'ต้องเป็น {id อาชีพ: เลขบวก}');
      }
      for (const { c, path } of choicesOf(e)) {
        const q = isObj(c.requires) ? c.requires : {};
        if (q.edu !== undefined && !EDU.includes(q.edu)) r(`${path}.requires.edu`, `ต้องเป็น ${EDU.join(' ')}`);
      }
      for (const { c, path } of choicesOf(e)) {
        if (Array.isArray(c.outcomes) && c.outcomes.length && c.outcomes.every((o) => isObj(o) && o.ok === true)) r(`${path}.outcomes`, 'ทุกทางเป็น ok — % สำเร็จจะเป็น 100 เสมอ ไม่ต้องเป็นผลสุ่ม');
      }
    },
  },
  {
    id: 'ok-direction',
    desc: 'ทาง ok (สำเร็จ) ต้องไม่แย่กว่าทางไม่ ok ของตัวเลือกเดียวกัน — ผลรวมค่าสถานะ + ทิศเงิน · ป้ายโอกาสสำเร็จบนปุ่มนับทาง ok จึงต้องเป็นทางที่ดีจริง',
    event(e, ctx, r) {
      if (OK_DIRECTION_SKIP.has(e.id)) return;
      for (const { c, path } of choicesOf(e)) {
        const os = Array.isArray(c.outcomes) ? c.outcomes.filter(isObj) : [];
        const ok = os.filter((o) => o.ok === true).map(okScore), no = os.filter((o) => o.ok !== true).map(okScore);
        if (ok.length && no.length && Math.max(...ok) < Math.min(...no)) r(`${path}.outcomes`, `ทาง ok ดีสุด (${Math.max(...ok)}) แย่กว่าทางไม่ ok แย่สุด (${Math.min(...no)}) — สลับป้าย ok หรือค่าผลกลับทิศ`);
      }
    },
  },
  {
    id: 'rank-shape',
    desc: 'สายยศ (B40): effects.severance = true (จ่ายเงินชดเชยเลิกจ้างตามอายุงาน) · effects.ladder = id สายใน data/careers.json (เข้าสายที่ขั้นแรก) · when.ladder = รายการ id สายใน data/careers.json หรือ none · multipliers.rank = เลขบวก (คูณยกกำลังตามขั้นยศ+ตำแหน่ง)',
    event(e, ctx, r) {
      const ids = [...ctx.ladders, 'none'];
      const wl = isObj(e.when) ? e.when.ladder : undefined;
      if (wl !== undefined && !nonEmptySubset(wl, ids)) r('.when.ladder', `ต้องเป็นรายการจาก ${ids.join(' ')}`);
      const wnl = isObj(e.when) && isObj(e.when.not) ? e.when.not.ladder : undefined;
      if (wnl !== undefined && !nonEmptySubset(wnl, ids)) r('.when.not.ladder', `ต้องเป็นรายการจาก ${ids.join(' ')}`);
      const mults = [[e.multipliers, '.multipliers']];
      for (const { node, path } of effectSites(e)) {
        if (path.includes('outcomes')) mults.push([node.multipliers, `${path}.multipliers`]);
        const fx = isObj(node.effects) ? node.effects : {};
        if (fx.severance !== undefined && fx.severance !== true) r(`${path}.effects.severance`, 'ใช้ได้แค่ true');
        if (fx.retire !== undefined && fx.retire !== true) r(`${path}.effects.retire`, 'ใช้ได้แค่ true');
        if (fx.ladder !== undefined && !ctx.ladders.includes(fx.ladder)) r(`${path}.effects.ladder`, `ต้องเป็น id สาย ${ctx.ladders.join('|')} ได้ ${JSON.stringify(fx.ladder)}`);
      }
      for (const [m, at] of mults) {
        const v = isObj(m) ? m.rank : undefined;
        if (v !== undefined && !positive(v)) r(`${at}.rank`, 'ต้องเป็นเลขบวก');
      }
    },
  },
  {
    // คนถูกดึงเข้าดันเจียนครั้งแรกรอดเสมอ ⇒ ทางตายต้องอยู่หลังตัวเลือกที่ล็อกให้นักล่าเท่านั้น
    id: 'dungeon-die',
    desc: `effects.die = ${DUNGEON_CAUSES.join('|')} (ตายในดันเจียน · กลุ่มสาเหตุเดิมใน data/death-causes.json) — ใช้ได้เฉพาะผลสุ่มของตัวเลือกที่ requires.flags.has มี hunter · ยกเว้น accident บนการ์ดที่ when.tree มี o5 (ธุดงค์)`,
    event(e, ctx, r) {
      for (const { node, path, choice } of effectSites(e)) {
        const d = isObj(node.effects) ? node.effects.die : undefined;
        if (d === undefined) continue;
        if (!DUNGEON_CAUSES.includes(d)) r(`${path}.effects.die`, `ต้องเป็น ${DUNGEON_CAUSES.join('|')} ได้ ${JSON.stringify(d)}`);
        else if (node === choice) r(`${path}.effects.die`, 'ใช้ได้แค่ในผลสุ่ม (outcomes) — การ์ดผลต้องเล่าเหตุก่อนมรณบัตร');
        // ธุดงค์ (ใบ 117 · tld 746): การ์ดของคนถือโหนด o5 ตายได้เฉพาะอุบัติเหตุ
        else if (d === 'accident' && list(e.when?.tree).includes('o5')) continue;
        else if (!list(choice.requires?.flags?.has).includes('hunter')) r(`${path}.effects.die`, 'ตัวเลือกต้อง requires.flags.has มี hunter — คนถูกดึงเข้าดันเจียนรอดเสมอ');
      }
    },
  },
  {
    id: 'market-ref',
    desc: 'effects.market = id ของใน content/rules/market.yaml ที่ไม่ใช่สัตว์เลี้ยง (engine ข้าม id ที่ไม่รู้จักเงียบ ๆ)',
    event(e, ctx, r) {
      for (const { node, path } of effectSites(e)) {
        const id = isObj(node.effects) ? node.effects.market : undefined;
        if (id === undefined) continue;
        if (!ctx.marketIds.includes(id) || id === 'pet') r(`${path}.effects.market`, `ไม่มีของ ${JSON.stringify(id)} ให้รับใน content/rules/market.yaml`);
      }
    },
  },
  {
    id: 'loot-shape',
    desc: 'effects.loot = รายการ id ไม่ซ้ำใน content/rules/items.yaml (ได้ชิ้นแรกที่ยังไม่มี) — บนตัวเลือกที่ไม่มี outcomes หรือบนผลสุ่มที่มี text (ข้อความของที่ได้ต่อท้ายการ์ดผล)',
    event(e, ctx, r) {
      for (const { node, path, choice } of effectSites(e)) {
        const l = isObj(node.effects) ? node.effects.loot : undefined;
        if (l === undefined) continue;
        const p = `${path}.effects.loot`;
        if (!Array.isArray(l) || !l.length) { r(p, 'ต้องเป็นรายการ id ไม่ว่าง'); continue; }
        for (const id of l) if (!ctx.items.includes(id)) r(p, `ไม่มีของ ${JSON.stringify(id)} ในทะเบียน content/rules/items.yaml`);
        if (new Set(l).size !== l.length) r(p, 'id ซ้ำในรายการ');
        if (node === choice && choice.outcomes?.length) r(p, 'ตัวเลือกที่มี outcomes ใส่ loot ที่ผลสุ่มแทน');
        if (node !== choice && !node.text) r(p, 'ผลสุ่มที่ให้ของต้องมี text — ข้อความของที่ได้ต่อท้ายการ์ดผล');
      }
    },
  },
  {
    id: 'use-item-shape',
    desc: 'use_item = id ของใช้ครั้งเดียว (use: true ใน content/rules/items.yaml) · การ์ดต้องเหลือตัวเลือกที่ไม่ใช้ของอย่างน้อย 1 ข้อ เพราะคนไม่มีของไม่เห็นปุ่มนั้น',
    event(e, ctx, r) {
      const all = [...choicesOf(e)];
      for (const { c, path } of all) {
        if (c.use_item === undefined) continue;
        if (!ctx.useItems.includes(c.use_item)) r(`${path}.use_item`, `ไม่มีของใช้ครั้งเดียว ${JSON.stringify(c.use_item)} ใน content/rules/items.yaml`);
        if (all.every((x) => x.c.use_item !== undefined)) r(`${path}.use_item`, 'ต้องมีตัวเลือกที่ไม่ใช้ของอย่างน้อย 1 ข้อ');
      }
    },
  },
  {
    // ผลครอบครัวของตัวเลือก/ผลสุ่ม (B36a · B36a2): เพิ่มสมาชิก · คู่แยกทาง · คนในบ้านจากไป · ความผูกพันขึ้นลง — op ละอย่าง
    id: 'family-ops',
    desc: 'family = [{add: spouse|child|grandchild|peer|disciple, n?: 1–3} | {add: pet|herd, kind, life: [จาก, ถึง], name?} | {add: disciple, craft?: ด้านทักษะ|any} | {add: stepchild, age: 0–15} | {adopt: stepchild} | {leave: spouse|pet|herd} | {separate: spouse} | {divorce: spouse} | {breakup: partner, by?: us|them} | {drop: courter} | {marry: partner} | {die: role, cause?} | {bond: role|all, d: ±1–30} | {tie: rival|respect|apart} | {feud: honor|rival|enemy} | {teach: eldest|youngest|disciple} | {add: friend, from?: courter} | {cut: friend}] — op ละอย่าง · cause = สาเหตุที่การ์ดเล่า (คน: กลุ่มใน data/death-causes.json ยกเว้น self_harm · pet: old|sick|accident · herd ไม่มี)',
    event(e, ctx, r) {
      for (const { node, path } of effectSites(e)) {
        if (node.family === undefined) continue;
        if (!Array.isArray(node.family) || !node.family.length) { r(`${path}.family`, 'family ต้องเป็นรายการไม่ว่าง'); continue; }
        node.family.forEach((o, i) => {
          const p = `${path}.family[${i}]`;
          const kinds = ['add', 'leave', 'separate', 'divorce', 'reconcile', 'remarry', 'custody', 'paternity', 'breakup', 'drop', 'marry', 'far', 'back', 'die', 'bond', 'tie', 'feud', 'adopt', 'path', 'teach', 'cut'].filter((k) => isObj(o) && o[k] !== undefined);
          if (kinds.length !== 1) return r(p, 'ต้องมี add leave separate divorce reconcile remarry custody paternity breakup drop marry far back die bond adopt tie feud path หรือ teach อย่างเดียว');
          // ทางเรียนของลูก (ใบ 379): path = ขั้น p1|p2|p3 · pick = ทางของขั้นนั้นตาม KID_PATH
          if (o.path !== undefined && !(Object.hasOwn(KID_PATH, o.path) && KID_PATH[o.path].includes(o.pick))) r(`${p}.path`, `path ต้องคู่กับ pick ของขั้นนั้น: ${Object.entries(KID_PATH).map(([k, v]) => `${k}=${v.join('|')}`).join(' · ')}`);
          if (o.teach !== undefined && !['eldest', 'youngest', 'disciple'].includes(o.teach)) r(`${p}.teach`, 'teach ต้องเป็น eldest youngest disciple');
          if (o.pick !== undefined && o.path === undefined) r(`${p}.pick`, 'pick ใช้กับ path เท่านั้น');
          if (o.add !== undefined && !['partner', 'spouse', 'child', 'grandchild', 'pet', 'herd', 'peer', 'courter', 'stepchild', 'disciple', 'friend'].includes(o.add)) r(`${p}.add`, 'add ต้องเป็น partner spouse child grandchild pet herd peer courter stepchild disciple friend');
          if (o.from !== undefined && !(o.add === 'friend' && o.from === 'courter')) r(`${p}.from`, 'from ใช้กับ add: friend เป็น courter');
          if (o.soft !== undefined && !(o.drop === 'courter' && o.soft === true)) r(`${p}.soft`, 'soft: true ใช้กับ drop: courter');
          if (o.cut !== undefined && o.cut !== 'friend') r(`${p}.cut`, 'cut ใช้ได้กับ friend');
          if (o.craft !== undefined && !(o.add === 'disciple' && (o.craft === 'any' || ctx.craftSkills?.includes(o.craft)))) r(`${p}.craft`, `craft ใช้กับ add: disciple เป็น any|${ctx.craftSkills?.join('|')}`);
          if (o.adopt !== undefined && o.adopt !== 'stepchild') r(`${p}.adopt`, 'adopt ใช้ได้กับ stepchild');
          // สัตว์ไม่มีตารางชีพในข้อมูล — อายุขัยของชนิดต้องมาจากเนื้อหา · ชนิดต้องอยู่ในตารางของแกน (ผลต่อปีอ่านจากตาราง ชนิดสะกดผิด = ไม่มีผลเงียบ)
          const animals = o.add === 'pet' ? PET_KINDS : o.add === 'herd' ? HERD_KINDS : null;
          if (animals && (!Object.hasOwn(animals, o.kind) || !isRange(o.life, 1, 40))) r(`${p}`, `add: ${o.add} ต้องมี kind (${Object.keys(animals).join(' ')}) และ life: [จาก, ถึง] ปี 1–40`);
          if (!animals && (o.kind !== undefined || o.life !== undefined || o.name !== undefined)) r(`${p}`, 'kind life name ใช้กับ add: pet/herd เท่านั้น');
          if (o.add === 'herd' && o.name !== undefined) r(`${p}.name`, 'ฝูงไม่มีชื่อรายตัว');
          // รับบุตรบุญธรรม (ใบ 99): adopted + age ไปด้วยกัน · กฎหมายผู้รับแก่กว่าเด็ก ≥15 ปี ⇒ ขอบล่างอายุของการ์ดต้อง ≥ อายุเด็ก+15
          if (o.add === 'stepchild') {
            if (o.adopted !== undefined || !isInt(o.age) || o.age < 0 || o.age > 15 || (o.n ?? 1) !== 1) r(p, 'add: stepchild ต้องมี age 0–15 ทีละคน ไม่ใส่ adopted');
            else if (!isRange(e.when?.age, 0, 120) || e.when.age[0] < o.age + 15) r(p, `ลูกติดอายุ ${o.age} ต้องมี when.age ขอบล่าง ≥ ${o.age + 15} (รับเป็นบุตรบุญธรรมได้เมื่อแก่กว่าเด็ก ≥15 ปี)`);
          } else if ((o.adopted !== undefined) !== (o.age !== undefined)) r(p, 'adopted กับ age ต้องมาคู่กัน');
          else if (o.adopted !== undefined) {
            if (o.add !== 'child' || o.adopted !== true || !isInt(o.age) || o.age < 0 || o.age > 17 || (o.n ?? 1) !== 1) r(p, 'adopted: true + age ใช้กับ add: child ทีละคน อายุเด็ก 0–17');
            else if (!isRange(e.when?.age, 0, 120) || e.when.age[0] < o.age + 15) r(p, `รับเด็กอายุ ${o.age} ต้องมี when.age ขอบล่าง ≥ ${o.age + 15} (ผู้รับต้องแก่กว่าเด็ก ≥15 ปี)`);
          }
          if (o.name !== undefined && (typeof o.name !== 'string' || !o.name)) r(`${p}.name`, 'name ต้องเป็นข้อความ');
          if (o.bond !== undefined && ![...FAMILY_ROLES, 'all'].includes(o.bond)) r(`${p}.bond`, `bond ต้องเป็น ${FAMILY_ROLES.join(' ')} all`);
          if (o.bond !== undefined && (!isInt(o.d) || !o.d || Math.abs(o.d) > 30)) r(`${p}.d`, 'd ใช้กับ bond เป็นจำนวนเต็ม ±1–30');
          if (o.tie !== undefined && !COHORT_TIES.includes(o.tie)) r(`${p}.tie`, `tie ต้องเป็น ${COHORT_TIES.join(' ')}`);
          if (o.feud !== undefined && !COHORT_FEUDS.includes(o.feud)) r(`${p}.feud`, `feud ต้องเป็น ${COHORT_FEUDS.join(' ')}`);
          if (o.bond === undefined && o.d !== undefined) r(`${p}.d`, 'd ใช้กับ bond เท่านั้น');
          if (o.n !== undefined && (o.add === undefined || !isInt(o.n) || o.n < 1 || o.n > 3)) r(`${p}.n`, 'n ใช้กับ add เป็น 1–3');
          if (o.leave !== undefined && !['spouse', 'pet', 'herd'].includes(o.leave)) r(`${p}.leave`, 'leave ใช้ได้กับ spouse pet herd');
          if (o.breakup !== undefined && o.breakup !== 'partner') r(`${p}.breakup`, 'breakup ใช้ได้กับ partner');
          if (o.marry !== undefined && !['partner', 'courter'].includes(o.marry)) r(`${p}.marry`, 'marry ใช้ได้กับ partner courter');
          if (o.marry === 'courter' && !needsArranged(e)) r(`${p}.marry`, 'marry: courter ต้องมี when.family {role: courter, alive: true, arranged: true}');
          if (o.arranged !== undefined && (o.add !== 'courter' || o.arranged !== true)) r(`${p}.arranged`, 'arranged: true ใช้กับ add: courter');
          if (o.drop !== undefined && o.drop !== 'courter') r(`${p}.drop`, 'drop ใช้ได้กับ courter');
          if (o.by !== undefined && (o.breakup === undefined || !['us', 'them'].includes(o.by))) r(`${p}.by`, 'by ใช้กับ breakup เป็น us หรือ them');
          for (const k of ['separate', 'divorce', 'reconcile', 'remarry']) if (o[k] !== undefined && o[k] !== 'spouse') r(`${p}.${k}`, `${k} ใช้ได้กับ spouse`);
          if (o.custody !== undefined && !['self', 'other'].includes(o.custody)) r(`${p}.custody`, 'custody ต้องเป็น self (เราเลี้ยง) หรือ other (อยู่กับอีกฝ่าย)');
          if (o.paternity !== undefined && !['keep', 'cut'].includes(o.paternity)) r(`${p}.paternity`, 'paternity ต้องเป็น keep (ยังเป็นลูกเรา) หรือ cut (ตัดขาด)');
          for (const k of ['far', 'back']) if (o[k] !== undefined && o[k] !== 'child') r(`${p}.${k}`, `${k} ใช้ได้กับ child`);
          if (o.die !== undefined && !FAMILY_ROLES.includes(o.die)) r(`${p}.die`, `die ต้องเป็น ${FAMILY_ROLES.join(' ')}`);
          // สาเหตุที่จอต้องพาสายด่วน (self_harm) ห้ามเนื้อหาสั่ง — เจ้าของไม่ให้มีการ์ดที่พาไปสู่การทำร้ายตัวเอง
          if (o.cause !== undefined) {
            const ok = o.die === 'pet' ? Object.keys(PET_CAUSES) : o.die === undefined || o.die === 'herd' ? [] : (ctx.causes ?? []).filter((k) => !CARE_CAUSES[k]);
            if (!ok.includes(o.cause)) r(`${p}.cause`, ok.length ? `cause ของ die: ${o.die} ต้องเป็น ${ok.join(' ')}` : 'cause ใช้กับ die ของคนหรือสัตว์คู่ใจเท่านั้น');
          }
        });
      }
    },
  },
  {
    id: 'family-system',
    desc: 'when.family ใช้ role กับ sex/alive/age/count — bond [lo,hi] = ความผูกพันรายคน · health/relations ของสมาชิก familyOk ไม่อ่าน ใส่ไปแล้วการ์ดไม่เคยออก · when.loss = {roles?: [spouse|child|grandchild|pet|herd], within?: 0–10}',
    event(e, ctx, r) {
      const fam = isObj(e.when) ? e.when.family : undefined;
      list(fam).forEach((f, i) => {
        if (!isObj(f)) return;
        for (const k of ['health', 'relations']) if (f[k] !== undefined) r(`.when.family[${i}].${k}`, `${k} ของสมาชิกครอบครัวยังไม่มีระบบ`);
      });
      // การ์ดสูญเสีย (B36a2): แกนจดเฉพาะคนในบ้านที่จากไปเอง — พ่อแม่/เพื่อนรุ่นไม่มีสัญญาณนี้ ใส่ไปการ์ดไม่เคยออก
      const loss = isObj(e.when) ? e.when.loss : undefined;
      if (loss === undefined) return;
      const LOSS_ROLES = ['parent', 'spouse', 'child', 'grandchild', 'pet', 'herd'];
      if (!isObj(loss) || Object.keys(loss).some((k) => !['roles', 'within', 'after'].includes(k))) return r('.when.loss', 'loss ต้องเป็น {roles?, within?, after?}');
      if (loss.roles !== undefined && !(Array.isArray(loss.roles) && loss.roles.length && loss.roles.every((x) => LOSS_ROLES.includes(x)))) r('.when.loss.roles', `roles ต้องเป็นรายการจาก ${LOSS_ROLES.join(' ')}`);
      if (loss.within !== undefined && !(isInt(loss.within) && loss.within >= 0 && loss.within <= 10)) r('.when.loss.within', 'within ต้องเป็นจำนวนปี 0–10');
      if (loss.after !== undefined && !(isInt(loss.after) && loss.after >= 0 && loss.after <= (loss.within ?? 0))) r('.when.loss.after', 'after ต้องเป็นจำนวนปี 0–within');
    },
  },
  {
    id: 'illness',
    desc: `when.illness = {causes?: [${CHRONIC.join('|')}], left?: [lo, hi] ปีที่เหลือก่อนตาย 0–${ILL_YEARS[1] - 1}} — มีแค่โรคเรื้อรังที่ตรวจเจอก่อนตาย อุบัติเหตุ/ติดเชื้อมาไม่บอกล่วงหน้า`,
    event(e, ctx, r) {
      const ill = isObj(e.when) ? e.when.illness : undefined;
      if (ill === undefined) return;
      if (!isObj(ill) || Object.keys(ill).some((k) => k !== 'causes' && k !== 'left')) return r('.when.illness', 'illness ต้องเป็น {causes?, left?}');
      if (ill.causes !== undefined && !(Array.isArray(ill.causes) && ill.causes.length && ill.causes.every((x) => CHRONIC.includes(x)))) r('.when.illness.causes', `causes ต้องเป็นรายการจาก ${CHRONIC.join(' ')}`);
      if (ill.left !== undefined && !isRange(ill.left, 0, ILL_YEARS[1] - 1)) r('.when.illness.left', `left ต้องเป็น [lo, hi] ใน 0–${ILL_YEARS[1] - 1}`);
    },
  },
  {
    id: 'illness-plan',
    desc: `illness_plan = true เท่านั้น (ใบ 60) · การ์ดค่ายาออกต่อจากใบแจ้งโรคครั้งเดียว — ต้องมี when.illness · ห้ามมี weight/at_age/era/repeat/prelude/first_of/herald_of · effects.care_plan = {fee: มากกว่า 0 ไม่เกิน ${COND_MONEY_MAX * 3} เท่าของค่าใช้จ่ายต่อปี, slow: ระหว่าง 0 กับ 1} ใช้ได้เฉพาะการ์ดนี้`,
    event(e, ctx, r) {
      const plans = (e.choices ?? []).flatMap((c, i) => [[c, `.choices[${i}]`], ...(c.outcomes ?? []).map((o, j) => [o, `.choices[${i}].outcomes[${j}]`])]).filter(([n]) => n?.effects?.care_plan !== undefined);
      if (e.illness_plan === undefined) {
        for (const [, path] of plans) r(`${path}.effects.care_plan`, 'care_plan ใช้ได้เฉพาะการ์ด illness_plan');
        return;
      }
      if (e.illness_plan !== true) r('.illness_plan', `illness_plan ต้องเป็น true (ได้ ${JSON.stringify(e.illness_plan)})`);
      if (!isObj(e.when) || e.when.illness === undefined) r('.illness_plan', 'การ์ดค่ายาต้องมี when.illness');
      if (['weight', 'at_age', 'era', 'repeat', 'prelude', 'first_of', 'herald_of'].some((k) => e[k] !== undefined)) r('.illness_plan', 'การ์ดค่ายาห้ามมี weight/at_age/era/repeat/prelude/first_of/herald_of — ออกได้ทางเดียวคือปีที่แจ้งโรค');
      for (const [n, path] of plans) {
        const p = n.effects.care_plan;
        const ok = isObj(p) && typeof p.fee === 'number' && p.fee > 0 && p.fee <= COND_MONEY_MAX * 3 && typeof p.slow === 'number' && p.slow > 0 && p.slow < 1;
        if (!ok) r(`${path}.effects.care_plan`, `care_plan ต้องเป็น {fee: เลขบวกไม่เกิน ${COND_MONEY_MAX * 3}, slow: เลขระหว่าง 0 กับ 1}`);
      }
    },
  },
  {
    id: 'child-far',
    desc: 'when.child_far = {far: true|false, age?: [lo, hi], grandkids?: true} — ลูกที่ยังอยู่และอยู่ไกล/อยู่ใกล้ตามที่ระบุ · การ์ดเรียกลูกคนนั้น',
    event(e, ctx, r) {
      const w = isObj(e.when) ? e.when.child_far : undefined;
      if (w === undefined) return;
      if (!isObj(w) || Object.keys(w).some((k) => !['far', 'age', 'grandkids'].includes(k)) || typeof w.far !== 'boolean') return r('.when.child_far', 'child_far ต้องเป็น {far: true|false, age?, grandkids?}');
      if (w.age !== undefined && !isRange(w.age, 0, 120)) r('.when.child_far.age', 'age ต้องเป็น [lo, hi]');
      if (w.grandkids !== undefined && w.grandkids !== true) r('.when.child_far.grandkids', 'grandkids ใส่ได้แค่ true');
    },
  },
  {
    id: 'child-not-mine',
    desc: 'when.child_not_mine = {age?: [lo, hi]} — ลูกที่ยังอยู่ ไม่ใช่ลูกทางสายเลือดของผู้เล่นชาย และยังไม่ได้ตัดสิน (ใบ 95) · การ์ดเรียกลูกคนนั้น · ตัวเลือกตัดสินด้วย family: [{paternity: keep|cut}]',
    event(e, ctx, r) {
      const w = isObj(e.when) ? e.when.child_not_mine : undefined;
      if (w === undefined) return;
      if (!isObj(w) || Object.keys(w).some((k) => k !== 'age')) return r('.when.child_not_mine', 'child_not_mine ต้องเป็น {age?}');
      if (w.age !== undefined && !isRange(w.age, 0, 120)) r('.when.child_not_mine.age', 'age ต้องเป็น [lo, hi]');
    },
  },
  {
    id: 'ex-spouse',
    desc: 'when.ex_spouse = {within: [lo, hi]} — คู่เก่าที่หย่าแล้วและยังอยู่ หย่ามาแล้ว lo–hi ปี · เรายังโสด · ยังไม่เคยคืนดี (ใบ 97) · การ์ดเรียกคู่เก่าเป็น {ชื่อคู่} · ตัวเลือกคืนดีด้วย family: [{remarry: spouse}]',
    event(e, ctx, r) {
      const w = isObj(e.when) ? e.when.ex_spouse : undefined;
      if (w === undefined) return;
      if (!isObj(w) || Object.keys(w).some((k) => k !== 'within')) return r('.when.ex_spouse', 'ex_spouse ต้องเป็น {within: [lo, hi]}');
      if (!isRange(w.within, 0, 60)) r('.when.ex_spouse.within', 'within ต้องเป็น [lo, hi] ปีหลังหย่า');
    },
  },
  {
    id: 'divorced',
    desc: 'when.divorced = {after, within} — คนหย่าที่ยังโสด (ชีวิตคู่ล่าสุดจบด้วยการหย่า ไม่มีแฟน) หย่ามาแล้ว after–within ปี (ใบ 96) · คนม่ายใช้ when.loss',
    event(e, ctx, r) {
      const w = isObj(e.when) ? e.when.divorced : undefined;
      if (w === undefined) return;
      if (!isObj(w) || Object.keys(w).some((k) => !['after', 'within'].includes(k))) return r('.when.divorced', 'divorced ต้องเป็น {after, within}');
      if (!isRange([w.after, w.within], 0, 60)) r('.when.divorced', 'after และ within ต้องเป็นจำนวนปี 0–60 และ after ≤ within');
    },
  },
  {
    id: 'after-bankrupt',
    desc: 'after_bankrupt = จำนวนเต็ม 0–10 ปีหลังศาลสั่งล้มละลาย (ใบ 143) · engine นัดให้เอง จึงห้ามมี weight · era · at_age ซึ่งทำให้การ์ดออกผิดปี',
    event(e, ctx, r) {
      if (e.after_bankrupt === undefined) return;
      if (!(Number.isInteger(e.after_bankrupt) && e.after_bankrupt >= 0 && e.after_bankrupt <= 10)) r('.after_bankrupt', 'after_bankrupt ต้องเป็นจำนวนปีเต็ม 0–10');
      for (const k of ['weight', 'era', 'at_age']) if (e[k] !== undefined) r(`.${k}`, `การ์ดนัด after_bankrupt ห้ามมี ${k}`);
    },
  },
  {
    id: 'love-free',
    desc: 'การ์ดที่ทำให้มีคนจีบ/แฟน/คู่ ต้องพ้นช่วงพักใจหลังหย่า: when.love_free: true หรือเงื่อนไขที่รับประกันว่าผ่านมาแล้ว ≥ 1 ปี (divorced.after · ex_spouse.within · loss คู่ตาย after) (ใบ 96)',
    event(e, ctx, r) {
      const w = isObj(e.when) ? e.when : {};
      if (w.love_free !== undefined && w.love_free !== true) return r('.when.love_free', 'love_free ใส่ได้แค่ true');
      const mates = ['courter', 'partner', 'spouse'];
      const parts = (Array.isArray(e.choices) ? e.choices : []).flatMap((c) => (isObj(c) ? [c, ...(Array.isArray(c.outcomes) ? c.outcomes.filter(isObj) : [])] : []));
      const makes = parts.some((p) => (Array.isArray(p.sets_flags) && p.sets_flags.includes('married'))
        || (Array.isArray(p.family) ? p.family : []).some((o) => isObj(o) && (mates.includes(o.add) || o.marry !== undefined || o.remarry !== undefined)));
      if (!makes) return;
      const waited = w.love_free === true || w.divorced?.after >= 1 || w.ex_spouse?.within?.[0] >= 1 || (w.loss?.after >= 1 && w.loss.roles?.includes('spouse'));
      if (!waited) r('.when', 'การ์ดที่ทำให้มีคู่ต้องใส่ when.love_free: true');
    },
  },
  {
    id: 'wed-gate',
    desc: 'การ์ดที่ตั้งธง married · op marry · add spouse ต้องมี when.family แฟนที่ยังอยู่ (alive: true) คบมาแล้ว ≥ 1 ปี (years เริ่ม ≥ 1) — ไม่ให้คู่ลอยจากธงเปล่า · remarry/reconcile คืนคู่เดิม ไม่นับ (ใบ 174)',
    event(e, ctx, r) {
      const parts = (Array.isArray(e.choices) ? e.choices : []).flatMap((c) => (isObj(c) ? [c, ...(Array.isArray(c.outcomes) ? c.outcomes.filter(isObj) : [])] : []));
      const makes = parts.some((p) => (Array.isArray(p.sets_flags) && p.sets_flags.includes('married'))
        || (Array.isArray(p.family) ? p.family : []).some((o) => isObj(o) && (o.add === 'spouse' || o.marry !== undefined)));
      if (!makes) return;
      const fam = isObj(e.when) && Array.isArray(e.when.family) ? e.when.family : [];
      const gated = fam.some((f) => isObj(f) && f.role === 'partner' && f.alive === true && Array.isArray(f.years) && f.years[0] >= 1 && !(f.count && f.count[0] === 0));
      if (!gated && !needsArranged(e)) r('.when.family', 'การ์ดที่ทำให้แต่งต้องมี family: [{role: partner, alive: true, years: [1, ...]}] (แฟนคบ ≥ 1 ปี)');
    },
  },
  {
    id: 'kin-illness',
    desc: `when.kin_illness = {roles?: [${KIN_ILL_ROLES.join('|')}], causes?: [${CHRONIC.join('|')}], left?: [lo, hi] 0–${ILL_YEARS[1] - 1}} — พ่อแม่/คนในบ้านที่รู้แล้วว่าป่วยโรคเรื้อรังที่นัดตาย`,
    event(e, ctx, r) {
      const ill = isObj(e.when) ? e.when.kin_illness : undefined;
      if (ill === undefined) return;
      if (!isObj(ill) || Object.keys(ill).some((k) => !['roles', 'causes', 'left'].includes(k))) return r('.when.kin_illness', 'kin_illness ต้องเป็น {roles?, causes?, left?}');
      if (ill.roles !== undefined && !(Array.isArray(ill.roles) && ill.roles.length && ill.roles.every((x) => KIN_ILL_ROLES.includes(x)))) r('.when.kin_illness.roles', `roles ต้องเป็นรายการจาก ${KIN_ILL_ROLES.join(' ')}`);
      if (ill.causes !== undefined && !(Array.isArray(ill.causes) && ill.causes.length && ill.causes.every((x) => CHRONIC.includes(x)))) r('.when.kin_illness.causes', `causes ต้องเป็นรายการจาก ${CHRONIC.join(' ')}`);
      if (ill.left !== undefined && !isRange(ill.left, 0, ILL_YEARS[1] - 1)) r('.when.kin_illness.left', `left ต้องเป็น [lo, hi] ใน 0–${ILL_YEARS[1] - 1}`);
    },
  },
  {
    id: 'filial',
    desc: `filial บนตัวเลือก = ${FILIAL_WAYS.join('|')} ใช้ได้เฉพาะการ์ดหมวด family/health (การ์ดดูแลพ่อแม่) · when.filial = {way?: [..], n?: [lo, hi] ≥ 1} — เราเคยดูแลพ่อแม่แบบไหน กี่ครั้ง`,
    event(e, ctx, r) {
      for (const { c, path } of choicesOf(e)) {
        if (!isObj(c) || c.filial === undefined) continue;
        if (!FILIAL_WAYS.includes(c.filial)) r(`${path}.filial`, `filial ต้องเป็น ${FILIAL_WAYS.join(' ')}`);
        if (!['family', 'health'].includes(e.category)) r(`${path}.filial`, 'filial ใช้ได้เฉพาะการ์ดหมวด family/health');
      }
      const w = isObj(e.when) ? e.when.filial : undefined;
      if (w === undefined) return;
      if (!isObj(w) || Object.keys(w).some((k) => k !== 'way' && k !== 'n')) return r('.when.filial', 'filial ต้องเป็น {way?, n?}');
      if (w.way !== undefined && !(Array.isArray(w.way) && w.way.length && w.way.every((x) => FILIAL_WAYS.includes(x)))) r('.when.filial.way', `way ต้องเป็นรายการจาก ${FILIAL_WAYS.join(' ')}`);
      if (w.n !== undefined && !isRange(w.n, 1, 99)) r('.when.filial.n', 'n ต้องเป็น [lo, hi] ใน 1–99');
    },
  },
  {
    id: 'spouse',
    desc: 'when.spouse = {status?: together|apart, bond?: [lo,hi] 0–100, together?: [lo,hi] ปีที่อยู่ด้วยกัน, apart?: [lo,hi] ปีที่แยกทางมาแล้ว, wed?: [lo,hi] ปี พ.ศ. ที่แต่ง} — คู่ปัจจุบันที่ยังไม่หย่า · bond ต่ำสุดในเกม = 38 (BOND_FLOOR) เกณฑ์ต่ำกว่านั้นการ์ดไม่เคยออก',
    event(e, ctx, r) {
      const w = isObj(e.when) ? e.when.spouse : undefined;
      if (w === undefined) return;
      if (!isObj(w) || Object.keys(w).some((k) => !['status', 'bond', 'together', 'apart', 'wed'].includes(k))) return r('.when.spouse', 'spouse ต้องเป็น {status?, bond?, together?, apart?, wed?}');
      if (w.status !== undefined && !['together', 'apart'].includes(w.status)) r('.when.spouse.status', 'status ต้องเป็น together หรือ apart');
      if (w.bond !== undefined && !isRange(w.bond, 0, 100)) r('.when.spouse.bond', 'bond ต้องเป็น [lo, hi] ใน 0–100');
      if (w.bond !== undefined && isRange(w.bond, 0, 100) && w.bond[1] < 38) r('.when.spouse.bond', 'bond สูงสุดต่ำกว่า BOND_FLOOR 38 การ์ดไม่เคยออก');
      for (const k of ['together', 'apart']) if (w[k] !== undefined && !isRange(w[k], 0, 99)) r(`.when.spouse.${k}`, `${k} ต้องเป็น [lo, hi] ปี 0–99`);
      if (w.wed !== undefined && !isRange(w.wed, 2400, 2700)) r('.when.spouse.wed', 'wed ต้องเป็น [lo, hi] ปี พ.ศ. 2400–2700');
      if (w.apart !== undefined && w.status === 'together') r('.when.spouse.apart', 'apart ใช้กับ status: apart เท่านั้น');
      if (w.together !== undefined && w.status === 'apart') r('.when.spouse.together', 'together ใช้กับ status: together เท่านั้น');
    },
  },
  {
    id: 'heredity',
    desc: `when.heredity = {causes?: [${HEREDITARY.join('|')}]} — พ่อ/แม่จากไปด้วยโรคที่ถ่ายทอดได้แล้ว (การ์ดตรวจสุขภาพเตือน)`,
    event(e, ctx, r) {
      const h = isObj(e.when) ? e.when.heredity : undefined;
      if (h === undefined) return;
      if (!isObj(h) || Object.keys(h).some((k) => k !== 'causes')) return r('.when.heredity', 'heredity ต้องเป็น {causes?}');
      if (h.causes !== undefined && !(Array.isArray(h.causes) && h.causes.length && h.causes.every((x) => HEREDITARY.includes(x)))) r('.when.heredity.causes', `causes ต้องเป็นรายการจาก ${HEREDITARY.join(' ')}`);
    },
  },
  {
    id: 'skill-shape',
    desc: 'upgrade = true บนตัวเลือกหรือทางผล — การ์ดอัปเกรดสกิลที่พกมาออกต่อจากการ์ดผล (06s) · ไม่ใช้ไม่ต้องใส่',
    event(e, ctx, r) {
      for (const { node, path } of effectSites(e)) if (node.upgrade !== undefined && node.upgrade !== true) r(`${path}.upgrade`, 'upgrade ใช้ได้แค่ true');
    },
  },
  {
    id: 'dark-gate',
    desc: 'when.dark_gate = true — ข้อเสนอผิดกฎหมาย (B99a) ออกเฉพาะคนที่เลือกทางบาปเองถึงเกณฑ์ · การ์ดต้องมีทางบาปให้เลือก ไม่งั้นประตูไม่มีอะไรให้เปิด',
    event(e, ctx, r) {
      const g = isObj(e.when) ? e.when.dark_gate : undefined;
      if (g === undefined) return;
      if (g !== true) return r('.when.dark_gate', 'dark_gate ต้องเป็น true');
      const sin = (m) => list(m).some((t) => SIN_CATS.includes(t?.cat));
      if (!choicesOf(e).some(({ c }) => sin(c.merit) || list(c.outcomes).some((o) => isObj(o) && sin(o.merit)))) r('.when.dark_gate', 'การ์ด dark_gate ต้องมีตัวเลือกที่ลงป้ายบาป');
    },
  },
  {
    id: 'past-life',
    desc: `when.past_life = ความจำชาติก่อน (ใบ 159): any true/false · province ${PAST_PROVINCE.join('|')} · job [id อาชีพ] · cause [กลุ่มสาเหตุตาย | ${PAST_GONE}] · realm [${REALMS.map((x) => x.id).join('|')}] เคยไปสักชาติ · talent|met_job|treasure true/false — อย่างน้อยหนึ่งช่อง · ใช้ในฉากระหว่างชาติไม่ได้ (ฉากนั้นอ่านชีวิตที่เพิ่งจบ)`,
    event(e, ctx, r) {
      const w = isObj(e.when) ? e.when.past_life : undefined;
      if (w === undefined) return;
      const p = '.when.past_life';
      if (!isObj(w) || !Object.keys(w).length) return r(p, 'past_life ต้องเป็น object ที่มีอย่างน้อยหนึ่งช่อง');
      if (e.stage === AFTERLIFE_STAGE) r(p, 'ฉากระหว่างชาติใช้ past_life ไม่ได้');
      for (const k of ['any', 'talent', 'met_job', 'treasure']) if (w[k] !== undefined && typeof w[k] !== 'boolean') r(`${p}.${k}`, `${k} ต้องเป็น true/false`);
      if (w.any === false && Object.keys(w).length > 1) r(`${p}.any`, 'any: false (ไม่มีชาติก่อน) ใช้คู่ช่องอื่นไม่ได้ — การ์ดไม่มีวันออก');
      if (w.province !== undefined && !PAST_PROVINCE.includes(w.province)) r(`${p}.province`, `province ต้องเป็น ${PAST_PROVINCE.join(' ')}`);
      if (w.job !== undefined && !nonEmptySubset(w.job, ctx.occupations)) r(`${p}.job`, `job ต้องเป็นรายการจาก ${ctx.occupations.join(' ')}`);
      const causes = [...(ctx.causes ?? []), PAST_GONE];
      if (w.cause !== undefined && !nonEmptySubset(w.cause, causes)) r(`${p}.cause`, `cause ต้องเป็นรายการจาก ${causes.join(' ')}`);
      const realms = REALMS.map((x) => x.id);
      if (w.realm !== undefined && !nonEmptySubset(w.realm, realms)) r(`${p}.realm`, `realm ต้องเป็นรายการจาก ${realms.join(' ')}`);
    },
  },
];
