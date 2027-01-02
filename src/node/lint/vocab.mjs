// คำศัพท์ปิดของ schema เหตุการณ์ (ใบ 07 + ส่วนต่อ belief ใบ 12) — ทุกกติกาอ่านจากที่นี่ที่เดียว
import { STAGES, AFTERLIFE_STAGE, CLASSES, SEXES } from '../../engine/life.mjs';
import { MAX_AGE } from '../../engine/era.mjs';
import { EDU, TRACKS } from '../../engine/career.mjs';

export const STAT_KEYS = ['health', 'happiness', 'knowledge', 'relations', 'network'];
export const EFFECT_KEYS = [...STAT_KEYS, 'money'];
export { CLASSES, SEXES, EDU };
// ผล school: ช่วงเรียนที่ย้ายไป · none = เลิกเรียน (แกนต่อการ์ดหางานให้)
export const SCHOOL_VALUES = [...Object.keys(TRACKS), 'none'];

// ช่วงอายุของแต่ละช่วงวัย ใช้ตรวจว่า at_age อยู่ในช่วงที่ประกาศ
export const STAGE_AGES = Object.fromEntries(
  STAGES.map((s, i) => [s.name, [s.from, i + 1 < STAGES.length ? STAGES[i + 1].from - 1 : MAX_AGE]]),
);
export const STAGE_NAMES = [...STAGES.map((s) => s.name), AFTERLIFE_STAGE];
export { AFTERLIFE_STAGE };

// หมวดเนื้อหาตามใบ 07 (ช่วงวัย × หมวด)
export const CATEGORIES = ['study', 'work_money', 'family', 'health', 'belief', 'society'];

// หมวดบุญบาป: บาป 8 หมวดพระมาลัย + 2 หมวดไตรภูมิ + หมวด 9 ที่เกมตั้งเอง (ใบ 09/12) · บุญ ทาน/ศีล/ภาวนา + ประจำวัน · กลาง
// ชื่อไทยรับเป็นชื่อแทนได้ ตัวอย่างในใบ 12 เขียนหมวดเป็นไทย
export const MERIT_CATS = [
  { id: 'greed_harm', th: 'โลภจนเบียดเบียน', kind: 'sin' },
  { id: 'disturb_monk', th: 'รบกวนนักบวช', kind: 'sin' },
  { id: 'abuse_elders', th: 'ด่าตีพ่อแม่ผู้ใหญ่', kind: 'sin' },
  { id: 'unjust_judgment', th: 'ตัดสินไม่เป็นธรรม', kind: 'sin' },
  { id: 'adultery', th: 'ผิดเมียผู้อื่น', kind: 'sin' },
  { id: 'love_charm', th: 'เสน่ห์ยาแฝด', kind: 'sin' },
  { id: 'oppress_subjects', th: 'กดขี่ผู้ใต้ปกครอง', kind: 'sin' },
  { id: 'intoxicants', th: 'ดื่มสุรา', kind: 'sin' },
  // ไตรภูมิ (ใบ 202) · มิจฉาทิฏฐิติดที่การกระทำที่ทำร้ายคนอื่นเท่านั้น ห้ามติดตัวเลือกไม่เชื่อ/ไม่ไปวัด/ไม่ทำบุญ
  { id: 'kill_animal', th: 'ฆ่าสัตว์', kind: 'sin' },
  { id: 'wrong_view', th: 'มิจฉาทิฏฐิ', kind: 'sin' },
  { id: 'vow_broken', th: 'บนแล้วไม่แก้', kind: 'sin', flag: true },
  { id: 'dana', th: 'ทาน', kind: 'merit' },
  { id: 'sila', th: 'ศีล', kind: 'merit' },
  { id: 'bhavana', th: 'ภาวนา', kind: 'merit' },
  { id: 'care_parents', th: 'ดูแลพ่อแม่', kind: 'merit' },
  { id: 'help_others', th: 'ช่วยคน', kind: 'merit' },
  // ต่างโลก (B68c) — ปกป้องคน (ฆ่ามอนสเตอร์ด้วย) ใช้ "ช่วยคน" · ผิดสัญญาเทพธิดาใช้ "บนแล้วไม่แก้"
  { id: 'kill_for_gain', th: 'ฆ่าเพื่อแต้ม', kind: 'sin' },
  { id: 'cheat_exploit', th: 'ใช้สกิลโกงเอาเปรียบ', kind: 'sin' },
  { id: 'keep_goddess_vow', th: 'รักษาสัญญาเทพธิดา', kind: 'merit' },
  // ความรู้อันตรายจากโลกเดิม (B68h) — ดินปืน ยาพิษ อาวุธ
  { id: 'forbidden_knowledge', th: 'ความรู้อันตราย', kind: 'sin' },
  // ดื่มยาต่ออายุเกินที่ร่างกายรับ (B68k)
  { id: 'against_nature', th: 'ฝืนธรรมชาติ', kind: 'sin' },
  // ยืมโชค/รอดตายจากมาร (B156) — ตามไปทุกชาติจนชดใช้
  { id: 'mara_pact', th: 'สัญญากับมาร', kind: 'sin' },
  // ทรยศคนที่ไว้ใจในต่างโลก — แยกจาก "บนแล้วไม่แก้" (สัญญาเทพธิดา) · มีระดับ 1–3
  { id: 'betrayal', th: 'ทรยศ', kind: 'sin' },
  { id: 'neutral', th: 'กลาง', kind: 'neutral' },
];
const CAT_BY_NAME = new Map(MERIT_CATS.flatMap((c) => [[c.id, c], [c.th, c]]));
export const meritCat = (name) => CAT_BY_NAME.get(name);

// ช่องแทนค่าข้อความ (ใบ 07) กับค่าที่ยาวที่สุดที่เติมได้ — ด่านความยาววัดหลังแทนค่าพวกนี้
// {ครับ} {ผม} เติมตามเพศของชีวิตนั้น (ครับ/ค่ะ · ผม/ฉัน) · แกนเติมทุกช่องผ่าน FILL ใน life.mjs
export const PLACEHOLDERS = {
  ชื่อ: 'ก'.repeat(20),
  คนรู้จัก: 'ก'.repeat(20),   // ใบ 204 ชื่อคนรู้จักในวงนรก (ช่อง meet ในการ์ดวง)
  เรื่องเก่า: 'ก'.repeat(40),   // memo ของทางที่เลือกในใบ meet
  ชื่อเต็ม: 'ก'.repeat(41),   // ชื่อ + เว้นวรรค + นามสกุล
  ผู้ใหญ่: 'ป้า',   // แม่ · พ่อ · ป้า
  // เส้นเตรียมทหาร B1 (life.mjs FILL): ค่ายาวสุดของแต่ละช่อง
  ถิ่น: 'เด้อ',   // เด้อ · เน้อ · หนิ · ว่าง
  ลูก: 'หลาน',   // ลูก · หลาน (ป้าพูด)
  ผู้ใหญ่ทายาท: 'ป้า',   // พ่อ · แม่ · ผู้ใหญ่ที่ดูแล
  ทางแม่: 'พนักงานสอบสวนหญิง',   // พนักงานสอบสวนหญิง · พยาบาลทหาร
  ที่ตั้ง: 'กรุงเทพฯ',   // กรุงเทพฯ · นครนายก
  ที่ทำงาน: 'ที่ทำงาน',   // ไซต์งาน · ร้านช่าง · หน่วยงาน · ที่ทำการ (ค่ายาวสุดของ jobwords.mjs · ด่านใน lint-test ไล่ทุกอาชีพ×สาย)
  คนคุมงาน: 'ผู้บังคับบัญชา',   // หัวหน้าคนงาน · กรรมการบริษัท · ผู้บังคับบัญชา
  อายุ: '120',
  จังหวัด: 'ภาคตะวันออกเฉียงเหนือ',
  ภาค: 'ภาคตะวันออกเฉียงเหนือ',
  เงิน: '999,999,999',
  ราชา: 'ราชินี', ไอ้: 'ไอ้',   // คำป้ายอัปยศตามเพศ (tld 50)
  // ไม่มี {ปี}: หน้าจอซ่อนปี พ.ศ. ผู้เล่นเห็นแค่อายุ — ปีในเกมเป็นปีสลับ บอกไปก็เดาวิกฤตได้
  อายุถนน: '120', อายุโรงทาน: '120', อายุฝาย: '120', อายุโรงเรียน: '120',   // อายุตอนทำโครงการของตำแหน่ง
  ชื่อลูก: 'ก'.repeat(20),
  ชื่อคู่: 'ก'.repeat(20),
  ชื่อแฟน: 'ก'.repeat(20),
  ชื่อแฟนเก่า: 'ก'.repeat(20),
  ชื่อคนจีบ: 'ก'.repeat(20),
  ชื่อคนจีบอีกคน: 'ก'.repeat(20),
  ชื่อลูกติด: 'ก'.repeat(20),
  ชื่อศิษย์: 'ก'.repeat(20),
  ชื่อเพื่อนรุ่น: 'ก'.repeat(20),
  งานเพื่อนรุ่น: 'เคยเป็นช่างเทคนิค',
  บ้านเพื่อนรุ่น: 'แต่งงานแล้ว มีลูก 9 คน',
  ชื่อหลาน: 'ก'.repeat(20),
  ผีญาติ: 'ก'.repeat(20),
  ผีญาติบทบาท: 'ญาติผู้ใหญ่',   // พ่อ · แม่ · คู่ชีวิต · ลูก · หลาน · เพื่อน · บรรพบุรุษ · ญาติผู้ใหญ่ · ญาติ
  แจ้งการจากไป: `พ่อ${'ก'.repeat(20)}จากไปแล้ว ด้วยวัย 100 ปี`,
  ทางกลับ: 'กลับไปใช้ชีวิตตามเดิม',
  บวชหน้าไฟ: 'บวชเณรหน้าไฟ',
  บวช: 'บวชเณร',
  ชื่อคู่ลูก: 'ก'.repeat(20),
  คำคู่ลูก: 'คู่ของลูก',
  ชื่อผู้จากไป: 'ก'.repeat(20),
  ชื่อคู่เก่า: 'ก'.repeat(20),
  ปีคู่เก่า: 'หลายปี',
  ชื่อสัตว์: 'ฝูง' + 'ก'.repeat(18),
  ชนิดสัตว์: 'แมวพันธุ์',
  ชื่อฝูง: 'สัตว์ในคอก',
  ครับ: 'ครับ',
  ผม: 'ฉัน',
  ลูกดูแลแบบเรา: '"ลูกหาบ้านพักคนชราดี ๆ ไว้ให้แม่แล้ว" — แบบเดียวกับที่คุณเคยพาพ่อแม่ของคุณไปส่ง' + 'ก'.repeat(20),
  พ่อแม่ที่ป่วย: 'พ่อแม่',
  // จดหมายคำฝาก: ผู้รับ = คำเรียกกลุ่ม + ชื่อ · ผู้ฝาก = คำเรียกรุ่นก่อน + ชื่อ · เหตุ = ป้ายสาเหตุตายที่ยาวสุด
  เพดานฝัง: '10%',
  ผู้รับซอง: 'เพื่อนรุ่นเดียวกัน ' + 'ก'.repeat(20),
  ผู้ฝาก: 'ทวด ' + 'ก'.repeat(20),
  เหตุผู้ฝาก: 'ด้วยโรคที่เป็นมาแต่กำเนิด',
  ผู้ยื่นซอง: 'ก'.repeat(20),
  ชื่อบรรพบุรุษ: 'ก'.repeat(20),
  บรรพบุรุษ: 'เงาคนคนหนึ่ง',
  จังหวัดบรรพบุรุษ: 'จ.พระนครศรีอยุธยา',
  อายุตายบรรพบุรุษ: 'ไม่รู้',
};
// ตัวแทนมีเงื่อนไข {key:ทาง1|ทาง2|…} (life.mjs FILL_COND) กับจำนวนทางสูงสุด · ทางที่ไม่เขียน = ว่าง · ด่านความยาววัดที่ทางยาวสุด
export const COND_PLACEHOLDERS = { ทายาท: 3, มือถือ: 2, ลับ: 2, ค่าย: 2, นิสัยเพื่อน: 5 };
// ช่องที่ต้องเขียนครบทุกทาง — ขาดทางเดียว เพื่อนนิสัยนั้นได้ประโยคโหว่
export const COND_EXACT = new Set(['นิสัยเพื่อน']);
// ช่องที่ชื่อบอกว่าอ่านบัญชีบุญบาป/ตัวคูณหวย — ใบ 12 ข้อ (ฉ) แยกเป็นกติกาของตัวเอง
export const LEDGER_PLACEHOLDER = /บุญ|บาป|บัญชี|กรรม|ledger|merit|mult|odds/i;

// เพดานความยาว วัดจากการ์ดต้นแบบรุ่นแรก (การ์ด 420×780) แล้วเผื่อ — เจ้าของเคาะตัวเลขแล้ว
// hint (บรรทัดรองใต้ตัวเลือก) เลนหน้าจอตั้งเอง: ไม่เกิน 2 บรรทัดใต้ข้อความตัวเลือกที่จอ 390
export const MAX_LEN = { title: 30, text: 240, choice: 32, hint: 50 };
// เจ้าของเคาะ: การ์ดที่ให้เลือกต้องมีอย่างน้อย 4 ทาง ไม่มีเพดาน · การ์ดเล่าเรื่อง (0 ตัวเลือก ใบ 07) ยกเว้น
export const MIN_CHOICES = 4;

export const BELIEF_KINDS = ['fortune', 'auspicious_time', 'lottery_numen', 'vow', 'amulet', 'merit_wish'];
export const TRADITIONS = ['พุทธ', 'ผี', 'พราหมณ์', 'ผสม'];
// กลไกนอกคัมภีร์ที่ต้องประกาศ (ใบ 12 ป้ายที่มา)
export const OUTSIDE_CANON = ['odds_by_merit', 'vow_broken', 'intent_merit'];
// การ์ดเลือกที่แกนสร้างตอนอยู่ในงาน — ไม่อยู่ใน content จึงรู้จากคำนำหน้า id
export const ENGINE_CARD = /^(promo_|office_|recruit_gov$|early_retire$|job_offer$)/;
export const HEAVY_TAGS = ['turning', 'sad'];
export const INTENTS = ['sincere', 'wish_for_gain'];
export const REDEEM = ['full', 'light', 'defer', 'none'];
// คีย์ belief_shift บนตัวเลือก (ใบ 153): ขยับค่าความเชื่อซ่อน · ใช้ได้เฉพาะเหตุการณ์ที่มี belief
export const BELIEF_SHIFT = ['believe', 'doubt', 'defile'];
// ผลที่กิจกรรมสายลี้ลับให้ได้ (ใบ 12 ข้อ ข) — เงินต้องเป็นจ่ายออกเท่านั้น
export const BELIEF_EFFECTS = ['happiness', 'relations', 'money'];
export const LOTTERY = { maxMult: 4, cap: 5, prizeTable: 'finance.lottery', prizeTextBefore: 2560 };
export const VOW_LIGHT_MAX = 0.05;

export const FLAG_RE = /^[a-z][a-z0-9_]*(:[a-z0-9_]+)?$/;
export const ID_RE = /^[a-z][a-z0-9_]*$/;
export const YEAR_MIN = 2400;
export const YEAR_MAX = 2700;
export const FAMILY_ROLES = ['parent', 'partner', 'spouse', 'child', 'grandchild', 'pet', 'herd', 'peer', 'courter', 'sibling', 'stepchild', 'disciple'];
