// แกนทักษะไทย (tld 68): ทะเบียน content/rules/craft.yaml ต้องถูกรูปก่อนแกนอ่าน
import { STAGE_AGES } from './vocab.mjs';
import { isObj, isInt, list } from './util.mjs';
import { FOCUS_BANNED } from './nature.mjs';

const word = (s) => typeof s === 'string' && !!s && !FOCUS_BANNED.test(s);

export function checkCraft(doc) {
  if (!isObj(doc)) return ['ทะเบียนทักษะต้องเป็น object'];
  const out = [];
  if (!list(doc.stages).length || list(doc.stages).some((s) => !STAGE_AGES[s])) out.push('stages ต้องเป็นช่วงวัยอย่างน้อย 1 ช่วง');
  if (!(isInt(doc.min_age) && doc.min_age >= 0)) out.push('min_age ต้องเป็นจำนวนเต็ม ≥ 0');
  const levels = list(doc.levels);
  if (!levels.length) out.push('levels ต้องมีอย่างน้อย 1 ขั้น');
  levels.forEach((l, i) => {
    if (!word(l?.word)) out.push(`levels[${i}].word ต้องเป็นข้อความ ไม่มีตัวเลข/คำบุญบาป`);
    if (!(isInt(l?.years) && l.years > (levels[i - 1]?.years ?? 0))) out.push(`levels[${i}].years ต้องเป็นจำนวนเต็มมากกว่าขั้นก่อน`);
  });
  if (!(isInt(doc.rust_years) && doc.rust_years >= 1)) out.push('rust_years ต้องเป็นจำนวนเต็ม ≥ 1');
  if (!word(doc.work)) out.push('work ต้องเป็นข้อความ');
  if (!(typeof doc.talent_mul === 'number' && doc.talent_mul > 1)) out.push('talent_mul ต้องเป็นตัวเลข > 1');
  if (!word(doc.talent_word)) out.push('talent_word ต้องเป็นข้อความ ไม่มีตัวเลข/คำบุญบาป');
  if (!isObj(doc.skills) || !Object.keys(doc.skills).length) out.push('skills ต้องมีอย่างน้อย 1 ด้าน');
  for (const [id, s] of Object.entries(isObj(doc.skills) ? doc.skills : {})) if (!word(s?.name)) out.push(`skills.${id}.name ต้องเป็นข้อความ ไม่มีตัวเลข/คำบุญบาป`);
  return out;
}
