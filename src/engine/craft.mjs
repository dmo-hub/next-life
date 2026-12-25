// แกนทักษะไทย (tld 68): ฝึกทักษะนอกงานในช่องเดียวกับต้นไม้โฟกัส + ฝีมืองานจากปีทำงาน
// st.craft = { sel, yrs:{id:ปีที่ฝึกสะสม}, last:{id:อายุที่ฝึกครั้งล่าสุด} } — มีเมื่อเคยเลือกฝึก · ไม่เคยฝึก = ชีวิตเดินเท่าเดิม ไม่ดึงเลขสุ่ม
// ขั้นคำกับสนิมคิดจากสถานะทุกครั้ง ไม่เก็บ · คีย์ st.skills เป็นของสกิลต่างโลก ห้ามใช้
// พรสวรรค์ (tld 71) คนละระบบกับ st.talent (พรสวรรค์ติดชาติ ใบ 159): คิดจาก seed ทุกครั้ง ไม่เก็บ ⇒ เซฟเก่ามีด้วย และไม่กินเลขสุ่มของชีวิต
import { makeRng } from './rng.mjs';

const KNACK_SALT = 0x71a1e47d;
export const craftKnack = (cfg, seed) => makeRng((seed ^ KNACK_SALT) >>> 0).pick(Object.keys(cfg.skills));
export const craftKnackWord = (cfg, seed) => cfg.talent_word + cfg.skills[craftKnack(cfg, seed)].name;

export const craftOpen = (cfg, id, stage, age) => !!cfg?.skills[id] && cfg.stages.includes(stage) && age >= cfg.min_age;

export function craftTrain(h, cfg, id, stage, age) {
  if (!craftOpen(cfg, id, stage, age)) throw new Error(`ฝึกทักษะนี้ตอนนี้ไม่ได้: ${id}`);
  (h.craft ??= { sel: null, yrs: {}, last: {} }).sel = id;
}

export function craftStop(h) {
  if (h.craft) h.craft.sel = null;
}

// ปิดปีที่อายุ age: บวกปีให้ทักษะที่ฝึกอยู่
export function craftYearEnd(h, age) {
  const c = h.craft;
  if (!c?.sel) return;
  c.yrs[c.sel] = (c.yrs[c.sel] ?? 0) + 1;
  c.last[c.sel] = age;
}

// ขั้นจากปีสะสม: 0 = ยังไม่ถึงขั้นแรก
export const craftRank = (cfg, years) => cfg.levels.filter((l) => years >= l.years).length;

// ขั้นตอนอายุ age หลังหักสนิม · ฝึกอีกปีเดียว = กลับขั้นเต็ม
export function craftLevel(h, cfg, id, age) {
  const mul = craftKnack(cfg, h.seed) === id ? cfg.talent_mul : 1;
  const full = craftRank(cfg, (h.craft?.yrs[id] ?? 0) * mul);
  if (!full) return 0;
  return Math.max(1, full - Math.floor((age - h.craft.last[id]) / cfg.rust_years));
}
export const craftWord = (cfg, rank) => cfg.levels[rank - 1]?.word ?? null;
