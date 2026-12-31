// แกนทักษะไทย (tld 68): ทะเบียน content/rules/craft.yaml ต้องถูกรูปก่อนแกนอ่าน
import { STAGE_AGES, STAT_KEYS } from './vocab.mjs';
import { isObj, isInt, list } from './util.mjs';
import { FOCUS_BANNED } from './nature.mjs';

const word = (s) => typeof s === 'string' && !!s && !FOCUS_BANNED.test(s);

export function checkCraft(doc, { ladders } = {}) {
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
  if (!isObj(doc.skills) || !Object.keys(doc.skills).length) out.push('skills ต้องมีอย่างน้อย 1 ด้าน');
  for (const [id, s] of Object.entries(isObj(doc.skills) ? doc.skills : {})) if (!word(s?.name)) out.push(`skills.${id}.name ต้องเป็นข้อความ ไม่มีตัวเลข/คำบุญบาป`);
  for (const [id, s] of Object.entries(isObj(doc.skills) ? doc.skills : {})) if (!STAT_KEYS.includes(s?.stat)) out.push(`skills.${id}.stat ต้องเป็นค่าสถานะ`);
  for (const tier of ['plain', 'master']) {
    const t = doc.teachers?.[tier];
    if (!(isObj(t) && word(t.name) && isInt(t.months) && t.months >= 0 && isInt(t.every) && t.every >= 1)) out.push(`teachers.${tier} ต้องมี name months ≥ 0 every ≥ 1`);
  }
  const ex = doc.exam;
  const bars = list(ex?.bars);
  if (!(isInt(ex?.rank_points) && ex.rank_points >= 0 && bars.length && bars.every((b, i) => isInt(b?.age) && isInt(b?.score) && b.age > (bars[i - 1]?.age ?? 0))))
    out.push('exam ต้องมี rank_points ≥ 0 และ bars [{age, score}] เรียงอายุน้อยไปมาก');
  const sec = doc.secret;
  if (!(isObj(sec) && isInt(sec.rank) && sec.rank >= 1 && sec.rank <= levels.length && isInt(sec.stat_bonus) && sec.stat_bonus >= 0 && isInt(sec.others_bond) && sec.others_bond <= 0 && STAT_KEYS.includes(sec.work_stat)))
    out.push('secret ต้องมี rank (ขั้นที่มีจริง) stat_bonus ≥ 0 others_bond ≤ 0 และ work_stat เป็นค่าสถานะ');
  const pr = doc.promo;
  const gain = list(pr?.gain);
  if (!(gain.length === levels.length && gain.every((g, i) => typeof g === 'number' && g >= (gain[i - 1] ?? 0))))
    out.push('promo.gain ต้องมีเลข ≥ 0 เท่าจำนวน levels เรียงน้อยไปมาก');
  const known = (id) => isObj(doc.skills) && Object.hasOwn(doc.skills, id);
  const used = [...Object.values(pr?.skills ?? {}), ...Object.values(pr?.by_job ?? {}).flatMap((m) => Object.values(m ?? {}))];
  if (!(isObj(pr?.skills) && used.every(known))) out.push('promo.skills / by_job ต้องชี้ด้านที่มีใน skills');
  if (ladders) {
    for (const id of new Set([...Object.keys(pr?.skills ?? {}), ...Object.keys(pr?.by_job ?? {})]))
      if (!ladders[id]) out.push(`promo: ไม่มีสาย ${id}`);
    for (const [id, m] of Object.entries(pr?.by_job ?? {}))
      for (const job of Object.keys(m ?? {})) if (ladders[id] && !ladders[id].occs?.includes(job)) out.push(`promo.by_job.${id}: สายนี้ไม่มีอาชีพ ${job}`);
  }
  return out;
}
