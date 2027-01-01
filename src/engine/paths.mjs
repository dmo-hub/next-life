// หลักไมล์ต่อสาย (ใบ 487 · ตาราง 8 สายของ adopt-study 37): จำขั้นสูงสุดที่ชีวิตนี้เคยถึง
// อ่านจากช่องและธงที่มีอยู่ ไม่ดึงเลขสุ่ม ไม่มีอะไรในชีวิตอ่านกลับ
// มั่งคั่ง 2 และ 3 ต้องอยู่ระดับนั้นติดกันหลายปี ตัวนับอยู่ใน st.wealthHold = { age ปีที่นับล่าสุด, two, three }
// st.paths = { <id>: ขั้น 1..n } · สายที่ยังไม่ถึงขั้นแรกไม่มีคีย์ · ชีวิตที่ไม่ถึงสักสายไม่มี st.paths
// ends = ชื่อตอนจบคู่กับ steps ทีละขั้น · ตัวสุดท้ายคือชื่อปลายสาย
// ขั้นที่เกมยังไม่มีของให้อ่านคงชื่อไว้ในตาราง (เลขขั้นอื่นไม่เลื่อน) แต่ไม่มีใครถึง (เลขขั้นอยู่ใน unreached)
import { isGone } from './isekai.mjs';
import { CLASSES, GATE_FLAG, standingOf } from './life.mjs';

export const LIFE_PATHS = [
  { id: 'learn', name: 'เรียน', steps: ['จบประถม', 'ม.ปลาย/อาชีวะ', 'ปริญญาตรี', 'สูงกว่าตรี'], unreached: [4],
    ends: ['อ่านออกเขียนได้', 'มีวิชาติดตัว', 'รูปรับปริญญาข้างฝา', 'ครูของครู'] },
  { id: 'office', name: 'ราชการ/ยศ', steps: ['เข้ารับราชการ', 'ขั้นกลาง', 'ขั้นสูง', 'ยอดสาย'],
    ends: ['คนในเครื่องแบบ', 'หัวหน้าที่ลูกน้องเกรงใจ', 'ผู้ใหญ่ในกรม', 'ยอดบันไดราชการ'] },
  { id: 'politics', name: 'การเมือง', steps: ['ผู้นำท้องถิ่น', 'นายก อบต.', 'ส.ส.', 'หัวหน้าพรรค', 'นายกฯ'], unreached: [4],
    ends: ['คนที่ชาวบ้านเรียกหา', 'นายกของตำบล', 'เสียงจากบ้านเกิดในสภา', 'คนถือธงพรรค', 'หนึ่งคนที่ได้นำประเทศ'] },
  { id: 'business', name: 'ธุรกิจ', steps: ['ค้าขาย', 'เปิดกิจการ', 'มีลูกจ้าง/ลงทุน', 'เศรษฐี'], unreached: [3],
    ends: ['คนหน้าแผง', 'ป้ายร้านชื่อตัวเอง', 'นายจ้างที่จ่ายตรงวัน', 'ตำนานตลาดเช้า'] },
  { id: 'dharma', name: 'ธรรม/มู', steps: ['ทำบุญสม่ำเสมอ', 'บวช/เข้าสำนัก', 'คนนับถือ', 'ผู้มีบารมี'], unreached: [1, 3, 4],
    ends: ['ขาประจำหน้าวัด', 'ศิษย์มีครู', 'คนที่เขายกมือไหว้ก่อน', 'ร่มโพธิ์ของคนทั้งคุ้ม'] },
  { id: 'family', name: 'ครอบครัว', steps: ['แต่งงาน', 'มีลูก', 'มีหลาน', 'สี่รุ่นพร้อมหน้า'],
    ends: ['คนมีคู่', 'เสาหลักของบ้าน', 'คนที่หลานวิ่งหา', 'ต้นไม้ใหญ่สี่รุ่น'] },
  { id: 'wealth', name: 'มั่งคั่ง', steps: ['มีบ้าน', 'ฐานะขยับ 2 ขั้น', 'มั่งคั่ง'],
    ends: ['มีหลังคาของตัวเอง', 'ยกฐานะทั้งบ้าน', 'กินใช้ไม่หมดในชาติเดียว'] },
  { id: 'shortcut', name: 'ทางลัด', steps: ['เงินก้อนแรก', 'รวยทางลัด', 'รอดจนตายไม่โดนจับ'],
    ends: ['มือเคยจับเงินร้อน', 'เสี่ยที่ไม่มีใครถามที่มา', 'ความลับที่ลงโลงไปด้วย'] },
];

const OFFICE_LADDERS = ['gov', 'army', 'police'];
const UPPER_SCHOOLS = ['upper', 'cadet', 'police_cadet'];
const OFFICE_STEP = [1, 1, 2, 3, 4];
const WEALTH_HOLD_YEARS = 5;
// เรียกตอนใช้: paths กับ life อ้างกันเป็นวง อ่าน CLASSES ตอนโหลดโมดูลจะพัง
const rich = () => CLASSES.length - 2;   // ร่ำรวย ขึ้นไป

// ไม่ใช้ lifeGateOpen: มันนับ st.gates ที่รุ่นก่อนเปิดไว้ ทายาทจะได้ขั้นตั้งแต่เกิด
const openedHere = (st, id) => st.tree?.done?.[id] !== undefined || !!st.flags[GATE_FLAG + id];

// ขั้นที่ถึง "ตอนนี้" ต่อสาย (0 = ยังไม่ถึง)
const NOW = {
  // ยังอยู่ ม.ปลาย/นายร้อยตอนอายุ 18 = ผ่าน ม.ปลายแล้ว · คนที่ไม่อยู่โรงเรียนแล้วจดด้วย noteUpperDone
  learn: (st) => {
    if (st.edu === 'อุดมศึกษา') return 3;
    if (st.edu === 'อาชีวะ' || st.school === 'uni' || (UPPER_SCHOOLS.includes(st.school) && st.age >= 18)) return 2;
    // เซฟก่อนมี st.paths: ด่านจบ ม.ปลายที่เคยตอบยังอยู่ใน log
    if (st.log?.some((e) => e.id === 'school_gate_upper')) return 2;
    return st.edu ? 1 : 0;
  },
  office: (st) => (st.ladder && OFFICE_LADDERS.includes(st.ladder.id) ? OFFICE_STEP[st.ladder.rank] ?? 0 : 0),
  politics: (st) => (st.officeTop ?? -1) + 1,
  business: (st) => {
    const own = !!st.flags.own_business;
    if (own && st.workFrom !== null && standingOf(st) >= rich()) return 4;
    if (own) return 2;
    return st.workYears?.service ? 1 : 0;
  },
  dharma: (st) => (st.flags.pali_novice || st.flags.pali_monk || st.flags.pali_left || st.flags.medium || openedHere(st, 'o5') ? 2 : 0),
  family: (st) => {
    const kin = st.kin ?? [];
    const has = (role) => kin.some((m) => m.role === role);
    const alive = (role) => kin.some((m) => m.role === role && m.alive);
    if (st.parents?.some((p) => p.alive && !p.ancestor) && alive('child') && alive('grandchild')) return 4;
    if (has('grandchild')) return 3;
    if (st.flags.has_kids || has('child')) return 2;
    return st.flags.married || has('spouse') ? 1 : 0;
  },
  // ขั้น 2 และ 3 จดรายปีใน noteWealthYear · บ้านมรดกไม่ได้หาเอง (ตรงกับฉายาคนมีบ้าน)
  wealth: (st) => (st.flags.home_owner && !st.flags.home_inherited ? 1 : 0),
  shortcut: (st) => {
    const had = st.paths?.shortcut ?? 0;
    // ต้องเคยรับเงินผิดทางในชีวิตนี้ เปิดโหนดทางลัดอย่างเดียวไม่นับ · ฟอกแล้วธงหลุดก็ยังมีอายุที่เคยติด
    if (!had && !st.flags.dirty_money && st.flagAge?.dirty_money === undefined) return 0;
    const got = had >= 2 || (st.workFrom !== null && standingOf(st) >= rich());
    if (!got) return 1;
    return st.dead && !st.flags.caught_fraud ? 3 : 2;
  },
};
// วุฒิ "มัธยม" แยก ม.ต้น กับ ม.ปลายไม่ได้ ⇒ life.mjs จดตรงจุดที่จบ ม.ปลาย
export function noteUpperDone(st) {
  if ((st.paths?.learn ?? 0) < 2) (st.paths ??= {}).learn = 2;
}

// ปีละครั้งต่ออายุ: เรียกจาก stepYear ตอนจบปี และตอนตายเพราะปีสุดท้ายไม่มีปีถัดไปให้เดิน
export function noteWealthYear(st) {
  // ก่อนได้งาน ฐานะคือฐานะบ้านเกิด ไม่นับว่าสร้างเอง
  if (st.workFrom === null || st.wealthHold?.age === st.age) return;
  const now = standingOf(st);
  const top = now === CLASSES.length - 1;
  if (!top && now - CLASSES.indexOf(st.cls) < 2) return;
  const run = st.wealthHold?.age === st.age - 1 ? st.wealthHold : { two: 0, three: 0 };
  st.wealthHold = { age: st.age, two: run.two + 1, three: top ? run.three + 1 : 0 };
  const step = st.wealthHold.three >= WEALTH_HOLD_YEARS ? 3 : st.wealthHold.two >= WEALTH_HOLD_YEARS ? 2 : 0;
  if (step > (st.paths?.wealth ?? 0)) (st.paths ??= {}).wealth = step;
}

export function recordPaths(st) {
  if (st.dead) noteWealthYear(st);
  for (const { id } of LIFE_PATHS) {
    const step = NOW[id](st);
    if (step > (st.paths?.[id] ?? 0)) (st.paths ??= {})[id] = step;
  }
}

// ขั้นที่ถึงต่อสายไว้ให้หน้าจออ่าน ไม่เขียน state: เซฟก่อนมี st.paths ยังเห็นขั้นจากสิ่งที่มีอยู่ตอนนี้
export const pathReach = (st) => LIFE_PATHS.map((p) => ({ ...p, got: Math.max(st.paths?.[p.id] ?? 0, NOW[p.id](st)) }));

// แต้มร้านบุญจากชีวิต (ใบ 119): สายที่ถึงครึ่งทาง (ปัดขึ้น) สายละแต้ม · สายทางลัดไม่ได้ (ร้านบุญ)
// อ่านเฉพาะที่จดใน st.paths ไม่คิดจากสถานะตอนนี้ เซฟที่ไม่มีบันทึกจึงไม่ได้แต้มเพิ่ม
const SHOP_BONUS = { cap: 3, skip: ['shortcut'] };
export const pathShopBonus = (st) => Math.min(SHOP_BONUS.cap,
  LIFE_PATHS.filter((p) => !SHOP_BONUS.skip.includes(p.id) && (st.paths?.[p.id] ?? 0) >= Math.ceil(p.steps.length / 2)).length);

// ตอนจบบนการ์ดตาย: เทียบเป็นสัดส่วนเพราะสายยาวไม่เท่ากัน · เสมอกันเรียงตามตาราง (sort คงลำดับ)
export function pathEndings(st) {
  // คนหายไม่มีศพยังไม่ถือว่าจากไป จึงไม่ตั้งชื่อตอนจบ · โลกสิ้นไม่ใช่คนหาย
  if (isGone(st) && !st.worldEnded) return [];
  const far = (p) => p.got / p.steps.length;
  return pathReach(st).filter((p) => p.got).sort((a, b) => far(b) - far(a)).slice(0, 3)
    .map((p) => ({ id: p.id, path: p.name, step: p.steps[p.got - 1], name: p.ends[p.got - 1], tip: p.got === p.steps.length }));
}
