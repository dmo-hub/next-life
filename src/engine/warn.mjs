// การ์ดเตือนชีวิตใกล้หมด (B160 · B161): ตกจากเหนือเกณฑ์ลงถึงเกณฑ์ = 1 ใบ · ขึ้นเหนือเกณฑ์แล้วตกใหม่ = เตือนใหม่
// การ์ดระบบ ไม่หักโควตากองสุ่ม · มนุษย์มีแค่ "ช่างมัน" จนร้าน/โฟกัสโลกหลักเข้า · ต่างโลกส่งตัวเลือกของตัวเองได้
// แยกจาก life.mjs เพราะ isekai.mjs ใช้ด้วย และ life.mjs import isekai.mjs อยู่แล้ว (import วน)
export const WARN = {
  human: 20,
  isekai: 25,
  ignore: 'ช่างมัน',
  // โลกหลักเท่านั้น (ต่างโลกส่งตัวเลือกของตัวเอง) · ราคาเป็นเท่าของ income_x เพื่อให้ตามค่าแรง/เงินเฟ้อของยุค · ปุ่มต่อท้าย ช่างมันคงเลขเดิม
  doctor: 'ไปหาหมอ',
  doctorCost: 1,
  doctorHeal: 20,
  text: 'ร่างกายทรุดลงจนรู้สึกได้ทุกเช้า ถ้ายังใช้ชีวิตแบบนี้ต่อไป อีกไม่นานร่างกายคงไม่ไหว',
};
// เซฟก่อนมีช่องนี้ไม่มี lowWarned = ถือว่ายังไม่เคยเตือน
export function crossedLow(holder, value, line) {
  const low = value <= line;
  const was = holder.lowWarned ?? false;
  holder.lowWarned = low;
  return low && !was;
}
export const warnCard = (age, stage, text, choices = [WARN.ignore]) => ({ kind: 'warn', age, stage, text, choices, fx: choices.map(() => ''), locked: choices.map(() => null) });
// การ์ดเตือนโลกหลัก: ช่างมัน + ไปหาหมอ · ล็อกปุ่มหมอ (เงินไม่พอ) ใส่ตอนการ์ดขึ้นหน้า ไม่ใช่ตอนสร้าง เพราะเงินขยับระหว่างรอคิว
export const humanWarnCard = (age, stage) => ({ ...warnCard(age, stage, WARN.text, [WARN.ignore, WARN.doctor]), fx: ['', 'สุขภาพ\u00a0↑ · เงิน\u00a0↓'], doctor: true });
// บอทกด "ช่างมัน" บนการ์ดเตือนทุกโลกโดยไม่ดึงเลขสุ่ม ⇒ ทางเลือกหลังการ์ดเตือนเท่าเดิม · −1 = ไม่ใช่การ์ดเตือน
// way = bot.health: 'seek' กดหมอเมื่อปุ่มไม่ล็อก · ตัวอื่นกดช่างมันเหมือนเดิม (ไม่ดึงเลขสุ่มทั้งสองทาง)
export const warnPick = (card, way) => {
  if (card.kind !== 'warn' && card.step !== 'warn') return -1;
  if (way === 'seek' && card.doctor) {
    const i = card.choices.indexOf(WARN.doctor);
    if (i >= 0 && !card.locked?.[i]) return i;
  }
  return card.choices.indexOf(WARN.ignore);
};
