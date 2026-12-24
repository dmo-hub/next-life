// ชุดตัวเลือกบนการ์ดผล (content/rules/result-choices.yaml · ui-redo 343): ด่านเฉพาะของชุด
// กติกาข้อความ/ธง/นัด/บุญบาปใช้ของการ์ดตัวเดิม — ห่อชุดเป็นการ์ดเทียมแล้วส่งเข้า lintDocs รวมกับเนื้อหาจริง
import { RESULT_TAGS, TAG_MID } from '../../engine/life.mjs';
import { RESULT_STATS } from '../../engine/results.mjs';
import { STAT_KEYS, ENGINE_CARD } from './vocab.mjs';
import { isObj, isRange, list } from './util.mjs';

export const RESULT_FILE = 'content/rules/result-choices.yaml';
// true = ต้องซอยตามค่า · 'optional' = มีหมวดเปล่าด้วย · ที่เหลือซอยไม่ได้
const SPLIT = { good: true, bad: true, [TAG_MID]: 'optional' };
const SET_SIZE = 4;
const MAX_VALUES = 2;
const MAX_MONEY = 0.5;
const EFFECTS = [...STAT_KEYS, 'money'];
const VISIBLE = RESULT_STATS;
const CHOICE_KEYS = ['id', 'text', 'label', 'effects', 'cost', 'outcomes', 'result', 'merit', 'sets_flags', 'clears_flags', 'schedules', 'hidden'];
const OUTCOME_KEYS = ['weight', 'ok', 'text', 'effects', 'merit', 'sets_flags', 'schedules'];
const VARIANT_KEYS = ['ages', 'choices', 'on'];
const DEFAULT_MERIT = [{ cat: 'neutral' }];

export function isResultKey(key) {
  const [tag, stat, ...rest] = key.split('/');
  if (rest.length || !RESULT_TAGS.includes(tag) || tag === 'afterlife') return false;
  if (stat === undefined) return SPLIT[tag] !== true;
  return Boolean(SPLIT[tag]) && RESULT_STATS.includes(stat);
}

// on = หมวด (good · mid · …) หรือ หมวด/ค่า ที่ชุดนี้ใช้ · ใช้ได้เฉพาะชุดรายการ์ด เพราะชุดตามหมวดแยกด้วยคีย์อยู่แล้ว
export function isOnKey(on) {
  const [tag] = String(on).split('/');
  return typeof on === 'string' && RESULT_TAGS.includes(tag) && tag !== 'afterlife' && (on === tag || isResultKey(on));
}

// คีย์รวมของการ์ด = prefix* ตัวเดียวท้ายคีย์ · prefix ต้องตรงรหัสจริงหรือตระกูลที่เอนจินสร้างเอง
export const isCardWildcard = (key, ids) => {
  const prefix = key.slice(0, -1);
  return key.endsWith('*') && prefix !== '' && !prefix.includes('*') && (ENGINE_CARD.test(prefix) || [...ids].some((id) => typeof id === 'string' && id.startsWith(prefix)));
};

export const withDefaultMerit = (c) => (isObj(c) && c.merit === undefined ? { ...c, merit: DEFAULT_MERIT } : c);

function checkChoice(c, at, add) {
  if (!isObj(c)) return add(at, 'result-shape', 'ตัวเลือกต้องเป็น object');
  for (const k of Object.keys(c)) if (!CHOICE_KEYS.includes(k)) add(`${at}.${k}`, 'result-key', `ตัวเลือกการ์ดผลใช้คีย์ ${k} ไม่ได้ (มี: ${CHOICE_KEYS.join(' ')})`);
  const outcomes = list(c.outcomes).filter(isObj);
  outcomes.forEach((o, j) => { for (const k of Object.keys(o)) if (!OUTCOME_KEYS.includes(k)) add(`${at}.outcomes[${j}].${k}`, 'result-key', `ผลสุ่มของการ์ดผลใช้คีย์ ${k} ไม่ได้ (มี: ${OUTCOME_KEYS.join(' ')})`); });
  const cost = isObj(c.cost) ? { ...c.cost, amount: -c.cost.amount } : undefined;
  const base = { ...c.effects, ...(cost && { money: cost }) };
  const sites = [[at, [base]], ...outcomes.map((o, j) => [`${at}.outcomes[${j}]`, [base, o.effects ?? {}]])];
  for (const [path, parts] of sites) {
    const sum = {};
    for (const fx of parts) for (const [k, v] of Object.entries(fx)) {
      if (!EFFECTS.includes(k)) continue;
      if (k !== 'money') { sum[k] = (sum[k] ?? 0) + v; continue; }
      if (v?.unit !== 'income_x' || v.grey !== undefined) add(path, 'result-money', 'เงินของการ์ดผลต้องเป็น income_x และห้ามเงินเทา');
      else sum.money = (sum.money ?? 0) + v.amount;
    }
    for (const k of STAT_KEYS) if (Math.abs(sum[k] ?? 0) > 1) add(path, 'result-cap', `${k} ได้ไม่เกิน ±1 ต่อตัวเลือก ได้ ${sum[k]}`);
    if (Math.abs(sum.money ?? 0) > MAX_MONEY) add(path, 'result-cap', `เงินได้ไม่เกิน ${MAX_MONEY} เท่ารายได้ ได้ ${sum.money}`);
    if (Object.keys(sum).length > MAX_VALUES) add(path, 'result-cap', `ขยับได้ไม่เกิน ${MAX_VALUES} ค่าต่อตัวเลือก ได้ ${Object.keys(sum).join(' ')}`);
  }
  for (const node of [c, ...outcomes]) for (const k of Object.keys(node.effects ?? {})) if (!EFFECTS.includes(k)) add(at, 'result-effect', `ผล ${k} ใช้บนการ์ดผลไม่ได้ (มี: ${EFFECTS.join(' ')})`);
  // 329: ป้าย "มีเรื่องตามมา" ไม่มีแล้ว — ตัวเลือกที่มีแต่ผลภายหลัง/ธงจะดูเหมือนปุ่มเปล่า
  const hidden = list(c.hidden);
  const shows = (fx) => VISIBLE.some((k) => fx?.[k] && !hidden.includes(k));
  if (!shows(base) && !outcomes.some((o) => shows(o.effects))) add(at, 'result-visible', 'ต้องมีผลทันทีที่ขึ้นป้ายอย่างน้อย 1 อย่าง');
}

// doc = YAML ที่ parse แล้ว · ids = รหัสการ์ดจริง · คืน problems (รูปเดียวกับ lintDocs) · docs การ์ดเทียม · data ที่ตัวโหลดใช้
export function checkResultChoices(doc, ids, file = RESULT_FILE) {
  const problems = [];
  const events = [];
  const data = { sets: {}, cards: {} };
  const add = (id) => (path, rule, msg) => problems.push({ file, id, path, rule, msg });
  if (!isObj(doc) || Object.keys(doc).some((k) => !(k in data))) add('-')('', 'result-shape', `ไฟล์ต้องมีแค่ ${Object.keys(data).join(' ')}`);
  for (const group of Object.keys(data)) {
    const table = doc?.[group] ?? {};
    if (!isObj(table)) { add(group)('', 'result-shape', 'ต้องเป็น object'); continue; }
    for (const [key, variants] of Object.entries(table)) {
      const bad = add(key);
      if (group === 'sets' && !isResultKey(key)) bad('', 'result-category', 'หมวดไม่มีในแกน (หมวด หรือ หมวด/ค่า · ดีกับร้ายต้องมีค่า)');
      if (group === 'cards' && !(key.includes('*') ? isCardWildcard(key, ids) : ids.has(key) || ENGINE_CARD.test(key))) bad('', 'result-card', 'ไม่มีการ์ดรหัสนี้ (คีย์รวมใช้ prefix* ตัวเดียวท้ายคีย์)');
      if (!Array.isArray(variants) || !variants.length) { bad('', 'result-shape', 'ต้องเป็นรายการแบบ [{ages?, choices}] อย่างน้อย 1 แบบ'); continue; }
      data[group][key] = variants.map((v, i) => {
        const at = `[${i}]`;
        for (const k of Object.keys(v ?? {})) if (!VARIANT_KEYS.includes(k)) bad(`${at}.${k}`, 'result-key', `แบบของชุดมีได้แค่ ${VARIANT_KEYS.join(' ')}`);
        if (v?.on !== undefined) {
          const ons = group === 'cards' && Array.isArray(v.on) ? v.on : [v.on];
          if (group !== 'cards') bad(`${at}.on`, 'result-on', 'on ใช้ได้เฉพาะชุดรายการ์ด (cards)');
          else if (!ons.length || !ons.every(isOnKey)) bad(`${at}.on`, 'result-on', 'on ต้องเป็นหมวดที่มีจริง (good · mid · … หรือ หมวด/ค่า) หรือรายการของหมวด');
        }
        if (v?.ages !== undefined && !isRange(v.ages, 0, 120)) bad(`${at}.ages`, 'result-shape', 'ages ต้องเป็น [ต่ำ, สูง]');
        const raw = list(v?.choices);
        if (raw.length !== SET_SIZE) bad(`${at}.choices`, 'result-count', `ชุดต้องมี ${SET_SIZE} ตัวเลือก ได้ ${raw.length}`);
        raw.forEach((c, j) => checkChoice(c, `${at}.choices[${j}]`, bad));
        const choices = raw.map(withDefaultMerit);
        const id = `rc_${group}_${key.replace(/[^a-z0-9]+/gi, '_')}_${i}`.toLowerCase();
        events.push({ id, type: 'A', stage: 'กลางคน', category: 'society', years: [2500, 2650], title: 'ผล', text: 'ผล', choices });
        return { ...(v?.ages && { ages: v.ages }), ...(v?.on !== undefined && { on: v.on }), choices };
      });
    }
  }
  return { problems, docs: events.length ? [{ file, doc: { events } }] : [], data };
}
