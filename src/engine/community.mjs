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
  retireAge: 55,
};

export const commLocal = (st) => !!st.office && !officeFull(st);
export const commLevel = (st) => COMM.levels[st.comm?.lvl ?? 0];
const commOf = (st) => (st.comm ??= { good: {}, years: 0, lvl: 0, pay: 0 });
// ขั้นที่จ่าย = ขั้นที่สร้างเองตอนมีตำแหน่ง · ช่อง own มีเฉพาะคนที่รับขั้นต่อมา ไม่มีช่อง = สร้างเองทุกขั้น
export const commOwn = (st) => Math.min(st.comm?.own ?? st.comm?.lvl ?? 0, st.comm?.lvl ?? 0);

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
  if (c.own !== undefined && lvl > c.own) c.own = lvl;
  if (lvl <= c.lvl) return null;
  c.lvl = lvl;
  return COMM.levels[lvl];
}

// รายได้ชุมชน/เดือน: อยู่ในตำแหน่งได้เต็มส่วน พ้นแล้วเหลือครึ่งตลอดชีวิต · โดนคดีโกงเมื่อไรก็หยุด รวมคดีที่มาหลังพ้นตำแหน่ง
export function commPay(st, year = st.birthYear + st.age) {
  const { share } = COMM.levels[commOwn(st)];
  if (!share || st.flags.caught_fraud) return 0;
  return scaled(st, st.comm.pay, year) * share * (commLocal(st) ? 1 : COMM.after);
}

// ส่งถึงชั้นลูกแล้วจบ · ลูกที่ไม่เคยมีตำแหน่ง ขั้นที่รับมารอให้หลานอีกชั้นเดียว (relay กันต่อถึงเหลน) · คดีโกง = ไม่เหลือให้ต่อ
export function commHeir(st, tier) {
  if (tier !== 1 || !st.comm || st.flags.caught_fraud) return null;
  if (st.comm.own === 0 && !st.comm.relay && !(st.officeTop >= 0)) return st.comm.lvl > 0 ? { commLvl: st.comm.lvl, commRelay: true } : null;
  const own = commOwn(st);
  return own > 0 ? { commLvl: own } : null;
}

// ออกครั้งเดียว · ปีครบวาระปล่อยให้ใบเลือกตั้งออกก่อน ไม่งั้นวางมือแล้วใบเลือกตั้งยังค้างให้ลงได้
export const commRetireDue = (st) => commLocal(st) && st.comm?.lvl > 0 && !st.comm.asked && st.age >= COMM.retireAge && st.age < st.office.next;
export function commRetireCard(st) {
  const half = commPay(st) > 0 ? ' รายได้ชุมชนยังเข้าครึ่งหนึ่ง' : '';
  return {
    id: `office_retire_${st.office.rank}`,
    category: 'society',
    type: 'A',
    text: `เสียงตามสายดังตั้งแต่เช้ามืด คุณรู้ตัวว่าลุกมาพูดเองไม่ไหวทุกวันแล้ว คนหนุ่มสาวใน${commLevel(st).name}ถามอ้อม ๆ ว่าปีหน้าจะเอายังไง`,
    choices: [
      { text: 'วางมือ ให้คนรุ่นใหม่ทำต่อ', effects: { office_out: true, rerun: -1, happiness: 1 }, result: `คุณส่งกุญแจที่ทำการให้คนที่เคยเดินตาม${half}` },
      { text: 'อยู่ต่อจนครบอายุ', result: 'คุณบอกว่ายังไหว แล้วตั้งนาฬิกาปลุกเช้ากว่าเดิม' },
    ],
  };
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
