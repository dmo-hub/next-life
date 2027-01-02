// ครอบครัวเป็นคนจริง (B36a): คู่ครอง · ลูก · หลาน มีชื่อ เพศ ปีเกิด ยังอยู่/จากไป · พ่อแม่อยู่ใน st.parents แบบเดิม
// ทุกสุ่มของสมาชิกใหม่มาจาก st.kinRng (stream แยกจากโลกและจาก famRng ของพ่อแม่) — ชีวิตที่ไม่มีครอบครัวของตัวเองไม่ดึงเลขนี้เลย
// ชะตาการตายของพ่อแม่และลำดับสุ่มของโลกจึงเหมือนก่อนมีระบบนี้ทุกหลัก
import { makeRng, mixSeed } from './rng.mjs';
import { pickName } from './birth.mjs';
import { cohortNature, cohortAt } from './cohort.mjs';
import { CHRONIC, kinDeathRoll, kinCause, inherit, KIN_ILL_TEXT } from './death.mjs';
import { yearKey } from './era.mjs';
import { craftSecret, craftTop } from './craft.mjs';
import { nowLine, sharedPast } from './shared-past.mjs';

export const KIN_ROLES = ['partner', 'spouse', 'child', 'grandchild'];
export const FAMILY_ROLE_NAMES = { friend: 'เพื่อน', parent: 'พ่อแม่', partner: 'แฟน', spouse: 'คู่ครอง', child: 'ลูก', grandchild: 'หลาน', pet: 'สัตว์คู่ใจ', sibling: 'พี่น้อง', herd: 'ฝูงสัตว์', peer: 'เพื่อนรุ่น', courter: 'คนจีบ', stepchild: 'ลูกติด', disciple: 'ศิษย์' };
// ธงเดิมที่เนื้อหาอ่านอยู่ ↔ บทบาทที่ธงนั้นหมายถึง · ตั้งธงจากตัวเลือก = มีสมาชิกคนนั้นเพิ่มขึ้นจริง
const KIN_FLAG_ROLE = { married: 'spouse', has_kids: 'child', raised_grandkids: 'grandchild' };
// ลูกที่โตแล้วมีหลานให้เองปีละโอกาสนี้ ช่วงอายุนี้ ไม่เกินจำนวนนี้ต่อคน — ค่าตั้งของเกม (ไม่มีข้อมูลเจริญพันธุ์รายยุคในชุดข้อมูล)
export const GRANDKID = { from: 22, to: 40, chance: 0.08, max: 3 };
// คู่ครองอายุห่างจากเราได้เท่านี้ (ปีเกิด) · ค่าตั้งของเกม
const KIN_SPOUSE_GAP = [-5, 5];
// pet · herd (B44) · peer (B43) เป็นสมาชิกได้ แต่ไม่ใช่ทายาท ไม่ตั้งธง ไม่มีหลาน — สัตว์ตายตามอายุขัยของชนิด เพื่อนรุ่นตายตามตารางชีพแบบคน
export const KIN_EXTRA_ROLES = ['pet', 'herd', 'peer', 'courter', 'sibling', 'stepchild', 'disciple'];
// คนในบ้าน = คนที่การ์ดครอบครัวดูแลถึง และคนที่นับว่า "ยังมีใคร" ตอนแก่ · เพื่อนรุ่นไม่นับ
const KIN_HOUSEHOLD = ['partner', 'spouse', 'child', 'grandchild', 'pet', 'stepchild'];
// รับลูกติดเป็นบุตรบุญธรรม (ใบ 101): ผู้รับต้องแก่กว่าเด็กอย่างน้อยเท่านี้ (เกณฑ์เดียวกับใบ 99)
export const ADOPT_GAP = 15;

// ความผูกพันรายคน 0–100 (B36a2): ปีที่ไม่ได้ดูแลลดเอง 1 แต่การลดเองไม่พาต่ำกว่า floor — ผลร้ายจากเนื้อหาพาต่ำกว่าได้
export const BOND_START = { parent: 70, partner: 70, spouse: 70, child: 75, grandchild: 60, pet: 65, herd: 50, peer: 50, courter: 50, sibling: 60, stepchild: 50, disciple: 50 };
export const BOND_FLOOR = 38;
export const BOND_LEVELS = [[80, 'ผูกพัน'], [60, 'สนิท'], [40, 'คุ้นเคย'], [20, 'เฉย ๆ'], [0, 'ห่างเหิน']];
// การ์ดหมวด family ที่ตัวเลือกให้ความสัมพันธ์บวก = ดูแลคนในบ้านปีนั้น · bond ขึ้นเท่านี้ต่อระดับความสัมพันธ์ (1–3)
const BOND_CARE_PER_REL = 2;
// ญาติช่วยตอนเจอผลร้าย: คนที่ผูกพันตั้งแต่ from ขึ้นไป มีโอกาส (bond − base) / span ช่วยให้เสียหายเหลือ scale
export const KIN_AID = { from: 60, base: 50, span: 120, scale: 0.5, roles: ['spouse', 'child', 'grandchild'] };
// แก่แล้วไม่เหลือคนในบ้านที่ยังอยู่ (คู่ ลูก หลาน สัตว์คู่ใจ) = เสียความสุข/สุขภาพต่อปี · ไม่ดึงเลขสุ่ม — ค่าตั้งของเกม (B167)
export const KIN_LONELY = { from: 65, happiness: 2, health: 0.3 };
// ลูกอยู่ไกล (m.far): ยังเป็นคนในบ้านทุกเรื่อง ต่างจาก left ที่หลุดจากธง has_kids การ์ดเรียกชื่อ ญาติช่วย และความเหงา
// ความผูกพันลดเพิ่มปีละเท่านี้ แม้ปีนั้นได้ดูแล · ไม่ทะลุ BOND_FLOOR
export const KIN_FAR = { decay: 2 };
// ลูกหลังหย่าที่อยู่กับอีกฝ่าย (ใบ 92 ข้อ 154): ผูกพันกับเราจางเพิ่มปีละเท่านี้ · ไม่ทะลุ BOND_FLOOR · ยังเป็นทายาท
export const KIN_CUSTODY = { decay: 2, minorUntil: 18 };
// หย่าแบ่งสินสมรส (ใบ 92 ข้อ 153 · AI ตัดสิน "แบ่งครึ่ง"): ส่วนสมรส = เงินที่งอกจากปีเริ่มอยู่ด้วยกัน (trail) ถึงวันหย่า · เสียสัดส่วนนี้ของส่วนนั้น
export const DIVORCE_SPLIT = 0.5;
// ลูกไม่ใช่ลูก (ใบ 95 ข้อ 149 166): ผู้เล่นชายเท่านั้น · ลูกที่เกิดช่วงคู่นอกใจ (ปีเกิด − ปีที่จด spouse_cheated อยู่ใน [-before, after]) มีโอกาส p ที่ไม่ใช่ลูกทางสายเลือดของเรา
// ทอยจาก seed+id ไม่ดึง kinRng · paternity: 'kept' ยังเป็นลูกเรา (ผูกพันขึ้น keepBond) · 'cut' ตัดขาด (ผูกพันตกเหลือ cutTo) · ทั้งสองทางทายาทเท่าเดิม ต่างแค่ไม่ได้ประวัติโรคกรรมพันธุ์ฝั่งเรา
export const NOT_MINE = { p: 0.3, before: 1, after: 2, keepBond: 4, cutTo: 15 };
// เราดูแลพ่อแม่แบบไหน (B167) — ตัวเลือกการ์ดดูแลพ่อแม่ติด filial · จดเฉพาะชีวิตนี้ ไม่ส่งต่อรุ่น
// way = วิธีครั้งล่าสุด (การ์ดชราให้ลูกทำแบบเดียวกัน) · score = บุญดูแลพ่อแม่ − บาปทำร้ายผู้ใหญ่ ตามระดับของตัวเลือก
// ถึงอายุ at ลูกที่ยังอยู่ได้ bond ± step × score (ไม่เกิน cap) — ลูกที่เห็นเราดูแลพ่อแม่ผูกพันกับเรามากขึ้น · kinAid ทำงานต่อเอง
export const FILIAL_WAYS = ['self', 'share', 'hire', 'home', 'away'];
export const FILIAL = { at: 60, step: 3, cap: 5 };
// ทางเรียนที่พ่อแม่เลือกให้ลูก (ใบ 379): p1 จบประถม · p2 จบ ม.ต้น · p3 หลัง ม.ปลาย · ค่าที่ลงได้ในแต่ละขั้น · ตัวเลขผลต่อทายาทอยู่ content/rules/kidpath.yaml
export const KID_PATH = { p1: ['near', 'far', 'help'], p2: ['general', 'voc', 'work'], p3: ['uni', 'work', 'hvoc'] };
// ทางเรียนที่พ่อแม่เลือกเป็นบรรทัดเดียวบนแผงครอบครัว (เรียงตามขั้น) · ไม่มีทาง = null
export const kidPathText = (kp, path) => Object.keys(KID_PATH).filter((s) => path?.[s]).map((s) => kp.names[s][path[s]]).join(' → ') || null;
// ค่าเริ่มของทายาทจากทางเรียนที่พ่อแม่เลือก (เฉพาะขั้นที่ตารางมีตัวเลข) · ไม่มีทาง = {}
export function kidPathBonus(kp, path) {
  const out = {};
  for (const [step, pick] of Object.entries(path ?? {})) for (const [k, v] of Object.entries(kp?.heir_bonus?.[step]?.[pick] ?? {})) out[k] = (out[k] ?? 0) + v;
  return out;
}

// สัตว์ (B44) — ค่าตั้งของเกม · อายุขัยตามชนิดโดยประมาณ · เงินต่อปีเป็นสัดส่วนของเงินเก็บรายปีของชีวิตนั้น
// (บาทคงที่บีบส่วนต่างทรัพย์ของชั้นล่างที่ห่างกันน้อยจนลำดับพลิกในด่าน finance)
// pet = สัตว์คู่ใจ ทีละ 1 ตัว มีชื่อ ชนิดต่างกันให้ค่าสถานะต่างกัน (gives ต่อปี) · cost = ค่าข้าว ยา วัคซีนพื้นฐาน
export const PET_KINDS = {
  หมา: { life: [10, 15], cost: 0.06, gives: { health: 0.2, relations: 0.3 }, names: ['ดำ', 'ด่าง', 'ขาว', 'บุญมี', 'ตูบ', 'โต้ง', 'มะลิ', 'ถุงทอง', 'แดง', 'ปุยฝ้าย'] },
  แมว: { life: [12, 18], cost: 0.05, gives: { happiness: 1.5 }, names: ['ส้ม', 'มอม', 'ขาวมณี', 'ลายเสือ', 'ทองคำ', 'เหมียว', 'สีสวาด', 'ข้าวตัง'] },
  นกขุนทอง: { life: [10, 20], cost: 0.02, gives: { knowledge: 0.5, happiness: 0.5 }, names: ['แก้ว', 'ขุนทอง', 'เจ๊ก', 'ดำดี', 'สาลี'] },
  หมาพันธุ์: { life: [10, 14], cost: 0.25, gives: { health: 0.1, network: 0.3, happiness: 0.5 }, names: ['ลัคกี้', 'โมจิ', 'บราวนี่', 'ช็อกโก้', 'คุกกี้', 'ลาเต้'] },
  แมวพันธุ์: { life: [12, 16], cost: 0.2, gives: { happiness: 1.5, network: 0.2 }, names: ['มิลค์', 'ไข่มุก', 'ซูชิ', 'ลูน่า', 'โอปอ'] },
};
// herd = ฝูงที่เป็นทรัพย์สิน/อาชีพ (ไข่ นม แรงไถ ขายลูก) นับเป็นหน่วยเดียว ไม่มีชื่อ ไม่ให้ค่าสถานะแบบคู่ใจ · net = เงินสุทธิต่อปีหลังค่าอาหาร
export const HERD_KINDS = {
  ไก่: { life: [5, 10], net: 0.04 },
  วัว: { life: [12, 20], net: 0.1 },
  ควาย: { life: [15, 25], net: 0.06 },
  ปลา: { life: [3, 8], net: 0.015 },
};
// ความสุขที่เสียไปตอนคู่ใจตายตามอายุขัย (ตายจากการ์ดป่วย/หาย การ์ดใบนั้นหักเอง)
export const PET_GRIEF = 6;
// ผลรายปีของคู่ใจคูณตามความผูกพัน: 1 + (bond − mid) / per ตัดช่วง min–max · ค่าเลี้ยงไม่คูณ
// mid = มัธยฐานความผูกพันรายปีของคู่ใจจากการจำลอง — ค่าสถานะรวมจากคู่ใจจึงแทบไม่ขยับ · การ์ดดูแลสัตว์เปลี่ยนต้องวัดใหม่
export const PET_BOND = { mid: 62, per: 10, min: 0.5, max: 1.5 };
// ติดบ้านตอนเกิด: บ้านฐานะดี (ชั้น ≥ richFrom) · บ้านในเมือง (ภาค city) · บ้านนอก — [โอกาส, ชนิด] คู่ใจกับฝูงสุ่มแยกกัน ได้ทั้งคู่ก็ได้
export const PET_AT_BIRTH = {
  richFrom: 7,
  city: 'กรุงเทพฯ และปริมณฑล',
  rich: { pet: [0.4, ['หมาพันธุ์', 'แมวพันธุ์']], herd: [0, []] },
  town: { pet: [0.3, ['แมว', 'หมา', 'นกขุนทอง']], herd: [0.1, ['ปลา']] },
  rural: { pet: [0.35, ['หมา', 'แมว', 'นกขุนทอง']], herd: [0.4, ['ไก่', 'วัว', 'ควาย']] },
};
// การ์ดเรียกสัตว์แบบคนเลี้ยงเรียก (เจ้าดำ) · มรณบัตรบอกชนิดด้วย (หมาชื่อดำ) · ฝูงเรียกตามชนิด
export const petCall = (m) => (m.role === 'herd' ? `ฝูง${m.kind}` : m.name ? `เจ้า${m.name}` : `${m.kind}ที่เลี้ยงไว้`);
const petLabel = (m) => (m.role === 'herd' ? `ฝูง${m.kind}` : m.name ? `${m.kind}ชื่อ${m.name}` : m.kind);
const petName = (st, kind, id) => {
  const names = PET_KINDS[kind]?.names;
  return names ? names[makeRng(mixSeed(st.seed, 0x9e7 + id)).int(0, names.length - 1)] : null;
};
const ANIMAL = ['pet', 'herd'];

export const bondLabel = (b) => BOND_LEVELS.find(([min]) => b >= min)[1];
const bondClamp = (b) => Math.max(0, Math.min(100, b));

const kinOtherSex = (sex) => (sex === 'ชาย' ? 'หญิง' : 'ชาย');
// อัตลักษณ์: ค่าเดียวที่เปิด (เจ้าของเคาะ decisions 423) · ได้จากการ์ดวัยรุ่นที่ผู้เล่นเลือก · ไม่มีช่อง = ตามเพศกำเนิด (ชีวิตเดิม/เซฟเก่าเท่าเดิม)
// birth = เพศกำเนิดที่ตั้งค่านี้ได้ (lint ตรวจ when.sex ของการ์ดที่ตั้ง) · partner = เพศของคู่ · ตารางชีพยังตามเพศกำเนิด
export const BIRTH_IDENTITY = 'ตามเพศกำเนิด';
export const IDENTITY = { หญิงข้ามเพศ: { birth: ['ชาย'], partner: 'ชาย', speech: 'หญิง' } };
export const IDENTITIES = [BIRTH_IDENTITY, ...Object.keys(IDENTITY)];
export const identityOf = (st) => st.identity ?? BIRTH_IDENTITY;
// เพศที่ตัวละครใช้พูดถึงตัวเอง (คำลงท้าย · สรรพนาม) — อัตลักษณ์ทับเพศกำเนิด
export const speechSex = (st) => IDENTITY[st.identity]?.speech ?? st.sex;
// ไม่ดึงเลขสุ่ม — ชีวิตที่ไม่มีอัตลักษณ์ได้คู่ต่างเพศกำเนิดเหมือนเดิมทุกหลัก
const partnerSex = (st) => IDENTITY[st.identity]?.partner ?? kinOtherSex(st.sex);
const kinInRange = (v, r) => !r || (v >= r[0] && v <= r[1]);
const kinYearOf = (st) => st.birthYear + st.age;
export const memberAge = (st, m, year = kinYearOf(st)) => (m.alive ? year - m.born : m.diedAge);

export function newKin(seed) {
  return { kin: [], kinRng: makeRng(seed ^ 0x510e527f), kinSeq: 0, kinCared: false, kinFocus: {}, kinLoss: [] };
}

// ชื่อทุกคนในบ้าน (รวมรุ่นก่อนในผังตระกูล) — ชื่อใหม่เลี่ยงชุดนี้
// เพื่อนรุ่นไม่อยู่ในชุด: ส่งเป็น clash ของ pickName แทน
const kinTakenNames = (st) => [st.name, ...st.parents.map((p) => p.name), ...st.kin.filter((m) => !m.cohort).flatMap((m) => [m.name, m.mate]), ...(st.lineage ?? []).map((l) => l.name)].filter(Boolean);

// พ่อแม่ที่ยังไม่มีชื่อ (ชีวิตแรก/ทางเกิดใหม่) ได้ชื่อจาก seed ตามยุคปีเกิดของเขา — ไม่ดึงเลขสุ่ม ไม่แตะชื่อผู้เล่น
export function nameParents(st) {
  st.parents.forEach((p, i) => {
    p.name ??= pickName(mixSeed(st.seed, 0x9a01 + i), p.sex, st.birthYear - p.age, st.content.era.names, kinTakenNames(st));
    p.bond ??= BOND_START.parent;
  });
}

// extra: of (หลาน = id ลูกที่เป็นพ่อแม่) · สัตว์เลี้ยง kind (ชนิด) + life [จาก, ถึง] (อายุขัยของชนิด) + name? (เนื้อหาตั้งให้ · ไม่ตั้ง = เรียกตามชนิด)
// แฟน (ใบ 90) เข้ามากลางชีวิตได้โดยไม่ขยับลำดับสุ่ม/ชื่อของคนที่มาทีหลัง: id นับแยก (OWN_ID_BASE+) · ปีเกิด/ทอยตายใช้สุ่มจาก seed+id+ปี ไม่ใช่ kinRng/kinCauseRng · own = ติดตัวไปตลอดแม้แต่งแล้วเปลี่ยนบทเป็นคู่
const OWN_ID_BASE = 10000;
// พี่น้องของทายาท (ใบ tld14): id นับแยกอีกชุด + ผลสุ่มตายจาก seed+id ไม่ใช่ kinRng/kinCauseRng — เลขสุ่มของคนในบ้านจึงเท่ากับชีวิตที่ไม่มีพี่น้อง
const SIB_ID_BASE = 20000;
// ศิษย์ (ใบ tld18): id นับแยกอีกชุด · เพศ อายุ ผลตายสุ่มจาก seed+id ไม่ดึง kinRng · max นับทุกคนที่เคยรับ รวมคนที่ตายแล้ว · age = อายุตอนมาขอ (ค่าตั้งของเกม)
const DISC_ID_BASE = 30000;
export const DISCIPLE = { max: 3, age: [15, 19], salt: 0xd15c };
// การ์ดมาขอเป็นศิษย์: ครูอายุ teacher ปี · ถามซ้ำห่าง ≥ gap ปี · p = โอกาสต่อปีที่เข้าเงื่อนไข (ค่าตั้งของเกม จูนให้ราว 1/3 ของชีวิตที่เข้าเงื่อนไขเห็นการ์ด)
export const DISCIPLE_ASK = { prefix: 'disciple_', teacher: [35, 65], gap: 3, p: 0.03, salt: 0xd15d };
// เพื่อนรุ่น (tld 06): id ชุดแยก + own ⇒ ไม่ดึง kinRng/kinCauseRng · ไม่ตั้ง kinFocus.peer ⇒ คนเป้าของการ์ดอื่นไม่ขยับ
const COHORT_ID_BASE = 40000;
// เพื่อนในวง (tld 12): เก็บเป็น role peer เหมือนกัน · peer = เพื่อนรุ่นคนเดียว · friend = ทุกคนในวงที่ไม่ใช่อริ
const FRIEND_ID_BASE = 70000;
export const FRIEND = { max: 2, gap: 3, salt: 0xf41e };
export const FRIEND_BYE = ['friend_bye_entrust', 'friend_bye_young'];
const ownRoll = (st, m, year, salt) => makeRng(mixSeed(st.seed ^ salt, m.id * 1000 + (year % 1000)));
export function addMember(st, role, extra = {}) {
  const year = kinYearOf(st);
  if (role === 'friend') return addFriend(st, extra);
  // จีบซ้อนได้ไม่เกิน COURT_MAX คน (ใบ 172 ข้อ 307) · คนที่ 3 ไม่เข้า
  if (role === 'courter' && livingOf(st, 'courter').length >= COURT_MAX) return null;
  if (role === 'disciple' && st.kin.filter((m) => m.role === 'disciple').length >= DISCIPLE.max) return null;
  // ลูกติดใช้ id/เลขสุ่มชุด own ด้วย: เข้าบ้านแล้วเลขสุ่มของคนในบ้านคนอื่นไม่ขยับ
  const cohort = role === 'peer' && extra.cohort === true;
  const own = role === 'partner' || role === 'courter' || role === 'sibling' || role === 'stepchild' || role === 'disciple' || cohort;
  const id = cohort ? extra.id ?? COHORT_ID_BASE + 1 : role === 'sibling' ? SIB_ID_BASE + (st.sibSeq = (st.sibSeq ?? 0) + 1) : role === 'disciple' ? DISC_ID_BASE + (st.discSeq = (st.discSeq ?? 0) + 1) : own ? OWN_ID_BASE + (st.ownSeq = (st.ownSeq ?? 0) + 1) : ++st.kinSeq;
  // สัตว์ติดบ้าน/ส่งต่อทายาทส่ง sex born maxAge มาเอง — ไม่ดึง kinRng ลำดับสุ่มของคนในบ้านจึงไม่ขยับ
  const mate = role === 'spouse' || role === 'partner' || role === 'courter';
  const disc = role === 'disciple' ? makeRng(mixSeed(st.seed ^ DISCIPLE.salt, id)) : null;
  const sex = extra.sex ?? (disc ? (disc.next() < 0.5 ? 'ชาย' : 'หญิง') : mate ? partnerSex(st) : (role === 'stepchild' ? makeRng(mixSeed(st.seed ^ 0x57e9, id)) : st.kinRng).next() < 0.5 ? 'ชาย' : 'หญิง');
  const born0 = extra.born ?? (extra.age !== undefined ? year - extra.age : disc ? year - disc.int(...DISCIPLE.age) : mate ? st.birthYear + (own ? makeRng(mixSeed(st.seed ^ 0x7a10, id)) : st.kinRng).int(...KIN_SPOUSE_GAP) : role === 'peer' ? st.birthYear : year);
  // คนจีบต้องถึงเกณฑ์แฟน (≥18) เท่าผู้เล่น (ข้อ 309) · ย้ายปีเกิดหลังสุ่มแล้ว ไม่ดึงเลขเพิ่ม
  // คู่ ≥20 ตอนแต่ง (ข้อ 309 · K4 เจ้าของเคาะ 11-23): ปีเกิดที่สุ่มได้ถูกย้ายให้ไม่น้อยกว่าเกณฑ์ ไม่ดึงเลขสุ่มเพิ่ม · ปีเกิดที่ส่งมาเอง (ทายาท) ไม่แตะ
  // แฟนที่เนื้อหาเพิ่มตรง ๆ (ใบ 355) ถึงเกณฑ์เดียวกับคนจีบ · อายุ/ปีเกิดที่ส่งมาเองไม่แตะ
  const born = role === 'courter' || (role === 'partner' && extra.born === undefined && extra.age === undefined) ? Math.min(born0, year - COURT_MIN.partner) : role === 'spouse' && extra.born === undefined ? Math.min(born0, year - COURT_MIN.spouse) : born0;
  // ชื่อคู่ใจสุ่มจาก seed+id ไม่ดึงเลข · ฝูงไม่มีชื่อ
  const name = role === 'herd' ? null : role === 'sibling' && extra.name ? extra.name : role === 'pet' ? (extra.name ?? petName(st, extra.kind, id)) : pickName(mixSeed(st.seed, 0x4b1d + id), sex, born, st.content.era.names, kinTakenNames(st), cohortOf(st)?.name);
  const m = { id, role, sex, born, alive: true, diedAge: null, name, bond: extra.bond ?? BOND_START[role], ...(own && { own: true }), ...(cohort && { cohort: true }) };
  if (ANIMAL.includes(role)) {
    m.kind = extra.kind;
    m.maxAge = extra.maxAge ?? st.kinRng.int(...extra.life);
  }
  // อายุของเราตอนคู่เข้าบ้าน — ให้แผงบอก "อยู่ด้วยกัน N ปี" ของคู่เก่า · เซฟก่อนมีช่องนี้ไม่มี since
  if (mate) m.since = st.age;
  // คนจีบ (ใบ 172 ขั้น 2): เจอ → จีบ → แฟน เดินด้วยนัดล่วงหน้า (ปีที่ครบกำหนดสุ่มจาก seed+id ไม่ดึง kinRng) · extra.after = [น้อย, มาก] ปีถึงขั้นถัดไป
  if (role === 'courter') { m.stage = 'met'; courtDue(st, m, extra.after); }
  // คนที่ผู้ใหญ่พามา (ใบ 177 ข้อ 998): ใบวันแต่งต้องแต่งกับคนนี้ ไม่ใช่คนจีบคนล่าสุด
  if (extra.arranged) m.arranged = true;
  // พ่อ/แม่แท้ของลูกติด = คู่ที่พาเข้าบ้าน (หย่ากันแล้วเด็กตามคู่คนนั้นไป)
  if (role === 'stepchild') m.by = spouseOf(st)?.id ?? null;
  if (role === 'child') {
    m.order = st.kin.filter((x) => x.role === 'child').length + 1;
    // พ่อ/แม่อีกคน (ใบ 91 ข้อ 149 154 166): id ของคู่ปัจจุบันตอนลูกเกิด · null = ไม่มีคู่ (พ่อ/แม่เลี้ยงเดี่ยว) · ลูกจากเซฟเก่าไม่มีช่อง by = คิดย้อนจากปีเกิด (parentSpouseOf)
    m.by = spouseOf(st)?.id ?? null;
    // ลูกบุญธรรม (ใบ 99): รับมาเลี้ยงตอนอายุเด็ก adoptAge · เป็นลูกในบ้านและทายาทเหมือนลูกทั่วไป · ไม่ผ่านการทอยลูกคนอื่น (ไม่ได้เกิดช่วงคู่นอกใจ)
    if (extra.adopted) {
      m.adopted = true;
      m.adoptAge = extra.age;
    } else if (notMineBorn(st, m)) m.notMine = true;
  }
  if (role === 'grandchild') {
    // หลานจากเนื้อหา (รับหลานมาเลี้ยง) เป็นลูกของลูกที่ยังอยู่ ถ้ามี — ไม่มีลูกเหลือ = ไม่ระบุพ่อแม่
    const kids = st.kin.filter((x) => x.role === 'child' && x.alive);
    m.of = extra.of ?? (kids.length ? kids[st.kinRng.int(0, kids.length - 1)].id : null);
  }
  // วิชาที่ศิษย์เรียนจากเรา (tld 74) — ใส่ช่องเมื่อมีค่าเท่านั้น ศิษย์ทางอาชีพไม่มี
  if (extra.craft) m.craft = extra.craft;
  st.kin.push(m);
  // คนที่เพิ่งเข้าบ้านในการ์ดนี้คือคนที่ข้อความพูดถึง ("ได้ลูกชื่อ {ชื่อลูก}")
  if (st.kinFocus && !cohort) st.kinFocus[role] = id;
  return m;
}

// เพื่อนคนที่สอง (decisions 1143 1165): อายุใกล้กัน เพศไหนก็ได้ · เลขสุ่มชุดของตัวเอง คนในบ้านจึงได้อายุขัยเท่าเดิม
function addFriend(st, extra) {
  if (livingOf(st, 'friend').length >= FRIEND.max) return null;
  const id = FRIEND_ID_BASE + (st.friendSeq = (st.friendSeq ?? 0) + 1);
  const rng = makeRng(mixSeed(st.seed ^ FRIEND.salt, id));
  const sex = extra.sex ?? (rng.next() < 0.5 ? 'ชาย' : 'หญิง');
  const born = extra.born ?? st.birthYear + rng.int(-FRIEND.gap, FRIEND.gap);
  const name = extra.name ?? pickName(mixSeed(st.seed, 0x4b1d + id), sex, born, st.content.era.names, kinTakenNames(st), cohortOf(st)?.name);
  const m = { id, role: 'peer', sex, born, alive: true, diedAge: null, name, bond: extra.bond ?? BOND_START.peer, own: true };
  st.kin.push(m);
  if (st.kinFocus) st.kinFocus.friend = id;
  return m;
}

// เพื่อนรุ่นคนเดียวของชีวิต เกิดปีเดียวกับเรา เพศเดียวกับเรา (decisions tld 503) · เรียกครั้งเดียวตอนเกิด — เซฟเก่าไม่เติมย้อน
export function cohortAtBirth(st) {
  if (st.kin.some((m) => m.cohort)) return null;
  return addMember(st, 'peer', { cohort: true, sex: st.sex, born: st.birthYear });
}
export const cohortOf = (st) => st.kin?.find((m) => m.cohort) ?? null;
// ความสัมพันธ์กับเพื่อนรุ่น: แข่งกัน · เคารพกัน · ห่างกัน — ช่อง tie บนตัวเพื่อนเกิดเมื่อผู้เล่นเลือกครั้งแรก ก่อนนั้นไม่มีช่อง
export const COHORT_TIES = ['rival', 'respect', 'apart'];
// คู่แข่ง (tld 08): ระดับอารมณ์แยกจากความผูกพันและจาก tie เพราะตัวเลือกแข่งกันบนการ์ดเพื่อนรุ่นให้ความผูกพันขึ้น · ช่อง feud เกิดเมื่อเข้าสายเท่านั้น
export const COHORT_FEUDS = ['honor', 'rival', 'enemy'];
export const isEnemy = (m) => m?.feud === 'enemy';
// คนกด "แข่งกัน" แล้วเพื่อนตายก่อนเรื่องเปิด: คนใหม่รับช่องเพื่อนรุ่นต่อ การ์ดเปิดเรื่องชุดเดิมจึงใช้ได้ · ตายหลังอายุนี้ไม่เหลือใบเปิดเรื่องให้แข่ง
const NEW_RIVAL_BEFORE = 60;
export function replaceLostRival(st) {
  const old = cohortOf(st);
  if (!old || old.alive || old.feud || old.tie !== 'rival' || !(old.diedAge < NEW_RIVAL_BEFORE)) return null;
  const m = addMember(st, 'peer', { cohort: true, id: old.id + 1, sex: st.sex, born: st.birthYear });
  m.tie = 'rival';
  delete old.cohort;
  // คนมาใหม่ไม่มีอดีตร่วมให้ใบเพื่อนรุ่นช่วงหลังเล่า · สองใบนั้นออกจากนัดอย่างเดียว ถอนนัดจึงพอ
  st.scheduled = st.scheduled.filter((x) => x.event !== 'cohort_mid' && x.event !== 'cohort_old');
  return m;
}

// เงินของเราตอนคู่เข้าบ้าน (จาก trail รายปี) · ไม่มี since/trail (เซฟเก่า) = ไม่แบ่ง · ฐานติดลบนับ 0 · ไม่งอก = ไม่เสีย
function splitMarital(st, m) {
  if (m.since === undefined || !st.trail) return;
  const at = st.trail.find((p) => p.year === st.birthYear + m.since);
  if (!at) return;
  const grew = st.money - Math.max(0, at.money);
  if (st.money > 0 && grew > 0) st.money -= grew * DIVORCE_SPLIT;
}
// เงื่อนไขการ์ดตามคู่ปัจจุบัน (when.spouse): status = together|apart · bond [lo,hi] · together [lo,hi] ปีที่อยู่ด้วยกัน · apart [lo,hi] ปีที่แยกทางมาแล้ว · wed [lo,hi] ปี พ.ศ. ที่แต่งกับคู่นี้ (birthYear + since)
// คู่ที่หย่าแล้วไม่นับ · เซฟเก่าไม่มี since/leftAge = เงื่อนไขช่วงปีไม่ผ่าน
export function spouseOk(st, w) {
  const m = (st.kin ?? []).findLast((x) => x.role === 'spouse' && x.alive && spouseStatus(x) !== 'divorced');
  if (!m) return false;
  if (w.status && spouseStatus(m) !== w.status) return false;
  if (w.bond && !kinInRange(m.bond ?? BOND_START.spouse, w.bond)) return false;
  if (w.wed && (m.since === undefined || !kinInRange(st.birthYear + m.since, w.wed))) return false;
  if (w.together && (m.left || m.since === undefined || !kinInRange(st.age - m.since, w.together))) return false;
  if (w.apart && (spouseStatus(m) !== 'apart' || m.leftAge === undefined || !kinInRange(st.age - m.leftAge, w.apart))) return false;
  return true;
}

// ลูกที่เกิดช่วงคู่นอกใจและทอยได้ว่าไม่ใช่ลูกเรา (ใบ 95) · เซฟก่อนมีช่องไม่มี notMine = ลูกเราทั้งหมด
function notMineBorn(st, m) {
  const at = st.flagAge?.spouse_cheated;
  if (st.sex !== 'ชาย' || identityOf(st) !== BIRTH_IDENTITY || !st.flags.spouse_cheated || at === undefined || m.by === null) return false;
  const d = st.age - at;
  return d >= -NOT_MINE.before && d <= NOT_MINE.after && makeRng(mixSeed(st.seed ^ 0x95c1, m.id)).next() < NOT_MINE.p;
}
// when.child_not_mine = {age?: [lo, hi]} — ลูกที่ยังอยู่ ไม่ใช่ลูกเรา ยังไม่ได้ตัดสิน (ไม่มี paternity) · การ์ดเรียกลูกคนนั้น (โตสุดก่อน ไม่ดึงเลขสุ่ม)
const childNotMineList = (st, w) => st.kin.filter((m) => m.role === 'child' && m.alive && !m.left && m.notMine && !m.paternity && kinInRange(kinYearOf(st) - m.born, w.age));
export const childNotMineOk = (st, w) => childNotMineList(st, w).length > 0;
export function focusChildNotMine(st, w) {
  const m = childNotMineList(st, w)[0];
  if (m) st.kinFocus.child = m.id;
}

// when.ex_spouse = {within: [lo, hi]} — คู่เก่าที่หย่าแล้วและยังอยู่ · หย่ามาแล้ว lo–hi ปี · เรายังโสด (ไม่มีคู่/แฟนอยู่ในบ้าน) · คืนดีได้ครั้งเดียวต่อชีวิต m.reunited (ใบ 97)
// spouseOk ตัดคู่ที่หย่าทิ้ง จึงมีฟังก์ชันของตัวเอง · การ์ดเรียกคู่เก่าล่าสุด ไม่ดึงเลขสุ่ม
const exSpouseOf = (st, w) => {
  if (st.kin.some((m) => m.reunited !== undefined)) return null;
  if (st.kin.some((m) => (m.role === 'spouse' && m.alive && !isDivorced(m)) || (m.role === 'partner' && m.alive && !m.left))) return null;
  const m = st.kin.findLast((x) => x.role === 'spouse' && x.alive && isDivorced(x));
  return m && m.divorcedAge !== undefined && kinInRange(st.age - m.divorcedAge, w.within) ? m : null;
};
export const exSpouseOk = (st, w) => exSpouseOf(st, w) !== null;
export function focusExSpouse(st, w) {
  const m = exSpouseOf(st, w);
  if (m) st.kinFocus.spouse = m.id;
}

// พักใจหลังหย่า (ใบ 96 ข้อ 163): when.love_free = ไม่ได้หย่าภายใน LOVE_PAUSE ปี · การ์ดหาคู่ทุกใบต้องติด (lint love-free)
export const LOVE_PAUSE = 1;
export const loveFreeOk = (st) => !(st.kin ?? []).some((m) => m.divorcedAge !== undefined && st.age - m.divorcedAge < LOVE_PAUSE);
// คนหย่า/คนม่ายตัดสินจากชีวิตคู่ที่จบล่าสุด — คนเคยม่ายแล้วหย่ารอบหลังคือคนหย่า และกลับกัน · ยังมีคู่ตามกฎหมาย = ไม่ใช่ทั้งสองอย่าง
// คืนค่าอายุเราตอนหย่า (null = ไม่ใช่คนหย่า) · คู่เก่าที่ตายหลังหย่ายังนับว่าหย่า (ข้อ 164)
function divorcedSince(st) {
  let last = null;
  for (const m of st.kin ?? []) {
    if (m.role !== 'spouse') continue;
    if (!isDivorced(m) && m.alive) return null;
    const divorced = isDivorced(m);
    const age = divorced ? (m.divorcedAge ?? m.leftAge) : m.born + m.diedAge - st.birthYear;
    if (!last || age >= last.age) last = { age, divorced };
  }
  return last?.divorced ? last.age : null;
}
// when.divorced = {after, within} — คนหย่าที่ยังโสด (ไม่มีแฟนในบ้าน) หย่ามาแล้ว after–within ปี
export function divorcedOk(st, w) {
  const age = divorcedSince(st);
  return age !== null && !livingOf(st, 'partner').length && kinInRange(st.age - age, [w.after, w.within]);
}

const isRole = (m, role) => (role === 'peer' ? m.role === 'peer' && !!m.cohort : role === 'friend' ? m.role === 'peer' && !isEnemy(m) : m.role === role);
const livingOf = (st, role) => st.kin.filter((m) => isRole(m, role) && m.alive && !m.left);
// สถานะคู่ (ใบ 89 B114 ข้อ 145 164): together อยู่ด้วยกัน · apart แยกทาง (ยังมีคู่ตามกฎหมาย แต่งใหม่ไม่ได้) · divorced หย่า · ม่าย = ตายแล้วและไม่ได้หย่า (derived)
// ไม่มีช่อง = together (เซฟเก่า) · หย่าแล้วไม่นับเป็นคู่ในงานศพ/จดหมาย/ผู้ถูกหยิบเป็นพ่อแม่ทายาท และคู่ที่หย่าแล้วตายไม่ลงบันทึกสูญเสีย
export const spouseStatus = (m) => m.status ?? 'together';
export const isDivorced = (m) => m.role === 'spouse' && m.status === 'divorced';
// พ่อ/แม่อีกคนของลูก (รวมคู่ที่หย่าไปแล้ว — เขายังเป็นพ่อ/แม่) · ลูกที่จด by ใช้ตามนั้น · เซฟเก่าไม่มี by = คู่ที่อยู่ตอนลูกเกิด (since ล่าสุดที่ไม่เกินอายุเราตอนลูกเกิด) ไม่เจอก็คู่ล่าสุด · ไม่มีคู่เลย = null
export function parentSpouseOf(st, child) {
  const rows = (st.kin ?? []).filter((m) => m.role === 'spouse');
  if (child?.by !== undefined) return rows.find((m) => m.id === child.by) ?? null;
  if (!rows.length) return null;
  const at = child.born - st.birthYear;
  return rows.findLast((m) => (m.since ?? 0) <= at) ?? rows.at(-1);
}
// บทแฟน (ใบ 90 ข้อ 146 165): partner = คนมีชื่อในบ้าน ไม่ใช่สถานะของคู่ · เลิกกัน = status ex (ออกจากบ้าน · ชื่อยังอ้างได้) · แต่งกับแฟน = คนเดิมเปลี่ยนบทเป็น spouse
export const isEx = (m) => m.role === 'partner' && m.status === 'ex';
export const exPartnerOf = (st) => (st.kin ?? []).findLast((m) => isEx(m)) ?? null;
// เกณฑ์อายุขั้นความสัมพันธ์ (ข้อ 309): แฟน ≥18 · คู่ ≥20 ทั้งผู้เล่นและอีกฝ่าย · จีบซ้อนพร้อมกัน ≤2 (ข้อ 307)
export const COURT_MIN = { partner: 18, spouse: 20 };
const COURT_MAX = 2;
export const COURT_STAGES = ['met', 'courting'];
const COURT_STEP_YEARS = [1, 2];
// นัดขั้นถัดไปของคนจีบ: สุ่มจำนวนปีจาก seed+id+ปีที่นัด ไม่ใช่ kinRng/rng ชีวิต — ชีวิตที่ไม่มีคนจีบไม่มีอะไรขยับ
function courtDue(st, m, after = COURT_STEP_YEARS) {
  m.due = st.age + ownRoll(st, m, kinYearOf(st), 0xc5ed).int(after[0], after[1]);
}
// เดินขั้นคนจีบปีละครั้ง (เรียกใน ageKin): ครบกำหนด met→courting→แฟน (becomePartner · เข้าบ้านตอนเป็นแฟนตามข้อ 305) · ขอแต่งเป็นของการ์ด/ใบ 173
export function stepCourtship(st) {
  // มีแฟนหรือคู่ตามกฎหมายแล้ว คนจีบหลุด — แต่งผ่านการ์ดอื่นระหว่างจีบ ต้องไม่ได้แฟนซ้อน (แฟน 1 คน)
  if (st.kin.some((m) => m.alive && ((m.role === 'spouse' && !isDivorced(m)) || (m.role === 'partner' && !m.left)))) {
    for (const m of livingOf(st, 'courter')) dropCourter(st, m);
  }
  for (const m of st.kin) {
    if (m.role !== 'courter' || !m.alive || m.left || m.due === undefined || st.age < m.due) continue;
    if (m.stage === 'met') {
      m.stage = 'courting';
      courtDue(st, m);
    } else if (m.stage === 'courting') {
      // ยังไม่ถึงเกณฑ์แฟนทั้งสองฝ่าย = รอปีหน้า
      if (st.age < COURT_MIN.partner || kinYearOf(st) - m.born < COURT_MIN.partner) { m.due = st.age + 1; continue; }
      delete m.stage;
      delete m.due;
      becomePartner(st, m);
    }
  }
}
// รับคนที่มีอยู่แล้วนอกบ้าน (เช่น courter ของใบ 172 · peer) เป็นแฟน: id/ชื่อ/เพศ/ปีเกิดเดิม · เริ่มนับปีคบจากอายุตอนนี้ · ไม่ดึงเลขสุ่ม · คนในบ้านอยู่ในหมวดคู่/แฟนอยู่แล้ว = ไม่ทำอะไร
export function becomePartner(st, m) {
  if (!m || !m.alive || m.role === 'partner' || m.role === 'spouse') return null;
  // เลือกคนเดียวเป็นแฟน คนจีบที่เหลือหลุด (ข้อ 307) · ออกจากรายชื่อคนจีบแต่ชื่อยังอยู่ในบันทึก
  for (const o of livingOf(st, 'courter')) if (o !== m) dropCourter(st, o);
  m.role = 'partner';
  m.since = st.age;
  m.bond = m.bond ?? BOND_START.partner;
  delete m.left;
  delete m.leftAge;
  delete m.status;
  return m;
}
function dropCourter(st, m) {
  m.left = true;
  m.leftAge = st.age;
  m.status = 'dropped';
}
function marryPartner(st, m) {
  m.born = Math.min(m.born, kinYearOf(st) - COURT_MIN.spouse);
  m.dated = { since: m.since, ...(m.endedBy && { endedBy: m.endedBy }), ...(m.filled && { filled: true }) };
  m.role = 'spouse';
  m.since = st.age;
  delete m.status;
  delete m.endedBy;
  delete m.left;
  delete m.leftAge;
  delete m.stage;
  delete m.due;
}
// คู่ปัจจุบัน: อยู่ด้วยกัน > แยกทาง > ม่ายล่าสุด · ไม่รวมคู่ที่หย่า · ไม่มี = null
export function spouseOf(st) {
  const rows = (st.kin ?? []).filter((m) => m.role === 'spouse' && !isDivorced(m));
  return rows.findLast((m) => m.alive && !m.left) ?? rows.findLast((m) => m.alive) ?? rows.at(-1) ?? null;
}
// ลูกที่ยังมีชีวิต นับแบบเดียวกับที่ afterlife.mjs หารมรดก (ย้ายออกไปแล้วยังเป็นทายาท) · ไม่มีระบบครอบครัว = null
export const livingChildren = (st) => (st.kin ? st.kin.filter((m) => m.role === 'child' && m.alive).length : null);

// คนที่การ์ดเรียกชื่อ = คนที่ผลการ์ดไปลง ต้องเป็นคนเดียวกันตลอดใบ (ข้อความ · ตัวเลือก · ผลสุ่ม) — สุ่มจาก kinRng ตอนการ์ดขึ้น
// ทอยเฉพาะบทบาทที่มีคนให้เลือก ≥2 — ชีวิตที่ไม่มีครอบครัว/มีคนเดียวไม่ดึงเลข
export function pickFocus(st) {
  st.kinFocus = {};
  for (const role of ['partner', 'spouse', 'child', 'grandchild', 'pet', 'herd', 'stepchild']) {
    const live = livingOf(st, role);
    if (live.length) st.kinFocus[role] = (live.length > 1 ? live[st.kinRng.int(0, live.length - 1)] : live[0]).id;
  }
  // คนจีบ (ใบ 172): จีบพร้อมกัน ≥2 คน เลือกคนเป้าจาก seed+ปีของเรา ไม่ดึง kinRng — ชีวิตที่ไม่มีคนจีบไม่มีอะไรขยับ
  const courting = livingOf(st, 'courter');
  if (courting.length) st.kinFocus.courter = (courting.length > 1 ? courting[makeRng(mixSeed(st.seed ^ 0xc0e7, st.age)).int(0, courting.length - 1)] : courting[0]).id;
}
// การ์ดที่ระบุขั้นจีบ (when.family courter + stage) ต้องเรียกคนที่อยู่ขั้นนั้น · คนที่ pickFocus สุ่มได้ตรงขั้นอยู่แล้ว = คงไว้ · ไม่ดึงเลขสุ่ม
export function focusCourter(st, conds) {
  const stages = conds.filter((f) => f.role === 'courter' && f.stage !== undefined).flatMap((f) => f.stage);
  // การ์ดของคนที่ผู้ใหญ่พามา: ชื่อ/ผลต้องลงที่คนนั้น
  const arranged = conds.some((f) => f.role === 'courter' && f.arranged);
  const fit = livingOf(st, 'courter').filter((m) => (arranged ? m.arranged : stages.includes(m.stage)));
  if (fit.length && !fit.some((m) => m.id === st.kinFocus.courter)) st.kinFocus.courter = fit[0].id;
}
// การ์ดที่ระบุตัวลูก (when.family child) และเรียกชื่อลูก ต้องเรียกคนที่ตรงเงื่อนไข · คนที่สุ่มได้ตรงอยู่แล้ว = คงไว้ · ไม่ดึงเลขสุ่ม
// ใช้ตัวกรองเดียวกับ familyOk: เงื่อนไขรายคนที่เพิ่มทีหลังจะได้ไม่หลุดจากการเลือกคนเป้า
export function focusChildFit(st, conds) {
  const need = conds.filter((f) => f.role === 'child' && Object.keys(f).some((k) => !['role', 'alive', 'count'].includes(k)) && f.count?.[1] !== 0);
  if (!need.length) return;
  const fit = famPool(st, { role: 'child' }).filter((m) => m.alive && need.every((f) => famFit(m, f)));
  if (fit.length && !fit.some((m) => m.id === st.kinFocus.child)) st.kinFocus.child = fit[0].id;
}
// คนเป้าของการ์ดใบปัจจุบัน (ยังคืนคนเดิมแม้ผลการ์ดใบนี้ทำให้เขาจากไป — การ์ดผลจะได้เรียกชื่อถูกคน) · นอกการ์ด = คนล่าสุดที่ยังอยู่
export function focusOf(st, role) {
  const id = st.kinFocus?.[role];
  // คนเป้าเดิมที่กลายเป็นอริไปแล้วไม่ใช่เพื่อนในวงอีก
  if (role === 'friend') return st.kin.find((m) => m.id === id && isRole(m, role)) ?? livingOf(st, role).at(-1) ?? null;
  return (id !== undefined && st.kin.find((m) => m.id === id)) || livingOf(st, role).at(-1) || null;
}

// cause = สาเหตุที่การ์ดเนื้อหาเล่าเอง (เช่น เมาแล้วขับ = road) ไม่ดึงเลขสุ่ม · ไม่ใส่ = สุ่มตามสัดส่วนของอายุนั้น
function kinDie(st, m, cause) {
  m.diedAge = kinYearOf(st) - m.born;
  m.alive = false;
  if (m.role === 'pet') m.cause = cause ?? petCause(st, m);
  else if (m.role !== 'herd') m.cause = cause ?? kinCause(st.content.era, yearKey(st), m.own ? ownRoll(st, m, kinYearOf(st), 0x7a12) : st.kinCauseRng, m.sex, kinYearOf(st), m.diedAge);
}

// สัตว์คู่ใจ (B110 ชิ้น 3): แก่ · ป่วย · อุบัติเหตุ — ค่าตั้งของเกม (ไม่มีสถิติสาเหตุตายของสัตว์เลี้ยงไทย)
// ทอยจาก seed+id ของตัวนั้น ไม่ดึง kinRng/kinCauseRng ลำดับสุ่มของคนในบ้านจึงไม่ขยับ · ฝูงนับเป็นหน่วยเดียว ไม่มีสาเหตุรายตัว
export const PET_CAUSES = { old: 0.7, sick: 0.2, accident: 0.1 };
function petCause(st, m) {
  let u = makeRng(mixSeed(st.seed, 0xde7d + m.id)).next();
  for (const [k, w] of Object.entries(PET_CAUSES)) if ((u -= w) < 0) return k;
  return 'old';
}

// พ่อ/แม่จากไป: สาเหตุที่รู้อยู่แล้ว (ผู้เล่นรุ่นก่อน/นัดป่วย) หรือสุ่มตามสัดส่วนของอายุนั้น · โรคที่ถ่ายทอดได้จดเป็นประวัติครอบครัว
// ผู้เล่นรุ่นก่อนที่หายไปต่างโลก (gone) ไม่มีศพ จึงไม่มีสาเหตุ
export function parentDied(st, p, year) {
  p.alive = false;
  p.diedAge ??= p.diesAt ?? p.age;
  // อายุของเราตอนพ่อ/แม่จากไป — การ์ดย้อนความทรงจำ (B168) เล่า · diedAge เป็นอายุของพ่อแม่
  p.diedAtYou ??= st.age;
  if (p.gone) return;
  p.cause ??= kinCause(st.content.era, yearKey(st), st.kinCauseRng, p.sex, year, p.diedAge);
  inherit(st, p.cause);
}

// คนที่ op bond กระทบ: parent = พ่อแม่ที่ยังอยู่ทุกคน · all = คนในบ้านที่ยังอยู่ทุกคน (รวมพ่อแม่) · บทบาทอื่น = คนล่าสุดของบทบาท
function bondTargets(st, role) {
  if (role === 'parent') return st.parents.filter((p) => p.alive);
  if (role === 'all') return [...st.parents.filter((p) => p.alive), ...st.kin.filter((m) => KIN_HOUSEHOLD.includes(m.role) && m.alive && !m.left)];
  const m = focusOf(st, role);
  return m?.alive ? [m] : [];
}

export function bondAdd(st, list, d) {
  for (const m of list) {
    const b = m.bond ?? BOND_START[m.role ?? 'parent'];
    // ลดไม่ทะลุ BOND_FLOOR (การ์ดทะเลาะใบ 92) — ด่าน family ถือช่วงพื้น–100 · บวกยังตัดที่ 100
    m.bond = d < 0 ? (b > BOND_FLOOR ? Math.max(BOND_FLOOR, b + d) : b) : bondClamp(b + d);
  }
  // ดูแลเพื่อนรุ่นไม่ใช่ดูแลคนในบ้าน: ความผูกพันในบ้านปีนั้นยังลดตามเดิม
  if (d > 0 && list.some((m) => !m.cohort)) st.kinCared = true;
}

// ส่งวิชาลับ (tld 783): จดที่คนรับ (makeHeir อ่านตอนได้เล่นเป็นคนนั้น) · ลูก/ศิษย์คนอื่นที่ยังอยู่น้อยใจ
function passSecret(st, who) {
  const heirs = st.kin.filter((m) => (m.role === 'child' || m.role === 'disciple') && m.alive && !m.left);
  // เกิดก่อนก่อน · ปีเดียวกันคงลำดับใน st.kin
  const kids = heirs.filter((m) => m.role === 'child').sort((a, b) => a.born - b.born);
  const pick = who === 'disciple' ? focusOf(st, 'disciple') : who === 'eldest' ? kids[0] : kids.at(-1);
  const secret = craftSecret(st, st.content.craft, st.age);
  if (!pick || !secret) return;
  pick.secret = secret;
  bondAdd(st, heirs.filter((m) => m !== pick), st.content.craft.secret.others_bond);
}

// ผลครอบครัวของตัวเลือก/ผลสุ่ม: family = [{add, n?} | {leave: spouse} | {die: role} | {bond: role|all, d}] + ธงเดิมที่ตั้ง
// ธงครอบครัวที่ตั้งโดยไม่มี add ของบทบาทนั้น = มีสมาชิกเพิ่ม 1 คน (เนื้อหาเดิมที่เขียนก่อนมีระบบ)
// care = แต้ม bond ที่คนในบ้านได้จากการ์ดหมวด family ที่ตัวเลือกให้ความสัมพันธ์บวก (ผู้เรียกคิดจากระดับผล)
export function applyFamily(st, c, care = 0) {
  const ops = c.family ?? [];
  for (const op of ops) {
    // คู่ใจทีละ 1 ตัว — เนื้อหากั้นด้วย when อยู่แล้ว ตรงนี้กันเผื่อหลุด (ไม่เพิ่มตัวที่สอง)
    if (op.add === 'pet' && livingOf(st, 'pet').length) continue;
    if (op.add === 'stepchild' && livingOf(st, 'stepchild').length) continue;
    if (op.add === 'friend' && op.from === 'courter') {
      const ex = st.kin.findLast((m) => m.softNo && m.alive);
      addMember(st, 'friend', ex && { sex: ex.sex, born: ex.born, name: ex.name });
      continue;
    }
    // ตัดขาด (decisions 1158): เพื่อนรุ่นกลายเป็นคู่อริ คนที่สองแค่ออกจากวง
    if (op.cut) {
      const m = focusOf(st, op.cut);
      if (m?.cohort && m.alive) m.feud = 'enemy';
      else if (m?.alive) {
        m.left = true;
        m.leftAge = st.age;
      }
    }
    if (op.add) for (let i = 0; i < (op.n ?? 1); i++) addMember(st, op.add, ANIMAL.includes(op.add) ? { kind: op.kind, life: op.life, name: op.name } : op.adopted ? { adopted: true, age: op.age } : { age: op.age, arranged: op.arranged, craft: op.craft === 'any' ? craftTop(st, st.content.craft, st.age) : op.craft });
    if (op.bond) bondAdd(st, bondTargets(st, op.bond), op.d);
    if (op.teach) passSecret(st, op.teach);
    // ทางเรียนของลูกเป้า: ใส่ช่องเมื่อมีค่า · p3 บันทึกเฉพาะลูกอายุในช่วง p3_age (ไม่งั้นทางที่ทายาทไม่มีวันถึง)
    if (op.path) {
      const m = focusOf(st, 'child');
      if (m?.alive && (op.path !== 'p3' || kinInRange(memberAge(st, m), st.content.kidPath.p3_age))) (m.path ??= {})[op.path] = op.pick;
    }
    if (op.tie && cohortOf(st)?.alive) cohortOf(st).tie = op.tie;
    if (op.feud && cohortOf(st)?.alive) cohortOf(st).feud = op.feud;
    if (op.adopt) adoptStepchild(st, focusOf(st, op.adopt));
    // คนจีบหลุด (โดนปฏิเสธ/เราปฏิเสธ): เฉพาะคนเป้าของการ์ด — สั่งซ้ำบนใบเดียวไม่ลามไปอีกคน
    if (op.drop) {
      const m = focusOf(st, op.drop);
      if (m?.alive && !m.left) {
        dropCourter(st, m);
        if (op.soft) m.softNo = true;
      }
    }
    if (op.leave) for (const m of op.leave === 'friend' ? [focusOf(st, 'friend')].filter(Boolean) : livingOf(st, op.leave)) {
      m.left = true;
      m.leftAge = st.age;
    }
    // เลิกกับแฟน: by = us (เราบอกเลิก · ค่าตั้งต้น) | them (เขาบอกเลิก) · แต่งกับแฟน = แฟนคนเดิมเป็นคู่ (id ชื่อเดิม) ไม่มีแฟน = เพิ่มคู่ใหม่
    if (op.breakup) for (const m of livingOf(st, op.breakup)) {
      m.status = 'ex';
      m.left = true;
      m.leftAge = st.age;
      m.endedBy = op.by === 'them' ? 'them' : 'us';
    }
    if (op.marry) {
      const m = op.marry === 'courter' ? livingOf(st, op.marry).find((x) => x.arranged) : livingOf(st, op.marry).at(-1);
      if (m) marryPartner(st, m);
    }
    // แยกทาง: ออกจากบ้านแต่ยังเป็นคู่ (ธง married ไม่หาย) · หย่า: จบความเป็นคู่ + ธง divorced ให้เนื้อหาแต่งใหม่/คืนดีอ่าน
    if (op.separate) for (const m of livingOf(st, op.separate)) {
      m.status = 'apart';
      m.left = true;
      m.leftAge = st.age;
    }
    if (op.divorce) {
      for (const m of st.kin.filter((x) => x.role === op.divorce && x.alive && spouseStatus(x) !== 'divorced')) {
        m.status = 'divorced';
        m.left = true;
        m.leftAge ??= st.age;
        m.divorcedAge = st.age;
        splitMarital(st, m);
        for (const c of livingOf(st, 'stepchild').filter((x) => x.by === m.id)) {
          c.left = true;
          c.leftAge = st.age;
        }
      }
      st.flags.divorced = true;
      st.flagAge.divorced ??= st.age;
    }
    // คืนดีช่วงแยกทาง: กลับเข้าบ้าน สถานะ together · ผูกพันขยับด้วย op bond ในการ์ดเอง
    if (op.reconcile) for (const m of st.kin.filter((x) => x.role === 'spouse' && x.alive && spouseStatus(x) === 'apart')) {
      m.status = 'together';
      m.left = false;
      delete m.leftAge;
      m.reconciledAge = st.age;
    }
    // คืนดีหลังหย่า (ใบ 97): คู่เก่าคนเดิม (id/ชื่อ/ผูกพันที่ค้างไว้) กลับเป็นคู่ · อายุแต่งนับรอบใหม่ · m.reunited กันซ้ำ · ex_bitter ของคู่คนนี้จบลง ไม่งั้นการ์ดแฟนเก่ากลับมา (B166) อ่านเป็นคนอื่น
    if (op.remarry) {
      const m = st.kin.find((x) => x.id === st.kinFocus?.spouse && isDivorced(x) && x.alive) ?? st.kin.findLast((x) => isDivorced(x) && x.alive);
      if (m && !st.kin.some((x) => x.reunited !== undefined || (x.role === 'spouse' && x.alive && !isDivorced(x)))) {
        m.status = 'together';
        m.left = false;
        delete m.leftAge;
        m.since = st.age;
        m.reunited = st.age;
        m.reunitedGap = st.age - (m.divorcedAge ?? st.age);
        delete m.divorcedAge;
        for (const c of st.kin) if (c.role === 'child' && c.by === m.id) delete c.custody;
        delete st.flags.ex_bitter;
      }
    }
    // ลูกเล็กของคู่ที่หย่า: self = เราเลี้ยง · other = อยู่กับอีกฝ่าย (ผูกพันจางเร็วกว่า) · ทั้งสองทางยังเป็นทายาท
    if (op.custody) for (const c of st.kin) {
      if (c.role !== 'child' || !c.alive || memberAge(st, c) >= KIN_CUSTODY.minorUntil) continue;
      if (!isDivorced(parentSpouseOf(st, c) ?? {})) continue;
      c.custody = op.custody;
    }
    // ตัดสินลูกที่ไม่ใช่ลูกเรา (ใบ 95): keep = ยังเป็นลูกเรา · cut = ตัดขาด · จดครั้งเดียวต่อคน
    if (op.paternity) {
      const m = st.kin.find((x) => x.id === st.kinFocus?.child && x.notMine && !x.paternity && x.alive) ?? st.kin.find((x) => x.role === 'child' && x.notMine && !x.paternity && x.alive);
      if (m) {
        m.paternity = op.paternity === 'keep' ? 'kept' : 'cut';
        m.paternityAge = st.age;
        if (op.paternity === 'keep') bondAdd(st, [m], NOT_MINE.keepBond);
        else m.bond = Math.min(m.bond ?? BOND_START.child, NOT_MINE.cutTo);
      }
    }
    if (op.far || op.back) {
      const m = focusOf(st, op.far ?? op.back);
      if (m?.alive) m.far = !!op.far;
    }
    if (op.die === 'parent') {
      const p = st.parents.find((x) => x.alive);
      if (p) {
        p.diedAge = p.age;
        if (op.cause) p.cause = op.cause;
        parentDied(st, p, kinYearOf(st));
      }
    } else if (op.die) {
      const m = focusOf(st, op.die);
      if (m?.alive) kinDie(st, m, op.cause);
    }
  }
  for (const f of c.sets_flags ?? []) {
    const role = KIN_FLAG_ROLE[f];
    if (!role || ops.some((op) => op.add === role)) continue;
    // แต่งงานซ้ำตอนคู่ยังอยู่ = คนเดิม ไม่เพิ่มคู่
    if (role === 'spouse' && !livingOf(st, 'spouse').length && livingOf(st, 'partner').length && !ops.some((op) => op.marry)) {
      marryPartner(st, livingOf(st, 'partner').at(-1));
      continue;
    }
    // ธง married ไม่มีแฟนให้แต่ง = ไม่สร้างคู่ลอย (kinSyncFlags ถอดธงต่อ) · คู่ใหม่ต้องผ่านแฟน (ใบ 174)
    if (role === 'spouse') continue;
    addMember(st, role);
  }
  if (care > 0) bondAdd(st, bondTargets(st, 'all'), care * BOND_CARE_PER_REL);
  kinSyncFlags(st);
}

// ลูกติดกลายเป็นลูก: คนเดิม (id ชื่อ ความผูกพัน) เปลี่ยนบทเป็น child จึงนับมรดก/ทายาท · ธง has_kids ตามจาก kinSyncFlags
function adoptStepchild(st, m) {
  if (m?.role !== 'stepchild' || !m.alive || m.left) return;
  const age = memberAge(st, m);
  if (st.age - age < ADOPT_GAP) return;
  m.order = st.kin.filter((x) => x.role === 'child').length + 1;
  m.role = 'child';
  m.adopted = true;
  m.adoptAge = age;
  st.kinFocus.child = m.id;
}

// ธงเดิมตามสมาชิกจริง: married = มีคู่ที่ยังอยู่ด้วยกัน · has_kids = มีลูกที่ยังอยู่ · raised_grandkids เป็นเรื่องที่เคยทำ ไม่ถอด
// ธง married จากตัวเลือกที่ไม่มีคู่จริงต้องไม่ค้าง รวมอายุที่ได้ธง ไม่งั้นนับเป็นคนเคยแต่ง
function kinSyncFlags(st) {
  for (const [f, role] of [['married', 'spouse'], ['has_kids', 'child']]) {
    if (livingOf(st, role).length || (role === 'spouse' && st.kin.some((m) => m.role === 'spouse' && m.alive && m.status === 'apart'))) {
      st.flags[f] = true;
      st.flagAge[f] ??= st.age;
    } else if (st.kin.some((m) => m.role === role)) delete st.flags[f];
    else if (role === 'spouse') {
      delete st.flags[f];
      delete st.flagAge[f];
    }
  }
}

// เดินหนึ่งปีของสมาชิก: ตายตามตารางชีพของเพศ/ปีนั้น ที่อายุของปีที่เพิ่งผ่าน (ทารกจึงเจออัตราตายขวบปีแรก) · ลูกที่โตแล้วมีหลานได้ · ไม่มีสมาชิก = ไม่ดึงเลขสุ่ม
// ปีที่ไม่ได้ดูแล bond ลด 1 ถึง floor · ความเหงาตอนแก่ — ทั้งสองอย่างไม่ดึงเลขสุ่ม ชีวิตที่ไม่มีครอบครัวจึงเดินเหมือนเดิม
function kinYearlyBond(st) {
  if (!st.kinCared) {
    for (const m of [...st.parents, ...st.kin]) {
      // พี่น้องของทายาท (tld14 ข้อ 3) ไม่ถือ bond: ไม่ลดรายปี เหมือนไม่เข้าความผูกพันของบ้าน
      if (!m.alive || m.left || m.role === 'sibling') continue;
      const b = m.bond ?? BOND_START[m.role ?? 'parent'];
      m.bond = b > BOND_FLOOR ? Math.max(BOND_FLOOR, b - 1) : b;
    }
  }
  st.kinCared = false;
  for (const m of st.kin) if (m.far && m.alive && m.bond > BOND_FLOOR) m.bond = Math.max(BOND_FLOOR, m.bond - KIN_FAR.decay);
  for (const m of st.kin) if (m.custody === 'other' && m.alive && m.bond > BOND_FLOOR) m.bond = Math.max(BOND_FLOOR, m.bond - KIN_CUSTODY.decay);
  if (st.age >= KIN_LONELY.from && (KIN_LONELY.happiness || KIN_LONELY.health) && !st.kin.some((m) => KIN_HOUSEHOLD.includes(m.role) && m.alive && !m.left)) {
    st.happiness = bondClamp(st.happiness - KIN_LONELY.happiness);
    st.health = bondClamp(st.health - KIN_LONELY.health);
  }
}

// คนในบ้านที่จากไปเองตามตารางชีพ/อายุขัย ปีนี้ → st.kinLoss (สัญญาณให้เนื้อหาทำการ์ดสูญเสีย · when.loss) + คืนรายการให้แกนออกการ์ดแจ้งทุกครั้ง
// ตายจาก op die ของเนื้อหาไม่นับ — การ์ดใบนั้นเล่าเองแล้ว · เพื่อนรุ่นไม่นับ (ไม่ใช่คนในบ้าน)
function kinLost(st, m, age, year, out) {
  m.diedAge = age;
  m.alive = false;
  if (!KIN_HOUSEHOLD.includes(m.role) && m.role !== 'herd') return;
  if (isDivorced(m) || isEx(m) || (m.role === 'stepchild' && m.left)) return;
  if (m.role === 'pet') st.happiness = bondClamp(st.happiness - PET_GRIEF);
  const loss = { id: m.id, role: m.role, name: m.name, age, year, ...(m.kind && { kind: m.kind }), ...(m.cause && { cause: m.cause }), ...(m.since !== undefined && { since: m.since }) };
  st.kinLoss.push(loss);
  out.push(loss);
}

// ผลต่อปีของสัตว์ (B44): คู่ใจให้ค่าสถานะตามชนิดคูณความผูกพัน หักค่าเลี้ยง · ฝูงให้เงินสุทธิ · บาทของปีนั้น — ไม่ดึงเลขสุ่ม
function petYear(st, saving) {
  const live = st.kin.filter((m) => ANIMAL.includes(m.role) && m.alive && !m.left);
  if (!live.length) return;
  for (const m of live) {
    if (m.role === 'herd') {
      st.money += (HERD_KINDS[m.kind]?.net ?? 0) * saving;
      continue;
    }
    const k = PET_KINDS[m.kind] ?? {};
    const close = Math.max(PET_BOND.min, Math.min(PET_BOND.max, 1 + ((m.bond ?? BOND_START.pet) - PET_BOND.mid) / PET_BOND.per));
    for (const [stat, v] of Object.entries(k.gives ?? {})) st[stat] = bondClamp(st[stat] + v * close);
    st.money -= (k.cost ?? 0) * saving;
  }
}

// saving = เงินเก็บรายปีของชีวิตนี้ (ผู้เรียกคิดให้) ฐานของเงินสัตว์
export function ageKin(st, year, saving = 0) {
  kinYearlyBond(st);
  filialMirror(st);
  const lost = [];
  if (!st.kin.length) return lost;
  stepCourtship(st);
  petYear(st, saving);
  for (const m of [...st.kin]) {
    if (!m.alive) continue;
    const a = year - m.born - 1;
    // คนจีบ (ใบ 172 ข้อ 305) อยู่นอกบ้านแบบเพื่อนรุ่น: ไม่ทอยตาย ไม่ดึง kinRng/kinCauseRng — ชีวิตที่มีคนจีบกับไม่มีจึงได้ญาติ/ผลตายชุดเดียวกัน
    if (m.role === 'courter') continue;
    if (ANIMAL.includes(m.role)) {
      if (a + 1 >= m.maxAge) {
        if (m.role === 'pet') m.cause = petCause(st, m);
        kinLost(st, m, a + 1, year, lost);
      }
      continue;
    }
    const cause = m.own
      ? kinDeathRoll(st.content.era, yearKey(st), ownRoll(st, m, year, 0x7a12), m, year, a, ownRoll(st, m, year, 0x7a11).next())
      : kinDeathRoll(st.content.era, yearKey(st), st.kinCauseRng, m, year, a, st.kinRng.next());
    if (cause) {
      m.cause = cause;
      kinLost(st, m, a, year, lost);
      continue;
    }
    if (m.role === 'child' && kinInRange(year - m.born, [GRANDKID.from, GRANDKID.to]) && st.kin.filter((g) => g.of === m.id).length < GRANDKID.max && st.kinRng.next() < GRANDKID.chance) {
      addMember(st, 'grandchild', { of: m.id });
    }
  }
  kinSyncFlags(st);
  return lost;
}

// ข้อความการ์ดแจ้งการจากไป (แกนออกเองทุกครั้ง — เนื้อหาต่อยอดด้วย when.loss ได้)
const LOSS_WHO = { partner: 'แฟน', spouse: 'คู่ชีวิต', child: 'ลูก', grandchild: 'หลาน', stepchild: 'ลูกติด' };
const lossParentWord = (l) => (l.sex === 'หญิง' ? 'แม่' : 'พ่อ');
const PET_LOSS_TEXT = {
  old: (who, age) => `${who}หลับไปอย่างสงบตามวัย ด้วยวัย ${age} ปี`,
  sick: (who, age) => `${who}ป่วยหนักแล้วจากไป ด้วยวัย ${age} ปี`,
  accident: (who, age) => `${who}ประสบอุบัติเหตุจากไปกะทันหัน ตอนอายุ ${age} ปี`,
};
export function lossText(l) {
  if (l.role === 'herd') return `ฝูง${l.kind}ที่เลี้ยงไว้ค่อย ๆ หมดไป ไม่ได้เลี้ยงต่อแล้ว`;
  const who = l.role === 'pet' ? (l.name ? `เจ้า${l.name} ${l.kind}ที่เลี้ยงไว้` : `${l.kind}ที่เลี้ยงไว้`) : l.role === 'parent' ? `${lossParentWord(l)}${l.name ?? ''}` : `${LOSS_WHO[l.role]}${l.name}`;
  if (l.role === 'pet' && PET_LOSS_TEXT[l.cause]) return PET_LOSS_TEXT[l.cause](who, l.age);
  return l.age < 1 ? `${who}จากไปตั้งแต่ยังไม่ทันครบขวบ` : `${who}จากไปแล้ว ด้วยวัย ${l.age} ปี`;
}

// พ่อแม่/คนในบ้านที่ถึงปีรู้ว่าป่วยโรคเรื้อรังที่นัดตาย (B110 ชิ้น 2) → คืนการ์ดให้แกนออกแจ้ง · เพื่อนรุ่นไม่แจ้ง (ไม่ใช่คนในบ้าน)
// ill.from = อายุที่รู้ (พ่อ/แม่ที่เป็นผู้เล่นรุ่นก่อนรู้ตามชาติที่เล่นไปแล้ว) · ไม่มี = รู้ปีที่นัด
// left = ปีที่เหลือหลังปีนี้ก่อนถึงนัด (นับแบบ when.illness ของตัวเอง)
const illPeople = (st, year) => [
  ...st.parents.filter((p) => p.alive && p.ill).map((p) => ({ p, role: 'parent', cur: p.age, who: p.sex === 'หญิง' ? 'แม่' : 'พ่อ' })),
  ...(st.kin ?? []).filter((m) => LOSS_WHO[m.role] && m.alive && !m.left && m.ill).map((m) => ({ p: m, role: m.role, cur: year - m.born - 1, who: `${LOSS_WHO[m.role]}${m.name}` })),
];
export function kinIllNews(st, year) {
  const out = [];
  for (const { p, role, cur, who } of illPeople(st, year)) {
    if (p.ill.toldAt !== undefined || (p.ill.from !== undefined && cur < p.ill.from)) continue;
    p.ill.toldAt = cur;
    out.push({ text: KIN_ILL_TEXT[p.ill.cause](who), kinIllness: { role, ...(p.id !== undefined && { id: p.id }), cause: p.ill.cause, left: Math.max(0, p.ill.age - cur - 1) } });
  }
  return out;
}
// เงื่อนไขการ์ดช่วงญาติป่วย (when.kin_illness): มีพ่อแม่/คนในบ้านที่ยังอยู่และรู้แล้วว่าป่วย · roles · causes · left แบบ when.illness
export function kinIllOk(st, w) {
  const year = kinYearOf(st);
  return illPeople(st, year).some(({ p, role, cur }) => p.ill.toldAt !== undefined && (!w.roles || w.roles.includes(role)) && (!w.causes || w.causes.includes(p.ill.cause)) && kinInRange(Math.max(0, p.ill.age - cur - 1), w.left));
}

// เงื่อนไขการ์ดสูญเสีย (when.loss): มีคนในบ้านบทบาทที่ระบุ (ไม่ใส่ = ทุกบทบาท) จากไปเองภายใน within ปีที่ผ่านมา (ไม่ใส่ = ปีนี้)
// after = ต้องผ่านมาอย่างน้อยกี่ปี (B165 ช่วงไว้ทุกข์ — การ์ดรักใหม่ไม่ขึ้นก่อนพ้นช่วง)
export function lossOk(st, w) {
  // B165 เป็นของคนม่าย: คนที่ชีวิตคู่ล่าสุดจบด้วยการหย่ามีการ์ดชุดของตัวเอง (when.divorced)
  if (w.after > 0 && w.roles?.includes('spouse') && divorcedSince(st) !== null) return false;
  const year = kinYearOf(st);
  const match = (st.kinLoss ?? []).filter((l) => !w.roles || w.roles.includes(l.role));
  // after > 0: ช่วงไว้ทุกข์นับจากการสูญเสียล่าสุดเท่านั้น — คู่คนก่อนที่จากไปนานแล้วต้องไม่ปลดล็อกให้ตอนคู่คนใหม่เพิ่งตาย
  const pool = w.after > 0 ? match.slice(-1) : match;
  return pool.some((l) => year - l.year >= (w.after ?? 0) && year - l.year <= (w.within ?? 0));
}
// ชื่อคนที่จากไปล่าสุด ให้การ์ดสูญเสียเรียก ({ชื่อผู้จากไป})
// พ่อแม่ไม่นับ: ผู้เรียกคือการ์ดสัตว์เลี้ยง ถ้าพ่อแม่ตายทีหลังจะเรียกชื่อพ่อแม่แทนสัตว์
export const lastLoss = (st) => (st.kinLoss ?? []).findLast((l) => l.role !== 'parent') ?? null;
// คู่ที่จากไปล่าสุด ({ชื่อคู่เก่า}) — คนที่จากไปล่าสุดอาจเป็นสัตว์หรือลูก การ์ดรักใหม่จึงเรียกคู่ตรง ๆ
export const lastSpouseLoss = (st) => (st.kinLoss ?? []).findLast((l) => l.role === 'spouse') ?? null;
// ปีที่อยู่ด้วยกัน ({ปีคู่เก่า}): อายุตอนแต่ง = flagAge.married (ไม่ถูกลบตอนธงหลุด) · ไม่รู้อายุตอนแต่ง = ไม่บอกเลขปี
export function spouseYears(st) {
  const l = lastSpouseLoss(st);
  const wed = l?.since ?? st.flagAge?.married;
  return l && wed !== undefined ? Math.max(1, l.year - st.birthYear - wed) : null;
}
// ชื่อที่การ์ดสูญเสียเรียก — สัตว์เรียกแบบ petCall
export const lossCall = (l) => (ANIMAL.includes(l.role) ? petCall(l) : l.name);

// ลูกที่การ์ดย้ายไกล/กลับพร้อมหลานพูดถึง: far = อยู่ไกลอยู่ไหม · age = อายุลูก · grandkids = ต้องมีหลานที่ยังอยู่จากลูกคนนี้
const grandkidsOf = (st, m) => st.kin.filter((g) => g.role === 'grandchild' && g.of === m.id && g.alive && !g.left);
const childFarList = (st, w) => {
  const year = kinYearOf(st);
  return st.kin.filter((m) => m.role === 'child' && m.alive && !m.left && !!m.far === w.far && kinInRange(year - m.born, w.age) && (!w.grandkids || grandkidsOf(st, m).length));
};
export const childFarOk = (st, w) => childFarList(st, w).length > 0;
// การ์ด when.child_far ต้องเรียกลูกคนที่ตรงเงื่อนไข ไม่ใช่คนที่ pickFocus สุ่มได้ · เอาคนโตสุด ไม่ดึงเลขสุ่ม
export function focusChildFar(st, w) {
  const m = childFarList(st, w)[0];
  if (!m) return;
  st.kinFocus.child = m.id;
  const g = grandkidsOf(st, m)[0];
  if (g) st.kinFocus.grandchild = g.id;
}
// ชื่อคู่ของลูกอยู่บนตัวลูก ไม่ใช่สมาชิกอีกคน · สุ่มจาก seed+id ครั้งแรกที่ถูกเรียก ไม่ดึง kinRng เซฟเก่าจึงได้ชื่อเอง
export function childMate(st, m) {
  if (!m) return null;
  m.mate ??= pickName(mixSeed(st.seed, 0x3a7e + m.id), kinOtherSex(m.sex), m.born, st.content.era.names, kinTakenNames(st), cohortOf(st)?.name);
  return m.mate;
}
export const childMateWord = (m) => (m?.sex === 'หญิง' ? 'ลูกเขย' : 'ลูกสะใภ้');

// เงื่อนไขครอบครัวของการ์ด (when.family / requires.family): บทบาท · เพศ · ยังอยู่ · ช่วงอายุ · จำนวน
// bond [lo, hi] = ความผูกพันรายคน (kin[].bond) · ไม่ใส่ count = ต้องมีอย่างน้อย 1 คนที่ตรง · คู่ที่หย่าแล้วไม่นับเป็นคู่ครอง
// sex แยกพ่อกับแม่ — ข้อความที่เอ่ย "แม่" ต้องไม่ผ่านเพราะพ่อยังอยู่ (B138)
const famPool = (st, f) => {
  const year = kinYearOf(st);
  return f.role === 'parent'
    ? st.parents.map((p) => ({ alive: p.alive, age: p.age, sex: p.sex, bond: p.bond ?? BOND_START.parent }))
    : (st.kin ?? []).filter((m) => isRole(m, f.role) && (f.softNo ? m.softNo : !m.left)).map((m) => ({ ...(f.dying !== undefined && { dying: diesNextYear(st, m) }), ...(f.role === 'friend' && { second: !m.cohort, opposite: m.sex !== st.sex }), ...(f.kids !== undefined && { kids: cohortAt(st.content.era, st.seed, m, memberAge(st, m, year)).children > 0 }), id: m.id, softNo: m.softNo, alive: m.alive, age: memberAge(st, m, year), sex: m.sex, stage: m.stage, tie: m.tie, feud: m.feud, died: m.diedAge ?? undefined, craft: m.craft, arranged: m.arranged, years: m.since === undefined ? undefined : st.age - m.since, bond: m.bond ?? BOND_START[m.role], path: m.path }));
};
// stage (คนจีบ: met|courting) · years = ปีที่คบ/จีบมา (นับจาก since) — ไม่ใส่ช่อง = ไม่เช็ก · ใส่แล้วสมาชิกที่ไม่มีค่านั้นไม่ผ่าน · path = ทางเรียนที่ลงไว้ ต้องตรงทุกขั้น
const famFit = (m, f) => (f.alive === undefined || m.alive === f.alive) && (f.softNo === undefined || !!m.softNo === f.softNo) && (f.died === undefined || (m.died !== undefined && kinInRange(m.died, f.died))) && (f.sex === undefined || m.sex === f.sex) && kinInRange(m.age, f.age) && (f.stage === undefined || [].concat(f.stage).includes(m.stage)) && (f.tie === undefined || [].concat(f.tie).includes(m.tie)) && (f.feud === undefined || [].concat(f.feud).includes(m.feud ?? 'none')) && (f.taught === undefined || !!m.craft === f.taught) && (f.arranged === undefined || m.arranged === f.arranged) && (f.years === undefined || (m.years !== undefined && kinInRange(m.years, f.years))) && (f.bond === undefined || kinInRange(m.bond, f.bond)) && (f.dying === undefined || m.dying === f.dying) && (f.second === undefined || m.second === f.second) && (f.opposite === undefined || m.opposite === f.opposite) && (f.kids === undefined || m.kids === f.kids) && (f.path === undefined || Object.entries(f.path).every(([step, pick]) => m.path?.[step] === pick)) && (f.path_not === undefined || Object.entries(f.path_not).every(([step, picks]) => ![].concat(picks).includes(m.path?.[step])));
export function familyOk(st, f) {
  const n = famPool(st, f).filter((m) => famFit(m, f)).length;
  return f.count ? kinInRange(n, f.count) : n > 0;
}
// การ์ดที่ใส่ bond ต้องเรียกคนที่ผ่านเกณฑ์ ไม่ใช่คนที่ pickFocus สุ่มได้ · คนที่สุ่มได้ผ่านอยู่แล้ว = คงไว้ · ไม่งั้นเอาคนผูกพันสูงสุด · ไม่ดึงเลขสุ่ม
export function focusBonded(st, conds) {
  for (const f of conds) {
    if (f.bond === undefined || f.role === 'parent') continue;
    const fit = famPool(st, f).filter((m) => famFit(m, f));
    if (fit.length && !fit.some((m) => m.id === st.kinFocus[f.role])) st.kinFocus[f.role] = fit.reduce((a, m) => (m.bond > a.bond ? m : a)).id;
  }
}
// การ์ดที่มี when.family ศิษย์ เรียกคนที่รับมาก่อนสุดซึ่งผ่านทุกเงื่อนไข · ไม่อยู่ใน pickFocus เพราะใบรับศิษย์ต้องให้ bond ลงคนที่เพิ่งเพิ่ม · ไม่ดึงเลขสุ่ม
// who = คนที่นัดการ์ดนี้ไว้ ได้ก่อนถ้ายังผ่านเงื่อนไข
export function focusDisciple(st, conds, who) {
  const need = conds.filter((f) => f.role === 'disciple');
  if (!need.length) return;
  const fit = famPool(st, need[0]).filter((x) => need.every((f) => famFit(x, f)));
  const m = fit.find((x) => x.id === who) ?? fit[0];
  if (m) st.kinFocus.disciple = m.id;
}

// การ์ดที่มี when.family friend เรียกเพื่อนที่ผ่านทุกเงื่อนไข · คนที่นัดใบนี้ไว้ได้ก่อน แล้วคนเป้าเดิม · ไม่ดึงเลขสุ่ม
export function focusFriend(st, conds, who) {
  const need = conds.filter((f) => f.role === 'friend' && f.count?.[1] !== 0);
  if (!need.length) return;
  const fit = need.reduce((list, f) => list.filter((m) => famPool(st, f).some((x) => x.id === m.id && famFit(x, f))), livingOf(st, 'friend'));
  const m = fit.find((x) => x.id === who) ?? fit.find((x) => x.id === st.kinFocus.friend) ?? fit[0];
  if (m) st.kinFocus.friend = m.id;
}

// คนนี้ผ่านเงื่อนไข friend ของการ์ดทุกข้อไหม — นัดบอกลาต้องเลือกใบตามคนที่จะจากไป ไม่ใช่ตามใครก็ได้ในวง
export const friendFits = (st, conds, m) => (conds ?? []).filter((f) => f.role === 'friend').every((f) => famPool(st, f).some((x) => x.id === m.id && famFit(x, f)));

// ทอยของปีหน้าล่วงหน้า (decisions 1166): เพื่อนใช้เลขสุ่มจาก seed+id+ปี จึงอ่านได้โดยไม่ขยับ stream ไหน
// ทอยบนสำเนา เพราะ kinDeathRoll จดนัดโรคลงคนที่ส่งเข้าไป · นับเฉพาะโรคเรื้อรัง การลาข้างเตียงไม่มีกับการตายกะทันหัน
export function diesNextYear(st, m) {
  if (!m.alive || !m.own) return false;
  const year = kinYearOf(st) + 1;
  return CHRONIC.includes(kinDeathRoll(st.content.era, yearKey(st), ownRoll(st, m, year, 0x7a12), { ...m }, year, year - m.born - 1, ownRoll(st, m, year, 0x7a11).next()));
}
// เพื่อนในวงที่จะจากไปปีหน้าและยังไม่ได้นัดบอกลา — คนละครั้งเดียว
export function friendByeDue(st) {
  const due = livingOf(st, 'friend').filter((m) => !m.byeAsked && diesNextYear(st, m));
  for (const m of due) m.byeAsked = true;
  return due;
}

// จดการดูแลพ่อแม่จากตัวเลือก (ผู้เรียกคิด score จากป้ายบุญบาป) · ผลสุ่มของตัวเลือกเดียวกันเติมแค่ score ไม่นับครั้งซ้ำ
export function filialNote(st, way, score, outcome = false) {
  st.filial ??= { way, n: 0, score: 0 };
  st.filial.way = way;
  if (!outcome) st.filial.n += 1;
  st.filial.score += score;
}
// ลูกเลียนแรงที่เราเคยดูแลพ่อแม่ — ครั้งเดียวตอนถึงอายุ at · ไม่ดึงเลขสุ่ม · ไม่ตั้ง kinCared (ไม่ใช่การดูแลปีนี้)
function filialMirror(st) {
  if (st.age !== FILIAL.at || !st.filial?.n) return;
  const d = Math.round(FILIAL.step * Math.max(-FILIAL.cap, Math.min(FILIAL.cap, st.filial.score)));
  if (!d) return;
  for (const m of st.kin) {
    if (m.role !== 'child' || !m.alive || m.left) continue;
    const b = m.bond ?? BOND_START.child;
    // ลดไม่ทะลุ floor แบบเดียวกับปีที่ไม่ได้ดูแล — bondClamp ตัดที่ 0 ทำลูกหลุดช่วงที่ด่าน family บังคับ
    m.bond = d > 0 ? bondClamp(b + d) : b > BOND_FLOOR ? Math.max(BOND_FLOOR, b + d) : b;
  }
}
// เงื่อนไขการ์ดตอนเราแก่ (when.filial): เคยดูแลพ่อแม่ n ครั้ง · วิธีล่าสุดอยู่ใน way
export function filialOk(st, w) {
  const n = st.filial?.n ?? 0;
  return kinInRange(n, w.n ?? [1, Infinity]) && (!w.way || (n > 0 && w.way.includes(st.filial.way)));
}
// ลูกเลียนวิธี: ประโยคที่ลูกบอกเรา ฉายวิธีที่เราเคยใช้กับพ่อแม่ ({ลูกดูแลแบบเรา}) · ไม่บอกตัวเลข
const FILIAL_MIRROR = {
  self: (p) => `"เดี๋ยวลูกลาออกมาอยู่กับ${p}เอง" — ประโยคเดียวกับที่คุณเคยพูดตอนพ่อแม่ของคุณล้ม`,
  share: () => '"พี่น้องแบ่งเวรกันแล้ว คนละวัน" — ตารางแบบเดียวกับที่คุณเคยนั่งแบ่งกับญาติตอนพ่อแม่ของคุณป่วย',
  hire: (p) => `"ลูกจ้างคนมาดูแล${p}ประจำ วันหยุดจะแวะมา" — แบบเดียวกับที่คุณเคยจ้างคนดูแลพ่อแม่ของคุณ`,
  home: (p) => `"ลูกหาบ้านพักคนชราดี ๆ ไว้ให้${p}แล้ว" — แบบเดียวกับที่คุณเคยพาพ่อแม่ของคุณไปส่ง`,
  away: () => '"งานลูกยุ่งมาก จะโอนเงินมาให้ทุกเดือน" — แบบเดียวกับที่คุณเคยทำกับพ่อแม่ของคุณ',
};
export const filialMirrorText = (st) => (FILIAL_MIRROR[st.filial?.way] ?? (() => '"เรื่องนี้ลูกจัดการเอง"'))(speechSex(st) === 'หญิง' ? 'แม่' : 'พ่อ');
// พ่อหรือแม่ที่รู้แล้วว่าป่วย ให้การ์ด when.kin_illness roles parent เรียก ({พ่อแม่ที่ป่วย}) · คนล่าสุดที่แจ้ง
export function illParentWord(st) {
  const p = st.parents.filter((x) => x.alive && x.ill?.toldAt !== undefined).at(-1);
  return p ? (p.sex === 'หญิง' ? 'แม่' : 'พ่อ') : 'พ่อแม่';
}

// ผลร้ายของผลสุ่ม: คนในบ้านที่ผูกพันที่สุดอาจช่วยประคอง → คืนคนนั้น (ผู้เรียกลดความเสียหายตาม KIN_AID.scale) หรือ null
// ทอยด้วย kinRng เฉพาะตอนมีคนเข้าเกณฑ์ — ชีวิตที่ไม่มีครอบครัวไม่ดึงเลขนี้
export function kinAid(st) {
  const able = (st.kin ?? []).filter((m) => KIN_AID.roles.includes(m.role) && m.alive && !m.left && m.bond >= KIN_AID.from);
  if (!able.length) return null;
  const h = able.reduce((a, b) => (b.bond > a.bond ? b : a));
  return st.kinRng.next() < (h.bond - KIN_AID.base) / KIN_AID.span ? h : null;
}

// พี่น้องตามมาในชาติทายาท (ใบ tld14 · เจ้าของเคาะ 11-23): ทางสายเลือดเท่านั้น · ทายาทเป็นลูก = ลูกคนอื่นของผู้ตายที่ยังมีชีวิต (รวมที่ย้ายออก ทุกอายุ) · ทายาทเป็นหลาน = หลานคนอื่นที่ of เดียวกัน
// ลุง/ป้า · คู่ของลูกคนอื่น · หลานของพี่น้อง ไม่ตามมา · เก็บเฉพาะ เพศ/ชื่อ/ปีเกิด/ย้ายออก (ความผูกพันเริ่มใหม่จากมุมทายาท)
const sibKin = (st, blood) => (!blood || !st.kin ? [] : st.kin.filter((m) => m.id !== blood.id && m.alive && (blood.role === 'child' ? m.role === 'child' : m.role === 'grandchild' && m.of === blood.of)));
export const heirSibs = (st, blood) => sibKin(st, blood).map((m) => ({ sex: m.sex, name: m.name, born: m.born, ...(m.left && { left: true }) }));
// ของชิ้นสุดท้าย (tld373): พี่น้องที่รับของ ทายาทเริ่มผูกพันด้วยตามความผูกพันที่ผู้ตายมีกับเขา · [ความผูกพันขั้นต่ำ, ตัวคูณ] จากสูงไปต่ำ
export const GIFT_BOND = [[60, 1.4], [40, 1], [0, 0.6]];
// i = ลำดับเดียวกับ heirSibs
export const giftSibBond = (st, blood, i) => {
  const m = sibKin(st, blood)[i];
  return bondClamp(Math.round(BOND_START.sibling * GIFT_BOND.find(([min]) => (m.bond ?? BOND_START[m.role]) >= min)[1]));
};
// เข้าบ้านทายาทตอนเกิด (ก่อน skipToAge) · ปีเกิดเท่าทายาท = แฝด · ไม่ดึง kinRng (id/ตายแยกสาย)
export function sibsAtBirth(st, heir) {
  for (const s of heir?.sibs ?? []) {
    const m = addMember(st, 'sibling', { sex: s.sex, name: s.name, born: s.born, ...(s.bond !== undefined && { bond: s.bond }) });
    if (s.left) { m.left = true; m.leftAge = Math.max(0, st.age); }
  }
}

// สัตว์ติดบ้านตอนเกิด (B44): ทางในตระกูลได้ตัวที่บ้านเดิมยังเลี้ยงอยู่ (heir.pets) · ที่เหลือสุ่มตามบ้านจาก stream แยก
// ไม่ดึง rng ของโลก/kinRng — ชีวิตที่ไม่ได้สัตว์ไม่มีอะไรเปลี่ยนจากส่วนนี้
export function petsAtBirth(st, heir, clsIndex) {
  if (heir?.pets) {
    // ตัวที่บ้านรับมาหลังทายาทเกิด เข้าบ้านตอนถึงปีของมัน (petArrivals)
    for (const p of heir.pets) if (p.born <= st.birthYear) addMember(st, p.role, p);
    st.petsLater = heir.pets.filter((p) => p.born > st.birthYear);
    return;
  }
  // เกิดในตระกูลเดิมแต่บ้านไม่มีสัตว์เหลือ = ไม่สุ่มเพิ่ม · เกิดที่อื่นสุ่มตามบ้านใหม่
  if (heir?.tier) return;
  const rng = makeRng(st.seed ^ 0x7e7f1a2b);
  const set = clsIndex >= PET_AT_BIRTH.richFrom ? PET_AT_BIRTH.rich : st.region === PET_AT_BIRTH.city ? PET_AT_BIRTH.town : PET_AT_BIRTH.rural;
  for (const role of ANIMAL) {
    const [chance, kinds] = set[role];
    if (rng.next() >= chance) continue;
    const kind = kinds[rng.int(0, kinds.length - 1)];
    const maxAge = rng.int(...(role === 'pet' ? PET_KINDS : HERD_KINDS)[kind].life);
    // ตัวที่อยู่บ้านมาก่อนเราเกิด อายุสุ่มไม่เกินครึ่งอายุขัย
    const born = st.birthYear - rng.int(0, Math.floor(maxAge / 2));
    addMember(st, role, { kind, maxAge, born, sex: rng.next() < 0.5 ? 'ชาย' : 'หญิง' });
  }
}

// สัตว์ที่ส่งต่อมาถึงปีเข้าบ้านแล้ว — คืนรายการให้แกนออกการ์ดแจ้ง · ไม่ดึงเลขสุ่ม
// คู่ใจมีอยู่แล้ว (ได้จากการ์ดระหว่างนั้น) = ตัวที่ส่งต่อไม่เข้าบ้าน
export function petArrivals(st, year) {
  if (!st.petsLater?.length) return [];
  const now = st.petsLater.filter((p) => p.born <= year);
  st.petsLater = st.petsLater.filter((p) => p.born > year);
  return now.filter((p) => p.role !== 'pet' || !livingOf(st, 'pet').length).map((p) => addMember(st, p.role, p));
}
export const petArriveText = (m) => `บ้านเรารับ${petLabel(m)}มาเลี้ยง`;

// ส่งต่อทายาทในตระกูล: ทุกตัวที่ยังอยู่ตอนเราตาย (ยังอยู่ตลอดตั้งแต่เกิดถึงปีนั้น) · ตัวที่เกิดหลังทายาทเข้าบ้านตอนถึงปีของมัน
export function heirPets(st, birthYear, tier) {
  if (!tier || !st.kin) return undefined;
  const pets = st.kin
    .filter((m) => ANIMAL.includes(m.role) && m.alive && !m.left)
    .map(({ role, kind, name, born, maxAge, sex, bond }) => ({ role, kind, name, born, maxAge, sex, bond }));
  return pets.length ? pets : undefined;
}

// คนตายที่ตระกูลโลกซ้อนจำได้ (ผีญาติดึงไปใช้) — เฉพาะคนที่ตายก่อนเรา · พ่อ/แม่ที่เป็นผู้เล่นรุ่นก่อนคือชาติก่อนของเราเอง ไม่ใช่วิญญาณอื่น · ฝูงสัตว์ไม่มีตัวตนรายตัว
// เก็บเลขรุ่นแทนปีตาย: ผีสุ่มเอียงหารุ่นใกล้ ไม่ได้กรองว่าไปเกิดแล้วหรือยัง
export function deadKinOf(st) {
  const gen = st.gen ?? 1;
  const one = (m, role) => ({ name: m.name ?? null, role, bond: m.bond ?? BOND_START[role], cause: m.cause ?? null, gen });
  return [
    ...st.parents.filter((p) => !p.alive && !p.ancestor).map((p) => one(p, 'parent')),
    // เพื่อนไม่ใช่ญาติ: ถ้านับ เขาจะมาเป็นผีญาติของตระกูลรุ่นต่อไป
    ...(st.kin ?? []).filter((m) => !m.alive && m.role !== 'herd' && m.role !== 'peer').map((m) => one(m, m.role)),
  ];
}

// ผีญาติ (ใบ 26): หยิบหนึ่งคนจากรายชื่อคนตายที่ตระกูลจำ (รายชื่อชาติก่อน ๆ + คนตายของชาตินี้ เหมือนที่ปรโลกส่งต่อ)
// เจ้าของเคาะ 11-17: สีหน้าผีอ่านจากสาเหตุตาย + bond ที่เก็บอยู่แล้ว ไม่เพิ่มฟิลด์ deadKin · ตายผิดธรรมชาติหรือ bond ต่ำ = ทวง · ตายธรรมดาและ bond สูง = เตือน/ช่วย
// ถ่วงรุ่นใกล้กับ bond สูง · stream แยกจาก seed ไม่ดึง st.rng ⇒ ชีวิตที่ไม่มีการ์ดผีญาติเดินเท่าเดิม · ไม่ผูกกับจำนวนการ์ดที่ออกแล้ว กันชื่อกับสีหน้าเปลี่ยนกลางการ์ด
// self_harm ไม่ขึ้นจอ (เหมือนป้ายสาเหตุ) · สัตว์ไม่เป็นผีญาติ · คนไม่มีชื่อเรียกไม่ได้
export const KIN_GHOST = { salt: 0x6b1d9e57, haunt: { bond: 50, causes: ['road', 'accident', 'assault', 'training'] }, genDecay: 0.5 };
const ghostWord = (st, e) => {
  if (e.gen === (st.gen ?? 1)) {
    const word = { spouse: 'คู่ชีวิต', child: 'ลูก', grandchild: 'หลาน', peer: 'เพื่อน', disciple: 'ศิษย์' }[e.role];
    return word ?? (st.parents.find((p) => p.name === e.name)?.sex === 'หญิง' ? 'แม่' : 'พ่อ');
  }
  return e.role === 'parent' ? 'บรรพบุรุษ' : e.role === 'spouse' ? 'ญาติผู้ใหญ่' : 'ญาติ';
};
export function pickKinGhost(st) {
  const list = [...(st.deadKin ?? []), ...deadKinOf(st)].filter((e) => e.name && !ANIMAL.includes(e.role) && e.cause !== 'self_harm');
  if (!list.length) return null;
  const gen = st.gen ?? 1;
  const w = list.map((e) => KIN_GHOST.genDecay ** Math.max(0, gen - e.gen) * (0.2 + e.bond / 100));
  let r = makeRng(mixSeed(st.seed ^ KIN_GHOST.salt, gen)).next() * w.reduce((a, b) => a + b, 0);
  const i = Math.max(0, w.findIndex((x) => (r -= x) < 0));
  const e = list[i];
  const mood = KIN_GHOST.haunt.causes.includes(e.cause) || e.bond < KIN_GHOST.haunt.bond ? 'haunt' : 'warn';
  return { name: e.name, role: e.role, gen: e.gen, bond: e.bond, mood, word: ghostWord(st, e) };
}

// มรณบัตร: ชะตาลูกแต่ละคน (ใบ 338) — ลูกที่ยังอยู่ทุกคน ไม่รวมหลาน · อ่านแค่อายุ ลูกบุญธรรม ลูกอยู่ไกล ลูกคนนั้นมีหลาน + ฐานะพ่อแม่ (cls = ดัชนี CLASSES)
// ทอยด้วย mixSeed คีย์ของใบนี้ ไม่ดึง rng ชีวิต · ลูกกองเดียวกันไม่ได้บรรทัดซ้ำ (ไล่หาบรรทัดที่ยังไม่ถูกใช้ต่อจากที่ทอยได้)
export const CHILD_FATE_SALT = 0xc41d;
export function childFates(st, cls) {
  const cf = st.content.childFates;
  const kids = (st.kin ?? []).filter((m) => m.role === 'child' && m.alive);
  if (!cf || !kids.length) return null;
  const year = kinYearOf(st);
  const hasGrand = (m) => st.kin.some((g) => g.role === 'grandchild' && g.alive && g.of === m.id);
  const tier = cls <= cf.tiers.low ? 'low' : cls <= cf.tiers.mid ? 'mid' : 'high';
  const used = new Set();
  return kids.map((m) => {
    const age = memberAge(st, m);
    const band = age <= cf.ages.small ? 'small' : age <= cf.ages.school ? 'school' : hasGrand(m) ? 'wed' : 'grown';
    const list = m.adopted ? cf.adopted[band] : m.far && (band === 'grown' || band === 'wed') ? cf.far : cf.pools[band][tier];
    const ok = list.map((x) => (typeof x === 'string' ? { t: x } : x)).filter((x) => !x.years || (year >= x.years[0] && year <= x.years[1]));
    let i = makeRng(mixSeed(st.seed ^ CHILD_FATE_SALT, m.id)).int(0, ok.length - 1);
    for (let k = 0; k < ok.length && used.has(ok[i].t); k++) i = (i + 1) % ok.length;
    used.add(ok[i].t);
    return { name: m.name, age, text: ok[i].t };
  });
}

// มรณบัตร: ใครรับเลี้ยงสัตว์ต่อ — คู่ชีวิต > ลูก > หลาน ที่ยังอยู่ ไม่มีใคร = เพื่อนบ้าน
export function petsAfter(st) {
  const pets = (st.kin ?? []).filter((m) => ANIMAL.includes(m.role) && m.alive && !m.left);
  if (!pets.length) return null;
  const keeper = ['spouse', 'child', 'grandchild'].map((r) => st.kin.find((m) => m.role === r && m.alive && !m.left)).find(Boolean);
  const who = keeper ? `${LOSS_WHO[keeper.role]}${keeper.name}` : 'เพื่อนบ้าน';
  return `${pets.map(petLabel).join(' กับ')} ได้${who}รับไปเลี้ยงต่อ`;
}

// มรณบัตร: ใครมาส่ง (B164) — ผลย้อนของความสัมพันธ์ทั้งชีวิต เล่าเป็นคำ ไม่โชว์ค่าและไม่มีชื่อใคร (คนที่จากไปห้ามถูกเรียก)
// คนที่ยังอยู่มาจากที่ไกลได้ (นับคนที่ย้ายออกด้วย) · bond ถึงเกณฑ์ = อยู่ช่วยงาน ต่ำกว่า = แวะมาครู่เดียว (พื้น bond แค่ "เฉย ๆ" ไม่ถึงขั้นไม่มา) · แขกที่เหลือแบ่งตามน้ำหนักเดียวกับสูตรแขก
// ใช้ค่าเฉลี่ยวัยทำงาน ไม่ใช่ค่าตอนตาย — ค่าตกตามวัยชรา แต่คนที่เคยรู้จักกันยังมา · อ่าน state ล้วน ไม่ดึงเลขสุ่ม
export const FUNERAL_WHO = { come: 40, adult: 18, roles: ['spouse', 'child', 'grandchild', 'peer', 'friend', 'sibling', 'disciple'] };
// คนที่สองในวงเก็บเป็น role peer เหมือนเพื่อนรุ่น แต่ข้อความเรียกว่าเพื่อนเฉย ๆ
const whoKey = (m) => (m.role === 'peer' && !m.cohort ? 'friend' : m.role);
const WHO_WORD = { spouse: 'คู่ชีวิต', child: 'ลูก', grandchild: 'หลาน', peer: 'เพื่อนรุ่นเดียวกัน', friend: 'เพื่อน', sibling: 'พี่น้อง', disciple: 'ศิษย์' };
const whoList = (by) => {
  const parts = FUNERAL_WHO.roles.filter((r) => by[r]).map((r) => (r === 'spouse' ? WHO_WORD[r] : `${WHO_WORD[r]} ${by[r]} คน`));
  return parts.length > 1 ? `${parts.slice(0, -1).join(' ')} และ${parts.at(-1)}` : parts[0];
};
export function funeralWho(st, guests) {
  const came = {}, away = {};
  let n = 0;
  for (const m of st.kin ?? []) {
    if (!FUNERAL_WHO.roles.includes(m.role) || !m.alive || isDivorced(m) || isEnemy(m)) continue;
    const to = (m.bond ?? BOND_START[m.role]) >= FUNERAL_WHO.come ? came : away;
    to[whoKey(m)] = (to[whoKey(m)] ?? 0) + 1;
    if (to === came) n++;
  }
  const parts = [];
  if (n) parts.push(`${whoList(came)}อยู่ช่วยงานจนเสร็จ`);
  if (Object.keys(away).length) parts.push(`${whoList(away)}แวะมาแค่ครู่เดียว`);
  const rest = n ? 'แขกที่เหลือส่วนใหญ่' : 'แขกส่วนใหญ่';
  if (guests > n) {
    const trail = (st.statTrail ?? []).filter((p) => p.age >= FUNERAL_WHO.adult);
    const avg = (k) => (trail.length ? trail.reduce((t, p) => t + p[k], 0) / trail.length : st[k]);
    parts.push(`${rest}${avg('network') * 3 > avg('relations') * 2 ? 'เป็นคนในวงการที่เคยร่วมงานกันมา' : 'เป็นเพื่อนบ้านและคนที่เคยช่วยเหลือกันมา'}`);
  } else if (n) parts.push('ศาลามีแต่คนในบ้าน');
  const foe = cohortOf(st);
  if (foe?.alive && isEnemy(foe)) parts.push(`เก้าอี้ที่เผื่อไว้ให้${foe.name}ว่างจนเก็บศาลา`);
  return parts.length ? { text: parts.join(' · '), came: n } : null;
}

// ผู้รับจดหมายคำฝาก (afterfall-3): คนเดียว ชี้จาก state ล้วนไม่ดึงเลขสุ่ม · สายเลือดก่อน แล้วคนนอกสายเลือดตามลำดับกลุ่ม
// กลุ่มเดียวกันเอา bond สูงสุด เท่ากัน = id น้อย · LETTER_BOND = ไม่มีเกณฑ์ (เจ้าของเคาะ: ใครยังมีชีวิตก็รับได้) แยกจาก FUNERAL_WHO.come
export const LETTER_TO = [['child', 'grandchild'], ['disciple'], ['peer'], ['spouse']];
export const LETTER_BOND = 0;
export function letterTo(st) {
  for (const roles of LETTER_TO) {
    const ok = (st.kin ?? []).filter((m) => roles.includes(m.role) && m.alive && !isDivorced(m) && !isEnemy(m) && (m.bond ?? BOND_START[m.role]) >= LETTER_BOND);
    if (ok.length) return ok.reduce((a, m) => ((m.bond ?? BOND_START[m.role]) > (a.bond ?? BOND_START[a.role]) || ((m.bond ?? BOND_START[m.role]) === (a.bond ?? BOND_START[a.role]) && m.id < a.id) ? m : a));
  }
  return null;
}
export const letterToText = (m) => (m.name ? `${WHO_WORD[whoKey(m)]} ${m.name}` : WHO_WORD[whoKey(m)]);

// ปีที่อยู่ด้วยกันของคู่ที่จากไป/แยกทาง · ไม่มี since (เซฟเก่า) = ไม่ส่งช่องนี้ จอไม่โชว์ 0 ปี
function spouseSpan(st, m) {
  if (m.since === undefined || (m.alive && !m.left)) return null;
  const end = m.left ? m.leftAge : (st.kinLoss ?? []).findLast((l) => l.id === m.id)?.year - st.birthYear;
  return end === undefined || Number.isNaN(end) ? null : { since: m.since, together: Math.max(1, end - m.since), ...(m.leftAge !== undefined && { leftAge: m.leftAge }) };
}

// คำบอกความต่างของผู้สมัครสืบสกุลแต่ละคน (ใบ 360) · อ่าน state ล้วน — ไม่อ่าน notMine และไม่มีเลข
// ลำดับพี่น้องเทียบปีเกิด ไม่ใช้ order (ลูกบุญธรรมเข้าบ้านทีหลังแต่อาจเป็นคนโต) · ไม่มีช่องคู่ของลูก จึงบอกได้แค่ว่ามีลูกแล้ว
export function heirWords(st, id) {
  const kin = st.kin ?? [];
  const m = kin.find((x) => x.id === id);
  if (!m) return [];
  const words = [bondLabel(m.bond ?? BOND_START[m.role])];
  if (m.role === 'child') {
    const sibs = kin.filter((x) => x.role === 'child').sort((a, b) => a.born - b.born || a.id - b.id);
    const i = sibs.indexOf(m);
    if (sibs.length > 1) words.push(i === 0 ? 'คนโต' : i === sibs.length - 1 ? 'คนเล็ก' : i === 1 ? 'คนรอง' : 'คนกลาง');
  }
  if (m.far) words.push('อยู่ไกล');
  if (kin.some((g) => g.role === 'grandchild' && g.alive && g.of === m.id)) words.push('มีลูกแล้ว');
  return words;
}

// รายชื่อให้แผงครอบครัว (B36c) อ่านอย่างเดียว — ช่องที่ไล่ไว้เท่านั้น ไม่มีค่าบัญชีหรือค่าที่อนุมานกรรมได้
export function familyOf(st) {
  const year = kinYearOf(st);
  const bondOf = (m) => {
    const b = m.bond ?? BOND_START[m.role ?? 'parent'];
    return { bond: b, bondLevel: bondLabel(b) };
  };
  // พ่อแม่ที่ตายก่อนเราเกิด (คู่ของรุ่นก่อนในทางตระกูล) ไม่เคยผ่าน ageParents — อายุตอนตายอยู่ที่ diesAt
  const diedOf = (p) => (p.alive ? null : (p.diedAge ?? p.diesAt ?? null));
  // สาเหตุตาย (B110) ให้ผังตระกูลแสดง — มีเฉพาะคนที่จากไปแล้ว · เซฟก่อนมีสาเหตุไม่มีช่องนี้
  const causeOf = (m) => (!m.alive && m.cause ? { cause: m.cause } : {});
  const natures = st.content.nature?.natures;
  const natureOf = (m) => (m.role === 'peer' && m.alive && natures ? { nature: Object.values(natures)[cohortNature(natures, st.seed, m.id)].name } : {});
  const parents = st.parents.map((p) => ({ role: 'parent', name: p.name ?? null, sex: p.sex, age: p.alive ? p.age : diedOf(p), alive: p.alive, diedAge: diedOf(p), ...causeOf(p), ...bondOf(p) }));
  // คนจีบที่ยังอยู่ (ไม่หลุด) ส่งพร้อม stage ให้จอวาดหัวแยก "กำลังจีบ" นอกคนในบ้าน · ไม่ส่ง bond · แฟนที่ยังคบส่ง together (ปีที่คบ)
  const kin = (st.kin ?? []).filter((m) => m.role !== 'courter' || (m.alive && !m.left)).map((m) => ({ id: m.id, role: m.role, name: m.name, sex: m.sex, age: memberAge(st, m, year), alive: m.alive, diedAge: m.diedAge, ...causeOf(m), ...(m.role !== 'courter' && bondOf(m)), ...natureOf(m), ...(m.role === 'courter' && { stage: m.stage }), ...(m.cohort && { cohort: true }), ...(m.role === 'partner' && !m.left && spouseStatus(m) === 'together' && m.since !== undefined && { together: st.age - m.since }), ...(m.kind && { kind: m.kind }), ...(m.order && { order: m.order }), ...(m.role === 'sibling' && { rank: m.born < st.birthYear ? 'elder' : m.born > st.birthYear ? 'younger' : 'twin' }), ...(m.of !== undefined && { of: m.of }), ...(m.path && { path: kidPathText(st.content.kidPath, m.path) }), ...(m.left && { left: true }), ...((m.role === 'spouse' || m.role === 'partner') && m.status && m.status !== 'together' && { status: m.status }), ...(m.role === 'spouse' && spouseSpan(st, m)), ...(m.role === 'child' && m.by != null && { by: m.by }) }));
  // เราตายแล้วแผงเดียวกันใช้บนการ์ดตายกับปรโลก — ซ่อนทั้งเรื่องและบรรทัดสภาพ
  if (st.dead) return [...parents, ...kin];
  const told = (row, src, key) => {
    const shared = sharedPast(st, src, key);
    const nowText = nowLine(st, src);
    return { ...row, ...(shared.length && { shared }), ...(nowText && { nowText }) };
  };
  const byId = new Map((st.kin ?? []).map((m) => [m.id, m]));
  return [...parents.map((row, i) => told(row, st.parents[i], `p${i}`)), ...kin.map((row) => told(row, byId.get(row.id), row.id))];
}
