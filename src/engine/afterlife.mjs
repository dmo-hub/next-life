// ช่วงระหว่างชาติ (ใบ 05 · 09) + ส่งต่อรุ่นถัดไป — ลำดับตามใบ 09:
// บันทึกการตาย → ส่วนบุญ/อนุโมทนา → เทวทูต 5 → ปรโลกเปิดบัญชีชี้ปลายทาง → ทางเกิด → ภูมิปลายทาง หรือ ผีบรรพบุรุษ → ส่งต่อ 30–70% → รุ่นถัดไป
// ฉากเป็นเนื้อหา (stage ระหว่างชาติ + scene) ผ่านด่าน build ชุดเดียวกับการ์ดชีวิต · ปรโลก/ทางเกิด/ส่งต่อเป็นการ์ดที่แกนสร้าง
// ใช้ stream สุ่มของตัวเอง — ระหว่างชาติไม่กินเลขสุ่มของโลกของชีวิตใด · ชีวิตที่มี heir ดึงเลขสุ่มของโลกตำแหน่งเดียวกับชีวิตแรก (harness/lineage ตรวจ)
import { applyShop, shopOpen, shopRows, buyShopItem, shopValues, SHOP_LEAVE, SHOP_TEXT } from './shop.mjs';
import { makeRng, mixSeed } from './rng.mjs';
import { dlcOpen, dlcEarn, dlcNext, afterlifeHeld } from './dlc.mjs';
import { pickBirthYear, yearKey } from './era.mjs';
import { pickRegion, placeName, nationalIncome, regionRatio, classOdds } from './birth.mjs';
import { newLedger, recordMerit, netLedger, SIN_CATS } from './merit.mjs';
import { goalsMet, titlesOf } from './titles.mjs';
import { heirPets, heirSibs, isDivorced, letterTo, deadKinOf, pickKinGhost, speechSex, spouseOf, parentSpouseOf, kidPathBonus, giftSibBond } from './family.mjs';
import { CHRONIC } from './death.mjs';
import { newLife, causeWords, CLASSES, STAT_KEYS, STAT_LABELS, levelValue, whenOk, poolMultiplier, fill, reckoning, weighted, AFTERLIFE_STAGE, disputes, choiceHints, noteDeed, standingOf, funeralGuests, realAt, netWorth, lifeTreeMain, lifeGatesOpen, overlapOf, overlapStep, overlapLeftIsekai, overlapStageOf, OVERLAP_STAGE_MIN, TABOO, worldDue } from './life.mjs';
import { goneKind, ISEKAI, ISEKAI_SKILLS, SKILL, carryPick, skillsBack, startIsekai, nextIsekaiCard, chooseIsekai, isekaiFocusCard, isekaiFocusPick, isekaiCalled, isekaiMemory, isekaiLineage, isekaiWorldLore, isekaiWorldLegends, lifeEndWord, isGone, isekaiThaiMedic } from './isekai.mjs';
import { itemIds, packItems } from './items.mjs';
import { ladderOf } from './rank.mjs';
import { commHeir } from './community.mjs';
import { warnPick } from './warn.mjs';
import { pastOf } from './past.mjs';
import { secretStat } from './craft.mjs';

// ระดับกรรมที่ปรโลก (−1..1) = บัญชีสุทธิ ÷ ref · ref แยกจากตัวคูณกรรมระหว่างชีวิต (KARMA.ref) เพราะบัญชีทั้งชีวิตสะสมไกลกว่า
// จุดอิ่มของตัวคูณการตายมาก — ใช้ ref เดียวกันแล้วเกือบทุกคนชนเพดาน ภูมิกับฐานะชาติหน้าจะไม่แยกคน
export const VERDICT_REF = 30;
export const verdictLevel = (ledger) => Math.max(-1, Math.min(1, netLedger(ledger) / VERDICT_REF));
// ภูมิปลายทาง (lore-afterlife หัวข้อ 2 ชุดที่เกมออกแบบเอง) · คำตัดสินตัดจาก segmentsOf · upTo ด้านล่างเหลือใช้กับปรโลกย่อหลังโลกสิ้นและการตัดสินในเซฟเก่า
// upTo = ขอบบนของระดับกรรม · เกณฑ์เป็นค่าตั้งของเกม ไม่มีคัมภีร์ให้แปลงเป็นตัวเลข · บุญบาปเสมอ (0) ไปเกิดเป็นมนุษย์
// เทวดาตั้งสูงกว่าฝั่งบาป: เนื้อหามีทางบุญมากกว่าทางบาป บอทสุ่มจึงเอียงบวกเอง (สุทธิมัธยฐาน ~+11) — ขอบ 2/3 ให้เทวดาเหลือราวหนึ่งในสิบ
export const REALMS = [
  { id: 'hell', name: 'นรก', upTo: -0.5 },
  { id: 'peta', name: 'เปรต', upTo: -0.2 },
  { id: 'beast', name: 'ดิรัจฉาน', upTo: -0.01 },
  { id: 'human', name: 'มนุษย์', upTo: 2 / 3 },
  { id: 'deva', name: 'เทวดา', upTo: Infinity },
  // ไม่มี upTo: พรหมตัดจากยอดสุทธิไม่ได้ realmOf จึงไม่คืนค่านี้ (tld 116)
  { id: 'brahma', name: 'พรหม' },
];
export const realmOf = (x) => REALMS.find((r) => x <= r.upTo);
// ฉากที่เนื้อหาเขียนได้ · realm/ancestor/loop แยกตามภูมิได้ด้วย field realm · loop = การ์ดปีละใบในวงปรโลก
export const SCENES = ['transfer', 'devaduta', 'realm', 'ancestor', 'loop'];
export const REALM_SCENES = ['realm', 'ancestor', 'loop'];
// โลกซ้อนทับขั้นนี้ขึ้นไป เกตเป็นเรื่องปกติของทุกภูมิ: การ์ดฉากภูมิมีบรรทัดบอกสภาพโลก · การ์ดที่กั้นด้วยขั้นเล่าเกตเองอยู่แล้วจึงไม่ใส่ซ้ำ
// ส่งเป็น note ไม่ต่อท้าย text เพราะเนื้อฉากเดิมใกล้เพดานความยาว
export const REALM_WORLD_STAGE = 3;
export const REALM_WORLD = {
  hell: 'ข้างบัญชีเล่มใหญ่มีสมุดอีกเล่ม ไว้จดตัวที่หลงมาจากเกต',
  peta: 'ไกลออกไปมีแสงเกตสีฟ้าค้างอยู่ ไม่มีใครหันไปดูแล้ว',
  beast: 'หมาแถวนี้เลิกเห่าเกตกันหมดแล้ว',
  human: 'แว่วเสียงวิทยุข้างนอกอ่านข่าวเกต ต่อด้วยข่าวฝน',
  deva: 'ริมสวรรค์มีเวรเฝ้าเกต ผลัดกันคืนละสององค์',
};
// พรหมโลก (tld 116 · decisions 191 816 817 819): ภาวนาที่ทำตอนมีชีวิตถึงเกณฑ์และบาปยังไม่ถึงภูมิทุกข์ · วงยาว การ์ดละ step ปี
export const BRAHMA = { bhavana: 6, sinUnder: 8, years: 30, step: 3, religions: ['พุทธ', 'อื่น ๆ'] };
// ยอดในบัญชีรวมของที่ยกมาจากชาติก่อน จึงหักออก · คิดครั้งเดียวตอนเริ่มระหว่างชาติ บุญหลังตายจึงไม่เข้า
const lifeBhavana = (st) => (st.ledger.byCat.bhavana ?? 0) - (st.bhavanaIn ?? 0);
// หลังต่างโลกไม่ตัดพรหมอีก: ข้อ 816 นับภาวนาของชาตินั้น และบุญจากต่างโลกไม่นับ
const toBrahma = (af) => !af.from && (af.bhavana ?? 0) >= BRAHMA.bhavana && BRAHMA.religions.includes(af.st.religion) && dlcOpen(af.st, 'afterlife');
// ศาลเกือบตายใบ้ก่อนตาย จึงคิดจากภาวนา ณ ตอนนั้น
export const brahmaBound = (st) => toBrahma({ st, bhavana: lifeBhavana(st) });

// วงปรโลก (03a): หลังฉากภูมิปลายทาง อยู่ในภูมิปีละ 1 การ์ด จนครบปีหรือชีวิตทิพย์หมด แล้วไปการ์ดส่งต่อ
// 4 ค่าบนจอใช้คีย์ค่าสถานะเดิม สเกล 0–100 แบบแถบชีวิต — การ์ดวงเขียน effects ชุดเดียวกับฉากอื่นได้ แต่ผลลงค่าวง ไม่ใช่ค่าเริ่มชาติหน้า
// ปีทิพย์คิดรายช่วงจาก segmentsOf (base/cap ร่วมกัน · div ของวงนี้ใช้กับเซฟเก่า) · ชีวิตทิพย์ลดเองปีละ drain + ผลการ์ด · ปัญญาธรรม/ความผูกพันเริ่มที่ inherit × ความรู้/ความสัมพันธ์ตอนตาย
// ชาติไทยเข้าวงเฉพาะทางเป็นลูก/เกิดใหม่ — คนถูกเรียกตัวและทางต่างโลกไปเล่นชาติต่างโลกแทน · จบชาติต่างโลกแล้วเข้าวงทุกครั้งก่อนเลือกทาง (ใบ 120)
// วงใช้ stream สุ่มของตัวเองและไม่แตะบัญชี/ค่าเริ่มชาติหน้า ⇒ ทายาทเกิดเหมือนก่อนมีวงทุกไบต์
export const LOOP = {
  base: 3,
  div: 2,
  cap: 30,
  drain: 2,
  inherit: 0.5,
  start: { hell: { health: 30, happiness: 10 }, peta: { health: 40, happiness: 25 }, beast: { health: 50, happiness: 40 }, human: { health: 60, happiness: 50 }, deva: { health: 100, happiness: 90 }, brahma: { health: 100 } },
  paths: ['child', 'reborn'],
};
export const LOOP_LABELS = { health: 'ชีวิตทิพย์', happiness: 'สุข/ทุกข์', knowledge: 'ปัญญาธรรม', relations: 'ความผูกพัน' };
export const LOOP_KEYS = Object.keys(LOOP_LABELS);
// ศาลยมต้นวง (tld 112): คำตอบต่อเทวทูตขยับค่าเริ่มวงปีทิพย์ · เฉย (ไม่มี plea) ไม่ขยับ
export const PLEA = { confess: { happiness: 10, knowledge: 10 }, deny: { happiness: -10 } };
// ปุ่มปล่อยวาง (tld 110 · decisions 765) — บอทกดในสัดส่วน rate ปีสุ่มของวง · stream ของตัวเอง ชีวิตที่ไม่กดจึงเท่าเดิม
export const LETGO = { rate: 0.25, seed: 0x1f83d9ab };
export const loopYears = (net) => Math.min(LOOP.cap, LOOP.base + Math.floor(Math.abs(net) / LOOP.div));
// ศาลดู 2 เล่ม (tld 108 · decisions 799 800 815): เล่มไหนถึงเกณฑ์ at ได้ช่วงของเล่มนั้น บาปก่อนบุญ · ปี = base + ส่วนที่เกิน ÷ div รวมไม่เกิน cap
// ภูมิทุกข์ตัดจากบาปส่วนที่เกิน · loopYears กับ REALMS.upTo ยังใช้กับเซฟที่ตัดสินไว้ก่อนมีช่อง segments (decisions 187)
export const BOOKS = { sin: { at: 8, div: 2 }, merit: { at: 25, div: 3 } };
export const SIN_REALMS = [{ id: 'beast', under: 6 }, { id: 'peta', under: 15 }, { id: 'hell', under: Infinity }];
// ขุมนรก (tld203 · decisions 1341-1346): ตัดจากบาปส่วนที่เกินเล่มเดียวกับปีทิพย์ · ขุมที่ 9 = โลกันตร์
// ชื่อขุมเป็นป้ายแยก realm.name ยังเป็น "นรก" — ฉายา fam_no_hell เทียบชื่อภูมิ
export const PITS = { names: ['สัญชีพ', 'กาลสูตต', 'สังฆาฏ', 'โรรุพ', 'มหาโรรุพ', 'ดาป', 'มหาดาป', 'อวีจี', 'โลกันตร์'], from: [15, 18, 21, 24, 27, 30, 33, 36, 40], depth: ['shallow', 'shallow', 'mid', 'mid', 'deep', 'deep', 'deep', 'deep', 'lokantara'] };
export const PIT_DEPTHS = [...new Set(PITS.depth)];
export const LOKANTARA = PITS.names.length;
// ลึกลดช้า · โลกันตร์ไม่ลดและการ์ดใบละหลายปี (สัตว์นรกไม่ตายจนกรรมสิ้น)
export const PIT_DRAIN = { shallow: 2, mid: 1.5, deep: 1, lokantara: 0 };
export const LOKANTARA_STEP = 5;
export const pitFor = (excess) => Math.max(1, PITS.from.filter((x) => excess >= x).length);
export const pitDepth = (pit) => PITS.depth[pit - 1];
export const pitLabel = (pit) => (pit === LOKANTARA ? ` ${PITS.names[pit - 1]}` : ` ขุม${PITS.names[pit - 1]}`);
export function segmentsOf(ledger, brahma = false) {
  if (brahma && ledger.sin < BRAHMA.sinUnder) return [{ book: 'merit', realm: 'brahma', years: BRAHMA.years, step: BRAHMA.step }];
  const out = [];
  let left = LOOP.cap;
  for (const [book, b] of Object.entries(BOOKS)) {
    const excess = ledger[book] - b.at;
    if (excess < 0) continue;
    const realm = book === 'merit' ? 'deva' : SIN_REALMS.find((r) => excess < r.under).id;
    const years = Math.min(left, LOOP.base + Math.floor(excess / b.div));
    const pit = realm === 'hell' ? pitFor(excess) : 0;
    if (years) out.push({ book, realm, years, ...(pit && { pit }), ...(pit === LOKANTARA && { step: LOKANTARA_STEP }) });
    left -= years;
  }
  return out.length ? out : [{ book: null, realm: 'human', years: LOOP.base }];
}
const realmById = (id) => REALMS.find((r) => r.id === id);
// เซฟกลางวงก่อนมีขุมคิดจากบัญชีตอนโหลด · ไม่ให้ตกโลกันตร์กลางวง (ปุ่มปล่อยวางจะหายระหว่างเล่น)
function loopPit(af) {
  const l = af.loop;
  if (l.realm !== 'hell') return 0;
  return l.segs?.[l.at].pit ?? Math.min(LOKANTARA - 1, pitFor(af.st.ledger.sin - BOOKS.sin.at));
}

// ส่งต่อข้ามชาติ (ใบ 09): ฝั่งที่ชี้ปลายทางถูกหักไปส่วนหนึ่งก่อน แล้วสุ่มส่งต่อ min–max ของที่เหลือ
export const CARRY = { spend: 0.5, min: 0.3, max: 0.7 };
// ผลกรรมต่อชาติหน้า "แรงทุกทาง" (ใบ 05 — ห้ามแก้คืน): ฐานะกับค่าเริ่มคิดจากระดับบัญชีที่ปรโลก
// sd = ความกว้างของฐานะเกิดใหม่รอบจุดกลางตามกรรม · childStep = ฐานะลูกเลื่อนได้สูงสุดกี่ระดับจากกรรม
// stat = ค่าเริ่มเลื่อนสูงสุดเมื่อบัญชีสุดขั้ว · bonusCap = เพดานผลรวมจากฉากระหว่างชาติต่อค่า
// kin = ทางเป็นลูกรับความสัมพันธ์/คอนเน็คชั่นของบ้านต่อ (ใบ 05) เป็นสัดส่วนของส่วนต่างจากค่ากลาง 50 ตอนพ่อแม่ตาย เพดาน bonusCap · หลาน/เหลนคูณ KIN_TIERS.kin
export const FATE = { sd: 1.2, childStep: 3, stat: 10, bonusCap: 12, kin: 0.3 };
// ฐานะตอนตายส่งต่อรุ่นถัดไป (B95b · เจ้าของเคาะ 50/50) ทั้งทางเป็นลูกและเกิดใหม่บ้านอื่น — ผสมกับชั้นที่กรรม/สุ่มเดิมให้
// ตายพร้อมหนี้ = ชั้นล่างสุด ⇒ รุ่นถัดไปตกชั้นได้จริง · ไม่ดึงเลขสุ่มเพิ่ม (รุ่นแรกเท่า main)
export const STAND_MIX = 0.5;
const deathStanding = (st) => ((st.estate?.money ?? 0) < 0 ? 0 : standingOf(st));
// ชื่อเสียงตระกูล (B95b · เจ้าของเคาะ 4 ขั้น) — แต้มของรุ่นที่เพิ่งจบ บวกกับครึ่งหนึ่งของขั้นเดิม ปัดครึ่งลง (ปัดขึ้นแล้วขั้น 1 ไม่จางเลย) ⇒ ไม่ทำอะไรต่อสองสามรุ่นก็จางเอง
// office = แต้มตามตำแหน่งสูงสุดที่เคยได้ (ผู้นำท้องถิ่น นายก อบต. ส.ส. หัวหน้าพรรค นายกฯ) · rich = ฐานะตอนตายตั้งแต่ระดับ 8 (index 7) · guests = แขกงานศพที่นับว่างานใหญ่ · network = คอนเน็คชั่นตั้งต้นของทายาทต่อขั้น
export const FAME = { names: ['ไร้ชื่อ', 'มีหน้ามีตา', 'ตระกูลมีบารมีในถิ่น', 'ตระกูลที่รู้จักทั้งจังหวัด'], decay: 0.5, rich: 7, guests: 300, network: 5, office: [0, 1, 2, 2, 3] };
// ชื่อขั้นที่ขึ้นจอ (ใบ 156) · ขั้น 0 ไม่มีคำ · ชาติต่างโลกมี st.fame คนละความหมาย ห้ามส่งเข้ามา
export const fameWord = (s) => (s?.fame > 0 ? FAME.names[s.fame] : null);
// บรรทัดตอนส่งต่อรุ่น · ศิษย์กับคนแปลกหน้าออกจากบ้านไป ชื่อบ้านเดิมไม่ได้ตก จึงไม่พูด (decisions 1325)
export function fameMoveLine(af) {
  const heir = af.heir;
  if (!heir || af.path === 'stranger') return null;
  if (af.path === 'blood' && af.st.kin?.find((m) => m.id === af.blood)?.role === 'disciple') return null;
  const was = af.st.fame ?? 0;
  const now = heir.fame ?? 0;
  if (now === was) return null;
  if (!now) return 'ชื่อบ้านนี้เงียบหายไปจากปากคน';
  return now > was ? `คนเริ่มพูดถึงบ้านนี้ว่า "${FAME.names[now]}"` : `ชื่อบ้านนี้เบาลง เหลือแค่ "${FAME.names[now]}"`;
}
export const famePoints = (st, death) => (FAME.office[st.officeTop ?? -1] ?? 0) - (st.flags?.caught_fraud ? 1 : 0) + (st.flags?.national_champion ? 1 : 0) + (death >= FAME.rich ? 1 : 0) + (funeralGuests(st) >= FAME.guests ? 1 : 0) - (st.bankruptcies > 0 ? 1 : 0) - ((st.estate?.money ?? 0) < 0 ? 1 : 0);
export const nextFame = (st, death) => Math.max(0, Math.min(FAME.names.length - 1, Math.ceil((st.fame ?? 0) * FAME.decay + famePoints(st, death) - 0.5)));
const mixStanding = (death, fate) => clampIdx(Math.round(STAND_MIX * death + (1 - STAND_MIX) * fate));
// มรดก (ใบ 05 · lore-finance-belief): แบ่งตามจำนวนลูก · ภาษีการรับมรดก 5% ส่วนที่เกิน 100 ล้าน ตั้งแต่ปีที่กฎหมายมีผล
// จำนวนลูกเป็นค่าตั้งของเกม — ธง has_kids ไม่ได้บอกว่ากี่คน
// dispute = ส่วนของมรดกที่เสียไปกับการทะเลาะแบ่งกันเองเมื่อไม่มีพินัยกรรม (B25 · ค่าตั้งของเกม)
export const LEGACY = { kids: 2, floorKids: 2, taxFrom: 100e6, tax: 0.05, taxYear: 2559, richUnits: [10, 40], dispute: 0.1 };
// ทางในตระกูล (B18): เกิดเป็นลูก/หลาน/เหลน ยิ่งห่างสายเลือดยิ่งได้ต่อน้อย — ค่าตั้งของเกม
// w = น้ำหนักสุ่มชั้น · carry คูณสัดส่วนส่งต่อบุญบาป (ลูก 1 = กรอบ CARRY เดิม) · kin คูณความสัมพันธ์/คอนเน็คชั่นของบ้าน
// legacy คูณมรดกต่อหัว: หลานได้ส่วนของพ่อแม่ที่แบ่งต่อให้ลูก LEGACY.kids คนอีกทอด เหลนอีกทอด
export const KIN_TIERS = [
  { tier: 1, name: 'ลูก', w: 6, carry: 1, kin: 1, legacy: 1 },
  { tier: 2, name: 'หลาน', w: 3, carry: 0.75, kin: 0.6, legacy: 1 / LEGACY.kids },
  { tier: 3, name: 'เหลน', w: 1, carry: 0.5, kin: 0.3, legacy: 1 / LEGACY.kids ** 2 },
];
export const kinTier = (n) => KIN_TIERS[(n ?? 1) - 1];
// ช่วงห่างรุ่น = อายุแม่ตอนคลอดช่วงเดียวกับ newLife
const GEN_GAP = [18, 40];

const clampIdx = (i) => Math.max(0, Math.min(CLASSES.length - 1, i));
const gauss = (rng) => Math.sqrt(-2 * Math.log(1 - rng.next())) * Math.cos(2 * Math.PI * rng.next());

export function startAfterlife(st) {
  if (!st.dead) throw new Error('ยังไม่ตาย เข้าระหว่างชาติไม่ได้');
  const bhavana = lifeBhavana(st);
  return {
    st,
    ...(bhavana > 0 && { bhavana }),
    rng: makeRng(st.seed ^ 0x1b873593),
    botRng: makeRng(st.seed ^ 0x2545f491),
    // เซฟก่อนมีวงเก็บ steps ชุดเดิม (ไม่มี loop) ⇒ โหลดแล้วเล่นแบบเดิมจนเกิด
    // โลกสิ้น (world-overlap 33): ปรโลกย่อใบเดียวแล้วเกิดเลย
    steps: st.worldEnded ? ['world', 'born'] : ['transfer', 'devaduta', 'verdict', 'path', 'scene', 'loop', 'shop', 'carry'],
    i: 0,
    loop: null,
    queue: [],
    pending: null,
    bonus: {},
    verdict: null,
    path: null,
    heir: null,
    cards: 0,
    // ต่างโลก (B68): ชีวิตที่กำลังเล่น · แถว lineage ของชีวิตต่างโลกที่จบแล้ว · เทพธิดาโผล่เอง/ตายแบบต่างโลก = ได้ของแถม
    isekai: null,
    isekaiLives: [],
    blessed: isekaiCalled(st),
    // ชาติต่างโลกล่าสุดที่จบแล้ว (รอบปรโลกของชาตินั้น) · คำตัดสินของชาติไทย — แถวชาติไทยในผังตระกูลบันทึกภูมิของชาติไทย
    from: null,
    thaiVerdict: null,
  };
}

// ลูกหลานที่ยังอยู่ตอนตาย (B36a) — state ก่อนมีระบบครอบครัว (ไม่มี kin) ใช้ธงเดิม
const livingKin = (st, role) => (st.kin ?? []).filter((m) => m.role === role && m.alive);
const hasKids = (st) => (st.kin ? livingKin(st, 'child').length + livingKin(st, 'grandchild').length > 0 : !!st.flags.has_kids);

// ผู้สืบสายเลือดที่เล่นต่อได้ (B76): ลูก/หลานที่ยังอยู่ อายุจริงปีที่ตายอยู่ในช่วง · หน้าเลือกคนของต่างโลก (isekai ใบ 21) ใช้รายชื่อชุดเดียวกัน
// เรียงตามลำดับในบ้าน (เกิดก่อนก่อน) ไม่ดึงเลขสุ่ม · state ก่อนมีระบบครอบครัว (ไม่มี kin) = ไม่มีรายชื่อ
export const HEIR_AGE = [16, 22];
export function heirCandidates(st) {
  const year = st.birthYear + st.age;
  const pick = (roles, [lo, hi]) => (st.kin ?? [])
    .filter((m) => roles.includes(m.role) && m.alive)
    .map((m) => ({ id: m.id, name: m.name, sex: m.sex, role: m.role, age: year - m.born }))
    .filter((m) => m.age >= lo && m.age <= hi);
  // ศิษย์ (ใบ tld18) ต่อท้ายลูกหลานเสมอ — ลำดับในรายชื่อคือเลขในเซฟ
  return [...pick(['child', 'grandchild'], HEIR_AGE), ...pick(['disciple'], DISCIPLE_HEIR.age)];
}
// ศิษย์เล่นต่อได้ช่วงอายุกว้างกว่าลูกหลาน · legacy = ส่วนของกองมรดกทั้งก้อน (หลังภาษี/ทะเลาะ) ไม่หารตามจำนวนศิษย์ ฝั่งลูกได้เท่าเดิม
export const DISCIPLE_HEIR = { age: [16, 35], legacy: 0.2 };

// ฉากของช่วงที่ 7: เนื้อหาที่ตรงเงื่อนไขของผู้ตาย สุ่มตามน้ำหนัก · ด่าน afterlife-coverage รับประกันว่ามีใบไม่มีเงื่อนไขเสมอ
function pickScene(af, scene, rng = af.rng) {
  // ในวง 2 ช่วง ภูมิของการ์ดคือช่วงที่กำลังอยู่ ไม่ใช่ช่วงแรกบนคำตัดสิน
  const realm = scene === 'loop' ? af.loop.realm : af.verdict?.realm.id;
  let pool = af.st.content.events.filter((e) => e.stage === AFTERLIFE_STAGE && e.scene === scene && (!e.realm || e.realm.includes(realm)) && whenOk(af.st, e.when) && (scene !== 'loop' || acqOk(af.loop, e)));
  // พรหมรับเฉพาะการ์ดที่เขียนให้พรหม: ใบกลางมีสุข/ทุกข์และเสียงคนซึ่งที่นั่นไม่มี
  // ancestor ใช้ใบกลาง: ไม่มีใบของพรหม ฉากนั้นเล่าเรื่องลูกหลานบนโลก ไม่ใช่ชีวิตในภูมิ
  if (realm === 'brahma' && (scene === 'realm' || scene === 'loop')) pool = pool.filter((e) => e.realm?.includes(realm) && !(scene === 'loop' && af.loop.seen?.includes(e.id)));
  if (scene === 'loop') pool = omenPick(af.loop, pool);
  // โลกันตร์รับเฉพาะใบของตัวเอง (ไม่มียมบาลและสังคม) · ขุมอื่นรับใบกลางกับใบของระดับตัวเอง
  if (scene === 'loop') {
    const pit = loopPit(af);
    const depth = pit && pitDepth(pit);
    pool = pool.filter((e) => (depth === 'lokantara' ? e.depth === depth : !e.depth || e.depth === depth));
  }
  if (!pool.length) throw new Error(`ไม่มีฉาก ${scene} ที่ออกได้ (ภูมิ ${realm})`);
  if (scene === 'loop' && (realm === 'hell' || realm === 'deva')) pool = hellPile(af, pool);
  return weighted(rng, pool, pool.map((e) => (e.weight ?? 1) * poolMultiplier(af.st, e.multipliers)));
}

// นิมิตก่อนจุติ (tld114 · decisions 960): ใบ omen ไม่เข้ากองสุ่ม · สวรรค์ 2 ปีท้ายบังคับออกปีละใบ (1 แล้ว 2)
// ชีวิตทิพย์หมดหรือปล่อยวางก่อนถึง = ไม่เห็น (961)
function omenPick(l, all) {
  const due = l.realm === 'deva' ? { 2: 1, 1: 2 }[l.years - l.year] : undefined;
  const omen = due ? all.filter((e) => e.omen === due) : [];
  return omen.length ? omen : all.filter((e) => !e.omen);
}

// กองนรก (tld113) · กองสวรรค์ใช้กันซ้ำร่วม (tld114 · decisions 962 · การ์ดสวรรค์ไม่มี punish): ใบทัณฑ์ออกเฉพาะคนที่แบกบาปหมวดนั้น · ปีแรกเป็นหมวดหนักสุดที่มีใบ (1038) · ไม่ซ้ำจนหมดกอง (1041)
// ใบ again คุมจำนวนรอบด้วย ACQ_MAX อยู่แล้ว จึงไม่นับในกองกันซ้ำ
function hellPile(af, all) {
  const l = af.loop;
  const byCat = af.st.ledger.byCat;
  const pool = all.filter((e) => !e.punish || e.punish.some((c) => byCat[c] > 0));
  if (l.year === 0) {
    const weight = (e) => Math.max(0, ...(e.punish ?? []).map((c) => byCat[c] ?? 0));
    const top = Math.max(0, ...pool.map(weight));
    if (top > 0) return pool.filter((e) => weight(e) === top);
  }
  const seen = (l.seen ??= []);
  if (!pool.some((e) => !e.again && !seen.includes(e.id))) seen.splice(0, seen.length - 1); // เหลือใบล่าสุดไว้ ไม่ให้ออกติดกัน
  return pool.filter((e) => e.again || !seen.includes(e.id));
}

// ผลของฉากระหว่างชาติต่อค่าสถานะ = ค่าเริ่มของชาติหน้า · บุญบาปไม่ขึ้นป้ายเหมือนการ์ดชีวิต
function afterFx(c) {
  const fx = Object.entries(c.effects ?? {}).filter(([k]) => STAT_KEYS.includes(k));
  const out = fx.map(([k, v]) => `ชาติหน้า ${STAT_LABELS[k]}\u00a0${v > 0 ? '↑' : '↓'}`);
  if (c.outcomes?.length) out.push('?');
  return out.join(' · ');
}

function emitAfter(af, card) {
  af.cards++;
  return { stage: AFTERLIFE_STAGE, ...card };
}

function sceneCard(af, ev) {
  af.pending = ev.choices.length ? ev : null;
  const world = ev.scene === 'realm' && !ev.when?.overlap_stage && overlapStageOf(af.st) >= REALM_WORLD_STAGE && REALM_WORLD[af.verdict.realm.id];
  return emitAfter(af, {
    kind: 'scene',
    id: ev.id,
    type: 'B',
    scene: ev.scene,
    title: ev.title ? fill(ev.title, af.st) : null,
    text: fill(ev.text, af.st),
    choices: ev.choices.map((c) => fill(c.text, af.st)),
    ...choiceHints(ev, af.st),
    ...(world && { note: world }),
    fx: ev.choices.map(afterFx),
  });
}

// สกิลที่ชีวิตไทยนี้ลงคลังได้ (06s) จากตาราง content.skillMap — อ่านอย่างเดียว ไม่ดึงเลขสุ่ม
// ตารางว่างไม่คำนวณแหล่งเลย ⇒ เนื้อยังไม่จ่ายก็เดินเท่าเดิม · เรียงตามลำดับ ISEKAI_SKILLS ให้การ์ดเหมือนกันทุกเครื่อง
export function thaiEarn(st) {
  const map = st.content.skillMap;
  if (!map || Object.values(map).every((m) => !Object.keys(m).length)) return [];
  const t = titlesOf(st);
  const src = {
    job: st.occupation ? [st.occupation] : [],
    title: t.titles.map((x) => x.id),
    cause: isGone(st) || !st.cause ? [] : [st.cause],
    goal: goalsMet(st, (st.estate?.money ?? 0) < 0),
    lifeGoal: st.goalsDone ?? [],
  };
  const got = new Set(Object.entries(src).flatMap(([k, ids]) => ids.flatMap((id) => map[k]?.[id] ?? [])));
  return Object.keys(ISEKAI_SKILLS).filter((id) => got.has(id)).map((id) => ({ id, name: ISEKAI_SKILLS[id].name, lv: 1 }));
}

function verdictCard(af) {
  const ledger = af.st.ledger;
  const x = verdictLevel(ledger);
  const segments = segmentsOf(ledger, toBrahma(af));
  const realm = realmById(segments[0].realm);
  const next = segments[1] && realmById(segments[1].realm);
  const total = segments.reduce((n, s) => n + s.years, 0);
  // กำหนดเวลาในภูมิ (ใบ 02: โทษมีกำหนดเวลา) เป็นสีสันของการ์ด — เวลานรกเทียบเวลามนุษย์ไม่ได้ จึงไม่ผูกปีเกิดชาติหน้า
  // รอบที่มีวงต่อ (steps มี loop) กำหนดเท่าปีทิพย์ที่จะเล่นจริง — คำบนการ์ดกับจำนวนปีในวงต้องตรงกัน
  const loops = af.steps.includes('loop') && (af.from || !af.st.flags?.isekai_call) && dlcOpen(af.st, 'afterlife');
  const term = loops ? total : realm.id === 'human' ? 0 : Math.max(1, Math.round(Math.abs(netLedger(ledger)) * 10));
  af.verdict = { x, net: netLedger(ledger), realm, term, segments };
  af.thaiVerdict ??= af.verdict;
  // ชาติไทยตอนปรโลกเปิดยังไม่บอกจำนวนปี (decisions 977 978): คนที่ไม่เข้าวงต้องไม่เห็นตัวเลข · รวมคนถูกเรียกตัว
  const untold = !af.from && af.steps.includes('loop') && dlcOpen(af.st, 'afterlife') && (loops || term > 0);
  // 2 ช่วง = บาปก่อนเสมอ · ชาติไทยยังไม่บอกจำนวนปี (decisions 977)
  const pit = segments[0].pit ? pitLabel(segments[0].pit) : '';
  const both = next && (untold ? `ไปภูมิ${realm.name}${pit}ก่อน แล้วจึงขึ้นภูมิ${next.name}` : loops ? `ไปภูมิ${realm.name}${pit} กำหนด ${segments[0].years} ปีทิพย์ แล้วขึ้นภูมิ${next.name}อีก ${segments[1].years} ปีทิพย์` : `ไปภูมิ${realm.name}${pit}ก่อน แล้วจึงขึ้นภูมิ${next.name}`);
  const where = both || (untold ? (realm.id === 'human' ? 'รอเกิดเป็นมนุษย์' : `ไปภูมิ${realm.name}${pit}`) : loops ? (realm.id === 'human' ? `รอเกิดเป็นมนุษย์อีก ${term} ปีทิพย์` : `ไปภูมิ${realm.name}${pit} กำหนด ${term} ปีทิพย์`) : realm.id === 'human' ? 'ไปเกิดเป็นมนุษย์ทันที ไม่ต้องรอ' : `ไปภูมิ${realm.name}${pit} กำหนด ${term} ปีของภูมินั้น`);
  const back = af.from ? `ดวงวิญญาณของ${af.from.name}ถูกดึงกลับจากต่างโลกมายืนหน้าปรโลกอีกครั้ง ` : '';
  // ชาติต่างโลกให้สกิลบนการ์ดจบของมันแล้ว — ตอนกลับมาปรโลกจึงไม่ให้ซ้ำจากชีวิตไทยเดิม
  const earn = af.from ? [] : thaiEarn(af.st);
  // ศาลครั้งแรก = ปรโลกปลด (มีผลชาติหน้า) · ระหว่าง hold ปลดต่างโลกที่จังหวะเดียวกันแทน
  dlcEarn(af.st, afterlifeHeld() ? 'isekai' : 'afterlife');
  return emitAfter(af, {
    kind: 'verdict',
    type: 'B',
    realm: next ? `${realm.name} แล้วภูมิ${next.name}` : realm.name,
    text: `${back}เทวดาผู้ถือบัญชีกางบุญกับบาปดูทีละเล่ม พญายมชี้ว่า${where}`,
    reckoning: reckoning(ledger),
    note: 'กติกาแฟนตาซีของเกม ได้แรงบันดาลใจจากไตรภูมิพระร่วงและคติไทย',
    ...(earn.length && { earn }),
    choices: [],
  });
}

// ปรโลกย่อหลังโลกสิ้น (world-overlap 33): ไม่มีศาล ไม่มีภูมิให้ไป เฉลยบัญชีแล้วเลือกว่าจะเกิดในตระกูลเดิมไหม
export const WORLD_PATHS = [
  { id: 'kin', text: 'กลับไปเกิดในตระกูลเดิม' },
  { id: 'stranger', text: 'ไปเกิดบ้านที่ไม่มีใครรู้จักคุณ' },
];
const WORLD_CARD = {
  title: 'ระหว่างโลกที่จบกับโลกที่ยังไม่เริ่ม',
  text: 'ไม่มีศาลา ไม่มีใครมารับ มีแค่บัญชีเล่มเดิมวางอยู่บนพื้นที่ยังไม่เป็นดิน คุณเปิดดูเองจนถึงหน้าสุดท้าย',
  more: 'หน้าสุดท้ายเขียนว่าบุญยังเหลือ หมึกยังไม่แห้ง',
  less: 'หน้าสุดท้ายเขียนว่าบาปยังค้าง ปิดเล่มแล้วรอยยังซึมถึงปก',
  even: 'หน้าสุดท้ายว่างครึ่งหน้า สองฝั่งหนักเท่ากัน',
};
function worldCard(af) {
  const ledger = af.st.ledger;
  const x = verdictLevel(ledger);
  const net = netLedger(ledger);
  af.verdict = { x, net, realm: realmOf(x), term: 0 };
  af.thaiVerdict = af.verdict;
  af.pending = { world: true, choices: WORLD_PATHS.map(() => ({ merit: [] })) };
  return emitAfter(af, {
    kind: 'world',
    type: 'B',
    title: WORLD_CARD.title,
    text: `${WORLD_CARD.text} ${net > 0 ? WORLD_CARD.more : net < 0 ? WORLD_CARD.less : WORLD_CARD.even}`,
    reckoning: reckoning(ledger),
    choices: WORLD_PATHS.map((p) => p.text),
  });
}
function chooseWorld(af, idx) {
  if (!WORLD_PATHS[idx]) throw new Error('ตัวเลือกไม่ถูกต้อง');
  af.pending = null;
  af.path = WORLD_PATHS[idx].id;
  af.heir = makeHeir(af, CARRY.min + af.rng.next() * (CARRY.max - CARRY.min));
}
const bornCard = (af) => emitAfter(af, { kind: 'world', type: 'B', text: WORLD_PATHS.find((p) => p.id === af.path).text, choices: [], done: true });

// คนที่เห็นโลกสิ้น (decisions 1117 1122): ตัวเองกับคนในบ้านที่ยังอยู่ ไม่รวมสัตว์ คนจีบ คนที่ออกจากบ้านหรือหย่าไปแล้ว — ใบหลังอ่านชุดเดียวกัน
const NOT_HOUSEHOLD = ['pet', 'herd', 'courter'];
export const worldWitnesses = (st, gen) => [
  { gen, name: st.name, role: 'self' },
  ...st.parents.filter((p) => p.alive && p.name).map((p) => ({ gen, name: p.name, role: 'parent' })),
  ...(st.kin ?? []).filter((m) => m.alive && m.name && !m.left && !isDivorced(m) && !NOT_HOUSEHOLD.includes(m.role)).map((m) => ({ gen, name: m.name, role: m.role })),
];

// ทางเกิด (ใบ 05): เป็นลูก (รับมรดกต่อ · ผีบรรพบุรุษเฝ้า) หรือเกิดใหม่ตามกรรม · ไม่มีลูกยังเล่นต่อได้ทางเกิดใหม่
// การ์ดนี้เป็นทางแยกของเกม ไม่ใช่เหตุการณ์ จึงไม่ต้องมี 4 ตัวเลือกตามกติกาเนื้อหา · ทางที่ 3 ต่างโลก (B68) เลือกได้เสมอ
export const PATHS = [
  { id: 'child', text: 'เฝ้าลูกหลาน แล้วกลับมาเกิดในตระกูลเดิม เป็นลูก หลาน หรือเหลน' },
  { id: 'reborn', text: 'ไปตามกรรม แล้วเกิดใหม่ที่ไหนก็ได้' },
  { id: 'isekai', text: 'ตามเทพธิดาต่างโลกไปเกิดในโลกแฟนตาซีก่อน' },
  // B76: ต่อท้ายเสมอ ดัชนีทางเดิมจึงไม่ขยับ · ขึ้นเฉพาะเมื่อมีรายชื่อ ไม่มี = การ์ดเท่าเดิมทุกไบต์
  { id: 'blood', text: 'เล่นต่อเป็นผู้สืบสายเลือด' },
];
// มีศิษย์ในรายชื่อ ปุ่มเดียวกันเปลี่ยนป้าย (id และลำดับเดิม)
const HEIR_TEXT = 'เล่นต่อเป็นผู้สืบทอด';
// กลับจากต่างโลก: ลูกหลานชาติไทยห่างไปหลายรุ่นแล้ว จึงกลับได้ทางตามกรรมเท่านั้น · ทางที่ 3 = อยู่ต่างโลกต่อ ติดเพดานชาติติดกัน
const FROM_ISEKAI_PATHS = {
  child: 'เฝ้าลูกหลานในโลกเดิม',
  reborn: 'กลับโลกเดิม ไปเกิดเป็นคนตามกรรม',
  isekai: 'อยู่ต่างโลกต่อ ให้เทพธิดาส่งไปเกิดอีกรอบ',
};
const pathLocked = (af, id) => {
  if (id === 'child') return af.from ? 'ลูกหลานในโลกเดิมห่างไปหลายรุ่นแล้ว' : hasKids(af.st) ? null : 'ไม่มีลูกหลานให้กลับไปเกิด';
  if (id === 'isekai' && !dlcOpen(af.st, 'isekai')) return 'ยังไม่ปลดภาคเสริมต่างโลก';
  if (id === 'isekai' && af.from && af.from.run >= ISEKAI.stay) return 'เทพธิดาบอกว่าวิญญาณนี้อยู่ต่างโลกนานพอแล้ว';
  if (id === 'blood' && !pathHeirs(af).length) return 'ไม่มีลูกหลานวัยที่เล่นต่อได้';
  // ทายาทที่โตแล้วเจอชุดจบโลกตั้งแต่ปีแรก = เลือกแล้วจบทันที · เกิดใหม่ยังได้เล่นถึงอายุเริ่มชุด
  if (id === 'blood' && worldDue({ ...af.st, overlap: heirOverlap(af) })) return 'โลกใกล้สิ้นแล้ว สืบต่อไม่ทัน';
  return null;
};
// ก้อนซ้อนทับล็อก = ไม่นับ (ปลดทีหลังเริ่มขั้น 0) · ชาติต่างโลกคั่น = กลับเข้าโลกที่เคยออกไป +1 (ติดกันหลายรอบก็กลับครั้งเดียว) · ปรโลกคั่นชาติไม่นับ
const heirOverlap = (af) => (af.st.worldEnded ? 0 : overlapOf(af.st) + (af.isekaiLives.length && dlcOpen(af.st, 'overlap') ? 1 : 0));
// การ์ดเลือกทางที่ค้างในเซฟเก่าคำนวณช่องล็อกไว้ก่อนมีกติกา
export function relockPaths(af, card) {
  const i = PATHS.findIndex((p) => p.id === 'blood');
  if (card.locked && i < card.choices.length) card.locked[i] = pathLocked(af, 'blood');
}
// การ์ดวงที่ค้างเก็บคำปุ่มของรุ่นเก่า แต่ผลอ่านจากเนื้อหาใหม่ — ปุ่มที่ถูกเขียนแทนจะพูดอย่างหนึ่งแล้วให้ผลอีกอย่าง
export function rewordLoop(af, card) {
  const ev = af.pending;
  if (card.scene !== 'loop' || ev?.id !== card.id || ev.choices.length !== card.choices.length) return;
  card.choices = ev.choices.map((c) => fill(c.text, af.st));
  card.fx = ev.choices.map(loopFx);
}
// กลับจากต่างโลก = ลูกหลานห่างไปหลายรุ่นแล้ว ไม่มีรายชื่อ
const pathHeirs = (af) => (af.from ? [] : heirCandidates(af.st));
function pathCard(af) {
  const heirs = pathHeirs(af);
  const paths = PATHS.filter((p) => p.id !== 'blood' || heirs.length);
  af.pending = { path: true, choices: paths.map(() => ({ merit: [] })) };
  const pupils = heirs.some((h) => h.role === 'disciple');
  const base = af.from
    ? 'เทพธิดาต่างโลกยืนรออยู่ข้างพญายม ถามว่าจะกลับไปเกิดในโลกเดิม หรือจะไปต่างโลกอีกรอบ'
    : hasKids(af.st) ? 'ก่อนไปตามคำตัดสิน ดวงวิญญาณเลือกได้ว่าจะกลับไปใกล้ลูกหลาน หรือปล่อยวางแล้วไปเกิดตามกรรม' : pupils ? 'ไม่มีลูกหลานให้เฝ้า แต่ยังมีศิษย์ให้เล่นต่อ หรือจะปล่อยวางแล้วไปเกิดตามกรรม' : 'ไม่มีลูกหลานให้เฝ้า ดวงวิญญาณไปเกิดตามกรรม';
  return emitAfter(af, {
    kind: 'path',
    type: 'B',
    text: af.blessed && !af.from && dlcOpen(af.st, 'isekai') ? `${base} · มีหญิงผมสีเงินยืนโบกมือรออยู่ข้างทาง บอกว่าเป็นเทพธิดาจากอีกโลกหนึ่ง` : base,
    choices: paths.map((p) => (af.from ? FROM_ISEKAI_PATHS[p.id] : p.id === 'blood' && pupils ? HEIR_TEXT : p.text)),
    locked: paths.map((p) => pathLocked(af, p.id)),
    // ปุ่มที่ซ่อนตอนล็อก DLC ยังอยู่ในแถว — เลขลำดับปุ่มที่เซฟเก็บ (afterPick) ไม่เลื่อน · UI ข้ามปุ่มนี้
    ...(!dlcOpen(af.st, 'isekai') && { hidden: paths.map((p) => p.id === 'isekai') }),
    // ปุ่มสายเลือดคนกดได้ บอทไม่กด (openChoices) · หน้าเลือกคนอ่าน heirs แล้วส่ง id กลับทาง chooseAfter
    ...(heirs.length && { manual: paths.map((p) => p.id === 'blood'), heirs }),
  });
}

// การ์ดเปิดชีวิตของรุ่นถัดไปเล่าคำเดียวกัน — ผู้เล่นเห็นสองใบตรงกัน
// คำบอกขนาดบุญ+บาปที่ส่งต่อจริง (B137) ไม่ใช่สัดส่วนที่สุ่ม — สัดส่วนสูงของบัญชีว่างยังเท่ากับไม่มีอะไรติดตัว
// เกณฑ์วางให้ชีวิตทั่วไปตกช่วงกลาง (วัด 300 ชีวิตบอทสุ่ม: p25 ≈ 10 · p50 ≈ 14 · p75 ≈ 18) · เซฟเก่าไม่มี kept ใช้คำตามสัดส่วนแบบเดิม
export const CARRY_WORDS = [[1, 'แทบไม่มี'], [8, 'น้อย'], [18, 'พอประมาณ']];
export const carryAmount = (h) => (h.kept === undefined ? (h.carried >= 0.55 ? 'มาก' : h.carried >= 0.45 ? 'พอประมาณ' : 'น้อย') : (CARRY_WORDS.find(([cut]) => h.kept < cut)?.[1] ?? 'มาก'));

function carryCard(af) {
  const r = CARRY.min + af.rng.next() * (CARRY.max - CARRY.min);
  af.heir = applyShop(af, makeHeir(af, r));
  const h = af.heir;
  const amount = carryAmount(h);
  const who = af.path === 'blood' ? `เล่นต่อเป็น${h.name} ${h.tier ? kinTier(h.tier).name : 'ศิษย์'}อายุ ${h.start.age} ปี` : af.path === 'child' ? `กลับมาเกิดเป็น${kinTier(h.tier).name}ของตัวเอง` : af.from ? 'กลับจากต่างโลกมาเกิดใหม่' : 'ไปเกิดใหม่';
  const card = {
    kind: 'carry',
    type: 'B',
    text: `ก่อนดื่มน้ำลืมชาติ พญายมแจ้งว่ากรรมที่ติดตัวไปครั้งนี้${amount} · ${who} เป็น${h.sex} ฐานะ${h.cls}`,
    lineage: lineageText(h.lineage),
    note: 'กติกาแฟนตาซีของเกม ได้แรงบันดาลใจจากไตรภูมิพระร่วงและคติไทย',
    choices: [],
  };
  // ศิษย์ไม่รับของบ้านครู (ใบ tld18) จึงไม่ถาม
  const ids = af.path === 'blood' && !h.tier ? [] : sendable(af.st);
  if (ids.length > 1) {
    af.pending = { keep: 'heir', ids, card, choices: ids.map(() => ({ merit: [] })) };
    // ใบเดียวกับใบจบใน packHeir: ถามก่อน แล้วขึ้นซ้ำพร้อมปุ่มไปเกิด (decisions 95) จึงนับใน af.cards ครั้งเดียว
    return { stage: AFTERLIFE_STAGE, ...card, ask: KEEP_ASK, choices: keepNames(af, ids) };
  }
  return packHeir(af, card, ids[0]);
}

// พกข้ามชาติ/ข้ามโลกได้ชิ้นเดียวทุกทิศ (world-overlap 24 · decisions 93–95): มีชิ้นเดียวไม่ถาม · ที่เหลือหาย
// ของบำรุงไม่อยู่ในกติกาส่งของข้ามชาติ/ข้ามโลก (decisions 338) จึงไม่ขึ้นเป็นตัวเลือกให้พก
const sendable = (st) => itemIds(st.items).filter((id) => !st.content.items.list[id].yearly);
export const KEEP_ASK = 'ของติดตัวพกไปได้ชิ้นเดียว จะเอาชิ้นไหนไป';
const keepNames = (af, ids) => ids.map((id) => af.st.content.items.list[id].name);
function keepCard(af) {
  const ids = sendable(af.st);
  af.pending = { keep: 'isekai', ids, choices: ids.map(() => ({ merit: [] })) };
  return emitAfter(af, { kind: 'keep', type: 'B', text: KEEP_ASK, choices: keepNames(af, ids) });
}
function chooseKeep(af, p, idx) {
  const id = p.ids[idx];
  if (!id) throw new Error('ตัวเลือกไม่ถูกต้อง');
  af.pending = null;
  if (p.keep === 'heir') af.packed = { card: p.card, id };
  else {
    af.st.items = packItems(af.st.content.items, [id]);
    sendToIsekai(af);
  }
}
// ทายาทในตระกูลได้ชิ้นที่พกกับของตกทอดอีกชิ้น (decisions 94) · เกิดบ้านอื่นได้แค่ชิ้นที่พก
function packHeir(af, card, keep) {
  const { heir: h, st } = af;
  const from = h.tier && h.legacy ? `${h.legacy.from}${st.name ?? ''}` : null;
  const loom = from ? heirloomOf(st, keep) : null;
  if (keep) h.keep = { id: keep, ...(from && { from }) };
  if (loom) h.heirloom = { id: loom, from };
  // ผู้รับของตกทอด (tld373) เป็นตัวเลือกบนการ์ดใบนี้ ไม่ใช่การ์ดขั้นใหม่ — เซฟที่ไม่มีปุ่มนี้เล่นซ้ำได้เท่าเดิม และไม่กด = ของถึงทายาท
  // ชิ้นที่พก (keep) เป็นของผู้เล่นเสมอ จึงไม่อยู่ในตัวเลือกนี้
  const gift = af.path === 'blood' && loom && h.sibs?.length && {
    item: st.content.items.list[loom].name,
    to: [{ name: h.name, word: 'คุณจะเล่นต่อ' }, ...h.sibs.map((s) => ({ name: s.name ?? 'พี่น้อง', word: `${s.born < h.birthYear ? 'พี่' : 'น้อง'}${s.sex === 'หญิง' ? 'สาว' : 'ชาย'}` }))],
  };
  const out = emitAfter(af, { ...card, ...(keep && { keep: st.content.items.list[keep].name }), done: true, ...(gift && { gift }) });
  if (gift) af.gift = out;
  return out;
}

// k = ลำดับใน card.gift.to (0 = ทายาท) · มอบแล้วเปลี่ยนไม่ได้
export function giveHeirloom(af, k) {
  const card = af.gift;
  if (!card?.gift.to[k]) throw new Error('ไม่มีของให้เลือกผู้รับ');
  delete af.gift;
  const { gift, ...rest } = card;
  const h = af.heir;
  const to = gift.to[k].name;
  if (k) {
    const blood = af.st.kin.find((m) => m.id === af.blood);
    h.sibs = h.sibs.map((s, i) => (i === k - 1 ? { ...s, bond: giftSibBond(af.st, blood, i) } : s));
    h.loomTo = { ...h.heirloom, to };
    delete h.heirloom;
  }
  return { ...rest, given: `${gift.item} ยกให้${to}แล้ว` };
}

// ผังตระกูล (ใบ 05: เลิกเมื่อไรก็ดูได้) — หน้าจอวาดระหว่างชีวิตจาก st.lineage และบนการ์ดส่งต่อ
export const lineageText = (lineage) => lineage.map((l) => l.isekai ? `รุ่นที่ ${l.gen} · ${l.name} · ต่างโลก (${l.world}) · ${l.ending}` : `รุ่นที่ ${l.gen} · ${l.name ? `${l.name} · ` : ''}${l.sex} · ${l.province ? `${placeName(l.province)} · ` : ''}ฐานะ${l.cls} · ${lifeEndWord(l.gone)} ${l.age}${l.newWorld ? '' : ` · ไปภูมิ${l.realm}${l.realm2 ? ` แล้วภูมิ${l.realm2}` : ''}`}${l.path === 'child' ? ` · กลับมาเกิดเป็น${kinTier(l.tier).name}` : l.path === 'blood' ? ` · เล่นต่อเป็น${kinTier(l.tier).name}` : l.path === 'disciple' ? ' · เล่นต่อเป็นศิษย์' : ''}${l.trips?.some((t) => t.home) ? ` · เคยไปต่างโลกแล้วกลับมา ${l.trips.filter((t) => t.home).length} ครั้ง` : ''}`);

// ชาติต่างโลกจบ (การ์ดตอนจบออกไปแล้ว): ลงผังตระกูลเป็นรุ่นของตัวเอง แล้วเปิดปรโลกรอบใหม่ให้ชาตินั้น
// ยมทูต/เทวทูตเป็นฉากของชีวิตไทย (เนื้อหาอ่านค่าชาติไทย) จึงเริ่มที่คำตัดสิน
function closeIsekai(af) {
  const isk = af.isekai;
  // จบชาติต่างโลก 1 ชาติ = ซ้อนทับปลด
  dlcEarn(af.st, 'overlap');
  af.isekaiLives.push(isekaiLineage(isk, (af.st.gen ?? 1) + 1 + af.isekaiLives.length));
  // บัญชีเดียวของดวงวิญญาณ (B26 · B68a-2): ชาติต่างโลกที่จบแล้วเขียนกลับลง af.st.ledger ปรโลกรอบใหม่และบันทึกการกระทำ (noteDeed) จึงอ่านที่เดียวกัน
  af.st.ledger = isk.ledger;
  // ขั้นที่อัปในชาตินี้ติดไปชาติต่างโลกถัดไป (sendToIsekai อ่าน af.st.skills)
  if (af.st.skills) af.st.skills = skillsBack(af.st.skills, isk);
  if (isk.items) af.st.items = isk.items;
  af.from = { name: isk.name, run: isk.run, memory: isekaiMemory(isk), real: isk.real };
  af.isekai = null;
  af.path = null;
  // ใบ 120: ตายในต่างโลกเล่นวงก่อนเลือกทางเกิด (เจ้าของเคาะ) · ดวงวิญญาณจากเซฟก่อนมีวงไม่มีขั้น loop ติดมา จึงเล่นแบบเดิมจนเกิด
  af.steps = ['verdict', ...(af.steps.includes('loop') ? ['loop', 'shop'] : []), 'path', 'scene', 'carry'];
  af.loop = null;
  af.i = 0;
}

// หายตัวไปทั้งร่าง = กระเป๋าไปทั้งใบ ไม่ถาม · ทางอื่นมีของหลายชิ้นต้องเลือกชิ้นที่พกก่อน (ขั้น keep)
// ชาติต่างโลกที่จบแล้ว (af.from) ตายจริงในโลกนั้น — ธงของชาติไทยยังติดอยู่ จึงต้องกันไว้ ไม่ให้รอบถัดไปพกทั้งก้อนด้วย
const wholeBody = (af) => !af.from && !!af.st.flags?.isekai_call && isGone(af.st);
function goIsekai(af) {
  if (wholeBody(af)) return sendToIsekai(af);
  const ids = sendable(af.st);
  if (ids.length > 1) return af.steps.splice(af.i, 0, 'keep');
  // ของบำรุงไม่ติดข้ามโลกไปด้วย แม้ไม่มีอะไรให้เลือก
  if (ids.length < itemIds(af.st.items).length) af.st.items = packItems(af.st.content.items, ids);
  sendToIsekai(af);
}

// ส่งดวงวิญญาณไปต่างโลก: กรรมที่ติดตัวไปคิดแบบเดียวกับการเกิดใหม่ (หักฝั่งที่ชี้ปลายทาง แล้วสุ่มสัดส่วน) — ไปต่างโลกไม่ใช่ทางลบบาป
// ถูกเรียกแล้วหายตัวไปทั้งร่าง (B173) ไม่ได้ตายแล้วเกิดใหม่ จึงพกบัญชีไปทั้งก้อนแบบทริป · ยังดึงเลขสุ่มเท่าเดิมให้ทางอื่นเดินตรงกับก่อนแก้
function sendToIsekai(af) {
  const r = CARRY.min + af.rng.next() * (CARRY.max - CARRY.min);
  const prev = af.from;
  // เข้าต่างโลกครั้งแรกของรอบปรโลกนี้ (เกิด/ถูกเรียก) ขณะตระกูลเคยออกจากต่างโลกมาแล้ว = กลับเข้าโลกเดิม · รอบต่อเนื่อง (prev) ยังไม่ได้ออก
  if (!prev && overlapLeftIsekai(af.st)) overlapStep(af.st);
  const whole = wholeBody(af);
  af.isekai = startIsekai({
    seed: af.st.seed,
    karma: af.verdict.x,
    past: af.st.name,
    // ปล่อยวางมีผลทุกวง (decisions 956): บาปที่ค้างตามไป บุญที่เหลือหาย แบบเดียวกับตอนเกิดใหม่
    ledger: whole ? af.st.ledger : carryAfter(af, r),
    blessed: !prev && af.blessed,
    fated: !prev && !!af.st.flags?.isekai_call,
    run: prev ? prev.run + 1 : 0,
    memory: prev?.memory ?? null,
    // ค่าโลกจริงตอนข้าม (B100) — รอบต่างโลกติดกันใช้ค่าจริงที่สะท้อนมาจากรอบก่อน
    real: prev?.real ?? realAt(af.st),
    hints: af.st.content.nearHints,
    // ชุดที่พกตอนเกิดชีวิตไทยนี้ ใช้ต่อทุกชาติต่างโลกที่ตามมาจนเกิดใหม่ (06s)
    carry: af.st.skills ?? [],
    items: af.st.items,
    medic0: isekaiThaiMedic(af.st.flags),
    // โลกจำของที่ชาติต่างโลกก่อน ๆ ทั้งเซฟสร้างไว้ (B68h) — รวมชาติที่เพิ่งจบในช่วงนี้ซึ่งยังไม่ลงผังของชาติไทย
    // ทริปไปกลับของชาตินี้ (B68m) ยังไม่ลงผัง — ส่งเป็นแถวชั่วคราว
    lore: isekaiWorldLore([...(af.st.lineage ?? []), { trips: af.st.trips }, ...af.isekaiLives]),
    // คนต่างโลกรุ่นก่อนที่ดังพอให้โลกจำชื่อ (B68i) — อ่านแถวชุดเดียวกับโลกจำ
    legends: isekaiWorldLegends([...(af.st.lineage ?? []), { trips: af.st.trips }, ...af.isekaiLives]),
    overlapStage: overlapStageOf(af.st),
    kin: pickKinGhost(af.st),
  });
}

// รายชื่อคนรู้จักในวงปรโลก (ใบ 204) — เกิดตอนเจอในการ์ด meet · อยู่ใน af.loop จึงหายพร้อมวง ไม่ข้ามชาติ ไม่เข้าสายตระกูล
// เซฟกลางวงที่ไม่มีช่อง = รายชื่อว่าง (known ??= []) · คนหนึ่งผ่านหน้าได้ ACQ_MAX ครั้งต่อวง (ครั้งแรกที่เจอ + ต่อเรื่อง)
export const ACQ_MAX = 2;
export const acquaintances = (l) => (l ? (l.known ??= []) : []);
const acqOf = (l, id) => acquaintances(l).find((k) => k.id === id);
// ใบ meet ออกได้ครั้งเดียวต่อวง · ใบ again ออกเมื่อเคยเจอและเลือกทางที่จำไว้ (memo) และยังไม่ถึงเพดาน
const acqOk = (l, e) => (!e.meet || !acqOf(l, e.id)) && (!e.again || (acqOf(l, e.again)?.memo && acqOf(l, e.again).n < ACQ_MAX));
// การ์ดที่พูดถึงคนรู้จัก: ช่อง {คนรู้จัก} {เรื่องเก่า} เติมจาก st.acq ชั่วคราวเฉพาะตอนเติมข้อความ แล้วเอาออก
function withAcq(af, who, fn) {
  if (!who) return fn();
  af.st.acq = who;
  try { return fn(); } finally { delete af.st.acq; }
}
function acqMeet(af, ev) {
  const l = af.loop;
  if (ev.meet) {
    const taken = new Set(acquaintances(l).map((k) => k.name));
    const free = ev.meet.filter((n) => !taken.has(n));
    const names = free.length ? free : ev.meet;
    const who = { id: ev.id, name: names[Math.floor(l.rng.next() * names.length)], memo: null, n: 1 };
    acquaintances(l).push(who);
    return who;
  }
  if (ev.again) {
    const who = acqOf(l, ev.again);
    who.n++;
    return who;
  }
  return null;
}
const acqWho = (l, ev) => (ev.meet ? acqOf(l, ev.id) : ev.again ? acqOf(l, ev.again) : null);

const clamp100 = (v) => Math.max(0, Math.min(100, v));

function startLoop(af) {
  const st = af.st;
  const { segments } = af.verdict;
  const realm = segments?.[0].realm ?? af.verdict.realm.id;
  // หลังต่างโลกเริ่มจากค่าที่ชาติต่างโลกสะท้อนกลับมา (decisions 976) · เซฟไม่มี real ใช้ค่าชาติไทย
  const from = af.from?.real?.stats ?? st;
  const half = (k) => Math.round(clamp100(from[k] ?? 50) * LOOP.inherit);
  // วงหลังต่างโลกผสมเลขรอบ ไม่ให้การ์ดเรียงซ้ำทุกรอบ · วงชาติไทยใช้คีย์เดิม
  const key = st.seed ^ 0x3c6ef372;
  const l = { rng: makeRng(af.from ? mixSeed(key, af.from.run + 1) : key), realm, year: 0, years: segments?.[0].years ?? loopYears(af.verdict.net), ...(segments && { segs: structuredClone(segments), at: 0 }), ...LOOP.start[realm], knowledge: half('knowledge'), relations: half('relations'), cards: 0, end: null };
  // คำให้การเป็นของศาลชาติไทย (tld112) · หลังต่างโลกไม่มีศาลถามใหม่ ไม่กันไว้จะบวกคำตอบเดิมซ้ำทุกวง
  if (!af.from) for (const [k, v] of Object.entries(af.court ?? {})) if (k in l) l[k] = clamp100(l[k] + v);
  return l;
}
const loopOver = (l) => l.end === 'released' || l.year >= l.years || l.health <= 0;
// จบช่วงแรก (ครบปีหรือชีวิตทิพย์หมด) เข้าช่วงสอง · ชีวิตทิพย์กับสุขทุกข์เริ่มใหม่ ปัญญาธรรม/ผูกพันติดต่อ (decisions 186)
// คนรู้จักเป็นของภูมิเดิม จึงไม่ตามขึ้นไป · ปล่อยวาง = จบทุกช่วง
function nextSegment(l) {
  const seg = l.end !== 'released' && l.segs?.[l.at + 1];
  if (!seg) return false;
  l.segs[l.at].lived = l.year;
  l.at++;
  Object.assign(l, { realm: seg.realm, years: seg.years, year: 0 }, LOOP.start[seg.realm]);
  if (l.known) l.known = [];
  return true;
}
// ปีที่อยู่จริงของช่วงที่ i (ช่วงที่ยังไม่ถึง = 0)
const livedIn = (l, i) => (i < l.at ? l.segs[i].lived : i === l.at ? l.year : 0);

// การ์ดในวงไม่นับใน af.cards (เหมือนการ์ดต่างโลก) — ความยาววงขึ้นกับปีทิพย์ แยกจากด่านความยาวฉากระหว่างชาติ
// ทุกใบพกค่าวงตอนนั้นไปให้จอวาดแถบ · year = ปีของใบนั้น (การ์ดปีใหม่ = ปีที่กำลังเล่น · การ์ดผล/จบวง = ปีที่เพิ่งผ่าน)
function loopEmit(af, card) {
  const l = af.loop;
  l.cards++;
  const { rng, cards, seen, ...view } = l;
  const pit = loopPit(af);
  return { stage: AFTERLIFE_STAGE, ...card, loop: { ...view, ...(pit && { pit }), year: card.kind === 'scene' ? l.year + 1 : l.year } };
}

function loopFx(c) {
  const out = Object.entries(c.effects ?? {}).filter(([k]) => LOOP_KEYS.includes(k)).map(([k, v]) => `${LOOP_LABELS[k]} ${v > 0 ? '↑' : '↓'}`);
  if (c.outcomes?.length) out.push('?');
  return out.join(' · ');
}

// ชาติไทยรู้จำนวนปีตอนเข้าวง (decisions 979) · วงหลังต่างโลกการ์ดคำตัดสินบอกไปแล้ว
function loopIntro(af) {
  const l = af.loop;
  if (l.year > 0) return '';
  const realm = realmById(l.realm);
  if (l.at > 0) {
    const prev = l.segs[l.at - 1];
    const how = prev.lived < prev.years ? `ชีวิตทิพย์ในภูมิ${realmById(prev.realm).name}หมดลง` : `ครบกำหนดในภูมิ${realmById(prev.realm).name}แล้ว`;
    return `${how} ต่อไปภูมิ${realm.name} ${l.years} ปีทิพย์ `;
  }
  if (af.from) return '';
  return realm.id === 'human' ? `ต้องรอเกิดเป็นมนุษย์อีก ${l.years} ปีทิพย์ ` : `กำหนดในภูมิ${realm.name}ครั้งนี้ ${l.years} ปีทิพย์ `;
}

function loopCard(af) {
  const ev = pickScene(af, 'loop', af.loop.rng);
  af.pending = ev;
  if (['brahma', 'hell', 'deva'].includes(af.loop.realm)) (af.loop.seen ??= []).push(ev.id);
  return withAcq(af, acqMeet(af, ev), () => loopEmit(af, {
    kind: 'scene',
    id: ev.id,
    type: 'B',
    scene: 'loop',
    title: ev.title ? fill(ev.title, af.st) : null,
    text: loopIntro(af) + fill(ev.text, af.st),
    choices: ev.choices.map((c) => fill(c.text, af.st)),
    ...choiceHints(ev, af.st),
    fx: ev.choices.map(loopFx),
    // ไม่อยู่ใน choices — บอทเลือกตัวเลือกไม่เห็น · เลขต่อท้าย เซฟเดิมไม่เลื่อน
    ...(loopPit(af) !== LOKANTARA && { letGo: ev.choices.length }),
  }));
}

function loopEndCard(af) {
  const l = af.loop;
  // จบวงภูมิ 1 รอบในชีวิตที่เริ่มด้วยปรโลกปลดแล้ว = ต่างโลกปลด
  dlcEarn(af.st, 'isekai');
  l.end ??= l.health <= 0 ? 'spent' : 'served';
  const text = l.end === 'released'
    ? `ดวงวิญญาณปล่อยวางจากภูมิ${realmById(l.realm).name}ก่อนครบ ${l.years} ปีทิพย์ แล้วไปรอเกิด`
    : l.end === 'spent'
    ? `ชีวิตทิพย์หมดลงในปีที่ ${l.year} ก่อนครบกำหนด ${l.years} ปี ดวงวิญญาณจึงถูกพาไปรอเกิดเร็วกว่าที่ชี้ไว้`
    : `ครบกำหนด ${l.years} ปีทิพย์ในภูมิ${realmById(l.realm).name} ดวงวิญญาณถูกพาไปรอเกิด`;
  return loopEmit(af, { kind: 'loopEnd', type: 'B', text, choices: [] });
}

function addLoop(l, fx = {}) {
  for (const k of LOOP_KEYS) if (fx[k] && k in l) l[k] = clamp100(l[k] + levelValue(fx[k]));
}

// ผลในวงลงค่าวงอย่างเดียว · ป้ายบุญบาปบนการ์ดวงเป็น neutral (ด่าน lint) จึงไม่ลงบัญชี · ปีเดินหลังผลการ์ด
function chooseLoop(af, ev, idx) {
  if (idx === ev.choices.length && loopPit(af) !== LOKANTARA) {
    af.pending = null;
    af.loop.end = 'released';
    return;
  }
  const c = ev.choices[idx];
  if (!c) throw new Error('ตัวเลือกไม่ถูกต้อง');
  af.pending = null;
  const l = af.loop;
  // แต้มร้านบุญ (tld118): อยู่ในรอบปรโลกนี้เท่านั้น หายตอนไปเกิด · ช่องเกิดเมื่อกดได้แต้มแรก
  if (c.point) af.points = (af.points ?? 0) + 1;
  addLoop(l, c.effects);
  const o = c.outcomes?.length ? weighted(l.rng, c.outcomes, c.outcomes.map((x) => x.weight * poolMultiplier(af.st, x.multipliers))) : null;
  if (o) addLoop(l, o.effects);
  const step = l.segs?.[l.at].step ?? 1;
  const pit = loopPit(af);
  l.health = clamp100(l.health - (pit ? PIT_DRAIN[pitDepth(pit)] : LOOP.drain) * step);
  l.year = Math.min(l.years, l.year + step);
  // เจอคนในใบ meet: ทางที่เลือกมี memo = เรื่องที่เกมจำไว้ให้ใบ again หยิบกลับมา
  const who = acqWho(l, ev);
  if (who && ev.meet) who.memo = c.memo ?? null;
  if (o?.text) af.queue.push({ kind: 'result', type: 'B', text: withAcq(af, who, () => fill(o.text, af.st)), choices: [], loop: true, tag: 'afterlife', evId: ev.id });
}

const AFTER_STORY = ['transfer', 'devaduta', 'scene', 'loop'];

// การ์ดถัดไปของช่วงที่ 7 · การ์ด carry (done) เป็นใบสุดท้าย แล้วผู้เรียกต่อ nextLife
export function nextAfterCard(af) {
  if (af.pending) throw new Error('ยังมีการ์ดที่รอเลือก');
  if (af.isekai?.ending) closeIsekai(af);
  // การ์ดต่างโลกไม่นับใน af.cards — ความยาวช่วงที่ 7 (ด่าน lineage) วัดเฉพาะการ์ดระหว่างชาติ
  if (af.isekai) return { stage: AFTERLIFE_STAGE, ...nextIsekaiCard(af.isekai) };
  if (af.queue.length) {
    const q = af.queue.shift();
    return q.loop ? loopEmit(af, q) : emitAfter(af, q);
  }
  if (af.packed) {
    const { card, id } = af.packed;
    delete af.packed;
    return packHeir(af, card, id);
  }
  const step = af.steps[af.i++];
  // ปรโลกล็อก = ข้ามฉากเรื่องเล่า · ไม่ตัดออกจาก steps ให้เซฟที่ค้างกลางฉากโหลดได้
  if (AFTER_STORY.includes(step) && !dlcOpen(af.st, 'afterlife')) return nextAfterCard(af);
  if (step === 'loop') {
    // หลังต่างโลกยังไม่ได้เลือกทาง (path ว่าง) เข้าวงเลย · ชาติไทยเข้าเฉพาะทางใน LOOP.paths
    if (!LOOP.paths.includes(af.path) && !(af.from && !af.path)) return nextAfterCard(af);
    af.loop ??= startLoop(af);
    if (loopOver(af.loop) && !nextSegment(af.loop)) return loopEndCard(af);
    // ค้างที่ขั้นวงจนจบวง — เซฟกลางวงเก็บ i ชี้ขั้นนี้
    af.i--;
    return loopCard(af);
  }
  if (step === 'transfer' || step === 'devaduta') return sceneCard(af, pickScene(af, step));
  if (step === 'verdict') return verdictCard(af);
  if (step === 'world') return worldCard(af);
  if (step === 'born') return bornCard(af);
  // กดรับการ์ดชวนในชีวิต (B68d) = ถูกเรียกไปแล้ว ไม่มีการ์ดเลือกทางเกิด
  if (step === 'path' && af.st.flags?.isekai_call && !af.from) {
    af.path = 'isekai';
    goIsekai(af);
    return nextAfterCard(af);
  }
  if (step === 'path') return pathCard(af);
  if (step === 'scene') return sceneCard(af, pickScene(af, af.path === 'child' ? 'ancestor' : 'realm'));
  if (step === 'keep') return keepCard(af);
  if (step === 'shop') return shopOpen(af) ? shopCard(af) : nextAfterCard(af);
  if (step === 'carry') return carryCard(af);
  throw new Error('ระหว่างชาติจบแล้ว — ต่อด้วย nextLife');
}

// ร้านบุญ: ซื้อแล้วค้างที่ขั้นร้านจนกดไปเกิด · นับเป็นการ์ดเดียวไม่ว่าซื้อกี่อย่าง
function shopCard(af) {
  const rows = shopRows(af);
  af.pending = { shop: rows.map((x) => x.id), choices: [...rows, SHOP_LEAVE].map(() => ({ merit: [] })) };
  const card = { kind: 'shop', type: 'B', text: SHOP_TEXT, points: af.points ?? 0, rows, choices: [...rows.map((x) => x.name), SHOP_LEAVE], locked: [...rows.map((x) => !!(x.got || x.closed)), false] };
  if (af.shopSeen) return { stage: AFTERLIFE_STAGE, ...card };
  af.shopSeen = true;
  return emitAfter(af, card);
}
// value = ค่าจากจอเลือกย่อย (เพศ ภาค จังหวัด)
function chooseShop(af, p, idx, value) {
  if (idx === p.shop.length) {
    af.pending = null;
    return;
  }
  const id = p.shop[idx];
  if (!id) throw new Error('ตัวเลือกไม่ถูกต้อง');
  buyShopItem(af, id, value);
  af.pending = null;
  af.i--;
}
// บอทซื้อด้วย stream แยก ไม่ขยับเลขสุ่มของโลก · 1 ใน 3 ไม่ซื้อเลย
const SHOP_BOT = { salt: 0x6d2b79f5, skip: 1 / 3 };
function botShop(af, card, rng, skips) {
  const open = card.rows.map((_, i) => i).filter((i) => !card.locked[i]);
  if (skips || !open.length) return chooseAfter(af, card.rows.length);
  const i = open[rng.int(0, open.length - 1)];
  const pick = card.rows[i].pick;
  const values = pick && shopValues(af, pick);
  chooseAfter(af, i, values ? values[rng.int(0, values.length - 1)] : null);
}

// สะสมไว้จนเข้าวง · ช่องเกิดเฉพาะเมื่อมีค่า ชีวิตที่ไม่ขยับจึงเท่าเดิม
function addCourt(af, fx = {}) {
  for (const [k, v] of Object.entries(fx)) {
    af.court ??= {};
    af.court[k] = (af.court[k] ?? 0) + v;
  }
}

// พญายมค้านด้วยบาปหนักสุดตอนยังมีชีวิต (เสมอ = อันแรก) · อายุ null = ทำหลังตาย ไม่นับ
function courtTruth(st) {
  let worst = null;
  for (const d of st.deeds) if (d.bad && d.age !== null && !(worst?.weight >= d.weight)) worst = d;
  return worst ? `ปฏิเสธหรือ ตอนอายุ ${worst.age} เจ้า${worst.text}` : 'พญายมพลิกสมุดอยู่นาน ไม่เจอเรื่องที่จะค้าน';
}

function addBonus(af, fx = {}) {
  for (const k of STAT_KEYS) if (fx[k]) af.bonus[k] = Math.max(-FATE.bonusCap, Math.min(FATE.bonusCap, (af.bonus[k] ?? 0) + levelValue(fx[k])));
}

// heirId = คนที่เลือกจากรายชื่อ card.heirs (เฉพาะปุ่มสายเลือด)
export function chooseAfter(af, idx, heirId = null) {
  if (af.isekai) return chooseIsekai(af.isekai, idx, af.st.content);
  const p = af.pending;
  if (p?.keep) return chooseKeep(af, p, idx);
  if (p?.shop) return chooseShop(af, p, idx, heirId);
  if (p?.world) return chooseWorld(af, idx);
  if (p?.path) {
    const path = idx < p.choices.length ? PATHS[idx] : null;
    if (!path || pathLocked(af, path.id)) throw new Error('ตัวเลือกไม่ถูกต้อง');
    if (path.id === 'blood') {
      if (!pathHeirs(af).some((m) => m.id === heirId)) throw new Error('ต้องเลือกคนจากรายชื่อผู้สืบสายเลือด');
      af.blood = heirId;
    }
    af.pending = null;
    af.path = path.id;
    if (path.id === 'isekai') goIsekai(af);
    return;
  }
  if (p?.scene === 'loop') return chooseLoop(af, p, idx);
  const c = p?.choices[idx];
  if (!c) throw new Error('ตัวเลือกไม่ถูกต้อง');
  af.pending = null;
  // บุญบาปในช่วงที่ 7 เข้าบัญชีเดิม: ฉากก่อนศาลเป็น neutral ล้วน ไม่เปลี่ยนคำตัดสิน (ใบ tld112) · หลังปรโลก = เปลี่ยนส่วนที่ส่งต่อ (ใบ 09 แก้เพิ่ม)
  // อายุ null = ทำหลังตาย หน้าจอเรียกตามนั้น
  const text = fill(c.text, af.st);
  noteDeed(af.st, text, () => recordMerit(af.st.ledger, c.merit, p.id), null);
  addBonus(af, c.effects);
  addCourt(af, c.court);
  addCourt(af, PLEA[c.plea]);
  const o = c.outcomes?.length ? weighted(af.rng, c.outcomes, c.outcomes.map((x) => x.weight * poolMultiplier(af.st, x.multipliers))) : null;
  if (o) {
    noteDeed(af.st, text, () => recordMerit(af.st.ledger, o.merit, p.id), null);
    addBonus(af, o.effects);
    addCourt(af, o.court);
  }
  const said = [o?.text && fill(o.text, af.st), c.plea === 'deny' && courtTruth(af.st)].filter(Boolean).join(' ');
  if (said) af.queue.push({ kind: 'result', type: 'B', text: said, choices: [], tag: 'afterlife', evId: p.id });
}

// ส่งต่อบัญชี: ฝั่งที่ชี้ปลายทางถูกหัก spend × |สุทธิที่ปรโลก| (ไม่ติดลบ) แล้วคูณ r ทั้งสองฝั่งและทุกหมวด
// คำบนที่ผิด (broken) ไม่ส่งต่อ — ผูกกับชีวิตที่บน
// หมวดใน FULL_CARRY ไม่คูณ r — บาปสัญญากับมาร (B156) ต้องตามทุกชาติจนชดใช้ จางได้ทางส่วน spend เท่านั้น
export const FULL_CARRY = ['mara_pact'];
// u = สัดส่วนปีทิพย์ที่เหลือตอนปล่อยวาง (0 = อยู่ครบ): ฝั่งบาปถูกหักน้อยลง · บุญที่เหลือหายตามสัดส่วน
export function carryLedger(ledger, net, r, u = 0) {
  const keep = { merit: ledger.merit, sin: ledger.sin };
  const side = net >= 0 ? 'merit' : 'sin';
  keep[side] = Math.max(0, keep[side] - Math.abs(net) * CARRY.spend * (side === 'sin' ? 1 - u : 1));
  keep.merit *= 1 - u;
  return passOn(ledger, keep, r);
}

// ศาล 2 เล่ม (decisions 801): เล่มที่มีช่วงถูกหักส่วนที่เกินเกณฑ์ × สัดส่วนปีที่อยู่จริง · อยู่ครบ = ชดใช้/เสวยส่วนเกินหมด · บาป FULL_CARRY ไม่ลด
// ปล่อยวาง: บุญที่ยังไม่เสวยหายตามสัดส่วน — กดตั้งแต่ช่วงบาป ช่วงบุญยังไม่เริ่ม จึงหายหมด
export function settleBooks(ledger, r, l) {
  const served = (book) => {
    const i = l.segs.findIndex((s) => s.book === book);
    return i < 0 ? null : livedIn(l, i) / l.segs[i].years;
  };
  const excess = (book) => Math.max(0, ledger[book] - BOOKS[book].at) * (served(book) ?? 0);
  const full = FULL_CARRY.reduce((n, id) => n + (ledger.byCat[id] ?? 0), 0);
  const keep = { sin: ledger.sin - Math.min(ledger.sin - full, excess('sin')), merit: ledger.merit - excess('merit') };
  if (l.end === 'released') keep.merit *= served('merit') ?? l.year / l.years;
  return passOn(ledger, keep, r, full);
}

// แบ่ง keep กลับลงหมวดตามสัดส่วนแล้วคูณ r · kept = บาป FULL_CARRY ที่ไม่ให้การหักแตะ (ทางสุทธิเดิมส่ง 0 = จางได้ทางส่วน spend)
function passOn(ledger, keep, r, kept = 0) {
  const out = newLedger();
  out.merit = keep.merit * r;
  out.sin = keep.sin * r;
  for (const [id, v] of Object.entries(ledger.byCat)) {
    const s = SIN_CATS.includes(id) ? 'sin' : 'merit';
    const full = FULL_CARRY.includes(id);
    const spared = s === 'sin' ? kept : 0;
    const f = full && spared ? 1 : ledger[s] > spared ? (keep[s] - spared) / (ledger[s] - spared) : 0;
    if (v * f * (full ? 1 : r)) out.byCat[id] = v * f * (full ? 1 : r);
    if (full) out[s] += v * f * (1 - r);
  }
  return out;
}

// ไม่มีพินัยกรรมและมีลูกพอจะแบ่งกันเอง (ตายตอนเด็ก/ลูกคนเดียวไม่นับ) — ส่วนที่หักจากมรดกกับการ์ดพี่น้องแย่งมรดกของทายาทใช้เงื่อนไขเดียวกัน
const willFeud = (st) => !!st.funeral && !st.flags?.wish_will && disputes(st);

// มรดกต่อลูกหนึ่งคน เป็นจำนวนเท่าของรายได้ครัวเรือนทั้งปีของทั้งประเทศตอนตาย — ชีวิตลูกเดินเงินเฟ้อคนละชุด (seed ต่างกัน)
// จึงส่งต่อเป็นสัดส่วนของรายได้ แล้วแปลงกลับเป็นบาทในปีที่ลูกได้รับ · ทรัพย์สุทธิติดลบ = หนี้ไม่ตกถึงลูก (ป.พ.พ. ม.1601)
// kids = จำนวนลูกที่ยังอยู่จริง (B36a) · ไม่รู้จำนวน (harness/state เก่า) ใช้ LEGACY.kids
export function legacyUnits(st, kids = LEGACY.kids) {
  const e = st.estate;
  if (!e || e.money <= 0) return 0;
  let share = e.money / Math.max(1, kids);
  if (willFeud(st)) share *= 1 - LEGACY.dispute;
  if (e.year >= LEGACY.taxYear && share > LEGACY.taxFrom) share -= (share - LEGACY.taxFrom) * LEGACY.tax;
  return share / (nationalIncome(st.content.era, yearKey(st), e.year) * 12);
}

// อายุตอนมีลูกคนแรก: อายุที่ธง has_kids ติด · ไม่มีบันทึก (เนื้อหาเก่า) ใช้ 28 ตามค่ากลางที่เกมตั้ง
const KID_AGE_DEFAULT = 28;

const otherSex = (sex) => (sex === 'ชาย' ? 'หญิง' : 'ชาย');
// คู่ของพ่อ/แม่สายเลือด: ฝ่ายชายแก่กว่าได้ถึง 8 ปี (แบบพ่อแม่ใน newLife)
const spouseAge = (rng, sex, age) => (sex === 'หญิง' ? age + rng.int(0, 8) : Math.max(18, age - rng.int(0, 8)));
// รุ่นก่อนในฐานะญาติของผู้เล่นใหม่ — หลานเรียกตามฝั่งของพ่อแม่ที่เป็นสายเลือด
const elderWord = (tier, linkSex, sex) => (tier === 3 ? 'ทวด' : tier === 1 ? (sex === 'หญิง' ? 'แม่' : 'พ่อ') : linkSex === 'หญิง' ? (sex === 'หญิง' ? 'ยาย' : 'ตา') : sex === 'หญิง' ? 'ย่า' : 'ปู่');

// ญาติที่จากไปก่อนทายาทสายเลือดรับช่วง (ใบ 22 · B76 ข้อ 5): ชื่อจริงจากบ้านรุ่นก่อน เรียกจากมุมทายาท · at = อายุทายาทตอนเขาจากไป (ติดลบ = ก่อนเกิด)
// ไม่มีชื่อ (เซฟเก่า) / หายไปต่างโลก = ไม่เล่า · เอาคนที่จากไปล่าสุด CHRONICLE_GONE คน
export const CHRONICLE_GONE = 3;
function kinGoneOf(st, blood) {
  const self = speechSex(st);
  const link = blood.role === 'grandchild' ? st.kin.find((m) => m.id === blood.of) : null;
  const sexOf = (id) => st.kin.find((m) => m.id === id)?.sex;
  const out = st.parents
    .filter((p) => !p.alive && !p.gone && p.name && p.diedAtYou !== undefined)
    .map((p) => ({ word: link ? 'ทวด' : elderWord(2, self, p.sex), name: p.name, year: st.birthYear + p.diedAtYou }));
  for (const l of st.kinLoss ?? []) {
    if (!l.name || l.id === blood.id) continue;
    const sex = sexOf(l.id);
    let word = null;
    if (l.role === 'child' && !link) word = `${st.kin.find((m) => m.id === l.id).born < blood.born ? 'พี่' : 'น้อง'}${sex === 'หญิง' ? 'สาว' : 'ชาย'}`;
    else if (l.role === 'child' && l.id === link.id) word = sex === 'หญิง' ? 'แม่' : 'พ่อ';
    else if (l.role === 'spouse' && l.id === parentSpouseOf(st, link ?? blood)?.id) word = link ? elderWord(2, link.sex, sex) : sex === 'หญิง' ? 'แม่' : 'พ่อ';
    if (word) out.push({ word, name: l.name, year: l.year });
  }
  return out.sort((a, b) => a.year - b.year).slice(-CHRONICLE_GONE).map((g) => ({ word: g.word, name: g.name, at: g.year - blood.born }));
}

// ของตกทอด 1 ชิ้น (ใบ 25 · decisions 43 57): ของของบ้านจากธงก่อน (ลำดับในทะเบียน) แล้วค่อยของที่สวมอยู่ตามลำดับช่อง · ของในเป้ไม่ส่ง · ของบำรุง (yearly) ไม่ตกทอด (decisions 338) · ข้ามชิ้นที่พกไปแล้ว (keep)
// ไม่ดึงเลขสุ่ม ⇒ ทายาทที่รุ่นก่อนไม่มีของได้ทุกไบต์เท่าเดิม
function heirloomOf(st, keep) {
  const reg = st.content.items;
  const house = Object.entries(reg.list).find(([id, it]) => id !== keep && it.from_flag && st.flags[it.from_flag])?.[0];
  return house ?? Object.keys(reg.slots).map((k) => st.items?.wear[k]).find((id) => id && id !== keep && !reg.list[id].yearly) ?? null;
}

// พ่อ/แม่ของรุ่นถัดไปที่ชะตารู้แล้ว (diesAt) พาสาเหตุไปด้วย (B110 ชิ้น 2) — ลูกได้ประวัติครอบครัวและการ์ดรู้ว่าป่วยปีเดียวกับที่ชาติก่อนรู้
// ผู้เล่นรุ่นก่อนหายไปต่างโลก = ไม่มีศพ ไม่มีสาเหตุ · เซฟเก่าไม่มีอายุที่รู้ ใช้ปีก่อนตาย
const illOf = (cause, age, from) => (CHRONIC.includes(cause) ? { ill: { cause, age, from } } : {});
// ลูกที่ไม่ใช่ลูกทางสายเลือดของเรา (ใบ 95) ไม่ได้ประวัติโรคกรรมพันธุ์ฝั่งเรา — สาเหตุที่ส่งต่อเป็น other (ไม่ถ่ายทอด ไม่นัดป่วย) · ปีตาย/ชื่อ/บทบาทเท่าเดิม
const NOT_BLOOD_DEATH = { cause: 'other' };
const deathOf = (st) => (isGone(st) ? { gone: true } : { cause: st.cause ?? 'other', ...illOf(st.cause, st.age, st.terminal?.cause === st.cause ? (st.terminal.toldAge ?? st.age - 1) : st.age) });
const kinDeathOf = (m) => (m.cause ? { cause: m.cause, ...illOf(m.cause, m.diedAge, m.ill?.cause === m.cause ? (m.ill.toldAt ?? m.diedAge - 1) : m.diedAge) } : {});

// ธงที่ทายาททางสายเลือดได้รู้จากรุ่นก่อน — allow-list ตามหมวด heir: ของทะเบียน (ธงอื่นเป็นเรื่องส่วนตัวของรุ่นก่อน) · เพดานชั้นต่อธง
// ไม่ดึงเลขสุ่ม: ไม่มีการ์ดอ่าน parent_flags = เล่นเท่าเดิมทุกไบต์ · เก็บแยกจาก st.flags ของทายาท (ธงตัวตนของเขาเอง)
const heirFlags = (st, tier) => Object.fromEntries(Object.entries(st.content.heir ?? {}).filter(([f, h]) => st.flags[f] && tier <= h.tier).map(([f]) => [f, tier]));

// ธงบ้านเกิดของทายาทสายเลือด (ใบ 105) — คิดจากชีวิตรุ่นก่อนจริง ไม่สุ่ม: ชั้นลูกเท่านั้น ได้เมื่อรุ่นก่อนเคยติดธงหนี้ในทะเบียน (from_life_flags) หรือเคยล้มละลาย
// ธงเลี้ยงดูไม่มีทางส่งต่อ (ไม่มีการ์ดไหนตั้ง · ตัวเลือกเลี้ยงลูกเป็นใบแยก) · ไม่ดึงเลขสุ่ม
const heirHome = (st, tier) => (tier === 1 ? Object.fromEntries(Object.entries(st.content.home ?? {}).filter(([, h]) => h.from_life_flags && (h.from_life_flags.some((f) => st.flags[f]) || st.bankruptcies > 0)).map(([f]) => [f, 1])) : {});

// ข้อห้ามตระกูลของทายาท: ที่บ้านถืออยู่ห่างออกไปอีก tier · ต้นเหตุชาตินี้เริ่มที่ระยะ tier · ซ้อนกันเอาระยะใกล้ · ถึง TABOO.forget หาย
// ต้นเหตุ = เคยติดธง (flagAge จดไว้แม้ธงถูกล้าง) · ชาตินี้ฝ่าฝืน (tabooBroken) = ข้อห้ามเดิมไม่ส่งต่อ · ไม่ดึงเลขสุ่ม
const everFlag = (st, f) => !!st.flags[f] || st.flagAge?.[f] !== undefined;
function heirTaboos(st, tier) {
  const out = {};
  for (const [k, d] of Object.entries(st.taboos ?? {})) if (!st.tabooBroken?.[k] && d + tier < TABOO.forget) out[k] = d + tier;
  for (const [k, t] of Object.entries(st.content.taboo ?? {})) if (tier < TABOO.forget && t.cause.flags.some((f) => everFlag(st, f))) out[k] = Math.min(out[k] ?? tier, tier);
  return out;
}

export const unservedShare = (l) => (l?.end === 'released' ? (l.years - l.year) / l.years : 0);
// ชีวิตที่เข้าวง 2 เล่มคิดรายเล่ม · ไม่เข้าวงหรือเซฟเก่ากลางวงคิดจากสุทธิเดิม (decisions 187 192)
const carryAfter = (af, r) => (af.loop?.segs ? settleBooks(af.st.ledger, r, af.loop) : carryLedger(af.st.ledger, af.verdict.net, r, unservedShare(af.loop)));

function makeHeir(af, r) {
  const st = af.st;
  const era = st.content.era;
  const { x, net } = af.verdict;
  const rng = af.rng;
  const lastBirth = era.births.from + era.births.w.length - 1;
  let sex = rng.next() < 0.5 ? 'ชาย' : 'หญิง', name = null;
  let cls, region, birthYear, parents = null, legacy = null, tier = null, occupation = null, familyLadder = null, province = null, religion = null, parentFlags = {}, homeFlags = {}, letter = null, taboos = {}, house = false;
  const death = deathStanding(st);
  // เป้าตระกูลที่เพิ่งสำเร็จรุ่นนี้ ได้ชื่อเสียง +1 ต่อข้อ (ครั้งเดียวต่อตระกูล)
  const goals = goalsMet(st, (st.estate?.money ?? 0) < 0);
  const fame = Math.min(FAME.names.length - 1, nextFame(st, death) + goals.length);
  // ทางสายเลือด (B76) = คนที่ผู้เล่นเลือก ชั้นตามบทบาท ไม่สุ่มชั้น/คน · ที่เหลือคิดแบบทางเป็นลูก (พ่อแม่ มรดก ธงรุ่นก่อน)
  const chosen = af.path === 'blood' ? st.kin.find((m) => m.id === af.blood) : null;
  // ศิษย์ (ใบ tld18) ไม่ใช่สายเลือด: ไม่มีชั้นญาติ บ้าน พ่อแม่ ธง ของตกทอด สัตว์ หรือชื่อเสียงตระกูลตามไป
  const pupil = chosen?.role === 'disciple' ? chosen : null;
  // วิชาลับ (tld 783) ตามตัวคน: ได้เล่นเป็นคนที่เรียนไว้ทางไหนก็ติดตัว
  let secret = pupil?.secret ?? null;
  const blood = pupil ? null : chosen;
  // ศิษย์กับบ้านที่ไม่มีใครรู้จักหลังโลกสิ้น (decisions 1126) ไม่ได้ชื่อเสียง · แถวผังยังจดค่าที่ตระกูลทำได้จริง
  const heirFame = pupil || af.path === 'stranger' ? 0 : fame;
  if (pupil) {
    ({ sex, name, born: birthYear } = pupil);
    // บ้านของศิษย์เองตามน้ำหนักประชากรปีเกิด ไม่ผสมฐานะครู · จังหวัด/ศาสนา/พ่อแม่ให้ newLife สุ่มจาก seed
    region = pickRegion(rng, era.birth);
    cls = weighted(rng, CLASSES, classOdds(era.birth, regionRatio(era.birth, region.ses, birthYear)).map((o) => o.p));
    legacy = { age: st.birthYear + st.age - birthYear, units: legacyUnits(st, 1) * DISCIPLE_HEIR.legacy, debt: false, from: `ครู${st.name ?? ''}`, teacher: true };
  } else if (af.path === 'child' || blood) {
    // บ้านของรุ่นถัดไปคือบ้านของคนในชาติก่อน — อาชีพของครอบครัวจึงเป็นงานสุดท้ายของเขา ไม่สุ่มใหม่
    occupation = st.occupation;
    // อาชีพตามขั้นยศมีความหมายแค่ในสาย — บ้านส่งต่อสายของพ่อแม่ให้การ์ดหางานพากลับเข้าสาย
    if (st.content.era.finance.occupations.find((o) => o.id === occupation)?.birth === false) familyLadder = st.ladder?.id ?? null;
    tier = blood ? KIN_TIERS[blood.role === 'child' ? 0 : 1] : weighted(rng, KIN_TIERS, KIN_TIERS.map((t) => t.w));
    // ลูก/หลานที่ยังอยู่จริง (B36a): เกิดเป็นคนหนึ่งในนั้น · ไม่มีลูกเหลือแต่มีหลาน = ชั้นลูกเลื่อนเป็นหลาน · สุ่มเลือกคนจาก kinRng ของชีวิตก่อน
    const kids = livingKin(st, 'child'), grand = livingKin(st, 'grandchild');
    if (st.kin && tier.tier === 1 && !kids.length) tier = KIN_TIERS[1];
    const pickOne = (list) => (list.length ? list[st.kinRng.int(0, list.length - 1)] : null);
    const me = blood ?? (st.kin ? (tier.tier === 1 ? pickOne(kids) : tier.tier === 2 ? pickOne(grand) : null) : null);
    const link = me?.role === 'grandchild' ? st.kin.find((m) => m.id === me.of) ?? null : tier.tier > 1 ? pickOne(kids) : null;
    const spouse = me?.role === 'child' ? parentSpouseOf(st, me) : spouseOf(st);
    if (me) ({ sex, name } = me);
    secret = me?.secret ?? null;
    parentFlags = heirFlags(st, tier.tier);
    homeFlags = heirHome(st, tier.tier);
    taboos = heirTaboos(st, tier.tier);
    // ธงนี้ไม่มาจาก st.flags ของรุ่นก่อน: เฉพาะลูกสายเลือดที่มีพี่น้องตามมาและมีกองให้แย่ง (หลานเป็นคนละรุ่นกับคนแบ่งมรดก)
    if (blood?.role === 'child' && st.estate?.money > 0 && willFeud(st) && heirSibs(st, blood).length) parentFlags.sib_feud = tier.tier;
    // บ้านที่ผ่อนหมดตกที่คนเล็กของบ้าน (ลูก: เล็กสุดในลูกที่ยังอยู่ · หลาน: เล็กสุดในหมู่หลานพ่อ/แม่เดียวกัน) · รุ่นก่อนล้มละลายไม่มีบ้านให้ · ไม่ดึงเลขสุ่ม
    // เกิดปีเดียวกัน (ฝาแฝด) ตัดเสมอด้วยลำดับใน st.kin: คนที่ถูกเพิ่มทีหลังนับเป็นน้อง ⇒ บ้านตกคนเดียว
    const pool = me ? (me.role === 'child' ? kids : grand.filter((g) => g.of === me.of)) : null;
    house = !!st.flags.home_owner && !st.bankruptcies && (me ? pool.every((k) => k.born < me.born || (k.born === me.born && pool.indexOf(k) <= pool.indexOf(me))) : tier.tier === 1);
    const kidAge = me?.role === 'child' ? me.born - st.birthYear : link ? link.born - st.birthYear : Math.min(st.age, st.flagAge?.has_kids ?? KID_AGE_DEFAULT);
    region = { name: st.region, ses: st.ses };
    province = st.province;
    religion = st.religion;
    // ชั้นลูกหารด้วยลูกที่ยังอยู่จริง · หลานจริงหารต่อด้วยพี่น้องของเขา · ชั้นที่ไม่มีคนจริงใช้ตัวคูณเดิมของชั้น
    const sibs = me?.role === 'grandchild' ? grand.filter((g) => g.of === me.of).length : 0;
    const share = st.kin ? legacyUnits(st, kids.length) * (tier.tier === 1 ? 1 : sibs ? 1 / sibs : tier.legacy) : legacyUnits(st) * tier.legacy;
    // พื้นมรดกมีเฉพาะทางสายเลือด: ไม่ต่ำกว่าส่วนเท่าของบ้านที่มีลูก LEGACY.floorKids คน
    const units = blood ? Math.max(share, legacyUnits(st, LEGACY.floorKids)) : share;
    const rich = LEGACY.richUnits.filter((u) => units >= u).length;
    const wealth = st.estate?.money < 0 ? -1 : rich;
    cls = CLASSES[mixStanding(death, clampIdx(CLASSES.indexOf(st.cls) + wealth + Math.round(x * FATE.childStep)))];
    const debt = st.estate?.money < 0;
    let year = st.birthYear + kidAge;
    if (tier.tier === 1) {
      // ผู้เล่นรุ่นก่อนตายตามชะตาเดิมของตัวเอง (diesAt) · อีกคนแก่และตายตามตารางชีพแบบพ่อแม่ทั่วไป
      // คู่ครองจริงเป็นพ่อ/แม่อีกคน: อายุตอนลูกเกิดจากปีเกิดจริง · ตายไปแล้วตอนเราตาย = ตายที่อายุนั้น · ไม่มีคู่จริง = สร้างแบบเดิม
      const year0 = st.birthYear + kidAge;
      // ลูกเรียกผู้เล่นตามอัตลักษณ์ (หญิงข้ามเพศ = แม่) · คู่ชายเป็นพ่อ ⇒ บ้านมีแม่และพ่อครบเหมือนชีวิตอื่น · ไม่มีอัตลักษณ์ = เพศกำเนิดเท่าเดิม
      const self = speechSex(st);
      parents = [
        { sex: self, age: kidAge, alive: true, diesAt: st.age, ancestor: true, name: st.name, ...(me?.notMine && !isGone(st) ? NOT_BLOOD_DEATH : deathOf(st)) },
        spouse && spouse.born <= year0
          ? { sex: spouse.sex, age: year0 - spouse.born, alive: spouse.diedAge === null || spouse.diedAge > year0 - spouse.born, ...(spouse.diedAge !== null && { diesAt: spouse.diedAge, ...kinDeathOf(spouse) }), name: spouse.name }
          : { sex: otherSex(self), age: spouseAge(rng, self, kidAge), alive: true },
      ];
      legacy = { age: st.age - kidAge, units, debt, from: elderWord(1, null, self) };
    } else {
      // รุ่นคั่นกลางเกิดห่างกันตามช่วงอายุแม่ตอนคลอด · พ่อ/แม่ของผู้เล่นใหม่เป็นลูก (หรือหลาน) ของรุ่นก่อน แก่และตายตามตารางชีพ
      // หลานจริง = เกิดปีของเขา พ่อ/แม่สายเลือดคือลูกจริงที่ให้กำเนิด · ไม่มีคนจริง = ห่างรุ่นสุ่มแบบเดิม (เริ่มจากปีเกิดลูกจริงถ้ามี)
      let gap = 0;
      if (me) {
        gap = me.born - (link?.born ?? year);
        year = me.born;
      } else {
        for (let i = 1; i < tier.tier; i++) {
          gap = rng.int(...GEN_GAP);
          year += gap;
        }
      }
      const linkSex = link?.sex ?? (rng.next() < 0.5 ? 'หญิง' : 'ชาย');
      // ลูกจริงเป็นพ่อ/แม่ได้ตรง ๆ เฉพาะชั้นหลาน · เหลนมีรุ่นคั่นที่ยังไม่มีตัวตน
      const direct = link && tier.tier === 2;
      parents = [
        direct ? { sex: link.sex, age: gap, alive: link.diedAge === null || link.diedAge > gap, ...(link.diedAge !== null && { diesAt: link.diedAge, ...kinDeathOf(link) }), name: link.name } : { sex: linkSex, age: gap, alive: true },
        { sex: otherSex(linkSex), age: spouseAge(rng, linkSex, gap), alive: true },
      ];
      // รุ่นก่อนไม่อยู่ในพ่อแม่ — มรดกตกทอดปีที่รุ่นก่อนตาย ตายก่อนเกิดก็ได้รับตอนแรกเกิด
      legacy = { age: Math.max(0, st.birthYear + st.age - year), units, debt, from: elderWord(tier.tier, linkSex, speechSex(st)) };
    }
    // จดหมายคำฝาก (afterfall-3): ถึงมือปีที่ผู้ฝากตายในชีวิตทายาท ไม่ก่อนอายุที่ทะเบียน heir: ยอมให้เล่า
    // ผู้รับเป็นคนอื่น = คนนั้นยื่นซอง · ผู้รับคือทายาทเอง/ไม่มีชื่อ = คนในบ้าน (ช่อง {ผู้ยื่นซอง})
    const sent = Object.keys(parentFlags).find((f) => f.startsWith('wish_letter_'));
    if (sent) {
      const to = letterTo(st);
      letter = { age: Math.max(legacy.age, st.content.heir[sent].from_age ?? 0), from: `${legacy.from} ${st.name}`, cause: causeWords(st.cause ?? 'other', st.age), by: to && to.id !== me?.id ? to.name ?? null : null };
    }
    // ปีเกมไม่เกินปีเกิดสุดท้ายในข้อมูล — เนื้อหา/ข้อมูลยุคครอบถึงช่วงนั้น · หน้าจอไม่แสดงปีอยู่แล้ว
    // สายเลือดเกิดจริงแล้ว — ตัดปีเกิดทำให้อายุตอนเริ่มเพี้ยนจากอายุจริง
    birthYear = blood ? blood.born : Math.min(lastBirth, year);
  } else if (st.worldEnded) {
    // โลกใหม่ (decisions 1115): ปีเกิดสุ่มแบบชีวิตแรก ฐานะตามกรรมล้วน — ฐานะบ้านของโลกเดิมไม่เหลือให้อิง
    birthYear = pickBirthYear(rng, era);
    region = pickRegion(rng, era.birth);
    cls = CLASSES[clampIdx(Math.round(4.5 + 4.5 * x + gauss(rng) * FATE.sd))];
    // ปุ่มตระกูล (decisions 1114): ข้อห้ามตามไปเหมือนลูก · นิสัยอยู่ท้ายฟังก์ชัน
    if (af.path === 'kin') taboos = heirTaboos(st, 1);
  } else {
    birthYear = pickBirthYear(rng, era);
    region = pickRegion(rng, era.birth);
    cls = CLASSES[mixStanding(death, clampIdx(Math.round(4.5 + 4.5 * x + gauss(rng) * FATE.sd)))];
  }
  const kin = (k) => (tier && (k === 'relations' || k === 'network') ? Math.max(-FATE.bonusCap, Math.min(FATE.bonusCap, (st[k] - 50) * FATE.kin * tier.kin)) : 0);
  const kidBonus = kidPathBonus(st.content.kidPath, blood?.path);
  const bonus = Object.fromEntries(STAT_KEYS.map((k) => [k, x * FATE.stat + (af.bonus[k] ?? 0) + kin(k) + (k === 'network' ? heirFame * FAME.network : 0) + (kidBonus[k] ?? 0)
    + (secret && k === secretStat(st.content.craft, secret) ? st.content.craft.secret.stat_bonus : 0)]));
  const gen = st.gen ?? 1;
  // broke = จากไปพร้อมหนี้ — ฉายาตระกูล (titles.mjs) นับรุ่นติดกัน · tier = กลับมาเกิดเป็นชั้นไหนของตัวเอง (ทางเป็นลูก)
  // ชีวิตต่างโลกต่อท้ายเป็นรุ่นของตัวเอง (B68) — แถวชาติไทยบันทึกทางว่าไปต่างโลกกับภูมิที่ปรโลกชี้ให้ชาติไทย แม้ขากลับจะเกิดใหม่ตามกรรมของชาติต่างโลก
  // tale = นิทานที่เล่าให้หลานฟัง (ใบ 23 · หลานที่เล่นต่อเล่าซ้ำได้ตรงเรื่อง) · ไม่ได้เล่า = ไม่มีช่อง เพราะ lineage ถูก hash
  const thai = af.thaiVerdict ?? af.verdict;
  const second = thai.segments?.[1] && realmById(thai.segments[1].realm);
  const lineage = [...(st.lineage ?? []), { gen, name: st.name, sex: speechSex(st), province: st.province, cls: st.cls, age: st.age, ...(isGone(st) ? { gone: goneKind(st) } : { cause: st.cause ?? 'other' }), realm: thai.realm.name, ...(second && { realm2: second.name }), path: af.isekaiLives.length ? 'isekai' : pupil ? 'disciple' : af.path, ...(tier && { tier: tier.tier }), broke: (st.estate?.money ?? 0) < 0, standing: [...(st.standing ?? []), { age: st.age, cls: death }], fame, ...(st.worldEnded && { newWorld: true }), ...(goals.length && { goals }), ...(st.officeTop >= 0 && { office: st.officeTop }), ...(ladderOf(st)?.pension && { service: true }), ...(st.trips?.length && { trips: st.trips }), ...(st.tale && { tale: { age: st.tale.age, text: st.tale.text } }) }, ...af.isekaiLives];
  const carried = r * (tier?.carry ?? 1);
  const ledger = carryAfter(af, carried);
  // ทายาทเกิดในโลกปกติเสมอ
  const overlap = heirOverlap(af);
  // ค่าซ้อนทับขึ้นขั้นแรก = ดันเจียนปลด
  if (OVERLAP_STAGE_MIN.findLastIndex((m) => overlap >= m) >= 1) dlcEarn(st, 'dungeon');
  // ตระกูลเริ่มจำคนตายตั้งแต่ชาติที่ทำให้ค่าซ้อนขึ้นจาก 0 · ค่า 0 ไม่มีช่อง ⇒ ทายาทเท่าเดิมทุกไบต์ · ไม่จำกัดจำนวน (ล้างตอนรอบใหม่)
  const deadKin = overlap && !pupil ? [...(st.deadKin ?? []), ...deadKinOf(st)] : [];
  const kinGone = blood ? kinGoneOf(st, blood) : [];
  // นัดรอได้ที่ยังค้าง (ใบ 145) ตกถึงทายาทในตระกูลเป็นการ์ดฝั่งทายาท (heir) · นัดที่ไม่มีการ์ดฝั่งทายาทจบไปกับผู้ตาย
  const pending = tier ? [...new Set(st.scheduled.filter((x) => x.wait && x.heir && !st.done[x.event]).map((x) => x.heir))] : [];
  return {
    seed: mixSeed(st.seed, 0x5eed + gen),
    gen: gen + 1 + af.isekaiLives.length,
    sex,
    name,
    cls,
    region,
    province,
    religion,
    birthYear,
    parents,
    legacy,
    occupation,
    ...(familyLadder && { familyLadder }),
    bonus,
    ...(secret && { secret }),
    ledger,
    carried,
    kept: ledger.merit + ledger.sin,
    tier: tier?.tier ?? null,
    parentFlags,
    homeFlags,
    ...(house && { house }),
    letter,
    taboos,
    // ส่วนที่บ้านส่งต่อ แยกจาก bonus (ซึ่งรวมผลกรรม) ให้การ์ดเปิดชีวิตเล่าทิศได้โดยไม่เผยบัญชี
    kin: { relations: kin('relations'), network: kin('network') },
    lineage,
    pets: pupil ? [] : heirPets(st, birthYear, tier),
    ...(blood && heirSibs(st, blood).length && { sibs: heirSibs(st, blood) }),
    // แขนงหลักของพ่อแม่ → ทายาทได้ต้นแขนงนั้นฟรี (ข้อ 38 99) · พ่อแม่ไม่เคยแตะต้นไม้ = ไม่มีช่อง
    ...(tier && lifeTreeMain(st) && { treeParent: lifeTreeMain(st) }),
    // นิสัยพ่อแม่ → แต้มตอนเกิดของทายาท (ft15 · heir_nature) · การ์ดเปิดชีวิตโชว์เป็นคำระดับ ไม่โชว์เลข · พ่อแม่ไม่มีนิสัย = ไม่ส่ง
    ...((tier || af.path === 'kin') && st.nature && { nature: st.nature }),
    // ประตูเข้าสายที่รุ่นก่อนเปิดไว้ ส่งต่อเฉพาะทายาทในตระกูล
    ...(tier && lifeGatesOpen(st).length && { gates: lifeGatesOpen(st) }),
    // เริ่มกลางวัย (B76): อายุจริงปีที่รุ่นก่อนตาย · newLife อ่านแล้วข้ามวัยเด็ก
    ...(chosen && { start: { age: st.birthYear + st.age - chosen.born, kinId: chosen.id } }),
    // ทางเรียนที่พ่อแม่เลือกให้ลูกคนนี้ (ใบ 379) · ลูกที่ไม่เคยเจอจุดตัดสินใจไม่มีช่อง
    ...(blood?.path && { kidPath: blood.path }),
    // นิทานที่หลานได้ฟังจากรุ่นก่อน (ใบ 24) · เฉพาะหลานสายเลือดที่เล่นต่อ รุ่นก่อนไม่ได้เล่า = ไม่มีช่อง
    ...(blood?.role === 'grandchild' && st.tale && { tale: { age: st.tale.age, text: st.tale.text } }),
    // จดหมายเหตุบนการ์ดเปิด (ใบ 22) · ไม่มีใครจากไปก่อน = ไม่มีช่อง
    ...(kinGone.length && { kinGone }),
    fame: heirFame,
    ...commHeir(st, tier?.tier),
    ...(overlap && { overlap }),
    // newWorld = เกิดหลังโลกสิ้น: สกิลต่างโลกไม่ตามไป (decisions 88)
    ...(st.worldEnded && { newWorld: true }),
    ...((st.worldSeen || st.worldEnded) && { worldSeen: [...(st.worldSeen ?? []), ...(st.worldEnded ? worldWitnesses(st, gen) : [])] }),
    // ก้อน DLC ของตระกูลไปกับทายาททุกทาง · ตระกูลที่ไม่มีช่อง = ปลดครบ ต้องส่ง DLC_OPEN ตรง ๆ ไม่งั้น newLife ใช้ค่าเริ่มของเครื่อง
    dlc: dlcNext(st),
    // ความจำข้ามชาติไปกับทุกทางเกิด · ภูมิ = ภูมิที่ปรโลกชี้ให้ชาติไทย (แบบแถวผังตระกูล)
    past: pastOf(st, thai.realm.id, isGone(st), second?.id),
    ...(deadKin.length && { deadKin }),
    ...(pending.length && { pending }),
  };
}

// รุ่นถัดไป: ชีวิตใหม่จาก heir ที่การ์ดส่งต่อสร้างไว้ · carry = id สกิลที่ผู้เล่นเลือกพกจากคลัง (06s · bookCarryOffers) · book = คลังของผู้เล่น ให้การ์ดอัปเกรดรู้ขั้นคลัง
// offered = การ์ดเลือกสกิลขึ้นจริง (สมุดไม่ว่าง) — ผู้เรียกบอก ไม่เดาจาก carry ว่าง ⇒ บอท/harness ที่เรียก nextLife(af) เดินเท่าเดิม
export function nextLife(af, carry = [], book = {}, offered = false) {
  if (!af.heir) throw new Error('ยังไม่ถึงการ์ดส่งต่อ');
  // บัญชีบุญบาปถูกชีวิตใหม่เขียนทับในที่ — คัดลอกก่อน ไม่งั้นเรียกซ้ำบน af เดิมได้ชีวิตที่เริ่มจากบัญชีของรอบก่อน
  const heir = { ...af.heir, skills: af.heir.newWorld ? [] : carryPick(carry, book), ...(af.heir.ledger && { ledger: structuredClone(af.heir.ledger) }) };
  const spare = offered ? SKILL.carry - carry.length : 0;
  if (!spare) return newLife(heir.seed, af.st.content, heir);
  // ค่าเข้าเกณฑ์ดูจากค่าเริ่มสุดท้ายของชีวิตเดียวกันที่ยังไม่ได้ค่าเพิ่ม (ฐาน+jitter+bonus หลัง clamp)
  // ได้ 0 ค่ายังส่ง spare: [] ไป — การ์ดเกิดขึ้นบรรทัดสำรองแทน (decisions 360)
  const keys = spareKeys(newLife(heir.seed, af.st.content, heir), spare, heir.seed);
  const bonus = { ...heir.bonus };
  for (const k of keys) bonus[k] = (bonus[k] ?? 0) + SPARE_STAT;
  return newLife(heir.seed, af.st.content, { ...heir, bonus, spare: keys });
}

// ช่องพกที่ไม่ใช้แลกเป็นค่าเริ่ม (decisions 355–359): ช่องละ 1 ค่าสุ่มไม่ซ้ำ +SPARE_STAT · ไม่อยู่ใต้ FATE.bonusCap (ของแลก ไม่ใช่ผลกรรม)
// สุ่มเฉพาะค่าที่บวกได้เต็ม (≤ SPARE_MAX) · เข้าเกณฑ์น้อยกว่าช่องว่าง = ได้เท่าที่มี
// stream แยกจาก seed ของ heir — ไม่กินเลขสุ่มของโลก ชีวิตใหม่ต่างจากพกเต็มเฉพาะผลของค่าเริ่ม
// filter = false ใช้เป็นตัวควบคุมของด่านเท่านั้น (ต้องเห็นค่าชน 100)
export const SPARE_STAT = 10;
const SPARE_MAX = 100 - SPARE_STAT;
export function spareKeys(base, spare, seed, filter = true) {
  const rng = makeRng(seed ^ 0x2b7e1516);
  const pool = STAT_KEYS.filter((k) => !filter || base[k] <= SPARE_MAX);
  const out = [];
  while (out.length < spare && pool.length) out.push(...pool.splice(rng.int(0, pool.length - 1), 1));
  return out;
}

// harness/หน้าเว็บเดินช่วงที่ 7 ด้วยฟังก์ชันชุดเดียวกัน · บอทได้ af (มี pending.choices ให้อ่านป้ายบุญบาปแบบเดียวกับการ์ดชีวิต)
export function playAfterlife(st, pickChoice, onCard) {
  const af = startAfterlife(st);
  const letGo = makeRng(st.seed ^ LETGO.seed);
  const lets = letGo.next() < LETGO.rate, at = letGo.next();
  const shopRng = makeRng(st.seed ^ SHOP_BOT.salt);
  const skips = shopRng.next() < SHOP_BOT.skip;
  for (;;) {
    const card = nextAfterCard(af);
    onCard?.(card, af);
    const segs = card.loop?.segs;
    const total = segs ? segs.reduce((n, s) => n + s.years, 0) : card.loop?.years;
    const done = segs ? segs.slice(0, card.loop.at).reduce((n, s) => n + s.lived, 0) : 0;
    const planned = segs ? segs.slice(0, card.loop.at).reduce((n, s) => n + s.years, 0) : 0;
    const press = Math.floor(at * total);
    // ช่วงแรกจบก่อนกำหนด (ชีวิตทิพย์หมด) แล้วปีที่สุ่มไว้ตกในส่วนที่ข้ามไป = กดปีแรกของช่วงสอง
    const gap = press - (done + (card.loop?.year ?? 0) - 1);
    const step = segs?.[card.loop.at].step ?? 1;
    if (lets && card.letGo !== undefined && ((gap >= 0 && gap < step) || (card.loop.year === 1 && press > done && press < planned))) chooseAfter(af, card.letGo);
    else if (card.kind === 'shop') botShop(af, card, shopRng, skips);
    else if (card.choices?.length) chooseAfter(af, warnPick(card) >= 0 ? warnPick(card) : pickChoice(card, af.botRng, af));
    // ชาติต่างโลกไม่มีใบทุ่มเทเข้าช่วงวัยแล้ว (ui-redo 83) — บอทตั้งโฟกัสตาแรกของช่วงจากใบเลือกรูปเดิม
    else if (card.entered && af.isekai) isekaiFocusPick(af.isekai, pickChoice({ stage: card.stage, ...isekaiFocusCard(af.isekai) }, af.botRng, af));
    if (card.done) return af;
  }
}
