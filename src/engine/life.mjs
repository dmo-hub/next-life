import { makeRng, mixSeed, hashStr } from './rng.mjs';
import { prayJob, prayMother, prayOf } from './pray.mjs';
import { dlcOpen, dlcStamp, getDlcDefault } from './dlc.mjs';
import { sibsAtBirth, exPartnerOf, childFarOk, focusChildFar, childNotMineOk, focusChildNotMine, exSpouseOk, focusExSpouse, loveFreeOk, divorcedOk, childMate, childMateWord, BIRTH_IDENTITY, identityOf, speechSex, newKin, nameParents, applyFamily, ageKin, familyOk, focusOf, livingChildren, kinAid, KIN_AID, pickFocus, lossText, lossOk, lastLoss, petsAtBirth, petsAfter, childFates, funeralWho, pickKinGhost, petCall, lossCall, focusCourter, focusChildFit, petArrivals, petArriveText, DISCIPLE, DISCIPLE_ASK, parentDied, kinIllNews, kinIllOk, spouseOk, lastSpouseLoss, spouseYears, filialNote, filialOk, filialMirrorText, illParentWord, letterTo, letterToText, focusBonded, focusDisciple, cohortOf, cohortAtBirth, isEnemy, replaceLostRival, memberAge, spouseStatus, bondAdd, BOND_START, isDivorced, focusFriend, friendByeDue, FRIEND_BYE, friendFits } from './family.mjs';
import { closingVoices, memoryKeys } from './shared-past.mjs';
import { cohortAt, cohortJobText, cohortHomeText, cohortNature } from './cohort.mjs';
import { pickBirthYear, lifeQx, priceRatio, inflationRate, infantMortality, eraEventsAt, protoYear, qx, MAX_AGE, yearKey } from './era.mjs';
import { CHRONIC, ILL_YEARS, causeHazards, causeShares, pickCause, kinDeathRoll, inherit, careHelp, HIT, HIT_KILL, isAcute, frailOf, FRAIL_CAP } from './death.mjs';
import { pickRegion, pickProvince, pickReligion, placeName, regionRatio, classOdds, nationalIncome, pickName, pickRealName } from './birth.mjs';
import { monthlyWage, minWage, pickOccupation, portfolioReturn, lendingRate, assetOpen, assetName, isAllocAge, allocOptions, periodReturns, formatReturn, ALLOC, DISCLAIMER, newDebt, payDebt, debtDone, debtOpen, debtName, complainDebt, firstPay } from './finance.mjs';
import { newLedger, recordMerit, addMerit, karmaMultiplier, omenTone, omenText, OMEN, netLedger, ledgerLevel, meritName, SIN_CATS, meritId, MERIT_LEVELS } from './merit.mjs';
import { TRACKS, SCHOOL_FROM, EDU, eduRank, schoolGate, jobCard, netAid, untilOf } from './career.mjs';
import { jobWage, officePay, officeFull, rankName, enterByJob, enterLadder, promote, setOffice, ageRank, promoDue, promoCard, promoQuiet, askPromo, refreshPromo, officeDue, officeCard, partyPickDue, partyPickCard, ladderOf, recruitDue, recruitCard, severanceDays, rankLevel, earlyDue, earlyCard, offerDue, offerCard, offerStillOpen, enterPrivate, ladderStartPay, officeName, budgetDue, budgetCard, partyCardDue, foundGoodCard, officeLost, officeCapDue, officeCapEnd, OFFICE } from './rank.mjs';
import { partyOf, partyTerm, partyDissolveDue, joinParty, leaveParty, foundParty } from './party.mjs';
import { commProject, commYear, commPay, commRetireDue, commRetireCard } from './community.mjs';
import { beliefOk, beliefFired, beliefChoice } from './belief.mjs';
import { nearMiss, summonsCourt, courtCard, chooseCourt, courtPick } from './court.mjs';
import { cadetActive, cadetCard, chooseCadet, cadetAfterChoice } from './cadet.mjs';
import { introCard, eraStory } from './intro.mjs';
import { poolRounds, poolEffectScale, poolStatScale } from './pace.mjs';
import { treeStartBranch, treeStartNode, treeCtl, treeOffers, treeInvest, treeCard, treeYearEnd, treeRollMul, treeCardMul, treeMeetMul, treeGateEvent, treeGateDone, treeRespec, treeRest, treeBurnYear, treeBurnt, treeRusty, treeRustMul, treeMainBranch, treeTier } from './tree.mjs';
import { craftTrain, craftStop, craftYearEnd, craftSecret, craftGift, craftTeacherIs, craftTeacherOp, craftIn, craftExam } from './craft.mjs';
import { entryCard, ENTRY, lifeEndWord, isGone, goneKind, GONE_SEARCH, TRIP, tripRoll, startIsekai, nextIsekaiCard, chooseIsekai, isekaiFocusCard, isekaiFocusPick, tripCarry, tripLineage, isekaiWorldLore, isekaiWorldLegends, SKILL, SKILL_UP, skillUp, upgradeOffer, skillsBack, thaiSkillMul, isekaiThaiMedic, entryGoes, ENTRY_EVENTS } from './isekai.mjs';
import { emptyItems, placeItem, packItems } from './items.mjs';
import { WARN, crossedLow, humanWarnCard, warnPick } from './warn.mjs';
import { noteUpperDone, noteWealthYear, recordPaths } from './paths.mjs';
import { memoryCard, memoryEligible } from './memory.mjs';
import { DEBT_BOND, thaiStanding, debtBondAtBirth, deskYear, deskBack } from './class_th.mjs';
import { stagePeople } from './stagepeople.mjs';
import { jobWord } from './jobwords.mjs';
import { pastLifeOk, pastTalent, talentStart, treasureUnits, BURY } from './past.mjs';
import { resultKey, resultMoneyLevel, resultSlot, resultVariant } from './results.mjs';
import { marketList, marketBuy, marketBrew, marketDose, marketExpire, marketSee, marketIncomeMult, marketDoctorMult, marketWarnLine, marketInsured, marketPayout, marketRepairable, marketRepairCards, marketRepair } from './market.mjs';

export const SEXES = ['ชาย', 'หญิง'];
// 10 ระดับตามเส้นแบ่ง decile ใน data/birthplace.json (rules.classes) — ต่ำไปสูง
// ชื่อเดิม 3 ระดับ (ยากจน · ชนชั้นกลาง · ร่ำรวย) คงไว้ที่ระดับ 3 · 6 · 9 เนื้อหาที่อ้างชื่อเดิมจึงยังใช้ได้
export const CLASSES = ['ยากไร้', 'ยากจนมาก', 'ยากจน', 'ค่อนข้างจน', 'ชนชั้นกลางล่าง', 'ชนชั้นกลาง', 'ชนชั้นกลางบน', 'มีอันจะกิน', 'ร่ำรวย', 'มั่งคั่ง'];
// ค่าแถบเริ่มเป็นค่าตั้งของเกม ไม่มีสถิติให้แปลงตรง ๆ — ตั้งไว้ 3 จุด ระดับอื่นลากเส้นตรงผ่าน (ปลายสองข้างต่อเส้นออกไป)
// คอนเน็คชั่นต่อท้ายเสมอ — ค่าเริ่มสุ่มทีละ key ตามลำดับ ค่าเดิม 4 ตัวจึงได้เลขสุ่มชุดเดิม
const START_ANCHORS = [
  [2, { health: 55, happiness: 50, knowledge: 30, relations: 60, network: 20 }],
  [5, { health: 65, happiness: 55, knowledge: 45, relations: 60, network: 40 }],
  [8, { health: 75, happiness: 60, knowledge: 60, relations: 55, network: 65 }],
];
// ค่าเริ่มของแต่ละคนสุ่ม ±START_JITTER รอบค่าของฐานะ — คนฐานะเดียวกันไม่เกิดมาเหมือนกันทุกคน
export const START_JITTER = 8;
export function startStats(cls) {
  const d = CLASSES.indexOf(cls);
  const [a, b] = d <= START_ANCHORS[1][0] ? [START_ANCHORS[0], START_ANCHORS[1]] : [START_ANCHORS[1], START_ANCHORS[2]];
  const t = (d - a[0]) / (b[0] - a[0]);
  return Object.fromEntries(Object.keys(a[1]).map((k) => [k, a[1][k] + (b[1][k] - a[1][k]) * t]));
}
// ตารางกลางแปลงระดับ ±1/±2/±3 เป็นตัวเลข (ใบ 07) ปรับสมดุลที่จุดเดียว · ไม่เป็นเส้นตรงเพื่อให้ ±3 เป็นเหตุใหญ่จริง
export const LEVELS = { 1: 5, 2: 12, 3: 20 };
// network ไม่แตะการตาย (อ่านแค่ health) — เปิดทางงาน/ผลสมัครงานเท่านั้น
export const STAT_KEYS = ['health', 'happiness', 'knowledge', 'relations', 'network'];
// ป้ายที่ผู้เล่นเห็น (ปุ่ม · เหตุล็อก · ฉากเกิด · หน้าเฉลย) — health ขึ้นว่า "ชีวิต" เพราะหมดแล้วตาย · network เป็นค่าซ่อน ป้ายจึงเป็นคำคนพูด ไม่ใช่ชื่อค่า
// บอทใน harness อ่านป้ายย้อนกลับจากตารางนี้ เปลี่ยนคำแล้วบอทตามเอง
export const STAT_LABELS = { health: 'ชีวิต', happiness: 'ความสุข', knowledge: 'ความรู้', relations: 'ความสัมพันธ์', network: 'เส้นสาย', money: 'เงิน' };
// ป้ายหมวดการ์ดผล (ui-redo 60): จอเลือกภาพตามหมวด · จับจากข้อมูลบนการ์ด (แหล่ง · ชนิดข่าว · ทิศผลค่า) ไม่ดึงเลขสุ่ม ไม่อ่านคำในข้อความ
// ทิศนับเฉพาะค่าที่ลูกศรบนแถบโชว์ (network เป็นค่าซ่อน) และไม่ถูก hidden ของการ์ด/ตัวเลือกปิดไว้ — ป้ายห้ามเผยค่าที่ซ่อน
// ไม่มีป้าย (การ์ดค้างในเซฟเก่า · repairLife ไม่เติม) = หมวดกลาง ⇒ จออ่านผ่าน resultTag เท่านั้น
export const TAG_MID = 'mid';
export const RESULT_TAGS = ['good', 'bad', TAG_MID, 'loot', 'loss', 'sick', 'pet', 'inherit', 'retire', 'bankrupt', 'nature', 'search', 'survive', 'trip', 'belief', 'afterlife', 'tale'];
export const resultTag = (card) => card.tag ?? TAG_MID;
const TAG_STATS = STAT_KEYS.filter((k) => k !== 'network');
export function fxTag(fx, hidden = []) {
  let n = 0;
  for (const k of TAG_STATS) if (fx?.[k] && !hidden.includes(k)) n += fx[k];
  return n > 0 ? 'good' : n < 0 ? 'bad' : TAG_MID;
}

// ป้าย + ช่องชุดของการ์ดผลจากตัวเลือก (ui-redo 343): ระดับอ่านจาก fx ก้อนเดียวกับป้าย ตัดค่าซ่อน · เงินเทียบรายได้ปี ยังไม่มีงานใช้ฐานค่าใช้จ่ายของบ้าน
function choiceResult(st, fx, hidden, evId) {
  const tag = fxTag(fx, hidden);
  const levels = {};
  for (const k of TAG_STATS) if (fx?.[k] && !hidden.includes(k)) levels[k] = fx[k];
  if (fx?.money && !hidden.includes('money')) {
    const year = (isWorking(st) && monthlyIncome(st) * 12) || spendBase(st);
    levels.money = resultMoneyLevel(moneyValue(st, fx.money) / year);
  }
  return { tag, ...(evId && { evId }), ...resultSlot(st, resultKey(tag, levels), evId) };
}

// ช่วงชีวิต (ใบ 03) · ระหว่างชาติไม่ใช่ช่วงอายุ แต่จองชื่อไว้ให้ใบที่ทำหลังตาย
export const STAGES = [
  { name: 'เด็ก', from: 0 },
  { name: 'วัยรุ่น', from: 13 },
  { name: 'หนุ่มสาว', from: 19 },
  { name: 'ทำงาน', from: 31 },
  { name: 'กลางคน', from: 46 },
  { name: 'ชรา', from: 60 },
];
export const AFTERLIFE_STAGE = 'ระหว่างชาติ';
export function stageOf(age) {
  let s = STAGES[0].name;
  for (const x of STAGES) if (age >= x.from) s = x.name;
  return s;
}

// ไหลตามธรรมชาติรายปี (ใบ 03) — ทุกตัวไหลแบบสัดส่วน ค่าจึงเข้าใกล้ขอบได้แต่ไม่ทะลุเอง
// สุขภาพ: ลดตามอายุ เร่งหลัง 60 · ความสุข: กลับสู่ค่าพื้นฐานของคนนั้น ครึ่งชีวิต 3 ปี
// ความรู้: เพิ่มง่ายตอนเด็ก แล้วชะลอ · ความสัมพันธ์: จางลงถ้าไม่มีเหตุการณ์ดูแล
const healthDecay = (age) => (age <= 30 ? 0 : age <= 60 ? 0.005 : 0.005 + 0.0007 * (age - 60));
const HAPPY_PULL = 1 - 0.5 ** (1 / 3);
const knowledgeGain = (age) => (age <= 12 ? 3 : age <= 18 ? 2.5 : age <= 30 ? 1 : age < 60 ? 0.4 : 0);
const RELATION_FADE = 0.007;
export const ERA_GAP = 3;
// รอบจั่วหนึ่งจับเหตุการณ์จากกองสุ่มได้ด้วยโอกาสนี้ (เมื่อกองมีใบที่เกิดได้ · ปีหนึ่งจั่วหลายรอบตาม pace.mjs) แยกตามช่วงวัย — วัยรุ่น/หนุ่มสาวสั้นแต่เรื่องเยอะ
// ชราเป็นช่วงยาวสุด ถ้าถี่เท่ากันการ์ดจะล้นเพดานด่าน 4 (CARD_MAX ใน harness/gates.mjs)
export const POOL_CHANCE = { เด็ก: 0.3, วัยรุ่น: 0.5, หนุ่มสาว: 0.45, ทำงาน: 0.35, กลางคน: 0.35, ชรา: 0.3 };
// ตัวคูณรายได้ถาวรสะสมทั้งชีวิตอยู่ในเพดานนี้ — ผลซ้อนหลายครั้งไม่ทำให้รายได้หายหมดหรือพุ่งไร้ขอบ
export const INCOME_MULT = [0.1, 5];
// ผลเรื้อรังสะสมต่อค่าได้ไม่เกิน ±CHRONIC_MAX ระดับ · ไหลระดับละ CHRONIC_STEP หน่วยต่อปี · จางลงระดับละ 1 ทุก CHRONIC_FADE ปี
// สุขภาพไหลเบากว่าค่าอื่น: การตายอ่านสุขภาพตัวเดียว ค่าแรงกว่านี้ดึงอายุตายของบอทหลุดด่าน 3b · ค่าอื่นไม่แตะการตาย
const CHRONIC_MAX = 3;
const CHRONIC_STEP = { health: 0.35, happiness: 1, knowledge: 1, relations: 1, network: 1 };
const CHRONIC_FADE = 5;
// ค่าสถานะเอียงน้ำหนักต่อเนื่องทุกแต้ม (B112 · เจ้าของเคาะ) — v^((ค่า−50)/20) ตัดที่ ±2 ⇒ 70 = v และ 30 = 1/v เท่าแบบขั้นเดิม (เดิมคูณเฉพาะ ≥70 / ≤30)
// สุดทาง (≥90 / ≤10) = v² · โอกาสสำเร็จของตัวเลือกตัดที่ 5–95% (แบบต่างโลก B107b)
export const STAT_CURVE = { mid: 50, span: 20, cap: 2, okMin: 0.05, okMax: 0.95 };
export const statMul = (v, x) => v ** Math.max(-STAT_CURVE.cap, Math.min(STAT_CURVE.cap, (x - STAT_CURVE.mid) / STAT_CURVE.span));
const clamp = (v) => Math.max(0, Math.min(100, v));
// สุขต่ำมากทำอะไรก็ไม่เข้าหัว (B40): ความรู้ที่งอกเองรายปี + โอกาสสำเร็จของการ์ดเรียน/งาน คูณตามขั้น · เกณฑ์ = ต่ำกว่าค่าแรก
export const MOOD = [[15, 0.5], [30, 0.7]];
export const moodMul = (st) => MOOD.find(([below]) => st.happiness < below)?.[1] ?? 1;
const MOOD_CATS = ['work_money', 'study'];
// การ์ดที่แกนสร้าง (หางาน · ด่านเรียนต่อ) ไม่มีหมวด — นับเป็นเรียน/งานด้วย id
const moodCard = (ev) => !!ev && (MOOD_CATS.includes(ev.category) || ev.id === 'first_job' || ev.id?.startsWith('school_gate_'));
// สัญญากับมาร (B156): ยืมโชค = น้ำหนักทางสำเร็จคูณ luck จนถึงอายุที่สัญญาหมด (ยังโดนเพดาน okMax) · รอดตายได้ครั้งเดียวต่อชีวิต
// ราคาคือบาป mara_pact บนตัวเลือก (lint pact-shape) · st.pact อยู่กับชีวิตนี้ ไม่ส่งต่อรุ่น
export const PACT = { luck: 1.5, maxYears: 10, surviveText: 'ความตายเฉียดผ่านไปเหมือนมีใครเบี่ยงทางให้ ในหัวมีเสียงหัวเราะเบา ๆ ดังอยู่ครู่หนึ่ง' };
const pactLuck = (st) => (st.age < (st.pact?.luck ?? 0) ? PACT.luck : 1);
function signPact(st, p) {
  st.pact ??= {};
  if (p.luck) st.pact.luck = Math.max(st.pact.luck ?? 0, st.age + p.luck);
  if (p.survive && !st.pact.survive) st.pact.survive = true;
}
// น้ำหนักทางผลหลังเอียงตาม multipliers และอารมณ์ · การ์ดที่มีทั้งทางสำเร็จและไม่สำเร็จ ตัดโอกาสสำเร็จรวมไว้ okMin–okMax (B112) โดยปรับสองกลุ่มตามสัดส่วน
// (ไม่ดึงเลขสุ่มเพิ่ม · ป้าย % กับผลจริงใช้ตัวเดียวกัน)
// drop = ถอดเหตุตัวเดียวออกจากน้ำหนัก (whyPushes ใช้เทียบ) · ไม่ส่ง = น้ำหนักจริง
const outcomeWeights = (st, ev, c, drop) => {
  const mood = moodCard(ev) && drop !== 'stat:happiness' ? moodMul(st) : 1;
  const tree = drop === 'tree' ? 1 : lifeTreeRoll(st, ev?.category);
  const m = mood * (drop === 'karma' ? 1 : pactLuck(st)) * thaiSkillMul(st.skills, ev?.category) * tree;
  const w = c.outcomes.map((o) => o.weight * poolMultiplier(st, o.multipliers, drop) * (o.ok ? m : 1));
  const ok = w.reduce((a, x, i) => a + (c.outcomes[i].ok ? x : 0), 0);
  const all = w.reduce((a, x) => a + x, 0);
  if (ok <= 0 || ok >= all) return w;
  const p = ok / all;
  const q = Math.max(STAT_CURVE.okMin, Math.min(STAT_CURVE.okMax, p));
  if (q === p) return w;
  const kOk = q / p, kNo = (1 - q) / (1 - p);
  return w.map((x, i) => x * (c.outcomes[i].ok ? kOk : kNo));
};

// แรงดันของเหตุแต่ละตัวต่อทางที่ออกจริง = ln(โอกาสจริง / โอกาสเมื่อถอดเหตุนั้น) · บวก = ดันมาทางนี้ · ไม่ดึงเลขสุ่ม
// id: stat:<ค่า> · flag:<ธง> (สิ่งที่เคยเลือก) · tree (แขนงที่ทุ่มเท) · karma (บัญชี + สัญญากับมาร ห้ามเอาขึ้นจอ)
export function whyPushes(st, ev, c, o) {
  const i = c.outcomes.indexOf(o);
  const share = (w) => w[i] / w.reduce((a, x) => a + x, 0);
  const ids = new Set(['karma', 'tree']);
  if (moodCard(ev) && moodMul(st) !== 1) ids.add('stat:happiness');
  for (const x of c.outcomes) {
    for (const k of Object.keys(x.multipliers?.stats ?? {})) ids.add(`stat:${k}`);
    for (const f of Object.keys(x.multipliers?.flags ?? {})) if (st.flags[f]) ids.add(`flag:${f}`);
  }
  const real = share(outcomeWeights(st, ev, c));
  return [...ids].map((id) => ({ id, push: Math.log(real / share(outcomeWeights(st, ev, c, id))) }));
}

// คำของเหตุจากทะเบียน nature.yaml หมวด why (ชุดเดียวกับบรรทัด B41) · ค่าสถานะเลือกคำตามฝั่งของค่า · ไม่มีคำ = ไม่ขึ้นบรรทัด
function whyText(st, id) {
  const w = id && st.content.nature?.why;
  if (!w) return undefined;
  const [kind, key] = id.split(':');
  if (kind === 'stat') return w.stat?.[key]?.[st[key] >= STAT_CURVE.mid ? 'high' : 'low'];
  if (kind === 'flag') return w.flag?.[key];
  return w[kind];
}

// บรรทัด "เพราะ…" ของการ์ดผล (ใบ 65-18): คืน id เหตุเดียวที่จะบอกผู้เล่น หรือ null = ไม่ขึ้นบรรทัด
// pushes = ผลของ whyPushes
// ขั้นต่ำ ln 0.2 ≈ โอกาสของทางที่ออกสูงขึ้นราว 22% (เจ้าของเคาะ) · ทางไม่สำเร็จบอกเหตุเหมือนกัน
// เหตุอื่นต้องดันแรงเกินขนาดของกรรม ไม่ว่ากรรมดันตามหรือดันสวน (เจ้าของเคาะ) — กรรมแรงกว่าแล้วบอกเหตุอื่นจะพาเข้าใจผิด
export const WHY_MIN = 0.2;
export function pickWhy(pushes) {
  const karma = Math.abs(pushes.find((p) => p.id === 'karma')?.push ?? 0);
  const top = pushes.filter((p) => p.id !== 'karma').reduce((a, p) => (!a || p.push > a.push ? p : a), null);
  return top && top.push > WHY_MIN && top.push > karma ? top.id : null;
}

export function weighted(rng, items, weights) {
  let r = rng.next() * weights.reduce((s, w) => s + w, 0);
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r < 0) return items[i];
  }
  return items[items.length - 1];
}

// เริ่มทำงานเมื่อได้งานแรก (เลิกเรียนอายุไหนก็เริ่มอายุนั้น) จนเกษียณ — แกนเติมเงินเก็บและหน้าจอแสดงรายได้จากเกณฑ์เดียวกัน
export const RETIRE_AGE = 60;
// ตำแหน่งการเมืองเต็มเวลา (B40) ไม่เกษียณตามอายุ — ทำงานต่อจนแพ้เลือกตั้งหรือวางมือ
export const isWorking = (st, age = st.age) => st.workFrom !== null && age >= st.workFrom && age < (st.retiredAt ?? Infinity) && (age < RETIRE_AGE || officeFull(st));

// ช่วงเรียนที่การ์ดเห็น: ก่อนวัยเข้าเรียนยังไม่มีช่วงเรียน (ค่าเริ่ม primary รออยู่) · เลิกเรียนแล้ว = none
export const schoolOf = (st, age = st.age) => (st.school && age >= SCHOOL_FROM ? st.school : 'none');

// คำนำหน้าของนักเรียนเตรียมทหาร: "นรม." ตั้งแต่วันรายงานตัว แล้วเป็น "นตท." เมื่อได้ชุดปกติ (เจ้าของเคาะ 2026-11-11)
const CADET_TITLES = ['นรม.', 'นตท.'];
// ป้ายสถานะงานบนจอ: ก่อนมีงานไม่โชว์อาชีพ (อาชีพตอนเกิดเป็นของครอบครัว ใช้คิดเงินติดตัวเท่านั้น)
// ร่างทรง (world-overlap 20) เป็นธงนอกบันได: ต่อท้ายชื่องานจุดเดียว หัวการ์ด แผง สรุป และภาพแชร์จึงได้ครบ
export const sideJob = (st) => (st.flags?.medium ? ' · ร่างทรง' : '');
export function jobText(st, age = st.age) {
  return mainJobText(st, age) + sideJob(st);
}
function mainJobText(st, age) {
  if (st.workFrom === null) {
    // นตท. (สอบติดเตรียมทหาร) ใช้ track โรงเรียนนายร้อยชั่วคราว — ป้ายบนจอต้องเป็นนักเรียนเตรียมทหาร (เจ้าของเคาะ A 2026-11-06)
    // ช่วงแรกเป็น "นรม." (นักเรียนใหม่) ได้ชุดปกติแล้วเป็น "นตท." ทั้งสองแบบคือนักเรียนเตรียมทหาร (เจ้าของเคาะ 2026-11-11)
    if (CADET_TITLES.includes(st.title)) return 'นักเรียนเตรียมทหาร';
    if (st.school && age >= SCHOOL_FROM) return `กำลังเรียน${TRACKS[st.school].name}`;
    return age < SCHOOL_FROM ? 'ยังไม่เข้าเรียน' : 'ยังไม่ทำงาน';
  }
  // เกษียณก่อนกำหนด (fx.retire ตั้ง retiredAt) ไม่ต้องรอ 60 ถึงขึ้น "เกษียณ"
  return isWorking(st, age) || age < Math.min(RETIRE_AGE, st.retiredAt ?? Infinity) ? rankName(st) : `เกษียณ (เคยเป็น${rankName({ ...st, office: null })})`;
}

// เงินเก็บต่อปี เป็นบาทของปีนั้น: ค่าจ้างตามอาชีพ × ภาค ทั้งปี × อัตราออม (ใบ 14)
export function yearlySaving(st, year = st.birthYear + st.age) {
  const era = st.content.era;
  // ตัวคูณรายได้เป็นเรื่องของงาน คนที่เลิกทำงานแล้วหรือพ้นวัยทำงานจึงไม่โดน · คนก่อน 60 ที่ยังไม่เคยทำงานยังโดน
  const stopped = !isWorking(st) && (st.age >= RETIRE_AGE || (st.workFrom !== null && st.age >= st.workFrom));
  return monthlyIncome(st, year, stopped ? 1 : st.incomeMult, stopped ? 1 : undefined) * 12 * era.birth.saveRate;
}

// ตัวคูณระดับการใช้จ่าย (B29 · ใบ 52): คูณเฉพาะเงินเก็บที่เข้ากระเป๋าแต่ละปี — ไม่แตะ yearlySaving
// (ราคาการ์ด income_x/เงินติดตัวใช้ yearlySaving ตรง ๆ จึงเท่าเดิมทุกเกม) · normal = ×1 = ค่าเดิม
export const spendMult = (st) => st.content.spending?.levels?.[st.spendLevel]?.save_mult ?? 1;

// ค่าครองชีพตามขนาดบ้าน (ใบ 58): หักจากเงินเก็บรายปีเฉพาะหัวที่เกินบ้านขนาดฐาน · คู่ที่อยู่ด้วยกันช่วยหารได้ไม่เกินต้นทุน
// คืน 0 เมื่อบ้านไม่เกินฐาน/ไม่มีข้อมูลครอบครัว (เซฟเก่า · ชีวิตไม่มีลูก) = เงินเก็บเท่า main ทุกบิต · ไม่ดึงเลขสุ่ม
export function householdCost(st, year = st.birthYear + st.age) {
  const hh = st.content.spending?.household;
  if (!hh || !st.kin) return 0;
  const sp = st.kin.find((m) => m.role === 'spouse' && m.alive && spouseStatus(m) === 'together');
  const kids = st.kin.filter((m) => m.role === 'child' && m.alive && year - m.born < hh.child_until).length;
  const extra = 1 + (sp ? 1 : 0) + Math.min(hh.child_cap, kids) - hh.base_heads;
  if (extra <= 0) return 0;
  const income = yearlySaving(st, year) / st.content.era.birth.saveRate;
  const age = sp ? year - sp.born : -1;
  const help = sp && age >= hh.spouse_work[0] && age <= hh.spouse_work[1] ? hh.spouse_share : 0;
  return Math.max(0, extra * hh.per_head - help) * income;
}

// จ่ายไม่ไหว (ต้นทุนเกินเงินเก็บของปีนั้น) → ความสุข/สุขภาพ · นับปีติดกันเก็บใน st.hhShort (เซฟเก่าไม่มี = 0)
function householdStrain(st, cost, saved) {
  const hh = st.content.spending?.household;
  if (!hh || cost <= saved) { if (st.hhShort) st.hhShort = 0; return; }
  st.hhShort = (st.hhShort ?? 0) + 1;
  st.happiness = clamp(st.happiness - hh.short_happy);
  if (st.hhShort % hh.short_health_every === 0) st.health = clamp(st.health - hh.short_health);
}

// แถวเลือกระดับใช้จ่ายบนการ์ดทบทวนเงิน — ป้ายบอกแค่ทิศ ไม่บอกตัวเลข (ห้ามอ่านเป็นคำแนะนำการเงิน)
// อยู่นอก choices จึงไม่ขยับเลขตัวเลือกของการ์ดทบทวนเงิน · บอท/ผู้เล่นที่ไม่แตะแถวนี้ = ชีวิตเดิมทุกบิต
const dir = (v, up, down) => (v > 0 ? up : v < 0 ? down : null);
// ลำดับขั้นอ่านจากลำดับคีย์ใน spending.yaml · ขยับได้ทีละขั้นจากระดับปัจจุบัน (นิสัยจากวัยเด็กเริ่มที่ไม่ใช่ปกติได้)
const spendIdx = (st, id) => Object.keys(st.content.spending.levels).indexOf(id);
const spendLocked = (st, id) => Math.abs(spendIdx(st, id) - spendIdx(st, st.spendLevel ?? 'normal')) > 1;
// บอทที่ตั้งเป้าไกลเกินขั้นเดียว ก้าวไปทางเป้าทีละขั้นต่อการ์ด
export function spendToward(st, id) {
  const ids = Object.keys(st.content.spending.levels);
  const i = ids.indexOf(st.spendLevel ?? 'normal');
  return ids[i + Math.sign(ids.indexOf(id) - i)];
}
function spendRow(st) {
  const levels = st.content.spending?.levels;
  if (!levels) return null;
  return {
    cur: st.spendLevel ?? 'normal',
    levels: Object.entries(levels).map(([id, l]) => ({
      id,
      name: l.name,
      ...(spendLocked(st, id) && { locked: true }),
      fx: [dir(l.save_mult - 1, 'เงิน ↑', 'เงิน ↓'), dir(l.happy, 'ความสุข ↑', 'ความสุข ↓')].filter(Boolean).join(' · ') || 'เท่าเดิม',
    })),
  };
}

// เลือกระดับระหว่างการ์ดทบทวนเงินยังเปิดอยู่ · ผลลงตอนกดตัวเลือกของการ์ด (choose) — กดแถวซ้ำกี่ครั้งก็ได้ความสุขครั้งเดียว
export function chooseSpend(st, id) {
  if (!st.pending?.alloc) throw new Error('ยังไม่ถึงการ์ดทบทวนเงิน');
  if (!st.content.spending?.levels?.[id]) throw new Error('ระดับการใช้จ่ายไม่ถูกต้อง');
  if (spendLocked(st, id)) throw new Error('ขยับระดับการใช้จ่ายได้ทีละขั้น');
  st.pending.spend = id;
}

// หรูหราติดกันหลายช่วง สุขเพิ่มน้อยลงเรื่อย ๆ (luxury_decay ต่อครั้ง) · เปลี่ยนไประดับอื่น = เริ่มนับใหม่
function applySpend(st, id) {
  const sp = st.content.spending;
  const l = sp.levels[id];
  const streak = id === 'luxury' ? (st.luxuryStreak ?? 0) : 0;
  st.happiness = clamp(st.happiness + l.happy * sp.luxury_decay ** streak);
  st.luxuryStreak = id === 'luxury' ? streak + 1 : 0;
  // ลงบันทึกเฉพาะตอนเปลี่ยนระดับ — คงระดับเดิมทุก 5 ปีไม่ใช่เรื่องที่ควรขึ้นในสรุปชีวิต
  if (id !== (st.spendLevel ?? 'normal')) st.log.push({ id: 'spend', age: st.age, text: `ใช้จ่ายแบบ${l.name}` });
  st.spendLevel = id;
}

// รายได้/เดือนของชีวิตนี้: ค่าจ้างอาชีพ × ตัวคูณรายได้ถาวรจากเหตุการณ์
// รายได้/เดือนของชีวิตนี้: ค่าจ้างงาน (ขั้นในสายยศทับค่าจ้างอาชีพ) × ตัวคูณรายได้ถาวร
// ตำแหน่งการเมือง: ท้องถิ่นได้ค่าตอบแทนบวกจากงาน · เต็มเวลาได้อย่างที่มากกว่า (ลาออกจากงานเดิมไปนั่งตำแหน่ง)
// market = ตัวคูณของตลาด ใช้กับค่าจ้างงานเท่านั้น — ฐานหลังเกษียณส่ง 1 เพราะหารยอดรวมที่มีค่าตอบแทนตำแหน่งจะคลาด
export const monthlyIncome = (st, year = st.birthYear + st.age, mult, market) => workIncome(st, year, mult, market) + commPay(st, year);
// เฉพาะงานกับตำแหน่ง: ฐานเงินชดเชย/รายจ่ายเกษียณ/เทียบงานใหม่ — รายได้ชุมชนไม่หายไปกับงาน
export function workIncome(st, year = st.birthYear + st.age, mult = st.incomeMult, market = marketIncomeMult(st)) {
  const job = jobWage(st, year) * mult * market;
  if (!st.office) return job;
  return officeFull(st) ? Math.max(job, officePay(st, year)) : job + officePay(st, year);
}


// ตลาดในชีวิต (ใบ 52): จอกับบอทเรียกสองตัวนี้ · เปิดเฉพาะชีวิตโลกหลักที่ยังอยู่ ตั้งแต่ช่วงวัยใน market.yaml
function marketCtx(st) {
  const year = st.birthYear + st.age;
  const era = st.content.era;
  const at = (name) => STAGES.findIndex((x) => x.name === name);
  return {
    month: Math.max(monthlyIncome(st, year), minWage(era, yearKey(st), year) * era.finance.daysPerMonth),
    open: !!st.content.market && !st.dead && !st.trip && at(stageOf(st.age)) >= at(st.content.market.from_stage),
    working: isWorking(st),
    step: levelValue,
  };
}
export const shopList = (st) => marketList(st, marketCtx(st));
export const shopBuy = (st, id) => marketToll(st, marketBuy(st, id, marketCtx(st)));
export const shopBrew = (st, id) => marketToll(st, marketBrew(st, id, marketCtx(st)));
// โทษของของที่ใช้ติดกันนาน (ใบ 54): ลงเป็นค่าเรื้อรังเดิม บอกด้วยการ์ดผลครั้งเดียวปีที่เริ่มเสีย
function marketToll(st, toll) {
  if (!toll) return;
  applyEffects(st, { chronic: toll.chronic });
  if (toll.text) st.due.push({ kind: 'result', type: 'A', age: st.age, stage: stageOf(st.age), text: toll.text, tag: 'sick', ...resultSlot(st, 'sick') });
}

// ซื้อขณะการ์ดเปิดอยู่: เงิน/ค่าสถานะเปลี่ยน ช่องล็อกและช่องเงินบนการ์ดใบเดิมจึงต้องคิดใหม่ (แก้ในที่ ไม่สร้างการ์ดใหม่)
export function shopRefresh(st, card) {
  const p = st.pending;
  if (p?.warn && card.doctor) {
    const short = doctorShort(st);
    card.locked = card.choices.map((c) => (c === WARN.doctor && short > 0 ? 'เงินไม่พอ' : null));
    if (short > 0) card.moneyGap = card.choices.map((c) => (c === WARN.doctor ? short : null));
    else delete card.moneyGap;
    return card;
  }
  const ev = p?.res ? { ...resultSource(st, p.res.key, p.res.evId), choices: p.choices } : card.kind === 'event' && !card.search ? p : null;
  if (!ev?.choices) return card;
  for (const k of ['hints', 'hidden', 'moneyGap', 'loans', 'reluctant']) delete card[k];
  Object.assign(card, {
    ...choiceHints(ev, st),
    fx: ev.choices.map((c) => choiceFx(st, ev, c)),
    locked: ev.choices.map((c) => lockReason(st, c)),
    ...(ev.choices.some((c) => c.gate || c.show_if || c.hide_if || c.only_sex) && { hidden: ev.choices.map((c) => gateShut(st, c) || choiceHidden(st, c) || sexShut(st, c)) }),
    ...moneyShort(ev, st),
    ...reluctantField(st, ev),
  });
  // การ์ดผลที่ซื้อแล้วกดไม่ได้สักข้อ = กลับเป็นปุ่มถัดไป (แบบ openResult) กันการ์ดค้าง
  if (p.res && card.locked.every(Boolean)) {
    st.pending = null;
    for (const k of ['choices', 'hints', 'fx', 'locked', 'hidden', 'moneyGap', 'loans', 'reluctant']) delete card[k];
  }
  return card;
}

// heir = รุ่นถัดไปจากระหว่างชาติ (afterlife.mjs): จุดเกิด/ฐานะ/ค่าเริ่ม/บัญชีที่ส่งต่อ ทับค่าที่สุ่ม
// ยังดึงเลขสุ่มของโลกครบชุดเดิมก่อนทับ — ตำแหน่ง stream ของรุ่นถัดไปเหมือนชีวิตแรกทุกประการ
// B5 ทายาทจากการเกิด (เจ้าของเคาะ 2026-11-10 · 5.00% · from_age 0): ครอบครัวใหม่ (ชีวิตแรก / ไปเกิดบ้านอื่น) สุ่มว่าพ่อหรือแม่เคยรับราชการ
// ทางเป็นลูก/สายเลือด (heir.tier) = บ้านเดิม ไม่สุ่ม — ได้ธงก็ต่อเมื่อรุ่นก่อนถือธงจริง (afterlife heirFlags)
// stream แยกจาก seed เหมือนจังหวัด/พ่อแม่ — ไม่กินเลขสุ่มของโลก ลำดับชีวิตเดิมไม่เลื่อน · ค่าเป็นชั้น 1 (ลูก) แบบที่ heirFlags ส่ง
function birthHeirFlags(seed, content, heir) {
  if (heir?.tier) return {};
  const n = content.cadet?.numbers ?? {}, r = makeRng((seed ^ 0x7a3c11e5) >>> 0);   // salt ของ B5 เอง (ไม่ใช้ร่วมกับ stream อื่น)
  if (r.next() >= (n.heir_birth_p ?? 0)) return {};
  return { [r.next() < (n.heir_police_share ?? 0.5) ? 'police_family' : 'army_family']: 1 };
}

// ธงบ้านเกิด (ใบ 105): สุ่มเฉพาะเกิดใหม่ (ไม่มี heir) จาก stream แยก — ไม่กินเลขสุ่มของโลก · ทอยครบทุกธงเสมอ ลำดับเลขจึงไม่ขึ้นกับผลทอยก่อนหน้า
// ธงที่มี class_max ไม่ทอย อ่านจากฐานะที่สุ่มไว้แล้ว · ทายาทได้ธงจากชีวิตรุ่นก่อนผ่าน heir.homeFlags (afterlife.mjs) ไม่สุ่มซ้ำ
export function rollHomeFlags(content, seed, clsIdx) {
  const rng = makeRng(seed ^ 0xbb67ae85);
  const out = {};
  for (const [f, h] of Object.entries(content.home ?? {})) {
    if (h.p === undefined) continue;
    const hit = rng.next() < h.p;
    if (hit && !(h.not_with ?? []).some((o) => out[o])) out[f] = 1;
  }
  for (const [f, h] of Object.entries(content.home ?? {})) if (h.class_max !== undefined && clsIdx <= h.class_max) out[f] = 1;
  return out;
}

export function newLife(seed, content, heir = null) {
  const era = content.era;
  const rng = makeRng(seed);
  let birthYear = pickBirthYear(rng, era);
  let sex = rng.pick(SEXES);
  let region = pickRegion(rng, era.birth);
  const odds = classOdds(era.birth, regionRatio(era.birth, region.ses, birthYear));
  let cls = weighted(rng, CLASSES, odds.map((o) => o.p));
  if (heir) ({ birthYear, sex, region, cls } = heir);
  // จังหวัดสุ่มจาก stream แยกในภาคที่ได้ (B34) — ไม่กินเลขสุ่มของโลก · ทางเป็นลูกเกิดบ้านเดิม · เซฟเก่าไม่มีจังหวัด สุ่มซ้ำจาก seed ได้ค่าเดิม
  const province = heir?.province ?? pickProvince(makeRng(seed ^ 0xa54ff53a), era.birth, region.name);
  // ศาสนา (B93): ทายาทถือศาสนาของบ้าน · เกิดใหม่สุ่มตามจังหวัดจาก stream แยก ไม่แตะเลขสุ่มจังหวัด/โลก · คู่ครองและลูกถือศาสนาเดียวกับตัวเอก (ไม่มีช่องศาสนาต่อญาติ)
  const religion = heir?.religion ?? pickReligion(makeRng(seed ^ 0x3b9aca07), era.birth, province);
  // ค่าเริ่มสุ่มจาก stream แยก — ไม่กินเลขสุ่มของโลก ลำดับสุ่มการตายจึงเหมือนก่อนมีการสุ่มนี้
  const jit = makeRng(seed ^ 0x6a09e667);
  const s = Object.fromEntries(Object.entries(startStats(cls)).map(([k, v]) => [k, clamp(v + (jit.next() * 2 - 1) * START_JITTER + (heir?.bonus[k] ?? 0))]));
  const occupation = (heir?.occupation && era.finance.occupations.find((o) => o.id === heir.occupation)) ?? prayJob(era, heir?.wishBirth, seed, cls, pickOccupation(era, seed, cls));
  // พ่อแม่ใช้ stream แยก — การมีพ่อแม่ไม่กินเลขสุ่มของโลก ลำดับสุ่มการตายของตัวเองจึงไม่ขยับ
  // อายุพ่อแม่ตอนเกิดเป็นค่าตั้งของเกม (ยังไม่มีข้อมูลอายุแม่ตอนคลอดรายยุคในชุดข้อมูล)
  const famRng = makeRng(seed ^ 0x3c6ef372);
  const motherAge = prayMother(heir?.wishBirth, seed, famRng.int(18, 40));
  const parents = heir?.parents ?? [
    { sex: 'หญิง', age: motherAge, alive: true },
    { sex: 'ชาย', age: motherAge + famRng.int(0, 8), alive: true },
  ];
  const dlc = dlcStamp(heir?.dlc ?? getDlcDefault());
  const st = {
    rng,
    seed,
    content,
    birthYear,
    sex,
    // heir ของ harness ไม่มี lineage — ไม่มีรุ่นก่อนให้เลี่ยงชื่อ
    // ทางในตระกูลเกิดเป็นลูก/หลานจริงที่มีชื่ออยู่แล้ว (B36a) — คงชื่อเดิมของเขา
    name: heir?.name ?? pickName(seed, sex, birthYear, era.names, (heir?.lineage ?? []).map((l) => l.name)),
    // ชื่อจริงของตัวเอกเท่านั้น (ญาติ/ผังตระกูลใช้ชื่อเล่น) · ทายาทได้ชื่อจริงใหม่จาก seed ของชีวิตตัวเอง
    realName: pickRealName(seed, sex, birthYear, era.names),
    region: region.name,
    province,
    religion,
    ses: region.ses,
    cls,
    // ก่อนได้งาน occupation = อาชีพของครอบครัว เป็นฐานของเงินในผลการ์ด (income_x) · ได้งานแล้วเปลี่ยนเป็นงานของตัวเอง
    occupation: occupation.id,
    occupationName: occupation.name,
    familyOcc: occupation.id,
    // บ้านสายยศ (afterlife ส่งมาเมื่ออาชีพสุดท้ายของพ่อแม่เป็นขั้นยศ) · ไม่มีคีย์ = สืบต่อด้วยอาชีพบ้านตามปกติ
    ...(heir?.familyLadder && { familyLadder: heir.familyLadder }),
    workFrom: null,
    // สายยศ/ตำแหน่ง (B40 · rank.mjs): ขั้นในสายอาชีพ · ตำแหน่งการเมือง · บำนาญต่อปีเป็นบาทค่าเงินปีเกิด
    ladder: null,
    office: null,
    pension: 0,
    // ช่วงเรียนปัจจุบัน (null = เลิกเรียนแล้ว) · วุฒิที่จบจริง (null = ยังไม่จบอะไร)
    school: 'primary',
    edu: null,
    needJob: false,
    // สัดส่วนเงินต่อสินทรัพย์ ปรับคืนทุกต้นปี · ก่อนการ์ดจัดสรรใบแรกเงินอยู่ในเงินฝาก
    alloc: { deposit: 1 },
    lastAllocYear: null,
    // ยอดสุทธิตอนตาย ให้ระหว่างชาติ/รุ่นถัดไป (B06) อ่าน — มีค่าเมื่อตายแล้วเท่านั้น
    estate: null,
    age: 0,
    health: s.health,
    happiness: s.happiness,
    knowledge: s.knowledge,
    relations: s.relations,
    network: s.network,
    money: 0,
    // หนี้รายก้อน (B08b) แยกจากเงิน · เงินติดลบยังเป็นหนี้เงินกู้ทบดอกแบบเดิม (จ่ายงวดไม่พอ = เงินติดลบ)
    debts: [],
    // ปีติดกันที่หนี้สุทธิเกินเกณฑ์ล้มละลาย · จำนวนครั้งที่ล้มละลาย
    debtYears: 0,
    bankruptcies: 0,
    // รายได้ทั้งปีของปีสุดท้ายที่ทำงาน เป็นบาทค่าเงินปีเกิด — ฐานรายจ่ายหลังเกษียณและเกณฑ์ล้มละลายของคนเกษียณ
    retireBase: null,
    // เส้นสุขภาพของชีวิตนี้ถ้าไม่มีเหตุการณ์ใดเลย — ตัวคูณการตายวัดจากส่วนต่างกับเส้นนี้
    healthNatural: s.health,
    // อยู่ใต้เกณฑ์เตือนแล้ว (B160) — เกิดมาใต้เกณฑ์ไม่นับว่าตก
    lowWarned: s.health <= WARN.human,
    // บัญชีบุญบาปซ่อน — ห้ามส่งออกไปกับการ์ดหรือ statsOf
    ledger: heir?.ledger ?? newLedger(),
    // ภาวนาที่ยกมา: พรหมนับเฉพาะที่ทำในชาตินี้
    ...(heir?.ledger?.byCat.bhavana > 0 && { bhavanaIn: heir.ledger.byCat.bhavana }),
    // ที่มาของบัญชีชาตินี้ตามอายุ (B26) — บัญชีที่พกมาจากชาติก่อนไม่มีรายการ
    deeds: [],
    // รุ่นที่เท่าไรของตระกูล + บันทึกรุ่นก่อน · มรดกจากรุ่นก่อนที่ยังไม่ถึงอายุรับ (ทางเป็นลูก)
    gen: heir?.gen ?? 1,
    // ชื่อเสียงตระกูล 0–3 (B95b) ส่งต่อจากรุ่นก่อน · การ์ดเอียงตาม multipliers.family_fame
    fame: heir?.fame ?? 0,
    // ขั้นชุมชนที่รับต่อ (commHeir) · own 0 = ยังไม่ได้สร้างเอง จึงไม่มีรายได้
    ...(heir?.commLvl && { comm: { good: {}, years: 0, lvl: heir.commLvl, own: 0, pay: 0, ...(heir.commRelay && { relay: true }) } }),
    // ค่าซ้อนทับของตระกูล (overlapOf) — ใส่ช่องเฉพาะเมื่อ > 0 ⇒ ตระกูลที่ไม่เคยข้ามโลกได้สถานะเท่าเดิมทุกไบต์ · เซฟเก่าไม่มีช่อง = 0
    ...(heir?.overlap && { overlap: heir.overlap }),
    ...(heir?.worldSeen && { worldSeen: heir.worldSeen }),
    // ก้อน DLC ที่ล็อกของตระกูลนี้ · ทายาทรับต่อจากรุ่นก่อน · ปลดครบ = ไม่มีช่อง (ไบต์เท่าเดิม) · ทายาทที่ไม่ส่ง dlc ใช้ค่าเริ่ม
    ...(dlc && { dlc }),
    // ความจำข้ามชาติ (past.mjs) + อาชีพที่ติดพรสวรรค์มา — ชีวิตแรกไม่มีช่อง
    ...(heir?.past && { past: heir.past }),
    ...(pastTalent(heir?.past) && { talent: pastTalent(heir.past) }),
    // คนตายที่ตระกูลจำได้ (deadKinOf) — มีเฉพาะตระกูลค่าซ้อน > 0 · เซฟเก่าไม่มีช่อง = ยังไม่มีผีญาติ
    ...(heir?.deadKin && { deadKin: heir.deadKin }),
    // ชิ้นที่พกข้ามชาติ แล้วของตกทอดจากรุ่นก่อน (ใบ 25) · ไม่มีของ = ไม่มีช่อง items เหมือนชีวิตที่ยังไม่เคยได้ของ
    ...((heir?.keep || heir?.heirloom) && { items: packItems(content.items, [heir.keep, heir.heirloom].filter(Boolean).map((x) => x.id)) }),
    lineage: heir?.lineage ?? [],
    legacy: heir?.legacy ?? null,
    // จดหมายคำฝากของรุ่นก่อน (afterfall-3) {age, from, cause, by} — ออกหลังมรดกถึงมือเท่านั้น
    letter: heir?.letter ?? null,
    // อายุที่ธงแต่ละตัวติดครั้งแรก — ระหว่างชาติอ่านอายุตอนมีลูก
    flagAge: {},
    omenTone: null,
    omenAge: null,
    flags: {},
    // ธงของรุ่นก่อนที่ทายาทได้รู้ {ธง: ชั้น} — แยกจาก flags เพราะ flags คือสิ่งที่ตัวเองเคยทำ (ฉายา/ความเสี่ยงตายอ่านอยู่)
    // B5: ทางเป็นลูก/สายเลือด = ธงจากรุ่นก่อนเท่านั้น · ครอบครัวใหม่ (afterlife ส่ง {} มา) = สุ่มทายาทจากการเกิด
    parentFlags: heir?.tier ? heir.parentFlags ?? {} : { ...(heir?.parentFlags ?? {}), ...birthHeirFlags(seed, content, heir) },
    // ธงบ้านเกิด {ธง: 1} — เล่าที่การ์ดเกิด · การ์ดเด็กอ่านด้วย when.home_flags · เซฟเก่าไม่มีช่อง = ไม่มีธง (อ่านแบบ ?.)
    homeFlags: heir ? (heir.homeFlags ?? {}) : rollHomeFlags(content, seed, CLASSES.indexOf(cls)),
    // สกิลที่พกมาจากคลัง [{ id, lv }] (06s) ใช้ทั้งชีวิตนี้และชาติต่างโลกที่ตามมา · ไม่พก = ไม่มีช่อง (state เท่าก่อนมีสกิลข้ามชาติ)
    ...(heir?.skills?.length && { skills: heir.skills }),
    // ค่าที่ได้จากช่องพกที่ไม่ใช้ (ใบ 201) — การ์ดเกิดบอกเป็นคำ · เซฟเก่าไม่มี = ไม่มีบรรทัด
    ...(heir?.spare && { spare: heir.spare }),
    // ข้อห้ามตระกูล {ชนิด: ระยะรุ่น} (dynasty-3) — แยกจาก parentFlags เพราะถือได้ไกลกว่าเพดาน tier · เซฟเก่าไม่มีช่องนี้ อ่านแบบ ?.
    taboos: heir?.taboos ?? {},
    // นัดรอได้ที่ค้างตอนรุ่นก่อนตาย (ใบ 145) ออกการ์ดฝั่งทายาทตั้งแต่ปีถัดจากที่เริ่มเล่น แล้วรอจนเงื่อนไขครบ
    scheduled: (heir?.pending ?? []).map((event) => ({ event, age: (heir.start?.age ?? 0) + 1, wait: true })),
    baseHappiness: s.happiness,
    // ราคาปีนี้เป็นกี่เท่าของปีเกิด
    price: 1,
    trail: [],
    // ค่าสถานะรายปีทั้งชีวิต (B38a) — แยกจาก trail เพราะ trail ออกไปกับการ์ดสรุปช่วงวัยอยู่แล้ว
    statTrail: [],
    // ฐานะ 10 ระดับต้นช่วงวัย (B95 กราฟตระกูล) — จุดแรก = ฐานะบ้านตอนเกิด
    standing: [{ age: 0, cls: CLASSES.indexOf(cls) }],
    due: [],
    queue: [],
    done: {},
    dead: false,
    pending: null,
    advance: false,
    cards: 0,
    log: [],
    // ค่าตอนเริ่มช่วงวัยปัจจุบัน — การ์ดเปลี่ยนช่วงเล่าว่าช่วงที่ผ่านมาเปลี่ยนไปเท่าไร
    stageMark: null,
    lastEraAge: null,
    // อายุล่าสุดที่จับกองสุ่มแล้ว — กันจับซ้ำเมื่อการ์ดอายุเดียวกันทำให้ลูปค้นซ้ำ
    poolAge: null,
    poolOwed: 0,
    incomeMult: 1,
    chronic: {},
    // อายุที่ระดับเรื้อรังของค่านั้นเปลี่ยนล่าสุด — นับรอบจางจากจุดนี้
    chronicAge: {},
    // เหตุการณ์ที่ออกแล้ว: จำนวนครั้ง + อายุครั้งล่าสุด ให้ใบที่ตั้ง repeat ออกซ้ำตามช่วงเว้น
    fired: {},
    parents,
    famRng,
    // สาเหตุตาย + นัดป่วยก่อนตาย (B110) — stream แยก ชีวิตที่รอดทุกปีไม่ทำให้ลำดับสุ่มของโลกขยับ
    causeRng: makeRng(seed ^ 0x9b05688c),
    terminal: null,
    cause: null,
    // สาเหตุ+นัดป่วยของพ่อแม่/ญาติ (B110 ชิ้น 2) — stream แยกจาก famRng/kinRng ที่ตัดสินว่าตายปีไหน ลำดับสุ่มเดิมจึงไม่ขยับ
    kinCauseRng: makeRng(seed ^ 0xc1059ed8),
    // โรคที่พ่อ/แม่จากไปด้วยและถ่ายทอดได้ (HEREDITARY) — คูณความเสี่ยงโรคนั้นของชีวิตนี้
    heredity: [],
    // คู่ครอง/ลูก/หลานที่เป็นคนจริง (B36a · family.mjs) — stream kinRng แยกจากโลกและจากพ่อแม่
    ...newKin(seed),
  };
  nameParents(st);
  // พ่อ/แม่ที่จากไปก่อนเราเกิด (ทางในตระกูล) เป็นประวัติครอบครัวตั้งแต่แรก
  for (const p of st.parents) if (!p.alive) inherit(st, p.cause);
  // สืบสายเลือดหรือเกิดเป็นลูกหลานไม่สุ่ม · เกิดใหม่บ้านอื่นกับเล่นต่อเป็นศิษย์สุ่มได้ (decisions 1414 1448)
  // ลูกของคนที่ตายทั้งยังขัดหนี้รับหนี้ต่อ (decisions 1415 1416) — ไม่ทอย
  if (heir?.parentFlags?.[DEBT_BOND] || ((!heir || heir.freshHome) && debtBondAtBirth(seed, cls))) st.flags[DEBT_BOND] = true;
  petsAtBirth(st, heir, CLASSES.indexOf(cls));
  sibsAtBirth(st, heir);
  cohortAtBirth(st);
  if (heir?.start) skipToAge(st, heir.start.age);
  // วิชาลับที่ได้รับมา (tld 783): เริ่มกลางวัยได้ทันที · เกิดเป็นทารกได้ตอนถึงอายุเริ่มฝึก
  if (heir?.secret) {
    if (heir.start) craftGift(st, st.content.craft, heir.secret, st.age);
    else st.secretDue = heir.secret;
  }
  // บ้านที่รับมาเป็นของผู้ใหญ่ ไม่ใช่ของเด็ก — ธงขึ้นเมื่ออายุถึง · ช่องมีเฉพาะทายาทที่ได้บ้าน
  if (heir?.house) st.houseDue = true;
  inheritHouse(st);
  // เริ่มกลางวัย = เงินของบ้านเป็นบาทของปีที่เริ่ม (yearlySaving อ่านปีจาก st.age)
  st.money = era.birth.startMoney[CLASSES.indexOf(cls)] * yearlySaving(st);
  // การ์ดเปิดชีวิตมาก่อนการ์ดมรดกตอนแรกเกิด — ต้องเล่ามรดกก่อน receiveLegacy ล้าง st.legacy
  st.due.push(introCard(st, heir));
  // ทางเป็นลูก legacy.age >= 0 ⇒ อายุ 0 ได้ผลเท่าเดิม · เริ่มกลางวัย มรดกถึงมือปีที่เริ่ม (รุ่นก่อนตายปีนี้)
  if (st.legacy && st.legacy.age <= st.age) receiveLegacy(st, birthYear + st.age, stageOf(st.age));
  if (st.age > 0 && st.letter && !st.letter.read && !st.legacy && st.age >= st.letter.age) receiveLetter(st);
  receiveSibFeud(st);
  // นิทานที่เคยฟัง (ใบ 24) · คำเรียกตามฝั่งมากับ legacy.from · การ์ดไม่มีผล ไม่ดึงเลขสุ่ม
  if (heir?.tale) st.due.push({ kind: 'result', type: 'A', age: st.age, stage: stageOf(st.age), text: retoldTale(heir.legacy.from, heir.tale), tag: 'tale' });
  if (heir?.start) startSchool(st, birthYear + st.age, heir.kidPath);
  st.trail.push({ year: birthYear + st.age, money: Math.round(st.money) });
  st.statTrail.push(statPoint(st));
  st.stageMark = markStage(st);
  lifeTreeBorn(st, heir?.treeParent);
  naturePoint(st, heir?.nature, st.content.nature?.heir_nature);
  if (heir?.gates?.length) st.gates = [...heir.gates];
  overlapPlan(st);
  driftPlan(st);
  cohortPlan(st);
  return st;
}

const statPoint = (st) => ({ age: st.age, ...Object.fromEntries(STAT_KEYS.map((k) => [k, Math.round(st[k])])) });

// กราฟทั้งชีวิตบนบันทึกการตาย (B38a): ค่าสถานะ + เงินรายปีตั้งแต่เกิดถึงตาย · จุดเก็บตอนขึ้นอายุ
// จุดสุดท้ายแทนด้วยค่า ณ ตอนตาย — เหตุการณ์ปีสุดท้ายจึงไม่หายจากกราฟ · ไม่แตะ state การ์ดตายสร้างซ้ำได้
function lifeSeries(st) {
  const stats = st.statTrail.filter((p) => p.age < st.age);
  stats.push(statPoint(st));
  const money = st.trail.map((p) => ({ age: p.year - st.birthYear, money: p.money })).filter((p) => p.age < st.age);
  money.push({ age: st.age, money: Math.round(st.money) });
  return { stats, money };
}

function markStage(st) {
  return { age: st.age, stage: stageOf(st.age), price: st.price, money: st.money, ...Object.fromEntries(STAT_KEYS.map((k) => [k, st[k]])) };
}

// บรรทัดสภาพโลกของสรุปช่วงวัย (โลกซ้อนทับขั้น 3 ขึ้นไป) เลือกตามช่วงที่เพิ่งจบ ไม่สุ่ม
const WORLD_RECAP = {
  'เด็ก': 'เด็กในซอยเล่นเป็นนักล่ากันจนเย็น ไม่มีใครยอมเป็นตัวมอนสเตอร์',
  'วัยรุ่น': 'ใต้ป้ายรับสมัครนักล่ามีชื่อคนที่ไม่ได้กลับออกมาเขียนต่อกันยาว เพื่อนบางคนยืนอ่านอยู่นาน',
  'หนุ่มสาว': 'ป้ายบ้านเช่าเขียนว่าห่างจากเกตกี่ป้ายรถ คนมาดูถามข้อนี้ก่อนถามค่าเช่า',
  'ทำงาน': 'เกตเปิดขวางทางไปทำงาน คนก็แค่ฝากบอกกันว่าวันนี้เข้าสาย',
  'กลางคน': 'แม่ค้าตั้งแผงหน้าเกตแต่เช้า ขายข้าวห่อให้ทีมที่รอเข้า',
  'ชรา': 'ตกค่ำมีเงาคนมานั่งที่ชานบ้าน ทุกคนเห็น จึงตักข้าวเผื่อไว้อีกจาน',
};

// สรุปช่วงวัยที่เพิ่งจบ: ตัวเลือกที่เลือก + ค่าสถานะ/เงินต้นช่วง → ตอนนี้ · อ่าน state ล้วน ไม่ดึงเลขสุ่มของโลก
// ไม่มีค่าบัญชีบุญบาป — การ์ดทุกใบถูก harness ตรวจรั่ว
// lastAge = อายุสุดท้ายของช่วง: การ์ดเปลี่ยนช่วงออกตอนขึ้นอายุแรกของช่วงใหม่แล้ว
function stageRecap(st, lastAge) {
  const m = st.stageMark;
  // ไม่เล่าผลตอบแทนรายปีของสินทรัพย์ — ตัวเลขรายปีอ่านเหมือนคำแนะนำลงทุน · ผลรวมยังเห็นในเงินต้นช่วง → ตอนนี้
  const items = st.debts.map((d) => `${debtLabel(st, d)} ค้าง ${Math.round(d.balance).toLocaleString('en-US')} บาท`);
  return {
    items,
    moneySeries: st.trail.filter((p) => p.year >= st.birthYear + m.age),
    stage: m.stage,
    ...(overlapStageOf(st) >= 3 && { world: WORLD_RECAP[m.stage] }),
    fromAge: m.age,
    toAge: lastAge,
    picks: st.log.filter((x) => x.age >= m.age).map(({ age, text }) => ({ age, text })),
    stats: STAT_KEYS.map((k) => ({ key: k, label: STAT_LABELS[k], from: m[k], to: st[k] })),
    money: { from: Math.round(m.money), to: Math.round(st.money) },
  };
}

// ความแรงของผลทางหนึ่งเป็นแต้มเดียว (ระดับค่าสถานะ + เรื้อรัง + เงิน + รายได้) ใช้วัดความกว้างของผลสุ่ม
// อ่านเนื้อหาล้วน ไม่อ่าน state — ป้ายเสี่ยงจึงไม่บอกค่าที่ซ่อนอยู่ เช่นบัญชีบุญบาปที่เอียงผล
function outcomeScore(o) {
  const fx = o.effects ?? {};
  let s = 0;
  for (const k of STAT_KEYS) s += fx[k] ?? 0;
  for (const v of Object.values(fx.chronic ?? {})) s += v;
  const m = fx.money;
  if (m) s += m.unit === 'income_x' ? Math.sign(m.amount) * Math.min(3, Math.max(1, Math.round(Math.abs(m.amount)))) : Math.sign(m.amount ?? m) * 2;
  if (fx.income_mult) s += fx.income_mult > 1 ? 2 : -2;
  if (fx.edu_up) s += 1;
  return s;
}
// เกณฑ์แบ่งความกว้างของผล (แต้มสูงสุด − ต่ำสุด) เป็น 3 ระดับที่ผู้เล่นเห็น
export const RISK = [[2, 'เสี่ยงต่ำ'], [5, 'เสี่ยงกลาง'], [Infinity, 'เสี่ยงสูง']];
export function riskLabel(outcomes) {
  const s = outcomes.map(outcomeScore);
  const spread = Math.max(...s) - Math.min(...s);
  return RISK.find(([max]) => spread <= max)[1];
}

// ป้ายผลบนตัวเลือก (ใบ 07): ผลคงที่ = ↑/↓ · ค่าที่เหตุการณ์ซ่อน = ? · หวยสายลี้ลับ = ? เสมอ (ใบ 12)
// ผลสุ่มที่มีทางสำเร็จ (ok) = % สำเร็จ · ผลสุ่มที่ไม่มีทางสำเร็จ = ระดับเสี่ยงจากความกว้างของผล
function choiceFx(st, ev, c) {
  if (ev.belief?.kind === 'lottery_numen') return '?';
  const fixed = fixedFx(ev, c);
  if (!c.outcomes?.length) return fixed;
  return [fixed, outcomeFx(st, c, ev)].filter(Boolean).join(' · ');
}

// ทางที่เอียงด้วยบัญชีบุญบาปโชว์ ? — % จะบอกยอดบัญชีที่ต้องซ่อนจนตาย
function outcomeFx(st, c, ev) {
  if (!c.outcomes.some((o) => o.ok)) return riskLabel(c.outcomes);
  if (c.outcomes.some((o) => o.multipliers?.karma || o.multipliers?.wish)) return 'สำเร็จ ?';
  return `สำเร็จ ~${successPct(st, c, ev)}%`;
}

// โอกาสได้ทางสำเร็จ ปัดเป็นขั้น PCT_STEP ไม่โชว์ 0/100 · ผลของตัวเลือกลงก่อนสุ่มทาง (choose)
// จึงคิดบนค่าหลังผลตัวเลือกในสำเนา ไม่แตะ state จริง
export const PCT_STEP = 5;
// ค่าดิบไม่ปัด — harness ที่วัดผลเอียงเล็ก ๆ (ผลเบาสกิล k) เห็นต่างกันต่ำกว่าขั้นป้าย
export function successP(st, c, ev = null) {
  const fx = c.effects ?? {};
  const p = { ...st, flags: { ...st.flags } };
  for (const k of STAT_KEYS) if (fx[k]) p[k] = clamp(p[k] + levelValue(fx[k]));
  for (const f of c.sets_flags ?? []) p.flags[f] = true;
  for (const f of c.clears_flags ?? []) delete p.flags[f];
  const w = outcomeWeights(p, ev, c);
  return w.reduce((s, x, i) => s + (c.outcomes[i].ok ? x : 0), 0) / w.reduce((s, x) => s + x, 0);
}
export function successPct(st, c, ev = null) {
  const r = successP(st, c, ev);
  return Math.max(PCT_STEP, Math.min(100 - PCT_STEP, Math.round((r * 100) / PCT_STEP) * PCT_STEP));
}

function fixedFx(ev, c) {
  const hidden = [...(ev.hidden ?? []), ...(c.hidden ?? [])];
  const fx = c.effects ?? {};
  const out = [];
  for (const k of [...STAT_KEYS, 'money']) {
    if (!fx[k]) continue;
    if (hidden.includes(k)) { out.push('?'); break; }
    const sign = k === 'money' && typeof fx[k] === 'object' ? Math.sign(fx[k].amount) : Math.sign(fx[k]);
    // ช่องว่างไม่ตัดบรรทัด: ลูกศรต้องติดชื่อค่า ไม่หล่นไปบรรทัดใหม่
    out.push(`${k === 'money' && fx[k].grey ? 'เงินเทา' : STAT_LABELS[k]}\u00a0${sign > 0 ? '↑' : '↓'}`);
  }
  if (fx.invest) out.push('ลงทุน');
  if (fx.grey_seize) out.push('เงินเทาถูกยึด');
  if (fx.grey_launder) out.push('ฟอกเงินเทา');
  if (fx.debt) out.push(`กู้${debtName(fx.debt.kind)}`);
  if (fx.settle) out.push(`ปิด${debtName(fx.settle)}`);
  if (fx.complain) out.push('ร้องเรียนดอกโหด');
  if (fx.income_mult) out.push(`รายได้\u00a0${fx.income_mult > 1 ? '↑' : '↓'}`);
  if (fx.edu_up) out.push('วุฒิ\u00a0↑');
  if (fx.severance) out.push('ได้เงินชดเชย');
  if (fx.retire) out.push('เกษียณ');
  if (fx.care_plan) out.push('เงิน\u00a0↓\u00a0ทุกปี', 'ทรุดช้าลง');
  for (const [k, v] of Object.entries(fx.chronic ?? {})) out.push(`${STAT_LABELS[k]}\u00a0${v > 0 ? '↑' : '↓'}\u00a0ระยะยาว`);
  return out.join(' · ');
}

// โอกาสตายภายในปีนี้ = ตารางชีพจริงของปีปฏิทินนั้นตามอายุ/เพศ × ตัวคูณจากสุขภาพ (ใบ 03) × ตัวคูณกรรม (ใบ 09)
// ตัวคูณอิงส่วนต่างจากเส้นสุขภาพตามธรรมชาติของชีวิตนั้น ไม่ใช่ค่าคงที่ — ชีวิตที่ไม่มีเหตุการณ์จึงได้ qx จริงพอดี
// และสุขภาพที่ไหลลงตามวัยไม่ถูกนับซ้ำกับ qx ที่สูงขึ้นตามวัยอยู่แล้ว · สุขภาพแย่เพิ่มความเสี่ยงแรงกว่าสุขภาพดีลด
export function healthMultiplier(st) {
  const d = st.health - (st.healthNatural - (st.frail ?? 0));
  return d < 0 ? 1 - d / 50 : Math.max(0.6, 1 - d / 150);
}

// อายุร่างกาย = อายุไทย + ปีที่อยู่ต่างโลก (B68m) — ปีปฏิทินยังตามอายุไทย · ชีวิตที่ไม่ข้ามโลกไม่มี st.away
// ทุกที่ที่อ่านตารางชีพ/สัดส่วนสาเหตุ/ช่วงป่วยใช้อายุนี้ (B110) ไม่งั้นคนกลับจากต่างโลกตายตามอายุไทย
const bodyAge = (st) => st.age + (st.away ?? 0);

// หลอดรายปี (ใบ 190 · decisions 324 328 337) หลังไหลตามวัย: แผลจากเหตุเฉียบพลันฟื้นคืนหาเส้น · ส่วนเกินเส้นจางช้า ส่วนขาดอื่นฟื้นช้าเท่ากัน
// ความแก่ (สาเหตุ other) กดหลอดเงียบไม่ฟื้น ไม่มีการ์ด · เส้นที่ผู้เล่นเห็น = เส้นธรรมชาติ − ส่วนแก่ · ไม่ดึงเลขสุ่ม
// ของบำรุงที่สวม (ใบ 197) บวกหลังจางส่วนเกิน · catchUp = ปีที่หายไปต่างโลก ไม่บวก (ยังไม่ได้เคาะว่านับ)
function barYear(st, catchUp = false) {
  const line = st.healthNatural - (st.frail ?? 0);
  if (st.wound > 0) {
    const back = st.wound * HIT.heal;
    st.wound -= back;
    if (st.health < line) st.health = clamp(Math.min(line, st.health + back));
  }
  if (st.health > line) st.health = clamp(st.health - (st.health - line) * HIT.excessFade);
  // โรคเรื้อรังที่ตรวจเจอแล้วไม่ฟื้นเข้าหาเส้น — ไม่งั้นหลอดที่ลดทีละปีถูกดึงกลับจนไม่หมดตามนัด
  else if (st.health < line && !st.terminal?.told) st.health = clamp(st.health + (line - st.health) * HIT.mend);
  const care = st.items?.wear.care;
  if (care && !catchUp) st.health = clamp(st.health + st.content.items.list[care].yearly.health);
  const era = st.content.era;
  const py = protoYear(era, yearKey(st), st.birthYear + st.age);
  const age = bodyAge(st);
  if (age >= MAX_AGE || qx(era, st.sex, py, age) >= 1) return;
  const want = st.healthNatural * Math.min(FRAIL_CAP, frailOf(st, st.birthYear + st.age, age));
  if (want > (st.frail ?? 0)) {
    st.health = clamp(st.health - (want - (st.frail ?? 0)));
    st.frail = want;
  }
}

// ส่วนเหตุของปีนี้ (ใบ 190): โรคเรื้อรังส่วนที่ยังไม่มีนัด (เด็กเล็ก) ตายตรงตามเดิม · เหตุเฉียบพลันเป็นโอกาสเกิดเหตุที่กดหลอด
// ตัวคูณมีแค่กรรม — สุขภาพมีผลผ่านหลอดที่เหลือตอนโดนกดแทน
function yearHazards(st, py, age) {
  const keys = st.content.era.causes.keys;
  const hz = causeHazards(st, py, age, karmaMultiplier(st.ledger));
  // เด็กเล็กยังไม่มีนัดจากปีก่อนครบทุกระยะ — ส่วนที่นัดไม่ถึงของโรคเรื้อรังตายปีนี้เลย
  const span = ILL_YEARS[1] - ILL_YEARS[0] + 1;
  const unscheduled = (span - Math.max(0, Math.min(span, age - ILL_YEARS[0] + 1))) / span;
  const chronic = hz.map((x, j) => (CHRONIC.includes(keys[j]) ? x * unscheduled : 0));
  // ส่วนแก่เกินเพดานหลอด (ใบ 384) ตายตรงเป็น other แทนการกดหลอด
  const frail = frailOf(st, st.birthYear + st.age, age);
  const oj = keys.indexOf('other');
  if (frail > FRAIL_CAP && oj >= 0) chronic[oj] = hz[oj] * ((frail - FRAIL_CAP) / frail);
  const acute = hz.map((x, j) => (isAcute(keys[j]) ? x : 0));
  const cSum = chronic.reduce((s, x) => s + x, 0);
  const event = Math.min(1 - cSum, acute.reduce((s, x) => s + x, 0) / HIT_KILL);
  return { keys, hz, chronic, acute, cSum, event };
}
// โอกาสที่เหตุหนึ่งครั้งฆ่าคนที่หลอดเหลือ h (hit สุ่มเท่ากันช่วง lo–hi เท่าของเส้นธรรมชาติ)
const hitKills = (st) => Math.max(0, Math.min(1, (HIT.hi - st.health / Math.max(st.healthNatural, 1e-9)) / (HIT.hi - HIT.lo)));
const hitRng = (st) => (st.hitRng ??= makeRng(st.seed ^ HIT.salt));
// สตรีมแยกของการ์ดบอกเหตุ (ใบ 193) — เลือกสาเหตุตอนรอดต้องไม่ดึง causeRng ไม่งั้นนัดโรคทั้งชีวิตเลื่อน
const hurtRng = (st) => (st.hurtRng ??= makeRng(st.seed ^ HIT.cardSalt));
// ด่านตายรายปีสุ่มจากคีย์ seed+รุ่น+อายุ ไม่ดึง st.rng (ใบ 18) — การ์ดดึงเลขเพิ่ม/ลดแล้วด่านตายปีถัดไปไม่เลื่อนตาม
// ไม่เพิ่มช่อง state ⇒ เซฟเก่าโหลดได้ แต่ครึ่งหลังของชีวิตที่เซฟค้างเดินต่างจากเดิม (เจ้าของยอม)
export const DEATH_ROLL_SALT = 0x3f84d5b5;
export const deathU = (seed, gen, age) => makeRng(mixSeed(mixSeed(seed ^ DEATH_ROLL_SALT, gen), age)).next();

// โอกาสตายรวมของปีนี้ (B110 · ใบ 190) — ปัจจัยเสี่ยงเอียงทั้งสาเหตุและโอกาสตาย · หลอดยิ่งต่ำยิ่งตายง่าย
export function deathChance(st) {
  const py = protoYear(st.content.era, yearKey(st), st.birthYear + st.age);
  const age = bodyAge(st);
  if (st.health <= 0 || qx(st.content.era, st.sex, py, age) >= 1) return 1;
  const { cSum, event } = yearHazards(st, py, age);
  return Math.min(1, cSum + event * hitKills(st));
}

// ตายปีนี้ด้วยสาเหตุอะไร · null = รอด — เลขด่านจาก deathU (คีย์อายุ) สาเหตุและนัดป่วยใช้ causeRng แยก
// โรคเรื้อรังไม่ตายปีที่สุ่มโดน แต่นัดตายอีก 1–3 ปีข้างหน้าด้วยโอกาสของอายุนั้น (scheduleIllness) — ผลรวมยังตรงตารางชีพ
// เหตุเฉียบพลัน (ใบ 190): กดหลอด เกินหลอด = ตาย · ไม่เกิน = รอดเป็นแผล (st.wound ฟื้นใน stepYear)
export function deathRoll(st) {
  const u = deathU(st.seed, st.gen ?? 1, st.age);
  const era = st.content.era;
  const py = protoYear(era, yearKey(st), st.birthYear + st.age);
  const age = bodyAge(st);
  if (qx(era, st.sex, py, age) >= 1) return 'other';
  const { keys, hz, chronic, acute, cSum, event } = yearHazards(st, py, age);
  if (u < cSum) return pickCause(st.causeRng, keys, chronic);
  if (u < cSum + event) {
    const hit = st.healthNatural * (HIT.lo + (HIT.hi - HIT.lo) * hitRng(st).next());
    if (hit >= st.health) {
      // ป้ายสาเหตุ (ใบ 448): ช่วงที่ฆ่าได้แบ่งเป็น other ตามส่วนแก่ของคนบนเส้นธรรมชาติ — หลอดสูงกว่าเส้นไม่หักเฉพาะป้ายเฉียบพลัน
      const top = HIT.hi * st.healthNatural;
      const frail = st.frail ?? 0;
      const aged = hit < st.health + (top - st.health) * frail / (frail + (HIT.hi - 1) * st.healthNatural);
      return aged ? 'other' : pickCause(st.causeRng, keys, acute);
    }
    st.health = clamp(st.health - hit);
    st.wound = (st.wound ?? 0) + hit;
    if (hit >= st.healthNatural * HIT.cardAt) hurtNews(st, keys, acute);
  }
  // เฉียดตาย (B153) ช่องต่อจากช่องเกิดเหตุ ขนาดเท่าเดิม ⇒ อัตราเฉียดตายไม่ขยับ
  // ต้องไหลต่อไปนัดป่วยเหมือนรอดปกติ — ข้ามแล้ว causeRng ขาดหนึ่งครั้ง นัดโรคทั้งชีวิตเลื่อน
  else nearMiss(st, u - cSum - event, keys, hz);
  if (!st.terminal) scheduleIllness(st);
  return null;
}

// โรคเรื้อรังที่ตรวจเจอแล้วกินหลอดเท่ากันทุกปี = หลอดวันตรวจเจอ ÷ ปีที่เหลือถึงนัด · ไม่ดูแลหมดราวปีนัด
// หลอดที่การ์ดดูแลบวกเข้ามาจึงยืดชีวิตได้เอง · เซฟเก่าที่ป่วยค้างอยู่ตั้งอัตราตอนโหลดครั้งแรกจากหลอดตอนนั้น
// ไม่ลดลงถึง 0 (เหลือพื้นเล็ก ๆ) — หลอด 0 กลางปีสั่งตายกลางปีซึ่งข้ามการ์ดย้อนความทรงจำ · ตัดตอนขอบปีผ่าน chronicSpent
const CHRONIC_FLOOR = 0.01;
function chronicDrain(st) {
  const t = st.terminal;
  if (!t?.told) return;
  t.rate ??= st.health / Math.max(1, t.age - st.age);
  let drop = t.rate;
  // จ่ายค่ายาเอง (ใบ 60): ปีไหนเงินไม่พอ ปีนั้นทรุดเต็มอัตรา ไม่เป็นหนี้ · eff = อัตราที่ลดจริงปีล่าสุด ด่านตายใช้ค่านี้
  if (t.care) {
    const fee = t.care.fee * spendBase(st);
    if (st.money >= fee) {
      st.money -= fee;
      drop *= 1 - t.care.slow;
    }
    t.eff = drop;
  }
  st.health = clamp(Math.max(st.health - drop, Math.min(st.health, CHRONIC_FLOOR)));
}

/// ปีนัดขึ้นไปตายตอนขอบปีผ่าน chronicSpent — หลอดหมดกลางปีไม่สั่งตายกลางปี (ข้ามการ์ดย้อนความทรงจำ)
const chronicDue = (st) => !!st.terminal?.told && st.age >= st.terminal.age;

// ปีนัดขึ้นไป หลอดที่การ์ดดูแลบวกกลับมาต้องพอกินอีกหนึ่งปีเต็ม (≥ อัตราลด) ถึงจะยืดได้ — บวกน้อยกว่านั้นตายปีนัด
// ปีที่ยืดได้จึง = หลอดที่บวก ÷ อัตราลด · เซฟเก่าที่ยังไม่มีอัตราตัดเฉพาะหลอดหมด
const chronicSpent = (st) => {
  const t = st.terminal;
  return !!t?.told && st.age >= t.age && (st.health <= CHRONIC_FLOOR || st.health < (t.eff ?? t.rate ?? 0));
};

// หลอดลดแรงจากเหตุเฉียบพลันที่รอด: บอกเหตุหนึ่งใบ (ไม่หักโควตา) · สาเหตุสุ่มตามน้ำหนักเฉียบพลันของปีนั้น
// self_harm ไม่ขึ้นจอ (ดู CAUSE_TEXT) ⇒ ไม่มีการ์ด หลอดยังลดตามปกติ
function hurtNews(st, keys, acute) {
  const rng = hurtRng(st);
  const cause = pickCause(rng, keys, acute);
  const pool = hurtTexts(cause, st.age);
  if (!pool) return;
  st.due.push({ kind: 'result', type: 'A', age: st.age, stage: stageOf(st.age), text: pool[Math.floor(rng.next() * pool.length)], tag: 'sick', hurt: cause });
}

function scheduleIllness(st) {
  const era = st.content.era;
  const years = st.causeRng.int(...ILL_YEARS);
  // นัดเก็บเป็นอายุไทย (ตัวนับที่ deathRoll เทียบ) · โอกาสอ่านด้วยอายุร่างกาย ณ วันนัด
  const age = st.age + years;
  const body = bodyAge(st) + years;
  const py = protoYear(era, yearKey(st), st.birthYear + age);
  if (body >= MAX_AGE || qx(era, st.sex, py, body) >= 1) return;
  const keys = era.causes.keys;
  const ch = causeHazards(st, py, body, healthMultiplier(st) * karmaMultiplier(st.ledger)).map((x, j) => (CHRONIC.includes(keys[j]) ? x : 0));
  if (!(st.causeRng.next() < ch.reduce((s, x) => s + x, 0))) return;
  st.terminal = { cause: pickCause(st.causeRng, keys, ch), age, told: false };
}

// ผลสั่งตายที่หลอดรับไหว: ข้อความตายของใบไม่ใช้ได้ (มรณบัตรไม่ตามมา) · คำกลาง ใช้กับทุกผลที่มี effects.die
const DOOM_SURVIVE_TEXT = 'เหตุร้ายครั้งนี้หนักเกือบเอาชีวิต คุณรอดมาได้ทั้งที่บาดเจ็บสาหัส';
// effects ของผลนี้มีแค่ die ป้ายกับปุ่มจึงตกหมวดกลาง · ใช้เลือกหมวดเท่านั้น หลอดลดตาม hit จริง
const DOOM_LEVEL = -3;

// ด่านตายเดียวของโลกหลัก (ขอบปี + ชีวิตหมดกลางปี): สัญญารอดตาย (B156) มาก่อนพิธีโกงความตาย (B153) แล้วจึงตาย
// คืน 'survive' พร้อมการ์ดเล่า (ผู้เรียกวางเอง) · 'court' = ตั้ง st.court แล้ว · 'dead' = ตั้ง st.dead/st.cause แล้ว ผู้เรียกจัดงานศพ
function faceDeath(st, cause, opts = {}) {
  if (st.pact?.survive === true) {
    // สัญญาจ่ายบาปแล้วจึงได้ของจริง · สุขภาพกลับค่าธรรมชาติ ไม่งั้นหมดตัวแล้วตายซ้ำทันที
    st.pact.survive = 'used';
    st.health = Math.max(st.health, st.healthNatural, 1);
    return { fate: 'survive', card: { kind: 'result', type: 'B', age: st.age, stage: stageOf(st.age), text: PACT.surviveText, tag: 'survive', ...resultSlot(st, 'survive') } };
  }
  if (st.flags.cheat_death && dlcOpen(st, 'afterlife')) {
    // ไปศาลก่อน แล้วตายปีนี้ด้วยสาเหตุเดิม · afterQueue = การ์ดผลที่รอในคิวเล่าก่อนเข้าศาล
    st.court = { ...summonsCourt(cause), ...(opts.afterQueue ? { afterQueue: true } : {}) };
    return { fate: 'court' };
  }
  st.dead = true;
  st.cause = cause;
  // ตายเมื่อหลอดหมดเท่านั้น (ใบ 190) — การ์ดตายเห็นหลอด 0 ทุกทาง
  st.health = 0;
  return { fate: 'dead' };
}

// ข่าวคนในบ้านจากไปที่ยังรอคิวต้องออกก่อนเราตายหรือหายไป (ใบ 447 · decisions 991) · การ์ดไว้อาลัยที่เลือกไม่ทันเหลือเป็นบรรทัดแจ้ง
const isLossNews = (x) => !!x.grief || (x.kind === 'result' && x.tag === 'loss');
const asLossLine = (st) => (x) => (x.grief ? lossLine(st, x.grief) : x);
function keepLossNews(st) {
  st.queue = [...st.queue, ...st.due.filter(isLossNews)].map(asLossLine(st));
  st.due = st.due.filter((x) => !isLossNews(x));
}
// ตายกลางปีจากฉากในเส้นที่เดินลำดับของตัวเอง (เฟส 3 ชีวิตในโรงเรียนเตรียมทหาร · เจ้าของสั่ง "เริ่มสร้าง" 2026-11-16)
// ใช้ด่านตายเดียวกับการ์ดปกติ สัญญารอดตายกับพิธีโกงความตายจึงยังทำงาน · การ์ดผลที่รอในคิว (ฉากสุดท้ายก่อนตาย) เล่าก่อนเสมอ
// รอดเพราะสัญญา = เล่าการ์ดรอดต่อ แล้วชีวิตในโรงเรียนเดินต่อในปีเดิม (ไม่ข้ามปีแบบตายตอนขึ้นปี)
export function dieMidYear(st, cause) {
  const d = faceDeath(st, cause, { afterQueue: true });
  if (d.fate === 'dead') {
    keepLossNews(st);
    queueFuneral(st);
  }
  if (d.fate === 'survive') st.queue.push(d.card);
  return d.fate;
}

function healthCause(st) {
  if (st.terminal?.told) return st.terminal.cause;
  const era = st.content.era;
  const py = protoYear(era, yearKey(st), st.birthYear + st.age);
  return pickCause(st.causeRng, era.causes.keys, causeShares(era, st.sex, py, bodyAge(st)));
}

// ข้อความแกนตอนตรวจเจอ — เลน A ต่อยอดด้วยการ์ด when.illness (ดูแล/ค่ารักษา/บอกลา)
export const ILL_TEXT = {
  heart: 'หมอตรวจพบว่าหัวใจไม่ค่อยดีแล้ว ต้องกินยาและระวังตัวไปตลอด',
  stroke: 'เส้นเลือดในสมองตีบจนต้องนอนโรงพยาบาล ออกมาแล้วร่างกายไม่เหมือนเดิม',
  cancer: 'ผลตรวจออกมาว่าเป็นมะเร็ง หมอเริ่มพูดถึงการรักษาที่ยาวและหนัก',
  diabetes_kidney: 'เบาหวานกับไตทรุดลงจนหมอนัดตรวจถี่ขึ้นทุกเดือน',
  liver: 'หมอบอกว่าตับเริ่มแข็ง ต้องเลิกเหล้าและดูแลตัวเองอย่างจริงจัง',
  chronic_resp: 'หายใจหอบเหนื่อยง่ายขึ้นทุกวัน หมอบอกว่าปอดเสื่อมเรื้อรัง',
};

// ชีวิตของเพื่อนรุ่นตอนนี้ (ตายแล้ว = ตอนตาย) · เซฟเก่าไม่มีเพื่อน = null
export function cohortNow(st) {
  const m = cohortOf(st);
  return m && cohortAt(st.content.era, st.seed, m, memberAge(st, m));
}

// ข้อความเหตุเฉียบพลันที่รอด (ใบ 193) ≥ 2 แบบต่อสาเหตุ · ไม่มี self_harm โดยตั้งใจ
export const HURT_TEXT = {
  infection: [
    'ไข้ขึ้นสูงจากแผลที่อักเสบ ต้องนอนโรงพยาบาลหลายวันกว่าจะทรงตัว ตัวยังอ่อนแรงไปอีกพักใหญ่',
    'ติดเชื้อรุนแรงจนหมอต้องให้ยาแรง ผ่านคืนที่หนักที่สุดมาได้ แต่ร่างกายยังไม่เหมือนเดิม',
  ],
  pneumonia: [
    'ไอไม่หยุดจนหายใจติดขัด หมอบอกว่าเป็นปอดบวมและให้นอนพักที่โรงพยาบาลเกือบสัปดาห์',
    'ปอดบวมเล่นงานหนัก กว่าจะลุกเดินได้ต้องใช้เวลาหลายสัปดาห์',
  ],
  road: [
    'ถูกรถเฉี่ยวล้มกลางถนน กระดูกร้าวหลายจุด ต้องนอนเฝ้าอาการที่โรงพยาบาลหลายวัน',
    'รถชนกันตรงทางแยก คุณรอดมาได้แต่เจ็บหนัก ต้องพักฟื้นนาน',
  ],
  accident: [
    'พลาดล้มจากที่สูง หัวกระแทกพื้นจนสลบไปพักหนึ่ง หมอให้นอนดูอาการอยู่หลายวัน',
    'อุบัติเหตุครั้งนี้เฉียดเอาชีวิตไป ร่างกายบอบช้ำหนักและต้องพักฟื้นอยู่นาน',
  ],
  assault: [
    'ถูกทำร้ายจนต้องเข้าโรงพยาบาล หมอบอกว่าเฉียดฉิวมาก ร่างกายยังระบมไปอีกนาน',
    'โดนรุมทำร้ายจนสะบักสะบอม รอดมาได้เพราะมีคนเข้ามาช่วยทัน',
  ],
  newborn: [
    'คุณตัวเล็กและหายใจไม่เต็มที่ตั้งแต่แรกเกิด หมอให้นอนตู้อบอยู่หลายวัน',
    'แรกเกิดมาตัวเหลืองและอ่อนแรง พ่อแม่ต้องเฝ้าอยู่ที่โรงพยาบาลจนหมอยอมให้กลับบ้าน',
  ],
};
// พ้นขวบปีแรกแล้วเรียกว่าแรกเกิดไม่ได้ เกณฑ์อายุเดียวกับ causeWords · เจ้าของเลือกข้อความ (popup lane-home 2026-12-28)
export const HURT_CONGENITAL = [
  'โรคที่เป็นมาแต่กำเนิดกำเริบหนัก ต้องนอนโรงพยาบาลหลายวันกว่าจะทรงตัว',
  'หมอบอกว่าอาการครั้งนี้มาจากโรคที่ติดตัวมาแต่เกิด ผ่านช่วงหนักมาได้ แต่ยังต้องพักอีกนาน',
];
const hurtTexts = (cause, age) => (cause === 'newborn' && age >= 1 ? HURT_CONGENITAL : HURT_TEXT[cause]);

// ช่องแทนค่าครบทุกตัวในรายการปิดของด่าน build (PLACEHOLDERS) — ตัวที่ไม่เติมจะโผล่เป็น {ชื่อ} ดิบบนการ์ด
// ชื่อ = ชื่อเล่นที่สุ่มตอนเกิด (คำบรรยายยังเรียกผู้เล่นว่า "คุณ") · ลูกยังไม่มีชื่อ: เพศลูกรู้ตอนส่งไปเกิด ชื่อจึงตั้งที่รุ่นถัดไป
// จังหวัด = จังหวัดที่เกิด · ภาค = ภาคที่เกิด · คำพูดตามเพศ
export const FILL = {
  // คนรู้จักในวงนรก (ใบ 204): afterlife.mjs ใส่ st.acq ชั่วคราวตอนเติมข้อความการ์ดวง
  คนรู้จัก: (st) => st.acq?.name ?? 'คนคุ้นหน้า',
  เรื่องเก่า: (st) => st.acq?.memo ?? 'เรื่องที่เคยมีต่อกัน',
  อายุ: (st) => st.age,
  ภาค: (st) => regionLabel(st),
  จังหวัด: (st) => provinceLabel(st),
  เงิน: (st) => Math.round(st.money).toLocaleString('en-US'),
  ชื่อ: (st) => st.name,
  // ผู้ใหญ่คนเดียวที่ดูแลในบ้าน (เจ้าของเคาะ ก 2026-11-06 · ใช้แทน "ผู้ใหญ่ในบ้าน" ที่หมายถึงคนเดียว): แม่ยังอยู่ = แม่ · มีแต่พ่อ = พ่อ · ไม่มีพ่อแม่ = ป้า
  ผู้ใหญ่: (st) => homeElder(st),
  // ---- เส้นเตรียมทหาร B1 (เจ้าของสั่ง "เริ่มสร้าง" 2026-11-09 · ยกจาก Demo fill) ----
  // คำลงท้ายภาษาถิ่น เฉพาะคำพูดครอบครัวที่ติดป้ายไว้: อีสาน เด้อ · เหนือ เน้อ · ใต้ หนิ · ภาคอื่นว่าง ("นะ{ถิ่น}" / "ๆ{ถิ่น}" จัดใน fill)
  ถิ่น: (st) => DIALECT[st.region] ?? '',
  // คนพูดเรียกตัวละคร: พ่อ/แม่พูด = ลูก · ป้าพูด (ไม่มีพ่อแม่) = หลาน
  ลูก: (st) => (homeElder(st) === 'ป้า' ? 'หลาน' : 'ลูก'),
  // คนในบ้านที่เคยใส่เครื่องแบบ (heirCase): พ่อยังอยู่ = พ่อ · มีแต่แม่ที่รับราชการเอง = แม่ · ไม่งั้น = ผู้ใหญ่ที่ดูแล
  // กันชั้นที่สอง (S3 · g-b7 2026-11-09): ไม่ใช่ทายาท = ว่าง แม้ด่าน heir-unguarded หลุด
  ผู้ใหญ่ทายาท: (st) => (heirOfLine(st) ? ({ father: 'พ่อ', mother: 'แม่' })[heirCase(st)] ?? homeElder(st) : ''),
  // ทางรับราชการของแม่ (เจ้าของเคาะ 2026-11-09): ทายาทตำรวจ = พนักงานสอบสวนหญิง · ทายาททหาร = พยาบาลทหาร
  // เจ้าของเคาะ 2026-11-10 ทาง ก (cadet-b5-late-mother.md ข้อ 4): แม่เป็นผู้เล่นชาติก่อน (ancestor) = "ทหาร"/"ตำรวจ" ไม่ระบุสาย (เกมไม่ได้เก็บสายจริง) · ทายาทจากการเกิดใช้ค่าเดิม
  ทางแม่: (st) => (st.parents?.some((p) => p.ancestor && p.sex === 'หญิง') ? { police: 'ตำรวจ', army: 'ทหาร' } : { police: 'พนักงานสอบสวนหญิง', army: 'พยาบาลทหาร' })[heirOfLine(st)] ?? '',
  // ที่ตั้งโรงเรียนเตรียมทหารตามปี (numbers.campus_nayok_year)
  ที่ตั้ง: (st) => campusName(st),
  // ชื่อ + นามสกุล (บท S1 2026-11-06 ใช้กับ "นตท.{ชื่อเต็ม}") · เกมยังไม่มีนามสกุล = ชื่อเฉย ๆ · คำนำหน้าไม่ใส่ใน {ชื่อ}/{ชื่อเต็ม} (เจ้าของเคาะ A1)
  ชื่อเต็ม: (st) => (st.surname ? `${st.name} ${st.surname}` : st.name),
  อายุถนน: (st) => st.projects?.road ?? st.age,
  อายุโรงทาน: (st) => st.projects?.alms ?? st.age,
  อายุฝาย: (st) => st.projects?.dike ?? st.age,
  อายุโรงเรียน: (st) => st.projects?.school ?? st.age,
  ชื่อลูก: (st) => focusOf(st, 'child')?.name ?? 'ลูก',
  // แยกทาง = ออกจากบ้านแต่ยังเป็นคู่ focusOf จึงไม่เห็น · การ์ดง้อ/หย่าต้องเรียกชื่อเขาได้
  ชื่อคู่: (st) => (focusOf(st, 'spouse') ?? st.kin?.findLast((m) => m.role === 'spouse' && m.alive && m.status === 'apart'))?.name ?? 'คู่ชีวิต',
  ชื่อแฟน: (st) => focusOf(st, 'partner')?.name ?? 'แฟน',
  ชื่อแฟนเก่า: (st) => exPartnerOf(st)?.name ?? 'แฟนเก่า',
  ชื่อคนจีบ: (st) => focusOf(st, 'courter')?.name ?? 'คนที่คุยอยู่',
  // จีบพร้อมกัน 2 คน: อีกคนที่ไม่ใช่คนเป้าของการ์ดใบนี้
  ชื่อคนจีบอีกคน: (st) => st.kin?.find((m) => m.role === 'courter' && m.alive && !m.left && m.id !== focusOf(st, 'courter')?.id)?.name ?? 'อีกคน',
  ชื่อลูกติด: (st) => focusOf(st, 'stepchild')?.name ?? 'เด็กคนนั้น',
  // ใช้ได้เฉพาะ result ของตัวเลือกรับ (ใบ tld18) — ก่อนรับ ค่าคือศิษย์คนก่อน
  ชื่อศิษย์: (st) => focusOf(st, 'disciple')?.name ?? 'ศิษย์',
  ชื่อเพื่อนรุ่น: (st) => cohortOf(st)?.name ?? 'เพื่อนรุ่นเดียวกัน',
  ชื่อเพื่อน: (st) => focusOf(st, 'friend')?.name ?? 'เพื่อน',
  งานเพื่อนรุ่น: (st) => (cohortOf(st) ? cohortJobText(cohortNow(st)) : 'มีงานของตัวเอง'),
  บ้านเพื่อนรุ่น: (st) => (cohortOf(st) ? cohortHomeText(cohortNow(st)) : 'มีบ้านของตัวเอง'),
  ชื่อหลาน: (st) => focusOf(st, 'grandchild')?.name ?? 'หลาน',
  // ผีญาติ (ใบ 26): คนที่การ์ดผีญาติเลือกจากรายชื่อคนตายของตระกูล — ว่างเมื่อไม่มีรายชื่อ (การ์ดไม่ออกอยู่แล้วเพราะ when.kin_ghost)
  ผีญาติ: (st) => pickKinGhost(st)?.name ?? 'ญาติ',
  ผีญาติบทบาท: (st) => pickKinGhost(st)?.word ?? 'ญาติ',
  แจ้งการจากไป: (st) => (st.grief ? lossText(st.grief) : 'คนในบ้านจากไปแล้ว'),
  // คำแทนตามงาน (ใบ 181): ก่อนทำงาน/เกษียณ = คำกลาง · ทำงานอยู่ = ตามสาย/อาชีพ (jobwords.mjs)
  ที่ทำงาน: (st) => jobWord('ที่ทำงาน', { working: isWorking(st), ladder: st.ladder?.id, occ: st.occupation }),
  คนคุมงาน: (st) => jobWord('คนคุมงาน', { working: isWorking(st), ladder: st.ladder?.id, occ: st.occupation }),
  ทางกลับ: (st) => (st.age < GRIEF.adultAge ? 'กลับไปเรียน' : isWorking(st) ? 'กลับไปทำงาน' : 'กลับไปใช้ชีวิตตามเดิม'),
  บวชหน้าไฟ: (st) => (st.age < GRIEF.novice ? 'บวชเณรหน้าไฟ' : 'บวชหน้าไฟ'),
  // บวชหน้าไฟคือลูกหลานบวชให้ผู้ใหญ่ — พ่อแม่ที่เสียลูกใช้คำนี้แทน
  บวช: (st) => (st.age < GRIEF.novice ? 'บวชเณร' : 'บวช'),
  ชื่อคู่ลูก: (st) => childMate(st, focusOf(st, 'child')) ?? 'คู่ของลูก',
  คำคู่ลูก: (st) => (focusOf(st, 'child') ? childMateWord(focusOf(st, 'child')) : 'คู่ของลูก'),
  ชื่อผู้จากไป: (st) => (lastLoss(st) ? lossCall(lastLoss(st)) : 'คนในบ้าน'),
  ชื่อคู่เก่า: (st) => lastSpouseLoss(st)?.name ?? 'คู่ชีวิตคนก่อน',
  ปีคู่เก่า: (st) => (spouseYears(st) ? `${spouseYears(st)} ปี` : 'หลายปี'),
  ชื่อสัตว์: (st) => (focusOf(st, 'pet') ? petCall(focusOf(st, 'pet')) : 'เจ้าตัวเล็ก'),
  ชนิดสัตว์: (st) => focusOf(st, 'pet')?.kind ?? 'สัตว์',
  ชื่อฝูง: (st) => (focusOf(st, 'herd') ? petCall(focusOf(st, 'herd')) : 'สัตว์ในคอก'),
  ครับ: (st) => (speechSex(st) === 'หญิง' ? 'ค่ะ' : 'ครับ'),
  ผม: (st) => (speechSex(st) === 'หญิง' ? 'ฉัน' : 'ผม'),
  ลูกดูแลแบบเรา: (st) => filialMirrorText(st),
  พ่อแม่ที่ป่วย: (st) => illParentWord(st),
  // จดหมายคำฝาก (afterfall-3): ฝั่งผู้ฝากอ่านคนรอบตัวตอนตาย · ฝั่งทายาทอ่าน st.letter ที่ระหว่างชาติสร้างไว้
  เพดานฝัง: () => `${Math.round(BURY.share * 100)}%`,
  ผู้รับซอง: (st) => (letterTo(st) ? letterToText(letterTo(st)) : 'คนข้างหลัง'),
  ผู้ฝาก: (st) => st.letter?.from ?? 'ผู้ใหญ่รุ่นก่อน',
  // ไม่บอกเหตุ (self_harm · other ก่อนชรา) ก็ยังต้องได้คำ — "ที่จากไปแล้ว" ไม่เผยเหตุ และช่องไม่ว่าง
  เหตุผู้ฝาก: (st) => st.letter?.cause?.join('') ?? 'แล้ว',
  ผู้ยื่นซอง: (st) => st.letter?.by ?? 'คนในบ้าน',
  ชื่อบรรพบุรุษ: (st) => ancestorOf(st)?.name ?? 'คนรุ่นก่อน',
  บรรพบุรุษ: (st) => ancestorWho(ancestorOf(st)),
  จังหวัดบรรพบุรุษ: (st) => (ancestorOf(st)?.province ? placeName(ancestorOf(st).province) : 'ที่ไหนสักแห่ง'),
  อายุตายบรรพบุรุษ: (st) => ancestorOf(st)?.age ?? 'ไม่รู้',
};

// สาเหตุการตาย (B110 · เจ้าของเคาะ): ป้ายสั้นภาษาคน [คำเชื่อม, คำนาม] — หน้าจอและจดหมายคำฝากใช้ตารางเดียวกัน
// self_harm ไม่อยู่ในตารางโดยตั้งใจ: ห้ามขึ้นจอจนกว่าแกนจะมีข้อความระวัง + สายด่วน 1323 · other ที่ยังไม่ชราไม่บอกอะไร
const CAUSE_TEXT = {
  infection: ['ด้วย', 'โรคติดเชื้อ'], pneumonia: ['ด้วย', 'ปอดอักเสบ'], heart: ['ด้วย', 'โรคหัวใจ'], stroke: ['ด้วย', 'โรคหลอดเลือดสมอง'],
  cancer: ['ด้วย', 'โรคมะเร็ง'], diabetes_kidney: ['ด้วย', 'โรคเบาหวานและไต'], liver: ['ด้วย', 'โรคตับ'], chronic_resp: ['ด้วย', 'โรคปอดเรื้อรัง'],
  road: ['จาก', 'อุบัติเหตุบนท้องถนน'], accident: ['จาก', 'อุบัติเหตุ'], assault: ['เพราะ', 'ถูกทำร้าย'], newborn: ['ด้วย', 'ภาวะแทรกซ้อนแรกเกิด'],
  // ตายระหว่างฝึกในโรงเรียนเตรียมทหาร (เฟส 3 · เจ้าของสั่ง "เริ่มสร้าง" 2026-11-16) — เกิดจากฉากเสี่ยงในโรงเรียนเท่านั้น ไม่อยู่ในตารางสุ่มสาเหตุตาย
  training: ['ระหว่าง', 'การฝึกในโรงเรียนเตรียมทหาร'],
};
// กลุ่ม newborn ของ WHO รวมความผิดปกติแต่กำเนิด ซึ่งคนโตตายได้จริง — พ้นขวบปีแรกแล้วเรียกว่าแรกเกิดไม่ได้ (ใบ 410)
export const causeWords = (cause, age) => {
  if (cause === 'other') return age >= STAGES.at(-1).from ? ['ด้วย', 'วัยชรา'] : null;
  if (cause === 'newborn' && age >= 1) return ['ด้วย', 'โรคที่เป็นมาแต่กำเนิด'];
  return CAUSE_TEXT[cause] ?? null;
};
// สมุด "เคยจากไป" จำแค่สาเหตุ ไม่จำอายุ: newborn ใช้คำที่ถูกทั้งสองวัย · สาเหตุอื่นใช้ป้ายของอายุสุดท้าย
export const causeBookWords = (cause) => (cause === 'newborn' ? ['ด้วย', 'ภาวะแรกเกิดหรือโรคที่เป็นมาแต่กำเนิด'] : causeWords(cause, MAX_AGE));
// ตัวแทนมีเงื่อนไข {key:ทาง1|ทาง2|…} (B1 เส้นเตรียมทหาร · ยกจาก Demo) — แต่ละทางซ้อนตัวแทนธรรมดาได้หนึ่งชั้น เช่น {ลับ:{ผู้ใหญ่}ยังไม่รู้|…}
// ค่าที่คืน = ลำดับทาง · ทางที่ไม่ได้เขียน = ว่าง · lint (util.condBranches) วัดความยาวที่ทางยาวสุด
export const FILL_COND = {
  // ทายาท 3 ทาง: พ่อรับราชการยังอยู่ | แม่รับราชการเอง | พ่อที่เสียแล้ว (เจ้าของเคาะ 2026-11-09)
  // ไม่ใช่ทายาท = ไม่มีทางไหนตรง → ว่าง (กันชั้นที่สอง)
  // ทาง 4 = lateMother แม่ (ผู้เล่นชาติก่อน) ที่รับราชการแล้วเสียไปแล้ว (เจ้าของเคาะบท S1 2026-11-10 · cadet-b5-late-mother.md) · ข้อความที่มีแค่ 3 ทาง = ว่าง
  ทายาท: (st) => (heirOfLine(st) ? ({ father: 0, mother: 1, lateFather: 2, lateMother: 3 })[heirCase(st)] ?? -1 : -1),
  // มือถือ: ตั้งแต่ปี numbers.mobile_year | ก่อนหน้า
  มือถือ: (st) => (st.birthYear + st.age >= (cadetNum(st).mobile_year ?? 2542) ? 0 : 1),
  // ลับ: แอบสอบ (cadet_family_secret) | ที่บ้านรู้
  ลับ: (st) => (st.flags.cadet_family_secret ? 0 : 1),
  // ค่าย: เด็กค่ายติว (cadet_prep_camp) | คนอื่น (มักเว้นว่าง)
  ค่าย: (st) => (st.flags.cadet_prep_camp ? 0 : 1),
  // นิสัยเพื่อนรุ่น (tld 07): 5 ทางเรียงตาม natures · ไม่มีเพื่อน = ว่าง
  นิสัยเพื่อน: (st) => (cohortOf(st) && st.content?.nature ? cohortNature(st.content.nature.natures, st.seed, cohortOf(st).id) : -1),
};
const COND_RE = /\{([^{}:|]+):((?:[^{}]|\{[^{}]*\})*)\}/g;
export function fill(text, st) {
  const picked = text.replace(COND_RE, (m, k, body) => (FILL_COND[k] ? body.split('|')[FILL_COND[k](st)] ?? '' : m));
  // คำลงท้ายถิ่น: "นะ{ถิ่น}" แทน นะ · "ๆ{ถิ่น}" เว้นวรรคก่อนคำลงท้าย · ภาคที่ไม่มีคำลงท้ายคงรูปเดิม
  const p = FILL.ถิ่น(st);
  const dialect = picked.replaceAll('นะ{ถิ่น}', p || 'นะ').replaceAll('ๆ{ถิ่น}', p ? `ๆ ${p}` : 'ๆ');
  return dialect.replace(/\{([^{}]*)\}/g, (m, k) => (FILL[k] ? String(FILL[k](st)) : m));
}

// ---- ตัวช่วยของเส้นเตรียมทหาร (B1) · cadet.mjs ใช้ชุดเดียวกัน ----
const DIALECT = { ตะวันออกเฉียงเหนือ: 'เด้อ', เหนือ: 'เน้อ', ใต้: 'หนิ' };
const cadetNum = (st) => st.content?.cadet?.numbers ?? {};
export const parentAlive = (st, sex) => !!st.parents?.find((p) => p.sex === sex)?.alive;
export const homeElder = (st) => (parentAlive(st, 'หญิง') ? 'แม่' : parentAlive(st, 'ชาย') ? 'พ่อ' : 'ป้า');
export const heirOfLine = (st) => (st.parentFlags?.army_family ? 'army' : st.parentFlags?.police_family ? 'police' : null);
// คนที่เคยรับราชการ (เจ้าของเคาะ 2026-11-09): พ่อยังอยู่ = father · มีแต่แม่ = mother (แม่รับราชการทางอื่น)
// ยกเว้นทายาทตำรวจที่เกิดก่อน numbers.police_woman_year (ยังไม่รับผู้หญิงเป็นพนักงานสอบสวน) = lateFather · ไม่มีพ่อแม่ = lateFather (พ่อที่เสียแล้ว ป้าเล่า)
// ตัดสินจากปีเกิด (คงที่ทั้งชีวิต) ไม่ต้องเก็บใน state
// เจ้าของเคาะ 2026-11-10 (ยกเว้น R2 เฉพาะกรณีนี้): ทายาทที่สืบจากผู้เล่นชาติก่อน = parents[].ancestor คือคนที่เคยรับราชการ (เกมรู้เพศจริง)
// ancestor ยังอยู่ = father/mother ตามเพศ · ancestor ชายที่เสียแล้ว = lateFather · ancestor หญิงที่เสียแล้ว = lateMother (ยังไม่มีบท → ไม่ขึ้นบทฝั่งทายาท · {ทายาท:} ว่าง)
// ทายาทจากการเกิด 5.00% (ไม่มี ancestor) ใช้กติกาเดิมด้านล่าง
export function heirCase(st) {
  const anc = heirOfLine(st) && st.parents?.find((p) => p.ancestor);
  if (anc) return anc.alive ? (anc.sex === 'หญิง' ? 'mother' : 'father') : anc.sex === 'หญิง' ? 'lateMother' : 'lateFather';
  if (parentAlive(st, 'ชาย')) return 'father';
  if (parentAlive(st, 'หญิง') && !(heirOfLine(st) === 'police' && st.birthYear < (cadetNum(st).police_woman_year ?? 2538))) return 'mother';
  return 'lateFather';
}
export const campusName = (st) => (st.birthYear + st.age < (cadetNum(st).campus_nayok_year ?? 2543) ? 'กรุงเทพฯ' : 'นครนายก');

// ตัวเลือกที่แทนกัน show_if / hide_if (B1): เงื่อนไขแบบ when · ไม่ตรง = ซ่อน (ไม่โชว์ล็อก) · ยังอยู่ในรายการตามเลขลำดับเดิม (เซฟ/ผลย้อนจับเลขลำดับ) แต่ล็อก + hidden
export const choiceHidden = (st, c) => (c.show_if !== undefined && !whenOk(st, c.show_if)) || (c.hide_if !== undefined && whenOk(st, c.hide_if)) || craftShut(st, c);
// requires.craft (tld 74 · เจ้าของเคาะ tld 919): ฝีมือไม่ถึง = ไม่เห็นปุ่ม ไม่ใช่เห็นแบบล็อก — คนไม่ฝึกเห็นจอเท่าเดิม
const craftShut = (st, c) => !!c.requires?.craft && !(st.content.craft && craftIn(st, st.content.craft, c.requires.craft, st.age));
const mayHide = (c) => !!(c.gate || c.show_if || c.hide_if || c.only_sex || c.use_item || c.requires?.craft);

// ป้าย "ใช้<ทักษะ>" บนปุ่มที่ผูกฝีมือ · การ์ดที่ไม่มีข้อแบบนี้ไม่มีช่องนี้
function craftField(st, ev) {
  if (!ev.choices.some((c) => c.requires?.craft)) return {};
  return { uses: ev.choices.map((c) => (c.requires?.craft ? `ใช้${st.content.craft.skills[c.requires.craft.skill].name}` : null)) };
}
const HIDE_LOCK = 'ไม่ใช่ทางของชีวิตนี้';

export function levelValue(level) {
  const v = LEVELS[Math.abs(level)];
  if (v === undefined) throw new Error(`ระดับผลต้องเป็น ±1..±3 ได้ ${level}`);
  return Math.sign(level) * v;
}

// เพดานค่าใช้จ่าย income_x: เรื่องเดียวกัน (ค่าหาเสียง · งานบวช · ค่ารักษา) คนรายได้สูงจ่ายแพงกว่าได้แต่ไม่เกิน
// SPEND_CAP เท่าของคนรายได้ขั้นต่ำ — ไม่งั้นรายได้ร้อยเท่าค่าแรงขั้นต่ำทำให้ค่าหาเสียงผู้ใหญ่บ้านเป็นสิบล้าน · ฝั่งรายรับยังโตตามรายได้ (ยกเว้นการ์ดได้/เสีย · giveAndTake)
// เงินเก็บต่อปีติดลบ/ศูนย์ (รายจ่ายเกินรายได้) ใช้ฐานของคนรายได้ขั้นต่ำแทน — ไม่งั้นค่าใช้จ่ายกลายเป็นได้เงิน
// เงินเก็บบวกแม้ต่ำกว่านั้นใช้ค่าจริง: ยกขึ้นทุกคนที่ต่ำกว่าฐานทำให้คนจนจ่ายแพงขึ้นทั้งกระดาน
export const SPEND_CAP = 10;
function spendBase(st) {
  const year = st.birthYear + st.age;
  const era = st.content.era;
  const floor = minWage(era, yearKey(st), year) * era.finance.daysPerMonth * 12 * era.birth.saveRate;
  const saving = yearlySaving(st, year);
  return saving > 0 ? Math.min(saving, SPEND_CAP * floor) : floor;
}

// ค่าหมอจากการ์ดเตือน (ใบ 195) = WARN.doctorCost เท่าของฐานใช้จ่ายปีนี้ · ขาดเท่าไหร่ (0 = พอ) ใช้ทั้งล็อกปุ่มและกันกดตรงผ่าน choose
const doctorFee = (st) => WARN.doctorCost * spendBase(st) * marketDoctorMult(st);
const doctorShort = (st) => Math.max(0, Math.ceil(doctorFee(st) - st.money));

// เงินในผลตัวเลือก: ตัวเลขเปล่า = บาทของปีนั้น · {unit: income_x} = จำนวนเท่าของเงินเก็บต่อปีตอนนี้
// · {unit: fixed_baht, ref_year} = บาทของปีอ้างอิง ปรับตามเงินเฟ้อจริงมาเป็นบาทของปีนี้
// · {unit: owed, kind} = จำนวนเท่าของหนี้ชนิดนั้นที่ค้างอยู่ — การ์ดที่ตามหลังการกู้ใช้หน่วยนี้ เพราะยอดค้างเปลี่ยนตามดอก งวด และตัวหรี่ผลของการ์ดกู้
// spend = ผู้เรียกถามยอดที่ต้องมี/ต้องจ่าย (requires.money · ราคาใบหวย) ทั้งที่ amount เป็นบวก
export function moneyValue(st, m, spend = false) {
  if (typeof m === 'number') return m;
  if (m.unit === 'income_x') return m.amount * (spend || m.cap || m.amount < 0 ? spendBase(st) : yearlySaving(st));
  if (m.unit === 'owed') return m.amount * st.debts.reduce((a, d) => a + (d.kind === m.kind ? d.balance : 0), 0);
  // ค่าแรงขั้นต่ำหนึ่งปีของปีนั้น (ใบ 43) — ราคาหนี้ขัดดอกไม่ขึ้นกับรายได้ของคนจ่าย
  if (m.unit === 'wage_year') {
    const era = st.content.era;
    return m.amount * minWage(era, yearKey(st), st.birthYear + st.age) * era.finance.daysPerMonth * 12;
  }
  if (m.unit === 'fixed_baht') {
    const year = st.birthYear + st.age;
    const ref = m.ref_year ?? year;
    const era = st.content.era;
    return ref <= year ? m.amount * priceRatio(era, yearKey(st), ref, year) : m.amount / priceRatio(era, yearKey(st), year, ref);
  }
  throw new Error(`หน่วยเงินไม่รู้จัก: ${m.unit}`);
}

// การ์ดได้/เสีย (tld 1214) = มีตัวเลือกที่ผลของมันออกได้ทั้งเงินบวกและเงินลบ · ยอดรับบนการ์ดพวกนี้ใช้ฐานและเพดานเดียวกับยอดจ่าย
// การ์ดที่ให้อย่างเดียวยังโตตามรายได้
const ixAmount = (fx) => (fx?.money?.unit === 'income_x' ? fx.money.amount : 0);
export const giveAndTake = (card) => !!card?.choices?.some((c) => {
  const amounts = [ixAmount(c.effects), ...(c.outcomes ?? []).map((o) => ixAmount(o.effects))];
  return amounts.some((a) => a > 0) && amounts.some((a) => a < 0);
});
const cardFx = (card, fx) => (ixAmount(fx) > 0 && giveAndTake(card) ? { ...fx, money: { ...fx.money, cap: true } } : fx);

// ใบ 53 (decisions 1215–1218): บอกราคาเป็นเดือนของรายได้จริง · ทำงาน = ค่าจ้าง · เกษียณ = บำนาญ · ไม่มีรายได้ = ไม่บอก
// อ่านอย่างเดียว จอเรียกตอนวาด — ไม่เก็บลง state หรือการ์ด เซฟและลำดับสุ่มจึงไม่ขยับ
function incomeMonths(st, baht) {
  const monthly = isWorking(st) ? monthlyIncome(st) : ((st.pension ?? 0) * st.price) / 12;
  return monthly > 0 ? baht / monthly : null;
}
const monthsWords = (n) => `≈ ${Math.round(n)} เดือนของรายได้คุณ`;

// ของในตลาดมีบรรทัดทุกชิ้น · เกือบครบเดือน (0.75 ขึ้นไป) บอกว่า 1 เดือน — บอก "ครึ่งเดือน" จะต่ำกว่าจริงมาก (เจ้าของเคาะ)
export function priceWords(st, baht) {
  const n = incomeMonths(st, baht);
  if (n === null) return null;
  if (n >= 0.75) return monthsWords(n);
  return n >= 0.5 ? '≈ ครึ่งเดือนของรายได้คุณ' : 'ไม่ถึงครึ่งเดือนของรายได้คุณ';
}

// ปุ่มบนการ์ดมีบรรทัดเมื่อยอดถึงหนึ่งเดือน · ยอดที่จ่ายแน่นอนตอนกดก่อน แล้วยอดกู้ แล้วยอดที่ต้องมี · จ่ายตามผลทอยไม่นับ
export function choicePriceWords(st, i) {
  const p = st.pending;
  const c = p?.choices?.[i];
  if (!c || typeof c !== 'object') return null;
  // ตัวหรี่เดียวกับที่ choose ใช้ (การ์ดผลตามการ์ดแม่) — ยอดในบรรทัดต้องตรงกับที่หักจริง
  const src = p.res ? resultSource(st, p.res.key, p.res.evId).parent : p;
  const s = src?.weight && src.age === undefined && !src.era ? poolEffectScale(stageOf(st.age)) : 1;
  const paid = c.effects?.money ? -moneyValue(st, c.effects.money) * s : 0;
  let baht = paid > 0 ? paid : 0;
  if (!baht && c.effects?.debt) baht = moneyValue(st, c.effects.debt.amount, true) * s;
  if (!baht && c.requires?.money) baht = moneyValue(st, c.requires.money, true);
  const n = baht > 0 ? incomeMonths(st, baht) : null;
  return n !== null && n >= 1 ? monthsWords(n) : null;
}

// ผลสุ่มที่เป็นผลร้าย = ไม่ใช่ทางสำเร็จ และมีค่าหรือเงินติดลบ — ญาติช่วยได้เฉพาะแบบนี้
function hurts(st, fx) {
  return !!fx && (STAT_KEYS.some((k) => fx[k] < 0) || (fx.money !== undefined && moneyValue(st, fx.money) < 0));
}
const AID_WHO = { spouse: 'คู่ชีวิต', child: 'ลูก', grandchild: 'หลาน' };

// s = ตัวหรี่ผลของการ์ดกองสุ่มเมื่อจับหลายรอบต่อปี (pace.mjs) · ยอดกู้หรี่ด้วยเพราะการ์ดกู้คู่กับเงินจ่ายออก · ลงทุน/งาน/เรื้อรังเป็นโครงสร้าง ไม่หรี่
// ก่อนเริ่มทำงาน ค่าใช้จ่าย (ผลการ์ด · ค่าเลี้ยงสัตว์ · งวดหนี้) คิดจากรายได้บ้าน เกินกระเป๋าเด็กได้ — ส่วนเกินบ้านจ่าย เด็กไม่ติดหนี้
export function homePays(st) {
  if (st.workFrom === null && st.money < 0) st.money = 0;
}

// บำนาญข้าราชการ (B40) ของคนที่ปีนี้เป็นปีทำงานสุดท้าย: ค่าจ้างสุดท้าย × ปีรับราชการ ÷ div ไม่เกิน cap เท่าของค่าจ้างสุดท้าย
// ครบเกษียณกับขอออกก่อนใช้สูตรเดียวกัน (decisions 641)
function pensionNow(st) {
  if (!ladderOf(st)?.pension) return 0;
  const pen = st.content.era.careers.pension;
  return Math.min(pen.cap, (st.age + 1 - st.ladder.from) / pen.div) * jobWage(st, st.birthYear + st.age) * 12 / st.price;
}

// hurt = ตัวคูณส่วนที่ติดลบของค่าและเงิน (ญาติช่วยประคองตอนเจอผลร้าย) · ส่วนที่เป็นบวกไม่แตะ
// nat = ตัวคูณนิสัย (natureBoost) ส่วนที่เป็นบวกของค่าตรงนิสัยเท่านั้น · คืน true เมื่อตัวคูณมีผล (ป้าย "เพราะคุณเป็นคน…")
export function applyEffects(st, fx = {}, s = 1, ss = s, hurt = 1, nat = null) {
  let hit = false;
  const cut = (v) => (v < 0 ? v * hurt : v);
  const up = (k, v) => (nat?.stat === k && v > 0 ? ((hit = true), v * nat.mul) : v);
  for (const k of STAT_KEYS) if (fx[k]) st[k] = clamp(st[k] + cut(up(k, levelValue(fx[k]) * ss)));
  if (fx.money?.grey) greyAdd(st, moneyValue(st, fx.money) * s);
  else if (fx.money) {
    st.money += cut(up('money', moneyValue(st, fx.money) * s));
    homePays(st);
  }
  if (fx.market_repair) marketRepair(st, fx.market_repair);
  if (fx.grey_seize) greySeize(st, fx.grey_seize);
  if (fx.grey_launder) greyLaunder(st, fx.grey_launder);
  // เงินชดเชยคิดจากงานเดิม — ต้องลงก่อนผลเปลี่ยนงานในก้อนเดียวกัน
  if (fx.severance && isWorking(st)) st.money += (severanceDays(st) * workIncome(st)) / 30;
  if (fx.retire && isWorking(st)) {
    st.retireBase = (workIncome(st, undefined, undefined, 1) * 12) / st.price;
    st.retiredAt = st.age + 1;
    st.pension = pensionNow(st);
  }
  if (fx.invest) invest(st, fx.invest);
  if (fx.debt) borrow(st, fx.debt, s);
  if (fx.settle) settle(st, fx.settle);
  if (fx.complain) for (const d of st.debts) complainDebt(st.content.era, d);
  // ยกทีละขั้นตาม EDU · ไม่ลดวุฒิและไม่เกินขั้นสูงสุด · ไม่แตะอาชีพ (วุฒิแค่เปิดอาชีพที่ล็อกไว้ตอนเลือกงานครั้งถัดไป)
  if (fx.edu_up) st.edu = EDU[Math.min(EDU.length - 1, eduRank(st.edu))];
  if (fx.income_mult) {
    const m = nat?.job && fx.income_mult > 1 ? ((hit = true), 1 + (fx.income_mult - 1) * nat.mul) : fx.income_mult;
    st.incomeMult = Math.max(INCOME_MULT[0], Math.min(INCOME_MULT[1], st.incomeMult * m ** s));
  }
  // การ์ดที่ตั้งต้องกั้นเพศกำเนิดให้ตรง (lint) · ตามเพศกำเนิด = ล้างช่อง ⇒ ชีวิตที่ไม่ตั้งไม่มีช่องนี้
  if (fx.identity) {
    if (fx.identity === BIRTH_IDENTITY) delete st.identity;
    else st.identity = fx.identity;
  }
  if (fx.school) {
    st.school = fx.school === 'none' ? null : fx.school;
    if (!st.school && st.workFrom === null) st.needJob = true;
    // เข้ามหาวิทยาลัยหลังพักปีสอบใหม่ (ใบ 378): จำอายุเข้าไว้คิดวันจบ · คนเข้าตามตารางไม่มีช่องนี้
    if (st.school === 'uni' && st.examRetried && st.uniFrom === undefined) st.uniFrom = st.age;
  }
  // พักปีสอบใหม่ (ใบ 378): ด่านเรียนต่อเลื่อนไปปีถัดไป · 1 ครั้งต่อชีวิต · ต้องยังอยู่ช่วงที่มีด่านสอบ
  if (fx.exam_gap && st.school && TRACKS[st.school].exam && !st.examRetried && !st.examGap) {
    st.examGap = { until: Math.max(st.age + 1, TRACKS[st.school].until + 1) };
  }
  if (fx.job) {
    const o = st.content.era.finance.occupations.find((x) => x.id === fx.job);
    if (!o) throw new Error(`อาชีพไม่รู้จัก: ${fx.job}`);
    st.occupation = o.id;
    st.occupationName = o.name;
    if (st.workFrom === null) st.workFrom = st.age;
    // ตัวคูณรายได้ผูกกับงานเดิม เปลี่ยนงานแล้วเริ่มนับใหม่ · งานตรงพรสวรรค์ติดชาติเริ่มสูงกว่านิดหนึ่ง
    st.incomeMult = talentStart(st);
    st.jobSince = st.age;
    enterByJob(st, o.id);
  }
  if (fx.ladder) {
    if (st.workFrom === null) st.workFrom = st.age;
    st.jobSince = st.age;
    enterLadder(st, fx.ladder);
    // วัดพรสวรรค์หลังเข้าสาย — อาชีพเปลี่ยนตามขั้นแรกของสาย
    st.incomeMult = talentStart(st);
    // ทางแรกของสาย (B170): การ์ด first_of ออกปีที่เข้าสาย ครั้งเดียวต่อชีวิต (เข้าสายซ้ำไม่ออกอีก) · แทนการ์ดกองสุ่มหนึ่งใบแบบผลย้อน ชีวิตจึงไม่ยาวขึ้น
    const first = st.content.events.find((e) => e.first_of === fx.ladder && !st.done[e.id] && awayOk(st, e));
    if (first) {
      st.done[first.id] = true;
      st.due.push({ kind: 'eraEvent', ev: first, age: st.age });
      takeYearQuota(st);
    }
  }
  if (fx.promote !== undefined) promote(st, fx.promote);
  if (fx.ladder_prog && st.ladder) st.ladder.prog += fx.ladder_prog;
  // ย้ายเข้าสายเอกชนที่ขั้นที่ให้ (ข้อเสนองานที่อื่น) — enterByJob เริ่มได้แค่ขั้นผู้จัดการ จึงตั้งสายเองแล้ววัดพรสวรรค์ใหม่แบบเปลี่ยนงาน
  if (fx.offer !== undefined) {
    st.jobSince = st.age;
    enterPrivate(st, fx.offer);
    st.incomeMult = talentStart(st);
  }
  if (fx.away_enter !== undefined) st.outside = { kind: fx.away_enter, from: st.age };
  if (fx.away_leave) delete st.outside;
  // ไปทั้งปี (ใบ 439): ปีนี้ไม่จั่วกองสุ่มต่อ · นัดกับหลักไมล์ยังออก · ตั้ง poolAge ด้วย ไม่งั้น poolTurn เติมรอบคืน
  if (fx.pool_stop) {
    st.poolAge = st.age;
    st.poolLeft = 0;
  }
  if (fx.party) joinParty(st, fx.party);
  if (fx.party_leave) leaveParty(st);
  if (fx.party_found) foundParty(st, fx.party_found);
  // ถูกตัดชื่อ: ใบเลือกตั้งรอบถัดไปไม่มีขั้นบนให้ลง (ใบ 41 · decisions 1307)
  if (fx.office_hold) st.officeHold = true;
  if (fx.office !== undefined) {
    setOffice(st, fx.office);
    // ผลของพรรคลงตอนเริ่มวาระระดับชาติ (ชนะครั้งแรกหรือชนะรักษา)
    if (officeFull(st)) applyEffects(st, partyTerm(st));
  }
  // การ์ดเนื้อหาถอดตำแหน่ง: คนพ้นตำแหน่งแล้วไม่แตะ state — setOffice จะล้างคิวลงใหม่/เปิดสายที่ปิดไปแล้วคืน (การ์ดเลือกตั้งของแกนตั้งใจล้าง จึงใช้คนละคีย์)
  if (fx.office_out && st.office) setOffice(st, -1);
  if (fx.rerun !== undefined) officeLost(st, fx.rerun);
  // อายุตอนทำโครงการ ให้การ์ดผลย้อนอ้างได้ (จอไม่แสดงปี พ.ศ.) · ช่องเกิดเมื่อมีโครงการแรก
  if (fx.project) {
    (st.projects ??= {})[fx.project] = st.age;
    if (fx.honest) commProject(st, fx.project);
  }
  for (const [k, v] of Object.entries(fx.chronic ?? {})) {
    const lv = Math.max(-CHRONIC_MAX, Math.min(CHRONIC_MAX, (st.chronic[k] ?? 0) + v));
    if (lv) st.chronic[k] = lv;
    else delete st.chronic[k];
    st.chronicAge[k] = st.age;
  }
  if (fx.care_plan && st.terminal) st.terminal.care = { ...fx.care_plan };
  if (fx.cond) addCond(st, fx.cond);
  if (fx.cond_end) endCond(st, fx.cond_end);
  if (fx.market) marketToll(st, marketDose(st, fx.market, marketCtx(st)));
  return hit;
}

// สภาวะชั่วคราวมีวันหมด (B42 / 59a): st.conds = [{id, until, fx: {ค่า: ระดับที่ใส่เข้า st.chronic จริงหลังชนเพดาน}}]
// ยังเป็นระบบเดียวบนเรื้อรัง — สภาวะแค่จดว่าส่วนไหนของ st.chronic เป็นของตัวเอง หมดแล้วถอนเท่านั้น (ซ้อนสองสภาวะ/ชนเพดาน ส่วนของอีกฝั่งไม่หาย)
// ช่อง conds ใส่เมื่อมีสภาวะแรกเท่านั้น ชีวิตที่ไม่เคยเจอจึงเท่าเดิมทุกไบต์ · until = อายุที่สภาวะหมด
function addCond(st, c) {
  const have = st.conds?.find((x) => x.id === c.id);
  // ชื่อเดิมยังอยู่ = ต่อเวลาอย่างเดียว ไม่ทบผล (สภาวะเดียวกันไม่ซ้อนตัวเอง)
  if (have) {
    have.until = Math.max(have.until, st.age + c.years);
    return;
  }
  const applied = {};
  for (const [k, v] of Object.entries(c.chronic ?? {})) {
    const cur = st.chronic[k] ?? 0;
    const lv = Math.max(-CHRONIC_MAX, Math.min(CHRONIC_MAX, cur + v));
    if (lv === cur) continue;
    applied[k] = lv - cur;
    if (lv) st.chronic[k] = lv;
    else delete st.chronic[k];
    st.chronicAge[k] = st.age;
  }
  (st.conds ??= []).push({ id: c.id, until: st.age + c.years, fx: applied, ...(c.money && { money: c.money }) });
}
function withdrawCond(st, c) {
  for (const [k, v] of Object.entries(c.fx)) {
    const lv = Math.max(-CHRONIC_MAX, Math.min(CHRONIC_MAX, (st.chronic[k] ?? 0) - v));
    if (lv) st.chronic[k] = lv;
    else delete st.chronic[k];
    st.chronicAge[k] = st.age;
  }
}
function endCond(st, id) {
  const i = st.conds?.findIndex((x) => x.id === id) ?? -1;
  if (i < 0) return;
  withdrawCond(st, st.conds[i]);
  st.conds.splice(i, 1);
  if (!st.conds.length) delete st.conds;
}
// เงินรายปีของสภาวะ (59b): money = เท่าของรายได้ครัวเรือนต่อปี (รายได้ประชาชาติต่อคน × 12 ตามยุค — ไม่ผูกกับว่าทำงานอยู่ไหม ตกงานก็ยังหักได้) · ติดลบได้ตามกติกาหนี้เดิม ไม่มีเพดานพิเศษ
function condMoney(st, era, year) {
  for (const c of st.conds ?? []) if (c.money) st.money -= c.money * nationalIncome(era, yearKey(st), year) * 12;
}
// หมดอายุหลังคิดผลของปีที่ถึง until (เรื้อรัง+เงิน) — years: N มีผลครบ N รอบตรงป้าย "อีก N ปี"
export const expireConds = (st) => {
  for (const c of (st.conds ?? []).filter((x) => st.age >= x.until)) endCond(st, c.id);
};
export const condActive = (st, id) => !!st.conds?.some((x) => x.id === id);
// "อีกราว N ปี" สำหรับป้าย (59b) · หมดเมื่ออายุถึง until
export const condYearsLeft = (st, id) => {
  const c = st.conds?.find((x) => x.id === id);
  return c ? Math.max(1, c.until - st.age) : 0;
};
export const condLabels = (st) => (st.conds ?? []).flatMap((c) => {
  const name = st.content.conds?.[c.id]?.name;
  return name ? [`${name} · อีก ${condYearsLeft(st, c.id)} ปี`] : [];
});

// ไอเทมติดตัว (B78): state สร้างตอนได้ชิ้นแรก — ชีวิตที่ไม่เคยได้ของและเซฟก่อนมีระบบจึงไม่มีช่องนี้ ผู้อ่านใช้ itemsOf ได้ช่องว่าง
export const itemsOf = (st) => st.items ?? emptyItems(st.content.items);
// จอโชว์ช่องไอเทมเมื่อโลกซ้อนทับถึงขั้น 3 หรือมีของแล้ว — ก่อนนั้นช่องว่างเปล่าบอกใบ้ระบบที่ผู้เล่นยังไปไม่ถึง
export const itemsVisible = (st) => overlapStageOf(st) >= 3 || (st.items ? Object.values(st.items.wear).some(Boolean) || st.items.bag.length > 0 : false);

// ไม่ดึงเลขสุ่ม: ได้ชิ้นแรกในลิสต์ที่ยังไม่มี ครบแล้วไม่ได้เพิ่ม · ลงช่องชนิดตรงถ้าว่าง ไม่งั้นเข้าเป้ · เป้เต็มขายทันที (ไม่มีปุ่มทิ้ง/ให้)
// ของบำรุง (ใบ 197): ชิ้นที่บวกมากกว่าขึ้นสวมแทน ชิ้นเก่าลงเป้ (เป้เต็มขายชิ้นเก่า)
// คืนข้อความที่ผู้เล่นเห็น หรือ null เมื่อไม่ได้อะไร
function gainLoot(st, ids) {
  const reg = st.content.items;
  const it = itemsOf(st);
  const id = ids.find((x) => !Object.values(it.wear).includes(x) && !it.bag.includes(x));
  if (!id) return null;
  st.items = it;
  const item = reg.list[id];
  const old = it.wear[item.slot];
  const put = placeItem(reg, it, id);
  let where = put === 'wear' ? ` ใส่ช่อง${reg.slots[item.slot]}` : put === 'bag' ? ' เก็บเข้าเป้' : ' แต่เป้เต็ม เลยขายต่อได้เงินแทน';
  if (put === 'swap' || put === 'swap-sold') where = ` ใส่ช่อง${reg.slots[item.slot]}แทน${reg.list[old].name}`;
  if (put === 'swap-sold') {
    st.money += moneyValue(st, reg.list[old].sell);
    where += ' ของเดิมขายต่อเพราะเป้เต็ม';
  }
  if (!put) st.money += moneyValue(st, item.sell);
  return `${item.text} · ได้${item.name}${where}`;
}

// เรื้อรังไหลทุกปี แล้วจางลงระดับละ 1 ทุก CHRONIC_FADE ปีนับจากครั้งล่าสุดที่ระดับเปลี่ยน
// ไม่แตะเส้นสุขภาพธรรมชาติ — ป่วยเรื้อรังจึงเพิ่มโอกาสตายจริง
export function flowChronic(st) {
  for (const [k, lv] of Object.entries(st.chronic)) {
    st[k] = clamp(st[k] + lv * CHRONIC_STEP[k]);
    if (st.age - st.chronicAge[k] < CHRONIC_FADE) continue;
    // ส่วนของสภาวะที่ยังไม่หมดไม่จาง — จางเฉพาะส่วนที่เหลือ (ไม่มีสภาวะ = base เท่า lv ทางเดิมทุกไบต์)
    const held = (st.conds ?? []).reduce((a, c) => a + (c.fx[k] ?? 0), 0);
    if (!(lv - held)) continue;
    const next = lv - Math.sign(lv - held);
    if (next) st.chronic[k] = next;
    else delete st.chronic[k];
    st.chronicAge[k] = st.age;
  }
}

// พ่อแม่แก่และตายตามตารางชีพเดียวกับตัวเอง (แนวชีวิตของปีปฏิทินนั้น) ด้วย stream ของครอบครัว · สาเหตุ+นัดป่วยจาก kinCauseRng (B110)
// พ่อ/แม่ที่เป็นผู้เล่นรุ่นก่อน (diesAt) ตายตามชะตาที่เล่นไปแล้ว ไม่สุ่มซ้ำ · สาเหตุติดมากับ heir
// พ่อแม่ที่จากไปเองปีนี้ลงบันทึกสูญเสีย (ตายจาก op die ไม่ผ่านทางนี้ การ์ดใบนั้นเล่าเองแล้ว) · คนที่หายไปต่างโลกไม่มีงานศพให้ไว้อาลัย
function parentLost(st, p, year, out) {
  parentDied(st, p, year);
  if (p.gone) return;
  const loss = { role: 'parent', name: p.name ?? null, sex: p.sex, age: p.diedAge, year, atYou: st.age, ...(p.cause && { cause: p.cause }) };
  st.kinLoss.push(loss);
  out.push(loss);
}

function ageParents(st, year) {
  const lost = [];
  for (const p of st.parents) {
    if (!p.alive) continue;
    p.age += 1;
    const roll = st.famRng.next();
    if (p.diesAt !== undefined) {
      if (p.age >= p.diesAt) {
        p.diedAge = p.age;
        parentLost(st, p, year, lost);
      }
      continue;
    }
    const cause = kinDeathRoll(st.content.era, yearKey(st), st.kinCauseRng, p, year, p.age, roll);
    if (cause) {
      p.diedAge = p.age;
      p.cause = cause;
      parentLost(st, p, year, lost);
    }
  }
  return lost;
}

// การ์ดไว้อาลัย: ปีละใบ ให้คนที่ใกล้สุด (rank น้อย = ใกล้) · ผู้เล่นอายุต่ำกว่า minAge ยังเลือกวิธีไว้อาลัยไม่ได้
// หลาน/สัตว์/ฝูง และคนที่ไม่ได้การ์ด คงบรรทัดแจ้งเดิม · พ่อแม่ตอนผู้เล่นเด็กเล็กลงบันทึกอย่างเดียว ไม่มีบรรทัด
export const GRIEF = { minAge: 7, adultAge: 18, novice: 20, rank: { spouse: 0, child: 1, parent: 2 }, id: (l) => `grief_${l.role}_01`, prefix: 'grief_' };
const lossLine = (st, l) => ({ kind: 'result', type: 'A', age: st.age, stage: stageOf(st.age), text: lossText(l), loss: l, ...(careHelp(l.cause) && { help: careHelp(l.cause) }), digest: 'kin_loss', tag: 'loss' });
function queueLosses(st, lost) {
  const can = st.age >= GRIEF.minAge ? lost.filter((l) => GRIEF.rank[l.role] !== undefined) : [];
  const top = can.reduce((a, l) => (!a || GRIEF.rank[l.role] < GRIEF.rank[a.role] ? l : a), null);
  const ev = top && st.content.events.find((e) => e.id === GRIEF.id(top));
  for (const l of lost) {
    if (l === top && ev) {
      st.due.push({ kind: 'eraEvent', ev, age: st.age, grief: l });
      continue;
    }
    if (l.role === 'parent' && st.age < GRIEF.minAge) continue;
    st.due.push(lossLine(st, l));
  }
}

// มรดกจากรุ่นก่อน (ทางเป็นลูก) ถึงมือปีที่พ่อ/แม่ผู้เล่นรุ่นก่อนตาย · เก็บเป็นเท่าของรายได้ครัวเรือนทั้งปีของประเทศ แปลงเป็นบาทของปีนี้
function receiveLegacy(st, year, stage) {
  const { units, debt, from, teacher } = st.legacy;
  st.legacy = null;
  // มรดกมาพร้อมการจากไป — มรดกตอนแรกเกิด (ตายปีที่ลูกเกิด) ต้องปิดชีวิตพ่อ/แม่ตรงนี้ ageParents ยังไม่เคยเดิน
  for (const p of st.parents) {
    if (!p.ancestor || !p.alive) continue;
    parentDied(st, p, year);
  }
  const baht = units * nationalIncome(st.content.era, yearKey(st), year) * 12;
  st.money += baht;
  const ancestor = st.parents.find((p) => p.ancestor);
  const who = from ?? (ancestor?.sex === 'หญิง' ? 'แม่' : 'พ่อ');
  const sum = Math.round(baht).toLocaleString('en-US');
  // หลาน/เหลน (B18): รุ่นก่อนไม่ใช่พ่อแม่ มรดกตกทอดผ่านพ่อแม่ — พ่อแม่ไม่ได้จากไปด้วย
  const text = teacher
    ? (baht > 0 ? `${who}จากไป แบ่งทรัพย์ไว้ให้ศิษย์ ${sum} บาท` : `${who}จากไป ไม่มีทรัพย์เหลือถึงศิษย์`)
    : !ancestor && from
    ? (baht > 0 ? `มรดกจาก${who}ตกทอดผ่านพ่อแม่มาถึงเรา ${sum} บาท` : debt ? `${who}จากไปพร้อมหนี้ ทายาทรับผิดไม่เกินมรดก หนี้จึงไม่ตกถึงเรา` : `${who}จากไป ไม่มีทรัพย์เหลือตกทอดมาถึงเรา`)
    : baht > 0
      ? `${who}จากไป ทิ้งมรดกส่วนของเราไว้ ${sum} บาท`
      : debt
        ? `${who}จากไปพร้อมหนี้ ทายาทรับผิดไม่เกินมรดกที่ได้ หนี้ที่เหลือจึงไม่ตกถึงเรา`
        : `${who}จากไป ไม่มีทรัพย์เหลือเป็นมรดก`;
  st.due.push({ kind: 'result', type: 'A', age: st.age, stage, text, tag: 'inherit', ...resultSlot(st, 'inherit') });
}

// ขุดสมบัติที่ฝังในจังหวัดนี้ (ข้อ 6): ได้ส่วน share ของยอด (0 = ยกให้คนอื่นหมด) · ก้อนนี้หมดไปทุกกรณี · เป็นบาทของปีที่ขุด
function digTreasure(st, share) {
  const baht = treasureUnits(st) * share * nationalIncome(st.content.era, yearKey(st), st.birthYear + st.age) * 12;
  st.money += baht;
  st.past = { ...st.past, treasures: st.past.treasures.filter((t) => t.province !== st.province) };
  const text = baht > 0 ? `ได้เงินจากของที่ขุดเจอ ${Math.round(baht).toLocaleString('en-US')} บาท` : 'ของที่ขุดเจอไม่ได้เป็นของเรา';
  return { kind: 'result', type: 'A', age: st.age, stage: stageOf(st.age), text, tag: 'inherit' };
}

// จดหมายคำฝาก (afterfall-3): ตามหลังการ์ดมรดก ⇒ ไม่มีทางออกขณะผู้ฝากยังอยู่ · ไม่กินโควตาปี ไม่ดึงเลขสุ่ม
// ใบที่ออกเลือกจาก parent_flags (ชนิดคำฝาก) · ธงไม่ถึงชั้นนี้ = ไม่มีใบ
function receiveLetter(st) {
  st.letter = { ...st.letter, read: true };
  const ev = st.content.events.find((e) => e.id.startsWith(LETTER.read) && whenOk(st, e.when));
  if (!ev) return;
  st.done[ev.id] = true;
  st.fired[ev.id] = { n: 1, age: st.age };
  st.due.push({ kind: 'eraEvent', ev, age: st.age });
}

// พี่น้องแย่งมรดก: บังคับออกครั้งเดียวในปีแรกของทายาท (กองสุ่มรับประกันไม่ได้) · ไม่มีพี่น้องที่ยังอยู่ = ไม่มีใครให้แย่ง
// ไม่กินโควตาปี ไม่ดึงเลขสุ่ม
const SIB_FEUD = 'sib_feud_';
const CHILD_SIB = 10, ADULT_SIB = 18;
function receiveSibFeud(st) {
  if (!st.parentFlags?.sib_feud) return;
  // ข้อความให้พี่น้องกระซิบ/ยื่นกระดาษ — คนโตสุดต้องโตพอจะทำได้ ยังเล็กก็รอปีที่ถึงวัย
  const sib = feudSib(st);
  if (!sib || st.birthYear + st.age - sib.born < (st.age < ADULT_SIB ? CHILD_SIB : ADULT_SIB)) return;
  const cards = st.content.events.filter((e) => e.id.startsWith(SIB_FEUD));
  if (cards.some((e) => st.done[e.id])) return;
  const ev = cards.find((e) => whenOk(st, e.when));
  if (!ev) return;
  st.done[ev.id] = true;
  st.fired[ev.id] = { n: 1, age: st.age };
  st.due.push({ kind: 'eraEvent', ev, age: st.age });
}

// pickFocus ไม่เลือกพี่น้อง และ focusOf สำรองตัดคนย้ายออก — พี่น้องรุ่นโตส่วนใหญ่ย้ายแล้ว ผลความผูกพันจะหายเงียบถ้าไม่ตั้งคนเป้าเอง (คนโตสุดที่ยังอยู่ ไม่ดึงเลขสุ่ม)
const feudSib = (st) => st.kin.filter((k) => k.role === 'sibling' && k.alive).sort((a, b) => a.born - b.born)[0];
function focusFeudSib(st) {
  const m = feudSib(st);
  if (m) st.kinFocus.sibling = m.id;
}

// ลูกของคู่อริ (tld 08): เกมนัดส่งเองหลังเขาตาย เพราะกองสุ่มไม่รับประกันว่าจะได้เจอ · สุ่มปีจาก stream แยก ชีวิตอื่นจึงดึงเลขสุ่มเท่าเดิม
const RIVAL_HEIR = 'feud_heir';
const RIVAL_HEIR_SALT = 0x7e1d08;
const RIVAL_HEIR_YEARS = [1, 3];
function bookRivalHeir(st) {
  const m = cohortOf(st);
  if (!m || m.alive || !isEnemy(m) || st.done[RIVAL_HEIR] || st.scheduled.some((x) => x.event === RIVAL_HEIR)) return;
  const ev = st.content.events.find((e) => e.id === RIVAL_HEIR);
  if (!ev || !whenOk(st, ev.when)) return;
  st.scheduled.push({ event: ev.id, age: st.age + makeRng(mixSeed(st.seed ^ RIVAL_HEIR_SALT, st.gen ?? 1)).int(...RIVAL_HEIR_YEARS), wait: true });
}

// นิทานวัยชรา (B96 · thai-life-deep ใบ 23): อายุถึงแล้วมีหลานอยู่ด้วย = เล่าเรื่องใหญ่สุดที่ไม่ใช่บาปครั้งเดียวต่อชีวิต
// เรื่องใหญ่สุด = บุญน้ำหนักมากสุดใน deeds · เท่ากันเอาเรื่องแรก (ตรงกับที่หน้าปรโลกเลือกโชว์) · ไม่ดึงเลขสุ่ม การ์ดไม่มีผล
// ไม่มีบุญสักเรื่อง/ไม่มีหลาน = ไม่มีการ์ด ไม่มีช่อง st.tale · ข้อความไม่บอกว่าเป็นบุญ
// หลานต้องโตพอขอฟังและจำได้ (TALE_LISTENER) — หลานทารกไม่นับ
export const TALE_AGE = 58;
export const TALE_LISTENER = 6;
export const bestTale = (deeds = []) => deeds.filter((d) => !d.bad).reduce((a, d) => (a && a.weight >= d.weight ? a : d), null);
const taleText = (d) => `หลานมาขอฟังเรื่องสมัยก่อน คุณเล่าตอนอายุ ${d.age} ที่ “${d.text}” ซ้ำจนหลานจำได้ทุกคำ`;
const retoldTale = (from, t) => `${from}เคยเล่าเรื่องตอนอายุ ${t.age} ที่ “${t.text}” ให้คุณฟังซ้ำจนจำได้ทุกคำ`;
function tellTale(st, stage) {
  if (st.tale || st.age < TALE_AGE || !st.kin?.some((m) => m.role === 'grandchild' && m.alive && !m.left && st.birthYear + st.age - m.born >= TALE_LISTENER)) return;
  const d = bestTale(st.deeds);
  if (!d) return;
  st.tale = { age: d.age, text: d.text, told: st.age };
  st.due.push({ kind: 'result', type: 'A', age: st.age, stage, text: taleText(d), tag: 'tale' });
}

// ย้ายสัดส่วน share ของเงินทั้งหมดเข้าสินทรัพย์เดียว · ด่าน build กั้นปีไว้แล้ว ถึงตรงนี้ปีผิด = เนื้อหาหลุดด่าน
function invest(st, { asset, share }) {
  if (!assetOpen(st.content.era, asset, st.birthYear + st.age)) throw new Error(`${assetName(asset)} ยังไม่มีในปี ${st.birthYear + st.age}`);
  const next = {};
  for (const [id, w] of Object.entries(st.alloc)) next[id] = w * (1 - share);
  next[asset] = (next[asset] ?? 0) + share;
  st.alloc = next;
}

// จบช่วงเรียน: ได้วุฒิ แล้วออกด่านเรียนต่อ หรือการ์ดหางานถ้าเป็นช่วงสุดท้าย
function finishTrack(st, year) {
  const track = st.school && TRACKS[st.school];
  // คนที่ด่านถูกเลื่อน อาจพ้นอายุจบของช่วงเรียนที่เลือกหลังสึกแล้ว ⇒ เทียบตรงตัวจะไม่ออกด่านอีกเลย
  const until = track ? untilOf(st, track) : 0;
  // เฉพาะช่วงที่มีด่านสอบ: ช่องพักปีที่ค้างข้ามไปโรงเรียนอื่นต้องไม่ทำให้จบก่อนเวลา
  const retryYear = !!(st.examGap && track?.exam && st.age >= st.examGap.until);
  if (!track || (st.age !== until && !(st.schoolHeld && st.age > until) && !retryYear)) return;
  if (eduRank(track.edu) > eduRank(st.edu)) st.edu = track.edu;
  // พักปีสอบใหม่ (ใบ 378): จบ ม.ปลายแล้วถือด่านไว้ จนถึงปีสอบใหม่
  if (st.examGap && st.age < st.examGap.until) return;
  // ด่านเรียนต่อ/หางานเป็นทางเลือกของฆราวาส ⇒ บวชอยู่ได้วุฒิก่อน แล้วรอออกปีแรกหลังสึก
  if (st.outside && (st.outside.kind === 'monk' || st.schoolHeld)) {
    st.schoolHeld = true;
    return;
  }

  // เส้นเตรียมทหาร (OQ-1 เจ้าของเคาะ): ยังถือธงฝัน/กำลังอยู่ในสนามสอบ = ด่านจบ ม.6/ปวช. รอจนรู้ผล (trackExit ออกทีหลังใน afterChoice)
  // เฉพาะ ม.ปลาย/ปวช. — ด่านจบ ม.ต้น (เลือกเรียนต่อ) ต้องออกตามเวลา ไม่งั้นเลือก ม.ปลายช้าเกินอายุจบแล้วค้างในโรงเรียน
  if (cadetLive(st) && (st.school === 'upper' || st.school === 'voc')) {
    st.trackWait = true;
    return;
  }
  trackExit(st, track, year);
}

// ทางออกของช่วงเรียน: ด่านสอบ/ด่านเรียนต่อ หรือบันไดยศ/หางาน
// out = ที่วางการ์ด: ต้นปีใช้ st.due · ออกกลางปีหลังรู้ผลสอบใช้ after ของการ์ดที่เพิ่งเลือก (st.due รอขึ้นปีใหม่)
function trackExit(st, track, year, out = st.due) {
  // ใช้สิทธิ์พักปีตรงนี้ที่เดียว: ด่านออกได้ทั้งต้นปีและหลังรู้ผลเตรียมทหาร ล้างทางเดียว = อีกทางไม่จำอายุเข้ามหาวิทยาลัย
  if (st.examGap) {
    delete st.examGap;
    st.examRetried = true;
  }
  if (track.exam) for (const ev of preludes(st, track.exam, year)) out.push({ kind: 'eraEvent', ev, age: st.age });
  if (track.gate) out.push({ kind: 'eraEvent', ev: schoolGate(st), age: st.age });
  else {
    st.school = null;
    // จบโรงเรียนนายร้อยเข้าบันไดยศ: เลิกเป็น นตท. (G2 เจ้าของเคาะ 2026-11-06) · เฟส 3 ค่อยใส่ยศจริง
    // ติดยศแล้วเอาคำนำหน้านักเรียนออก ทั้ง "นรม." และ "นตท." (เจ้าของเคาะ 2026-11-11)
    if (track.ladder && CADET_TITLES.includes(st.title)) delete st.title;
    if (track.ladder) applyEffects(st, { ladder: track.ladder });
    else dueJob(st);
  }
}

// เริ่มกลางวัย (B76 ผู้สืบสายเลือด): คนที่โตมาแล้วจริง ไม่เล่นวัยเด็กซ้ำ · ค่าสถานะเดินตามธรรมชาติของปีที่ข้าม ไม่มีเหตุการณ์ ไม่ดึงเลขสุ่มของโลก
// พ่อแม่: คนที่มีอายุตายจริง (คนในครอบครัวรุ่นก่อน) ตายตามนั้น · คนที่สร้างใหม่ยังอยู่ · รุ่นก่อน (ancestor) ตายปีที่เริ่มผ่านมรดก
function skipToAge(st, age) {
  const era = st.content.era;
  while (st.age < age) {
    st.age += 1;
    const year = st.birthYear + st.age;
    st.price *= 1 + inflationRate(era, yearKey(st), year) / 100;
    const r = healthDecay(st.age);
    st.health = clamp(st.health * (1 - r));
    st.healthNatural *= 1 - r;
    barYear(st);
    st.happiness = clamp(st.happiness + (st.baseHappiness - st.happiness) * HAPPY_PULL);
    st.knowledge = clamp(st.knowledge + (knowledgeGain(st.age) * moodMul(st) * (100 - st.knowledge)) / 100);
    st.relations = clamp(st.relations * (1 - RELATION_FADE));
    for (const p of st.parents) {
      if (!p.alive) continue;
      p.age += 1;
      if (p.diesAt !== undefined && !p.ancestor && p.age >= p.diesAt) {
        p.diedAge = p.age;
        parentDied(st, p, year);
      }
    }
  }
  st.lowWarned = st.health <= WARN.human;
  st.standing = [{ age: st.age, cls: CLASSES.indexOf(st.cls) }];
}

// ช่วงเรียนตามอายุจริง: ถึงมัธยมปลายเสมอ (16–18) · 18 = เพิ่งจบ ออกด่านสอบ/ทางต่อปีนี้
// 19–22 = เรียนมหาวิทยาลัยถ้าความรู้ถึงเกณฑ์ (ปีจบ = ออกการ์ดหางานปีนี้) · ไม่ถึง = เลิกเรียนแล้ว หางานทันที
// เกินปีจบมหาวิทยาลัย (ศิษย์) ความรู้ถึงเกณฑ์ = จบมาแล้ว หางาน — ช่วงเรียนจบเฉพาะปีที่อายุตรง ตั้งให้เรียนจะค้างตลอดชีวิต
// kp = ทางเรียนที่พ่อแม่เลือกให้ (ใบ 379): p2 work ออกทำงานตั้งแต่จบ ม.ต้น (p3 uni ทับได้) · p2 voc เข้าสายอาชีวะ · p3 uni/work ตัดสินเรื่องมหาวิทยาลัยแทนเกณฑ์ความรู้
function startSchool(st, year, kp = null) {
  st.edu = TRACKS.lower.edu;
  if (kp?.p2 === 'work' && kp.p3 !== 'uni') {
    st.school = null;
    dueJob(st);
    return;
  }
  const lower = kp?.p2 === 'voc' ? 'voc' : 'upper';
  if (st.age <= TRACKS[lower].until) {
    st.school = lower;
    finishTrack(st, year);
    return;
  }
  st.edu = TRACKS[lower].edu;
  if (lower === 'upper') noteUpperDone(st);
  if (kp?.p3 === 'hvoc') {
    if (st.age <= TRACKS.hvoc.until) {
      st.school = 'hvoc';
      finishTrack(st, year);
      return;
    }
    st.edu = TRACKS.hvoc.edu;
  } else if (kp?.p3 ? kp.p3 === 'uni' : lower === 'upper' && st.knowledge >= HEIR_UNI_KNOW) {
    if (st.age <= TRACKS.uni.until) {
      st.school = 'uni';
      finishTrack(st, year);
      return;
    }
    st.edu = TRACKS.uni.edu;
  }
  st.school = null;
  dueJob(st);
}

// การ์ดหางาน: ระหว่างถือธงฝันเตรียมทหาร เลื่อนไว้ (needJob) ออกหลังธงหลุด (เจ้าของเคาะ 2026-11-06)
// ยังอยู่ในเส้นเตรียมทหาร: ถือธงฝัน · มีลำดับสนามสอบค้าง · หรือผ่านประตูสนามแล้วแต่ยังไม่จบปีสอบ (cadet_exam_door)
// ประตูต้องนับ: ตัวเลือกเช้าวันสอบล้างธงฝันก่อนแกนเปิดลำดับสนามสอบ — ไม่นับ = การ์ดหางานที่เลื่อนไว้หลุดออกกลางสนามสอบ (S3 ข้อ B)
// ปล่อยด่านจบ ม.6/ปวช. ที่เลื่อนไว้ (OQ-1) เมื่อพ้นเส้นสอบ · สอบติด = เปลี่ยน track ไปแล้ว ไม่มีด่านนี้ · out = คิวที่จะวางการ์ด
function releaseTrack(st, out) {
  if (!st.trackWait || cadetLive(st)) return;
  st.trackWait = false;
  // ยังพักปีอยู่: finishTrack ออกด่านให้เองในปีสอบใหม่
  if (st.examGap && st.age < st.examGap.until) return;
  // ด่านที่รอเป็นของ ม.ปลาย/ปวช. เท่านั้น: การ์ดพาเข้ามหาวิทยาลัยไปแล้ว = ทิ้งด่านเก่า ไม่ใช่จบช่วงเรียนใหม่
  const track = !(st.flags.cadet_passed && !leftCadet(st)) && (st.school === 'upper' || st.school === 'voc') && TRACKS[st.school];
  if (track) trackExit(st, track, st.birthYear + st.age, out);
}
// เลิกสอบแล้ว (cadet_let_go) ประตูไม่นับ: คนสละที่นั่งถือประตูข้ามปีไว้รอการ์ดสอบซ้ำ ถ้าเลิกกลางทาง ประตูไม่มีปีสอบมาล้าง
// ธงฝันนับแค่ในอายุที่ยังสอบได้: พ้นแล้วไม่มีลำดับสอบมาล้างให้ ด่านจบ ม.6/การ์ดหางานจะค้างตลอดชีวิต
const cadetLive = (st) => !!((st.flags.cadet_dream && st.age <= (st.content.cadet?.numbers?.last_age ?? 18)) || st.cadet || (st.flags.cadet_exam_door && !st.flags.cadet_passed && !st.flags.cadet_let_go));
// ออกจากโรงเรียนเตรียมทหารกลางทาง (เฟส 3 · ลาออกเอง หรือ ออกเพราะบาดเจ็บ · เจ้าของสั่ง "เริ่มสร้าง" 2026-11-16)
// เอาคำนำหน้านักเรียนออก แล้วกลับไปเรียน ม.ปลายตามเดิม · อายุถึงวันจบ ม.ปลายแล้ว = ไปการ์ดหางาน (track ที่เลยวันจบไปแล้วไม่จบเอง)
export function leaveCadetSchool(st) {
  (st.cadetInfo ??= { tries: 0 }).left = true;   // จำว่าออกแล้ว: ทางหางาน/ด่านจบ ม.ปลายกลับมาเป็นแบบคนทั่วไป (ช่วง 5b ฮับเคาะ 2026-11-16)
  if (CADET_TITLES.includes(st.title)) delete st.title;
  if (st.age < TRACKS.upper.until) st.school = 'upper';
  else {
    noteUpperDone(st);
    st.school = null;
    dueJob(st);
  }
}
// ออกจากโรงเรียนเตรียมทหารกลางทางแล้ว (ธงสอบติดยังอยู่)
const leftCadet = (st) => !!st.cadetInfo?.left;
function dueJob(st) {
  if (cadetLive(st)) st.needJob = true;
  else st.due.push({ kind: 'eraEvent', ev: jobCard(st), age: st.age });
}
// เกณฑ์เดียวกับด่านสอบโรงเรียนดัง (career.mjs) — มหาวิทยาลัยรัฐเองไม่มีเกณฑ์ล็อก มีแต่โอกาสสอบติด
const HEIR_UNI_KNOW = 55;

// home_inherited แยกบ้านรับมาออกจากบ้านที่หาเอง (ฉายา homeowner ไม่นับ) · ล้มละลายก่อนถึงวัย = ไม่ได้
const HOUSE_AGE = 19;
function inheritHouse(st) {
  if (!st.houseDue || st.age < HOUSE_AGE) return;
  delete st.houseDue;
  if (st.bankruptcies) return;
  raiseFlag(st, 'home_owner');
  raiseFlag(st, 'home_inherited');
}

const omenGapOf = (st) => {
  const c = st.content.tree?.omen;
  return c?.nodes.includes(st.tree?.cur) ? c.gap : OMEN.gap;
};

const peopleField = (st) => { const people = stagePeople(st); return people.length ? { people } : {}; };
// เดินหนึ่งปี: ทุกอย่างไหลเป็นรายปีในลูปนี้ที่เดียว การกระโดดหลายปีจึงได้ผลเท่ากับเดินทีละปีเสมอ
// catchUp = วนปีที่หายไประหว่างทริปต่างโลก (ผู้เล่นไม่อยู่บ้าน) — ไม่เล่านิทานในปีพวกนั้น ปีแรกหลังกลับเล่าแทน
export function stepYear(st, catchUp = false) {
  noteWealthYear(st);
  const prevStage = stageOf(st.age);
  // จำก่อน lifeTreeYear: ปีที่ทุ่มครบ มันเลื่อน cur ไปโหนดถัดไปแล้ว
  const omenGap = omenGapOf(st);
  const commUp = commYear(st);
  lifeTreeYear(st, catchUp);
  natureLock(st);
  // ปีสุดท้ายที่ทำงานต้องวัดก่อนขึ้นอายุ — ขึ้นแล้ว isWorking เป็นเท็จ
  // คนที่ยังนั่งตำแหน่งเต็มเวลาหลังเกษียณวัดใหม่ทุกปีจนเลิกทำงาน — ปีที่ปกติถึงเกษียณได้ค่าเดิม
  if (isWorking(st) && st.age + 1 >= RETIRE_AGE) {
    st.retireBase = (workIncome(st, undefined, undefined, 1) * 12) / st.price;
    st.pension = pensionNow(st);
  }
  // ปีทำงานต่ออาชีพ — อาชีพหลักที่ชาติถัดไปจำได้ (past.mjs) · ช่องเกิดปีแรกที่ทำงาน
  if (isWorking(st)) {
    const w = (st.workYears ??= {});
    w[st.occupation] = (w[st.occupation] ?? 0) + 1;
    // ช่วงงานตามอายุ (ui-redo 131) ให้แผงตัวฉันเรียงประวัติงาน · ปีว่างงานคั่น = ช่วงใหม่ · workYears คงไว้ให้ past/titles
    // เซฟก่อนมีช่องนี้เริ่มนับจากปีที่เล่นต่อ — ปีก่อนหน้าจอคิดจาก workYears ลบผลรวมช่วง ไม่เดาอายุย้อนหลัง
    const spans = (st.workSpans ??= []);
    const last = spans.at(-1);
    if (last?.occ === st.occupation && last.to === st.age - 1) last.to = st.age;
    else spans.push({ occ: st.occupation, from: st.age, to: st.age });
  }

  st.age += 1;
  inheritHouse(st);
  const year = st.birthYear + st.age;
  driftHold(st, year);
  st.price *= 1 + inflationRate(st.content.era, yearKey(st), year) / 100;

  const r = healthDecay(st.age);
  st.health = clamp(st.health * (1 - r));
  st.healthNatural *= 1 - r;
  barYear(st, catchUp);
  chronicDrain(st);
  st.happiness = clamp(st.happiness + (st.baseHappiness - st.happiness) * HAPPY_PULL);
  st.knowledge = clamp(st.knowledge + (knowledgeGain(st.age) * moodMul(st) * (100 - st.knowledge)) / 100);
  st.relations = clamp(st.relations * (1 - RELATION_FADE));
  flowChronic(st);
  const parentsLost = ageParents(st, year);
  // คนในบ้านจากไปเองปีนี้ = การ์ดแจ้งทุกครั้ง ก่อนเหตุการณ์ของปี
  // digest = ชนิดข่าวญาติ/สัตว์ (ui-redo ใบ 27) ให้จอรวมหลายใบติดกันเป็นใบเดียว · ป้ายคงที่ไม่ดึงเลขสุ่ม · ข่าวตัวเรา/เงิน/ตำแหน่งไม่ติด จึงคงใบเดี่ยว
  queueLosses(st, [...parentsLost, ...ageKin(st, year, yearlySaving(st))]);
  // เพื่อนที่จะจากไปปีหน้า: นัดใบบอกลาปีนี้ ใบแรกที่เงื่อนไขผ่าน (1166)
  for (const m of friendByeDue(st)) {
    const ev = FRIEND_BYE.map((id) => st.content.events.find((e) => e.id === id)).find((e) => e && !st.done[e.id] && (!e.when || (whenOk(st, e.when) && friendFits(st, e.when.family, m))));
    if (ev) st.scheduled.push({ event: ev.id, age: st.age, who: m.id });
  }
  for (const n of kinIllNews(st, year)) st.due.push({ kind: 'result', type: 'A', age: st.age, stage: stageOf(st.age), ...n, digest: 'kin_ill', tag: 'sick' });
  for (const m of petArrivals(st, year)) st.due.push({ kind: 'result', type: 'A', age: st.age, stage: stageOf(st.age), text: petArriveText(m), digest: 'pet', tag: 'pet' });
  if (st.terminal && !st.terminal.told) {
    st.terminal.told = true;
    st.terminal.toldAge = st.age;
    // ตรวจเจอปีเดียวกับนัด = ไม่มีปีเหลือให้ drain ก่อนด่านตายของอายุนัด ⇒ หลอดหมดทันที ไม่งั้นตายเลยนัดไป 1 ปี
    st.terminal.rate = st.health / Math.max(1, st.terminal.age - st.age);
    if (st.terminal.age <= st.age) st.health = Math.min(st.health, CHRONIC_FLOOR);
    st.due.push({ kind: 'result', type: 'A', age: st.age, stage: stageOf(st.age), text: ILL_TEXT[st.terminal.cause], illness: { cause: st.terminal.cause, left: st.terminal.age - st.age }, tag: 'sick', ...resultSlot(st, 'sick') });
    // ถามเรื่องค่ายาครั้งเดียวต่อชีวิต ต่อจากใบแจ้งโรค · ไม่หักโควตาการ์ดสุ่ม ทางไม่จ่ายจึงได้ชีวิตเดิม
    const plan = st.content.events.find((e) => e.illness_plan && !st.done[e.id] && inYears(e, year) && awayOk(st, e) && whenOk(st, e.when));
    if (plan) {
      st.done[plan.id] = true;
      st.due.push({ kind: 'eraEvent', ev: plan, age: st.age });
    }
  }
  // การ์ดของโรคที่นัด (tld 374) แกนส่งเองปีละไม่เกินใบเดียว — เหลือเวลา 1–3 ปี กองสุ่มออกให้ไม่ทัน
  // ปีที่วนชดเชยระหว่างทริปต่างโลกไม่มีใครเห็นการ์ด จึงไม่จดว่าใช้ไปแล้ว
  if (st.terminal?.told && !catchUp) {
    const care = st.content.events.find((e) => e.ill_care && !st.done[e.id] && inYears(e, year) && whenOk(st, e.when) && awayOk(st, e));
    if (care) {
      st.done[care.id] = true;
      st.due.push({ kind: 'eraEvent', ev: care, age: st.age });
      takeYearQuota(st);
    }
  }
  // ผลตอบแทนคิดกับเงินต้นปีก่อนเงินเก็บของปีนี้เข้า · ติดลบ = หนี้ ทบดอกเบี้ยเงินกู้ของปีนั้น
  const era = st.content.era;
  const { news, skipped } = eraNews(st, year);
  if (st.money > 0) {
    const r = portfolioReturn(era, yearKey(st), st.alloc, year);
    // ข่าวเศรษฐกิจที่ถูกข้าม ผู้เล่นไม่เห็นเหตุ พอร์ตจึงไม่ขาดทุนปีนั้น (กำไรยังได้)
    st.money *= 1 + (skipped.some((e) => e.kind === 'economy') ? Math.max(0, r) : r);
  } else if (st.money < 0) st.money *= 1 + lendingRate(era, yearKey(st), year);
  if (isWorking(st)) {
    const saved = yearlySaving(st, year) * spendMult(st);
    const cost = householdCost(st, year);
    st.money += saved - cost;
    householdStrain(st, cost, saved);
  }
  // เกษียณยังเลือกได้ (เจ้าของเคาะ): ระดับใช้จ่ายมีผลกับรายจ่ายเกษียณ — ประหยัดใช้เงินเก็บช้าลง หรูหราใช้เร็วขึ้น
  // (ทิศเดียวกับตัวคูณเงินเก็บ: save_mult สูง = ออมมาก = รายจ่ายน้อย) · ค่าเริ่ม normal = ÷1 = ค่าเดิม
  else if (st.retireBase !== null) st.money -= retireSpend(st, year) / spendMult(st) - st.pension * st.price;
  // ระหว่างทำงานรวมอยู่ใน yearlySaving แล้ว
  if (!isWorking(st)) st.money += commPay(st, year) * 12 * era.birth.saveRate;
  condMoney(st, era, year);
  expireConds(st);
  marketExpire(st);
  // ใบซ่อมไม่เรียก takeYearQuota (decisions 1035)
  for (const ev of marketRepairCards(st, marketCtx(st))) st.due.push({ kind: 'eraEvent', ev, age: st.age });
  let paid = 0;
  for (const d of st.debts) {
    const p = payDebt(era, yearKey(st), d, year);
    st.money -= p;
    paid += p;
  }
  // บ้านจ่ายส่วนขาดก่อน แล้วค่อยตัดสินผิดนัดกับเพื่อน: คนที่ยังไม่เคยทำงานบ้านจ่ายครบ เพื่อนจึงไม่ได้เงินขาด (เจ้าของเคาะ)
  homePays(st);
  friendMissed(st);
  st.debts = st.debts.filter((d) => !debtDone(d));
  const stage = stageOf(st.age);
  if (st.legacy && st.age >= st.legacy.age) receiveLegacy(st, year, stage);
  if (st.letter && !st.letter.read && !st.legacy && st.age >= st.letter.age) receiveLetter(st);
  receiveSibFeud(st);
  st.trail.push({ year, money: Math.round(st.money) });
  st.statTrail.push(statPoint(st));

  checkBankrupt(st, year, stage);
  debtLoad(st, year, paid);
  informalFlag(st);
  const tone = omenTone(st.ledger);
  if (!tone) st.omenTone = null;
  else if (tone !== st.omenTone && (st.omenAge === null || st.age - st.omenAge >= omenGap)) {
    st.omenTone = tone;
    st.omenAge = st.age;
    st.due.push({ kind: 'omen', tone, age: st.age, stage, text: omenText(tone, st.seed, st.age) });
  }
  if (stage !== prevStage) {
    // จุดกราฟฐานะตระกูล (B95) ทุกต้นช่วงวัย — ไม่ออกไปกับการ์ด
    st.standing.push({ age: st.age, cls: standingOf(st, year) });
    st.due.push({ kind: 'stage', age: st.age, stage, text: `เข้าสู่ช่วง${stage}`, recap: stageRecap(st, st.age - 1), ...peopleField(st) });
    st.stageMark = markStage(st);
  }
  replaceLostRival(st);
  bookRivalHeir(st);
  if (!catchUp) tellTale(st, stage);
  finishTrack(st, year);
  // สายยศ (B40): ปีในขั้นนับตามความสุข ถึงคิวแล้วการ์ดเลื่อนขั้น · ผู้ใหญ่บ้าน/กำนันพ้นตำแหน่งตอนเกษียณ · ครบวาระ/ถูกชวนลงสมัคร = การ์ดเลือกตั้ง
  // การ์ดงบ/ครบวาระของคนมีตำแหน่งการเมืองกินโควตากองสุ่มแบบเรื่องต่อ — เจอทุกวาระ ชีวิตจึงยาวขึ้นเฉพาะสายนี้ (หางด่าน 4)
  // ไม่หัก: การ์ดเลื่อนขั้น (ออกกับคนทำงานแทบทุกคน) · ใบชวนลงสมัครครั้งแรก (ออกกับทุกคนที่คอนเน็คชั่นถึง แม้ไม่ลง) — หักแล้วชีวิตสั้นลงทั้งกระดาน ไม่ใช่แค่หาง
  const officeDueCard = (ev) => {
    st.due.push({ kind: 'eraEvent', ev, age: st.age });
    if (st.office) takeYearQuota(st);
  };
  if (isWorking(st)) {
    ageRank(st, moodMul(st));
    if (promoDue(st)) {
      if (!refreshPromo(st)) {
        if (promoQuiet(st)) quietReview(st, stage);
        else st.due.push({ kind: 'eraEvent', ev: askPromo(st), age: st.age });
      }
    }
    // ข้อเสนองานที่อื่น (tld 33): ปีที่ถึงคิวเลื่อนขั้นให้ใบเลื่อนขั้นไปก่อน · ไม่หักโควตา เหมือนใบเลื่อนขั้น
    else if (offerDue(st)) st.due.push({ kind: 'eraEvent', ev: offerCard(st), age: st.age });
  }
  if (commUp) st.due.push({ kind: 'result', type: 'A', age: st.age, stage, text: commUp.text, inOffice: true, tag: 'good', ...resultSlot(st, 'good') });
  if (st.office && !officeFull(st) && st.age >= RETIRE_AGE) {
    st.due.push({ kind: 'result', type: 'A', age: st.age, stage, text: `อายุครบ ${RETIRE_AGE} พ้นตำแหน่ง${officeName(st)}ตามกฎหมาย ชาวบ้านจัดงานเลี้ยงส่ง`, tag: 'retire', ...resultSlot(st, 'retire') });
    st.office = null;
  }
  if (officeCapDue(st)) {
    st.due.push({ kind: 'result', type: 'A', age: st.age, stage, text: `เป็น${officeName(st)}ครบ ${OFFICE.cap} ปี พ้นตำแหน่งตามกฎหมาย วางมือจากการเมือง`, tag: 'retire', ...resultSlot(st, 'retire') });
    officeCapEnd(st);
  }
  if (partyDissolveDue(st, OFFICE.term)) {
    const fx = { happiness: -1 };
    st.due.push({ kind: 'result', type: 'A', age: st.age, stage, text: `ศาลสั่งยุบพรรค${partyOf(st).name} ป้ายหน้าที่ทำการถูกปลดตั้งแต่บ่าย คุณยังเป็น${officeName(st)}ต่อ แต่ไม่มีพรรคแล้ว`, inOffice: true, ...choiceResult(st, fx, []) });
    applyEffects(st, fx);
    leaveParty(st);
  }
  if (budgetDue(st)) officeDueCard(budgetCard(st));
  const partyCard = partyCardDue(st, (m) => moneyValue(st, m, true));
  if (partyCard) {
    // ดูดครั้งเดียวต่อชีวิต นับตั้งแต่ใบออก
    if (partyCard.id.startsWith('office_poach_')) st.poached = true;
    officeDueCard(partyCard);
  }
  // ทอยเลขสุ่มของการ์ดชวนก่อนเสมอ แล้วจึงดูประตู — ชีวิตที่ประตูปิดดึงเลขเท่าเดิม เส้นทางอื่นจึงไม่ขยับ
  if (officeDue(st) && (st.office || lifeGateOpen(st, OFFICE_GATE))) officeDueCard(partyPickDue(st) ? partyPickCard(st) : officeCard(st));
  if (commRetireDue(st)) {
    st.comm.asked = true;
    officeDueCard(commRetireCard(st));
  }
  uprightDue(st, year, officeDueCard);
  if (recruitDue(st)) st.due.push({ kind: 'eraEvent', ev: recruitCard(st), age: st.age });
  if (isWorking(st) && earlyDue(st)) st.due.push({ kind: 'eraEvent', ev: earlyCard(st), age: st.age });
  if (isAllocAge(st.age)) st.due.push(allocCard(st, year, stage));
  if (news.length) {
    st.lastEraAge = st.age;
    for (const e of news) {
      // เล่าเหตุการณ์บ้านเมืองก่อนเสมอ · มีการ์ดเนื้อหาผูกไว้ = ตามด้วยการ์ดให้เลือกรับมือ
      st.due.push({ kind: 'era', id: e.id, age: st.age, stage, eraKind: e.kind, text: e.name, story: eraStory(st, e, st.content.era.media) });
      const ev = st.content.events.find((c) => c.era === e.id && !st.done[c.id] && whenOk(st, c.when) && (c.when?.age || c.stage === stage));
      if (ev) {
        st.done[ev.id] = true;
        st.due.push({ kind: 'eraEvent', ev, age: st.age });
      }
    }
  }
  heraldNextYear(st, year);
  discipleAsk(st, year);
  if (!catchUp) classCard(st, year);
}

// ใบ 41 (เจ้าของเคาะทาง ก): คนซื่อครบเงื่อนไขแล้วเกมนัดการ์ดเอง ไม่ติดช่วงวัย — กองสุ่มของวัยทำงานจั่วไม่ทันคนที่ครบตอนอายุมาก
// เว้นเท่าตอนของคนเดิมในสายเรื่อง (ARC.same) · เลือกใบด้วย stream แยก ไม่ดึง st.rng ชีวิตที่ไม่เข้าเงื่อนไขจึงเท่าเดิม
// ปีเลือกตั้งข้าม: ใบแพ้เลือกตั้งจะทำให้ใบนี้พูดถึงตำแหน่งที่ไม่มีแล้ว
const UPRIGHT_SALT = 0x41a7e5d3;
function uprightDue(st, year, push) {
  if (!st.upright || !st.office || officeDue(st) || st.age < (st.uprightAt ?? -Infinity) + ARC.same) return;
  const open = st.content.events.filter((e) => e.when?.upright && !st.done[e.id] && inYears(e, year) && whenOk(st, e.when) && awayOk(st, e));
  if (!open.length) return;
  const ev = open[makeRng(mixSeed(st.seed ^ UPRIGHT_SALT, st.age)).int(0, open.length - 1)];
  st.done[ev.id] = true;
  st.fired[ev.id] = { n: 1, age: st.age };
  const prev = st.uprightAt;
  st.uprightAt = st.age;
  push(ev);
  st.due.at(-1).uprightPrev = prev;
}

// ใบ 431: รอบประเมินที่ไม่ถามแล้ว ใช้น้ำหนักของปุ่มแรก "รอผลประเมินตามคิว" · ผ่าน = การ์ดผลใบเดียว ไม่ผ่าน = เงียบ
// ทอยจาก seed+อายุ+ขั้น ไม่ดึง st.rng
const QUIET_SALT = 0x2c9b431d;
function quietReview(st, stage) {
  const ev = promoCard(st), c = ev.choices[0];
  const win = makeRng(mixSeed(mixSeed(st.seed ^ QUIET_SALT, st.age), hashStr(ev.id)));
  const o = weighted(win, c.outcomes, outcomeWeights(st, ev, c));
  if (!o.ok) return promote(st, 0);
  // อ่านนิสัยก่อนผลลง (เลื่อนขั้นเปลี่ยนอาชีพ) · ป้ายติดบนการ์ดผลเอง เพราะใบถัดไปของปีอาจเป็นเรื่องอื่น
  const nat = natureBoost(st, ev);
  const because = applyEffects(st, o.effects, 1, 1, 1, nat);
  // นัดที่ผูกกับผล (การ์ดเงินก้อนขั้นบนสุด ใบ 30) ต้องได้เท่าคนที่กดปุ่ม · ไม่ใส่ pick เพราะผู้เล่นไม่ได้เลือก
  for (const s of o.schedules ?? []) st.scheduled.push({ event: s.event, age: st.age + win.int(s.after_years[0], s.after_years[1]), from: st.age });
  st.due.push({ kind: 'result', type: 'A', age: st.age, stage, text: `ผลประเมินรอบนี้ออกแล้ว ${o.text}`, tag: fxTag(o.effects, []), evId: ev.id, ...(because && { because: nat.text }) });
}

// การ์ดชนชั้นที่แกนส่งเอง (ใบ 43) เรียงตามลำดับชนะ · ปีละใบเดียว ใบที่แพ้ลำดับรอปีถัดไป · ชีวิตที่ไม่มีธงและไม่ถึงเกณฑ์ไม่ถูกแตะ
const CLASS_CARDS = [
  ['class_th_born_debt', (st) => !!st.flags[DEBT_BOND]],
  // ทายาทที่เริ่มเล่นพ้นวัยการ์ดเปิดเรื่อง (decisions 1450)
  ['class_th_heir_book', (st) => !!st.flags[DEBT_BOND] && !!st.parentFlags?.[DEBT_BOND] && !st.done.class_th_born_debt],
  ['class_th_first_pay', (st) => !!st.flags[DEBT_BOND] && isWorking(st) && eduRank(st.edu) >= eduRank('อาชีวะ')],
  ['class_th_rise', (st) => thaiStanding(st, isWorking(st)) === 'influential'],
  ['class_th_desk', (st) => !!st.flags[DEBT_BOND] && deskYear(st)],
];
function classCard(st, year) {
  for (const [id, due] of CLASS_CARDS) {
    // โต๊ะกลับมาอีกครั้งเดียวถ้ายังติดหนี้ (decisions 1543 · when.flags ของใบกันคนหลุดหนี้): deskAt คืออายุที่เจอครั้งแรก ลบเมื่อกลับมาแล้ว
    const back = id === 'class_th_desk' && st.deskAt !== undefined;
    if (back ? !deskBack(st) : st.done[id] || !due(st)) continue;
    const ev = st.content.events.find((e) => e.id === id && inYears(e, year) && whenOk(st, e.when) && awayOk(st, e));
    if (!ev) continue;
    st.done[id] = true;
    if (back) delete st.deskAt;
    else if (id === 'class_th_desk') st.deskAt = st.age;
    st.due.push({ kind: 'eraEvent', ev, age: st.age });
    takeYearQuota(st);
    return;
  }
}

// มีคนมาขอเป็นศิษย์ (ใบ tld18): รับได้หลายคนต่อชีวิตแต่นัดใน st.scheduled ออกใบเดิมซ้ำไม่ได้ จึงลง st.due ตรงแบบลางภัยยุค
// ทอยจาก seed+อายุ ไม่ดึง st.rng · ช่อง discAsk (อายุที่ถูกถามล่าสุด) เกิดเมื่อการ์ดออกเท่านั้น ชีวิตที่ไม่เจอจึงเท่าเดิมทุกช่อง
function discipleAsk(st, year) {
  const [lo, hi] = DISCIPLE_ASK.teacher;
  if (st.age < lo || st.age > hi) return;
  if (st.discAsk !== undefined && st.age - st.discAsk < DISCIPLE_ASK.gap) return;
  if (st.kin.filter((m) => m.role === 'disciple').length >= DISCIPLE.max) return;
  const ev = st.content.events.find((c) => c.id.startsWith(DISCIPLE_ASK.prefix) && inYears(c, year) && whenOk(st, c.when) && awayOk(st, c));
  if (!ev || makeRng(mixSeed(st.seed ^ DISCIPLE_ASK.salt, st.age)).next() >= DISCIPLE_ASK.p) return;
  st.discAsk = st.age;
  st.done[ev.id] = true;
  st.due.push({ kind: 'eraEvent', ev, age: st.age });
  takeYearQuota(st);
}

// เหตุบ้านเมืองของปีนี้ แยกที่ขึ้นข่าว (news) กับที่ถูกข้าม (skipped) · ทุกภาคเจอได้ · เว้นอย่างน้อย ERA_GAP ปีไม่ให้ถี่จนกลบเรื่องชีวิต
// ปีต้นแบบวนได้ แต่เหตุจริงครั้งเดียวในประวัติศาสตร์ (B99a): กลุ่มเหตุเดิมออกครั้งเดียวต่อชีวิต ทั้งการ์ดเล่าและใบรับมือ · ปีที่วนซ้ำ เงินยังเสียตามปีต้นแบบ
function eraNews(st, year) {
  let eras = eraEventsAt(st.content.era, yearKey(st), year);
  if (eras.length) {
    const seen = erasSeen(st, st.age - 1);
    eras = eras.filter((e) => !seen.has(e.id));
  }
  const open = st.lastEraAge === null || st.age - st.lastEraAge >= ERA_GAP;
  return open ? { news: eras, skipped: [] } : { news: [], skipped: eras };
}

// กลุ่มเหตุบ้านเมืองที่ออกแล้วถึงอายุ upTo — ไล่ย้อนจาก seed + ปีเกิดด้วยกติกาเดียวกับ stepYear แทนการเก็บคีย์ใหม่ใน st
// lifehash hash state ทั้งก้อน: เก็บคีย์ = ทุกชีวิตที่เจอเหตุบ้านเมืองขยับ · ไล่ย้อน = ขยับเฉพาะชีวิตที่เคยเจอซ้ำ
function erasSeen(st, upTo) {
  return new Set(erasShown(st, upTo).map(({ e }) => e.id));
}

// เหตุบ้านเมืองที่ขึ้นการ์ดเล่าจริงถึงอายุ upTo พร้อมอายุที่ออก — ฉายาที่นับภัยต้องนับเฉพาะที่ผู้เล่นเห็น ไม่ใช่ทุกปีต้นแบบที่วนมา
export function erasShown(st, upTo) {
  const shown = [], seen = new Set();
  let last = null;
  for (let a = 1; a <= upTo; a++) {
    const es = eraEventsAt(st.content.era, yearKey(st), st.birthYear + a).filter((e) => !seen.has(e.id));
    if (!es.length || (last !== null && a - last < ERA_GAP)) continue;
    last = a;
    for (const e of es) {
      seen.add(e.id);
      shown.push({ e, age: a });
    }
  }
  return shown;
}

// ลางภัยยุค (afterfall-1): ปีหน้ามีภัยที่จะได้ใบรับมือครั้งแรก = ใบ herald_of ออกปีนี้ให้เตรียมตัว
// ปีภัยคำนวณจาก seed ได้ล่วงหน้า (protoYear) จึงไม่ดึงเลขสุ่ม · ERA_GAP ตัดปีไหนก็รู้ก่อนเหมือนกัน — ลางเกือบไม่หลอก นอกจากตายก่อน
// ผู้ใหญ่: แทนการ์ดกองสุ่มหนึ่งใบแบบ first_of ชีวิตจึงไม่ยาวขึ้น · ลางเริ่มอายุ 18 (เด็ก/วัยรุ่นเตรียมอะไรเองไม่ได้ · ลางก่อน 18 ทำแบบชีวิตสั้นลูกนกหัดบินหาย จน full ตก)
// ก่อน HERALD_QUOTA_FROM ไม่กินโควตา (ใบกองสุ่มวัยเด็กมีน้อย เบียดออกแล้วแบบชีวิตสั้นหายครึ่ง) — ตอนนี้เท่า HERALD_MIN_AGE ทุกลางจึงกินโควตา · แยกค่าไว้ถ้าลดอายุลางอีก
function heraldNextYear(st, year) {
  // ของที่เตรียมไว้ใช้ได้แค่ปีภัย — ไม่กดใช้ในใบรับมือก็หมดอายุ ธงไม่ค้างไปปลดอะไรตอนแก่
  for (const f of Object.keys(st.flags)) {
    if (f.startsWith(HERALD_FLAG) && st.age - st.flagAge[f] > 1) {
      delete st.flags[f];
      delete st.flagAge[f];
    }
  }
  if (st.age < HERALD_MIN_AGE) return;
  if (st.lastEraAge !== null && st.age + 1 - st.lastEraAge < ERA_GAP) return;
  // เพดานต่อชีวิต: ภัยทุกชนิดได้ลาง = แฟนตาซีเกินเป้า 5–8 ใบ/ชีวิตทุกบอท · นับจาก st.done ไม่เพิ่มคีย์ใน st (lifehash hash ทั้งก้อน)
  let left = HERALD_PER_LIFE - st.content.events.filter((c) => c.herald_of && st.done[c.id]).length;
  if (left <= 0) return;
  const next = eraEventsAt(st.content.era, yearKey(st), year + 1);
  // กลุ่มเหตุที่เจอแล้วจะไม่ออกอีก ลางของมันจึงหลอก
  const seen = next.length ? erasSeen(st, st.age) : null;
  for (const e of next) {
    if (seen.has(e.id)) continue;
    const answers = st.content.events.filter((c) => c.era === e.id);
    if (answers.some((c) => st.done[c.id])) continue;
    // ช่วงอายุปีหน้าไม่มีใบรับมือ (วิกฤตเศรษฐกิจวัยรุ่นนอกโรงเรียน) = ลางไม่มีใบให้ใช้ของที่เตรียม · เงื่อนไขอื่นของปีหน้ายังเดาไม่ได้
    const age = st.age + 1;
    if (!answers.some((c) => (c.when?.age ? age >= c.when.age[0] && age <= c.when.age[1] : c.stage === stageOf(age)))) continue;
    const h = st.content.events.find((c) => c.herald_of === e.id && !st.done[c.id] && inYears(c, year) && whenOk(st, c.when));
    if (!h) continue;
    st.done[h.id] = true;
    st.due.push({ kind: 'eraEvent', ev: h, age: st.age });
    if (st.age >= HERALD_QUOTA_FROM) takeYearQuota(st);
    if (--left <= 0) return;
  }
}
const HERALD_MIN_AGE = 18;
const HERALD_PER_LIFE = 1;
const HERALD_QUOTA_FROM = 18;
const HERALD_FLAG = 'braced:';

// การ์ดต่อที่ติด quota_free ไม่หักโควตาการ์ดสุ่มของปี (ใบ 127) — ชุดวิกฤตวัยเด็กไม่เบียดการ์ดเด็กอื่น เหมือนลางก่อน 18
// เลขตัดเท่า HERALD_QUOTA_FROM · ตั้งแต่ 18 หักเหมือนเดิมแม้การ์ดติดช่อง (ชุดผู้ใหญ่ไม่ได้รับสิทธิ์)
// 'always' = ไม่หักทุกอายุ: นัดเพื่อนรุ่นวัยหนุ่มสาวมีทุกชีวิต ถ้าหักจะเบียดการ์ดคู่ครองของปีนั้นจนคนเคยแต่งลดลง (decisions tld 773)
export const CHAIN_QUOTA_FROM = 18;
const quotaFree = (st, e) => e.quota_free === 'always' || (e.quota_free === true && st.age < CHAIN_QUOTA_FROM);

// การ์ดนำของด่านสอบ (B63): ไม่อยู่ในกองสุ่ม ออกในคิวก่อนด่านปีเดียวกัน — "พรุ่งนี้สอบ" จึงตามด้วยด่านจริงเสมอ
// ทอย chance หลังผ่านเงื่อนไขแล้วเท่านั้น ชีวิตที่ไม่เข้าเงื่อนไขจึงไม่กิน rng ของโลก
function preludes(st, exam, year) {
  const out = [];
  for (const ev of st.content.events) {
    if (ev.prelude?.before !== exam || st.done[ev.id] || !inYears(ev, year) || !whenOk(st, ev.when) || !beliefOk(st, ev) || !awayOk(st, ev)) continue;
    if (st.rng.next() >= ev.prelude.chance) continue;
    st.done[ev.id] = true;
    st.fired[ev.id] = { n: 1, age: st.age };
    beliefFired(st, ev);
    out.push(ev);
  }
  return out;
}

// รายจ่ายหลังเกษียณ/ปี = พื้นค่าครองชีพ (เท่าของค่าแรงขั้นต่ำทั้งปี) + สัดส่วนของรายได้ปีสุดท้าย
// สัดส่วนล้วนกินเงินเก็บทุกฐานะเท่ากันจนครึ่งล่างแบน · พื้นคงที่ทำให้คนรายได้น้อยกินเงินเก็บเร็วกว่า
function retireSpend(st, year) {
  const f = st.content.era.finance;
  const floor = f.debt.retireFloor * minWage(st.content.era, yearKey(st), year) * f.daysPerMonth * 12;
  return floor + f.debt.retireSpend * st.retireBase * st.price;
}

export const totalDebt = (st) => st.debts.reduce((s, d) => s + d.balance, 0);
// ทรัพย์สุทธิ = เงิน − หนี้รายก้อน (เงินติดลบนับเป็นหนี้อยู่แล้ว)
export const netWorth = (st) => st.money - totalDebt(st);
// ค่าโลกจริงตอนข้ามไปต่างโลก (B100) — ปรโลกส่งตอนเกิดใหม่ข้ามโลก ทริปกลางชีวิตส่งตอนกดรับ (B136)
export const realAt = (st) => ({ stats: Object.fromEntries(STAT_KEYS.map((k) => [k, st[k]])), money: netWorth(st), unit: nationalIncome(st.content.era, yearKey(st), st.birthYear + st.age) * 12, age: st.age });

// ฐานะระหว่างชีวิต (B95): รายได้เทียบเท่าต่อเดือนเทียบรายได้ครัวเรือนของประเทศปีนั้น ตัดด้วยเส้นแบ่ง 10 ระดับชุดเดียวกับฐานะตอนเกิด
// รายได้เทียบเท่า = รายได้จากงาน × STANDING.household (คนเดียวเทียบรายได้ทั้งบ้าน) + ทรัพย์สุทธิ × STANDING.yield ต่อปี (ติดลบได้)
// ยังไม่เคยทำงาน = ฐานะของบ้านตอนเกิด · อ่าน state ล้วน ไม่ดึงเลขสุ่ม
export const STANDING = { household: 1.6, yield: 0.04 };
export function standingOf(st, year = st.birthYear + st.age) {
  if (st.workFrom === null) return CLASSES.indexOf(st.cls);
  const b = st.content.era.birth;
  const work = isWorking(st) ? monthlyIncome(st, year) : st.retireBase !== null ? (st.retireBase * st.price) / 12 : 0;
  const eq = work * STANDING.household + (netWorth(st) * STANDING.yield) / 12;
  if (eq <= 0) return 0;
  const z = (Math.log(eq / nationalIncome(st.content.era, yearKey(st), year)) + (b.sigma * b.sigma) / 2) / b.sigma;
  return b.cutZ.filter((c) => z > c).length;
}
// ชนชั้นที่การ์ดเช็ก (when.class · multipliers.class · B111 เจ้าของเคาะ): ฐานะตอนเกิดมีผลถึงก่อนเริ่มทำงาน หลังจากนั้นอ่านฐานะปีนั้น
// ไม่งั้นคนเกิดจนที่รวยแล้วไม่เจอการ์ดคนรวยตลอดชีวิต · standingOf คืนฐานะตอนเกิดให้เองเมื่อยังไม่เคยทำงาน
export const classNow = (st) => CLASSES[standingOf(st)];

// รายได้ทั้งปีที่ใช้วัดว่าหนี้ท่วมแค่ไหน: ทำงานอยู่ = รายได้ปีนี้ · เกษียณแล้ว = รายได้ปีสุดท้ายปรับเงินเฟ้อ
// ยังไม่เคยทำงาน (เรียนอยู่ระหว่างปลอดหนี้ กยศ.) ไม่มีฐาน จึงไม่นับ
function debtIncome(st, year) {
  if (isWorking(st)) return monthlyIncome(st, year) * 12;
  return st.retireBase === null ? null : st.retireBase * st.price;
}

// เงินก้อน/รายได้/หนี้ที่การ์ดเช็ก (B111 ข้อเคาะ 2–4) เป็นอัตราส่วน ไม่ใช่บาท — เกณฑ์เดียวใช้ได้ทุกยุคทุกฐานะ
// money_x = เงินสดเทียบรายได้ปี · income_x = รายได้ต่อเดือนเทียบค่าแรงขั้นต่ำทั้งเดือน · debt_x = หนี้สุทธิเทียบรายได้ปี
// ไม่มีรายได้ (เรียน/ว่างงาน) เทียบค่าแรงขั้นต่ำทั้งปีแทน — ไม่งั้นเด็กมีเงินแสนกับเด็กไม่มีเงินได้ค่าเดียวกัน
export const MONEY_KEYS = ['money_x', 'income_x', 'debt_x'];
export function moneyRatios(st, year = st.birthYear + st.age) {
  const f = st.content.era.finance;
  const minMonth = minWage(st.content.era, yearKey(st), year) * f.daysPerMonth;
  const base = debtIncome(st, year) || minMonth * 12;
  const monthly = isWorking(st) ? monthlyIncome(st, year) : st.retireBase !== null ? (st.retireBase * st.price) / 12 : 0;
  return { money_x: Math.max(0, st.money) / base, income_x: monthly / minMonth, debt_x: Math.max(0, -netWorth(st)) / base };
}

// หนี้เกินกำลัง (B111 · เจ้าของเคาะ) — ธง in_debt คิดใหม่ทุกปีจากยอดจริง ไม่ค้างจากการ์ดเก่า (บั๊ก: "หนี้ล้นตัว" ออกตอนมีเงิน 3.8 ล้าน)
// ติด: ผ่อนต่อปี > pay ของรายได้ปี หรือหนี้สุทธิ > net เท่ารายได้ปี · ล้าง: ต่ำกว่า payOff และ netOff · ช่วงกลางคงค่าเดิม กันธงกระพริบ
// ยังไม่มีฐานรายได้ (เรียน/ไม่เคยทำงาน) = ล้างเมื่อไม่มีหนี้เหลือ ไม่งั้นคงตามเดิม
export const DEBT_LOAD = { pay: 0.4, net: 2, payOff: 0.3, netOff: 1.5 };
// ธงที่ engine ตั้งเอง (debtLoad · informalFlag) — lint flag-unset นับเป็นธงที่มีคนตั้ง การ์ดไม่ต้องตั้งเองก็อ่านได้
export const DEBT_FLAGS = ['in_debt', 'informal_debt', 'bankrupt'];
function debtLoad(st, year, paid) {
  // หนี้สุทธิแบบเดียวกับ debt_x และด่านล้มละลาย: เงินติดลบ (ทบดอกเงินกู้ทุกปี) นับเป็นหนี้ด้วย
  const owe = -netWorth(st);
  const base = debtIncome(st, year);
  const was = !!st.flags.in_debt;
  let on = was;
  if (base === null || base <= 0) on = was && owe > 0;
  else if (paid > DEBT_LOAD.pay * base || owe > DEBT_LOAD.net * base) on = true;
  else if (paid < DEBT_LOAD.payOff * base && owe < DEBT_LOAD.netOff * base) on = false;
  if (on && !was) {
    st.flags.in_debt = true;
    st.flagAge.in_debt ??= st.age;
  } else if (!on && was) delete st.flags.in_debt;
}

// ล้มละลาย (B08b): หนี้สุทธิเกิน k เท่าของรายได้ทั้งปีติดกัน n ปี → ล้างหนี้ ทรัพย์เหลือ 0 · ไม่แตะสุขภาพ
function checkBankrupt(st, year, stage) {
  const { k, n } = st.content.era.finance.debt.bankrupt;
  const base = debtIncome(st, year);
  st.debtYears = base !== null && -netWorth(st) > k * base ? st.debtYears + 1 : 0;
  if (st.debtYears < n) return;
  st.debtYears = 0;
  st.bankruptcies++;
  st.debts = [];
  st.money = 0;
  st.alloc = { deposit: 1 };
  st.flags.bankrupt = true;
  // การ์ดนัดตามปีที่ล้ม (ใบ 143): after_bankrupt = อีกกี่ปีถึงออก (0 = ปีเดียวกัน) · การ์ดพวกนี้ไม่มี weight จึงออกทางนัดเท่านั้น
  for (const e of st.content.events) if (e.after_bankrupt !== undefined && !st.done[e.id]) st.scheduled.push({ event: e.id, age: st.age + e.after_bankrupt });
  st.happiness = clamp(st.happiness - LEVELS[2]);
  st.relations = clamp(st.relations - LEVELS[1]);
  st.due.push({ kind: 'result', type: 'A', age: st.age, stage, text: 'ศาลสั่งล้มละลาย ทรัพย์ที่มีถูกนำไปชำระเจ้าหนี้ หนี้ที่เหลือถูกล้าง เริ่มนับหนึ่งใหม่', tag: 'bankrupt', ...resultSlot(st, 'bankrupt') });
}

// กู้ก้อนใหม่: เงินกู้เข้ากระเป๋าทั้งก้อน แล้วผ่อนคืนทุกปีใน stepYear · ด่าน build กั้นปีไว้แล้ว ถึงตรงนี้ปีผิด = เนื้อหาหลุดด่าน
// ยอดกู้ income_x ใช้ฐานเดียวกับค่าใช้จ่าย (spendBase) — การ์ดกู้คู่กับเงินจ่ายออกเท่ากัน ฐานต่างกันทำให้คนรายได้สูงได้หนี้หลายเท่าของที่จ่าย
function borrow(st, { kind, amount }, s = 1) {
  const year = st.birthYear + st.age;
  const era = st.content.era;
  if (!debtOpen(era, kind, year)) throw new Error(`${debtName(kind)} ยังไม่มีในปี ${year}`);
  const baht = moneyValue(st, amount, true) * s;
  if (!(baht > 0)) return; // หน่วย owed เป็น 0 ได้เมื่อหนี้หมดไปก่อนการ์ดออก (เช่นล้มละลาย)
  st.money += baht;
  st.debts.push(newDebt(era, yearKey(st), kind, baht, year));
  informalFlag(st);
}

// ปิดหนี้ทุกก้อนของชนิดนั้นด้วยเงินที่มี · เงินไม่พอ = เงินติดลบ ทบดอกเงินกู้ปกติแทน (ย้ายหนี้ออกจากดอกโหด)
function settle(st, kind) {
  for (const d of st.debts) if (d.kind === kind) st.money -= d.balance;
  st.debts = st.debts.filter((d) => d.kind !== kind);
  informalFlag(st);
}

// ธง informal_debt ติดตลอดที่หนี้นอกระบบค้าง (B111 เจ้าของเคาะ) — การ์ดทวงหนี้ของเนื้อหาอ่านธงนี้ engine ไม่ลงโทษเอง
function informalFlag(st) {
  const on = st.debts.some((d) => d.kind === 'informal');
  if (on && !st.flags.informal_debt) {
    st.flags.informal_debt = true;
    st.flagAge.informal_debt ??= st.age;
  } else if (!on) delete st.flags.informal_debt;
}

// กู้มาจ่าย (B111 เจ้าของเคาะ): ตัวเลือกที่ล็อกเพราะเงินอย่างเดียวกู้ส่วนที่ขาดได้ · ปุ่มละแหล่งที่เข้าเกณฑ์ บอกดอก+ยอดจ่ายปีแรก
// ธนาคารต้องทำงานอยู่ · กองทุน/สหกรณ์ต้องมีรายได้ (ทำงานหรือบำนาญ) · นอกระบบให้ทุกคน · วงเงินนับหนี้ชนิดเดียวกันที่ค้างรวมก้อนใหม่
// ยืมเพื่อน: มีหนี้ค้างกับเขาอยู่ ยืมเพิ่มไม่ได้ (decisions 1150)
// อายุต่ำกว่าบรรลุนิติภาวะกู้เองไม่ได้ · ตายแล้ว (การ์ดงานศพ) ไม่กู้ — หนี้หักจากกองมรดกอยู่แล้ว
export const LOAN_AGE = 20;
export const LOAN_KINDS = ['bank_loan', 'coop', 'informal', 'friend'];

// ยืมเพื่อนรุ่น (ใบ 62 · decisions 1065–1068): วงเงินตามความผูกพันและรายได้ของเพื่อน · ผิดนัดหักผูกพันครั้งเดียวต่อก้อน
export const FRIEND_LOAN = { bond: 60, close: 80, share: 0.5, closeShare: 1, missed: 20 };
// payRatio เทียบลูกจ้างจบประถม = ค่าแรงขั้นต่ำกรุงเทพฯ ทั้งปี · ไม่คูณภาค เพราะไม่รู้ว่าเพื่อนย้ายไปอยู่ไหน
export function friendCap(st, year = st.birthYear + st.age) {
  const m = cohortOf(st);
  const bond = m ? (m.bond ?? BOND_START.peer) : 0;
  if (!m?.alive || isEnemy(m) || bond < FRIEND_LOAN.bond) return 0;
  const { payRatio } = cohortNow(st);
  if (!payRatio) return 0;
  const yearly = payRatio * minWage(st.content.era, yearKey(st), year) * st.content.era.finance.daysPerMonth * 12;
  return yearly * (bond >= FRIEND_LOAN.close ? FRIEND_LOAN.closeShare : FRIEND_LOAN.share);
}

const lenderOf = (st, d) => st.kin.find((m) => m.id === d.lender);
export const debtLabel = (st, d) => (d.lender === undefined ? debtName(d.kind) : `ยืม${lenderOf(st, d).name}`);

// เพื่อนตายแล้ว = ยังผ่อนให้บ้านเขาต่อ ไม่มีผลผูกพัน (1068)
export function friendMissed(st) {
  if (st.money >= 0) return;
  for (const d of st.debts) {
    const m = d.lender === undefined || d.missed ? null : lenderOf(st, d);
    if (!m?.alive) continue;
    // ก้อนที่ผิดนัดตอนเป็นอริจดว่าผิดแล้วโดยไม่หักและไม่บอก — คืนดีทีหลังจึงไม่โดนหักย้อน
    d.missed = true;
    if (isEnemy(m)) continue;
    bondAdd(st, [m], -FRIEND_LOAN.missed);
    // ข้อความตาม decisions 1093
    st.due.push({ kind: 'result', type: 'A', age: st.age, stage: stageOf(st.age), text: `ถึงงวดแล้วคุณมีเงินไม่ครบ ${m.name}บอกว่าไม่เป็นไร แล้ววางสายเร็วกว่าทุกที`, tag: 'bad' });
  }
}
export function loanOptions(st, gap) {
  if (st.dead || st.age < LOAN_AGE || !(gap > 0)) return [];
  const year = st.birthYear + st.age;
  const era = st.content.era;
  const kinds = era.finance.debt.kinds;
  const income = debtIncome(st, year);
  const owed = (kind) => st.debts.reduce((s, d) => s + (d.kind === kind ? d.balance : 0), 0);
  const fits = (kind) => income > 0 && owed(kind) + gap <= kinds[kind].limit * income;
  const cap = friendCap(st, year);
  const ok = { bank_loan: isWorking(st) && fits('bank_loan'), coop: debtOpen(era, 'coop', year) && fits('coop'), informal: true, friend: cap > 0 && gap <= cap && !st.debts.some((d) => d.kind === 'friend') };
  return LOAN_KINDS.filter((k) => ok[k]).map((kind) => {
    const d = newDebt(era, yearKey(st), kind, gap, year);
    return { kind, name: kind === 'friend' ? cohortOf(st).name : debtName(kind), rate: d.rate, years: d.simple ? null : d.years, yearly: firstPay(d) };
  });
}

// ยอดที่ขาดของตัวเลือก — ปัดขึ้นเป็นบาทเต็ม กู้แล้วต้องกดได้แน่ ไม่ติดเศษทศนิยม
function choiceGap(st, c) {
  const q = c.requires;
  if (!q?.money || lockReason(st, c) === null) return null;
  if (st.pending?.id === FUNERAL.rite && st.funeralPick && c.id !== st.funeralPick) return null;
  if (q.age && (st.age < (q.age.min ?? 0) || st.age > (q.age.max ?? Infinity))) return null;
  const gap = moneyValue(st, q.money, true) - (st.dead ? deadPurse(st) : st.money);
  return gap > 0 ? gap : null;
}

function borrowFor(st, c, kind) {
  const gap = choiceGap(st, c);
  const need = gap === null ? 0 : Math.ceil(gap);
  if (!need || lockReason(st, c, need) !== null) throw new Error('ตัวเลือกนี้กู้มาจ่ายไม่ได้');
  if (!loanOptions(st, need).some((o) => o.kind === kind)) throw new Error(`กู้จาก${debtName(kind)}ไม่ได้`);
  const year = st.birthYear + st.age;
  st.money += need;
  st.debts.push({ ...newDebt(st.content.era, yearKey(st), kind, need, year), ...(kind === 'friend' && { lender: cohortOf(st).id }) });
  informalFlag(st);
}

// การ์ดจัดสรรเงิน (ใบ 11) เล่าผลจริงของช่วงที่ผ่านมาก่อนให้เลือก — ไม่บอกปีถัดไป · ตัวเลือกสร้างตอนออกการ์ด
function allocCard(st, year, stage) {
  const era = st.content.era;
  const from = st.lastAllocYear === null ? year - ALLOC.every + 1 : st.lastAllocYear + 1;
  const items = periodReturns(era, yearKey(st), from, year).map((x) => `${x.name} ${formatReturn(x.r)}`);
  items.push(`ของแพงขึ้น ${formatReturn(priceRatio(era, yearKey(st), from - 1, year) - 1)}`);
  return {
    kind: 'alloc',
    age: st.age,
    stage,
    text: `อายุ ${st.age} ปี ทบทวนเงินเก็บ ${Math.round(st.money).toLocaleString('en-US')} บาท · ผลช่วงอายุ ${st.age - (year - from)}–${st.age}`,
    items,
    disclaimer: DISCLAIMER,
    choices: [],
  };
}

function emit(st, card) {
  st.cards++;
  return card;
}

// ใบคนที่บ้านตามหา (B137) ออกครั้งเดียวแทนงานศพของทางหายตัว · ไม่มีญาติให้เรียกชื่อ ⇒ ล้าง kinFocus ที่ค้างจากใบก่อน
function goneSearchCard(st) {
  st.searched = true;
  st.kinFocus = {};
  st.pending = { search: true, choices: GONE_SEARCH.choices };
  return emit(st, {
    kind: 'event', id: GONE_SEARCH.id, search: true, type: 'B', national: false, funeral: false,
    age: st.age, stage: stageOf(st.age), title: null, text: GONE_SEARCH.text,
    choices: GONE_SEARCH.choices.map((c) => c.text), fx: GONE_SEARCH.choices.map(() => ''), locked: GONE_SEARCH.choices.map(() => null),
  });
}

// การ์ดเลือกของเหตุการณ์ — ตั้ง pending ไว้ให้ choose อ่าน
// ปิด merge = ข่าวกับการ์ดรับมือแยกใบแบบเดิม (ตัวควบคุมของ harness)
export const ERA_NEWS = { merge: true };

// news = ข่าวบ้านเมืองที่รวมมาเป็นบรรทัดนำ (B58) — การ์ดยังเป็นของเหตุการณ์ ตัวเลือก/เซฟเดินเหมือนเดิม
function eventCard(st, ev, news = null, echoFrom = undefined, who = undefined) {
  ev = awayCallCard(st, ev);
  pickFocus(st);
  if (ev.when?.child_far) focusChildFar(st, ev.when.child_far);
  if (ev.when?.child_not_mine) focusChildNotMine(st, ev.when.child_not_mine);
  if (ev.when?.ex_spouse) focusExSpouse(st, ev.when.ex_spouse);
  if (ev.when?.family) { focusCourter(st, ev.when.family); focusBonded(st, ev.when.family); focusDisciple(st, ev.when.family, who); focusFriend(st, ev.when.family, who); }
  // เฉพาะใบที่เรียกชื่อลูก: ใบที่ไม่เอ่ยชื่อแต่ผลลงที่ลูกยังทอยตามเดิม
  if (ev.when?.family && JSON.stringify([ev.title, ev.text, ev.choices]).includes('{ชื่อลูก}')) focusChildFit(st, ev.when.family);
  if (ev.id.startsWith(SIB_FEUD)) focusFeudSib(st);
  // การ์ดเล่าเรื่อง (choices: [] ใบ 07) ไม่มีอะไรให้เลือก — ไม่ตั้ง pending ไม่งั้นใบถัดไปเปิดไม่ได้
  st.pending = ev.choices.length ? ev : null;
  // ตัดสินแบบงานศพตอนการ์ดออก (หลังคำสั่งเสียครบ) ครั้งเดียว — lockReason อ่านค่านี้ทั้งตอนวาดและตอนกด
  if (ev.id === FUNERAL.rite) st.funeralPick ??= pickRite(st, ev);
  if (ev.arc) arcFired(st, ev);
  return emit(st, {
    kind: 'event',
    id: ev.id,
    // แนวการ์ดตามประเภทเหตุการณ์ (ใบ 06): A ชีวิตจริง · B ความเชื่อ/แฟนตาซี
    type: ev.type ?? 'A',
    // การ์ดเนื้อหาที่ผูกเหตุการณ์บ้านเมือง — หน้าจอติดป้ายบ้านเมืองแทนช่วงวัย
    national: !!ev.era,
    ...(news && { news }),
    // ผลย้อน: อายุตอนเลือกตัวเลือกที่นัดการ์ดนี้ไว้
    ...(echoFrom !== undefined && { echoFrom }),
    // สายเรื่องรายคน: ตอนที่เท่าไร ห่างตอนก่อนกี่ปี — ป้ายบนการ์ด · harness นับระยะจากช่องนี้
    ...(ev.arc && { arc: { key: ev.arc, n: st.arcs[ev.arc].n, ...(st.arcs[ev.arc].gap && { gap: st.arcs[ev.arc].gap }) } }),
    // ป้ายช่วงของชุดวิกฤต (ใบ 343) — ข้อความบนจอเท่านั้น อ่านจากการ์ดทุกครั้ง ไม่เก็บลง state
    ...(ev.crisis_step && { crisisStep: ev.crisis_step }),
    ...parentFrom(st, ev),
    ...homeFrom(st, ev),
    funeral: ev.id === FUNERAL.wishes || ev.id === FUNERAL.rite,
    ...(ev.id.startsWith(GRIEF.prefix) && st.grief && { loss: st.grief, ...(careHelp(st.grief.cause) && { help: careHelp(st.grief.cause) }) }),
    age: st.age,
    stage: stageOf(st.age),
    title: ev.title ? fill(ev.title, st) : null,
    text: fill(ev.text, st) + pastSelfLine(st, ev),
    choices: ev.choices.map((c) => fill(c.text, st)),
    ...choiceHints(ev, st),
    fx: ev.choices.map((c) => choiceFx(st, ev, c)),
    ...choiceLocks(st, ev),
  });
}

// ช่องที่บอกว่าปุ่มไหนกดได้ — การ์ดตอนออกกับการ์ดที่คิดล็อกใหม่ (relockCard) ต้องมาจากที่เดียวกัน
function choiceLocks(st, ev) {
  return {
    // เหตุผลที่ตัวเลือกกดไม่ได้ (null = กดได้) — หน้าจอแสดงเทาพร้อมเหตุผล
    locked: ev.choices.map((c) => lockReason(st, c)),
    // ตัวเลือกที่พาเข้าสาย (ป้าย gate) ซ่อนจนประตูเปิด — ล็อกไว้ด้วย (กดไม่ได้ · บอทข้าม) แต่ไม่ตัดออก
    // เพราะ harness/เซฟ/ผลย้อนจับตัวเลือกด้วยเลขลำดับในเนื้อหา · ใบที่ไม่มีป้ายไม่มีช่องนี้
    ...(ev.choices.some(mayHide) && { hidden: ev.choices.map((c) => gateShut(st, c) || choiceHidden(st, c) || sexShut(st, c) || itemShut(st, c)) }),
    ...moneyShort(ev, st),
    ...reluctantField(st, ev),
    ...craftField(st, ev),
  };
}

// ล้างโหนดตอนการ์ดเปิดอยู่ (tld423): choose คิดล็อกจาก state ตอนกด การ์ดที่วาดไว้ก่อนล้างจึงโชว์ปุ่มที่กดแล้ว throw
// แก้ในตัวการ์ดเดิม — หน้าจอ/เซฟ/บอทถือใบเดียวกัน · การ์ดเตรียมทหารกับการ์ดชวนข้ามโลกคิดล็อกเอง ไม่แตะ
function relockCard(st, card) {
  const ev = st.pending;
  if (!ev?.choices || !card || card.cadet || card.entry || card.court) return;
  if (card.kind === 'event' ? card.id !== ev.id : !(card.kind === 'result' && ev.res)) return;
  for (const k of ['hidden', 'moneyGap', 'loans', 'reluctant', 'uses']) delete card[k];
  Object.assign(card, choiceLocks(st, ev));
}

// โหลดเซฟบนเนื้อหาใหม่: การ์ดที่ค้างเก็บคำปุ่มชุดเก่าไว้ วาดปุ่มใหม่จากเนื้อหาให้คำบนจอตรงกับผลที่กดได้ · ช่องเดิมแทนที่ในที่
export function redrawCard(st, card) {
  const ev = st.pending;
  const next = { choices: ev.choices.map((c) => fill(c.text, st)), ...choiceHints(ev, st), fx: ev.choices.map((c) => choiceFx(st, ev, c)), ...choiceLocks(st, ev) };
  for (const k of ['hints', 'hidden', 'moneyGap', 'loans', 'reluctant', 'uses']) if (!(k in next)) delete card[k];
  Object.assign(card, next);
}

// ทายาทชั้นลูก (B167): การ์ดดูแลพ่อแม่ที่พ่อ/แม่เป็นผู้เล่นรุ่นก่อนบอกว่าเป็นเราเอง — การ์ดที่ระบุเพศพ่อแม่คนละเพศกับรุ่นก่อนไม่บอก (พูดถึงอีกคน)
function pastSelfLine(st, ev) {
  const p = st.parents.find((x) => x.ancestor && x.alive);
  if (!p || !ev.choices.some((c) => c.filial)) return '';
  if ((ev.when?.family ?? []).some((f) => f.role === 'parent' && f.sex && f.sex !== p.sex)) return '';
  return ` · ${p.sex === 'หญิง' ? 'แม่' : 'พ่อ'}คนนี้คือคุณเองในชาติก่อน`;
}

// ตัวเลือกที่ล็อกเพราะเงินบอกยอดที่ขาด (B107) — ใส่ช่องเฉพาะการ์ดที่มีตัวนั้น การ์ดอื่นรูปเดิมทุกช่อง
// ล็อกด้วยเหตุที่ชนะเงินก่อน (อายุ · แบบงานศพที่ตกลงไว้) ไม่บอกยอด — เติมเงินก็ยังกดไม่ได้
// loans = แหล่งกู้ต่อตัวเลือก (B111) เฉพาะตัวที่ขาดแค่เงิน — ขาดอย่างอื่นด้วย กู้แล้วก็ยังกดไม่ได้ จึงไม่เสนอ
function moneyShort(ev, st) {
  const moneyGap = ev.choices.map((c) => choiceGap(st, c));
  if (!moneyGap.some((v) => v !== null)) return {};
  const loans = moneyGap.map((gap, i) => {
    if (gap === null || lockReason(st, ev.choices[i], Math.ceil(gap)) !== null) return null;
    const opts = loanOptions(st, Math.ceil(gap));
    return opts.length ? opts : null;
  });
  return { moneyGap, ...(loans.some((l) => l) && { loans }) };
}

// บรรทัดรองบอกข้อแลกใต้ตัวเลือก (B52) — ใส่ช่องเฉพาะการ์ดที่มี hint การ์ดเดิมจึงมีรูปเท่าเดิมทุกช่อง
export function choiceHints(ev, st) {
  const auto = ev.choices.map((c) => jobHint(st, c));
  if (!ev.choices.some((c, i) => c.hint || auto[i])) return {};
  return { hints: ev.choices.map((c, i) => (c.hint ? fill(c.hint, st) : auto[i])) };
}

// ตัวเลือกที่พาไปงานใหม่บอกช่วงรายได้ (B40) — ค่าจ้างอาชีพ×ภาคของปีนี้ บอกเป็นช่วงไม่ใช่เลขเป๊ะ ผู้เล่นจึงชั่งได้แต่เดาผลไม่ได้
// มีงานอยู่แล้วต่อท้ายช่วงของงานเดิมให้เทียบ · เปลี่ยนงานแล้วตัวคูณรายได้เริ่มนับใหม่ ช่วงงานใหม่จึงไม่คูณ
export const PAY_BAND = [0.8, 1.25];
const twoDigits = (v) => {
  const p = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, v))) - 1);
  return (Math.round(v / p) * p).toLocaleString('en-US');
};
function jobHint(st, c) {
  const fx = c.effects?.job || c.effects?.ladder ? c.effects : c.outcomes?.find((o) => o.ok && (o.effects?.job || o.effects?.ladder))?.effects;
  const id = fx?.job;
  if (!fx || st.dead || (id && id === st.occupation && st.workFrom !== null)) return null;
  const year = st.birthYear + st.age;
  const band = (w) => `${twoDigits(w * PAY_BAND[0])}–${twoDigits(w * PAY_BAND[1])}`;
  const next = id ? monthlyWage(st.content.era, yearKey(st), id, st.ses, year) : ladderStartPay(st, fx.ladder, year);
  const now = isWorking(st) ? ` · งานเดิมราว ${band(workIncome(st, year))}` : '';
  return `รายได้ราว ${band(next)} บาท/เดือน${now}`;
}

// เหตุผลตั้งต้นของตัวเลือกที่ล็อกด้วยครอบครัว — เงื่อนไขพ่อ/แม่ล้วนบอกตัวคนที่ไม่อยู่ ที่เหลือเนื้อหาใส่ reason เอง
function familyWhy(fs) {
  if (!fs.every((f) => f.role === 'parent')) return 'ครอบครัวยังไม่เข้าเงื่อนไข';
  const sexes = new Set(fs.map((f) => f.sex));
  return sexes.size > 1 || sexes.has(undefined) ? 'พ่อแม่ไม่อยู่แล้ว' : sexes.has('หญิง') ? 'แม่ไม่อยู่แล้ว' : 'พ่อไม่อยู่แล้ว';
}

// เงินเทา (ใบ 36 · เจ้าของเคาะ 2026-10-31): ถุง st.grey แยกจาก money — ฐานะ/มรดก/ชื่อเสียงอ่าน money จึงไม่นับ · ใช้ได้เมื่อฟอกเข้า money
// ยึดครึ่งถุงตอนถูกจับครั้งแรก · ฟอกเสียค่าฟอก 30% ปีละครั้ง · ตายแล้วหายไปกับตัว (ไม่เข้า estate)
// ช่องเกิดเมื่อได้เงินเทาครั้งแรก — ชีวิตที่ไม่เคยแตะมี state เท่าเดิมทุกไบต์ (lifehash) และเซฟเก่าโหลดได้โดยไม่ต้องแปลง
export const GREY = { seize: 0.5, fee: 0.3 };
export function greyAdd(st, baht) {
  st.grey = (st.grey ?? 0) + Math.max(0, baht);
}
export function greySeize(st, share) {
  if (st.grey) st.grey *= 1 - share;
}
export function greyLaunder(st, share) {
  const moved = (st.grey ?? 0) * share;
  st.grey = (st.grey ?? 0) - moved;
  st.money += moved * (1 - GREY.fee);
  st.greyLaunderAge = st.age;
}
export const greyLaunderLock = (st) => ((st.grey ?? 0) <= 0 ? 'ไม่มีเงินที่ต้องฟอก' : st.greyLaunderAge === st.age ? 'ฟอกไปแล้วปีนี้' : null);

// ตัวเลือกที่ต้องมีเงิน/ค่าสถานะ/ธงถึงจะเลือกได้ (B14 A6) · ข้อความเหตุผลจากเนื้อหาทับข้อความตั้งต้น
// extra = เงินที่จะกู้มาเติม — ถามว่ากู้แล้วกดได้ไหม โดยไม่แตะ state
function lockReason(st, c, extra = 0) {
  if (st.pending?.id === FUNERAL.rite && st.funeralPick && c.id !== st.funeralPick) return 'ไม่ใช่แบบที่ตกลงกัน';
  if (gateShut(st, c)) return GATE_LOCK;
  if (choiceHidden(st, c)) return HIDE_LOCK;
  if (sexShut(st, c)) return SEX_LOCK;
  if (itemShut(st, c)) return ITEM_LOCK;
  if (c.effects?.grey_launder) {
    const g = greyLaunderLock(st);
    if (g) return g;
  }
  if (c.letter && !letterTo(st)) return LETTER.nobody;
  if (c.bury && netWorth(st) <= 0) return BURY_LOCK;
  const q = c.requires;
  if (!q) return null;
  // อายุตามกฎหมายบอกเหตุผลของตัวเอง — reason ของเนื้อหาเขียนไว้ให้เงื่อนไขอื่น (เช่น "สั่งไว้แล้ว")
  if (q.age && st.age < (q.age.min ?? 0)) return `อายุยังไม่ถึง ${q.age.min} ปี`;
  if (q.age && st.age > (q.age.max ?? Infinity)) return `อายุเกิน ${q.age.max} ปี`;
  // ตัวเลือกวัยโตของนิสัย (B41) — บอกนิสัยที่ขาดเป็นคำ ผู้เล่นจึงรู้ว่าวัยเด็กแบบไหนเปิดทางนี้
  if (q.nature && st.nature !== q.nature && !st.natureAlso?.includes(q.nature)) return `ต้องเป็นคน${st.content.nature?.natures?.[q.nature]?.name ?? ''}`;
  // why = [ข้อที่ไม่ผ่าน, ข้อความ] · requires.reasons ใส่เหตุแยกตามข้อได้ (B1 เช่น flags = "ต้องให้ที่บ้านเซ็นยินยอม" · money = เงินไม่พอ)
  const why = [];
  // ตายแล้ว (การ์ดงานศพ) หนี้ต้องหักก่อน — จ่ายได้ไม่เกินทรัพย์สุทธิ ค่างานศพจึงไม่ทำให้ตายพร้อมหนี้
  const purse = (st.dead ? deadPurse(st) : st.money) + extra;
  if (q.money && purse < moneyValue(st, q.money, true)) why.push(['money', 'เงินไม่พอ']);
  let soft = 0;
  for (const [k, b] of Object.entries(q.stats ?? {})) {
    if (b.min !== undefined && st[k] < b.min) { why.push(['stats', k === 'network' ? 'ยังไม่มีเส้นสายพอ' : `${STAT_LABELS[k]}ไม่ถึง`]); if (b.min - st[k] <= RELUCT.gap) soft++; }
    if (b.max !== undefined && st[k] > b.max) why.push(['stats', `${STAT_LABELS[k]}มากเกินไป`]);
  }
  // ประกันจากตลาดนับเป็น has_insurance เฉพาะ requires — ไม่เติม/ลบธง (ธงจากการ์ดถาวร)
  if (q.flags && !flagsOk(marketInsured(st) ? { flags: { ...st.flags, has_insurance: 1 } } : st, q.flags)) why.push(['flags', 'ยังไม่เข้าเงื่อนไข']);
  // ผังตระกูลมีรุ่นต่างโลก หรือชาตินี้เคยไปแล้วกลับบ้าน (world-overlap 22 · ข้อ 83) — ตัวเดียวกับที่ส่งค่าซ้อนทับเข้าต่างโลก
  if (q.isekai_lineage && !overlapLeftIsekai(st)) why.push(['isekai_lineage', 'ยังไม่มีใครในสายเลือดเคยข้ามไปต่างโลก']);
  if (q.edu && eduRank(st.edu) < eduRank(q.edu)) why.push(['edu', 'วุฒิไม่ถึง']);
  if (q.family && !q.family.every((f) => familyOk(st, f))) why.push(['family', familyWhy(q.family)]);
  if (!why.length) return null;
  // เหตุแยกข้อมาก่อน · R3 (เจ้าของเคาะ 2026-11-09): เหตุเรื่องเล่าก่อนเหตุเงิน (แอบสอบ + เงินไม่พอ → "ต้องให้ที่บ้านเซ็นยินยอม")
  // ไม่มีเหตุแยกข้อ = reason รวม · ไม่มีทั้งคู่ = เหตุอัตโนมัติ
  // ฝืนใจ: ขาดแค่ค่าสถานะไม่เกินเพดานทุกตัว = กดได้ · ขาดเงิน/ธง/วุฒิ/ครอบครัว หรือขาดเกินเพดาน ยังล็อกด้วยเหตุผลเดิม
  if (q.reluctant && soft === why.length) return null;
  const own = why.find(([k]) => k !== 'money' && q.reasons?.[k]) ?? why.find(([k]) => q.reasons?.[k]);
  if (own) return q.reasons[own[0]];
  return q.reason ?? why.map(([, t]) => t).join(' · ');
}

// ตัวเลือกฝืนใจ (dynasty-4) + ผิดข้อห้ามตระกูล (dynasty-3) ใช้ช่องเดียวกัน card.reluctant — ป้ายเป็นคำ ไม่บอกเลขที่ขาด
// gap = ค่าสถานะที่ขาดได้ไม่เกินเท่านี้ · cost = ระดับความสุขที่เสียตอนฝืน · taboo = ระดับความสุขที่เสียตอนผิดข้อห้ามที่บ้านยังรู้ต้นเหตุ
export const RELUCT = { gap: 10, cost: -2, taboo: -1 };

// ตัวเลือกที่ requires.reluctant ซึ่งค่าสถานะยังไม่ถึงแต่กดได้ (ไม่ล็อก) — ถึงเกณฑ์แล้วเป็นตัวเลือกปกติ
function reluctantWhy(st, c) {
  const q = c.requires;
  if (!q?.reluctant) return null;
  const short = Object.entries(q.stats ?? {}).filter(([k, b]) => b.min !== undefined && st[k] < b.min);
  if (!short.length || lockReason(st, c)) return null;
  return q.reason ?? short.map(([k]) => (k === 'network' ? 'ยังไม่มีเส้นสายพอ' : `${STAT_LABELS[k]}ไม่ถึง`)).join(' · ');
}

// ข้อห้ามที่ตัวเลือกนี้ผิด [[ชนิด, ระยะ]] — นับเฉพาะที่ผู้เล่นเลือกเอง (ธงบนตัวเลือก หรือป้าย breaks) ผลสุ่มที่ตั้งธงไม่นับ
function tabooHits(st, c) {
  const reg = st.content.taboo ?? {};
  return Object.entries(st.taboos ?? {}).filter(([k]) => reg[k] && (c.breaks?.includes(k) || (reg[k].breaks?.flags ?? []).some((f) => c.sets_flags?.includes(f))));
}

function reluctantLabel(st, c) {
  const r = reluctantWhy(st, c);
  const reg = st.content.taboo ?? {};
  const parts = [...(r ? [`${r} · ฝืนใจ`] : []), ...tabooHits(st, c).map(([k, d]) => (d <= TABOO.know ? `ผิดคำที่บ้านถือ · ${reg[k].tell}` : reg[k].faded))];
  return parts.length ? parts.join(' · ') : null;
}

// ช่องเฉพาะการ์ดที่มีตัวฝืนใจ (แบบ moneyGap) — การ์ดอื่นรูปเดิมทุกช่อง
function reluctantField(st, ev) {
  const reluctant = ev.choices.map((c) => reluctantLabel(st, c));
  return reluctant.some((x) => x) ? { reluctant } : {};
}

// คิดจาก state ตอนกด ไม่ใช่จากการ์ดที่วาด — เซฟ/ผู้เรียกที่ไม่ผ่านหน้าจอได้ผลเท่ากัน · ผิดข้อห้ามแล้วข้อนั้นไม่ส่งต่อรุ่นถัดไป (ทุกระยะ)
function payReluctance(st, c) {
  let fx = reluctantWhy(st, c) ? levelValue(RELUCT.cost) : 0;
  for (const [k, d] of tabooHits(st, c)) {
    (st.tabooBroken ??= {})[k] = true;
    if (d <= TABOO.know) fx += levelValue(RELUCT.taboo);
  }
  if (fx) st.happiness = clamp(st.happiness + fx);
}

// ดัชนีตัวเลือกที่กดได้ — บอทเลือกจากชุดนี้เท่านั้น · ไม่มีตัวล็อก = ทุกตัว (ลำดับสุ่มของบอทจึงเหมือนก่อนมีการล็อก)
// manual = ปุ่มที่คนกดได้แต่บอทไม่กด (B76 เล่นต่อเป็นผู้สืบสายเลือด) — หน้าจอไม่อ่านชุดนี้ ปุ่มยังกดได้ · ไม่มีฟิลด์ = ชุดเท่าเดิม
export const openChoices = (card) => card.choices.map((_, i) => i).filter((i) => !card.locked?.[i] && !card.manual?.[i]);

// ตัวเลือกบนการ์ดผล (ui-redo 343): ปุ่มสร้างตอนการ์ดออก · ชุดหาย · เหลือไม่ถึง 2 ข้อ · กดไม่ได้สักข้อ = ปุ่มถัดไปเหมือนเดิม
// pending เก็บตัวเลือกดิบเรียงตรงการ์ด — เซฟที่ค้างการ์ดนี้จึงเล่นต่อได้แม้ชุดในเนื้อหาเปลี่ยน
function openResult(st, card) {
  if (card.kind !== 'result' || !card.rc || st.dead || st.court || st.trip || worldEnding(st)) return card;
  const v = resultVariant(st.content.resultChoices, card.rc, card.evId, st.age, st.seed);
  if (!v) return card;
  // ก่อนเริ่มทำงานเด็กไม่มีกระเป๋าจ่าย — ข้อที่เสียเงินไม่ขึ้น
  const pays = (x) => x.effects?.money && moneyValue(st, x.effects.money) < 0;
  const choices = st.workFrom !== null ? v.choices : v.choices.filter((c) => ![c, ...(c.outcomes ?? [])].some(pays));
  if (choices.length < 2) return card;
  const ev = { ...resultSource(st, card.rc, card.evId), choices };
  st.pending = { res: { key: card.rc, ...(card.evId && { evId: card.evId }), ...(card.wound && { wound: card.wound }) }, choices };
  const locked = choices.map((c) => lockReason(st, c));
  if (locked.every(Boolean)) {
    st.pending = null;
    return card;
  }
  return {
    ...card,
    choices: choices.map((c) => fill(c.text, st)),
    ...choiceHints(ev, st),
    fx: choices.map((c) => choiceFx(st, ev, c)),
    locked,
    ...(choices.some(mayHide) && { hidden: choices.map((c) => gateShut(st, c) || choiceHidden(st, c) || sexShut(st, c)) }),
    ...moneyShort(ev, st),
    ...reluctantField(st, ev),
    ...craftField(st, ev),
  };
}

// ที่มาของชุด: หมวด/ประเภทตามการ์ดแม่ · id ไม่ใช้ของแม่ (บันทึกชีวิตอ่านเลขข้อจากการ์ดของ id นั้น)
function resultSource(st, key, evId) {
  const parent = evId ? st.content.events.find((e) => e.id === evId) : undefined;
  return { id: `result:${key}`, type: parent?.type, category: parent?.category, parent };
}

// ทางกดเบาของตัวเลือกบนการ์ดผล: ผล · ผลสุ่ม · ธง · นัด · บุญบาป · ไม่ตามเรื่องต่อ และผลของข้อนี้ไม่มีชุดซ้อน (321)
function chooseResult(st, res, card, idx, loan) {
  const c = card.choices[idx];
  const { parent, ...ev } = resultSource(st, res.key, res.evId);
  const text = fill(c.text, st);
  payReluctance(st, c);
  // ตัวหรี่ตามการ์ดแม่ (327)
  const pool = parent?.weight && parent.age === undefined && !parent.era;
  const s = pool ? poolEffectScale(stageOf(st.age)) : 1;
  const ss = pool ? poolStatScale(stageOf(st.age)) : 1;
  const after = [];
  const tell = (line, tag) => after.push({ kind: 'result', type: ev.type ?? 'A', age: st.age, stage: stageOf(st.age), text: line, tag, ...(res.evId && { evId: res.evId }) });
  const ousted = [];
  const apply = (x) => {
    applyEffects(st, cardFx(card, x.effects), s, ss);
    const got = x.effects?.loot && gainLoot(st, x.effects.loot);
    ousted.push(...applyChoice(st, ev, x, text));
    return got;
  };
  const gotC = apply(c);
  if (gotC) tell(gotC, 'loot');
  st.log.push({ id: 'result', age: st.age, choice: idx, text, ...(loan !== undefined && { loan }) });
  let o = null;
  if (c.outcomes?.length) {
    o = weighted(st.rng, c.outcomes, outcomeWeights(st, ev, c));
    const got = apply(o);
    if (o.text) tell(fill(o.text, st) + (got ? ` · ${got}` : ''), fxTag(o.effects, c.hidden ?? []));
  } else if (c.result) tell(fill(c.result, st), fxTag(c.effects, c.hidden ?? []));
  after.push(...ousted);
  const doom = o?.effects?.die;
  if (!st.dead && !st.court && (doom || (st.health <= 0 && !chronicDue(st)))) return dieInCard(st, doom ?? res.wound ?? healthCause(st), after);
  if (!st.dead && crossedLow(st, st.health, marketWarnLine(st, WARN.human))) after.push(humanWarnCard(st.age, stageOf(st.age)));
  st.queue.unshift(...after);
}

// เดินปีละครั้งจนมีการ์ดถึงกำหนดหรือตาย คืนการ์ดใบถัดไป
// ป้าย "เพราะคุณเป็นคน…" ติดการ์ดใบถัดไปหลังตัวเลือกที่ตัวคูณนิสัยมีผล — ไม่เพิ่มการ์ด ชีวิตจึงยาวเท่าเดิม (เจ้าของเคาะ)
export function nextCard(st) {
  // จดสองรอบ: ก่อนจั่ว = ผลของใบที่เพิ่งเลือก · หลังจั่ว = ปีที่เดินและตอนตาย
  recordPaths(st);
  const card = drawCard(st);
  recordPaths(st);
  if (st.market && marketCtx(st).open) marketSee(st);
  if (!st.because) return card;
  const text = st.because;
  delete st.because;
  return { ...card, because: text };
}
// ชุดจบโลก (world-overlap 32): ออกตามลำดับในปีเดียว ระหว่างชุดไม่เดินปีและผลการ์ดฆ่าไม่ได้ จบใบสุดท้าย = หายไปพร้อมโลก
// st.worldEnd = ใบที่ออกไปแล้ว · ชีวิตที่ไม่ถึงขั้นสุดไม่มีช่องนี้ ⇒ เดินเท่าเดิมทุกไบต์
export const WORLD_END = { ids: ['world_end_01', 'world_end_02', 'world_end_03', 'world_end_04'], stage: 4, from: 13 };
const worldEnding = (st) => st.worldEnd !== undefined;
export const worldDue = (st) => overlapStageOf(st) >= WORLD_END.stage;
function worldEndCard(st) {
  if (!worldEnding(st) && (st.worldHold || st.age < WORLD_END.from || !worldDue(st))) return null;
  const k = st.worldEnd ?? 0;
  st.advance = false;
  if (k >= WORLD_END.ids.length) {
    st.dead = true;
    st.worldEnded = true;
    // ไม่มีใครเหลือตามหา และไม่มีปีถัดไปให้เรื่องนัด
    st.searched = true;
    st.due = [];
    st.scheduled = [];
    return deathCard(st);
  }
  st.worldEnd = k + 1;
  const ev = st.content.events.find((e) => e.id === WORLD_END.ids[k]);
  st.done[ev.id] = true;
  st.fired[ev.id] = { n: 1, age: st.age };
  return eventCard(st, ev);
}
function drawCard(st) {
  // ทริปศาล (B153) ช่องแยกจาก st.trip — st.trip ผูกก้อนต่างโลกทั้งก้อน
  if (st.court && !(st.court.afterQueue && st.queue.length)) {
    const card = courtCard(st);
    if (card) return card;
    const c = st.court;
    st.court = null;
    if (c.mode !== 'summons') return nextCard(st);
    st.dead = true;
    st.cause = c.cause;
    st.health = 0;
    return queueFuneral(st) ? nextCard(st) : deathCard(st);
  }
  if (st.trip) {
    if (st.trip.step !== 'over') return { ...nextIsekaiCard(st.trip), trip: true, life: st.age };
    return tripBack(st);
  }
  if (st.pending) throw new Error('ยังมีการ์ดที่รอเลือก');
  // คิวมาก่อนการตาย — การ์ดงานศพเข้าคิวตอนตายแล้วต้องออกก่อนมรณบัตร
  if (st.dead && !st.queue.length && isGone(st) && !st.searched) return goneSearchCard(st);
  if (st.dead && !st.queue.length) return deathCard(st);
  // การ์ดเปลี่ยนช่วง/เหตุการณ์ยุค/ผลสุ่มเป็นใบของตัวเอง เรียงตามที่ถึงกำหนดในปีนั้น
  if (st.queue.length) {
    const card = st.queue.shift();
    if (card.kind === 'eraEvent') {
      // ใบรับมือยุคถูกเลือกตอนขึ้นปี ก่อนด่านเรียนต่อของปีเดียวกันได้ตอบ — เลิกเรียนไปแล้วใบเรื่องโรงเรียนต้องไม่ออก
      if (card.ev.era && !whenOk(st, card.ev.when)) {
        delete st.done[card.ev.id];
        return nextCard(st);
      }
      // ใบคนซื่อเข้าคิวต้นปี — การ์ดก่อนหน้าในปีเดียวกันอาจทำให้หลุดตำแหน่งหรือล้างตัวนับแล้ว (ใบ 41) · คืนสิทธิ์ให้ออกปีหลังได้
      if (card.ev.when?.upright && !(whenOk(st, card.ev.when) && awayOk(st, card.ev))) {
        delete st.done[card.ev.id];
        delete st.fired[card.ev.id];
        if (card.uprightPrev === undefined) delete st.uprightAt;
        else st.uprightAt = card.uprightPrev;
        return nextCard(st);
      }
      // การ์ดรับศิษย์ทอยตอนขึ้นปีเช่นกัน — เกษียณก่อนกำหนดหรือไปบวช/ต่างแดนในปีนั้นแล้วต้องไม่ออก และไม่นับว่าถูกถาม
      if (card.ev.id.startsWith(DISCIPLE_ASK.prefix) && !(whenOk(st, card.ev.when) && awayOk(st, card.ev))) {
        delete st.done[card.ev.id];
        delete st.discAsk;
        return nextCard(st);
      }
      // ข้อเสนองานที่อื่นเข้าคิวต้นปี — การ์ดก่อนหน้าในปีเดียวกันอาจพาออกจากสายบำนาญไปแล้ว (ใบนี้ใช้สิทธิ์ครั้งเดียวต่อชีวิตไปแล้ว ไม่ทอยคืน)
      if (card.ev.id === 'job_offer' && !offerStillOpen(st)) return nextCard(st);
      // ซื้อชิ้นใหม่หลังใบเข้าคิว = ไม่มีอะไรต้องซ่อม
      if (card.ev.repair && !marketRepairable(st, card.ev.repair)) return nextCard(st);
      if (card.grief) st.grief = card.grief;
      return eventCard(st, card.ev);
    }
    // ข่าวบ้านเมืองที่มีการ์ดรับมือของเหตุการณ์เดียวกันต่อท้าย = ใบเดียว (B58) — ไม่งั้นผู้เล่นกด "ต่อไป" ใบเปล่าก่อนเรื่องจริง
    // ไม่แตะ rng/state ผลเกมจึงเท่าเดิม ต่างแค่จำนวนการ์ด
    const pair = st.queue[0];
    if (card.kind === 'era' && ERA_NEWS.merge && pair?.kind === 'eraEvent' && pair.ev.era === card.id) {
      st.queue.shift();
      if (whenOk(st, pair.ev.when)) return eventCard(st, pair.ev, { text: card.text, story: card.story });
      // ใบรับมือตกด่าน when ซ้ำ (B59) — ข่าวออกเดี่ยว
      delete st.done[pair.ev.id];
    }
    if (card.kind === 'alloc') {
      const options = allocOptions(st.content.era, st.birthYear + st.age);
      card.choices = options.map((o) => o.label);
      const spend = spendRow(st);
      if (spend) card.spend = spend;
      st.pending = { alloc: options };
    }
    if (card.kind === 'warn') {
      if (card.doctor) {
        const short = doctorShort(st);
        card.locked = card.choices.map((c) => (c === WARN.doctor && short > 0 ? 'เงินไม่พอ' : null));
        if (short > 0) card.moneyGap = card.choices.map((c) => (c === WARN.doctor ? short : null));
        else delete card.moneyGap;
      }
      st.pending = { warn: true, choices: card.choices };
    }
    if (card.kind === 'memory') st.pending = { memory: true, choices: card.choices };
    // ปุ่มสร้างตอนการ์ดออก ไม่ใช่ตอนเข้าคิว — ขั้นที่เห็นต้องเป็นขั้นปัจจุบัน
    if (card.kind === 'upgrade') {
      Object.assign(card, { title: SKILL_UP.title, text: SKILL_UP.text, ...upgradeOffer(st.skills) });
      st.pending = { upgrade: true, choices: card.choices };
    }
    return emit(st, openResult(st, card));
  }
  // เส้นเตรียมทหาร (cadet.mjs): ลำดับฉากรอบสมัคร/สนามสอบ ออกต่อจากการ์ดผลของตัวเลือกที่เปิดมัน · ไม่เดินเวลา
  if (st.cadet && !st.dead && cadetActive(st)) {
    if (st.cadet.cur) throw new Error('ยังมีการ์ดที่รอเลือก');
    const card = cadetCard(st);
    if (card) return emit(st, openResult(st, card));
    // ปิดลำดับเส้นสอบแล้ว (ตก/สละสิทธิ์/เลิก): ปล่อยด่านจบ ม.6/ปวช. ที่รอผลทันทีในปีเดียวกัน — ใบท้ายปีเป็นการ์ดเส้นสอบ ไม่ผ่าน choose() ของการ์ดปกติ (S3 ข้อ 3 รั่ว)
    const out = [];
    releaseTrack(st, out);
    if (out.length) st.queue.unshift(...out);
    // ขั้นของ cadet เติมคิวได้ ต้องเปิดคิวก่อนลงไปขึ้นปี (จาก main)
    if (st.queue.length) return nextCard(st);
  }
  for (;;) {
    // ก่อนทอยตาย: ชุดที่เริ่มแล้วต้องจบ และปีที่ถึงขั้นสุดไม่เดินต่อ
    const last = !st.dead && worldEndCard(st);
    if (last) return last;
    if (st.advance) {
      // สุ่มตายของปีที่อายุ st.age ก่อนขึ้นปีใหม่ — ทารกจึงตายได้ตั้งแต่ขวบปีแรกตามอัตราตายทารกจริง และอายุบนการ์ดตายเป็นปีเต็ม
      // สุขภาพหมดตัว = ตายด้วยสาเหตุตามสัดส่วนของอายุนั้น ไม่มีช่วงป่วย
      const cause = st.health <= 0 || chronicSpent(st) ? healthCause(st) : deathRoll(st);
      const d = cause && faceDeath(st, cause);
      if (d?.fate === 'survive') {
        st.queue.push(d.card);
        stepYear(st);
        st.advance = false;
        return nextCard(st);
      }
      if (d?.fate === 'court') return nextCard(st);
      if (d?.fate === 'dead') {
        // ตายสงบตอนขึ้นปี (B168) ย้อนชีวิตก่อนคำสั่งเสีย — ทางศาล/กลางปี/ต่างโลกไม่ผ่านจุดนี้
        const mem = memoryEligible(st, isGone) && memoryCard(st, stageOf);
        if (!queueFuneral(st)) return deathCard(st);
        if (mem) st.queue.unshift(mem);
        return nextCard(st);
      }
      stepYear(st);
      if (crossedLow(st, st.health, marketWarnLine(st, WARN.human))) st.due.push(humanWarnCard(st.age, stageOf(st.age)));
    }
    st.advance = true;
    // เฉียดตายปีนี้: ออกทริปก่อน · advance ปิดไว้ให้รอบถัดไปไม่ทอยตายซ้ำ แล้วเดินต่อจุดนี้เหมือนไม่มีทริป
    if (st.court) {
      st.advance = false;
      return nextCard(st);
    }
    // ปีที่เพิ่งขึ้นถึงวัยของชุดจบโลก: โลกสิ้นมาก่อนใบชวน หนีไม่ได้ (decisions 1118)
    const end = !st.dead && worldEndCard(st);
    if (end) return end;
    // การ์ดชวนไปต่างโลก (B68d) ออกต้นปี ใบถัดไปต้องไม่เดินเวลา
    const offer = entryCard(st, stageOf(st.age));
    if (offer) {
      st.advance = false;
      return offer;
    }
    if (st.due.length) {
      // เหตุการณ์ของอายุนี้ยังรอ: การ์ดใบถัดไปต้องไม่เดินเวลา · เงิน/ผลตอบแทน/หนี้ไปสรุปรวมที่การ์ดเปลี่ยนช่วงวัย
      st.advance = false;
      st.queue = st.due;
      st.due = [];
      return nextCard(st);
    }
    // ชีวิตในโรงเรียนเตรียมทหารรอขึ้นปี 2 (เฟส 3): กองปกติปิดอยู่ ปีนั้นจึงอาจไม่มีการ์ดอื่นพาออกจากลูปนี้
    // ถึงปีที่รอแล้วต้องกลับไปเปิดฉากโรงเรียนต่อ ไม่งั้นเกมข้ามปีไปเรื่อย ๆ จนพ้นช่วงเรียน (S2 เจอตอนวัดในเกมจริง 2026-11-16)
    if (st.cadet?.school && cadetActive(st)) {
      st.advance = false;
      return nextCard(st);
    }
    // years ของเหตุการณ์กั้นปีปฏิทินจริง — ด่าน build ตรวจปีสินทรัพย์/ระบบจาก years จึงต้องบังคับที่นี่ด้วย
    const year = st.birthYear + st.age;
    arcDefer(st);
    feudHold(st);
    awayDefer(st);
    secretPlan(st);
    waitDefer(st, year);
    let ev = dueAt(st).find((e) => !st.done[e.id] && inYears(e, year) && whenOk(st, e.when) && beliefOk(st, e) && awayOk(st, e) && nomOk(st, e));
    // ผลย้อนที่นัดไว้ปีนี้กินโควตาแบบเรื่องต่อ — หลักไมล์ที่ออกจาก dueAt เหมือนกันไม่หัก
    if (ev && !quotaFree(st, ev) && st.scheduled.some((x) => x.event === ev.id && x.age === st.age && !x.milestone)) takeYearQuota(st, ev.id.startsWith('cadet_') ? 0.5 : 1);
    // กองสุ่มจับได้ปีละ poolRounds รอบ หลังหลักไมล์/นัดของปีนั้นหมดแล้ว · การ์ดที่จับได้อาจนัดตอนต่อปีเดียวกัน — ค้นนัดก่อนรอบถัดไป
    poolTurn(st);
    while (!ev && st.poolLeft > 0) {
      st.poolLeft--;
      ev = drawPool(st, year);
      // ใบที่ทิ้งแทนเรื่องต่อไม่นับว่าออก — ยังจั่วได้อีกในปีหลัง
      if (ev && st.poolOwed >= 1) {
        st.poolOwed--;
        ev = null;
      }
    }
    if (ev) {
      st.done[ev.id] = true;
      st.fired[ev.id] = { n: (st.fired[ev.id]?.n ?? 0) + 1, age: st.age };
      beliefFired(st, ev);
    }
    // ผลย้อนพกอายุตอนเลือกไปให้หน้าจอบอกที่มา — อ่านก่อนกรองนัดที่ใช้แล้วทิ้ง · นัดจากเซฟเก่าไม่มี from = ไม่มีป้าย
    // นัดปีเดียวกัน (after_years [0, 0]) ไม่ส่ง — ป้ายจะบอกอายุเดียวกับการ์ดเอง
    const due = ev ? st.scheduled.find((x) => x.event === ev.id && x.age === st.age && whoHere(st, x)) : undefined;
    const from = due?.from;
    const echoFrom = from < st.age ? from : undefined;
    // คู่เหตุและผลให้หน้าจบ (gameslash-4) — ข้อความตัวเลือกกับชื่อการ์ดที่ผู้เล่นเห็นมาแล้ว · นัดจากเซฟเก่าไม่มี pick = ไม่เก็บ
    if (echoFrom !== undefined && due.pick) (st.echoes ??= []).push({ from, age: st.age, pick: due.pick, title: ev.title ? fill(ev.title, st) : null });
    if (st.scheduled.length) st.scheduled = st.scheduled.filter((x) => x.age >= st.age && !st.done[x.event]);
    if (ev) {
      // อายุนี้อาจมีเหตุการณ์อื่นรออยู่ (หลักไมล์ชนกับนัด) — ค้นอายุเดิมอีกรอบก่อนเดินปี
      st.advance = false;
      return eventCard(st, ev, null, echoFrom, due?.who);
    }
  }
}

// รอบจั่วกองสุ่มของปีตั้งครั้งแรกที่อายุนั้นต้องใช้ — ไม่ดึงเลขสุ่ม จึงตั้งก่อนถึงคิวจั่วได้
function poolTurn(st) {
  if (st.poolAge === st.age) return;
  st.poolAge = st.age;
  st.poolLeft = poolRounds(stageOf(st.age));
  // เส้นเตรียมทหาร (เจ้าของเคาะ 2026-11-06): ถือธงอยู่ = จั่ว numbers.dream_pool_rounds รอบ · ผลการ์ดยังหรี่ด้วยรอบปกติของวัย (poolStatScale)
  // รอบที่ตกไปกองปกติ (กองเฉพาะว่าง) ใช้ได้ไม่เกินรอบของชีวิตปกติ
  if (dreamPool(st)) {
    st.poolNormalLeft = st.poolLeft;
    st.poolLeft = st.content.cadet.numbers.dream_pool_rounds ?? st.poolLeft;
  }
}
const dreamPool = (st) => { const f = st.content.cadet?.numbers?.pool_focus_flag; return !!f && !!st.flags[f]; };

// โควตาการ์ด: การ์ดเรื่องต่อ (next) ผลย้อน (schedules) และการ์ดงบ/เลือกตั้งของตำแหน่งการเมือง แทนที่การ์ดกองสุ่มหนึ่งใบ — ติดค้างไว้ แล้วทิ้งการ์ดกองสุ่มใบถัดไปที่จั่วได้
// หักเป็นใบ ไม่ใช่รอบจั่ว เพราะรอบหนึ่งออกการ์ดแค่ตามโอกาส POOL_CHANCE · ปีที่จั่วไม่ได้อีกแล้วค้างไปหักปีถัดไป
// หนี้ค้างได้ไม่เกินรอบจั่วของปีหนึ่ง (เจ้าของเคาะข้อ 432) — สายที่นัดถี่สะสมหนี้จนกองไม่ออกอีกหลายปี
// เนื้อหาเพิ่มสายเรื่องต่อได้โดยชีวิตไม่ยาวขึ้น · ชีวิตที่ไม่เจอเรื่องต่อจั่วและดึงเลขสุ่มเท่าเดิมทุกรอบ
// การ์ดนัดสายเตรียมทหารหักครึ่งเดียว (เจ้าของเคาะข้อ 453) — สายนี้ชายล้วนและนัดถี่ หักเต็มทำให้ใบกองวัยรุ่นของชายน้อยกว่าหญิง ทุกสายที่ทางเข้าเป็นใบกองวัยรุ่นจึงเอียงตามเพศ
export function takeYearQuota(st, n = 1) {
  st.poolOwed = Math.min((st.poolOwed ?? 0) + n, poolRounds(stageOf(st.age)));
}

// สายเรื่องรายคน (krung-1): การ์ดที่มี arc เดินใต้โควตาปีเดิม ไม่ใช่ตัวคุมแยก — ใบกองสุ่มเป็นใบกองอยู่แล้ว ใบนัด/เรื่องต่อหักโควตาตามเดิม ชีวิตจึงไม่ยาวขึ้น
// ตอนใหม่ของสายใดก็ตามห่างตอนล่าสุดของทุกสาย ≥ gap ปี (ปีละไม่เกินตอนเดียวมาด้วย) · คนเดิม (สายเดียวกัน) ห่าง ≥ same ปี
// คูลดาวน์รายคนข้อนี้คือ reigns-2 ของการ์ดคนมีชื่อ · ใบกองทั่วไปใช้ repeat.gap เดิม · เนื้อหาไม่มี arc = ไม่แตะเลขสุ่ม/สถานะเลย
export const ARC = { gap: 2, same: 4 };
// สายเพื่อนรุ่นเป็นนัดตามวัยที่ผู้เล่นไม่ได้เปิดเอง ไม่ดันสายอื่นให้พ้นปีที่นัด (เจ้าของเคาะ) · ตัวมันเองยังเว้นจากสายอื่น
const arcLast = (st) => Math.max(-Infinity, ...Object.entries(st.arcs ?? {}).filter(([key]) => key !== 'cohort').map(([, a]) => a.age));
export const arcFrom = (st, key) => Math.max(arcLast(st) + ARC.gap, (st.arcs?.[key]?.age ?? -Infinity) + ARC.same);
// กองสุ่มไม่หยิบสายที่ปิดแล้ว · นัด/เรื่องต่อที่ผู้เขียนผูกไว้ยังออกได้หลังปิด (เล่าผลที่ตามมา)
const arcPoolOk = (st, e) => !e.arc || (!st.arcs?.[e.arc]?.end && st.age >= arcFrom(st, e.arc));
// เรื่องต่อของสายเดียวกันปีเดียวกัน = ตอนเดียวกัน ไม่ติดระยะเว้น
const arcNextOk = (st, ev, follow) => !follow.arc || (follow.arc === ev.arc && st.arcs?.[ev.arc]?.age === st.age) || st.age >= arcFrom(st, follow.arc);

// นัดของสายที่ตรงปีเว้นเลื่อนไปปีแรกที่ออกได้ ไม่ถูกกรองทิ้งเงียบ — อายุที่เลือก (from) ติดไปด้วย ป้ายผลย้อนจึงยังบอกที่มาถูก
function arcDefer(st) {
  if (!st.scheduled.length) return;
  const ix = lifeEventIndex(st.content.events);
  for (const x of st.scheduled) {
    const e = x.age === st.age && ix.pos.has(x.event) && st.content.events[ix.pos.get(x.event)];
    if (e?.arc && !st.done[e.id]) x.age = Math.max(x.age, arcFrom(st, e.arc));
  }
}

// คู่ครองมีเรื่องดีที่ปิดไว้ (ใบ 483): เลือกด้วย stream ของ seed กับ id คู่ ไม่ดึงตัวสุ่มของชีวิต · ชีวิตที่ไม่เคยแต่งไม่มีช่องใดเพิ่ม
// วางแผนรายปีแทนตอนแต่ง เซฟเก่าที่แต่งแล้วจึงได้ด้วย · ชีวิตละเรื่องเดียว ยกเลิกแล้วไม่ย้ายไปคู่คนใหม่
export const SECRET_PLAN = { salt: 0x0c483, card: 'spouse_drawer_01', share: 1 / 3, delay: [2, 8] };
function secretPlan(st) {
  const m = (st.kin ?? []).findLast((x) => x.role === 'spouse' && x.alive && !isDivorced(x));
  if (st.secret) {
    if (!st.done[SECRET_PLAN.card] && m?.id !== st.secret.who) st.scheduled = st.scheduled.filter((x) => x.event !== SECRET_PLAN.card);
    return;
  }
  if (!m || !lifeEventIndex(st.content.events).pos.has(SECRET_PLAN.card)) return;
  const rng = makeRng(mixSeed(st.seed ^ SECRET_PLAN.salt, m.id));
  if (rng.next() >= SECRET_PLAN.share) return;
  st.secret = { who: m.id, kind: rng.next() < 0.5 ? 'save' : 'gave' };
  // นับจากปีแต่ง · เลยมาแล้ว (เซฟเก่า) = นัดปีถัดไป
  const age = Math.max(st.age + 1, (m.since ?? st.age) + rng.int(...SECRET_PLAN.delay));
  st.scheduled.push({ event: SECRET_PLAN.card, age, wait: true, who: m.id });
}
// เฉลยเฉพาะชีวิตที่เห็นพิรุธแล้ว · คู่เคยนอกใจ = ไม่เฉลย · หย่าหลังเห็นพิรุธใช้ข้อความชุดหย่า
function secretLine(st) {
  if (!st.secret || !st.done[SECRET_PLAN.card] || st.flags.spouse_cheated) return null;
  const m = st.kin.find((x) => x.id === st.secret.who);
  if (!m) return null;
  const { name } = m;
  if (!isDivorced(m)) {
    return st.secret.kind === 'save'
      ? `ลิ้นชักล่างสุดของตู้เปิดได้แล้ว ข้างในเป็นห่อเงินเรียงตามปี ทุกห่อ${name}เขียนชื่อคุณไว้`
      : `ลิ้นชักล่างสุดของตู้มีจดหมายชวน${name}ไปทำงานไกลบ้าน ลงวันที่ปีที่บอกคุณว่าใส่แค่ของเก่า ด้านหลังเขียนว่า "ไม่ไป"`;
  }
  if (st.secret.kind === 'save') return `ลิ้นชักล่างสุดของตู้ไม่ได้ล็อกมาตั้งแต่วันที่${name}ย้ายออก ข้างในมีห่อเงินเขียนชื่อคุณ`;
  const long = (m.divorcedAge ?? 0) - (st.fired[SECRET_PLAN.card]?.age ?? 0) >= 3;
  return `จดหมายชวน${name}ไปทำงานไกลบ้านยังอยู่ในลิ้นชัก ด้านหลังเขียนว่า "ไม่ไป"${long ? ' ลงวันที่ก่อนหย่าหลายปี' : ''}`;
}

// นัดชนิดรอได้ (ใบ 145): ถึงปีแต่การ์ดยังออกไม่ได้ = เลื่อนทีละปีจนออกได้ ไม่ถูกกรองทิ้งเงียบ · ไม่ดึงเลขสุ่ม
// คนในนัด (who) จากไปก่อน = สลับเป็นการ์ดปิดสาย ซึ่งรอเงื่อนไขของมันเองต่อ · นัดที่ไม่มี wait ไม่ถูกแตะ
function waitDefer(st, year) {
  if (!st.scheduled.length) return;
  const ix = lifeEventIndex(st.content.events);
  for (const x of st.scheduled) {
    if (!x.wait || x.age > st.age) continue;
    // ปีที่ข้ามโดยไม่จั่ว (ทริปต่างโลก · รอดตายจากผลการ์ด) ทิ้งนัดไว้ข้างหลัง — ดึงกลับมาปีนี้ ไม่งั้นตัวกรองนัดเก่าลบทิ้ง
    x.age = st.age;
    if (x.who !== undefined && !st.kin?.some((m) => m.id === x.who && m.alive)) {
      x.event = x.closed;
      delete x.who;
      delete x.closed;
      delete x.heir;
    }
    const e = ix.pos.has(x.event) && st.content.events[ix.pos.get(x.event)];
    if (e && !st.done[e.id] && !(inYears(e, year) && whenOk(st, e.when) && beliefOk(st, e) && awayOk(st, e) && !(e.arc && st.age < arcFrom(st, e.arc)))) x.age = st.age + 1;
  }
}

// ใบเพื่อนรุ่นวัยทำงานกับวัยปลายไม่ออกตอนเป็นคู่อริ: เลื่อนนัดทีละปีจนอายุนัดสูงสุดของใบ คืนดีทันก็ยังเจอ · ไม่ดึงเลขสุ่ม
const FEUD_HELD = ['cohort_mid', 'cohort_old'];
function feudHold(st) {
  if (!isEnemy(cohortOf(st))) return;
  for (const [event, mid] of COHORT_PLAN.meets) {
    if (!FEUD_HELD.includes(event) || st.age >= mid + COHORT_PLAN.spread) continue;
    for (const x of st.scheduled) if (x.event === event && x.age === st.age) x.age += 1;
  }
}

// สถานะอยู่นอกบ้าน (ใบ 237 · ข้อ 426–428 443–445): ไม่มี st.away = อยู่บ้าน ⇒ ชีวิตที่ไม่ไปไหนไม่ถูกแตะเลขสุ่มหรือช่องเซฟเลย
// ป้าย away_block เป็นรายใบรายชนิด เพราะกองสุ่มไม่รู้ว่าใบไหนต้องอยู่บ้าน และ pool_focus_flag ล็อกทั้งกองใช้แทนไม่ได้
// away_only = การ์ดที่เล่าชีวิตช่วงนอกบ้าน กดกลับบ้านกลางทางแล้วนัดที่ค้างจึงไม่ออก ไม่ต้องตามลบจากตารางนัด
const awayOk = (st, e) => (!e.away_only || e.away_only.includes(st.outside?.kind)) && (!st.outside || !e.away_block?.includes(st.outside.kind));

// ปีที่ยืมต้องตามการ์ด (ใบ 220): นัดเหตุแต่งของปีนี้ที่ติดช่วงนอกบ้าน ย้ายทั้งนัดและหมุดไปปีว่างถัดไป
// ต้องทำก่อนคิดเศรษฐกิจของปี — awayDefer อยู่หลังจุดนั้น ย้ายที่นั่นปีนี้จะได้ตัวเลขวิกฤตไปแล้ว
function driftHold(st, year) {
  if (!st.pins?.[year] || !st.outside) return;
  const x = st.scheduled.find((s) => s.drift && s.age === st.age);
  const e = x && st.content.events.find((c) => c.id === x.event);
  if (!e || st.done[e.id] || awayOk(st, e)) return;
  let age = st.age + 1;
  while (st.pins[st.birthYear + age]) age++;
  // เลื่อนพ้นช่วงอายุของการ์ด = การ์ดไม่ออกอีกแล้ว ปีนั้นจึงไม่ต้องยืม
  if (age <= (e.when?.age?.[1] ?? age)) {
    (x.held ??= []).push({ age: st.age, kind: st.outside.kind });
    x.age = age;
    st.pins[st.birthYear + age] = st.pins[year];
  }
  delete st.pins[year];
}

// นัดและหลักไมล์ที่ตกช่วงนอกบ้านเลื่อนทีละปีจนกลับ (เจ้าของเคาะข้อ 444) — ไม่รู้ล่วงหน้าว่าจะกลับปีไหน จึงตั้งอายุเป้าตรง ๆ แบบ arcDefer ไม่ได้
// หลักไมล์ต้องจดเป็นนัด เพราะ byAge ผูกอายุเดียว พ้นปีแล้วไม่ถูกค้นอีก · ติด milestone ไว้ไม่ให้หักโควตาแบบผลย้อน
function awayDefer(st) {
  if (!st.outside) return;
  const events = st.content.events;
  const ix = lifeEventIndex(events);
  for (const x of st.scheduled) {
    const e = x.age === st.age && ix.pos.has(x.event) && events[ix.pos.get(x.event)];
    if (!e || st.done[e.id] || awayOk(st, e)) continue;
    // จดปีที่เลื่อนไว้บนนัด: ปีนั้นอาจไม่มีการ์ดออกเลย ผู้ตรวจจึงอ่านสถานะนอกบ้านย้อนหลังจากการ์ดไม่ได้
    (x.held ??= []).push({ age: st.age, kind: st.outside.kind });
    x.age = st.age + 1;
  }
  for (const i of ix.byAge.get(st.age) ?? []) {
    const e = events[i];
    if (!st.done[e.id] && !awayOk(st, e) && !st.scheduled.some((x) => x.event === e.id)) st.scheduled.push({ event: e.id, age: st.age + 1, milestone: true });
  }
}

// โทรมาบอก (ข้อ 427 443): ตัวเลือกเดิมคงลำดับเดิมเพราะ harness/เซฟ/ผลย้อนจับด้วยเลขลำดับ ปุ่มกลับบ้านจึงต่อท้ายเสมอ · สำเนาใบ ไม่แก้เนื้อหากลาง
function awayCallCard(st, ev) {
  if (!st.outside || !ev.away_call) return ev;
  const kind = st.content.away.kinds[st.outside.kind];
  const back = { text: kind.return_text, effects: { money: { unit: 'income_x', amount: -kind.return_cost }, away_leave: true }, merit: [{ cat: 'neutral' }] };
  return { ...ev, text: ev.away_call.text, choices: [...ev.choices, back] };
}

// จดตอนตอนการ์ดออก (eventCard จุดเดียว ทุกทางเข้า) · ช่องใส่เมื่อมีค่า
function arcFired(st, ev) {
  const a = st.arcs?.[ev.arc];
  if (a?.age === st.age) return;
  (st.arcs ??= {})[ev.arc] = { n: (a?.n ?? 0) + 1, age: st.age, ...(a && { gap: st.age - a.age }), ...(a?.end && { end: true }) };
}

// หน้าจบ: ทุกสายที่เปิดในชีวิตนี้ · ชื่อจากทะเบียน content.arcs
export const arcSummary = (st) => Object.entries(st.arcs ?? {}).map(([key, a]) => ({ key, name: st.content.arcs?.[key]?.name ?? key, n: a.n, end: !!a.end }));

// กองสุ่ม (B14): เหตุการณ์ไม่มี at_age แต่มี weight · ใบเดิมไม่ซ้ำในชีวิต เว้นแต่ตั้ง repeat · ไม่มีใบที่เกิดได้ = ไม่ดึงเลขสุ่ม
// ชีวิตที่เนื้อหาไม่มีกองจึงได้ชะตาเดิมทุกหลัก
function drawPool(st, year) {
  // เฟส 3 ชีวิตในโรงเรียนเตรียมทหาร (ฮับเคาะ P6): ระหว่าง 2 ปีนี้ขึ้นเฉพาะฉากโรงเรียน การ์ดกองปกติพักไว้
  if (st.cadet?.school) return null;
  const stage = stageOf(st.age);
  let pool = (lifeEventIndex(st.content.events).pool.get(stage) ?? []).filter((e) => (!st.done[e.id] || canRepeat(st, e)) && inYears(e, year) && whenOk(st, e.when) && beliefOk(st, e) && arcPoolOk(st, e) && awayOk(st, e));
  // เส้นเตรียมทหาร (เจ้าของ 2026-11-06): ถือธงนี้อยู่ = จั่วเฉพาะใบที่ต้องมีธงนี้ เรื่องชีวิตวัยรุ่นทั่วไปพักไว้ก่อน
  // ถือธงอยู่: จั่วถี่ขึ้นตาม numbers.dream_pool_chance (รอบต่อปีตั้งใน poolTurn) · กองเฉพาะว่าง = กลับไปกองปกติ ด้วยโอกาสและรอบของชีวิตปกติ
  let chance = POOL_CHANCE[stage];
  if (dreamPool(st)) {
    const focus = pool.filter((e) => e.when?.flags?.has?.includes(st.content.cadet.numbers.pool_focus_flag));
    if (focus.length) {
      pool = focus;
      chance = st.content.cadet.numbers.dream_pool_chance ?? chance;
    } else if (!(st.poolNormalLeft-- > 0)) return null;
  }
  // รอบที่กองแห้งนับแยกช่วงวัย — harness/pace.mjs อ่านเป็นรายการกองที่ต้องเติม (ไม่ออกไปกับการ์ด)
  if (!pool.length) (st.poolDry ??= {})[stage] = (st.poolDry[stage] ?? 0) + 1;
  if (!pool.length || st.rng.next() >= chance) return null;
  // การ์ดทาง B (สายลี้ลับ/ลาง) มีเป้าจำนวนต่อชีวิต — จับหลายรอบแล้วหรี่น้ำหนักตามรอบ ไม่ให้ล้นเป้า
  const b = poolEffectScale(stage);
  return weighted(st.rng, pool, pool.map((e) => e.weight * poolMultiplier(st, e.multipliers) * (e.type === 'B' ? b : 1) * lifeFocusMul(st, e)));
}

// ชื่อปณิธานที่สำเร็จของชีวิตนี้ — การ์ดตายกับสมุดอนุสรณ์ใช้ชุดเดียวกัน
// รูปใหม่ (ft15): id = แขนงของต้นไม้ · ชื่อ = โหนดใหญ่/keystone ที่ปลดเป็นตัวแรกของแขนง (st.goalNode) · รูปเก่า (เซฟก่อน ft15): id ต้นสายโฟกัส "ต้นสาย → ปลายสาย"
export const goalNames = (st) => (st.goalsDone ?? []).map((id) => {
  const node = st.goalNode?.[id];
  if (node) return st.content.tree.nodes[node].name;
  return null;
}).filter(Boolean);
// เป้าชีวิต (ft15 · เจ้าของเคาะข้อ 1 = B): ปลดโหนดใหญ่ (size b) หรือ keystone (size k) ตัวแรกของแขนง = ได้ความสุข goal_joy ครั้งเดียวต่อแขนง (สูงสุดเท่าจำนวนแขนง · จำกัดต่อแขนงกันความสุขล้นจากโหนดใหญ่ 18 ตัว) · จดไว้ให้การ์ดตายเล่า
// ไม่ดึงเลขสุ่ม · เรียกหลังปลดโหนดทุกทาง (ปีเต็ม · การ์ดด่านของโหนดใหญ่)
const GOAL_SIZES = ['b', 'k'];
export function lifeTreeGoals(st) {
  const c = st.content.tree;
  if (!st.tree || !c?.goal_joy) return;
  for (const id of Object.keys(st.tree.done).sort((a, b) => st.tree.done[a] - st.tree.done[b])) {
    const def = c.nodes[id];
    if (!GOAL_SIZES.includes(def.size) || def.branch === 'mid' || st.goalsDone?.includes(def.branch)) continue;
    st.happiness = clamp(st.happiness + levelValue(c.goal_joy));
    (st.goalsDone ??= []).push(def.branch);
    (st.goalNode ??= {})[def.branch] = id;
  }
}
// ต้นไม้โฟกัส (ใบ 03): กติกากลางอยู่ tree.mjs · เนื้อ content.tree · ไม่เคยทุ่ม = ไม่แตะอะไร (ไม่ดึงเลขสุ่ม)
// ทุ่มอยู่: ผลเต็มของโหนดที่ทุ่มปีนี้ · ปลดแล้ว: ผลเบาถาวรของทุกโหนดที่ปลด ต่อปี (ผลของโหนดที่เพิ่งปลดปีนี้เริ่มปีหน้า)
export const lifeTreeDefs = (st) => st.content.tree?.nodes ?? {};
// keystone (ใบ 05): ทุ่มได้เมื่อผู้เล่นรับรู้ข้อเสียแล้วเท่านั้น (ack) — ไม่มี ack = ไม่ทุ่ม · UI ต้องแสดง def.warn ก่อนส่ง ack
export const treeInvestNode = (st, id, ack = false) => {
  if (lifeTreeDefs(st)[id]?.keystone && !ack) throw new Error(`โหนด ${id} เป็น keystone ต้องรับรู้ข้อเสียก่อนทุ่ม`);
  treeInvest(st, lifeTreeDefs(st), id, stageOf(st.age));
  craftStop(st);
};
// ฝึกทักษะ (tld 68 · tld 754) ใช้ช่องเดียวกับทุ่มต้นไม้: เลือกฝึก = โหนดพัก (ไม่เลื่อนเองจนกว่าจะเลือกทุ่ม)
export const lifeCraftTrain = (st, id) => {
  craftTrain(st, st.content.craft, id, stageOf(st.age), st.age);
  if (st.tree) {
    st.tree.cur = null;
    st.tree.rest = true;
  }
};
// จุดเกิดของชีวิต (ใบ 06): แขนงที่ถ่วงตามฐานะ > อาชีพ > แขนงพ่อแม่ + ต้นแขนง · ไม่เขียนสถานะ ผู้เล่น/บอทใช้เป็นค่าตั้งต้นของการทุ่ม
export function lifeTreeStart(st) {
  const c = st.content.tree;
  if (!c?.start) return null;
  const branch = treeStartBranch(c.start, st.seed, CLASSES.indexOf(st.cls), st.occupation ?? null, st.treeParent ?? null);
  return { branch, node: treeStartNode(c.nodes, branch) };
}
// ทายาท (ใบ ft13 · ข้อ 4 18 38 99): ได้ต้นแขนงของแขนงหลักพ่อแม่เป็นโหนดปลดแล้วตั้งแต่เกิด · ไม่ใช่นิสัย (ไม่ป้อนแต้ม treeNature) · ไม่มีผลทางสืบ · ไม่ดึงเลขสุ่ม
// treeV = เซฟนี้เกิดหลังมีกติกาต้นไม้ · เซฟก่อนหน้าไม่มีธงนี้ ให้ repairLife ย้ายนิสัยเป็นโหนด
export const lifeTreeMain = (st) => (st.tree && st.content.tree ? treeMainBranch(st, st.content.tree.nodes) : null);
function lifeTreeBorn(st, parentBranch) {
  const c = st.content.tree;
  if (!c) return;
  st.treeV = 1;
  const node = parentBranch ? treeStartNode(c.nodes, parentBranch) : null;
  if (!node) return;
  st.treeParent = parentBranch;
  st.tree = { cur: null, done: { [node]: 0 }, yrs: {}, cards: {}, hist: [] };
}
// เซฟเก่า (ข้อ 13 48 99): ต้นไม้ว่าง · เก็บ st.gates ไว้เฉย ๆ · ปลดโหนดต้นของนิสัยที่ล็อกแล้ว (natures[*].nodes[0]) ให้ตรงกัน
// เซฟก่อน ft15: ประตูเคยเปิดจากชื่อโฟกัสเดิม (focusYears ครบ chain_years · st.gates เก็บชื่อโฟกัส · ธง gate:<ชื่อโฟกัส>) → แปลงเป็นรหัสโหนดประตูตอนโหลดแล้วตัด focusYears · ไม่ปลดโหนด ไม่ผุดผลติดตัว (decisions ข้อ 99 · เจ้าของเคาะ C′)
const LEGACY_CHAIN_YEARS = 3;
const LEGACY_GATE = { business: 'mo5', shortcut_money: 'mo7', politics_base: 'r5', ordain: 'o5', occult: 'm4' };
export function lifeGatesMigrate(st) {
  const chain = LEGACY_CHAIN_YEARS;
  const open = new Set(st.gates ?? []);
  for (const [old, id] of Object.entries(LEGACY_GATE)) {
    if ((st.focusYears?.[old] ?? 0) >= chain || open.has(old)) open.add(id);
    open.delete(old);
    if (st.flags?.[GATE_FLAG + old]) { st.flags[GATE_FLAG + id] = true; delete st.flags[GATE_FLAG + old]; }
  }
  if (open.size) st.gates = [...open];
  delete st.focusYears;
}
export function lifeTreeMigrate(st) {
  const t = st.content.tree, f = st.content.nature;
  if (!t || st.treeV) return;
  st.treeV = 1;
  if (st.tree || !f?.natures) return;
  for (const id of [st.nature, ...(st.natureAlso ?? [])]) {
    const node = id && f.natures[id]?.nodes?.[0];
    if (node && t.nodes[node]) (st.tree ??= { cur: null, done: {}, yrs: {}, cards: {}, hist: [] }).done[node] = Math.min(st.age, f.nature_age);
  }
}
export const treeOffersNow = (st) => treeOffers(st, lifeTreeDefs(st), stageOf(st.age));
// สนิม + ล้างโหนด (ใบ 09): ล้างจ่ายด้วยเวลา = ปีนั้นหลอดไม่ขยับ · ผู้เรียกเช็กมีชีวิตอยู่
// card = การ์ดที่เปิดอยู่ตอนล้าง (ถ้ามี)
export const lifeTreeRespec = (st, id, card = null) => {
  treeRespec(st, lifeTreeDefs(st), id, st.age);
  relockCard(st, card);
};
export const lifeTreeRest = (st) => {
  craftStop(st);
  treeRest(st);
};
// หมดไฟอยู่ = แขนงที่หมดไฟ · ไม่หมดไฟ = null
export const lifeTreeBurnt = (st) => (treeBurnt(st, st.content.tree?.burnout) ? st.tree.burn.b : null);
export const lifeTreeRusty = (st, id) => treeRusty(st, id, st.age, st.content.tree?.rust);
// ทอยตามแขนง (ใบ 04) ตัวคูณทางสำเร็จของการ์ดหมวด cat · อาชีพนับเมื่อมีงานของตัวเองแล้ว (เหมือน when.occupation)
export const lifeTreeRoll = (st, cat) => (st.tree && st.content.tree ? treeRollMul(st, st.content.tree.nodes, st.content.tree.roll_k, cat, st.workFrom !== null ? st.occupation : null) : 1);
// เสี่ยงรายปีของโหนด (ใบ 82 · decisions 803-805): ทอยเฉพาะปีที่หลอดเดิน ปีที่รอการ์ดไม่ทอย ไม่งั้นคนที่ค้างรอการ์ดโดนซ้ำทั้งชีวิต
// เลขสุ่มแยกจากของโลก ชีวิตที่ไม่โดนจึงเดินเท่าเดิม · kin = เฉพาะคนที่มีคู่ ลูก หรือพ่อแม่ที่ยังอยู่ และไม่ได้อยู่นอกบ้าน (บวชเรียน ต่างแดน เข้าค่าย) เพราะการ์ดเล่าว่าที่บ้านเลิกชวน · work = เฉพาะปีที่มีงานทำ (decisions 873) และไม่ได้บวชเรียนอยู่
const TREE_RISK_SALT = 0x6f0c5a17;
const hasCloseKin = (st) => ['spouse', 'child', 'parent'].some((role) => familyOk(st, { role, alive: true }));
function treeRiskYear(st, risks) {
  risks.forEach((k, i) => {
    if (makeRng(mixSeed(mixSeed(st.seed ^ TREE_RISK_SALT, st.age), i)).next() >= k.chance) return;
    if (k.kin && (st.outside || !hasCloseKin(st))) return;
    if (k.work && (st.outside?.kind === 'monk' || !isWorking(st))) return;
    const was = st.health;
    applyEffects(st, k.fx);
    // ผลนี้ห้ามถึงตาย
    if (k.fx.health) st.health = Math.max(st.health, Math.min(was, 1));
    st.due.push({ kind: 'result', type: 'A', age: st.age, stage: stageOf(st.age), text: k.text, tag: fxTag(k.fx) });
  });
}
// catchUp = ปีที่ตัวอยู่ต่างโลก: ไม่ทอยเสี่ยง เพราะการ์ดผลเล่าเรื่องที่บ้าน
export function lifeTreeYear(st, catchUp = false) {
  craftYearEnd(st, st.content.craft, st.age, monthlyIncome(st));
  if (st.secretDue && st.age >= st.content.craft.min_age) {
    craftGift(st, st.content.craft, st.secretDue, st.age);
    delete st.secretDue;
  }
  const c = st.content.tree;
  if (!st.tree || !c) return;
  const light = Object.keys(st.tree.done).filter((id) => st.tree.done[id] < st.age);
  if (treeBurnYear(st, c.nodes, stageOf(st.age), st.age, c.burnout)) st.happiness = clamp(st.happiness - c.burnout.happy);
  const cur = st.tree.cur;
  const waiting = cur && (st.tree.yrs[cur] ?? 0) >= c.nodes[cur]?.years; // เซฟเก่าอาจทุ่มโหนดที่ถูกถอดแล้ว treeYearEnd ล้างให้
  const r = treeYearEnd(st, c.nodes, stageOf(st.age), st.age, c.pace);
  if (r) applyEffects(st, c.nodes[r.id].fx, c.year_scale);
  if (r && !waiting && !catchUp && c.nodes[r.id].risk) treeRiskYear(st, c.nodes[r.id].risk);
  if (r?.unlocked) treeNature(st, r.id);
  lifeTreeGoals(st);
  if (treeCtl.passive) for (const id of light) applyEffects(st, c.nodes[id].light, c.light_unit[c.nodes[id].size] * treeRustMul(st, id, st.age, c.rust));
  // keystone ที่ปลดแล้วเสียถาวรทุกปี (ใบ 05 · ข้อ 28) · ไม่ผ่านตัวควบคุม passive: ล้างไม่ได้ (ข้อ 60) ปิดไม่ได้
  for (const id of light) if (c.nodes[id].cost) applyEffects(st, c.nodes[id].cost, c.light_unit[c.nodes[id].size]);
  // ปีครบของโหนดใหญ่ = การ์ดด่านเข้าคิวต้นปีถัดไป (st.due) · ไม่ผ่านกองสุ่ม
  if (r?.gate) st.due.push({ kind: 'eraEvent', ev: treeGateEvent(c.nodes, r.id), age: st.age });
}

// นิสัยจากวัยเด็ก (B41): แต้มสะสมถึงอายุ nature_age แล้วล็อกตัวเดียวถาวร · เนื้อหาที่ไม่มีทะเบียนนิสัย = ไม่มีระบบนี้ ชีวิตเดินเหมือนเดิมทุกหลัก
// ทายาทรับแต้มนิสัยพ่อแม่ครั้งเดียวตอนเกิด (ft15 · heir.nature × heir_nature · แต้มเงียบ) ที่เหลือเหมือนคนทั่วไป
// ตัวที่ได้แต้มล่าสุดย้ายไปท้าย naturePts เสมอ แต้มเสมอกันจึงเลือกตัวท้าย (ตัวที่ได้แต้มล่าสุด)
const NATURE_NONE = 'ยังไม่รู้ว่าตัวเองเป็นคนแบบไหน';
// โหนดเด็กที่ผูกนิสัยปลดถึงอายุ nature_age: ป้อนแต้ม node_pts เข้ากองเดียวกับทุ่มเทเด็ก + จดนิสัยที่มีโหนดปลดไว้ (ใบ ft07 ข้อ 16 19 51) · นิสัยเด่นยังเป็นตัวแต้มสูงสุดตัวเดียว ตัวอื่นเปิดแค่ตัวเลือก
function treeNature(st, node) {
  const c = st.content.nature;
  if (!c?.natures || !c.node_pts || st.age > c.nature_age) return;
  const id = Object.keys(c.natures).find((k) => c.natures[k].nodes?.includes(node));
  if (!id) return;
  naturePoint(st, id, c.node_pts);
  const got = (st.natureNodes ??= []);
  if (!got.includes(id)) got.push(id);
}
function naturePoint(st, id, n) {
  const c = st.content.nature;
  if (!id || !n || !c?.natures?.[id] || st.age > c.nature_age) return;
  const pts = (st.naturePts ??= {});
  const v = (pts[id] ?? 0) + n;
  delete pts[id];
  pts[id] = v;
}
// นิสัยใช้เงินจากวัยเด็ก (ใบ 57): ฐานะบ้าน + ทิศของนิสัยเด่น ไม่ดึงเลขสุ่ม · คืน null = ปกติ
function spendHabit(st, natureId) {
  const h = st.content.spending?.habit;
  if (!h) return null;
  const cls = CLASSES.indexOf(st.cls);
  const score = (cls >= h.rich_from ? 1 : cls <= h.poor_to ? -1 : 0) + (h.nature[natureId] ?? 0);
  const ids = Object.keys(st.content.spending.levels);
  const level = score >= h.step_at ? ids.at(-1) : score <= -h.step_at ? ids[0] : null;
  return level && { level, text: h.text[level] };
}
// ปิดปีอายุ nature_age: การ์ดบอกนิสัยออกก่อนการ์ดเข้าช่วงวัยถัดไป · ไม่มีแต้ม (ตามน้ำ ไม่กดป้าย) = ไม่มีนิสัยเด่น
function natureLock(st) {
  const c = st.content.nature;
  if (!c?.natures || st.age !== c.nature_age) return;
  const pts = st.naturePts ?? {};
  let id = null;
  for (const [k, v] of Object.entries(pts)) if (v > 0 && (!id || v >= pts[id])) id = k;
  delete st.naturePts;
  if (id) st.nature = id;
  // นิสัยที่มีโหนดปลดแต่ไม่ใช่ตัวเด่น = ปลดตัวเลือกวัยโต ไม่ได้ผลคูณ
  const also = (st.natureNodes ?? []).filter((k) => k !== id);
  delete st.natureNodes;
  if (also.length) st.natureAlso = also;
  const habit = spendHabit(st, id);
  // ปกติไม่ตั้งค่า: ชีวิตที่ไม่เข้าเงื่อนไขจึงเท่าเดิมทุกบิต
  if (habit) st.spendLevel = habit.level;
  st.due.push({ kind: 'result', type: 'A', age: st.age, stage: stageOf(st.age), text: id ? `คุณโตมาเป็นคน${c.natures[id].name}${habit ? ` ${habit.text}` : ''}` : NATURE_NONE, nature: id, tag: 'nature', ...resultSlot(st, 'nature') });
}
// ตัวคูณนิสัยของการ์ดใบนี้: ค่าตรงนิสัย (เงินนับเฉพาะการ์ดหมวดใน cards) + การ์ดขึ้นเงินเดือนเมื่ออาชีพตรงสาย · ไม่มีนิสัย = null คูณ 1 ทุกค่า
function natureBoost(st, ev) {
  const n = st.nature && st.content.nature?.natures?.[st.nature];
  if (!n) return null;
  const stat = n.stat && (n.stat !== 'money' || !n.cards || n.cards.includes(ev.category)) ? n.stat : null;
  const job = !!n.jobs?.includes(st.occupation) && isWorking(st);
  if (!stat && !job) return null;
  return { stat, job, mul: st.content.nature.nature_mul, text: `เพราะคุณเป็นคน${n.name} ผลดีเมื่อกี้เลยมากขึ้นอีกนิด` };
}
// ประตูเข้าสาย (ใบ 04 → ใบ 10): id = โหนดประตูใน tree.yaml gates · เปิดเมื่อปลดโหนดนั้น · ทายาทในตระกูลรับประตูที่รุ่นก่อนเปิดไว้
// · การ์ดชวน (ธง gate:<โหนด>) เปิดให้ได้โดยไม่ต้องปลด เช่น นักธุรกิจถูกชวนลงการเมือง
// · เซฟเก่าที่เก็บชื่อโฟกัส แปลงเป็นรหัสโหนดใน lifeGatesMigrate ตอนโหลด (ใบ 15)
export const GATE_FLAG = 'gate:';
export const lifeGateOpen = (st, id) => {
  if (st.tree?.done?.[id] !== undefined) return true;
  return !!st.gates?.includes(id) || !!st.flags[GATE_FLAG + id];
};
export const lifeGatesOpen = (st) => (st.content.tree?.gates ?? []).filter((id) => lifeGateOpen(st, id));
// การ์ดชวนลงสมัครตอนยังไม่มีตำแหน่ง = ประตูสายการเมือง (โหนดเสียงของชุมชน)
export const OFFICE_GATE = 'r5';
const gateShut = (st, c) => !!c.gate && ![c.gate].flat().some((id) => lifeGateOpen(st, id));
const GATE_LOCK = 'ยังไม่เคยทุ่มเทกับทางนี้';
// ซ่อนจากเพศอื่น ไม่ใช่แค่ล็อก เพราะผู้เล่นทำให้เปิดไม่ได้ · เลขลำดับตัวเลือกยังคงเดิม
const sexShut = (st, c) => !!c.only_sex && !c.only_sex.includes(st.sex);
const SEX_LOCK = 'ไม่ใช่ทางของคุณ';
// ของใช้ครั้งเดียว (world-overlap 37): ปุ่มมีเฉพาะตอนของอยู่ในเป้ ซ่อนแบบเดียวกับ only_sex
const itemShut = (st, c) => !!c.use_item && !st.items?.bag.includes(c.use_item);
const ITEM_LOCK = 'ไม่มีของชิ้นนี้';
export function lifeFocusMul(st, e) {
  const T = st.tree && st.content.tree;
  if (!T) return 1;
  return Math.max(treeCardMul(st, T.nodes, T.card_mul, e.category), treeMeetMul(st, T.nodes, T.meet_mul, e.id));
}

// ไล่ทั้งกองเหตุการณ์ทุกปีกินเวลา harness ราวหนึ่งในห้า — จัดกลุ่มครั้งเดียวต่อชุดเนื้อหา (ผูกกับตัวอาเรย์ แทนทั้งอาเรย์ = กลุ่มใหม่)
// ในกลุ่มเรียงตามลำดับในเนื้อหา ใบที่ค้นเจอและลำดับสุ่มจึงเหมือนไล่ทั้งกองทุกหลัก
const lifeEventCache = new WeakMap();
function lifeEventIndex(events) {
  let ix = lifeEventCache.get(events);
  if (ix) return ix;
  ix = { byAge: new Map(), pos: new Map(), pool: new Map() };
  const add = (m, k, v) => (m.get(k) ?? m.set(k, []).get(k)).push(v);
  events.forEach((e, i) => {
    if (!ix.pos.has(e.id)) ix.pos.set(e.id, i);
    if (e.age !== undefined) add(ix.byAge, e.age, i);
    if (e.weight && e.age === undefined && !e.era) add(ix.pool, e.stage, e);
  });
  lifeEventCache.set(events, ix);
  return ix;
}

// นัดที่จดชื่อศิษย์ไว้ (tld 451): คนนั้นไม่อยู่แล้ว = นัดนั้นเงียบ ไม่ให้คนอื่นมาแทน (tld 983) · นัดไม่มีชื่อผ่านเสมอ · นัดรอได้ (ใบ 145) สลับเป็นการ์ดปิดสายเองใน waitDefer
const whoHere = (st, x) => x.wait || x.who === undefined || st.kin.some((m) => m.id === x.who && m.alive && !m.left);
const nomOk = (st, e) => {
  const noms = st.scheduled.filter((x) => x.event === e.id && x.age === st.age);
  return !noms.length || noms.some((x) => whoHere(st, x));
};
function forPupil(st, id) {
  const e = st.content.events[lifeEventIndex(st.content.events).pos.get(id)];
  return !!e?.when?.family?.some((f) => f.role === 'disciple');
}

// เหตุการณ์ที่ถึงกำหนดอายุนี้: หลักไมล์ของอายุนี้ + ใบที่นัดไว้ปีนี้ เรียงตามลำดับในเนื้อหา
function dueAt(st) {
  const events = st.content.events;
  const ix = lifeEventIndex(events);
  const at = [...(ix.byAge.get(st.age) ?? [])];
  for (const x of st.scheduled) if (x.age === st.age && ix.pos.has(x.event)) at.push(ix.pos.get(x.event));
  return [...new Set(at)].sort((a, b) => a - b).map((i) => events[i]);
}

// กติกาจั่ว (xian-16 ค · doom-18): cooldown = ระยะห่างขั้นต่ำของใบที่ออกซ้ำได้ ทับ gap ที่สั้นกว่า · nextCap = เรื่องต่อที่เปิดสายใหม่ได้ต่อช่วงวัย
// ไม่ให้ชีวิตเดียวถูกเรื่องต่อกินจนการ์ดสุ่มไม่มีที่ลง · ใบซ้ำที่เพดานดันขึ้นมาแทนจึงต้องมีคูลดาวน์คู่กัน
// เพดานต่อช่วงวัย ไม่ใช่ต่อชีวิต — เพดานต่อชีวิตถูกช่วงต้นใช้หมด เรื่องต่อช่วงแก่/แต่งงานใหม่หายไปครึ่งถึงสี่ในห้า
// 2 สายต่อช่วงวัย: ตัดเฉพาะช่วงที่แน่นเกิน (ไม่มีเพดาน บางช่วงมี 5–7 สาย) · การ์ดช่วงแก่/แต่งงานใหม่ยังออกเท่าเดิม
// export ให้ harness ตั้งเป็น { cooldown: 0, nextCap: Infinity } = ปิดกติกา ได้ชีวิตเท่าก่อนมีกติกาทุกไบต์ (ตัวควบคุม)
export const DRAW_RULES = { cooldown: 3, nextCap: 2 };
const canRepeat = (st, e) => e.repeat && st.fired[e.id].n < e.repeat.max && st.age - st.fired[e.id].age >= Math.max(e.repeat.gap, DRAW_RULES.cooldown);

// ตัวคูณโอกาส (ใบ 07) ใช้ทั้งโอกาสเกิดของเหตุการณ์และน้ำหนักผลสุ่มแต่ละทาง: ค่าสถานะขั้นบันได · กรรมตามทิศบัญชีสุทธิ · ธงที่ถืออยู่
// ชื่อเสียงตระกูลยังไม่มีระบบ คูณ 1
export function poolMultiplier(st, m, drop) {
  if (!m) return 1;
  // เพศมีผลต่อโอกาสการ์ด (B109 · เจ้าของเคาะ) — เพศกำเนิด ชาย/หญิง · when.sex มีอยู่แล้ว
  let x = (m.class ? (m.class[classNow(st)] ?? 1) : 1) * (m.sex?.[st.sex] ?? 1);
  for (const [k, v] of Object.entries(m.stats ?? {})) if (drop !== `stat:${k}`) x *= statMul(v, st[k]);
  if (m.karma && drop !== 'karma') x *= m.karma ** Math.sign(netLedger(st.ledger));
  // ขอพร: เอียงตามบัญชีแบบต่อเนื่อง บุญน้อยเอียงน้อย บาปหนักกลับทิศ
  if (m.wish && drop !== 'karma') x *= m.wish ** ledgerLevel(st.ledger);
  if (m.family_fame) x *= m.family_fame ** (st.fame ?? 0);
  if (m.overlap_stage !== undefined) x *= m.overlap_stage ** overlapStageOf(st);
  for (const [f, v] of Object.entries(m.flags ?? {})) if (st.flags[f] && drop !== `flag:${f}`) x *= v;
  for (const [f, v] of Object.entries(m.parent_flags ?? {})) if (st.parentFlags?.[f]) x *= v;
  for (const [f, v] of Object.entries(m.home_flags ?? {})) if (st.homeFlags?.[f]) x *= v;
  if (m.occupation && st.workFrom !== null) x *= m.occupation[st.occupation] ?? 1;
  if (m.rank) x *= m.rank ** rankLevel(st);
  // เกตแรงตามขั้นนักล่าเท่านั้น (world-overlap 41) — rankLevel บวกตำแหน่งการเมืองด้วย จึงใช้ไม่ได้
  if (m.hunter_rank && st.ladder?.id === 'hunter') x *= m.hunter_rank ** st.ladder.rank;
  if (m.spend) x *= m.spend[st.spendLevel ?? 'normal'] ?? 1;
  // ตัวคูณเงิน {min, max, v}: อัตราส่วนอยู่ในช่วง = คูณ v · คำนวณเฉพาะการ์ดที่ใช้ เพราะกองสุ่มเรียกทุกใบทุกปี
  if (MONEY_KEYS.some((k) => m[k])) {
    const r = moneyRatios(st);
    for (const k of MONEY_KEYS) if (m[k] && inBound(r[k], m[k])) x *= m[k].v;
  }
  return x;
}

const inYears = (e, year) => !e.years || (year >= e.years[0] && year <= e.years[1]);
const inRange = (v, r) => !r || (v >= r[0] && v <= r[1]);
// การ์ดช่วงป่วยก่อนตาย (B110): ผ่านเมื่อตรวจเจอโรคเรื้อรังแล้ว · causes = กลุ่มโรค · left = ปีที่เหลือก่อนถึงนัด (0 = ปีสุดท้าย)
export const illnessOk = (st, w) => !!st.terminal?.told && (!w.causes || w.causes.includes(st.terminal.cause)) && inRange(st.terminal.age - st.age, w.left);
// การ์ดตรวจสุขภาพจากประวัติครอบครัว (B110 ชิ้น 2): พ่อ/แม่จากไปด้วยโรคที่ถ่ายทอดได้แล้ว · causes = โรคไหนบ้าง (ไม่ใส่ = โรคใดก็ได้)
export const heredityOk = (st, w) => (st.heredity ?? []).some((k) => !w.causes || w.causes.includes(k));
const inBound = (v, b) => !b || ((b.min === undefined || v >= b.min) && (b.max === undefined || v <= b.max));
const flagsOk = (st, f) => (f.has ?? []).every((k) => st.flags[k]) && !(f.not ?? []).some((k) => st.flags[k]);
// เซฟก่อนมีช่องนี้ไม่มี parentFlags — อ่านแบบ ?. ให้เท่ากับไม่มีธงพ่อแม่
const parentFlagsOk = (st, f) => (f.has ?? []).every((k) => st.parentFlags?.[k]) && !(f.not ?? []).some((k) => st.parentFlags?.[k]);
// ธงบ้านเกิด (ใบ 105) — เซฟก่อนมีช่องนี้ไม่มี homeFlags อ่านแบบ ?. ให้เท่ากับไม่มีธง
const homeFlagsOk = (st, f) => (f.has ?? []).every((k) => st.homeFlags?.[k]) && !(f.not ?? []).some((k) => st.homeFlags?.[k]);
// ป้ายบนการ์ด: ธงบ้านเกิดที่ทำให้ใบนี้ออก (when.home_flags.has เท่านั้น เหมือนป้ายธงพ่อแม่)
const homeFrom = (st, ev) => {
  const x = (ev.when?.home_flags?.has ?? []).filter((f) => st.homeFlags?.[f]);
  return x.length ? { homeFrom: x } : {};
};
// ป้ายบนการ์ด: ธงพ่อแม่ที่ทำให้ใบนี้ออก (when.parent_flags.has เท่านั้น — ตัวคูณแค่เอียงโอกาส ไม่ได้เล่า)
const parentFrom = (st, ev) => {
  const x = (ev.when?.parent_flags?.has ?? []).filter((f) => st.parentFlags?.[f]).map((f) => ({ flag: f, tier: st.parentFlags[f] }));
  return x.length ? { parentFrom: x } : {};
};
// ครอบครัวมีแค่พ่อแม่ (ด่าน family-system กั้นบทบาทอื่นไว้) · เงื่อนไขผ่านเมื่อพ่อหรือแม่คนใดคนหนึ่งตรง
// เงื่อนไขเกิดแบบประกาศทุกฟิลด์ (ใบ 07)
export function whenOk(st, when) {
  if (!when) return true;
  if (when.family && !when.family.every((f) => familyOk(st, f))) return false;
  if (when.loss && !lossOk(st, when.loss)) return false;
  if (when.illness && !illnessOk(st, when.illness)) return false;
  if (when.kin_illness && !kinIllOk(st, when.kin_illness)) return false;
  if (when.child_far && !childFarOk(st, when.child_far)) return false;
  if (when.child_not_mine && !childNotMineOk(st, when.child_not_mine)) return false;
  if (when.ex_spouse && !exSpouseOk(st, when.ex_spouse)) return false;
  if (when.love_free && !loveFreeOk(st)) return false;
  if (when.divorced && !divorcedOk(st, when.divorced)) return false;
  if (when.filial && !filialOk(st, when.filial)) return false;
  if (when.spouse && !spouseOk(st, when.spouse)) return false;
  if (when.heredity && !heredityOk(st, when.heredity)) return false;
  if (!inRange(st.age, when.age) || !inRange(st.birthYear + st.age, when.year)) return false;
  if (when.class && !when.class.includes(classNow(st))) return false;
  if (when.region && !when.region.includes(st.region)) return false;
  if (when.province && !when.province.includes(st.province)) return false;
  if (when.religion && !when.religion.includes(st.religion)) return false;
  if (when.sex && !when.sex.includes(st.sex)) return false;
  if (when.identity && !when.identity.includes(identityOf(st))) return false;
  // speech = เพศที่ตัวละครใช้พูด (หญิงข้ามเพศ = หญิง) ต่างจาก sex ที่เป็นเพศกำเนิด
  if (when.speech && !when.speech.includes(speechSex(st))) return false;
  if (when.overlap_stage && !inRange(overlapStageOf(st), when.overlap_stage)) return false;
  // ผีญาติ: ขั้นซ้อนทับ ≥ 1 ถึงจะมีผีญาติ · สีหน้าของคนที่ถูกเลือกต้องตรงกับที่การ์ดขอ (haunt | warn)
  if (when.kin_ghost && !(overlapStageOf(st) >= 1 && when.kin_ghost.includes(pickKinGhost(st)?.mood))) return false;
  if (when.ancestor && !ancestorOf(st)) return false;
  // false = ต้องไม่ถือตำแหน่ง (ใบ 490) · คู่กับ not.party ได้ความหมาย "ถือตำแหน่ง หรือ สังกัดพรรคนี้ = ไม่ออก"
  if (when.in_office !== undefined && !!st.office !== when.in_office) return false;
  if (when.office_rank && !(st.office && inBound(st.office.rank, when.office_rank))) return false;
  // จำนวนครั้งที่ปฏิเสธสินบน/ไม่โกงงบตั้งแต่โกงครั้งล่าสุด (ใบ 41) · ไม่มีช่อง = 0
  if (when.upright && !inBound(st.upright ?? 0, when.upright)) return false;
  // สังกัดพรรคใดพรรคหนึ่งในรายการ (ใบ 490) · ไม่มี st.party = ไม่สังกัดพรรคใด · "ไม่ได้สังกัด" เขียนผ่าน not
  if (when.party && !when.party.includes(st.party?.id)) return false;
  // ทายาทปุ่มสายเลือด (B76) อ่านทางของแถวผังล่าสุด — ไม่เพิ่มช่อง state ใหม่ ชีวิตทางอื่นจึงเท่าเดิมทุกไบต์
  if (when.blood_heir && st.lineage?.at(-1)?.path !== 'blood') return false;
  for (const [k, b] of Object.entries(when.stats ?? {})) if (!inBound(st[k], b)) return false;
  // อาชีพนับเมื่อมีงานของตัวเองแล้ว — อาชีพครอบครัวก่อนทำงานไม่ทำให้การ์ดที่ทำงานออก
  if (when.occupation && !(st.workFrom !== null && when.occupation.includes(st.occupation))) return false;
  // ทำงานอยู่ปีนี้ (ใบ 381) — ต่างจาก occupation ที่นับตั้งแต่ได้งานแรกแม้เกษียณ/ออกแล้ว
  if (when.working !== undefined && isWorking(st) !== when.working) return false;
  // ยกเว้นทั้งก้อน (ใบ 381): ไม่ออกเมื่อเงื่อนไขย่อยผ่านครบทุกข้อ · กันกลุ่มที่ต้องหลายคีย์ร่วมกัน เช่น ลูกจ้างประกันสังคม = อาชีพ + ladder + ไม่ใช่กิจการตัวเอง
  if (when.not && whenOk(st, when.not)) return false;
  if (when.school && !when.school.includes(schoolOf(st))) return false;
  // วุฒิยังไม่ตั้ง (null) นับเป็นขั้นต่ำสุด ไม่ให้หลุดจากกองที่ใบเรียนต่อเปิดให้คนวุฒิต่ำ
  if (when.edu && !when.edu.includes(st.edu ?? EDU[0])) return false;
  if (when.ladder && !when.ladder.includes(st.ladder?.id ?? 'none')) return false;
  if (MONEY_KEYS.some((k) => when[k])) {
    const r = moneyRatios(st);
    if (MONEY_KEYS.some((k) => when[k] && !inBound(r[k], when[k]))) return false;
  }
  // ยังค้างหนี้ชนิดใดชนิดหนึ่งในรายการ (ใบ 61) — การ์ดที่นัดไว้ตอนกู้ต้องไม่ออกถ้าหนี้หมดไปก่อน เช่น ล้มละลาย
  if (when.owes && !st.debts.some((d) => when.owes.includes(d.kind) && d.balance > 0)) return false;
  if (when.parent_flags && !parentFlagsOk(st, when.parent_flags)) return false;
  if (when.home_flags && !homeFlagsOk(st, when.home_flags)) return false;
  if (when.dark_gate && !darkGateOk(st)) return false;
  if (when.past_life && !pastLifeOk(st, when.past_life)) return false;
  if (when.cond && !when.cond.every((id) => condActive(st, id))) return false;
  if (when.tree && !when.tree.every((id) => st.tree?.done?.[id] !== undefined)) return false;
  // ขั้นแขนง (ใบ 69): ทุกแขนงที่ระบุต้องถึงขั้นขั้นต่ำ
  if (when.tree_tier && !Object.entries(when.tree_tier).every(([b, min]) => treeTier(st, st.content.tree?.nodes ?? {}, b) >= min)) return false;
  // มีวิชาถึงขั้นที่ส่งต่อได้ (tld 783)
  if (when.secret_skill && !(st.content.craft && craftSecret(st, st.content.craft, st.age))) return false;
  if (when.teacher && !craftTeacherIs(st, when.teacher)) return false;
  if (when.craft && !(st.content.craft && craftIn(st, st.content.craft, when.craft, st.age))) return false;
  if (when.craft_exam && !(st.content.craft && craftExam(st, st.content.craft, st.age) === when.craft_exam)) return false;
  return !when.flags || flagsOk(st, when.flags);
}

// ประตูทางมืด (B99a): ข้อเสนอผิดกฎหมายถึงคนที่เคยเลือกทางบาปเองชาตินี้ถึงเกณฑ์ ไม่ดูฐานะเงิน — คนมือสะอาดไม่ถูกชวน
// นับจากตัวเลือกที่กดจริงใน st.log ไม่อ่านบัญชีบุญบาปซ่อน · log เริ่มใหม่ทุกชาติ บาปชาติก่อนจึงไม่นับ
export const DARK_GATE = { picks: 2 };
export function sinPicks(st) {
  const ix = lifeEventIndex(st.content.events);
  let n = 0;
  for (const l of st.log) {
    const i = ix.pos.get(l.id);
    const c = i === undefined ? null : st.content.events[i].choices?.[l.choice];
    if (c?.merit?.some((t) => SIN_CATS.includes(meritId(t.cat)))) n++;
  }
  return n;
}
export const darkGateOk = (st) => sinPicks(st) >= DARK_GATE.picks;

// ธงจากเนื้อหา (ตัวเลือก · ผลลัพธ์ · การ์ดที่แกนสร้าง · เสี่ยงของโฟกัส) ติดผ่านจุดนี้จุดเดียว — ผลที่ต้องเกิดตอนธงติดจึงดักได้ที่เดียว
// ธงจากบัญชีบุญบาป (recordMerit) ไม่ผ่านที่นี่: ไม่จดอายุที่ได้มาตั้งแต่เดิม
// คืนการ์ดที่ต้องบอกผู้เล่นตอนธงติด — ผู้เรียกวางต่อท้ายการ์ดผล
function raiseFlag(st, f) {
  // ถูกจับครั้งแรกเท่านั้นที่ยึดและปลด — ต้องเช็กก่อนตั้งธง · ผลลัพธ์ใส่เงินก่อนติดธง เงินก้อนที่ได้พร้อมถูกจับจึงถูกยึดด้วย
  const caught = f === 'caught_fraud' && !st.flags[f];
  if (caught) greySeize(st, GREY.seize);
  st.flags[f] = true;
  st.flagAge[f] ??= st.age;
  return caught ? oustFraud(st) : [];
}

// การ์ดเลือกตั้ง/งบ/พรรคที่แกนสร้าง (officeCard · budgetCard · partyCardDue)
export const isOfficeCard = (ev) => /^office_(budget_|pick_|found_|good_|poach_|join_|retire_)?\d+$/.test(ev?.id ?? '');

// คนโกงที่ถูกจับพ้นตำแหน่งทันที · การ์ดเลือกตั้ง/งบที่รออยู่ทิ้งทั้งคนมีและไม่มีตำแหน่ง ไม่งั้นตอบแล้วได้ตำแหน่ง
// การ์ดที่ถอดตำแหน่งในผลของตัวเอง (ใบแดง · งบ) ลงผลก่อนติดธง จึงไม่ได้บรรทัดซ้ำ
export function oustFraud(st) {
  // inOffice = การ์ดผลที่บอกว่ายังอยู่ในตำแหน่ง (ยุบพรรค · ชุมชนขึ้นขั้น) พ้นแล้วข้อความผิด
  const keep = (c) => !isOfficeCard(c.ev) && !c.inOffice;
  st.due = st.due.filter(keep);
  st.queue = st.queue.filter(keep);
  // ชีวิตที่จบแล้วคงตำแหน่งไว้ตามที่ตายไป — ชาติหน้าอ่านต่อ
  if (!st.office || st.dead) return [];
  const text = `เรื่องโกงเปิดออกมา ต้องพ้นตำแหน่ง${officeName(st)}ทันที งานนี้ไม่มีใครจัดเลี้ยงส่ง`;
  setOffice(st, -1);
  return [{ kind: 'result', type: 'A', age: st.age, stage: stageOf(st.age), text, tag: 'retire' }];
}

// ข้อห้ามตระกูล (dynasty-3): ระยะ 1–2 รุ่นบ้านยังรู้ต้นเหตุ · ถึง forget หายจากบ้าน
export const TABOO = { know: 2, forget: 5 };

// ต้นเหตุข้อห้ามที่ไม่มีธงจากเนื้อหา (ค้ำแล้วโดนตามหนี้) — แกนตั้งธงตอนตอบการ์ดในรายชื่อของทะเบียน
function markTaboo(st, ev) {
  for (const t of Object.values(st.content.taboo ?? {})) if (t.mark?.cards.includes(ev.id)) raiseFlag(st, t.mark.flag);
}

// ป้ายบุญบาปเข้าบัญชีซ่อน · ธง · นัดเหตุการณ์ต่อเนื่อง (ใบ 07) — นัดสุ่มปีจาก rng ของโลก เพราะเป็นผลของการเลือก
function applyChoice(st, ev, c, text) {
  // คำบนเดียวกันมีหลายการ์ดนัด (ครั้งที่ 1 · ครั้งที่ 2) — ใช้ธงคำบนที่การ์ดปิดเป็นตัวระบุ ไม่ใช่ id การ์ด
  const vow = (c.clears_flags ?? []).find((f) => f.startsWith('vow_open:')) ?? ev.id;
  noteDeed(st, text, () => {
    for (const f of recordMerit(st.ledger, c.merit, vow)) st.flags[f] = true;
  });
  const told = (c.sets_flags ?? []).flatMap((f) => raiseFlag(st, f));
  for (const f of c.clears_flags ?? []) delete st.flags[f];
  // true = ปฏิเสธสินบน/ไม่โกงงบ นับเพิ่ม · false = โกง ล้างตัวนับ · ไม่ใส่ = ไม่เกี่ยว (ใบ 41 · decisions 1309)
  if (c.upright === true) st.upright = (st.upright ?? 0) + 1;
  else if (c.upright === false) delete st.upright;
  if (c.craft) craftTeacherOp(st, c.craft);
  applyFamily(st, c, ev.category === 'family' && c.effects?.relations > 0 ? c.effects.relations : 0);
  // นัดที่เกิดตอนรับศิษย์เป็นเรื่องของคนนั้น (tld 451) — คนเดียวไม่มีใครให้เรียกผิด จึงเริ่มจดเมื่อรับคนที่สอง พร้อมเติมชื่อให้นัดที่ค้างของคนแรก
  // นัดไม่มีชื่อทั้งที่มีศิษย์หลายคน = เซฟก่อนมีช่องนี้ ไม่รู้ว่าของใคร
  const pupils = c.family?.some((o) => o.add === 'disciple') ? st.kin.filter((m) => m.role === 'disciple') : [];
  const who = pupils.length > 1 ? pupils.at(-1).id : undefined;
  if (pupils.length === 2) for (const x of st.scheduled) if (!x.wait && x.who === undefined && forPupil(st, x.event)) x.who = pupils[0].id;
  for (const s of c.schedules ?? []) {
    const age = st.age + st.rng.int(s.after_years[0], s.after_years[1]);
    // ผลย้อนมีโอกาส (gameslash-2): ไม่ใส่ chance หรือ chance 1 = ไม่สุ่มเพิ่ม เลขสุ่มของชีวิตเดิมไม่ขยับ
    // ไม่ผ่าน = ไม่นัด แต่จดใน echoes ช่องเดียวกับคู่เหตุและผล (missed) — หน้าจบ/สมุดเล่าได้ว่ารอดผลย้อนมา
    const chance = s.chance;
    if (chance < 1 && st.rng.next() >= chance) {
      const target = st.content.events.find((e) => e.id === s.event);
      (st.echoes ??= []).push({ from: st.age, age, pick: text, title: target?.title ? fill(target.title, st) : null, missed: true });
    } else {
      // คนในนัดจดเป็น id · นัดรอได้ = คนที่การ์ดใบนี้พูดถึง (บทนั้นยังไม่มีใคร = ไม่ผูกคน) · นัดธรรมดา = ศิษย์ที่เพิ่งรับ (tld 451) ห้ามลงนัดรอได้ เพราะไม่มี closed ให้สลับตอนคนตาย
      const bound = s.wait ? s.who && focusOf(st, s.who)?.id : who;
      st.scheduled.push({ event: s.event, age, from: st.age, pick: text, ...(s.wait && { wait: true }), ...(bound !== undefined && bound !== null && { who: bound, ...(s.wait && { closed: s.closed }) }), ...(s.heir && { heir: s.heir }) });
    }
  }
  // ปิดสายเรื่องรายคน: หน้าจบบอกว่าจบแล้ว · กองสุ่มเลิกหยิบตอนใหม่ของสายนี้
  if (c.arc_end && ev.arc) st.arcs[ev.arc].end = true;
  return told;
}

// แรงที่เราดูแลพ่อแม่ (B167): บุญดูแลพ่อแม่บวก บาปทำร้ายผู้ใหญ่ลบ ตามระดับของป้าย — ป้ายหมวดอื่นบนตัวเลือกเดียวกันไม่นับ
const FILIAL_CATS = { care_parents: 1, abuse_elders: -1 };
const filialScore = (tags = []) => tags.reduce((s, t) => s + (FILIAL_CATS[meritId(t.cat)] ?? 0) * (MERIT_LEVELS[t.level] ?? 0), 0);

// รายการบุญบาปตามอายุ (B26) — วัดจากบัญชีที่ขยับจริง ไม่ใช่ป้ายบนตัวเลือก: คำบนที่ผิดซ้ำไม่ทบ จึงไม่ควรขึ้นซ้ำ
// ผลสุ่มของตัวเลือกเดียวกันรวมเข้ารายการเดิม ผู้เล่นทำเรื่องเดียว · อยู่ใน st ไม่ออกไปกับการ์ด หน้าจออ่านตอนวาดการ์ดปรโลก
export function noteDeed(st, text, record, age = st.age) {
  const m0 = st.ledger.merit, s0 = st.ledger.sin;
  record();
  for (const [bad, w] of [[false, st.ledger.merit - m0], [true, st.ledger.sin - s0]]) {
    if (!(w > 0)) continue;
    const last = st.deeds.at(-1);
    if (last && last.age === age && last.text === text && last.bad === bad) last.weight += w;
    else st.deeds.push({ age, text, bad, weight: w });
  }
}

// ผลชี้เรื่องต่อ: การ์ดเลือกของเหตุการณ์นั้นตามหลังการ์ดผลทันที อายุเดียวกัน · เงื่อนไขปี/when ไม่ผ่าน = จบที่การ์ดผล
function followNext(st, ev, next, after) {
  const follow = next && st.content.events.find((e) => e.id === next);
  // นับสายเฉพาะตอนมีเพดาน — ปิดกติกาแล้ว state ต้องไม่มีช่องเพิ่ม ไม่งั้นตัวควบคุมเทียบฐานไม่ได้
  const capped = DRAW_RULES.nextCap !== Infinity;
  const start = capped && !st.inStory?.[ev.id] && follow?.run === undefined;
  const stage = stageOf(st.age);
  if (follow && inYears(follow, st.birthYear + st.age) && whenOk(st, follow.when) && beliefOk(st, follow) && awayOk(st, follow) && arcNextOk(st, ev, follow) && !(start && (st.stories?.[stage] ?? 0) >= DRAW_RULES.nextCap)) {
    if (start) (st.stories ??= {})[stage] = (st.stories[stage] ?? 0) + 1;
    if (capped) (st.inStory ??= {})[follow.id] = true;
    st.done[follow.id] = true;
    st.fired[follow.id] = { n: (st.fired[follow.id]?.n ?? 0) + 1, age: st.age };
    beliefFired(st, follow);
    if (!quotaFree(st, follow)) takeYearQuota(st);
    // มีเรื่องต่อ = การ์ดผลไม่มีชุด (330) · ทั้งทาง o.next และ c.next ผ่านจุดนี้
    for (const x of after) delete x.rc;
    after.push({ kind: 'eraEvent', ev: follow, age: st.age });
  }
}

// loan = ชนิดหนี้จาก card.loans[idx] (กู้มาจ่าย) · ไม่ส่ง = เลือกแบบเดิม บอทและเซฟเก่าเดินเหมือนเดิมทุกก้าว
export function choose(st, idx, loan) {
  if (st.court) return chooseCourt(st, idx);
  if (st.trip) return chooseIsekai(st.trip, idx, st.content);
  if (st.cadet?.cur) return chooseCadet(st, idx);
  const ev = st.pending;
  if (ev?.alloc) {
    const opt = ev.alloc[idx];
    if (!opt) throw new Error('ตัวเลือกไม่ถูกต้อง');
    st.pending = null;
    if (opt.alloc) st.alloc = opt.alloc;
    if (ev.spend) applySpend(st, ev.spend);
    st.lastAllocYear = st.birthYear + st.age;
    st.log.push({ id: 'alloc', age: st.age, choice: idx, text: opt.label });
    return;
  }
  if (ev?.search) {
    const c = ev.choices[idx];
    if (!c) throw new Error('ตัวเลือกไม่ถูกต้อง');
    st.pending = null;
    st.log.push({ id: GONE_SEARCH.id, age: st.age, choice: idx, text: c.text });
    st.queue.push({ kind: 'result', type: 'B', age: st.age, stage: stageOf(st.age), text: c.reply, tag: 'search' });
    return;
  }
  if (ev?.warn) {
    if (!ev.choices[idx]) throw new Error('ตัวเลือกไม่ถูกต้อง');
    if (ev.choices[idx] === WARN.doctor) {
      if (doctorShort(st) > 0) throw new Error('เงินไม่พอ');
      st.money -= doctorFee(st);
      st.health = clamp(st.health + WARN.doctorHeal);
    }
    st.pending = null;
    st.log.push({ id: 'warn', age: st.age, choice: idx, text: ev.choices[idx] });
    return;
  }
  // ภาพสุดท้าย (B168) ขึ้นแค่มรณบัตร — ไม่ลง log ชีวิตจบแล้ว ไม่มีอะไรอ่านต่อ
  if (ev?.memory) {
    if (!ev.choices[idx]) throw new Error('ตัวเลือกไม่ถูกต้อง');
    st.pending = null;
    st.lastImage = ev.choices[idx];
    return;
  }
  // ปุ่มสุดท้าย = ผ่าน · ไม่ดึงเลขสุ่ม
  if (ev?.upgrade) {
    const s = st.skills[idx];
    if (!s && idx !== st.skills.length) throw new Error('ตัวเลือกไม่ถูกต้อง');
    if (s && s.lv >= SKILL.top) throw new Error('ตัวเลือกนี้ล็อกอยู่');
    st.pending = null;
    if (s) st.skills = st.skills.map((x) => (x === s ? { ...x, lv: skillUp(x.lv, x.cap) } : x));
    st.log.push({ id: 'upgrade', age: st.age, choice: idx, text: ev.choices[idx] });
    return;
  }
  if (ev?.entry) {
    if (!ev.choices[idx]) throw new Error('ตัวเลือกไม่ถูกต้อง');
    st.pending = null;
    // ปฏิเสธ = ไม่แตะอะไรเลย · เสี่ยงแล้วไม่โดน = การ์ดบอกผล 1 ใบ ไม่แตะค่า/เลขสุ่ม · ได้ไป = จบชีวิตตรงนี้ แล้วปรโลกส่งข้ามโลก (ธง isekai_call) · ตาย = งานศพตามปกติ · หายตัว = ใบคนที่บ้านตามหาแทน (B137)
    // ทางที่ได้กลับ (B68m) = ไปต่างโลกทั้งตัวกลางชีวิต ไม่ตั้งธง · บัญชีบุญบาปส่งตัวเดียวกันเข้าไป
    const n = st.trips?.length ?? 0;
    const risky = idx === ENTRY.risk && !!ev.risk;
    const go = (idx !== ENTRY.risk || risky) && entryGoes(st.seed, st.age, idx);
    const trip = go && tripRoll(st.seed, ev.entry, n);
    if (trip) {
      if (overlapLeftIsekai(st)) overlapStep(st);
      st.log.push({ id: `isekai_${ev.entry}`, age: st.age, choice: idx, text: ev.choices[idx].text });
      st.trip = startIsekai({
        seed: (st.seed ^ TRIP.salt ^ Math.imul(n + 1, 0x9e3779b1)) >>> 0, past: st.name, ledger: st.ledger,
        lore: isekaiWorldLore([...(st.lineage ?? []), { trips: st.trips }]),
        legends: isekaiWorldLegends([...(st.lineage ?? []), { trips: st.trips }]),
        trip: { ...trip, age: st.age, wit: st.knowledge / TRIP.wit },
        // ค่าจริงของชีวิตนี้ตอนข้าม (B136) — ผลในต่างโลกสะท้อนกลับชุดนี้ แล้ว tripBack เขียนลง st
        real: realAt(st),
        hints: st.content.nearHints,
        carry: st.skills ?? [],
        items: st.items,
        overlapStage: overlapStageOf(st),
        kin: pickKinGhost(st),
        medic0: isekaiThaiMedic(st.flags),
      });
      return;
    }
    if (go) {
      st.flags.isekai_call = true;
      st.isekaiVia = ev.entry;
      st.log.push({ id: `isekai_${ev.entry}`, age: st.age, choice: idx, text: ev.choices[idx].text });
      st.dead = true;
      keepLossNews(st);
      if (!isGone(st)) queueFuneral(st);
    } else if (risky) {
      st.queue.push({ kind: 'result', type: 'B', age: st.age, stage: stageOf(st.age), text: ENTRY_EVENTS[ev.entry].missed, tag: 'isekai_miss' });
    }
    return;
  }
  if (!ev || !ev.choices[idx]) throw new Error('ตัวเลือกไม่ถูกต้อง');
  if (loan !== undefined) borrowFor(st, ev.choices[idx], loan);
  if (lockReason(st, ev.choices[idx])) throw new Error('ตัวเลือกนี้ล็อกอยู่');
  st.pending = null;
  if (ev.res) return chooseResult(st, ev.res, ev, idx, loan);
  // เติมข้อความก่อนผลลง — {เงิน} ต้องเป็นยอดตอนที่ผู้เล่นเห็นตัวเลือก
  const text = fill(ev.choices[idx].text, st);
  const c = ev.choices[idx];
  // จับคนก่อนผลลง ผลของใบอาจพาคนนั้นออกจากบ้าน
  const mem = memoryKeys(st, ev);
  markTaboo(st, ev);
  payReluctance(st, c);
  // ใช้แล้วหายก่อนผลลง ได้ชิ้นเดิมใหม่ได้ในชาติเดียวกัน (decisions 1078)
  if (c.use_item) st.items.bag.splice(st.items.bag.indexOf(c.use_item), 1);
  if (ev.id === FUNERAL.rite) {
    st.funeral = { id: c.id, text, cost: c.effects?.money ? -moneyValue(st, c.effects.money) : 0 };
    // คนมาส่งทำบุญอุทิศให้ — ลงบัญชีก่อนถึงปรโลก
    noteDeed(st, 'คนที่มาส่งทำบุญอุทิศให้ในงานศพ', () => addMerit(st.ledger, 'dana', Math.min(FUNERAL.guestMerit.cap, guestBase(st) / FUNERAL.guestMerit.ref)));
  }
  const pool = ev.weight && ev.age === undefined && !ev.era;
  const s = pool ? poolEffectScale(stageOf(st.age)) : 1;
  const ss = pool ? poolStatScale(stageOf(st.age)) : 1;
  // ใบในรอบเดียวกัน (ev.run) ที่สุขภาพหมดอยู่ก่อนกด = โรคที่ถึงคิวกลางรอบ ไม่ใช่ผลของใบนี้ — จำไว้ก่อนผลของตัวเลือกลง
  const ill = ev.run !== undefined && st.health <= 0;
  const nat = natureBoost(st, ev);
  const flagsBefore = { ...st.flags };
  let because = applyEffects(st, cardFx(ev, c.effects), s, ss, 1, nat);
  const gotC = c.effects?.loot && gainLoot(st, c.effects.loot);
  const ousted = applyChoice(st, ev, c, text);
  if (st.tree && st.content.tree) treeCard(st, st.content.tree.nodes, ev.category, st.age);
  if (ev.treeGate) {
    treeGateDone(st, st.content.tree.nodes, stageOf(st.age), ev.treeGate, idx, st.age);
    lifeTreeGoals(st);
  }
  naturePoint(st, c.nature, 1);
  if (c.filial) filialNote(st, c.filial, filialScore(c.merit));
  if (c.pact) signPact(st, c.pact);
  st.log.push({ id: ev.id, age: st.age, choice: idx, text, ...(loan !== undefined && { loan }), ...(mem.length && { mem }) });
  // ผลสุ่ม: จับทางด้วย rng ของโลก (เป็นผลของการเลือก) แล้วเล่าเป็นการ์ดผลลัพธ์ใบถัดไป
  // น้ำหนักแต่ละทางเอียงตาม multipliers ของทางนั้น — บัญชีอ่านหลังป้ายบุญบาปของตัวเลือกนี้ลงแล้ว (กรรมตามทันทันที)
  // การ์ดที่ตัวเลือกนี้ก่อ (ผล → เรื่องต่อ → หางาน) เข้าหัวคิวตามลำดับ ก่อนการ์ดอื่นของปีที่รออยู่
  // สายลี้ลับก่อการ์ดของตัวเองได้ (ผลหวยสายลี้ลับ) — มาก่อนผลสุ่มของตัวเลือก
  const after = beliefChoice(st, ev, c);
  // ตัวเลือกตรงไม่มีการ์ดผล — ของที่ได้เล่าเป็นการ์ดผลใบเดียว (lint ห้าม loot บนตัวเลือกที่มี outcomes)
  if (gotC) after.unshift({ kind: 'result', type: ev.type ?? 'A', age: st.age, stage: stageOf(st.age), text: gotC, tag: 'loot', evId: ev.id, ...resultSlot(st, 'loot', ev.id) });
  let doom, wound, doomHit = 0;
  let o = null;
  if (c.outcomes?.length) {
    o = weighted(st.rng, c.outcomes, outcomeWeights(st, ev, c));
    // วัดเหตุก่อนผลของทางนี้ลง — ต้องเป็นค่าเดียวกับที่ใช้จับทาง
    const why = whyText(st, pickWhy(whyPushes(st, ev, c, o)));
    doom = o.effects?.die;
    // ผลสั่งตายไม่ตายตรงแล้ว (ใบ 192): กดหลอดแบบเหตุเฉียบพลัน เกินหลอด = ตาย · ไม่เกิน = รอดเป็นแผล ใช้ stream สุ่มเดียวกับ deathRoll
    // สุ่มเฉพาะตอนผลนี้ออก — ตัวสุ่มของชีวิตที่ไม่เจอห้องบอสไม่ขยับ
    if (doom) {
      const hit = st.healthNatural * (HIT.lo + (HIT.hi - HIT.lo) * hitRng(st).next());
      if (hit < st.health) {
        doomHit = hit;
        doom = undefined;
      }
    }
    // ตัวเลือกที่มีทางตาย (ห้องบอส): ชีวิตหมดจากบาดแผลทางอื่นของตัวเลือกเดียวกันก็ตายในดันเจียน ไม่ใช่ด้วยโรค (การ์ดผลพกสาเหตุนี้ต่อไปด้วย)
    wound = c.outcomes.find((x) => x.effects?.die)?.effects.die;
    // ตายในการ์ด ญาติประคองไม่ได้ — ป้าย "หนักแค่ครึ่งเดียว" จะขัดกับมรณบัตรใบถัดไป
    const helper = !o.ok && !doom && hurts(st, o.effects) ? (kinAid(st) ?? netAid(st, ev, o)) : null;
    because = applyEffects(st, cardFx(ev, o.effects), s, ss, helper ? KIN_AID.scale : 1, nat) || because;
    if (doomHit) {
      st.health = clamp(st.health - doomHit);
      st.wound = (st.wound ?? 0) + doomHit;
    }
    const gotO = o.effects?.loot && gainLoot(st, o.effects.loot);
    ousted.push(...applyChoice(st, ev, o, text));
    if (c.filial) filialNote(st, c.filial, filialScore(o.merit), true);

    if (o.text) after.push({ kind: 'result', type: ev.type ?? 'A', age: st.age, stage: stageOf(st.age), text: (doomHit ? DOOM_SURVIVE_TEXT : fill(o.text, st)) + (helper ? ` · ${helper.who ?? AID_WHO[helper.role]}${helper.name}มาช่วยประคอง เลยหนักแค่ครึ่งเดียว` : '') + (gotO ? ` · ${gotO}` : ''), ...choiceResult(st, doomHit ? { ...cardFx(ev, o.effects), health: DOOM_LEVEL } : cardFx(ev, o.effects), [...(ev.hidden ?? []), ...(c.hidden ?? [])], ev.id), ...(why && !because && { because: why }), ...(wound && !ill && { wound }) });
    after.push(...ousted.splice(0));
    followNext(st, ev, o.next, after);
  } else if (c.result) {
    // ผลทางเดียว (Q1 เจ้าของเคาะ ก 2026-11-09): ตัวเลือกไม่มีผลสุ่มแต่มีข้อความผล → การ์ดผลใบเดียว ป้ายหมวดจากผลของตัวเลือก
    after.push({ kind: 'result', type: ev.type ?? 'A', age: st.age, stage: stageOf(st.age), text: fill(c.result, st), ...choiceResult(st, cardFx(ev, c.effects), [...(ev.hidden ?? []), ...(c.hidden ?? [])], ev.id) });
    after.push(...ousted.splice(0));
    followNext(st, ev, c.next, after);
  }
  after.push(...ousted.splice(0));
  if (because) st.because = nat.text;
  if (ev.id.startsWith('office_pick_') && c.effects?.party) after.push({ kind: 'eraEvent', ev: officeCard(st, { fromPick: true }), age: st.age });
  if (c.effects?.found_name) after.push({ kind: 'eraEvent', ev: foundGoodCard(st, c.effects.found_name), age: st.age });
  if (c.dig !== undefined) after.push(digTreasure(st, c.dig));
  // อธิษฐานก่อนตาย (ใบ 168): จดคำขอ แล้วเปิดใบย่อย/กลับไปคำสั่งเสียตาม opens
  if (c.prays) st.wishBirth = prayOf(c.prays, ledgerLevel(st.ledger));
  const opened = c.opens && st.content.events.find((e) => e.id === c.opens);
  if (opened) after.push({ kind: 'eraEvent', ev: opened, age: st.age });
  // จดหมายคำฝาก: เลือกคำฝากใบย่อยก่อน แล้วคำสั่งเสียกลับมาตามปกติ
  const pick = c.letter && st.content.events.find((e) => e.id === LETTER.pick);
  if (pick) {
    st.done[pick.id] = true;
    st.fired[pick.id] = { n: 1, age: st.age };
    after.push({ kind: 'eraEvent', ev: pick, age: st.age });
  }
  // คำสั่งเสียเลือกได้หลายข้อ: สั่งเรื่องหนึ่งแล้วการ์ดกลับมาให้สั่งต่อ ข้อที่สั่งแล้วล็อกด้วยธงของมันเอง
  if (ev.id === FUNERAL.wishes && (c.sets_flags ?? []).some((f) => f.startsWith('wish_'))) after.push({ kind: 'eraEvent', ev, age: st.age });
  // เลิกเรียนแล้วหางานทันที
  // สอบติดเตรียมทหารแล้ว ไม่ต้องหางาน — ยกเว้นคนที่ออกจากโรงเรียนกลางทางแล้ว (ลาออก/บาดเจ็บ · ธงสอบติดยังคงไว้ตามที่ฮับเคาะ) ต้องหางานได้ตามปกติ
  if (st.needJob && st.flags.cadet_passed && !leftCadet(st)) st.needJob = false;
  // ด่านจบ ม.6/ปวช. ที่รอผล: เลิกฝันจากการ์ดปกติ (ทางปิดลำดับเส้นสอบอยู่ใน nextCard)
  releaseTrack(st, after);
  if (st.needJob && !cadetLive(st)) {
    st.needJob = false;
    after.push({ kind: 'eraEvent', ev: jobCard(st), age: st.age });
  }
  // ชีวิตหมดจากผลการ์ด = ตายในการ์ดนั้น (B160) ไม่รอขอบปี · การ์ดผลยังเล่าก่อน · เรื่องต่อ หางาน และการ์ดที่รอในปีนั้นไม่ออกแล้ว
  // การ์ดงานศพเลือกหลังตายแล้ว ⇒ ไม่ตัดสินซ้ำ
  // ผลที่สั่งตาย (ดันเจียนของนักล่า) เดินทางเดียวกัน แต่สาเหตุมาจากการ์ด ไม่ใช่โรคตามสุขภาพ
  // โรคที่ถึงคิวกลางรอบรอให้รอบจบก่อน (ตัดกลางรอบ = ผู้เล่นไม่รู้ว่าออกจากเกตหรือไม่) แล้วตายด้วยโรคที่ใบสุดท้าย — บาดแผลของห้องบอสไม่ใช่เหตุ
  const runOn = ill && !doom && after.some((x) => x.kind === 'eraEvent' && x.ev.run === ev.run);
  if (!st.dead && !st.court && !runOn && !worldEnding(st) && (doom || (st.health <= 0 && !chronicDue(st)))) return dieInCard(st, doom ?? (ill ? undefined : wound) ?? healthCause(st), after);
  // ผลที่ให้อัปเกรด (06s) → การ์ดอัปเกรดต่อจากการ์ดผล ก่อนเรื่องต่อ · ไม่ได้พกสกิลมา = ไม่มีการ์ด
  if (st.skills?.length && (c.upgrade || o?.upgrade)) {
    const at = after.findIndex((x) => x.kind !== 'result');
    after.splice(at < 0 ? after.length : at, 0, { kind: 'upgrade', age: st.age, stage: stageOf(st.age) });
  }
  // เตือนต่อท้ายการ์ดผลของตัวเลือกนี้ ก่อนเรื่องต่อ — เรื่องต่อที่ทำชีวิตหมดล้างคิว การ์ดเตือนที่อยู่หลังจะไม่เคยออก
  if (!st.dead && !worldEnding(st) && crossedLow(st, st.health, marketWarnLine(st, WARN.human))) {
    const at = after.findIndex((x) => x.kind !== 'result');
    after.splice(at < 0 ? after.length : at, 0, humanWarnCard(st.age, stageOf(st.age)));
  }
  st.queue.unshift(...after);
  cadetAfterChoice(st, ev, c, flagsBefore);
}

// ชีวิตหมดจากผลการ์ด: การ์ดผลที่รอเล่าก่อน (ถอดช่องชุด — หลังตายกดอะไรไม่ได้) เรื่องต่อและการ์ดของปีนั้นไม่ออกแล้ว
function dieInCard(st, cause, after) {
  const d = faceDeath(st, cause, { afterQueue: true });
  // ตายก่อนถึงการ์ดไว้อาลัย: คนตายเลือกวิธีไว้อาลัยไม่ได้ แต่ข่าวการจากไปยังต้องเล่า
  // พ่อแม่สองคนจากไปปีเดียวกัน: ตายกลางการ์ดไว้อาลัยใบแรกแล้วบรรทัดแจ้งของอีกคนที่ยังรอคิวต้องไม่หาย
  const pendingLoss = [...st.queue, ...st.due].filter(isLossNews).map(asLossLine(st));
  st.queue = [...pendingLoss, ...after.map((x) => (x.grief ? lossLine(st, x.grief) : x)).filter((x) => x.kind === 'result')].map(({ rc, ...x }) => x);
  st.due = [];
  if (d.fate === 'dead') queueFuneral(st);
  if (d.fate === 'survive') {
    // รอดแบบเดียวกับขอบปี: ปีนั้นจบที่ความตายเฉียดผ่าน แล้วขึ้นปีโดยไม่ทอยตายอายุเดิมซ้ำ
    st.queue.push(d.card);
    stepYear(st);
    st.advance = false;
  }
}

// ความฝันวัยเด็กบนการ์ดตาย (ใบ 399) · "เคยฝัน" อ่านจาก flagAge เพราะ cadet_dream ถูกล้างตอนเข้าสอบ/สละ และ kru_temp ถูกล้างตอนลาออก
// ทำได้ (decisions 646): ครู = บรรจุหรืออัตราจ้าง · เตรียมทหาร = สอบติด แม้ภายหลังสละสิทธิ์หรือออกกลางคัน
export function childDreams(st) {
  const ever = (f) => !!st.flags[f] || st.flagAge?.[f] !== undefined;
  const out = [];
  if (ever('kru_dream')) out.push({ id: 'kru', ok: ever('kru_civil') || ever('kru_temp') });
  if (ever('cadet_dream') || st.cadetInfo?.tries) out.push({ id: 'cadet', ok: !!(st.flags.cadet_passed || st.cadetInfo?.cadetWon) });
  return out;
}

function deathCard(st) {
  const year = st.birthYear + st.age;
  const era = st.content.era;
  const card = {
    kind: 'death',
    age: st.age,
    text: `${lifeEndWord(goneKind(st))} ${st.age}`,
    cause: st.cause ?? 'other',
    ...(careHelp(st.cause) && { help: careHelp(st.cause) }),
    // money = ทรัพย์สุทธิหลังหักหนี้รายก้อน · debt = ยอดหนี้รายก้อนที่ค้าง (ระหว่างชาติ B06 อ่านแยก)
    summary: {
      year,
      money: Math.round(netWorth(st)),
      moneyAtBirth: Math.round(netWorth(st) / priceRatio(era, yearKey(st), st.birthYear, year)),
      debt: Math.round(totalDebt(st)),
      bankruptcies: st.bankruptcies,
      // เงินเทาที่ยังไม่ฟอกหายไปกับตัว — ไม่เข้า estate จึงไม่เป็นมรดก/ฐานะรุ่นถัดไป · มีช่องเฉพาะชีวิตที่เหลือถุง
      ...(st.grey > 0 && { grey: Math.round(st.grey) }),
    },
  };
  st.estate = { year, money: card.summary.money, moneyAtBirth: card.summary.moneyAtBirth, debt: card.summary.debt, bankruptcies: st.bankruptcies };
  // ช่วงวัยสุดท้ายไม่มีการ์ดเปลี่ยนช่วงมาปิด — เล่าบนบันทึกการตายแทน
  card.recap = stageRecap(st, st.age);
  card.life = lifeSeries(st);
  card.job = jobText(st);
  card.gen = st.gen;
  if (st.lastImage) card.lastImage = st.lastImage;
  // ใบ 07: ตายตอนเด็กได้บันทึกสั้นบอกสถิติยุคนั้น (ทารกใช้อัตราตายทารก · เด็กโตใช้โอกาสตายรายปีของอายุนั้น) แล้วเข้าช่วงที่ 7 ตามปกติ
  if (st.age < 5) {
    const imr = infantMortality(era, st.sex, protoYear(era, yearKey(st), st.birthYear));
    card.note = `ยุคนั้นทารก${st.sex}ไทยตายก่อนอายุ 1 ขวบ ราว ${Math.round(imr)} คนในทุก 1,000 คน`;
  } else if (st.age < STAGES[1].from) {
    const q = lifeQx(era, yearKey(st), st.sex, year, st.age);
    card.note = `ยุคนั้นเด็ก${st.sex}อายุ ${st.age} ปีจากไปราว ${Math.max(1, Math.round(q * 10000))} คนในทุก 10,000 คนต่อปี`;
  }
  if (st.age < STAGES[1].from) card.short = true;
  if (st.goalsDone?.length) card.goals = goalNames(st);
  const dreams = childDreams(st);
  if (dreams.length) card.dreams = dreams;
  const pets = petsAfter(st);
  if (pets) card.pets = pets;
  const secret = secretLine(st);
  if (secret) card.secret = secret;
  // ใบ 338: ลูกที่ยังอยู่ได้บรรทัดชะตาคนละบรรทัด · ไม่มีลูก = ไม่มีช่อง (การ์ดเหมือนเดิมทุกไบต์)
  const fates = childFates(st, standingOf(st));
  // คนใกล้สุดพูดถึงเรา (ใบ 482) · คนหายไม่มีใครรู้ว่าตาย และตายตอนเด็กมีบันทึกของตัวเอง
  const voices = st.age >= STAGES[1].from && !isGone(st) ? closingVoices(st, BOND_START) : [];
  if (voices.length) card.voices = voices;
  // ลูกที่พูดแล้วไม่ขึ้นซ้ำที่แท็บครอบครัว · คิดชะตาครบทุกคนก่อนแล้วค่อยถอด คำของลูกคนอื่นจึงไม่ขยับ
  const kids = (st.kin ?? []).filter((m) => m.role === 'child' && m.alive);
  const rest = fates?.filter((_, i) => !voices.some((v) => v.key === kids[i].id));
  if (rest?.length) card.fates = rest;
  if (st.funeral) {
    const { text, cost } = st.funeral;
    const guests = funeralGuests(st);
    const who = funeralWho(st, guests);
    // ยอดที่โชว์ไม่ต่ำกว่าคนในบ้านที่มา (บริจาคร่างปัดได้ 0) — ชื่อเสียง/บุญแขกยังคิดจากยอดเดิม
    card.funeral = { text, guests: Math.max(guests, who?.came ?? 0), cost: Math.round(cost), ...(who && { who: who.text }) };
  }
  // มีทรัพย์ให้แบ่ง + ลูกที่ยังอยู่ถึงเกณฑ์ = เรื่องพินัยกรรม (afterlife.mjs หักส่วนที่เสียไปกับการทะเลาะ) · ลูกคนเดียวไม่มีใครให้ทะเลาะด้วย
  if (card.summary.money > 0 && !card.short && disputes(st)) card.will = !!st.flags.wish_will;
  // ฝังทอง (ข้อ 6): หักเฉพาะมรดกที่ทายาทได้ ทรัพย์สุทธิบนมรณบัตรคงเดิม (ฉายา/ด่านเงินอ่านยอดนั้น) · คิดใหม่จาก estate ทุกครั้งที่สร้างการ์ด
  const buried = st.flags.wish_bury ? Math.floor(Math.max(0, st.estate.money) * BURY.share) : 0;
  if (buried > 0) {
    st.buried = buried / (nationalIncome(era, yearKey(st), year) * 12);
    st.estate.money -= buried;
    card.buried = `ฝังทองไว้ใต้ดินที่${provinceLabel(st)} ราว ${buried.toLocaleString('en-US')} บาท`;
  } else if (st.flags.wish_bury) {
    // สั่งฝังตอนยังมีทรัพย์ แต่งานศพกินหมดจนมรดกไม่เหลือ: ไม่แตะเลข บอกผู้เล่นว่าคำสั่งเสียไม่ได้ทำ ไม่ให้เงียบ
    card.buryFailed = 'ตั้งใจฝังทองไว้ใต้ดิน แต่หลังงานศพไม่เหลือทรัพย์พอจะฝัง';
  }
  // ประกันชีวิตจากตลาด: เข้าเฉพาะมรดก หลังหักฝังทอง — ทรัพย์สุทธิบนมรณบัตรคงเดิม
  const payout = marketPayout(st);
  if (payout > 0) {
    st.estate.money += payout;
    st.estate.moneyAtBirth += Math.round(payout / priceRatio(era, yearKey(st), st.birthYear, year));
    card.insured = `ประกันชีวิตจ่ายให้ครอบครัว ${payout.toLocaleString('en-US')} บาท`;
  }
  if (st.flags.wish_letter && letterTo(st)) card.letter = `ฝากจดหมายไว้กับ${letterToText(letterTo(st))}`;
  const peer = card.short ? null : cohortTable(st);
  if (peer) card.cohort = peer;
  return card;
}

// ตารางหน้าจบ คุณ กับ เพื่อนรุ่น (tld 06): คืนคำพร้อมวาง จอไม่คิดเอง · เซฟเก่าไม่มีเพื่อน = null
// เหตุที่เกมไม่มีคำให้ (causeWords คืน null) ไม่เดาแทน — รวมเหตุที่ตั้งใจไม่ขึ้นจอ
export function cohortTable(st) {
  const m = cohortOf(st);
  if (!m) return null;
  const now = cohortNow(st);
  const gone = isGone(st);
  const cause = (key, age) => causeWords(key ?? 'other', age)?.[1] ?? 'ไม่ได้บันทึกไว้';
  const kids = (n) => (n ? `${n} คน` : 'ไม่มี');
  const age = memberAge(st, m);
  return {
    name: m.name,
    rows: [
      ['อายุ', `${gone ? 'หายตัวไปตอน' : 'จากไปตอน'} ${st.age} ปี`, m.alive ? `${age} ปี ยังอยู่` : `จากไปตอน ${age} ปี`],
      // ตายก่อนวัยทำงาน: "ยังเรียนอยู่" ใช้กับเด็กเล็กหรือคนที่จากไปแล้วไม่ได้
      ['งาน', jobText(st), now.job === null && !m.alive ? 'ยังไม่ทำงาน' : cohortJobText(now)],
      ['ลูก', kids(st.kin.filter((x) => x.role === 'child').length), kids(now.children)],
      ['สาเหตุ', gone ? 'ไม่มีใครรู้' : cause(st.cause, st.age), m.alive ? '–' : cause(m.cause, age)],
    ],
  };
}

// งานศพ (B25): ตายหลังพ้นวัยเด็ก → การ์ดคำสั่งเสีย (วนจนกด "พอ") แล้วการ์ดแบบงานศพ ก่อนมรณบัตร
// ตายตอนเด็กข้ามฉากนี้ — มรณบัตรเด็กเป็นบันทึกสั้น (ใบ 07) · ตัวคูณแขกผูกกับ id ตัวเลือกใน content/funeral.yaml
export const FUNERAL = {
  wishes: 'funeral_wishes_01',
  rite: 'funeral_rite_01',
  guests: { one_day: 0.3, chant_3: 0.7, chant_7: 1, grand: 1.6, body: 0.2, temple: 0.4 },
  // B25b ค่าตั้งของเกม: บุญจากแขกคิดจากฐานแขกไม่คูณขนาดงาน (กันซื้อบุญด้วยเงิน) หารด้วย ref เพดาน cap (= บาประดับ 1 ของงานใหญ่)
  guestMerit: { ref: 500, cap: 1 },
  // คนข้างหลังเลือกแบบงานตามความสัมพันธ์: ถึง high = งานแพงที่จ่ายไหว · ต่ำกว่า low = เผาวันเดียว · ระหว่างนั้น = สวด 3 คืน
  love: { high: 70, low: 40 },
  // ลูกที่ยังอยู่ตั้งแต่เท่านี้ถึงมีการแบ่งมรดกกันเอง (เจ้าของเคาะ A9)
  disputeKids: 2,
};
// จดหมายคำฝาก (afterfall-3): ใบเลือกคำฝากตามหลังคำสั่งเสีย · ใบที่ทายาทอ่านขึ้นต้นด้วย read (ใบละชนิดคำฝาก)
export const LETTER = { pick: 'funeral_letter_01', read: 'heir_letter_', nobody: 'ไม่มีใครให้ฝาก' };
const BURY_LOCK = 'ไม่มีทรัพย์ให้ฝัง';
const guestBase = (st) => 20 + st.relations * 2 + st.network * 3;
// แขกมาส่งตามความสัมพันธ์/คอนเน็คชั่น คูณขนาดงาน — ปัดสิบ ไม่ใช่ยอดนับจริง · ไม่มีงานศพ = 0
export const funeralGuests = (st) => (st.funeral ? Math.round(((FUNERAL.guests[st.funeral.id] ?? 1) * guestBase(st)) / 10) * 10 : 0);
// state ก่อนมีระบบครอบครัว (ไม่มี kin) ถือว่าถึงเกณฑ์ — ตรงกับ LEGACY.kids ของ afterlife.mjs
export const disputes = (st) => (livingChildren(st) ?? FUNERAL.disputeKids) >= FUNERAL.disputeKids;
const deadPurse = (st) => Math.min(st.money, netWorth(st));

// แบบงานศพที่คนข้างหลังเลือก (B25b) · คำสั่งบริจาคร่างทับทุกอย่าง · ไม่มีลูกหลานหรือจ่ายแบบไหนไม่ไหว = วัด/มูลนิธิจัดให้
// สุ่มจาก rng ของชีวิตครั้งเดียวเฉพาะตอนต้องเลือกระหว่างงานใหญ่กับสวด 7 คืน
function pickRite(st, ev) {
  if (st.flags.wish_body) return 'body';
  const heirs = st.kin ? st.kin.some((m) => (m.role === 'child' || m.role === 'grandchild') && m.alive) : !!st.flags.has_kids;
  if (!heirs) return 'temple';
  const purse = deadPurse(st);
  const ok = (id) => {
    const c = ev.choices.find((x) => x.id === id);
    return !!c && (!c.requires?.money || purse >= moneyValue(st, c.requires.money, true));
  };
  let want = ['one_day'];
  if (st.relations >= FUNERAL.love.high) want = [...(st.rng.next() < 0.5 ? ['grand', 'chant_7'] : ['chant_7', 'grand']), 'chant_3', 'one_day'];
  else if (st.relations >= FUNERAL.love.low) want = ['chant_3', 'one_day'];
  return want.find(ok) ?? 'temple';
}
// ทริปจบ (การ์ดจบออกไปแล้ว): ตายในต่างโลก = ชีวิตไทยจบแบบหายตัว · กลับบ้าน = เวลาไทยเดินตามที่ทอยไว้แล้วเล่าการกลับ
// ค่าจริงที่ต่างโลกสะท้อนกลับ เขียนลงชีวิตไทย (B136 · เจ้าของเคาะ): เงินมาทางนี้ทางเดียว (tripCarry ไม่มีเงิน)
// ตายในต่างโลก = นับแค่เงิน (เข้ากองมรดก) · ค่าสถานะที่สะท้อนไปไม่มีผล เพราะชีวิตนี้จบแล้ว · ทริปในเซฟก่อน B136 ไม่มี real
export function tripSettle(st, isk) {
  if (!isk.real) return;
  st.money += isk.real.money - isk.trip.money0;
  if (isk.home) for (const k of STAT_KEYS) st[k] = clamp(isk.real.stats[k]);
}

// ค่าซ้อนทับ (โลกซ้อนทับ): ตัวนับเดียวของตระกูล ขึ้นทีละ 1 ทุกครั้งที่กลับเข้าโลกที่เคยออกไป ไม่มีทางลด · ไปกับทายาทเหมือนบัญชีบุญบาป
// ไม่ดึงเลขสุ่ม — ชีวิตที่ไม่ข้ามโลกเดินเท่าเดิม · เริ่มตระกูลใหม่ (newLife ไม่มี heir) = 0
// ก้อนซ้อนทับล็อก = ไม่นับ อ่านได้ 0 เสมอ (ตัวนับเดิมที่เซฟไว้ไม่ถูกลบ ปลดแล้วกลับมาอ่านได้)
export const overlapOf = (st) => (dlcOpen(st, 'overlap') ? st?.overlap ?? 0 : 0);
export function overlapStep(st) {
  if (!dlcOpen(st, 'overlap')) return;
  st.overlap = overlapOf(st) + 1;
}
// ขั้นของค่าซ้อนทับ 0–4: การ์ดอ่านแค่ขั้น ไม่อ่านค่าดิบ · ขั้น 1 = ค่า 1 ล็อก · ขั้น 2–4 วัดจากบอทอัตราจริง (harness/overlap.mjs --real) ให้ค่ากลางถึงขั้นราวรุ่น 4/8/15
export const OVERLAP_STAGE_MIN = [0, 1, 2, 6, 12];
// อ่านค่าสดทุกครั้ง — ขึ้นขั้นกลางชีวิต (ทริปกลับบ้าน) การ์ดขั้นใหม่ออกได้ปีถัดไปเลย
export const overlapStageOf = (st) => OVERLAP_STAGE_MIN.findLastIndex((min) => overlapOf(st) >= min);
// ตระกูลเคยออกจากต่างโลกมาแล้ว = มีชาติต่างโลกลงผัง (กลับมาเกิดแล้ว) หรือทริปที่กลับถึงบ้าน · ทริปหลงตายในต่างโลก ไม่นับว่าออก
// เข้าต่างโลกอีกเมื่อจริง = กลับเข้าโลกที่เคยออกไป +1 (เกิด · ถูกเรียก · ทริป)
// โลกใหม่หลังโลกสิ้นจำการข้ามของรอบก่อนไม่ได้ (decisions 1116) — นับเฉพาะแถวหลังแถว newWorld ล่าสุด
const thisWorld = (lineage = []) => lineage.slice(lineage.findLastIndex((l) => l.newWorld) + 1);
export const overlapLeftIsekai = (st) => [...thisWorld(st.lineage), { trips: st.trips }].some((l) => l.isekai || l.trips?.some((t) => t.home));
// ผีบรรพบุรุษ (when.ancestor): แถวชาติไทยล่าสุดในผังตระกูล = ชาติก่อนของตัวเราเอง ไม่ใช่วิญญาณอื่น ⇒ การ์ดเล่า/เตือนได้ ทวงบุญบาปไม่ได้
// เลือกแถวตายตัว ไม่ดึงเลขสุ่ม · ชาติต่างโลกไม่มีจังหวัด/อายุแบบผังไทยจึงข้าม · ข้ามโลกด้วยทริปตั้งแต่ชาติแรก = ยังไม่มีแถว ไม่มีผีให้ขึ้น
export const ancestorOf = (st) => (st.lineage ?? []).findLast((l) => !l.isekai && l.name);
const ancestorWho = (l) => (!l ? 'เงาคนคนหนึ่ง' : l.sex === 'หญิง' ? (l.age >= 60 ? 'หญิงชรา' : 'ผู้หญิง') : l.age >= 60 ? 'ชายชรา' : 'ผู้ชาย');

// ตารางนัดการ์ดซ้อนทับต่อชีวิต: ลอกแบบตารางนัดการ์ดชวนต่างโลก — สุ่มจาก stream แยกของ seed ไม่ดึง st.rng
// ขั้น 0 ไม่มีตารางและไม่เพิ่มช่องใด ⇒ ตระกูลค่า 0 เดินเท่าเดิมทุกหลัก · การ์ดซ้อนทับไม่อยู่ในกองสุ่ม ออกทางนัดนี้ทางเดียว
// นัดลง st.scheduled จึงกินโควตาปีแบบผลย้อน (ชีวิตไม่ยาวขึ้น) · ขั้น 1 อย่างน้อย 1 ใบ ให้คนที่ข้ามโลกครั้งแรกเห็นผลแน่นอน
// ขั้นขึ้นกลางชีวิตได้ทางเดียวคือทริปกลับบ้าน ⇒ ทิ้งนัดที่ยังไม่ออกแล้วสุ่มใหม่ด้วย stream ของรอบนั้น หลังเดินปีที่หายไปแล้ว
export const OVERLAP_PLAN = { salt: 0x3c6ef372, prefix: 'overlap_', ages: [15, 60], quota: [[0, 0], [1, 1], [1, 2], [2, 4], [2, 4]] };
// stage ส่งเองได้เฉพาะด่าน — ขั้น 2–4 ยังไม่มีเลขเกณฑ์ให้ตระกูลจริงไปถึง
export function overlapPlan(st, run = 0, stage = overlapStageOf(st)) {
  if (!stage) return;
  st.scheduled = st.scheduled.filter((x) => !x.overlap);
  const rng = makeRng(mixSeed(st.seed ^ OVERLAP_PLAN.salt, run));
  const [lo, hi] = OVERLAP_PLAN.quota[stage];
  const from = Math.max(st.age + 1, OVERLAP_PLAN.ages[0]);
  // นัดนอก when.age ของใบ = ใบไม่มีวันออก ช่องนัดเสียเปล่า (ใบดันเจียน 18+ นัดตอน 15) ⇒ ช่วงนัดต่อใบตัดกับ when.age · ตัดแล้วว่าง = ไม่เข้ากอง
  // ใบไม่มี when.age ได้ช่วงเดิม เลขสุ่มเท่าเดิมทุกหลัก
  const span = (e) => [Math.max(from, e.when?.age?.[0] ?? from), Math.min(OVERLAP_PLAN.ages[1], e.when?.age?.[1] ?? OVERLAP_PLAN.ages[1])];
  const pool = st.content.events.filter((e) => e.id.startsWith(OVERLAP_PLAN.prefix) && !st.done[e.id] && inRange(stage, e.when?.overlap_stage) && span(e)[0] <= span(e)[1]);
  for (let left = rng.int(lo, hi); left > 0 && pool.length && from <= OVERLAP_PLAN.ages[1]; left--) {
    const [ev] = pool.splice(rng.int(0, pool.length - 1), 1);
    st.scheduled.push({ event: ev.id, age: rng.int(...span(ev)), overlap: true });
  }
}

// นัดเจอเพื่อนรุ่น 4 ครั้งต่อชีวิต (decisions tld 506): อายุกลาง ± spread ปี จากตัวสุ่มแยก ไม่ดึง st.rng
// ดึงเลขครบทุกนัดเสมอ แม้ใบไม่มีในเนื้อหาหรือทายาทเริ่มเล่นหลังอายุนัด — อายุของนัดที่เหลือจึงไม่เลื่อน
export const COHORT_PLAN = { salt: 0x0c0506, spread: 3, meets: [['cohort_child', 10], ['cohort_young', 25], ['cohort_mid', 42], ['cohort_old', 60]] };
export function cohortPlan(st) {
  if (!cohortOf(st)) return;
  const rng = makeRng(mixSeed(st.seed, COHORT_PLAN.salt));
  for (const [event, mid] of COHORT_PLAN.meets) {
    const age = mid + rng.int(-COHORT_PLAN.spread, COHORT_PLAN.spread);
    if (age > st.age && st.content.events.some((e) => e.id === event)) st.scheduled.push({ event, age });
  }
}

// ขั้นความเพี้ยน: ค่าแยกจากค่าซ้อนทับ ไม่เขียนกลับไปที่ค่านั้น · ชีวิตแรกของเซฟ = 0 เสมอ แม้ทริปกลับบ้านดันค่าซ้อนทับขึ้นแล้ว
// รุ่น 2 ขึ้นไปได้อย่างน้อยขั้น 1 แล้วตามขั้นซ้อนทับเมื่อสูงกว่า
// ขั้น 4 ได้จำนวนเท่าขั้น 3 (เจ้าของเคาะ world-drift ข้อ 34) · ตัดที่แถวสุดท้ายกันค่าซ้อนทับเพิ่มขั้นในอนาคตแล้วอ่านแถวที่ไม่มี
export const DRIFT_PLAN = { salt: 0x510e527f, prefix: 'drift_', ages: [15, 70], wide: [6, 70], quota: [[0, 0], [1, 1], [2, 3], [4, 6], [4, 6]] };
export const driftStageOf = (st) => ((st.gen ?? 1) < 2 ? 0 : Math.min(Math.max(1, overlapStageOf(st)), DRIFT_PLAN.quota.length - 1));
// เหตุ = drift_event ของใบ (ไม่ใส่ = ใบนั้นเป็นเหตุของตัวเอง) · โควตาและ "ออกไปแล้ว" นับต่อเหตุ
function driftEvents(st) {
  const events = new Map();
  for (const e of st.content.events) {
    if (!e.id.startsWith(DRIFT_PLAN.prefix)) continue;
    const key = e.drift_event ?? e.id;
    if (!events.has(key)) events.set(key, []);
    events.get(key).push(e);
  }
  return [...events.values()];
}
// เหตุที่ใบต่อกันครบตั้งแต่ 6 ขวบ นัดได้ตั้งแต่วัยเด็ก (world-drift ข้อ 40) · เพดานคง 70: สุ่มถึงสิ้นอายุแล้วนัดส่วนมากตกหลังตาย
const driftAges = (cards) => {
  let next = DRIFT_PLAN.wide[0];
  for (const [a0, a1] of cards.map((c) => c.when?.age ?? DRIFT_PLAN.ages).sort((a, b) => a[0] - b[0])) {
    if (a0 <= next && a1 >= next) next = a1 + 1;
  }
  return next > DRIFT_PLAN.wide[1] ? DRIFT_PLAN.wide : DRIFT_PLAN.ages;
};
const driftFired = (st, events) => {
  const of = new Map(events.flatMap((cards) => cards.map((c) => [c.id, c.drift_event ?? c.id])));
  return new Set(Object.keys(st.done).filter((id) => id.startsWith(DRIFT_PLAN.prefix)).map((id) => of.get(id) ?? id)).size;
};
// เหตุแต่งเป็นการ์ดนัด: ลง st.scheduled ⇒ กินโควตาปีแบบผลย้อน ไม่ผ่านทางเหตุบ้านเมือง (lastEraAge · ฉายา storm/survivor ไม่เห็น)
// stream แยกจาก seed ไม่ดึง st.rng · ขั้น 0 ไม่เพิ่มช่องใด ⇒ ชีวิตแรกเดินเท่าเดิมทุกหลัก
// st.drift = ขั้นตอนวางแผน · ชีวิตจากเซฟเก่าไม่มีช่องนี้ ⇒ ทริปกลับบ้านไม่วางแผนให้ชีวิตที่เล่นค้าง (เซฟเก่าเริ่มนับชีวิตถัดไป)
// ทริปกลับบ้านวางใหม่ด้วย stream ของรอบนั้น หักเหตุที่ออกไปแล้ว ⇒ ทั้งชีวิตไม่เกินจำนวนของขั้นล่าสุด
export function driftPlan(st, run = 0, stage = driftStageOf(st)) {
  if (!stage || (run && !st.drift) || !dlcOpen(st, 'overlap')) return;
  st.drift = stage;
  st.scheduled = st.scheduled.filter((x) => !x.drift);
  // หมุดปีที่ผ่านแล้วคงไว้ (เงินเดินผ่านปีนั้นแล้ว) · ปีข้างหน้าตั้งใหม่ตามแผนรอบนี้
  for (const y of Object.keys(st.pins ?? {})) if (Number(y) > st.birthYear + st.age) delete st.pins[y];
  const rng = makeRng(mixSeed(st.seed ^ DRIFT_PLAN.salt, run));
  const [lo, hi] = DRIFT_PLAN.quota[stage];
  const events = driftEvents(st);
  // กรองด้วยค่าเดียวกับที่ใช้ตรวจ when.overlap_stage / when.region ตอนออก (ขั้นไม่ใช่ stage ของแผน ซึ่งดันขั้น 0 เป็น 1) · นัดใบที่ออกไม่ได้ = เสียโควตา
  const now = overlapStageOf(st);
  const open = (c) => inRange(now, c.when?.overlap_stage) && (!c.when?.region || c.when.region.includes(st.region));
  const pool = events
    .filter((cards) => !cards.some((c) => st.done[c.id]))
    .map((cards) => cards.filter(open))
    .filter((cards) => cards.length);
  const covers = (c, age) => {
    const [a0, a1] = c.when?.age ?? DRIFT_PLAN.ages;
    return age >= a0 && age <= a1;
  };
  for (let left = rng.int(lo, hi) - driftFired(st, events); left > 0 && pool.length; left--) {
    const [cards] = pool.splice(rng.int(0, pool.length - 1), 1);
    // สุ่มปีจากปีที่มีใบรองรับ แล้วหยิบใบที่ when.age ผ่าน ⇒ การ์ดออกตรงปีที่นัด · ช่วงว่างระหว่างใบไม่ถูกนัด
    const years = [];
    const [from, to] = driftAges(cards);
    for (let age = Math.max(st.age + 1, from); age <= to; age++) {
      if (cards.some((c) => covers(c, age))) years.push(age);
    }
    if (!years.length) continue;
    // ปีเกมหนึ่งยืมปีจริงได้ปีเดียว — ชนปีที่เหตุอื่นหมุดแล้วเลื่อนไปปีว่างถัดไป ไม่มีปีว่างก็ไม่นัด
    const roll = rng.int(0, years.length - 1);
    const age = years.map((_, i) => years[(roll + i) % years.length]).find((a) => !st.pins?.[st.birthYear + a]);
    if (age === undefined) continue;
    const ev = cards.find((c) => covers(c, age));
    st.scheduled.push({ event: ev.id, age, drift: true });
    if (ev.proto_year) (st.pins ??= {})[st.birthYear + age] = ev.proto_year;
  }
}

// ปีที่หายไปเดินด้วย stepYear ปกติ (เงิน คนในบ้าน ด่านเรียน) แต่ไม่ทอยตายและไม่จับกอง — ตัวไม่อยู่ เรื่องของปีนั้นจึงมาเป็นข่าวหลังกลับ
function tripBack(st) {
  const isk = st.trip;
  st.trip = null;
  (st.trips ??= []).push(tripLineage(isk));
  tripSettle(st, isk);
  // ตายในทริปก็เขียนกลับ — ชาติต่างโลกหลังปรโลกพกชุดนี้ต่อ
  if (st.skills) st.skills = skillsBack(st.skills, isk);
  if (isk.items) st.items = isk.items;
  if (!isk.home) {
    st.tripLost = true;
    st.dead = true;
    keepLossNews(st);
    return nextCard(st);
  }
  // กลับถึงบ้าน = กลับเข้าโลกที่เคยออกไป · ทริปหลงไม่ได้กลับ จึงไม่นับ
  overlapStep(st);
  const away = isk.age - isk.trip.from;
  const c = tripCarry(isk);
  st.network = clamp(st.network + c.network);
  st.knowledge = clamp(st.knowledge + c.knowledge);
  for (let i = 0; i < isk.trip.thai; i++) stepYear(st, true);
  overlapPlan(st, st.trips.length);
  driftPlan(st, st.trips.length);
  // ใบตัดสินใจที่ถึงกำหนดทุกปี (เลื่อนขั้น ทบทวนเงิน ช่วงวัย) ซ้อนกันหลายใบ — เก็บใบล่าสุดของแต่ละเรื่อง ใบเก่าสร้างจากสถานะที่ไม่ใช่แล้ว
  const key = (c) => (c.kind === 'eraEvent' ? `e:${c.ev.id}` : ['alloc', 'stage', 'omen'].includes(c.kind) ? c.kind : null);
  st.due = st.due.filter((c, i) => !key(c) || !st.due.slice(i + 1).some((d) => key(d) === key(c))).map((c) => ({ ...c, age: st.age }));
  // ค่าจริงจากต่างโลก + ปีที่หายไปเขียนสุขภาพนอก choose/ขอบปี — ตัดสินเกณฑ์เตือนที่สภาพตอนกลับถึงบ้าน
  if (crossedLow(st, st.health, marketWarnLine(st, WARN.human))) st.due.push(humanWarnCard(st.age, stageOf(st.age)));
  st.away = (st.away ?? 0) + away - isk.trip.thai;
  st.advance = false;
  const when = isk.trip.thai ? `ผ่านไป ${isk.trip.thai} ปี` : 'ผ่านไปแค่ไม่กี่เดือน';
  return emit(st, openResult(st, { kind: 'result', type: 'B', trip: true, tag: 'trip', ...resultSlot(st, 'trip'), age: st.age, stage: stageOf(st.age), text: `ลืมตาอีกทีก็ยืนอยู่หน้าบ้านหลังเดิม ในต่างโลกคุณอยู่มา ${away} ปี แต่ที่นี่${when} คนที่บ้านนึกว่าคุณหายตัวไป` }));
}

function queueFuneral(st) {
  if (st.age < STAGES[1].from) return false;
  const evs = [FUNERAL.wishes, FUNERAL.rite].map((id) => st.content.events.find((e) => e.id === id)).filter(Boolean);
  if (!evs.length) return false;
  for (const ev of evs) {
    st.done[ev.id] = true;
    st.fired[ev.id] = { n: 1, age: st.age };
    st.queue.push({ kind: 'eraEvent', ev, age: st.age });
  }
  return true;
}

// เฉลยบัญชีบุญบาป (ใบ 09 "เฉลยที่ปรโลก") — ออกบนการ์ดปรโลกในระหว่างชาติใบเดียว (afterlife.mjs)
// ชื่อ key เลี่ยงคำที่ด่านรั่วของ harness จับ · harness ยกเว้นช่องนี้บนการ์ดปรโลกช่องเดียว
export const RECKON_TOP = 3;
export function reckoning(ledger) {
  const r1 = (v) => Math.round(v * 10) / 10;
  const good = r1(ledger.merit), bad = r1(ledger.sin);
  const top = Object.entries(ledger.byCat)
    .sort((a, b) => b[1] - a[1])
    .slice(0, RECKON_TOP)
    .map(([id, v]) => ({ name: meritName(id), bad: SIN_CATS.includes(id), weight: r1(v) }));
  return { good, bad, lean: good > bad ? 'บุญ' : bad > good ? 'บาป' : 'เสมอ', top };
}

// "ภาค" นำหน้าไม่เข้ากับกรุงเทพฯ และปริมณฑล
export const regionLabel = (st) => (st.ses === 'bkk' ? st.region : `ภาค${st.region}`);
// ที่เกิดบนจอ (B34) — ภาคยังใช้คิดฐานะ/รายได้/ภัยพิบัติ จังหวัดเป็นแค่ที่อยู่ที่เล่า
export const provinceLabel = (st) => placeName(st.province);
// จังหวัดพร้อมภาค ให้ประโยคที่ผลขึ้นกับภาค (ภัยรายภาค) บอกได้ว่าทำไมโดน · กรุงเทพฯ ไม่ต้องต่อ · ปริมณฑลต่อชื่อกลุ่ม
export const areaLabel = (st) => (st.ses !== 'bkk' ? `${provinceLabel(st)} ${regionLabel(st)}` : st.province === 'กรุงเทพมหานคร' ? st.province : `${provinceLabel(st)} ปริมณฑลของกรุงเทพฯ`);

export function profileText(st) {
  return `เกิดปี ${st.birthYear} · ${st.sex} · ${provinceLabel(st)} · ฐานะ${st.cls} · ${jobText(st)}`;
}

export function statsOf(st) {
  return { health: st.health, happiness: st.happiness, knowledge: st.knowledge, relations: st.relations, network: st.network, money: st.money };
}

// harness วิ่งชีวิตผ่านฟังก์ชันชุดเดียวกับหน้าเว็บ ผู้เรียกส่งแค่ตัวเลือกเลือกตัวเลือก · onCard เห็นสถานะทุกการ์ด
// บอทได้ st เพื่ออ่านป้ายบุญบาปของตัวเลือกแทนการอ่านความหมายของข้อความแบบที่ผู้เล่นทำ — ห้ามอ่านบัญชีเอง
// stream ของบอทแยกจาก rng ของแกนเกม เพื่อไม่ให้การเลือกไปเปลี่ยนลำดับสุ่มของโลก
// st ส่งเข้ามาได้ = เล่นชีวิตรุ่นถัดไปที่ระหว่างชาติสร้างไว้
const tripAny = (card, rng) => {
  const open = card.choices.map((_, i) => i).filter((i) => !card.locked?.[i]);
  return open[Math.floor(rng.next() * open.length)];
};

// บอทได้สายใหม่ทุกการ์ดจากคีย์ seed+อายุ+id การ์ด+ครั้งที่เจอ id นั้นในปีนั้น (ใบ 18) — การ์ดใหม่ที่บอทต้องเลือก
// หรือบอทที่ดึงเลขมากขึ้นบนการ์ดหนึ่ง ไม่เลื่อนการเลือกของการ์ดใบหลัง · ตัวนับอยู่ในฟังก์ชัน ไม่เข้า state
export const BOT_SALT = 0x5bd1e995;
export const botRngFor = (seed, age, id, nth) => makeRng(mixSeed(mixSeed(seed ^ BOT_SALT, age), (hashStr(id) + nth) >>> 0));

export function playLife(seed, content, pickChoice, onCard, st = newLife(seed, content)) {
  const met = new Map();
  const botFor = (card) => {
    const id = String(card.id ?? card.kind);
    const k = `${st.age}|${id}`;
    const nth = met.get(k) ?? 0;
    met.set(k, nth + 1);
    return botRngFor(seed, st.age, id, nth);
  };
  let courtBot = null;
  for (;;) {
    // ตลาด: บอทที่ประกาศ market ซื้อเองผ่าน shopList/shopBuy ก่อนจั่ว — ซื้อหลังจั่วทำให้ล็อก/ยอดเงินบนการ์ดค้างค่าเก่า
    if (pickChoice.market && !st.pending && !st.dead && !st.trip && !st.court) pickChoice.market(st);
    const card = nextCard(st);
    onCard?.(card, st);
    if (card.kind === 'death') return { age: card.age, cards: st.cards + 1, state: st };
    if (pickChoice.tree && !st.dead && !st.trip && !st.court) pickChoice.tree(st, card);
    // บอทที่ประกาศนโยบายใช้จ่ายเลือกระดับบนการ์ดทบทวนเงิน · บอทที่ไม่ประกาศไม่แตะ ⇒ ชีวิตเท่าเดิม
    if (pickChoice.spend && card.spend) chooseSpend(st, spendToward(st, pickChoice.spend(card, st)));
    // บอทที่ไม่ได้ประกาศ isekai ปฏิเสธการ์ดชวนโดยไม่ดึงเลขสุ่ม ⇒ ชีวิตเดินเท่าเดิม
    // การ์ดในทริป (B68m) ไม่มีป้ายบุญบาปแบบชีวิตไทย — บอทที่ประกาศ trip เลือกเอง ที่เหลือสุ่มตัวที่ไม่ล็อก
    if (card.court) {
      if (card.choices.length) choose(st, courtPick(card, (courtBot ??= makeRng(seed ^ 0x1f83d9ab))));
      continue;
    }
    if (card.trip && card.kind === 'isekai') {
      if (card.choices.length) choose(st, warnPick(card) >= 0 ? warnPick(card) : pickChoice.trip ? pickChoice.trip(card, botFor(card)) : tripAny(card, botFor(card)));
      // ไม่มีใบทุ่มเทเข้าช่วงวัยแล้ว (ui-redo 83) — บอทตั้งโฟกัสตาแรกของช่วงจากใบเลือกรูปเดิม เหมือนผู้เล่นเปิดแผงตัวฉัน
      else if (card.entered) {
        const fc = isekaiFocusCard(st.trip);
        isekaiFocusPick(st.trip, pickChoice.trip ? pickChoice.trip(fc, botFor(fc)) : tripAny(fc, botFor(fc)));
      }
      continue;
    }
    // บอทคืนเลขตัวเลือก หรือ {i, loan} เมื่อกู้มาจ่าย (B111)
    if (card.choices?.length) {
      // การ์ดย้อนความทรงจำไม่ดึงเลขบอท — งานศพหลังจากนี้เลือกเหมือนไม่มีการ์ดนี้
      const p = card.entry && !pickChoice.isekai ? ENTRY.decline : card.kind === 'memory' ? 0 : warnPick(card, pickChoice.health) >= 0 ? warnPick(card, pickChoice.health) : pickChoice(card, botFor(card), st);
      if (typeof p === 'object') choose(st, p.i, p.loan);
      else choose(st, p);
    }
  }
}
