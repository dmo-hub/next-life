// ตก: ข้อความการ์ดมีชื่อพรรคการเมืองจริง · ชื่อในทะเบียน data/parties.json ใช้ได้ (decisions 785)
import { strings } from './util.mjs';

// ชื่อที่ไม่ใช่คำทั่วไป จับได้แม้ไม่มีคำว่าพรรคนำ
const DISTINCT = ['เพื่อไทย', 'ไทยรักไทย', 'ไทยรักษาชาติ', 'ประชาธิปัตย์', 'ภูมิใจไทย', 'พลังประชารัฐ', 'รวมไทยสร้างชาติ', 'ชาติไทยพัฒนา', 'ไทยสร้างไทย', 'เสรีรวมไทย', 'ไทยภักดี'];
// ชื่อที่เป็นคำในประโยคปกติได้ (ชาติไทย = ชีวิตฝั่งไทยของเกม · ประชาชน) จับเมื่อมีคำว่าพรรคนำเท่านั้น
const COMMON = ['ก้าวไกล', 'ประชาชน', 'อนาคตใหม่', 'ประชาชาติ', 'ชาติไทย', 'ชาติพัฒนา', 'กล้าธรรม', 'พลังประชาชน', 'พลังธรรม', 'ความหวังใหม่', 'กิจสังคม'];
export const REAL_PARTIES = [...DISTINCT, ...COMMON];
const REAL = new RegExp(`${DISTINCT.join('|')}|พรรค\\s*(?:${COMMON.join('|')})`, 'g');

// ตัดชื่อในทะเบียนออกก่อน เพราะบางชื่อจริงเป็นส่วนหนึ่งของชื่อล้อ (ชาติไทยพัฒนา ใน ชาติไทยพัฒนากว่า)
export function realParties(s, registry) {
  const rest = [...registry].sort((a, b) => b.length - a.length).reduce((t, n) => t.replaceAll(n, '\u0000'), s);
  return rest.match(REAL) ?? [];
}

export const rules = [
  {
    id: 'real-party',
    desc: 'ห้ามชื่อพรรคการเมืองจริงในข้อความการ์ด · ใช้ชื่อในทะเบียน data/parties.json (พรรคหลัก 8 + ชื่อสำรอง 6)',
    event(e, ctx, r) {
      for (const { path, s } of strings(e)) for (const hit of realParties(s, ctx.parties)) r(path, `ชื่อพรรคจริง "${hit}" · ใช้ชื่อใน data/parties.json แทน`);
    },
  },
  {
    id: 'drift-words',
    desc: 'การ์ดเหตุแต่ง (drift_) ห้ามคำ รัฐประหาร และ นายกฯ (world-drift 53) · การ์ดอื่นใช้ได้',
    event(e, ctx, r) {
      if (!e.id.startsWith('drift_')) return;
      for (const { path, s } of strings(e)) for (const hit of s.match(/รัฐประหาร|นายกฯ/g) ?? []) r(path, `คำ "${hit}" ใช้ในการ์ดเหตุแต่งไม่ได้`);
    },
  },
];
