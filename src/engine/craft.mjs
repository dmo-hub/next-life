// แกนทักษะไทย (tld 68): ฝึกทักษะนอกงานในช่องเดียวกับต้นไม้โฟกัส + ฝีมืองานจากปีทำงาน
// st.craft = { sel, yrs:{id:ปีที่ฝึกสะสม}, last:{id:อายุที่ฝึกครั้งล่าสุด} } — มีเมื่อเคยเลือกฝึก · ไม่เคยฝึก = ชีวิตเดินเท่าเดิม ไม่ดึงเลขสุ่ม
// ขั้นคำกับสนิมคิดจากสถานะทุกครั้ง ไม่เก็บ · คีย์ st.skills เป็นของสกิลต่างโลก ห้ามใช้

export const craftOpen = (cfg, id, stage, age) => !!cfg?.skills[id] && cfg.stages.includes(stage) && age >= cfg.min_age;

export function craftTrain(h, cfg, id, stage, age) {
  if (!craftOpen(cfg, id, stage, age)) throw new Error(`ฝึกทักษะนี้ตอนนี้ไม่ได้: ${id}`);
  (h.craft ??= { sel: null, yrs: {}, last: {} }).sel = id;
}

export function craftStop(h) {
  if (h.craft) h.craft.sel = null;
}

// ครู (tld 877-879): c.teachers[ด้าน] = {tier, paid: ปีที่จ่ายแล้ว, cut} · ครูกับการถูกตัดติดอยู่กับด้านนั้น
// c.lastCut = ด้านที่ถูกตัดล่าสุด ให้การ์ดขอขมาคืนถูกคน แม้ตอนนั้นสลับไปฝึกด้านอื่นแล้ว
export const craftTeacherOf = (h, skill) => h.craft?.teachers?.[skill] ?? null;
const cutSkill = (c) => (c?.teachers?.[c.lastCut]?.cut ? c.lastCut : Object.keys(c?.teachers ?? {}).find((id) => c.teachers[id].cut));
export const craftTeacherIs = (h, state) => {
  const c = h.craft;
  if (state === 'cut') return !!cutSkill(c);
  if (!c?.sel) return false;
  const t = craftTeacherOf(h, c.sel);
  return state === 'has' ? !!t && !t.cut : !t;
};
export function craftTeacherOp(h, op) {
  const c = h.craft;
  if (op.teacher && c?.sel) (c.teachers ??= {})[c.sel] = { tier: op.teacher, paid: 0 };
  if (op.cut && craftTeacherOf(h, c?.sel)) {
    c.teachers[c.sel].cut = true;
    c.lastCut = c.sel;
  }
  const banned = op.forgive && cutSkill(c);
  if (banned) delete c.teachers[banned].cut;
}

// ปิดปีที่อายุ age: บวกปีให้ทักษะที่ฝึกอยู่ · month = รายได้บ้านต่อเดือน ใช้คิดค่าครู
export function craftYearEnd(h, cfg, age, month) {
  const c = h.craft;
  if (!c?.sel) return;
  let years = 1;
  const t = craftTeacherOf(h, c.sel);
  if (t && !t.cut) {
    const { months, every } = cfg.teachers[t.tier];
    const fee = months * month;
    if (h.money >= fee) {
      h.money -= fee;
      t.paid += 1;
      if (t.paid % every === 0) years += 1;
    }
  }
  c.yrs[c.sel] = (c.yrs[c.sel] ?? 0) + years;
  c.last[c.sel] = age;
}

// ขั้นจากปีสะสม: 0 = ยังไม่ถึงขั้นแรก
export const craftRank = (cfg, years) => cfg.levels.filter((l) => years >= l.years).length;

// ขั้นตอนอายุ age หลังหักสนิม · ฝึกอีกปีเดียว = กลับขั้นเต็ม
export function craftLevel(h, cfg, id, age) {
  const full = craftRank(cfg, h.craft?.yrs[id] ?? 0);
  if (!full) return 0;
  return Math.max(1, full - Math.floor((age - h.craft.last[id]) / cfg.rust_years));
}
export const craftWord = (cfg, rank) => cfg.levels[rank - 1]?.word ?? null;

// ปีนับเลื่อนขั้นที่ได้เพิ่มปีนี้จากฝีมือตรงสาย (tld 74) · สนิมลดขั้น ส่วนเร่งจึงลดตาม
export function craftPromoGain(h, cfg, age) {
  const p = cfg.promo;
  const skill = h.ladder && (p.by_job?.[h.ladder.id]?.[h.occupation] ?? p.skills[h.ladder.id]);
  const rank = skill ? craftLevel(h, cfg, skill, age) : 0;
  return rank ? p.gain[rank - 1] : 0;
}

// when.craft: ขั้นของด้านที่ระบุอยู่ในช่วง min–max · any = ขั้นสูงสุดในทุกด้าน (max 1 = ไม่มีวิชาเด่น)
export function craftIn(h, cfg, { skill, min = 0, max = Infinity }, age) {
  const ids = skill === 'any' ? Object.keys(cfg.skills) : [skill];
  const rank = Math.max(0, ...ids.map((id) => craftLevel(h, cfg, id, age)));
  return rank >= min && rank <= max;
}

// สอบวัยเรียน (ไม่ดึงเลขสุ่ม): ความรู้ + rank_points × ผลรวมขั้นทุกด้าน เทียบเกณฑ์ของอายุล่าสุดที่ถึง · ยังไม่ถึงอายุสอบ = null
export function craftExam(h, cfg, age) {
  const bar = cfg.exam.bars.filter((b) => age >= b.age).at(-1);
  if (!bar) return null;
  const ranks = Object.keys(cfg.skills).reduce((sum, id) => sum + craftLevel(h, cfg, id, age), 0);
  return h.knowledge + cfg.exam.rank_points * ranks >= bar.score ? 'pass' : 'fail';
}

// ปีฝีมืองานที่ใช้คิดขั้น = ปีทำจริง + ปีที่ได้รับมา (h.workGift) · ประวัติงานกับอาชีพหลักอ่าน workYears อย่างเดียว
export const craftWorkYears = (h, job) => (h.workYears?.[job] ?? 0) + (h.workGift?.[job] ?? 0);

// ด้านขั้นสูงสุดที่ถึง min (ขั้นเท่ากันเอาปีฝึกมากกว่า) · ไม่มี = null
export const craftTop = (h, cfg, age, min = 1) =>
  Object.keys(cfg.skills)
    .map((skill) => ({ skill, rank: craftLevel(h, cfg, skill, age), years: h.craft?.yrs[skill] ?? 0 }))
    .filter((s) => s.rank >= min)
    .sort((a, b) => b.rank - a.rank || b.years - a.years)[0]?.skill ?? null;
// วิชาที่ส่งต่อได้ (tld 783): ทักษะที่ฝึกมาก่อนฝีมืองาน · หลายด้านเอาขั้นสูงสุด แล้วปีมากสุด · ไม่มี = null
export function craftSecret(h, cfg, age) {
  const best = craftTop(h, cfg, age, cfg.secret.rank);
  if (best) return { skill: best };
  const job = h.workFrom === null ? null : h.occupation;
  return job && craftRank(cfg, craftWorkYears(h, job)) >= cfg.secret.rank ? { work: job } : null;
}
export const secretStat = (cfg, s) => (s.work ? cfg.secret.work_stat : cfg.skills[s.skill].stat);
// คนรับได้ปีสะสมเท่าขั้นที่ส่งต่อ · สนิมเดินตามกติกาเดิมนับจากอายุ age
export function craftGift(h, cfg, s, age) {
  const { years } = cfg.levels[cfg.secret.rank - 1];
  if (s.work) {
    (h.workGift ??= {})[s.work] = years;
    return;
  }
  const c = (h.craft ??= { sel: null, yrs: {}, last: {} });
  c.yrs[s.skill] = Math.max(c.yrs[s.skill] ?? 0, years);
  c.last[s.skill] = age;
}
