// ระดับชุมชน (tld 38 · decisions 821–824, 835): ค่าเดียวแยกจากตำแหน่ง ขึ้นจากโครงการที่ทำตามแบบ + ปีสะสมในตำแหน่งท้องถิ่น ไม่มีทางใช้เงินซื้อ
// st.comm = { good: {โครงการ: อายุตอนทำ}, years, lvl, pay } เกิดเมื่อนั่งตำแหน่งท้องถิ่นเท่านั้น · ไม่มีช่อง = ชีวิตเท่าเดิมทุกไบต์
// lvl = ลำดับใน COMM.levels (0 = หมู่บ้าน) · pay = ค่าตอบแทนเต็มของตำแหน่งท้องถิ่นล่าสุด (ก่อนหักค่าใช้จ่ายหน้าที่) ใช้คิดรายได้หลังพ้นตำแหน่ง
import { officeFull, officeBasePay, scaled } from './rank.mjs';

export const COMM = {
  levels: [
    { name: 'หมู่บ้าน', share: 0 },
    { name: 'ตำบล', projects: 1, years: 4, share: 0.5, text: 'ช่างมาเปลี่ยนป้ายทางเข้าหมู่บ้านเป็นป้ายตำบล คนแก่ยืนดูจนขันนอตตัวสุดท้ายเสร็จ ชุมชนของคุณเป็นตำบลแล้ว มีรายได้ชุมชนเข้าทุกเดือน' },
    { name: 'ตำบลต้นแบบ', projects: 2, years: 8, share: 1, text: 'รถบัสดูงานจอดเต็มลานหน้าที่ทำการ คนต่างจังหวัดเดินจดกันทั้งบ่าย ชุมชนของคุณเป็นตำบลต้นแบบแล้ว รายได้ชุมชนเพิ่มขึ้น' },
  ],
  after: 0.5,
};

export const commLocal = (st) => !!st.office && !officeFull(st);
export const commLevel = (st) => COMM.levels[st.comm?.lvl ?? 0];
const commOf = (st) => (st.comm ??= { good: {}, years: 0, lvl: 0, pay: 0 });

// โครงการโกงไม่ผ่านที่นี่เลย · ส.ส. ทำโครงการชุดเดียวกันได้แต่ไม่ได้ระดับชุมชน
export function commProject(st, id) {
  if (commLocal(st)) commOf(st).good[id] = st.age;
}

// นับปีในตำแหน่ง · คืนขั้นใหม่เมื่อปีนี้ขึ้นขั้น ไม่งั้น null
export function commYear(st) {
  if (!commLocal(st)) return null;
  const c = commOf(st);
  c.years += 1;
  c.pay = officeBasePay(st);
  const n = Object.keys(c.good).length;
  const lvl = COMM.levels.findLastIndex((l) => n >= (l.projects ?? 0) && c.years >= (l.years ?? 0));
  if (lvl <= c.lvl) return null;
  c.lvl = lvl;
  return COMM.levels[lvl];
}

// รายได้ชุมชน/เดือน: อยู่ในตำแหน่งได้เต็มส่วน พ้นแล้วเหลือครึ่งตลอดชีวิต · โดนคดีโกงเมื่อไรก็หยุด รวมคดีที่มาหลังพ้นตำแหน่ง
export function commPay(st, year = st.birthYear + st.age) {
  const { share } = commLevel(st);
  if (!share || st.flags.caught_fraud) return 0;
  return scaled(st, st.comm.pay, year) * share * (commLocal(st) ? 1 : COMM.after);
}

// เซฟก่อนมีระดับชุมชน: โครงการที่ทำตามแบบรู้จากการ์ดผลบวกที่นัดไว้หรือออกแล้ว · เคยขึ้นถึง ส.ส. = แยกไม่ได้ว่าทำตอนไหน จึงเริ่มนับใหม่
// ปีสะสมรู้แค่วาระปัจจุบัน วาระก่อนหน้าไม่ได้เก็บไว้
export function commMigrate(st) {
  if (st.comm || !st.projects || !commLocal(st) || st.officeTop > st.office.rank) return;
  const c = commOf(st);
  for (const [id, age] of Object.entries(st.projects)) {
    const ev = `proj_${id}_thank`;
    if (st.done[ev] || st.scheduled.some((s) => s.event === ev)) c.good[id] = age;
  }
  c.years = st.age - st.office.since;
  c.pay = officeBasePay(st);
}
