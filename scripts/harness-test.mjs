// ทดสอบตัว harness เอง (ไม่ใช่เนื้อหา): ด่านต้องตกเมื่อควรตก · ตัวชี้ต้นเหตุคิดถูกบนตัวอย่างมือ · ตัวเทียบฐานจับของที่แย่ลง
// · บอทอ่านป้ายถูก กดเฉพาะตัวที่เปิด และเล่นซ้ำได้ผลเดิม — ใครแก้ harness/gates.mjs หรือ bots.mjs จนด่านผ่านง่ายเกิน ไฟล์นี้ตก
import { readFileSync, writeFileSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { childFates, focusBonded } from '../src/engine/family.mjs';
import { cohortLife, cohortAt, cohortKey, cohortJobText, cohortHomeText, COHORT_JOB_WORDS } from '../src/engine/cohort.mjs';
import { PLACEHOLDERS as LINT_SLOTS } from '../src/node/lint/vocab.mjs';
import { cohortOf, deadKinOf, applyFamily as famOps, familyOk as famOk } from '../src/engine/family.mjs';
import { COHORT_PLAN, cohortPlan, cohortTable, fill as fillText } from '../src/engine/life.mjs';
import { lintContext as lintCtx, lintDocs as lintAll } from '../src/node/lint/index.mjs';
import { netAid } from '../src/engine/career.mjs';
import { heirWords, pickFocus, treePace, treePaceCtl, treeInvest, treeYearEnd, applyFamily, ageKin, spouseOf, spouseStatus, funeralWho, letterTo, lossOk, exPartnerOf, familyOf, lossText, becomePartner, parentSpouseOf, spouseOk, KIN_CUSTODY, DIVORCE_SPLIT, BOND_FLOOR, NOT_MINE } from '../src/engine/index.mjs';
import { householdCost } from '../src/engine/life.mjs';
import { fill, playLife, stepYear, levelValue, thaiEarn, goalNames, lifeTreeGoals, turningPoint, turningTry, newLife, mixSeed, makeRng, openChoices, familyOk, lifeGateOpen, GATE_FLAG, OFFICE_GATE, moneyTight, sinPicks, DARK_GATE, nextLife, playAfterlife, whenOk, choose, monthlyIncome, snapshot, restore, repairLife, netWorth, PAST_TALENT, picksAfter, CLASSES, focusYearEnd, focusOffers, dieMidYear, causeWords, causeBookWords, nextCard, moneyValue, chooseSpend, deathU, deathRoll, botRngFor, hashStr } from '../src/engine/index.mjs';
import { loadContent, loadEvents, loadSkillMap, loadChildFates, loadMarket } from '../src/node/load.mjs';
import { setAfterlifeHold, frailOf } from '../src/engine/index.mjs';
import { gate3b, gate4, blame, compareBaseline, gate3bTol, GATE3B_Z, splitDeadChoices, secretUnreached, MIN_EXPECTED_PICKS, MIN_LIVES, AGE_TOL, CARD_MIN, CARD_MAX } from '../harness/gates.mjs';
import { BOTS, readFx, random, withSpend, SPEND_WAY, choiceKey, withHealth, learnedPick, centeredRanks, addSample, advantages, learnedLife, LEARNED_CAP, botMarket } from '../harness/bots.mjs';
import { personGone } from '../harness/arcs-gone.mjs';
import { kinGaps, kinDeadRefs, familyLockShort, reunionChance } from '../harness/kin.mjs';
import { cadetCard, chooseCadet } from '../src/engine/cadet.mjs';
import { newLedger } from '../src/engine/merit.mjs';
import { memoryEligible } from '../src/engine/memory.mjs';
import { thaiStanding } from '../src/engine/class_th.mjs';
import { TITLES, FAMILY_TITLES } from '../src/engine/titles.mjs';
import { RELIGION_CLOSING, nationalIncome } from '../src/engine/birth.mjs';
import { BURY, treasureUnits, pastOf, stageOf, speechSex, filialMirrorText, addMember, startAfterlife, nextAfterCard, chooseAfter, PATHS, HEIR_AGE, protoYear, portfolioReturn } from '../src/engine/index.mjs';
// เทสกติการะหว่างชาติวัดชุดเต็ม (ปิด hold ds05) · บล็อกของ hold เปิดเองแล้วคืนค่า
setAfterlifeHold(false);
import { introCard, BIRTHMARKS } from '../src/engine/intro.mjs';
import { humanWarnCard, warnPick, WARN, choiceHidden } from '../src/engine/index.mjs';
import { poolMultiplier } from '../src/engine/index.mjs';
import { crossedLow } from '../src/engine/warn.mjs';
import { resultVariant, resultSlot } from '../src/engine/results.mjs';
import { shopList as shopList52, shopBuy as shopBuy52, shopBrew as shopBrew75, lifeCraftTrain as train75, lifeTreeYear as year75, shopRefresh, marketExpire, marketSee, marketInsured, marketDoctorMult, marketWarnLine, marketIncomeMult, riskOf as riskOf52, priceWords, choicePriceWords, isWorking } from '../src/engine/index.mjs';
import { applyEffects as applyEffects54 } from '../src/engine/life.mjs';
import { snapshot as snapshot348, restore as restore348, repairLife as repairLife348 } from '../src/engine/save.mjs';

const fails = [];
const rows = [];
const check = (label, ok, detail = '') => {
  rows.push([label, `${ok ? 'ผ่าน' : 'ตก'}${detail ? ` · ${detail}` : ''}`]);
  if (!ok) fails.push(`${label}${detail ? ` (${detail})` : ''}`);
};
const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;
const f2 = (v) => v.toFixed(2);
// ชีวิตที่ถอดเพื่อนรุ่นออก: บล็อกที่ตรวจคนในบ้านรายตัวต้องเริ่มจากบ้านว่าง
const aloneLife = (...a) => { const st = newLife(...a); st.kin = st.kin.filter((m) => !m.cohort); return st; };

// blame: 40 คนเจอตอน 10 ตาย 20 (−10) · 40 คนเจอตอน 50 ตาย 70 (0) · 200 คนไม่เจอ ตาย 70 (0)
// คนเจอตอน 10 เทียบคนไม่เจอที่ยังอยู่ที่ 10 = −10 · คนเจอตอน 50 = 0 ⇒ เฉลี่ย −5 × 80/280 = −1.4286
{
  const L = [];
  for (let i = 0; i < 40; i++) L.push([20, -10, Int16Array.of(0), Uint8Array.of(10)]);
  for (let i = 0; i < 40; i++) L.push([70, 0, Int16Array.of(0), Uint8Array.of(50)]);
  for (let i = 0; i < 200; i++) L.push([70, 0, new Int16Array(), new Uint8Array()]);
  const [top] = blame(L, ['X'], -1);
  check('blame ตัวอย่างมือ = −1.4286', top && near(top.push, -10 / 7, 1e-4), top ? top.push.toFixed(4) : 'ไม่มีผล');
  check('blame ทิศตรงข้ามไม่คืนอะไร', blame(L, ['X'], 1).length === 0);
  // + 100 คนไม่เจอ ตาย 15 (−20): ที่อายุ 10 ฐานคนไม่เจอ = −6.67 · ที่อายุ 50 = 0
  // ⇒ (−3.33 + 0) / 2 × 80/380 = −0.3509 · ถ้าเทียบกับคนไม่เจอทั้งหมดไม่ดูอายุ ทิศจะพลิกเป็น +0.351
  for (let i = 0; i < 100; i++) L.push([15, -20, new Int16Array(), new Uint8Array()]);
  const [byAge] = blame(L, ['X'], -1);
  check('blame เทียบคนไม่เจอที่ยังอยู่ที่อายุเดียวกัน = −0.3509', byAge && near(byAge.push, -(10 / 3 / 2) * (80 / 380), 1e-4), byAge ? byAge.push.toFixed(4) : 'ไม่มีผล');
}

// ด่าน 4: สัดส่วนในช่วง CARD_MIN–CARD_MAX ต้อง ≥90%
{
  const mid = Math.round((CARD_MIN + CARD_MAX) / 2);
  const pass = [...Array(95).fill(mid), ...Array(5).fill(CARD_MIN - 1)];
  const fail = [...Array(85).fill(mid), ...Array(15).fill(CARD_MAX + 1)];
  check('ด่าน 4 ผ่านที่ 95%', !gate4(pass).fail);
  check('ด่าน 4 ตกที่ 85%', gate4(fail).fail);
}

// ด่าน 3b: กลุ่มที่ชีวิตพอตัดสินแล้วห่างเกิน ±AGE_TOL ต้องตก · กลุ่มเล็กไม่ตัดสิน
{
  const g = (diff, c) => new Map([['2500|ชาย', [(70 + diff) * c, 70 * c, 60 * c, c]]]);
  check('ด่าน 3b ตกเมื่อห่างเกิน', gate3b(g(AGE_TOL + 1, MIN_LIVES)).fail);
  check('ด่าน 3b ผ่านเมื่ออยู่ในกรอบ', !gate3b(g(AGE_TOL - 1, MIN_LIVES)).fail);
  check('ด่าน 3b กลุ่มเล็กไม่ตัดสิน', !gate3b(g(AGE_TOL * 3, MIN_LIVES - 1)).fail);
}

// ตัวเทียบฐาน: ของตายใหม่ · ด่าน 4 ลด · 3b ห่างขึ้น ต้องจับได้ · แกว่งในขอบไม่นับ
{
  const base = { deadEvents: ['a'], deadChoices: [], deadFlags: [], statBad: 0, gate4Share: 0.99, gate3bWorst: 1 };
  check('ฐานเดิม = ไม่แย่กว่า', compareBaseline(base, { ...base }).length === 0);
  check('ของตายใหม่ = แย่ลง', compareBaseline(base, { ...base, deadChoices: ['x#0'] }).length === 1);
  check('ของตายหายไป ≠ แย่ลง', compareBaseline(base, { ...base, deadEvents: [] }).length === 0);
  check('ด่าน 4 ลด 1 จุด = แย่ลง', compareBaseline(base, { ...base, gate4Share: 0.98 }).length === 1);
  check('ด่าน 4 แกว่ง 0.3 จุด ≠ แย่ลง', compareBaseline(base, { ...base, gate4Share: 0.987 }).length === 0);
  check('3b ห่างขึ้น 0.3 ปี = แย่ลง', compareBaseline(base, { ...base, gate3bWorst: 1.3 }).length === 1);
  check('ค่าแถบหลุดเพิ่ม = แย่ลง', compareBaseline(base, { ...base, statBad: 1 }).length === 1);
  // 3b ยอมตาม SE ของกลุ่มที่ห่างสุด: กลุ่ม ~900 ชีวิต (SE 0.74) ขยับ 0.76 ปี = noise · กลุ่มใหญ่ (SE 0.1) ขยับเท่ากัน = แย่ลง
  const se = (x) => ({ ...base, gate3bWorstSe: x });
  check('3b ขยับในช่วง noise ของกลุ่มเล็ก ≠ แย่ลง', compareBaseline(se(0.74), { ...se(0.74), gate3bWorst: 1.76 }).length === 0);
  check('3b ขยับเกิน noise ของกลุ่มใหญ่ = แย่ลง', compareBaseline(se(0.1), { ...se(0.1), gate3bWorst: 1.76 }).length === 1);
  check('3b ฐานไม่มี SE ใช้ SE รอบนี้', compareBaseline(base, { ...se(0.74), gate3bWorst: 1.76 }).length === 0);
  check('3b SE รวม = √(a²+b²)', near(gate3bTol(se(0.3), se(0.4)), GATE3B_Z * 0.5));
}

// 3b เก็บ SE ของกลุ่มที่ห่างสุดจากส่วนต่างรายชีวิต
{
  const c = MIN_LIVES;
  // ครึ่งหนึ่ง +12 อีกครึ่ง −8 ⇒ เฉลี่ย +2 · SD 10 · SE 10/√c
  const g = new Map([['2500|ชาย', [72 * c, 70 * c, 60 * c, c, (144 + 64) / 2 * c]]]);
  const { worst, worstSe } = gate3b(g);
  check('3b worstSe = SD/√n', near(worst, 2) && near(worstSe, 10 / Math.sqrt(c)), `${f2(worst)} · ${f2(worstSe)}`);
}

// ตัวเลือกตาย: บอทสุ่มเจอการ์ดพอแต่ไม่มีใครเลือก = ตาย · บอทสุ่มเจอน้อย = ⚠ ไม่ตัดสิน แม้บอทบุคลิกเจอบ่อย · เลือกแล้ว = ไม่ตาย
{
  const k = MIN_EXPECTED_PICKS;
  const ev = (id) => ({ id, choices: [{ id: 'a' }, { id: 'b' }, {}] });
  const fired = new Map([['busy', 100 * k], ['rare', 100 * k]]);
  const explored = new Map([['busy', 3 * k], ['rare', 3 * k - 1]]);
  const picks = new Set(['busy#0', 'rare#0']);
  const { dead, thin } = splitDeadChoices([ev('busy'), ev('rare'), ev('never')], fired, explored, picks);
  check('บอทสุ่มเจอการ์ดพอ ไม่มีใครเลือก = ตาย', dead.join() === 'busy#b,busy#2', dead.join());
  check('บอทสุ่มเจอน้อยกว่าเกณฑ์ = ⚠ ไม่ตาย', thin.map((x) => x.id).join() === 'rare#b,rare#2', thin.map((x) => x.id).join());
  check('การ์ดไม่เคยขึ้น ไม่นับที่ตัวเลือก', ![...dead, ...thin.map((x) => x.id)].some((x) => x.startsWith('never')));
}

// การ์ดลับ (ใบ 149): ใบที่บอทไม่เคยถึงต้องถูกรายงาน · การ์ดธรรมดาไม่นับ
{
  const events = [{ id: 'hit', secret_card: true }, { id: 'miss', secret_card: true }, { id: 'plain' }];
  const got = secretUnreached(events, new Set(['hit']));
  check('การ์ดลับที่บอทไม่เคยถึง = ตก · ถึงแล้วกับการ์ดธรรมดาไม่นับ', got.join() === 'miss', got.join());
}

// บอทอ่านป้ายที่ผู้เล่นเห็น
{
  const fx = readFx('ชีวิต ↑ · เงิน ↓ · ความสัมพันธ์ ↑ ระยะยาว · ลงทุน');
  check('readFx แตกป้ายถูก', fx.stat.health === 1 && fx.stat.money === -1 && fx.stat.relations === 2 && fx.tags.join() === 'ลงทุน', JSON.stringify(fx));
  const card = { choices: ['ก', 'ข', 'ค'], fx: ['เงิน ↑', 'ชีวิต ↑', 'ความสัมพันธ์ ↑'], locked: [null, null, null] };
  const h = { pending: { choices: [{}, {}, {}] } };
  check('สายเงินเลือกเงิน', BOTS['สายเงิน'](card, makeRng(1), h) === 0);
  check('สายสุขภาพเลือกสุขภาพ', BOTS['สายสุขภาพ'](card, makeRng(1), h) === 1);
  check('สายครอบครัวเลือกความสัมพันธ์', BOTS['สายครอบครัว'](card, makeRng(1), h) === 2);
  const locked = { ...card, locked: ['เงินไม่พอ', null, null] };
  check('สายเงินไม่กดตัวที่ล็อก', BOTS['สายเงิน'](locked, makeRng(1), h) !== 0);
}

// บอททุกตัวบนแกนจริง: กดเฉพาะตัวเลือกที่เปิด · seed เดิมได้ชีวิตเดิมทุกการ์ด
{
  const content = loadContent();
  for (const [name, bot] of Object.entries(BOTS)) {
    let closed = 0;
    const play = () => {
      const trace = [];
      for (let i = 0; i < 5; i++) {
        const pick = (card, rng, st) => {
          const idx = bot(card, rng, st);
          if (!openChoices(card).includes(idx)) closed++;
          trace.push(idx);
          return idx;
        };
        const { age, cards } = playLife(mixSeed(7, i), content, pick);
        trace.push(`|${age}/${cards}`);
      }
      return trace.join(',');
    };
    const a = play(), b = play();
    check(`บอท${name} เล่นซ้ำได้ผลเดิม + กดเฉพาะตัวที่เปิด`, a === b && closed === 0, closed ? `กดตัวปิด ${closed}` : '');
  }
}

// B138 ข้อความเอ่ยถึงคนในบ้าน: ไม่มีเงื่อนไข = ตก · เงื่อนไขพ่อแม่ไม่ระบุเพศไม่พอสำหรับคำว่าแม่ · ล็อกตัวเลือก/กั้นทั้งใบ = ผ่าน
// · คำซ้อน (แม่ค้า · ลูกค้า) และญาติคนอื่นไม่นับ · ตอนเล่น: แม่ตายแล้วตัวเลือกที่เปิดอยู่ต้องถูกจับ ตัวที่ล็อกไม่นับ
{
  const M = { role: 'parent', sex: 'หญิง', alive: true };
  const card = (extra = {}, c3 = {}) => ({ id: 'x', stage: 'เด็ก', text: 'ฝนตก', ...extra, choices: [{ text: 'ก' }, { text: 'ข' }, { text: 'ค' }, { text: 'ให้แม่แปรงฟันให้', ...c3 }] });
  check('B138 ตัวเลือกเอ่ยถึงแม่ไม่มีเงื่อนไข = ตก', kinGaps([card()]).length === 1);
  check('B138 เงื่อนไขพ่อแม่ไม่ระบุเพศไม่พอ', kinGaps([card({}, { requires: { family: [{ role: 'parent', alive: true }] } })]).length === 1);
  check('B138 ล็อกตัวเลือกด้วยแม่ = ผ่าน', kinGaps([card({}, { requires: { family: [M] } })]).length === 0);
  check('B138 กั้นทั้งใบด้วยแม่ = ผ่าน', kinGaps([card({ when: { family: [M] } })]).length === 0);
  check('B138 แม่ค้า · ลูกค้า · แม่เพื่อน ไม่นับ', kinGaps([card({ stage: 'ทำงาน', text: 'แม่ค้าเรียกลูกค้า แม่เพื่อนโทรมา' }, { text: 'ซื้อของ' })]).length === 0);
  check('402 ข้อ 3 ลูกชายแก/ลูกแกของ NPC ไม่ตก · ลูกแก่ ลูกแกะ ลูกแกง ลูกแก้ว ยังถูกตรวจ', kinGaps([card({ stage: 'ทำงาน', text: 'ลูกชายแกไปทำงานแล้ว ลูกแกก็เหมือนกัน' }, { text: 'ซื้อของ' })]).length === 0 && ['ลูกแก่แล้ว', 'ลูกแกะร้อง', 'ลูกแกงหก', 'ลูกแก้วแตก'].every((t) => kinGaps([card({ stage: 'ทำงาน', text: t }, { text: 'ซื้อของ' })]).length === 1));
  check('B138 ลูกในการ์ดวัยทำงานไม่มีเงื่อนไข = ตก', kinGaps([card({ stage: 'ทำงาน', text: 'ลูกไม่สบายตอนดึก' }, { text: 'ซื้อของ' })]).length === 1);
  const two = card({}, { requires: { family: [M] } });
  two.choices[2] = { text: 'กอดแม่', requires: { family: [M] } };
  check('B138 ล็อก 2 ใน 4 ตัวเลือก = ตก · 1 ใน 4 = ผ่าน', familyLockShort([two]).length === 1 && familyLockShort([card({}, { requires: { family: [M] } })]).length === 0);
  const st = { parents: [{ sex: 'หญิง', alive: false }, { sex: 'ชาย', alive: true }], kin: [] };
  const ev = card();
  check('B138 แกน familyOk แยกพ่อแม่ตามเพศ', !familyOk(st, M) && familyOk(st, { role: 'parent', sex: 'ชาย', alive: true }) && familyOk(st, { role: 'parent', alive: true }));
  check('B138 ตอนเล่น: แม่ตายแล้วตัวเลือกยังเปิด = จับได้ · ล็อกอยู่ = ไม่นับ', kinDeadRefs({ locked: [null, null, null, null] }, ev, st).length === 1 && kinDeadRefs({ locked: [null, null, null, 'แม่ไม่อยู่แล้ว'] }, ev, st).length === 0);
}

// ใบ tld393 คนรอบตัว: ศิษย์ · เพื่อนรุ่น ต้องกั้นด้วยคนนั้น · คู่อริยังไม่มีบทบาทจริง จึงตกแม้เขียนเงื่อนไข
// เคสผ่านทุกข้อจับคู่กับข้อความเดียวกันแบบไม่กั้นที่ต้องตก — กันเขียวเพราะตัวจับไม่เคยถึง
{
  const card = (text, extra = {}) => ({ id: 'x', stage: 'ชรา', text, ...extra, choices: [{ text: 'ก' }, { text: 'ข' }, { text: 'ค' }, { text: 'ง' }] });
  const alive = (role) => ({ when: { family: [{ role, alive: true }] } });
  const who = (c) => kinGaps([c]).map((g) => g.who).join();
  for (const [role, text] of [['disciple', '{ชื่อศิษย์}แวะมาหา'], ['disciple', 'ลูกศิษย์ของคุณแวะมาหา'], ['peer', 'เพื่อนรุ่นคนเดิมโทรมา']]) {
    check(`tld393 «${text}» ไม่กั้น = ตก`, who(card(text)) === role, who(card(text)));
    check(`tld393 «${text}» กั้นด้วย ${role} = ผ่าน`, who(card(text, alive(role))) === '');
  }
  const others = ['คืนสู่เหย้าศิษย์เก่าทุกรุ่น', 'ฝากตัวเป็นศิษย์ครู', 'ศิษย์รุ่นหลังยกมือไหว้', 'ศิษย์คุณครูมาเยี่ยม', 'เพื่อนรุ่นเดียวกันโทรมา', 'ไปเป็นเพื่อนรุ่นพี่'];
  for (const text of others) check(`tld393 «${text}» ไม่ใช่คนของเรา`, who(card(text)) === '', who(card(text)));
  const take = card('{ชื่อศิษย์}ยืนรอหน้าบ้าน');
  take.choices[0].family = [{ add: 'disciple' }];
  check('tld393 การ์ดที่รับศิษย์เองเอ่ยชื่อได้', who(take) === '');
  check('tld393 คู่อริ = ตก', who(card('คู่อริเดินผ่านหน้าบ้าน')) === 'rival');
  check('tld393 คู่อริ = ตกแม้มี when.family', who(card('คู่อริเดินผ่านหน้าบ้าน', alive('rival'))) === 'rival');
  check('tld393 คู่อริ = ตกแม้เป็นการ์ดสูญเสีย', who(card('คู่อริมางานศพ', { when: { loss: {} } })) === 'rival');
  const st = { parents: [], kin: [{ role: 'disciple', alive: false }] };
  const open = { locked: [null, null, null, null] };
  check('tld393 ตอนเล่น: ศิษย์ตายแล้วการ์ดยังเอ่ย = จับได้', kinDeadRefs(open, card('{ชื่อศิษย์}แวะมาหา'), st).length === 1);
}

// ใบ 384 เพดานหลอดแก่ (decisions 591): ปีที่ส่วนแก่ขยับ หลอดถูกกดไม่เกิน 0.75 ของสุขภาพธรรมชาติปีนั้น · ส่วนเกินไปเป็นโอกาสตาย other ตรง
// วัดตอนขยับเท่านั้น — สุขภาพธรรมชาติลดทีหลังได้ ค่าสะสมเทียบตอนจบจึงเกินเพดานเอง · ตัวควบคุม: ต้องเจอปีที่ frailOf เกินเพดาน · mutant FRAIL_CAP=1 ต้องตก
{
  const base = loadContent();
  let over = 0, worst = 0;
  for (let k = 0; k < 60 && over < 20; k++) {
    const seed = mixSeed(384, k);
    let fr = 0, hn = 0;
    playLife(seed, base, random, (c, s) => {
      if ((s.frail ?? 0) > fr) worst = Math.max(worst, s.frail / Math.max(hn, s.healthNatural));
      fr = s.frail ?? 0;
      hn = s.healthNatural;
      if (!s.dead && frailOf(s, s.birthYear + s.age, s.age + (s.away ?? 0)) > 0.75) over++;
    });
  }
  check('ใบ 384 เพดานหลอดแก่: ส่วนแก่กดหลอด ≤ 0.75 ของสุขภาพธรรมชาติ', over >= 20 && worst <= 0.75 + 1e-9, `ปีที่เกินเพดาน ${over} · สูงสุด ${worst.toFixed(3)}`);
}

// B159 ป้าย parentFrom: การ์ดที่ when.parent_flags.has ตรงธงที่ทายาทถือ = ป้าย [{flag, tier}] · ไม่ถือธง = การ์ดไม่ออกและไม่มีช่องบนใบไหนเลย
// หน้าจอเช็กแค่ว่ามีช่อง ⇒ ช่องว่าง [] ก็นับว่าพัง
{
  const base = loadContent();
  const src = base.events.find((e) => e.stage === 'วัยรุ่น' && e.type === 'A' && !e.when);
  // ตัดการ์ดจริงที่กั้นด้วย when.parent_flags ออก — pf_probe เป็นการ์ดเดียวที่ขึ้นป้าย (ใบที่มีแค่ตัวคูณไม่ขึ้นป้าย) ผลจึงไม่ขยับตามเนื้อหา
  const content = { ...base, events: [...base.events.filter((e) => !e.when?.parent_flags), { ...src, id: 'pf_probe', multipliers: undefined, weight: 1000, when: { parent_flags: { has: ['smoker'] } } }] };
  const pick = (card) => (card.locked ? card.locked.findIndex((x) => !x) : 0);
  const runWith = (cnt, seed, parentFlags) => {
    const seen = [];
    const p = newLife(seed, cnt);
    playLife(seed, cnt, pick, (c) => seen.push(c), newLife(seed, cnt, { birthYear: p.birthYear, sex: p.sex, region: { name: p.region, ses: p.ses }, cls: p.cls, bonus: {}, parentFlags }));
    return { probe: seen.filter((c) => c.id === 'pf_probe'), keyed: seen.filter((c) => 'parentFrom' in c) };
  };
  // จั่วจากกองสุ่มตามโอกาสต่อปี — เนื้อหาเปลี่ยนแล้วลำดับสุ่มของ seed เดียวอาจไม่จั่ว probe เลย ⇒ หา seed แรกที่ถือธงแล้ว probe ออก (ไม่เจอ = คืน seed 5 ให้เช็กตก)
  const SEEDS = Array.from({ length: 40 }, (_, i) => 5 + i);
  const findSeed = (cnt) => SEEDS.find((s) => runWith(cnt, s, { smoker: 1 }).probe.length > 0) ?? 5;
  const seed = findSeed(content);
  const run = (parentFlags) => runWith(content, seed, parentFlags);
  const none = run({}), smoker = run({ smoker: 1 }), other = run({ heavy_drinker: 1 });
  // ตัวควบคุม: probe ที่ต้องการธงที่ไม่มีใครถือ ⇒ ไม่มี seed ไหนใน 40 ตัวทำให้ probe ออก (ตัวหา seed ไม่เสกการ์ดขึ้นมาเอง)
  const dead = { ...content, events: content.events.map((e) => (e.id === 'pf_probe' ? { ...e, when: { parent_flags: { has: ['pf_nobody_holds'] } } } : e)) };
  check('B159 ตัวควบคุม: probe ต้องธงที่ไม่มีใครถือ ⇒ ไม่มี seed ไหนทำให้ออก', SEEDS.every((s) => runWith(dead, s, { smoker: 1 }).probe.length === 0));
  check('B159 ไม่มีธงพ่อแม่ = การ์ดอ่านธงไม่ออก · ไม่มีช่อง parentFrom', !none.probe.length && !none.keyed.length && !other.probe.length && !other.keyed.length);
  check('B159 ถือธงตรง = การ์ดออก ป้าย [{flag, tier}] เฉพาะใบนั้น', smoker.probe.length > 0 && smoker.keyed.length === smoker.probe.length && JSON.stringify(smoker.probe[0].parentFrom) === '[{"flag":"smoker","tier":1}]');
}

// เป้าชีวิต (life-goal ใบ 02 · ย้ายมาผูกต้นไม้ ft15): ปลดโหนดใหญ่ (b) หรือ keystone (k) ตัวแรกของแขนง = ได้ความสุข goal_joy ครั้งเดียวต่อแขนง · การ์ดตายเล่ารายการ · สกิลจาก skillMap.lifeGoal (id = แขนง)
{
  const base = loadContent();
  const tr = base.tree;
  const joy = levelValue(tr.goal_joy);
  const nodes = Object.entries(tr.nodes);
  const pick = (branch, sizes) => nodes.filter(([, d]) => d.branch === branch && sizes.includes(d.size)).map(([id]) => id);
  const mk = (done, content = base) => { const s = newLife(11, content); s.happiness = 40; s.tree = { cur: null, done: Object.fromEntries(done.map((id) => [id, 20])), yrs: {}, cards: {}, hist: [] }; return s; };
  const [m1, m2] = pick('money', ['b', 'k']);
  const [r1] = pick('rel', ['b', 'k']);
  const [m0] = pick('money', ['s']);
  check('lg02 ค่า goal_joy ใน tree.yaml = ระดับ 2 (+12)', tr.goal_joy === 2 && joy === 12, `${tr.goal_joy} · ${joy}`);
  const none = mk([m0]);
  lifeTreeGoals(none);
  check('lg02 ปลดแต่โหนดเล็ก (s) = ไม่มีรางวัล ไม่มีรายการ', !none.goalsDone && none.happiness === 40, `${none.goalsDone}`);
  const s = mk([m1]);
  lifeTreeGoals(s);
  check('lg02 ปลดโหนดใหญ่/keystone = ความสุข +12 จดแขนง+โหนด', s.happiness === 40 + joy && s.goalsDone.join() === 'money' && s.goalNode.money === m1, `${s.happiness} · ${s.goalsDone} · ${JSON.stringify(s.goalNode)}`);
  // ตัวควบคุม: เนื้อเดียวกันแต่ goal_joy = 0 ⇒ ไม่มีรางวัล ไม่มีรายการ
  const c0 = mk([m1], { ...base, tree: { ...tr, goal_joy: 0 } });
  lifeTreeGoals(c0);
  check('lg02 ตัวควบคุม goal_joy 0 = ไม่ได้รางวัล ไม่มีรายการ', c0.happiness === 40 && !c0.goalsDone, `${c0.happiness} · ${c0.goalsDone}`);
  s.tree.done[m2] = 21;
  lifeTreeGoals(s);
  check('lg02 โหนดใหญ่ตัวที่สองของแขนงเดิม = ไม่ได้รางวัลซ้ำ', s.happiness === 40 + joy && s.goalsDone.length === 1, `${s.happiness} · ${s.goalsDone}`);
  s.tree.done[r1] = 22;
  lifeTreeGoals(s);
  check('lg02 โหนดใหญ่ของอีกแขนง = ได้รางวัลอีกครั้ง · เล่าครบสองรายการ', s.happiness === 40 + 2 * joy && s.goalsDone.join() === 'money,rel' && goalNames(s).join() === [tr.nodes[m1].name, tr.nodes[r1].name].join(), `${s.happiness} · ${goalNames(s)}`);
  check('lg02 ไม่สำเร็จเลย = ไม่มีรายการบนตัว', !newLife(11, base).goalsDone);
}

// ความฝันวัยเด็กบนการ์ดตาย (ใบ 399 · decisions 646) · เดินถึงการ์ดตายจริง ไม่เรียกฟังก์ชันตรง
{
  const base = loadContent();
  const end = (flags, ages = {}, cadetInfo) => {
    const s = newLife(11, base);
    s.age = 40;
    Object.assign(s.flags, flags);
    Object.assign(s.flagAge, ages);
    if (cadetInfo) s.cadetInfo = cadetInfo;
    dieMidYear(s, 'other');
    for (let i = 0; i < 20; i++) {
      const c = nextCard(s);
      if (c.kind === 'death') return (c.dreams ?? []).map((d) => `${d.id}:${d.ok ? 1 : 0}`).join();
      for (let k = 0; k < 6; k++) { try { choose(s, k); break; } catch {} }
    }
    return 'ไม่ถึงการ์ดตาย';
  };
  const is = (name, got, want) => check(name, got === want, got);
  is('399 ไม่เคยฝัน = ไม่มีบรรทัด', end({}), '');
  is('399 ฝันครู + บรรจุ = ★', end({ kru_dream: true, kru_civil: true }), 'kru:1');
  is('399 ฝันครู + เคยเป็นอัตราจ้างแล้วลาออก (ธงถูกล้าง) = ★', end({ kru_dream: true }, { kru_temp: 24 }), 'kru:1');
  is('399 ฝันครู ไม่ได้สอน = ✕', end({ kru_dream: true }), 'kru:0');
  is('399 สอบเตรียมทหารไม่ติด (ธงฝันถูกล้าง) = ✕', end({}, { cadet_dream: 14 }, { tries: 1 }), 'cadet:0');
  is('399 เลิกฝันก่อนสอบ = ✕', end({}, { cadet_dream: 14 }), 'cadet:0');
  is('399 สอบติดและรายงานตัว = ★', end({ cadet_passed: true }, { cadet_dream: 14 }, { tries: 1 }), 'cadet:1');
  is('399 สอบติดแต่สละสิทธิ์ = ★', end({}, { cadet_dream: 14 }, { tries: 1, cadetWon: true }), 'cadet:1');
  is('399 ฝันทั้งสองอย่าง = สองบรรทัด', end({ kru_dream: true }, { cadet_dream: 14 }, { tries: 1 }), 'kru:0,cadet:0');
}

// สกิลจากเป้าชีวิต (life-goal ใบ 03): skillMap.lifeGoal เทียบ id แขนงของต้นไม้ · thaiEarn ให้สกิลเมื่อ st.goalsDone มี id นั้น · ชื่อเป้าชุดเดียวกับการ์ดตายกับสมุด
{
  const { writeFileSync, mkdtempSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { pathToFileURL } = await import('node:url');
  const dir = mkdtempSync(join(tmpdir(), 'lg03-'));
  const mapOf = (body) => { const f = join(dir, `m${Math.random().toString(36).slice(2)}.yaml`); writeFileSync(f, body); return pathToFileURL(f).href; };
  const base = loadContent();
  const ok = loadSkillMap(mapOf('lifeGoal:\n  money: [appraise]\n  rel: [regen]\n'));
  check('lg03 skillMap.lifeGoal รับ id แขนงของต้นไม้', ok.lifeGoal.money?.[0] === 'appraise' && ok.lifeGoal.rel?.[0] === 'regen', JSON.stringify(ok.lifeGoal));
  let threw = '';
  try { loadSkillMap(mapOf('lifeGoal:\n  mid: [appraise]\n')); } catch (e) { threw = String(e.message); }
  check('lg03 โหนดกลาง (mid) ไม่ใช่แขนง ใน lifeGoal ตกด่านโหลด', /lifeGoal\.mid/.test(threw), threw.slice(0, 80));
  threw = '';
  try { loadSkillMap(mapOf('lifeGoal:\n  nope_goal: [appraise]\n')); } catch (e) { threw = String(e.message); }
  check('lg03 id ที่ไม่มีในทะเบียนใน lifeGoal ตกด่านโหลด', /lifeGoal\.nope_goal/.test(threw), threw.slice(0, 80));
  const mk = (goals) => { const s = newLife(11, { ...base, skillMap: ok }); if (goals) s.goalsDone = goals; return s; };
  const ids = (s) => thaiEarn(s).map((x) => x.id);
  check('lg03 เป้าสำเร็จ = ได้สกิลตามตาราง', ids(mk(['money'])).includes('appraise'), ids(mk(['money'])).join());
  const two = ids(mk(['money', 'rel']));
  check('lg03 สำเร็จสองอัน = ได้ทั้งสองสกิล', two.includes('appraise') && two.includes('regen'), two.join());
  check('lg03 ไม่สำเร็จเลย = ไม่ได้สกิลจากเป้า', !ids(mk()).includes('appraise') && !ids(mk()).includes('regen'), ids(mk()).join());
  check('lg03 เป้าที่ตารางไม่ให้สกิล = ไม่ได้ ไม่ตก', ids(mk(['know'])).every((x) => x !== 'appraise' && x !== 'regen'));
  const old = goalNames(mk(['study_hard']));
  check('lg03 เซฟเก่า (id ต้นสายโฟกัสเดิม) ไม่ตก · ข้ามชื่อเป้าที่ไม่มีโหนดรองรับ', old.length === 0, old.join());
  check('lg03 ไม่มีรายการ = ชื่อว่าง', goalNames(mk()).length === 0);
  // ตารางจริง (เจ้าของเคาะ): ทุกเป้ามีสกิล ≥1 และสกิลมีจริง — ทะเบียนตกด่านโหลดอยู่แล้ว ข้อนี้กันตารางว่างกลับมา
  const real = Object.keys(base.skillMap.lifeGoal ?? {});
  check('lg03 ตารางจริงครบ 5 แขนง', real.length === 5, real.join());
}

// โหนดต้นไม้ปลดตัวเลือก (tld 395 · 396): การ์ดเดิมได้ตัวเลือกต่อท้าย เห็นเฉพาะคนปลดโหนด · แถวในตารางผูกโหนดกับการ์ด ย้ายการ์ดต้องแก้ตรงนี้ด้วย
{
  const base = loadContent();
  const UNLOCK = {
    m11: 'milestone_fourth_cycle', m12: 'career_midlife_restart_01', m13: 'age_pill_basket_74', m14: 'h196_checkup_old', m15: 'milestone_benchapet',
    m16: 'milestone_body_signal', m17: 'milestone_fourth_cycle', m18: 'oldh_dementia_01', m19: 'school_elder_roll_01', m20: 'h196_folk_doctor',
    o1: 'bel_teen_grandma_merit', mo4: 'debt_cash_short_01', r3: 'court_meet_friend_01', r7: 'old_reunion_01', k3: 'age_phone_book_78',
    s2: 'h196_exercise_habit', s3: 'h196_checkup_mid', s4: 'mid_crisis_01',
  };
  const TEMPLE = ['m17', 'm19', 'm20'];
  const others = Object.keys(UNLOCK);
  const life = (done, { religion = 'พุทธ', spouse = true } = {}) => {
    const st = newLife(11, base);
    st.religion = religion;
    st.tree = { cur: null, done: Object.fromEntries(done.map((id) => [id, 0])), yrs: {}, cards: {}, hist: [] };
    st.kin = spouse ? [{ role: 'spouse', name: 'ก', alive: true, age: 40, bond: 60, since: 20 }] : [];
    return st;
  };
  const bad = { last: [], on: [], off: [], rel: [] };
  const byTree = (node) => (c) => c.show_if?.tree?.includes(node);
  const pick = (node) => base.events.find((e) => e.id === UNLOCK[node])?.choices.find(byTree(node));
  for (const [node, id] of Object.entries(UNLOCK)) {
    const c = pick(node);
    // การ์ดเดียวรับได้หลายโหนด: ข้อของโหนดต้องอยู่หลังข้อเดิมทั้งหมด และโหนดหนึ่งมีการ์ดเดียว
    const cards = base.events.filter((e) => e.choices?.some(byTree(node))).map((e) => e.id);
    const list = base.events.find((e) => e.id === id)?.choices ?? [];
    if (!c || cards.join() !== id || list.slice(list.indexOf(c)).some((x) => !x.show_if?.tree)) { bad.last.push(`${node} ${cards}`); continue; }
    if (choiceHidden(life([node]), c)) bad.on.push(node);
    if (!choiceHidden(life(others.filter((x) => x !== node)), c)) bad.off.push(node);
    for (const religion of ['อิสลาม', 'คริสต์']) if (choiceHidden(life([node], { religion }), c) !== TEMPLE.includes(node)) bad.rel.push(`${node} ${religion}`);
  }
  check('tld 395/396 ครบ 18 โหนด โหนดละการ์ด ตัวเลือกอยู่ท้ายการ์ด', others.length === 18 && !bad.last.length, bad.last.join(' '));
  // engine บวกบุญของตัวเลือกกับของผลลัพธ์ทั้งคู่ · ตารางที่เคาะคิดบุญจากผลลัพธ์อย่างเดียว
  const real = (m) => [m].flat().some((x) => x && x.cat !== 'neutral');
  const twice = others.filter((node) => real(pick(node)?.merit) && pick(node).outcomes?.some((o) => real(o.merit)));
  check('tld 395 บุญไม่บวกซ้อนระหว่างตัวเลือกกับผลลัพธ์', !twice.length, twice.join(' '));
  check('tld 395/396 ปลดโหนดแล้วเห็นตัวเลือก', !bad.on.length, bad.on.join(' '));
  check('tld 395/396 ปลดครบทุกโหนดยกเว้นตัวนั้น = ไม่เห็น', !bad.off.length, bad.off.join(' '));
  check('tld 395/396 ข้อวัด/สวดมนต์ซ่อนจากอิสลามและคริสต์ ข้ออื่นเห็นทุกศาสนา', !bad.rel.length, bad.rel.join(' '));
  check('tld 395 m11 m17 ไม่มีคู่อยู่ด้วยกัน = ไม่เห็นข้อที่ทำกับคู่', ['m11', 'm17'].every((node) => choiceHidden(life([node], { spouse: false }), pick(node))));
  const court = base.events.find((e) => e.id === UNLOCK.r3).choices;
  const next = (c) => JSON.stringify([c.family, c.schedules]);
  check('tld 396 r3 บอกตรง ๆ เริ่มจีบและนัดการ์ดต่อเท่าข้อเดิม', next(court.at(-1)) === next(court.find((c) => c.id === 'court_friend_stay')));
  // ท่อจริง: การ์ดนัดตามอายุสองใบออกเกือบทุกชีวิต จึงเป็นตัววัดว่า hidden ขึ้นการ์ดตรงกับโหนด
  const show = (done) => {
    let on = 0, all = 0;
    for (let i = 0; i < 20; i++) playLife(mixSeed(395, i), base, random, (c, st) => {
      if (st.trip || (c.id !== UNLOCK.m16 && c.id !== UNLOCK.s3)) return;
      all++;
      if (!c.hidden?.at(-1)) on++;
    }, Object.assign(newLife(mixSeed(395, i), base), { tree: life(done).tree }));
    return [on, all];
  };
  const [on, seen] = show(['m16', 's3']), [off, seen0] = show(['o1']);
  check('tld 395/396 ในชีวิตจริง ปุ่มขึ้นทุกครั้งที่มีโหนด ไม่ขึ้นเลยเมื่อไม่มี', seen >= 20 && seen0 >= 20 && on === seen && off === 0, `มีโหนด ${on}/${seen} · ไม่มี ${off}/${seen0}`);
}

// ประตูเข้าสาย (โฟกัสใบ 04): ตัวเลือกติดป้าย gate ซ่อน (hidden + locked) จนประตูเปิด — ไม่ตัดออก เลขลำดับจึงตรงเนื้อหา · ประตูเปิดจากโฟกัสครบ chain_years · ทายาท · ธงชวน
// การ์ดชวนลงสมัครตอนยังไม่มีตำแหน่ง = ประตูการเมือง · บอทมีนโยบายโฟกัส ~1/3 ตามน้ำ
{
  const base = loadContent();
  const byId = new Map(base.events.map((e) => [e.id, e]));
  const gated = base.events.filter((e) => e.choices.some((c) => c.gate));
  const probe = { id: 'gate_probe', type: 'A', category: 'work_money', stage: 'ทำงาน', years: [2400, 2700], weight: 100000, text: 'probe', choices: [
    { id: 'open', text: 'เปิดกิจการ', gate: 'mo5', merit: [{ cat: 'neutral' }] }, ...[1, 2, 3].map((i) => ({ id: `n${i}`, text: `อื่น ${i}`, merit: [{ cat: 'neutral' }] })),
  ] };
  const content = { ...base, events: [...base.events, probe] };
  const visible = (c) => c.choices.filter((_, i) => !c.hidden?.[i]).length;
  const seen = (prep) => {
    const st = newLife(11, content);
    prep(st);
    let n = null;
    playLife(11, content, (card) => (card.id === 'gate_probe' ? card.choices.length - 1 : random(card, makeRng(1))), (c) => { if (c.id === 'gate_probe') n = visible(c) + (c.hidden?.some((h, i) => h && !c.locked?.[i]) ? 100 : 0); }, st);
    return n;
  };
  check('ใบ 04 ประตูปิด = ตัวเลือกติดประตูไม่ขึ้น (การ์ดยังออก 3 ตัวเลือก)', seen(() => {}) === 3, `${seen(() => {})}`);
  check('ft15 focusYears ครบ chain_years ไม่เปิดประตูแล้ว (สะพานตัด · เซฟเก่าแปลงตอนโหลด)', seen((st) => (st.focusYears = { business: 3 })) === 3);
  check('ใบ 04 ทายาทรับประตูที่รุ่นก่อนเปิด = ขึ้นโดยไม่ต้องสะสมเอง', seen((st) => (st.gates = ['mo5'])) === 4);
  check('ใบ 04 ธงชวน gate:<โหนด> = ขึ้น', seen((st) => (st.flags[GATE_FLAG + 'mo5'] = true)) === 4);
  check('ใบ 10 ปลดโหนดประตู = ตัวเลือกขึ้น', seen((st) => { st.tree = { done: { mo5: 30 }, yrs: {}, cards: {} }; }) === 4);
  check('ใบ 10 ปลดโหนดอื่น (ไม่ใช่โหนดประตู) = ยังซ่อน', seen((st) => { st.tree = { done: { mo3: 30 }, yrs: {}, cards: {} }; }) === 3);
  check('ใบ 10 ล้างโหนดประตูแล้ว = ประตูปิดอีก', seen((st) => { st.tree = { done: {}, gone: { mo5: 30 }, yrs: {}, cards: {} }; }) === 3);
  check('ft15 st.gates/ธง ชื่อโฟกัสเดิมที่ไม่ผ่านการแปลงตอนโหลด = ไม่เปิดประตู (ชื่อเดิมไม่ใช่รหัสโหนดแล้ว)', seen((st) => { st.gates = ['business']; }) === 3 && seen((st) => (st.flags[GATE_FLAG + 'business'] = true)) === 3);

  // ชีวิตจริงทั้งกอง: จำนวนตัวเลือกบนการ์ดที่ติดป้าย = ตามสถานะประตูตอนการ์ดออก · ชีวิตตามน้ำ/ประตูปิดไม่เคยเห็นตัวเลือกประตู
  const N = 1200;
  let wrong = 0, invites = 0, invitesClosed = 0;
  for (let i = 0; i < N; i++) {
    const seed = mixSeed(404, i);
    const bot = BOTS[Object.keys(BOTS)[i % 6]];
    let st0 = null;
    playLife(seed, base, bot, (c, s) => {
      st0 = s;
      const ev = c.kind === 'event' && byId.get(c.id);
      if (ev && ev.choices.some((x) => x.gate)) {
        // ตัวเลือกครบตามเนื้อหา (ลำดับไม่เลื่อน) · ซ่อน = ล็อกด้วยเสมอ · ซ่อนตรงสถานะประตู · ปุ่มจากโหนดต้นไม้ (395/396) ซ่อนเมื่อยังไม่ปลดโหนด
        const noNode = (x) => !!x.show_if?.tree && !x.show_if.tree.every((id) => s.tree?.done?.[id] !== undefined);
        // hide_if ที่ไม่ใช่ประตู/โหนด (ตัวเลือกพ่อค้าแม่ค้าใบ 65 บนการ์ดเดียวกับประตู) ถามเครื่องยนต์ · โหนดยังเช็กแยกเอง
        const ownRule = (x) => !x.show_if?.tree && choiceHidden(s, x);
        const shut = ev.choices.map((x) => (!!x.gate && ![x.gate].flat().some((id) => lifeGateOpen(s, id))) || noNode(x) || ownRule(x));
        if (c.choices.length !== ev.choices.length || shut.some((h, k) => h !== !!c.hidden?.[k] || (h && !c.locked?.[k]))) wrong++;
      }
      if (/^office_/.test(c.id ?? '') && !s.office) { invites++; if (!lifeGateOpen(s, OFFICE_GATE)) invitesClosed++; }
    });
  }
  check('ใบ 04 ตัวเลือกบนการ์ดติดป้าย: ครบตามเนื้อหา · ซ่อน+ล็อกตรงสถานะประตู (ทั้งกอง)', wrong === 0, `ไม่ตรง ${wrong}`);
  // ชวนในชีวิตสุ่มหายาก (เลขขยับตามลำดับสุ่มเมื่อเพิ่มการ์ด) — ส่วน "ต้องมีตัวอย่าง" วัดจากชีวิตที่เปิดประตูไว้ก่อน
  let openInvites = 0;
  for (let i = 0; i < 60; i++) {
    const seed = mixSeed(405, i);
    const st = newLife(seed, base);
    st.gates = [OFFICE_GATE];
    playLife(seed, base, BOTS[Object.keys(BOTS)[i % 6]], (c, s) => { if (/^office_/.test(c.id ?? '') && !s.office) openInvites++; }, st);
  }
  // การ์ดชวนนักธุรกิจออกตามธง own_business + อายุ 46–59 · ตั้งธงตั้งแต่เกิดแทนรอสุ่มเจอ
  let bizLives = 0, bizInvite = 0;
  for (let i = 0; i < 60; i++) {
    const seed = mixSeed(406, i);
    const st = newLife(seed, base);
    st.flags.own_business = true;
    let invited = false;
    playLife(seed, base, BOTS[Object.keys(BOTS)[i % 6]], (c) => { if (c.id === 'biz_politics_invite_01') invited = true; }, st);
    bizLives++; if (invited) bizInvite++;
  }
  check('ใบ 04 การ์ดชวนลงสมัครออกเฉพาะประตูการเมืองเปิด (ประตูปิดไม่ออก)', invitesClosed === 0, `ชวน ${invites} · ประตูปิดแต่ออก ${invitesClosed}`);
  check('ใบ 04 ประตูการเมืองเปิดแล้ว การ์ดชวนออกได้', openInvites > 0, `${openInvites} ครั้ง/60 ชีวิต`);
  check('ใบ 04 นักธุรกิจที่ยังไม่เปิดประตูการเมืองถูกชวนลงการเมือง > 0', bizInvite > 0, `${bizInvite}/${bizLives}`);
}

// ใบ 05a: อาชีพต่างโลกนับปีเต็มด้วยกติกากลาง — สคริปต์บังคับโฟกัสทีละตา ไม่ใช้บอท
{
  const I = await import('../src/engine/isekai.mjs');
  const base = loadContent();
  // plan = [[โฟกัส, ตา], ...] นับตาตั้งแต่ตาที่เปลี่ยนเข้า (ตานั้นไม่นับปีเต็ม) · โฟกัสยังไม่เปิดในวัยนี้ = พักผ่อนรอ ไม่นับตา
  // เหตุการณ์กดตัวเลือกแรก · การ์ดเตือนกดฝืนต่อ ⇒ โฟกัสไม่ถูกเปลี่ยนนอกแผน
  // ใบทางแยก (06c-1): opt.seen เก็บใบที่ผ่าน · opt.go = เลือกแคว้นแรก (ไม่ส่ง = อยู่ที่เดิม) · opt.legacy = ชาติเก่ามีบทบาท
  const planned = (seed, plan, opt = {}) => {
    const isk = I.startIsekai({ seed, legacy: !!opt.legacy });
    let seg = 0, left = plan[0][1];
    const want = () => plan[seg][0];
    const hold = (c) => I.chooseIsekai(isk, isk.focusOffers.includes(want()) ? isk.focusOffers.indexOf(want()) : isk.focusOffers.indexOf('rest'));
    for (let g = 0; g < 3000 && seg < plan.length; g++) {
      const c = I.nextIsekaiCard(isk);
      if (c.step === 'end') return null;
      if (c.step === 'move') {
        opt.seen?.push(c);
        I.chooseIsekai(isk, opt.go ? 0 : c.choices.length - 1);
      } else if (c.step === 'world' || c.step === 'skill' || c.step === 'event') I.chooseIsekai(isk, 0);
      else if (c.step === 'warn') I.chooseIsekai(isk, 1);
      else if (c.step === 'focus') hold(c);
      else if (c.step === 'tick') {
        if (c.years !== 1) return null;
        if (isk.focus === want() && --left === 0 && ++seg < plan.length) left = plan[seg][1];
        if (seg < plan.length && isk.focus !== want()) hold(c);
      }
    }
    return isk;
  };
  // ชาติแรกที่รอดครบแผน (สคริปต์ไม่หนีความตาย) — หาไม่เจอใน 50 seed = โยนให้ด่านพัง (ข้อ "ไม่ได้อาชีพ" จะผ่านลอย ๆ ไม่ได้)
  const run = (plan) => {
    for (let s = 1; s <= 50; s++) {
      const isk = planned(s, plan);
      if (isk) return isk.careers ?? [];
    }
    throw new Error(`ใบ 05a ไม่มีชาติรอดครบแผน ${JSON.stringify(plan)}`);
  };
  const has = (plan, c) => run(plan).includes(c);
  check('ใบ 05a ปีอาชีพต่างโลก = ค่าของโลกต่างโลกเอง (จำนวนเต็ม ≥ 1)', Number.isInteger(I.ISEKAI_CAREER_T.years) && I.ISEKAI_CAREER_T.years >= 1, `${I.ISEKAI_CAREER_T.years}`);
  check('ใบ 05a ปีที่เปลี่ยน + 2 ปีเต็ม = ยังไม่ได้อาชีพ', !has([['sword', 3]], 'swordsman'), run([['sword', 3]]).join(' · '));
  check('ใบ 05a ปีที่เปลี่ยน + 3 ปีเต็ม = นักดาบ', has([['sword', 4]], 'swordsman'));
  check('ใบ 05a สะสมไม่ติดกันครบ 3 = นักดาบ', has([['sword', 3], ['rest', 2], ['sword', 2]], 'swordsman'));
  check('ใบ 05a สลับไปกลับแต่ปีเต็มไม่ครบ = ยังไม่ได้', !has([['sword', 2], ['rest', 2], ['sword', 2]], 'swordsman'));
  const five = [['magic', 'mage'], ['work', 'merchant'], ['explore', 'adventurer'], ['alms', 'priest']];
  check('ใบ 05a อาชีพอื่นครบ 3 ปีเต็มได้ทุกตัว', five.every(([f, c]) => has([[f, 4]], c)), five.filter(([f, c]) => !has([[f, 4]], c)).map(([, c]) => c).join(' · ') || 'ครบ');
  check('ใบ 05a ต้นทางรวมกัน (ทำงาน 2 + เดินทาง 2 ไม่ใช่สายเดียวกัน) ไม่ได้', !has([['work', 3], ['roam', 3]], 'merchant') && !has([['work', 3], ['roam', 3]], 'adventurer'));
  // ตัวควบคุมฝั่งตก: เกณฑ์ปี ∞ ⇒ ไม่มีใครได้อาชีพ (ด่านข้างบนจับได้)
  const keep = I.ISEKAI_CAREER_T.years;
  I.ISEKAI_CAREER_T.years = Infinity;
  const inf = run([['sword', 20]]);
  I.ISEKAI_CAREER_T.years = keep;
  check('ใบ 05a ตัวควบคุม: เกณฑ์ ∞ = 0 อาชีพ', inf.length === 0, inf.join(' · '));

  const C = await import('../src/engine/continent.mjs');
  // ใบ 06c-1 ย้ายแคว้น: ใบทางแยกมาหลังตาที่สำรวจครบปีเต็ม ⇒ ดูการ์ดต่อจนถึงใบตาถัดไป · แผนนับตาที่เปลี่ยนเข้าด้วย (ปีเต็ม = ตา − 1)
  const moved = (plan, opt = {}) => {
    for (let s = 1; s <= 50; s++) {
      const seen = [];
      const isk = planned(s, plan, { ...opt, seen });
      if (!isk) continue;
      for (let g = 0; g < 10; g++) {
        const c = I.nextIsekaiCard(isk);
        if (c.step === 'tick' || c.step === 'end') break;
        if (c.step === 'move') {
          seen.push(c);
          I.chooseIsekai(isk, opt.go ? 0 : c.choices.length - 1);
        } else I.chooseIsekai(isk, c.step === 'warn' ? 1 : 0);
      }
      return { isk, seen };
    }
    throw new Error(`ใบ 06c-1 ไม่มีชาติรอดครบแผน ${JSON.stringify(plan)}`);
  };
  const M = I.CONT_MOVE;
  const one = moved([[M.focus, M.years]]);
  check(`ใบ 06c-1 สำรวจ ${M.years - 1} ปีเต็ม = ยังไม่มีทางแยก`, one.seen.length === 0, `${one.seen.length} ใบ`);
  const two = moved([[M.focus, M.years + 1]]);
  const card = two.seen[0];
  check(`ใบ 06c-1 สำรวจ ${M.years} ปีเต็ม = ใบทางแยก 1 ใบ · แคว้นติดกัน ≤ ${M.offers} + อยู่ที่เดิม`, two.seen.length === 1 && card.choices.length >= 2 && card.choices.length <= M.offers + 1 && !two.isk.moves, `${two.seen.length} ใบ · ${card?.choices.join(' / ')}`);
  const born = two.isk.region;
  const go = moved([[M.focus, M.years + 1]], { go: true });
  const m = go.isk.moves?.[0];
  check('ใบ 06c-1 เลือกแคว้น = ย้ายไปแคว้นติดกัน · หน้าต่างสถานะเห็นแคว้นใหม่', !!m && m.from === born && C.contNeighbors(born).includes(m.to) && go.isk.region === m.to && I.isekaiStatus(go.isk).world.endsWith(C.CONT_REGIONS[m.to].name), JSON.stringify(m ?? null));
  // ไม่ย้าย = นับใหม่: สำรวจต่ออีก years − 1 ปีเต็มยังไม่มาซ้ำ · ครบ years ปีเต็มมาอีกใบ
  const stayShort = moved([[M.focus, M.years + 1], [M.focus, M.years - 1]]);
  const stayFull = moved([[M.focus, M.years + 1], [M.focus, M.years]]);
  check('ใบ 06c-1 อยู่ที่เดิม = ตัวนับเริ่มใหม่ (ไม่ยื่นซ้ำทุกปี)', stayShort.seen.length === 1 && stayFull.seen.length === 2, `${stayShort.seen.length} · ${stayFull.seen.length} ใบ`);
  const rest = moved([['rest', M.years + 6]]);
  check('ใบ 06c-1 ไม่สำรวจ = ไม่มีใบทางแยก', rest.seen.length === 0, `${rest.seen.length} ใบ`);
  const old = moved([[M.focus, M.years + 6]], { legacy: true });
  check('ใบ 06c-1 ชาติเก่า (มีบทบาท) ไม่มีใบทางแยก', !!old.isk.role && old.seen.length === 0, `${old.seen.length} ใบ`);
  // ตัวควบคุมฝั่งตก: เกณฑ์ปี ∞ ⇒ ไม่มีใบทางแยก (ด่าน 2 ปีเต็มข้างบนจับได้)
  const keepM = M.years;
  M.years = Infinity;
  const never = moved([[M.focus, keepM + 6]]);
  M.years = keepM;
  check('ใบ 06c-1 ตัวควบคุม: เกณฑ์ ∞ = 0 ใบทางแยก', never.seen.length === 0, `${never.seen.length} ใบ`);

  // ใบ 06c-2 กองทวีป: ด่าน contDeckWrong (harness/continent.mjs · ตัวเดียวกับ harness/isekai) ต้องจับตัวกรองแกนที่เปิดทิ้ง
  // เล่นกดตัวเลือกแรกที่ไม่ล็อกทุกใบ (ทางแยก = ย้าย ⇒ แคว้นเปลี่ยนกลางชาติ) · ตัดสินด้วยแคว้นตอนที่การ์ดออก
  const { contDeckWrong } = await import('../harness/continent.mjs');
  const deckRun = (legacy = false, n = 400) => {
    let wrong = 0, seen = 0;
    for (let s = 1; s <= n; s++) {
      const isk = I.startIsekai({ seed: s, legacy });
      for (let g = 0; g < 400; g++) {
        const c = I.nextIsekaiCard(isk);
        if (c.step === 'end') break;
        const ev = c.step === 'event' && I.ISEKAI_EVENTS.find((e) => e.id === c.id);
        if (ev && (ev.regions || ev.dispute || ev.power)) {
          seen++;
          if (contDeckWrong(isk, ev, isk.region)) wrong++;
        }
        if (c.choices.length) I.chooseIsekai(isk, c.step === 'warn' ? 1 : Math.max(0, (c.locked ?? []).findIndex((x) => !x)));
      }
    }
    return { wrong, seen };
  };
  const deckReal = deckRun();
  check('ใบ 06c-2 กองทวีปมาถูกแคว้น/ชาติ', deckReal.seen > 0 && deckReal.wrong === 0, `เห็น ${deckReal.seen} · ผิดที่ ${deckReal.wrong}`);
  const deckOld = deckRun(true);
  check('ใบ 06c-2 ชาติเก่า (มีบทบาท) ไม่เห็นกองทวีป', deckOld.seen === 0, `${deckOld.seen} ใบ`);
  // ตัวควบคุมฝั่งตก: เปิดตัวกรองทีละกอง ⇒ การ์ดกองนั้นออกผิดที่ ด่านข้างบนต้องเห็น
  for (const k of Object.keys(I.CONT_DECK)) {
    const keepFit = I.CONT_DECK[k].fit;
    I.CONT_DECK[k].fit = () => true;
    const open = deckRun();
    I.CONT_DECK[k].fit = keepFit;
    check(`ใบ 06c-2 ตัวควบคุม: เปิดตัวกรอง ${k} ⇒ ผิดที่ > 0`, open.wrong > 0, `ผิดที่ ${open.wrong}`);
  }

  // ใบ 88 ข่าวสงครามชิงบัลลังก์ 2 รุ่น · ตัดสินใกล้/ไกลจากแผนที่เอง ไม่เรียกตัวช่วยของ engine
  const levy = I.ISEKAI_EVENTS.find((e) => e.id === 'cd_throne_war_levy');
  const newsRun = () => {
    let near = 0, far = 0, wrong = 0;
    for (let s = 1; s <= 4000; s++) {
      const isk = I.startIsekai({ seed: s });
      if (isk.nation?.dispute !== 'throne_war') continue;
      for (let g = 0; g < 400; g++) {
        const c = I.nextIsekaiCard(isk);
        if (c.step === 'end') break;
        if (c.id === levy.id && c.step === 'event') {
          const close = isk.nation.powers.falling.some((id) => id === isk.region || C.contNeighbors(isk.region).includes(id));
          if (close) near++;
          else far++;
          if (c.text.includes('หอบที่นอน') !== close || c.text.includes('พ่อค้าเกลือ') === close || c.text.includes('{')) wrong++;
          break;
        }
        if (c.choices.length) I.chooseIsekai(isk, c.step === 'warn' ? 1 : Math.max(0, (c.locked ?? []).findIndex((x) => !x)));
      }
    }
    return { near, far, wrong };
  };
  const news = newsRun();
  check('ใบ 88 อยู่ในหรือติดแคว้นขาลงได้ข่าวรุ่นใกล้ · ที่เหลือรุ่นไกล', news.near > 0 && news.far > 0 && news.wrong === 0, `ใกล้ ${news.near} · ไกล ${news.far} · ผิด ${news.wrong}`);
  const keepNear = levy.near;
  delete levy.near;
  const flat = newsRun();
  levy.near = keepNear;
  check('ใบ 88 ตัวควบคุม: ถอดรุ่นใกล้ ⇒ ผิด > 0', flat.wrong > 0, `ผิด ${flat.wrong}`);
}

// B41 ทายาทได้นิสัยเดียวกับพ่อแม่ ≤ 50% (ใบ: สืบทอดโอกาสเล็กน้อย ไม่ใช่ได้แน่) · นับเฉพาะทายาทที่พ่อแม่มีนิสัยและถึงอายุล็อก
// ตัวควบคุม heir_nature 0 (คืนใน ft15): ทายาทรับแต้มนิสัยพ่อแม่ตอนเกิด (heir.nature × heir_nature) · seed เดียวกัน ปิดแต้ม ⇒ ทายาทนิสัยเดียวกันลดลง
{
  const content = loadContent();
  const heirs = (n) => {
    let same = 0, all = 0;
    for (const bot of Object.values(BOTS)) {
      for (let i = 0; i < n; i++) {
        const seed = mixSeed(1, i * 7919);
        const { state: parent } = playLife(seed, content, bot);
        if (!parent.nature) continue;
        let seen;
        playLife(mixSeed(1, i * 7919 + 1), content, bot, (card) => {
          if (card.kind === 'result' && 'nature' in card) seen = card.nature ?? null;
        }, nextLife(playAfterlife(parent, bot)));
        if (seen === undefined) continue;
        all++;
        if (seen === parent.nature) same++;
      }
    }
    return { same, all, pct: all ? (same / all) * 100 : 0 };
  };
  const real = heirs(160);
  check('B41 ทายาทได้นิสัยเดียวกับพ่อแม่ ≤ 50%', real.all >= 50 && real.pct <= 50, `${real.same}/${real.all} = ${f2(real.pct)}%`);
  const keep = content.nature.heir_nature;
  content.nature.heir_nature = 0;
  const zero = heirs(160);
  content.nature.heir_nature = keep;
  check('B41 ตัวควบคุม: heir_nature 0 ⇒ ทายาทนิสัยเดียวกันลดลง', zero.all === real.all && zero.same < real.same, `${zero.same}/${zero.all} = ${f2(zero.pct)}% · จริง ${real.same}`);
}

// ใบ 06a: ด่านทวีปจับตัวสุ่ม/แผนที่ที่พังได้ (ตัวควบคุม) — ป้อนของพังเข้า contChecks ตรง ๆ ไม่แก้ข้อมูลจริง
{
  const { contChecks } = await import('../harness/continent.mjs');
  const C = await import('../src/engine/continent.mjs');
  const failed = (o, label) => contChecks({ n: 300, ...o }).some((r) => !r.ok && r.label.startsWith(label));
  const real = contChecks({ n: 3000 }).filter((r) => !r.ok);
  check('ใบ 06a ข้อมูลจริงผ่านทุกด่าน (n3000 · n300 ข้อพิพาท ±2 จุดแกว่งเกิน)', real.length === 0, real.map((r) => r.label).join(' · '));
  check('ใบ 06a ตัวควบคุม: เส้นทางหายหนึ่งทิศ → ด่านสมมาตรตก', failed({ near: (id) => (id === 'coralis' ? [] : C.contNeighbors(id)) }, 'แผนที่สมมาตร'));
  check('ใบ 06a ตัวควบคุม: ไม่มีมหาอำนาจ → ด่านขั้วอำนาจตก', failed({ nation: (s) => { const x = C.contNation(s); return { ...x, powers: { ...x.powers, major: undefined } }; } }, 'ขั้วอำนาจ'));
  check('ใบ 06a ตัวควบคุม: เผ่านอกรายการแคว้น → ด่านเกิดตก', failed({ birth: (rng) => ({ ...C.contBirth(rng), race: 'dragonkin' }) }, 'เกิดได้ทุกแคว้น'));
}

// ค่าซ้อนทับ (โลกซ้อนทับ ใบ 08): เกิดกลับหลังชาติต่างโลก +1 · ทริปกลับบ้าน +1 · ไม่ข้ามโลก/เริ่มตระกูลใหม่ = 0 และไม่มีช่องในสถานะ
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const fresh = newLife(mixSeed(1, 801), content);
  const o = {};
  E.overlapStep(o);
  E.overlapStep(o);
  check('ค่าซ้อนทับ: ตระกูลใหม่ = 0 ไม่มีช่อง · ขึ้นทีละ 1', E.overlapOf(fresh) === 0 && !('overlap' in fresh) && E.overlapOf(null) === 0 && o.overlap === 2);
  const P = (id) => E.PATHS.findIndex((p) => p.id === id);
  // ทางเกิด: ชาติไทยเลือก want · กลับจากต่างโลกเลือกเกิดใหม่โลกเดิม · การ์ดอื่นกดตัวเปิดตัวแรก
  const walk = (st, want) => E.playAfterlife(st, (card, rng, af) => (card.kind === 'path' ? (af.from ? P('reborn') : want) : Math.max(0, (card.locked ?? []).findIndex((x) => !x))));
  const { state } = playLife(mixSeed(1, 802), content, BOTS.สุ่ม);
  const stay = walk(state, P('reborn'));
  const away = walk(playLife(mixSeed(1, 802), content, BOTS.สุ่ม).state, P('isekai'));
  const back = E.nextLife(away);
  const backV = back.overlap;
  const again = walk(playLife(back.seed, content, BOTS.สุ่ม, null, back).state, P('isekai'));
  // รอบสอง: เข้าต่างโลกซ้ำหลังเคยออก +1 แล้วเกิดกลับอีก +1 ⇒ 1 + 2
  check('ค่าซ้อนทับ: เกิดกลับหลังชาติต่างโลก +1 ส่งต่อทายาท · เข้าต่างโลกซ้ำ +1 · เกิดในโลกปกติต่อกันไม่มีช่อง', !('overlap' in stay.heir) && !('overlap' in E.nextLife(stay)) && away.heir.overlap === 1 && backV === 1 && again.heir.overlap === 3, `${E.overlapOf(stay.heir)} · ${away.heir.overlap} · ${again.heir.overlap}`);
  const tripBot = Object.assign((card, rng, h) => (card.entry ? E.ENTRY.accept : BOTS.สุ่ม(card, rng, h)), { isekai: true, trip: (card, rng) => card.choices.map((_, k) => k).filter((k) => !card.locked?.[k])[0] });
  // ค่าที่ควรได้ = ทริปกลับบ้าน + ทริปที่เริ่มหลังเคยกลับบ้านแล้ว (เข้าต่างโลกซ้ำ) · ทริปหลงไม่ได้กลับ
  const want = (trips) => trips.reduce((a, t) => ({ v: a.v + (a.left ? 1 : 0) + (t.home ? 1 : 0), left: a.left || !!t.home }), { v: 0, left: false }).v;
  let tHome = null, tLost = null, tAgain = null;
  for (let i = 0; i < 300 && !(tHome && tLost && tAgain); i++) {
    const r = playLife(mixSeed(1, 9000 + i), content, tripBot).state;
    const t = r.trips ?? [];
    const got = [want(t), E.overlapOf(r)];
    if (t.some((x) => x.home) && !tHome) tHome = got;
    if (r.tripLost && !tLost) tLost = got;
    if (t.findIndex((x) => x.home) >= 0 && t.findIndex((x) => x.home) < t.length - 1 && !tAgain) tAgain = got;
  }
  const same = (x) => !!x && x[0] === x[1];
  check('ค่าซ้อนทับ: ทริปกลับบ้าน +1 · ทริปหลงไม่นับ · ทริปหลังเคยกลับ (เข้าซ้ำ) +1', same(tHome) && same(tLost) && same(tAgain), `กลับ ${tHome ?? 'ไม่เจอ'} · หลง ${tLost ?? 'ไม่เจอ'} · เข้าซ้ำ ${tAgain ?? 'ไม่เจอ'}`);
}

// ขั้นค่าซ้อนทับ (ใบ 09): การ์ดอ่านขั้น ไม่อ่านค่าดิบ · ขั้น 1 = ค่า 1 · ขึ้นขั้นกลางชีวิตแล้วเงื่อนไขเห็นทันที · ตัวคูณยกกำลังตามขั้น
{
  const E = await import('../src/engine/index.mjs');
  const st = newLife(mixSeed(1, 803), loadContent());
  const rumor = { overlap_stage: [1, 2] };
  const before = [E.overlapStageOf(st), E.whenOk(st, rumor), E.poolMultiplier(st, { overlap_stage: 3 })];
  E.overlapStep(st);
  const after = [E.overlapStageOf(st), E.whenOk(st, rumor), E.poolMultiplier(st, { overlap_stage: 3 }), E.poolMultiplier(st, { overlap_stage: 0 })];
  check('ขั้นค่าซ้อนทับ: ค่า 0 = ขั้น 0 การ์ดขั้น 1 ไม่ออก ตัวคูณ ×1', before.join() === '0,false,1', before.join());
  check('ขั้นค่าซ้อนทับ: ขึ้นค่ากลางชีวิต → ขั้น 1 การ์ดออกได้ทันที ตัวคูณ ×3 · ตัวคูณ 0 ปิดการ์ด', after.join() === '1,true,3,0', after.join());
  st.overlap = 1e6;
  const edge = [0, 1, 2, 5, 6, 11, 12].map((v) => { st.overlap = v; return E.overlapStageOf(st); });
  st.overlap = 1e6;
  check('ขั้นค่าซ้อนทับ: เกณฑ์ใบ 16 [0,1,2,6,12] ขอบแต่ละขั้นถูก · ค่าสูงมาก = ขั้น 4', E.OVERLAP_STAGE_MIN.join() === '0,1,2,6,12' && edge.join() === '0,1,2,2,3,3,4' && E.overlapStageOf(st) === 4, `${edge.join()} · ${E.overlapStageOf(st)}`);
}

// โลกซ้อนทับ: การ์ดมอนสเตอร์หลงเข้าภูมิ + บรรทัดสภาพโลกบนการ์ดฉากภูมิ
{
  const E = await import('../src/engine/index.mjs');
  const { REALM_WORLD, REALM_WORLD_STAGE, REALMS } = await import('../src/engine/afterlife.mjs');
  const content = loadContent();
  const RAID = /_raid_/;
  const scene = (realm, stage, i, path = 'reborn') => {
    const st = newLife(mixSeed(1, 5200 + i), content);
    Object.assign(st, { age: 60, dead: true, overlap: E.OVERLAP_STAGE_MIN[stage] });
    const af = E.startAfterlife(st);
    Object.assign(af, { verdict: { realm: REALMS.find((r) => r.id === realm), net: 0, x: 0 }, path, i: af.steps.indexOf('scene') });
    return E.nextAfterCard(af);
  };
  const many = (realm, stage, path) => Array.from({ length: 60 }, (_, i) => scene(realm, stage, i, path));
  const RAIDED = ['hell', 'peta', 'beast', 'deva'];
  const by = RAIDED.map((r) => [1, 2, 3, 4].map((k) => many(r, k).filter((c) => RAID.test(c.id)).length));
  check('บุกภูมิ: ขั้น 1 ไม่ออก · ขั้น 2 ขึ้นไปออกครบสี่ภูมิและยังเหลือฉากเดิม · ขั้น 4 ถี่กว่าขั้น 2', by.every(([a, b, c, d]) => a === 0 && b > 0 && c > 0 && b < 60 && d < 60 && d > b), JSON.stringify(by));
  check('บุกภูมิ: ภูมิมนุษย์กับทางเกิดเป็นลูกหลานไม่มี', [...many('human', 4), ...many('hell', 4, 'child')].every((c) => !RAID.test(c.id)));
  const all = [...RAIDED, 'human'].flatMap((r) => [0, 2, 3, 4].flatMap((k) => many(r, k).map((c) => ({ r, k, c }))));
  const bad = all.filter(({ r, k, c }) => c.note !== (k >= REALM_WORLD_STAGE && !RAID.test(c.id) ? REALM_WORLD[r] : undefined));
  check('สภาพโลกปรโลก: ขั้น 3 ขึ้นไปทุกฉากภูมิมีบรรทัดของภูมินั้น · ขั้นต่ำกว่าและการ์ดบุกไม่มี', !bad.length && all.some((x) => x.c.note), JSON.stringify(bad[0] ?? ''));
  check('สภาพโลกปรโลก: ทางเกิดเป็นลูกหลานไม่มีบรรทัดนี้', many('hell', 4, 'child').every((c) => c.note === undefined));
}

// กองนรก (tld113): กรองตามหมวดบาป · ปีแรกเป็นหมวดหนักสุดที่มีใบ · ไม่ซ้ำจนหมดกอง · หมวดไม่มีใบได้กองกลาง
{
  const E = await import('../src/engine/index.mjs');
  const { REALMS } = await import('../src/engine/afterlife.mjs');
  const { SIN_CATS } = await import('../src/engine/merit.mjs');
  const content = loadContent();
  const inHell = content.events.filter((e) => e.stage === 'ระหว่างชาติ' && e.scene === 'loop' && (!e.realm || e.realm.includes('hell')));
  const byId = new Map(inHell.map((e) => [e.id, e]));
  const own = new Set(inHell.flatMap((e) => e.punish ?? []));
  const bare = SIN_CATS.filter((c) => !own.has(c));
  // เล่นวงนรกยาว ๆ คืน id การ์ดตามลำดับ · คืนชีวิตทิพย์ทุกปีให้วงไม่จบก่อนกองหมด
  const walk = (byCat, seed, years) => {
    const st = newLife(mixSeed(113, seed), content);
    Object.assign(st, { age: 60, dead: true });
    st.ledger.byCat = { ...byCat };
    const af = E.startAfterlife(st);
    Object.assign(af, { verdict: { realm: REALMS.find((r) => r.id === 'hell'), net: -10, x: 0 }, path: 'reborn', i: af.steps.indexOf('loop') });
    const ids = [];
    for (let guard = 0; ids.length < years && guard < years * 3; guard++) {
      const card = E.nextAfterCard(af);
      if (card.kind === 'scene') {
        ids.push(card.id);
        Object.assign(af.loop, { years: years + 1, health: 100 });
        E.chooseAfter(af, 0);
      }
    }
    return ids;
  };
  const runs = (byCat, n, years) => Array.from({ length: n }, (_, i) => walk(byCat, i, years));
  const punishOf = (id) => byId.get(id)?.punish;

  const two = { greed_harm: 3, adultery: 2 };
  const seen2 = runs(two, 40, 25).flat();
  const wrong = seen2.filter((id) => punishOf(id) && !punishOf(id).some((c) => two[c]));
  check('กองนรก: ใบทัณฑ์ออกเฉพาะหมวดบาปที่แบกมา และกองกลางยังออก', !wrong.length && ['greed_harm', 'adultery'].every((c) => seen2.some((id) => punishOf(id)?.includes(c))) && seen2.some((id) => !punishOf(id)), wrong[0] ?? `${seen2.length} ใบ`);

  const firsts = (byCat) => runs(byCat, 60, 1).map((r) => r[0]);
  const only = (byCat, cat) => firsts(byCat).filter((id) => !punishOf(id)?.includes(cat));
  const off = [...only({ greed_harm: 10, adultery: 3 }, 'greed_harm'), ...only({ greed_harm: 3, adultery: 10 }, 'adultery')];
  check('กองนรก: ปีแรกเป็นหมวดบาปหนักสุด', !off.length, off[0] ?? '');
  const overBare = only({ [bare[0]]: 100, greed_harm: 1 }, 'greed_harm');
  check('กองนรก: หมวดหนักสุดที่ไม่มีใบ ข้ามไปหมวดหนักสุดที่มีใบ', !overBare.length, `${bare[0]} · ${overBare[0] ?? ''}`);

  // ใบ again คุมรอบด้วย ACQ_MAX เอง ไม่นับ · ใบ meet ออกได้ครั้งเดียวต่อวง จึงหายจากรอบสอง
  const fits = (byCat) => inHell.filter((e) => !e.again && (!e.punish || e.punish.some((c) => byCat[c])) && !e.when && (!e.depth || e.depth === 'shallow'));
  const size = fits(two).length;
  const loops = runs(two, 40, size * 3).map((r) => r.filter((id) => !byId.get(id).again));
  const early = loops.filter((r) => new Set(r.slice(0, size)).size !== size);
  const twice = loops.flatMap((r) => r.filter((id, i) => id === r[i - 1]));
  check('กองนรก: ไม่ซ้ำจนหมดกอง และไม่ออกใบเดิมติดกัน', size > 8 && !early.length && !twice.length, `กอง ${size} · วงที่ซ้ำก่อนหมด ${early.length}/40 · ติดกัน ${twice.length}`);

  const none = bare.map((cat) => ({ cat, ids: runs({ [cat]: 5 }, 10, 12).flat() }));
  const leaked = none.filter(({ ids }) => ids.length !== 120 || ids.some((id) => punishOf(id)));
  check('กองนรก: 6 หมวดที่ไม่มีใบของตัวเองได้กองกลาง', bare.length === 6 && !leaked.length, `${bare.join(' ')} · ตก ${leaked.map((x) => x.cat).join(' ')}`);

  // กติกาตอนกองใกล้หมด · วางกอง (seen) เองแล้วจั่วใบเดียว เพราะเดินธรรมดาเพดาน ACQ_MAX บังผลของใบ again
  const MEET = 'after_loop_hell_meet_01';
  const AGAIN = 'after_loop_hell_again_01';
  const pile = fits(two).filter((e) => !e.again).map((e) => e.id);
  const open = (seed) => {
    const st = newLife(mixSeed(113, seed), content);
    Object.assign(st, { age: 60, dead: true });
    st.ledger.byCat = { ...two };
    const af = E.startAfterlife(st);
    Object.assign(af, { verdict: { realm: REALMS.find((r) => r.id === 'hell'), net: -10, x: 0 }, path: 'reborn', i: af.steps.indexOf('loop') });
    return af;
  };
  const scene = (af, pick = 0) => {
    for (let guard = 0; guard < 5; guard++) {
      const card = E.nextAfterCard(af);
      if (card.kind !== 'scene') continue;
      Object.assign(af.loop, { years: 99, health: 100 });
      E.chooseAfter(af, pick);
      return card.id;
    }
  };
  // ใบแรกไปตามปกติ · วางให้เหลือใบคนรู้จักใบเดียว แล้วเลือกทางที่จำไว้ = ใบ again ออกได้
  const met = (seed) => {
    for (let pick = 0; pick < 4; pick++) {
      const af = open(seed);
      scene(af);
      af.loop.seen = pile.filter((id) => id !== MEET);
      if (scene(af, pick) === MEET && af.loop.known?.some((k) => k.id === MEET && k.memo)) return af;
    }
    throw new Error('เทสกองนรก: ไม่ได้คนรู้จักที่จำไว้');
  };
  const draws = (n, seen, make) => Array.from({ length: n }, (_, i) => {
    const af = make(i);
    af.loop.seen = [...seen];
    return scene(af);
  });
  const last = pile.filter((id) => id !== MEET);
  const lone = draws(60, [...last, AGAIN], met);
  check('กองนรก: ใบ again ไม่ถูกกันด้วยกองกันซ้ำ', lone.includes(AGAIN), `${lone.filter((id) => id === AGAIN).length}/60`);
  const spent = draws(60, pile, met);
  check('กองนรก: ใบ again ยังออกได้ไม่ขวางการเริ่มกองใหม่', spent.some((id) => id !== AGAIN), `ได้ใบ again ${spent.filter((id) => id === AGAIN).length}/60`);
  const restart = draws(300, pile, (i) => { const af = open(i); scene(af); return af; });
  check('กองนรก: เริ่มกองใหม่กันแค่ใบล่าสุด', !restart.includes(pile.at(-1)) && restart.includes(pile.at(-2)) && restart.includes(pile.at(-3)), `ใบรองสุดท้าย ${restart.filter((id) => id === pile.at(-2)).length} · ใบที่สาม ${restart.filter((id) => id === pile.at(-3)).length}`);
}

// ขุมนรก (tld203): ขุมตัดจากเล่มบาป · ลึกปีมากชีวิตทิพย์ลดช้า · โลกันตร์ปล่อยวางไม่ได้
{
  const E = await import('../src/engine/index.mjs');
  const { REALMS, BOOKS, LOKANTARA, segmentsOf, pitDepth } = await import('../src/engine/afterlife.mjs');
  const content = loadContent();
  const byId = new Map(content.events.filter((e) => e.scene === 'loop').map((e) => [e.id, e]));
  const hell = REALMS.find((r) => r.id === 'hell');
  const ledgerOf = (excess) => ({ sin: BOOKS.sin.at + excess, merit: 0, byCat: {} });
  const segs = [15, 25, 34, 40].map((x) => segmentsOf(ledgerOf(x))[0]);
  check('ใบ 203 บาปหนักขึ้นได้ขุมลึกขึ้นและปีมากขึ้น · เกินอวีจีเป็นโลกันตร์', segs.map((g) => g.pit).join() === `1,4,7,${LOKANTARA}` && segs.every((g, i) => !i || g.years > segs[i - 1].years) && segs[3].step === 5 && !segs[0].step, segs.map((g) => `${g.pit}:${g.years}`).join(' '));

  const enter = (excess, seed, strip = false) => {
    const st = newLife(mixSeed(203, seed), content);
    Object.assign(st, { age: 60, dead: true });
    Object.assign(st.ledger, ledgerOf(excess));
    const af = E.startAfterlife(st);
    const segments = segmentsOf(st.ledger);
    if (strip) for (const g of segments) { delete g.pit; delete g.step; }
    Object.assign(af, { verdict: { realm: hell, net: -10, x: 0, segments }, path: 'reborn', i: af.steps.indexOf('loop') });
    return af;
  };
  const noHealth = (card) => Math.max(0, byId.get(card.id).choices.findIndex((c) => !c.effects?.health && !c.outcomes));
  // คืนชีวิตทิพย์ทุกใบ ให้เห็นกองครบโดยวงไม่จบเร็ว
  const walk = (excess, seed, n) => {
    const af = enter(excess, seed);
    const ids = [];
    for (let guard = 0; ids.length < n && guard < n * 3; guard++) {
      const card = E.nextAfterCard(af);
      if (card.kind !== 'scene') continue;
      ids.push(card.id);
      Object.assign(af.loop, { years: 99, health: 100 });
      E.chooseAfter(af, 0);
    }
    return ids;
  };
  for (const [excess, depth] of [[15, 'shallow'], [22, 'mid'], [28, 'deep']]) {
    const ids = Array.from({ length: 30 }, (_, i) => walk(excess, i, 12)).flat();
    const wrong = ids.filter((id) => byId.get(id).depth && byId.get(id).depth !== depth);
    const own = new Set(ids.filter((id) => byId.get(id).depth === depth));
    check(`ใบ 203 ขุมระดับ ${depth}: ได้ใบของระดับตัวเองกับใบกลาง ไม่ข้ามระดับ`, ids.length === 360 && !wrong.length && own.size === 3 && ids.some((id) => !byId.get(id).depth), `${wrong[0] ?? ''} ใบของระดับ ${own.size}`);
    const af = enter(excess, 1);
    const card = E.nextAfterCard(af);
    const before = af.loop.health;
    E.chooseAfter(af, noHealth(card));
    const drop = before - af.loop.health;
    const want = { shallow: 2, mid: 1.5, deep: 1 }[depth];
    check(`ใบ 203 ขุมระดับ ${depth}: ชีวิตทิพย์ลดปีละ ${want} และมีปุ่มปล่อยวาง`, drop === want && card.letGo !== undefined && card.loop.pit === pitDepthPit(excess), `ลด ${drop} ขุม ${card.loop.pit}`);
  }
  function pitDepthPit(excess) { return segmentsOf(ledgerOf(excess))[0].pit; }

  const af = enter(40, 1);
  const cards = [];
  let refused = false, health = null, moved = false, end = null;
  for (let guard = 0; guard < 40 && end === null; guard++) {
    const card = E.nextAfterCard(af);
    if (card.kind === 'loopEnd') { end = af.loop.end; break; }
    if (card.kind !== 'scene') continue;
    cards.push(card);
    health ??= af.loop.health;
    try { E.chooseAfter(af, card.choices.length); } catch { refused = true; E.chooseAfter(af, 0); }
    moved ||= af.loop.health !== health;
  }
  const years = segmentsOf(ledgerOf(40))[0].years;
  check('ใบ 203 โลกันตร์: เฉพาะใบโลกันตร์ ใบละ 5 ปี อยู่ครบปี ชีวิตทิพย์ไม่ลด ปล่อยวางไม่ได้', cards.length === Math.ceil(years / 5) && cards.every((c) => byId.get(c.id).depth === 'lokantara' && c.letGo === undefined && c.loop.pit === LOKANTARA) && refused && !moved && end === 'served', `${cards.length} ใบ / ${years} ปี · ${end} · ปฏิเสธ ${refused} · ชีวิตทิพย์ขยับ ${moved}`);
  check('ใบ 203 ชื่อภูมิคง "นรก" ทุกขุม', hell.name === 'นรก' && af.verdict.realm.name === 'นรก' && pitDepth(LOKANTARA) === 'lokantara');

  const old = enter(45, 1, true);
  const oc = E.nextAfterCard(old);
  check('ใบ 203 เซฟกลางวงไม่มีช่องขุม: คิดจากบัญชี ไม่ตกโลกันตร์กลางวง', oc.loop.pit === LOKANTARA - 1 && oc.letGo !== undefined, `ขุม ${oc.loop.pit}`);
}

// บรรทัดสภาพโลก (world-overlap 17): ขั้น 3 ขึ้นไปเห็นบนการ์ดเปิดชีวิตและสรุปช่วงวัยตามช่วงที่เพิ่งจบ · ขั้นต่ำกว่าไม่มีช่อง
{
  const content = loadContent();
  const BIRTH = 'ข่าวเกตเปิดเป็นเรื่องปกติแล้ว';
  // คำต้นของประโยคที่เจ้าของเคาะ เขียนซ้ำที่นี่โดยตั้งใจ: สลับช่วงหรือแก้ข้อความ ด่านต้องฟ้อง
  const HEAD = { เด็ก: 'เด็กในซอย', วัยรุ่น: 'ใต้ป้ายรับสมัคร', หนุ่มสาว: 'ป้ายบ้านเช่า', ทำงาน: 'เกตเปิดขวางทาง', กลางคน: 'แม่ค้าตั้งแผง', ชรา: 'ตกค่ำมีเงาคน' };
  const born = (seed, overlap) => {
    const b = newLife(seed, content);
    return newLife(seed, content, { birthYear: b.birthYear, sex: b.sex, region: { name: b.region, ses: b.ses }, cls: b.cls, bonus: {}, parentFlags: {}, overlap });
  };
  const run = (overlap) => {
    const r = { intro: 0, recaps: [] };
    for (let i = 0; i < 12; i++) {
      const seed = mixSeed(17, i);
      playLife(seed, content, BOTS.สุ่ม, (c) => {
        if (c.kind === 'intro' && c.story.some((x) => x.startsWith(BIRTH))) r.intro++;
        if (c.recap) r.recaps.push(c.recap);
      }, born(seed, overlap));
    }
    return r;
  };
  const E_STAGE4 = (await import('../src/engine/index.mjs')).OVERLAP_STAGE_MIN[4];
  for (const overlap of [6, 12]) {
    const r = run(overlap);
    const stages = new Set(r.recaps.map((x) => x.stage));
    // ขั้น 4 โลกสิ้นตั้งแต่ช่วงวัยรุ่น (world-overlap 32) จึงวัดครบ 6 ช่วงได้ที่ขั้น 3 เท่านั้น
    const all = overlap < E_STAGE4;
    check(`world-overlap 17 ค่าซ้อน ${overlap}: การ์ดเปิดชีวิตมีบรรทัดทุกชีวิต · สรุปช่วงวัยได้ประโยคตรงช่วง${all ? 'ครบ 6 ช่วง' : ''}`,
      r.intro === 12 && (all ? stages.size === 6 : stages.size > 0) && r.recaps.every((x) => x.world?.startsWith(HEAD[x.stage])), `${r.intro}/12 · ${[...stages]}`);
  }
  const low = run(5);
  check('world-overlap 17 ค่าซ้อน 5 (ขั้น 2): ไม่มีบรรทัดและไม่มีช่อง world', low.intro === 0 && low.recaps.length > 0 && low.recaps.every((x) => !('world' in x)), `${low.intro} · ${low.recaps.length}`);
}

// ใบตามเกตที่ปล่อยไว้: นัดจากทาง pass ไม่ติดป้ายตารางซ้อน ⇒ ทอยตารางใหม่ไม่ล้าง ไม่กินโควตาซ้อน · ถึงคิวกินโควตาปี 1 · ขั้นไม่ใช่ 3–4 ตอนถึงคิว = ไม่ออก
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const BREACH = 'dungeon_breach_01';
  const gate = content.events.find((e) => e.id === 'overlap_dungeon_01');
  const pass = gate.choices.findIndex((c) => c.id === 'pass');
  const keep = [...E.OVERLAP_STAGE_MIN];
  [2, 3, 4].forEach((i) => { E.OVERLAP_STAGE_MIN[i] = i; });
  try {
    const gaps = new Set();
    let row;
    for (let i = 0; i < 40; i++) {
      const st = newLife(mixSeed(1, 4000 + i), content);
      st.flags.hunter = true;
      st.age = 30;
      st.overlap = 3;
      st.pending = gate;
      E.choose(st, pass);
      row = st.scheduled.find((x) => x.event === BREACH);
      gaps.add(row ? row.age - 30 : -1);
      if (i === 0) {
        E.overlapPlan(st, 1);
        check('ใบตามเกต: ทอยตารางซ้อนใหม่ไม่ล้างนัด · นัดไม่ติดป้ายโควตาซ้อน · id ไม่ขึ้น overlap_', st.scheduled.some((x) => x.event === BREACH) && !row?.overlap && !BREACH.startsWith(E.OVERLAP_PLAN.prefix));
      }
    }
    check('ใบตามเกต: pass นัด 1–2 ปี ออกครบทั้งสองค่า', [...gaps].sort().join() === '1,2', [...gaps].sort().join());
    const due = (overlap) => {
      const st = newLife(mixSeed(1, 4100), content);
      st.flags.hunter = true;
      st.age = 30;
      st.overlap = overlap;
      st.scheduled = [{ event: BREACH, age: 30, from: 29, pick: 'x' }];
      // การ์ดเปิดชีวิตค้างใน due จะออกก่อนและบังนัด
      st.due = [];
      st.advance = false;
      const owed = st.poolOwed ?? 0;
      const card = E.nextCard(st);
      return { id: card.id, owed: (st.poolOwed ?? 0) - owed, done: Boolean(st.done[BREACH]) };
    };
    const at = [1, 2, 3, 4].map(due);
    // ขั้นสุด ชุดจบโลกมาก่อนเรื่องนัดทุกอย่าง (world-overlap 32) ⇒ ใบตามเกตออกได้แค่ขั้น 3
    check('ใบตามเกต: ถึงคิวขั้น 3 ออก กินโควตาปี 1', at[2].id === BREACH && at[2].owed === 1, JSON.stringify(at));
    check('ใบตามเกต: ขั้นสุดชุดจบโลกมาก่อน ไม่กินโควตา', at[3].id === E.WORLD_END.ids[0] && at[3].owed === 0 && !at[3].done, JSON.stringify(at[3]));
    check('ใบตามเกต: ถึงคิวขั้น 1–2 ไม่ออก ไม่กินโควตา', at.slice(0, 2).every((x) => x.id !== BREACH && x.owed === 0 && !x.done), JSON.stringify(at.slice(0, 2)));
  } finally {
    keep.forEach((v, i) => { E.OVERLAP_STAGE_MIN[i] = v; });
  }
}

// ตารางนัดซ้อนทับเคารพ when.age ของใบ (world-overlap ใบ 42): ยัดชีวิตขั้น 3–4 อายุ 14 หลาย seed · นัดนอกช่วงอายุของใบ = ใบไม่มีวันออก
// ต้องมีนัดใบที่ติด when.age จริง (ใบดันเจียน 18+) ไม่งั้นด่านไม่ได้วัดอะไร
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const evOf = (id) => content.events.find((e) => e.id === id);
  let out = 0, aged = 0, plans = 0;
  for (const stage of [3, 4]) {
    for (let i = 0; i < 150; i++) {
      const st = newLife(mixSeed(42, stage * 1000 + i), content);
      st.age = 14;
      E.overlapPlan(st, 0, stage);
      for (const x of st.scheduled.filter((y) => y.overlap)) {
        plans++;
        const r = evOf(x.event).when?.age;
        if (r) aged++;
        if (r && (x.age < r[0] || x.age > r[1])) out++;
      }
    }
  }
  check('ใบ 42 ตารางนัดซ้อนทับขั้น 3–4 อายุ 14: ทุกนัดอยู่ในช่วง when.age ของใบ · มีนัดใบที่ติด age จริง', out === 0 && aged > 0, `นัด ${plans} · ติด age ${aged} · นอกช่วง ${out}`);
}

// ภัยแต่งชนิดใหม่ (world-drift ใบ 223): เหตุที่ใบครบวัยนัดได้ตั้งแต่ 6 ขวบถึง 70 · เหตุที่ไม่ครบคงช่วงเดิม
{
  const E = await import('../src/engine/index.mjs');
  const real = loadContent();
  const names = ['drift_quake', 'drift_blackout', 'drift_locust', 'drift_saltrain'];
  const cards = real.events.filter((e) => names.includes(e.drift_event));
  const gap = names.filter((n) => cards.filter((c) => c.drift_event === n).map((c) => c.when.age.join('-')).sort((a, b) => parseInt(a, 10) - parseInt(b, 10)).join() !== '6-12,13-18,19-30,31-45,46-59,60-120');
  check('ใบ 223 ภัยแต่งสี่เหตุ เหตุละหกใบต่อช่วงวัยกันครบ', cards.length === 24 && !gap.length, `${cards.length} ใบ · ขาด ${gap}`);
  const plans = (events, n) => {
    const out = [];
    for (let i = 0; i < n; i++) {
      const st = newLife(mixSeed(223, i), { ...real, events });
      E.driftPlan(st, 0, 4);
      out.push(...st.scheduled.filter((x) => x.drift));
    }
    return out;
  };
  const byId = new Map(cards.map((c) => [c.id, c]));
  const got = plans(real.events, 600).filter((x) => byId.has(x.event));
  const off = got.filter((x) => x.age < byId.get(x.event).when.age[0] || x.age > byId.get(x.event).when.age[1]).length;
  const young = got.filter((x) => x.age < 15).length, old = got.filter((x) => byId.get(x.event).when.age[0] === 60).length, over = got.filter((x) => x.age > 70).length;
  check('ใบ 223 นัดได้ก่อน 15 · ใบชรานัดได้ · ใบตรงวัยปีที่นัด · อยู่ในช่วง 6–70', off === 0 && young > 0 && old > 0 && over === 0 && got.every((x) => x.age >= 6), `ผิดวัย ${off} · ก่อน15 ${young} · ใบชรา ${old} · เกิน70 ${over}`);
  // ตัวควบคุม: ถอดใบวัยเด็กออก เหตุไม่ครบวัย ต้องกลับไปนัดในช่วงเดิม
  const short = plans(real.events.filter((e) => !(byId.has(e.id) && e.when.age[0] === 6)), 600).filter((x) => byId.has(x.event));
  check('ใบ 223 ตัวควบคุม: เหตุใบไม่ครบวัยคงช่วง 15–70', short.length > 0 && short.every((x) => x.age >= 15 && x.age <= 70), `${short.filter((x) => x.age < 15 || x.age > 70).length}/${short.length}`);
  // ใบขอฝน: ปุ่มร่วมพิธีซ่อนจากอิสลาม/คริสต์ และมีปุ่มคู่ที่เห็นเฉพาะสองศาสนานั้น
  const rain = byId.get('drift_saltrain_mid_01');
  const shown = (religion) => {
    for (let k = 0; k < 80; k++) {
      const st = newLife(mixSeed(223, k), real);
      Object.assign(st, { age: 49, money: 1e6, health: 100, religion, scheduled: [{ event: rain.id, age: 50, drift: true }], queue: [], due: [] });
      for (let i = 0; i < 25 && !st.dead && st.age <= 50; i++) {
        const card = E.nextCard(st);
        if (card.id === rain.id) return rain.choices.map((c) => c.id).filter((id, n) => !card.hidden?.[n] && (id === 'c1' || id === 'c5')).join();
        if (card.choices?.length) E.choose(st, card.choices.findIndex((_, n) => !card.locked?.[n] && !card.hidden?.[n]));
      }
    }
    return 'ไม่ออกใบ';
  };
  const seenBy = ['พุทธ', 'อิสลาม', 'คริสต์'].map((r) => `${r}=${shown(r)}`).join(' ');
  check('ใบ 223 ใบขอฝน: พุทธเห็นปุ่มร่วมลงขัน · อิสลาม/คริสต์เห็นปุ่มผ้าคลุมโอ่งแทน', seenBy === 'พุทธ=c1 อิสลาม=c5 คริสต์=c5', seenBy);
}

// เหตุแต่งหนึ่งเหตุหลายใบตามวัย (world-drift ใบ 489): นัดเป็นเหตุ แล้วหยิบใบตามอายุในปีที่นัด
{
  const E = await import('../src/engine/index.mjs');
  const real = loadContent();
  const proto = real.events.find((e) => e.id.startsWith('drift_'));
  const BANDS = [[15, 29], [35, 49], [50, 70]];
  const cards = BANDS.map((age, k) => ({ ...proto, id: `drift_t489_0${k + 1}`, drift_event: 'drift_t489', when: { age } }));
  const content = { ...real, events: [...real.events.filter((e) => !e.id.startsWith('drift_')), ...cards] };
  const plan = (i, { age = 14, stage = 1, done } = {}) => {
    const st = newLife(mixSeed(489, i), content);
    st.age = age;
    st.drift = stage;
    if (done) st.done[done] = true;
    E.driftPlan(st, 1, stage);
    return st.scheduled.filter((x) => x.drift);
  };
  let many = 0, wrong = 0, late = 0, again = 0;
  const seen = new Set();
  for (let i = 0; i < 200; i++) {
    const got = plan(i, { stage: 4 });
    if (got.length !== 1) many++;
    for (const x of got) {
      seen.add(x.event);
      const band = BANDS[cards.findIndex((c) => c.id === x.event)];
      if (!band || x.age < band[0] || x.age > band[1]) wrong++;
    }
    if (plan(i, { age: 55, stage: 4 }).some((x) => x.event !== cards[2].id || x.age <= 55)) late++;
    again += plan(i, { stage: 4, done: cards[i % 3].id }).length;
  }
  check('ใบ 489 เหตุเดียวสามใบ: ชีวิตละหนึ่งนัด ใบตรงวัยปีที่นัด · ช่วงว่างไม่ถูกนัด · ออกครบสามใบ', many === 0 && wrong === 0 && seen.size === 3, `หลายนัด/ไม่มีนัด ${many} · ผิดวัย ${wrong} · ใบที่เห็น ${seen.size}`);
  check('ใบ 489 อายุ 55 นัดได้เฉพาะใบวัยปลายหลังปีปัจจุบัน', late === 0, `ผิด ${late}`);
  check('ใบ 489 เหตุที่ออกใบหนึ่งแล้วไม่นัดใบอื่นของเหตุเดิม (ทางทริปกลับบ้าน)', again === 0, `นัดซ้ำ ${again}`);
  // การ์ดขั้น 3: ชีวิตขั้นต่ำกว่าต้องไม่นัด และโควตาไปลงเหตุที่ออกได้ · กรองด้วยขั้นจริงของชีวิต ไม่ใช่ stage ของแผน
  const plain = { ...proto, id: 'drift_t489_plain', drift_event: undefined, when: { age: [15, 70] } };
  const high = { ...proto, id: 'drift_t489_high', drift_event: undefined, when: { age: [15, 70], overlap_stage: [3, 4] } };
  const two = { ...real, events: [...real.events.filter((e) => !e.id.startsWith('drift_')), plain, high] };
  const ids = (i, overlap, stage) => {
    const st = newLife(mixSeed(489, i), two);
    st.overlap = overlap;
    E.driftPlan(st, 0, stage);
    return st.scheduled.filter((x) => x.drift).map((x) => x.event).sort().join();
  };
  let lost = 0, reached = 0;
  for (let i = 0; i < 200; i++) {
    for (const stage of [1, 4]) if (ids(i, 1, stage) !== plain.id) lost++;
    if (ids(i, E.OVERLAP_STAGE_MIN[3], 1) === high.id) reached++;
  }
  check('ใบ 489 ชีวิตขั้นต่ำกว่าไม่นัดใบขั้น 3 และไม่เสียโควตา · ถึงขั้น 3 แล้วนัดได้', lost === 0 && reached > 0, `ผิด ${lost} · ถึงขั้นแล้วได้ใบขั้น 3 ${reached}/200`);
  // การ์ดเฉพาะภูมิภาค: ชีวิตนอกภูมิภาคไม่นัดและไม่เสียโควตา
  const region = newLife(mixSeed(489, 0), two).region;
  const local = { ...proto, id: 'drift_t489_local', drift_event: undefined, when: { age: [15, 70], region: [region] } };
  const geo = { ...real, events: [...real.events.filter((e) => !e.id.startsWith('drift_')), plain, local] };
  let off = 0, inside = 0, outside = 0;
  for (let i = 0; i < 400; i++) {
    const st = newLife(mixSeed(489, i), geo);
    E.driftPlan(st, 0, 1);
    const got = st.scheduled.filter((x) => x.drift).map((x) => x.event).join();
    if (st.region === region) inside += got === local.id ? 1 : 0;
    else {
      outside++;
      if (got !== plain.id) off++;
    }
  }
  check('ใบ 489 ชีวิตนอกภูมิภาคไม่นัดใบเฉพาะถิ่นและไม่เสียโควตา · ในภูมิภาคนัดได้', off === 0 && inside > 0 && outside > 0, `ผิด ${off}/${outside} · ในภูมิภาคได้ใบเฉพาะถิ่น ${inside}`);
}

// ภัยท้องถิ่นแต่ง (world-drift ใบ 222): การ์ดจริงภาคละหนึ่งใบ นัดเฉพาะคนภาคนั้นตั้งแต่ชาติที่สอง
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const local = new Map(content.events.filter((e) => e.id.startsWith('drift_local_')).map((e) => [e.id, e]));
  const regions = new Set([...local.values()].flatMap((e) => e.when.region ?? []));
  const seen = new Set();
  let outside = 0, first = 0, off = 0;
  for (let i = 0; i < 3000; i++) {
    const st = newLife(mixSeed(222, i), content);
    E.driftPlan(st, 0, E.driftStageOf(st));
    first += st.scheduled.filter((x) => x.drift).length;
    E.driftPlan(st, 0, 4);
    for (const x of st.scheduled.filter((y) => y.drift && local.has(y.event))) {
      seen.add(x.event);
      if (!local.get(x.event).when.region?.includes(st.region)) outside++;
      if (x.age < 15 || x.age > 70) off++;
    }
  }
  // จับคู่รายใบ: นับแค่จำนวนภาคแล้วสลับภาคสองใบจะยังผ่าน ทั้งที่เรื่องบนดอยไปออกกับคนริมทะเล
  const HOME = { north: 'เหนือ', northeast: 'ตะวันออกเฉียงเหนือ', central: 'กลาง', east: 'ตะวันออก', west: 'ตะวันตก', south: 'ใต้', bkk: 'กรุงเทพฯ และปริมณฑล' };
  const wrong = Object.entries(HOME).filter(([k, v]) => local.get(`drift_local_${k}_01`)?.when.region?.join() !== v).map(([k]) => k);
  check('ใบ 222 ใบของภาคไหนออกภาคนั้น', wrong.length === 0, `ผิดคู่ ${wrong.join(' ') || 0}`);
  check('ใบ 222 เจ็ดใบเจ็ดภาค นัดได้ครบทุกใบ', local.size === 7 && regions.size === 7 && seen.size === 7, `ใบ ${local.size} · ภาค ${regions.size} · นัดได้ ${seen.size}`);
  check('ใบ 222 นัดเฉพาะคนภาคของใบ อายุ 15–70 · ชาติแรกไม่นัด', outside === 0 && off === 0 && first === 0, `ผิดภาค ${outside} · ผิดอายุ ${off} · ชาติแรก ${first}`);
}

// แผงคนในบ้าน (ใบ 481): เรื่องที่ผ่านด้วยกันและสภาพตอนนี้ อ่านอย่างเดียว
{
  const E = await import('../src/engine/index.mjs');
  const { sharedPast, nowLine, memoryKeys, CARD_MEMORY } = await import('../src/engine/shared-past.mjs');
  const content = loadContent();
  const base = () => Object.assign(newLife(481, content), { age: 50, kin: [], log: [] });
  const st = base();
  const born = (age) => st.birthYear + st.age - age;
  const person = (role, id, extra = {}) => ({ id, role, alive: true, born: born(20), sex: 'หญิง', ...extra });
  const texts = (m, key = m.id) => sharedPast(st, m, key).map((x) => `${x.age} ${x.text}`).join(' | ');
  const spouse = person('spouse', 1, { dated: { since: 25 }, since: 27, reconciledAge: 46 });
  check('ใบ 481 คู่: คบ แต่ง คืนดี ใหม่สุดก่อน', texts(spouse) === '46 กลับมากินข้าวโต๊ะเดียวกัน | 27 แต่งงานกัน | 25 เริ่มคบกัน', texts(spouse));
  check('ใบ 481 คู่ที่แยกกันอยู่และหย่า', texts(person('spouse', 1, { since: 27, status: 'apart', left: true, leftAge: 43 })).startsWith('43 แยกกันอยู่') && texts(person('spouse', 1, { since: 27, divorcedAge: 40 })).startsWith('40 หย่ากัน'));
  check('ใบ 481 หย่าแล้วกลับมาแต่ง บอกจำนวนปี', texts(person('spouse', 1, { since: 44, reunited: 44, reunitedGap: 3 })).includes('แต่งกันอีกรอบ หลังหย่าไป 3 ปี'));
  check('ใบ 481 แฟนที่เลิกกันแล้วไม่มีเรื่องเริ่มคบ', texts(person('partner', 2, { since: 20, status: 'ex', left: true })) === '');
  check('ใบ 481 ลูก: เกิด · บุญธรรมบอกอายุตอนรับ', texts(person('child', 3, { born: born(20) })) === '30 เกิด' && texts(person('child', 3, { born: born(20), adopted: true, adoptAge: 9 })) === '39 รับเป็นลูกตอนเขา 9 ขวบ');
  check('ใบ 481 พี่และพ่อแม่ไม่มีเรื่องเกิด · น้องมี', texts(person('sibling', 4, { born: born(60) })) === '' && texts(person('sibling', 4, { born: born(40) })) === '10 เกิด' && texts({ alive: true, sex: 'หญิง', age: 80 }, 'p0') === '');
  check('ใบ 481 ตาย: จากไปตามอายุเราตอนนั้น · ไม่มีช่องจดไว้ไม่เดา', texts(person('child', 3, { born: born(20), alive: false, diedAge: 5 })) === '35 จากไป | 30 เกิด' && texts({ alive: false, sex: 'ชาย' }, 'p1') === '' && texts({ alive: false, diedAtYou: 33 }, 'p1') === '33 จากไป');
  check('ใบ 481 เซฟเก่าไม่มีช่อง since ไม่มีเรื่องแต่ง', texts(person('spouse', 1)) === '');
  check('ใบ 481 สัตว์ เพื่อนรุ่น คนจีบ ไม่มีเรื่อง', ['pet', 'herd', 'peer', 'courter', 'disciple'].every((role) => texts(person(role, 5, { since: 20, alive: false, diedAge: 3 })) === '' && nowLine(st, person(role, 5)) === null));
  st.log = [{ id: 'mid_child_far_01', age: 45, mem: [3] }, { id: 'old_kids_care_02', age: 49, mem: [3] }, { id: 'mid_child_far_01', age: 44, mem: [9] }];
  check('ใบ 481 เรื่องจากการ์ดขึ้นเฉพาะคนที่จดไว้ ใหม่สุดก่อน', texts(person('child', 3, { born: born(20) })) === `49 ${CARD_MEMORY.old_kids_care_02[1]} | 45 ${CARD_MEMORY.mid_child_far_01[1]} | 30 เกิด`, texts(person('child', 3, { born: born(20) })));
  st.log = [];
  const now = (m) => nowLine(st, m);
  const sick = { ill: { toldAt: 60 } };
  check('ใบ 481 ตอนนี้: ป่วยที่แจ้งแล้วเท่านั้น', now({ alive: true, ...sick }) === 'ตอนนี้ป่วยอยู่' && now({ alive: true, ill: {} }) === null && now(person('spouse', 1, sick)) === 'ตอนนี้ป่วยอยู่' && now(person('partner', 2, sick)) === 'ตอนนี้ป่วยอยู่');
  check('ใบ 481 ตอนนี้: พ่อแม่หายไปต่างโลก · คู่แยกบ้าน · พี่น้องย้ายออก', now({ alive: false, gone: true }) === 'ไม่มีใครเห็นมาตั้งแต่ปีนั้น' && now(person('spouse', 1, { status: 'apart', left: true })) === 'ตอนนี้อยู่คนละบ้าน' && now(person('sibling', 4, { left: true })) === 'ย้ายออกไปแล้ว' && now(person('sibling', 4)) === null);
  check('ใบ 481 ตอนนี้: ลูกเล็ก เรียน ไกล อยู่อีกบ้าน', now(person('child', 3, { born: born(1) })) === 'ตอนนี้ยังต้องอุ้ม' && now(person('child', 3, { born: born(16), path: { p2: 'general' } })) === 'ตอนนี้เรียนสายที่เลือกกันไว้' && now(person('child', 3, { born: born(23), path: { p2: 'general', p3: 'uni' } })) === null && now(person('child', 3, { born: born(16), path: { p2: 'work' } })) === null && now(person('child', 3, { far: true })) === 'ตอนนี้อยู่ไกลบ้าน' && now(person('child', 3, { left: true })) === 'ตอนนี้อยู่กับอีกบ้าน');
  st.kin = [{ id: 7, role: 'grandchild', alive: true, of: 3, born: born(1), sex: 'ชาย' }];
  check('ใบ 481 ตอนนี้: ลูกมีลูกแล้ว · หลานเล็ก', now(person('child', 3)) === 'ตอนนี้มีลูกของตัวเองแล้ว' && now(st.kin[0]) === 'ตอนนี้ยังต้องอุ้ม' && now(person('grandchild', 8, { born: born(9) })) === null);
  check('ใบ 481 ตอนนี้: ตาย หย่า เลิก ไม่มีบรรทัด', now(person('child', 3, { alive: false, diedAge: 2 })) === null && now(person('spouse', 1, { status: 'divorced', left: true, ...sick })) === null && now(person('partner', 2, { status: 'ex', ...sick })) === null);
  // การ์ดผูกคน: พ่อแม่ทั้งคู่ที่ยังอยู่ · ใบระบุคนเดียว · ใบที่ไม่ได้คัดไม่ผูกใคร · ลูกต้องตรงเงื่อนไขของใบ
  const two = base();
  two.parents = [{ sex: 'หญิง', alive: true }, { sex: 'ชาย', alive: true }];
  const keys = (id, when) => memoryKeys(two, { id, when }).join();
  check('ใบ 481 การ์ดพ่อแม่ผูกทั้งสองคน · ใบแม่ผูกแม่ · ใบนอกรายชื่อไม่ผูก', keys('kid_move_01') === 'p0,p1' && keys('baby_spoon_01') === 'p0' && keys('young_wedding_01') === '');
  two.kin = [{ id: 11, role: 'child', alive: true, sex: 'หญิง', born: two.birthYear + 29 }, { id: 12, role: 'child', alive: true, sex: 'ชาย', born: two.birthYear + 29 }];
  two.kinFocus = { child: 11 };
  check('ใบ 481 ใบลูกชายผูกลูกชาย แม้คนเป้าที่สุ่มไว้เป็นลูกสาว', keys('draftee_son_lottery_01', { family: [{ role: 'child', sex: 'ชาย', age: [20, 23] }] }) === '12');
  const away = (outside) => memoryKeys({ ...two, outside, parents: two.parents }, { id: 'dilemma_father_care_01', away_call: { text: 'x' } }).join();
  check('ใบ 481 ใบแบบโทรตามตอนอยู่ไกลบ้านไม่จดเรื่อง · อยู่บ้านยังจด', away(true) === '' && away(false) === 'p1', `${away(true)} / ${away(false)}`);
  // แฟนที่ repairLife เติมให้เซฟเก่า
  const wed = content.events.find((e) => e.id === 'young_wedding_01');
  const old = newLife(481, content);
  old.age = 26;
  old.kin = [];
  old.queue = [{ ev: wed }];
  E.repairLife(old, null);
  const filled = old.kin.find((m) => m.role === 'partner');
  check('ใบ 481 แฟนที่เติมให้เซฟเก่าไม่มีเรื่องเริ่มคบ', !!filled && sharedPast(old, filled, filled.id).length === 0, JSON.stringify(filled));
  check('ใบ 481 แฟนที่เติมแล้วแต่งงาน ยังไม่เล่าเรื่องเริ่มคบ', texts(person('spouse', 1, { dated: { since: 26, filled: true }, since: 28 })) === '28 แต่งงานกัน');
  const ids = new Set(content.events.map((e) => e.id));
  check('ใบ 481 การ์ดที่คัดมีจริงทุกใบ', Object.keys(CARD_MEMORY).every((id) => ids.has(id)), Object.keys(CARD_MEMORY).filter((id) => !ids.has(id)).join(' '));
  // ชีวิตจริง: จดได้ และแผงหลังตายไม่มีเรื่อง
  const first = (card) => Math.max(0, (card.choices ?? []).findIndex((_, i) => !card.locked?.[i]));
  let wrote = 0, shown = 0, after = 0;
  for (let seed = 0; seed < 60; seed++) {
    const end = E.playLife(seed, content, first).state;
    wrote += end.log.some((r) => r.mem) ? 1 : 0;
    after += E.familyOf(end).some((m) => m.shared || m.nowText) ? 1 : 0;
    shown += E.familyOf({ ...end, dead: false }).some((m) => m.shared) ? 1 : 0;
  }
  check('ใบ 481 ชีวิตจริงจดเรื่องจากการ์ดได้ แผงมีเรื่อง และหลังตายซ่อนหมด', wrote > 0 && shown > 0 && after === 0, `จด ${wrote} · มีเรื่อง ${shown} · หลังตาย ${after}`);
}

// คนใกล้สุดพูดถึงเรา (ใบ 482)
{
  const E = await import('../src/engine/index.mjs');
  const { closingVoices, VOICE_MAX } = await import('../src/engine/shared-past.mjs');
  const { BOND_START } = await import('../src/engine/family.mjs');
  const content = loadContent();
  const st = Object.assign(newLife(482, content), { age: 60, kin: [], log: [], parents: [] });
  const born = (age) => st.birthYear + st.age - age;
  const p = (role, id, bond, extra = {}) => ({ id, role, bond, alive: true, born: born(30), sex: 'หญิง', name: `n${id}`, ...extra });
  const say = () => closingVoices(st, BOND_START);
  const who = () => say().map((v) => v.who).join();
  st.kin = [p('spouse', 1, 50, { since: 27 }), p('child', 2, 90), p('sibling', 4, 60, { born: born(40) }), p('grandchild', 5, 40, { born: born(10) })];
  check('ใบ 482 ไม่เกิน 3 คน เรียงตามความผูกพัน', VOICE_MAX === 3 && who() === 'n2,n4,n1', who());
  st.kin = [p('child', 3, 70), p('spouse', 1, 70, { since: 27 }), p('grandchild', 5, 70, { born: born(10) })];
  check('ใบ 482 ผูกพันเท่ากันเรียงตามจำนวนเรื่องแล้วบทบาท', who() === 'n1,n3,n5', who());
  const out = [p('child', 2, 99, { alive: false, diedAge: 5 }), p('spouse', 1, 99, { since: 27, status: 'divorced' }), p('partner', 6, 99, { since: 20, status: 'ex' }), p('courter', 7, 99, { since: 20 }), p('pet', 8, 99), p('peer', 9, 99), p('child', 10, 99, { born: born(2) }), p('child', 12, 99, { paternity: 'cut' })];
  st.kin = out;
  check('ใบ 482 ตายก่อน หย่า แฟนเก่า คนจีบ สัตว์ เพื่อนรุ่น เด็กยังพูดไม่ได้ ลูกที่ตัดขาด ไม่พูด', say().length === 0, who());
  st.kin = [];
  st.parents = [{ role: 'parent', sex: 'หญิง', alive: true, name: 'แม่จริง', bond: 99 }];
  check('ใบ 482 พ่อแม่ไม่มีเรื่องจากการ์ด = ไม่พูด (เรื่องใหญ่เหลือแต่การตาย)', say().length === 0);
  st.log = [{ id: 'baby_spoon_01', age: 1, mem: ['p0'] }];
  check('ใบ 482 พ่อแม่พูดจากการ์ด', say()[0]?.say === 'ยังทำเสียงรถไฟแบบเดิมได้อยู่ ถ้ามีคนจะกิน', JSON.stringify(say()));
  st.parents = [];
  st.kin = [p('child', 2, 90)];
  st.log = [{ id: 'mid_kid_uni_01', age: 47, mem: [2] }, { id: 'old_kids_care_02', age: 55, mem: [2] }];
  check('ใบ 482 การ์ดมาก่อนเรื่องใหญ่ หลายใบเอาใบใหม่สุด', say()[0].say.startsWith('ตอนเย็นมือยังจะกดเบอร์นั้น'), say()[0].say);
  st.log = [{ id: 'legend_nursery_01', age: 35, mem: [2] }];
  check('ใบ 482 ใบที่ลูกจำไม่ได้ ใช้แถวเกิดแทน', say()[0].say === 'ตั้งแต่จำความได้ก็มีอยู่ตรงนั้นแล้ว', say()[0].say);
  st.log = [];
  st.kin = [p('spouse', 1, 90, { since: 27, reconciledAge: 46 })];
  check('ใบ 482 เรื่องใหญ่เอาเรื่องใหม่สุด', say()[0].say.startsWith('วันกลับมากินข้าว'), say()[0].say);

  st.kin = [p('grandchild', 5, 90, { born: born(10) }), p('grandchild', 11, 80, { born: born(8) }), p('child', 2, 40)];
  check('ใบ 482 ประโยคเดียวกันไม่ขึ้นสองรอบ คนถัดไปได้พูดแทน', who() === 'n5,n2', who());
  const first = (card) => Math.max(0, (card.choices ?? []).findIndex((_, i) => !card.locked?.[i]));
  let spoke = 0, dup = 0, young = 0, same = 0, cards = 0;
  for (let seed = 0; seed < 80; seed++) {
    let death = null;
    const end = E.playLife(seed, content, first, (card) => { if (card.kind === 'death') death = card; }).state;
    if (!death) continue;
    cards++;
    if (death.voices) {
      spoke++;
      const names = new Set(death.voices.map((v) => v.who));
      if ((death.fates ?? []).some((f) => names.has(f.name))) dup++;
      if (death.short) young++;
      if (JSON.stringify(closingVoices(end, BOND_START)) === JSON.stringify(death.voices)) same++;
    }
  }
  check('ใบ 482 ชีวิตจริง: มีคนพูด · ลูกที่พูดไม่ซ้ำที่แท็บครอบครัว · ตายเด็กไม่มี · คิดซ้ำได้คำเดิม', spoke > 0 && dup === 0 && young === 0 && same === spoke, `การ์ดตาย ${cards} · มีคนพูด ${spoke} · ซ้ำ ${dup} · คำเดิม ${same}`);
}

// การ์ดจากโค้ดมีครบ 4 ปุ่ม และปุ่มที่เติมต่อท้าย: การ์ดชวนข้ามโลกกดปุ่มใหม่แล้วชีวิตเดินต่อเหมือนปฏิเสธ
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const entries = Object.entries(E.ENTRY_EVENTS);
  check('ปุ่มการ์ดโค้ด: การ์ดชวนข้ามโลกทุกแบบมี 4 ปุ่ม', entries.every(([, e]) => e.choices.length === 4), entries.map(([k, e]) => `${k}:${e.choices.length}`).join(' '));
  const st = newLife(mixSeed(1, 4300), content);
  st.age = 20;
  const [id, e] = entries[0];
  st.pending = { entry: id, risk: true, choices: e.choices.map((text) => ({ text })) };
  E.choose(st, 3);
  check('ปุ่มการ์ดโค้ด: ปุ่มที่เติมไม่พาข้ามโลก', !st.dead && !st.trip && !st.flags.isekai_call);
}

// ใบ 200 ใบชวน: ตัวเสี่ยงไม่โดน = state เท่ากดปฏิเสธ · โดน = state เท่ากดรับ
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const run = (s, id, age, idx) => {
    const st = newLife(s, content);
    st.age = age;
    st.pending = { entry: id, risk: true, choices: E.ENTRY_EVENTS[id].choices.map((text) => ({ text })) };
    E.choose(st, idx);
    // log ของใบที่พาไปจดปุ่มที่กด จึงต่างกันแค่ตรงนั้น
    const told = st.queue.filter((c) => c.tag === 'isekai_miss').map((c) => c.text).join();
    return { told, state: JSON.stringify({ ...st, content: null, queue: st.queue.filter((c) => c.tag !== 'isekai_miss'), log: st.log.map(({ choice, text, ...e }) => e) }) };
  };
  const bad = [], said = [];
  let hit = 0, miss = 0;
  for (const id of Object.keys(E.ENTRY_EVENTS)) {
    for (let k = 0; k < 40; k++) {
      const s = mixSeed(1, 4400 + k), age = 25;
      const goes = E.entryGoes(s, age, E.ENTRY.risk);
      goes ? hit++ : miss++;
      const no = run(s, id, age, E.ENTRY.decline);
      const yes = run(s, id, age, E.ENTRY.accept);
      const risk = run(s, id, age, E.ENTRY.risk), other = run(s, id, age, 3);
      if (risk.state !== (goes ? yes : no).state || other.state !== no.state || yes.state === no.state) bad.push(`${id}:${k}`);
      const want = E.ENTRY_EVENTS[id].missed;
      if (!want || risk.told !== (goes ? '' : want) || no.told || yes.told || other.told) said.push(`${id}:${k}`);
    }
  }
  const share = hit / (hit + miss);
  check('ใบ 200 ตัวเสี่ยง: ไม่โดนเท่าปฏิเสธ · โดนเท่ากดรับ', !bad.length, bad.slice(0, 5).join(' '));
  check('tld 782 เสี่ยงไม่โดนบอกผลของใบนั้น · กดปุ่มอื่น/โดน ไม่มี', !said.length, said.slice(0, 5).join(' '));
  check('ใบ 200 ตัวเสี่ยง: โดนราวครึ่ง · ปฏิเสธไม่เคยไป', share > 0.4 && share < 0.6 && !E.entryGoes(1, 25, E.ENTRY.decline) && !E.entryGoes(1, 25, 3), `${hit}/${hit + miss}`);

  // เซฟที่ค้างบนใบชวนชุดปุ่มเดิม: ปุ่มที่ 3 ในชุดนั้นแปลว่าไม่ไป ต้องได้ผลเท่ากดปฏิเสธทุกชีวิต
  const before = {
    circle: 'ยกมือถือถ่ายวงไว้เป็นหลักฐาน', puzzle: 'แคปหน้าจอส่งให้เพื่อนดู', rescue: 'โบกมือสุดแขนให้รถชะลอ',
    overwork: 'ชงกาแฟแก้วใหญ่แล้วลุยงานต่อ', dream: 'ยืนมองอยู่ตรงนั้นจนฝันจบ', truck: 'ตะโกนเตือนคนขับสุดเสียง', door: 'แง้มส่องดูจากข้างนอก',
  };
  const old = (s, id, idx) => {
    const st = newLife(s, content);
    st.age = 25;
    st.pending = { entry: id, choices: E.ENTRY_EVENTS[id].choices.map((text, i) => ({ text: i === E.ENTRY.risk ? before[id] : text })) };
    E.choose(st, idx);
    return JSON.stringify({ ...st, content: null, log: st.log.map(({ choice, text, ...e }) => e) });
  };
  const fresh = (s, id, idx) => {
    const st = newLife(s, content);
    st.age = 25;
    st.pending = { entry: id, risk: true, choices: E.ENTRY_EVENTS[id].choices.map((text) => ({ text })) };
    E.choose(st, idx);
    return JSON.stringify({ ...st, content: null, log: st.log.map(({ choice, text, ...e }) => e) });
  };
  const moved = [];
  for (const id of Object.keys(E.ENTRY_EVENTS)) {
    for (let k = 0; k < 40; k++) {
      const s = mixSeed(1, 4400 + k);
      for (let idx = 0; idx < 4; idx++) {
        if (old(s, id, idx) !== fresh(s, id, idx === E.ENTRY.accept ? E.ENTRY.accept : E.ENTRY.decline)) moved.push(`${id}:${k}:${idx}`);
      }
    }
  }
  check('ใบ 200 เซฟเก่าค้างบนใบชวน: ปุ่มแรกไป อีกสามปุ่มเท่ากดปฏิเสธ', !moved.length, `${moved.length} · ${moved.slice(0, 5).join(' ')}`);
  // โหลดแล้วบันทึกซ้ำโดยยังไม่กด ความหมายต้องคงเดิมทั้งสองทิศ และการ์ดที่ค้างต้องไม่ถูกทิ้ง (นัดใบนั้นติด seen แล้ว ทิ้ง = หายไปเลย)
  const twice = (make) => {
    const st = newLife(mixSeed(1, 4400), content);
    st.isekaiEntry = [{ id: 'circle', age: 25, seen: false }];
    st.age = 25;
    let card = E.entryCard(st, 'ทำงาน');
    make(st);
    for (let n = 0; n < 2; n++) {
      const back = E.restore(E.snapshot({ st, card }, content), content);
      Object.assign(st, back.st);
      card = back.card;
    }
    return { risk: !!st.pending?.risk, entry: st.pending?.entry, buttons: card?.choices?.length };
  };
  const oldSave = twice((st) => delete st.pending.risk), newSave = twice(() => {});
  check('ใบ 200 เซฟเก่าโหลดแล้วบันทึกซ้ำ: การ์ดยังอยู่ ยังไม่มีปุ่มเสี่ยง', oldSave.entry === 'circle' && oldSave.buttons === 4 && !oldSave.risk, JSON.stringify(oldSave));
  check('ใบ 200 เซฟใหม่โหลดแล้ว: ปุ่มเสี่ยงยังอยู่', newSave.entry === 'circle' && newSave.risk, JSON.stringify(newSave));
}

// ใบ 188 ใบชวนตามยุค: ปีก่อนมีสมาร์ตโฟน ข้อความและปุ่มต้องไม่พูดถึงมือถือ
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const show = (id, year) => {
    const st = newLife(mixSeed(1, 1880), content);
    st.age = 16;
    st.birthYear = year - st.age;
    st.isekaiEntry = [{ age: st.age, id }];
    return E.entryCard(st, 'วัยรุ่น');
  };
  const bad = Object.keys(E.ENTRY_EVENTS).filter((id) => [2549, 2550].some((y) => !show(id, y).title) || /มือถือ|แอป/.test(show(id, 2549).text + show(id, 2549).choices.join()));
  check('ใบ 188 ใบชวน: มีชื่อการ์ดทุกใบ · ปีก่อน 2550 ไม่พูดถึงมือถือ', !bad.length, bad.join(' '));
  check('ใบ 188 ใบปริศนา: ก่อน 2550 เป็นสมุด · ตั้งแต่ 2550 เป็นเกมในมือถือ', show('puzzle', 2549).text.includes('สมุด') && show('puzzle', 2550).text.includes('มือถือ'));
}

// ใบ 187 ลางก่อนใบชวน: 2–3 ใบ คนละปี ใน 1–3 ปีก่อนนัด ไม่ก่อน 13 · มีเฉพาะชีวิตที่มีใบชวน · ไม่แตะค่า
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const bad = [];
  const sizes = new Set();
  for (let s = 1; s <= 200; s++) {
    for (const o of E.entryOffers(s)) {
      const list = E.entryOmens(s, o, 2540);
      const ages = list.map((x) => x.age);
      sizes.add(list.length);
      const ok = list.length >= 2 && list.length <= 3 && new Set(ages).size === list.length && new Set(list.map((x) => x.id)).size === list.length
        && ages.every((a) => a >= Math.max(13, o.age - 3) && a < o.age) && (o.age !== 15 || ages.join() === '13,14');
      if (!ok) bad.push(`${s}:${o.age}→${ages}`);
    }
  }
  check('ใบ 187 ตารางลาง: 2–3 ใบ คนละปีคนละเรื่อง ใน 3 ปีก่อนนัด ไม่ก่อน 13 · นัดอายุ 15 ได้ 13,14', !bad.length && sizes.has(2) && sizes.has(3), bad.slice(0, 5).join(' '));
  check('ใบ 187 ช่วงชวนวัยรุ่นเริ่ม 15', E.ENTRY.bands[0].from === 15 && E.ENTRY.bands[0].to === 18);

  const st = newLife(mixSeed(1, 1870), content);
  st.isekaiEntry = [{ age: 16, id: 'circle' }];
  const [first] = E.entryOmens(st.seed, st.isekaiEntry[0], st.birthYear);
  st.age = first.age;
  const snap = () => JSON.stringify(st, (k, v) => (k === 'content' || k === 'isekaiEntry' ? undefined : v));
  const before = snap();
  const card = E.entryCard(st, 'วัยรุ่น');
  check('ใบ 187 ลาง: ไม่มีตัวเลือก ไม่ค้างรอเลือก ไม่แตะค่า · อายุเดียวกันออกครั้งเดียว', card?.id === `isekai_omen_${first.id}` && !card.choices.length && !st.pending && snap() === before && E.entryCard(st, 'วัยรุ่น') === null, card?.id);

  const era = [];
  let tv = 0, icon = 0;
  for (let s = 1; s <= 400; s++) {
    for (const birthYear of [2500, 2534, 2545]) {
      for (const o of E.entryOffers(s)) {
        const list = E.entryOmens(s, o, birthYear);
        tv += list.filter((x) => x.id === 'tv').length;
        icon += list.filter((x) => x.id === 'icon').length;
        const wrongYear = list.some((x) => (x.id === 'icon' && birthYear + x.age < 2550) || (x.id === 'tv' && birthYear + x.age >= 2550));
        if (wrongYear || (list.some((x) => x.id === 'tv') && list.some((x) => x.id === 'icon'))) era.push(`${s}:${birthYear}:${o.age}`);
      }
    }
  }
  check('ใบ 187 ลางตามยุค: icon ไม่ออกก่อน 2550 · tv ไม่ออกตั้งแต่ 2550 · นัดเดียวไม่มีทั้งคู่', !era.length && tv > 0 && icon > 0, `tv ${tv} icon ${icon} ${era.slice(0, 5).join(' ')}`);

  const locked = newLife(mixSeed(1, 1870), content);
  locked.dlc = { isekai: false };
  locked.isekaiEntry = [{ age: 16, id: 'circle' }];
  locked.age = first.age;
  check('ใบ 187 ภาคต่างโลกล็อก = ไม่มีลาง', E.entryCard(locked, 'วัยรุ่น') === null && locked.isekaiEntry[0].omen === undefined);

  // เล่นจริง: ลางที่ออกตรงกับตารางของชีวิตนั้น และจบก่อนใบชวน
  let lives = 0, shown = 0;
  const wrong = [];
  for (let i = 0; i < 40; i++) {
    const seen = [];
    const { state } = playLife(mixSeed(1, 18700 + i), content, BOTS.สุ่ม, (c) => { if (c.id?.startsWith('isekai_')) seen.push({ age: c.age, id: c.id }); });
    const plan = (state.isekaiEntry ?? []).flatMap((o) => E.entryOmens(state.seed, o, state.birthYear).map((x) => `${x.age}:isekai_omen_${x.id}`));
    const got = seen.filter((c) => c.id.startsWith('isekai_omen_')).map((c) => `${c.age}:${c.id}`);
    lives += got.length ? 1 : 0;
    shown += got.length;
    if (got.some((g) => !plan.includes(g)) || new Set(got).size !== got.length) wrong.push(`${i}:${got}`);
  }
  check('ใบ 187 เล่นจริง: ลางออกตามตารางของชีวิตนั้น ไม่ซ้ำ', lives > 0 && !wrong.length, `${lives} ชีวิต ${shown} ใบ ${wrong.slice(0, 3).join(' ')}`);
}

// ไอเทมติดตัว (B78): ห้องบอสให้ชิ้นแรกที่ยังไม่มี · ช่องชนิดตรงว่างก่อน แล้วเป้ · เป้เต็มขาย · ครบแล้วไม่ได้เพิ่ม · ชีวิต/เซฟที่ไม่เคยได้ของไม่มีช่อง
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const byId = (id) => content.events.find((e) => e.id === id);
  // ตัดทางไม่ ok ออก ⇒ ผลแน่นอนโดยไม่แตะ rng ของเทส
  const sure = (ev) => ({ ...ev, choices: ev.choices.map((c) => ({ ...c, ...(c.outcomes && { outcomes: c.outcomes.filter((o) => o.ok) }) })) });
  const boss = sure(byId('dungeon_hunt_boss_01'));
  const out = byId('dungeon_pull_out_01');
  const keep = out.choices.findIndex((c) => c.id === 'bag_keep');
  const st = newLife(mixSeed(1, 2323), content);
  st.flags.hunter = true;
  st.age = 30;
  const empty = E.itemsOf(st);
  check('ไอเทม: ชีวิตที่ไม่เคยได้ของไม่มี state items · itemsOf ได้ 4 ช่องว่าง เป้ 0/6', !('items' in st) && Object.values(empty.wear).every((x) => x === null) && Object.keys(empty.wear).join() === 'charm,weapon,outfit,care' && empty.bag.length === 0 && empty.cap === 6);
  const keepStage = E.OVERLAP_STAGE_MIN[3];
  E.OVERLAP_STAGE_MIN[3] = 3;
  const hidden = E.itemsVisible(st);
  st.overlap = 3;
  const byStage = E.itemsVisible(st);
  st.overlap = 0;
  E.OVERLAP_STAGE_MIN[3] = keepStage;
  check('ไอเทม: ช่องไอเทมซ่อนเมื่อขั้นซ้อนทับ < 3 และไม่มีของ · ขั้น 3 โชว์ (ยืมเกณฑ์ขั้น 3 ชั่วคราว)', !hidden && byStage, `${hidden} → ${byStage}`);
  const texts = [];
  for (let i = 0; i < 5; i++) {
    st.health = 100;
    st.queue = [];
    st.pending = boss;
    E.choose(st, 0);
    texts.push(st.queue.find((x) => x.kind === 'result')?.text ?? '');
  }
  const it = st.items;
  check('ไอเทม: ได้ของชิ้นแรกแล้วช่องไอเทมโชว์ แม้ขั้นซ้อนทับ < 3', E.overlapStageOf(st) < 3 && E.itemsVisible(st));
  check('ไอเทม: บอส 4 รอบ → ตะกรุด/มีด/เสื้อกั๊กลงช่อง เขี้ยวเข้าเป้ (ช่องเครื่องรางเต็ม)', it.wear.charm === 'dg_takrut' && it.wear.weapon === 'dg_knife' && it.wear.outfit === 'dg_vest' && it.bag.join() === 'dg_fang', JSON.stringify(it));
  check('ไอเทม: การ์ดผลต่อท้ายชื่อของ+ช่อง · รอบที่ 5 ครบแล้วไม่ได้เพิ่ม', texts[0].includes('ได้ตะกรุดผลึกม่วง ใส่ช่องเครื่องราง') && texts[3].includes('ได้เขี้ยวบอสเลี่ยมทอง เก็บเข้าเป้') && !texts[4].includes(' · ได้'), texts.map((t) => t.slice(-30)).join(' | '));
  st.items.cap = 2;
  const money = st.money;
  const run = () => {
    st.queue = [];
    st.pending = out;
    E.choose(st, keep);
    return st.queue[0];
  };
  const a = run();
  const b = run();
  const sold = st.money - money - 2 * E.moneyValue(st, out.choices[keep].effects.money);
  check('ไอเทม: เป้ที่ทางออก → หน้าไม้เข้าเป้ (ช่องอาวุธเต็ม) · ปลอกแขนเจอเป้เต็มขายได้เงิน · เล่าเป็นการ์ดผลใบแรก', st.items.bag.join() === 'dg_fang,dg_crossbow' && a?.kind === 'result' && a.text.includes('เก็บเข้าเป้') && !!b?.text.includes('เป้เต็ม') && near(sold, E.moneyValue(st, content.items.list.dg_armband.sell), 1e-6), `${st.items.bag.join()} · ขายได้ ${sold.toFixed(0)}`);
  const old = E.restore(E.snapshot({ st: newLife(mixSeed(1, 2324), content) }, content), content).st;
  check('ไอเทม: เซฟก่อนมีระบบโหลดได้ ช่องว่าง', !!old && !('items' in old) && Object.values(E.itemsOf(old).wear).every((x) => x === null));
}

// นัดรอได้ (ใบ 145): ถึงปีแต่เงื่อนไขไม่ครบ = ค้างคิวจนครบ · คนในนัดตาย = การ์ดปิดสาย · ตายก่อนกำหนด = ทายาทรับการ์ดฝั่งทายาท
// การ์ดทดสอบต่อท้ายสำเนากองเนื้อหา (ไม่มี weight/at_age จึงออกได้ทางนัดอย่างเดียว) · ตัวควบคุม = นัดเดียวกันไม่ติด wait
{
  const E = await import('../src/engine/index.mjs');
  const { addMember } = await import('../src/engine/family.mjs');
  const base = loadContent();
  const card = (id, when) => ({ id, type: 'A', stage: 'ทำงาน', text: id, ...(when && { when }), choices: [0, 1, 2, 3].map((i) => ({ id: `c${i}`, text: `ทาง ${i}`, merit: [{ cat: 'neutral' }] })) });
  const content = { ...base, events: [...base.events, card('t145_due', { flags: { has: ['t145_ready'] } }), card('t145_closed'), card('t145_heir')] };
  const run = (entry, { years = 6, readyAt = null, dieAt = null, skipped = 0 } = {}) => {
    const st = newLife(mixSeed(1, 14500), content);
    st.age = 30;
    st.advance = true;
    st.due = [];
    st.queue = [];
    st.health = 100;
    const who = entry.who === 'spouse' ? addMember(st, 'spouse', { born: st.birthYear, sex: 'ชาย' }) : null;
    st.scheduled = [{ from: 30, pick: 'ทดสอบ', ...entry, age: 31 - skipped, ...(who && { who: who.id }) }];
    // ธงขึ้นตามอายุจริงตอนการ์ดถูกตรวจ · ปีที่ไม่มีการ์ดทำให้อายุข้ามสองปีในครั้งเดียว ตั้งธงก่อนจั่วจึงช้าไปหนึ่งปีได้
    if (readyAt !== null) Object.defineProperty(st.flags, 't145_ready', { enumerable: true, configurable: true, get: () => st.age >= readyAt });
    const seen = [];
    while (st.age < 30 + years) {
      if (dieAt !== null && st.age >= dieAt - 1 && who) who.alive = false;
      st.health = 100;
      const c = nextCard(st);
      if (!c || c.kind === 'death') break;
      if (c.id?.startsWith('t145_')) seen.push(`${c.id}@${c.age}`);
      if (c.choices?.length) choose(st, Math.max(0, (c.locked ?? []).findIndex((x) => !x)));
    }
    return { st, seen };
  };
  const waited = run({ event: 't145_due', wait: true }, { readyAt: 34 });
  const lost = run({ event: 't145_due' }, { readyAt: 34 });
  check('ใบ 145 นัดรอได้: เงื่อนไขครบตอนอายุ 34 การ์ดออกที่ 34 · ตัวควบคุมไม่ติด wait หายเงียบ', waited.seen.join() === 't145_due@34' && lost.seen.length === 0 && !lost.st.scheduled.some((x) => x.event === 't145_due'), `รอ ${waited.seen} · ควบคุม ${lost.seen}`);
  const pending = run({ event: 't145_due', wait: true });
  check('ใบ 145 เงื่อนไขไม่ครบตลอด: นัดยังค้างคิว (นัดหายเงียบ = 0)', pending.seen.length === 0 && pending.st.scheduled.filter((x) => x.event === 't145_due' && x.wait && x.age >= pending.st.age).length === 1, JSON.stringify(pending.st.scheduled));
  // ปีที่ข้ามโดยไม่จั่วการ์ด (ทริปต่างโลกเดิน stepYear รวดเดียว) = นัดค้างอยู่หลังอายุปัจจุบัน ต้องดึงกลับมา
  const jumped = run({ event: 't145_due', wait: true }, { skipped: 4, readyAt: 30 }), jumpedCtl = run({ event: 't145_due' }, { skipped: 4, readyAt: 30 });
  check('ใบ 145 ปีครบกำหนดถูกข้ามไป: นัดรอได้ยังออก · ตัวควบคุมไม่ติด wait หาย', jumped.seen.length === 1 && jumpedCtl.seen.length === 0, `รอ ${jumped.seen} · ควบคุม ${jumpedCtl.seen}`);
  const closed = run({ event: 't145_due', wait: true, who: 'spouse', closed: 't145_closed' }, { dieAt: 33 });
  check('ใบ 145 คนในนัดตายระหว่างรอ: ออกการ์ดปิดสายแทน ครั้งเดียว · การ์ดนัดเดิมไม่ออก', closed.seen.length === 1 && closed.seen[0].startsWith('t145_closed@'), closed.seen.join());
  const heirOf = (pathId, entry) => {
    const { state: p } = playLife(mixSeed(1, 2525), content, BOTS.สุ่ม);
    if (!p.kin.some((m) => m.role === 'child' && m.alive)) addMember(p, 'child', { born: p.birthYear + p.age - 20 });
    p.flags.has_kids = true;
    p.scheduled = [entry];
    const af = E.startAfterlife(p);
    const P = E.PATHS.findIndex((x) => x.id === pathId);
    for (let c = E.nextAfterCard(af); !c.done; c = E.nextAfterCard(af)) {
      if (c.kind === 'path') E.chooseAfter(af, P);
      else if (c.choices?.length) E.chooseAfter(af, Math.max(0, (c.locked ?? []).findIndex((x) => !x)));
    }
    const heir = af.heir;
    return { heir, st: nextLife(af) };
  };
  const owed = { event: 't145_due', age: 200, wait: true, heir: 't145_heir' };
  const kid = heirOf('child', owed), other = heirOf('reborn', owed), plain = heirOf('child', { event: 't145_due', age: 200, wait: true });
  check('ใบ 145 ตายก่อนกำหนด: ทายาทในตระกูลมีนัดการ์ดฝั่งทายาท (รอได้) · เกิดใหม่ตามกรรม/นัดไม่มี heir = ไม่ตก', kid.st.scheduled.some((x) => x.event === 't145_heir' && x.wait && x.age === 1) && !('pending' in other.heir) && !('pending' in plain.heir) && !other.st.scheduled.some((x) => x.event === 't145_heir'), `${JSON.stringify(kid.heir.pending)} · ${JSON.stringify(other.heir.pending)}`);
  const first = [];
  for (let i = 0; i < 40 && !first.length; i++) {
    const c = nextCard(kid.st);
    if (!c || c.kind === 'death') break;
    if (c.id === 't145_heir') first.push(c.age);
    if (c.choices?.length) choose(kid.st, Math.max(0, (c.locked ?? []).findIndex((x) => !x)));
  }
  check('ใบ 145 ทายาทเจอการ์ดฝั่งทายาทจริง', first.length === 1, `อายุ ${first}`);
  const back = E.restore(E.snapshot({ st: pending.st }, content), content).st;
  check('ใบ 145 เซฟที่มีนัดค้างแล้วโหลด นัดยังรออยู่', back.scheduled.some((x) => x.event === 't145_due' && x.wait));
}

// ของใช้ครั้งเดียว (world-overlap 37): ปุ่มต่อท้ายลิสต์ เห็นเฉพาะตอนมีของ · กดแล้วหาย ได้ใหม่ได้ · เข้าเป้อย่างเดียว เป้เต็มขาย
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const byId = (id) => content.events.find((e) => e.id === id);
  const at = (ev, id) => ev.choices.findIndex((c) => c.id === id);
  const gates = [1, 2, 3, 4].map((i) => byId(`overlap_dungeon_0${i}`));
  const boss = byId('dungeon_hunt_boss_01');
  const mid = byId('dungeon_hunt_mid_01');
  const pull = byId('dungeon_pull_mid_01');
  check('ของใช้ครั้งเดียว: ปุ่มใช้ของอยู่ท้ายลิสต์ทุกใบ (เลขปุ่มเดิมไม่ขยับ)', gates.every((g) => at(g, 'flare') === g.choices.length - 1) && at(boss, 'potion') === boss.choices.length - 1);
  const st = newLife(mixSeed(1, 3737), content);
  st.flags.hunter = true;
  st.age = 30;
  const press = (ev, id) => {
    st.health = 100;
    st.queue = [];
    st.pending = ev;
    E.choose(st, at(ev, id));
  };
  const blocked = (ev, id) => {
    try { press(ev, id); return false; } catch { st.pending = null; return true; }
  };
  check('ของใช้ครั้งเดียว: ไม่มีของ กดไม่ได้', blocked(gates[0], 'flare') && blocked(boss, 'potion'));
  press(mid, 'carry_out');
  press(pull, 'follow_light');
  check('ของใช้ครั้งเดียว: ได้จากปุ่มต้นทาง เข้าเป้แม้ช่องสวมใส่ว่าง', st.items.bag.join() === 'dg_potion,dg_flare' && Object.values(st.items.wear).every((x) => x === null), JSON.stringify(st.items));
  const loaded = E.restore(E.snapshot({ st }, content), content).st;
  check('ของใช้ครั้งเดียว: เซฟแล้วโหลด ของยังอยู่ในเป้', loaded.items.bag.join() === 'dg_potion,dg_flare');
  press(gates[0], 'flare');
  check('ของใช้ครั้งเดียว: จุดพลุแล้วหาย เหลือยา · กดซ้ำไม่ได้', st.items.bag.join() === 'dg_potion' && blocked(gates[1], 'flare'), st.items.bag.join());
  press(boss, 'potion');
  check('ของใช้ครั้งเดียว: กระดกยาแล้วหาย · ปุ่มยาไม่มีทางตาย', st.items.bag.length === 0 && !boss.choices[at(boss, 'potion')].outcomes.some((o) => o.effects?.die));
  press(pull, 'follow_light');
  check('ของใช้ครั้งเดียว: ใช้แล้วได้ชิ้นใหม่ได้ในชาติเดียวกัน', st.items.bag.join() === 'dg_flare', st.items.bag.join());
  st.items.cap = 1;
  const money = st.money;
  press(mid, 'carry_out');
  check('ของใช้ครั้งเดียว: เป้เต็มขายทันที ไม่เข้าเป้', st.items.bag.join() === 'dg_flare' && st.money > money, `${st.items.bag.join()} · ${(st.money - money).toFixed(0)}`);
}

// ของตกทอด (ใบ 25): รุ่นก่อนถือธงพระ/ผ้ายันต์ หรือสวมของอยู่ → ทายาทในตระกูลได้ 1 ชิ้นในช่อง + บรรทัดที่มาในกล่องสืบทอด
// ใส่ลูก + ธง/ของเอง ไม่ขึ้นกับว่าชีวิตบอทเจอการ์ดพระหรือไม่
{
  const E = await import('../src/engine/index.mjs');
  const { addMember } = await import('../src/engine/family.mjs');
  const content = loadContent();
  const setters = new Set(content.events.flatMap((e) => e.choices.flatMap((c) => [...(c.sets_flags ?? []), ...(c.outcomes ?? []).flatMap((o) => o.sets_flags ?? [])])));
  const looms = Object.entries(content.items.list).filter(([, it]) => it.from_flag);
  check('ใบ 25 ของตกทอดทุกชิ้นมีการ์ดตั้งธง from_flag ได้จริง · สักยันต์ไม่มีชิ้น (ติดตัวคน)', looms.length >= 2 && looms.every(([, it]) => setters.has(it.from_flag)) && !looms.some(([, it]) => it.from_flag === 'has_amulet:yantra'), looms.map(([id, it]) => `${id}←${it.from_flag}`).join(' '));
  const heirOf = (pathId, setup) => {
    const { state: p } = playLife(mixSeed(1, 2525), content, BOTS.สุ่ม);
    for (const f of Object.keys(p.flags)) if (f.startsWith('has_amulet')) delete p.flags[f];
    delete p.items;
    if (!p.kin.some((m) => m.role === 'child' && m.alive)) addMember(p, 'child', { born: p.birthYear + p.age - 30 });
    p.flags.has_kids = true;
    setup(p);
    const af = E.startAfterlife(p);
    const P = E.PATHS.findIndex((x) => x.id === pathId);
    for (let card = E.nextAfterCard(af); !card.done; card = E.nextAfterCard(af)) {
      if (card.kind === 'path') E.chooseAfter(af, P);
      else if (card.choices?.length) E.chooseAfter(af, Math.max(0, (card.locked ?? []).findIndex((x) => !x)));
    }
    const heir = af.heir;
    const st = nextLife(af);
    return { p, heir, st, line: st.due.find((d) => d.kind === 'intro').inherit.find((s) => s.startsWith('ของตกทอด')) };
  };
  const phra = heirOf('child', (p) => { p.flags['has_amulet:phra'] = true; });
  check('ใบ 25 รุ่นก่อนเช่าพระ → ทายาทเฝ้าลูกหลานได้พระในช่องเครื่องราง + บรรทัดบอกชื่อของและเจ้าของเดิม', phra.st.items?.wear.charm === 'heir_phra' && phra.st.items.bag.length === 0 && !!phra.line?.includes(`${content.items.list.heir_phra.name}ของ${phra.heir.legacy.from}${phra.p.name}`), phra.line ?? JSON.stringify(phra.st.items));
  const both = heirOf('child', (p) => { p.flags['has_amulet:cloth'] = true; p.items = { wear: { charm: 'dg_takrut', weapon: 'dg_knife', outfit: null }, bag: ['dg_fang'], cap: 3 }; });
  const worn = heirOf('child', (p) => { p.items = { wear: { charm: null, weapon: 'dg_knife', outfit: 'dg_vest' }, bag: ['dg_fang'], cap: 3 }; });
  const held = (x) => E.itemIds(x.st.items).join();
  check('ใบ 25 · wo24 ทายาทได้ชิ้นที่พก + อีกชิ้น: ของของบ้านก่อน ไม่มีธง = ชิ้นแรกที่สวมที่ไม่ได้พก · ที่เหลือหาย', held(both) === 'dg_takrut,heir_cloth' && both.st.items.bag.join() === 'heir_cloth' && held(worn) === 'dg_knife,dg_vest', `${held(both)} · ${held(worn)}`);
  const care = heirOf('child', (p) => { p.items = { wear: { charm: null, weapon: null, outfit: null, care: 'care_book' }, bag: ['care_shoes'], cap: 3 }; });
  const careAndVest = heirOf('child', (p) => { p.items = { wear: { charm: null, weapon: null, outfit: 'dg_vest', care: 'care_book' }, bag: [], cap: 3 }; });
  check('ใบ 197 ของบำรุงไม่ตกทอด ทั้งที่สวมและในเป้ · ของชิ้นอื่นยังส่งตามเดิม', !('heirloom' in care.heir) && !('items' in care.st) && careAndVest.st.items.wear.outfit === 'dg_vest' && careAndVest.st.items.wear.care === null, `${JSON.stringify(care.heir.heirloom)} · ${JSON.stringify(careAndVest.st.items?.wear)}`);
  const tattoo = heirOf('child', (p) => { p.flags['has_amulet:yantra'] = true; });
  const reborn = heirOf('reborn', (p) => { p.flags['has_amulet:phra'] = true; });
  check('ใบ 25 ไม่มีของตกทอด (สักยันต์อย่างเดียว · เกิดใหม่ตามกรรม) = ไม่มีช่อง heirloom/items · ไม่มีบรรทัด', !('heirloom' in tattoo.heir) && !('items' in tattoo.st) && !tattoo.line && !('heirloom' in reborn.heir) && !('items' in reborn.st) && !reborn.line);
  // ของข้ามโลก (world-overlap 24)
  {
    const kit = (wear, bag = []) => ({ wear: { charm: null, weapon: null, outfit: null, ...wear }, bag, cap: 6 });
    const three = () => kit({ charm: 'dg_takrut', weapon: 'dg_knife' }, ['dg_potion']);
    const own = heirOf('reborn', (p) => { p.items = kit({}, ['dg_flare']); });
    check('wo24 เกิดบ้านอื่น: ของที่พกตามไปชิ้นเดียว ไม่มีของตกทอด · การ์ดเปิดบอกว่าอยู่ในกระเป๋า', held(own) === 'dg_flare' && !own.heir.heirloom && own.st.due.find((d) => d.kind === 'intro').inherit.some((s) => s.startsWith(`ของที่พกมา — ${content.items.list.dg_flare.name} อยู่ในกระเป๋า`)), held(own));
    const ended = (setup) => {
      const { state: p } = playLife(mixSeed(1, 2525), content, BOTS.สุ่ม);
      for (const f of Object.keys(p.flags)) if (f.startsWith('has_amulet')) delete p.flags[f];
      setup(p);
      return p;
    };
    const until = (af, pathId, stop) => {
      for (let n = 0; n < 200; n++) {
        const card = E.nextAfterCard(af);
        if (stop(card)) return card;
        if (card.kind === 'path') E.chooseAfter(af, E.PATHS.findIndex((x) => x.id === pathId));
        else if (card.choices?.length) E.chooseAfter(af, Math.max(0, (card.locked ?? []).findIndex((x) => !x)));
      }
      throw new Error('ไม่ถึงการ์ดที่รอ');
    };
    const af = E.startAfterlife(ended((p) => { p.items = three(); }));
    const ask = until(af, 'reborn', (c) => c.kind === 'carry');
    const loaded = E.restore(E.snapshot({ st: af.st, af }, content), content).af;
    const cards = af.cards;
    const pick = (a) => {
      E.chooseAfter(a, 2);
      const done = E.nextAfterCard(a);
      return { done, ids: E.itemIds(nextLife(a).items).join() };
    };
    const live = pick(af), again = pick(loaded);
    check('wo24 มีหลายชิ้น: ถามในการ์ดส่งต่อใบเดิม แล้วได้ชิ้นที่กด · โหลดเซฟกลางคำถามได้ผลเท่ากัน', ask.choices.length === 3 && !ask.done && live.done.done && live.done.text === ask.text && af.cards === cards + 1 && live.ids === 'dg_potion' && again.ids === 'dg_potion', `${ask.choices.join(' ')} → ${live.ids} · ${again.ids}`);
    const iaf = E.startAfterlife(ended((p) => { p.items = three(); }));
    until(iaf, 'isekai', (c) => c.kind === 'keep');
    E.chooseAfter(iaf, 1);
    check('wo24 ตายแล้วไปเกิดต่างโลก: เหลือชิ้นที่พกชิ้นเดียว', E.itemIds(iaf.isekai.items).join() === 'dg_knife' && E.itemIds(iaf.st.items).join() === 'dg_knife');
    let asked = false;
    const watch = (a) => (c) => {
      asked ||= c.kind === 'keep';
      return !!a.isekai;
    };
    const saf = E.startAfterlife(ended((p) => { p.items = kit({}, ['dg_flare']); }));
    until(saf, 'isekai', watch(saf));
    check('wo24 มีชิ้นเดียวไม่ถาม ของข้ามไปเอง', !asked && E.itemIds(saf.isekai.items).join() === 'dg_flare');
    // ใบ 197 × wo24: ของบำรุงไม่อยู่ในกติกาส่งของ (decisions 338) — ไม่ขึ้นให้พก และไม่ติดข้ามโลกไปเอง
    const withCare = (bag) => {
      const items = kit({}, bag);
      items.wear.care = 'care_book';
      return items;
    };
    const kaf = E.startAfterlife(ended((p) => { p.items = withCare(['dg_flare', 'care_shoes']); }));
    asked = false;
    until(kaf, 'isekai', watch(kaf));
    check('ใบ 197 ไปต่างโลกมีของอื่นชิ้นเดียว: ไม่ถาม ของบำรุงไม่ติดไป', !asked && E.itemIds(kaf.isekai.items).join() === 'dg_flare', `ถาม ${asked} · ${E.itemIds(kaf.isekai.items).join()}`);
    const haf = E.startAfterlife(ended((p) => { p.items = withCare(['dg_flare', 'care_shoes']); }));
    const only = until(haf, 'reborn', (c) => !!c.done);
    check('ใบ 197 ไปเกิดมีของอื่นชิ้นเดียว: พกชิ้นนั้น ไม่พกของบำรุง', !only.ask && haf.heir.keep?.id === 'dg_flare', `${only.ask ?? 'ไม่ถาม'} · ${haf.heir.keep?.id}`);
    const lone = () => {
      const items = kit({});
      items.wear.care = 'care_book';
      return items;
    };
    const laf = E.startAfterlife(ended((p) => { p.items = lone(); }));
    const sentOn = until(laf, 'reborn', (c) => !!c.done);
    check('ใบ 197 มีแต่ของบำรุงชิ้นเดียว: ผู้สืบไม่ได้อะไร', !sentOn.ask && !laf.heir.keep && !laf.heir.heirloom, `${sentOn.ask ?? 'ไม่ถาม'} · ${laf.heir.keep?.id} ${laf.heir.heirloom?.id}`);
    const lif = E.startAfterlife(ended((p) => { p.items = lone(); }));
    asked = false;
    until(lif, 'isekai', watch(lif));
    check('ใบ 197 มีแต่ของบำรุงชิ้นเดียว: ไปต่างโลกมือเปล่า ไม่ถาม', !asked && E.itemIds(lif.isekai.items).length === 0, `ถาม ${asked} · ${E.itemIds(lif.isekai.items).join()}`);
    const goneVia = Object.keys(E.ENTRY_EVENTS).find((k) => E.ENTRY_EVENTS[k].gone);
    const waf = E.startAfterlife(ended((p) => { p.items = three(); p.flags.isekai_call = true; p.isekaiVia = goneVia; }));
    const whole = E.isGone(waf.st);
    until(waf, 'isekai', watch(waf));
    check('wo24 ถูกเรียกไปทั้งตัว: กระเป๋าไปทั้งใบ ไม่ถาม', whole && !asked && E.itemIds(waf.isekai.items).join() === 'dg_takrut,dg_knife,dg_potion', `ทั้งตัว ${whole} ถาม ${asked}`);
    // ทริปไปกลับ: ของที่พกเข้าไปกับของที่ได้ในนั้นกลับมาครบ ทั้งกลับบ้านและตายที่นั่น
    const trip = (home) => {
      const st = newLife(24, content);
      Object.assign(st, { age: 30, items: three() });
      st.trip = E.startIsekai({ seed: 24, items: st.items, trip: { role: 'commoner', thai: 0, age: 30 } });
      st.trip.items.bag.push('md_phone');
      const before = E.itemIds(st.items).length;
      Object.assign(st.trip, { step: 'over', ending: { title: 'จบ' }, ...(home && { home: true }) });
      E.nextCard(st);
      return { ids: E.itemIds(st.items).join(), before, dead: st.dead };
    };
    // ใบ 197 × wo24: ไปทั้งตัวกระเป๋าไปทั้งใบ (ไม่ใช่การส่งของข้ามชาติ) — ของบำรุงต้องกลับมาด้วย
    const careRound = (home) => {
      const st = newLife(24, content);
      const items = three();
      items.wear.care = 'care_book';
      items.bag.push('care_shoes');
      Object.assign(st, { age: 30, items });
      st.trip = E.startIsekai({ seed: 24, items: st.items, trip: { role: 'commoner', thai: 0, age: 30 } });
      const inside = E.itemIds(st.trip.items);
      Object.assign(st.trip, { step: 'over', ending: { title: 'จบ' }, ...(home && { home: true }) });
      E.nextCard(st);
      return ['care_book', 'care_shoes'].every((x) => inside.includes(x)) && st.items.wear.care === 'care_book' && st.items.bag.includes('care_shoes');
    };
    check('ใบ 197 ไปทั้งตัวแล้วกลับ: ของบำรุงไม่หายขากลับ (กลับบ้าน · ตายที่นั่น)', careRound(true) && careRound(false));
    const wcare = E.startAfterlife(ended((p) => { const items = three(); items.wear.care = 'care_book'; p.items = items; p.flags.isekai_call = true; p.isekaiVia = goneVia; }));
    until(wcare, 'isekai', (c) => !!wcare.isekai);
    check('ใบ 197 ถูกเรียกไปทั้งตัว: ของบำรุงไปกับกระเป๋า', E.itemIds(wcare.isekai.items).includes('care_book'), E.itemIds(wcare.isekai.items).join());
    // เซฟก่อนกระเป๋าข้ามโลกได้ (isk ไม่มีช่อง items): โหลดแล้วเก็บของใหม่ ของเดิมต้องไม่หาย
    const oldSave = (root, isk) => {
      delete isk(root).items;
      const r = E.restore(E.snapshot(root, content), content);
      const k = isk(r);
      Object.assign(k, { step: 'event', due: 'cr_modern_lighter' });
      k.st.gold = 100;
      return { r, k };
    };
    const inTrip = () => {
      const st = newLife(24, content);
      Object.assign(st, { age: 30, items: three() });
      st.trip = E.startIsekai({ seed: 24, items: st.items, trip: { role: 'commoner', thai: 0, age: 30 } });
      return st;
    };
    const ot = oldSave({ st: inTrip() }, (r) => r.st.trip);
    const apart = ot.k.items !== ot.r.st.items && ot.k.items?.bag !== ot.r.st.items.bag;
    E.choose(ot.r.st, 0);
    Object.assign(ot.k, { step: 'over', ending: { title: 'จบ' }, home: true });
    E.nextCard(ot.r.st);
    const oaf = E.startAfterlife(ended((p) => { p.items = three(); }));
    until(oaf, 'isekai', (c) => c.kind === 'keep');
    E.chooseAfter(oaf, 0);
    for (let i = 0; i < 2; i++) {
      E.nextAfterCard(oaf);
      E.chooseAfter(oaf, 0);
    }
    oaf.st.items = three();
    const oa = oldSave({ st: oaf.st, af: oaf }, (r) => r.af.isekai);
    E.chooseAfter(oa.r.af, 0);
    Object.assign(oa.k, { step: 'over', ending: { title: 'จบ' } });
    E.nextAfterCard(oa.r.af);
    const four = 'dg_takrut,dg_knife,dg_potion,md_lighter';
    check('wo24 เซฟเก่าค้างในต่างโลก (ทริป · ชาติหลังปรโลก): เก็บของใหม่แล้วของเดิมครบ', apart && E.itemIds(ot.r.st.items).join() === four && E.itemIds(oa.r.af.st.items).join() === four, `ทริป ${E.itemIds(ot.r.st.items).join()} · ปรโลก ${E.itemIds(oa.r.af.st.items).join()} · แยกก้อน ${apart}`);
    const none = E.restore(E.snapshot({ st: Object.assign(inTrip(), { items: undefined }) }, content), content).st;
    check('wo24 เซฟเก่าที่ไม่มีของ ไม่มีช่อง items งอกขึ้นมา', !none.items);
    const back1 = trip(true), lost = trip(false);
    check('wo24 ทริปไปกลับ: กระเป๋าไปทั้งใบและกลับมาพร้อมของที่ได้ · ตายที่นั่นก็เขียนกลับ', [back1, lost].every((t) => t.before === 3 && t.ids === 'dg_takrut,dg_knife,dg_potion,md_phone') && !back1.dead && lost.dead, `${back1.ids} · ${lost.ids}`);
    // การ์ดของสมัยใหม่ในต่างโลก
    const at = (items) => {
      const isk = E.startIsekai({ seed: 24, items, overlapStage: 2 });
      for (let i = 0; i < 2; i++) {
        E.nextIsekaiCard(isk);
        E.chooseIsekai(isk, 0);
      }
      Object.assign(isk, { step: 'event', due: 'cr_modern_lighter' });
      isk.st.gold = 100;
      E.chooseIsekai(isk, 0, content);
      return isk;
    };
    const got = at(null), dup = at(kit({}, ['md_lighter'])), full = at(kit({}, ['dg_takrut', 'dg_knife', 'dg_vest', 'dg_fang', 'dg_potion', 'dg_flare']));
    check('wo24 ได้ของในต่างโลก: เข้าเป้ · มีแล้วไม่ซ้ำ · เป้เต็มได้ทองแทน', got.items.bag.join() === 'md_lighter' && got.st.gold === 90 && dup.items.bag.join() === 'md_lighter' && dup.st.gold === 90 && full.items.bag.length === 6 && !full.items.bag.includes('md_lighter') && full.st.gold > 90, `${got.last.sys} · ${dup.last.sys} · ${full.last.sys} (ทอง ${full.st.gold})`);
    // ของชิ้นใหญ่ราคา income_x 1: ทองต้องเท่าเงินเก็บหนึ่งปี ไม่ใช่รายได้หนึ่งปี
    const big = { ...content, items: { ...content.items, list: { ...content.items.list, md_lighter: { ...content.items.list.md_lighter, sell: { unit: 'income_x', amount: 1 } } } } };
    const sold = E.startIsekai({ seed: 24, items: full.items, overlapStage: 2 });
    for (let i = 0; i < 2; i++) {
      E.nextIsekaiCard(sold);
      E.chooseIsekai(sold, 0);
    }
    sold.skills = [];
    Object.assign(sold, { step: 'event', due: 'cr_modern_lighter' });
    sold.st.gold = 100;
    E.chooseIsekai(sold, 0, big);
    check('wo24 เป้เต็ม: ทองที่ได้คิดจากเงินเก็บหนึ่งปี', sold.st.gold === 90 + Math.round(content.era.birth.saveRate * E.LINK.gold), `ทอง ${sold.st.gold} · อัตราเก็บ ${content.era.birth.saveRate}`);
    // ใบ 197 × wo24: กติกา "ของบำรุงที่ดีกว่าสวมแทน" อยู่ใน placeItem จึงได้ผลเดียวกันทั้งสองโลก
    const I = await import('../src/engine/items.mjs');
    const careIt = (bag) => ({ wear: { ...I.emptyItems(content.items).wear, care: 'care_shoes' }, bag, cap: content.items.cap });
    const six = ['dg_takrut', 'dg_knife', 'dg_vest', 'dg_fang', 'dg_potion', 'dg_flare'];
    const roomy = careIt([]), packed = careIt([...six]), worse = careIt([]);
    const putRoomy = I.placeItem(content.items, roomy, 'care_book'), putPacked = I.placeItem(content.items, packed, 'care_book'), putWorse = I.placeItem(content.items, worse, 'care_compress');
    check('ใบ 197 placeItem: บวกมากกว่าสวมแทน ชิ้นเก่าลงเป้ · เป้เต็มบอกให้ขายชิ้นเก่า · บวกเท่ากันลงเป้', putRoomy === 'swap' && roomy.wear.care === 'care_book' && roomy.bag.join() === 'care_shoes' && putPacked === 'swap-sold' && packed.wear.care === 'care_book' && packed.bag.length === six.length && putWorse === 'bag' && worse.wear.care === 'care_shoes', `${putRoomy} ${putPacked} ${putWorse}`);
    const careLoot = { ...content, items: { ...content.items, list: { ...content.items.list, md_lighter: { ...content.items.list.md_lighter, slot: 'care', yearly: { health: 0.5 } } } } };
    const swapped = E.startIsekai({ seed: 24, items: careIt([]), overlapStage: 2 });
    for (let i = 0; i < 2; i++) {
      E.nextIsekaiCard(swapped);
      E.chooseIsekai(swapped, 0);
    }
    swapped.skills = [];
    Object.assign(swapped, { step: 'event', due: 'cr_modern_lighter' });
    swapped.st.gold = 100;
    E.chooseIsekai(swapped, 0, careLoot);
    check('ใบ 197 เก็บของในต่างโลกได้กติกาเดียวกัน', swapped.items.wear.care === 'md_lighter' && swapped.items.bag.join() === 'care_shoes', `${swapped.items.wear.care} · ${swapped.items.bag.join()}`);
    const modern = E.ISEKAI_EVENTS.filter((e) => e.id.startsWith('cr_modern_'));
    check('wo24 การ์ดของสมัยใหม่ 4 ใบออกตั้งแต่ขั้น 2', modern.length === 4 && modern.every((e) => e.overlap_stage[0] === 2));
    check('wo24 ไม่มีของ = ชาติต่างโลกไม่มีช่อง items', !('items' in E.startIsekai({ seed: 24 })));
  }
  const back = E.restore(E.snapshot({ st: phra.st }, content), content).st;
  check('ใบ 25 เซฟทายาทที่มีของตกทอดแล้วโหลด ของยังอยู่ช่องเดิม', back.items?.wear.charm === 'heir_phra');

  // ใบ tld373 เลือกผู้รับของชิ้นสุดท้าย: ทายาท = ได้ของ · พี่น้อง = ทายาทไม่ได้ของ แต่เริ่มผูกพันกับเขาตามความผูกพันที่ผู้ตายมีให้
  const gift = (pathId, sibBonds, pick) => {
    const { state: p } = playLife(mixSeed(1, 2525), content, BOTS.สุ่ม);
    for (const f of Object.keys(p.flags)) if (f.startsWith('has_amulet')) delete p.flags[f];
    delete p.items;
    p.kin = p.kin.filter((m) => !['child', 'grandchild', 'disciple'].includes(m.role));
    // ตัดคนออกแล้วต้องตัดบันทึกสูญเสียของเขาด้วย เกมจริงไม่ลบคนออกจากบ้าน
    p.kinLoss = (p.kinLoss ?? []).filter((l) => l.role !== 'child');
    const heirKid = addMember(p, 'child', { born: p.birthYear + p.age - 18 });
    for (const bond of sibBonds) addMember(p, 'child', { born: p.birthYear + p.age - 20 }).bond = bond;
    p.flags.has_kids = true;
    p.flags['has_amulet:phra'] = true;
    const af = E.startAfterlife(p);
    const P = E.PATHS.findIndex((x) => x.id === pathId);
    let card = E.nextAfterCard(af);
    for (; !card.done; card = E.nextAfterCard(af)) {
      if (card.kind === 'path') E.chooseAfter(af, P, heirKid.id);
      else if (card.choices?.length) E.chooseAfter(af, Math.max(0, (card.locked ?? []).findIndex((x) => !x)));
    }
    const after = pick === null ? null : E.giveHeirloom(af, pick);
    const heir = af.heir;
    const st = nextLife(af);
    return { card, after, heir, st, sib: st.kin.find((m) => m.role === 'sibling'), line: st.due.find((d) => d.kind === 'intro').inherit.find((s) => s.startsWith('ของตกทอด')) };
  };
  const keep = gift('blood', [90], 0);
  const skip = gift('blood', [90], null);
  check('ใบ tld373 การ์ดส่งต่อให้เลือกผู้รับ = ทายาท + พี่น้องที่ยังอยู่ · ให้ทายาทหรือไม่กดได้ชีวิตเดียวกัน', keep.card.gift?.to.length === 2 && keep.st.items?.wear.charm === 'heir_phra' && JSON.stringify(keep.heir) === JSON.stringify(skip.heir) && !keep.after.gift, JSON.stringify(keep.card.gift));
  const [near, mid, far] = [90, 50, 10].map((bond) => gift('blood', [bond], 1));
  const bonds = [near, mid, far].map((r) => r.heir.sibs[0].bond);
  check('ใบ tld373 ให้พี่น้อง: ความผูกพันตั้งต้นต่างตามความผูกพันที่ผู้ตายมีให้ (84/60/36) และติดไปถึงชีวิตทายาท', bonds.join('/') === '84/60/36' && near.sib.bond > far.sib.bond, `${bonds.join('/')} · ในชีวิต ${near.sib.bond}/${far.sib.bond}`);
  check('ใบ tld373 ให้พี่น้อง: ทายาทไม่ได้ของ · บรรทัดเปิดชีวิตบอกว่าของอยู่กับใคร', !near.heir.heirloom && !near.st.items && !!near.line?.includes(`อยู่กับ${near.card.gift.to[1].name}`) && !!near.after.given, near.line ?? JSON.stringify(near.st.items));
  const only = gift('blood', [], null);
  const baby = gift('child', [90], null);
  check('ใบ tld373 ลูกคนเดียว และทางกลับมาเกิดเป็นลูกหลานตัวเอง = ไม่มีการ์ดเลือก ของถึงทายาทเหมือนเดิม', !only.card.gift && only.st.items?.wear.charm === 'heir_phra' && !baby.card.gift && baby.st.items?.wear.charm === 'heir_phra');
  // ร่วมกับของที่พกข้ามชาติ (world-overlap 24): ชิ้นที่พกอยู่กับผู้เล่นเสมอ ตัวเลือกผู้รับมีแค่อีกชิ้น
  const both373 = (items, flag) => {
    const { state: p } = playLife(mixSeed(1, 2525), content, BOTS.สุ่ม);
    for (const f of Object.keys(p.flags)) if (f.startsWith('has_amulet')) delete p.flags[f];
    p.kin = p.kin.filter((m) => !['child', 'grandchild', 'disciple'].includes(m.role));
    p.kinLoss = (p.kinLoss ?? []).filter((l) => l.role !== 'child');
    const kid = addMember(p, 'child', { born: p.birthYear + p.age - 18 });
    addMember(p, 'child', { born: p.birthYear + p.age - 20 }).bond = 90;
    p.flags.has_kids = true;
    if (flag) p.flags[flag] = true;
    p.items = items;
    const af = E.startAfterlife(p);
    let asked = 0;
    for (let card = E.nextAfterCard(af); ; card = E.nextAfterCard(af)) {
      if (card.done) return { af, card, asked };
      if (card.ask) asked++;
      if (card.kind === 'path') E.chooseAfter(af, E.PATHS.findIndex((x) => x.id === 'blood'), kid.id);
      else if (card.choices?.length) E.chooseAfter(af, Math.max(0, (card.locked ?? []).findIndex((x) => !x)));
    }
  };
  const worn2 = () => ({ wear: { charm: 'dg_takrut', weapon: 'dg_knife', outfit: null }, bag: [], cap: 6 });
  const two = both373(worn2());
  const mid2 = E.restore(E.snapshot({ st: two.af.st, af: two.af, card: two.card }, content), content);
  const given = [two.af, mid2.af].map((x) => {
    const card = E.giveHeirloom(x, 1);
    const st = nextLife(x);
    return { card, ids: E.itemIds(st.items).join(), bond: st.kin.find((m) => m.role === 'sibling')?.bond };
  });
  check('ใบ tld373 × wo24 พกชิ้นหนึ่ง ยกอีกชิ้นให้พี่น้อง: ชิ้นที่พกยังอยู่กับผู้เล่น · โหลดเซฟกลางคำถามแล้วยกได้เท่ากัน', two.asked === 1 && two.card.gift?.item === content.items.list.dg_knife.name && two.card.keep === content.items.list.dg_takrut.name && given.every((g) => g.ids === 'dg_takrut' && g.card.done && !g.card.gift) && given[0].bond === given[1].bond, `${given.map((g) => `${g.ids}/${g.bond}`).join(' · ')}`);
  const lone = both373({ wear: { charm: 'dg_takrut', weapon: null, outfit: null }, bag: [], cap: 6 });
  check('ใบ tld373 × wo24 มีของชิ้นเดียว = พกไปเอง ไม่มีของเหลือให้เลือกผู้รับ', !lone.asked && !lone.card.gift && E.itemIds(nextLife(lone.af).items).join() === 'dg_takrut');
  // เซฟที่ค้างบนการ์ดส่งต่อตั้งแต่ก่อนมีตัวเลือกนี้: ไม่มีช่อง gift ทั้งบนการ์ดและ af · heir มีของตกทอดอยู่แล้ว
  const pre = both373(worn2());
  delete pre.af.gift;
  delete pre.card.gift;
  const old = E.restore(E.snapshot({ st: pre.af.st, af: pre.af, card: pre.card }, content), content);
  let threw = false;
  try { E.giveHeirloom(old.af, 1); } catch { threw = true; }
  check('ใบ tld373 เซฟเก่าที่ค้างบนการ์ดส่งต่อ: ไปเกิดได้ ทายาทได้ของครบ ยกของย้อนหลังไม่ได้', threw && E.itemIds(nextLife(old.af).items).join() === 'dg_takrut,dg_knife');
  const kept = E.restore(E.snapshot({ st: near.st }, content), content).st;
  check('ใบ tld373 เซฟทายาทที่ยกของให้พี่น้องแล้วโหลด ความผูกพันคงเดิม', kept.kin.find((m) => m.role === 'sibling')?.bond === near.sib.bond && !kept.items);
}

// world-overlap 41 ขั้นนักล่า: เกตแรงตามขั้นนักล่าเท่านั้น · ตำแหน่งการเมืองไม่นับ · ขั้นแรกและคนไม่ใช่นักล่าน้ำหนักเท่าเดิม
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const at = (ladder, office) => Object.assign(newLife(mixSeed(1, 4100), content), { ladder, office });
  const mul = (st) => E.poolMultiplier(st, { hunter_rank: 1.3 });
  const hunter = (rank) => at({ id: 'hunter', rank, since: 30, prog: 0, from: 20 });
  const got = [0, 1, 2, 3].map((r) => mul(hunter(r)));
  check('wo41 ตัวคูณขั้นนักล่า 0–3 = 1.3 ยกกำลังขั้น', got.every((x, r) => near(x, 1.3 ** r)), got.map(f2).join(' '));
  const other = [at(null), at({ id: 'trade', rank: 3, since: 30, prog: 0, from: 20 }), at(null, { rank: 'kamnan' })].map(mul);
  check('wo41 คนไม่ใช่นักล่า (สายอื่น · มีตำแหน่งการเมือง) ไม่ได้ตัวคูณเกต', other.every((x) => x === 1), other.join(' '));
  const boss = content.events.find((e) => e.id === 'dungeon_hunt_boss_01');
  // ทางใช้ของครั้งเดียวไม่มีทางตาย จึงไม่เอียงตามขั้นนักล่า
  const fights = boss.choices.filter((c) => c.outcomes && !c.use_item);
  const potion = boss.choices.find((c) => c.id === 'potion');
  check('wo41 ทางกระดกยา: ไม่เอียงตามขั้นนักล่า · ไม่มีทางตาย', potion?.outcomes?.length > 0 && potion.outcomes.every((o) => o.multipliers?.hunter_rank === undefined && !o.effects?.die), String(potion?.outcomes?.length));
  check('wo41 ห้องบอสทุกทางสู้: ทางตาย 1.3 · ชนะใหญ่ 1.2', fights.length === 3 && fights.every((c) => c.outcomes.every((o) => o.multipliers?.hunter_rank === (o.effects?.die ? 1.3 : o.ok ? 1.2 : undefined))), fights.map((c) => c.id).join(' '));
  const gates = content.events.filter((e) => e.id.startsWith('overlap_dungeon_'));
  check('wo41 ใบเข้าเกตทั้ง 4 ใบ: ทางถูกซุ่ม 1.3 · ทางอื่นไม่คูณ', gates.length === 4 && gates.every((e) => e.choices.every((c) => (c.outcomes ?? []).every((o) => o.multipliers?.hunter_rank === (c.id === 'hunt' && !o.ok ? 1.3 : undefined)))), String(gates.length));
}

// world-overlap 20 ร่างทรง: ใบรับธงออกขั้น 2 อย่างเดียว · อิสลาม/คริสต์ไม่มีปุ่มรับ · ธงต่อท้ายชื่องานทั้งตอนทำงานและเกษียณ · ลูกไม่สืบ
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const ev = content.events.find((e) => e.id === 'overlap_medium_01');
  const planned = (stage) => Array.from({ length: 300 }, (_, i) => {
    const st = newLife(mixSeed(i, 2000), content);
    st.overlap = E.OVERLAP_STAGE_MIN[stage];
    E.overlapPlan(st);
    return st.scheduled.some((x) => x.event === ev.id);
  }).filter(Boolean).length;
  const got = [1, 2, 3, 4].map(planned);
  check('wo20 ใบรับร่างทรงเข้าตารางนัดเฉพาะขั้น 2', got[1] > 0 && got[0] === 0 && got[2] === 0 && got[3] === 0, got.join(' '));
  const ids = (religion) => {
    const st = newLife(mixSeed(1, 2001), content);
    Object.assign(st, { age: 30, religion, pending: ev });
    const before = st.flags.medium;
    return ev.choices.filter((c) => (c.id === 'accept' || c.id === 'send_temple') && whenOk(st, c.show_if ?? {}) && !(c.hide_if && whenOk(st, c.hide_if))).map((c) => c.id).join() + (before ? '!' : '');
  };
  check('wo20 พุทธได้ปุ่มรับ · อิสลามกับคริสต์ได้ปุ่มพาไปหาคนอื่นแทน', ids('พุทธ') === 'accept' && ids('อิสลาม') === 'send_temple' && ids('คริสต์') === 'send_temple', ['พุทธ', 'อิสลาม', 'คริสต์'].map(ids).join(' | '));
  const st = newLife(mixSeed(1, 2002), content);
  Object.assign(st, { age: 30, workFrom: 20 });
  const plain = [E.jobText(st, 30), E.jobText(st, 70)];
  st.pending = ev;
  E.choose(st, ev.choices.findIndex((c) => c.id === 'accept'));
  st.age = 30;
  const marked = [E.jobText(st, 30), E.jobText(st, 70)];
  check('wo20 กดรับแล้วชื่องานต่อท้าย "ร่างทรง" ทั้งตอนทำงานและเกษียณ · ก่อนรับเท่าเดิม', st.flags.medium && marked.every((t, i) => t === `${plain[i]} · ร่างทรง`) && plain[1].startsWith('เกษียณ ('), marked.join(' | '));
  check('wo20 ลูกไม่สืบธง: ไม่อยู่ในทะเบียนธงทายาท', !Object.hasOwn(content.heir ?? {}, 'medium'));
}

// world-overlap 32 ชุดจบโลก: ค่าถึงขั้นสุดออก 4 ใบติดกันปีเดียว ไม่ก่อนอายุ 13 · ผลการ์ดฆ่ากลางชุดไม่ได้ · จบแบบหายตัว ไม่มีใบตามหา ไม่มีสาเหตุตาย
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const run = (seed, { value = E.OVERLAP_STAGE_MIN[4], raiseAt = 0, weak = false } = {}) => {
    const born = newLife(seed, content);
    if (!raiseAt) born.overlap = value;
    const rng = makeRng(seed);
    const seen = [];
    const { state } = playLife(seed, content, (card) => {
      const open = openChoices(card);
      const hurt = weak && card.id === 'world_end_02' ? 1 : -1;
      return hurt >= 0 ? hurt : open[rng.int(0, open.length - 1)];
    }, (card, st) => {
      if (raiseAt && st.age >= raiseAt && !st.overlap) st.overlap = value;
      if (weak && card.id === 'world_end_02') st.health = 1;
      seen.push({ kind: card.kind, id: card.id, age: card.age, search: !!card.search });
    }, born);
    return { seen, state, set: seen.filter((c) => c.id?.startsWith('world_end_')) };
  };
  const lives = Array.from({ length: 40 }, (_, i) => run(mixSeed(i, 3200))).filter((l) => l.state.age >= 13);
  const ids = E.WORLD_END.ids.join();
  check('wo32 เกิดมาขั้นสุด: ชุด 4 ใบตามลำดับในปีเดียว ที่อายุ 13 พอดี แล้วชีวิตจบ', lives.length >= 30 && lives.every((l) => l.set.map((c) => c.id).join() === ids && l.set.every((c) => c.age === 13) && l.state.age === 13 && l.state.worldEnded), `${lives.length} ชีวิต · อายุเริ่ม ${[...new Set(lives.map((l) => l.set[0]?.age))].join()}`);
  check('wo32 จบแบบหายตัว: ไม่มีใบตามหาคนหาย ไม่มีงานศพ ไม่มีสาเหตุตาย', lives.every((l) => E.isGone(l.state) && E.goneKind(l.state) === 'world' && !l.state.cause && !l.seen.some((c) => c.search || c.id?.startsWith('funeral_'))) && E.lifeEndWord('world') === 'อยู่ถึงวันโลกสิ้น อายุ');
  const mid = run(mixSeed(7, 3200), { raiseAt: 30 });
  check('wo32 ค่าขึ้นถึงขั้นสุดกลางชีวิต: ชุดออกในปีนั้นต่อเลย', mid.set.map((c) => c.id).join() === ids && mid.set[0].age >= 30 && mid.state.age === mid.set[0].age, `${mid.set[0]?.age} → ${mid.state.age}`);
  const below = run(mixSeed(7, 3200), { value: E.OVERLAP_STAGE_MIN[4] - 1 });
  check('wo32 ตัวควบคุม: ต่ำกว่าขั้นสุดหนึ่งแต้ม ไม่ออกชุด และไม่เพิ่มช่องใน state', !below.set.length && !('worldEnd' in below.state) && below.state.age > 13);
  // รับทุกใบชวนไปต่างโลก: ปีที่ขึ้นเป็น 13 ใบชวนต้องไม่แทรกหน้าชุดจบโลก (decisions 1118)
  const eager = Array.from({ length: 200 }, (_, i) => {
    const born = newLife(mixSeed(i, 3201), content);
    born.overlap = E.OVERLAP_STAGE_MIN[4];
    const rng = makeRng(i);
    // ธง isekai: playLife ปฏิเสธใบชวนแทนบอทที่ไม่ประกาศว่ารับ
    const bot = Object.assign((card) => (card.entry ? E.ENTRY.accept : openChoices(card)[rng.int(0, openChoices(card).length - 1)]), { isekai: true });
    return playLife(mixSeed(i, 3201), content, bot, undefined, born).state;
  }).filter((st) => st.age >= 13);
  const fled = eager.filter((st) => !st.worldEnded).length;
  check('wo32 รับใบชวนต่างโลกก็หนีโลกสิ้นไม่ได้', eager.length >= 150 && fled === 0, `${fled}/${eager.length} ชีวิตหนีได้`);
  const hurt = content.events.find((e) => e.id === 'world_end_02').choices.findIndex((c) => (c.effects?.health ?? 0) < 0);
  const weak = run(mixSeed(3, 3200), { weak: true });
  check('wo32 หลอดหมดจากผลการ์ดกลางชุดก็ยังเล่นจนจบชุด', hurt === 1 && weak.set.length === 4 && weak.state.worldEnded && !weak.state.cause, `${weak.set.length} ใบ · ${weak.state.cause ?? '-'}`);
  // ปุ่มบนการ์ดผลเป็นทางเดินของชีวิตปกติ กลางชุดจบโลกต้องไม่ขึ้น ไม่งั้นค่าของปุ่มฆ่าได้ก่อนโลกสิ้น
  let buttons = 0;
  const low = Array.from({ length: 200 }, (_, i) => {
    const born = newLife(mixSeed(i, 3200), content);
    born.overlap = E.OVERLAP_STAGE_MIN[4];
    const rng = makeRng(mixSeed(i, 3200));
    return playLife(mixSeed(i, 3200), content, (card) => openChoices(card)[rng.int(0, openChoices(card).length - 1)], (card, st) => {
      if (card.id === E.WORLD_END.ids[0]) st.health = 1;
      if (st.worldEnd !== undefined && card.kind === 'result' && card.choices?.length) buttons += 1;
    }, born).state;
  }).filter((st) => st.worldEnd !== undefined);
  check('wo32 การ์ดผลของชุดจบโลกไม่มีปุ่ม', low.length >= 150 && buttons === 0, `${buttons} ใบมีปุ่ม · ${low.length} ชีวิต`);
  const early = low.filter((st) => !st.worldEnded).length;
  check('wo32 หลอดเหลือน้อยตอนเข้าชุด: จบแบบโลกสิ้นทุกชีวิต', low.length >= 150 && early === 0, `${early}/${low.length} ชีวิตตายก่อน`);
}

// world-overlap 33 รอบใหม่: ปรโลกย่อใบเดียว 2 ปุ่ม · ค่าซ้อน 0 ไม่พกญาติตาย มรดก สกิล · โลกใหม่ลืมว่าเคยกลับ · เก็บคนที่เห็น
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  E.setAfterlifeHold(true);
  const ended = (seed) => {
    const born = newLife(seed, content);
    born.overlap = E.OVERLAP_STAGE_MIN[4] + 8;
    born.lineage = [{ gen: 0, name: 'ก้อย', sex: 'หญิง', province: born.province, cls: born.cls, age: 71, cause: 'other', isekai: true }];
    born.deadKin = [{ gen: 0, name: 'ก้อย', role: 'parent', bond: 50, cause: 'other' }];
    const rng = makeRng(seed);
    const { state } = playLife(seed, content, (card) => openChoices(card)[rng.int(0, openChoices(card).length - 1)], undefined, born);
    Object.assign(state, { nature: { bold: 2 }, taboos: { probe: 0 }, tabooBroken: {} });
    return state;
  };
  const go = (state, idx) => {
    const af = E.startAfterlife(state);
    const first = E.nextAfterCard(af);
    E.chooseAfter(af, idx);
    const done = E.nextAfterCard(af);
    return { af, first, done, next: E.nextLife(af, ['sword'], { sword: 3 }) };
  };
  const lives = Array.from({ length: 30 }, (_, i) => mixSeed(i, 3300)).map((s) => ({ s, st: ended(s) })).filter((l) => l.st.worldEnded);
  const got = lives.map((l) => ({ ...go(ended(l.s), 0), old: l.st }));
  E.setAfterlifeHold(false);
  check('wo33 ปรโลกย่อ: การ์ดเดียว 2 ปุ่ม เฉลยบัญชี แล้วเกิดได้เลย', got.length >= 20 && got.every((g) => g.first.kind === 'world' && g.first.choices.length === 2 && g.first.reckoning && g.done.done && g.af.cards === 2), `${got.length} ชีวิต`);
  check('wo33 รอบใหม่: ค่าซ้อน 0 · ไม่มีรายชื่อญาติตาย มรดก ของตกทอด สกิล · ผังต่อท้าย เลขรุ่นนับต่อ', got.every((g) => !g.next.overlap && !g.next.deadKin && !g.next.items && !g.af.heir.legacy && !g.af.heir.house && !g.next.skills?.length && g.next.gen === (g.old.gen ?? 1) + 1 && g.next.lineage.length === 2 && g.next.lineage.at(-1).newWorld));
  check('wo33 โลกใหม่ลืมว่าตระกูลเคยกลับจากต่างโลก (แถวต่างโลกก่อนโลกสิ้นไม่นับ)', got.every((g) => !E.overlapLeftIsekai(g.next) && E.overlapLeftIsekai({ lineage: g.next.lineage.map((l) => ({ ...l, newWorld: false })) })));
  check('wo33 บัญชีส่งต่อ 30–70% สูตรเดิม', got.every((g) => g.af.heir.carried >= 0.3 && g.af.heir.carried <= 0.7));
  check('wo33 คนที่เห็นโลกสิ้นถูกเก็บไว้ และติดไปรอบใหม่', got.every((g) => g.next.worldSeen?.some((w) => w.role === 'self' && w.name === g.old.name)), JSON.stringify(got[0]?.next.worldSeen?.slice(0, 3)));
  const famed = () => Object.assign(ended(lives[0].s), { fame: 4 });
  const want = E.startAfterlife(famed()).st;
  E.setAfterlifeHold(true);
  const kinF = go(famed(), 0).af.heir;
  const outF = go(famed(), 1).af.heir;
  E.setAfterlifeHold(false);
  check('wo33 ปุ่มตระกูลได้ชื่อเสียงตามสูตรส่งต่อ · ปุ่มนอกตระกูลเป็น 0 · แถวผังจดค่าจริงทั้งคู่', want.fame === 4 && kinF.fame > 0 && outF.fame === 0 && kinF.lineage.at(-1).fame === kinF.fame && outF.lineage.at(-1).fame === kinF.fame && kinF.bonus.network > outF.bonus.network, `${kinF.fame} / ${outF.fame} · แถว ${kinF.lineage.at(-1).fame} ${outF.lineage.at(-1).fame} · เครือข่าย ${kinF.bonus.network.toFixed(1)} / ${outF.bonus.network.toFixed(1)}`);
  const home = ended(lives[0].s);
  home.kin = [{ id: 1, role: 'child', name: 'ลูก', alive: true }, { id: 2, role: 'pet', name: 'หมา', alive: true }, { id: 3, role: 'herd', name: 'ควาย', alive: true }, { id: 4, role: 'spouse', name: 'อดีต', alive: true, status: 'divorced' }, { id: 5, role: 'partner', name: 'คนที่ไป', alive: true, left: true }, { id: 6, role: 'child', name: 'จากไปแล้ว', alive: false }];
  home.parents = [{ name: 'แม่', alive: true }, { name: 'พ่อ', alive: false }];
  E.setAfterlifeHold(true);
  const seen = go(home, 0).af.heir.worldSeen.map((w) => w.name);
  E.setAfterlifeHold(false);
  check('wo33 รายชื่อคนที่เห็น = ตัวเรากับคนในบ้านที่ยังอยู่ ไม่รวมสัตว์ คนหย่า คนที่ออกไป', seen.join() === [home.name, 'แม่', 'ลูก'].join(), seen.join());
  const walk = E.playAfterlife(ended(lives[0].s), () => 0);
  const stay = E.startAfterlife(ended(lives[0].s));
  E.nextAfterCard(stay);
  let refused = false;
  try { E.chooseAfter(stay, E.PATHS.findIndex((p) => p.id === 'isekai')); } catch { refused = true; }
  check('wo33 ชีวิตที่เห็นโลกสิ้นไปต่างโลกต่อไม่ได้', refused && !walk.isekaiLives.length && !walk.isekai && walk.path === 'kin', `${walk.path} · ${walk.isekaiLives.length}`);
  E.setAfterlifeHold(true);
  const other = go(ended(lives[0].s), 1);
  E.setAfterlifeHold(false);
  check('wo33 ปุ่มตระกูลได้นิสัยกับข้อห้าม · ปุ่มนอกตระกูลไม่ได้', got[0].af.heir.nature?.bold === 2 && 'probe' in got[0].af.heir.taboos && !other.af.heir.nature && !Object.keys(other.af.heir.taboos).length, JSON.stringify([got[0].af.heir.taboos, other.af.heir.taboos]));
}

// world-overlap 34 ค่าถึงขั้นสุดตอนอยู่ต่างโลก: ที่นั่นไม่มีใบจบโลก · กลับบ้าน = โลกสิ้นในชีวิตเดิม · หลงทริปหรือปรโลกส่งข้าม = โลกสิ้นในชาติไทยถัดไป
// ค่าเริ่มต่ำกว่าขั้นสุดหนึ่งแต้มในตระกูลที่เคยออกจากต่างโลก ⇒ เข้าซ้ำครั้งแรกถึงขั้นสุดตั้งแต่อยู่ที่นั่น
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const TOP = E.OVERLAP_STAGE_MIN[4];
  const P = (id) => E.PATHS.findIndex((p) => p.id === id);
  const bot = (accept, cross) => {
    const any = (card, rng) => openChoices(card)[rng.int(0, openChoices(card).length - 1)];
    return Object.assign((card, rng, h) => {
      if (card.entry) return accept ? E.ENTRY.accept : E.ENTRY.decline;
      if (card.kind === 'path') {
        const want = cross && !h?.from ? P('isekai') : P('reborn');
        return openChoices(card).includes(want) ? want : any(card, rng);
      }
      return any(card, rng);
    }, { isekai: true, trip: any });
  };
  const isEnd = (card) => !!card.id?.startsWith('world_end_');
  let abroad = 0;
  const live = (seed, b, born) => {
    const set = [];
    let top = false;
    const { state } = playLife(seed, content, b, (card, st) => {
      if (st.trip) {
        if (isEnd(card)) abroad++;
        if (st.trip.overlapStage === 4) top = true;
      } else if (isEnd(card)) set.push({ id: card.id, age: card.age });
    }, born);
    return { state, set, top };
  };
  const near = (seed) => Object.assign(newLife(seed, content), { overlap: TOP - 1, lineage: [{ gen: 0, isekai: true, name: 'ก้อย', world: 'x', ending: 'x' }] });
  const ids = E.WORLD_END.ids.join();
  const full = (l) => l.set.map((c) => c.id).join() === ids && !!l.state.worldEnded;
  const heirOf = (af) => {
    const st = E.nextLife(af);
    return { value: E.overlapOf(st), stage: E.overlapStageOf(st), ...live(st.seed, bot(false, false), st) };
  };
  E.setAfterlifeHold(false);
  const trips = Array.from({ length: 60 }, (_, i) => mixSeed(i, 3400)).map((s) => live(s, bot(true, false), near(s))).filter((l) => l.top);
  const home = trips.filter((l) => !l.state.tripLost);
  const lost = trips.filter((l) => l.state.tripLost);
  check('wo34 ถึงขั้นสุดระหว่างทริปแล้วกลับบ้าน: ชุดจบโลกครบในชีวิตเดิม', home.length >= 5 && home.every(full), `${home.filter(full).length}/${home.length} ชีวิต`);
  const lostHeirs = lost.map((l) => heirOf(E.playAfterlife(l.state, bot(false, false))));
  const grown = lostHeirs.filter((h) => h.state.age >= 13);
  check('wo34 หลงทริปตอนขั้นสุด: ชีวิตนั้นไม่มีใบจบโลก ทายาทเกิดมาขั้นสุดและได้ชุดครบที่อายุ 13', grown.length >= 5 && lost.every((l) => !l.set.length) && lostHeirs.every((h) => h.stage === 4) && grown.every((h) => full(h) && h.set.every((c) => c.age === 13)), `${grown.filter(full).length}/${grown.length} ทายาท`);
  let sawTop = 0;
  const sent = Array.from({ length: 20 }, (_, i) => mixSeed(i, 3401)).map((s) => {
    const l = live(s, bot(false, false), near(s));
    let top = false;
    const af = E.playAfterlife(l.state, bot(false, true), (card, a) => {
      if (!a.isekai) return;
      if (isEnd(card)) abroad++;
      if (a.isekai.overlapStage === 4) top = true;
    });
    if (top) sawTop++;
    return af.isekaiLives.length ? { before: l.set.length, ...heirOf(af) } : null;
  }).filter(Boolean);
  const sentGrown = sent.filter((h) => h.state.age >= 13);
  check('wo34 ปรโลกส่งเข้าต่างโลกจนถึงขั้นสุด: ชาติไทยถัดไปได้ชุดครบที่อายุ 13', sentGrown.length >= 10 && sawTop === sent.length && sent.every((h) => !h.before && h.value === TOP + 1) && sentGrown.every((h) => full(h) && h.set.every((c) => c.age === 13)), `${sentGrown.filter(full).length}/${sentGrown.length} ทายาท`);
  check('wo34 ไม่มีใบจบโลกในต่างโลก', trips.length > 0 && sawTop > 0 && abroad === 0, `${abroad} ใบ · ทริป ${trips.length} · ปรโลกส่ง ${sawTop}`);
}

// ใบ 197 ของบำรุง: การ์ดสุขภาพ 3 ปุ่มให้ของ · สวมแล้วหลอดบวกทุกปี · ชิ้นบวกมากกว่าสวมแทน · ไม่ตกทอด · ปีที่หายไปต่างโลกไม่บวก
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const pick = (st, card, choice) => {
    const ev = content.events.find((e) => e.id === card);
    st.queue = [];
    st.pending = ev;
    E.choose(st, ev.choices.findIndex((c) => c.id === choice));
    return st.queue.find((x) => x.kind === 'result' && x.tag === 'loot')?.text ?? '';
  };
  const st = newLife(mixSeed(1, 1970), content);
  st.age = 46;
  const first = pick(st, 'h196_exercise_habit', 'park');
  const shoes = st.items?.wear.care;
  const second = pick(st, 'h196_checkup_mid', 'private_full');
  const third = pick(st, 'h196_folk_doctor', 'village_herb');
  check('ใบ 197 การ์ดสุขภาพ 3 ปุ่มให้ของ · สมุดนัดบวกมากกว่าสวมแทนรองเท้า · ลูกประคบเข้าเป้', shoes === 'care_shoes' && st.items.wear.care === 'care_book' && st.items.bag.join() === 'care_shoes,care_compress' && first.includes('ใส่ช่องของบำรุง') && second.includes(`แทน${content.items.list.care_shoes.name}`) && third.includes('เก็บเข้าเป้'), `${JSON.stringify(st.items)} · ${second.slice(-40)}`);
  // เทียบกับชีวิตคู่ที่เป้ว่าง — เงินต่างกันเท่าราคาขายชิ้นเก่าพอดี
  const swapWith = (bag) => {
    const y = newLife(mixSeed(1, 1970), content);
    y.age = 46;
    y.items = { wear: { charm: null, weapon: null, outfit: null, care: 'care_shoes' }, bag, cap: 3 };
    return { y, text: pick(y, 'h196_checkup_mid', 'private_full') };
  };
  const full = swapWith(['dg_takrut', 'dg_knife', 'dg_vest']);
  const room = swapWith([]);
  const sold = full.y.money - room.y.money;
  check('ใบ 197 เป้เต็ม ชิ้นใหม่ยังขึ้นสวม ชิ้นเก่าขายได้เงิน', full.y.items.wear.care === 'care_book' && full.y.items.bag.length === 3 && full.text.includes('ขายต่อเพราะเป้เต็ม') && room.y.items.bag.join() === 'care_shoes' && sold > 0 && near(sold, E.moneyValue(full.y, content.items.list.care_shoes.sell)), `${sold} ${E.moneyValue(full.y, content.items.list.care_shoes.sell)}`);
  const year = (care, catchUp, bag = []) => {
    const y = newLife(mixSeed(1, 1971), content);
    y.age = 30;
    y.health = 50;
    if (care !== undefined) y.items = { wear: { charm: null, weapon: null, outfit: null, care }, bag, cap: 3 };
    E.stepYear(y, catchUp);
    return y.health;
  };
  const gain = year('care_book', false) - year(undefined, false);
  const low = year('care_shoes', false) - year(undefined, false);
  const away = year('care_book', true) - year(undefined, true);
  const bagged = year(null, false, ['care_book']) - year(undefined, false);
  check('ใบ 197 ของที่สวมบวกหลอดทุกปี (+0.5 · +0.25) · ของในเป้ไม่บวก · ปีที่หายไปต่างโลกไม่บวก', near(gain, 0.5) && near(low, 0.25) && near(away, 0) && near(bagged, 0), `${gain} ${low} ${away} ${bagged}`);
  const old = newLife(mixSeed(1, 1972), content);
  old.items = { wear: { charm: null, weapon: null, outfit: null }, bag: [], cap: 3 };
  old.age = 46;
  pick(old, 'h196_checkup_mid', 'private_full');
  check('ใบ 197 เซฟเก่าที่ไม่มีช่อง care ได้ของแล้วสวมได้', old.items.wear.care === 'care_book');
}

// ใบ B99a ประตูทางมืด: ใบ fixture dark_gate ในกองจริง · สายบาปต้องถูกชวน · ทุกครั้งที่ออกต้องเลือกบาปเองถึงเกณฑ์ ไม่ว่าเงินตึงหรือไม่
// ตัวควบคุม: ถอด dark_gate จากใบเดียวกัน ⇒ ต้องออกกับคนที่ประตูปิดด้วย ไม่งั้นข้อ "ทุกครั้งประตูเปิด" ผ่านเพราะใบไม่ออกเลย
{
  const base = loadContent();
  const dark = loadEvents('content-fixtures/good/').filter((e) => e.when?.dark_gate);
  // หนุนน้ำหนักใบ fixture ×100 ให้จั่วถึงตอนประตูเปิด · ตัวควบคุมใช้น้ำหนักเดียวกัน
  const seeds = Array.from({ length: 600 }, (_, i) => mixSeed(0xb99a, i));
  const run = (events, botName, n) => {
    const content = { ...base, events: [...base.events, ...events.map((e) => ({ ...e, weight: e.weight * 100 }))] };
    const ids = new Set(events.map((e) => e.id));
    let lives = 0, shown = 0, closed = 0, loose = 0;
    for (let i = 0; i < n; i++) {
      let hit = false;
      playLife(seeds[i], content, BOTS[botName], (card, st) => {
        if (card.kind !== 'event' || !ids.has(card.id)) return;
        shown++;
        hit = true;
        if (!(sinPicks(st) >= DARK_GATE.picks)) closed++;
        else if (!moneyTight(st)) loose++;
      });
      if (hit) lives++;
    }
    return { lives, shown, closed, loose };
  };
  // ใบนี้ออกราว 1% ของชีวิตสายบาป ตัวอย่างเล็กได้ 0 เพราะ seed เลื่อนเมื่อกองเปลี่ยน
  const sin = run(dark, 'สายบาป', 600);
  const merit = run(dark, 'สายบุญ', 150);
  const open = run(dark.map((e) => ({ ...e, when: { ...e.when, dark_gate: undefined } })), 'สายบุญ', 150);
  check('ใบ B99a สายบาปถูกชวนทำผิด', sin.lives > 0, `${sin.lives}/600 ชีวิต`);
  check('ใบ B99a คนเงินไม่ตึงก็ถูกชวน', sin.loose > 0, `${sin.loose} ครั้ง`);
  check('ใบ B99a ทุกครั้งที่ใบออก ประตูเปิด', sin.closed + merit.closed === 0, `ออก ${sin.shown + merit.shown} · ประตูปิด ${sin.closed + merit.closed}`);
  check('ใบ B99a สายบุญถูกชวนน้อยกว่าสายบาปมาก', merit.lives * 5 <= sin.lives, `${merit.lives} vs ${sin.lives}`);
  check('ใบ B99a ตัวควบคุม: ถอดประตู ⇒ ออกกับคนที่ประตูปิด', open.closed > 0, `ประตูปิด ${open.closed}`);
}

// วงปรโลก (ใบ 107): ทางเป็นลูก/เกิดใหม่เข้าวง เล่นครบปีหรือชีวิตทิพย์หมด แล้วการ์ดส่งต่อ · ถูกเรียกตัวข้ามวง
// · เซฟกลางวงโหลดแล้วเดินต่อได้ผลเดิม · เซฟเก่า (steps ไม่มี loop) เล่นแบบเดิม · วงไม่แตะทายาท
{
  const E = await import('../src/engine/index.mjs');
  const { snapshot, restore } = await import('../src/engine/save.mjs');
  const content = loadContent();
  const P = (id) => E.PATHS.findIndex((p) => p.id === id);
  const first = (card) => Math.max(0, (card.locked ?? []).findIndex((x) => !x));
  const life = (k, tweak) => {
    const { state } = playLife(mixSeed(1, 1070 + k), content, BOTS.สุ่ม);
    tweak?.(state);
    return state;
  };
  // เดินระหว่างชาติด้วยมือ: old = ตัดขั้นวงแบบเซฟก่อนมีวง · stop = หยุดแล้วคืน af ค้างพร้อมการ์ดบนจอ
  const drive = (af, { stop, card: shown } = {}) => {
    const loop = [];
    let card = shown ?? E.nextAfterCard(af);
    for (;;) {
      if (card.loop) loop.push(card);
      if (stop?.(card, af)) return { af, card, loop };
      if (card.choices?.length) E.chooseAfter(af, card.kind === 'path' ? P('reborn') : first(card));
      if (card.done) return { af, card, loop };
      card = E.nextAfterCard(af);
    }
  };
  const begin = (st, old) => {
    const af = E.startAfterlife(st);
    if (old) af.steps = af.steps.filter((s) => s !== 'loop');
    return af;
  };
  const skip = (k, v) => (k === 'content' ? undefined : v);
  const heirOf = (af) => JSON.stringify(af.heir, skip);
  const sansBooks = (af) => JSON.stringify({ ...af.heir, ledger: 0, kept: 0 }, skip);

  const a = drive(begin(life(0)));
  const l = a.af.loop;
  const years = a.loop.filter((c) => c.kind === 'scene');
  const start = years[0]?.loop;
  const want = E.LOOP.start[l?.realm] ?? {};
  check('วงปรโลก: ทางเกิดใหม่เข้าวง ปีละการ์ด · ปีทิพย์ตามช่วงบนคำตัดสิน · จบแล้วการ์ดส่งต่อ', !!l && l.segs.length === 1 && l.years === a.af.verdict.segments[0].years && years.length === l.year && a.loop.at(-1).kind === 'loopEnd' && a.card.kind === 'carry', l ? `${l.realm} ${l.year}/${l.years} ปี · จบ ${l.end}` : 'ไม่เข้าวง');
  check('วงปรโลก: ค่าเริ่มตามภูมิ · ปัญญาธรรม/ผูกพัน = ครึ่งความรู้/ความสัมพันธ์ตอนตาย', !!start && start.health === want.health && start.happiness === Math.max(0, Math.min(100, want.happiness + (a.af.court?.happiness ?? 0))) && start.knowledge === Math.max(0, Math.min(100, Math.round(a.af.st.knowledge * E.LOOP.inherit) + (a.af.court?.knowledge ?? 0))) && start.relations === Math.round(a.af.st.relations * E.LOOP.inherit), start ? `${start.health}/${start.happiness}/${start.knowledge}/${start.relations}` : '');

  // บาปหนัก = นรก 30 ปี ชีวิตทิพย์เริ่ม 30 ลดปีละ 2 ⇒ หมดก่อนครบ · ตัวควบคุม: ไม่ลดเอง + เริ่มเต็ม ⇒ อยู่ครบ (การ์ดบางใบหักชีวิตทิพย์เองด้วย)
  // ส่วนเกิน 20 = ขุมตื้น · บวกก้อนใหญ่จะตกโลกันตร์ซึ่งชีวิตทิพย์ไม่ลดและไม่มีใบสังคม
  const heavy = (st) => { st.ledger.sin = 28; };
  const h = drive(begin(life(1, heavy))).af.loop;
  check('วงปรโลก: ชีวิตทิพย์หมดก่อนครบปี = ไปเกิดเร็วขึ้น', h?.realm === 'hell' && h.end === 'spent' && h.year < h.years, h ? `${h.realm} ${h.year}/${h.years}` : 'ไม่เข้าวง');
  const [drain, hp] = [E.LOOP.drain, E.LOOP.start.hell.health];
  Object.assign(E.LOOP, { drain: 0 });
  E.LOOP.start.hell.health = 100;
  const hc = drive(begin(life(1, heavy))).af.loop;
  Object.assign(E.LOOP, { drain });
  E.LOOP.start.hell.health = hp;
  check('วงปรโลก ตัวควบคุม: ไม่ลดเอง + เริ่มเต็ม ⇒ ด่านเห็นคนอยู่ครบ', hc?.end === 'served', hc ? `${hc.year}/${hc.years}` : '');

  const called = drive(begin(life(2, (st) => { st.flags.isekai_call = true; }))).af;
  check('วงปรโลก: ถูกเรียกตัว (isekai_call) ไปต่างโลกก่อน ได้วงหลังกลับ (ใบ 120)', !!called.loop && called.isekaiLives.length > 0 && called.steps.indexOf('loop') === 1, `ทาง ${called.path}`);

  {
    // hold ฉากระหว่างชาติ (ds05): เซฟที่ค้างกลางวงต้องจบได้ · ถือธงโกงความตายตายตรงไม่ผ่านศาล
    const mid = drive(begin(life(0)), { stop: (c) => !!c.loop && c.kind === 'scene' });
    setAfterlifeHold(true);
    const after = drive(mid.af, { card: mid.card });
    check('hold: เซฟค้างกลางวงเลือกใบที่ค้างแล้วไปยกของ/เกิดใหม่ได้ ไม่มีการ์ดวงใบใหม่', after.card.done && !!after.af.heir && after.loop.length === 1, `การ์ดวง ${after.loop.length}`);
    const fresh = drive(begin(life(0)));
    check('hold: คำตัดสินจดภูมิ ไม่เข้าวง · กำหนดเป็นปีของภูมิ', fresh.loop.length === 0 && !fresh.af.loop && !!fresh.af.verdict?.realm && fresh.card.done);
    const cheat = (hold) => {
      setAfterlifeHold(hold);
      let court = 0, dead = 0;
      for (let k = 0; k < 20; k++) {
        const st = newLife(mixSeed(1, 4200 + k), content);
        st.flags.cheat_death = true;
        const { state } = playLife(mixSeed(1, 4200 + k), content, BOTS.สุ่ม, (c) => { if (c.stage === E.AFTERLIFE_STAGE) court++; }, st);
        if (state.dead) dead++;
      }
      return { court, dead };
    };
    const ch = cheat(true), cc = cheat(false);
    check('hold: ถือธงโกงความตาย ตายตรงไม่ผ่านศาล (ตัวควบคุมปิด hold เจอศาล)', ch.court === 0 && ch.dead === 20 && cc.court > 0, `hold ${ch.court} · ปิด ${cc.court} · ตาย ${ch.dead}`);
    setAfterlifeHold(false);
  }

  // ปุ่มผู้สืบสายเลือด (B76 · ทายาทอายุจริง) ข้ามวงเหมือนถูกเรียกตัว — หาชีวิตที่มีรายชื่อ แล้วกดปุ่มนั้นด้วย id คนแรก
  let blood = null;
  for (let k = 10; k < 2000 && !blood; k++) {
    const st = life(k);
    if (!E.heirCandidates(st).length) continue;
    const af = E.startAfterlife(st);
    for (let card = E.nextAfterCard(af); !card.done; card = E.nextAfterCard(af)) {
      if (card.kind === 'path') E.chooseAfter(af, P('blood'), card.heirs[0].id);
      else if (card.choices?.length) E.chooseAfter(af, first(card));
      if (card.loop) af.sawLoop = true;
    }
    blood = af;
  }
  check('วงปรโลก: ปุ่มผู้สืบสายเลือด (ทายาทอายุจริง) ไม่เข้าวง', blood?.path === 'blood' && blood.loop === null && !blood.sawLoop, blood ? `ทาง ${blood.path}` : 'หาชีวิตที่มีรายชื่อไม่เจอ');

  // ใบ tld17 เรื่องค้างจากรุ่นก่อน: when.blood_heir อ่านทางของแถวผังล่าสุด · ตัวควบคุม = ชีวิตเดียวกันแต่แถวล่าสุดเป็นทางเป็นลูก
  const heir = blood && E.nextLife(blood);
  const asPath = (st, path) => ({ ...st, lineage: [...st.lineage.slice(0, -1), { ...st.lineage.at(-1), path }] });
  check('ใบ tld17 blood_heir: ทายาทปุ่มสายเลือดผ่าน · แถวผังเดียวกันทางเป็นลูก/เกิดใหม่ไม่ผ่าน · ชีวิตแรก (ผังว่าง) ไม่ผ่าน',
    !!heir && E.whenOk(heir, { blood_heir: true }) && !E.whenOk(asPath(heir, 'child'), { blood_heir: true }) && !E.whenOk(asPath(heir, 'reborn'), { blood_heir: true }) && !E.whenOk(life(3), { blood_heir: true }),
    heir ? `ทางแถวล่าสุด ${heir.lineage.at(-1)?.path}` : 'ไม่มีทายาท');
  const evs = content.events.filter((e) => e.when?.blood_heir);
  const LEFT = ['own_business', 'home_owner', 'caught_fraud', 'loan_shark', 'guarantor'];
  // ทายาทที่สุ่มได้อาจถือธงนั้นเองอยู่แล้ว (เช่นได้บ้านตอนเริ่มชีวิต) การ์ดที่กั้นด้วย flags.not จะไม่ออกทั้งที่ธงรุ่นก่อนถูก
  const at = (st, age, flag) => ({ ...st, age, flags: { ...st.flags, [flag]: undefined }, parentFlags: { [flag]: 1 } });
  const opens = (flag) => evs.filter((e) => e.weight && e.when.parent_flags?.has?.includes(flag) && heir && E.whenOk(at(heir, e.when.age[0], flag), e.when) && !E.whenOk(asPath(at(heir, e.when.age[0], flag), 'child'), e.when));
  check('ใบ tld17 ธงส่งทายาท 5 ตัวมีใบรุ่นโตที่ออกในชาติทายาทสายเลือด และไม่ออกในทางเป็นลูก', LEFT.every((f) => opens(f).length >= 1), LEFT.filter((f) => !opens(f).length).join(' '));
  // เพดานเงินที่เจ้าหนี้เอาไปได้: ทางที่เสียมากสุดรวมใบต่อ (next) ไม่เกิน 1.5 เท่าเงินเก็บต่อปี
  const byId = new Map(content.events.map((e) => [e.id, e]));
  const lose = (fx) => Math.max(0, -(fx?.money?.amount ?? 0));
  const worst = (e) => Math.max(...e.choices.map((c) => lose(c.effects) + Math.max(0, ...(c.outcomes ?? []).map((o) => lose(o.effects) + (o.next ? worst(byId.get(o.next)) : 0)))));
  const collector = byId.get('blood_collector_01');
  check('ใบ tld17 เจ้าหนี้นอกระบบทวง: มีทางแจ้งตำรวจ · ทางที่เสียมากสุดรวมใบต่อ ≤ 1.5 เท่าเงินเก็บต่อปี', !!collector && collector.choices.some((c) => c.id === 'call_police') && worst(collector) <= 1.5, collector ? `เสียมากสุด ${worst(collector)}` : 'ไม่มีการ์ด');

  // วงไม่ดึงเลขสุ่มของปรโลก/ไม่แตะบัญชี ⇒ ทายาทเท่าการเล่นแบบไม่มีวงทุกไบต์
  const old = drive(begin(life(0), true));
  check('วงปรโลก: ทายาทเท่าการเล่นแบบไม่มีวงนอกจากบัญชี · เซฟเก่า (steps เดิม) ไม่เข้าวง', sansBooks(old.af) === sansBooks(a.af) && old.af.loop === null && old.loop.length === 0);

  // เซฟกลางวงปีที่ 3 → ภาพถ่าย → โหลด → เล่นต่อ ได้ทายาท/ปีเท่าเล่นรวด · เซฟเก่ากลางฉาก 6 ขั้นโหลดแล้วไม่เข้าวง
  const mid = drive(begin(life(0)), { stop: (c) => c.loop?.year === 3 && c.kind === 'scene' });
  const back = (x) => restore(snapshot({ st: x.af.st, af: x.af, card: x.card, ui: {} }, content), content);
  const r = back(mid);
  const done = drive(r.af, { card: r.card });
  check('วงปรโลก: เซฟกลางวง (ปีที่ 3) โหลดแล้วเล่นต่อได้ผลเดิม', mid.card.loop?.year === 3 && done.af.loop.year === l?.year && heirOf(done.af) === heirOf(a.af), `ปี ${done.af.loop?.year}/${l?.year}`);
  const oldMid = drive(begin(life(0), true), { stop: (c) => c.kind === 'path' });
  const ro = back(oldMid);
  const oldDone = drive(ro.af, { card: ro.card });
  check('วงปรโลก: เซฟเก่ากลางฉากระหว่างชาติโหลดแล้วเล่นแบบเดิมจนเกิด', oldDone.af.loop === null && oldDone.loop.length === 0 && heirOf(oldDone.af) === heirOf(old.af));

  // ใบ 120: ตายในต่างโลกเล่นวงก่อนเลือกทางเกิด · ชาติถูกเรียกตัวได้วงเฉพาะหลังกลับจากต่างโลก
  const walk = (af, path, { stop, card: shown } = {}) => {
    const seq = [];
    let card = shown ?? E.nextAfterCard(af);
    for (;;) {
      seq.push({ kind: card.kind, loop: card.loop, id: card.id, from: af.from?.run });
      if (stop?.(card, af)) return { af, card, seq };
      if (card.choices?.length) E.chooseAfter(af, card.kind === 'path' ? P(path(af)) : first(card));
      if (card.done) return { af, card, seq };
      card = E.nextAfterCard(af);
    }
  };
  const summoned = () => E.startAfterlife(life(2, (st) => { st.flags.isekai_call = true; }));
  const reborn = () => 'reborn';
  const iv = walk(summoned(), reborn);
  const after = iv.seq.filter((c) => c.from === 0).map((c) => (c.loop ? 'loop' : c.kind)).filter((k, n, all) => k !== all[n - 1] && k !== 'result');
  const il = iv.af.loop;
  check('ใบ 120 หลังต่างโลก: คำตัดสิน → วง → ปุ่มทางเกิด → ฉาก → ส่งต่อ', after.join(' ') === 'verdict loop path scene carry' && !!il && il.years === iv.af.verdict.segments.at(-1).years, after.join(' '));
  check('ใบ 120 ก่อนไปต่างโลกไม่มีวง (ชาติถูกเรียกตัว · ชาติไทยกดปุ่มต่างโลก)', iv.seq.every((c) => !c.loop || c.from !== undefined), '');
  const chose = walk(E.startAfterlife(life(0)), (af) => (af.from ? 'reborn' : 'isekai'));
  check('ใบ 120 ชาติไทยกดปุ่มต่างโลก: วงเปิดเฉพาะหลังกลับ', !!chose.af.from && chose.seq.some((c) => c.loop) && chose.seq.every((c) => !c.loop || c.from !== undefined), '');
  const two = walk(E.startAfterlife(life(0)), (af) => (af.isekaiLives.length < 2 ? 'isekai' : 'reborn'));
  const firstYear = (run) => two.seq.filter((c) => c.from === run && c.loop && c.kind === 'scene');
  check('ใบ 120 ไปต่างโลกซ้ำ: เล่นวงทุกรอบ เริ่มปีที่ 1 ใหม่', two.af.isekaiLives.length === 2 && firstYear(0)[0]?.loop.year === 1 && firstYear(1)[0]?.loop.year === 1, `${two.af.isekaiLives.length} รอบ · ${firstYear(0).length}/${firstYear(1).length} การ์ด`);
  const inLoop = walk(summoned(), reborn, { stop: (c) => !!c.loop && c.kind === 'scene' && c.loop.year === 2 });
  const rl = back(inLoop);
  const resumed = walk(rl.af, reborn, { card: rl.card });
  check('ใบ 120 เซฟกลางวงหลังต่างโลก โหลดแล้วได้ทายาทเท่าเล่นรวด', inLoop.card.loop?.year === 2 && heirOf(resumed.af) === heirOf(iv.af), '');
  const oldIsk = walk(summoned(), reborn, { stop: (c, af) => c.kind === 'verdict' && !!af.from });
  oldIsk.af.steps = ['verdict', 'path', 'scene', 'carry'];
  const oi = back(oldIsk);
  const oiDone = walk(oi.af, reborn, { card: oi.card });
  check('ใบ 120 เซฟเก่าค้างกลางปรโลกหลังต่างโลก โหลดแล้วเล่นจบแบบเดิม ไม่เข้าวง', oiDone.card.done && !!oiDone.af.heir && oiDone.af.loop === null && oiDone.seq.every((c) => !c.loop), '');
  // เซฟก่อนมีวงที่ยังไม่ได้ไปต่างโลก (หรือค้างกลางชาติต่างโลก) ตายกลับมาต้องไม่มีวง · ตัวควบคุม: ดวงวิญญาณใหม่ยังได้วง
  // เซฟ main ที่ค้างปรโลกรอบสองมีขั้นชุดไม่มี loop อยู่แล้ว จึงเล่นแบบเดิมจนเกิดด้วย (ยอมรับตามที่ตัดสิน)
  const oldSoul = (make) => () => {
    const af = make();
    af.steps = af.steps.filter((s) => s !== 'loop');
    return af;
  };
  const thaiButton = () => E.startAfterlife(life(0));
  const fromIsekai = (make, path) => {
    const inIsk = walk(make(), path, { stop: (c, af) => !!af.isekai });
    const loaded = back(inIsk);
    const done = walk(loaded.af, path, { card: loaded.card });
    return { loops: done.seq.filter((c) => c.loop).length, lives: done.af.isekaiLives.length, done: !!done.card.done };
  };
  const once = (af) => (af.from ? 'reborn' : 'isekai');
  const oldOnes = [fromIsekai(oldSoul(summoned), reborn), fromIsekai(oldSoul(thaiButton), once)];
  const newOnes = [fromIsekai(summoned, reborn), fromIsekai(thaiButton, once)];
  check('ใบ 120 เซฟก่อนมีวงไปต่างโลกแล้วตาย ไม่เข้าวง', oldOnes.every((r) => r.done && r.lives > 0 && r.loops === 0), JSON.stringify(oldOnes));
  check('ใบ 120 ตัวควบคุม: ดวงวิญญาณใหม่ตายในต่างโลกยังได้วง', newOnes.every((r) => r.done && r.lives > 0 && r.loops > 0), JSON.stringify(newOnes));
  // ปล่อยวางวงแรกแล้วไปต่างโลกอีกรอบ: บัญชีที่พกไปต้องหักแบบเดียวกับตอนเกิดใหม่
  const again = (letGo) => {
    const af = summoned();
    let card = E.nextAfterCard(af);
    while (!(card.kind === 'path' && af.from)) {
      if (card.choices?.length) E.chooseAfter(af, card.kind === 'path' ? P('reborn') : letGo && card.loop && card.kind === 'scene' ? card.letGo : first(card));
      card = E.nextAfterCard(af);
    }
    af.st.ledger.merit += 200;
    E.chooseAfter(af, P('isekai'));
    return { end: af.loop?.end, ledger: af.isekai.ledger };
  };
  const [held, freed] = [again(false), again(true)];
  check('ใบ 120 ปล่อยวางหลังต่างโลกแล้วไปต่างโลกอีก: บุญที่เหลือหาย (decisions 956)', held.end !== 'released' && freed.end === 'released' && held.ledger.merit > 0 && freed.ledger.merit < held.ledger.merit, `อยู่ครบ ${held.ledger.merit.toFixed(1)}/${held.ledger.sin.toFixed(1)} · ปล่อย ${freed.ledger.merit.toFixed(1)}/${freed.ledger.sin.toFixed(1)}`);

  // ใบ 445 ค่าเริ่มวง (decisions 976): บังคับค่า real ให้ต่างจากชาติไทย ไม่ให้ผ่านเพราะบังเอิญเท่ากัน
  const startOf = (run, edit) => {
    const at = walk(summoned(), (af) => (af.isekaiLives.length <= run ? 'isekai' : 'reborn'), { stop: (c, af) => c.kind === 'verdict' && af.from?.run === run });
    edit(at.af);
    const card = E.nextAfterCard(at.af);
    return { af: at.af, loop: card.loop, got: `${card.loop?.knowledge}/${card.loop?.relations}`, text: card.text };
  };
  const half = (s) => `${Math.round(s.knowledge * E.LOOP.inherit)}/${Math.round(s.relations * E.LOOP.inherit)}`;
  const shift = (af) => { af.from.real.stats = { ...af.from.real.stats, knowledge: af.st.knowledge > 50 ? 20 : 80, relations: af.st.relations > 50 ? 10 : 90 }; };
  for (const run of [0, 1]) {
    const r = startOf(run, shift);
    check(`ใบ 445 ค่าเริ่มวงหลังต่างโลกรอบ ${run + 1} มาจาก real ไม่ใช่ชาติไทย`, !!r.loop && r.got === half(r.af.from.real.stats) && r.got !== half(r.af.st), `ได้ ${r.got} · real ${half(r.af.from.real.stats)} · ไทย ${half(r.af.st)}`);
  }
  const bare = startOf(0, (af) => { af.from.real = null; });
  check('ใบ 445 เซฟไม่มี real: ค่าเริ่มวงเป็นค่าชาติไทย', !!bare.loop && bare.got === half(bare.af.st), `ได้ ${bare.got} · ไทย ${half(bare.af.st)}`);

  // ใบ 445 จำนวนปีทิพย์ (decisions 977-979): ชาติไทยไม่บอกบนคำตัดสิน บอกหน้าการ์ดปีแรกของวง
  const thaiCards = (af, path) => {
    const out = [];
    let card = E.nextAfterCard(af);
    while (!af.from && !af.isekai) {
      out.push({ kind: card.kind, text: card.text ?? '', loop: card.loop });
      if (card.choices?.length) E.chooseAfter(af, card.kind === 'path' ? P(path) : first(card));
      if (card.done || af.isekai) break;
      card = E.nextAfterCard(af);
    }
    return out;
  };
  const yearCount = /\d+ ปี/;
  const intro = /^(กำหนดในภูมิ\S+ครั้งนี้|ต้องรอเกิดเป็นมนุษย์อีก) (\d+) ปีทิพย์ /;
  const short = /พญายมชี้ว่า(ไปภูมิ\S+( ขุม\S+| โลกันตร์)?|รอเกิดเป็นมนุษย์)$/;
  const born = thaiCards(E.startAfterlife(life(0)), 'reborn');
  const court = born.find((c) => c.kind === 'verdict');
  const scenes = born.filter((c) => c.loop && c.kind === 'scene');
  check('ใบ 445 คำตัดสินชาติไทยไม่มีจำนวนปี', !!court && short.test(court.text), court?.text);
  check('ใบ 445 การ์ดปีแรกบอกจำนวนปีตรงกับวง · ใบถัดไปไม่บอกซ้ำ', scenes.length > 1 && Number(intro.exec(scenes[0].text)?.[2]) === scenes[0].loop.years && scenes.slice(1).every((c) => !intro.test(c.text)), scenes[0]?.text);
  // คนถูกเรียกตัวต้องตกภูมิที่มีกำหนด — ภูมิมนุษย์ไม่มีตัวเลขอยู่แล้ว เทสจะผ่านเปล่า
  const doomed = E.startAfterlife(life(2, (st) => { st.flags.isekai_call = true; st.ledger.sin += 300; }));
  const doomedCards = thaiCards(doomed, 'reborn');
  check('ใบ 445 ถูกเรียกตัว: คำตัดสินบอกภูมิที่มีกำหนด ไม่บอกจำนวนปี', doomed.thaiVerdict?.term > 0 && short.test(doomedCards.find((c) => c.kind === 'verdict')?.text ?? ''), `${doomed.thaiVerdict?.realm.id} ${doomed.thaiVerdict?.term}`);
  for (const [name, seq] of [['เลือกต่างโลก', thaiCards(E.startAfterlife(life(0)), 'isekai')], ['ถูกเรียกตัว', doomedCards]]) {
    const told = seq.filter((c) => c.kind !== 'carry' && yearCount.test(c.text));
    check(`ใบ 445 ${name}: ชาติไทยไม่มีจำนวนปีบนการ์ด`, seq.some((c) => c.kind === 'verdict') && !told.length, told.map((c) => `${c.kind}: ${c.text}`).join(' | '));
  }
  const after445 = startOf(0, () => {});
  check('ใบ 445 วงหลังต่างโลกไม่เติมบรรทัดจำนวนปีหน้าการ์ด', !!after445.loop && !intro.test(after445.text), after445.text);
  // ใบ 114 กองสวรรค์: บุญล้วน = วงเทวดาช่วงเดียว · ปิดการลดชีวิตทิพย์ให้อยู่ครบ แล้วเปิดกลับ
  {
    const deva = (k, merit) => life(k, (st) => { Object.assign(st.ledger, { sin: 0, merit }); st.ledger.byCat = {}; });
    const scenesOf = (r) => r.loop.filter((c) => c.kind === 'scene');
    const isOmen = (c) => c.id.startsWith('after_loop_deva_omen_');
    const endsRight = (xs) => xs.length > 2 && xs.at(-2).id === 'after_loop_deva_omen_01' && xs.at(-1).id === 'after_loop_deva_omen_02' && !xs.slice(0, -2).some(isOmen);
    const drain = E.LOOP.drain;
    E.LOOP.drain = 0;
    const runs = [0, 1, 2, 3, 4, 5].map((k) => drive(begin(deva(k, 25 + 3 * 40))));
    const short = drive(begin(deva(0, 25)));
    const mid = drive(begin(deva(0, 25 + 3 * 40)), { stop: (c) => c.loop?.year === 12 && c.kind === 'scene' });
    const loaded = back(mid);
    const resumed = drive(loaded.af, { card: loaded.card });
    E.LOOP.drain = drain;
    check('ใบ 114 วงสวรรค์อยู่ครบ: นิมิต 2 ใบออกปีละใบใน 2 ปีท้าย ไม่ออกก่อน (วง 30 ปีและ 3 ปี)',
      runs.every((r) => r.af.loop.realm === 'deva' && r.af.loop.years === 30 && endsRight(scenesOf(r))) && short.af.loop.years === 3 && endsRight(scenesOf(short)),
      `${runs.map((r) => scenesOf(r).slice(-3).map((c) => c.id.slice(11)).join('>'))[0]} · 3 ปี ${scenesOf(short).map((c) => c.id.slice(11)).join('>')}`);
    // คลังของชีวิตหนึ่ง = ใบที่ออกได้จริง (ใบกลางบางใบมี when) · นับจากทั้งวงแทนเลขตายตัว 18
    const pile = (r) => scenesOf(r).filter((c) => !isOmen(c)).map((c) => c.id);
    const round = (r) => pile(r).slice(0, new Set(pile(r)).size);
    check('ใบ 114 ไม่ซ้ำจนหมดกอง: รอบแรกไม่ซ้ำและมีกองสวรรค์ครบ 8 · หลังจากนั้นไม่ติดกัน',
      runs.every((r) => round(r).length >= 16 && new Set(round(r)).size === round(r).length && round(r).filter((id) => id.startsWith('after_loop_deva_')).length === 8 && pile(r).every((id, j, xs) => !j || xs[j - 1] !== id)),
      runs.map((r) => `${new Set(round(r)).size}/${round(r).length}`).join(','));
    const ids = (r) => scenesOf(r).map((c) => c.id);
    check('ใบ 114 เซฟกลางวงสวรรค์ (ปีที่ 12): โหลดแล้วได้ลำดับการ์ดเดิมจนจบ',
      mid.card.loop?.year === 12 && JSON.stringify([...ids(mid), ...ids(resumed).slice(1)]) === JSON.stringify(ids(runs[0])),
      `${ids(mid).length}+${ids(resumed).length - 1}/${ids(runs[0]).length}`);
    E.LOOP.drain = 5;
    const spent = drive(begin(deva(0, 25 + 3 * 40)));
    E.LOOP.drain = drain;
    check('ใบ 114 ชีวิตทิพย์หมดก่อน 2 ปีท้าย = ไม่เห็นนิมิต',
      spent.af.loop.end === 'spent' && spent.af.loop.year < spent.af.loop.years - 2 && !scenesOf(spent).some(isOmen),
      `${spent.af.loop.end} ปี ${spent.af.loop.year}/${spent.af.loop.years}`);
  }
}

// ใบ tld110 ปุ่มปล่อยวาง (decisions tld 765): สูตรตามปีที่เหลือ · ปุ่มเป็นช่องแยก เลขต่อท้ายตัวเลือก · บอทกด 1 ใน 4
{
  const E = await import('../src/engine/index.mjs');
  const { snapshot, restore } = await import('../src/engine/save.mjs');
  const content = loadContent();
  const P = (id) => E.PATHS.findIndex((p) => p.id === id);
  const led = (merit, sin) => ({ ...newLedger(), merit, sin });
  const kept = (merit, sin, u) => {
    const out = E.carryLedger(led(merit, sin), merit - sin, 1, u);
    return `${out.merit}/${out.sin}`;
  };
  const got = [kept(0, 100, 1), kept(0, 100, 0.5), kept(0, 100, 0), kept(100, 0, 1), kept(100, 0, 0.5), kept(100, 0, 0), kept(150, 50, 1), kept(50, 150, 0.5)].join(' ');
  check('ใบ tld110 สูตร: บาปหนักหักน้อยลง · บุญที่เหลือ × (1−u) ไม่ว่าฝั่งไหนหนัก', got === '0/100 0/75 0/50 0/0 25/0 50/0 0/50 25/125', got);
  const cats = { ...led(120, 40), byCat: { make_merit: 120, mara_pact: 40 } };
  check('ใบ tld110 สูตร: u = 0 เท่าเดิมทุกไบต์', JSON.stringify(E.carryLedger(cats, 80, 0.4, 0)) === JSON.stringify(E.carryLedger(cats, 80, 0.4)));

  const life = (k) => playLife(mixSeed(1, 1070 + k), content, BOTS.สุ่ม).state;
  const first = (card) => Math.max(0, (card.locked ?? []).findIndex((x) => !x));
  // ปล่อยวางเมื่อการ์ดปีที่ at ขึ้นจอ (at = null ไม่กด) · snap = บัญชีก่อนใบส่งต่อ
  const drive = (af, at, card) => {
    const loop = [];
    let snap = null;
    card ??= E.nextAfterCard(af);
    for (;;) {
      if (card.loop) loop.push(card);
      if (card.choices?.length) E.chooseAfter(af, card.kind === 'path' ? P('reborn') : card.loop && card.kind === 'scene' && card.loop.year === at ? card.letGo : first(card));
      if (card.done) return { af, card, loop, snap };
      snap = structuredClone(af.st.ledger);
      card = E.nextAfterCard(af);
    }
  };
  const heavy = () => {
    const st = life(0);
    st.ledger.merit += 200;
    // ต่างโลกยังล็อก ⇒ ด่านเห็นว่าจบวงแล้วปลดจริง
    st.dlc = { ...E.DLC_OPEN, isekai: false, overlap: false, dungeon: false };
    return st;
  };
  const stay = drive(E.startAfterlife(heavy()), null);
  const years = stay.af.loop.years;
  const scene = stay.loop.find((c) => c.kind === 'scene');
  check('ใบ tld110 ปุ่มเป็นช่องแยกบนการ์ดปี เลขต่อท้ายตัวเลือก', scene?.letGo === scene?.choices.length && stay.loop.filter((c) => c.kind !== 'scene').every((c) => c.letGo === undefined), `letGo ${scene?.letGo}`);
  for (const at of [1, 3]) {
    const r = drive(E.startAfterlife(heavy()), at);
    const u = (years - (at - 1)) / years;
    const end = r.loop.at(-1);
    const want = E.settleBooks(r.snap, r.af.heir.carried, r.af.loop);
    check(`ใบ tld110 กดปีที่ ${at}: จบวงทันที บัญชีทายาทคิดตามปีที่เหลือ`,
      years > 3 && end.kind === 'loopEnd' && end.loop.end === 'released' && end.loop.year === at - 1 && r.loop.filter((c) => c.kind === 'scene').length === at && r.card.kind === 'carry' && JSON.stringify(r.af.heir.ledger) === JSON.stringify(want) && r.af.heir.ledger.merit < stay.af.heir.ledger.merit && u > 0,
      `${end.loop.end} ${end.loop.year}/${years} · บุญ ${r.af.heir.ledger.merit.toFixed(1)} อยู่ครบ ${stay.af.heir.ledger.merit.toFixed(1)}`);
    check(`ใบ tld110 กดปีที่ ${at}: นับเป็นจบวงภูมิเหมือนจบปกติ`, !!r.af.st.dlcEarned?.includes('isekai') && !!stay.af.st.dlcEarned?.includes('isekai'), `${r.af.st.dlcEarned}`);
  }

  const mid = E.startAfterlife(heavy());
  let card = E.nextAfterCard(mid);
  while (!(card.loop && card.kind === 'scene' && card.loop.year === 3)) {
    if (card.choices?.length) E.chooseAfter(mid, card.kind === 'path' ? P('reborn') : first(card));
    card = E.nextAfterCard(mid);
  }
  const back = restore(snapshot({ st: mid.st, af: mid, card, ui: {} }, content), content);
  const loaded = drive(back.af, 3, back.card);
  check('ใบ tld110 เซฟกลางวงโหลดแล้วกดปล่อยวางได้', loaded.af.loop.end === 'released' && loaded.af.loop.year === 2, `${loaded.af.loop.end} ${loaded.af.loop.year}`);

  const bots = (n) => Array.from({ length: n }, (_, k) => {
    const st = life(k);
    let end = null;
    const af = E.playAfterlife(st, BOTS.สุ่ม, (c) => { if (c.kind === 'loopEnd') end = c.loop; });
    return { end: end?.end ?? null, heir: JSON.stringify(af.heir, (key, v) => (key === 'content' ? undefined : v)) };
  });
  const on = bots(200);
  const looped = on.filter((x) => x.end), released = on.filter((x) => x.end === 'released');
  check('ใบ tld110 บอทปล่อยวางราว 1 ใน 4 ของชีวิตที่เข้าวง', looped.length > 50 && released.length >= looped.length * 0.15 && released.length <= looped.length * 0.35, `${released.length}/${looped.length}`);
  check('ใบ tld110 บอทเล่นซ้ำได้ผลเดิม', JSON.stringify(on) === JSON.stringify(bots(200)));
  const rate = E.LETGO.rate;
  E.LETGO.rate = 0;
  const off = bots(200);
  E.LETGO.rate = rate;
  check('ใบ tld110 ตัวควบคุม: ปิดบอท ⇒ ไม่มีใครปล่อยวาง · ชีวิตที่ไม่กดเท่าเดิมทุกไบต์', off.every((x) => x.end !== 'released') && on.every((x, i) => x.end === 'released' || x.heir === off[i].heir));
}

// ใบ 108 ศาลดู 2 เล่ม: เลขในข้อคิดมือจากเกณฑ์ บาป 8 (÷2) บุญ 25 (÷3) ไม่เรียกสูตรของเกมมาคิดค่าที่คาด
{
  const E = await import('../src/engine/index.mjs');
  const led = (merit, sin, byCat = {}) => ({ ...newLedger(), merit, sin, byCat });
  const segs = (m, s) => E.segmentsOf(led(m, s)).map((x) => `${x.realm}${x.years}`).join(' ');
  const got = [segs(24, 7), segs(25, 8), segs(0, 13), segs(0, 14), segs(0, 23), segs(55, 30), segs(100, 100), segs(100, 40)].join(' | ');
  check('ใบ 108 ช่วง: บาปก่อนบุญ · เกณฑ์ 8/25 · ขอบภูมิ 6/15 · รวมไม่เกิน 30', got === 'human3 | beast3 deva3 | beast5 | peta6 | hell10 | hell14 deva13 | hell30 | hell19 deva11', got);
  const loop = (at, year, lived, end = null) => ({ at, year, end, segs: [{ book: 'sin', years: 14, lived }, { book: 'merit', years: 13 }] });
  const books = (l) => { const o = E.settleBooks(led(55, 30), 1, l); return `${o.merit}/${o.sin}`; };
  const paid = [books(loop(1, 13, 14)), books(loop(1, 13, 7)), books(loop(0, 7, undefined, 'released')), books(loop(0, 7, undefined, 'spent'))].join(' ');
  check('ใบ 108 หักรายเล่ม: อยู่ครบ = ส่วนเกินหมด · ช่วงบาปตามปีที่อยู่ · ปล่อยวางช่วงบาปบุญหายหมด', paid === '25/8 25/19 0/19 55/19', paid);
  const pact = E.settleBooks(led(0, 30, { mara_pact: 25 }), 0.5, { at: 0, year: 14, end: null, segs: [{ book: 'sin', years: 14 }] });
  check('ใบ 108 บาปสัญญามารไม่ถูกหัก: หักได้แค่บาปอื่น', pact.byCat.mara_pact === 25 && pact.sin === 25, `${pact.byCat.mara_pact}/${pact.sin}`);

  const content = loadContent();
  const P = E.PATHS.findIndex((p) => p.id === 'reborn');
  const run = (sin, merit, old) => {
    const st = playLife(mixSeed(1, 1071), content, BOTS.สุ่ม).state;
    Object.assign(st.ledger, { sin, merit });
    const af = E.startAfterlife(st);
    const loop = [];
    for (;;) {
      const card = E.nextAfterCard(af);
      if (old && af.verdict) delete af.verdict.segments;
      if (card.loop) loop.push(card);
      if (card.choices?.length) E.chooseAfter(af, card.kind === 'path' ? P : Math.max(0, (card.locked ?? []).findIndex((x) => !x)));
      if (card.done) return { af, loop };
    }
  };
  const two = run(40, 60);
  const scenes = two.loop.filter((c) => c.kind === 'scene');
  const up = scenes.find((c) => c.loop.at === 1);
  check('ใบ 108 ชีวิตบาปสูงบุญสูง: นรกแล้วเทวดาในวงเดียว · จบวงครั้งเดียว · ผังจดทั้งสองภูมิ',
    scenes[0]?.loop.realm === 'hell' && up?.loop.realm === 'deva' && up.loop.year === 1 && up.loop.health === E.LOOP.start.deva.health && two.loop.filter((c) => c.kind === 'loopEnd').length === 1 && two.af.heir.lineage.at(-1).realm === 'นรก' && two.af.heir.lineage.at(-1).realm2 === 'เทวดา' && two.af.heir.past.realms.includes('deva'),
    `${scenes[0]?.loop.realm} → ${up?.loop.realm} · ${two.af.heir.lineage.at(-1).realm}/${two.af.heir.lineage.at(-1).realm2}`);
  const legacy = run(40, 60, true);
  check('ใบ 108 เซฟเก่าตัดสินแล้วไม่มีช่วง: เล่นวงเดียวแบบเดิมจนเกิด', !!legacy.af.heir && !legacy.af.loop?.segs && legacy.loop.every((c) => c.loop.at === undefined), '');
}

// ใบ 116 พรหมโลก: ภาวนาในชาตินี้ ≥6 และบาป <8 · พุทธ/อื่น ๆ · วง 30 ปี 10 การ์ดไม่ซ้ำ ไม่มีสุข/ทุกข์
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const P = E.PATHS.findIndex((p) => p.id === 'reborn');
  const run = ({ bhavana, carriedIn = 0, sin = 0, religion = 'พุทธ', dlc, after = 0 }) => {
    const st = playLife(mixSeed(1, 1071), content, BOTS.สุ่ม).state;
    Object.assign(st.ledger, { sin, merit: 25 });
    st.ledger.byCat = { bhavana };
    st.bhavanaIn = carriedIn;
    st.religion = religion;
    if (dlc) st.dlc = dlc;
    const af = E.startAfterlife(st);
    st.ledger.byCat.bhavana += after;
    const loop = [];
    for (;;) {
      const card = E.nextAfterCard(af);
      if (card.loop) loop.push(card);
      if (card.choices?.length) E.chooseAfter(af, card.kind === 'path' ? P : Math.max(0, (card.locked ?? []).findIndex((x) => !x)));
      if (card.done) return { af, loop };
    }
  };
  const realm = (o) => run(o).af.thaiVerdict.realm.id;
  const got = [realm({ bhavana: 6 }), realm({ bhavana: 5.5 }), realm({ bhavana: 6, sin: 8 }), realm({ bhavana: 6, religion: 'อิสลาม' }), realm({ bhavana: 6, religion: 'อื่น ๆ' }), realm({ bhavana: 12, carriedIn: 6.5 }), realm({ bhavana: 0, after: 6 }), realm({ bhavana: 6, dlc: { ...E.DLC_OPEN, afterlife: false } })].join(' ');
  check('ใบ 116 เกณฑ์พรหม: ภาวนาพอ · ไม่พอ · บาปถึง 8 · อิสลาม · อื่น ๆ · ยกมา · หลังตาย · DLC ล็อก', got === 'brahma deva beast deva brahma deva deva deva', got);
  const full = run({ bhavana: 6 });
  const scenes = full.loop.filter((c) => c.kind === 'scene');
  check('ใบ 116 วงพรหม: การ์ดละ 3 ปี รวม 10 ใบ ไม่ซ้ำ ไม่มีสุข/ทุกข์ จบครบกำหนด',
    scenes.length === 10 && new Set(scenes.map((c) => c.id)).size === 10 && scenes.every((c) => c.id.startsWith('after_loop_brahma_') && !('happiness' in c.loop)) && full.af.loop.end === 'served' && full.af.loop.year === 30 && full.af.heir.lineage.at(-1).realm === 'พรหม',
    `${scenes.length} ใบ · ${full.af.loop.end} ปี ${full.af.loop.year} · hp ${full.af.loop.health}`);
  // ทุกภูมิ × ทุกขั้นที่หยิบฉากเนื้อหา: ขาดใบใดใบหนึ่ง = เกมล้มกลางทาง
  const missing = [];
  for (const realm of E.REALMS) {
    for (const [step, path] of [['transfer'], ['devaduta'], ['scene', 'reborn'], ['scene', 'child']]) {
      const st = playLife(mixSeed(1, 1071), content, BOTS.สุ่ม).state;
      const af = E.startAfterlife(st);
      Object.assign(af, { steps: [step], i: 0, path, verdict: { ...af.thaiVerdict, realm } });
      try {
        E.nextAfterCard(af);
      } catch (e) {
        missing.push(`${realm.id}/${step}/${path ?? '-'}: ${e.message}`);
      }
    }
  }
  check('ใบ 116 ทุกภูมิมีการ์ดออกได้ทุกฉาก', missing.length === 0, missing.join(' · '));
  // ถูกเรียกไปต่างโลกแล้วกลับมา: ภาวนาชาติไทยห้ามตัดพรหมอีกรอบ
  {
    const st = playLife(mixSeed(1, 1071), content, BOTS.สุ่ม).state;
    Object.assign(st.ledger, { sin: 0, merit: 25 });
    st.ledger.byCat = { bhavana: 6 };
    st.religion = 'พุทธ';
    st.flags.isekai_call = true;
    const af = E.startAfterlife(st);
    const seen = [];
    for (let g = 0; g < 600; g++) {
      const card = E.nextAfterCard(af);
      if (card.kind === 'verdict') seen.push(`${af.from ? 'กลับ' : 'ไทย'}:${af.verdict.realm.id}`);
      if (card.done || (af.from && seen.length > 1)) break;
      if (card.choices?.length) E.chooseAfter(af, Math.max(0, (card.locked ?? []).findIndex((x) => !x)));
    }
    check('ใบ 116 หลังต่างโลกไม่ตัดพรหมซ้ำ', seen[0] === 'ไทย:brahma' && seen[1]?.startsWith('กลับ:') && seen[1] !== 'กลับ:brahma', seen.join(' · '));
    const ledger = { sin: 0, merit: 10 };
    check('ใบ 116 คำใบ้ศาลของคนมุ่งพรหมสว่างสุด แม้บุญไม่ถึงเกณฑ์เทวดา', E.hintLevel(ledger, true) === 'bright2' && E.hintLevel(ledger) !== 'bright2', `${E.hintLevel(ledger, true)} · ${E.hintLevel(ledger)}`);
    // ผ่านการ์ดจริง: เรียก hintLevel ตรง ๆ ไม่คุมว่าศาลส่งภาวนาเข้าไป
    const { courtCard } = await import('../src/engine/court.mjs');
    const hintOf = (bhavana) => {
      const near = playLife(mixSeed(1, 1071), content, BOTS.สุ่ม).state;
      Object.assign(near.ledger, { sin: 0, merit: 10 });
      near.ledger.byCat = { bhavana };
      near.bhavanaIn = 0;
      near.religion = 'พุทธ';
      near.court = { mode: 'visit', steps: ['hint'], i: 0, wait: false };
      return courtCard(near).text;
    };
    const bright = content.nearHints.bright2;
    check('ใบ 116 การ์ดคำใบ้เกือบตายของคนมุ่งพรหมใช้ชุดสว่างสุด', bright.includes(hintOf(6)) && !bright.includes(hintOf(0)));
    const { FAMILY_TITLES } = await import('../src/engine/titles.mjs');
    const t = FAMILY_TITLES.find((x) => x.id === 'fam_deva');
    check('ใบ 116 ฉายาตระกูลมีเทวดานับพรหมทั้ง realm และ realm2', t.test(null, [{ realm: 'พรหม' }, { realm: 'นรก', realm2: 'พรหม' }]) && !t.test(null, [{ realm: 'พรหม' }, { realm: 'มนุษย์' }]));
  }
  // พรหมทางเกิดเป็นลูกเดินจนเกิดใหม่ได้
  const lives = [];
  for (let i = 0; lives.length < 3 && i < 60; i++) {
    const st = playLife(mixSeed(116, i), content, BOTS.สุ่ม).state;
    if (!E.heirCandidates(st).length) continue;
    Object.assign(st.ledger, { sin: 0, merit: 25 });
    st.ledger.byCat = { ...st.ledger.byCat, bhavana: 6 + (st.bhavanaIn ?? 0) };
    st.religion = 'พุทธ';
    const af = E.startAfterlife(st);
    let took = false;
    try {
      for (let g = 0; g < 100; g++) {
        const card = E.nextAfterCard(af);
        if (card.done) break;
        if (!card.choices?.length) continue;
        if (card.kind !== 'path') E.chooseAfter(af, Math.max(0, (card.locked ?? []).findIndex((x) => !x)));
        else if ((card.manual ?? []).some(Boolean)) {
          E.chooseAfter(af, card.manual.findIndex(Boolean), card.heirs[0].id);
          took = true;
        } else break;
      }
      if (took) lives.push(af.thaiVerdict.realm.id === 'brahma' && af.heir ? 'ok' : `${af.thaiVerdict.realm.id}/${!!af.heir}`);
    } catch (e) {
      lives.push(e.message);
    }
  }
  check('ใบ 116 พรหมเลือกทายาทสายเลือดเดินจนเกิดใหม่ได้', lives.length === 3 && lives.every((x) => x === 'ok'), lives.join(' · '));
}

// ใบ 159 ความจำข้ามชาติ + พรสวรรค์ติดชาติ: ทุกชีวิตที่ 2 มีความจำครบช่อง · ชีวิตแรกไม่มีช่อง · เงื่อนไขการ์ดอ่านได้
// · พรสวรรค์วัดบนทายาทคนเดียวกันต่างแค่ความจำ (ตัวควบคุม: ไม่มีชาติก่อน · งานอื่น · ทำไม่นานพอ ต้องได้ 1 เท่าเดิม) · เซฟเก่าไม่มีช่องโหลดได้
{
  const content = loadContent();
  const bot = BOTS.สายบุญ;
  const KEYS = ['lives', 'province', 'job', 'jobYears', 'cause', 'realm', 'realms', 'jobs', 'treasures', 'wish', 'barami'];
  let first = 0, second = 0, full = 0, talent = 0, heir;
  const N = 60;
  for (let i = 0; i < N; i++) {
    const { state } = playLife(mixSeed(159, i), content, bot);
    if ('past' in state || 'talent' in state) first++;
    const af = playAfterlife(state, bot);
    heir ??= af.heir;
    const st2 = nextLife(af);
    if (st2.past) second++;
    if (st2.past && KEYS.every((k) => k in st2.past) && st2.past.province === state.province && st2.past.lives === 1) full++;
    if (st2.talent) talent++;
  }
  check('ใบ 159 ชีวิตแรกไม่มีความจำ/พรสวรรค์', first === 0, `${first}/${N}`);
  check('ใบ 159 ชีวิตที่ 2 มีความจำครบทุกช่อง', second === N && full === N, `มี ${second} · ครบ ${full}/${N}`);
  check('ใบ 159 พรสวรรค์เกิดในชีวิตที่ 2 บางส่วน', talent > 0, `${talent}/${N}`);
  const mk = (past) => newLife(heir.seed, content, { ...heir, past });
  const take = (st, job) => {
    st.age = 22;
    st.school = null;
    st.pending = { id: 'past_job_test', type: 'A', stage: 'ทำงาน', category: 'work', text: 'งาน', choices: [{ text: 'รับงาน', effects: { job } }] };
    choose(st, 0);
    return monthlyIncome(st);
  };
  const craft = { ...heir.past, job: 'craft', jobYears: PAST_TALENT.years };
  const base = take(mk(undefined), 'craft');
  const gift = take(mk(craft), 'craft');
  check('ใบ 159 ชาติก่อนเป็นช่างนาน ได้งานช่างรายได้เริ่ม ×1.1', near(gift / base, PAST_TALENT.mul, 1e-9), f2(gift / base));
  check('ใบ 159 ตัวควบคุม: งานอื่น ไม่มีพรสวรรค์', near(take(mk(craft), 'clerk') / take(mk(undefined), 'clerk'), 1), '');
  check('ใบ 159 ตัวควบคุม: ทำไม่นานพอ ไม่มีพรสวรรค์', near(take(mk({ ...craft, jobYears: PAST_TALENT.years - 1 }), 'craft') / base, 1), '');
  const s2 = mk(craft), s1 = newLife(mixSeed(159, 0), content);
  s2.province = craft.province;
  const ok = (st, w) => whenOk(st, { past_life: w });
  check('ใบ 159 เงื่อนไข past_life อ่านชาติก่อน', ok(s2, { any: true }) && ok(s2, { job: ['craft'], province: 'same', talent: true }) && !ok(s2, { job: ['farmer'] }) && !ok(s2, { any: false }));
  check('ใบ 159 เงื่อนไข past_life ชีวิตแรก', ok(s1, { any: false }) && !ok(s1, { any: true }) && !ok(s1, { realm: ['human'] }));
  // ใบ 160: ปานบนการ์ดเกิด + การ์ดเดจาวู
  const born = (cause, extra) => {
    const st = newLife(heir.seed, content, { ...heir, past: { ...heir.past, cause }, ...extra });
    return introCard(st, undefined).story;
  };
  const marked = Object.keys(BIRTHMARKS).filter((c) => born(c).includes(BIRTHMARKS[c]));
  check('ใบ 160 ปานขึ้นบนการ์ดเกิดตามวิธีตายชาติก่อน', marked.length === Object.keys(BIRTHMARKS).length && new Set(Object.values(BIRTHMARKS)).size >= 3, `${marked.length}/${Object.keys(BIRTHMARKS).length}`);
  const hasMark = (story) => story.some((x) => Object.values(BIRTHMARKS).includes(x));
  check('ใบ 160 ตัวควบคุม: ชีวิตแรก · ชรา/ไม่ทราบ · ทำร้ายตัวเอง · หายตัว ไม่มีปาน', !hasMark(introCard(newLife(mixSeed(160, 0), content), undefined).story) && ['other', 'newborn', 'self_harm', 'gone'].every((c) => !hasMark(born(c))));
  const grown = newLife(heir.seed, content, { ...heir, past: { ...heir.past, cause: 'road' } });
  grown.age = 30;
  check('ใบ 160 ตัวควบคุม: รับช่วงชีวิตกลางวัยไม่มีบรรทัดปาน', !hasMark(introCard(grown, undefined).story));
  const TELL = /ตาย|ชาติก่อน|จมน้ำ|รถชน|อุบัติเหตุ|ถูกยิง|ถูกแทง|ถูกทำร้าย|หัวใจ|เส้นเลือด|หลอดเลือด|มะเร็ง|ตับ|ถุงลม|หอบ|ปอด|เบาหวาน|ไตวาย|ติดเชื้อ/;
  check('ใบ 160 ข้อความปานไม่บอกสาเหตุตรง', Object.values(BIRTHMARKS).every((t) => !TELL.test(t)), Object.values(BIRTHMARKS).filter((t) => TELL.test(t)).join(' | '));
  const card = (id) => content.events.find((e) => e.id === id);
  const at = (past, age, patch) => Object.assign(newLife(heir.seed, content, { ...heir, past }), { age }, patch);
  const home = { ...craft, province: newLife(heir.seed, content, { ...heir, past: craft }).province };
  const away = { ...craft, province: 'ไม่ใช่จังหวัดไหน' };
  for (const [id, age] of [['dejavu_lane_01', 11], ['dejavu_smell_01', 25]]) {
    check(`ใบ 160 ${id} ออกเมื่อเกิดจังหวัดเดิม`, whenOk(at(home, age), card(id).when) && !whenOk(at(away, age), card(id).when) && !whenOk(at(undefined, age), card(id).when));
  }
  const hands = (past, patch) => whenOk(at(past, 35, patch), card('dejavu_hands_01').when);
  check('ใบ 160 dejavu_hands_01 ออกเมื่อทำงานเดียวกับชาติก่อน', hands(craft, { occupation: 'craft', workFrom: 22 }) && !hands(craft, { occupation: 'clerk', workFrom: 22 }) && !hands(craft, { occupation: 'craft', workFrom: null }) && !hands(undefined, { occupation: 'craft', workFrom: 22 }));
  // เซฟเก่า: ภาพถ่ายชีวิตที่ 2 ที่ถอดช่องความจำออก → โหลดแล้วได้ความจำจากผังตระกูล ไม่มีอาชีพ ไม่มีพรสวรรค์ · ชีวิตแรกยังไม่มีช่อง
  const old = (st) => {
    const raw = JSON.parse(snapshot(st, content));
    delete raw.root.past;
    delete raw.root.talent;
    const back = restore(JSON.stringify(raw), content);
    repairLife(back, null);
    return back;
  };
  const o2 = old(mk(craft)), o1 = old(s1);
  check('ใบ 159 เซฟเก่าชีวิตที่ 2 โหลดได้ มีความจำจากผังตระกูล', o2.past?.lives === heir.lineage.filter((l) => !l.isekai).length && o2.past.job === null && !o2.talent && KEYS.every((k) => k in o2.past), JSON.stringify(o2.past));
  check('ใบ 159 เซฟเก่าชีวิตแรกไม่มีช่องความจำ', !('past' in o1));
}

// ใบ 161 ฝังสมบัติไว้ชาติหน้า: ฝังตอนคำสั่งเสียหักเฉพาะมรดก ไม่เกินเพดาน · ทางเป็นลูกเกิดจังหวัดเดิม · ขุดแล้วก้อนหมด
// ตัวควบคุม: ไม่ฝัง = ไม่มีสมบัติ · จังหวัดต่าง = การ์ดไม่ออก · ขุดแล้วไม่ออกซ้ำ
{
  const content = loadContent();
  const wishes = content.events.find((e) => e.id === 'funeral_wishes_01');
  const buryAt = wishes.choices.findIndex((c) => c.id === 'bury');
  const enoughAt = wishes.choices.findIndex((c) => c.id === 'enough');
  const dig = content.events.filter((e) => e.when?.past_life?.treasure);
  const base = BOTS.สายบุญ;
  // ตอนคำสั่งเสีย: ฝังแล้วจบ (การ์ดกลับมาให้สั่งต่อ) · bury=false คือตัวควบคุมที่ไม่ฝัง · ตอนเลือกทางเกิด เลือกทางเป็นลูก
  const bot = (bury) => (card, rng, st) => {
    if (card.id === 'funeral_wishes_01') return bury && !card.locked[buryAt] && !st.flags.wish_bury ? buryAt : enoughAt;
    if (st.pending?.path) return card.locked?.[0] ? 1 : 0;
    return base(card, rng, st);
  };
  const N = 80;
  let ctlHasKey = 0, buriedN = 0, capOk = true, cardOk = true, estOk = true, childReach = 0, childMatch = 0, cardBothLines = false, ctlTreasure = 0, ctlChild = 0, sample = null;
  for (let i = 0; i < N; i++) {
    const seed = mixSeed(161, i);
    let death = null;
    const { state } = playLife(seed, content, bot(true), (card) => { if (card.kind === 'death') death = card; });
    if (state.flags.wish_bury && state.buried > 0) {
      buriedN++;
      const net = death.summary.money;
      const take = Math.floor(Math.max(0, net) * BURY.share);
      if (take > net * BURY.share + 1e-6) capOk = false;
      if (!near(state.estate.money, net - take, 1.5)) estOk = false;
      if (!death.buried) cardOk = false;
      if (death.buryFailed) cardBothLines = true;
      const af = playAfterlife(state, bot(true));
      if (af.path === 'child') {
        const st2 = nextLife(af);
        childReach++;
        const t = st2.past?.treasures ?? [];
        if (t.length === 1 && t[0].province === state.province && near(t[0].units, state.buried, 1e-12) && st2.province === state.province) childMatch++;
        sample ??= st2;
      }
    }
    const ctl = playLife(seed, content, bot(false)).state;
    if (ctl.buried) ctlTreasure++;
    if ('buried' in ctl) ctlHasKey++;
    const caf = playAfterlife(ctl, bot(false));
    if (caf.path === 'child') {
      ctlChild++;
      if (nextLife(caf).past?.treasures.length) ctlTreasure++;
    }
  }
  check('ใบ 161 มีชีวิตที่ฝังทองได้', buriedN >= 10, `${buriedN}/${N}`);
  check('ใบ 161 สัดส่วนฝังที่เจ้าของเคาะ 10%', BURY.share === 0.1, `${BURY.share}`);
  check('ใบ 161 ยอดฝังไม่เกินเพดานของทรัพย์สุทธิ · มรดกลดเท่ายอดฝัง', capOk && estOk, `เพดาน ${capOk} · มรดก ${estOk}`);
  check('ใบ 161 บรรทัดฝังขึ้นบนมรณบัตร', cardOk, '');
  check('ใบ 161 ทางเป็นลูก: เกิดจังหวัดเดิม มีสมบัติฝัง 1 ก้อนตรงยอด', childReach > 0 && childMatch === childReach, `${childMatch}/${childReach}`);
  check('ใบ 161 ตัวควบคุม: ไม่ฝัง = ไม่มีสมบัติให้ชาติหน้า', ctlTreasure === 0 && ctlChild > 0, `สมบัติ ${ctlTreasure} · ทางเป็นลูก ${ctlChild}`);
  check('ใบ 161 ตัวควบคุม: ไม่ฝัง = ไม่มีช่อง buried ใน state เลย (ไม่ใช่แค่ falsy)', ctlHasKey === 0, `${ctlHasKey}/${N}`);
  // ไม่มีทรัพย์ (ทรัพย์สุทธิ ≤ 0) ตอนคำสั่งเสีย: ตัวเลือกฝังต้องล็อก ข้ออื่นยังกดได้ · นับว่าถึงการ์ดจริงกันผ่านเงียบ
  {
    let reached = 0, lockedBury = 0, othersOpen = 0;
    const broke = (card, st) => { if (st.age >= 50) st.money = -1e9; };
    for (let i = 0; i < 20; i++) {
      playLife(mixSeed(161, 500 + i), content, bot(false), (card, st) => {
        broke(card, st);
        if (card.id !== 'funeral_wishes_01') return;
        if (netWorth(st) > 0) return;
        reached++;
        if (card.locked[buryAt]) lockedBury++;
        if (!card.locked[enoughAt]) othersOpen++;
      });
    }
    check('ใบ 161 ไม่มีทรัพย์ ตัวเลือกฝังล็อก ข้ออื่นยังกดได้', reached >= 10 && lockedBury === reached && othersOpen === reached, `ถึงการ์ด ${reached} · ล็อกฝัง ${lockedBury} · ข้ออื่นเปิด ${othersOpen}`);
  }
  // สั่งฝังแล้วงานศพกินทรัพย์หมด (ติดลบก่อนการ์ดงานศพ): ไม่ฝัง ไม่มีช่อง buried แต่มรณบัตรต้องบอก · ชีวิตที่ฝังได้ต้องไม่มีบรรทัดนี้
  {
    let reached = 0, told = 0, leaked = 0;
    for (let i = 0; i < 30; i++) {
      let death = null;
      const { state } = playLife(mixSeed(161, 700 + i), content, (card, rng, st) => (card.id === 'funeral_rite_01' ? content.events.find((e) => e.id === 'funeral_rite_01').choices.findIndex((c) => c.id === 'body') : st.money < -1e8 && card.locked ? card.locked.findIndex((x) => !x) : bot(true)(card, rng, st)), (card, st) => {
        if (card.id === 'funeral_rite_01') { st.funeralPick = 'body'; st.money = -1e9; }
        if (card.kind === 'death') death = card;
      });
      if (!state.flags.wish_bury || !death) continue;
      reached++;
      if (death.buryFailed && !death.buried) told++;
      if ('buried' in state) leaked++;
    }
    check('ใบ 161 สั่งฝังแต่ทรัพย์หมดหลังงานศพ: มรณบัตรบอก ไม่ฝัง', reached >= 10 && told === reached && leaked === 0, `ถึง ${reached} · บอก ${told} · รั่ว ${leaked}`);
    check('ใบ 161 ฝังได้แล้วไม่มีบรรทัดฝังไม่ได้', buriedN > 0 && !cardBothLines, '');
  }
  check('ใบ 161 มีการ์ดขุดเจอใน content', dig.length >= 2, `${dig.length}`);
  if (sample) {
    const home = sample.past.treasures[0].province;
    const mk = (province) => {
      const s = newLife(mixSeed(161, 999), content);
      s.past = { ...sample.past, treasures: sample.past.treasures.map((t) => ({ ...t })) };
      s.province = province;
      s.age = 25;
      s.school = null;
      return s;
    };
    const at = (s, e) => whenOk({ ...s, age: e.when.age[0] }, e.when);
    check('ใบ 161 จังหวัดเดียวกับที่ฝัง การ์ดขุดเจอออกได้', dig.every((e) => at(mk(home), e)), '');
    check('ใบ 161 ตัวควบคุม: คนละจังหวัด การ์ดขุดเจอไม่ออก', dig.every((e) => !at(mk(home + 'X'), e)), '');
    const unit = nationalIncome(content.era, mixSeed(161, 999), mk(home).birthYear + 25) * 12;
    const worth = treasureUnits(mk(home)) * unit;
    // สัดส่วนที่เจ้าของเคาะ (ล็อกเป็นเลข ไม่อ่านจาก yaml) ทุกใบขุด × ทุกตัวเลือก — เดิมเช็กแค่ใบแรก 3 ข้อ ใบทุ่ง/ข้อแบ่งครอบครัวหลุด
    for (const ev of dig) {
      for (const [id, share] of [['keep_all', 1], ['share_family', 0.5], ['half_temple', 0.5], ['give_temple', 0]]) {
        const s = mk(home);
        s.pending = ev;
        const before = s.money;
        choose(s, ev.choices.findIndex((c) => c.id === id));
        check(`ใบ 161 ขุดเจอ ${ev.id} ${id}: ได้ ${share} ของก้อน · ก้อนหมด ไม่ออกซ้ำ`, near(s.money - before, worth * share, 1) && treasureUnits(s) === 0 && !at(s, ev), `${Math.round(s.money - before)} / ${Math.round(worth * share)}`);
      }
    }
    const carry = pastOf({ ...sample, buried: 0, flags: {} }, 'human', false);
    check('ใบ 161 สมบัติที่ยังไม่ได้ขุดส่งต่อข้ามชาติ', carry.treasures.length === sample.past.treasures.length && carry.treasures[0].units === sample.past.treasures[0].units, '');
  }
}

// ใบ 192: ผลสั่งตายของห้องบอสไม่ตายตรง — กดหลอดแบบเหตุเฉียบพลัน · หลอดเต็มยังตายได้บ้าง หลอดต่ำตายบ่อยกว่า · รอดแล้วเป็นแผล ไม่ใช่มรณบัตร
{
  const content = loadContent();
  const { HIT } = await import('../src/engine/death.mjs');
  const ev = content.events.find((e) => e.id === 'dungeon_hunt_boss_01');
  const fight = (frac, n) => {
    let dead = 0, woundOnly = 0;
    for (let k = 0; k < n; k++) {
      const st = newLife(mixSeed(192, k), content);
      st.age = 30;
      st.flags.hunter = true;
      st.health = st.healthNatural * frac;
      st.pending = { ...ev, choices: ev.choices.map((c) => ({ ...c })) };
      choose(st, 0);
      if (st.dead) dead++;
      else if (st.wound > 0) woundOnly++;
    }
    return { dead: dead / n, woundOnly };
  };
  const full = fight(1, 3000), low = fight(0.4, 3000), over = fight(1.4, 3000);
  check('ใบ 192 หลอดเต็มเข้าห้องบอส ตายได้บ้าง', full.dead > 0, f2(full.dead));
  check('ใบ 192 หลอดต่ำตายบ่อยกว่าหลอดเต็ม และเต็มบ่อยกว่าเกินเส้น', low.dead > full.dead && full.dead > over.dead, `${f2(low.dead)} > ${f2(full.dead)} > ${f2(over.dead)}`);
  check('ใบ 192 ผลสั่งตายที่หลอดรับไหว รอดเป็นแผล', full.woundOnly > 0, `${full.woundOnly}`);
  // ผลสั่งตายล้วน (ทุกทางเป็น die) วัดกติกาตรง ๆ: ตายเมื่อ hit ≥ หลอด · hit ~ U(lo,hi)×เส้น ⇒ หลอดเต็มตาย (hi−1)/(hi−lo) · หลอด ≥ hi×เส้น ไม่ตายเลย
  const sure = { ...ev, choices: [{ id: 'x', text: 'x', merit: [{ cat: 'neutral' }], outcomes: [{ weight: 1, text: 'x', effects: { die: 'accident' }, merit: [{ cat: 'neutral' }] }] }] };
  const pure = (frac, n) => {
    let dead = 0, drift = 0, hurt = 0, cause = 0, offTag = 0, deadText = 0;
    for (let k = 0; k < n; k++) {
      const st = newLife(mixSeed(1192, k), content);
      st.age = 30;
      // หลอดอ้างอิง 50 ⇒ ทุกกรณีทดสอบ (สูงสุด ×1.6) อยู่ใต้เพดานหลอด 100 ไม่ให้ clamp บิดผลลัพธ์
      st.healthNatural = 50;
      st.health = 50 * frac;
      const before = st.health;
      st.pending = { ...sure, choices: sure.choices.map((c) => ({ ...c })) };
      choose(st, 0);
      if (st.dead) {
        dead++;
        // ตายเพราะ hit ถึงหลอด = สาเหตุของการ์ด · ปล่อยให้หลอดตกถึง 0 แล้วตายตามโรคตารางไม่ใช่กติกานี้
        if (st.cause !== 'accident') cause++;
        // คนตายต้องเห็นข้อความของการ์ด ไม่ใช่ข้อความรอดแล้วตามด้วยงานศพ
        const res = nextCard(st);
        if (res.kind !== 'result' || res.text !== 'x') deadText++;
      } else {
        hurt++;
        const res = nextCard(st);
        if (res.kind !== 'result' || res.tag !== 'bad' || res.rc !== 'bad/health') offTag++;
        // รอด = หลอดลดเท่าแผลที่จด ไม่เกิน ไม่ขาด
        if (!(st.health < before) || !near(st.health + (st.wound ?? 0), before, 1e-6)) drift++;
      }
    }
    return { dead: dead / n, drift, hurt, cause, offTag, deadText };
  };
  const pf = pure(1, 3000), pl = pure(0.3, 3000), po = pure(1.6, 3000);
  const want = (HIT.hi - 1) / (HIT.hi - HIT.lo);
  check('ใบ 192 ผลสั่งตายล้วน หลอดเต็มตายตามสูตร (hi−1)/(hi−lo)', Math.abs(pf.dead - want) < 0.04, `${f2(pf.dead)} ≈ ${f2(want)}`);
  check('ใบ 192 ผลสั่งตายล้วน หลอด 0.3 ตายถี่กว่า และหลอดเกินเพดาน hit ไม่ตายเลย', pl.dead > pf.dead + 0.3 && po.dead === 0, `${f2(pl.dead)} · ${f2(po.dead)}`);
  check('ใบ 192 ผลสั่งตายล้วน คนตายได้สาเหตุของการ์ด', pf.dead > 0 && pf.cause + pl.cause === 0, `${pf.cause + pl.cause}`);
  check('ใบ 192 ผลสั่งตายล้วน คนรอดหลอดลดเท่าแผล', pf.hurt > 0 && pf.drift === 0 && pl.drift === 0 && po.drift === 0, `${pf.drift + pl.drift + po.drift}`);
  check('ใบ 192 ผลสั่งตายล้วน คนตายเห็นข้อความของการ์ด ไม่ใช่ข้อความรอด', pf.dead > 0 && pf.deadText + pl.deadText === 0, `${pf.deadText + pl.deadText}`);
  check('ใบ 192 การ์ดรอดเป็นผลร้ายด้านชีวิต ปุ่มจึงเป็นชุดคนเจ็บ', pf.hurt > 0 && pf.offTag + pl.offTag + po.offTag === 0, `${pf.offTag + pl.offTag + po.offTag}`);
}
// ใบ 442: การ์ดผลของการ์ดที่มีทางตาย พกสาเหตุของการ์ดแม่ — หลอดหมดจากปุ่มบนการ์ดผลไม่ตายด้วยโรคที่สุ่มตามอายุ
{
  const kill = { text: 'ฝืนต่อ', effects: { health: -3 }, merit: [{ cat: 'neutral' }] };
  const sets = [{ choices: [kill, { ...kill, text: 'ฝืนอีกแบบ' }] }];
  const content = { ...loadContent(), resultChoices: { sets: { 'bad/health': sets, h442: sets } } };
  const flat = { merit: [{ cat: 'neutral' }] };
  const card = (outcomes) => ({ kind: 'event', id: 'dungeon_hunt_boss_01', choices: [{ id: 'x', text: 'x', ...flat, outcomes }] });
  const die = { weight: 1, text: 'x', effects: { die: 'assault' }, ...flat };
  const hurt = { weight: 1, text: 'x', effects: { health: -1 }, ...flat };
  // เดินถึงการ์ดผลที่มีปุ่ม แล้วหลอดเหลือนิดเดียว · mutate = แก้ state ระหว่างการ์ดค้าง (เซฟ/โหลด)
  const run = (outcomes, n, mutate = (st) => st) => {
    let reached = 0, assault = 0, dead = 0;
    for (let k = 0; k < n; k++) {
      let st = newLife(mixSeed(442, k), content);
      st.age = 30;
      st.healthNatural = 50;
      st.health = 50;
      st.pending = { ...card(outcomes), res: undefined };
      choose(st, 0);
      if (st.dead) continue;
      const res = nextCard(st);
      if (res.kind !== 'result' || !res.choices) continue;
      st.health = 0.5;
      st = mutate(st);
      reached++;
      choose(st, 0);
      if (st.dead) dead++;
      if (st.cause === 'assault') assault++;
    }
    return { reached, dead, assault };
  };
  const survived = run([die], 200);
  check('ใบ 442 รอดผลสั่งตายแล้วหมดหลอดบนการ์ดผล = ตายด้วยสาเหตุของการ์ดแม่', survived.reached > 0 && survived.dead === survived.reached && survived.assault === survived.dead, `ถึง ${survived.reached} · ตาย ${survived.dead} · assault ${survived.assault}`);
  const sibling = run([{ ...die, weight: 1e-9 }, hurt], 50);
  check('ใบ 442 ทางอื่นของตัวเลือกที่มีทางตาย ใช้สาเหตุเดียวกัน', sibling.reached > 0 && sibling.assault === sibling.reached, `ถึง ${sibling.reached} · assault ${sibling.assault}`);
  const plain = run([{ ...hurt, effects: { health: -1 } }], 200);
  check('ใบ 442 ตัวควบคุม: การ์ดแม่ไม่มีทางตาย = สาเหตุตามสุขภาพเหมือนเดิม', plain.reached > 0 && plain.dead === plain.reached && plain.assault < plain.dead / 2, `ถึง ${plain.reached} · assault ${plain.assault}`);
  const saved = run([die], 100, (st) => restore(snapshot(st, content), content));
  check('ใบ 442 เซฟ/โหลดตอนค้างการ์ดผล สาเหตุยังอยู่', saved.reached > 0 && saved.assault === saved.reached, `ถึง ${saved.reached} · assault ${saved.assault}`);
  const old = run([die], 100, (st) => { delete st.pending.res.wound; return st; });
  check('ใบ 442 เซฟเก่าที่ค้างการ์ดผลไม่มีช่องสาเหตุ ยังกดต่อได้', old.reached > 0 && old.dead === old.reached && old.assault < old.dead / 2, `ถึง ${old.reached} · assault ${old.assault}`);
}

// ใบ 193: เหตุเฉียบพลันที่รอดแต่หลอดลด ≥ ครึ่งเส้น = การ์ดผลบอกเหตุใบเดียว · self_harm ไม่ขึ้นจอ · ทุกสาเหตุเฉียบพลันที่ขึ้นจอมีข้อความ ≥ 2 แบบ
{
  const content = loadContent();
  const { HURT_TEXT, HURT_CONGENITAL } = await import('../src/engine/life.mjs');
  const { isAcute, HIT } = await import('../src/engine/death.mjs');
  const N = 600;
  let cards = 0, wrongText = 0, selfHarm = 0, perLifeMax = 0, minWound = Infinity;
  for (let k = 0; k < N; k++) {
    let c = 0;
    playLife(mixSeed(193, k), content, random, (card, st) => {
      if (!card.hurt) return;
      c++;
      // แผลคงเหลือตอนการ์ดขึ้นจอ = hit หลังฟื้นครึ่งปี (HIT.heal) ⇒ hit ถึงเกณฑ์ครึ่งเส้นเหลือแผล ≥ ¼ ของเส้น
      // 0.5 เขียนตรงตัวตามข้อ 587: อ่านจาก HIT.cardAt แล้วแก้ค่าเทสจะผ่านตาม
      minWound = Math.min(minWound, st.wound / st.healthNatural);
      const texts = card.hurt === 'newborn' && card.age >= 1 ? HURT_CONGENITAL : HURT_TEXT[card.hurt];
      if (!texts?.includes(card.text) || card.tag !== 'sick') wrongText++;
      if (card.hurt === 'self_harm') selfHarm++;
    });
    cards += c;
    perLifeMax = Math.max(perLifeMax, c);
  }
  check('ใบ 193 มีการ์ดบอกเหตุออกจริง และเฉลี่ยไม่เกิน 0.5 ใบ/ชีวิต', cards > 0 && cards / N <= 0.5, `${cards} ใบ / ${N} ชีวิต`);
  check('ใบ 193 การ์ดออกเฉพาะเมื่อหลอดลดถึงเกณฑ์ครึ่งเส้น', HIT.cardAt === 0.5 && minWound >= 0.5 * (1 - HIT.heal) - 1e-9, `${HIT.cardAt} · ${f2(minWound)}`);
  // การ์ดบอกเหตุใช้ตัวสุ่มของตัวเอง (hurtRng) ไม่ดึง causeRng · ปิดเกณฑ์ให้ไม่มีการ์ดเลย ชีวิตต้องจบเหมือนเดิมทุกช่อง
  const fin = (s0) => { const r = playLife(mixSeed(193, s0), content, random, null); return `${r.age}|${r.state.cause}|${r.state.causeRng.state}|${r.state.health}`; };
  const keep = HIT.cardAt;
  const withCards = [], without = [];
  for (let k = 0; k < 150; k++) withCards.push(fin(k));
  HIT.cardAt = Infinity;
  try { for (let k = 0; k < 150; k++) without.push(fin(k)); } finally { HIT.cardAt = keep; }
  check('ใบ 193 การ์ดบอกเหตุไม่ขยับตัวสุ่มสาเหตุ (ปิดการ์ดแล้วชีวิตจบเหมือนเดิม)', withCards.every((x, i) => x === without[i]), `${withCards.filter((x, i) => x !== without[i]).length} ชีวิตต่าง`);
  check('ใบ 193 ข้อความทุกใบมาจากรายการของสาเหตุนั้น ป้าย sick', wrongText === 0, `${wrongText}`);
  check('ใบ 193 self_harm ไม่ขึ้นจอ', selfHarm === 0 && !HURT_TEXT.self_harm, `${selfHarm}`);
  // newborn แยกชุดตามวัย: เรียก deathRoll จริงบนชีวิตที่ตั้งอายุไว้ เลื่อน gen ให้เลขด่านต่างกันทุกครั้ง
  const newbornAt = (age, n) => {
    const st = newLife(193, content);
    const seen = new Set();
    for (let g = 1; g <= n; g++) {
      Object.assign(st, { gen: g, age, due: [], wound: 0, frail: 0, terminal: null, health: st.healthNatural });
      deathRoll(st);
      for (const c of st.due) if (c.hurt === 'newborn') seen.add(c.text);
    }
    return seen;
  };
  const same = (seen, pool) => seen.size === pool.length && pool.every((x) => seen.has(x));
  const n0 = newbornAt(0, 20000), n1 = newbornAt(1, 60000), n2 = newbornAt(2, 60000);
  check('ใบ 193 newborn อายุ 0 ได้ข้อความแรกเกิดเท่านั้น', same(n0, HURT_TEXT.newborn), `${n0.size} แบบ`);
  check('ใบ 193 newborn อายุ 1 ปีขึ้นไปได้ข้อความโรคแต่กำเนิดเท่านั้น', same(n1, HURT_CONGENITAL) && same(n2, HURT_CONGENITAL), `${n1.size} · ${n2.size} แบบ`);
  const missing = content.era.causes.keys.filter((k) => isAcute(k) && k !== 'self_harm' && (HURT_TEXT[k]?.length ?? 0) < 2);
  check('ใบ 193 ทุกสาเหตุเฉียบพลันที่ขึ้นจอมีข้อความ ≥ 2 แบบ', missing.length === 0, missing.join(','));
}
// ป้ายหมวดการ์ดผล (ui-redo 60): ทุกการ์ดผลทุกแหล่งมีป้ายในรายการ · หมวดกลาง ≤ ครึ่ง · ผลตัวเลือกพกเหตุการณ์ต้นทาง
// เซฟเก่า (การ์ดค้างไม่มีป้าย) โหลดได้ และจออ่านเป็นหมวดกลาง
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const n = {};
  let bad = 0, total = 0, noEv = 0, orphan = 0, fromOrphan = false, snap = null;
  const see = (c, st) => {
    // ผลของปุ่มบนการ์ดผลที่ไม่มีเหตุการณ์แม่ (นิสัย · ป่วย · ล้มละลาย) ไม่มีต้นทางให้พก
    const child = fromOrphan;
    if (c.choices?.length) fromOrphan = c.kind === 'result' && !!c.rc && !c.evId;
    else if (c.kind !== 'result') fromOrphan = false;
    if (c.kind !== 'result') return;
    total++;
    if (!E.RESULT_TAGS.includes(c.tag)) bad++;
    else n[c.tag] = (n[c.tag] ?? 0) + 1;
    // เสี่ยงของโฟกัสได้ทิศจากผลค่าด้วย แต่ไม่ได้มาจากการ์ดเลือก จึงไม่มีต้นทาง
    if (['good', 'bad', E.TAG_MID, 'loot'].includes(c.tag) && !c.focusRisk && !c.evId) child ? orphan++ : noEv++;
    // เซฟแบบก่อนใบนี้: ลบป้ายจากภาพถ่ายทั้งก้อน — ถ่ายตอนยังมีการ์ดผลรอในคิว และไม่มีการ์ดค้างรอเลือก (การ์ดผลมีปุ่มแล้วตั้งแต่ใบ 347/348 · playLife เริ่มจากการ์ดค้างไม่ได้)
    if (!snap && !st?.pending && st?.queue?.some((x) => x.kind === 'result')) snap = JSON.stringify(JSON.parse(E.snapshot({ st }, content)), (k, v) => (k === 'tag' || k === 'evId' ? undefined : v));
  };
  for (let i = 0; i < 60; i++) {
    const { state } = playLife(mixSeed(60, i), content, BOTS.สุ่ม, see);
    playAfterlife(state, BOTS.สุ่ม, (c) => see(c));
  }
  const mid = n[E.TAG_MID] ?? 0;
  const top = Object.entries(n).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(' · ');
  check('ป้ายหมวดการ์ดผล: ทุกใบมีป้ายในรายการ', total > 0 && bad === 0, `${total} ใบ · ไม่มีป้าย ${bad}`);
  check('ป้ายหมวดการ์ดผล: หมวดกลาง ≤ ครึ่ง', mid * 2 <= total, `กลาง ${mid}/${total} · ${top}`);
  check('ป้ายหมวดการ์ดผล: ผลตัวเลือกพก evId', noEv === 0, `ขาด ${noEv} · จากการ์ดผลไม่มีแม่ ${orphan}`);
  check('ป้ายหมวดการ์ดผล: ทิศนับเฉพาะค่าที่ไม่ซ่อน', E.fxTag({ health: -2, network: 3 }) === 'bad' && E.fxTag({ health: -2 }, ['health']) === E.TAG_MID && E.fxTag({ happiness: 1, money: -3 }) === 'good');
  let oldOk = false, oldDetail = 'ไม่มีชีวิตที่มีการ์ดผลค้างคิว';
  if (snap) {
    const back = E.restore(snap, content).st;
    const held = back.queue.filter((x) => x.kind === 'result');
    const { age } = playLife(back.seed, content, BOTS.สุ่ม, null, back);
    oldOk = held.length > 0 && held.every((x) => x.tag === undefined && E.resultTag(x) === E.TAG_MID) && age > 0;
    oldDetail = `ค้าง ${held.length} ใบ · เล่นต่อจบอายุ ${age}`;
  }
  check('ป้ายหมวดการ์ดผล: เซฟเก่าโหลดได้ การ์ดค้างตกหมวดกลาง', oldOk, oldDetail);
}

// ใบ 133 การ์ดบรรยากาศ (ambient): เลือกแล้วต้องไม่เข้าแกนแบบชีวิต (picksAfter) · ชีวิตเดียวกันเล่นทั้งสองชุด
// ตัวควบคุม: ถอด ambient ⇒ ตัวเลือกของการ์ดชุดเดียวกันต้องโผล่ใน picksAfter ไม่งั้นข้อแรกผ่านเพราะการ์ดไม่ออก
{
  const base = loadContent();
  const ids = new Set(base.events.filter((e) => e.ambient).map((e) => e.id));
  const bare = { ...base, events: base.events.map((e) => (e.ambient ? { ...e, ambient: undefined } : e)) };
  let seen = 0, kept = 0, ctl = 0;
  for (let i = 0; i < 60; i++) {
    const s = mixSeed(0x133a, i);
    const a = playLife(s, base, random).state;
    seen += a.log.filter((l) => ids.has(l.id)).length;
    kept += picksAfter(a, 0).filter((p) => ids.has(p.ev?.id)).length;
    ctl += picksAfter(playLife(s, bare, random).state, 0).filter((p) => ids.has(p.ev?.id)).length;
  }
  check('ใบ 133 การ์ด ambient ไม่ถูกนับในแบบชีวิต', ids.size > 0 && seen > 0 && kept === 0, `${ids.size} ใบ · เลือก ${seen} ครั้ง · นับเข้า ${kept}`);
  check('ใบ 133 ตัวควบคุม: ถอด ambient ⇒ นับเข้าแบบชีวิต', ctl > 0, `นับเข้า ${ctl}`);
}

// ใบ 278 ทางเลือกทายาทด้วยมือ (ปุ่มสายเลือด): เลือกคนไหนต้องได้คนนั้นหลัง snapshot/restore · บอทไม่กดปุ่มนี้ (manual) ⇒ ไม่มีด่านบอทตัวไหนครอบ
// ผู้สืบสายเลือด ≥ 2 คนเกิดน้อย (~1% ของชีวิตบอทสายครอบครัว) ⇒ เติมลูกวัยรับมรดกเองหลังตาย ให้เคสนิ่งและเร็ว
// ตัวควบคุม: เลือกคนแรกต้องได้คนแรก (ตัววัดแยกคนได้) · ไม่ส่ง heirId ต้อง throw (ไม่ใช่ได้คนแรกเงียบ)
// ไม่ครอบ: เซฟแบบลำดับปุ่มของหน้าเว็บ (bloodPick ใน src/ui/app.mjs ผูก DOM)
{
  const { startAfterlife, nextAfterCard, chooseAfter, heirCandidates, HEIR_AGE } = await import('../src/engine/index.mjs');
  const { addMember } = await import('../src/engine/family.mjs');
  const content = loadContent();
  const bot = BOTS['สายครอบครัว'];
  const died = () => {
    for (let i = 0; i < 50; i++) {
      const { state } = playLife(mixSeed(0x278, i), content, bot);
      if (state.kin && !state.tripLost) return state;
    }
    return null;
  };
  const toPath = (af) => {
    for (let g = 0; g < 400; g++) {
      const card = nextAfterCard(af);
      if (af.pending?.path) return card;
      if (card.done) return null;
      if (card.choices?.length) chooseAfter(af, bot(card, af.botRng, af));
    }
    return null;
  };
  const pick = (which) => {
    const st = died();
    if (!st) return { err: 'ไม่มีชีวิตที่มีครอบครัว' };
    const year = st.birthYear + st.age;
    for (let k = heirCandidates(st).length; k < 2; k++) addMember(st, 'child', { born: year - HEIR_AGE[0] - k });
    const heirs = heirCandidates(st);
    const af = startAfterlife(st);
    const card = toPath(af);
    const b = (card?.manual ?? []).findIndex(Boolean);
    if (b < 0) return { err: 'การ์ดทางเกิดไม่มีปุ่มสายเลือด', heirs };
    let threw = false;
    try {
      chooseAfter(af, b);
    } catch {
      threw = true;
    }
    const want = which === 'last' ? heirs.at(-1) : heirs[0];
    chooseAfter(af, b, want.id);
    const back = restore(snapshot({ st: af.st, af }, content), content).af;
    for (let g = 0; g < 400 && !back.heir; g++) {
      const c = nextAfterCard(back);
      if (c.done) break;
      if (c.choices?.length) chooseAfter(back, bot(c, back.botRng, back));
    }
    if (!back.heir) return { err: 'ไม่ถึงการ์ดส่งต่อ', heirs };
    return { heirs, threw, want, got: nextLife(back).name };
  };
  const last = pick('last'), first = pick('first');
  const ok = (r) => !r.err && r.heirs.length >= 2;
  check('ใบ 278 ปุ่มสายเลือดเลือกคนสุดท้าย หลังเซฟ/โหลดได้คนที่เลือก', ok(last) && last.got === last.want.name && last.got !== last.heirs[0].name, last.err ?? `${last.heirs.length} คน · เลือก ${last.want.name} · ได้ ${last.got}`);
  check('ใบ 278 ตัวควบคุม: เลือกคนแรกได้คนแรก', ok(first) && first.got === first.heirs[0].name, first.err ?? `ได้ ${first.got}`);
  check('ใบ 278 ตัวควบคุม: ไม่ส่ง heirId ⇒ throw', ok(last) && last.threw);
}

// ใบ tld15 พื้นมรดกทางสายเลือด: ทายาทที่ส่วนเดิมต่ำกว่าส่วนเท่าบ้านลูก LEGACY.floorKids คน ได้เท่าพื้น · ส่วนที่สูงกว่าอยู่แล้วไม่ขยับ
{
  const { startAfterlife, nextAfterCard, chooseAfter, legacyUnits, HEIR_AGE } = await import('../src/engine/index.mjs');
  const { LEGACY } = await import('../src/engine/afterlife.mjs');
  const { addMember } = await import('../src/engine/family.mjs');
  const content = loadContent();
  const bot = BOTS['สายครอบครัว'];
  const run = (kidCount, grandCount) => {
    let st = null;
    for (let i = 0; i < 50 && !st; i++) {
      const { state } = playLife(mixSeed(0x15f, i), content, bot);
      if (state.kin && !state.tripLost) st = state;
    }
    if (!st) return { err: 'ไม่มีชีวิตที่มีครอบครัว' };
    for (const m of st.kin.filter((k) => k.role === 'child' || k.role === 'grandchild')) { m.alive = false; m.diedAge = 1; }
    st.estate.money = 50e6;
    const year = st.birthYear + st.age;
    // เกิดแหล่งเดียว: ทายาทคือหลานคนแรกของลูกคนแรก หรือลูกคนแรกเมื่อไม่มีหลาน
    const kids = Array.from({ length: kidCount }, (_, i) => addMember(st, 'child', { born: year - HEIR_AGE[0] - i }));
    const grand = Array.from({ length: grandCount }, (_, i) => addMember(st, 'grandchild', { born: year - HEIR_AGE[0] - i, of: kids[0].id }));
    const heir = grand[0] ?? kids[0];
    const floor = legacyUnits(st, LEGACY.floorKids);
    const share = legacyUnits(st, kidCount) / (grandCount || 1);
    const af = startAfterlife(st);
    for (let g = 0; g < 400 && !af.heir; g++) {
      const card = nextAfterCard(af);
      if (card.done) break;
      if (af.pending?.path) {
        const b = (card.manual ?? []).findIndex(Boolean);
        if (b < 0) return { err: 'การ์ดทางเกิดไม่มีปุ่มสายเลือด' };
        chooseAfter(af, b, heir.id);
      } else if (card.choices?.length) chooseAfter(af, bot(card, af.botRng, af));
    }
    return af.heir ? { got: af.heir.legacy?.units ?? 0, share, floor } : { err: 'ไม่ถึงการ์ดส่งต่อ' };
  };
  const eq = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
  const show = (r) => r.err ?? `ได้ ${r.got.toFixed(3)} · ส่วนเดิม ${r.share.toFixed(3)} · พื้น ${r.floor.toFixed(3)}`;
  const grand = run(2, 3), five = run(5, 0), one = run(1, 0);
  check('ใบ tld15 หลานที่ส่วนเดิมต่ำกว่าพื้น ได้พื้น', !grand.err && grand.share < grand.floor && eq(grand.got, grand.floor), show(grand));
  check('ใบ tld15 บ้านลูก 5 คน ทายาทเป็นลูกได้พื้น', !five.err && five.share < five.floor && eq(five.got, five.floor), show(five));
  check('ใบ tld15 ลูกคนเดียว ส่วนสูงกว่าพื้นอยู่แล้วไม่ขยับ', !one.err && one.share > one.floor && eq(one.got, one.share), show(one));
}

// ใบ tld335 บ้านเกิดสืบทอด: บ้านที่ถือ home_owner ตกที่คนเล็กของบ้าน (ลูกเล็กสุดที่ยังอยู่ · หลานเล็กสุดในหมู่หลานพ่อ/แม่เดียวกัน) · ล้มละลาย/ไม่มีบ้าน = ไม่มีช่อง
// ธงขึ้นเมื่อผู้ใหญ่ (≥19) พร้อม home_inherited · คนที่ไม่ใช่คนเล็กไม่ได้ธง (ได้การ์ดเลือกแทน)
{
  const { startAfterlife, nextAfterCard, chooseAfter } = await import('../src/engine/index.mjs');
  const { addMember } = await import('../src/engine/family.mjs');
  const content = loadContent();
  const bot = BOTS['สายครอบครัว'];
  // pick = ดัชนีทายาทในลิสต์ที่สร้าง (เกิด: ลูก i เกิดก่อนลูก i+1 ⇒ ลำดับสุดท้ายคือคนเล็ก)
  const run = ({ home = true, broke = false, grand = false, twin = false, pick }) => {
    let st = null;
    for (let i = 0; i < 50 && !st; i++) {
      const { state } = playLife(mixSeed(0x335, i), content, bot);
      if (state.kin && !state.tripLost) st = state;
    }
    if (!st) return { err: 'ไม่มีชีวิตที่มีครอบครัว' };
    for (const m of st.kin.filter((k) => k.role === 'child' || k.role === 'grandchild')) { m.alive = false; m.diedAge = 1; }
    if (home) st.flags.home_owner = true; else delete st.flags.home_owner;
    st.bankruptcies = broke ? 1 : 0;
    const year = st.birthYear + st.age;
    const kids = [0, 1, 2].map((i) => addMember(st, 'child', { born: year - 22 + (twin && i === 2 ? 1 : i) }));
    const gs = grand ? [0, 1].map((i) => addMember(st, 'grandchild', { born: year - 20 + (twin ? 0 : i), of: kids[0].id })) : [];
    const heir = (grand ? gs : kids)[pick];
    const af = startAfterlife(st);
    for (let g = 0; g < 400 && !af.heir; g++) {
      const card = nextAfterCard(af);
      if (card.done) break;
      if (af.pending?.path) {
        const b = (card.manual ?? []).findIndex(Boolean);
        if (b < 0) return { err: 'การ์ดทางเกิดไม่มีปุ่มสายเลือด' };
        chooseAfter(af, b, heir.id);
      } else if (card.choices?.length) chooseAfter(af, bot(card, af.botRng, af));
    }
    if (!af.heir) return { err: 'ไม่ถึงการ์ดส่งต่อ' };
    const nl = nextLife(af);
    return { house: af.heir.house === true, hasKey: 'house' in af.heir, own: !!nl.flags.home_owner, inh: !!nl.flags.home_inherited, parent: !!nl.parentFlags.home_owner, age: nl.age };
  };
  const show = (r) => r.err ?? JSON.stringify(r);
  const youngest = run({ pick: 2 }), mid = run({ pick: 1 }), oldest = run({ pick: 0 });
  check('ใบ tld335 ลูกเล็กสุดได้บ้าน: heir.house · ธง home_owner + home_inherited เมื่อเริ่มที่อายุ ≥19', !youngest.err && youngest.house && youngest.own && youngest.inh && youngest.age >= 19, show(youngest));
  check('ใบ tld335 ลูกที่ไม่ใช่คนเล็กไม่ได้บ้าน (ตัวควบคุม) · ยังเห็น parent_flags ให้การ์ดเลือก', !mid.err && !oldest.err && !mid.hasKey && !oldest.hasKey && !mid.own && !oldest.own && mid.parent && oldest.parent, show(mid) + show(oldest));
  const none = run({ home: false, pick: 2 }), broke = run({ broke: true, pick: 2 });
  check('ใบ tld335 ไม่มี home_owner หรือล้มละลาย = ไม่มีช่อง house ไม่ได้ธง', !none.err && !broke.err && !none.hasKey && !broke.hasKey && !none.own && !broke.own, show(none) + show(broke));
  const gy = run({ grand: true, pick: 1 }), go = run({ grand: true, pick: 0 });
  // ฝาแฝด: ลูกคนที่ 2 กับ 3 เกิดปีเดียวกัน (คนหลังในลิสต์ = น้อง) · หลานสองคนเกิดปีเดียวกัน ⇒ ได้บ้านคนเดียวทั้งสองกรณี · ไม่แฝด (ข้างบน) ผลเดิม
  const t2 = run({ twin: true, pick: 1 }), t3 = run({ twin: true, pick: 2 }), tg0 = run({ twin: true, grand: true, pick: 0 }), tg1 = run({ twin: true, grand: true, pick: 1 });
  check('ใบ tld335 ฝาแฝดลูก: ได้บ้านคนเดียว (คนหลังในลิสต์) อีกคนไม่ได้', !t2.err && !t3.err && !t2.hasKey && !t2.own && t3.house && t3.own, show(t2) + show(t3));
  check('ใบ tld335 ฝาแฝดหลานพ่อ/แม่เดียวกัน: ได้บ้านคนเดียว', !tg0.err && !tg1.err && !tg0.hasKey && !tg0.own && tg1.house && tg1.own, show(tg0) + show(tg1));
  check('ใบ tld335 หลานเล็กสุดในหมู่หลานพ่อ/แม่เดียวกันได้บ้าน · หลานคนโตไม่ได้', !gy.err && !go.err && gy.house && gy.own && !go.hasKey && !go.own, show(gy) + show(go));
}

// ใบ tld14 พี่น้องตามมาในชาติทายาท (เจ้าของเคาะ 11-23): ทายาทสายเลือด = ลูกคนอื่นที่ยังอยู่ตามมาเป็น sibling ชื่อเดิม · ไม่ดึง kinRng · ไม่เข้า KIN_HOUSEHOLD · ทางอื่นไม่มี
{
  const { startAfterlife, nextAfterCard, chooseAfter, heirCandidates, HEIR_AGE } = await import('../src/engine/index.mjs');
  const { addMember, heirSibs, sibsAtBirth, kinAid, FUNERAL_WHO } = await import('../src/engine/family.mjs');
  const content = loadContent();
  // หน่วย: heirSibs เลือกลูกคนอื่นที่ยังอยู่ (รวมย้ายออก) · ไม่รวมคนตาย/คนที่เลือก · หลานเอาเฉพาะ of เดียวกัน
  const u = aloneLife(7, content);
  u.age = 60;
  const yr = u.birthYear + 60;
  const k1 = addMember(u, 'child', { born: yr - 40 }), k2 = addMember(u, 'child', { born: yr - 35 }), k3 = addMember(u, 'child', { born: yr - 30 }), k4 = addMember(u, 'child', { born: yr - 25 });
  k3.left = true;
  k4.alive = false;
  const g1 = addMember(u, 'grandchild', { born: yr - 10, of: k1.id }), g2 = addMember(u, 'grandchild', { born: yr - 8, of: k1.id }), g3 = addMember(u, 'grandchild', { born: yr - 6, of: k2.id });
  const sc = heirSibs(u, k2);
  check('ใบ tld14 heirSibs ทายาทเป็นลูก: ลูกคนอื่นที่ยังอยู่ (รวมย้ายออก) ไม่รวมคนตาย/ตัวเอง/หลาน', sc.length === 2 && sc.map((s) => s.name).join() === [k1.name, k3.name].join() && sc.find((s) => s.name === k3.name).left === true, sc.map((s) => s.name).join());
  const sg = heirSibs(u, g1);
  check('ใบ tld14 heirSibs ทายาทเป็นหลาน: หลานคนอื่นที่ of เดียวกันเท่านั้น (ไม่เอาหลานสายอื่น/ลูก/ลุงป้า)', sg.length === 1 && sg[0].name === g2.name, sg.map((s) => s.name).join());
  check('ใบ tld14 heirSibs ไม่ใช่ทางสายเลือด (blood=null) = ไม่มี', heirSibs(u, null).length === 0);
  // เข้าบ้านทายาท: ชื่อ/เพศ/ปีเกิดเดิม · rank ตามปีเกิดเทียบทายาท · แฝด · ไม่ดึง kinRng · ไม่เข้า household
  const mk = (sibs) => { const st = aloneLife(11, content); sibsAtBirth(st, sibs ? { sibs } : null); return st; };
  const by = aloneLife(11, content).birthYear;
  const withS = mk([{ sex: 'ชาย', name: 'สมชาย', born: by - 3 }, { sex: 'หญิง', name: 'สมหญิง', born: by + 2 }, { sex: 'หญิง', name: 'แฝดน้อง', born: by }, { sex: 'ชาย', name: 'ไกลบ้าน', born: by - 5, left: true }]);
  const rk = Object.fromEntries(familyOf(withS).filter((m) => m.role === 'sibling').map((m) => [m.name, m.rank]));
  check('ใบ tld14 พี่น้องเข้าบ้านทายาท: ชื่อเดิม · rank พี่/น้อง/แฝด · id นับแยก (SIB base) ไม่ชนคนจีบ/แฟน', rk['สมชาย'] === 'elder' && rk['สมหญิง'] === 'younger' && rk['แฝดน้อง'] === 'twin' && withS.kin.filter((m) => m.role === 'sibling').every((m) => m.id >= 20000), JSON.stringify(rk));
  check('ใบ tld14 พี่น้องที่ย้ายออก (left) ยังอยู่ในรายการ · familyOk ไม่นับคน left', withS.kin.filter((m) => m.role === 'sibling').length === 4 && familyOk(withS, { role: 'sibling', count: [3, 3] }));
  const base = mk(null);
  check('ใบ tld14 ไม่ดึง kinRng/kinSeq/kinCauseRng: ลำดับสุ่มของคนในบ้านเท่าชีวิตที่ไม่มีพี่น้อง', JSON.stringify(withS.kinRng) === JSON.stringify(base.kinRng) && withS.kinSeq === base.kinSeq && JSON.stringify(withS.kinCauseRng) === JSON.stringify(base.kinCauseRng));
  const track = (st) => { st.age = 22; applyFamily(st, { family: [{ add: 'child' }, { add: 'child' }] }); for (let y = 0; y < 12; y++) ageKin(st, st.birthYear + 23 + y); return JSON.stringify([st.kin.filter((m) => m.role === 'child').map((m) => [m.id, m.name, m.sex, m.born, m.alive]), st.kinRng.next()]); };
  check('ใบ tld14 ลูกที่ตามมา + ผลตาย 12 ปี + เลขสุ่มถัดไป เท่าชีวิตที่ไม่มีพี่น้อง', track(mk([{ sex: 'ชาย', name: 'สมชาย', born: by - 3 }, { sex: 'หญิง', name: 'สมหญิง', born: by + 2 }])) === track(mk(null)));
  const bond0 = withS.kin.filter((m) => m.role === 'sibling').map((m) => m.bond);
  for (let y = 0; y < 5; y++) ageKin(withS, withS.birthYear + 5 + y);
  check('ใบ tld14 พี่น้องไม่เข้า household: bond ไม่ขยับรายปี · ไม่เป็นผู้ช่วย kinAid', withS.kin.filter((m) => m.role === 'sibling').every((m, i) => m.bond === bond0[i]) && kinAid(withS) === null);
  const old = mk([{ sex: 'ชาย', name: 'พี่แก่', born: by - 2 }]);
  for (let y = 0; y < 100; y++) ageKin(old, old.birthYear + 1 + y);
  check('ใบ tld14 พี่น้องตายตามตารางชีพภายใน 100 ปี (ไม่อยู่ยั้งยืน) · ไม่ลงบันทึกสูญเสียในบ้าน', old.kin[0].alive === false && (old.kinLoss ?? []).every((l) => l.role !== 'sibling'));
  check('ใบ tld14 งานศพนับพี่น้อง: FUNERAL_WHO.roles มี sibling', FUNERAL_WHO.roles.includes('sibling'));
  // ครบทาง: ตายมีลูก 3 → เลือกคนกลาง → ทายาทมีพี่ 1 น้อง 1 (ชื่อเดิม) · ทางอื่น (เกิดใหม่) ไม่มี
  const bot = BOTS['สายครอบครัว'];
  const died = () => { for (let i = 0; i < 50; i++) { const { state } = playLife(mixSeed(0x14b, i), content, bot); if (state.kin && !state.tripLost) return state; } return null; };
  const toPath = (af) => { for (let g = 0; g < 400; g++) { const card = nextAfterCard(af); if (af.pending?.path) return card; if (card.done) return null; if (card.choices?.length) chooseAfter(af, bot(card, af.botRng, af)); } return null; };
  const st = died();
  let e2e = { err: 'ไม่มีชีวิตที่มีครอบครัว' };
  if (st) {
    for (const k of st.kin.filter((m) => m.role === 'child')) { k.alive = false; k.diedAge = 30; }
    const year = st.birthYear + st.age;
    const kids = [0, 1, 2].map((i) => addMember(st, 'child', { born: year - HEIR_AGE[0] - 4 - i * 2 }));
    const heirs = heirCandidates(st);
    const af = startAfterlife(st);
    const card = toPath(af);
    const bi = (card?.manual ?? []).findIndex(Boolean);
    if (bi >= 0) {
      const mid = heirs.find((h) => h.id === kids[1].id);
      chooseAfter(af, bi, mid.id);
      for (let g = 0; g < 400 && !af.heir; g++) { const c = nextAfterCard(af); if (c.done) break; if (c.choices?.length) chooseAfter(af, bot(c, af.botRng, af)); }
      if (af.heir) { const nl = nextLife(af); e2e = { names: nl.kin.filter((m) => m.role === 'sibling').map((m) => m.name), ranks: familyOf(nl).filter((m) => m.role === 'sibling').map((m) => m.rank), sibs: af.heir.sibs?.length, want: [kids[0].name, kids[2].name], name: nl.name, mid: kids[1].name }; }
      else e2e = { err: 'ไม่ถึงการ์ดส่งต่อ' };
    } else e2e = { err: 'ไม่มีปุ่มสายเลือด' };
  }
  check('ใบ tld14 ครบทาง: ตายมีลูก 3 → เลือกคนกลาง → ทายาทมีพี่ 1 น้อง 1 ชื่อเดิม', !e2e.err && e2e.name === e2e.mid && e2e.sibs === 2 && [...e2e.names].sort().join() === [...e2e.want].sort().join() && e2e.ranks.includes('elder') && e2e.ranks.includes('younger'), e2e.err ?? JSON.stringify(e2e));
}

// ใบ tld16 พี่น้องแย่งมรดก: ทายาทลูกสายเลือด + พี่น้อง + รุ่นก่อนไม่ทำพินัยกรรม + มีกอง = การ์ดออกช่วงแรกครั้งเดียว · ขาดข้อใดข้อหนึ่ง = ไม่ออก
{
  const { startAfterlife, nextAfterCard, chooseAfter, HEIR_AGE } = await import('../src/engine/index.mjs');
  const { addMember } = await import('../src/engine/family.mjs');
  const content = loadContent();
  const bot = BOTS['สายครอบครัว'];
  const cards = content.events.filter((e) => e.id.startsWith('sib_feud_'));
  // mode: blood | child (ปุ่มเป็นลูก) | grand (หลานสายเลือด)
  // gap = อายุที่พี่น้องห่างจากทายาท (บวก = พี่)
  const run = ({ kidCount = 3, will = false, money = 50e6, age = HEIR_AGE[0] + 4, mode = 'blood', gap = 2 } = {}) => {
    let st = null;
    for (let i = 0; i < 50 && !st; i++) {
      const { state } = playLife(mixSeed(0x16f, i), content, bot);
      if (state.kin && state.funeral && !state.tripLost) st = state;
    }
    if (!st) return { err: 'ไม่มีชีวิตที่มีงานศพ' };
    for (const m of st.kin.filter((k) => k.role === 'child' || k.role === 'grandchild')) { m.alive = false; m.diedAge = 1; }
    st.estate.money = money;
    if (will) st.flags.wish_will = true;
    else delete st.flags.wish_will;
    const year = st.birthYear + st.age;
    const kids = Array.from({ length: kidCount }, (_, i) => addMember(st, 'child', { born: year - age - i * gap }));
    const grand = mode === 'grand' ? [0, 1].map((i) => addMember(st, 'grandchild', { born: year - HEIR_AGE[0] - i, of: kids[0].id })) : [];
    for (const k of kids.slice(1)) k.left = true;
    const af = startAfterlife(st);
    for (let g = 0; g < 400 && !af.heir; g++) {
      const card = nextAfterCard(af);
      if (card.done) break;
      if (af.pending?.path && mode !== 'child') {
        const b = (card.manual ?? []).findIndex(Boolean);
        if (b < 0) return { err: 'การ์ดทางเกิดไม่มีปุ่มสายเลือด' };
        chooseAfter(af, b, (grand[0] ?? kids[0]).id);
      } else if (af.pending?.path) chooseAfter(af, 0);
      else if (card.choices?.length) chooseAfter(af, bot(card, af.botRng, af));
    }
    if (!af.heir) return { err: 'ไม่ถึงการ์ดส่งต่อ' };
    const life = nextLife(af);
    const start = life.age;
    const eldest = life.kin.filter((m) => m.role === 'sibling').sort((a, b) => a.born - b.born)[0];
    let hits = 0, at = null, target = null, before = null, after = null, sibAge = null;
    playLife(life.seed, content, bot, (card, s) => {
      if (target !== null && after === null) after = s.kin.find((m) => m.id === target).bond;
      if (!card.id?.startsWith('sib_feud_')) return;
      hits++;
      at = s.age;
      target = s.kinFocus.sibling;
      before = s.kin.find((m) => m.id === target).bond;
      sibAge = s.birthYear + s.age - s.kin.find((m) => m.id === target).born;
    }, nextLife(af));
    return { path: af.path, flag: !!af.heir.parentFlags?.sib_feud, hits, at, start, eldest: target !== null && target === eldest.id, moved: before !== null && after !== null && after !== before, sibAge };
  };
  const yes = run();
  check('ใบ tld16 ไม่มีพินัยกรรม + พี่น้อง = การ์ดแย่งมรดกออกปีแรกของทายาทครั้งเดียว', !yes.err && yes.flag && yes.hits === 1 && yes.at - yes.start <= 1 && yes.eldest && yes.moved, JSON.stringify(yes));
  const small = run({ age: HEIR_AGE[1], gap: -8 });
  check('ใบ tld16 พี่น้องยังเล็ก: การ์ดรอจนคนโตสุดอายุถึง', !small.err && small.hits === 1 && small.sibAge >= 18 && small.at > small.start, JSON.stringify(small));
  const teen = run({ age: HEIR_AGE[0] });
  check('ใบ tld16 ทายาทอายุต่ำสุดของปุ่มสายเลือดก็เจอการ์ดปีแรก', !teen.err && teen.hits === 1 && teen.at - teen.start <= 1, JSON.stringify(teen));
  const none = { 'มีพินัยกรรม': run({ will: true }), 'ลูกคนเดียว': run({ kidCount: 1 }), 'ไม่มีทรัพย์': run({ money: 0 }), 'ปุ่มเป็นลูก': run({ mode: 'child' }), 'หลานสายเลือด': run({ mode: 'grand' }) };
  const bad = Object.entries(none).filter(([k, r]) => r.err || r.flag || r.hits || (k === 'ปุ่มเป็นลูก' && r.path !== 'child'));
  check('ใบ tld16 มีพินัยกรรม/ลูกคนเดียว/ไม่มีทรัพย์/ปุ่มเป็นลูก/หลาน = ไม่มีธง ไม่มีการ์ด', bad.length === 0, bad.map(([k, r]) => `${k}: ${JSON.stringify(r)}`).join(' · '));
  // เพดานผลของการ์ด: ความผูกพันพี่น้อง -15…+10 · เงิน ±0.5 เท่าเงินเก็บต่อปี · ไม่มีใบต่อ
  const sites = cards.flatMap((e) => e.choices.flatMap((c) => [c, ...(c.outcomes ?? [])]));
  const over = sites.filter((x) => Math.abs(x.effects?.money?.amount ?? 0) > 0.5 || (x.family ?? []).some((o) => o.d > 10 || o.d < -15) || x.next || x.schedules);
  check('ใบ tld16 การ์ดแย่งมรดก 2 วัย · ผลอยู่ในเพดาน', cards.length === 2 && sites.length > 0 && over.length === 0, `${cards.length} ใบ · เกิน ${over.length}`);
}

// ใบ 410: สาเหตุ newborn ตายตอนอายุ 0 ได้ป้ายเดิม · อายุ 1+ ได้ป้ายใหม่ ทั้งการ์ดตายของผู้เล่น ญาติ และจดหมายคำฝาก
{
  const content = loadContent();
  const baby = 'ด้วยภาวะแทรกซ้อนแรกเกิด', grown = 'ด้วยโรคที่เป็นมาแต่กำเนิด';
  const say = (cause, age) => (causeWords(cause, age) ?? []).join('');
  const me = (age) => {
    const st = newLife(410, content);
    st.age = age;
    dieMidYear(st, 'newborn');
    let card;
    for (let g = 0; g < 40 && card?.kind !== 'death'; g++) {
      card = nextCard(st);
      if (card.kind !== 'death' && card.choices?.length) choose(st, openChoices(card)[0]);
    }
    return card?.kind === 'death' ? say(card.cause, card.age) : null;
  };
  check('ใบ 410 ผู้เล่น: อายุ 0 ป้ายเดิม · อายุ 1 และ 12 ป้ายใหม่', me(0) === baby && me(1) === grown && me(12) === grown, [me(0), me(1), me(12)].join(' · '));
  const kid = (age) => {
    const st = newLife(410, content);
    st.age = 40;
    applyFamily(st, { family: [{ add: 'child' }] });
    const m = st.kin.find((k) => k.role === 'child');
    m.born -= age;
    applyFamily(st, { family: [{ die: 'child', cause: 'newborn' }] });
    return m.alive ? null : say(m.cause, m.diedAge);
  };
  check('ใบ 410 ญาติ: อายุ 0 ป้ายเดิม · อายุ 1 และ 12 ป้ายใหม่', kid(0) === baby && kid(1) === grown && kid(12) === grown, [kid(0), kid(1), kid(12)].join(' · '));
  const letter = (cause) => {
    const { state: p } = playLife(mixSeed(1, 2222), content, BOTS.สุ่ม);
    const c = addMember(p, 'child', { born: p.birthYear + p.age - 20 });
    p.cause = cause;
    p.flags.wish_letter_study = true;
    const af = startAfterlife(p);
    const blood = PATHS.findIndex((x) => x.id === 'blood');
    for (let card = nextAfterCard(af); !card.done; card = nextAfterCard(af)) {
      if (card.kind === 'path') chooseAfter(af, blood, c.id);
      else if (card.choices?.length) chooseAfter(af, Math.max(0, (card.locked ?? []).findIndex((x) => !x)));
    }
    return { age: p.age, cause: (nextLife(af).letter?.cause ?? []).join('') };
  };
  const will = letter('newborn');
  check('ใบ 410 จดหมายคำฝาก: ผู้ฝากตายพ้นวัยทารกได้ป้ายใหม่ · สาเหตุอื่นใช้ป้ายเดิม', will.age >= 1 && will.cause === grown && letter('heart').cause === say('heart', will.age), `อายุ ${will.age} · ${will.cause}`);
  check('ใบ 410 สาเหตุอื่นไม่ขยับตามอายุ', ['infection', 'heart', 'road'].every((k) => say(k, 0) === say(k, 40) && say(k, 0)));
  check('ใบ 410 สมุดเคยจากไป: คำรวมสองวัย · สาเหตุอื่นใช้ป้ายเดิม', causeBookWords('newborn').join('') === 'ด้วยภาวะแรกเกิดหรือโรคที่เป็นมาแต่กำเนิด' && causeBookWords('other').join('') === 'ด้วยวัยชรา' && causeBookWords('heart').join('') === say('heart', 60));
  const app = readFileSync(new URL('../src/ui/app.mjs', import.meta.url), 'utf8');
  check('ใบ 410 หน้าสมุดใช้ป้ายของสมุด', app.slice(app.indexOf('function deathShelf'), app.indexOf('function lifeLine')).includes('causeBookWords'));
}

// เฟส 3 เตรียมทหาร ช่วง 2 (เจ้าของสั่ง "เริ่มสร้าง" 2026-11-16): ตายระหว่างฝึก = สาเหตุ training ผ่านด่านตายเดียว
// การ์ดฉากสุดท้ายที่รอในคิวต้องเล่าก่อนงานศพ · สัญญารอดตายยังกันได้ · คำบนการ์ดตายต้องมี
{
  const content = loadContent();
  const st = newLife(7, content);
  st.age = 16;
  const last = { kind: 'result', type: 'A', age: st.age, text: 'ฉากสุดท้าย' };
  st.queue = [last];
  const fate = dieMidYear(st, 'training');
  check('เฟส 3 ตายระหว่างฝึก: ตายด้วยสาเหตุ training', fate === 'dead' && st.dead && st.cause === 'training', `${fate} · ${st.cause}`);
  check('เฟส 3 ตายระหว่างฝึก: การ์ดฉากสุดท้ายเล่าก่อนงานศพ', st.queue[0] === last && st.queue.length > 1, `คิว ${st.queue.length} ใบ`);
  check('เฟส 3 ตายระหว่างฝึก: มีคำบนการ์ดตาย', (causeWords('training', 16) ?? []).join('') === 'ระหว่างการฝึกในโรงเรียนเตรียมทหาร');
  const sv = newLife(7, content);
  sv.age = 16;
  sv.pact = { survive: true };
  const f2v = dieMidYear(sv, 'training');
  check('เฟส 3 ตายระหว่างฝึก: สัญญารอดตายยังกันได้', f2v === 'survive' && !sv.dead && sv.pact.survive === 'used' && sv.queue.at(-1)?.tag === 'survive', f2v);
}

// เฟส 3 ช่วง 3 (เจ้าของสั่ง "เริ่มสร้าง" 2026-11-16): ชีวิตในโรงเรียนปี 1 เดินจากการ์ดรายงานตัวจนจบด้วยบอทสุ่ม
// ฉากขึ้นแน่ครบ · ไม่มีวงเล็บค้าง · นตท. ตั้งแต่ SB-27b · ลาออกแล้วกลับ ม.ปลาย ไม่มีคำนำหน้า · บ้านจนลาออก = หนี้ลาออก ไม่ใช่หนี้ค่าติว
{
  const content = loadContent();
  const parents = [{ sex: 'ชาย', alive: true }, { sex: 'หญิง', alive: true }];
  // อาชีพ/ภาค/รายได้ของบ้านเอาจากชีวิตจริงหนึ่งชีวิต: ฉากโรงเรียนที่ได้/เสียเงินคิดเงินจากรายได้ของบ้าน (ฮับเคาะ 2026-12-03)
  const home = newLife(1, content);
  const mk = (seed, cls) => ({ seed, age: 16, birthYear: 2550 - 16, sex: 'ชาย', region: 'กลาง', flags: {}, parents, parentFlags: {}, content, queue: [], due: [], scheduled: [], done: {}, fired: {},
    occupation: home.occupation, ses: home.ses, incomeMult: 1, workFrom: null,
    cls, name: 'ภูมิ', health: 90, healthNatural: 90, knowledge: 80, happiness: 50, relations: 50, network: 50, money: 0, log: [], ledger: newLedger(), cadetInfo: { tries: 1, order: ['army'] },
    cadet: { steps: [['p2']], cur: null, p2: { branches: ['army'], written: { army: true }, reason: {}, body: { army: true }, final: ['army'], chosen: 'army', scores: { army: 20 }, askNs: {}, steps: [['arrive', 'army']] } } });
  const play = (st, rng, resign) => {
    const seen = new Set();
    let raw = 0, titleAt = null;
    for (let g = 0; g < 400 && !st.dead; g++) {
      const c = cadetCard(st);
      if (!c) { if (st.cadet?.waitAge > st.age) { st.age++; continue; } break; }
      if (/\{[^}]*\}/.test([c.title, c.text, ...(c.choices ?? [])].join(' '))) raw++;
      if (c.kind === 'result') continue;
      const id = String(c.id).replace('cadet:school:', '');
      seen.add(id);
      if (id === 'SB-27b') titleAt = st.title;
      const open = c.choices.map((_, k) => k).filter((k) => !c.locked[k]);
      const quit = c.choices.findIndex((x) => /ยื่นลาออก/.test(x));
      const stay = open.filter((k) => k !== quit);
      chooseCadet(st, resign && quit >= 0 ? quit : stay[Math.floor(rng() * stay.length)] ?? open[0]);
    }
    return { seen, raw, titleAt };
  };
  const fixed = [...(content.cadet.school.order.year1 ?? []), ...(content.cadet.school.order.year2 ?? [])].filter((x) => !/^[@#]/.test(x));
  let raw = 0, missing = new Set(), badTitle = 0, alive = 0, dead = 0, badDead = 0, med = 0, badMed = 0;
  for (let i = 0; i < 120; i++) {
    const st = mk(mixSeed(0x5c01, i), 'ชนชั้นกลาง'), R = makeRng(i), r = play(st, () => R.next(), false);
    raw += r.raw;
    if (st.dead) { dead++; if (st.cause !== 'training') badDead++; continue; }
    if (st.flags.cadet_medical_out) { med++; if (st.title || st.cadet || st.school !== 'upper') badMed++; continue; }
    alive++;
    for (const id of fixed) if (!r.seen.has(id)) missing.add(id);
    if (r.titleAt !== 'นตท.') badTitle++;
  }
  check('เฟส 3 ปี 1–2: ฉากขึ้นแน่ครบทุกชีวิตที่เรียนจบ', missing.size === 0, missing.size ? [...missing].join(' ') : `${alive} ชีวิต`);
  check('เฟส 3 ตายในโรงเรียน = สาเหตุ training', dead > 0 && badDead === 0, `ตาย ${dead} · ผิด ${badDead}`);
  check('เฟส 3 ออกเพราะบาดเจ็บ: กลับ ม.ปลาย ไม่มีคำนำหน้า', badMed === 0, `ออก ${med} · ผิด ${badMed}`);
  check('เฟส 3 ปี 1: ไม่มีวงเล็บค้างบนจอ', raw === 0, `${raw}`);
  check('เฟส 3 ปี 1: เป็น นตท. ตั้งแต่ SB-27b', badTitle === 0, `${badTitle}`);
  const poor = mk(7, 'ยากจน'), rich = mk(8, 'มั่งคั่ง');
  play(poor, () => 0.5, true);
  play(rich, () => 0.5, true);
  check('เฟส 3 ลาออก: กลับ ม.ปลาย ไม่มีคำนำหน้า', poor.school === 'upper' && !poor.title && !poor.cadet, `${poor.school} · ${poor.title}`);
  check('เฟส 3 ลาออก: บ้านจน = หนี้ลาออก ไม่ใช่หนี้ค่าติว · บ้านรวยไม่มีหนี้', !!poor.flags.cadet_resign_debt && !poor.flags.family_debt && !rich.flags.cadet_resign_debt);
}

// เฟส 3 ช่วง 5: ปี 2 ต้องเริ่มจริงเมื่อเดินผ่านลูปขึ้นปีของเกม (บั๊กที่เจอตอนวัดในเกมจริง 2026-11-16: กองปกติปิด → ปีที่รอไม่มีการ์ด → เกมข้ามปีจนพ้นช่วงเรียน)
{
  const content = loadContent();
  let reached = 0, alive = 0;
  for (let i = 0; i < 40; i++) {
    const st = newLife(mixSeed(0x5c05, i), content);
    Object.assign(st, { age: 16, sex: 'ชาย', health: 95, cadetInfo: { tries: 1, order: ['army'] },
      cadet: { steps: [['p2']], cur: null, p2: { branches: ['army'], written: { army: true }, reason: {}, body: { army: true }, final: ['army'], chosen: 'army', scores: { army: 20 }, askNs: {}, steps: [['arrive', 'army']] } } });
    const R = makeRng(i);
    let y2 = false;
    for (let g = 0; g < 500 && !st.dead && st.age <= 18; g++) {
      const c = nextCard(st);
      if (c.kind === 'death') break;
      if (c.id === 'cadet:school:SB-16') y2 = true;
      if (y2 || st.trip || st.court) break;
      const open = c.choices?.length ? openChoices(c).filter((k) => !/ยื่นลาออก/.test(c.choices[k])) : [];   // ไม่ลาออก (วัดทางเรียนต่อ)
      if (open.length) choose(st, open[R.int(0, open.length - 1)]);
    }
    if (st.dead || st.trip || st.court || st.flags.cadet_medical_out || st.school === 'upper') continue;
    alive++;
    if (y2) reached++;
  }
  check('เฟส 3 ปี 2 เริ่มจริงหลังขึ้นปี (เดินผ่านลูปขึ้นปีของเกม)', alive > 0 && reached === alive, `${reached}/${alive}`);
}

// เฟส 3 ช่วง 5b (ผลตรวจในเกมจริง 2026-11-16): ออกจากโรงเรียนกลางทางแล้วต้องได้การ์ดหางาน — ธงสอบติดยังอยู่ แต่ไม่ล้างคำขอหางานของคนที่ออกแล้ว
// เดินลูปปีจริง: ลาออกตอน 18 · ลาออกตอน 16–17 แล้วเลือกหางานที่ด่านจบ ม.ปลาย · ออกเพราะบาดเจ็บ (ทำให้หอฝึกไม่ตายและไหล่หลุดต้องออกเสมอ)
{
  const base = loadContent();
  const medContent = { ...base, cadet: { ...base.cadet, numbers: { ...base.cadet.numbers, school: { ...base.cadet.numbers.school, p_20: 0, p_medical_out: 1 } } } };
  const run = (content, age, mode, i) => {
    const st = newLife(mixSeed(0x5c5b, i), content);
    Object.assign(st, { age, sex: 'ชาย', health: 95, cadetInfo: { tries: 1, order: ['army'] },
      cadet: { steps: [['p2']], cur: null, p2: { branches: ['army'], written: { army: true }, reason: {}, body: { army: true }, final: ['army'], chosen: 'army', scores: { army: 20 }, askNs: {}, steps: [['arrive', 'army']] } } });
    const R = makeRng(i);
    let out = false, job = false;
    for (let g = 0; g < 1500 && !st.dead && st.age <= age + 4; g++) {
      const c = nextCard(st);
      if (c.kind === 'death') break;
      if (c.id === 'first_job') { job = true; break; }
      let open = c.choices?.length ? openChoices(c) : [];
      if (!open.length) continue;
      const quit = c.choices.findIndex((x) => /ยื่นลาออก/.test(x)), rush = c.choices.findIndex((x) => /ขึ้นเลย ไม่รอเช็ก/.test(x)), work = c.choices.findIndex((x) => x === 'ออกไปหางานทำ');
      let k;
      if (mode === 'quit' && quit >= 0 && !out) { k = quit; out = true; }
      else if (mode === 'med' && rush >= 0) { k = rush; out = true; }
      else if (out && work >= 0 && open.includes(work)) k = work;
      // ทางบวชเรียน (pali · มาจาก main) พาไปอีกเส้นที่ไม่มีการ์ดหางานในช่วงที่ดู · เลี่ยงไว้ ถ้าเหลือแต่ทางบวชค่อยเลือก
      else { open = open.filter((x) => x !== quit); const lay = open.filter((x) => !/บวช/.test(c.choices[x])); if (lay.length) open = lay; k = open[R.int(0, open.length - 1)]; }
      choose(st, k);
    }
    return { out, job, skip: st.dead || !!st.trip || !!st.court || !out };
  };
  const tally = (content, age, mode) => {
    let n = 0, ok = 0;
    for (let i = 0; i < 12; i++) { const r = run(content, age, mode, i); if (r.skip) continue; n++; if (r.job) ok++; }
    return { n, ok };
  };
  const q18 = tally(base, 18, 'quit'), q16 = tally(base, 16, 'quit'), q17 = tally(base, 17, 'quit'), med = tally(medContent, 16, 'med');
  check('เฟส 3 ลาออกตอน 18 ได้การ์ดหางาน', q18.n > 0 && q18.ok === q18.n, `${q18.ok}/${q18.n}`);
  check('เฟส 3 ลาออกตอน 16–17 แล้วเลือกหางานได้การ์ดหางาน', q16.n + q17.n > 0 && q16.ok + q17.ok === q16.n + q17.n, `${q16.ok + q17.ok}/${q16.n + q17.n}`);
  check('เฟส 3 ออกเพราะบาดเจ็บแล้วได้การ์ดหางาน', med.n > 0 && med.ok === med.n, `${med.ok}/${med.n}`);
}

// เฟส 3 ช่วง 5b: ผู้เล่นชื่อเดียวกับเพื่อนในบท (ต้อม · แบงค์ · ดุ่ย) = เพื่อนคนนั้นใช้ชื่อสำรองจาก school.friendNames
// เล่นสองชีวิต seed เดียวกัน ต่างแค่ชื่อ: ข้อความของชีวิตชื่อเพื่อน = ข้อความของชีวิตชื่อปกติที่แทนเพื่อนด้วยชื่อสำรอง แล้วแทนชื่อผู้เล่น
{
  const content = loadContent();
  const parents = [{ sex: 'ชาย', alive: true }, { sex: 'หญิง', alive: true }];
  const home = newLife(1, content);   // อาชีพ/ภาคของบ้าน: ฉากที่ได้/เสียเงินคิดจากรายได้บ้าน
  const texts = (name, seed) => {
    const st = { seed, age: 16, birthYear: 2560 - 16, sex: 'ชาย', region: 'กลาง', flags: {}, parents, parentFlags: {}, content, queue: [], due: [], scheduled: [], done: {}, fired: {},
      occupation: home.occupation, ses: home.ses, incomeMult: 1, workFrom: null,
      cls: 'ชนชั้นกลาง', name, health: 95, healthNatural: 95, knowledge: 80, happiness: 50, relations: 50, network: 50, money: 0, log: [], ledger: newLedger(), cadetInfo: { tries: 1, order: ['army'] },
      cadet: { steps: [['p2']], cur: null, p2: { branches: ['army'], written: { army: true }, reason: {}, body: { army: true }, final: ['army'], chosen: 'army', scores: { army: 20 }, askNs: {}, steps: [['arrive', 'army']] } } };
    const R = makeRng(seed), out = [];
    for (let g = 0; g < 400 && !st.dead; g++) {
      const c = cadetCard(st);
      if (!c) { if (st.cadet?.waitAge > st.age) { st.age++; continue; } break; }
      out.push([c.title, c.text, ...(c.choices ?? [])].join('\n'));
      if (c.kind === 'result') continue;
      const open = c.choices.map((_, k) => k).filter((k) => !c.locked[k] && !/ยื่นลาออก/.test(c.choices[k]));
      chooseCadet(st, open[R.int(0, open.length - 1)] ?? 0);
    }
    return out.join('\n');
  };
  const fn = content.cadet.school.friendNames ?? {};
  const bad = [];
  for (const [friend, f] of Object.entries(fn)) for (const same of [].concat(f.same ?? friend)) {
    for (let i = 0; i < 6; i++) {
      const seed = mixSeed(0x5c5c, i);
      const want = texts('ฆฆฆ', seed).replaceAll(friend, f.alt).replaceAll('ฆฆฆ', same), got = texts(same, seed);   // ฆฆฆ = ชื่อที่ไม่มีในบทแน่ ๆ
      if (want !== got) { bad.push(`${same}#${i}`); break; }
    }
  }
  check('เฟส 3 ชื่อผู้เล่นชนชื่อเพื่อน = เพื่อนใช้ชื่อสำรอง', Object.keys(fn).length > 0 && bad.length === 0, bad.join(' ') || `${Object.keys(fn).length} ชื่อ`);
}

// ใบ 449: ปีสอบซ้ำดึงการ์ดเข้าคิวโดยไม่จดว่าออกแล้ว — ใบเดียวกันออกสองครั้งในปีเดียว ได้ทั้งคิวก่อนนัด และนัดก่อนคิว
{
  const content = loadContent();
  const RE = /^cadet_(slack|friends_call|chores|pt\d|train)/;
  const pool = content.events.filter((e) => RE.test(e.id)).map((e) => e.id);
  const reprep = () => ({ steps: [['reprepCards']], cur: null, retake: [], afterQueue: true });
  const make = (seed, flag) => {
    const st = newLife(seed, content);
    Object.assign(st, { age: 17, sex: 'ชาย', school: 'upper', edu: 'upper', advance: false, queue: [], due: [], scheduled: pool.map((event) => ({ event, age: 17 })) });
    Object.assign(st.flags, { cadet_dream: true, [flag]: true });
    return st;
  };
  // เล่นจนจบอายุนี้ หรือจนได้การ์ดครบ stop ใบ
  const play = (st, stop = Infinity) => {
    const age = st.age, shown = [];
    for (let g = 0; g < 80 && st.age === age && !st.dead && shown.length < stop; g++) {
      const c = nextCard(st);
      if (st.age === age && c.kind === 'event' && RE.test(c.id)) shown.push(c.id);
      if (c.choices?.length) choose(st, Math.max(0, (c.locked ?? []).findIndex((x) => !x)));
    }
    return shown;
  };
  const dups = (ids) => ids.length - new Set(ids).size;
  const seen = { queueFirst: [0, 0], dueFirst: [0, 0], next: [0, 0], saved: [0, 0] };
  const add = (k, n, bad) => { seen[k][0] += n; seen[k][1] += bad; };
  for (const flag of ['cadet_prep_camp', 'cadet_prep_self']) for (let seed = 1; seed <= 6; seed++) {
    const a = make(seed, flag);
    a.cadet = reprep();
    const first = play(a);
    add('queueFirst', first.length, dups(first));
    // ปีสอบซ้ำครั้งถัดไป: ใบที่เคยออกต้องดึงกลับมาได้อีก และไม่ซ้ำในปีนั้น
    Object.assign(a, { age: 18, advance: false, queue: [], due: [], scheduled: [], cadet: reprep() });
    const later = play(a);
    add('next', later.filter((id) => first.includes(id)).length, dups(later));
    const b = make(seed, flag);
    const before = play(b, 1);
    b.cadet = reprep();
    const all = [...before, ...play(b)];
    add('dueFirst', before.length, dups(all));
    const c = make(seed, flag);
    c.cadet = reprep();
    const half = play(c, 1);
    const back = restore348(snapshot348({ st: c }, content), content).st;
    const whole = [...half, ...play(back)];
    add('saved', whole.length, dups(whole));
  }
  const ok = ([n, bad]) => n > 0 && bad === 0;
  check('ใบ 449 สอบซ้ำดึงการ์ดเข้าคิวก่อนนัดปีเดียวกัน: ออกครั้งเดียว', ok(seen.queueFirst), seen.queueFirst.join('/'));
  check('ใบ 449 การ์ดที่ออกจากนัดแล้ว สอบซ้ำปีเดียวกันไม่ดึงอีก', ok(seen.dueFirst), seen.dueFirst.join('/'));
  check('ใบ 449 ปีสอบซ้ำครั้งถัดไปยังดึงการ์ดเดิมกลับมาได้', ok(seen.next), seen.next.join('/'));
  check('ใบ 449 เซฟกลางปีสอบซ้ำ โหลดแล้วเล่นต่อได้ ไม่ซ้ำ', ok(seen.saved), seen.saved.join('/'));
}

// คนจบโรงเรียนเตรียมทหาร (เฟส 3) ต้องไม่เจอการ์ดบวชเรียนต่อ ม.ปลาย (pali_late_01) — เดิมขึ้น ~17% ของคนจบ แล้วเลือกบวชจะค้าง นตท. ไม่ได้ติดยศ (S3 g-64 เจอ · ฮับ g-f3 เคาะ 2026-11-26)
// เดินลูปปีจริงจากการ์ดรายงานตัวตอนอายุ 15 จนจบเฟส 3 (17) แล้วเล่นต่อถึงพ้นอายุของการ์ด (18)
{
  const content = loadContent();
  let grads = 0, saw = 0;
  for (let i = 0; i < 60; i++) {
    const st = newLife(mixSeed(0x9a1e, i), content);
    Object.assign(st, { age: 15, sex: 'ชาย', health: 95, cadetInfo: { tries: 1, order: ['army'] },
      cadet: { steps: [['p2']], cur: null, p2: { branches: ['army'], written: { army: true }, reason: {}, body: { army: true }, final: ['army'], chosen: 'army', scores: { army: 20 }, askNs: {}, steps: [['arrive', 'army']] } } });
    const R = makeRng(i);
    let grad = false, pali = false;
    for (let g = 0; g < 1500 && !st.dead && st.age <= 18; g++) {
      const c = nextCard(st);
      if (c.kind === 'death' || st.trip || st.court) break;
      if (c.id === 'pali_late_01') pali = true;
      if (!st.cadet && st.school === 'cadet') grad = true;
      const open = c.choices?.length ? openChoices(c).filter((k) => !/ยื่นลาออก|ขึ้นเลย ไม่รอเช็ก/.test(c.choices[k])) : [];
      if (open.length) choose(st, open[R.int(0, open.length - 1)]);
    }
    if (!grad) continue;
    grads++;
    if (pali) saw++;
  }
  check('เฟส 3 คนจบโรงเรียนเตรียมทหารไม่เจอการ์ดบวชเรียนต่อ ม.ปลาย', grads > 0 && saw === 0, `เจอ ${saw}/${grads}`);
}

// เฟส 3 เงินในฉากโรงเรียนมีผลจริง (ฮับเคาะ 2026-12-03): small = ได้เงิน · -small = เสียเงิน · ขนาด numbers.school.money_small
// SB-27b เก็บเบี้ยเลี้ยง (+) · SB-N2 ต่อราคารถจ่า ทางซื้อจริง (−) · SB-10 ออกเงินซื้อนาฬิกาให้เพื่อน (−) · ยังไม่ทำงาน เงินไม่ติดลบ (บ้านจ่ายส่วนเกิน)
// ธงเฟส 3 ล้างตอนจบ SB-25 และตอนออกกลางทาง ตามรายชื่อ school.endClearFlags · ธงที่เฟส 4 อ่าน ธงจ่าขม ประวัติบาดเจ็บ ยังอยู่
// ละครส่งรุ่น SB-23 ยังอ่านธงพวกนี้ จึงต้องล้างหลังการ์ดนี้ (ร่าง T12 ของ S3 · ฮับเคาะ 2026-12-03)
{
  const content = loadContent();
  const P2 = (b) => ({ steps: [['p2']], cur: null, p2: { branches: [b], written: { [b]: true }, reason: {}, body: { [b]: true }, final: [b], chosen: b, scores: { [b]: 20 }, askNs: {}, steps: [['arrive', b]] } });
  const PICK = { 'cadet:school:SB-27b': /เก็บไว้ใต้ล็อกเกอร์/, 'cadet:school:SB-N2': /ต่อราคา/, 'cadet:school:SB-10': /ออกเงินซื้อ/ };
  const clearList = content.cadet.school?.endClearFlags ?? [];
  const keep = ['cadet_egg', 'cadet_bunkmate', 'cadet_branch_friends', 'cadet_fair', 'cadet_harsh', 'cadet_silent', 'cadet_spoke', 'cadet_lost_friend', 'cadet_sweetheart', 'cadet_jaa_bike', 'cadet_saw_jaa', 'cadet_injured_stay'];
  const present = keep.filter((f) => f !== 'cadet_sweetheart');   // ธงแฟนถูกบทเลิกกันใน SB-22 ล้างเองได้ตามเรื่อง จึงไม่เช็กว่าอยู่
  const seen = { up: 0, upBad: 0, n2Down: 0, n2Bad: 0, n5Down: 0, n5Bad: 0 };
  let negative = 0, grads = 0, gradBad = 0, quits = 0, quitBad = 0, sb23 = 0, sb23late = 0;
  for (let i = 0; i < 80; i++) {
    const br = ['army', 'navy', 'airforce', 'police'][i % 4], quit = i % 2 === 1;
    const st = newLife(mixSeed(0x3e9, i), content);
    Object.assign(st, { age: 16, sex: 'ชาย', health: 95, cadetInfo: { tries: 1, order: [br] }, cadet: P2(br) });
    for (const f of [...clearList, ...keep]) st.flags[f] = true;   // ใส่ธงไว้ก่อน ดูว่าตัวไหนหาย ตัวไหนอยู่
    const R = makeRng(i);
    let state = 'in';
    for (let g = 0; g < 1500 && !st.dead && state === 'in'; g++) {
      const c = nextCard(st);
      if (c.kind === 'death' || st.trip || st.court) break;
      if (!st.cadet?.school && st.school !== 'cadet' && st.school !== 'police_cadet') { state = 'out'; break; }
      if (c.id === 'cadet:school:SB-25') state = 'grad';
      if (c.id === 'cadet:school:SB-23') { sb23++; if (!clearList.every((f) => st.flags[f])) sb23late++; }
      const all = c.choices?.length ? openChoices(c) : [];
      const quitK = all.find((k) => /ยื่นลาออก/.test(c.choices[k]));
      if (quit && quitK !== undefined) { choose(st, quitK); state = 'out'; break; }
      const forced = PICK[c.id] && all.find((k) => PICK[c.id].test(c.choices[k]));
      const open = all.filter((k) => !/ยื่นลาออก|ขึ้นเลย ไม่รอเช็ก/.test(c.choices[k]));
      const before = st.money;
      if (forced !== undefined && forced !== false) choose(st, forced);
      else if (open.length) choose(st, open[R.int(0, open.length - 1)]);
      const d = st.money - before;
      if (c.id === 'cadet:school:SB-27b') { seen.up++; if (!(d > 0)) seen.upBad++; }
      if (c.id === 'cadet:school:SB-N2') { if (d < 0) seen.n2Down++; if (d > 0) seen.n2Bad++; }
      if (c.id === 'cadet:school:SB-10') { if (d < 0) seen.n5Down++; if (d > 0 || (d === 0 && before > 0)) seen.n5Bad++; }
      if (st.money < 0) negative++;
    }
    if (state === 'grad') {
      for (let g = 0; g < 50 && st.cadet?.school; g++) { const c = nextCard(st); const o = c.choices?.length ? openChoices(c) : []; if (o.length) choose(st, o[0]); }
      grads++;
      if (clearList.some((f) => st.flags[f]) || present.some((f) => !st.flags[f])) gradBad++;
    } else if (state === 'out' && quit) {
      quits++;
      if (clearList.some((f) => st.flags[f]) || present.some((f) => !st.flags[f])) quitBad++;
    }
  }
  check('เฟส 3 เงินในฉากโรงเรียน: เก็บเบี้ยเลี้ยงได้เงิน · ต่อราคารถจ่า/ซื้อนาฬิกาให้เพื่อนเสียเงิน · เงินไม่ติดลบ',
    seen.up > 0 && !seen.upBad && seen.n2Down > 0 && !seen.n2Bad && seen.n5Down > 0 && !seen.n5Bad && negative === 0,
    `SB-27b ${seen.up - seen.upBad}/${seen.up} · SB-N2 ลด ${seen.n2Down} · SB-10 ลด ${seen.n5Down} · ติดลบ ${negative}`);
  check('เฟส 3 รายชื่อธงที่ล้างไม่ทับธงที่เฟส 4 อ่าน', clearList.length === 9 && keep.concat('cadet_naiphon').every((f) => !clearList.includes(f)), `${clearList.length} ตัว`);
  check('เฟส 3 ธงเฉพาะเฟส 3 ล้างตอนจบและตอนลาออก ธงที่เฟส 4 อ่านยังอยู่',
    grads > 0 && quits > 0 && !gradBad && !quitBad,
    `จบ ${grads - gradBad}/${grads} · ลาออก ${quits - quitBad}/${quits}`);
  check('เฟส 3 ละครส่งรุ่น SB-23 ยังอ่านธงได้ (ล้างหลังการ์ดนี้)', sb23 > 0 && sb23late === 0, `${sb23late}/${sb23}`);
}

// หมวดบาปทรยศ (isekai ใบ 09): ยังไม่มีตัวเลือกจริงติดป้าย (ใบหลายคู่ใช้) ⇒ ฉีดการ์ดโพรบ — ป้ายลงบัญชีหมวดทรยศ · หน้าเฉลยขึ้นชื่อหมวด
// อยู่ท้ายไฟล์เพราะ useIsekaiCards ต่อการ์ดเข้ากองกลางถาวร ข้ออื่นจะเห็นการ์ดโพรบ
{
  const I = await import('../src/engine/isekai.mjs');
  const M = await import('../src/engine/merit.mjs');
  const { catalogHtml } = await import('../src/site/spoilers.mjs');
  const content = loadContent();
  const shown = (html) => html.includes('บาป ทรยศ ระดับ 2');
  const before = shown(catalogHtml(content));
  const probe = { id: 'zz_betrayal_probe', regions: ['helvard'], ch: [2], title: 'โพรบ', text: 'โพรบ', choices: [{ t: 'หักหลังคนที่ไว้ใจ', text: 'ผลก', merit: [{ cat: 'betrayal', level: 2 }] }, { t: 'ข', text: 'ผลข' }] };
  I.useIsekaiCards([probe]);
  const led = M.newLedger();
  M.recordMerit(led, I.ISEKAI_MERIT[probe.id]?.[0], probe.id);
  const want = M.MERIT_WEIGHTS.betrayal * M.MERIT_LEVELS[2];
  check('ใบ 09 หมวดทรยศ: เป็นบาปหมวดเกม (เบากว่าบาปตามคติระดับ 1) · ไม่นับในบาปตามคติ', M.SIN_CATS.includes('betrayal') && M.GAME_CATS.includes('betrayal') && M.ISEKAI_CATS.includes('betrayal') && M.meritName('betrayal') === 'ทรยศ' && M.meritId('ทรยศ') === 'betrayal' && M.SIN_CATS.filter((c) => !M.FLAG_CATS.includes(c) && !M.ISEKAI_CATS.includes(c)).length === 10);
  check('ใบ 09 หมวดทรยศ: ตัวเลือกติดป้ายลงบัญชีหมวดนี้ (ฉีดการ์ด)', led.byCat.betrayal === want && led.sin === want, JSON.stringify(led.byCat));
  check('ใบ 09 หมวดทรยศ: หน้าเฉลยขึ้น "บาป ทรยศ ระดับ 2" หลังฉีดการ์ด ก่อนฉีดไม่มี', !before && shown(catalogHtml(content)), `${before}`);
}

// ผีบรรพบุรุษ (ใบ 18): แถวชาติไทยล่าสุดในผัง ข้ามชาติต่างโลก/แถวไม่มีชื่อ · ไม่มีแถวไทย = เงื่อนไขไม่ผ่าน · ช่องแทนค่าอ่านจากแถวนั้น
{
  const E = await import('../src/engine/index.mjs');
  const st = newLife(mixSeed(1, 1801), loadContent());
  const want = { ancestor: true };
  const seen = [];
  const got = (lineage) => {
    st.lineage = lineage;
    return [E.whenOk(st, want), E.ancestorOf(st)?.name ?? '-'];
  };
  seen.push(got([]), got([{ isekai: true, name: 'ไรนา', world: 'x' }]), got([{ name: 'ก้อย', sex: 'หญิง', province: 'น่าน', age: 71 }, { name: 'ต้น', sex: 'ชาย', province: 'กรุงเทพมหานคร', age: 40 }, { name: null, sex: 'ชาย', age: 9 }, { isekai: true, name: 'ไรนา', world: 'x' }]));
  check('ผีบรรพบุรุษ: ผังว่าง/มีแต่ต่างโลก = ไม่ออก · เลือกแถวไทยล่าสุดที่มีชื่อ', seen.map((r) => r.join(':')).join() === 'false:-,false:-,true:ต้น', seen.map((r) => r.join(':')).join());
  const text = E.fill('{บรรพบุรุษ}|{ชื่อบรรพบุรุษ}|{จังหวัดบรรพบุรุษ}|{อายุตายบรรพบุรุษ}', st);
  st.lineage = [{ name: 'ก้อย', sex: 'หญิง', province: 'น่าน', age: 71 }];
  const old = E.fill('{บรรพบุรุษ}|{จังหวัดบรรพบุรุษ}', st);
  check('ผีบรรพบุรุษ: ช่องแทนค่า = เพศ/ชื่อ/จังหวัด/อายุตายของแถว', text === 'ผู้ชาย|ต้น|กรุงเทพมหานคร|40' && old === 'หญิงชรา|จ.น่าน', `${text} · ${old}`);
}

// ใบ 08 ตัวเร่ง/ชะลอการปลด: ความเร็วต่อปีคิดถูกบนตัวอย่างมือ · ปิดตัวเร่ง/ไม่มีค่า = 1 เป๊ะ · ปีเศษส่วนทำให้โหนด 5 ปีปลดเร็วขึ้นจริง
{
  const cfg = { age_end: 75, age_end_mul: 0.6, teacher: 1.25, learn: 1.15, class_step: 0.02, class_mid: 4.5 };
  const only = (o) => Object.assign(treePaceCtl, { teacher: false, cls: false, learn: false, age: false }, o);
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  try {
    only({ age: true });
    check('ใบ 08 ยิ่งแก่ยิ่งช้า: อายุ 0 = 1 · 75 = 0.6 · เกิน 75 คงที่', near(treePace({}, cfg, 0), 1) && near(treePace({}, cfg, 75), 0.6) && near(treePace({}, cfg, 120), 0.6) && treePace({}, cfg, 40) < treePace({}, cfg, 20), `${treePace({}, cfg, 0)} · ${treePace({}, cfg, 75)}`);
    only({ teacher: true, learn: true });
    check('ใบ 08 ครูธง ×1.25 · ใฝ่รู้ ×1.15 · ไม่มี = 1', near(treePace({ flags: { tree_teacher: true } }, cfg, 5), 1.25) && near(treePace({ nature: 'learn' }, cfg, 5), 1.15) && treePace({ flags: {}, nature: 'duty' }, cfg, 5) === 1);
    only({ cls: true });
    check('ใบ 08 ฐานะตอนเกิด: กลาง 4.5 = 1 · สูงกว่าเร็วกว่า · ไม่มีฐานะ = 1', near(treePace({ standing: [{ cls: 9 }] }, cfg, 5), 1.09) && near(treePace({ standing: [{ cls: 0 }] }, cfg, 5), 0.91) && treePace({}, cfg, 5) === 1);
    only({});
    check('ตัวควบคุม ใบ 08: ปิดทุกตัวเร่ง หรือไม่ส่งค่า = 1 เป๊ะ', treePace({ flags: { tree_teacher: true }, nature: 'learn', standing: [{ cls: 9 }] }, cfg, 60) === 1 && treePace({}, null, 60) === 1);
    only({ teacher: true });
    const defs = { a: { years: 5, cards: 0, cat: [], stages: ['เด็ก'] } };
    const ticks = (pace, flags) => {
      const h = { flags };
      treeInvest(h, defs, 'a', 'เด็ก');
      let n = 0;
      for (; n < 20; ) { n++; if (treeYearEnd(h, defs, 'เด็ก', 5 + n, pace)?.unlocked) break; }
      return n;
    };
    const ticks3 = (flags) => {
      const d3 = { a: { years: 3, cards: 0, cat: [], stages: ['เด็ก'] }, b: { years: 3, cards: 0, cat: [], stages: ['เด็ก'] } };
      const h = { flags };
      treeInvest(h, d3, 'a', 'เด็ก');
      const out = [];
      for (let y = 1; y <= 12 && out.length < 2; y++) {
        const r = treeYearEnd(h, d3, 'เด็ก', y, cfg);
        if (r?.unlocked) out.push(y);
      }
      return out;
    };
    check('ใบ 08 เศษทบ: 2 โหนด 3 ปี มีครู ×1.25 ปลดปีที่ 3 และ 5 (ไม่มีครู 3 และ 6)', JSON.stringify(ticks3({ tree_teacher: true })) === '[3,5]' && JSON.stringify(ticks3({})) === '[3,6]', `${JSON.stringify(ticks3({ tree_teacher: true }))} · ${JSON.stringify(ticks3({}))}`);
    check('ใบ 08 โหนด 5 ปี: มีครู ×1.25 ปลดที่ปีที่ 4 · ไม่มีครูปีที่ 5', (() => { const a = ticks(cfg, { tree_teacher: true }), b = ticks(cfg, {}); return a === 4 && b === 5; })());
  } finally {
    Object.assign(treePaceCtl, { teacher: true, cls: true, learn: true, age: true });
  }
}

// ใบ 237 สถานะอยู่นอกบ้าน: ใบ fixture ในกองจริง · บอทเลือกตัวแรก ยกเว้นการ์ดโทรมาบอกที่กดปุ่มกลับบ้าน (ตัวท้าย) เมื่อ back = true
// ตัวควบคุม: ไม่เข้าสถานะ ⇒ ใบติดป้ายต้องออกอายุเดิม และสถานะไม่เกิด
{
  const base = loadContent();
  const ch = (extra = {}) => ({ text: 'ตัวเลือก', merit: [{ cat: 'neutral' }], ...extra });
  const card = (id, at_age, extra = {}, first = {}) => ({ id, type: 'A', category: 'family', stage: 'หนุ่มสาว', years: [2400, 2700], age: at_age, text: 'ข้อความ', choices: [ch(first), ch(), ch(), ch()], ...extra });
  const run = (enter, back) => {
    const events = [
      card('t237_enter', 20, {}, enter ? { effects: { away_enter: 'abroad' } } : {}),
      card('t237_block', 22, { away_block: ['abroad'] }),
      card('t237_call', 24, { away_call: { text: 'สายจากบ้าน' } }),
    ];
    // ตัดสายที่เข้าสถานะจริงออก ใบ fixture จะได้เป็นทางเข้าเดียว
    const content = { ...base, events: [...base.events.filter((e) => !e.id.startsWith('abroad_') && !e.id.startsWith('pali_')), ...events] };
    const pick = (c) => (c.kind === 'event' && c.id === 't237_call' && back && c.choices.length === 5 ? 4 : openChoices(c)[0]);
    const r = { block: [], call: [], lives: 0, awayAfterCall: [], paid: 0, moneyBack: 0 };
    for (let i = 0; i < 400 && r.lives < 40; i++) {
      let reached = false, before = null, after = null;
      playLife(mixSeed(0x237, i), content, pick, (c, st) => {
        if (before !== null && after === null && c.kind === 'event') { after = st.money; r.awayAfterCall.push(!!st.outside); if (back) r.moneyBack += before - after; }
        if (c.kind !== 'event') return;
        if (c.id === 't237_block') r.block.push(c.age);
        if (c.id === 't237_call') { reached = true; before = st.money; r.call.push({ text: c.text, n: c.choices.length, age: c.age }); }
      });
      if (reached) r.lives++;
    }
    return r;
  };
  const stay = run(true, false), back = run(true, true), none = run(false, false);
  const callOk = (r) => r.lives > 0 && r.call.every((c) => c.text === 'สายจากบ้าน' && c.n === 5);
  check('ใบ 237 นอกบ้าน: ใบติดป้ายไม่ออกอายุเดิม และไม่ออกตลอดช่วงที่ยังไม่กลับ', stay.lives > 0 && stay.block.length === 0, `lives ${stay.lives} ออก ${stay.block.length}`);
  check('ใบ 237 โทรมาบอก: ใช้คำแทนและมีปุ่มกลับบ้านต่อท้าย', callOk(stay), `lives ${stay.lives}`);
  check('ใบ 237 กดกลับบ้าน: จบสถานะ', back.lives > 0 && back.awayAfterCall.length > 0 && back.awayAfterCall.every((a) => !a), `n ${back.awayAfterCall.length}`);
  check('ใบ 237 ใบที่เลื่อนออกปีแรกหลังกลับ (อายุ 25)', back.block.length > 0 && back.block.every((a) => a === 25), `อายุ ${[...new Set(back.block)]}`);
  check('ใบ 237 ตัวควบคุม: ไม่เข้าสถานะ ใบติดป้ายออกอายุเดิม 22 การ์ดโทรไม่แปลงร่าง', none.block.length > 0 && none.block.every((a) => a === 22) && none.call.every((c) => c.n === 4 && c.text === 'ข้อความ'), `อายุ ${[...new Set(none.block)]}`);
}

// ระดับใช้จ่าย (B29 · ใบ 52): ตัวคูณมีผลแค่เงินเก็บที่เข้ากระเป๋า — ราคาการ์ด income_x (ได้ · จ่าย · ค่าใช้จ่าย) ต้องเท่ากันทุกระดับ
// บอทที่ประกาศนโยบายเลือกต่างกันจริง · บอทที่ไม่ประกาศไม่เคยแตะแถว (ตัวควบคุม: ไม่งั้นด่าน lifehash 0 ไม่ได้พิสูจน์อะไร)
{
  const content = loadContent();
  const st = newLife(mixSeed(52, 1), content);
  st.age = 30;
  const price = () => [{ unit: 'income_x', amount: 2 }, { unit: 'income_x', amount: -1 }].flatMap((m) => [moneyValue(st, m), moneyValue(st, m, true)]);
  const prices = ['frugal', 'normal', 'luxury'].map((id) => ((st.spendLevel = id), JSON.stringify(price())));
  check('ใบ 52 ราคาการ์ด income_x เท่ากันทุกระดับใช้จ่าย', prices.every((p) => p === prices[0]) && JSON.parse(prices[0]).some((v) => v !== 0), prices[0]);
  const levels = (bot) => Array.from({ length: 40 }, (_, i) => playLife(mixSeed(52, i), content, bot).state.spendLevel);
  const rich = levels(withSpend(BOTS.สายเงิน, SPEND_WAY.สายเงิน));
  const care = levels(withSpend(BOTS.สายสุขภาพ, SPEND_WAY.สายสุขภาพ));
  check('ใบ 52 บอทสายเงินกับสายสุขภาพเลือกระดับต่างกัน', rich.includes('frugal') && care.includes('luxury') && !rich.includes('luxury') && !care.includes('frugal'), `เงิน ${rich.filter(Boolean).length}/40 · สุขภาพ ${care.filter(Boolean).length}/40`);
  // ใบ 57: ชีวิตที่นิสัยวัยเด็กไม่ผลักถึงเกณฑ์ไม่ถูกตั้งระดับ · ที่ถูกตั้งต้องเป็นนิสัยที่ตารางผลัก
  const lived = Array.from({ length: 40 }, (_, i) => playLife(mixSeed(52, i), content, BOTS.สายเงิน).state);
  const pushed = Object.keys(content.spending.habit.nature);
  check('ใบ 52 ตัวควบคุม: บอทที่ไม่ประกาศนโยบายไม่แตะแถว ระดับมาจากนิสัยวัยเด็กเท่านั้น', lived.every((st) => st.spendLevel === undefined || (st.spendLevel !== 'normal' && pushed.includes(st.nature))));
  let threw = false;
  try {
    chooseSpend(newLife(mixSeed(52, 2), content), 'frugal');
  } catch {
    threw = true;
  }
  check('ใบ 52 เลือกระดับนอกการ์ดทบทวนเงินไม่ได้', threw);
}
// นิสัยใช้เงินจากวัยเด็ก (ใบ 57): ฐานะบ้าน + ทิศของนิสัยเด่น ไม่ดึงเลขสุ่ม · ล็อกที่นิสัยวัยเด็ก · ขยับได้ทีละขั้น
{
  const content = loadContent();
  const habit = (cls, pts, seed = 57) => {
    const st = newLife(mixSeed(seed, 1), content);
    st.cls = cls;
    st.age = content.nature.nature_age;
    if (pts) st.naturePts = pts;
    stepYear(st);
    return st;
  };
  check('ใบ 57 บ้านมั่งคั่ง + ทุ่มเทเล่น (ใจกล้า) → มือเติบ', habit('มั่งคั่ง', { bold: 3 }).spendLevel === 'luxury');
  check('ใบ 57 บ้านยากจน + ทุ่มเทงานบ้าน (ขยัน) → ประหยัด', habit('ยากจน', { duty: 3 }).spendLevel === 'frugal');
  check('ใบ 57 ตัวควบคุม: ฐานะอย่างเดียว/นิสัยอย่างเดียวไม่ถึงเกณฑ์ = ไม่ตั้งระดับ', [habit('มั่งคั่ง', { learn: 3 }), habit('ชนชั้นกลาง', { bold: 3 }), habit('มั่งคั่ง', null)].every((st) => !('spendLevel' in st)));
  check('ใบ 57 บ้านรวย + นิสัยขยัน หักล้างกัน = ปกติ (ไม่ตั้งระดับ)', !('spendLevel' in habit('มั่งคั่ง', { duty: 3 })));
  const card = (st) => st.due.find((d) => d.tag === 'nature')?.text ?? '';
  check('ใบ 57 การ์ดผลนิสัยบอกนิสัยใช้เงินเป็นคำ ไม่มีเลข', card(habit('มั่งคั่ง', { bold: 3 })).includes(content.spending.habit.text.luxury) && !/\d/.test(card(habit('มั่งคั่ง', { bold: 3 }))));
  const at = (level) => {
    const st = newLife(mixSeed(57, 2), content);
    if (level) st.spendLevel = level;
    st.pending = { alloc: [] };
    return st;
  };
  const stepOk = (st, id) => { try { chooseSpend(st, id); return true; } catch { return false; } };
  check('ใบ 57 จากมือเติบข้ามไปประหยัดไม่ได้ ต้องผ่านปกติ', !stepOk(at('luxury'), 'frugal') && stepOk(at('luxury'), 'normal') && stepOk(at('luxury'), 'luxury'));
  check('ใบ 57 จากปกติเลือกได้ทั้งสามระดับ (เซฟเก่า/ไม่มีนิสัย = ปกติ)', ['frugal', 'normal', 'luxury'].every((id) => stepOk(at(null), id)));
}
// ค่าครองชีพตามขนาดบ้าน (ใบ 58): คิดเฉพาะหัวที่เกินบ้านขนาดฐาน · คู่ที่อยู่ด้วยกันช่วยหารได้ไม่เกินต้นทุน · จ่ายไม่ไหวโดนความสุข/สุขภาพ
{
  const content = loadContent();
  const house = (kids, spouse = null, age = 35) => {
    const st = newLife(mixSeed(58, 1), content);
    st.age = age;
    st.workFrom = 20;
    for (let i = 0; i < kids; i++) addMember(st, 'child', { age: 5 });
    if (spouse) addMember(st, 'spouse', { age: 33 });
    if (spouse === 'apart') st.kin.find((m) => m.role === 'spouse').status = 'apart';
    return st;
  };
  check('ใบ 58 บ้านขนาดฐาน (ตัวเรา + คู่ + ลูก 1) ต้นทุน 0 = เงินเก็บเท่า main', householdCost(house(1, 'together')) === 0 && householdCost(house(2)) === 0 && householdCost(house(0)) === 0);
  check('ใบ 58 ลูกเกินฐานต้นทุน > 0 และเพิ่มตามจำนวนลูก', householdCost(house(3)) > householdCost(house(2)) && householdCost(house(3, 'apart')) > 0);
  check('ใบ 58 ลูกนับไม่เกิน child_cap (ลูก 3 กับ 6 ต้นทุนเท่ากัน)', householdCost(house(3)) === householdCost(house(6)));
  const noHelp = house(3, 'together');
  noHelp.kin.find((m) => m.role === 'spouse').born -= 35;
  const help = house(3, 'together');
  check('ใบ 58 คู่ที่อยู่ด้วยกันวัยทำงานช่วยหาร: ต้นทุนต่ำกว่าคู่ที่พ้นวัยทำงาน ไม่ติดลบ', householdCost(help) < householdCost(noHelp) && householdCost(help) >= 0);
  check('ใบ 58 ลูกที่โตเกิน child_until ไม่นับ', householdCost((() => { const s = house(3); for (const m of s.kin.filter((k) => k.role === 'child')) m.born -= 30; return s; })()) === 0);
  const old = house(3);
  delete old.kin;
  check('ใบ 58 เซฟเก่าไม่มีข้อมูลครอบครัว = ต้นทุน 0', householdCost(old) === 0);
  const brk = house(3);
  brk.money = 0;
  const before = brk.money;
  stepYear(brk);
  check('ใบ 58 ลูกเกินฐานเงินเก็บของปีลดลงเทียบบ้านฐาน', brk.money - before < (() => { const b = house(1, 'together'); b.money = 0; const x = b.money; stepYear(b); return b.money - x; })());
  // ต้นทุนเกินเงินเก็บ (ลูก 3 เลี้ยงเดี่ยว: 2 หัวเกิน × 3% = 6% ของรายได้ < เงินเก็บ 10% ⇒ ไม่ตก) → บีบ per_head ให้ตกเพื่อวัดผลความสุข/สุขภาพ
  {
    const tight = newLife(mixSeed(58, 3), { ...content, spending: { ...content.spending, household: { ...content.spending.household, per_head: 0.9 } } });
    tight.age = 35; tight.workFrom = 20;
    for (let i = 0; i < 3; i++) addMember(tight, 'child', { age: 5 });
    const h = tight.happiness, hp = tight.health;
    for (let i = 0; i < 3; i++) stepYear(tight);
    check('ใบ 58 จ่ายไม่ไหวติดกัน: ความสุขลด · สุขภาพลดเมื่อครบทุก 3 ปี', tight.happiness < h && tight.hhShort >= 3 && tight.health < hp);
  }
  check('ใบ 58 ไม่ใช้ตัวเลขสุ่ม: คำนวณซ้ำได้ค่าเดิม', householdCost(house(3)) === householdCost(house(3)));
}
// สถานะบนตัวคู่ (ใบ 89 B114 ข้อ 145 164): แยกทาง = ยังมีคู่ · หย่า = ไม่นับในงานศพ/จดหมาย/สูญเสีย · คู่ปัจจุบันตามสถานะ · เซฟเก่าไม่มีช่อง = อยู่ด้วยกัน
{
  const content = loadContent();
  const weddings = ['young_wedding_poor_01', 'young_wedding_01', 'young_wedding_rich_01'].map((id) => content.events.find((e) => e.id === id));
  const fresh = () => {
    const st = aloneLife(7, content);
    st.age = 30;
    applyFamily(st, { sets_flags: ['married'], family: [{ add: 'spouse' }] });
    return st;
  };
  // การ์ดขอแต่งงานต้องมีแฟนคบ ≥1 ปี (ใบ 174) · แถวแฟนยืมจากชีวิตสำรองที่เพิ่งคบตอนอายุ 24
  const lover = (() => { const p = newLife(7, content); p.age = 24; applyFamily(p, { family: [{ add: 'partner' }] }); return p.kin.find((m) => m.role === 'partner'); })();
  const wedOk = (st) => weddings.some((w) => whenOk({ ...st, kin: [...st.kin, lover] }, w.when));
  const a = fresh();
  const was = wedOk({ ...a, age: 25 });
  applyFamily(a, { family: [{ separate: 'spouse' }] });
  const sp = a.kin.find((m) => m.role === 'spouse');
  check('ใบ 89 แยกทาง: สถานะ apart · ออกจากบ้านแต่ธง married ไม่หาย', sp.status === 'apart' && sp.left === true && a.flags.married === true && spouseOf(a) === sp);
  check('ใบ 89 แยกทาง: การ์ดขอแต่งงานไม่ขึ้น (ธง married ยังอยู่) · ก่อนแยกก็ไม่ขึ้นเพราะมีคู่', wedOk({ ...a, age: 25 }) === false && was === false);
  applyFamily(a, { sets_flags: ['married'] });
  check('ใบ 89 แยกทาง: แต่งซ้ำไม่เพิ่มคู่คนที่สอง', a.kin.filter((m) => m.role === 'spouse').length === 1);
  const b = fresh();
  b.age = 25;
  applyFamily(b, { family: [{ divorce: 'spouse' }] });
  const sb = b.kin.find((m) => m.role === 'spouse');
  check('ใบ 89 หย่า: สถานะ divorced · ธง married หาย · ธง divorced ติด · ไม่มีคู่ปัจจุบัน', sb.status === 'divorced' && !b.flags.married && b.flags.divorced === true && spouseOf(b) === null);
  check('ใบ 89 หย่า: การ์ดขอแต่งงานขึ้นได้อีกหลังพ้นปีที่หย่า (ใบ 96)', wedOk({ ...b, age: 25 }) === false && wedOk({ ...b, age: 26 }) === true);
  const after = (st, m) => { m.born = st.birthYear - 112; for (let y = 0; y < 6 && m.alive; y++) ageKin(st, st.birthYear + st.age + y); return m.alive; };
  const stillB = after(b, sb);
  check('ใบ 89 หย่าแล้วตาย: ไม่ลงบันทึกสูญเสียคู่ · ไม่เข้าช่วงไว้ทุกข์ (when.loss)', !stillB && !(b.kinLoss ?? []).some((l) => l.role === 'spouse') && !lossOk(b, { roles: ['spouse'], within: 3 }), `alive ${stillB}`);
  const c = fresh();
  applyFamily(c, { family: [{ separate: 'spouse' }] });
  const sc = c.kin.find((m) => m.role === 'spouse');
  const stillC = after(c, sc);
  check('ใบ 89 แยกทางแล้วตาย: ลงสูญเสียคู่ (ยังเป็นคู่ตามกฎหมาย)', !stillC && (c.kinLoss ?? []).some((l) => l.role === 'spouse'), `alive ${stillC}`);
  const d = fresh();
  d.kin.find((m) => m.role === 'spouse').bond = 90;
  check('ใบ 89 งานศพ/จดหมาย: คู่ที่ยังอยู่นับ', !!funeralWho(d, 0)?.text?.includes('คู่ชีวิต') && letterTo(d)?.role === 'spouse');
  applyFamily(d, { family: [{ divorce: 'spouse' }] });
  check('ใบ 89 งานศพ/จดหมาย: คู่ที่หย่าไม่นับ', funeralWho(d, 0) === null && letterTo(d) === null);
  const e = fresh();
  const old = e.kin.find((m) => m.role === 'spouse');
  applyFamily(e, { family: [{ divorce: 'spouse' }] });
  applyFamily(e, { sets_flags: ['married'], family: [{ add: 'partner' }] });
  const rows2 = e.kin.filter((m) => m.role === 'spouse');
  check('ใบ 89 หย่าแล้วแต่งใหม่: คู่ปัจจุบัน = คนใหม่ ไม่ใช่คู่ที่หย่าไป (หยิบเป็นพ่อ/แม่ทายาท)', rows2.length === 2 && spouseOf(e) === rows2[1] && spouseOf(e) !== old);
  const g = fresh();
  applyFamily(g, { family: [{ leave: 'spouse' }] });
  check('ใบ 89 ตัวควบคุม: op leave เดิม (ไม่ใช่แยกทาง) ธง married หาย → การ์ดขอแต่งงานขึ้นได้ · ต่างจากแยกทาง', !g.flags.married && wedOk({ ...g, age: 25 }) === true);
  const f = fresh();
  delete f.kin.find((m) => m.role === 'spouse').status;
  check('ใบ 89 เซฟเก่าไม่มีช่อง status = อยู่ด้วยกัน', spouseStatus(f.kin.find((m) => m.role === 'spouse')) === 'together' && spouseOf(f) === f.kin.find((m) => m.role === 'spouse'));
}

// บทแฟน (ใบ 90 B114 ข้อ 146 165): แฟนเป็นคนมีชื่อในบ้าน · แต่งกับแฟน = คนเดิมเป็นคู่ · เลิกได้สองฝ่าย ชื่อยังอ้างได้ · เลิกแล้วตายไม่ลงสูญเสีย
{
  const content = loadContent();
  const fresh = () => {
    const st = aloneLife(7, content);
    st.age = 22;
    applyFamily(st, { family: [{ add: 'partner' }] });
    return st;
  };
  const a = fresh();
  const pa = a.kin.find((m) => m.role === 'partner');
  const panel = familyOf(a).find((m) => m.role === 'partner');
  check('ใบ 90 แฟนเป็นคนมีชื่อในบ้าน: familyOk · แผงครอบครัวเห็นพร้อมชื่อ · เพศแบบคู่ · ไม่ตั้งธง married', familyOk(a, { role: 'partner', alive: true }) && panel?.name === pa.name && !!pa.name && pa.sex === a.kin[0].sex && !a.flags.married);
  check('ใบ 90 แฟน: ปีเกิดใกล้ผู้เล่น (ไม่ใช่ปีนี้)', Math.abs(pa.born - a.birthYear) <= 12 && pa.born !== a.birthYear + a.age);
  applyFamily(a, { sets_flags: ['married'] });
  const sa = a.kin.filter((m) => m.role === 'spouse');
  check('ใบ 90 แต่งแล้ว (ธง married): แฟนคนเดิมเป็นคู่ id/ชื่อเดิม · ไม่เพิ่มคนที่สอง · ไม่เหลือแฟน', sa.length === 1 && sa[0].id === pa.id && sa[0].name === pa.name && a.kin.every((m) => m.role !== 'partner') && a.flags.married === true && sa[0].since === 22);
  const b = fresh();
  const pb = b.kin[0];
  applyFamily(b, { family: [{ marry: 'partner' }] });
  check('ใบ 90 op marry: แฟนคนเดิมเป็นคู่ · ธง married ตามสมาชิก', b.kin.length === 1 && b.kin[0].role === 'spouse' && b.kin[0].id === pb.id && b.flags.married === true);
  const c = fresh();
  const pc = c.kin[0];
  applyFamily(c, { family: [{ breakup: 'partner', by: 'them' }] });
  check('ใบ 90 เลิก (เขาบอกเลิก): ออกจากบ้าน · ไม่นับเป็นแฟนอยู่ · ชื่อแฟนเก่ายังอ้างได้ · ไม่ใช่คู่', pc.status === 'ex' && pc.endedBy === 'them' && !familyOk(c, { role: 'partner', alive: true }) && exPartnerOf(c)?.name === pc.name && !c.flags.married);
  const d = fresh();
  applyFamily(d, { family: [{ breakup: 'partner' }] });
  check('ใบ 90 เลิก (เราบอกเลิก = ค่าตั้งต้น)', d.kin[0].endedBy === 'us' && d.kin[0].status === 'ex');
  const old = (st, m) => { m.born = st.birthYear - 112; for (let y = 0; y < 6 && m.alive; y++) ageKin(st, st.birthYear + st.age + y); return m.alive; };
  const stillC = old(c, pc);
  check('ใบ 90 แฟนเก่าตาย: ไม่ลงบันทึกสูญเสีย', !stillC && (c.kinLoss ?? []).length === 0, `alive ${stillC}`);
  const e = fresh();
  const stillE = old(e, e.kin[0]);
  check('ใบ 90 แฟนที่ยังคบอยู่ตาย: ลงสูญเสียบท แฟน + ข้อความเรียกแฟน', !stillE && e.kinLoss.some((l) => l.role === 'partner') && lossText(e.kinLoss.at(-1)).startsWith('แฟน'), `alive ${stillE}`);
  const f = fresh();
  applyFamily(f, { family: [{ breakup: 'partner' }] });
  applyFamily(f, { sets_flags: ['married'], family: [{ add: 'partner' }] });
  check('ใบ 90 เลิกแล้วแต่งใหม่: คู่เป็นคนใหม่ (id ไม่ใช่แฟนเก่า) · แฟนเก่ายังเป็นแฟนเก่า', f.kin.filter((m) => m.role === 'spouse').length === 1 && f.kin.find((m) => m.role === 'spouse').id !== f.kin[0].id && f.kin[0].status === 'ex');
  const g = aloneLife(7, content);
  g.age = 30;
  applyFamily(g, { sets_flags: ['married'], family: [{ add: 'spouse' }] });
  applyFamily(g, { family: [{ add: 'partner' }] });
  // แฟนเข้ากลางชีวิตไม่ขยับลำดับสุ่ม/ชื่อของคนที่มาทีหลัง (172 K3): กับ/ไม่มีแฟน คนถัดไปและทอยของ kinRng ต้องเท่ากัน · ตัวควบคุม: คู่ (ใช้สายเดียวกัน) ต้องขยับ
  const track = (role) => {
    const st = aloneLife(7, content);
    st.age = 22;
    if (role) applyFamily(st, { family: [{ add: role }] });
    applyFamily(st, { family: [{ add: 'child' }, { add: 'child' }] });
    const kids = st.kin.filter((m) => m.role === 'child').map((m) => [m.id, m.name, m.sex, m.born].join('|'));
    for (let y = 0; y < 12; y++) ageKin(st, st.birthYear + 23 + y);
    return { kids, next: st.kinRng.next(), alive: st.kin.filter((m) => m.role === 'child').map((m) => m.alive).join() };
  };
  const base = track(null), withP = track('partner'), withS = track('spouse');
  check('ใบ 90 แฟนไม่แตะ kinSeq/kinRng: ลูกที่ตามมา (id ชื่อ เพศ ปีเกิด) + ผลตายราย 12 ปี + เลขสุ่มถัดไป เท่าชีวิตที่ไม่มีแฟน', JSON.stringify(withP) === JSON.stringify(base), JSON.stringify([base, withP]));
  check('ใบ 90 ตัวควบคุม: เพิ่มคู่ (ใช้สายสุ่มเดิม) แล้วลูกที่ตามมา/เลขสุ่มต่าง · สคริปต์วัดจับความต่างได้', JSON.stringify(withS) !== JSON.stringify(base));
  const h = aloneLife(7, content);
  h.age = 24;
  applyFamily(h, { family: [{ add: 'peer' }] });
  const peer = h.kin.find((m) => m.role === 'peer');
  const was = [peer.id, peer.name, peer.born, peer.sex].join('|');
  const moved = becomePartner(h, peer);
  check('ใบ 90 becomePartner: คนนอกบ้าน (peer) ย้ายเข้าเป็นแฟน id/ชื่อ/ปีเกิด/เพศเดิม · เริ่มนับปีคบ · แต่งต่อเป็นคู่ได้', moved === peer && peer.role === 'partner' && [peer.id, peer.name, peer.born, peer.sex].join('|') === was && peer.since === 24 && (applyFamily(h, { sets_flags: ['married'] }), h.kin.find((m) => m.id === peer.id).role === 'spouse'));
  check('ใบ 90 becomePartner: คู่/แฟนอยู่แล้ว = ไม่ทำอะไร (null)', becomePartner(h, peer) === null && becomePartner(h, null) === null);
  check('ใบ 90 ชีวิตไม่มีแฟน: แต่งตามเดิม (ธง married เพิ่มคู่ ไม่ผ่านทางแปลงบท)', g.kin.filter((m) => m.role === 'spouse').length === 1 && g.kin.some((m) => m.role === 'partner'));
  const bare = newLife(7, content);
  bare.age = 30;
  bare.flags.married = true;
  bare.flagAge.married = 30;
  applyFamily(bare, {});
  check('ใบ 174 ธง married ที่ไม่เคยมีคู่: ถอดทั้งธงและอายุที่ได้ธง', !bare.flags.married && bare.flagAge.married === undefined);
  check('ใบ 174 ตัวควบคุม: หย่าแล้ว (มีแถวคู่) ถอดธงแต่ยังจำอายุที่แต่ง', (applyFamily(g, { family: [{ divorce: 'spouse' }] }), !g.flags.married && g.flagAge.married === 30));
}
// สินสอดตามเพศที่ใช้พูด (ใบ 174 C5 · Q4 ก): หญิงข้ามเพศเกิดชาย sex=ชาย แต่ speech=หญิง ⇒ ได้ตัวเลือกรับสินสอดแทนกู้จ่าย
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const card = content.events.find((e) => e.id === 'young_wedding_01');
  const shown = (st, id) => { const c = card.choices.find((x) => x.id === id); return !E.choiceHidden(st, c); };
  const man = newLife(7, content);
  const trans = newLife(7, content);
  trans.sex = 'ชาย';
  trans.identity = 'หญิงข้ามเพศ';
  const woman = newLife(8, content);
  woman.sex = 'หญิง';
  check('ใบ 174 speech: speechSex หญิงข้ามเพศ = หญิง ทั้งที่ sex = ชาย', E.speechSex(trans) === 'หญิง' && trans.sex === 'ชาย');
  check('ใบ 174 speech: when.speech ตรงตาม speechSex ไม่ใช่ sex', E.whenOk(trans, { speech: ['หญิง'] }) && E.whenOk(woman, { speech: ['หญิง'] }) && !E.whenOk(man, { speech: ['หญิง'] }) && E.whenOk(man, { speech: ['ชาย'] }) && !E.whenOk(trans, { speech: ['ชาย'] }));
  check('ใบ 174 speech: ผู้ชายปกติเห็นกู้จ่ายสินสอด ไม่เห็นรับสินสอด', shown(man, 'borrow_dowry') && !shown(man, 'receive_dowry'));
  check('ใบ 174 speech: หญิง/หญิงข้ามเพศเห็นรับสินสอด ไม่เห็นกู้จ่าย', [woman, trans].every((s) => !shown(s, 'borrow_dowry') && shown(s, 'receive_dowry')));
  check('ใบ 174 speech: ตัวเลือกใหม่ต่อท้ายลิสต์ (เลขลำดับเดิมไม่ขยับ)', card.choices.map((c) => c.id).join().startsWith('big_wedding,quiet_wedding,borrow_dowry,wait,refuse,big_wedding_rite,receive_dowry,elope_her,elope_him,wed_khwan_isan,wed_khwan_north,wed_nikah,wed_church'));

  // หม้ายที่มีแฟนอยู่แล้ว: การ์ดแม่ remarry_love_* ต้องไม่ขึ้น (ไม่งั้น add partner ทำแฟนซ้อน 2 คน การ์ดแต่งปิด)
  const widow = (withPartner, age = 40) => {
    const st = newLife(11, content);
    st.age = age; st.flags = {};
    applyFamily(st, { family: [{ add: 'spouse' }] });
    const sp = st.kin.find((m) => m.role === 'spouse');
    sp.alive = false; sp.diedAge = st.age - 4; delete st.flags.married;
    (st.kinLoss ??= []).push({ role: 'spouse', year: st.birthYear + st.age - 4, id: sp.id });
    if (withPartner) { applyFamily(st, { family: [{ add: 'partner' }] }); for (const m of st.kin) if (m.role === 'partner') m.since = st.age - 2; }
    return st;
  };
  const mom = (id) => content.events.find((e) => e.id === id).when;
  const MOM = ['remarry_love_work_01', 'remarry_love_mid_01', 'remarry_love_old_01'];
  check('ใบ 174 หม้ายมีแฟนแล้ว: การ์ดแม่สายหม้ายไม่ขึ้น (แฟนไม่ซ้อน)', MOM.every((id, i) => !E.whenOk(widow(true, [40, 50, 65][i]), mom(id))));
  check('ใบ 174 ตัวควบคุม: หม้ายไม่มีแฟน การ์ดแม่ทั้ง 3 ใบขึ้นตามเดิม', MOM.every((id, i) => E.whenOk(widow(false, [40, 50, 65][i]), mom(id))));
  check('ใบ 174 หม้ายที่แฟนตายไปแล้ว: การ์ดแม่ทั้ง 3 ใบยังขึ้น (กั้นเฉพาะแฟนที่ยังอยู่)', MOM.every((id, i) => { const st = widow(true, [40, 50, 65][i]); st.kin.find((m) => m.role === 'partner').alive = false; return E.whenOk(st, mom(id)); }));
}

// ใบ 369: การ์ดที่กรองอายุ/เพศลูกแล้วเรียกชื่อ ต้องได้ชื่อลูกคนที่ตรง ไม่ใช่คนที่สุ่มได้
{
  const content = loadContent();
  const ev = content.events.find((e) => e.id === 'school_parade_costume_01');
  const seen = [];
  for (let seed = 1; seed <= 12; seed++) {
    const st = newLife(seed, { ...content, events: [ev] });
    st.age = 40;
    applyFamily(st, { family: [{ add: 'child' }, { add: 'child' }] });
    const kids = st.kin.filter((m) => m.role === 'child');
    kids[0].born -= 20;
    kids[1].born -= 10;
    st.scheduled.push({ event: ev.id, age: 40 });
    let card;
    for (let g = 0; g < 30 && card?.id !== ev.id; g++) {
      card = nextCard(st);
      if (card.id !== ev.id && card.choices?.length) choose(st, openChoices(card)[0]);
    }
    seen.push(card?.id === ev.id && st.kinFocus.child === kids[1].id && card.text.includes(kids[1].name));
  }
  check('ใบ 369 การ์ดลูกอายุ 8–15: เรียกชื่อลูกคนที่อายุตรง ทุก seed (ถอด focusChildFit ตัวนี้ต้องตก)', seen.every(Boolean), `${seen.filter(Boolean).length}/${seen.length}`);
}

// ใบ 379: การ์ดทางเรียนต้องเรียกลูกคนที่ถึงวัย และทางเรียนต้องลงที่คนนั้น · สลับลำดับพี่น้องกันตัวเลือก "คนแรก" ผ่านเอง
{
  const content = loadContent();
  for (const [id, pick, step, age] of [['kidpath_primary_01', 'near', 'p1', 11], ['kidpath_lower_01', 'general', 'p2', 15]]) {
    const ev = content.events.find((e) => e.id === id);
    const seen = [];
    for (let seed = 1; seed <= 16; seed++) {
      const st = newLife(seed, { ...content, events: [ev] });
      st.age = 40;
      applyFamily(st, { family: [{ add: 'child' }, { add: 'child' }] });
      const kids = st.kin.filter((m) => m.role === 'child');
      const target = kids[seed % 2];
      const other = kids[1 - (seed % 2)];
      target.born -= age;
      other.born -= 5;
      st.scheduled.push({ event: ev.id, age: 40 });
      let card;
      for (let g = 0; g < 30 && card?.id !== ev.id; g++) {
        card = nextCard(st);
        if (card.id !== ev.id && card.choices?.length) choose(st, openChoices(card)[0]);
      }
      const named = card?.id === ev.id && card.text.includes(target.name);
      if (named) choose(st, openChoices(card).find((i) => ev.choices[i].id === pick));
      seen.push(named && target.path?.[step] === pick && other.path === undefined);
    }
    check(`ใบ 379 ${id}: ลูกสองคนต่างวัย เรียกชื่อและลงทางเรียนที่คนถึงวัย ทุก seed`, seen.every(Boolean), `${seen.filter(Boolean).length}/${seen.length}`);
  }
}

// ใบ 404: ธง has_kids อย่างเดียวไม่พอ ต้องมีลูกที่ยังอยู่และอยู่วัยมหาลัย ไม่งั้นการ์ดเรียกชื่อลูกผิดวัย
{
  const content = loadContent();
  const ev = content.events.find((e) => e.id === 'mid_kid_uni_01');
  // ages = อายุลูกตามลำดับเกิดในลิสต์ · dead = ลำดับคนที่ตายแล้ว
  const run = (seed, ages, dead = []) => {
    const st = newLife(seed, { ...content, events: [ev] });
    st.age = 45;
    applyFamily(st, { family: ages.map(() => ({ add: 'child' })) });
    st.flags.has_kids = true;
    const kids = st.kin.filter((m) => m.role === 'child');
    kids.forEach((k, i) => { k.born -= ages[i]; });
    for (const i of dead) { kids[i].alive = false; kids[i].diedAge = ages[i]; }
    st.scheduled.push({ event: ev.id, age: 45 });
    let card;
    for (let g = 0; g < 30 && card?.id !== ev.id && st.age === 45; g++) {
      card = nextCard(st);
      if (card.id !== ev.id && card.choices?.length) choose(st, openChoices(card)[0]);
    }
    return { st, kids, card: card?.id === ev.id ? card : null };
  };
  const seen = [];
  for (let seed = 1; seed <= 16; seed++) {
    const at = seed % 2;
    const { st, kids, card } = run(seed, at ? [5, 19] : [19, 5]);
    const target = kids[at], other = kids[1 - at];
    const named = !!card && card.text.includes(target.name);
    if (named) choose(st, openChoices(card).find((i) => ev.choices[i].id === 'pay_full'));
    seen.push(named && target.path?.p3 === 'uni' && other.path === undefined);
  }
  check('ใบ 404 ลูกสองคนต่างวัย: เรียกชื่อและลง p3 ที่คนอายุ 17–22 ทุก seed', seen.every(Boolean), `${seen.filter(Boolean).length}/${seen.length}`);
  check('ใบ 404 ขอบอายุ: 17 และ 22 การ์ดออก · 16 และ 23 ไม่ออก', !!run(1, [17]).card && !!run(1, [22]).card && !run(1, [16]).card && !run(1, [23]).card);
  check('ใบ 404 ไม่มีลูกวัยมหาลัย (5 กับ 30): การ์ดไม่ออก', !run(1, [5, 30]).card);
  check('ใบ 404 ลูกวัยมหาลัยตายแล้ว เหลือคนวัย 5: การ์ดไม่ออก', !run(1, [19, 5], [0]).card);
}

// ใบ 385: การ์ดเล่าผลทางเรียนตอนลูกโต ต้องออกเพราะทางของลูกคนนั้น และเรียกชื่อคนนั้น
{
  const content = loadContent();
  // ล็อกเลขทุกใบ × ทุกตัวเลือกตามร่างที่เจ้าของรับ (decisions 601) · m = เงินหน่วย income_x
  const R = (relations) => ({ relations });
  const m = (amount) => ({ money: { unit: 'income_x', amount } });
  const CARDS = {
    kid_grown_far_01: [{ p1: 'far' }, { p1: 'near' }, { visit: { ...R(2), ...m(-0.1) }, come_home: { ...R(-1), happiness: 1 }, send_fare: { ...m(-0.2), ...R(1) }, next_year: R(-1) }],
    kid_grown_help_01: [{ p1: 'help' }, { p1: 'near' }, { worth: R(2), sorry: { happiness: 1, ...R(1) }, treat: { ...m(-0.1), happiness: 1 }, change_topic: R(-1) }],
    kid_grown_voc_01: [{ p2: 'voc' }, { p2: 'general' }, { pay_rent: { ...m(-0.3), ...R(2) }, advise: { ...R(1), knowledge: 1 }, refer: { network: 1 }, why_stop: R(-2) }],
    kid_grown_work_01: [{ p2: 'work' }, { p3: 'work' }, { support: { ...m(-0.3), ...R(2) }, save_first: R(-1), same_here: { happiness: 1, ...R(1) }, silent: { ...R(-1), happiness: -1 } }],
    kid_grown_uni_01: [{ p3: 'uni' }, { p3: 'work' }, { self: { knowledge: 1, ...R(1) }, old_debt: { ...m(0.5), ...R(-1) }, temple: { happiness: 1, ...R(1) }, proud: { happiness: 1 } }],
    kid_grown_nouni_01: [{ p3: 'work' }, { p2: 'work' }, { lend: R(2), night_class: { knowledge: 1, ...R(-1) }, share: { ...m(0.3), ...R(-2) }, tired: { ...R(1), happiness: 1 } }],
  };
  // kids = [{age, path?, dead?}] ตามลำดับเกิดในลิสต์ · me = อายุผู้เล่น
  const run = (ev, seed, kids, me = 50) => {
    const st = newLife(seed, { ...content, events: [ev] });
    st.age = me;
    applyFamily(st, { family: kids.map(() => ({ add: 'child' })) });
    const ms = st.kin.filter((k) => k.role === 'child');
    kids.forEach((k, i) => {
      ms[i].born -= k.age;
      if (k.path) ms[i].path = { ...k.path };
      if (k.dead) { ms[i].alive = false; ms[i].diedAge = k.age; }
    });
    st.scheduled.push({ event: ev.id, age: me });
    let card;
    for (let g = 0; g < 30 && card?.id !== ev.id && st.age === me; g++) {
      card = nextCard(st);
      if (card.id !== ev.id && card.choices?.length) choose(st, openChoices(card)[0]);
    }
    return { st, ms, card: card?.id === ev.id ? card : null };
  };
  const flat = (o) => JSON.stringify(Object.entries(o ?? {}).sort(([a], [b]) => a.localeCompare(b)));
  for (const [id, [path, other, choices]] of Object.entries(CARDS)) {
    const ev = content.events.find((e) => e.id === id);
    const off = Object.entries(choices).filter(([cid, fx]) => { const c = ev.choices.find((x) => x.id === cid); return !c || c.outcomes || c.family || flat(c.effects) !== flat(fx); });
    check(`ใบ 385 ${id}: 4 ตัวเลือกเลขตรงตามร่าง · น้ำหนัก 8`, ev.choices.length === 4 && ev.weight === 8 && !off.length, off.map(([c]) => c).join(' '));
    const on = (kid, me) => !!run(ev, 1, [{ age: 26, path, ...kid }], me).card;
    check(`ใบ 385 ${id}: ลูกที่เลือกทางนี้ออก · ไม่มี path หรือทางอื่นไม่ออก`, on() && !on({ path: undefined }) && !on({ path: other }));
    check(`ใบ 385 ${id}: ลูก 23 และ 30 ออก · 22 กับ 31 ไม่ออก · ลูกตายไม่ออก`, on({ age: 23 }) && on({ age: 30 }) && !on({ age: 22 }) && !on({ age: 31 }) && !on({ dead: true }));
    check(`ใบ 385 ${id}: ผู้เล่น 46 และ 59 ออก · 45 กับ 60 ไม่ออก`, on({}, 46) && on({}, 59) && !on({}, 45) && !on({}, 60));
    const seen = [];
    for (let seed = 1; seed <= 16; seed++) {
      const at = seed % 2, a = { age: 26, path }, b = { age: 26, path: other };
      const { st, ms, card } = run(ev, seed, at ? [b, a] : [a, b]);
      seen.push(!!card && st.kinFocus.child === ms[at].id && card.text.includes(ms[at].name));
    }
    check(`ใบ 385 ${id}: ลูกสองคนวัยเดียวกันคนละทาง เรียกชื่อคนที่เลือกทางนี้ ทุก seed`, seen.every(Boolean), `${seen.filter(Boolean).length}/${seen.length}`);
  }
  const two = (path) => { const { st } = run(content.events.find((e) => e.id === 'kid_grown_far_01'), 1, [{ age: 26, path }]); return familyOk(st, { role: 'child', path: { p1: 'far', p3: 'uni' } }); };
  check('ใบ 385 path สองขั้น: ต้องตรงทุกขั้นในลูกคนเดียว', two({ p1: 'far', p3: 'uni' }) && !two({ p1: 'far' }) && !two({ p1: 'far', p3: 'work' }));
  // ใบ 501: ลูกที่ไปเรียนต่อแล้ว (p3 uni|hvoc) ไม่ถามเรื่องกลับไปเรียน · ยังไม่มี p3 = ยังถาม
  const work = content.events.find((e) => e.id === 'kid_grown_work_01');
  const bare = { ...work, when: { ...work.when, family: work.when.family.map(({ path_not, ...f }) => f) } };
  const asks = (ev, p3) => !!run(ev, 1, [{ age: 26, path: { p2: 'work', ...(p3 && { p3 }) } }]).card;
  check('ใบ 501 ลูก p3 uni กับ hvoc: ไม่ออก', !asks(work, 'uni') && !asks(work, 'hvoc'));
  check('ใบ 501 ลูกไม่มี p3 หรือ p3 work: ออก', asks(work) && asks(work, 'work'));
  check('ใบ 501 ตัวควบคุม: ถอด path_not ออก ลูก p3 uni กับ hvoc ออกได้', asks(bare, 'uni') && asks(bare, 'hvoc'));
  const named = [];
  for (let seed = 1; seed <= 16; seed++) {
    const at = seed % 2, a = { age: 26, path: { p2: 'work' } }, b = { age: 26, path: { p2: 'work', p3: 'uni' } };
    const { st, ms, card } = run(work, seed, at ? [b, a] : [a, b]);
    named.push(!!card && st.kinFocus.child === ms[at].id && card.text.includes(ms[at].name));
  }
  check('ใบ 501 ลูกสองคน คนหนึ่งเรียนต่อแล้ว: เรียกชื่อคนที่ยังไม่เรียน ทุก seed', named.every(Boolean), `${named.filter(Boolean).length}/${named.length}`);
}

// คนจีบ (ใบ 172 ข้อ 289 305 · K2 บทแยก · K3 สายสุ่มแยก): คนมีชื่อนอกบ้านแบบเพื่อนรุ่น · ไม่ทอยตาย ไม่นับงานศพ/คำฝาก · ไม่ขยับลำดับสุ่ม/ชื่อของญาติ
{
  const content = loadContent();
  const withCourters = (n) => {
    const st = aloneLife(7, content);
    st.age = 19;
    applyFamily(st, { family: Array.from({ length: n }, () => ({ add: 'courter' })) });
    return st;
  };
  const a = withCourters(1);
  const c = a.kin[0];
  check('ใบ 172 คนจีบ: บทแยก courter · id นับแยก (OWN_ID_BASE+) · มีชื่อ/เพศ/ปีเกิดใกล้เรา · ไม่ตั้งธง married', c.role === 'courter' && c.id >= 10000 && !!c.name && !!c.sex && Math.abs(c.born - a.birthYear) <= 6 && !(a.flags ?? []).includes?.('married'));
  const row = familyOf(a).find((m) => m.role === 'courter');
  check('ใบ 172 คนจีบ: familyOk เห็น (role courter) · familyOf ส่งแถวคนจีบพร้อม stage เป็น met และไม่ส่ง bond', familyOk(a, { role: 'courter' }) && row?.stage === 'met' && row.id === c.id && row.name === c.name && !('bond' in row) && !('bondLevel' in row));
  const gone = withCourters(1);
  gone.kin[0].left = true;
  gone.kin[0].status = 'dropped';
  check('ใบ 172 คนจีบที่หลุดแล้ว (left/dropped) ไม่อยู่ใน familyOf', !familyOf(gone).some((m) => m.role === 'courter'));
  const dated = withCourters(1);
  becomePartner(dated, dated.kin[0]);
  dated.age += 3;
  const prow = familyOf(dated).find((m) => m.role === 'partner');
  check('ใบ 172 แฟนที่ยังคบ: familyOf ส่ง together = อายุเรา − since · ไม่มี stage', prow?.together === 3 && !('stage' in prow), String(prow?.together));
  const sinceSave = dated.kin[0].since;
  delete dated.kin[0].since;
  check('ใบ 172 แฟนไม่มี since (เซฟเก่า): ไม่ส่งช่อง together', !('together' in familyOf(dated).find((m) => m.role === 'partner')));
  dated.kin[0].since = sinceSave;
  dated.kin[0].status = 'ex';
  check('ใบ 172 แฟนเก่า (status ex): ไม่ส่ง together', !('together' in familyOf(dated).find((m) => m.role === 'partner')));
  const old = withCourters(1);
  old.kin[0].due = 999; // คงเป็นคนจีบตลอด (ไม่ให้นัดเลื่อนเป็นแฟนกลางทาง)
  for (let y = 0; y < 70; y++) ageKin(old, old.birthYear + 20 + y);
  check('ใบ 172 คนจีบไม่ทอยตายตลอด 70 ปี · ไม่ลงบันทึกสูญเสีย · ไม่นับงานศพ/คำฝาก', old.kin[0].alive && (old.kinLoss ?? []).length === 0 && !Object.keys(funeralWho(old, 10)?.came ?? funeralWho(old, 10) ?? {}).some((k) => k === 'courter') && letterTo(old) === null);
  // จีบพร้อมกัน 2 คน: คนละคน (id/ชื่อ) · การ์ดเรียกได้ทั้งสอง (เลือกเป้าจาก seed ไม่ใช่ kinRng) · ตัวควบคุม: เป้าสลับตามปี = เลือกจริง ไม่ติดคนเดียว
  const two = withCourters(2);
  check('ใบ 172 จีบ 2 คนพร้อมกัน: คนละ id คนละชื่อ · familyOk count 2', two.kin[0].id !== two.kin[1].id && two.kin[0].name !== two.kin[1].name && familyOk(two, { role: 'courter', count: [2, 2] }));
  const picked = new Set();
  for (let age = 19; age < 45; age++) { two.age = age; pickFocus(two); picked.add(two.kinFocus.courter); }
  check('ใบ 172 เป้าการ์ดจีบ: เลือกได้ทั้งสองคนตามปี · ตัวควบคุม (ถ้าเลือกคนเดียวตลอดตัวนี้ต้องตก)', picked.size === 2);
  // K3: มี/ไม่มีคนจีบ ญาติที่ตามมา (id ชื่อ เพศ ปีเกิด) + ผลตายราย 12 ปี + เลขสุ่มถัดไปของ kinRng ต้องเท่ากัน · ตัวควบคุม: เพิ่มคู่แทน (ใช้สายเดิม) ต้องต่าง
  const track = (role, n = 1) => {
    const st = aloneLife(7, content);
    st.age = 22;
    if (role) applyFamily(st, { family: Array.from({ length: n }, () => ({ add: role })) });
    pickFocus(st);
    applyFamily(st, { family: [{ add: 'child' }, { add: 'child' }] });
    const kids = st.kin.filter((m) => m.role === 'child').map((m) => [m.id, m.name, m.sex, m.born].join('|'));
    for (let y = 0; y < 12; y++) ageKin(st, st.birthYear + 23 + y);
    return { kids, next: st.kinRng.next(), alive: st.kin.filter((m) => m.role === 'child').map((m) => m.alive).join() };
  };
  const base = track(null), one = track('courter'), twoT = track('courter', 2), spouseT = track('spouse');
  check('ใบ 172 คนจีบไม่แตะ kinSeq/kinRng/kinCauseRng: ลูกที่ตามมา + ผลตาย 12 ปี + เลขสุ่มถัดไป เท่าชีวิตที่ไม่มีคนจีบ (1 คน และ 2 คน)', JSON.stringify(one) === JSON.stringify(base) && JSON.stringify(twoT) === JSON.stringify(base));
  check('ใบ 172 ตัวควบคุม: เพิ่มคู่ (สายสุ่มเดิม) แทนคนจีบ ลูก/เลขสุ่มต่าง · สคริปต์วัดจับความต่างได้', JSON.stringify(spouseT) !== JSON.stringify(base));
  // ขั้น 2: เจอ → จีบ → แฟน เดินด้วยนัดล่วงหน้า (ชีวิตบังคับ: เจอคน A อายุ 19 → ปีถัดไปจีบ → ต่อมาเป็นแฟน เข้าแผงครอบครัว)
  const sched = aloneLife(7, content);
  sched.age = 19;
  applyFamily(sched, { family: [{ add: 'courter' }] });
  const sc = sched.kin[0];
  const trail = [`${sc.role}/${sc.stage}`];
  for (let age = 20; age <= 26; age++) { sched.age = age; ageKin(sched, sched.birthYear + age + 1); trail.push(`${sc.role}/${sc.stage ?? '-'}`); }
  check('ใบ 172 ขั้น 2: เจอ(met) → จีบ(courting) → แฟน(partner) ตามนัดภายใน 7 ปี · เข้าแผงครอบครัวเมื่อเป็นแฟน · id/ชื่อเดิม', trail[0] === 'courter/met' && trail.includes('courter/courting') && sc.role === 'partner' && sc.stage === undefined && sc.due === undefined && familyOf(sched).some((m) => m.id === sc.id) && trail.indexOf('courter/courting') < trail.indexOf('partner/-'));
  check('ใบ 172 ขั้น 2: นัดครบกำหนดไม่เร็วกว่า 1 ปีต่อขั้น (ตัวควบคุมถอดนัด: เป็นแฟนทันทีปีเดียว ต้องตก)', trail.slice(0, 2).join() === 'courter/met,courter/met' || trail[1] !== 'partner/-');
  const clone = (seed) => { const x = aloneLife(seed, content); x.age = 19; applyFamily(x, { family: [{ add: 'courter' }] }); return x.kin[0].due; };
  check('ใบ 172 ขั้น 2: ปีนัดสุ่มจาก seed+id ซ้ำได้ (seed เดียวกันนัดเท่ากัน) ไม่ดึง kinRng', clone(7) === clone(7) && sched.kinRng.next() === (() => { const x = aloneLife(7, content); x.age = 19; applyFamily(x, { family: [{ add: 'courter' }] }); for (let age = 20; age <= 26; age++) { x.age = age; ageKin(x, x.birthYear + age + 1); } return x.kinRng.next(); })());
  // ขั้น 3: เกณฑ์อายุ (แฟน ≥18 ทั้งสองฝ่าย) · จีบซ้อน ≤2 · เลือกคนเดียวเป็นแฟน อีกคนหลุด
  const ageAtMeet = (age) => { const x = aloneLife(7, content); x.age = age; applyFamily(x, { family: [{ add: 'courter' }] }); return x; };
  const youngLife = ageAtMeet(15);
  const yc = youngLife.kin[0];
  for (let age = 16; age <= 24; age++) { youngLife.age = age; ageKin(youngLife, youngLife.birthYear + age + 1); if (yc.role === 'partner') { check('ใบ 172 เกณฑ์: ผู้เล่นเป็นแฟนไม่ก่อน 18 และคนจีบอายุ ≥18 ตอนเป็นแฟน', age >= 18 && youngLife.birthYear + age - yc.born >= 18); break; } }
  check('ใบ 172 เกณฑ์: ผู้เล่น 15 เจอคนจีบ ไม่เป็นแฟนก่อน 18 · ถึง 24 เป็นแฟนแล้ว', yc.role === 'partner' && yc.since >= 18);
  const gap = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((sd) => { const x = aloneLife(sd, content); x.age = 18; applyFamily(x, { family: [{ add: 'courter' }] }); return x.birthYear + 18 - x.kin[0].born; });
  check('ใบ 172 เกณฑ์: คนจีบทุก seed อายุ ≥18 ตอนเจอ (ผู้เล่น 18 · ช่วงห่าง ±5 ถูกดึงขึ้น)', gap.every((v) => v >= 18) , gap.join());
  const three = withCourters(3);
  check('ใบ 172 จีบซ้อน ≤2: คนที่ 3 ไม่เข้า', three.kin.length === 2);
  const pick = withCourters(2);
  const [p1, p2] = pick.kin;
  becomePartner(pick, p2);
  check('ใบ 172 เลือกคนเดียวเป็นแฟน: อีกคนหลุด (ไม่อยู่ในรายชื่อคนจีบ) · คนที่เลือกเข้าแผง', p2.role === 'partner' && p1.left === true && !familyOk(pick, { role: 'courter' }) && familyOf(pick).some((m) => m.id === p2.id) && !familyOf(pick).some((m) => m.id === p1.id));
  // การ์ดหาคู่/จีบ/เจอคนใหม่ (food_night_market_01 · love_last_train_01 · love_old_photo_date_01) ต้องปิดเมื่อมีแฟน — เปิดเมื่อไม่มีทั้งคู่และแฟน · ตัวควบคุม: การ์ดที่ไม่ใช่หาคู่ (love_bouquet_elder_01) ไม่ถูกปิดด้วยแฟน
  const famOf = (id) => content.events.find((e) => e.id === id).when.family;
  const famPass = (st, id) => famOf(id).every((f) => familyOk(st, f));
  const COURT_IDS = ['food_night_market_01', 'love_last_train_01', 'love_old_photo_date_01'];
  const sgl = aloneLife(7, content); sgl.age = 30;
  const dtd = aloneLife(7, content); dtd.age = 30;
  applyFamily(dtd, { family: [{ add: 'courter' }] });
  becomePartner(dtd, dtd.kin[0]);
  check('ใบ 172 โสดในการ์ดหาคู่: ไม่มีคู่/แฟน = ผ่าน familyOk · มีแฟน = ไม่ผ่าน (3 ใบ) · ใบที่ไม่ใช่หาคู่ผ่านแม้มีแฟน', COURT_IDS.every((id) => famPass(sgl, id) && !famPass(dtd, id)) && famPass(dtd, 'love_bouquet_elder_01'));
  // K4 (เจ้าของเคาะ 11-23): คู่ต้องอายุ ≥20 ตอนแต่ง · ปีเกิดสุ่มเดิมแล้วย้าย ไม่ดึง kinRng เพิ่ม
  const spAges = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20].map((sd) => { const x = aloneLife(sd, content); x.age = 22; const r0 = JSON.stringify(x.kinRng); applyFamily(x, { family: [{ add: 'spouse' }] }); const m = x.kin.find((k) => k.role === 'spouse'); return { age: x.birthYear + 22 - m.born, rngMoved: JSON.stringify(x.kinRng) !== r0 }; });
  check('ใบ 172 K4: คู่ที่เข้าบ้านตอนผู้เล่น 22 อายุ ≥20 ทุก seed · ดึง kinRng เท่าเดิม (ครั้งเดียวต่อคู่)', spAges.every((v) => v.age >= 20) && new Set(spAges.map((v) => v.rngMoved)).size === 1, spAges.map((v) => v.age).join());
  const yp = aloneLife(7, content); yp.age = 19;
  applyFamily(yp, { family: [{ add: 'courter' }] });
  yp.kin[0].born = yp.birthYear + yp.age - 18; // 18 ปี
  becomePartner(yp, yp.kin[0]);
  yp.age = 21;
  applyFamily(yp, { family: [{ marry: 'partner' }] });
  const pm = yp.kin.find((k) => k.role === 'spouse' || k.role === 'partner');
  check('ใบ 172 K4: แฟนอายุ 18 ตอนแต่งผู้เล่น 21 ปีเกิดถูกย้ายให้ ≥20', pm.role === 'spouse' && yp.birthYear + 21 - pm.born >= 20);
  // familyOk stage/years
  const fk = aloneLife(7, content); fk.age = 19;
  applyFamily(fk, { family: [{ add: 'courter' }] });
  const fkOk = (f) => familyOk(fk, { role: 'courter', ...f });
  const stageNow = fk.kin[0].stage;
  check('ใบ 172 familyOk: stage met ผ่าน · courting ตก · รายการผ่าน · years [0,0] ผ่าน [1,5] ตก', stageNow === 'met' && fkOk({ stage: 'met' }) && !fkOk({ stage: 'courting' }) && fkOk({ stage: ['met', 'courting'] }) && fkOk({ years: [0, 0] }) && !fkOk({ years: [1, 5] }));
  fk.age = 23; fk.kin[0].stage = undefined; becomePartner(fk, fk.kin[0]); fk.age = 27;
  check('ใบ 172 familyOk: แฟนคบมา 4 ปี years [3,5] ผ่าน [5,9] ตก · แฟนไม่มี stage ตกเมื่อใส่ stage', familyOk(fk, { role: 'partner', years: [3, 5] }) && !familyOk(fk, { role: 'partner', years: [5, 9] }) && !familyOk(fk, { role: 'partner', stage: 'met' }));
  const moved = becomePartner(a, c);
  check('ใบ 172 คนจีบ → แฟน (becomePartner): id/ชื่อ/เพศ/ปีเกิดเดิม · เริ่มนับปีคบ · ไม่ใช่คนจีบอีก', moved === c && c.role === 'partner' && c.id >= 10000 && c.since === a.age && !familyOk(a, { role: 'courter' }) && familyOf(a).some((m) => m.id === c.id));
}

// แกนใบ 173: ชื่อคนจีบในข้อความ · คนจีบหลุดจากการ์ด · มีแฟน/คู่แล้วคนจีบไม่กลายเป็นแฟนซ้อน
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const life = () => { const st = aloneLife(7, content); st.age = 22; pickFocus(st); return st; };
  const courters = (st) => st.kin.filter((m) => m.role === 'courter' && m.alive && !m.left);
  const a = life();
  applyFamily(a, { family: [{ add: 'courter' }] });
  const [first] = courters(a);
  pickFocus(a);
  applyFamily(a, { family: [{ add: 'courter' }] });
  const second = courters(a)[1];
  check('ใบ 173 {ชื่อคนจีบ} = คนที่เพิ่งเจอ · {ชื่อคนจีบอีกคน} = อีกคน · ไม่มีคนจีบ = คำกลาง', E.fill('{ชื่อคนจีบ}|{ชื่อคนจีบอีกคน}', a) === `${second.name}|${first.name}` && E.fill('{ชื่อคนจีบ}', life()) === 'คนที่คุยอยู่', E.fill('{ชื่อคนจีบ}|{ชื่อคนจีบอีกคน}', a));
  const rng = JSON.stringify([a.rng, a.kinRng, a.kinCauseRng]);
  applyFamily(a, { family: [{ drop: 'courter' }] });
  applyFamily(a, { family: [{ drop: 'courter' }] });
  check('ใบ 173 drop courter: คนเป้าหลุดคนเดียว (สั่งซ้ำไม่ลาม) · การ์ดผลยังเรียกชื่อเขา · ไม่ดึงเลขสุ่ม', second.left === true && second.status === 'dropped' && courters(a).length === 1 && courters(a)[0] === first && E.fill('{ชื่อคนจีบ}', a) === second.name && rng === JSON.stringify([a.rng, a.kinRng, a.kinCauseRng]));
  const run = (add) => {
    const st = life();
    applyFamily(st, { family: [{ add: 'courter' }] });
    if (add) applyFamily(st, { ...(add === 'spouse' && { sets_flags: ['married'] }), family: [{ add }] });
    for (let age = 23; age <= 30; age++) { st.age = age; ageKin(st, st.birthYear + age + 1); }
    return { courter: st.kin.find((m) => m.id >= 10000 && m.role !== add), mates: st.kin.filter((m) => ['partner', 'spouse'].includes(m.role) && m.alive && !m.left).length };
  };
  for (const add of ['spouse', 'partner']) {
    const r = run(add);
    check(`ใบ 173 มี ${add} แล้ว คนจีบหลุด ไม่กลายเป็นแฟนซ้อน`, r.mates === 1 && r.courter?.role === 'courter' && r.courter.left === true, `${r.courter?.role} ${r.mates}`);
  }
  check('ใบ 173 ตัวควบคุม: โสด คนจีบเป็นแฟนตามนัด', run(null).mates === 1);
  // การ์ดที่ระบุขั้นจีบต้องเรียกคนที่อยู่ขั้นนั้น · ผ่านทางออกการ์ดจริง (นัด → nextCard)
  const named = (stage) => {
    const card = { id: 't173_stage', type: 'A', category: 'family', stage: 'หนุ่มสาว', years: [2400, 2700], when: { family: [{ role: 'courter', stage }] }, title: 't', text: '{ชื่อคนจีบ}', choices: [{ id: 'go', text: 'ไป', effects: {}, merit: [{ cat: 'neutral' }] }] };
    const own = { ...content, events: [card, ...content.events] };
    const hit = [];
    for (let seed = 1; seed <= 12; seed++) {
      const st = aloneLife(seed, own);
      st.age = 22;
      applyFamily(st, { family: [{ add: 'courter' }, { add: 'courter' }] });
      const [x, y] = courters(st);
      x.stage = 'courting';
      x.due = y.due = 999;
      st.scheduled.push({ event: card.id, age: st.age });
      let got = nextCard(st);
      for (let i = 0; i < 5 && got.id !== card.id; i++) {
        if (got.choices?.length) choose(st, 0);
        got = nextCard(st);
      }
      hit.push(got.id === card.id && got.text === (stage === 'courting' ? x : y).name);
    }
    return hit;
  };
  for (const stage of ['met', 'courting']) {
    const hit = named(stage);
    check(`ใบ 173 การ์ดขั้น ${stage} เรียกชื่อคนจีบที่อยู่ขั้นนั้นทุก seed`, hit.every(Boolean), `${hit.filter(Boolean).length}/${hit.length}`);
  }
}

// ใบ 336: โหนดที่มี meet ถ่วงการ์ดเจอคนถูกใจรายใบ · ไม่คูณซ้อนกับ card_mul ของแขนง
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const T = content.tree;
  const ids = T.nodes.r3.meet;
  const cards = ids.map((id) => content.events.find((e) => e.id === id));
  const family = { id: 'fam_t336', category: 'family' };
  const other = Object.keys(T.nodes).filter((id) => T.nodes[id].branch !== 'rel' && !T.nodes[id].and);
  const rival = other.filter((id) => T.nodes[id].branch === T.nodes[other[0]].branch).slice(0, 3);
  const mul = (done, e, tree = T) => E.lifeFocusMul({ content: { tree }, tree: { done: Object.fromEntries(done.map((id) => [id, 20])) } }, e);
  const rel = ['r1', 'r2', 'r3'];
  check('ใบ 336 การ์ดใน meet ออกจากกองสุ่มได้ (มี weight ไม่ล็อกอายุ) ตัวคูณจึงมีผล', cards.every((e) => e?.weight > 0 && e.age === undefined && !e.era), ids.join(' '));
  check('ใบ 336 ยังไม่ปลด r3 = เท่าเดิม', cards.every((e) => mul([], e) === 1 && mul(['r1', 'r2'], e) === T.card_mul));
  check('ใบ 336 rel นำแขนงเดียว + ปลด r3 = ใช้ตัวที่มากกว่า ไม่คูณซ้อน', cards.every((e) => mul(rel, e) === T.meet_mul) && T.meet_mul === 2, `${mul(rel, cards[0])}`);
  const swapped = { done: { r1: 20, r2: 20, r3: 20 } };
  const onSwapped = () => E.lifeFocusMul({ content: { tree: T }, tree: swapped }, cards[0]);
  const before = onSwapped();
  delete swapped.done.r3;
  swapped.done[rival[0]] = 20;
  check('ใบ 336 สลับ r3 ออกโดยจำนวนโหนดเท่าเดิม: การ์ดเจอเลิกได้ meet_mul (ไม่ค้างค่าจำ)', before === T.meet_mul && onSwapped() < T.meet_mul, `${before} ${onSwapped()}`);
  check('ใบ 336 การ์ดครอบครัวใบอื่นได้แค่ card_mul', mul(rel, family) === T.card_mul);
  check('ใบ 336 แขนงอื่นปลดเท่ากัน: การ์ดเจอยังได้ตัวคูณ ใบอื่นไม่ได้', rival.length === 3 && cards.every((e) => mul([...rel, ...rival], e) === T.meet_mul) && mul([...rel, ...rival], family) === 1, rival.join(' '));
  check('ใบ 336 ตัวควบคุม meet_mul 1 = เหลือ card_mul เดิม', cards.every((e) => mul(rel, e, { ...T, meet_mul: 1 }) === T.card_mul));
}

// จดพ่อ/แม่บนตัวลูก (ใบ 91 B114 ข้อ 149 154 166): ลูกจด by = คู่ปัจจุบันตอนเกิด · พ่อ/แม่ของลูกคือคู่คนนั้นแม้หย่าไปแล้ว · เซฟเก่าไม่มี by คิดย้อนจากปีเกิด
{
  const content = loadContent();
  const st = newLife(7, content);
  st.age = 22;
  applyFamily(st, { sets_flags: ['married'], family: [{ add: 'spouse' }] });
  const A = st.kin.find((m) => m.role === 'spouse');
  st.age = 24;
  applyFamily(st, { family: [{ add: 'child' }] });
  const c1 = st.kin.filter((m) => m.role === 'child').at(-1);
  st.age = 30;
  applyFamily(st, { family: [{ divorce: 'spouse' }] });
  st.age = 40;
  applyFamily(st, { sets_flags: ['married'], family: [{ add: 'partner' }] });
  const B = st.kin.filter((m) => m.role === 'spouse').at(-1);
  st.age = 42;
  applyFamily(st, { family: [{ add: 'child' }] });
  const c2 = st.kin.filter((m) => m.role === 'child').at(-1);
  check('ใบ 91 ลูกจดคู่ที่เป็นพ่อ/แม่ตอนเกิด: ลูกคนแรก = คู่แรก (หย่าไปแล้ว) · ลูกคนหลังแต่งใหม่ = คู่ใหม่', A.id !== B.id && c1.by === A.id && c2.by === B.id, `${c1.by} ${c2.by} ${A.id} ${B.id}`);
  check('ใบ 91 parentSpouseOf: ลูกคู่แรกได้คู่แรกแม้หย่าแล้ว (ไม่ใช่คู่ล่าสุด) · spouseOf ปัจจุบัน = คู่ใหม่', parentSpouseOf(st, c1) === A && parentSpouseOf(st, c2) === B && spouseOf(st) === B);
  delete c1.by;
  delete c2.by;
  check('ใบ 91 เซฟเก่า (ไม่มี by): คิดย้อนจากปีเกิด — ลูกเกิดตอนอายุ 24 = คู่ที่ since ไม่เกิน 24 · ลูกอายุ 42 = คู่ใหม่', parentSpouseOf(st, c1) === A && parentSpouseOf(st, c2) === B);
  const s = newLife(7, content);
  s.age = 25;
  applyFamily(s, { family: [{ add: 'child' }] });
  const kid = s.kin.find((m) => m.role === 'child');
  check('ใบ 91 พ่อ/แม่เลี้ยงเดี่ยว (ไม่มีคู่ตอนลูกเกิด): by = null → parentSpouseOf null', kid.by === null && parentSpouseOf(s, kid) === null);
  const o = newLife(7, content);
  o.age = 30;
  applyFamily(o, { sets_flags: ['married'], family: [{ add: 'spouse' }] });
  applyFamily(o, { family: [{ add: 'child' }] });
  const ok = o.kin.find((m) => m.role === 'child');
  delete ok.by;
  check('ใบ 91 เซฟเก่าแต่งครั้งเดียว: ลูกไม่มี by ได้คู่คนเดียวนั้น (เท่าฐาน)', parentSpouseOf(o, ok) === o.kin.find((m) => m.role === 'spouse'));
}

// แยกทาง → คืนดี | หย่า (ใบ 92 B114 ข้อ 145 153 154 162): when.spouse · คืนดี · bond ลดไม่ทะลุพื้น · หย่าแบ่งสินสมรสครึ่ง · ลูกเล็กเลือกอยู่กับใคร (ยังเป็นทายาท)
{
  const content = loadContent();
  const fresh = (age = 25) => {
    const st = newLife(7, content);
    st.age = age;
    applyFamily(st, { sets_flags: ['married'], family: [{ add: 'spouse' }] });
    return st;
  };
  const sp = (st) => st.kin.find((m) => m.role === 'spouse');
  const a = fresh();
  a.age = 30;
  sp(a).bond = 40;
  check('ใบ 92 when.spouse: คู่อยู่ด้วยกัน 5 ปี bond 40 ผ่าน [38,48]/[3,99] · bond 60 ตก · อยู่ด้วยกันไม่ถึง 3 ปีตก', spouseOk(a, { status: 'together', bond: [38, 48], together: [3, 99] }) && (sp(a).bond = 60, !spouseOk(a, { bond: [38, 48] })) && (sp(a).bond = 40, !spouseOk({ ...a, age: 26 }, { together: [3, 99] })));
  // ใบ 93 แยกการ์ดตามปีแต่ง (_old_01 = แต่ง 2500–2539) — ชีวิตทดสอบแต่ง 2525 ⇒ ต้องดูทั้งคู่
  const [sepCard, sepOld] = ['fam_separate_work_01', 'fam_separate_work_old_01'].map((id) => content.events.find((e) => e.id === id));
  const sepOk = (st) => whenOk(st, sepCard.when) || whenOk(st, sepOld.when);
  check('ใบ 93 แต่ง 2525: ขึ้นใบ _old_01 เท่านั้น ใบยุคใหม่ไม่ขึ้น', whenOk(a, sepOld.when) === true && whenOk(a, sepCard.when) === false);
  check('ใบ 92 การ์ดแยกทางด้วยผูกพันต่ำ: ขึ้นเมื่อ bond 40 อยู่ด้วยกันนาน · ไม่ขึ้นเมื่อ bond 70', sepOk(a) === true && (sp(a).bond = 70, sepOk(a) === false));
  check('ใบ 93 when.spouse wed: ปีแต่ง = birthYear + since ผ่านเฉพาะช่วง · ไม่มี since ตก', spouseOk(a, { wed: [a.birthYear + a.age - 20, a.birthYear + a.age] }) && !spouseOk(a, { wed: [a.birthYear - 50, a.birthYear + a.age - 6] }) && (delete sp(a).since, !spouseOk(a, { wed: [2400, 2700] })) && (sp(a).since = a.age - 5, true));
  sp(a).bond = 40;
  applyFamily(a, { family: [{ separate: 'spouse' }] });
  check('ใบ 92 when.spouse apart: ปีที่แยกทางมาแล้ว 0 ไม่ผ่าน [1,6] · 2 ปีผ่าน · status together ตก', !spouseOk(a, { status: 'apart', apart: [1, 6] }) && spouseOk({ ...a, age: 32 }, { status: 'apart', apart: [1, 6] }) && !spouseOk({ ...a, age: 32 }, { status: 'together' }));
  check('ใบ 92 แยกทางแล้ว: การ์ดแยกทางไม่ขึ้นซ้ำ (สถานะไม่ใช่ together)', sepOk({ ...a, age: 32 }) === false);
  const b = fresh(30);
  sp(b).bond = 40;
  applyFamily(b, { family: [{ separate: 'spouse' }] });
  b.age = 32;
  applyFamily(b, { family: [{ reconcile: 'spouse' }, { bond: 'spouse', d: 12 }] });
  const sb = sp(b);
  check('ใบ 92 คืนดี: กลับเป็น together · กลับเข้าบ้าน (left false · ไม่มี leftAge) · ธง married คง · bond +12', sb.status === 'together' && sb.left === false && sb.leftAge === undefined && b.flags.married === true && sb.bond === 52 && b.kin.filter((x) => x.role === 'spouse' && x.alive && !x.left).length === 1, `${sb.status} ${sb.left} ${sb.bond}`);
  const c = fresh(30);
  sp(c).bond = 40;
  applyFamily(c, { family: [{ bond: 'spouse', d: -10 }] });
  const lo = sp(c).bond;
  sp(c).bond = 70;
  applyFamily(c, { family: [{ bond: 'spouse', d: -10 }] });
  check('ใบ 92 op bond ลบ: ไม่ทะลุพื้น 38 (40−10 → 38) · ที่สูงกว่าลดตรง ๆ (70−10 → 60)', lo === BOND_FLOOR && sp(c).bond === 60, `${lo} ${sp(c).bond}`);
  const m = fresh(28);
  m.trail = [{ year: m.birthYear + 28, money: 100000 }];
  m.money = 300000;
  m.age = 40;
  applyFamily(m, { family: [{ separate: 'spouse' }] });
  m.age = 42;
  applyFamily(m, { family: [{ divorce: 'spouse' }] });
  check('ใบ 92 หย่าแบ่งสินสมรส: เงินงอก 200000 หลังเริ่มอยู่ด้วยกัน เสียครึ่ง → เหลือ 200000', DIVORCE_SPLIT === 0.5 && m.money === 200000, `${m.money}`);
  const flat = fresh(28);
  flat.trail = [{ year: flat.birthYear + 28, money: 300000 }];
  flat.money = 250000;
  applyFamily(flat, { family: [{ divorce: 'spouse' }] });
  const debt = fresh(28);
  debt.trail = [{ year: debt.birthYear + 28, money: 100000 }];
  debt.money = -50000;
  applyFamily(debt, { family: [{ divorce: 'spouse' }] });
  const oldSave = fresh(28);
  oldSave.money = 400000;
  delete sp(oldSave).since;
  applyFamily(oldSave, { family: [{ divorce: 'spouse' }] });
  check('ใบ 92 หย่าไม่แบ่ง: เงินไม่งอก · ติดลบ · เซฟเก่าไม่มี since = เงินเท่าเดิม', flat.money === 250000 && debt.money === -50000 && oldSave.money === 400000, `${flat.money} ${debt.money} ${oldSave.money}`);
  // ลูกเล็กหลังหย่า
  const k = fresh(30);
  applyFamily(k, { family: [{ add: 'child' }] });
  const kid = k.kin.find((x) => x.role === 'child');
  k.age = 36;
  applyFamily(k, { family: [{ separate: 'spouse' }, { custody: 'other' }] });
  const beforeDivorce = kid.custody;
  k.age = 38;
  applyFamily(k, { family: [{ divorce: 'spouse' }, { custody: 'other' }] });
  check('ใบ 92 ลูกเล็ก: ยังไม่หย่า (แยกทาง) op custody ไม่จด · หย่าแล้วจด other · ลูกยังเป็นทายาท (ไม่ left · ยังอยู่ในบ้าน)', beforeDivorce === undefined && kid.custody === 'other' && !kid.left && kid.alive && parentSpouseOf(k, kid) === sp(k) && sp(k).status === 'divorced');
  const grown = fresh(30);
  applyFamily(grown, { family: [{ add: 'child' }] });
  const big = grown.kin.find((x) => x.role === 'child');
  grown.age = 50;
  applyFamily(grown, { family: [{ divorce: 'spouse' }, { custody: 'self' }] });
  check('ใบ 92 ลูกโตแล้ว (≥ 18): custody ไม่จด', big.custody === undefined);
  const decay = (way) => {
    const st = fresh(30);
    applyFamily(st, { family: [{ add: 'child' }] });
    const ch = st.kin.find((x) => x.role === 'child');
    st.age = 36;
    applyFamily(st, { family: [{ divorce: 'spouse' }, { custody: way }] });
    ch.bond = 80;
    for (let y = 0; y < 3; y++) ageKin(st, st.birthYear + st.age + y);
    return ch.alive ? ch.bond : null;
  };
  const other = decay('other');
  const self = decay('self');
  check('ใบ 92 ลูกอยู่กับอีกฝ่าย: ผูกพันจางเร็วกว่าเราเลี้ยงเอง 3 ปี (ต่างกัน KIN_CUSTODY.decay × 3) · ไม่ต่ำกว่าพื้น', other !== null && self !== null && self - other === KIN_CUSTODY.decay * 3 && other >= BOND_FLOOR, `other ${other} self ${self}`);
  const kidsCard = content.events.find((e) => e.id === 'fam_divorce_kids_01');
  const noKidCard = content.events.find((e) => e.id === 'fam_divorce_01');
  const j = fresh(30);
  applyFamily(j, { family: [{ separate: 'spouse' }] });
  j.age = 33;
  const noKids = [whenOk(j, kidsCard.when), whenOk(j, noKidCard.when)];
  applyFamily(j, { family: [{ add: 'child' }] });
  const withKid = [whenOk(j, kidsCard.when), whenOk(j, noKidCard.when)];
  j.age = 40;
  j.kin.find((x) => x.role === 'child').born = j.birthYear + 20;
  const grownKid = [whenOk(j, kidsCard.when), whenOk(j, noKidCard.when)];
  check('ใบ 92 การ์ดหย่า: ไม่มีลูกเล็ก = การ์ดไม่มีลูก · มีลูกเล็ก = การ์ดเลือกผู้ปกครอง · ลูกโตแล้ว = การ์ดไม่มีลูก (ไม่ซ้อนกัน)', !noKids[0] && noKids[1] && withKid[0] && !withKid[1] && !grownKid[0] && grownKid[1], `${noKids} ${withKid} ${grownKid}`);
}

// ลูกไม่ใช่ลูก (ใบ 95 B114 ข้อ 149 166): ทอยตอนลูกเกิดช่วงคู่นอกใจ · ผู้เล่นชายเท่านั้น · when.child_not_mine · op paternity keep/cut
{
  const content = loadContent();
  const born = (seed, { sex = 'ชาย', flag = true, at = 28, age = 29 } = {}) => {
    const st = newLife(seed, content);
    st.sex = sex;
    st.age = 25;
    applyFamily(st, { sets_flags: ['married'], family: [{ add: 'spouse' }] });
    if (flag) {
      st.flags.spouse_cheated = true;
      st.flagAge.spouse_cheated = at;
    }
    st.age = age;
    applyFamily(st, { family: [{ add: 'child' }] });
    return st;
  };
  const rate = (opt) => {
    let n = 0;
    const N = 400;
    for (let i = 0; i < N; i++) if (born(9000 + i, opt).kin.find((m) => m.role === 'child').notMine) n++;
    return n / N;
  };
  const r = rate({});
  check('ใบ 95 ลูกเกิดช่วงคู่นอกใจ (ผู้เล่นชาย): สัดส่วนไม่ใช่ลูกเราใกล้ NOT_MINE.p', Math.abs(r - NOT_MINE.p) < 0.08, `${r}`);
  check('ใบ 95 ไม่นับ: ผู้เล่นหญิง · ไม่มีธง spouse_cheated · ลูกเกิดนอกช่วง (ก่อน 2 ปี / หลัง 5 ปี)', rate({ sex: 'หญิง' }) === 0 && rate({ flag: false }) === 0 && rate({ age: 26 }) === 0 && rate({ age: 33 }) === 0);
  const seed = Array.from({ length: 400 }, (_, i) => 9000 + i).find((x) => born(x).kin.find((m) => m.role === 'child').notMine);
  const card = content.events.find((e) => e.id === 'fam_not_mine_mid_01');
  const st = born(seed);
  const kid = st.kin.find((m) => m.role === 'child');
  st.birthYear = 2500;
  kid.born = st.birthYear + 29;
  st.age = 49;
  check('ใบ 95 การ์ดเปิดความลับ: ออกเมื่อลูกโต 18+ และเป็นผู้ชาย · ผู้เล่นหญิงไม่ออก', whenOk(st, card.when) === true && (st.sex = 'หญิง', whenOk(st, card.when) === false));
  st.sex = 'ชาย';
  kid.bond = 80;
  st.kinFocus = { child: kid.id };
  applyFamily(st, { family: [{ paternity: 'keep' }] });
  const kept = kid.bond;
  check('ใบ 95 keep: จด kept · ผูกพันขึ้น NOT_MINE.keepBond · ลูกยังเป็นทายาท (alive ไม่ left) · การ์ดไม่ซ้ำ', kid.paternity === 'kept' && kept === 80 + NOT_MINE.keepBond && kid.alive && !kid.left && whenOk(st, card.when) === false);
  const st2 = born(seed);
  const kid2 = st2.kin.find((m) => m.role === 'child');
  kid2.bond = 90;
  applyFamily(st2, { family: [{ paternity: 'cut' }] });
  check('ใบ 95 cut: จด cut · ผูกพันตกเหลือไม่เกิน NOT_MINE.cutTo · ตัดซ้ำไม่ขยับ', kid2.paternity === 'cut' && kid2.bond <= NOT_MINE.cutTo && (applyFamily(st2, { family: [{ paternity: 'keep' }] }), kid2.paternity === 'cut'));
  // ทายาทสายเลือดที่เป็นลูกไม่ใช่ลูกเรา: ผู้เล่นตายด้วยโรคถ่ายทอด (มะเร็ง) → ลูกปกติได้ประวัติโรค · ลูกไม่ใช่ลูกไม่ได้ · ชีวิตไม่มีลูกในช่วง HEIR_AGE (ทายาทจากลูกหายาก ~0–3% ของชีวิตบอท · seed ตายตัวพังเมื่อเนื้อหาเปลี่ยน) = ใส่ลูกเอง ไม่ขึ้นกับ RNG
  const E = await import('../src/engine/index.mjs');
  const { addMember: addKin } = await import('../src/engine/family.mjs');
  const heirHeredity = (notMine) => {
    const { state: p } = playLife(mixSeed(1, 5314), content, BOTS.สุ่ม);
    if (!E.heirCandidates(p).some((m) => m.role === 'child')) addKin(p, 'child', { born: p.birthYear + p.age - E.HEIR_AGE[0] });
    const c = E.heirCandidates(p).find((m) => m.role === 'child');
    p.cause = 'cancer';
    if (notMine) p.kin.find((m) => m.id === c.id).notMine = true;
    const af = E.startAfterlife(p);
    const P = E.PATHS.findIndex((x) => x.id === 'blood');
    for (let card = E.nextAfterCard(af); !card.done; card = E.nextAfterCard(af)) {
      if (card.kind === 'path') E.chooseAfter(af, P, c.id);
      else if (card.choices?.length) E.chooseAfter(af, Math.max(0, (card.locked ?? []).findIndex((x) => !x)));
    }
    return E.nextLife(af).heredity;
  };
  const hn = heirHeredity(false), hy = heirHeredity(true);
  check('ใบ 95 ทายาทจากลูกไม่ใช่ลูกเรา: ไม่ได้ประวัติโรคกรรมพันธุ์ของผู้ตาย (ลูกปกติ seed เดียวกันได้ cancer)', hn.includes('cancer') && !hy.includes('cancer'), `ปกติ ${hn} · ไม่ใช่ลูก ${hy}`);
  const pt = JSON.parse(readFileSync('data/paternity-test.json', 'utf8'));
  const ev95 = (id) => content.events.find((e) => e.id === id);
  check('ใบ 95 ปีตรวจพ่อ 2 ช่วง: การ์ดฐาน years[0] = pt.common · สำเนาหายาก years[0] = pt.from จบก่อน common และจำกัด กทม.', ['fam_not_mine_mid_01', 'fam_not_mine_old_01'].every((id) => ev95(id).years[0] === pt.common) && ['fam_not_mine_mid_rare_01', 'fam_not_mine_old_rare_01'].every((id) => ev95(id).years[0] === pt.from && ev95(id).years[1] === pt.common - 1 && ev95(id).when.province?.join() === 'กรุงเทพมหานคร') && pt.from < pt.common);

  // ใบ 22 จดหมายเหตุทายาท: การ์ดเปิดปุ่มสายเลือดมีอดีตสุ่มตามอายุ + ฉากกับรุ่นก่อน 2 + ครู 1 + ญาติที่จากไปก่อนด้วยชื่อจริง · ปุ่มเดิมไม่มี
  // ใส่ลูกอายุ 20 + พ่อ/แม่ของผู้เล่นตายพร้อมชื่อเอง ไม่ขึ้นกับว่า RNG ของชีวิตบอทให้อะไร
  const chronicleLife = (pathId) => {
    const { state: p } = playLife(mixSeed(1, 2222), content, BOTS.สุ่ม);
    const kid = addKin(p, 'child', { born: p.birthYear + p.age - 20 });
    const gp = p.parents[0];
    Object.assign(gp, { alive: false, name: gp.name ?? 'ทองดี', diedAtYou: p.age - 25 });
    Object.assign(p.parents[1], { alive: false, name: p.parents[1].name ?? 'บุญมา', diedAtYou: p.age - 10 });
    const af = E.startAfterlife(p);
    const P = E.PATHS.findIndex((x) => x.id === pathId);
    for (let card = E.nextAfterCard(af); !card.done; card = E.nextAfterCard(af)) {
      if (card.kind === 'path') E.chooseAfter(af, P, kid.id);
      else if (card.choices?.length) E.chooseAfter(af, Math.max(0, (card.locked ?? []).findIndex((x) => !x)));
    }
    const heir = af.heir;
    const st = E.nextLife(af);
    return { p, gp, heir, st, intro: st.due.find((d) => d.kind === 'intro') };
  };
  const cb = chronicleLife('blood');
  const inPool = (pool, s) => pool.some((x) => x === s || x.replace('{e}', `${cb.heir.legacy.from}${cb.p.name}`) === s);
  const pastN = cb.intro.story.filter((s) => inPool(E.CHRONICLE_PAST, s)).length;
  const elderN = cb.intro.story.filter((s) => inPool(E.CHRONICLE_ELDER, s)).length;
  const teacherN = cb.intro.story.filter((s) => inPool(E.CHRONICLE_TEACHER, s)).length;
  check('ใบ 22 ปุ่มสายเลือด: อดีต 2+(อายุ−16) บรรทัดไม่ซ้ำ · ฉากรุ่นก่อนเรียกชื่อจริง 2 · ครู 1', cb.st.age === 20 && pastN === 2 + cb.st.age - E.HEIR_AGE[0] && elderN === E.CHRONICLE_ELDER_SCENES && teacherN === 1 && new Set(cb.intro.story).size === cb.intro.story.length, `อายุ ${cb.st.age} · อดีต ${pastN} · ฉาก ${elderN} · ครู ${teacherN}`);
  const gpWord = (g) => (cb.p.sex === 'หญิง' ? (g.sex === 'หญิง' ? 'ยาย' : 'ตา') : g.sex === 'หญิง' ? 'ย่า' : 'ปู่');
  const goneLine = cb.intro.story.find((s) => s.startsWith('ญาติที่จากไปก่อน: '));
  check('ใบ 22 ญาติที่จากไปก่อน: พ่อ/แม่ของรุ่นก่อนเรียกตามฝั่ง (ปู่ย่า/ตายาย) + ชื่อจริง + อายุทายาทตอนเขาจากไป', goneLine?.includes(`${gpWord(cb.gp)}${cb.gp.name} (ก่อนคุณเกิด)`) && goneLine.includes(`${gpWord(cb.p.parents[1])}${cb.p.parents[1].name} (ตอนคุณอายุ 10)`), goneLine ?? 'ไม่มีบรรทัด');
  check('ใบ 22 การ์ดเปิดซ้ำได้ผลเดิม (stream แยกจาก seed ชีวิต)', JSON.stringify(E.introCard(cb.st, cb.heir).story) === JSON.stringify(cb.intro.story));
  const cc = chronicleLife('child');
  const pools = [...E.CHRONICLE_PAST, ...E.CHRONICLE_TEACHER];
  check('ใบ 22 ปุ่มเดิม (เฝ้าลูกหลาน): ไม่มีจดหมายเหตุ · heir ไม่มีช่อง kinGone', !cc.intro.story.some((s) => pools.includes(s) || s.startsWith('ญาติที่จากไปก่อน')) && !('kinGone' in cc.heir));
}

// ชื่อคู่หลังแยกทาง: คู่ที่แยกกันอยู่ไม่อยู่ในบ้าน แต่การ์ดแยกทาง/หย่า/คืนดียังต้องเรียกชื่อเขา
{
  const content = loadContent();
  const st = newLife(7, content);
  st.age = 30;
  applyFamily(st, { sets_flags: ['married'], family: [{ add: 'spouse' }] });
  const ex = st.kin.find((m) => m.role === 'spouse');
  const called = () => fill('{ชื่อคู่}', st);
  st.kinFocus = {};
  check('ชื่อคู่: อยู่ด้วยกัน = ชื่อคู่', called() === ex.name, called());
  applyFamily(st, { family: [{ separate: 'spouse' }] });
  st.age = 33;
  for (const id of ['fam_reconcile_01', 'fam_divorce_01', 'fam_divorce_kids_01']) {
    pickFocus(st);
    const text = fill(content.events.find((e) => e.id === id).text, st);
    check(`ชื่อคู่: ${id} ตอนแยกทางเรียกชื่อ ไม่ใช่คำสำรอง`, text.includes(ex.name) && !text.includes('คู่ชีวิต'), text.slice(0, 60));
  }
  ex.alive = false;
  st.kinFocus = {};
  check('ชื่อคู่: คู่ที่แยกทางตายแล้ว = คำสำรอง', called() === 'คู่ชีวิต', called());
  ex.alive = true;
  applyFamily(st, { family: [{ divorce: 'spouse' }] });
  st.kinFocus = {};
  check('ชื่อคู่: หย่าแล้วยังโสด = คำสำรอง', called() === 'คู่ชีวิต', called());
  applyFamily(st, { family: [{ add: 'spouse' }] });
  const next = st.kin.findLast((m) => m.role === 'spouse');
  next.name = `${ex.name}ใหม่`;
  pickFocus(st);
  check('ชื่อคู่: หย่าแล้วแต่งใหม่ = ชื่อคนใหม่', next !== ex && called() === next.name, called());
  applyFamily(st, { family: [{ separate: 'spouse' }] });
  st.kinFocus = {};
  check('ชื่อคู่: แยกทางกับคนใหม่ = คนใหม่ ไม่ใช่คนที่หย่าไปแล้ว', called() === next.name, called());
}

// คืนดีกับคู่เก่าหลังหย่า (ใบ 97 B114 ข้อ 158 161 162): when.ex_spouse · op remarry · ครั้งเดียวต่อชีวิต
{
  const content = loadContent();
  const cards = ['fam_reconcile_ex_work_01', 'fam_reconcile_ex_mid_01'].map((id) => content.events.find((e) => e.id === id));
  const divorced = (seed = 7) => {
    const st = newLife(seed, content);
    st.age = 26;
    applyFamily(st, { sets_flags: ['married'], family: [{ add: 'spouse' }] });
    st.age = 32;
    st.flags.ex_bitter = true;
    applyFamily(st, { family: [{ divorce: 'spouse' }] });
    return st;
  };
  const st = divorced();
  const ex = st.kin.find((m) => m.role === 'spouse');
  const at = (age) => { st.age = age; return cards.map((c) => whenOk(st, c.when)); };
  check('ใบ 97 ออกเฉพาะหลังหย่า 1–5 ปี (ปีเดียวกับที่หย่า · 6 ปีผ่านไป = ไม่ออก)', at(32).every((x) => !x) && at(33).every(Boolean) && at(37).every(Boolean) && at(38).every((x) => !x));
  const st2 = divorced(); st2.age = 34;
  applyFamily(st2, { family: [{ add: 'partner' }] });
  check('ใบ 97 ไม่ออกเมื่อมีแฟนคบอยู่ (ไม่โสด)', cards.every((c) => !whenOk(st2, c.when)));
  const st3 = divorced(); st3.age = 34;
  ex.alive; st3.kin.find((m) => m.role === 'spouse').alive = false;
  check('ใบ 97 ไม่ออกเมื่อคู่เก่าตายแล้ว', cards.every((c) => !whenOk(st3, c.when)));
  st.age = 34;
  st.kinFocus = { spouse: ex.id };
  const bondBefore = ex.bond;
  applyFamily(st, { family: [{ remarry: 'spouse' }] });
  check('ใบ 97 คืนดี: คนเดิม (id/ชื่อ) กลับเป็นคู่ · together · ไม่ left · ธง married กลับ', ex.status === 'together' && !ex.left && ex.leftAge === undefined && st.flags.married === true && st.kin.filter((m) => m.role === 'spouse').length === 1);
  check('ใบ 97 คืนดี: อายุแต่งนับรอบใหม่ (since = อายุตอนนี้) · ผูกพันคงค่าที่ค้าง · ex_bitter จบ', ex.since === 34 && ex.bond === bondBefore && !st.flags.ex_bitter);
  check('ใบ 97 คืนดีได้ครั้งเดียวต่อชีวิต: หย่าอีกรอบแล้วการ์ดไม่ออก · op ซ้ำไม่ทำอะไร', (applyFamily(st, { family: [{ divorce: 'spouse' }] }), st.age = 36, cards.every((c) => !whenOk(st, c.when))) && (applyFamily(st, { family: [{ remarry: 'spouse' }] }), ex.status === 'divorced'));
  const st4 = divorced(8); st4.age = 34;
  applyFamily(st4, { family: [{ add: 'spouse' }] });
  const second = st4.kin.findLast((m) => m.role === 'spouse');
  applyFamily(st4, { family: [{ remarry: 'spouse' }] });
  check('ใบ 97 มีคู่ใหม่อยู่แล้ว = remarry ไม่ทำอะไร (คู่เก่ายังหย่า)', st4.kin.find((m) => m.role === 'spouse').status === 'divorced' && second.alive);
  const lowered = cards.every((c) => c.multipliers?.flags?.we_cheated < 1);
  check('ใบ 97 หย่าเพราะเรานอกใจ (we_cheated): น้ำหนักการ์ดคืนดีต่ำลง', lowered);
  const chance = (c, locked) => reunionChance({ choices: c.choices.map((x) => x.text), locked }, c.choices).p;
  check('ด่านคืนดี (decisions 900): เปิดครบ 4 = 1/4 · ล็อกทางอื่น 1 = 1/3 · ล็อกทางคืนดี = 0 · การ์ดอื่น = 0', cards.every((c) => {
    const yes = c.choices.findIndex((x) => x.family?.some((op) => op.remarry));
    const lock = (i) => c.choices.map((_, j) => (j === i ? 'ล็อก' : null));
    return chance(c) === 1 / 4 && chance(c, lock(yes ? 0 : 1)) === 1 / 3 && chance(c, lock(yes)) === 0;
  }) && chance({ choices: [{ text: 'ก' }, { text: 'ข' }] }) === 0 && reunionChance({ choices: [] }, undefined).p === 0);
}

// ใบ tld333 ผลรายปีของคู่ใจคูณตามความผูกพัน · kinCared กันความผูกพันลดรายปีก่อนคิดผล
{
  const { addMember, PET_KINDS, HERD_KINDS } = await import('../src/engine/family.mjs');
  const content = loadContent();
  const year = (role, kind, bond) => {
    const st = newLife(333, content);
    st.age = 30;
    st.parents = [];
    st.kin = [];
    const m = addMember(st, role, { kind, maxAge: 99, sex: 'ชาย', born: st.birthYear + 29 });
    if (bond === undefined) delete m.bond;
    else m.bond = bond;
    Object.assign(st, { happiness: 50, health: 50, relations: 50, money: 0, kinCared: true });
    const next = st.kinRng.next;
    let draws = 0;
    st.kinRng.next = (...a) => (draws++, next.apply(st.kinRng, a));
    ageKin(st, st.birthYear + 31, 100);
    return { happy: st.happiness - 50, health: st.health - 50, rel: st.relations - 50, money: st.money, draws };
  };
  const cat = PET_KINDS['แมว'].gives.happiness;
  const rows333 = [[38, 0.5], [52, 0.5], [57, 0.5], [60, 0.8], [62, 1], [65, 1.3], [67, 1.5], [72, 1.5], [100, 1.5]];
  const got = rows333.map(([b]) => year('pet', 'แมว', b).happy / cat);
  check('ใบ tld333 ตัวคูณ = 1 + (bond − 62)/10 ตัด 0.5–1.5', rows333.every(([, k], i) => near(got[i], k)), got.map(f2).join(' '));
  const dog = year('pet', 'หมา', 72);
  check('ใบ tld333 คูณทุกค่าสถานะของชนิด ไม่ปัดเศษ', near(dog.health, PET_KINDS['หมา'].gives.health * 1.5) && near(dog.rel, PET_KINDS['หมา'].gives.relations * 1.5), `${f2(dog.health)} ${f2(dog.rel)}`);
  check('ใบ tld333 ค่าเลี้ยงไม่ขึ้นกับความผูกพัน', [38, 62, 100].every((b) => near(year('pet', 'แมว', b).money, -PET_KINDS['แมว'].cost * 100)));
  check('ใบ tld333 คู่ใจที่ไม่มีช่อง bond (เซฟเก่า) ใช้ค่าตั้งต้นของคู่ใจ', near(year('pet', 'แมว').happy, cat * 1.3));
  check('ใบ tld333 ฝูงไม่ขึ้นกับความผูกพัน', [38, 100].every((b) => { const r = year('herd', 'วัว', b); return near(r.money, HERD_KINDS['วัว'].net * 100) && r.happy === 0 && r.health === 0 && r.rel === 0; }));
  check('ใบ tld333 ผลรายปีของคู่ใจไม่ดึง kinRng', year('pet', 'แมว', 72).draws === 0);
}

// รักใหม่ของคนหย่า (ใบ 96 B114 ข้อ 157 163): when.love_free พักใจ 1 ปี · when.divorced เฉพาะคนหย่า · B165 เฉพาะคนม่าย
{
  const content = loadContent();
  const ev = (id) => content.events.find((e) => e.id === id);
  const wed = (age, seed = 7) => {
    const st = newLife(seed, content);
    st.age = age;
    applyFamily(st, { sets_flags: ['married'], family: [{ add: 'spouse' }] });
    return st;
  };
  const split = (st, age) => { st.age = age; applyFamily(st, { family: [{ divorce: 'spouse' }] }); return st; };
  const lose = (st, age) => {
    st.age = age;
    const m = st.kin.findLast((x) => x.role === 'spouse' && x.alive);
    m.alive = false;
    m.diedAge = st.birthYear + age - m.born;
    delete st.flags.married;
    st.kinLoss.push({ id: m.id, role: 'spouse', name: m.name, age: m.diedAge, year: st.birthYear + age });
    return st;
  };
  const SEEK = ['young_wedding_poor_01', 'young_wedding_01', 'young_wedding_rich_01', 'tech_night_status_01', 'food_night_market_01', 'love_last_train_01', 'love_old_photo_date_01', 'love_dowry_rent_01'];
  check('ใบ 96 การ์ดหาคู่เดิมติด when.love_free ครบ', SEEK.every((id) => ev(id)?.when?.love_free === true), SEEK.filter((id) => ev(id)?.when?.love_free !== true).join(' '));
  const st = split(wed(22), 24);
  const free = (age) => { st.age = age; return whenOk(st, { love_free: true }); };
  check('ใบ 96 พักใจ: ปีที่หย่าการ์ดหาคู่ไม่ขึ้น · ปีถัดไปขึ้น', !free(24) && free(25));
  st.age = 24;
  // แฟนใหม่ต้องคบ ≥1 ปีก่อนการ์ดขอแต่ง (ใบ 174) · เพิ่มตอนหย่าปี 24 ⇒ ปี 25 คบครบปี
  const withLover = (s) => { const q = newLife(7, content); q.age = 24; applyFamily(q, { family: [{ add: 'partner' }] }); return { ...s, kin: [...s.kin, q.kin.find((m) => m.role === 'partner')] }; };
  const anyWed = (s) => ['young_wedding_poor_01', 'young_wedding_01', 'young_wedding_rich_01'].some((id) => whenOk(s, ev(id).when));
  const y0 = anyWed(withLover(st));
  st.age = 25;
  check('ใบ 96 การ์ดขอแต่ง: หย่าปีนี้ไม่ขึ้น · ปีถัดไปขึ้น', !y0 && anyWed(withLover(st)));
  const single = newLife(9, content);
  single.age = 24;
  check('ใบ 96 คนไม่เคยหย่า: love_free ผ่าน · ไม่ใช่คนหย่า', whenOk(single, { love_free: true }) && !whenOk(single, { divorced: { after: 0, within: 60 } }));

  const cards = ['divlove_work_01', 'divlove_mid_01', 'divlove_old_01'].map(ev);
  check('ใบ 96 มีการ์ดชุดคนหย่าครบ 3 วัย เงื่อนไข after 1', cards.every((c) => c?.when?.divorced?.after === 1 && c.when.flags?.not?.includes('married')));
  const when = { divorced: { after: 1, within: 10 } };
  const d = split(wed(30), 40);
  const at = (s, age) => { s.age = age; return whenOk(s, when); };
  check('ใบ 96 การ์ดคนหย่า: ปีที่หย่าไม่ขึ้น · 1–10 ปีหลังหย่าขึ้น · ปีที่ 11 ไม่ขึ้น', !at(d, 40) && at(d, 41) && at(d, 50) && !at(d, 51));
  const widow = lose(wed(30), 40);
  check('ใบ 96 คนม่าย: การ์ดคนหย่าไม่ขึ้น · B165 ยังขึ้น', !at(widow, 44) && whenOk(widow, { loss: { roles: ['spouse'], after: 3, within: 10 } }));
  const withNew = split(wed(30), 40);
  withNew.age = 42;
  applyFamily(withNew, { family: [{ add: 'partner' }] });
  check('ใบ 96 มีแฟนอยู่ = ไม่ขึ้น', !whenOk(withNew, when));
  const lostThenDivorced = lose(wed(25), 30);
  lostThenDivorced.age = 33;
  applyFamily(lostThenDivorced, { sets_flags: ['married'], family: [{ add: 'spouse' }] });
  split(lostThenDivorced, 35);
  lostThenDivorced.age = 36;
  check('ใบ 96 เคยม่ายแล้วหย่ารอบหลัง = คนหย่า · B165 ไม่ขึ้น', whenOk(lostThenDivorced, when) && !whenOk(lostThenDivorced, { loss: { roles: ['spouse'], after: 3, within: 10 } }));
  const divorcedThenLost = split(wed(25), 28);
  divorcedThenLost.age = 30;
  applyFamily(divorcedThenLost, { sets_flags: ['married'], family: [{ add: 'spouse' }] });
  lose(divorcedThenLost, 33);
  check('ใบ 96 เคยหย่าแล้วม่ายรอบหลัง = คนม่าย: การ์ดคนหย่าไม่ขึ้น · B165 ขึ้น', !at(divorcedThenLost, 37) && whenOk(divorcedThenLost, { loss: { roles: ['spouse'], after: 3, within: 10 } }));

  const again = split(wed(30), 35);
  again.age = 37;
  const vow = ev('divlove_wedding_work_01')?.choices[0];
  applyFamily(again, { family: [{ add: 'partner' }] });
  if (vow) applyFamily(again, vow);
  const now = again.kin.filter((m) => m.role === 'spouse');
  check('ใบ 96 แต่งใหม่: ได้คู่คนใหม่ สถานะอยู่ด้วยกัน · คู่เก่ายังหย่า', !!vow && now.length === 2 && now[0].status === 'divorced' && now[1].alive && !now[1].left && (now[1].status ?? 'together') === 'together' && again.flags.married === true);
}

// ใบ tld334 ฉายามีบรรทัดเสียงคนรอบตัว · เป็นข้อความแสดงผลจากตารางฉายา ไม่เข้าผลของ titlesOf (การ์ด/เซฟไม่เปลี่ยน)
{
  const { TITLES, FAMILY_TITLES, FAMILY_GOALS, titlesOf } = await import('../src/engine/titles.mjs');
  const content = loadContent();
  const all = [...TITLES, ...FAMILY_TITLES];
  const bad = (f) => all.filter(f).map((t) => t.id).join(' ');
  const noSay = bad((t) => typeof t.say !== 'string' || !t.say.trim());
  check('ใบ tld334 ฉายาประจำตัวและฉายาตระกูลมีบรรทัดเสียงคนรอบตัวครบ', all.length === 37 && !noSay, `${all.length} ฉายา ${noSay}`);
  check('ใบ tld334 บรรทัดไม่ซ้ำกัน และไม่ซ้ำคำใบ้', new Set(all.map((t) => t.say)).size === all.length && !bad((t) => t.say === t.hint));
  const leak = bad((t) => /[0-9๐-๙]|บุญ|บาป|กุศล|นรก/.test(t.say ?? ''));
  check('ใบ tld334 บรรทัดไม่มีตัวเลขและไม่บอกบัญชีบุญบาป', !leak, leak);
  check('ใบ tld334 เป้าตระกูลไม่ใช่ฉายา ไม่มีบรรทัด', FAMILY_GOALS.every((t) => t.say === undefined));
  const dead = playLife(334, content, BOTS['สายครอบครัว']).state;
  const t = titlesOf(dead);
  check('ใบ tld334 ผลของ titlesOf ไม่มีช่องใหม่', t.titles.length > 0 && [...t.titles, ...t.family].every((x) => !('say' in x)), `${t.titles.length} ฉายา`);
}

// ชาเลนจ์ฉายา (ใบ 142): เลือกด้วย hash ไม่แตะ rng · ชาติประจำวันไม่กรองตามสมุด · ตรวจผลด้วยเงื่อนไขฉายาเดิมก่อนตัดเพดาน
{
  const { TITLES, titlesOf, challengePick, challengeMet } = await import('../src/engine/titles.mjs');
  const ids = TITLES.map((t) => t.id);
  const a = challengePick(['hard_worker', 'boss'], 'k1');
  check('ใบ 142 ชาเลนจ์: คีย์เดียวกันได้ตัวเดิม และไม่ใช่ตัวที่มีในสมุดแล้ว', a.id === challengePick(['hard_worker', 'boss'], 'k1').id && !['hard_worker', 'boss'].includes(a.id), a.id);
  check('ใบ 142 ชาเลนจ์: ชาติประจำวัน (seen=null) ทุกเครื่องได้ตัวเดียวกัน', challengePick(null, 'day:1').id === challengePick(null, 'day:1').id && ids.includes(challengePick(null, 'day:1').id));
  check('ใบ 142 ชาเลนจ์: ได้ครบทุกฉายาแล้ว = ไม่มีชาเลนจ์', challengePick(ids, 'k1') === null);
  const seenKeys = new Set(Array.from({ length: 200 }, (_, i) => challengePick([], `k${i}`).id));
  check('ใบ 142 ชาเลนจ์: คีย์ต่างกันกระจายหลายฉายา', seenKeys.size >= 8, `${seenKeys.size} ตัว`);
  const content = loadContent();
  const dead = playLife(334, content, BOTS['สายครอบครัว']).state;
  const got = titlesOf(dead).titles;
  check('ใบ 142 ชาเลนจ์: ฉายาที่ได้บนการ์ดตาย = ทำสำเร็จ · ฉายาที่ไม่ได้ = ไม่สำเร็จ', got.length > 0 && got.every((t) => challengeMet(dead, t.id)) && TITLES.filter((t) => !got.some((g) => g.id === t.id)).some((t) => !challengeMet(dead, t.id)), `${got.length} ฉายา`);
  const E = await import('../src/engine/index.mjs');
  const load = (save) => E.restore(E.snapshot({ st: dead, ui: { save } }, content), content);
  const old = load({ seed: 334, log: '' });
  check('ใบ 142 เซฟเก่า (ไม่มีช่อง ch) โหลดได้ ไม่งอกชาเลนจ์ · ตรวจฉายาบนชีวิตที่โหลดได้ผลเดิม', !('ch' in old.ui.save) && TITLES.every((t) => challengeMet(old.st, t.id) === challengeMet(dead, t.id)));
  check('ใบ 142 เซฟที่รับชาเลนจ์ โหลดแล้วช่อง ch ยังอยู่', load({ seed: 334, log: '', ch: got[0].id }).ui.save.ch === got[0].id);
}

// ศาสนาตอนเกิด (ใบ 26 B93): ตารางศาสนาต่อจังหวัด · ทายาท/เซฟเก่าถือศาสนาเดิม · ไม่มีตาราง = พุทธ ไม่ขยับค่าอื่น
// ตารางในเทสเป็นของสังเคราะห์ ไม่ใช่ตัวเลขจริงของ สสช.
{
  const content = loadContent();
  const withTable = (provinces, def = 'พุทธ') => ({ ...content, era: { ...content.era, birth: { ...content.era.birth, religion: { default: def, provinces } } } });
  const { religion: realTable, ...noTable } = content.era.birth;
  const base0 = newLife(31, { ...content, era: { ...content.era, birth: noTable } });
  check('ศาสนา: ไม่มีตารางในข้อมูล = พุทธ', base0.religion === 'พุทธ', String(base0.religion));
  // ตารางจริง: จังหวัดที่ชื่อไม่ตรงข้อมูลเกิดจะได้พุทธเงียบ ๆ และน้ำหนักเสียทำให้สุ่มตกตัวท้ายแถว จึงต้องตรวจทั้งสองอย่าง
  const names = content.era.birth.regions.flatMap((r) => r.provinces.map((x) => x.name));
  const badRows = (t) => [
    ...names.filter((n) => !t[n]),
    ...Object.keys(t).filter((n) => !names.includes(n)),
    ...Object.entries(t).filter(([, row]) => {
      const w = Object.entries(row);
      return !w.every(([k, v]) => Object.hasOwn(RELIGION_CLOSING, k) && Number.isInteger(v) && v >= 0) || !(w.reduce((s, [, v]) => s + v, 0) > 0);
    }).map(([n]) => n),
  ];
  const real = realTable?.provinces ?? {};
  check('ศาสนา: ทุกจังหวัดในข้อมูลเกิดมีแถวศาสนาที่ใช้ได้', names.length === 77 && badRows(real).length === 0, badRows(real).slice(0, 5).join(' '));
  const { ปัตตานี: dropped, ...missingOne } = real;
  check('ศาสนา: ตัวควบคุม ลบแถว 1 จังหวัดต้องถูกจับ', !!dropped && badRows(missingOne).join() === 'ปัตตานี', badRows(missingOne).join(' '));
  const nanRow = { ...real, ปัตตานี: { ...dropped, อิสลาม: NaN } };
  check('ศาสนา: ตัวควบคุม น้ำหนัก NaN ต้องถูกจับ', badRows(nanRow).join() === 'ปัตตานี', badRows(nanRow).join(' '));
  const south = new Set(['ปัตตานี', 'ยะลา', 'นราธิวาส']);
  let buddhist = 0, southAll = 0, southMuslim = 0;
  for (let i = 0; i < 3000; i++) {
    const s = newLife(mixSeed(93, i), content);
    if (s.religion === 'พุทธ') buddhist++;
    if (!south.has(s.province)) continue;
    southAll++;
    if (s.religion === 'อิสลาม') southMuslim++;
  }
  check('ศาสนา: ข้อมูลจริง เกิดพุทธราว 93% (0.90–0.96)', buddhist / 3000 > 0.9 && buddhist / 3000 < 0.96, `${buddhist}/3000`);
  check('ศาสนา: ข้อมูลจริง ปัตตานี ยะลา นราธิวาส เป็นอิสลามส่วนใหญ่', southAll > 0 && southMuslim / southAll > 0.6, `${southMuslim}/${southAll}`);
  const onlyMuslim = withTable({ [base0.province]: { อิสลาม: 1 } });
  const m = newLife(31, onlyMuslim);
  check('ศาสนา: จังหวัดที่ตารางว่าอิสลามล้วน เกิดที่นั่น = อิสลาม', m.religion === 'อิสลาม', String(m.religion));
  const other = newLife(31, withTable({ ไม่มีจังหวัดนี้: { อิสลาม: 1 } }, 'พุทธ'));
  check('ศาสนา: จังหวัดที่ไม่อยู่ในตาราง = ค่า default', other.religion === 'พุทธ');
  // ตัวควบคุม: ศาสนาใช้ stream แยก — เปิดตารางแล้วชื่อ/ปีเกิด/จังหวัด/ฐานะ/เลขสุ่มโลกถัดไปต้องเท่าเดิม
  const keep = (x) => JSON.stringify([x.name, x.birthYear, x.province, x.cls, x.sex, x.rng.next()]);
  check('ศาสนา: เปิดตารางแล้วค่าอื่นของชีวิตไม่ขยับ (stream แยก)', keep(newLife(31, content)) === keep(newLife(31, onlyMuslim)));
  const allProv = (w) => Object.fromEntries(content.era.birth.regions.flatMap((r) => r.provinces.map((x) => [x.name, w])));
  // สัดส่วน: 70/30 ทุกจังหวัด ต้องใกล้ 0.7 (1500 seed)
  const split = withTable(allProv({ อิสลาม: 7, พุทธ: 3 }));
  let mus = 0;
  for (let i = 0; i < 1500; i++) if (newLife(mixSeed(31, i), split).religion === 'อิสลาม') mus++;
  check('ศาสนา: สัดส่วนที่เกิดใน harness ใกล้ตาราง (0.7 ±0.05)', Math.abs(mus / 1500 - 0.7) < 0.05, `${mus}/1500`);
  // เซฟเก่า: ไม่มีช่อง → repairLife เติมค่าเดียวกับตอนเกิด โหลดกี่ครั้งก็เท่าเดิม
  const old = newLife(31, onlyMuslim);
  delete old.religion;
  repairLife(old, null);
  const old2 = newLife(31, onlyMuslim);
  delete old2.religion;
  repairLife(old2, null);
  check('ศาสนา: เซฟเก่าไม่มีช่อง repairLife ได้ค่าเดียวกับตอนเกิดและซ้ำได้', old.religion === 'อิสลาม' && old2.religion === old.religion);
  // ทายาท: ทางเป็นลูก/สายเลือด (จังหวัดบ้านเดิม) ถือศาสนาของบ้าน · ชีวิตถัดไปได้ค่าเดียวกัน
  const half = withTable(allProv({ อิสลาม: 1, พุทธ: 1 }));
  let kept = 0, child = 0;
  for (let i = 0; i < 120; i++) {
    const { state: parent } = playLife(mixSeed(31, i * 131), half, random);
    const af = playAfterlife(parent, (card, r, a) => (card.kind === 'path' && !card.locked?.[0] ? 0 : random(card, r, a)));
    if (af.path !== 'child' || !af.heir || af.heir.province !== parent.province) continue;
    child++;
    if (af.heir.religion === parent.religion && nextLife(af).religion === parent.religion) kept++;
  }
  check('ศาสนา: ทายาททางเป็นลูก/สายเลือดถือศาสนาของบ้าน', child > 0 && kept === child, `${kept}/${child}`);
}

// รับบุตรบุญธรรม (ใบ 99 B114 ข้อ 147 160): op add child + adopted + age · เด็กเข้าบ้านเป็น child ทายาทเหมือนลูกทั่วไป · การ์ดขึ้นเฉพาะ ≥30 ไม่มีลูก เงินไม่ตึง
{
  const content = loadContent();
  const E = await import('../src/engine/index.mjs');
  const adopt = (seed, age, { married = false, sex = 'ชาย' } = {}) => {
    const st = newLife(seed, content);
    st.sex = sex;
    st.age = 25;
    if (married) applyFamily(st, { sets_flags: ['married'], family: [{ add: 'spouse' }] });
    // ธงคู่นอกใจเปิดไว้ — ลูกที่เกิดช่วงนี้ถูกทอยว่าไม่ใช่ลูกเรา · ลูกบุญธรรมต้องไม่ถูกทอย
    st.flags.spouse_cheated = true;
    st.flagAge.spouse_cheated = 34;
    st.age = 35;
    applyFamily(st, { sets_flags: ['has_kids'], family: [{ add: 'child', adopted: true, age }] });
    return st;
  };
  const stA = adopt(9100, 9, { married: true });
  const kidA = stA.kin.find((m) => m.role === 'child');
  check('ใบ 99 รับเด็กโต: เข้าบ้านเป็น child อายุตามที่เลือก · จด adopted/adoptAge · by = คู่ตอนรับ', !!kidA && kidA.adopted === true && kidA.adoptAge === 9 && E.memberAge(stA, kidA) === 9 && kidA.by === E.spouseOf(stA).id);
  check('ใบ 99 ลูกบุญธรรมไม่ผ่านการทอยลูกคนอื่น (ธงคู่นอกใจเปิด) · ธง has_kids ติด · นับเป็นลูกที่ยังอยู่ 1', kidA.notMine === undefined && stA.flags.has_kids === true && E.livingChildren(stA) === 1);
  const stB = adopt(9101, 2);
  const kidB = stB.kin.find((m) => m.role === 'child');
  check('ใบ 99 รับเด็กเล็กตอนโสด: อายุ 2 · by = null (ไม่มีคู่) · ไม่มีคู่ในบ้าน', E.memberAge(stB, kidB) === 2 && kidB.by === null && !stB.kin.some((m) => m.role === 'spouse'));
  // ทายาท: เด็กโตรับตอน 35 อายุ 9 → ตอนเรา 44 เด็กอายุ 18 อยู่ในช่วง HEIR_AGE ให้เลือกเล่นต่อสายเลือดได้
  stA.age = 44;
  const heirs = E.heirCandidates(stA);
  check('ใบ 99 ลูกบุญธรรมเป็นทายาท: เด็กอายุ 18 อยู่ในรายชื่อทายาทสายเลือด', heirs.length === 1 && heirs[0].id === kidA.id && heirs[0].age === 18);
  const single = content.events.find((e) => e.id === 'fam_adopt_single_01');
  const couple = content.events.find((e) => e.id === 'fam_adopt_couple_01');
  const base = (over = {}, married = false) => {
    const st = newLife(9102, content);
    st.age = 35;
    st.money = 1e8;
    if (married) applyFamily(st, { sets_flags: ['married'], family: [{ add: 'spouse' }] });
    return Object.assign(st, over);
  };
  const gate = (e, st) => whenOk(st, e.when);
  check('ใบ 99 การ์ดโสด: ออกที่ 35 ไม่มีลูก เงินพอ · ไม่ออกเมื่ออายุ 29 · มีลูกแล้ว · ติดหนี้ · เงินตึง · มีคู่',
    gate(single, base()) === true && gate(single, base({ age: 29 })) === false && gate(single, (() => { const s = base(); s.flags.has_kids = true; return s; })()) === false
      && gate(single, (() => { const s = base(); s.flags.in_debt = true; return s; })()) === false && gate(single, base({ money: 0 })) === false && gate(single, base({}, true)) === false);
  check('ใบ 99 การ์ดมีคู่: ออกเมื่อคู่อยู่ด้วยกัน · ไม่ออกเมื่อไม่มีคู่ · แยกทาง',
    gate(couple, base({}, true)) === true && gate(couple, base()) === false && gate(couple, (() => { const s = base({}, true); s.kin.find((m) => m.role === 'spouse').status = 'apart'; return s; })()) === false);
}

// แต่งครั้งแรกหลัง 30 (ใบ 100 B114 ข้อ 159 169): การ์ดคนโสด 31–50 · น้ำหนักลดตามอายุ · ตอบรับ = ธง married + คู่เข้าบ้าน + จดอายุตอนแต่ง · ไม่ออกเมื่อมีคู่แล้ว
{
  const content = loadContent();
  const ids = ['late_wed_work_35_01', 'late_wed_work_45_01', 'late_wed_mid_01'];
  const evs = ids.map((id) => content.events.find((e) => e.id === id));
  const at = (age, over = {}) => {
    const st = newLife(9200, content);
    st.age = age;
    return Object.assign(st, over);
  };
  // การ์ดแต่งหลัง 30 ต้องมีแฟนคบ ≥1 ปี (ใบ 174) · ใส่แฟนที่คบมาปีหนึ่งก่อนเช็กช่วงวัย
  const lovers = (age) => { const q = newLife(9200, content); q.age = age - 1; applyFamily(q, { family: [{ add: 'partner' }] }); return q.kin.filter((m) => m.role === 'partner'); };
  const open = (age, over) => evs.map((e) => whenOk(Object.assign(at(age, over), { kin: [...at(age, over).kin, ...lovers(age)] }), e.when));
  const pick = (a) => JSON.stringify(open(a));
  check('ใบ 100 การ์ดแต่งหลัง 30 ครบ 3 ใบ', evs.every(Boolean));
  check('ใบ 100 ออกเฉพาะช่วงวัยของใบ: 35 → ใบแรก · 36 และ 45 → ใบสอง · 46 และ 50 → ใบสาม · 30 และ 51 ไม่ออกเลย',
    pick(35) === '[true,false,false]' && pick(36) === '[false,true,false]' && pick(45) === '[false,true,false]' && pick(46) === '[false,false,true]' && pick(50) === '[false,false,true]' && pick(30) === '[false,false,false]' && pick(51) === '[false,false,false]');
  check('ใบ 100 น้ำหนักลดตามอายุ: 35 > 45 > กลางคน', evs[0].weight > evs[1].weight && evs[1].weight > evs[2].weight);
  const wedSt = at(35);
  const yes = evs[0].choices.find((c) => c.id === 'marry_now');
  applyFamily(wedSt, { family: [{ add: 'partner' }] });
  applyFamily(wedSt, { sets_flags: yes.sets_flags, family: yes.family });
  check('ใบ 100 ตอบรับตอนโสดอายุ 35: ธง married ติด · คู่เข้าบ้าน · จดอายุแต่ง 35 · ไม่มีการ์ดชุดนี้ซ้ำหลังแต่ง',
    wedSt.flags.married === true && wedSt.flagAge.married === 35 && wedSt.kin.some((m) => m.role === 'spouse' && m.alive) && evs.every((e) => !whenOk(wedSt, e.when)));
  const decline = evs[0].choices.filter((c) => !c.sets_flags?.includes('married'));
  check('ใบ 100 ตัวเลือกที่ไม่ตอบรับไม่ตั้งธง married (ต้องเหลือ ≥3 ทาง ให้ผู้เล่นไม่แต่งได้)', decline.length >= 3);
  const wd = JSON.parse(readFileSync(new URL('../data/first-marriage-age.json', import.meta.url), 'utf8'));
  check('ใบ 100 data/first-marriage-age.json: 4 ช่วงยุคต่อกันไม่ทับ ครอบ 2500–2650 · ชายแต่งช้ากว่าหญิงทุกช่วง · 2560+ ยืมค่า 2550–59 (carry)', wd.bands.length === 4 && wd.bands[0].from === 2500 && wd.bands.at(-1).to === 2650 && wd.bands.every((b, i, a) => b.male > b.female && (i === 0 || b.from === a[i - 1].to + 1)) && wd.bands[3].carry === true && wd.bands[3].male === wd.bands[2].male && wd.bands[3].female === wd.bands[2].female);
}

// 05a ผู้นำท้องถิ่น: บันไดรวบผู้ใหญ่บ้าน/กำนัน · ชนะแล้วได้ชื่อย่อยแบบสุ่ม · หัวหน้าพรรคเป็นช่องว่างที่ชิงข้าม · เซฟเลขขั้นเก่าแปลงตอนโหลด
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const steps = content.era.careers.office.steps;
  const subs = new Set();
  for (let i = 0; i < 60; i++) {
    const st = newLife(mixSeed(5, i), content);
    st.age = 40;
    E.setOffice(st, 0);
    subs.add(st.office.sub);
  }
  check('ผู้นำท้องถิ่น: บันได 5 ขั้น ไม่มีขั้นกำนันแยก · ชนะได้ทั้งผู้ใหญ่บ้านและกำนัน (60 ชีวิต)', steps.length === 5 && steps[0].name === 'ผู้นำท้องถิ่น' && !steps.some((s) => s.name === 'กำนัน') && subs.has('ผู้ใหญ่บ้าน') && subs.has('กำนัน') && subs.size === 2, `${steps.map((s) => s.name).join(' → ')} · ${[...subs].join(' ')}`);
  const st = newLife(mixSeed(5, 1), content);
  st.ses = 'rural';
  st.age = 40;
  const winText = E.officeCard(st).choices[0].outcomes[0].text;
  E.setOffice(st, 0);
  const sub = st.office.sub;
  st.age += 4;
  E.setOffice(st, 0);
  const kept = st.office.sub === sub;
  const name = E.rankName(st);
  const upCard = E.officeCard(st);
  st.office = { rank: 2, since: st.age, next: st.age };
  const mpCard = E.officeCard(st);
  check('ผู้นำท้องถิ่น: การ์ดบอกชื่อย่อยตรงผล · รักษาตำแหน่งชื่อเดิม · ป้าย "ผู้นำท้องถิ่น (…)" · ชิงต่อ = นายก อบต. · ส.ส. ชิงข้ามช่องหัวหน้าพรรคไปนายกฯ', winText.endsWith(sub) && kept && name.endsWith(`ผู้นำท้องถิ่น (${sub})`) && upCard.id === 'office_1' && upCard.choices[0].text.includes('นายก อบต.') && mpCard.id === 'office_4' && mpCard.choices[0].outcomes[0].effects.office === 4, `${winText} · ${name} · ${upCard.choices[0].text} · ${mpCard.id}`);

  // เซฟเก่า: กำนัน (ขั้น 1 เดิม) · ตำแหน่งสูงสุดกำนัน · ผังตระกูลรุ่นก่อนเป็น ส.ส. (ขั้น 3 เดิม) · ค้างการ์ดเลือกตั้งที่ชิงนายก อบต. (ขั้น 2 เดิม)
  let life;
  let card;
  // ชีวิตแรกที่อยู่ถึง 40 (เซฟกลางชีวิตแบบคนนั่งตำแหน่งจริง)
  for (let i = 0; i < 40 && !(life?.age >= 40); i++) {
    life = newLife(mixSeed(5, 100 + i), content);
    card = E.nextCard(life);
    for (let k = 0; k < 300 && life.age < 40 && card.kind !== 'death' && !life.dead; k++) { if (card.choices?.length) E.choose(life, openChoices(card)[0] ?? 0); card = E.nextCard(life); }
    // คนที่เคยโดนจับโกงถูกปลดจากตำแหน่งตอนโหลด (repairLife) จึงใช้ตรวจเรื่องแปลงเลขขั้นไม่ได้
    if (card.kind === 'death' || life.dead || life.flags.caught_fraud) life.age = 0;
  }
  life.office = { rank: 1, since: life.age, next: life.age + 4 };
  life.officeTop = 1;
  life.lineage = [{ gen: 1, name: 'ปู่', sex: 'm', province: life.province, cls: life.cls, age: 70, cause: 'other', standing: [{ age: 70, cls: 3 }], fame: 1, office: 3, broke: false }];
  const v1 = () => { const j = JSON.parse(E.snapshot({ st: life, af: null, card, ui: {} }, content)); delete j.o; return JSON.stringify(j); };
  const pendCard = { id: 'office_2', category: 'society', type: 'A', text: 'ครบวาระกำนันแล้ว', choices: [{ text: 'ลงสมัครนายก อบต.', outcomes: [{ weight: 1, ok: true, text: 'ชนะ', effects: { office: 2 } }] }] };
  const pj = JSON.parse(E.snapshot({ st: life, af: null, card: pendCard, ui: {} }, content));
  delete pj.o;
  const pendBack = E.restore(JSON.stringify(pj), content).card.choices[0].outcomes[0].effects.office;
  const root = E.restore(v1(), content);
  const s = root.st;
  const stale = E.repairLife(s, root.card);
  check('เซฟเก่ากำนัน: โหลดแล้วเป็นผู้นำท้องถิ่น (กำนัน) · ตำแหน่งสูงสุด 0 · ผังตระกูล ส.ส. = 2 · ผลการ์ดค้างชิงนายก อบต. = 1', s.office.rank === 0 && s.office.sub === 'กำนัน' && E.rankName(s).endsWith('ผู้นำท้องถิ่น (กำนัน)') && s.officeTop === 0 && s.lineage[0].office === 2 && pendBack === 1, `${E.rankName(s)} · top ${s.officeTop} · lineage ${s.lineage[0].office} · การ์ดค้าง ${pendBack}`);
  let c = stale ? E.nextCard(s) : root.card;
  const rng = makeRng(7);
  let crash = null;
  try {
    for (let k = 0; k < 400 && c.kind !== 'death'; k++) {
      if (c.choices?.length) { const open = openChoices(c); E.choose(s, open.length ? open[Math.floor(rng.next() * open.length)] : 0); }
      c = E.nextCard(s);
    }
  } catch (e) { crash = String(e).slice(0, 120); }
  check('เซฟเก่ากำนัน: เซฟตอนอายุ 40+ เล่นต่อจนตายไม่พัง', life.age >= 40 && !crash && c.kind === 'death', crash ?? `เซฟอายุ ${life.age} · ตายอายุ ${s.age}`);
  // ตัวควบคุม: ภาพถ่ายรุ่นใหม่ (มี o) ต้องไม่ถูกแปลงซ้ำ — ไม่งั้นเลขขั้นเซฟใหม่เลื่อนลงทุกครั้งที่โหลด
  const again = E.restore(E.snapshot({ st: life, af: null, card, ui: {} }, content), content).st;
  check('  ตัวควบคุม: เซฟรุ่นใหม่โหลดแล้วเลขขั้นเดิม (ไม่แปลงซ้ำ)', again.office.rank === 1 && !again.office.sub && again.lineage[0].office === 3);
  // พ้นตำแหน่งตามอายุ: การ์ดผลต้องพกป้ายหมวด retire (หน้าเล่นเลือกภาพจากป้าย)
  const mid = E.restore(E.snapshot({ st: life, af: null, card, ui: {} }, content), content);
  const old = mid.st;
  old.age = 59;
  old.office = { rank: 0, sub: 'กำนัน', since: 59, next: 70 };
  let bye = mid.card;
  for (let k = 0; k < 200 && bye.kind !== 'death' && !bye.text?.includes('จัดงานเลี้ยงส่ง'); k++) {
    if (bye.choices?.length) E.choose(old, openChoices(bye)[0] ?? 0);
    bye = E.nextCard(old);
  }
  check('ผู้นำท้องถิ่น: อายุ 60 พ้นตำแหน่ง การ์ดผลป้าย retire', bye.text?.includes('ผู้นำท้องถิ่น (กำนัน)') && bye.tag === 'retire' && !old.office, `${bye.tag} · ${bye.text}`);
}

// ใบ 326: ป้ายนิสัยที่สืบมาบนการ์ดเปิดชีวิต · ขึ้นเฉพาะทายาทที่ได้แต้มจริง (ตัวควบคุม: พ่อแม่ไม่มีนิสัย · เริ่มเกินอายุล็อก · แต้ม 0)
{
  const { introCard } = await import('../src/engine/intro.mjs');
  const content = loadContent();
  const bot = Object.values(BOTS)[0];
  const { heir } = playAfterlife(playLife(mixSeed(1, 326), content, bot).state, bot);
  const born = (nature) => newLife(mixSeed(1, 327), content, { ...heir, nature, start: undefined });
  const chip = (st) => st.due.find((c) => c.kind === 'intro')?.heirNature;
  const got = born('bold');
  check('ใบ 326 ทายาทที่ได้แต้มนิสัย: การ์ดเปิดชีวิตมีป้ายคำระดับ ไม่มีเลข', chip(got)?.startsWith(`นิสัยที่ติดมา: ${content.nature.natures.bold.name} · จาง ๆ`) && got.naturePts?.bold > 0 && !/\d/.test(chip(got)), String(chip(got)));
  check('ใบ 326 ตัวควบคุม: พ่อแม่ไม่มีนิสัย = ไม่มีช่องป้าย', !('heirNature' in born(undefined).due.find((c) => c.kind === 'intro')));
  const late = { ...got, age: content.nature.nature_age + 1 };
  check('ใบ 326 ตัวควบคุม: เริ่มเกินอายุล็อกนิสัย (ไม่ได้แต้ม) = ไม่มีป้าย', introCard(late, { ...heir, nature: 'bold' }).heirNature === undefined);
  const keep = content.nature.heir_nature;
  content.nature.heir_nature = 0;
  check('ใบ 326 ตัวควบคุม: heir_nature 0 = ไม่มีป้าย', chip(born('bold')) === undefined);
  content.nature.heir_nature = keep;
}

// ใบ 29 วาระตามกฎหมาย: ผู้นำท้องถิ่นไม่มีเลือกตั้งซ้ำ · แพ้ตอนมีตำแหน่งได้ลงขั้นเดิมรอบหน้า · นายกฯ รวมไม่เกิน 8 ปี
// บอทนักการเมืองลงสมัคร/ลงรักษาทุกครั้งที่กดได้ (ไม่ซื้อเสียง) — บอทสุ่มแทบไม่อยู่ถึงครบวาระ ตัวนับจึงว่างเปล่าแล้วผ่านเงียบ
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const top = content.era.careers.office.steps.length - 1;
  const txt = (c) => String(c?.text ?? c);
  const pol = (card, rng, h) => {
    if (/^office_\d/.test(card.id ?? '')) {
      const i = card.choices.findIndex((c, k) => !card.locked?.[k] && /^(ลงสมัคร|ลงรักษา)/.test(txt(c)) && !txt(c).includes('ซื้อเสียง'));
      if (i >= 0) return i;
    }
    return random(card, rng, h);
  };
  let localCards = 0, localKeep = 0, lost = 0, rerunRun = 0, pmLives = 0, maxPm = 0;
  for (let i = 0; i < 60; i++) {
    const seed = mixSeed(429, i);
    const st = newLife(seed, content);
    st.gates = [OFFICE_GATE];
    const pmAges = new Set();
    let back = false;
    playLife(seed, content, pol, (c, s) => {
      if (s.office?.rank === top) pmAges.add(s.age);
      if (s.officeBack?.rank >= 0 && !back) { back = true; lost++; }
      if (!/^office_\d/.test(c.id ?? '')) return;
      if (s.office && content.era.careers.office.steps[s.office.rank].subs) { localCards++; if (c.choices.some((x) => txt(x).startsWith('ลงรักษา'))) localKeep++; }
      if (!s.office && s.officeBack?.rank >= 0 && c.choices.some((x, k) => !c.locked?.[k] && txt(x).startsWith('ลงสมัคร'))) rerunRun++;
    }, st);
    if (pmAges.size) { pmLives++; maxPm = Math.max(maxPm, pmAges.size); }
  }
  check('ใบ 29 ผู้นำท้องถิ่น: ครบรอบมีแค่ใบชิงนายก อบต. ไม่มีปุ่มลงรักษาตำแหน่ง (60 ชีวิตบอทนักการเมือง)', localCards > 0 && localKeep === 0, `ใบของผู้นำท้องถิ่น ${localCards} · มีปุ่มรักษา ${localKeep}`);
  check('ใบ 29 แพ้ตอนมีตำแหน่ง → พ้น → รอบหน้าได้ใบลงสนามที่แพ้ที่กดลงสมัครได้', lost > 0 && rerunRun > 0, `ชีวิตที่แพ้ ${lost} · ใบลงใหม่ ${rerunRun}`);
  check('ใบ 29 นายกฯ ไม่เกิน 8 ปีในชีวิตไหน', maxPm <= E.OFFICE.cap, `ชีวิตที่เป็นนายกฯ ${pmLives} · นานสุด ${maxPm} ปี`);

  // สนามลงใหม่ = สนามที่แพ้: ลาออกชิงขั้นบนแล้วแพ้ = คิวขั้นบน · ตัวควบคุม: แพ้ตอนรักษาตำแหน่ง = คิวขั้นเดิม
  const steps = content.era.careers.office.steps;
  const mp = steps.findIndex((s) => s.full && !s.vacant);
  const loseOf = (card, re) => card.choices.find((c) => re.test(txt(c)))?.outcomes?.find((o) => !o.ok)?.effects;
  const u = newLife(mixSeed(431, 1), content);
  u.ses = 'rural';
  u.age = 40;
  E.setOffice(u, 0);
  const localUp = loseOf(E.officeCard(u), /^ลงสมัคร.*ผลงาน/)?.rerun;
  E.setOffice(u, mp);
  const mpCard = E.officeCard(u);
  const mpUp = loseOf(mpCard, /^ลงสมัคร.*ผลงาน/)?.rerun;
  const mpKeep = loseOf(mpCard, /^ลงรักษา/)?.rerun;
  check('ใบ 29 แพ้ตอนลาออกชิงขั้นบน = รอบหน้าลงขั้นบนนั้น (ผู้นำท้องถิ่น→นายก อบต. · ส.ส.→นายกฯ) · ตัวควบคุม: แพ้รักษา ส.ส. = ลง ส.ส.', localUp === 1 && mpUp === top && mpKeep === mp, `ท้องถิ่น ${localUp} · ส.ส. ชิงขึ้น ${mpUp} · ส.ส. รักษา ${mpKeep}`);

  // ไม่ลงบนใบลงใหม่ = ปิดสายทั้งชีวิต: ไม่มีใบการเมืองอีกแม้คอนเน็คชั่นสูงทุกปีจนพ้นวัยลงสมัคร
  E.setOffice(u, -1);
  E.officeLost(u, 1);
  u.workFrom = 20;
  u.network = 90;
  u.age = u.officeBack.at;
  const backCard = E.officeCard(u);
  const decline = backCard.choices.find((c) => txt(c).startsWith('ไม่ลงแล้ว'));
  E.setOffice(u, decline.effects.office);
  if (decline.effects.rerun !== undefined) E.officeLost(u, decline.effects.rerun);
  let reopened = 0;
  for (; u.age <= E.OFFICE.ageTo; u.age++) if (E.officeDue(u)) reopened++;
  check('ใบ 29 ใบลงใหม่ตรงสนาม + กด "ไม่ลงแล้ว" ปิดสาย: ไม่มีใบการเมืองอีกทั้งชีวิต', backCard.text.includes(steps[1].name) && decline.effects.rerun === -1 && reopened === 0, `${backCard.text} · ใบที่ออกอีก ${reopened}`);

  // บังคับเส้นนายกฯ: ชนะวาระแรกแล้วลงรักษาทุกครั้ง — ครบ 8 ปีต้องพ้นด้วยการ์ดผล ไม่ใช่ใบเลือกตั้งใบที่ 3 · ชวนลงอีกไม่ได้
  let pm = null, endCard = null, pmYears = 0;
  for (let i = 0; i < 40 && !endCard; i++) {
    const seed = mixSeed(430, i);
    const st = newLife(seed, content);
    st.ses = 'rural';
    let c = nextCard(st);
    for (let k = 0; k < 400 && st.age < 40 && c.kind !== 'death'; k++) { if (c.choices?.length) choose(st, openChoices(c)[0] ?? 0); c = nextCard(st); }
    if (c.kind === 'death' || st.age < 40) continue;
    E.setOffice(st, top);
    const from = st.age;
    const rng = makeRng(seed);
    for (let k = 0; k < 400 && c.kind !== 'death' && st.age < 60; k++) {
      if (c.text?.includes('พ้นตำแหน่งตามกฎหมาย')) { endCard = c; pm = st; pmYears = st.age - from; break; }
      if (c.choices?.length) {
        const keep = /^office_\d/.test(c.id ?? '') ? c.choices.findIndex((x, j) => !c.locked?.[j] && txt(x).startsWith('ลงรักษา')) : -1;
        const open = openChoices(c);
        choose(st, keep >= 0 ? keep : open.length ? open[Math.floor(rng.next() * open.length)] : 0);
      }
      // บังคับชนะเลือกตั้งรอบสอง: ตำแหน่งหลุดเพราะแพ้ = ตั้งกลับ (วัดเพดานปี ไม่ได้วัดโอกาสชนะ)
      if (!st.office && st.officeBack?.rank === top && st.topTerms === 1) E.setOffice(st, top);
      c = nextCard(st);
    }
  }
  check('ใบ 29 นายกฯ ครบ 8 ปี: การ์ดผลพ้นตำแหน่ง · ป้าย retire · ปิดสาย (ชวนลงอีกไม่ได้)', !!endCard && endCard.tag === 'retire' && pmYears === E.OFFICE.cap && !pm.office && pm.officeBack?.rank === -1 && !E.officeDue(pm), `${endCard?.text} · ${pmYears} ปี`);
}

// tld 35 ทะเบียนพรรค: บอทมาตรฐานไม่ได้ตำแหน่ง จึงบังคับพรรค ภาค และขั้น · ทุกตัวคูณมีตัวควบคุมไม่มีพรรค/นอกภาค
{
  const E = await import('../src/engine/index.mjs');
  const { loadParties } = await import('../src/node/load.mjs');
  const content = loadContent();
  const reg = content.era.careers.office.parties;
  const steps = content.era.careers.office.steps;
  const top = steps.length - 1;
  const mp = E.mpRank(steps);
  const IN = { pheuathaithai: 'เหนือ', kaoklaikwa: 'กรุงเทพฯ และปริมณฑล', prachapat: 'ใต้', chaonakaona: 'กลาง' };
  const OUT = { pheuathaithai: 'ใต้', kaoklaikwa: 'เหนือ', prachapat: 'กลาง', chaonakaona: 'กรุงเทพฯ และปริมณฑล' };
  const make = (party, rank = -1, region = 'กลาง', seed = mixSeed(3501, 1)) => {
    const st = newLife(seed, content);
    Object.assign(st, { ses: 'rural', age: 40, region, network: 50, relations: 50, happiness: 50 });
    if (rank >= 0) E.setOffice(st, rank);
    if (party) E.joinParty(st, party);
    return st;
  };
  const pick = (st, re) => E.officeCard(st).choices.find((c) => re.test(String(c.text)));
  const winW = (st, re) => pick(st, re).outcomes.find((o) => o.ok).weight;
  const RUN = /^ลงสมัคร.*ผลงาน/, BUY = /^ลงสมัคร.*ซื้อเสียง/, KEEP = /^ลงรักษา/, WISH = /^ไหว้ขอพร/;
  const ratio = (party, rank, region, re, tweak = () => {}) => {
    const st = make(party, rank, region);
    tweak(st);
    return winW(st, re) / winW(make(null, rank, region), re);
  };

  const want = { pheuathaithai: 1.5, kaoklaikwa: 1.5, prachapat: 1.5, chaonakaona: 1.25 };
  const badWin = [];
  for (const [id, mul] of Object.entries(want)) for (const [rank, re] of [[1, RUN], [1, BUY], [mp, KEEP]]) {
    if (!near(ratio(id, rank, IN[id], re), mul)) badWin.push(`${id} ในภาค ${re}`);
    if (!near(ratio(id, rank, OUT[id], re), 1)) badWin.push(`${id} นอกภาค ${re}`);
  }
  check('tld 35 น้ำหนักชนะ ส.ส. ในภาค ×1.5 (ชาวนา ×1.25) · นอกภาค ×1 · ลงสมัคร แจกเงิน และรักษาเก้าอี้', badWin.length === 0, badWin.join(' · '));
  const pmMove = reg.list.filter((p) => [[mp, RUN], [top, KEEP], [top, WISH]].some(([rank, re]) => !near(ratio(p.id, rank, IN[p.id], re, (s) => Object.assign(s.party, { terms: 5, streak: 5 })), 1)));
  const localMove = reg.list.filter((p) => !near(ratio(p.id, 0, IN[p.id], RUN), 1));
  check('tld 35 สนามนายกฯ กับสนามท้องถิ่นไม่ขยับทุกพรรค', pmMove.length === 0 && localMove.length === 0, [...pmMove, ...localMove].map((p) => p.id).join(' '));

  const byTerms = [0, 1, 2, 3, 6].map((terms) => ratio('prachapat', mp, 'ใต้', KEEP, (s) => { s.party.terms = terms; }) / 1.5);
  check('tld 35 ประชาปัตย์ลดตามวาระที่อยู่พรรค 1 → 0.9 → 0.8 → ค้าง 0.7', [1, 0.9, 0.8, 0.7, 0.7].every((v, i) => near(byTerms[i], v)), byTerms.map(f2).join(' '));

  // นับวาระผ่าน setOffice จริง: แพ้แล้วกลับมาชนะ = วาระติดนับใหม่ แต่วาระรวมไม่หาย
  const s = make('phalangprachachuen', 1);
  const seen = [];
  for (const r of [mp, mp, -1, mp, top, mp]) { E.setOffice(s, r); seen.push(`${s.party.terms}/${s.party.streak}`); }
  const bored = [0, 1, 2, 3].map((streak) => ratio('phalangprachachuen', mp, 'กลาง', KEEP, (x) => { x.party.streak = streak; }));
  check('tld 35 นับวาระ/วาระติด: แพ้หรือไปเป็นนายกฯ = วาระติดนับใหม่ · ครบ 2 วาระติด ×0.7', seen.join(' ') === '1/1 2/2 2/0 3/1 4/0 5/1' && [1, 1, 0.7, 0.7].every((v, i) => near(bored[i], v)), `${seen.join(' ')} · ${bored.map(f2).join(' ')}`);
  E.joinParty(s, 'khonbanrao');
  const lone = make(null, 1);
  E.setOffice(lone, mp);
  check('tld 35 ย้ายพรรค = นับใหม่ทั้งคู่ · ไม่มีพรรค = ไม่มีช่อง party', s.party.terms === 0 && s.party.streak === 0 && !('party' in lone));

  const cost = (party, rank, re) => pick(make(party, rank), re).requires.money.amount;
  const cut = [[1, RUN], [0, RUN], [1, BUY]].map(([rank, re]) => cost('phalangprachachuen', rank, re) / cost(null, rank, re));
  check('tld 35 ค่าหาเสียง ×0.5 เฉพาะสนามระดับชาติ · ท้องถิ่นกับเงินซื้อเสียงไม่ลด', near(cut[0], 0.5) && near(cut[1], 1) && near(cut[2], 1), cut.map(f2).join(' '));
  const pay = (party, rank) => E.officePay(make(party, rank), 2560);
  check('tld 35 เงินตำแหน่งชาวนาก้าวหน้า ×0.8 เฉพาะระดับชาติ', near(pay('chaonakaona', mp) / pay(null, mp), 0.8) && near(pay('chaonakaona', 1) / pay(null, 1), 1) && near(pay('khonbanrao', mp) / pay(null, mp), 1));

  // ผลตอนเริ่มวาระต้องเท่าผลการ์ดระดับเดียวกัน · ขั้นท้องถิ่นไม่ได้ผล
  const after = (party, office, extra) => {
    const st = make(party, 1);
    E.applyEffects(st, { office });
    if (extra) E.applyEffects(st, extra);
    return [st.network, st.relations, st.happiness].join();
  };
  const terms = { phumjaithuathai: { network: 2, relations: -1 }, ruamchat: { happiness: -1 }, khonbanrao: { happiness: 1 } };
  const badTerm = reg.list.filter((p) => after(p.id, mp) !== after(null, mp, terms[p.id]) || after(p.id, 1) !== after(null, 1) || (terms[p.id] && after(p.id, mp) === after(null, mp)));
  check('tld 35 ผลต่อวาระลงตอนได้ตำแหน่งระดับชาติเท่านั้น', badTerm.length === 0, badTerm.map((p) => p.id).join(' '));

  let hit = 0, twice = 0, other = 0, local = 0, pm = 0;
  const N = 4000, ages = new Set(), perTerm = [0, 0, 0, 0];
  const d = make('pheuathaithai', mp), dOther = make('khonbanrao', mp), dLocal = make('pheuathaithai', 1), dPm = make('pheuathaithai', top);
  const all = [d, dOther, dLocal, dPm];
  const rngBefore = d.rng.state;
  for (let i = 0; i < N; i++) {
    let n = 0;
    const since = 40 + (i % 4) * E.OFFICE.term;
    for (const x of all) { x.seed = mixSeed(3502, i >> 2); x.office.since = since; }
    for (let y = 0; y <= E.OFFICE.term; y++) {
      for (const x of all) x.age = since + y;
      if (E.partyDissolveDue(d, E.OFFICE.term)) { n++; ages.add(y); }
      if (E.partyDissolveDue(dOther, E.OFFICE.term)) other++;
      if (E.partyDissolveDue(dLocal, E.OFFICE.term)) local++;
      if (E.partyDissolveDue(dPm, E.OFFICE.term)) pm++;
    }
    if (n) { hit++; perTerm[i % 4]++; }
    if (n > 1) twice++;
  }
  const years = [...ages].sort().join();
  check('tld 35 ยุบพรรคราว 20% ทุกวาระ ปีที่ 1–3 ครั้งเดียว ไม่ดึงเลขสุ่มของชีวิต · พรรคอื่น ขั้นท้องถิ่น และนายกฯ ไม่โดน', Math.abs(hit / N - 0.2) < 0.03 && perTerm.every((v) => Math.abs(v / (N / 4) - 0.2) < 0.05) && twice + other + local + pm === 0 && years === '1,2,3' && d.rng.state === rngBefore, `${f2((hit / N) * 100)}% · รายวาระ ${perTerm.join(' ')} · ปี ${years}`);

  // เดินปีจริงจนการ์ดผลออก
  let gone = null, saved = null;
  for (let i = 0; i < 60 && !gone; i++) {
    const st = newLife(mixSeed(3503, i), content);
    let c = nextCard(st);
    for (let k = 0; k < 400 && st.age < 40 && c.kind !== 'death'; k++) { if (c.choices?.length) choose(st, openChoices(c)[0] ?? 0); c = nextCard(st); }
    if (c.kind === 'death' || st.age < 40) continue;
    E.setOffice(st, mp);
    E.joinParty(st, 'pheuathaithai');
    saved ??= JSON.stringify(restore348(snapshot348({ st }, content), content).st.party);
    for (let k = 0; k < 80 && c.kind !== 'death' && st.office && st.age < st.office.since + E.OFFICE.term; k++) {
      if (c.text?.includes('ยุบพรรคเพื่อไทไท')) { gone = { text: c.text, rank: st.office.rank, party: 'party' in st }; break; }
      if (c.choices?.length) choose(st, openChoices(c)[0] ?? 0);
      c = nextCard(st);
    }
  }
  check('tld 35 เดินปีจริง: การ์ดยุบพรรคออก ยังเป็น ส.ส. ไม่มีพรรค', gone?.rank === mp && gone.party === false && gone.text.includes('ส.ส.'), gone?.text);
  check('tld 35 เซฟแล้วโหลด: ช่องพรรคเท่าเดิม', saved === JSON.stringify({ id: 'pheuathaithai', terms: 0, streak: 0 }), saved);
  // การ์ดเลื่อนขั้นออกก่อนการ์ดยุบพรรคในปีเดียวกัน: ฝากซองแล้วถูกจับ = พ้น ส.ส. ใบที่รออยู่จึงห้ามบอกว่ายังเป็น ส.ส.
  const promoYear = (i, caught) => {
    const st = newLife(mixSeed(3504, i), content);
    let c = nextCard(st);
    for (let k = 0; k < 400 && st.age < 40 && c.kind !== 'death'; k++) { if (c.choices?.length) choose(st, openChoices(c)[0] ?? 0); c = nextCard(st); }
    if (c.kind === 'death' || st.age < 40) return null;
    E.setOffice(st, mp);
    E.joinParty(st, 'pheuathaithai');
    Object.assign(st, { workFrom: st.workFrom ?? 22, ladder: { id: 'private', rank: 0, since: st.age, prog: 0, from: st.age } });
    const said = (x) => !!x.text?.includes('ยุบพรรคเพื่อไทไท');
    for (let k = 0; k < 80 && c.kind !== 'death' && st.office && st.age < st.office.since + E.OFFICE.term; k++) {
      if (st.pending?.id?.startsWith('promo_') && st.queue.some(said)) {
        const real = st.pending.choices.flatMap((x) => x.outcomes ?? []);
        const outcome = real.find((o) => !!o.sets_flags?.includes('caught_fraud') === caught && !o.ok);
        st.pending = { ...st.pending, choices: [{ text: 'x', outcomes: [outcome] }] };
        choose(st, 0);
        const { age } = st;
        const seen = [];
        for (let n = 0; n < 40; n++) { const x = nextCard(st); if (x.kind === 'death' || st.age !== age) break; seen.push(x); if (x.choices?.length) choose(st, openChoices(x)[0] ?? 0); }
        return { office: !!st.office, said: seen.some(said), ousted: seen.some((x) => x.text?.includes('ต้องพ้นตำแหน่ง')) };
      }
      if (c.choices?.length) choose(st, openChoices(c)[0] ?? 0);
      if (st.ladder) st.ladder.prog = 99;
      c = nextCard(st);
    }
    return null;
  };
  const both = [];
  for (let i = 0; i < 600 && both.length < 3; i++) { const jailed = promoYear(i, true); if (jailed) both.push([jailed, promoYear(i, false)]); }
  check('tld 35 ถูกจับโกงก่อนการ์ดยุบพรรคปีเดียวกัน: ใบยุบพรรคไม่ออก · ตัวควบคุมไม่ถูกจับยังออก', both.length === 3 && both.every(([a, b]) => !a.office && a.ousted && !a.said && b.office && b.said && !b.ousted), JSON.stringify(both));

  const raw = JSON.parse(readFileSync(new URL('../data/parties.json', import.meta.url), 'utf8'));
  const falls = (edit) => { const x = structuredClone(raw); edit(x); try { loadParties(x); return false; } catch { return true; } };
  const wrong = [(x) => { x.parties[0].good.win.regions[0] = 'อีสาน'; }, (x) => { x.parties[0].bad = { luck: 1 }; }, (x) => { x.parties[0].good.pay = 1; }, (x) => { x.reserve[0] = x.parties[0].name; }];
  check('tld 35 ทะเบียน 8 + สำรอง 6 · ภาคผิด คีย์แปลก ข้อดี 2 ข้อ ชื่อซ้ำ = ตกตอนโหลด', reg.list.length === 8 && reg.reserve.length === 6 && !falls(() => {}) && wrong.every(falls));
}

// tld 38 ระดับชุมชน: บังคับตำแหน่ง โครงการ และปี · ทุกข้อมีตัวควบคุม (โกง · ส.ส. · ไม่มีตำแหน่ง · ไม่โดนคดี)
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const steps = content.era.careers.office.steps;
  const mp = E.mpRank(steps);
  const make = (rank = -1, seed = mixSeed(3801, 1)) => {
    const st = newLife(seed, content);
    Object.assign(st, { age: 40, workFrom: 20, occupation: content.era.finance.occupations[0].id, network: 50, relations: 50, happiness: 50, knowledge: 80 });
    if (rank >= 0) E.setOffice(st, rank);
    return st;
  };
  const years = (st, n) => {
    const ups = [];
    for (let i = 0; i < n; i++) {
      const up = E.commYear(st);
      if (up) ups.push(`${st.comm.years}:${up.name}`);
      st.age++;
    }
    return ups;
  };
  const HONEST = /^ทำตามแบบ/, SELF = /^ออกแบบเอง/, SKIM = /^ฮั้วประมูล/;
  const build = (st, re) => E.applyEffects(st, E.budgetCard(st).choices.find((c) => re.test(String(c.text))).effects);

  // เกณฑ์: ขาดโครงการหรือปีอย่างใดอย่างหนึ่งไม่ขึ้น · เงินไม่ขยับตอนขึ้นขั้น
  const a = make(1), one = make(1), none = make(1);
  build(a, HONEST);
  const upA = years(a, 4);
  build(a, SELF);
  const cash = a.money;
  upA.push(...years(a, 5));
  build(one, HONEST);
  check('tld 38 ขึ้นขั้น: 1 โครงการ + 4 ปี = ตำบล · 2 โครงการ + 8 ปี = ตำบลต้นแบบ · ไม่ใช้เงิน', upA.join(' ') === '4:ตำบล 8:ตำบลต้นแบบ' && a.money === cash, upA.join(' '));
  check('tld 38 โครงการเดียว 12 ปีค้างตำบล · ไม่มีโครงการค้างหมู่บ้าน', years(one, 12).join(' ') === '4:ตำบล' && years(none, 12).length === 0 && E.commLevel(none).name === 'หมู่บ้าน');

  // โครงการที่ไม่นับยังถูกจดใน st.projects ให้การ์ดผลย้อนอ้าง
  const crook = make(1), national = make(mp);
  build(crook, SKIM);
  build(national, HONEST);
  const upBad = [...years(crook, 12), ...years(national, 12)];
  check('tld 38 โครงการโกงไม่นับแม้พ้น 8 ปี · โครงการของ ส.ส. ไม่นับ ไม่มีช่อง comm', upBad.length === 0 && Object.keys(crook.projects).length === 1 && Object.keys(national.projects).length === 1 && !('comm' in national), upBad.join(' '));

  one.age = a.age;
  const full = E.scaled(a, steps[1].pay, a.birthYear + a.age);
  const half = E.commPay(one) / full;
  const inOffice = E.commPay(a) / full;
  const extra = E.monthlyIncome(a) - E.workIncome(a);
  E.setOffice(a, -1);
  const after = E.commPay(a) / full;
  E.setOffice(a, mp);
  const asMp = E.commPay(a) / full;
  E.setOffice(a, -1);
  a.flags.caught_fraud = true;
  check('tld 38 รายได้ชุมชน 50%/100% ของค่าตอบแทน · รวมในรายได้ต่อเดือน · พ้นตำแหน่งหรือไปเป็น ส.ส. เหลือครึ่ง · โดนคดีหลังพ้น = 0', near(half, 0.5) && near(inOffice, 1) && near(extra, full, 0.01) && near(after, 0.5) && near(asMp, 0.5) && E.commPay(a) === 0, [half, inOffice, after, asMp, E.commPay(a)].map(f2).join(' '));

  // ชีวิตเดียวกันต่างแค่ช่อง comm
  const old = (comm, caught) => {
    const st = make();
    Object.assign(st, { age: 65, money: 1e6, retireBase: 1e5, retiredAt: 60, spendLevel: 'normal' });
    if (comm) st.comm = { good: { road: 45, dike: 49 }, years: 8, lvl: 2, pay: steps[1].pay };
    if (caught) st.flags.caught_fraud = true;
    E.stepYear(st);
    return st;
  };
  const rich = old(true);
  const gain = rich.money - old(false).money;
  const wantGain = E.commPay(rich) * 12 * content.era.birth.saveRate;
  check('tld 38 เกษียณแล้วยังได้เงินชุมชนทุกปี · โดนคดี = เท่าคนไม่มีชุมชน', gain > 0 && near(gain, wantGain, 0.01) && near(old(true, true).money, old(false, true).money), `${gain.toFixed(0)} / ${wantGain.toFixed(0)}`);

  const quit = (comm) => {
    const st = make();
    Object.assign(st, { age: 50, money: 0, retireBase: null });
    if (comm) st.comm = { good: { road: 45 }, years: 4, lvl: 1, pay: steps[1].pay };
    E.applyEffects(st, { severance: true, retire: true });
    return st;
  };
  const q1 = quit(true), q0 = quit(false);
  check('tld 38 เงินชดเชยและฐานรายจ่ายเกษียณไม่รวมรายได้ชุมชน', q0.retireBase > 0 && q0.money > 0 && near(q1.retireBase, q0.retireBase) && near(q1.money, q0.money), `${q1.money.toFixed(0)} / ${q0.money.toFixed(0)}`);

  let seen = null, bare = 0, lives = 0;
  for (let i = 0; i < 60 && !seen; i++) {
    const st = newLife(mixSeed(3802, i), content);
    let c = nextCard(st);
    for (let k = 0; k < 400 && st.age < 40 && c.kind !== 'death'; k++) { if (c.choices?.length) choose(st, openChoices(c)[0] ?? 0); c = nextCard(st); }
    lives++;
    if (!st.office && !('comm' in st)) bare++;
    if (c.kind === 'death' || st.age < 40 || st.flags.caught_fraud) continue;
    E.setOffice(st, 1);
    E.applyEffects(st, { project: 'dike', honest: true });
    const texts = [];
    for (let k = 0; k < 120 && c.kind !== 'death' && st.age < 47; k++) {
      if (c.kind === 'result' && c.text === E.COMM.levels[1].text) texts.push(`${c.age}/${c.tag}`);
      if (c.choices?.length) choose(st, openChoices(c)[0] ?? 0);
      // วัดการ์ดขึ้นขั้น ไม่ได้วัดโอกาสชนะเลือกตั้ง
      if (!st.office) E.setOffice(st, 1);
      c = nextCard(st);
    }
    if (st.age >= 47) seen = texts;
  }
  check('tld 38 เดินปีจริง: การ์ดขึ้นเป็นตำบลออกใบเดียว · ไม่มีตำแหน่ง = ไม่มีช่อง comm', seen?.length === 1 && seen[0].endsWith('/good') && bare === lives, `${seen} · ${bare}/${lives}`);

  // ถูกจับโกงจากการ์ดที่มาก่อนในปีเดียวกัน: รายได้ชุมชนหยุดแล้ว ใบขึ้นขั้นที่รออยู่ห้ามบอกว่ามีเงินเข้า
  const rise = (caught) => {
    const st = make(1);
    build(st, HONEST);
    st.comm.years = 3;
    E.stepYear(st);
    const up = (q) => q.filter((c) => c.text === E.COMM.levels[1].text).length;
    const before = up(st.due);
    st.pending = { id: 't38', category: 'work_money', type: 'A', text: 'x', choices: [{ text: 'y', effects: {}, ...(caught && { sets_flags: ['caught_fraud'] }) }] };
    choose(st, 0);
    return [before, up([...st.due, ...st.queue]), E.commPay(st) > 0].join();
  };
  check('tld 38 ถูกจับโกงก่อนการ์ดขึ้นขั้นปีเดียวกัน: ใบขึ้นขั้นถูกทิ้ง · ไม่ถูกจับ = ใบยังอยู่และจ่ายจริง', rise(true) === '1,0,false' && rise(false) === '1,1,true', `${rise(true)} · ${rise(false)}`);

  // เซฟเก่ากู้เฉพาะโครงการที่มีการ์ดผลบวก · เคยเป็น ส.ส. แยกไม่ได้ว่าทำตอนไหน จึงเริ่มนับใหม่
  const back = restore348(snapshot348({ st: one }, content), content).st;
  const legacy = (top) => {
    const st = make(1);
    Object.assign(st, { projects: { road: 41, dike: 42, school: 43 }, officeTop: top, age: 43 });
    st.done.proj_road_thank = true;
    st.scheduled.push({ event: 'proj_dike_thank', at: 60 }, { event: 'proj_school_crack', at: 60 });
    repairLife348(st, null);
    return st;
  };
  const kept = legacy(1), wasMp = legacy(mp);
  const once = JSON.stringify(kept.comm);
  repairLife348(kept, null);
  check('tld 38 เซฟ: ไปกลับเท่าเดิม · เซฟเก่านับเฉพาะโครงการซื่อกับปีของวาระนี้ · ซ่อมซ้ำไม่เพิ่ม · เคยเป็น ส.ส. ไม่เดา', JSON.stringify(back.comm) === JSON.stringify(one.comm) && Object.keys(kept.comm.good).join() === 'road,dike' && kept.comm.years === 3 && JSON.stringify(kept.comm) === once && !('comm' in wasMp), once);
}


// tld 40 การ์ดวางมือ + ทายาทรับขั้น: บังคับตำแหน่งและขั้น · ทางส่งต่อเดินผ่านปรโลกจริง
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const make = ({ age = 55, lvl = 1, rank = 1, comm = {} } = {}) => {
    const st = newLife(mixSeed(4001, 1), content);
    Object.assign(st, { age: age - 5, workFrom: 20, occupation: content.era.finance.occupations[0].id, network: 50 });
    E.setOffice(st, rank);
    Object.assign(st, { age, comm: { good: {}, years: 0, lvl, pay: 20000, ...comm } });
    st.office.next = age + 2;
    return st;
  };
  const due = (o) => !!E.commRetireDue(make(o));
  const electionYear = make();
  electionYear.office.next = electionYear.age;
  check('tld 40 วางมือ: ตำแหน่งท้องถิ่น + ตำบลขึ้นไป + อายุ 55 · ต่ำกว่า หมู่บ้าน เคยถาม หรือปีเลือกตั้ง = ไม่ออก', due() && !due({ age: 54 }) && !due({ lvl: 0 }) && !due({ comm: { asked: true } }) && !E.commRetireDue(electionYear));

  const quit = make(), card = E.commRetireCard(quit), full = E.commPay(quit), mood = quit.happiness, plain = make();
  E.applyEffects(plain, { happiness: 1 });
  E.applyEffects(quit, card.choices[0].effects);
  check('tld 40 กดวางมือ: พ้นตำแหน่ง ปิดสาย สุข +1 รายได้เหลือครึ่ง (ไม่หารซ้ำ) · นับเป็นใบของตำแหน่ง', !quit.office && !E.officeDue(quit) && quit.officeBack.rank === -1 && quit.happiness > mood && quit.happiness === plain.happiness && Math.abs(E.commPay(quit) / full - 0.5) < 1e-9 && E.isOfficeCard(card), `${E.commPay(quit) / full}`);

  const walked = make({ age: 54 });
  walked.age = 54;
  const seen = [];
  for (let i = 0; i < 4 && walked.office; i++) {
    E.stepYear(walked);
    seen.push(...[...walked.due, ...walked.queue].filter((c) => c.ev?.id.startsWith('office_retire_')).map((c) => c.age));
    walked.due = [];
    walked.queue = [];
  }
  check('tld 40 เดินปีจริง: ใบวางมือออกครั้งเดียว', seen.length === 1 && walked.comm.asked, seen.join(' '));

  // ขั้นที่รับมาไม่จ่าย · สร้างเองถึงขั้นไหนจึงจ่ายขั้นนั้น
  const got = make({ lvl: 2, comm: { own: 0 } });
  const none = E.commPay(got);
  got.comm.good = { road: 40 };
  got.comm.years = 3;
  E.commYear(got);
  const built = E.commPay(got);
  check('tld 40 ขั้นที่รับมาไม่จ่าย · ทำเองครบเกณฑ์ตำบลจ่ายส่วนตำบล ป้ายยังเป็นต้นแบบ', none === 0 && got.comm.own === 1 && got.comm.lvl === 2 && built > 0 && Math.abs(built - E.commPay({ ...got, comm: { ...got.comm, own: undefined, lvl: 1 } })) < 1e-6 && built < E.commPay({ ...got, comm: { ...got.comm, own: undefined } }), `${none} ${built}`);

  const pass = (patch, tier = 1) => JSON.stringify(E.commHeir({ flags: {}, ...patch }, tier));
  const own2 = { comm: { lvl: 2 }, officeTop: 1 };
  const idle = { comm: { lvl: 2, own: 0 } };
  check('tld 40 ส่งต่อ: ลูกได้ขั้นที่พ่อแม่สร้าง · หลานข้ามชั้น/ศิษย์ไม่ได้ · คดีโกงไม่ได้', pass(own2) === '{"commLvl":2}' && pass(own2, 2) === 'null' && pass(own2, null) === 'null' && pass({ ...own2, flags: { caught_fraud: true } }) === 'null');
  check('tld 40 ลูกไม่เล่นการเมือง = รอให้หลานชั้นเดียว · ลูกที่มีตำแหน่งส่งเฉพาะที่สร้างเอง', pass(idle) === '{"commLvl":2,"commRelay":true}' && pass({ comm: { lvl: 2, own: 0, relay: true } }) === 'null' && pass({ ...idle, officeTop: 1 }) === 'null' && pass({ comm: { lvl: 2, own: 1 }, officeTop: 1 }) === '{"commLvl":1}');

  const P = (id) => E.PATHS.findIndex((p) => p.id === id);
  let heir = null;
  for (let i = 0; i < 40 && !heir; i++) {
    const { state } = playLife(mixSeed(4002, i), content, BOTS.สุ่ม);
    Object.assign(state, { comm: { good: {}, years: 8, lvl: 2, pay: 20000 }, officeTop: 1 });
    delete state.flags.caught_fraud;
    const end = E.playAfterlife(state, (c, rng, af) => (c.kind === 'path' ? (c.locked?.[P('child')] ? P('reborn') : P('child')) : Math.max(0, (c.locked ?? []).findIndex((x) => !x))));
    if (end.heir?.tier === 1) heir = end.heir;
  }
  const kid = heir && newLife(heir.seed, content, heir);
  const line = (st) => (st.due.find((c) => c.kind === 'intro')?.story ?? []).filter((t) => t.includes('คนรุ่นก่อนปั้นไว้'));
  check('tld 40 เกิดเป็นลูกจริง: ได้ขั้นต้นแบบ ไม่มีรายได้ มีบรรทัดบนการ์ดเกิด · ชีวิตใหม่ธรรมดาไม่มี', !!kid && kid.comm.lvl === 2 && kid.comm.own === 0 && E.commPay(kid) === 0 && line(kid).length === 1 && !('comm' in newLife(mixSeed(4002, 0), content)), `${heir?.commLvl} ${kid && line(kid)}`);
}

// ใบ 490: when.party ดูพรรคที่สังกัดตอนนี้ · not = ไม่ได้สังกัด · mutant: ตัดบรรทัด when.party ใน whenOk แล้วต้องตก
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const is = { party: ['chaonakaona'] };
  const not = { not: is };
  const read = (st) => [E.whenOk(st, is), E.whenOk(st, not)].join();
  const st = newLife(mixSeed(490, 1), content);
  const none = read(st);
  E.joinParty(st, 'chaonakaona');
  const member = read(st);
  E.leaveParty(st);
  const left = read(st);
  E.joinParty(st, 'khonbanrao');
  const other = read(st);
  check('ใบ 490 สังกัดพรรคนี้: เงื่อนไขสังกัดผ่าน ตัวกันไม่ผ่าน', member === 'true,false', member);
  check('ใบ 490 ไม่มีพรรค และพรรคอื่น: เงื่อนไขสังกัดไม่ผ่าน ตัวกันผ่าน', none === 'false,true' && other === 'false,true', `${none} · ${other}`);
  check('ใบ 490 ออกจากพรรคแล้ว = ไม่สังกัด', left === 'false,true', left);
  E.foundParty(st, { name: 'ทดสอบ', good: content.era.careers.office.parties.found.goods[0].id });
  check('ใบ 490 พรรคตั้งเองใช้ id own', E.whenOk(st, { party: ['own'] }) && !E.whenOk(st, is));
  // not หลายคีย์ = กันเฉพาะคนที่ตรงครบทุกคีย์ (และ ไม่ใช่ หรือ) · ล็อกความหมายเดิมไว้
  const both = { not: { in_office: true, party: ['chaonakaona'] } };
  const pair = (office, party) => {
    const x = newLife(mixSeed(490, 2), content);
    if (office) E.setOffice(x, 0);
    if (party) E.joinParty(x, 'chaonakaona');
    return E.whenOk(x, both);
  };
  const seen = [pair(false, false), pair(true, false), pair(false, true), pair(true, true)].join();
  check('ใบ 490 not สองคีย์กันเฉพาะคนที่มีทั้งตำแหน่งและพรรค', seen === 'true,true,true,false', seen);
  // เซฟที่ไม่มีช่อง office = ไม่ถือตำแหน่ง · mutant: คืนบรรทัด in_office เป็นรูปเดิม (ดูแค่ true) ต้องตก
  const bare = newLife(mixSeed(490, 3), content);
  delete bare.office;
  const free = [E.whenOk(bare, { in_office: false }), E.whenOk(bare, { in_office: true })].join();
  E.setOffice(bare, 0);
  const held = [E.whenOk(bare, { in_office: false }), E.whenOk(bare, { in_office: true })].join();
  check('ใบ 490 in_office false = ไม่ถือตำแหน่ง · ไม่มีช่อง office นับว่าไม่ถือ', free === 'true,false' && held === 'false,true', `${free} · ${held}`);
  const neither = { in_office: false, not: is };
  const four = [[false, false], [true, false], [false, true], [true, true]].map(([office, party]) => {
    const x = newLife(mixSeed(490, 4), content);
    if (office) E.setOffice(x, 0);
    if (party) E.joinParty(x, 'chaonakaona');
    return E.whenOk(x, neither);
  }).join();
  check('ใบ 490 in_office false + not.party เจอการ์ดเฉพาะคนไม่มีทั้งตำแหน่งและพรรค', four === 'true,false,false,false', four);
}

// ใบ 491: การ์ดเลือกตั้ง/งบไม่เอ่ย กกต. ป.ป.ช. ก่อนปี 2543 · ขั้นท้องถิ่นไม่เอ่ยใบแดงทุกปี
// mutant: ถอดเงื่อนไขปีหรือเงื่อนไขขั้นใน rank.mjs แล้วต้องตก
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const at = (year, rank) => {
    const st = newLife(mixSeed(491, 1), content);
    st.age = year - st.birthYear;
    if (rank >= 0) E.setOffice(st, rank);
    return st;
  };
  const buy = (year, rank) => E.officeCard(at(year, rank)).choices.find((c) => /แจกเงินซื้อเสียง/.test(c.text)).outcomes.at(-1).text;
  const budget = (year, rank) => E.budgetCard(at(year, rank)).choices[1].outcomes?.at(-1).text ?? '';
  const mp = [buy(2542, 1), buy(2543, 1)];
  check('ใบ 491 ชิง ส.ส. ปี 2542 ไม่เอ่ย กกต. · ปี 2543 เอ่ย', !mp[0].includes('กกต.') && mp[0].startsWith('มีคนมาสอบเรื่องแจกเงิน') && mp[1].startsWith('กกต. แจกใบแดง'), mp.join(' | '));
  const local = [buy(2560, -1), buy(2560, 0)];
  check('ใบ 491 ชิงผู้ใหญ่บ้านกับนายก อบต. หลังปี 2543 ไม่เอ่ยใบแดง', local.every((t) => t.startsWith('มีคนมาสอบเรื่องแจกเงิน')), local.join(' | '));
  // ตำแหน่งที่ครบทุกโครงการแล้วการ์ดงบใช้ผลสุ่ม (ข้อความจับได้อยู่บนการ์ด)
  const road = [2542, 2543].map((year) => {
    const st = at(year, 2);
    st.projects = Object.fromEntries(Object.keys(E.PROJECTS).map((id) => [id, st.age]));
    return E.budgetCard(st).choices[1].outcomes.at(-1).text;
  });
  check('ใบ 491 การ์ดงบปี 2542 ไม่เอ่ย ป.ป.ช. · ปี 2543 เอ่ย', !road[0].includes('ป.ป.ช.') && road[0].includes('มีคำสั่งให้พ้นจากตำแหน่ง') && road[1].includes('ป.ป.ช. มาสอบ'), road.join(' | '));
}

// ใบ 41 คนซื่อจนโดน: ตัวนับ · ด่านตำแหน่ง/พรรค · พ้นตำแหน่ง · กันขยับขั้น 1 รอบ
// mutant: ถอดบรรทัด c.upright ใน applyChoice · ถอดเงื่อนไข upright หรือ office_rank ใน whenOk · ถอด !st.officeHold ใน officeTarget
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const card = (id) => content.events.find((e) => e.id === id);
  const ids = ['upright_accused_01', 'upright_pushed_out_01', 'upright_left_off_01'];
  const make = (k, rank, upright, party) => {
    const st = newLife(mixSeed(41, k), content);
    Object.assign(st, { age: 40, money: 1e9 });
    if (rank >= 0) E.setOffice(st, rank);
    if (upright) st.upright = upright;
    if (party) E.joinParty(st, party);
    return st;
  };
  const open = (st) => ids.map((id) => (E.whenOk(st, card(id).when) ? 1 : 0)).join('');
  const got = [open(make(1, 1, 3)), open(make(1, 1, 2)), open(make(1, 0, 3)), open(make(1, -1, 3)), open(make(1, 2, 3, 'chaonakaona'))].join(' ');
  check('ใบ 41 ครบ 3 + นายก อบต. ขึ้นไป · ใบรายชื่อต้องมีพรรค · ต่ำกว่าเกณฑ์ไม่ออก', got === '110 000 000 000 111', got);
  const play = (st, ev, idx) => { st.pending = ev; choose(st, idx); return st; };
  const budget = (st) => E.budgetCard(st);
  const seat = make(2, 1, 0);
  play(seat, budget(seat), 0);
  const one = seat.upright;
  play(seat, budget(seat), 2);
  const kept = seat.upright;
  play(seat, budget(seat), 1);
  check('ใบ 41 ทำตามแบบ +1 · แบ่งหัวคะแนนไม่นับไม่ล้าง · ฮั้วล้าง', one === 1 && kept === 1 && seat.upright === undefined, `${one},${kept},${seat.upright}`);
  const refuse = content.events.find((e) => e.id === 'fraud_sign_bribe_01');
  const w = make(3, -1, 0);
  play(w, refuse, refuse.choices.findIndex((c) => c.id === 'refuse'));
  const n = w.upright;
  play(w, refuse, refuse.choices.findIndex((c) => c.id === 'take_and_sign'));
  check('ใบ 41 ปฏิเสธซองตอนทำงานก็นับ · รับซองล้าง', n === 1 && w.upright === undefined, `${n},${w.upright}`);
  const quit = play(make(4, 1, 3), card('upright_pushed_out_01'), 1);
  check('ใบ 41 เซ็นใบลาออก = พ้นตำแหน่ง', quit.office === null, JSON.stringify(quit.office));
  const top = content.era.careers.office.steps.length;
  const held = play(make(5, 1, 3, 'chaonakaona'), card('upright_left_off_01'), 0);
  const first = E.officeCard(held).id;
  const after = E.officeCard(held).id;
  check('ใบ 41 ถูกตัดชื่อ: ใบเลือกตั้งรอบถัดไปไม่มีขั้นบนให้ลง รอบต่อไปกลับมาปกติ', first === `office_${top}` && after === 'office_2' && held.officeHold === undefined, `${first} → ${after}`);
  // เดินปีจริง: เกมนัดเอง · เว้น 4 ปี · ปีเลือกตั้งข้าม · ไม่ครบเกณฑ์ไม่นัด
  const walk = (upright, electionAt, party) => {
    const st = make(6, 1, upright, party);
    st.age = 46;
    const seen = [];
    for (let y = 0; y < 9 && !st.dead; y++) {
      if (st.office) st.office.next = st.age + 1 === electionAt ? st.age + 1 : 200;
      st.health = 100;
      E.stepYear(st);
      for (const x of st.due) if (x.ev?.when?.upright) seen.push(st.age);
      st.due = [];
    }
    return seen.join();
  };
  const three = walk(3, undefined, 'chaonakaona'), none = walk(3), two = walk(2), skip = walk(3, 47);
  check('ใบ 41 ครบเกณฑ์เกมนัดเอง ห่างกัน 4 ปี · ไม่ครบไม่นัด', three === '47,51,55' && none === '47,51' && two === '', `${three} | ${none} | ${two}`);
  check('ใบ 41 ปีเลือกตั้งไม่นัด เลื่อนไปปีถัดไป', skip === '48,52', skip);
  // เข้าคิวแล้วหลุดตำแหน่ง/ตัวนับถูกล้างก่อนจั่ว = ไม่ออก และคืนสิทธิ์
  const drop = (lose) => {
    const st = make(6, 1, 3);
    st.age = 46;
    st.office.next = 200;
    st.health = 100;
    E.stepYear(st);
    const queued = st.due.find((x) => x.ev?.when?.upright);
    const id = queued.ev.id;
    st.queue = [queued];
    st.due = [];
    lose(st);
    const got = E.nextCard(st);
    return got.id !== id && !st.done[id] && !st.fired[id] && st.uprightAt === undefined;
  };
  check('ใบ 41 หลุดตำแหน่งก่อนจั่ว ใบไม่ออกและคืนสิทธิ์', drop((st) => { st.office = null; }));
  check('ใบ 41 ตัวนับถูกล้างก่อนจั่ว ใบไม่ออกและคืนสิทธิ์', drop((st) => { delete st.upright; }));
  // ใบวางมือ (38) กับใบคนซื่อ (41) ถึงคิวปีเดียวกันได้ · ใบวางมือออกก่อน จึงพ้นตำแหน่งก่อนจั่วใบคนซื่อได้
  const both = (idx) => {
    const st = make(6, 1, 3);
    Object.assign(st, { age: E.COMM.retireAge - 1, health: 100, comm: { good: {}, years: 0, lvl: 1, pay: 0 } });
    st.office.next = 200;
    E.stepYear(st);
    const due = st.due.filter((x) => x.ev?.when?.upright || x.ev?.id.startsWith('office_retire_'));
    const id = due[1]?.ev.id;
    const order = due.map((x) => (x.ev.when?.upright ? 'u' : 'r')).join('');
    st.queue = [...due];
    st.due = [];
    E.nextCard(st);
    choose(st, idx);
    // การ์ดผลคั่นได้ · เดินต่อภายในปีเดียวกันจนเจอใบคนซื่อหรือคิวหมด
    let shown = false;
    for (let i = 0; i < 6 && !shown && st.queue.length; i++) {
      shown = E.nextCard(st)?.id === id;
      if (!shown && st.pending) choose(st, 0);
    }
    return { st, id, order, shown };
  };
  const stay = both(1), left = both(0);
  check('ใบ 38×41 ถึงคิวปีเดียวกัน อยู่ต่อ = ออกครบทั้งสองใบ', stay.order === 'ru' && stay.shown, `${stay.order},${stay.shown}`);
  const back = left.st;
  const refunded = !left.shown && !back.done[left.id] && back.uprightAt === undefined && back.upright === 3;
  E.setOffice(back, 1);
  back.office.next = 200;
  back.health = 100;
  back.queue = [];
  back.due = [];
  E.stepYear(back);
  const again = back.due.some((x) => x.ev?.when?.upright);
  check('ใบ 38×41 วางมือ = ใบคนซื่อไม่ออกแต่ไม่หาย ตัวนับคงอยู่ กลับมาถือตำแหน่งแล้วนัดใหม่', left.order === 'ru' && refunded && again, `${left.order},${left.shown},${refunded},${again}`);
  const out = make(7, 1, 3);
  out.officeHold = true;
  E.setOffice(out, -1);
  check('ใบ 41 พ้นตำแหน่งแล้วคำสั่งกันขยับขั้นหายไปด้วย', out.officeHold === undefined);
  // สี่ทางฝั่งจ่าย/เส้นสาย: ล้างตัวนับ · ปุ่มอื่นในใบเดียวกันคงไว้
  const paid = { gov_transfer_01: ['envelope'], career_nepotism_01: ['take_seat', 'pay_bribe'], cadet_fixer_offer: ['pay_secretly'] };
  const wrong = [];
  for (const [id, pays] of Object.entries(paid)) {
    card(id).choices.forEach((c, i) => {
      const st = make(8, -1, 2);
      st.edu = 'อุดมศึกษา';
      play(st, card(id), i);
      if (st.upright !== (pays.includes(c.id) ? undefined : 2)) wrong.push(`${id}/${c.id}=${st.upright}`);
    });
  }
  check('ใบ 41 จ่ายซอง/รับเส้นล้างตัวนับ · ทางอื่นในใบเดียวกันไม่ล้าง', !wrong.length, wrong.join(' '));
}

// คู่ครองมีเรื่องดีที่ปิดไว้ (thai-life-deep ใบ 483): พิรุธหนึ่งใบ เฉลยบนการ์ดตายเฉพาะชีวิตที่เห็นพิรุธ
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const CARD = E.SECRET_PLAN.card;
  const share = E.SECRET_PLAN.share;
  E.SECRET_PLAN.share = 1;
  const press = (st, card) => { if (card.choices?.length) E.choose(st, card.choices.findIndex((_, n) => !card.locked?.[n] && !card.hidden?.[n])); };
  // เดินด้วยการจั่วจริง: แกนวางแผนนัดตอนจั่วของปี ไม่ใช่ใน stepYear
  const year = (st) => {
    const until = st.age + 1;
    for (let i = 0; i < 60 && !st.dead && st.age < until; i++) { st.health = 100; press(st, E.nextCard(st)); }
  };
  const wed = (st, since = st.age) => {
    const m = E.addMember(st, 'spouse');
    Object.assign(m, { since, status: 'together' });
    st.flags.married = true;
    return m;
  };
  const life = (k) => {
    const st = newLife(mixSeed(483, k), content);
    Object.assign(st, { age: 30, money: 1e9 });
    const m = wed(st);
    year(st);
    return { st, m };
  };
  const planned = (st) => st.scheduled.filter((x) => x.event === CARD);
  // เล่นจนการ์ดพิรุธออก · คืน false = ไม่ออกในช่วงที่ให้
  const see = (st, years = 14) => {
    const until = st.age + years;
    for (let i = 0; i < 400 && !st.dead && st.age <= until; i++) {
      st.health = 100;
      const card = E.nextCard(st);
      if (card.id === CARD) {
        E.choose(st, 0);
        st.queue = [];
        return true;
      }
      if (card.choices?.length) E.choose(st, card.choices.findIndex((_, n) => !card.locked?.[n] && !card.hidden?.[n]));
    }
    return false;
  };
  const die = (st) => { st.dead = true; st.queue = []; st.due = []; return E.nextCard(st); };
  const seenLife = (kind) => {
    for (let k = 0; k < 200; k++) {
      const x = life(k);
      if (x.st.secret?.kind !== kind) continue;
      const age = x.st.age;
      if (see(x.st) && x.m.alive && x.m.status === 'together') return { ...x, wedAge: age, seenAge: x.st.fired[CARD].age };
    }
    return null;
  };

  const p = life(1);
  const plan = planned(p.st);
  check('ใบ 483 แต่งแล้วนัดพิรุธใบเดียว 2–8 ปีหลังแต่ง ผูกกับคู่', plan.length === 1 && plan[0].who === p.m.id && plan[0].wait && plan[0].age - p.m.since >= 2 && plan[0].age - p.m.since <= 8, JSON.stringify(plan));
  for (const kind of ['save', 'gave']) {
    const a = seenLife(kind);
    const text = die(a.st).secret ?? '';
    check(`ใบ 483 อยู่ด้วยกันจนตาย (${kind}) เฉลยพร้อมชื่อคู่`, text.includes(a.m.name) && text.startsWith('ลิ้นชักล่างสุดของตู้') && !text.includes('ย้ายออก'), text);
    const w = seenLife(kind);
    w.m.alive = false;
    check(`ใบ 483 ม่ายหลังเห็นพิรุธ (${kind}) ใช้ข้อความชุดอยู่ด้วยกัน`, die(w.st).secret === text.replaceAll(a.m.name, w.m.name), die(w.st).secret);
    const d = seenLife(kind);
    Object.assign(d.m, { status: 'divorced', divorcedAge: d.seenAge + 5 });
    const far = die(d.st).secret ?? '';
    d.st.dead = false;
    d.m.divorcedAge = d.seenAge + 1;
    const near = die(d.st).secret ?? '';
    const split = kind === 'save' ? far.includes('ย้ายออก') && near === far : far.includes('ลงวันที่ก่อนหย่าหลายปี') && !near.includes('ก่อนหย่า') && near.includes('ไม่ไป');
    check(`ใบ 483 หย่าหลังเห็นพิรุธ (${kind}) ใช้ข้อความชุดหย่า`, split && far.includes(d.m.name), `${far} | ${near}`);
  }
  const c = seenLife('save');
  c.st.flags.spouse_cheated = true;
  check('ใบ 483 คู่เคยนอกใจ ไม่เฉลย', die(c.st).secret === undefined);
  const u = life(2);
  check('ใบ 483 ยังไม่เห็นพิรุธ ตายแล้วไม่เฉลย', die(u.st).secret === undefined);

  const gone = life(3);
  Object.assign(gone.m, { status: 'divorced', divorcedAge: gone.st.age });
  year(gone.st);
  const second = wed(gone.st);
  const again = see(gone.st);
  check('ใบ 483 หย่าก่อนพิรุธ: ยกเลิกนัด ไม่ไปออกกับคู่คนใหม่', !again && planned(gone.st).length === 0 && gone.st.secret.who !== second.id && die(gone.st).secret === undefined, `${again} ${JSON.stringify(planned(gone.st))}`);
  const widow = life(4);
  widow.m.alive = false;
  check('ใบ 483 คู่ตายก่อนพิรุธ: ยกเลิกนัด', !see(widow.st) && planned(widow.st).length === 0);

  // แยกกันอยู่ · ต่างแดน · บวช = รอ ไม่ทิ้ง แล้วออกเมื่อกลับมา
  for (const [label, hold, release] of [
    ['แยกกันอยู่', (x) => { x.m.status = 'apart'; }, (x) => { x.m.status = 'together'; }],
    ['ต่างแดน', (x) => { x.st.outside = { kind: 'abroad', since: x.st.age }; }, (x) => { delete x.st.outside; }],
    ['บวช', (x) => { x.st.outside = { kind: 'monk', since: x.st.age }; }, (x) => { delete x.st.outside; }],
  ]) {
    const x = life(5);
    hold(x);
    // ตรึงทุกปี: เกมพาคนออกจากบ้านกลับเองได้ระหว่างรอ
    for (let i = 0; i < 10; i++) { hold(x); year(x.st); }
    const waiting = planned(x.st).length === 1 && !x.st.done[CARD];
    release(x);
    check(`ใบ 483 ${label}: การ์ดรอ แล้วออกเมื่อกลับมา`, waiting && see(x.st, 4), `รอ ${waiting}`);
  }

  const old = newLife(mixSeed(483, 6), content);
  Object.assign(old, { age: 50, money: 1e9 });
  wed(old, 25);
  year(old);
  const at = old.scheduled.find((x) => x.event === CARD)?.age ?? old.fired[CARD]?.age;
  check('ใบ 483 เซฟเก่าที่แต่งมานาน นัดจากปีปัจจุบัน ไม่ตกหล่น', at !== undefined && at - 50 <= 3, `อายุ ${old.age} นัด/ออก ${at}`);
  const single = newLife(mixSeed(483, 7), content);
  single.age = 30;
  year(single);
  check('ใบ 483 ไม่เคยแต่ง ไม่มีช่องและไม่มีนัดเพิ่ม', !('secret' in single) && planned(single).length === 0);
  E.SECRET_PLAN.share = share;
  let picked = 0;
  for (let k = 0; k < 600; k++) if (life(1000 + k).st.secret) picked++;
  check('ใบ 483 คู่ที่มีความลับราว 1 ใน 3', picked > 150 && picked < 250, `${picked}/600`);
}

// tld 36 พรรค: บังคับตำแหน่งแล้วเดินปีจริง · เช็กน้ำหนักของพรรคตั้งเองเรียก foundParty ตรง
{
  const E = await import('../src/engine/index.mjs');
  const { loadParties } = await import('../src/node/load.mjs');
  const content = loadContent();
  const reg = content.era.careers.office.parties;
  const steps = content.era.careers.office.steps;
  const top = steps.length - 1;
  const mp = E.mpRank(steps);
  const make = (rank = -1, seed = mixSeed(3601, 1), ses = 'rural') => {
    const st = newLife(seed, content);
    Object.assign(st, { ses, age: 40, region: 'กลาง', network: 50, relations: 50, happiness: 50 });
    if (rank >= 0) E.setOffice(st, rank);
    return st;
  };
  const inParty = (st) => { E.joinParty(st, 'pheuathaithai'); return st; };

  const due = [[-1, 'rural'], [1, 'rural'], [mp, 'rural'], [-1, 'bkk']].map(([r, ses]) => E.partyPickDue(make(r, undefined, ses)));
  check('tld 36 ถามพรรคเฉพาะตอนจะลง ส.ส. ขณะไม่มีพรรค (ขั้นแรกของชนบทไม่ถาม · คนกรุงเทพฯ ถาม)', due.join() === 'false,true,true,true' && !E.partyPickDue(inParty(make(mp))), due.join());

  const a = make(1);
  const rng = () => JSON.stringify([a.rng?.state, a.rankRng?.state]);
  const before = rng();
  const card = E.partyPickCard(a);
  const ids = card.choices.map((c) => c.effects.party);
  check('tld 36 ใบเลือกพรรค 3 พรรคไม่ซ้ำ ซ้ำ seed ได้ชุดเดิม ไม่ดึงเลขสุ่มของชีวิต · นับเป็นใบเลือกตั้ง', new Set(ids).size === 3 && ids.join() === E.partyPickCard(make(1)).choices.map((c) => c.effects.party).join() && rng() === before && E.isOfficeCard(card), ids.join(' '));

  const drops = (st, fromPick) => E.officeCard(st, { fromPick }).choices.map((c) => [String(c.text), !!c.effects?.party_leave, !!c.outcomes]);
  const back = () => Object.assign(make(), { officeBack: { rank: mp, at: 40 } });
  const views = [make(1), make(mp), make(-1, undefined, 'bkk'), back()];
  const local = `ลงรักษาตำแหน่ง${E.officeName(make(1))}`;
  const wrong = views.flatMap((st) => drops(st, true).filter(([t, leave, runs]) => leave !== (!runs || t === local)).map(([t]) => t));
  check('tld 36 ใบต่อจากเลือกพรรค: ทางไม่ลงกับรักษาตำแหน่งท้องถิ่นถอนพรรค · ลง ส.ส. นายกฯ ไม่ถอน (decisions 930)', wrong.length === 0, wrong.join(' · '));
  const pmRun = (won) => {
    const st = inParty(make(mp));
    const c = E.officeCard(st, { fromPick: true }).choices.find((x) => x.text.startsWith(`ลงสมัคร${steps[top].name} หาเสียง`));
    E.applyEffects(st, c.effects);
    E.applyEffects(st, c.outcomes.find((o) => !!o.ok === won).effects);
    return [st.office?.rank ?? -1, st.party?.id];
  };
  const pm = [pmRun(true), pmRun(false)];
  check('tld 36 ส.ส. เลือกพรรคแล้วลงนายกฯ: ชนะหรือแพ้ยังอยู่พรรคนั้น', pm[0][0] === top && pm[1][0] === -1 && pm.every(([, id]) => id === 'pheuathaithai'), JSON.stringify(pm));
  const keepRun = (rank, won) => {
    const st = inParty(make(rank));
    const c = E.officeCard(st, { fromPick: true }).choices.find((x) => x.text === `ลงรักษาตำแหน่ง${E.officeName(make(rank))}`);
    E.applyEffects(st, c.effects ?? {});
    E.applyEffects(st, c.outcomes.find((o) => !!o.ok === won).effects);
    return st;
  };
  const [localWon, localLost] = [keepRun(1, true), keepRun(1, false)];
  check('tld 36 เลือกพรรคแล้วลงรักษาตำแหน่งท้องถิ่น: ชนะหรือแพ้ถอนพรรค · ชนะแล้วรอบหน้าถามใหม่', !localWon.party && !localLost.party && localWon.office?.rank === 1 && E.partyPickDue(localWon));
  const mpKept = [keepRun(mp, true), keepRun(mp, false)].map((st) => st.party?.id);
  check('tld 36 ส.ส. เลือกพรรคแล้วลงรักษาตำแหน่ง: ชนะหรือแพ้ยังอยู่พรรคนั้น', mpKept.every((id) => id === 'pheuathaithai'), JSON.stringify(mpKept));
  check('tld 36 ตัวควบคุม: ใบเลือกตั้งปกติไม่ถอนพรรคทางไหนเลย', views.every((st) => drops(st, false).every(([, leave]) => !leave)));

  // เดินปีจริง: ใบเลือกพรรค → เลือก → ใบเลือกตั้งต่อท้าย → ไม่ลง → รอบหน้าถามใหม่ (decisions 929 930)
  const walkTo = (st, re) => {
    let c = st.pending ?? nextCard(st);
    for (let k = 0; k < 400 && c.kind !== 'death'; k++) {
      if (re.test(c.id ?? '')) return c;
      if (st.pending) choose(st, c.choices?.length ? openChoices(c)[0] ?? 0 : 0);
      c = nextCard(st);
    }
    return null;
  };
  let seen = null;
  for (let i = 0; i < 60 && !seen; i++) {
    const st = newLife(mixSeed(3602, i), content);
    let c = nextCard(st);
    for (let k = 0; k < 400 && st.age < 40 && c.kind !== 'death'; k++) { if (c.choices?.length) choose(st, openChoices(c)[0] ?? 0); c = nextCard(st); }
    if (c.kind === 'death' || st.age < 40 || st.flags.caught_fraud) continue;
    E.setOffice(st, 1);
    st.office.next = st.age + 1;
    const pickCard = walkTo(st, /^office_pick_/);
    if (!pickCard) continue;
    const saved = restore348(snapshot348({ st }, content), content).st;
    const want = st.pending.choices[0].effects.party;
    choose(st, 0);
    const chosen = st.party?.id;
    choose(saved, 0);
    const vote = nextCard(st);
    const no = st.pending?.choices?.findIndex((x) => x.effects?.party_leave);
    if (!(no >= 0)) { seen = { chosen, vote: vote.id }; break; }
    choose(st, no);
    const left = !('party' in st);
    if (!st.office) E.setOffice(st, 1);
    st.office.next = st.age + 1;
    const again = walkTo(st, /^office_pick_/);
    seen = { want, chosen, loaded: saved.party?.id, vote: vote.id, left, again: again?.id };
  }
  check('tld 36 เดินปีจริง: เลือกพรรค → ใบเลือกตั้งต่อทันที → ไม่ลง = ไม่มีพรรค → รอบหน้าถามใหม่ · โหลดเซฟตอนถือใบเลือกพรรคได้ผลเดิม', !!seen?.again && seen.left && seen.chosen === seen.want && seen.loaded === seen.want && seen.vote === `office_${mp}`, JSON.stringify(seen));

  const own = (rank, good = 'cheap') => { const st = make(rank); E.foundParty(st, { name: reg.reserve[0], good }); return st; };
  const winW = (st, re) => E.officeCard(st).choices.find((c) => re.test(String(c.text))).outcomes.find((o) => o.ok).weight;
  const RUN = /^ลงสมัคร.*ผลงาน/, KEEP = /^ลงรักษา/;
  const ratio = (st, ctl, re) => winW(st, re) / winW(ctl, re);
  const lost = own(1);
  E.applyEffects(lost, { office: -1, rerun: mp });
  const won = own(-1);
  E.setOffice(won, mp);
  const r = [ratio(own(1), make(1), RUN), ratio(lost, Object.assign(make(), { officeBack: { ...lost.officeBack } }), RUN), ratio(won, make(mp), KEEP)];
  check('tld 36 พรรคตั้งเอง ชนะ ×0.3 · แพ้ลงใหม่ยังโดน · ชนะครั้งแรกแล้วหาย (decisions 927)', near(r[0], 0.3) && near(r[1], 0.3) && near(r[2], 1) && lost.party?.terms === 0, r.map((v) => v.toFixed(2)).join(' '));
  const cost = (st) => E.officeCard(st).choices.find((c) => RUN.test(String(c.text))).requires.money.amount;
  check('tld 36 ข้อดีพรรคตั้งเองมีผลจริง (ค่าหาเสียง ×0.5) · เป็นหัวหน้าทันที', near(cost(own(1)) / cost(make(1)), 0.5) && own(1).party.leader === true && E.partyOf(own(1)).name === reg.reserve[0]);

  const raw = JSON.parse(readFileSync(new URL('../data/parties.json', import.meta.url), 'utf8'));
  const falls = (edit) => { const x = structuredClone(raw); edit(x); try { loadParties(x); return false; } catch { return true; } };
  const bad = [(x) => { delete x.found; }, (x) => { x.found.cost = 0; }, (x) => { x.found.goods[1].id = x.found.goods[0].id; }, (x) => { x.found.goods[0].good = { pending: {} }; }, (x) => { x.found.goods[0].good.win.regions[0] = 'อีสาน'; }];
  check('tld 36 เงินตั้งพรรค 20 เท่า ข้อดี 7 · บล็อก found ผิด = ตกตอนโหลด (decisions 925)', reg.found.cost === 20 && reg.found.goods.length === 7 && !falls(() => {}) && bad.every(falls));

  // ส.ส. ที่เพิ่งชนะ เดินทีละปีจนถึงปีเลือกตั้ง เก็บว่าใบพรรคออกปีไหนของวาระ
  const PARTY_CARD = /^office_(found|good|poach|join)_/;
  const seat = (i, setup) => {
    const st = newLife(mixSeed(3603, i), content);
    let c = nextCard(st);
    for (let k = 0; k < 400 && st.age < 40 && c.kind !== 'death'; k++) { if (c.choices?.length) choose(st, openChoices(c)[0] ?? 0); c = nextCard(st); }
    if (c.kind === 'death' || st.age < 40 || st.flags.caught_fraud) return null;
    E.setOffice(st, mp);
    st.money = 1e9;
    setup?.(st);
    return st;
  };
  const term = (st, onCard) => {
    const since = st.office.since;
    const seen = [];
    let c = st.pending ?? nextCard(st);
    for (let k = 0; k < 400 && c.kind !== 'death' && st.age < since + E.OFFICE.term; k++) {
      let pick = c.choices?.length ? openChoices(c)[0] ?? 0 : 0;
      if (/^office_\d+$/.test(c.id ?? '')) seen.push(['vote', st.age - since]);
      if (PARTY_CARD.test(c.id ?? '')) {
        seen.push([c.id.split('_')[1], st.age - since]);
        pick = onCard?.(st, c) ?? c.choices.length - 1;
      }
      if (st.pending) choose(st, pick);
      c = nextCard(st);
    }
    return { seen, alive: c.kind !== 'death' && st.office?.rank === mp };
  };
  const first = (setup, onCard) => {
    for (let i = 0; i < 60; i++) {
      const st = seat(i, setup);
      if (!st) continue;
      const run = term(st, onCard);
      if (run.alive) return { st, ...run };
    }
    return null;
  };
  const when = (r) => JSON.stringify(r?.seen);

  const idle = first(inParty);
  check('tld 36 ตั้งพรรคปีแรกของวาระ · ดูดปีสุดท้ายก่อนเลือกตั้ง (ไม่ใช่ปีเลือกตั้ง) · decisions 941', when(idle) === JSON.stringify([['found', 1], ['poach', E.OFFICE.term - 1]]) && idle.st.poached === true, when(idle));
  // ใบเลือกตั้งที่ค้างอยู่ทิ้ง แล้วเริ่มวาระใหม่ตรง ๆ ไม่ให้ผลแพ้ชนะมาตัดเคส
  const renew = (st) => { st.pending = null; st.due = []; st.queue = []; E.setOffice(st, mp); };
  renew(idle.st);
  const second = term(idle.st);
  check('tld 36 วาระถัดไป: ตั้งพรรคถามอีก ดูดไม่มาอีก (decisions 940 941)', second.alive && second.seen.map(([k]) => k).join() === 'found', when(second));

  let offer = null;
  const moved = first(inParty, (st, c) => {
    if (!c.id.startsWith('office_poach_')) return undefined;
    const fx = st.pending.choices[0].effects;
    offer = { fx };
    return 0;
  });
  // เดินมาถึง 40 ก่อน: ชีวิตเพิ่งเกิดยังไม่มีฐานรายได้ให้คิดเงินเป็นจำนวนเท่า
  const after = (fx) => {
    let x = null;
    for (let i = 0; i < 60 && !x; i++) x = seat(i, inParty);
    const was = { money: x.money, relations: x.relations };
    E.applyEffects(x, fx);
    return { money: x.money - was.money, relations: x.relations - was.relations };
  };
  const took = offer && after(offer.fx);
  check('tld 36 ย้ายพรรคจากใบดูด: ได้พรรคใหม่ไม่ซ้ำเดิม เงิน 3 เท่า ความสัมพันธ์ -1 · ไม่ต่อใบเลือกตั้งก่อนเวลา (decisions 928 939)',
    offer?.fx.party !== 'pheuathaithai' && moved.st.party.id === offer.fx.party && offer.fx.money.unit === 'income_x' && offer.fx.money.amount === 3 && offer.fx.relations === -1 && took.money > 0 && took.relations < 0 && when(moved) === when(idle), JSON.stringify([offer, took, moved?.st.party, moved?.seen]));

  const lone = first();
  check('tld 36 ส.ส. ไม่มีพรรค: ถูกชวนปีสุดท้ายของวาระ ไม่ถูกดูด ไม่เกณฑ์คอนเน็คชั่น (decisions 942 950)', when(lone) === JSON.stringify([['found', 1], ['join', E.OFFICE.term - 1]]) && !lone.st.party && !('poached' in lone.st), when(lone));
  const joined = first((st) => { st.network = 0; }, (st, c) => (c.id.startsWith('office_join_') ? 0 : undefined));
  check('tld 36 รับคำชวน = เข้าพรรค (คอนเน็คชั่น 0 ก็ถูกชวน)', !!joined?.st.party && joined.st.party.id !== 'own');

  let paid = null;
  const founder = first(inParty, (st, c) => {
    if (c.id.startsWith('office_found_')) return 0;
    if (!c.id.startsWith('office_good_')) return undefined;
    paid = st.pending.choices[6].effects;
    return 6;
  });
  check('tld 36 ตั้งพรรค: ชื่อสำรอง → ข้อดี → พรรคของตัวเอง จ่าย 20 เท่า · พรรคตั้งเองไม่ถูกดูด',
    when(founder) === JSON.stringify([['found', 1], ['good', 1]]) && founder.st.party.id === 'own' && founder.st.party.name === reg.reserve[0] && founder.st.party.good === 'cheap' && founder.st.party.leader && paid.money.amount === -20 && after(paid).money < 0, when(founder));
  renew(founder.st);
  const again = term(founder.st);
  check('tld 36 มีพรรคของตัวเองแล้วไม่ถามตั้งอีก ไม่มีใครมาดูด', again.alive && again.seen.length === 0, when(again));

  const poor = first((st) => { inParty(st); st.money = 0; st.poached = true; });
  const broke = make(mp);
  broke.age = broke.office.since + 1;
  const dueWith = (money) => { broke.money = money; return E.partyCardDue(broke, () => 100)?.id.split('_')[1]; };
  const edge = [dueWith(99), dueWith(100)];
  check('tld 36 ตัวควบคุม: เงินไม่ถึง 20 เท่า = ไม่มีใบตั้งพรรค · เคยถูกดูดแล้ว = ไม่มีใบดูด', !edge[0] && edge[1] === 'found' && !!poor && !poor.seen.some(([k]) => k === 'poach'), JSON.stringify([edge, poor?.seen]));

  // ชื่อพรรคแทนตอนสร้างการ์ด lint เนื้อหาไม่เห็น — วนอายุจนทุกชื่อโผล่แล้วนับความยาว
  const cards = [];
  for (let age = 40; age < 140; age++) {
    const due = (year, party) => {
      const st = party ? inParty(make(mp)) : make(mp);
      Object.assign(st, { age, money: 1e9 });
      st.office.since = age - year;
      return E.partyCardDue(st, () => 0);
    };
    cards.push(E.partyPickCard(Object.assign(make(1), { age })), due(E.OFFICE.term - 1, true), due(E.OFFICE.term - 1, false), due(1, false));
  }
  cards.push(E.foundGoodCard(make(mp), reg.reserve[0]));
  const texts = cards.flatMap((c) => c.choices.map((x) => String(x.text)));
  const unseen = [...reg.list.flatMap((p) => [`คุยกับพรรค${p.name}`, `เข้าพรรค${p.name}`]), ...reg.reserve.map((n) => `ตั้งพรรค${n}`), ...reg.found.goods.map((g) => g.label)].filter((t) => !texts.includes(t));
  const long = [...new Set(texts.filter((t) => t.length > 32))];
  check('tld 36 ตัวเลือกการ์ดพรรคไม่เกิน 32 ตัวอักษรหลังแทนชื่อพรรคครบทุกชื่อ', unseen.length === 0 && long.length === 0, JSON.stringify({ long, unseen }));

  const atRank = (rank, year, party) => {
    const st = make(rank);
    if (party) inParty(st);
    st.money = 1e9;
    st.age = st.office.since + year;
    return E.partyCardDue(st, () => 0);
  };
  const situations = [[1, false], [E.OFFICE.term - 1, false], [E.OFFICE.term - 1, true]];
  const others = steps.map((_, r) => r).filter((r) => r !== mp);
  check('tld 36 ตำแหน่งอื่นที่ไม่ใช่ ส.ส. ไม่ได้ใบตั้งพรรค ชวน ดูด', others.length > 1 && others.every((r) => situations.every(([y, p]) => !atRank(r, y, p))) && situations.every(([y, p]) => !!atRank(mp, y, p)));
  const next = lone && (renew(lone.st), term(lone.st));
  check('tld 36 ส.ส. ไม่มีพรรควาระที่ 2 ถูกชวนอีก', !!next?.alive && when(next) === when(lone), when(next));

  const held = ['found', 'good', 'poach', 'join'].map((k) => E.isOfficeCard({ id: `office_${k}_40` }));
  check('tld 36 ใบพรรคทุกใบนับเป็นใบของตำแหน่ง (ถูกจับโกงแล้วทิ้ง)', held.every(Boolean) && !E.isOfficeCard({ id: 'office_party_40' }));
}

// นิทานวัยชรา (thai-life-deep ใบ 23 · B96): ยัดเคสเองที่อายุ TALE_AGE−1 แล้วเดินขึ้นปีจริง — ไม่พึ่งว่าบอทได้หลาน/บุญเรื่องไหน
// ตัวควบคุม: บุญเท่ากันเอาเรื่องแรก · บาปหนักกว่าไม่ถูกเล่า · ไม่มีหลาน/มีแต่บาป/อายุไม่ถึง = ไม่มีการ์ด ไม่มีช่อง
{
  const E = await import('../src/engine/index.mjs');
  const { addMember: addKin } = await import('../src/engine/family.mjs');
  const content = loadContent();
  const DEEDS = [
    { age: 20, text: 'เรื่องแรก', bad: false, weight: 2 },
    { age: 30, text: 'เรื่องบาป', bad: true, weight: 9 },
    { age: 40, text: 'เรื่องหลัง', bad: false, weight: 2 },
  ];
  // เดินจาก from จนพ้นอายุ to หรือเจอการ์ดที่ต้องเลือก · seed แรกที่ไม่ตายกลางทาง
  // gkAge = อายุหลานตอนชีวิตอายุ TALE_AGE · ค่าเริ่ม = TALE_LISTENER พอดี
  const taleRun = ({ gk = true, gkAge = E.TALE_LISTENER, deeds = DEEDS, from = E.TALE_AGE - 1, to = E.TALE_AGE } = {}) => {
    for (let s = 1; s < 40; s++) {
      const st = newLife(mixSeed(23, s), content);
      Object.assign(st, { age: from, health: 100, due: [], queue: [], advance: true, deeds: deeds.map((d) => ({ ...d })) });
      if (gk) addKin(st, 'grandchild', { born: st.birthYear + E.TALE_AGE - gkAge });
      const cards = [];
      for (let c = E.nextCard(st); c.kind !== 'death' && !c.choices?.length && st.age <= to; c = E.nextCard(st)) cards.push(c);
      if (!st.dead && st.age >= to) return { st, tales: cards.filter((c) => c.tag === 'tale') };
    }
    return null;
  };
  const yes = taleRun();
  check('ใบ 23 อายุ TALE_AGE + มีหลาน: การ์ดนิทาน 1 ใบ · เล่าบุญน้ำหนักสูงสุด (เท่ากันเอาเรื่องแรก) ไม่ใช่บาปที่หนักกว่า · ข้อความไม่มีคำบุญ/บาป', yes?.tales.length === 1 && yes.st.tale?.text === 'เรื่องแรก' && yes.st.tale.age === 20 && yes.st.tale.told === E.TALE_AGE && yes.tales[0].text.includes('เรื่องแรก') && !/บุญ|บาป/.test(yes.tales[0].text), JSON.stringify(yes?.st.tale ?? null));
  const noGk = taleRun({ gk: false }), onlyBad = taleRun({ deeds: DEEDS.filter((d) => d.bad) }), young = taleRun({ from: E.TALE_AGE - 3, to: E.TALE_AGE - 2 }), baby = taleRun({ gkAge: E.TALE_LISTENER - 1 });
  check('ใบ 23 ไม่มีหลาน / มีแต่บาป / อายุยังไม่ถึง / หลานยังเล็กกว่า TALE_LISTENER: ไม่มีการ์ด ไม่มีช่อง tale', [noGk, onlyBad, young, baby].every((r) => r && !r.tales.length && !('tale' in r.st)));
  // ผังตระกูล: ชีวิตที่เล่า = ช่อง tale {age,text} · ไม่ได้เล่า = ไม่มี key (lineage ถูก hash)
  const lineageOf = (p) => {
    const af = E.startAfterlife(p);
    const P = E.PATHS.findIndex((x) => x.id === 'reborn');
    for (let card = E.nextAfterCard(af); !card.done; card = E.nextAfterCard(af)) {
      if (card.kind === 'path') E.chooseAfter(af, P);
      else if (card.choices?.length) E.chooseAfter(af, Math.max(0, (card.locked ?? []).findIndex((x) => !x)));
    }
    return E.nextLife(af).lineage.findLast((l) => !l.isekai);
  };
  let told = null, quiet = null;
  for (let i = 0; i < 300 && !(told && quiet); i++) {
    const { state: p } = playLife(mixSeed(1, i), content, BOTS.สุ่ม);
    if (p.tale && !told) told = p;
    else if (!p.tale && !quiet) quiet = p;
  }
  const lt = told && lineageOf(told), lq = quiet && lineageOf(quiet);
  check('ใบ 23 ผังตระกูล: ชีวิตที่เล่านิทานมีช่อง tale ตรงเรื่อง · ชีวิตที่ไม่ได้เล่าไม่มี key', Boolean(told) && lt?.tale?.text === told.tale.text && lt.tale.age === told.tale.age && lq && !('tale' in lq), JSON.stringify(lt?.tale ?? null));

  // ใบ 24 หลานที่เล่นต่อ: ยัดหลานอายุ 17 ให้รุ่นก่อนแล้วกดปุ่มสายเลือด · ตัวควบคุม = ลูกสายเลือด (มีนิทานเหมือนกัน) กับหลานของคนที่ไม่ได้เล่า
  const bloodHeir = ({ role = 'grandchild', sex = 'ชาย', side = 'ชาย', tale = true } = {}) => {
    for (let i = 1; i < 60; i++) {
      const { state: p } = playLife(mixSeed(24, i), content, BOTS.สุ่ม);
      Object.assign(p, { sex, identity: undefined, kin: [] });
      if (tale) p.tale = { age: 20, text: 'เรื่องแรก', told: 58 };
      else delete p.tale;
      const born = p.birthYear + p.age - E.HEIR_AGE[0] - 1;
      const kid = addKin(p, 'child', { born: born - 25, sex: side });
      const heir = role === 'child' ? addKin(p, 'child', { born }) : addKin(p, 'grandchild', { born, of: kid.id });
      if (!E.heirCandidates(p).some((c) => c.id === heir.id)) continue;
      const af = E.startAfterlife(p);
      const P = E.PATHS.findIndex((x) => x.id === 'blood');
      for (let card = E.nextAfterCard(af); !card.done; card = E.nextAfterCard(af)) {
        if (card.kind === 'path') E.chooseAfter(af, P, heir.id);
        else if (card.choices?.length) E.chooseAfter(af, Math.max(0, (card.locked ?? []).findIndex((x) => !x)));
      }
      if (af.path !== 'blood') continue;
      return E.nextLife(af);
    }
    return null;
  };
  const retold = (st) => st?.due.filter((c) => c.tag === 'tale') ?? [];
  const SIDES = [['ชาย', 'ชาย', 'ปู่'], ['หญิง', 'ชาย', 'ย่า'], ['ชาย', 'หญิง', 'ตา'], ['หญิง', 'หญิง', 'ยาย']];
  const heard = SIDES.map(([sex, side, word]) => [word, retold(bloodHeir({ sex, side }))]);
  check('ใบ 24 หลานที่เล่นต่อ: การ์ดนิทาน 1 ใบ เรื่องเดียวกับที่เล่า · คำเรียกตรงฝั่ง ปู่/ย่า/ตา/ยาย', heard.every(([word, cards]) => cards.length === 1 && cards[0].text.startsWith(`${word}เคยเล่า`) && cards[0].text.includes('“เรื่องแรก”') && cards[0].text.includes('อายุ 20')), heard.map(([w, c]) => `${w}: ${c[0]?.text ?? '-'}`).join(' · '));
  const child = bloodHeir({ role: 'child' }), silent = bloodHeir({ tale: false });
  check('ใบ 24 ตัวควบคุม: ลูกสายเลือด / หลานของคนที่ไม่ได้เล่า ไม่มีการ์ดนิทาน', Boolean(child && silent) && !retold(child).length && !retold(silent).length);
}

// ตัวเลือกฝืนใจ (dynasty-4): ขาดแค่ค่าสถานะไม่เกิน RELUCT.gap ทุกตัว = กดได้ + ป้าย · ขาดเกินเพดาน/ขาดธงด้วย/ไม่ติด reluctant = ล็อกเหมือนเดิม
{
  const E = await import('../src/engine/index.mjs');
  const base = loadContent();
  const PROBE = 'reluct_probe_01';
  const stat = { health: { min: 50 } };
  const probe = {
    id: PROBE, type: 'A', stage: 'ทำงาน', years: [1900, 2600], text: 'ใบทดสอบฝืนใจ',
    choices: [
      { text: 'ฝืนใจ', requires: { stats: stat, reluctant: true, reason: 'ฝืนไปก่อน' }, merit: [{ cat: 'neutral' }] },
      { text: 'ฝืนใจแต่ขาดธงด้วย', requires: { stats: stat, flags: { has: ['reluct_probe_flag'] }, reluctant: true, reason: 'ขาดธง' }, merit: [{ cat: 'neutral' }] },
      { text: 'ไม่ฝืน', requires: { stats: stat, reason: 'ไม่ถึง' }, merit: [{ cat: 'neutral' }] },
      { text: 'ปกติ', merit: [{ cat: 'neutral' }] },
    ],
  };
  const content = { ...base, events: [...base.events, probe] };
  const cardAt = (health) => {
    const st = newLife(mixSeed(1, 9000), content);
    st.age = 30;
    st.health = health;
    st.scheduled = [{ event: PROBE, age: 30, from: 29, pick: 'x' }];
    st.due = [];
    st.advance = false;
    return E.nextCard(st);
  };
  const near = cardAt(50 - E.RELUCT.gap), far = cardAt(50 - E.RELUCT.gap - 1), ok = cardAt(50);
  check('ฝืนใจ: ขาดสถานะพอดีเพดาน = กดได้ มีป้าย · ขาดธงด้วย/ไม่ติด reluctant ยังล็อก', near.locked[0] === null && near.reluctant?.[0]?.includes('ฝืนใจ') && near.locked[1] && near.locked[2] && !near.reluctant[1] && !near.reluctant[2], JSON.stringify([near.locked, near.reluctant]));
  check('ฝืนใจ: ขาดเกินเพดาน 1 = ล็อก (soft ไม่เท่า why)', far.locked[0] === 'ฝืนไปก่อน' && !far.reluctant, JSON.stringify([far.locked, far.reluctant]));
  check('ฝืนใจ: ถึงเกณฑ์แล้ว = ตัวเลือกปกติ ไม่มีป้าย', ok.locked[0] === null && !ok.reluctant, JSON.stringify([ok.locked, ok.reluctant]));
}
// ลูกติดของคู่ใหม่ (ใบ 101 · decisions ข้อ 155): บท stepchild ไม่ใช่ทายาทจนรับเป็นบุตรบุญธรรม · หย่าก่อนรับ = ตามคู่ไป
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const home = (age = 35) => {
    const st = aloneLife(7, content);
    st.age = age;
    pickFocus(st);
    applyFamily(st, { sets_flags: ['married'], family: [{ add: 'spouse' }] });
    return st;
  };
  const add = (st, age) => applyFamily(st, { family: [{ add: 'stepchild', age }] });
  const steps = (st) => st.kin.filter((m) => m.role === 'stepchild');
  const a = home();
  const rng = () => JSON.stringify([a.kinRng, a.kinCauseRng, a.rng, a.kinSeq]);
  const before = rng();
  add(a, 9);
  const [kid] = steps(a);
  check('ใบ 101 ลูกติดเข้าบ้านอายุตามการ์ด · by = คู่ปัจจุบัน · ไม่ดึงเลขสุ่มของบ้าน', !!kid && E.memberAge(a, kid) === 9 && kid.by === E.spouseOf(a).id && rng() === before);
  check('ใบ 101 ลูกติดไม่นับเป็นลูก/ทายาท ไม่ตั้ง has_kids', E.livingChildren(a) === 0 && !a.flags.has_kids);
  add(a, 2);
  check('ใบ 101 ลูกติดที่ยังอยู่มีได้คนเดียว', steps(a).length === 1);
  const { id, name, bond } = kid;
  applyFamily(a, { family: [{ adopt: 'stepchild' }] });
  check('ใบ 101 รับเป็นบุตรบุญธรรม: คนเดิมกลายเป็น child (id ชื่อ ผูกพันเดิม) · adopted/adoptAge · นับทายาท · ติด has_kids ไม่เพิ่มคน',
    kid.role === 'child' && kid.id === id && kid.name === name && kid.bond === bond && kid.adopted === true && kid.adoptAge === 9 && E.livingChildren(a) === 1 && a.flags.has_kids === true && a.kin.length === 2);
  const young = home(23);
  add(young, 9);
  applyFamily(young, { family: [{ adopt: 'stepchild' }] });
  check('ใบ 101 แก่กว่าเด็กไม่ถึง 15 ปี รับไม่ได้', steps(young).length === 1 && E.livingChildren(young) === 0);
  const d = home();
  add(d, 9);
  applyFamily(d, { family: [{ divorce: 'spouse' }] });
  applyFamily(d, { family: [{ adopt: 'stepchild' }] });
  check('ใบ 101 หย่าก่อนรับ: ลูกติดออกไปกับคู่ (left) รับไม่ได้แล้ว', steps(d).length === 1 && steps(d)[0].left === true && E.livingChildren(d) === 0);
  const cards = content.events.filter((e) => e.id.startsWith('fam_stepkid_'));
  const intro = cards.filter((e) => e.id !== 'fam_stepkid_adopt_01');
  check('ใบ 101 การ์ดแนะนำกั้นด้วย remarried และยังไม่มีลูกติด · ทุกตัวเลือกพาเด็กเข้าบ้าน',
    cards.length === 3 && intro.every((e) => e.when.flags.has.includes('remarried') && e.when.flags.not.includes('has_stepchild') && e.choices.every((c) => c.family.some((o) => o.add === 'stepchild') && c.sets_flags.includes('has_stepchild'))));
  const weds = content.events.filter((e) => /^(remarry|divlove)/.test(e.id)).flatMap((e) => e.choices.flatMap((c) => [c, ...(c.outcomes ?? [])])).filter((c) => c.sets_flags?.includes('married'));
  check(`ใบ 101 การ์ดแต่งใหม่ทุกทางติดธง remarried (${weds.length} ทาง)`, weds.length > 0 && weds.every((c) => c.sets_flags.includes('remarried')));
}

// การ์ดล่อใจตอนมีแฟน (ใบ 179 · decisions 307 · กติกานอกใจ B114): ขึ้นเฉพาะมีแฟนที่ยังไม่แต่ง · ปฏิเสธได้ทุกใบ · ทางรับลง adultery + ธง date_cheated
{
  const content = loadContent();
  const cards = ['date_tempt_young_01', 'date_tempt_work_01'].map((id) => content.events.find((e) => e.id === id));
  const found = content.events.find((e) => e.id === 'date_cheat_found_01');
  const at = (fam) => {
    const st = newLife(mixSeed(1, 1790), content);
    st.age = 24;
    if (fam) applyFamily(st, { family: [{ add: fam }] });
    return st;
  };
  const single = at(null), courting = at('courter'), dating = at('partner'), wed = at('spouse');
  const show = (st) => cards.map((c) => whenOk(st, c.when));
  check('ใบ 179 การ์ดล่อใจแฟน: ขึ้นเฉพาะมีแฟน · โสด/กำลังจีบ/มีคู่ไม่ขึ้น', show(dating).every(Boolean) && [single, courting, wed].every((st) => show(st).every((x) => !x)), JSON.stringify([show(single), show(courting), show(dating), show(wed)]));
  const adult = (c) => c.merit?.some((m) => m.cat === 'adultery');
  const refuse = (c) => !adult(c) && !(c.sets_flags ?? []).length;
  check('ใบ 179 การ์ดล่อใจแฟน: ทุกใบมีทางปฏิเสธ ≥1 · ทางรับลง adultery และตั้งธง date_cheated เท่านั้น (ไม่แตะ we_cheated)', cards.every((c) => c.choices.some(refuse) && c.choices.filter(adult).length >= 1 && c.choices.filter(adult).every((x) => x.sets_flags?.includes('date_cheated') && !x.sets_flags.includes('we_cheated'))));
  dating.flags.date_cheated = true;
  check('ใบ 179 รับแล้ว: การ์ดล่อใจแฟนไม่ขึ้นซ้ำ · การ์ดแฟนรู้ขึ้น · แต่งแล้วการ์ดแฟนรู้ไม่ขึ้น', show(dating).every((x) => !x) && whenOk(dating, found.when) && (applyFamily(dating, { sets_flags: ['married'] }), !whenOk(dating, found.when)));
  const quit = found.choices.find((c) => c.family?.some((o) => o.breakup === 'partner'));
  const st = at('partner');
  applyFamily(st, { family: quit.family });
  check('ใบ 179 แฟนรู้: ทางขอเลิกเลิกจริง (ไม่มีแฟนในบ้านแล้ว) · ทุกทางบาปเป็นกลาง', !familyOk(st, { role: 'partner', alive: true }) && found.choices.every((c) => !adult(c) && (c.outcomes ?? []).every((o) => !adult(o))));
}
// ใบ 342 ลองจุดเปลี่ยนอีกทาง: ถ่ายก่อนเลือก → ทางเดิมได้การ์ดผลตรงที่เล่นจริง · ทางอื่นได้ผลของทางนั้น · ชีวิตจริงไม่ถูกแตะ
{
  const content = loadContent();
  let points = 0, same = 0, withResult = 0, other = 0, otherDiff = 0, untouched = 0, tries = 0;
  const ids = new Set();
  let shown = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const st = newLife(mixSeed(seed, 342), content);
    const rng = makeRng(seed);
    let card = nextCard(st);
    let hasMate = false;
    for (let k = 0; k < 700 && card.kind !== 'death'; k++) {
      // กลุ่มแต่งงานต้องถึงการ์ดแต่ง — ใบ 174 กั้นด้วยแฟนคบ ≥1 ปี จึงให้ทุกชีวิตมีแฟนตอน 21
      if (!hasMate && st.age >= 21) {
        hasMate = true;
        if (!st.kin.some((m) => m.role === 'partner' || m.role === 'spouse')) {
          applyFamily(st, { family: [{ add: 'partner' }] });
          for (const m of st.kin) if (m.role === 'partner') m.since = st.age - 1;
        }
      }
      let point = null, mine = null;
      if (card.choices?.length) {
        const open = openChoices(card);
        const picked = open[rng.int(0, open.length - 1)] ?? 0;
        point = turningPoint(st, card, content);
        if (point) {
          points++;
          ids.add(point.id);
          const before = snapshot({ st }, content);
          mine = turningTry(point, picked, content);
          for (const i of open) {
            const r = turningTry(point, i, content);
            tries++;
            if (i !== picked && r) {
              other++;
              if (r.text !== mine?.text) otherDiff++;
            }
          }
          if (snapshot({ st }, content) === before) untouched++;
        }
        choose(st, picked);
      }
      const queued = point && st.queue.find((c) => c.kind === 'result' && c.evId === point.id && c.tag !== 'loot');
      if (point) {
        if ((mine?.text ?? null) === (queued?.text ?? null)) same++;
        if (mine) withResult++;
      }
      card = nextCard(st);
      // การ์ดผลที่ผู้เล่นเห็นจริง (ใบถัดไปหรือยังรออยู่ในคิว) ต้องเป็นข้อความเดียวกับที่ลองอีกทางอ่าน
      if (point && mine && (card.text === mine.text || st.queue.some((c) => c.text === mine.text))) shown++;
    }
  }
  check('ใบ 342 จุดเปลี่ยน: เจอครบ 3 กลุ่ม (แต่งงาน งาน ทางมืด) · ทางเดิมได้การ์ดผลตรงที่เล่นจริงทุกจุด', ['first_job', 'young_wedding_01'].every((i) => ids.has(i)) && [...ids].some((i) => /^(grey_|teen_gang|police_)/.test(i)) && points > 0 && same === points && withResult > 0 && shown === withResult, JSON.stringify({ points, same, withResult, shown, ids: [...ids] }));
  check('ใบ 342 ตัวควบคุม: ทางอื่นได้ผลของทางนั้น (ต่างจากทางเดิม)', other > 0 && otherDiff > 0, JSON.stringify({ tries, other, otherDiff }));
  check('ใบ 342 ลองอีกทางไม่แตะชีวิตจริง: ภาพถ่ายก่อน/หลังเท่ากันทุกตัวอักษร', untouched === points, `${untouched}/${points}`);
  // แฟนที่เติมให้ทุกชีวิตข้างบนทำให้ชุดนั้นไม่เคยผ่านเคสโสด จึงเช็กตัวกั้นของการ์ดแต่งแยก
  const weds = ['young_wedding_poor_01', 'young_wedding_01', 'young_wedding_rich_01'].map((id) => content.events.find((e) => e.id === id).when);
  const wedAny = (st) => weds.some((w) => whenOk(st, w));
  const solo = newLife(7, content);
  solo.age = 25;
  const blocked = !solo.kin.some((m) => m.role === 'partner' || m.role === 'spouse') && !wedAny(solo);
  applyFamily(solo, { family: [{ add: 'partner' }] });
  solo.kin.find((m) => m.role === 'partner').since = 24;
  check('ใบ 342 ตัวควบคุม: ไม่มีแฟน การ์ดแต่งถูกกั้น · คนเดิมมีแฟนคบ 1 ปีแล้วขึ้น', blocked && wedAny(solo));
}

// tld175 งานแต่งตามฐานะ: ฐานะหนึ่งเข้าได้ใบเดียว · เงื่อนไขอื่นกับปุ่มเท่ากันทั้ง 3 ใบ · ค่างานและสินสอดต่างตามฐานะ
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const cards = ['young_wedding_poor_01', 'young_wedding_01', 'young_wedding_rich_01'].map((id) => content.events.find((e) => e.id === id));
  const hits = E.CLASSES.map((c) => cards.map((k, i) => (k.when.class.includes(c) ? i : null)).filter((i) => i !== null).join());
  check('tld175 ทุกฐานะเข้าได้ใบเดียว · จน 4 / กลาง 3 / รวย 3', hits.join('|') === '0|0|0|0|1|1|1|2|2|2', hits.join('|'));
  const rest = cards.map((k) => JSON.stringify({ ...k.when, class: 0 }) + k.weight);
  check('tld175 เงื่อนไขนอกจากฐานะและน้ำหนักเท่ากัน', rest.every((r) => r === rest[0]));
  const ids = cards.map((k) => k.choices.map((c) => c.id).join());
  check('tld175 รหัสและลำดับตัวเลือกเท่ากัน (เลขลำดับใน log เดิมไม่ขยับ)', ids.every((x) => x === ids[0]) && ids[0].startsWith('big_wedding,quiet_wedding,borrow_dowry,wait,refuse,big_wedding_rite,receive_dowry,elope_her,elope_him,wed_khwan_isan,wed_khwan_north,wed_nikah,wed_church'), ids.join(' / '));
  const at = (k, id) => k.choices.find((c) => c.id === id);
  const money = (id) => cards.map((k) => at(k, id).effects.money.amount).join();
  const need = (id) => cards.map((k) => at(k, id).requires.money.amount).join();
  check('tld175 ค่างาน 1/2/3 ของเงินเก็บต่อปี (ฤกษ์ 1.1/2.1/3.1) · ต้องมีถึง', money('big_wedding') === '-1,-2,-3' && money('big_wedding_rite') === '-1.1,-2.1,-3.1' && need('big_wedding') === '1,2,3' && need('big_wedding_rite') === '1,2,3');
  const back = cards.map((k) => at(k, 'wait').outcomes.flatMap((o) => o.schedules ?? []).map((x) => x.event).join());
  check('tld175 ใบจน/กลาง/รวยนัดผลย้อนของตัวเองเท่านั้น', back.join(' ') === 'echo_fam_ring_back_poor_01 echo_fam_ring_back_01 echo_fam_ring_back_rich_01', back.join(' / '));
  const echo = back.map((id) => content.events.find((e) => e.id === id));
  check('tld175 ผลย้อน 3 ใบมีอยู่จริง ตัวเลือกและผลเท่ากัน', echo.every(Boolean) && echo.every((e) => JSON.stringify(e.choices) === JSON.stringify(echo[0].choices)));
  check('tld175 หญิงรับสินสอด 0.25/0.5/1', money('receive_dowry') === '0.25,0.5,1', money('receive_dowry'));
}

// ใบ 18 RNG แยกสาย: ด่านตายรายปี + บอทใน playLife สุ่มจากคีย์ ไม่พันกับ st.rng ของการ์ด
// ปักค่า 3 ตัวแรก = ใครเปลี่ยนสูตรคีย์/salt ต้องรู้ตัวว่า lifehash จะต่างทั้งกอง
{
  const content = loadContent();
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  check('ใบ 18 hashStr = FNV-1a ("" · "a")', hashStr('') === 0x811c9dc5 && hashStr('a') === 0xe40c292c);
  const du = [0, 1, 2].map((a) => deathU(1, 1, a));
  check('ใบ 18 ปักค่า 3 ตัวแรกสายด่านตาย (seed 1 รุ่น 1 อายุ 0–2)', same(du, [0.9450124700088054, 0.3841383911203593, 0.004305092617869377]), du.join(' '));
  const br = botRngFor(1, 20, 'x', 0);
  const bu = [br.next(), br.next(), br.next()];
  check('ใบ 18 ปักค่า 3 ตัวแรกสายบอท (seed 1 อายุ 20 การ์ด x ครั้งแรก)', same(bu, [0.3185010403394699, 0.5757155069150031, 0.10455464175902307]), bu.join(' '));
  check('ใบ 18 สายบอทต่างกันเมื่อคีย์ต่าง (อายุ · id · ครั้งที่)', new Set([botRngFor(1, 20, 'x', 0), botRngFor(1, 21, 'x', 0), botRngFor(1, 20, 'y', 0), botRngFor(1, 20, 'x', 1)].map((r) => r.next())).size === 4);

  // ระบบ A = การ์ด (st.rng) ดึงเพิ่ม 7 ครั้ง → ระบบ B = ด่านตาย ผลทุกปีเท่าเดิม · ต้องมีปีที่ตายจริงไม่งั้นเทสว่าง
  let deathSame = 0, deaths = 0;
  // ด่านตายเลิกคืนสาเหตุโรคเรื้อรังทุกปีหลังนัด (ใบ 191) ⇒ ปีที่ตายจริงเบาบาง ต้องใช้ชีวิตมากพอให้เทสไม่ว่าง
  const N = 150;
  for (let i = 0; i < N; i++) {
    const s = mixSeed(18, i);
    const a = newLife(s, content), b = newLife(s, content);
    for (let k = 0; k < 7; k++) b.rng.next();
    const ra = [], rb = [];
    for (let age = 30; age < 90; age++) {
      a.age = b.age = age;
      ra.push(deathRoll(a));
      rb.push(deathRoll(b));
    }
    deaths += ra.filter(Boolean).length;
    if (same(ra, rb)) deathSame++;
  }
  check('ใบ 18 การ์ดดึง st.rng เพิ่ม → ด่านตายอายุ 30–89 เท่าเดิมทุกปี', deathSame === N && deaths > N / 10, `เท่าเดิม ${deathSame}/${N} · ปีที่ตาย ${deaths}`);

  // ระบบ A = บอทดึงเลขเพิ่มหลังตัดสินใจ (ตัวเลือกใบนั้นเดิม) → ระบบ B = การเลือกของใบหลัง · ทั้งชีวิตต้องเท่าเดิม
  const greedy = (card, rng, st) => {
    const k = random(card, rng, st);
    rng.next();
    rng.next();
    return k;
  };
  const trace = (s, bot) => {
    const ids = [];
    const r = playLife(s, content, bot, (c) => ids.push(c.id ?? c.kind));
    return `${r.age}|${ids.join(',')}`;
  };
  let lifeSame = 0;
  for (let i = 0; i < 20; i++) if (trace(mixSeed(18, i), random) === trace(mixSeed(18, i), greedy)) lifeSame++;
  check('ใบ 18 บอทดึงเลขเพิ่มบนการ์ดหนึ่ง → ชีวิตทั้งชีวิตเท่าเดิม', lifeSame === 20, `${lifeSame}/20`);
}
// ใบ 354 คำเรียกตามเพศที่ใช้เรียก (speechSex) 3 จุด · ผู้เล่นหญิงข้ามเพศ (เกิดชาย) ต้องได้คำฝั่งหญิง · ชายหญิงปกติคำเดิม
{
  const content = loadContent();
  // 1) filialMirrorText = {ลูกดูแลแบบเรา} การ์ด old_kids_care_01
  const mirror = (sex, identity) => filialMirrorText({ sex, identity, filial: { way: 'self' } });
  check('ใบ 354 ลูกดูแลแบบเรา: หญิงข้ามเพศ → "อยู่กับแม่เอง"', mirror('ชาย', 'หญิงข้ามเพศ').includes('อยู่กับแม่เอง'), mirror('ชาย', 'หญิงข้ามเพศ'));
  check('ใบ 354 ลูกดูแลแบบเรา: ชายปกติ → "อยู่กับพ่อเอง" · หญิงปกติ → แม่', mirror('ชาย').includes('อยู่กับพ่อเอง') && mirror('หญิง').includes('อยู่กับแม่เอง'));

  // 2) growLabel อยู่ใน src/ui/app.mjs (ผูก DOM · import ตรงไม่ได้) → เช็กที่ตัวบรรทัดว่าใช้ speechSex
  const appLines = readFileSync(new URL('../src/ui/app.mjs', import.meta.url), 'utf8').split(/\r?\n/);
  const growLine = appLines.find((l) => l.startsWith('const growLabel'));
  check('ใบ 354 growLabel เลือก หนุ่ม/สาว ตาม speechSex ไม่ใช่ st.sex', !!growLine && growLine.includes("speechSex(st) === 'หญิง' ? 'สาว'") && !growLine.includes('st.sex'), growLine?.slice(0, 80));
  check('ใบ 354 app.mjs import speechSex จาก engine', /[{ ,]speechSex[ ,}]/.test(appLines[0]));

  // 3) elderWord: ทายาทสายเลือด tier 2 ผ่าน nextAfterCard/chooseAfter จริง · legacy.from
  const bot354 = BOTS['สายครอบครัว'];
  const elder = (i, { sex, identity, linkSex }) => {
    let st = null;
    for (let k = 0; k < 60 && !st; k++) {
      const { state } = playLife(mixSeed(0x354a + i, k), content, bot354);
      if (state.kin && !state.tripLost) st = state;
    }
    if (!st) return { err: 'ไม่มีชีวิตที่มีญาติ' };
    st.sex = sex;
    if (identity) st.identity = identity; else delete st.identity;
    for (const m of st.kin.filter((x) => x.role === 'child' || x.role === 'grandchild')) { m.alive = false; m.diedAge = 1; }
    st.estate.money = 50e6;
    const year = st.birthYear + st.age;
    const kid = addMember(st, 'child', { born: year - HEIR_AGE[0] - 20, sex: linkSex });
    kid.sex = linkSex;
    const g = addMember(st, 'grandchild', { born: year - HEIR_AGE[0], of: kid.id });
    const af = startAfterlife(st);
    for (let n = 0; n < 400 && !af.heir; n++) {
      const card = nextAfterCard(af);
      if (card.done) break;
      if (af.pending?.path) {
        const bi = (card.manual ?? []).findIndex(Boolean);
        if (bi < 0) return { err: 'ไม่มีปุ่มสายเลือด' };
        chooseAfter(af, bi, g.id);
      } else if (card.choices?.length) chooseAfter(af, bot354(card, af.botRng, af));
    }
    return af.heir ? { tier: af.heir.tier, from: af.heir.legacy?.from } : { err: 'ไม่มีทายาท' };
  };
  const cases354 = [
    ['ชายปกติ · ลูกหญิง', { sex: 'ชาย', linkSex: 'หญิง' }, 'ตา'],
    ['หญิงปกติ · ลูกหญิง', { sex: 'หญิง', linkSex: 'หญิง' }, 'ยาย'],
    ['ชายปกติ · ลูกชาย', { sex: 'ชาย', linkSex: 'ชาย' }, 'ปู่'],
    ['หญิงปกติ · ลูกชาย', { sex: 'หญิง', linkSex: 'ชาย' }, 'ย่า'],
    ['หญิงข้ามเพศ · ลูกหญิง', { sex: 'ชาย', identity: 'หญิงข้ามเพศ', linkSex: 'หญิง' }, 'ยาย'],
    ['หญิงข้ามเพศ · ลูกชาย', { sex: 'ชาย', identity: 'หญิงข้ามเพศ', linkSex: 'ชาย' }, 'ย่า'],
  ];
  for (const [i, [name, o, want]] of cases354.entries()) {
    const r = elder(i, o);
    // assert ว่าถึง tier 2 จริง ไม่งั้นเคสเชิงลบผ่านเงียบ
    check(`ใบ 354 คำเรียกผู้ให้ของตกทอด (${name}) = ${want}`, !r.err && r.tier === 2 && r.from === want, r.err ?? `tier=${r.tier} from=${r.from}`);
  }
  check('ใบ 354 speechSex หญิงข้ามเพศ = หญิง · ไม่มีอัตลักษณ์ = เพศกาย', speechSex({ sex: 'ชาย', identity: 'หญิงข้ามเพศ' }) === 'หญิง' && speechSex({ sex: 'ชาย' }) === 'ชาย');
}
// ใบ 331 ตัวอย่างมือ: stratum เดียว ข้อ a อันดับรวม +4 จาก 10 · ข้อ b −4 จาก 10 ⇒ เฉลี่ย 0 · shrink 10 ⇒ ±4/20 · stratum ข้อเดียวไม่มีอะไรให้เทียบ
{
  check('ใบ 331 อันดับกลางศูนย์ ค่าเท่ากันได้อันดับเฉลี่ย', centeredRanks([5, 1, 5, 9]).join() === [0, -0.5, 0, 0.5].join(), centeredRanks([5, 1, 5, 9]).join());
  const table = {};
  for (let i = 0; i < 10; i++) { addSample(table, 'c|a b', 'a', 0.4); addSample(table, 'c|a b', 'b', -0.4); addSample(table, 'd|only', 'only', 0.5); }
  const adv = advantages(table, 10);
  check('ใบ 331 คะแนนข้อเทียบใน stratum เดียวกัน = ±0.2', near(adv.a, 0.2) && near(adv.b, -0.2) && adv.only === undefined, JSON.stringify(adv));
  const log = [];
  const greedy = learnedPick('c|a b', ['b', 'a'], { adv, eps: 0, rng: makeRng(1), log });
  const quiet = log.length === 0;
  learnedPick('c|a b', ['b', 'a'], { adv, eps: 1, rng: makeRng(1), log });
  check('ใบ 331 ตาตามตารางกดคะแนนสูงสุดและไม่จด · ตาสำรวจจด', greedy === 1 && quiet && log.length === 1);
  const dyn = { id: 'gen', choices: ['จ่าย 1,200 บาท', 'ไม่จ่าย'] };
  check('ใบ 331 คีย์ตัวเลือก: การ์ดเนื้อหาใช้ลำดับ · การ์ดประกอบสดใช้ข้อความ', choiceKey(dyn, 0, new Set(['gen'])) === 'gen#0' && choiceKey(dyn, 0, new Set()) === 'gen#จ่าย # บาท');
}
// ใบ 127 การ์ดต่อวัยเด็กไม่หักโควตา: quota_free + อายุ < CHAIN_QUOTA_FROM = ไม่หัก · ตั้งแต่อายุตัดหักเหมือนเดิม · ไม่ติดช่องหักเหมือนเดิม (ทั้งเรื่องต่อ next และนัด)
{
  const E = await import('../src/engine/index.mjs');
  const base = loadContent();
  const four = [0, 1, 2, 3].map((i) => ({ text: `ตัวเลือก${i}`, merit: [{ cat: 'neutral' }] }));
  const mk = (id, extra) => ({ id, type: 'A', category: 'society', stage: 'เด็ก', years: [2000, 2800], title: 'ทดสอบ', text: 'ข้อความ', choices: four, ...extra });
  const parent = mk('quota127_parent', { choices: [{ text: 'ไปต่อ', outcomes: [{ weight: 1, text: 'ผล', next: 'quota127_follow' }], merit: [{ cat: 'neutral' }] }, ...four.slice(1)] });
  // ผลต่างของ poolOwed ที่การ์ดต่อหักตอนออก · parent นัดแบบ milestone จึงไม่หักเอง
  const owedBy = (age, flag, how) => {
    const follow = mk('quota127_follow', flag === undefined ? {} : { quota_free: flag });
    const content = { ...base, events: [...base.events, parent, follow] };
    const st = newLife(mixSeed(1, 12700), content);
    st.age = age;
    st.due = [];
    st.advance = false;
    // หลักไมล์ของอายุนั้นออกก่อนนัดและบังการ์ดทดสอบ (อายุ 17 มีทางแยกวัยรุ่น) — ทำเครื่องหมายว่าผ่านแล้ว
    for (const e of base.events) if (e.id.startsWith('milestone_')) st.done[e.id] = true;
    st.scheduled = how === 'next' ? [{ event: parent.id, age, milestone: true }] : [{ event: follow.id, age, from: age - 1, pick: 'x' }];
    const before = st.poolOwed ?? 0;
    const first = E.nextCard(st);
    if (how === 'next') E.choose(st, 0);
    return { id: first.id, owed: (st.poolOwed ?? 0) - before, ok: first.id === (how === 'next' ? parent.id : follow.id) };
  };
  for (const how of ['next', 'sched']) {
    const kid = owedBy(8, true, how), plain = owedBy(8, undefined, how), grown = owedBy(E.CHAIN_QUOTA_FROM, true, how), edge = owedBy(E.CHAIN_QUOTA_FROM - 1, true, how);
    check(`ใบ 127 ${how}: การ์ดต่อติด quota_free อายุ 8 ไม่หักโควตา`, kid.ok && kid.owed === 0, JSON.stringify(kid));
    check(`ใบ 127 ${how}: ตัวควบคุม การ์ดต่อไม่ติดช่อง อายุ 8 หัก 1`, plain.ok && plain.owed === 1, JSON.stringify(plain));
    check(`ใบ 127 ${how}: ติดช่องแต่อายุถึงเลขตัด (${E.CHAIN_QUOTA_FROM}) หักเหมือนเดิม`, grown.ok && grown.owed === 1, JSON.stringify(grown));
    check(`ใบ 127 ${how}: อายุก่อนเลขตัด 1 ปียังไม่หัก`, edge.ok && edge.owed === 0, JSON.stringify(edge));
  }
}
// ชะตารุ่นลูกบนการ์ดตาย (ใบ 338): ลูกที่ยังอยู่ทุกคน ไม่รวมหลาน/ลูกที่ตายแล้ว · กองตามวัย/ลูกบุญธรรม/ลูกอยู่ไกล · พี่น้องกองเดียวกันไม่ซ้ำ · ไม่แตะ state/rng
{
  const content = loadContent();
  const cf = content.childFates;
  const flat = (l) => l.map((x) => (typeof x === 'string' ? x : x.t));
  const mk = () => {
    const st = newLife(mixSeed(1, 338), content);
    st.age = 60;
    return st;
  };
  const none = mk();
  check('ใบ 338 ไม่มีลูก = ไม่มีชะตา (การ์ดตายเหมือนเดิม)', childFates(none, 3) === null);
  const st = mk();
  const small = addMember(st, 'child', { age: 5 });
  const school = addMember(st, 'child', { age: 16 });
  const grown = addMember(st, 'child', { age: 35 });
  const wed = addMember(st, 'child', { age: 40 });
  addMember(st, 'grandchild', { age: 3, of: wed.id });
  const adopt = addMember(st, 'child', { age: 30, adopted: true });
  const far = addMember(st, 'child', { age: 38 });
  far.far = true;
  const gone = addMember(st, 'child', { age: 20 });
  gone.alive = false;
  const before = JSON.stringify(st);
  const out = childFates(st, 3);
  check('ใบ 338 ไม่แตะ state (ไม่ดึง rng ชีวิต · ไม่เขียนช่องใหม่)', JSON.stringify(st) === before);
  check('ใบ 338 ลูกที่ยังอยู่ทุกคนได้ 1 บรรทัด · ไม่รวมหลาน/ลูกที่ตาย', out?.length === 6 && !out.some((f) => f.name === gone.name && f.age === 20) && out.every((f) => f.text), `${out?.length}`);
  const by = (m) => out.find((f) => f.name === m.name && f.age === (m === small ? 5 : m === school ? 16 : m === grown ? 35 : m === wed ? 40 : m === adopt ? 30 : 38));
  const inPool = (f, l) => !!f && flat(l).includes(f.text);
  check('ใบ 338 กองตามวัย: เล็ก · เรียน · โต · แต่งแล้ว', inPool(by(small), cf.pools.small.low) && inPool(by(school), cf.pools.school.low) && inPool(by(grown), cf.pools.grown.low) && inPool(by(wed), cf.pools.wed.low));
  check('ใบ 338 ลูกบุญธรรมใช้กองบุญธรรม', inPool(by(adopt), cf.adopted.grown));
  check('ใบ 338 ลูกอยู่ไกลใช้กอง far', inPool(by(far), cf.far));
  const again = childFates(st, 3);
  check('ใบ 338 seed เดียวกันได้ข้อความเดิม', JSON.stringify(again) === JSON.stringify(out));
  // พี่น้องกองเดียวกัน: ลูกโต 3 คน ฐานะเดียวกัน ต้องไม่ได้ข้อความซ้ำ (กองมีบรรทัดไม่ติดยุคอย่างน้อย 3 = พอสำหรับ 3 คน)
  const sib = mk();
  for (const a of [31, 33, 36]) addMember(sib, 'child', { age: a });
  const sf = childFates(sib, 3);
  check('ใบ 338 พี่น้องกองเดียวกันไม่ได้ข้อความซ้ำ', new Set(sf.map((f) => f.text)).size === 3);
  const lo = childFates(sib, 0).map((f) => f.text), hi = childFates(sib, 9).map((f) => f.text);
  check('ใบ 338 ฐานะพ่อแม่เปลี่ยนกอง', lo.every((t) => flat(cf.pools.grown.low).includes(t)) && hi.every((t) => flat(cf.pools.grown.high).includes(t)));
  // บรรทัดติดยุค: ออกเฉพาะปีในช่วง
  const era = flat(cf.pools.small.low).find((t) => cf.pools.small.low.some((x) => x.t === t && x.years));
  const eraLine = cf.pools.small.low.find((x) => x.years);
  const e1 = mk(), e2 = mk();
  e1.birthYear = eraLine.years[0] - 60;
  e2.birthYear = eraLine.years[1] + 10 - 60;
  const hit = (s) => { let n = 0; for (let i = 0; i < 200; i++) { const q = mk(); q.birthYear = s.birthYear; q.seed = i; addMember(q, 'child', { age: 5 }); if (childFates(q, 0)[0].text === era) n++; } return n; };
  check('ใบ 338 บรรทัดติดยุคออกในช่วงปี · ไม่ออกนอกช่วง', hit(e1) > 0 && hit(e2) === 0, `${hit(e1)} / ${hit(e2)}`);
  // ตัวควบคุม: ถอดเนื้อหาชะตา ⇒ ไม่มีบรรทัด (เคสด้านบนต้องตก)
  check('ใบ 338 ตัวควบคุม: ถอดชะตาออก = null', childFates({ ...st, content: { ...st.content, childFates: undefined } }, 3) === null);
  // ตัวตรวจโหลดต้องตกเมื่อกองบางเกิน/ข้อความมีเลข (ไม่เฉลยค่าซ่อน)
  const src = readFileSync(new URL('../content/rules/child-fates.yaml', import.meta.url), 'utf8');
  const loadMut = (name, f) => {
    const p = join(tmpdir(), `child-fates-${name}.yaml`);
    writeFileSync(p, f(src));
    try { loadChildFates(pathToFileURL(p).href); return 'ผ่าน'; } catch (e) { return e.message; }
  };
  check('ใบ 338 ตัวตรวจโหลด: ไฟล์จริงผ่าน', loadMut('ok', (s) => s) === 'ผ่าน');
  check('ใบ 338 ตัวตรวจโหลด: ข้อความมีเลข = ตก', loadMut('digit', (s) => s.replace('พอโตพอจะช่วยงานได้', 'พออายุ 9 ก็ช่วยงานได้')).includes('ห้ามมีตัวเลข'));
  check('ใบ 338 ตัวตรวจโหลด: กองเหลือบรรทัดไม่ติดยุคไม่ถึง 3 = ตก', loadMut('thin', (s) => s.replace(/ +- "โตมาพร้อมของของคุณไม่กี่ชิ้น ที่ย้ายตามไปทุกที่"\r?\n/, '')).includes('บรรทัดไม่ติดยุค'));
}
// ใบ 358: ตารางล่อให้ไม่ส่งใบสมัครสอบเหล่าแล้วกด "อ่านเกณฑ์อีกรอบ" ซ้ำ — ปีไม่ขยับ ชีวิตต้องจบได้ด้วยเพดานการตัดสิน
{
  const content = loadContent();
  const ids = new Set(content.events.map((e) => e.id));
  const adv = { 'cadet:apply#ส่งใบสมัคร (# เหล่า)': -1, 'cadet:apply#อ่านเกณฑ์ท้ายใบอีกรอบ': 1 };
  const opt = { ids, adv, eps: 0, spendArms: ['normal'], treeArms: ['none'], marketArms: ['none'] };
  // seed ตายตัวใช้ไม่ได้: เพิ่มการ์ดแล้วชีวิตเดิมไม่เจอใบสมัครอีก — หาชีวิตแรกที่ชนเพดาน
  let seed = 0, loop;
  do loop = learnedLife(++seed, content, opt); while (!loop.capped && seed < 200);
  check('ใบ 358 ชีวิตที่บอทกดใบสมัครวน ชนเพดานแล้วจบเอง', loop.capped && loop.age > 0 && loop.seed === seed, `capped=${loop.capped} อายุ ${loop.age}`);
  check('ใบ 358 press ไม่โตเกินเพดาน (+ แขนงใช้จ่าย/ต้นไม้/ตลาด 3)', loop.press.length === LEARNED_CAP + 3, `${loop.press.length}`);
  const again = learnedLife(seed, content, opt);
  check('ใบ 358 seed เดียวกันจบเหมือนเดิม', again.age === loop.age && again.money === loop.money);
  const free = learnedLife(seed, content, { ...opt, adv: {} });
  check('ใบ 358 ชีวิตที่ไม่วนไม่ติดธงเพดาน', !free.capped && free.press.length <= LEARNED_CAP, `capped=${free.capped}`);
  // กดอ่านซ้ำแล้วได้ปุ่มที่ให้ค่า = เก็บเงินกับค่าได้ไม่จำกัดในปีเดียว
  check('ใบ 347 อ่านเกณฑ์ซ้ำแล้วการ์ดผลไม่มีปุ่ม', loop.press.filter((k) => k.startsWith('result#')).length < 50, `กดปุ่มการ์ดผล ${loop.press.filter((k) => k.startsWith('result#')).length} ครั้ง`);
  // ตัวควบคุม: ปิดเพดานชั้นแรก ⇒ วนจริง และเพดานแข็งต้องหยุดพร้อมบอก seed
  let err = '';
  try { learnedLife(seed, content, { ...opt, cap: Infinity, hard: 1500 }); } catch (e) { err = e.message; }
  check('ใบ 358 ตัวควบคุม: เพดานแข็ง throw พร้อม seed', err.includes(`seed ${seed}`) && err.includes('cadet:apply'), err || 'ไม่ throw');
}
// ใบ 356 หญิงข้ามเพศ: แถว lineage เก็บเพศที่ใช้เรียก · ไม่เจอลูกไม่ใช่ลูกเรา (ธง notMine + การ์ด 4 ใบ) · ชายหญิงปกติเท่าเดิม
{
  const content = loadContent();
  const bot356 = BOTS['สายครอบครัว'];
  // 1) lineage: เดินหลังความตายจนได้ทายาท แล้วอ่านแถวล่าสุด
  const lineRow = (i, { sex, identity }) => {
    let st = null;
    for (let k = 0; k < 60 && !st; k++) {
      const { state } = playLife(mixSeed(0x356a + i, k), content, bot356);
      if (state.kin && !state.tripLost) st = state;
    }
    if (!st) return { err: 'ไม่มีชีวิตที่มีญาติ' };
    st.sex = sex;
    if (identity) st.identity = identity; else delete st.identity;
    for (const m of st.kin.filter((x) => x.role === 'child' || x.role === 'grandchild')) { m.alive = false; m.diedAge = 1; }
    st.estate.money = 50e6;
    const year = st.birthYear + st.age;
    const kid = addMember(st, 'child', { born: year - HEIR_AGE[0] - 20, sex: 'หญิง' });
    kid.sex = 'หญิง';
    const g = addMember(st, 'grandchild', { born: year - HEIR_AGE[0], of: kid.id });
    const af = startAfterlife(st);
    for (let n = 0; n < 400 && !af.heir; n++) {
      const card = nextAfterCard(af);
      if (card.done) break;
      if (af.pending?.path) {
        const bi = (card.manual ?? []).findIndex(Boolean);
        if (bi < 0) return { err: 'ไม่มีปุ่มสายเลือด' };
        chooseAfter(af, bi, g.id);
      } else if (card.choices?.length) chooseAfter(af, bot356(card, af.botRng, af));
    }
    return af.heir ? { row: af.heir.lineage.at(-1) } : { err: 'ไม่มีทายาท' };
  };
  for (const [i, [name, o, want]] of [
    ['ชายปกติ', { sex: 'ชาย' }, 'ชาย'],
    ['หญิงปกติ', { sex: 'หญิง' }, 'หญิง'],
    ['หญิงข้ามเพศ', { sex: 'ชาย', identity: 'หญิงข้ามเพศ' }, 'หญิง'],
  ].entries()) {
    const r = lineRow(i, o);
    // assert ว่าได้แถวจริง ไม่งั้นเคสเชิงลบผ่านเงียบ
    check(`ใบ 356 แถว lineage (${name}) sex = ${want}`, !r.err && r.row?.sex === want, r.err ?? `sex=${r.row?.sex}`);
  }
  // 2) notMine: ทอยลูกเกิดช่วงคู่นอกใจ 400 ชีวิต · หญิงข้ามเพศ = 0 · ชายปกติยังได้ (ตัวควบคุม)
  const rate = (identity) => {
    let n = 0;
    for (let i = 0; i < 400; i++) {
      const st = newLife(9000 + i, content);
      st.sex = 'ชาย';
      if (identity) st.identity = identity;
      st.age = 25;
      applyFamily(st, { sets_flags: ['married'], family: [{ add: 'spouse' }] });
      st.flags.spouse_cheated = true;
      st.flagAge.spouse_cheated = 28;
      st.age = 29;
      applyFamily(st, { family: [{ add: 'child' }] });
      if (st.kin.find((m) => m.role === 'child').notMine) n++;
    }
    return n / 400;
  };
  const rMan = rate();
  const rTrans = rate('หญิงข้ามเพศ');
  check('ใบ 356 ลูกเกิดช่วงคู่นอกใจ: ชายปกติยังทอยได้ (ตัวควบคุม) · หญิงข้ามเพศ = 0', rMan > 0.05 && rTrans === 0, `${rMan} / ${rTrans}`);
  // 3) การ์ด fam_not_mine_* 4 ใบกั้น identity ตามเพศกำเนิด
  const nm = content.events.filter((e) => e.id.startsWith('fam_not_mine_'));
  check('ใบ 356 การ์ด fam_not_mine 4 ใบ when.identity = [ตามเพศกำเนิด]', nm.length === 4 && nm.every((e) => e.when.identity?.join() === 'ตามเพศกำเนิด'), nm.map((e) => e.id).join());
}
// ใบ 257 สายหมอพาความรู้แพทย์ข้ามโลก: ค่าตามธง · ทั้งทางไปกลับและปรโลก · ติดทุกชาติต่อเนื่อง · ทริปกลับนับเฉพาะที่เรียนเพิ่ม
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const T = E.ISEKAI_KNOW_T;
  const map = [{}, { med_student: true }, { med_doctor: true }, { nurse_rn: true }, { med_student: true, med_doctor: true }].map(E.isekaiThaiMedic);
  check('ใบ 257 ค่าตามธง: ไม่มี 0 · นักเรียน 10 · หมอ/พยาบาล 20 · ถือหลายธงใช้ค่าสูงสุด', map.join() === '0,10,20,20,20', map.join());
  check('ใบ 257 ค่าตั้งต้นยังไม่ถึง k_medic3', E.ISEKAI_EVENTS.find((e) => e.id === 'k_medic3').know.min > T.thaiMedic.med_doctor);

  const entry = Object.keys(E.ENTRY_EVENTS).find((k) => E.ENTRY_EVENTS[k].trip);
  // เดินจนถึงรายการทุ่มเทแรกของชาตินั้น
  const walk = (isk) => {
    for (let g = 0; g < 60 && !isk.focusOffers.length; g++) {
      const c = E.nextIsekaiCard(isk);
      if (c.entered || c.step === 'end') break;
      if (c.choices.length) E.chooseIsekai(isk, 0);
    }
    return { medic: isk.know?.medic, medic0: isk.medic0, offer: isk.focusOffers.includes('k:medic'), field: 'medic0' in isk };
  };
  const trip = (flags) => {
    const st = newLife(mixSeed(1, 2570), content);
    Object.assign(st.flags, flags);
    st.age = 25;
    st.pending = { entry, risk: true, choices: E.ENTRY_EVENTS[entry].choices.map((text) => ({ text })) };
    E.choose(st, E.ENTRY.accept);
    return walk(st.trip);
  };
  const [doc, rn, stu, none] = [{ med_doctor: true }, { nurse_rn: true }, { med_student: true }, {}].map(trip);
  check('ใบ 257 ไปกลับ: หมอ/พยาบาลเริ่ม 20 มีทางลัดแพทย์ · นักเรียน 10 ไม่มี', [doc, rn].every((r) => r.medic === 20 && r.offer) && stu.medic === 10 && !stu.offer, JSON.stringify([doc, rn, stu]));
  check('ใบ 257 ไปกลับ ตัวควบคุม: ไม่มีธง = 0 ไม่มีทางลัด ไม่มีช่องใหม่', none.medic === 0 && !none.offer && !none.field, JSON.stringify(none));

  // ปรโลก: ถูกเรียกตัว แล้วเลือกตามเทพธิดาต่อทุกครั้งที่ยังเลือกได้
  const after = (flags) => {
    const { state } = playLife(mixSeed(1, 2571), content, BOTS.สุ่ม);
    for (const f of Object.keys(T.thaiMedic)) delete state.flags[f];
    Object.assign(state.flags, flags, { isekai_call: true });
    const af = E.startAfterlife(state);
    const runs = new Map();
    for (let g = 0; g < 4000; g++) {
      const c = E.nextAfterCard(af);
      if (af.isekai && !runs.has(af.isekai.run)) runs.set(af.isekai.run, af.isekai.medic0 ?? 0);
      if (c.done) break;
      if (!c.choices?.length) continue;
      const again = c.kind === 'path' ? E.PATHS.findIndex((p) => p.id === 'isekai') : -1;
      E.chooseAfter(af, again >= 0 && !c.locked?.[again] ? again : Math.max(0, (c.locked ?? []).findIndex((x) => !x)));
    }
    return [...runs];
  };
  const a = after({ med_doctor: true });
  check('ใบ 257 ปรโลก: ชาติแรกและชาติต่อเนื่องได้ค่าเดิม', a.length > 1 && a.every(([, v]) => v === 20), JSON.stringify(a));
  const a0 = after({});
  check('ใบ 257 ปรโลก ตัวควบคุม: ไม่มีธง = 0 ทุกชาติ', a0.length > 0 && a0.every(([, v]) => v === 0), JSON.stringify(a0));

  const bag = (medic, medic0) => E.tripCarry({ st: { fame: 0 }, know: { medic, trade: 0 }, ...(medic0 && { medic0 }) }).knowledge;
  check('ใบ 257 ทริปกลับ: นับเฉพาะที่เรียนเพิ่ม · ไม่เรียน = 0 · ต่ำกว่าค่าตั้งต้นไม่ติดลบ', bag(20, 20) === 0 && bag(25, 20) === bag(5) && bag(25, 20) > 0 && bag(3, 20) === 0, `${bag(20, 20)} · ${bag(25, 20)} vs ${bag(5)} · ${bag(3, 20)}`);
  check('ใบ 257 ทริปกลับ ตัวควบคุม: เซฟไม่มีช่องใหม่นับรวมเหมือนเดิม', bag(20) > 0, `${bag(20)}`);
}
// ใบ 128 ตัวเลือกผลตายตัวต่อเรื่องได้: result + next = การ์ดผลแล้วตามด้วยการ์ดต่อ · ไม่มี next หรือ when ไม่ผ่าน = จบที่การ์ดผล
{
  const E = await import('../src/engine/index.mjs');
  const base = loadContent();
  const four = [0, 1, 2, 3].map((i) => ({ text: `ตัวเลือก${i}`, merit: [{ cat: 'neutral' }] }));
  const mk = (id, extra) => ({ id, type: 'A', category: 'society', stage: 'ทำงาน', years: [2000, 2800], title: 'ทดสอบ', text: 'ข้อความ', choices: four, ...extra });
  const run = (next, when) => {
    const parent = mk('fixed128_parent', { choices: [{ text: 'ไปต่อ', result: 'ผลตายตัว', ...(next ? { next: 'fixed128_follow' } : {}), merit: [{ cat: 'neutral' }] }, ...four.slice(1)] });
    const follow = mk('fixed128_follow', when ? { when } : {});
    const content = { ...base, events: [...base.events, parent, follow] };
    const st = newLife(mixSeed(1, 12800), content);
    st.age = 30;
    st.due = [];
    st.advance = false;
    for (const e of base.events) if (e.id.startsWith('milestone_')) st.done[e.id] = true;
    st.scheduled = [{ event: parent.id, age: 30, milestone: true }];
    const first = E.nextCard(st);
    E.choose(st, 0);
    const result = E.nextCard(st);
    if (result.choices?.length) E.choose(st, 0);
    const after = E.nextCard(st);
    return { first: first.id, result: result.text, after: after?.id, fired: st.fired[follow.id]?.n ?? 0, age: st.age };
  };
  const chained = run(true), plain = run(false), blocked = run(true, { age: [60, 70] });
  check('ใบ 128 result+next: การ์ดผลแล้วตามด้วยการ์ดต่ออายุเดียวกัน', chained.first === 'fixed128_parent' && chained.result === 'ผลตายตัว' && chained.after === 'fixed128_follow' && chained.fired === 1 && chained.age === 30, JSON.stringify(chained));
  check('ใบ 128 ตัวควบคุม: result ไม่มี next ไม่ออกการ์ดต่อ', plain.result === 'ผลตายตัว' && plain.after !== 'fixed128_follow' && plain.fired === 0, JSON.stringify(plain));
  check('ใบ 128 result+next: when ของการ์ดต่อไม่ผ่าน = จบที่การ์ดผล', blocked.result === 'ผลตายตัว' && blocked.after !== 'fixed128_follow' && blocked.fired === 0, JSON.stringify(blocked));
}
// ใบ 370 เครื่องใหม่ไม่เด้งแผงอัปเดต · แผ่นอยู่ใน src/ui/app.mjs (ผูก DOM · import ตรงไม่ได้) → ตัดช่วงโค้ดมารันกับที่เก็บปลอม
{
  const app = readFileSync(new URL('../src/ui/app.mjs', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const code = app.slice(app.indexOf('const NOTES_KEY = '), app.indexOf('// เซฟเก่าไม่มี since'));
  const tail = app.slice(app.indexOf('\ntextApply();'));
  const boot = tail.slice(0, tail.indexOf('notesBoot(newDevice);') + 'notesBoot(newDevice);'.length);
  const open = (store, src = code) => {
    let shown = 0;
    const env = {
      localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); } },
      RELEASE_NOTES: [{ v: 'v2', items: ['ก'] }, { v: 'v1', items: ['ข'] }],
      APP_VERSION: 'v2',
      root: { firstElementChild: {} },
      el: () => ({ append() {} }),
      openSheet: () => { shown++; },
      sheetClose: () => {},
      textApply: () => {},
      boot: () => { store.snap ??= 'x'; },
      snapExists: () => !!store.snap,
      saveRead: () => (store.old ? {} : null),
    };
    new Function(...Object.keys(env), src + boot)(...Object.values(env));
    return shown;
  };
  const KEY = 'next-life-notes-seen-v1';
  const fresh = {};
  check('ใบ 370 เซฟว่าง ไม่เคยปิดแผง: ไม่เด้ง และจำรุ่นปัจจุบัน', open(fresh) === 0 && JSON.parse(fresh[KEY]).v === 'v2', fresh[KEY]);
  check('ใบ 370 เครื่องใหม่เปิดรอบสอง (มีเซฟแล้ว) รุ่นเดิม: ไม่เด้ง', open(fresh) === 0);
  check('ใบ 370 มีเซฟ v2 ไม่เคยปิดแผง: เด้ง', open({ snap: 'x' }) === 1);
  check('ใบ 370 มีเซฟ v1 ไม่เคยปิดแผง: เด้ง', open({ old: 'x' }) === 1);
  check('ใบ 370 เคยปิดแผงรุ่นเก่า ไม่มีเซฟ: เด้ง', open({ [KEY]: '{"v":"v1"}' }) === 1);
  // ตัวควบคุม: ถอดทางข้ามเครื่องใหม่ ⇒ เซฟว่างต้องเด้ง
  const mutant = code.replace('if (newDevice) return notesMark();', '');
  check('ใบ 370 ตัวควบคุม: ถอดทางข้าม = เครื่องใหม่เด้ง', mutant !== code && open({}, mutant) === 1);
}
// ใบ 365: ข่าวเศรษฐกิจที่ถูกข้ามเพราะ ERA_GAP ไม่ทำให้พอร์ตขาดทุนปีนั้น · กำไร หนี้ และข่าวชนิดอื่นเท่าเดิม
{
  const base = loadContent();
  const START = 1_000_000;
  const retOf = (seed) => {
    const year = newLife(seed, base).birthYear + 1;
    return { seed, year, r: portfolioReturn(base.era, seed, { stock: 1 }, year) };
  };
  const find = (ok) => { for (let s = 1; s < 5000; s++) { const x = retOf(s); if (ok(x.r)) return x; } throw new Error('ใบ 365 หา seed ไม่ได้'); };
  // เดินปีแรกของชีวิตเดียวกัน ต่างกันแค่ข่าวของปีนั้นและช่องว่าง
  const firstYear = ({ seed, year }, kind, { gap = true, money = START, workFrom = null } = {}) => {
    const events = kind ? [{ id: 't365', from: protoYear(base.era, seed, year), name: 'ข่าวทดสอบ', kind }] : [];
    const st = newLife(seed, { ...base, era: { ...base.era, events } });
    Object.assign(st, { money, workFrom, alloc: { stock: 1 }, lastEraAge: gap ? 0 : null });
    const walked = () => st.trail.find((t) => t.year === year);
    for (let i = 0; i < 50 && !walked(); i++) if (nextCard(st).choices?.length && !walked()) choose(st, 0);
    return { money: walked().money, news: st.lastEraAge === 1 };
  };
  const down = find((r) => r < -0.05), up = find((r) => r > 0.05);
  const none = firstYear(down, null), skipped = firstYear(down, 'economy');
  check('ใบ 365 ข่าวเศรษฐกิจถูกข้าม ปีขาดทุนไม่หักพอร์ต', !skipped.news && Math.abs(skipped.money * (1 + down.r) - none.money) <= 2, `ข้าม ${skipped.money} ฐาน ${none.money} r ${f2(down.r)}`);
  const shown = firstYear(down, 'economy', { gap: false });
  check('ใบ 365 ข่าวเศรษฐกิจที่ออกจริง หักเท่าเดิม', shown.news && shown.money === none.money, `${shown.money} / ${none.money}`);
  const other = firstYear(down, 'disaster');
  check('ใบ 365 ข่าวชนิดอื่นที่ถูกข้าม หักเท่าเดิม', !other.news && other.money === none.money, `${other.money} / ${none.money}`);
  const gain = firstYear(up, null);
  check('ใบ 365 ข่าวเศรษฐกิจถูกข้าม ปีกำไรยังได้', firstYear(up, 'economy').money === gain.money && gain.money > START, `${gain.money}`);
  // ก่อนทำงานเงินติดลบถูกล้างเป็น 0 (homePays) ทั้งสองฝั่ง เทียบแล้ว 0===0 — ต้องให้ทำงานแล้วเพื่อให้ยอดติดลบอยู่ถึงสิ้นปี
  const debt = { money: -START, workFrom: 0 };
  const owed = firstYear(down, 'economy', debt), owedBase = firstYear(down, null, debt);
  check('ใบ 365 ดอกหนี้ไม่แตะ', owed.money < 0 && owed.money === owedBase.money, `${owed.money} / ${owedBase.money}`);
}
// ใบ tld18 ศิษย์จากอาชีพ ข้อ 1 บทบาท disciple: id นับแยก · ไม่ดึง kinRng/kinSeq/kinCauseRng · เพดานนับคนตายด้วย · ไม่เข้า KIN_HOUSEHOLD
{
  const { DISCIPLE, BOND_START, FUNERAL_WHO, LETTER_TO } = await import('../src/engine/family.mjs');
  const content = loadContent();
  const mk = (n, role = 'disciple') => { const st = aloneLife(7, content); st.age = 45; if (n) applyFamily(st, { family: [{ add: role, n }] }); return st; };
  const none = mk(0), three = mk(3);
  const ds = three.kin.filter((m) => m.role === 'disciple');
  const ageOf = (m) => three.birthYear + three.age - m.born;
  check('ใบ tld18 ศิษย์เข้าบ้าน: id นับแยก (30001+) · own · มีชื่อ/เพศ · bond เริ่มตาม BOND_START', ds.length === 3 && ds.map((m) => m.id).join() === '30001,30002,30003' && ds.every((m) => m.own && m.name && ['ชาย', 'หญิง'].includes(m.sex) && m.bond === BOND_START.disciple), JSON.stringify(ds.map((m) => [m.id, m.own, m.sex, m.bond])));
  const ages = [];
  for (let s = 1; s <= 60; s++) { const st = aloneLife(s, content); st.age = 45; const m = addMember(st, 'disciple'); ages.push(st.birthYear + 45 - m.born); }
  const [lo, hi] = DISCIPLE.age;
  check('ใบ tld18 อายุตอนมาขออยู่ในช่วง DISCIPLE.age และสุ่มได้ครบสองขอบ', ages.every((a) => a >= lo - 1 && a <= hi + 1) && Math.max(...ages) - Math.min(...ages) === hi - lo, `${Math.min(...ages)}–${Math.max(...ages)} · อายุที่แถวแรก ${ds.map(ageOf).join()}`);
  check('ใบ tld18 ไม่ดึง kinRng/kinSeq/kinCauseRng/ownSeq', JSON.stringify([three.kinRng, three.kinSeq, three.kinCauseRng, three.ownSeq]) === JSON.stringify([none.kinRng, none.kinSeq, none.kinCauseRng, none.ownSeq]));
  const track = (st) => { applyFamily(st, { family: [{ add: 'child' }, { add: 'child' }] }); for (let y = 0; y < 30; y++) { st.age += 1; ageKin(st, st.birthYear + st.age); } return JSON.stringify([st.kin.filter((m) => m.role === 'child' || m.role === 'grandchild').map((m) => [m.id, m.name, m.sex, m.born, m.alive]), st.kinRng.next()]); };
  const base = track(mk(0));
  check('ใบ tld18 ลูก/หลานที่ตามมา + ผลตาย 30 ปี + เลขสุ่มถัดไป เท่าชีวิตที่ไม่มีศิษย์', track(mk(3)) === base);
  check('ใบ tld18 ตัวควบคุม: เพิ่มคู่ (ใช้สายสุ่มเดิม) แล้วผลต่าง', track(mk(1, 'spouse')) !== base);
  const cap = mk(3);
  cap.kin[0].alive = false;
  check('ใบ tld18 เพดาน DISCIPLE.max นับทุกคนที่เคยรับ รวมคนที่ตาย', addMember(cap, 'disciple') === null && cap.kin.filter((m) => m.role === 'disciple').length === DISCIPLE.max && cap.discSeq === 3);
  const row = familyOf(three).filter((m) => m.role === 'disciple');
  check('ใบ tld18 แผงครอบครัวเห็นศิษย์พร้อมชื่อ · familyOk นับได้', row.length === 3 && row.every((m) => m.name) && familyOk(three, { role: 'disciple', count: [3, 3] }));
  const bond0 = ds.map((m) => m.bond);
  const old = mk(3);
  for (let y = 0; y < 90; y++) { old.age += 1; ageKin(old, old.birthYear + old.age); }
  const dead = old.kin.filter((m) => m.role === 'disciple');
  check('ใบ tld18 ศิษย์ตายตามตารางชีพ · ไม่ลงบันทึกสูญเสียในบ้าน · bond ลดรายปีแบบเพื่อนรุ่น ไม่ต่ำกว่าพื้น', dead.every((m) => !m.alive && m.diedAge > 0) && (old.kinLoss ?? []).every((l) => l.role !== 'disciple') && dead.every((m, i) => m.bond < bond0[i] && m.bond >= BOND_FLOOR), JSON.stringify(dead.map((m) => [m.alive, m.diedAge, m.bond])));
  check('ใบ tld18 งานศพนับศิษย์', FUNERAL_WHO.roles.includes('disciple') && !!funeralWho(three, 0)?.text?.includes('ศิษย์ 3 คน'), funeralWho(three, 0)?.text ?? 'ไม่มีข้อความ');
  const will = mk(1);
  applyFamily(will, { family: [{ add: 'peer' }, { add: 'spouse' }] });
  const first = letterTo(will)?.role;
  applyFamily(will, { family: [{ add: 'child' }] });
  check('ใบ tld18 จดหมายคำฝาก: ลูกก่อนศิษย์ · ศิษย์ก่อนเพื่อนรุ่น/คู่', first === 'disciple' && letterTo(will)?.role === 'child' && LETTER_TO[1][0] === 'disciple', `${first} → ${letterTo(will)?.role}`);
}
// ใบ tld18 ข้อ 2–3 การ์ดรับศิษย์ + เล่นต่อเป็นศิษย์
{
  const E = await import('../src/engine/index.mjs');
  const { DISCIPLE, DISCIPLE_ASK, addMember } = await import('../src/engine/family.mjs');
  const { DISCIPLE_HEIR, LEGACY } = await import('../src/engine/afterlife.mjs');
  // การ์ดฝากลูก (tld 19) ให้ศิษย์เองได้ ตัวควบคุมของบล็อกนี้นับเฉพาะศิษย์จากการ์ดรับศิษย์
  const all = loadContent();
  const content = { ...all, events: all.events.filter((e) => e.id !== 'friend_bye_entrust') };
  const bot = BOTS['สายครอบครัว'];
  const isAsk = (card) => card.choices?.length && String(card.id ?? '').startsWith(DISCIPLE_ASK.prefix);
  const askRun = (p) => {
    const was = DISCIPLE_ASK.p;
    DISCIPLE_ASK.p = p;
    const out = { asks: [], accepted: 0, named: 0, most: 0, stray: 0 };
    try {
      for (let i = 0; i < 40; i++) {
        let before = null;
        const ages = [];
        const { state } = playLife(mixSeed(0x18d, i), content, (card, rng, st) => (isAsk(card) ? 0 : bot(card, rng, st)), (card, st) => {
          const ds = (st.kin ?? []).filter((m) => m.role === 'disciple');
          if (before !== null && ds.length > before) { out.accepted++; if (card.kind === 'result' && card.text.includes(ds.at(-1).name)) out.named++; }
          before = null;
          if (isAsk(card)) { ages.push(st.age); before = ds.length; }
        });
        out.asks.push(ages);
        out.most = Math.max(out.most, (state.kin ?? []).filter((m) => m.role === 'disciple').length);
        if (!ages.length && state.discAsk !== undefined) out.stray++;
      }
    } finally {
      DISCIPLE_ASK.p = was;
    }
    return out;
  };
  const on = askRun(1), off = askRun(0);
  const flat = on.asks.flat();
  const [lo, hi] = DISCIPLE_ASK.teacher;
  check('ใบ tld18 การ์ดรับศิษย์: ออกเฉพาะครูในช่วงอายุ · ห่าง ≥ gap · รับได้ไม่เกินเพดาน', flat.length > 0 && flat.every((a) => a >= lo && a <= hi + 1) && on.asks.every((xs) => xs.every((a, i) => !i || a - xs[i - 1] >= DISCIPLE_ASK.gap)) && on.most === DISCIPLE.max, `${flat.length} ใบ · ${Math.min(...flat)}–${Math.max(...flat)} · สูงสุด ${on.most} คน`);
  check('ใบ tld18 กดรับแล้วได้ศิษย์ และผลเรียกชื่อคนใหม่', on.accepted > 0 && on.named === on.accepted, `รับ ${on.accepted} · มีชื่อ ${on.named}`);
  check('ใบ tld18 ตัวควบคุม p=0: ไม่มีการ์ด ไม่มีศิษย์ ไม่มีช่อง discAsk', off.asks.flat().length === 0 && off.most === 0 && off.stray === 0);

  const askEv = content.events.find((c) => c.id === 'disciple_trade_01');
  const queuedAsk = (patch) => {
    const st = newLife(7, content);
    Object.assign(st, { age: 51, queue: [{ kind: 'eraEvent', ev: askEv, age: 51 }], discAsk: 51, occupation: 'craft', workFrom: 25 }, patch);
    st.done[askEv.id] = true;
    const card = nextCard(st);
    return { shown: card.id === askEv.id, done: !!st.done[askEv.id], asked: st.discAsk !== undefined };
  };
  const stays = queuedAsk({}), quit = queuedAsk({ occupation: 'service' }), monk = queuedAsk({ outside: { kind: 'monk' } });
  check('ใบ 387 อาชีพเปลี่ยน/ออกจากบ้านก่อนการ์ดรับศิษย์โชว์ = ไม่โชว์ และคืนโควตาถาม', stays.shown && [quit, monk].every((r) => !r.shown && !r.done && !r.asked), JSON.stringify({ stays, quit, monk }));

  const dead = () => {
    for (let i = 0; i < 80; i++) {
      const { state } = playLife(mixSeed(0x18e, i), content, bot);
      if (state.kin && !state.tripLost && state.age >= 55 && !E.heirCandidates(state).length) return state;
    }
    throw new Error('ไม่มีชีวิตตั้งต้นสำหรับเทสศิษย์');
  };
  // ครูคนเดียวกันทุกกรณี: เล่นซ้ำจาก seed แล้วเติมคนเอง
  const teacher = ({ kid, pupils }) => {
    const st = dead();
    const year = st.birthYear + st.age;
    st.estate = { ...st.estate, money: 50e6, year };
    st.fame = 3;
    if (kid) addMember(st, 'child', { born: year - 18 });
    for (const age of pupils) addMember(st, 'disciple', { born: year - age });
    return st;
  };
  const toPath = (st) => {
    const af = E.startAfterlife(st);
    for (let g = 0; g < 400; g++) {
      const card = E.nextAfterCard(af);
      if (af.pending?.path) return { af, card };
      if (card.choices?.length) E.chooseAfter(af, bot(card, af.botRng, af));
    }
    throw new Error('ไม่ถึงการ์ดทางเกิด');
  };
  const play = (st, want) => {
    const { af, card } = toPath(st);
    const b = card.manual.findIndex(Boolean);
    E.chooseAfter(af, b, want(card.heirs).id);
    const back = E.restore(E.snapshot({ st: af.st, af }, content), content).af;
    let last = null;
    for (let g = 0; g < 400 && !back.heir; g++) {
      last = E.nextAfterCard(back);
      if (last.choices?.length) E.chooseAfter(back, bot(last, back.botRng, back));
      else if (last.done) break;
    }
    return { card, label: card.choices[b], af: back, carry: last, next: E.nextLife(back) };
  };
  const mix = teacher({ kid: true, pupils: [16, 35, 36] });
  const list = E.heirCandidates(mix);
  check('ใบ tld18 รายชื่อผู้สืบ: ลูกหลานก่อน ศิษย์ต่อท้าย · อายุศิษย์ตามช่วง', list.map((m) => m.role).join() === 'child,disciple,disciple' && list.slice(1).map((m) => m.age).join() === DISCIPLE_HEIR.age.join(), JSON.stringify(list.map((m) => [m.role, m.age])));
  const st0 = teacher({ kid: false, pupils: [20] });
  const t = play(st0, (h) => h[0]);
  const h = t.af.heir, n = t.next;
  check('ใบ tld18 มีแต่ศิษย์ก็เล่นต่อได้ · ปุ่มเป็น "ผู้สืบทอด"', t.label === 'เล่นต่อเป็นผู้สืบทอด' && t.card.text.includes('ศิษย์'), `${t.label} · ${t.card.text}`);
  const units = E.legacyUnits(st0, 1) * DISCIPLE_HEIR.legacy;
  check('ใบ tld18 มรดกศิษย์ = 20% ของกองทั้งก้อน', units > 0 && Math.abs(h.legacy.units - units) < 1e-9, `${h.legacy.units} / ${units}`);
  check('ใบ tld18 ศิษย์ไม่รับของบ้านครู: ชั้นญาติ พ่อแม่ ธง ของตกทอด พี่น้อง สัตว์ ชื่อเสียง โบนัสบ้าน', h.tier === null && h.parents === null && !h.heirloom && !h.sibs && !h.deadKin && h.pets.length === 0 && h.fame === 0 && !Object.keys(h.homeFlags).length && !Object.keys(h.taboos).length && !h.kin.relations && !h.kin.network && !h.treeParent && !h.nature);
  const intro = n.due.find((c) => c.kind === 'intro');
  check('ใบ tld18 ชีวิตศิษย์: ชื่อ/อายุจริง · พ่อแม่ใหม่ · ครูอยู่ผังตระกูล · ไม่ใช่สายเลือด', n.name === h.name && n.age === 20 && n.parents.length === 2 && !n.parents.some((p) => p.ancestor) && n.lineage.at(-1).path === 'disciple' && n.lineage.at(-1).name === st0.name && !n.kin.some((m) => m.role === 'sibling') && !E.whenOk(n, { blood_heir: true }));
  const said = JSON.stringify(intro);
  check('ใบ tld18 การ์ดเปิด/ส่งต่อเรียกครู ไม่เรียกพ่อแม่หรือญาติ', said.includes(`ครู${st0.name}`) && said.includes('เล่นต่อเป็นศิษย์') && t.carry.text.includes('ศิษย์อายุ 20') && !E.CHRONICLE_ELDER.some((s) => said.includes(s.split('{e}').at(-1))), `${t.carry.text} · ${(intro.inherit ?? []).join(' / ')}`);
  check('ใบ tld18 มรดกถึงมือพร้อมข้อความของศิษย์', n.due.some((c) => c.tag === 'inherit' && c.text.includes('ไว้ให้ศิษย์')));
  const end = playLife(n.seed, content, bot, null, n);
  check('ใบ tld18 ชีวิตศิษย์เดินจนจบและเข้าระหว่างชาติได้', end.state.dead && !!E.playAfterlife(end.state, bot).heir);
  const withP = play(teacher({ kid: true, pupils: [20] }), (hs) => hs[0]).af.heir;
  const without = play(teacher({ kid: true, pupils: [] }), (hs) => hs[0]);
  check('ใบ tld18 ฝั่งลูกได้เท่าเดิมแม้มีศิษย์', JSON.stringify([withP.legacy, withP.cls, withP.carried, withP.bonus, withP.fame]) === JSON.stringify([without.af.heir.legacy, without.af.heir.cls, without.af.heir.carried, without.af.heir.bonus, without.af.heir.fame]));
  check('ใบ tld18 ตัวควบคุม: ไม่มีศิษย์ ปุ่มป้ายเดิม', without.label === 'เล่นต่อเป็นผู้สืบสายเลือด', without.label);
  // ศิษย์เริ่มชีวิตได้แก่กว่าลูกหลาน: เกินปีจบมหาวิทยาลัยต้องไม่ค้างสถานะกำลังเรียน
  const at = (age, knowledge) => E.newLife(h.seed, content, { ...h, skills: [], ...(h.ledger && { ledger: structuredClone(h.ledger) }), bonus: { ...h.bonus, knowledge }, start: { ...h.start, age } });
  const job = (s) => s.due.some((c) => c.kind === 'eraEvent') || !!s.needJob;
  const still = at(20, 100);
  const grads = [22, 23, 35].map((a) => at(a, 100));
  const low = at(27, -100);
  const shown = JSON.stringify([still, ...grads, low].map((s) => [s.age, Math.round(s.knowledge), s.school, s.edu, job(s)]));
  check('ใบ tld18 ศิษย์อายุเกินวัยเรียน: ความรู้ถึง = จบอุดมศึกษา หางาน · ไม่ถึง = จบมัธยม · 20 ยังเรียน', still.school === 'uni' && grads.every((s) => s.school === null && s.edu === 'อุดมศึกษา' && job(s)) && low.knowledge < 55 && low.school === null && low.edu === 'มัธยม' && job(low), shown);
}
// ใบ tld392 ศิษย์มีเรื่องต่อ: รับแล้วผูกพันกับคนใหม่ + นัดมาหา · การ์ดมาเยี่ยมไม่ออกเมื่อศิษย์ตาย
{
  const E = await import('../src/engine/index.mjs');
  const { BOND_START, addMember } = await import('../src/engine/family.mjs');
  const content = loadContent();
  const byId = (id) => content.events.find((c) => c.id === id);
  const pick = (ev, idx, setup, age = 51) => {
    const st = newLife(7, content);
    Object.assign(st, { age, queue: [{ kind: 'eraEvent', ev, age }], discAsk: age, occupation: 'craft', workFrom: 25 });
    st.done[ev.id] = true;
    setup?.(st);
    const shown = E.nextCard(st).id === ev.id;
    E.choose(st, idx);
    return { st, shown, ds: st.kin.filter((m) => m.role === 'disciple') };
  };
  const oldPupil = (st) => addMember(st, 'disciple', { born: st.birthYear + st.age - 30 });
  for (const id of ['disciple_trade_01', 'disciple_shop_01']) {
    // ใบร้านต้องมีกิจการ ไม่งั้นแกนถอดการ์ดตอนโชว์
    const r = pick(byId(id), 0, (st) => { if (id === 'disciple_shop_01') { st.occupation = 'service'; st.flags.own_business = true; } oldPupil(st); });
    const nom = r.st.scheduled.filter((x) => x.event === 'pupil_visit_02');
    const bonds = r.ds.map((m) => m.bond);
    check(`ใบ tld392 ${id} รับศิษย์: คนใหม่ bond เริ่ม+8 คนเก่าเท่าเดิม · นัดมาบอกข่าว 12–18 ปี`, r.shown && bonds.join() === [BOND_START.disciple, BOND_START.disciple + 8].join() && nom.length === 1 && nom[0].age >= 63 && nom[0].age <= 69, JSON.stringify({ shown: r.shown, bonds, nom }));
  }
  for (const [id, want] of [['pupil_visit_01', [8, 5, 2, 0]], ['pupil_visit_02', [8, 8, 3, 0]]]) {
    const ev = byId(id);
    const got = want.map((_, i) => pick(ev, i, oldPupil, 65).ds[0].bond - BOND_START.disciple);
    check(`ใบ tld392 ${id} ผูกพันรายตัวเลือกตามที่เคาะ`, got.join() === want.join(), got.join());
    const st = newLife(7, content);
    st.age = 65;
    const m = oldPupil(st);
    const alive = E.whenOk(st, ev.when);
    m.alive = false;
    check(`ใบ tld392 ${id} ออกได้เมื่อศิษย์ยังอยู่ ไม่ออกเมื่อตายแล้ว`, alive && !E.whenOk(st, ev.when));
  }
  const pool = byId('pupil_visit_01');
  check('ใบ tld392 ใบกองสุ่ม weight 2 ออกครั้งเดียว', pool.weight === 2 && !pool.repeat, `${pool.weight} · ${JSON.stringify(pool.repeat)}`);
  // ศิษย์สองคน: ชื่อบนการ์ดกับคนที่ได้ bond ต้องเป็นคนเดียวกัน คือคนรับมาก่อนสุดที่ผ่าน when · อายุเรียงตามลำดับรับ
  for (const [id, ages, want] of [['pupil_visit_01', [30, 28], 0], ['pupil_visit_01', [16, 30], 1], ['pupil_visit_02', [30, 16], 0], ['pupil_visit_02', [16, 30], 0]]) {
    const ev = byId(id);
    const st = newLife(7, content);
    Object.assign(st, { age: 65, queue: [{ kind: 'eraEvent', ev, age: 65 }], discAsk: 65 });
    st.done[ev.id] = true;
    const ds = ages.map((a) => addMember(st, 'disciple', { born: st.birthYear + 65 - a }));
    const card = E.nextCard(st);
    E.choose(st, 0);
    const named = ds.map((m) => card.text.includes(m.name));
    const gain = ds.map((m) => m.bond - BOND_START.disciple);
    check(`ใบ tld392 ${id} ศิษย์อายุ ${ages.join('+')} เรียกและลง bond คนที่ ${want + 1}`, card.id === id && named.join() === ds.map((_, i) => i === want).join() && gain.join() === ds.map((_, i) => (i === want ? 8 : 0)).join(), JSON.stringify({ shown: card.id, named, gain }));
  }
}
// tld451 นัดของศิษย์คนไหน การ์ดเรียกชื่อและลง bond คนนั้น · คนนั้นตายก่อน = เงียบ (tld 983) · เดินผ่านการรับศิษย์กับตารางนัดจริง ไม่ยัดการ์ดเข้าคิว
{
  const E = await import('../src/engine/index.mjs');
  const { addMember } = await import('../src/engine/family.mjs');
  const content = loadContent();
  const accept = content.events.find((c) => c.id === 'disciple_trade_01');
  // ages = อายุที่รับศิษย์แต่ละคน · นัดถูกตั้งเป็นอายุ 62 กับ 65 ตามลำดับ · older = มีศิษย์ที่ไม่มีนัดอยู่ก่อน
  const visits = ({ ages = [45], older = false, before }) => {
    const st = newLife(7, content);
    Object.assign(st, { occupation: 'craft', workFrom: 25 });
    if (older) addMember(st, 'disciple', { born: st.birthYear + 20 });
    for (const age of ages) {
      Object.assign(st, { age, queue: [{ kind: 'eraEvent', ev: accept, age }], due: [], discAsk: age });
      st.done[accept.id] = true;
      E.nextCard(st);
      E.choose(st, 0);
    }
    const noms = st.scheduled.filter((x) => x.event === 'pupil_visit_02').sort((a, b) => a.from - b.from);
    noms.forEach((x, i) => { x.age = [62, 65][i]; });
    const ds = st.kin.filter((m) => m.role === 'disciple');
    before?.(noms, ds);
    const who = noms.map((x) => 'who' in x);
    const seen = [];
    for (const { age } of noms) {
      Object.assign(st, { age, queue: [], due: [], advance: false, poolAge: age, poolLeft: 0 });
      for (let i = 0; i < 20 && st.age === age; i++) {
        const card = E.nextCard(st);
        const bond = ds.map((m) => m.bond);
        if (card.choices?.length) E.choose(st, 0);
        if (card.id === 'pupil_visit_02') seen.push([age, ds.findIndex((m) => card.text.includes(m.name)), ...ds.map((m, k) => m.bond - bond[k])].join());
      }
    }
    return { seen: seen.join(' | '), who };
  };
  const die = (k) => (noms, ds) => { ds[k].alive = false; };
  const strip = (then) => (noms, ds) => { for (const x of noms) delete x.who; then?.(noms, ds); };
  for (const [name, opt, want, who] of [
    ['ศิษย์สองคน นัดของคนหลัง: เรียกชื่อและลง bond คนหลัง', { older: true }, '62,1,0,8', [true]],
    ['คนที่นัดตายก่อน: เงียบ ไม่ให้คนอื่นมาแทน', { older: true, before: die(1) }, '', [true]],
    ['คนแรกตาย: นัดของคนแรกเงียบ คนที่สองมาตามนัดของตัวเอง', { ages: [45, 48], before: die(0) }, '65,1,0,8', [true, true]],
    ['ศิษย์สองคนยังอยู่: ออกครั้งเดียวตามนัดของคนแรก', { ages: [45, 48] }, '62,0,8,0', [true, true]],
    ['ศิษย์คนเดียว: นัดไม่มีช่องเพิ่ม ชีวิตเดิมไม่ขยับ', {}, '62,0,8', [false]],
    ['เซฟเก่าที่นัดไม่มีชื่อคน: เรียกคนที่รับมาก่อนแบบเดิม', { older: true, before: strip() }, '62,0,8,0', [false]],
    ['เซฟเก่าที่นัดไม่มีชื่อคน คนแรกตาย: คนที่ยังอยู่มาแบบเดิม', { older: true, before: strip(die(0)) }, '62,1,0,8', [false]],
  ]) {
    const got = visits(opt);
    check(`tld451 ${name}`, got.seen === want && got.who.join() === who.join(), JSON.stringify(got));
  }
  // นัดรอได้ (ใบ 145) ผูกคนได้เฉพาะคู่กับ closed · รับศิษย์คนที่สองต้องไม่ใส่ชื่อให้ ไม่งั้นคนตายแล้วนัดสลับไปการ์ดที่ไม่มีอยู่
  const waitEv = JSON.parse(JSON.stringify(accept).replaceAll('"event":"pupil_visit_02"', '"wait":true,"event":"pupil_visit_02"'));
  const st = newLife(7, content);
  Object.assign(st, { occupation: 'craft', workFrom: 25 });
  for (const age of [45, 48]) {
    Object.assign(st, { age, queue: [{ kind: 'eraEvent', ev: waitEv, age }], due: [], discAsk: age });
    st.done[accept.id] = true;
    E.nextCard(st);
    E.choose(st, 0);
  }
  const waits = st.scheduled.filter((x) => x.event === 'pupil_visit_02');
  check('tld451 × ใบ 145 นัดรอได้ไม่ถูกใส่ชื่อศิษย์', waits.length === 2 && waits.every((x) => x.wait && !('who' in x)), JSON.stringify(waits));
}
// ใบ 83 บรรทัดคนในการ์ด "เข้าสู่ช่วง…" (decisions 709): อ่าน state ล้วน · ข้อความตามที่เจ้าของเคาะ · ไม่มีเลขในบรรทัด
{
  const E83 = await import('../src/engine/index.mjs');
  const { stagePeople } = E83;
  const mk = (parents, kin, outside) => ({ birthYear: 2000, parents, kin, outside });
  const mom = (bond, o = {}) => ({ sex: 'หญิง', alive: true, name: 'มะลิ', bond, ...o });
  const L = (st) => stagePeople(st);
  check('ใบ 83 อยู่บ้าน ผูกพัน 80+ = ยังอยู่ข้างคุณเสมอ', L(mk([mom(85)], []))[0] === 'แม่ มะลิ ยังอยู่ข้างคุณเสมอ', L(mk([mom(85)], []))[0]);
  check('ใบ 83 อยู่บ้าน สนิท 60–79', L(mk([mom(65)], []))[0] === 'แม่ มะลิ ยังอยู่ใกล้ ๆ คุยกันได้');
  check('ใบ 83 ต่ำกว่า 60 = ไม่ได้สนิทกันนัก (ทั้งในและนอกบ้าน)', L(mk([mom(45)], []))[0] === 'แม่ มะลิ ยังอยู่ แต่ไม่ได้สนิทกันนัก' && L(mk([mom(45)], [], { kind: 'abroad', from: 20 }))[0] === 'แม่ มะลิ ยังอยู่ แต่ไม่ได้สนิทกันนัก');
  check('ใบ 83 นอกบ้าน 80+ / 60–79', L(mk([mom(85)], [], { kind: 'monk', from: 20 }))[0] === 'แม่ มะลิ ยังรออยู่ที่บ้าน' && L(mk([mom(65)], [], { kind: 'camp', from: 20 }))[0] === 'แม่ มะลิ อยู่ที่บ้าน ยังคุยกันได้');
  const dad = { sex: 'ชาย', alive: true, name: 'ชัย', bond: 70 };
  check('ใบ 83 ผูกพันเท่ากัน แม่มาก่อนพ่อ · ผูกพันสูงกว่าชนะ', L(mk([dad, mom(70)], []))[0].startsWith('แม่') && L(mk([{ ...dad, bond: 90 }, mom(70)], []))[0].startsWith('พ่อ'));
  check('ใบ 83 คนที่ตายแล้วไม่นับ · ไม่เหลือใคร = บ้านเงียบ', L(mk([mom(90, { alive: false })], []))[0] === 'บ้านเงียบ ไม่มีใครรออยู่' && L(mk([mom(90, { alive: false })], []))[1] === undefined);
  const dog = { role: 'pet', alive: true, kind: 'หมา', name: 'ถุงเงิน' };
  check('ใบ 83 ไม่เหลือคนแต่มีสัตว์ = เอ่ยสัตว์ · นอกบ้าน = เฝ้าอยู่', L(mk([], [dog]))[0] === 'ในบ้านเหลือเจ้าถุงเงิน อยู่เป็นเพื่อน' && L(mk([], [dog], { kind: 'abroad', from: 20 }))[0] === 'ที่บ้านเหลือเจ้าถุงเงิน เฝ้าอยู่', L(mk([], [dog]))[0]);
  check('ใบ 83 สัตว์ไม่แย่งบรรทัดแรกจากคน', L(mk([mom(30)], [dog]))[0].startsWith('แม่'));
  const kid = { role: 'child', alive: true, name: 'ฟ้า' }, ex = { role: 'spouse', alive: true, name: 'แก้ว', status: 'divorced', bond: 99 };
  check('ใบ 83 คู่ที่หย่าไม่นับ · ลูกไม่มี bond ใช้ค่าเริ่ม 75 = สนิท', L(mk([], [kid, ex]))[0] === 'ลูก ฟ้า ยังอยู่ใกล้ ๆ คุยกันได้', L(mk([], [kid, ex]))[0]);
  const SIL = 'บ้านเงียบ ไม่มีใครรออยู่';
  check('ใบ 83 ลูก far ไม่นับ · far=false นับใหม่', L(mk([], [{ ...kid, far: true }]))[0] === SIL && L(mk([], [{ ...kid, far: false }]))[0] === 'ลูก ฟ้า ยังอยู่ใกล้ ๆ คุยกันได้');
  check('ใบ 83 ลูก custody other ไม่นับ · custody self ยังนับ', L(mk([], [{ ...kid, custody: 'other' }]))[0] === SIL && L(mk([], [{ ...kid, custody: 'self' }]))[0].startsWith('ลูก ฟ้า'));
  check('ใบ 83 ลูก far ไม่ปนบรรทัด 2 (เหลือแม่คนเดียว = 1 บรรทัด)', L(mk([mom(85)], [{ ...kid, far: true, bond: 85 }])).length === 1);
  // decisions 727: หลานตามพ่อแม่ของหลาน (of) — far/custody other = ไม่นับ · ไม่มีพ่อแม่ใน kin = นับตามเดิม
  const gk = { role: 'grandchild', alive: true, name: 'ใบเตย', of: 'k1', bond: 70 }, par = (o) => ({ id: 'k1', role: 'child', alive: true, name: 'ฟ้า', bond: 10, ...o });
  check('ใบ 83 หลานที่พ่อแม่ far / custody other ไม่นับ (บรรทัด 1 + 2)',
    L(mk([], [par({ far: true }), gk]))[0] === SIL && L(mk([], [par({ custody: 'other' }), gk]))[0] === SIL
    && L(mk([mom(85)], [par({ far: true }), gk])).length === 1);
  check('ใบ 83 หลานที่พ่อแม่ near / custody self ยังนับ · หลานที่ไม่มีพ่อแม่ใน kin นับตามเดิม',
    L(mk([], [par({ far: false }), gk]))[0] === 'หลาน ใบเตย ยังอยู่ใกล้ ๆ คุยกันได้' && L(mk([], [par({ custody: 'self' }), gk]))[0].startsWith('หลาน ใบเตย')
    && L(mk([], [gk]))[0].startsWith('หลาน ใบเตย'));
  // พ่อแม่ของหลานเสียชีวิตแล้ว far/custody ที่ค้างอยู่ไม่กันหลานออกจากบ้านอีก
  check('ใบ 83 พ่อแม่ของหลาน far / custody other แล้วเสียชีวิต = หลานนับเป็นคนในบ้าน (บรรทัด 1 + 2)',
    [{ far: true }, { custody: 'other' }].every((o) => L(mk([], [par({ ...o, alive: false }), gk]))[0] === 'หลาน ใบเตย ยังอยู่ใกล้ ๆ คุยกันได้'
      && L(mk([mom(85)], [par({ ...o, alive: false }), gk])).length === 2));
  const other = (o) => ({ id: 'k0', role: 'child', alive: true, name: 'นก', bond: 10, ...o });
  check('ใบ 83 หลานตามพ่อแม่ของตัวเอง (of) ไม่ใช่ลูกคนแรกใน kin',
    !L(mk([], [other({ far: false }), par({ far: true }), gk]))[0].startsWith('หลาน')
    && L(mk([], [other({ far: true }), par({ far: false }), gk]))[0].startsWith('หลาน ใบเตย'));
  check('ใบ 83 ลูก custody other ที่โตแล้วยังไม่นับ', L(mk([], [{ ...kid, born: 1960, custody: 'other' }]))[0] === SIL);
  const stp = { role: 'stepchild', alive: true, name: 'ต้น', bond: 70 };
  check('ใบ 83 ลูกติดนับ ใช้คำ "ลูกติด" · เท่ากันลูกแท้ก่อน', L(mk([], [stp]))[0] === 'ลูกติด ต้น ยังอยู่ใกล้ ๆ คุยกันได้' && L(mk([], [stp, { ...kid, bond: 70 }]))[0].startsWith('ลูก ฟ้า'));
  check('ใบ 83 ลูกติด left ไม่นับ', L(mk([], [{ ...stp, left: true }]))[0] === SIL);
  check('ใบ 83 คนที่ย้ายออก (left) ไม่นับ', L(mk([], [{ ...kid, left: true }]))[0] === 'บ้านเงียบ ไม่มีใครรออยู่');
  const sib = (born) => ({ role: 'sibling', alive: true, name: 'นุ่น', born, bond: 60 });
  check('ใบ 83 พี่น้อง born ก่อนเรา = พี่ · หลังเรา = น้อง', L(mk([], [sib(1998)]))[0].startsWith('พี่ ') && L(mk([], [sib(2003)]))[0].startsWith('น้อง '));
  const two = (a, b) => L(mk([mom(a)], [{ ...kid, bond: b }]));
  check('ใบ 83 บรรทัด 2 ขึ้นเมื่อ ≥2 คน · เกณฑ์ 70 / 50 · นอกบ้านใช้ "ที่บ้าน"',
    L(mk([mom(85)], [])).length === 1 && two(80, 80)[1] === 'บ้านอบอุ่นดี' && two(60, 60)[1] === 'ในบ้านอยู่กันไปเรียบ ๆ' && two(30, 30)[1] === 'ในบ้านต่างคนต่างอยู่'
    && L(mk([mom(60)], [{ ...kid, bond: 60 }], { kind: 'abroad', from: 20 }))[1] === 'ที่บ้านอยู่กันไปเรียบ ๆ' && L(mk([mom(30)], [{ ...kid, bond: 30 }], { kind: 'abroad', from: 20 }))[1] === 'ที่บ้านต่างคนต่างอยู่');
  check('ใบ 83 บรรทัด 2 ตรงเส้นเกณฑ์: 70 อบอุ่น · 69 กับ 50 เรียบ ๆ · 49 ต่างคนต่างอยู่',
    two(70, 70)[1] === 'บ้านอบอุ่นดี' && two(69, 69)[1] === 'ในบ้านอยู่กันไปเรียบ ๆ' && two(50, 50)[1] === 'ในบ้านอยู่กันไปเรียบ ๆ' && two(49, 49)[1] === 'ในบ้านต่างคนต่างอยู่');
  check('ใบ 83 บรรทัดไม่มีตัวเลข', ['A', 'B'].every(() => [L(mk([mom(85)], [kid])), L(mk([], [dog])), L(mk([], []))].flat().every((s) => !/[0-9๐-๙]/.test(s))));
  const st = newLife(mixSeed(83, 1), loadContent());
  const snap = JSON.stringify(st);
  stagePeople(st);
  check('ใบ 83 ไม่แตะ state ไม่ดึงเลขสุ่ม', JSON.stringify(st) === snap);
  // ผ่านท่อจริง: การ์ด stage ที่ขึ้นตอนเข้าช่วงวัยต้องมี people 1–2 บรรทัด
  let seen = 0, bad = 0;
  for (let i = 0; i < 6; i++) {
    const s = newLife(mixSeed(83, 10 + i), loadContent());
    for (let y = 0; y < 30 && !s.dead && s.alive !== false; y++) {
      E83.stepYear(s);
      for (const c of s.due.filter((d) => d.kind === 'stage')) { seen++; if (!c.people || c.people.length < 1 || c.people.length > 2) bad++; }
      s.due.length = 0;
    }
  }
  check('ใบ 83 การ์ด stage จริงมี people 1–2 บรรทัดทุกใบ', seen >= 6 && bad === 0, `seen ${seen} bad ${bad}`);
}

// ใบ 34 โครงการของตำแหน่ง: การ์ดงบกลางวาระนัดผลย้อน 2–8 ปี · ตัวเลือกเดิมคงลำดับ
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const holder = (rank, i = 0) => {
    const st = newLife(mixSeed(34, i), content);
    st.age = 40;
    E.setOffice(st, rank);
    st.age = 42;
    st.knowledge = 80;
    return st;
  };
  const pick = (rank, idx) => {
    const st = holder(rank);
    st.pending = E.budgetCard(st);
    E.choose(st, idx);
    return st;
  };
  const three = [0, 1, 2].map((r) => E.budgetCard(holder(r)));
  const pm = E.budgetCard(holder(4));
  check('ใบ 34 ผู้นำท้องถิ่น/อบต./ส.ส. มีโครงการ + ทางคุมงานเองต่อท้าย', three.every((c) => c.choices.length === 5 && c.choices[0].effects.project && c.choices[2].text.startsWith('แบ่งโครงการ')));
  check('ใบ 34 ตัวควบคุม: นายกฯ ได้การ์ดงบเดิม', pm.choices.length === 4 && pm.choices.every((c) => !c.schedules) && pm.choices[1].outcomes.length === 2);
  for (const [idx, end] of [[0, 'thank'], [1, 'crack'], [4, 'thank']]) {
    const st = pick(1, idx);
    const [id, age] = Object.entries(st.projects ?? {})[0] ?? [];
    const due = st.scheduled.find((x) => x.event === `proj_${id}_${end}`);
    const ev = content.events.find((e) => e.id === due?.event);
    check(`ใบ 34 ตัวเลือก ${idx} นัดการ์ด ${end} ใน 2–8 ปี อ้างอายุตอนทำ`, age === 42 && !!ev && due.age >= 44 && due.age <= 50 && E.fill(ev.text, { ...st, age: due.age }).includes('อายุ 42'), JSON.stringify(due));
  }
  const quiet = pick(1, 2);
  check('ใบ 34 ตัวควบคุม: แบ่งให้หัวคะแนน ไม่มีโครงการ ไม่เกิดช่อง state', !('projects' in quiet) && !quiet.scheduled.some((x) => x.event.startsWith('proj_')));
  const full = holder(0);
  full.projects = Object.fromEntries(Object.keys(E.PROJECTS).map((k) => [k, 30]));
  check('ใบ 34 ทำครบทุกโครงการแล้ว = การ์ดงบเดิม (ไม่นัดการ์ดที่ออกซ้ำไม่ได้)', E.budgetCard(full).choices.length === 4);
  const seen = new Set(Array.from({ length: 80 }, (_, i) => E.budgetCard(holder(0, i)).choices[0].effects.project));
  check('ใบ 34 โครงการออกครบ 4 ชนิด', seen.size === 4, [...seen].join(' '));
  // การ์ดถล่ม: คนพ้นตำแหน่งแล้วเห็นตัวยอมรับอีกแบบ และไม่มีทางไหนแตะคิวลงใหม่/สายที่ปิด
  const cracks = content.events.filter((e) => e.id.startsWith('proj_') && e.id.endsWith('_crack'));
  const shown = (st, ev) => ev.choices.filter((c) => !E.choiceHidden(st, c)).map((c) => c.id).join();
  const out = (i, back) => {
    const st = holder(1, i);
    E.setOffice(st, -1);
    if (back) st.officeBack = { ...back };
    return st;
  };
  check('ใบ 34 การ์ดถล่ม 4 ใบ ตัวยอมรับสลับตามตำแหน่ง เห็น 4 ตัว', cracks.length === 4 && cracks.every((e) => shown(holder(1), e) === 'pay,blame,silence,confess' && shown(out(0), e) === 'pay,blame,silence,confess_out'), cracks.map((e) => shown(out(0), e)).join(' | '));
  // ทางสุ่ม: ไล่ seed จนได้ผลถูกแฉ ซึ่งเป็นผลที่สั่งถอดตำแหน่ง · ทางยอมรับถอดทุกครั้ง
  const caught = (crack, id, make) => {
    const idx = crack.choices.findIndex((c) => c.id === id);
    for (let i = 0; i < 60; i++) {
      const x = make(i);
      x.pending = crack;
      E.choose(x, idx);
      if (id.startsWith('confess') || x.flags.caught_fraud) return x;
    }
    return null;
  };
  // วนครบทุกใบ — ผลถอดตำแหน่งเขียนแยกต่อใบใน content ใบเดียวหลุดได้
  for (const crack of cracks) {
    for (const back of [{ rank: 1, at: 52 }, { rank: -1, at: 40 }]) {
      for (const id of ['blame', 'silence', 'confess_out']) {
        const st = caught(crack, id, (i) => out(i, back));
        check(`ใบ 34 ${crack.id} ถล่มตอนไม่มีตำแหน่ง (${id} · คิว ${back.rank}) officeBack ไม่หาย`, !!st && !st.office && st.officeBack?.rank === back.rank && st.officeBack?.at === back.at, JSON.stringify(st?.officeBack));
      }
    }
    for (const id of ['blame', 'silence', 'confess']) {
      const st = caught(crack, id, (i) => holder(1, i));
      check(`ใบ 34 ตัวควบคุม: ${crack.id} ถือตำแหน่งแล้ว ${id} ถูกแฉ/ยอมรับ = พ้นตำแหน่ง`, !!st && st.office === null);
    }
  }
}

// tld 137 เรื่องต่อประจำอาชีพ: รูปของสาย (ตรวจทุกสาย job_*) + เปลี่ยนงานกลางเรื่องแล้วยังจบ
{
  const content = loadContent();
  const cards = content.events.filter((e) => e.arc?.startsWith('job_'));
  const arcs = [...new Set(cards.map((e) => e.arc))];
  const shape = (list) => {
    const bad = [];
    for (const key of new Set(list.map((e) => e.arc))) {
      const of = list.filter((e) => e.arc === key);
      const [first, second, third] = of;
      if (of.length !== 3 || !first.weight || second.weight || third.weight) { bad.push(`${key} ต้องมี 3 ใบ ตอน 1 อยู่กอง`); continue; }
      const story = `story_${key.slice(4)}`;
      if (!first.when.occupation || !first.when.flags?.not?.includes('career_story') || ['gov', 'army', 'police'].some((l) => first.when.ladder?.includes(l) ?? true)) bad.push(`${key} ตอน 1 กั้นไม่ครบ`);
      if (!first.choices.every((c) => c.sets_flags?.includes('career_story') && c.sets_flags.includes(story) && c.schedules?.some((s) => s.event === second.id))) bad.push(`${key} ตอน 1 ต้องตั้งธง + นัดตอน 2 ทุกทาง`);
      if ([second, third].some((e) => e.when?.occupation || e.when?.ladder || !e.when?.flags?.has?.includes(story))) bad.push(`${key} ตอน 2–3 ต้องกั้นด้วยธงเรื่อง ไม่กั้นอาชีพ`);
      if (!second.choices.every((c) => c.schedules?.some((s) => s.event === third.id))) bad.push(`${key} ตอน 2 ต้องนัดตอน 3 ทุกทาง`);
      if (!third.choices.every((c) => c.arc_end)) bad.push(`${key} ตอน 3 ต้องปิดสายทุกทาง`);
    }
    return bad;
  };
  check('tld137 รูปสายเรื่องอาชีพครบ 3 ตอน', arcs.length > 0 && shape(cards).length === 0, shape(cards).join(' · ') || arcs.join(' '));
  check('tld137 ตัวควบคุม: ตอน 3 กั้นอาชีพ = ตก', shape(cards.map((e) => (e.id === 'arc_craft_03' ? { ...e, when: { ...e.when, occupation: ['craft'] } } : e))).length === 1);

  const first = cards.find((e) => e.id === 'arc_craft_01');
  const st = newLife(1, content);
  Object.assign(st, { age: 35, workFrom: 20, occupation: 'craft', ladder: { id: 'trade', rank: 0 } });
  check('tld137 สายอาชีพพลเรือนเข้าเรื่องได้', whenOk(st, first.when));
  check('tld137 สายยศไม่ได้เรื่องอาชีพ', !whenOk({ ...st, ladder: { id: 'police', rank: 0 } }, first.when));
  check('tld137 มีเรื่องแล้วไม่ได้เรื่องที่สอง', !whenOk({ ...st, flags: { ...st.flags, career_story: true } }, first.when));

  const forced = { ...content, events: content.events.map((e) => (e === first ? { ...e, weight: 1000 } : e)) };
  let opened = 0, closed = 0;
  const gaps = [];
  for (let seed = 0; seed < 600 && opened < 5; seed++) {
    const ages = [];
    const life = playLife(seed, forced, random, (card, s) => {
      if (card.kind !== 'event' || card.arc?.key !== 'job_craft') return;
      ages.push(s.age);
      s.occupation = 'labor';
    });
    if (!ages.length || life.state.age <= ages[0] + 12) continue;
    opened++;
    if (ages.length === 3 && life.state.arcs.job_craft.end) closed++;
    for (let i = 1; i < ages.length; i++) gaps.push(ages[i] - ages[i - 1]);
  }
  check('tld137 เปลี่ยนงานหลังตอน 1 แล้วเรื่องยังจบ', opened >= 3 && closed === opened, `${closed}/${opened}`);
  check('tld137 ตอนห่างกันตามตัวคุมสาย', gaps.length > 0 && gaps.every((g) => g >= 4), gaps.join(' '));
}
// ---------- ใบ 360: คำใต้ชื่อบนปุ่มเลือกผู้สืบสกุล ----------
{
  const kid = (id, born, extra) => ({ id, role: 'child', born, alive: true, bond: 50, ...extra });
  const home = (a, b, c) => ({ kin: [kid(1, 2000, a), kid(2, 2002, b), kid(3, 2004, c), { id: 9, role: 'grandchild', of: 1, alive: true }] });
  const say = (st, id) => heirWords(st, id).join(' · ');
  const st = home({ bond: 90 }, { bond: 10, far: true }, {});
  check('ใบ 360 ผู้สมัครต่างความผูกพัน/ลำดับ/ที่อยู่ ได้คำต่างกัน', say(st, 1) === 'ผูกพัน · คนโต · มีลูกแล้ว' && say(st, 2) === 'ห่างเหิน · คนรอง · อยู่ไกล' && say(st, 3) === 'คุ้นเคย · คนเล็ก', [1, 2, 3].map((i) => say(st, i)).join(' | '));
  const hid = home({ bond: 90, notMine: true }, { bond: 10, far: true, notMine: true }, { notMine: true, paternity: true });
  check('ใบ 360 notMine ไม่เปลี่ยนคำสักตัว', [1, 2, 3].every((i) => say(hid, i) === say(st, i)));
  check('ใบ 360 ลูกคนเดียวไม่บอกลำดับ · ไม่มีเลขในคำ', say({ kin: [kid(1, 2000)] }, 1) === 'คุ้นเคย' && ![1, 2, 3].some((i) => /[0-9๐-๙]/.test(say(st, i))));
}

// ---------- ใบ 131: ธงหนีทหารในการ์ดราชการ ----------
{
  const { jobCard, DRAFT_EVADED } = await import('../src/engine/career.mjs');
  const { recruitCard } = await import('../src/engine/rank.mjs');
  const content = loadContent();
  const base = newLife(1, content);
  const mk = (flags) => ({ ...base, age: 23, edu: 'อุดมศึกษา', flags });
  const gov = (st) => jobCard(st, makeRng(1)).choices.find((c) => c.text === 'สอบ ก.พ. เข้ารับราชการ');
  const joins = (cs) => cs.flatMap((c) => c.outcomes ?? []).filter((o) => o.effects.ladder).length;
  const flagged = mk({ [DRAFT_EVADED]: true }), clean = mk({});
  check('ใบ 131 ก.พ.: ติดธง = กดได้ ผลเดียว ค่าเท่าสอบตก', gov(flagged).outcomes.length === 1 && JSON.stringify(gov(flagged).outcomes[0].effects) === JSON.stringify(gov(clean).outcomes[1].effects) && gov(flagged).requires === undefined && gov(flagged).outcomes[0].text.includes('หนีเกณฑ์'));
  const r1 = recruitCard(flagged).choices, r0 = recruitCard(clean).choices;
  check('ใบ 131 ประกาศรับสมัคร: ติดธง = ทุกทางสมัครไม่ผ่าน ค่าเท่าทางตกเดิม', joins(r1) === 0 && r0.slice(0, 4).every((c, i) => r1[i].outcomes.length === 1 && JSON.stringify(r1[i].outcomes[0].effects) === JSON.stringify(c.outcomes[1].effects)));
  check('ใบ 131 ตัวควบคุม: ไม่มีธง = ยังผ่านได้', joins(r0) === 4 && joins([gov(clean)]) === 1);
}
// ใบ 375: การ์ดให้รู้สึกถึงผลนิสัยสุขภาพ (felt_health) · ทุกใบขึ้นเฉพาะมีธงของตัวเอง · ผลตัวเลือกเล็ก ไม่แตะตัวคูณ
// ตัวเลือกเลิกล้างได้เฉพาะธงของใบนั้น · ใบออกกำลังไม่ตั้ง/ล้างธง · เล่นผ่านท่อจริงแล้วทุกใบต้องออกอย่างน้อยหนึ่งครั้ง
{
  const content = loadContent();
  const felt = content.events.filter((e) => e.id.startsWith('felt_'));
  const FLAG = { felt_sporty_stairs_01: 'sporty', felt_sporty_fall_01: 'sporty', felt_smoker_breath_01: 'smoker', felt_drinker_morning_01: 'heavy_drinker' };
  const AGE = { กลางคน: 50, ชรา: 65 };
  check('ใบ 375 การ์ดครบ 4 ใบ ตัวเลือกใบละ 4', felt.length === 4 && felt.every((e) => e.choices.length === 4 && FLAG[e.id]), felt.map((e) => e.id).join(','));
  const gate = (e) => e.when?.flags?.has;
  check('ใบ 375 when ผูกธงของตัวเองใบละธงเดียว', felt.every((e) => gate(e)?.length === 1 && gate(e)[0] === FLAG[e.id]));
  for (const e of felt) {
    const base = newLife(mixSeed(375, 1), content);
    const at = (flags) => whenOk({ ...base, age: AGE[e.stage], flags }, e.when);
    const others = ['sporty', 'smoker', 'heavy_drinker'].filter((f) => f !== FLAG[e.id]);
    check(`ใบ 375 ${e.id}: มีธง ออกได้ · ไม่มีธง/มีธงอื่นอย่างเดียว ไม่ออก`, at({ [FLAG[e.id]]: true }) && !at({}) && !at(Object.fromEntries(others.map((f) => [f, true]))));
    const sets = e.choices.flatMap((c) => [...(c.sets_flags ?? []), ...(c.clears_flags ?? [])]);
    check(`ใบ 375 ${e.id}: ธงที่แตะมีแต่ธงของใบนี้ ใบออกกำลังไม่แตะ`, sets.every((f) => f === FLAG[e.id]) && (FLAG[e.id] !== 'sporty' || sets.length === 0) && e.choices.every((c) => !(c.sets_flags ?? []).length), sets.join());
    const fx = e.choices.map((c) => c.effects ?? {});
    check(`ใบ 375 ${e.id}: ผลตัวเลือกเล็ก (สุขภาพ ±1 · ไม่มีโรคเรื้อรัง/ตัวคูณ)`, fx.every((x) => Math.abs(x.health ?? 0) <= 1 && !x.chronic) && e.choices.every((c) => !c.multipliers && !c.outcomes) && !e.multipliers);
  }
  const names = Object.keys(BOTS);
  const seen = Object.fromEntries(felt.map((e) => [e.id, 0]));
  let bad = 0;
  for (let i = 0; i < 240; i++) {
    const base = BOTS[names[i % names.length]];
    playLife(mixSeed(375, 100 + i), content, (card, rng, st) => {
      if (seen[card.id] !== undefined) {
        seen[card.id]++;
        if (!st.flags[FLAG[card.id]]) bad++;
      }
      return base(card, rng, st);
    });
  }
  check('ใบ 375 เล่นผ่านท่อจริง: ทุกใบออกอย่างน้อยหนึ่งครั้ง ไม่มีใบไหนออกตอนไม่มีธง', Object.values(seen).every((n) => n > 0) && bad === 0, `${JSON.stringify(seen)} ไม่มีธง ${bad}`);
}
// ใบ 367 fam-1: ได้ลูกคนแรก → นัดถามคนที่สองปีที่ 3 · คนมีคู่แยกใบตามอายุตอนถึงปี ไม่มีนัดสำรอง · รับเลี้ยงเดี่ยวมีใบ "รับอีกคน" ของตัวเอง
{
  const content = loadContent();
  const PAIR = ['30', '35', '40'].map((k) => `fam_second_baby_${k}_01`);
  const SINGLE = 'fam_second_adopt_01';
  const byId = (id) => content.events.find((e) => e.id === id);
  const missing = [];
  let points = 0;
  for (const e of content.events) {
    for (const c of e.choices ?? []) {
      for (const node of [c, ...(c.outcomes ?? [])]) {
        if (!node.sets_flags?.includes('has_kids')) continue;
        points++;
        const want = e.id === 'fam_adopt_single_01' ? [SINGLE] : PAIR;
        const got = (node.schedules ?? []).filter((x) => want.includes(x.event) && x.after_years.join() === '3,3');
        if (got.length !== want.length) missing.push(`${e.id}#${c.id}`);
      }
    }
  }
  check('ใบ 367 ทุกจุดที่ได้ลูกคนแรกนัดถามคนที่สองปีที่ 3', points > 0 && missing.length === 0, `${points} จุด · ขาด ${missing.join(' ')}`);

  const kids = (st) => st.kin.filter((m) => m.role === 'child').length;
  const force = (st, id) => {
    st.scheduled = [{ event: id, age: st.age }];
    let got = nextCard(st);
    for (let i = 0; i < 8 && got.id !== id; i++) {
      if (got.choices?.length) choose(st, 0);
      got = nextCard(st);
    }
    return got.id === id ? got : null;
  };
  const parent = (seed, age, married = true) => {
    const st = newLife(seed, content);
    st.age = age;
    st.money = 1e8;
    if (married) applyFamily(st, { sets_flags: ['married'], family: [{ add: 'spouse' }] });
    st.flags.married = married || undefined;
    applyFamily(st, { sets_flags: ['has_kids'], family: [{ add: 'child' }] });
    st.flags.has_kids = true;
    return st;
  };
  const open = (st) => PAIR.filter((id) => whenOk(st, byId(id).when));
  const bands = [30, 35, 40, 45, 46].map((a) => open(parent(9367, a)).join());
  check('ใบ 367 อายุตอนถึงปีเปิดใบเดียว: 30 · 35 · 40 · 45 · เกิน 45 ไม่ถาม', bands.join('|') === [PAIR[0], PAIR[1], PAIR[2], PAIR[2], ''].join('|'), bands.join('|'));
  const two = parent(9368, 32);
  applyFamily(two, { family: [{ add: 'child' }] });
  const dead = parent(9369, 32);
  dead.kin.find((m) => m.role === 'child').alive = false;
  const apart = parent(9370, 32);
  spouseOf(apart).status = 'apart';
  check('ใบ 367 ไม่ถามเมื่อมีลูกสองคน · ลูกเสียแล้ว · คู่แยกกันอยู่', [two, dead, apart].every((s) => open(s).length === 0));
  // ใบ 35 · 40 ต้องปิดเงื่อนไขคู่/ลูกเองเหมือนใบ 30 · ถอด spouse together หรือ alive: true ของใบไหนแล้วต้องมีเคสตก
  const CASES = [['ลูกสองคน', (seed, age) => { const s = parent(seed, age); applyFamily(s, { family: [{ add: 'child' }] }); return s; }],
    ['ลูกเสียแล้ว', (seed, age) => { const s = parent(seed, age); s.kin.find((m) => m.role === 'child').alive = false; return s; }],
    ['คู่แยกกันอยู่', (seed, age) => { const s = parent(seed, age); spouseOf(s).status = 'apart'; return s; }],
    ['ไม่มีคู่ (ธงแต่งยังติด)', (seed, age) => { const s = parent(seed, age); s.kin = s.kin.filter((m) => m.role !== 'spouse'); return s; }]];
  const leaks = [];
  [[32, 0], [37, 1], [42, 2]].forEach(([age, bi]) => {
    check(`ใบ 367 ตัวควบคุม: อายุ ${age} คู่อยู่ด้วยกัน ลูกคนเดียว = เปิดใบ ${PAIR[bi].slice(-5, -3)} ใบเดียว`, open(parent(9380 + bi, age)).join() === PAIR[bi]);
    CASES.forEach(([name, mk], j) => { if (open(mk(9390 + bi * 10 + j, age)).length) leaks.push(`${age}:${name}`); });
  });
  check('ใบ 367 ใบ 30 · 35 · 40 ไม่เปิดเมื่อ ลูกสองคน · ลูกเสียแล้ว · คู่แยก · ไม่มีคู่', leaks.length === 0, leaks.join(' '));

  const first = newLife(9371, content);
  first.age = 27;
  first.money = 1e8;
  applyFamily(first, { sets_flags: ['married'], family: [{ add: 'spouse' }] });
  first.flags.married = true;
  const met = force(first, 'young_baby_01');
  const at = first.age;
  if (met) choose(first, 0);
  const rows367 = first.scheduled.filter((x) => PAIR.includes(x.event));
  check('ใบ 367 กดได้ลูกคนแรกจริง = นัดสามใบ อีกสามปีพอดี', met && rows367.length === 3 && rows367.every((x) => x.age === at + 3), `${rows367.map((x) => x.age).join()} จาก ${at}`);

  const counts = [];
  for (let seed = 1; seed <= 24; seed++) {
    const st = parent(seed, 31);
    if (!force(st, PAIR[0])) continue;
    const before = kids(st);
    choose(st, 0);
    counts.push(kids(st) - before);
  }
  check('ใบ 367 กดลอง: บาง seed ได้คนที่สองจริง บาง seed ยังเงียบ ไม่เกินหนึ่งคน', counts.includes(1) && counts.includes(0) && counts.every((n) => n <= 1), counts.join(''));

  const solo = parent(9372, 38, false);
  const asked = force(solo, SINGLE);
  const had = kids(solo), cash = solo.money;
  if (asked) choose(solo, 0);
  check('ใบ 367 รับอีกคน (โสด): ผลแน่นอนได้ลูกบุญธรรมเพิ่มหนึ่ง จ่ายเงิน', asked && kids(solo) === had + 1 && solo.kin.at(-1).adopted === true && solo.money < cash, `${kids(solo)}`);
  check('ใบ 367 ใบรับอีกคนไม่ขึ้นกับคนมีคู่ · เงินตึง', whenOk(parent(9373, 38), byId(SINGLE).when) === false && whenOk(Object.assign(parent(9374, 38, false), { money: 0 }), byId(SINGLE).when) === false);

  // "คนเดียวพอ" ของใบคู่ทั้ง 3 ใบ (เจ้าของเคาะ decisions 540): ใบ 30 ได้เงินคืนครึ่งปี · ใบ 35 ได้ความสัมพันธ์ · ใบ 40 ได้ความสุข · สองใบหลังไม่ให้เงิน
  const decline = PAIR.map((id, i) => {
    const st = parent(9380 + i, [31, 36, 41][i]);
    const card = force(st, id);
    const idx = byId(id).choices.findIndex((c) => c.id === 'one_is_enough');
    if (!card || idx < 0 || !openChoices(card).includes(idx)) return null;
    const b = { m: st.money, h: st.happiness, r: st.relations };
    choose(st, idx);
    return { m: st.money - b.m, h: st.happiness - b.h, r: st.relations - b.r };
  });
  check('ใบ 367 คนเดียวพอ: ใบ 30 ได้เงิน · ใบ 35 ได้ความสัมพันธ์ไม่ได้เงิน · ใบ 40 ได้ความสุขไม่ได้เงิน', decline.every(Boolean) && decline[0].m > 0 && decline[1].m === 0 && decline[1].r > 0 && decline[2].m === 0 && decline[2].h > 0, JSON.stringify(decline));

  // เงินตึง: ใบรับอีกคนเปิดได้ที่เงินต่ำกว่าค่ารับ (เกณฑ์เปิดผูกเงินเก็บเทียบรายได้ปี ค่ารับผูกค่าใช้จ่าย สองฐานไม่เท่ากันในบางอาชีพ) → ปุ่มรับต้องล็อก · เงินพอ = ไม่ล็อก (ตัวควบคุม)
  const adoptIdx = byId(SINGLE).choices.findIndex((c) => c.id === 'adopt_again');
  let tight = null, rich = null;
  for (let seed = 1; seed <= 300 && !tight; seed++) {
    for (const occupation of ['clerk', 'labor', 'farmer', 'craft']) {
      const st = parent(seed, 38, false);
      st.occupation = occupation;
      st.money = 1e8;
      const need = moneyValue(st, { unit: 'income_x', amount: 1 }, true);
      st.money = need * 0.8;
      if (!whenOk(st, byId(SINGLE).when)) continue;
      const card = force(st, SINGLE);
      if (card) { tight = { card, seed, occupation }; break; }
    }
  }
  if (tight) {
    const st = parent(tight.seed, 38, false);
    st.occupation = tight.occupation;
    rich = force(st, SINGLE);
  }
  check('ใบ 367 เงินตึง: ปุ่มรับอีกคนล็อก · เงินพอไม่ล็อก (ตัวควบคุม)', !!tight && !!rich && !!tight.card.locked[adoptIdx] && !rich.locked[adoptIdx] && !openChoices(tight.card).includes(adoptIdx) && openChoices(rich).includes(adoptIdx), tight ? `${tight.seed} ${tight.occupation}` : 'ไม่พบสถานะเงินตึงที่ใบเปิด');
}
// สภาวะชั่วคราวมีวันหมด (59a): จดส่วนของตัวเองบน st.chronic · หมดแล้วถอนเท่าที่ใส่จริง · ส่วนสภาวะไม่จาง · เซฟกลางสภาวะเดินต่อได้ผลเดิม
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const mk = () => { const s = newLife(mixSeed(1, 590), content); s.age = 30; s.chronic = {}; s.chronicAge = {}; delete s.conds; return s; };
  const cond = (id, years, chronic) => ({ cond: { id, years, chronic } });
  const year = (s) => { s.age += 1; E.flowChronic(s); E.expireConds(s); };
  const sig = (s) => JSON.stringify([s.chronic, s.conds ?? null]);

  // ซ้อน 2 สภาวะบนค่าเดียว ชนเพดาน (±3): ก. -2 ได้ครบ · ข. -2 ได้แค่ -1 ⇒ ถอนข. คืนแค่ -1 ส่วนของก. ยังอยู่
  const a = mk();
  E.applyEffects(a, cond('a', 5, { happiness: -2 }));
  E.applyEffects(a, cond('b', 2, { happiness: -2 }));
  check('สภาวะ: ซ้อนชนเพดาน จดเท่าที่ใส่จริง', a.chronic.happiness === -3 && a.conds[0].fx.happiness === -2 && a.conds[1].fx.happiness === -1, sig(a));
  year(a); year(a);
  check('สภาวะ: ข. หมดก่อน ถอนส่วนตัวเอง ส่วนของก. อยู่ครบ', a.chronic.happiness === -2 && a.conds.length === 1 && a.conds[0].id === 'a', sig(a));
  for (let i = 0; i < 3; i++) year(a);
  check('สภาวะ: ก. หมดแล้วเรื้อรังกลับ 0 และไม่เหลือช่อง conds', !a.chronic.happiness && a.conds === undefined, sig(a));

  // ถอนแบบกลับลำดับ: ก. หมดก่อนข. (ก. สั้นกว่า) · ใส่ข. ก่อนเพื่อให้ ก. เป็นตัวที่ถูกตัดตอนชนเพดาน
  const b = mk();
  E.applyEffects(b, cond('long', 4, { happiness: -2 }));
  E.applyEffects(b, cond('short', 1, { happiness: -2 }));
  year(b);
  check('สภาวะ: ตัวที่ถูกตัดตอนชนเพดานหมดก่อน ถอนแค่ -1 ไม่กินส่วนของตัวยาว', b.chronic.happiness === -2 && b.conds.length === 1, sig(b));

  // ส่วนของสภาวะไม่จาง: เกิน CHRONIC_FADE ปี ระดับยังคงอยู่ · ตัวควบคุม: เรื้อรังธรรมดาระดับเท่ากันจางลง
  const c = mk();
  E.applyEffects(c, cond('long', 12, { happiness: -2 }));
  for (let i = 0; i < 8; i++) year(c);
  const ctl = mk();
  E.applyEffects(ctl, { chronic: { happiness: -2 } });
  for (let i = 0; i < 8; i++) year(ctl);
  check('สภาวะ: ส่วนของสภาวะไม่จางระหว่างอยู่', c.chronic.happiness === -2, sig(c));
  check('สภาวะ ตัวควบคุม: เรื้อรังธรรมดาจางลงในเวลาเท่ากัน', ctl.chronic.happiness === -1 || ctl.chronic.happiness === undefined, sig(ctl));

  // ส่วนที่ไม่ใช่ของสภาวะจางได้ตามเดิม · หมดสภาวะแล้วได้ฐานที่จางไปแล้ว ไม่คืนค่าเก่า
  const d = mk();
  E.applyEffects(d, { chronic: { happiness: -1 } });
  E.applyEffects(d, cond('t', 12, { happiness: -1 }));
  for (let i = 0; i < 6; i++) year(d);
  check('สภาวะ: ฐานเรื้อรังจางทีละ 1 ส่วนสภาวะคงอยู่', d.chronic.happiness === -1 && d.conds[0].fx.happiness === -1, sig(d));
  E.applyEffects(d, { cond_end: 't' });
  check('สภาวะ: ปิดด้วย cond_end ถอนเท่าที่ใส่', !d.chronic.happiness && d.conds === undefined, sig(d));

  // ชื่อเดิมซ้ำ = ต่อเวลา ไม่ทบผล · cond_end ชื่อที่ไม่มี = ไม่ทำอะไร
  const e = mk();
  E.applyEffects(e, cond('x', 2, { health: -1 }));
  E.applyEffects(e, cond('x', 6, { health: -1 }));
  E.applyEffects(e, { cond_end: 'nope' });
  check('สภาวะ: ชื่อเดิมซ้ำต่อเวลาไม่ทบผล', e.chronic.health === -1 && e.conds.length === 1 && e.conds[0].until === 36, sig(e));

  // when.cond ตามสภาวะที่มีจริง (ต้องมีทุกตัว) · ระหว่างอยู่/หลังหมด
  const w = mk();
  const on = [E.whenOk(w, { cond: ['x'] })];
  E.applyEffects(w, cond('x', 1, { health: -1 }));
  on.push(E.whenOk(w, { cond: ['x'] }), E.whenOk(w, { cond: ['x', 'y'] }));
  year(w);
  on.push(E.whenOk(w, { cond: ['x'] }));
  check('สภาวะ: when.cond เปิดเฉพาะตอนมีสภาวะครบทุกตัว', on.join() === 'false,true,false,false', on.join());

  // ชีวิตที่ไม่เคยเจอสภาวะ ไม่มีช่อง conds เลย (trace = main)
  const clean = playLife(mixSeed(1, 591), content, BOTS.สุ่ม).state;
  check('สภาวะ: ชีวิตที่ไม่เจอสภาวะไม่มีช่อง conds', !('conds' in clean));

  // เซฟกลางสภาวะ: โหลดแล้วหมดตรงปีเดิม ถอนเท่าเดิม
  const s1 = mk();
  E.applyEffects(s1, cond('p', 3, { happiness: -2, health: -1 }));
  year(s1);
  const s2 = E.restore(E.snapshot({ st: s1 }, content), content).st;
  for (const s of [s1, s2]) { year(s); year(s); }
  check('สภาวะ: เซฟกลางสภาวะแล้วเดินต่อได้ผลเดียวกัน (conds ไม่ใช่ Map/Set)', sig(s1) === sig(s2) && s2.conds === undefined && !s2.chronic.happiness && !s2.chronic.health, `${sig(s1)} | ${sig(s2)}`);

  // เงินรายปี (59b): money = เท่าของรายได้ครัวเรือนต่อปี · หักเฉพาะปีที่สภาวะยังอยู่ · ไม่แตะเรื้อรังถ้าไม่ได้ใส่ chronic
  // สองชีวิต seed เดียวกัน ต่างกันแค่สภาวะ ⇒ ส่วนต่างเงินปีแรกตรงสูตร (ไม่เอาดอกเบี้ยมาปน: ดูแค่ปีที่ 1 ตรงเป๊ะ)
  const mm = (withCond) => {
    const s = newLife(mixSeed(1, 592), content);
    s.age = 30; s.workFrom = 18; s.money = 0; s.chronic = {}; s.chronicAge = {}; delete s.conds;
    if (withCond) E.applyEffects(s, { cond: { id: 'jobless', years: 3, money: 0.4 } });
    return s;
  };
  const m0 = mm(false), m1 = mm(true);
  check('สภาวะเงิน: สภาวะมีแต่เงิน ไม่แตะเรื้อรัง และจดเงินไว้กับสภาวะ', !Object.keys(m1.chronic).length && m1.conds.length === 1 && m1.conds[0].money === 0.4 && Object.keys(m1.conds[0].fx).length === 0, JSON.stringify(m1.conds));
  E.stepYear(m0); E.stepYear(m1);
  const ni = (s) => nationalIncome(content.era, s.seed, s.birthYear + s.age) * 12;
  const gap1 = m0.money - m1.money;
  check('สภาวะเงิน: ปีแรกหัก 0.4 เท่าของรายได้ครัวเรือนต่อปี', near(gap1, 0.4 * ni(m1), 1), `${Math.round(gap1)} / ${Math.round(0.4 * ni(m1))}`);
  E.stepYear(m0); E.stepYear(m1);
  const gap2 = m0.money - m1.money;
  check('สภาวะเงิน: ปีที่สองหักอีกรอบ (สภาวะยังอยู่)', gap2 > gap1 * 1.5, `${Math.round(gap1)} → ${Math.round(gap2)}`);
  E.stepYear(m0); E.stepYear(m1);
  const gap3 = m0.money - m1.money;
  check('สภาวะเงิน: years 3 หักครบ 3 รอบ (ปีที่ถึง until ยังหัก) แล้วสภาวะหมด', m1.conds === undefined && gap3 > gap2 * 1.5, `${Math.round(gap2)} → ${Math.round(gap3)}`);
  E.stepYear(m0); E.stepYear(m1);
  const gap4 = m0.money - m1.money;
  check('สภาวะเงิน: ปีหลังหมดไม่หัก (ส่วนต่างโตแค่ดอกเบี้ย)', gap4 < gap3 * 1.25, `${Math.round(gap3)} → ${Math.round(gap4)}`);

  // years N = ผลครบ N รอบ (decisions 580): ใส่ตอน 30 years 3 ⇒ เรื้อรังไหล + ป้ายตรงกันที่ 31 32 33 · ปี 33 รอบสุดท้ายแล้วหมด
  const yy = mk();
  E.applyEffects(yy, cond('y', 3, { happiness: -1 }));
  const rounds = [];
  for (let i = 0; i < 4; i++) {
    const before = yy.happiness;
    year(yy);
    rounds.push(before - yy.happiness > 0 ? 1 : 0);
  }
  check('สภาวะ: years 3 หักเรื้อรังครบ 3 รอบ (31 32 33) รอบที่ 4 ไม่หัก', rounds.join() === '1,1,1,0' && yy.conds === undefined && !yy.chronic.happiness, `${rounds.join()} ${sig(yy)}`);
  const yl = mk();
  E.applyEffects(yl, cond('y', 3, { happiness: -1 }));
  yl.content = { ...yl.content, conds: { y: { name: 'ทดสอบ' } } };
  const labs = [E.condLabels(yl)[0]];
  for (let i = 0; i < 3; i++) { year(yl); labs.push(E.condLabels(yl)[0] ?? null); }
  check('สภาวะป้าย: ป้ายนับถอยหลังตรงจำนวนรอบที่เหลือ 3→2→1→หาย', labs.join('|') === 'ทดสอบ · อีก 3 ปี|ทดสอบ · อีก 2 ปี|ทดสอบ · อีก 1 ปี|', labs.join('|'));

  // ถอนด้วย cond_end กลางทาง = ปีถัดไปไม่หัก · ชื่อเดิมซ้ำต่อเวลาไม่ทบเงิน
  const m2 = mm(true);
  E.applyEffects(m2, { cond: { id: 'jobless', years: 5, money: 0.9 } });
  check('สภาวะเงิน: ชื่อเดิมซ้ำต่อเวลา ไม่ทบ/ไม่เปลี่ยนเงินเดิม', m2.conds.length === 1 && m2.conds[0].money === 0.4 && m2.conds[0].until === 35, JSON.stringify(m2.conds));
  const m3 = mm(true), m4 = mm(false);
  E.applyEffects(m3, { cond_end: 'jobless' });
  E.stepYear(m3); E.stepYear(m4);
  check('สภาวะเงิน: ถอนด้วย cond_end แล้วปีถัดไปไม่หัก', near(m3.money, m4.money, 1e-6), `${Math.round(m3.money)} / ${Math.round(m4.money)}`);

  // ป้ายแถบสถานะ: "{ชื่อ} · อีก {ปี} ปี" · ไม่มีชื่อในตาราง = ไม่ขึ้น · ไม่มีสภาวะ = ไม่มีบรรทัด
  const lb = mm(true);
  lb.content = { ...lb.content, conds: { jobless: { name: 'ตกงาน' } } };
  check('สภาวะป้าย: ขึ้นรูป "ชื่อ · อีก N ปี"', E.condLabels(lb).join() === 'ตกงาน · อีก 3 ปี', E.condLabels(lb).join());
  lb.age += 1;
  check('สภาวะป้าย: ปีลดลงตามเวลา · ปีสุดท้ายยังเป็นรูปเดียวกัน', E.condLabels(lb).join() === 'ตกงาน · อีก 2 ปี', E.condLabels(lb).join());
  lb.age += 1;
  check('สภาวะป้าย: เหลือไม่ถึงปีขึ้น "อีก 1 ปี" ไม่ใช่ 0', E.condLabels(lb).join() === 'ตกงาน · อีก 1 ปี', E.condLabels(lb).join());
  const nm = mm(true);
  check('สภาวะป้าย: ไม่มีชื่อในตาราง = ไม่ขึ้นป้าย', E.condLabels(nm).length === 0 && E.condLabels(mm(false)).length === 0);
  check('สภาวะป้าย: ตารางชื่อจริงโหลดได้ (ว่างได้ แต่ต้องเป็นอ็อบเจ็กต์)', content.conds && typeof content.conds === 'object' && !Array.isArray(content.conds));
}
// ใบ 372: when.family bond + การ์ดคนใกล้ตัวมาขอให้ช่วย (close_asks)
{
  const content = loadContent();
  const card = (id) => content.events.find((e) => e.id === id);
  const mk = (age) => { const s = newLife(7, content); s.age = age; return s; };
  const withKid = (age, bond, kidAge = 20) => { const s = mk(age); addMember(s, 'child', { age: kidAge, bond }); return s; };
  const kidF = (lo) => ({ role: 'child', alive: true, age: [18, 120], bond: [lo, 100] });
  check('ใบ 372 familyOk bond: 80 ผ่าน [70,100] · ตก [85,100]', familyOk(withKid(45, 80), kidF(70)) && !familyOk(withKid(45, 80), kidF(85)));
  check('ใบ 372 familyOk bond: 60 ตก [70,100] · ไม่ใส่ bond ผ่าน', !familyOk(withKid(45, 60), kidF(70)) && familyOk(withKid(45, 60), { role: 'child', alive: true }));
  const two = withKid(45, 50);
  addMember(two, 'child', { age: 22, bond: 72 });
  const kids = two.kin.filter((m) => m.role === 'child');
  pickFocus(two);
  two.kinFocus.child = kids[0].id;
  focusBonded(two, [kidF(70)]);
  check('ใบ 372 focusBonded เรียกลูกที่ผ่านเกณฑ์แทนลูกที่สุ่มได้', two.kinFocus.child === kids[1].id);
  two.kinFocus.child = kids[0].id;
  focusBonded(two, [{ role: 'child', alive: true }]);
  check('ใบ 372 ตัวควบคุม: ไม่ใส่ bond ไม่ย้ายคนเป้า', two.kinFocus.child === kids[0].id);
  const ASKS = ['close_ask_spouse_work_01', 'close_ask_spouse_old_01', 'close_ask_spouse_again_01', 'close_ask_child_work_01', 'close_ask_child_old_01', 'close_ask_child_again_01'];
  const REVEALS = ['close_ask_spouse_ok_01', 'close_ask_spouse_bad_01', 'close_ask_child_ok_01', 'close_ask_child_bad_01'];
  const ids = new Set(content.events.map((e) => e.id));
  const all = [...ASKS, ...REVEALS].map(card);
  check('ใบ 372 การ์ดครบ 10 ใบ ตัวเลือกใบละ 4', all.every((e) => e && e.choices.length === 4), all.map((e) => e?.choices.length).join(','));
  const chAll = ASKS.flatMap((id) => card(id).choices);
  const sched = [...chAll, ...chAll.flatMap((c) => c.outcomes ?? [])].flatMap((c) => c.schedules ?? []);
  check('ใบ 372 นัดทุกใบชี้ไปการ์ดที่มีจริง', sched.length > 0 && sched.every((x) => ids.has(x.event)), `${sched.length} นัด`);
  const w = (id, cid) => card(id).choices.find((c) => c.id === cid).outcomes.map((o) => o.weight);
  check('ใบ 372 ช่วยเต็มที่ ok 3:1 (75%) · ให้จัดการเอง 9:11 (45%)', ASKS.every((id) => w(id, 'help').join() === '3,1' && w(id, 'self').join() === '9,11'));
  check('ใบ 372 ยังไม่ใช่เวลา: ใบแรกนัดถามซ้ำ 1 ปี · ใบถามซ้ำไม่มีตัวเลือกนัดถามซ้ำ', ['spouse', 'child'].every((r) => ['work', 'old'].every((st) => card(`close_ask_${r}_${st}_01`).choices.find((c) => c.id === 'later').schedules[0].event === `close_ask_${r}_again_01`) && !JSON.stringify(card(`close_ask_${r}_again_01`).choices).includes('_again_01')));
  const refuse = ASKS.map((id) => card(id).choices.find((c) => c.id === 'refuse'));
  check('ใบ 372 ปฏิเสธ: ไม่มีนัด ผูกพันลดแรงกว่าตัวเลือกอื่น', refuse.every((c) => !c.schedules && c.family[0].d === -10));
  // เกณฑ์เข้า: ผูกพัน ≥70 + คู่อยู่ด้วยกัน ≥10 ปี · ลูก ≥18 ผูกพัน ≥70
  const sp = (bond, yrs) => { const s = mk(40); const m = addMember(s, 'spouse'); m.bond = bond; m.since = s.age - yrs; return s; };
  const spW = card('close_ask_spouse_work_01').when;
  check('ใบ 372 การ์ดคู่: 75/12 ปี ผ่าน · 75/5 ปี ตก · 60/12 ปี ตก', whenOk(sp(75, 12), spW) && !whenOk(sp(75, 5), spW) && !whenOk(sp(60, 12), spW));
  const chW = card('close_ask_child_work_01').when;
  check('ใบ 372 การ์ดลูก: 80/20 ปี ผ่าน · 60 ตก · ลูก 15 ปี ตก', whenOk(withKid(40, 80), chW) && !whenOk(withKid(40, 60), chW) && !whenOk(withKid(40, 80, 15), chW));
  const weights = ['close_ask_spouse_work_01', 'close_ask_spouse_old_01', 'close_ask_child_work_01', 'close_ask_child_old_01'].map((id) => card(id).weight);
  check('ใบ 372 weight 40 ทั้ง 4 ใบเข้ากอง · ใบถามซ้ำ/เฉลยไม่มี weight', weights.every((x) => x === 40) && [...REVEALS, 'close_ask_spouse_again_01', 'close_ask_child_again_01'].every((id) => card(id).weight === undefined));
  // ผ่าน eventCard จริง (nextCard) — เรียก focusBonded ตรงไม่พิสูจน์ว่าการ์ดที่ออกจริงเรียกมัน
  const fire = (st, id) => { st.queue.push({ kind: 'eraEvent', ev: card(id) }); nextCard(st); };
  // ลูกตายอายุตอนตายยังอยู่ในช่วง age [18,120] ของการ์ด — ไม่ใส่ diedAge จะตกที่ช่วงอายุเอง ไม่ได้ทดสอบ alive: true
  const kidsAt = (seed, spec) => {
    const s2 = newLife(mixSeed(372, seed), content);
    s2.age = 45;
    const ks = spec.map(([bond, alive = true]) => { const m = addMember(s2, 'child', { age: 22, bond }); m.alive = alive; if (!alive) m.diedAge = 30; return m; });
    return [s2, ks];
  };
  // pickFocus สุ่มคนเป้าใหม่ทุกครั้งที่การ์ดออก ⇒ ผ่านการ์ดจริงยืนยันได้แค่ "คนเป้าอยู่ในกลุ่มที่ผ่านเกณฑ์" · เลือกสูงสุดเมื่อคนที่สุ่มได้ไม่ผ่าน ยืนยันที่ focusBonded ด้านล่าง
  const focusAcross = (spec, okIdx) => {
    const got = new Set();
    for (let sd = 0; sd < 24; sd++) {
      const [s2, ks] = kidsAt(sd, spec);
      fire(s2, 'close_ask_child_work_01');
      got.add(okIdx.some((i) => s2.kinFocus.child === ks[i].id));
    }
    return [...got].join();
  };
  check('ใบ 372 การ์ดจริง: ลูก 50/72/90 → คนเป้าเป็นลูกที่ผูกพัน ≥70 ทุก seed', focusAcross([[50], [72], [90]], [1, 2]) === 'true');
  const [three, ks3] = kidsAt(3, [[50], [72], [90]]);
  pickFocus(three);
  three.kinFocus.child = ks3[0].id;
  focusBonded(three, [kidF(70)]);
  check('ใบ 372 focusBonded: คนเป้าไม่ผ่าน มีผ่าน 2 คน (72/90) → เลือกผูกพันสูงสุด', three.kinFocus.child === ks3[2].id);
  check('ใบ 372 การ์ดจริง: ลูกตายผูกพัน 95 + ลูกเป็น 75 → เรียกลูกที่ยังอยู่ ทุก seed', focusAcross([[95, false], [75]], [1]) === 'true');
  const [deadOnly] = kidsAt(1, [[95, false]]);
  check('ใบ 372 ลูกคนเดียวตายผูกพัน 95 = การ์ดลูกไม่ออก (ใบทำงาน/ใบชรา/ใบถามซ้ำ)', ['close_ask_child_work_01', 'close_ask_child_old_01', 'close_ask_child_again_01'].every((id) => !whenOk(deadOnly, { ...card(id).when, age: undefined })));
  const deadSp = mk(40);
  const dm = addMember(deadSp, 'spouse'); dm.bond = 90; dm.since = deadSp.age - 15; dm.alive = false;
  check('ใบ 372 คู่ตายผูกพัน 90 อยู่ด้วยกัน 15 ปี = การ์ดคู่ไม่ออก (ใบทำงาน/ใบชรา/ใบถามซ้ำ)', ['close_ask_spouse_work_01', 'close_ask_spouse_old_01', 'close_ask_spouse_again_01'].every((id) => !whenOk(deadSp, { ...card(id).when, age: undefined })));
}
// ใบ 65-18: บรรทัด "เพราะ…" บนการ์ดผล — เหตุเดียวที่แรงเกินขั้นต่ำและชนะกรรม · ช่องแยกจากข้อความการ์ด
{
  const E = await import('../src/engine/index.mjs');
  const P = (karma, ...rest) => [{ id: 'karma', push: karma }, ...rest.map(([id, push]) => ({ id, push }))];
  check('ใบ 65-18 เลือกเหตุแรงสุดตัวเดียว', E.pickWhy(P(0, ['stat:health', 0.3], ['stat:knowledge', 0.5])) === 'stat:knowledge');
  check('ใบ 65-18 ต่ำกว่าขั้นต่ำ = ไม่ขึ้น', E.pickWhy(P(0, ['stat:knowledge', E.WHY_MIN - 0.01])) === null);
  check('ใบ 65-18 กรรมแรงกว่า = ไม่ขึ้น', E.pickWhy(P(0.6, ['stat:knowledge', 0.5])) === null);
  check('ใบ 65-18 กรรมดันสวนไม่ช่วยให้ผ่านขั้นต่ำ', E.pickWhy(P(-1, ['stat:knowledge', 0.1])) === null);
  check('ใบ 65-18 กรรมดันสวนแรงกว่าเหตุ = ไม่ขึ้น', E.pickWhy(P(-1, ['stat:knowledge', 0.5])) === null);
  check('ใบ 65-18 เหตุแรงเกินขนาดกรรมที่ดันสวน = ขึ้น', E.pickWhy(P(-0.3, ['stat:knowledge', 0.5])) === 'stat:knowledge');

  const content = loadContent();
  // การ์ดสอบจำลอง: ทางผ่านเอียงตามความรู้ · karma = ตัวคูณกรรมบนทางเดียวกัน
  const exam = (karma) => ({ id: 'why_exam', stage: 'วัยรุ่น', category: 'study', title: 'สอบ', text: 'สอบ', choices: [{ id: 'a', text: 'สอบ', outcomes: [
    { weight: 1, ok: true, text: 'สอบผ่าน', multipliers: { stats: { knowledge: 3 }, ...(karma && { karma }) } },
    { weight: 1, text: 'สอบไม่ผ่าน' }] }] });
  const sit = (knowledge, { karma, merit = 0, sin = 0, c = content, seeds = 40 } = {}) => {
    const out = {};
    for (let i = 0; i < seeds; i++) {
      const st = newLife(mixSeed(77, i), c);
      Object.assign(st, { age: 17, knowledge, happiness: 60, pending: exam(karma) });
      if (merit) E.addMerit(st.ledger, 'dana', merit);
      if (sin) E.addMerit(st.ledger, 'kill_animal', sin);
      let card = choose(st, 0);
      while (card && card.kind !== 'result') card = null;
      const r = card ?? st.queue.find((x) => x.evId === 'why_exam');
      if (r) out[r.text] = r.because ?? null;
    }
    return out;
  };
  const smart = sit(90), weak = sit(12);
  check('ใบ 65-18 สอบผ่านเพราะความรู้สูง = "เพราะคุณขยันเรียน" ในช่องแยก', smart['สอบผ่าน'] === 'เพราะคุณขยันเรียน', JSON.stringify(smart));
  check('ใบ 65-18 สอบไม่ผ่านเพราะความรู้ต่ำก็บอกเหตุ', weak['สอบไม่ผ่าน'] === content.nature.why.stat.knowledge.low, JSON.stringify(weak));
  const karmic = sit(90, { karma: 20, merit: 50 });
  check('ใบ 65-18 กรรมดันมากกว่า = ไม่มีบรรทัด', 'สอบผ่าน' in karmic && karmic['สอบผ่าน'] === null, JSON.stringify(karmic));
  const sinful = sit(90, { karma: 50, sin: 500 });
  check('ใบ 65-18 กรรมติดลบดันสวนแรงกว่าเหตุ (ท่อจริง) = ไม่มีบรรทัด', 'สอบผ่าน' in sinful && sinful['สอบผ่าน'] === null, JSON.stringify(sinful));
  const sinSt = newLife(mixSeed(77, 0), content);
  Object.assign(sinSt, { age: 17, knowledge: 90, happiness: 60 });
  E.addMerit(sinSt.ledger, 'kill_animal', 500);
  const sinCard = exam(50);
  const sinPush = E.whyPushes(sinSt, sinCard, sinCard.choices[0], sinCard.choices[0].outcomes[0]);
  check('ใบ 65-18 เคสกรรมติดลบดันสวนจริง: karma ติดลบและแรงกว่าความรู้', sinPush.find((x) => x.id === 'karma').push < -sinPush.find((x) => x.id === 'stat:knowledge').push, JSON.stringify(sinPush));
  const bare = sit(90, { c: { ...content, nature: { ...content.nature, why: undefined } } });
  check('ใบ 65-18 ตัวควบคุม: ถอดคำ why = ไม่มีบรรทัด', 'สอบผ่าน' in bare && bare['สอบผ่าน'] === null, JSON.stringify(bare));
}
// ใบ 195: ปุ่มไปหาหมอบนการ์ดเตือน — จ่าย 1 เท่า income_x แลกหลอด +20 · เงินไม่พอล็อก · บอท seek กดหมอ ที่เหลือกดช่างมันเหมือนก่อนมีปุ่ม
{
  const content = loadContent();
  const warnAt = (money, health) => {
    const st = newLife(7001, content);
    st.money = money; st.health = health; st.lowWarned = true;
    st.queue.unshift(humanWarnCard(st.age, 'x'));
    return { st, card: nextCard(st) };
  };
  const docIdx = (c) => c.choices.indexOf(WARN.doctor);
  const rich = warnAt(1e9, 15);
  const fee = -moneyValue(rich.st, { unit: 'income_x', amount: -1 }, true) * WARN.doctorCost;
  check('ใบ 195 การ์ดเตือนโลกหลัก: ช่างมันอยู่เลขเดิม ปุ่มหมอต่อท้าย', rich.card.choices[0] === WARN.ignore && docIdx(rich.card) === 1 && rich.card.choices.length === 2);
  check('ใบ 195 เงินพอ: ปุ่มหมอไม่ล็อก', rich.card.locked[1] === null && rich.card.moneyGap === undefined);
  const m0 = rich.st.money;
  choose(rich.st, 1);
  check('ใบ 195 กดหมอ: หลอด +20 เงินลด 1 เท่า income_x', rich.st.health === 15 + WARN.doctorHeal && near(m0 - rich.st.money, fee, 1e-3) && fee > 0, `${rich.st.health} · ${m0 - rich.st.money} / ${fee}`);
  const top = warnAt(1e9, 90); const mTop = top.st.money; choose(top.st, 1);
  check('ใบ 195 หลอดไม่เกิน 100', top.st.health === 100);
  const ign = warnAt(1e9, 15); const mIgn = ign.st.money; choose(ign.st, 0);
  check('ใบ 195 กดช่างมัน: หลอด/เงินไม่ขยับ', ign.st.health === 15 && ign.st.money === mIgn);
  const poor = warnAt(0, 15);
  check('ใบ 195 เงินไม่พอ: ปุ่มหมอล็อกพร้อมเหตุ + ยอดที่ขาด', poor.card.locked[1] === 'เงินไม่พอ' && poor.card.moneyGap[1] > 0 && poor.card.locked[0] === null);
  let thrown = '';
  try { choose(poor.st, 1); } catch (e) { thrown = e.message; }
  check('ใบ 195 เงินไม่พอ: กดตรงผ่าน choose ก็ไม่ผ่าน หลอดไม่ขยับ', thrown === 'เงินไม่พอ' && poor.st.health === 15 && poor.st.pending?.warn === true, thrown || 'ไม่ throw');
  check('ใบ 195 warnPick: seek เลือกหมอเมื่อเปิด · ล็อก/บอทอื่น/ไม่ระบุ = ช่างมัน', warnPick(rich.card, 'seek') === 1 && warnPick(poor.card, 'seek') === 0 && warnPick(rich.card, 'avoid') === 0 && warnPick(rich.card) === 0);
  check('ใบ 195 warnPick: การ์ดต่างโลกที่ไม่มีปุ่มหมอ = ช่างมันเหมือนเดิม · ไม่ใช่การ์ดเตือน = −1', warnPick({ kind: 'warn', choices: ['x', WARN.ignore] }, 'seek') === 1 && warnPick({ kind: 'event', choices: ['a'] }, 'seek') === -1);
  // หายแล้วตกใหม่ = เตือนใหม่ (เส้น 20 ซ้ำ)
  const stillHigh = crossedLow(rich.st, rich.st.health, WARN.human);
  rich.st.health = 10;
  check('ใบ 195 ตกเส้น 20 ซ้ำหลังหาหมอ = เตือนใหม่', stillHigh === false && crossedLow(rich.st, rich.st.health, WARN.human) === true);
  // ท่อจริง: บอทสุ่มที่ประกาศ seek ต้องกดหมอจริงในชีวิตจริง · avoid ไม่กดเลย · ต้องมีการ์ดเตือนออกถึงจะนับ (กันผ่านเงียบ)
  const way = (health) => Object.assign((...a) => random(...a), random, { health });
  const run = (bot) => {
    let warns = 0, docs = 0;
    for (let i = 0; i < 40; i++) {
      const r = playLife(mixSeed(7000, i), content, bot);
      for (const e of r.state.log) if (e.id === 'warn') { warns++; if (e.text === WARN.doctor) docs++; }
    }
    return { warns, docs };
  };
  const seek = run(way('seek')), avoid = run(way('avoid'));
  check('ใบ 195 ท่อจริง: บอท seek กดหมอ ≥1 · avoid 0 · มีการ์ดเตือนออก', seek.docs >= 1 && avoid.docs === 0 && avoid.warns >= 1, `seek ${seek.docs}/${seek.warns} · avoid ${avoid.docs}/${avoid.warns}`);
}
// ใบ 166 ฝันปู่: ชาติก่อนเคยเทวดาเท่านั้นที่เจอ · ออกครั้งเดียว · ฟังฝัน (heed) ตั้งธง + ใบข่าวปีถัดไป · ตัวเลือกอื่นไม่ตั้งธงไม่เจอใบข่าว
{
  const content = loadContent();
  const D = 'bel_ancestor_dream_01', S = 'bel_ancestor_dream_spared_01';
  const choiceIds = content.events.find((e) => e.id === D).choices.map((c) => c.id);
  const bot = Object.values(BOTS)[0];
  const play = (i, deva, take) => {
    const s1 = playLife(mixSeed(166, i), content, bot).state;
    const af = playAfterlife(s1, bot);
    if (!af.heir) return null;
    const st2 = nextLife(af);
    if (!st2.past) return null;
    st2.past.realms = deva ? [...new Set([...st2.past.realms, 'deva'])] : st2.past.realms.filter((r) => r !== 'deva');
    let shown = 0, dreamAge = null;
    const pick = (card, rng, x) => (card.id === D ? choiceIds.indexOf(take) : bot(card, rng, x));
    const see = (card) => { if (card.id === D) { shown++; dreamAge = st2.age; } };
    const s = playLife(st2.seed, content, Object.assign(pick, bot), see, st2).state;
    return { shown, flag: !!s.flags?.dream_spared, news: !!s.done?.[S], outlived: s.age > dreamAge };
  };
  let hits = 0, tried = 0, once = true, heedFlag = true, heedNews = true, callFlag = false, callNews = false, plainShown = 0;
  for (let i = 0; i < 80 && hits < 3; i++) {
    tried++;
    const h = play(i, true, 'heed');
    // ตายปีเดียวกับที่ฝัน = ใบข่าวปีถัดไปไม่มีทางออก ไม่ใช่ระบบเสีย ข้ามไปหาชีวิตถัดไป
    if (!h || !h.shown || !h.outlived) continue;
    hits++;
    once = once && h.shown === 1;
    heedFlag = heedFlag && h.flag;
    heedNews = heedNews && h.news;
    const c = play(i, true, 'call_home');
    callFlag = callFlag || c.flag;
    callNews = callNews || c.news;
    plainShown += play(i, false, 'heed').shown;
  }
  check('ใบ 166 ชาติก่อนเคยเทวดาเจอใบฝันได้ (บังคับ realms)', hits === 3, `${hits}/3 ใน ${tried} ชีวิต`);
  check('ใบ 166 ใบฝันออกครั้งเดียวต่อชีวิต', once && hits > 0);
  check('ใบ 166 ไม่เคยเทวดา ไม่เจอใบฝัน (ชีวิตเดียวกัน ถอด deva)', plainShown === 0 && hits > 0, `เจอ ${plainShown}`);
  check('ใบ 166 ฟังฝัน (heed) ตั้งธง dream_spared และเจอใบข่าวปีถัดไป', hits > 0 && heedFlag && heedNews);
  check('ใบ 166 ตัวควบคุม: โทรเตือน (call_home) ไม่ตั้งธง ไม่เจอใบข่าว', hits > 0 && !callFlag && !callNews);
}
// ใบ 80 คำทำนายมีกำหนด: ทักเฉพาะคนที่ยังไม่มีธง · ครบปีออกใบเดียว ตรงปี ตรงธงวันนั้น · ไม่ฟัง = ไม่มีใบครบปี
// ดันน้ำหนักใบทักในสำเนา content เพราะใบลูกเจอแค่ 10 ใน 1,500 ชีวิตจริง · ใบครบปีไม่มีน้ำหนัก ออกจากนัดเท่านั้น
{
  const real = loadContent();
  const TOPIC = { exam: ['exam_pass:uni', [12, 15]], wed: ['married', [5, 10]], kid: ['has_kids', [3, 5]] };
  const askId = (t) => `bel_prophecy_${t}`;
  const asks = Object.keys(TOPIC).map(askId);
  const content = { ...real, events: real.events.map((e) => (asks.includes(e.id) ? { ...e, weight: 400 } : e)) };
  const ev = (id) => real.events.find((e) => e.id === id);
  const run = (listen, n) => {
    const R = Object.fromEntries(Object.keys(TOPIC).map((t) => [t, { heard: 0, hit: 0, miss: 0, none: 0, twice: 0, badYear: 0, badFlag: 0, badAsk: 0 }]));
    for (const [b, bot] of Object.values(BOTS).entries()) for (let i = 0; i < n; i++) {
      const asked = {}, got = {};
      const pick = Object.assign((card, rng, x) => (asks.includes(card.id) ? (listen ? 0 : 1) : bot(card, rng, x)), bot);
      const { state } = playLife(mixSeed(80, b * 1000 + i), content, pick, (card, s) => {
        const [, t, end] = /^bel_prophecy_(exam|wed|kid)(?:_(hit|miss))?$/.exec(card.id ?? '') ?? [];
        if (!t) return;
        const has = !!s.flags[TOPIC[t][0]];
        if (!end) {
          asked[t] = s.age;
          if (has || (t === 'kid' && !s.flags.married)) R[t].badAsk++;
          return;
        }
        (got[t] ??= []).push(s.age);
        R[t][end]++;
        if (has !== (end === 'hit')) R[t].badFlag++;
      });
      for (const [t, at] of Object.entries(asked)) {
        const r = R[t], ages = got[t] ?? [];
        r.heard++;
        if (ages.length > 1) r.twice++;
        if (ages.some((a) => !TOPIC[t][1].includes(a - at))) r.badYear++;
        if (!ages.length && state.age > at + TOPIC[t][1][1]) r.none++;
      }
    }
    return R;
  };
  const yes = run(true, 60), no = run(false, 15);
  for (const t of Object.keys(TOPIC)) {
    const r = yes[t], d = JSON.stringify(r);
    check(`ใบ 80 ${t}: ได้ฟัง แล้วเจอทั้งใบตรงและไม่ตรง`, r.heard > 0 && r.hit > 0 && r.miss > 0, d);
    check(`ใบ 80 ${t}: ทักเฉพาะคนที่ยังไม่มีธง`, r.heard > 0 && r.badAsk === 0, d);
    check(`ใบ 80 ${t}: อยู่ถึงปีครบ = ออกใบเดียว ตรงปีที่ทัก ตรงธงวันนั้น`, r.hit + r.miss > 0 && r.none + r.twice + r.badYear + r.badFlag === 0, d);
    check(`ใบ 80 ${t}: ตัวควบคุม ไม่ฟัง = ไม่มีใบครบปี`, no[t].heard > 0 && no[t].hit + no[t].miss === 0, JSON.stringify(no[t]));
    const ends = ['hit', 'miss'].map((k) => ev(`${askId(t)}_${k}`));
    // ใบตรงถูกนัดก่อนและล้างธง ใบไม่ตรงที่ลืมเงื่อนไขจึงไม่โผล่ในการเล่น ต้องดูเงื่อนไขตรง ๆ
    check(`ใบ 80 ${t}: ใบตรงต้องมีธง ใบไม่ตรงต้องไม่มีธง`, ends[0].when.flags.has.includes(TOPIC[t][0]) && !!ends[1].when.flags.not?.includes(TOPIC[t][0]));
    // บอทเจอใบทักก่อนแต่งเสมอ การเล่นจึงไม่จับใบทักที่ลืมเงื่อนไข ต้องดูเงื่อนไขตรง ๆ
    check(`ใบ 80 ${t}: ใบทักกันคนที่มีธงแล้ว`, !!ev(askId(t)).when.flags?.not?.includes(TOPIC[t][0]));
    // ผู้เล่นเห็นแค่เลขในข้อความ สลับปีของสองผลแล้วทุกนัดยังตกในคู่ปีที่รับได้
    const told = ev(askId(t)).choices.flatMap((c) => c.outcomes ?? []).map((o) => ({ say: Number(/ภายใน (\d+) ปี/.exec(o.text)?.[1]), at: (o.schedules ?? []).map((x) => x.after_years) }));
    check(`ใบ 80 ${t}: เลขปีที่ทักตรงกับปีที่นัดทั้งใบตรงและไม่ตรง`, told.length === 2 && told.every((o) => o.at.length === 2 && o.at.every(([a, b]) => a === o.say && b === o.say)), JSON.stringify(told));
    check(`ใบ 80 ${t}: ทุกตัวเลือกในใบครบปีล้างธงคำทำนาย`, ends.every((e) => e.choices.every((c) => c.clears_flags?.includes(`prophecy_${t}`))));
    const all = [ev(askId(t)), ...ends].flatMap((e) => e.choices.flatMap((c) => [c, ...(c.outcomes ?? [])]));
    check(`ใบ 80 ${t}: ไม่บวกหรือลบค่าใดนอกจากเงินที่จ่าย`, all.every((c) => Object.entries(c.effects ?? {}).every(([k, v]) => k === 'money' && v.amount < 0) && !c.family && c.merit.every((m) => m.cat === 'neutral')));
  }
}
// ใบ 376 health-3: การ์ดสิทธิรักษา 3 ใบ ออกเฉพาะหลังปีเริ่มระบบ · อาชีพ/สายงานไม่ตรงไม่ออก
{
  const content = loadContent();
  const IDS = ['workh_social_security_01', 'workh_gold_card_01', 'workh_civil_benefit_01'];
  const force = (st, id) => {
    st.scheduled = [{ event: id, age: st.age }];
    let got = nextCard(st);
    for (let i = 0; i < 8 && got.id !== id; i++) {
      for (let k = 0; k < (got.choices?.length ?? 0); k++) { try { choose(st, k); break; } catch { /* ตัวเลือกล็อก ลองตัวถัดไป */ } }
      got = nextCard(st);
    }
    return got.id === id;
  };
  const at = (id, year, { age = 35, occupation = 'factory', ladder, flags = {} } = {}) => {
    const st = newLife(7376, content);
    Object.assign(st, { age, birthYear: year - age, workFrom: 18, occupation, money: 1e7, flags: { ...st.flags, ...flags } });
    if (ladder) st.ladder = { id: ladder, rank: 0, since: 20, prog: 0, from: 20 };
    return force(st, id);
  };
  const [SS, GOLD, CIVIL] = IDS;
  check('ใบ 376 ประกันสังคม: 2533 ออก · 2532 ไม่ออก', at(SS, 2533) && !at(SS, 2532), `${at(SS, 2533)} ${at(SS, 2532)}`);
  check('ใบ 376 ประกันสังคม: เจ้าของกิจการ · อาชีพนอกกลุ่ม · ข้าราชการ ไม่ออก', !at(SS, 2560, { flags: { own_business: true } }) && !at(SS, 2560, { occupation: 'farmer' }) && !at(SS, 2560, { ladder: 'gov' }));
  check('ใบ 376 บัตรทอง: 2545 ออก · 2544 ไม่ออก · มีประกันเอกชนไม่ออก', at(GOLD, 2545, { occupation: 'farmer' }) && !at(GOLD, 2544, { occupation: 'farmer' }) && !at(GOLD, 2560, { occupation: 'farmer', flags: { has_insurance: true } }), `${at(GOLD, 2545, { occupation: 'farmer' })} ${at(GOLD, 2544, { occupation: 'farmer' })}`);
  check('ใบ 376 สิทธิข้าราชการ: gov · police · army ออก · สายอื่นไม่ออก', ['gov', 'police', 'army'].every((l) => at(CIVIL, 2530, { ladder: l })) && !at(CIVIL, 2530) && !at(CIVIL, 2530, { ladder: 'trade' }));
  check('ใบ 376 ทั้งสามใบประกาศ years · ประกันสังคม/บัตรทองประกาศ systems', IDS.every((id) => content.events.find((e) => e.id === id)?.years) && content.events.find((e) => e.id === SS).systems?.[0] === 'social_security' && content.events.find((e) => e.id === GOLD).systems?.[0] === 'universal_health');
  // ช่วงอายุที่ออกจริงจากกองสุ่ม = stage ของใบ ∩ when.age · แต่ละตระกูลต้องครบช่วงที่เคาะ (decisions 552/553) ไม่เกินไม่ขาด
  const reach = (ids, o = {}) => {
    const evs = ids.map((id) => content.events.find((e) => e.id === id));
    const ages = [];
    for (let age = 0; age <= 100; age++) {
      const st = newLife(7376, content);
      Object.assign(st, { age, birthYear: 2560 - age, workFrom: 18, occupation: o.occupation ?? 'factory', flags: { ...st.flags } });
      if (o.ladder) st.ladder = { id: o.ladder, rank: 0, since: 20, prog: 0, from: 20 };
      const n = evs.filter((e) => e && e.stage === stageOf(age) && e.weight && whenOk(st, e.when)).length;
      if (n > 1) return `ซ้อน ${n} ใบที่อายุ ${age}`;
      if (n === 1) ages.push(age);
    }
    return ages.length ? `${ages[0]}-${ages.at(-1)}${ages.length === ages.at(-1) - ages[0] + 1 ? '' : ' ขาดช่วง'}` : 'ไม่ออก';
  };
  const SSF = ['workh_social_security_01', 'workh_social_security_02', 'workh_social_security_03'];
  const GOLDF = ['workh_gold_card_01', 'workh_gold_card_02', 'workh_gold_card_03', 'workh_gold_card_04'];
  const CIVILF = ['workh_civil_benefit_01', 'workh_civil_benefit_03', 'workh_civil_benefit_04'];
  check('ใบ 376 ประกันสังคมออกครบ 22-59', reach(SSF) === '22-59', reach(SSF));
  check('ใบ 376 บัตรทองออกครบ 25-100 (ไม่ซ้อนใบ)', reach(GOLDF, { occupation: 'farmer' }) === '25-100', reach(GOLDF, { occupation: 'farmer' }));
  check('ใบ 376 สิทธิข้าราชการออกครบ 31-100 (ไม่ซ้อนใบ)', reach(CIVILF, { ladder: 'gov' }) === '31-100', reach(CIVILF, { ladder: 'gov' }));
  // รีวิวไขว้ q5 (569): ข้าราชการ/ตำรวจ/ทหารมีสิทธิของตัวเอง บัตรทองไม่ออกทุกช่วงอายุ · สายอื่นยังออกครบ
  check('ใบ 376 บัตรทองไม่ออกกับ gov · police · army ทุกช่วงอายุ', ['gov', 'police', 'army'].every((l) => reach(GOLDF, { ladder: l }) === 'ไม่ออก'), ['gov', 'police', 'army'].map((l) => reach(GOLDF, { ladder: l })).join());
  check('ใบ 376 บัตรทองยังออกครบ 25-100 กับ private (ตัวควบคุมตัวกัน ladder)', reach(GOLDF, { ladder: 'private', occupation: 'farmer' }) === '25-100', reach(GOLDF, { ladder: 'private', occupation: 'farmer' }));
  // กันเฉพาะ gov/police/army (574) · สายอื่นทุกตัวใน data/careers.json ยังได้บัตรทอง (ไม่ใช่กันทุกสายที่ไม่ใช่ none/private)
  const GOLD_KEEP = Object.keys(JSON.parse(readFileSync(new URL('../data/careers.json', import.meta.url), 'utf8')).ladders).filter((l) => !['gov', 'police', 'army'].includes(l));
  check('ใบ 376 บัตรทองออกครบ 25-100 กับทุกสายที่ไม่ใช่ gov/police/army (private · trade · hunter ฯลฯ)', GOLD_KEEP.length >= 3 && GOLD_KEEP.every((l) => reach(GOLDF, { ladder: l, occupation: 'farmer' }) === '25-100'), GOLD_KEEP.map((l) => `${l}:${reach(GOLDF, { ladder: l, occupation: 'farmer' })}`).join(' '));
  check('ใบ 376 ใบที่แตกต่อวัยทุกใบประกาศ years', [...SSF, ...GOLDF, ...CIVILF].every((id) => content.events.find((e) => e.id === id)?.years));
}
// ใบ 381: when.working + when.not (ยกเว้นทั้งก้อน) · บัตรทองไม่ออกกับลูกจ้างประกันสังคมที่ทำงานอยู่ (เงื่อนไขชุดเดียวกับการ์ดประกันสังคม)
{
  const content = loadContent();
  const GOLDF = ['workh_gold_card_01', 'workh_gold_card_02', 'workh_gold_card_03', 'workh_gold_card_04'];
  const evs = GOLDF.map((id) => content.events.find((e) => e.id === id));
  const life = (age, o = {}) => {
    const st = newLife(7381, content);
    Object.assign(st, { age, birthYear: 2560 - age, workFrom: 'workFrom' in o ? o.workFrom : 18, retiredAt: o.retiredAt ?? null, occupation: o.occupation ?? 'factory', flags: { ...st.flags, ...(o.flags ?? {}) } });
    if (o.ladder) st.ladder = { id: o.ladder, rank: 0, since: 20, prog: 0, from: 20 };
    return st;
  };
  // ช่วงอายุที่ใบบัตรทองออกจากกองสุ่ม (stage ∩ when) · ช่วงขาด = เขียนเป็นหลายท่อน
  const reach = (o) => {
    const ages = [];
    for (let age = 0; age <= 100; age++) if (evs.some((e) => e.stage === stageOf(age) && whenOk(life(age, o), e.when))) ages.push(age);
    const parts = [];
    for (const a of ages) if (parts.length && parts.at(-1)[1] === a - 1) parts.at(-1)[1] = a; else parts.push([a, a]);
    return parts.map(([a, z]) => `${a}-${z}`).join(',') || 'ไม่ออก';
  };
  check('ใบ 381 บัตรทองทุกใบมี when.not ชุดเดียวกับการ์ดประกันสังคม', evs.every((e) => e?.when?.not?.working === true && JSON.stringify(e.when.not.occupation) === JSON.stringify(content.events.find((x) => x.id === 'workh_social_security_01').when.occupation)));
  check('ใบ 381 ลูกจ้างโรงงาน private ทำงานอยู่ไม่เห็นบัตรทอง · เกษียณ 60 แล้วเห็น', reach({ ladder: 'private' }) === '60-100', reach({ ladder: 'private' }));
  check('ใบ 381 ลูกจ้าง none (ไม่มีสายยศ) ก็ถูกกันเหมือน private', reach({}) === '60-100', reach({}));
  check('ใบ 381 ทุกอาชีพในรายการประกันสังคมถูกกันตอนทำงาน', ['labor', 'service', 'craft', 'factory', 'clerk', 'technician'].every((occupation) => reach({ occupation, ladder: 'private' }) === '60-100'));
  check('ใบ 381 เกษตรกร · ผู้บริหาร · วิชาชีพ ยังเห็นครบ 25-100', ['farmer', 'manager', 'professional'].every((occupation) => reach({ occupation, ladder: 'private' }) === '25-100'), ['farmer', 'manager', 'professional'].map((occupation) => reach({ occupation, ladder: 'private' })).join());
  check('ใบ 381 ลูกจ้างนอกระบบ (trade) ยังเห็นครบ 25-100', reach({ ladder: 'trade' }) === '25-100', reach({ ladder: 'trade' }));
  check('ใบ 381 เจ้าของกิจการยังเห็นครบ 25-100', reach({ ladder: 'private', flags: { own_business: true } }) === '25-100', reach({ ladder: 'private', flags: { own_business: true } }));
  check('ใบ 381 ยังไม่มีงานของตัวเอง (อาชีพครอบครัวเป็นโรงงาน) ยังเห็นครบ 25-100', reach({ workFrom: null, ladder: 'private' }) === '25-100', reach({ workFrom: null, ladder: 'private' }));
  check('ใบ 381 เริ่มงานช้า (30) เห็นช่วงก่อนเริ่มงาน แล้วถูกกันจนเกษียณ', reach({ ladder: 'private', workFrom: 30 }) === '25-29,60-100', reach({ ladder: 'private', workFrom: 30 }));
  check('ใบ 381 ออกจากงานก่อนเกษียณ (retiredAt 40) เห็นตั้งแต่ 40', reach({ ladder: 'private', retiredAt: 40 }) === '40-100', reach({ ladder: 'private', retiredAt: 40 }));
  // คีย์ทั่วไป: not ไม่ออกเมื่อเงื่อนไขย่อยผ่านครบทุกข้อ · ผ่านไม่ครบ = ไม่ยกเว้น
  const st = life(35, { ladder: 'private' });
  check('ใบ 381 when.not ผ่านครบ = ไม่ออก · ผ่านไม่ครบ = ออก', !whenOk(st, { not: { occupation: ['factory'], ladder: ['private'] } }) && whenOk(st, { not: { occupation: ['factory'], ladder: ['trade'] } }) && whenOk(st, { not: { occupation: ['farmer'] } }));
  check('ใบ 381 when.working true/false ตามช่วงทำงาน', whenOk(st, { working: true }) && !whenOk(st, { working: false }) && whenOk(life(70), { working: false }) && whenOk(life(30, { workFrom: null }), { working: false }));
}
// ใบ 196 สุขภาพเชิงรุก: การ์ดนัดอายุออกแน่ · ทุกทางที่บวกหลอดมีต้นทุน · ทางถูกบวกน้อยกว่าทางแพง · ทางที่ล้างธงล้างจริง · ใบธงออกเฉพาะคนมีธง
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const cards = content.events.filter((e) => e.id.startsWith('h196_'));
  const byId = (id) => cards.find((e) => e.id === id);
  const money = (c) => c.effects?.money?.amount ?? 0;
  const gain = (c) => (c.effects?.health ?? 0);
  // ปุ่มจากโหนด m20 (396) เจ้าของยกเว้นเรื่องต้นทุน (decisions 679)
  const FREE = ['tree_stretch_chant'];
  const costly = (c) => FREE.includes(c.id) || money(c) < 0 || (c.effects?.happiness ?? 0) < 0 || (c.effects?.relations ?? 0) < 0 || gain(c) <= 0;
  const outcomeCost = (o) => (o.effects?.money?.amount ?? 0) < 0 || (o.effects?.happiness ?? 0) < 0 || (o.effects?.health ?? 0) < 0;
  const shape = (list) => {
    const bad = [];
    for (const e of list) {
      if (!e.at_age) bad.push(`${e.id} ไม่นัดอายุ`);
      for (const c of e.choices) {
        if (c.outcomes) {
          if (c.outcomes.some((o) => (o.effects?.health ?? 0) > 0) && !(money(c) < 0 || c.outcomes.some(outcomeCost))) bad.push(`${e.id}/${c.id} บวกหลอดไม่มีต้นทุน`);
        } else if (!costly(c)) bad.push(`${e.id}/${c.id} บวกหลอดไม่มีต้นทุน`);
      }
      const top = Math.max(...e.choices.map(gain));
      const cheap = e.choices.filter((c) => gain(c) > 0 && money(c) >= -0.1 && !c.outcomes);
      if (cheap.some((c) => gain(c) >= top) && top > 1) bad.push(`${e.id} ทางถูกบวกเท่าทางแพง`);
    }
    return bad;
  };
  check('ใบ 196 ครบ 7 ใบ นัดอายุทุกใบ ตรวจสุขภาพเหลือ 2 วัย', cards.length === 7 && cards.filter((e) => e.id.startsWith('h196_checkup')).length === 2 && cards.every((e) => e.at_age), cards.map((e) => e.id).join(' '));
  check('ใบ 196 ทุกทางที่บวกหลอดมีต้นทุน · ทางถูกบวกน้อยกว่าทางแพง', shape(cards).length === 0, shape(cards).join(' · '));
  // ตัวควบคุม: ถอดต้นทุนของทางแพง / ยกทางถูกให้เท่าทางแพง = ตก
  const noCost = cards.map((e) => (e.id === 'h196_checkup_mid' ? { ...e, choices: e.choices.map((c) => (c.id === 'private_full' ? { ...c, effects: { ...c.effects, money: undefined } } : c)) } : e));
  check('ใบ 196 ตัวควบคุม: ทางแพงไม่เสียเงิน = ตก', shape(noCost).length > 0);
  const flat = cards.map((e) => (e.id === 'h196_checkup_mid' ? { ...e, choices: e.choices.map((c) => (c.id === 'pharmacy' ? { ...c, effects: { ...c.effects, health: 3 } } : c)) } : e));
  check('ใบ 196 ตัวควบคุม: ทางถูกบวกเท่าทางแพง = ตก', shape(flat).length > 0);

  // ออกแน่: ชีวิตที่ถึงอายุนัดเห็นใบตรวจทั้ง 2 วัย · ใบธงออกเฉพาะคนมีธง
  const seenAt = (seed, force) => {
    const seen = new Set();
    const st = newLife(seed, content);
    st.isekaiEntry = []; // ใบชวนต่างโลกทำให้ชีวิตจบก่อนถึงอายุนัด ตัวอย่างเหลือไม่พอ
    for (let g = 0; g < 400; g++) {
      if (force) force(st);
      const card = nextCard(st);
      if (card.kind === 'death') break;
      if (card.id?.startsWith('h196_')) seen.add(card.id);
      if (card.choices?.length) choose(st, random(card, makeRng(seed + g)));
    }
    return seen;
  };
  let n = 0, both = 0;
  for (let k = 0; k < 60; k++) {
    const seed = mixSeed(1962, k);
    const seen = seenAt(seed);
    const lived = (() => { const s = newLife(seed, content); s.isekaiEntry = []; let a = 0; for (let g = 0; g < 400; g++) { const c = nextCard(s); if (c.kind === 'death') break; a = s.age; if (c.choices?.length) choose(s, random(c, makeRng(seed + g))); } return a; })();
    if (lived < 66) continue;
    n++;
    if (seen.has('h196_checkup_mid') && seen.has('h196_checkup_old')) both++;
  }
  check('ใบ 196 ชีวิตที่อยู่ถึง 66 เห็นใบตรวจ 46 และ 64 ทุกชีวิต', n >= 20 && both === n, `${both}/${n}`);
  const smoke = byId('h196_quit_smoke'), drink = byId('h196_quit_drink'), ex = byId('h196_exercise_habit');
  check('ใบ 196 ใบธง: เลิกบุหรี่/เหล้าออกเฉพาะคนมีธง · ออกกำลังเฉพาะคนไม่มีธง sporty', smoke.when.flags.has[0] === 'smoker' && drink.when.flags.has[0] === 'heavy_drinker' && ex.when.flags.not[0] === 'sporty');
  const pick = (card, id, flags) => {
    const st = newLife(mixSeed(1963, 1), content);
    st.age = card.at_age; st.flags = { ...st.flags, ...flags };
    st.pending = card;
    E.choose(st, card.choices.findIndex((c) => c.id === id));
    return st;
  };
  const clears = (card, id, flag) => !pick(card, id, { [flag]: true }).flags[flag];
  check('ใบ 196 ทางถูกล้างธง (คลินิก/หักดิบ · บำบัด/ตลอดพรรษา) ล้างจริง', clears(smoke, 'clinic', 'smoker') && clears(smoke, 'cold_turkey', 'smoker') && clears(drink, 'rehab', 'heavy_drinker') && clears(drink, 'lent', 'heavy_drinker'));
  let kept = 0;
  for (let i = 0; i < 20; i++) { const s = newLife(mixSeed(1964, i), content); s.age = 34; s.flags = { ...s.flags, smoker: true }; s.pending = smoke; E.choose(s, smoke.choices.findIndex((c) => c.id === 'cut_down')); if (s.flags.smoker) kept++; }
  check('ใบ 196 ตัวควบคุม: ค่อยๆลด/ไม่เลิก ไม่ล้างธง', kept === 20 && pick(smoke, 'keep_going', { smoker: true }).flags.smoker && pick(drink, 'keep_going', { heavy_drinker: true }).flags.heavy_drinker, `${kept}/20`);
  check('ใบ 196 ออกกำลัง: ทุกทางที่เริ่มตั้งธง sporty · ไม่เริ่มไม่ตั้ง', ['gym', 'park', 'football'].every((id) => pick(ex, id, {}).flags.sporty) && !pick(ex, 'not_now', {}).flags.sporty);
  const h = (card, id) => { const st = pick(card, id, {}); return st; };
  check('ใบ 196 ตรวจ 46: ทางแพงจ่ายเงินแล้วหลอดขึ้นมากกว่าทางร้านยา', (() => { const a = h(byId('h196_checkup_mid'), 'private_full'), b = h(byId('h196_checkup_mid'), 'pharmacy'); return a.money < b.money && a.health > b.health; })());
}

// ใบ 379 พ่อแม่เลือกทางเรียนให้ลูก: ช่อง path บนลูก (ใส่เมื่อมีค่า) → ทายาทสายเลือด (ค่าเริ่ม + startSchool)
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const ev = (id) => content.events.find((e) => e.id === id);
  const kp = content.kidPath;
  const choiceOf = (id, cid) => ev(id).choices.find((c) => c.id === cid);
  const opsOf = (c) => [...(c.family ?? []), ...(c.outcomes ?? []).flatMap((o) => o.family ?? [])].filter((o) => o.path);
  const money = (c) => c.effects?.money?.amount;
  // ล็อกเลขเงินและทางของทุกตัวเลือกของ 2 การ์ดใหม่ (ทุกใบ × ทุกตัวเลือก)
  const A = 'kidpath_primary_01', B = 'kidpath_lower_01';
  const table = [[A, 'near', undefined, 'p1', 'near'], [A, 'far', -1, 'p1', 'far'], [A, 'help', 0.3, 'p1', 'help'], [B, 'general', -0.3, 'p2', 'general'], [B, 'voc', -0.2, 'p2', 'voc'], [B, 'work', 0.6, 'p2', 'work']];
  for (const [id, cid, m, step, pick] of table) {
    const c = choiceOf(id, cid), ops = opsOf(c);
    check(`ใบ 379 ${id}/${cid}: เงิน ${m ?? 'ไม่แตะ'} · ตั้ง ${step}=${pick}`, money(c) === m && ops.length === 1 && ops[0].path === step && ops[0].pick === pick, JSON.stringify([money(c), ops]));
  }
  for (const id of [A, B]) {
    const c = choiceOf(id, 'kid_choose');
    check(`ใบ 379 ${id}/kid_choose: ทุกผลสุ่มตั้งทางขั้นเดียวกัน`, c.outcomes.length === 2 && c.outcomes.every((o) => opsOf({ family: o.family }).length === 1 && o.family[0].path === (id === A ? 'p1' : 'p2')));
    check(`ใบ 379 ${id}: ตัวเลือก ≥4 · น้ำหนัก 60`, ev(id).choices.length >= 4 && ev(id).weight === 60);
  }
  const uni = ev('mid_kid_uni_01');
  check('ใบ 379 mid_kid_uni_01: 4 ทางจ่ายเงิน = uni · kid_choose ทำงาน=work เรียนต่อ=uni', ['pay_full', 'student_loan', 'second_job', 'borrow_uni'].every((id) => opsOf(choiceOf('mid_kid_uni_01', id))[0]?.pick === 'uni')
    && opsOf(choiceOf('mid_kid_uni_01', 'kid_choose')).map((o) => o.pick).join() === 'work,uni' && uni.weight === 2);
  check('ใบ 379 ค่าเริ่มทายาท far/help ตามตาราง', kp.heir_bonus.p1.far.knowledge === 3 && kp.heir_bonus.p1.far.network === 2 && kp.heir_bonus.p1.help.knowledge === -2 && kp.heir_bonus.p1.help.relations === 2 && kp.p3_age.join() === '17,22');

  // กลไก: เลือกตัวเลือกจริงในการ์ด → ช่องบนลูกเป้า
  const pick = (id, cid, kidAge, { dead = false, extraKid = false } = {}) => {
    const s = newLife(mixSeed(7, 3790), content);
    s.age = 40;
    const kid = E.addMember(s, 'child', { age: kidAge });
    if (extraKid) E.addMember(s, 'child', { age: 4 });
    if (dead) { kid.alive = false; kid.diedAge = kidAge; }
    s.kinFocus.child = kid.id;
    s.pending = ev(id);
    E.choose(s, s.pending.choices.findIndex((c) => c.id === cid));
    return kid;
  };
  check('ใบ 379 กดโรงเรียนดัง: ลูกได้ path.p1=far', pick(A, 'far', 11).path?.p1 === 'far');
  // ดังไกลบ้าน/ออกทำงานหักความสนิทลูก 4 จากค่าตั้งต้น 75 · ทางที่เหลือ (help/general/voc) ไม่แตะ — ถอดตัวหักแล้วเทสอื่นไม่จับ
  const bondOf = (id, cid, age) => pick(id, cid, age).bond;
  check('ใบ 379 กดโรงเรียนดัง: ความสนิทลูก 75→71 · help ไม่แตะ', bondOf(A, 'far', 11) === 71 && bondOf(A, 'help', 11) === 75, JSON.stringify([bondOf(A, 'far', 11), bondOf(A, 'help', 11)]));
  check('ใบ 379 กดออกทำงานช่วยบ้าน: ความสนิทลูก 75→71 · general/voc ไม่แตะ', bondOf(B, 'work', 15) === 71 && bondOf(B, 'general', 15) === 75 && bondOf(B, 'voc', 15) === 75, JSON.stringify([bondOf(B, 'work', 15), bondOf(B, 'general', 15), bondOf(B, 'voc', 15)]));
  check('ใบ 379 กดจบ ม.ต้นสายอาชีวะ: ลูกได้ path.p2=voc ไม่มี p1', ((k) => k.path?.p2 === 'voc' && !('p1' in k.path))(pick(B, 'voc', 15)));
  check('ใบ 379 ลูกที่ไม่เคยเจอการ์ด = ไม่มีช่อง path', !('path' in E.addMember(newLife(mixSeed(7, 3791), content), 'child', { age: 12 })));
  check('ใบ 379 p3 ลูกอายุ 19 = บันทึก · อายุ 8 / 30 = ไม่บันทึก', pick('mid_kid_uni_01', 'pay_full', 19).path?.p3 === 'uni' && !('path' in pick('mid_kid_uni_01', 'pay_full', 8)) && !('path' in pick('mid_kid_uni_01', 'pay_full', 30)));
  check('ใบ 379 p3 ขอบอายุ 17 และ 22 บันทึก · 16 และ 23 ไม่', pick('mid_kid_uni_01', 'pay_full', 17).path?.p3 === 'uni' && pick('mid_kid_uni_01', 'pay_full', 22).path?.p3 === 'uni' && !('path' in pick('mid_kid_uni_01', 'pay_full', 16)) && !('path' in pick('mid_kid_uni_01', 'pay_full', 23)));
  check('ใบ 379 ลูกที่ตายแล้วไม่ถูกบันทึก', !('path' in pick(A, 'far', 11, { dead: true })));
  check('ใบ 379 มีลูกสองคน: ลงที่ลูกเป้าของการ์ดเท่านั้น', ((s) => { const k = pick(A, 'help', 11, { extraKid: true }); return k.path?.p1 === 'help'; })());

  // ทายาทสายเลือด: ค่าเริ่ม + ทางเรียนตอนเริ่มชีวิต
  const bot = BOTS['สายครอบครัว'];
  let base = null;
  for (let i = 0; i < 60 && !base; i++) {
    const { state } = playLife(mixSeed(0x379, i), content, bot);
    if (state.kin && state.funeral && !state.tripLost) base = { state, seed: i };
  }
  const heirWith = (path, kidAge, low = true) => {
    const { state } = playLife(mixSeed(0x379, base.seed), content, bot);
    for (const m of state.kin.filter((k) => k.role === 'child' || k.role === 'grandchild')) { m.alive = false; m.diedAge = 1; }
    state.estate.money = 5e6;
    const kid = E.addMember(state, 'child', { age: kidAge });
    if (path) kid.path = { ...path };
    const af = startAfterlife(state);
    // ความรู้เริ่มต่ำกว่าเกณฑ์มหาวิทยาลัยแน่ ๆ (ค่าเริ่มของทายาทสุ่มจากฐานะ) — เทสแยกทางเรียนออกจากเกณฑ์ความรู้ได้
    if (low) af.bonus = { ...af.bonus, knowledge: (af.bonus.knowledge ?? 0) - 45 };
    for (let g = 0; g < 400 && !af.heir; g++) {
      const card = nextAfterCard(af);
      if (card.done) break;
      if (af.pending?.path) {
        const b = (card.manual ?? []).findIndex(Boolean);
        if (b < 0) return null;
        chooseAfter(af, b, kid.id);
      } else if (card.choices?.length) chooseAfter(af, bot(card, af.botRng, af));
    }
    return af.heir ? { heir: af.heir, life: nextLife(af) } : null;
  };
  check('ใบ 379 ฐานทดสอบหาชีวิตที่มีงานศพได้', !!base);
  const none = heirWith(null, 20), far = heirWith({ p1: 'far' }, 20), help = heirWith({ p1: 'help' }, 20), nearP = heirWith({ p1: 'near' }, 20);
  const d = (a, k) => a.heir.bonus[k] - none.heir.bonus[k];
  check('ใบ 379 ลูกไม่มี path: ทายาทไม่มีช่อง kidPath', none && !('kidPath' in none.heir));
  check('ใบ 379 ทายาทสายเลือดรับ kidPath ของลูกคนนั้น', far.heir.kidPath.p1 === 'far');
  check('ใบ 379 far: ความรู้ +3 เครือข่าย +2 ค่าอื่นไม่ขยับ', near(d(far, 'knowledge'), 3) && near(d(far, 'network'), 2) && near(d(far, 'relations'), 0) && near(d(far, 'health'), 0));
  check('ใบ 379 help: ความรู้ −2 สัมพันธ์ +2', near(d(help, 'knowledge'), -2) && near(d(help, 'relations'), 2));
  check('ใบ 379 near: ไม่มีค่าเริ่มเพิ่ม', ['knowledge', 'network', 'relations', 'health', 'happiness'].every((k) => near(d(nearP, k), 0)));

  // startSchool: ทางเรียนตัดสินแทนเกณฑ์ความรู้ (ลูก 20 ปี = เลย ม.ปลาย/ปวช. แล้ว)
  const at20 = (path) => heirWith(path, 20)?.life;
  const plain = at20(null);
  check('ใบ 379 ฐาน: ทายาท 20 ปีความรู้ต่ำไม่ขึ้นมหาวิทยาลัย (เทสนี้ต้องแยกได้)', plain && plain.knowledge < 55 && plain.school === null && plain.edu === 'มัธยม', plain ? `${plain.knowledge} ${plain.school} ${plain.edu}` : 'ไม่มีชีวิต');
  const u = at20({ p3: 'uni' }), v = at20({ p2: 'voc' }), w = at20({ p2: 'work' }), wu = at20({ p2: 'work', p3: 'uni' }), vw = at20({ p2: 'voc', p3: 'work' });
  check('ใบ 379 p3 uni: เข้ามหาวิทยาลัยทั้งที่ความรู้ต่ำกว่าเกณฑ์', u.school === 'uni' && u.edu === 'มัธยม');
  check('ใบ 379 p2 voc: วุฒิอาชีวะ ไม่ขึ้นมหาวิทยาลัย', v.edu === 'อาชีวะ' && v.school === null);
  check('ใบ 379 p2 work: วุฒิมัธยมต้น ไม่เรียนต่อ', w.edu === 'มัธยม' && w.school === null);
  check('ใบ 379 p2 work + p3 uni: p3 ชนะ เข้ามหาวิทยาลัย', wu.school === 'uni');
  check('ใบ 379 p2 voc + p3 work: วุฒิอาชีวะ ไม่เรียนต่อ', vw.edu === 'อาชีวะ' && vw.school === null);
  const hi = heirWith(null, 20, false)?.life, hiWork = heirWith({ p3: 'work' }, 20, false)?.life;
  const hiW2 = heirWith({ p2: 'work' }, 20, false)?.life, teenW = heirWith({ p2: 'work' }, 17)?.life, teenN = heirWith(null, 17)?.life;
  check('ใบ 379 p2 work: ความรู้ถึงเกณฑ์ก็ไม่ขึ้นมหาวิทยาลัย · ทายาท 17 ไม่เข้า track ม.ปลาย (ฐานเข้า)', hiW2?.school === null && hiW2.edu === 'มัธยม' && teenN?.school === 'upper' && teenW?.school === null, `${hiW2?.school} ${teenN?.school} ${teenW?.school}`);
  check('ใบ 379 p3 work: ความรู้ถึงเกณฑ์ก็ไม่ขึ้นมหาวิทยาลัย (ฐานขึ้น)', hi?.knowledge >= 55 && hi.school === 'uni' && hiWork.school === null && hiWork.edu === 'มัธยม', hi ? `${hi.knowledge} ${hi.school} ${hiWork?.school}` : 'ไม่มีชีวิต');
  // ทายาท ≤18 ที่เลือกอาชีวะเข้า track ปวช. (ลูก 17)
  const young = heirWith({ p2: 'voc' }, 17)?.life;
  check('ใบ 379 p2 voc ลูก 17: เข้า track ปวช.', young?.school === 'voc', young ? String(young.school) : 'ไม่มีชีวิต');
  // ใบ 386 ทางปวส. ที่จุดตัดสินใจที่ 3 (ลูกสายอาชีวะ 18–19)
  {
    const F = await import('../src/engine/family.mjs');
    const V = 'kidpath_voc_01';
    const t386 = [['hvoc', -0.3, 'hvoc'], ['work', 0.4, 'work'], ['uni', -1, 'uni']];
    for (const [cid, m, pk] of t386) {
      const c = choiceOf(V, cid), ops = opsOf(c);
      check(`ใบ 386 ${V}/${cid}: เงิน ${m} · ตั้ง p3=${pk}`, money(c) === m && ops.length === 1 && ops[0].path === 'p3' && ops[0].pick === pk, JSON.stringify([money(c), ops]));
    }
    const kc = choiceOf(V, 'kid_choose');
    check('ใบ 386 kid_choose: ผลสุ่ม hvoc −0.3 (w2) / work +0.3 (w1) ตั้ง p3', kc.outcomes.length === 2 && kc.outcomes[0].weight === 2 && kc.outcomes[1].weight === 1 && kc.outcomes[0].family[0].pick === 'hvoc' && kc.outcomes[0].effects.money.amount === -0.3 && kc.outcomes[1].family[0].pick === 'work' && kc.outcomes[1].effects.money.amount === 0.3 && kc.outcomes.every((o) => o.family.length === 1 && o.family[0].path === 'p3'));
    check('ใบ 386: ตัวเลือก ≥4 · น้ำหนัก 60 · ไม่แตะ mid_kid_uni_01 (น้ำหนัก 2 ยังเท่าเดิม)', ev(V).choices.length === 4 && ev(V).weight === 60 && ev('mid_kid_uni_01').weight === 2 && ev('mid_kid_uni_01').choices.length === 5);
    check('ใบ 386 KID_PATH.p3 ต่อท้าย hvoc · ชื่อทางมี', F.KID_PATH.p3.join() === 'uni,work,hvoc' && kp.names.p3.hvoc === 'เรียนต่อ ปวส.');
    // เงื่อนไข when.family.path: เฉพาะลูก p2=voc อายุ 18–19 (เคสเชิงลบต้องยืนยันว่าถึงเงื่อนไข: ลูกคนเดียวกันเปลี่ยนแค่ path/อายุ)
    const kidFam = (age, path) => {
      const s = newLife(mixSeed(7, 3860), content);
      s.age = 40;
      const k = E.addMember(s, 'child', { age });
      if (path) k.path = { ...path };
      return s;
    };
    const w = ev(V).when.family[0];
    check('ใบ 386 when: ลูก voc 18 และ 19 ผ่าน', F.familyOk(kidFam(18, { p2: 'voc' }), w) && F.familyOk(kidFam(19, { p2: 'voc' }), w));
    check('ใบ 386 when: ลูก general/work/ไม่มี path ไม่ผ่าน (อายุ 18 เท่ากัน)', !F.familyOk(kidFam(18, { p2: 'general' }), w) && !F.familyOk(kidFam(18, { p2: 'work' }), w) && !F.familyOk(kidFam(18, null), w) && !F.familyOk(kidFam(18, { p1: 'far' }), w));
    check('ใบ 386 when: ลูก voc อายุ 17 / 20 ไม่ผ่าน', !F.familyOk(kidFam(17, { p2: 'voc' }), w) && !F.familyOk(kidFam(20, { p2: 'voc' }), w));
    check('ใบ 386 when: path หลายขั้นต้องตรงทุกขั้น', F.familyOk(kidFam(18, { p2: 'voc', p1: 'far' }), { role: 'child', path: { p2: 'voc', p1: 'far' } }) && !F.familyOk(kidFam(18, { p2: 'voc', p1: 'near' }), { role: 'child', path: { p2: 'voc', p1: 'far' } }));
    // กลไก: กดตัวเลือกจริงที่ลูก voc 18 → p3 (p2 เดิมอยู่)
    const pickV = (cid, age = 18) => {
      const s = newLife(mixSeed(7, 3861), content);
      s.age = 40;
      const kid = E.addMember(s, 'child', { age });
      kid.path = { p2: 'voc' };
      s.kinFocus.child = kid.id;
      s.pending = ev(V);
      E.choose(s, s.pending.choices.findIndex((c) => c.id === cid));
      return kid;
    };
    check('ใบ 386 กด ปวส./ทำงาน/เทียบโอน: p3 ลงถูก p2 ไม่หาย', pickV('hvoc').path?.p3 === 'hvoc' && pickV('work').path?.p3 === 'work' && pickV('uni').path?.p3 === 'uni' && pickV('hvoc').path?.p2 === 'voc');
    // ลูกสองคนอายุ 18 เท่ากัน ต่างแค่สาย: การ์ดต้องเรียกและลง p3 ที่คนสายอาชีวะ · สลับลำดับพี่น้องกันตัวเลือก "คนแรก" ผ่านเอง
    const twins = [];
    for (let seed = 1; seed <= 16; seed++) {
      const s = newLife(seed, { ...content, events: [ev(V)] });
      s.age = 40;
      const kids = [0, 1].map(() => E.addMember(s, 'child', { age: 18 }));
      const target = kids[seed % 2], other = kids[1 - (seed % 2)];
      target.path = { p2: 'voc' };
      other.path = { p2: 'general' };
      s.scheduled.push({ event: V, age: 40 });
      let card;
      for (let g = 0; g < 30 && card?.id !== V; g++) {
        card = nextCard(s);
        if (card.id !== V && card.choices?.length) choose(s, openChoices(card)[0]);
      }
      const named = card?.id === V && card.text.includes(target.name);
      if (named) choose(s, openChoices(card).find((i) => ev(V).choices[i].id === 'hvoc'));
      twins.push(named && target.path.p3 === 'hvoc' && other.path.p3 === undefined);
    }
    check('ใบ 386 ลูกสองคนอายุ 18 ต่างสาย: เรียกชื่อและลง p3 ที่ลูกสายอาชีวะ ทุก seed', twins.every(Boolean), `${twins.filter(Boolean).length}/${twins.length}`);
    // ใบคู่ช่วงกลางคน: เรื่อง ปุ่ม ตัวเลขเดียวกัน ต่างแค่ช่วงวัย · กองสุ่มตัดตาม stage ใบเดียวจึงไม่ถึงพ่อแม่ 46–50
    const V2 = 'kidpath_voc_02', same = ({ id, stage, when: { age, ...when }, ...rest }) => JSON.stringify({ ...rest, when });
    check('ใบ 386 ใบคู่: เนื้อหาตรงกันทุกช่อง · อายุต่อกัน 34–45 / 46–50', same(ev(V)) === same(ev(V2)) && ev(V).when.age.join() === '34,45' && ev(V2).when.age.join() === '46,50' && ev(V).stage === 'ทำงาน' && ev(V2).stage === 'กลางคน');
    // เดินกองสุ่มจริงจากอายุ from ลูก 18 จนลูกพ้น 19 · คืนรายการใบคู่ที่ออก · wipe = ล้างธงหลังกด (ตัวควบคุมของเคสไม่ออกซ้ำ)
    const walk = (seed, from, wipe = false) => {
      const s = newLife(seed, { ...content, events: [ev(V), ev(V2)] });
      s.age = from;
      E.addMember(s, 'child', { age: 18 }).path = { p2: 'voc' };
      const seen = [];
      for (let g = 0; g < 80 && !s.dead && s.age <= from + 1; g++) {
        const card = nextCard(s);
        if (card.id === V || card.id === V2) seen.push(card.id);
        if (card.choices?.length) choose(s, openChoices(card)[0]);
        if (wipe) delete s.flags.kid_voc_talk;
      }
      return seen;
    };
    const seeds = Array.from({ length: 40 }, (_, i) => i + 1);
    const at = (from, wipe) => seeds.map((x) => walk(x, from, wipe));
    for (const from of [46, 49]) {
      const r = at(from);
      check(`ใบ 386 พ่อแม่ ${from}–${from + 1}: เจอใบคู่จากกองสุ่ม ไม่เจอใบแรก`, r.some((x) => x.includes(V2)) && !r.flat().includes(V), `${r.filter((x) => x.length).length}/40`);
    }
    // คร่อม 45→46: ใบแรกออกแล้วใบคู่ต้องไม่ออก · ล้างธงแล้วต้องออกได้ ไม่งั้นเคสนี้ไม่ได้วัดธง
    const both = (r) => r.filter((x) => x.includes(V) && x.includes(V2)).length, r45 = at(45), c45 = at(45, true);
    check('ใบ 386 คร่อม 45→46: เจอใบแรกแล้วใบคู่ไม่ออก · ตัวควบคุมล้างธงออกซ้ำได้', r45.some((x) => x.includes(V)) && r45.some((x) => x.includes(V2)) && both(r45) === 0 && both(c45) > 0, `ซ้ำ ${both(r45)} · ตัวควบคุม ${both(c45)}`);
    // ทายาท p3=hvoc: ≤20 เข้า track ปวส. · 21 วุฒิอาชีวะหางาน · ตัวควบคุม p2 voc อย่างเดียวไม่เข้า
    const hv20 = heirWith({ p2: 'voc', p3: 'hvoc' }, 20)?.life, hv21 = heirWith({ p2: 'voc', p3: 'hvoc' }, 21)?.life, hv19 = heirWith({ p2: 'voc', p3: 'hvoc' }, 19)?.life, ctl19 = heirWith({ p2: 'voc' }, 19)?.life, hv17 = heirWith({ p2: 'voc', p3: 'hvoc' }, 17)?.life;
    check('ใบ 386 ทายาท p3 hvoc อายุ 19: เข้า track ปวส. · อายุ 20 = ปีจบ ได้วุฒิอาชีวะ หางาน', hv19?.school === 'hvoc' && hv20?.school === null && hv20.edu === 'อาชีวะ', `${hv19?.school} ${hv20?.school} ${hv20?.edu}`);
    check('ใบ 386 ตัวควบคุม: p2 voc ไม่มี p3 อายุ 19 ไม่เข้า ปวส. (เทสนี้ต้องแยกได้)', ctl19?.school === null && ctl19.edu === 'อาชีวะ', `${ctl19?.school} ${ctl19?.edu}`);
    check('ใบ 386 ทายาท p3 hvoc อายุ 21: วุฒิอาชีวะ หางานเลย ไม่เรียนต่อ', hv21?.school === null && hv21.edu === 'อาชีวะ', `${hv21?.school} ${hv21?.edu}`);
    check('ใบ 386 ทายาท p3 hvoc อายุ 17: เข้า track ปวช. ก่อน (ไม่ข้ามด่าน)', hv17?.school === 'voc', String(hv17?.school));
    const hvNo = heirWith({ p2: 'voc', p3: 'hvoc' }, 20);
    check('ใบ 386 ไม่มี heir_bonus ของ hvoc: ค่าเริ่มเท่า p2 voc เฉย ๆ', ['knowledge', 'network', 'relations', 'health', 'happiness'].every((k) => near(hvNo.heir.bonus[k] - heirWith({ p2: 'voc' }, 20).heir.bonus[k], 0)) && !kp.heir_bonus.p3);
  }
  // แผงครอบครัว: ลูกที่มี path ได้บรรทัดทางเรียนเรียงตามขั้น · ลูกที่ไม่มี path ไม่มีช่อง
  {
    const s = newLife(mixSeed(7, 3792), content);
    const a = E.addMember(s, 'child', { age: 12 }), z = E.addMember(s, 'child', { age: 8 });
    a.path = { p2: 'voc', p1: 'far' };
    const rows2 = E.familyOf(s).filter((r) => r.role === 'child');
    check('ใบ 379 แผงครอบครัว: ทางเรียนเรียงตามขั้น p1 → p2 · ลูกไม่มี path ไม่มีช่อง', rows2.find((r) => r.id === a.id).path === 'เรียนโรงเรียนดังในเมือง → เรียนสายอาชีวะ' && !('path' in rows2.find((r) => r.id === z.id)));
  }
  // ตัวควบคุม: ถอดช่อง/ตารางออก = กลับเป็นเดิม
  check('ใบ 379 ตัวควบคุม: ไม่มีตาราง kidPath ในเนื้อหา → ค่าเริ่มไม่ขยับ', Object.keys(E.kidPathBonus({}, { p1: 'far' })).length === 0 && Object.keys(E.kidPathBonus(kp, null)).length === 0);
}

// ใบ 348: ชุดการ์ดผลแยกตามผล · ลำดับ รหัสตรง+หมวด → รหัสตรง → คีย์รวม+หมวด → คีย์รวม → ชุดตามหมวด · ไม่ใส่ on = เลือกเท่าเดิมทุกไบต์
{
  const v = (name, on) => ({ name, ...(on && { on }), choices: [] });
  const pick = (data, key, evId, age = 30, seed = 7) => resultVariant(data, key, evId, age, seed)?.name ?? null;
  const data = {
    cards: {
      promo_gov_1: [v('ตรง+ดี', 'good'), v('ตรง')],
      'promo_*': [v('รวม+ดี', 'good'), v('รวม+กลาง', 'mid'), v('รวม')],
      'office_*': [v('office-ดี', 'good')],
    },
    sets: { 'good/happiness': [v('หมวด')], mid: [v('หมวดกลาง')] },
  };
  check('ใบ 348 รหัสตรง+หมวด ชนะรหัสตรง', pick(data, 'good/happiness', 'promo_gov_1') === 'ตรง+ดี');
  check('ใบ 348 รหัสตรง: หมวดไม่ตรง on ตกไปแบบที่ไม่ใส่ on', pick(data, 'mid', 'promo_gov_1') === 'ตรง');
  check('ใบ 348 คีย์รวม+หมวด: รหัสอื่นของตระกูลได้ชุดตามผล', pick(data, 'good/happiness', 'promo_army_2') === 'รวม+ดี' && pick(data, 'mid', 'promo_army_2') === 'รวม+กลาง');
  check('ใบ 348 คีย์รวม: หมวดที่ไม่มีแบบ on ตกไปแบบรวมที่ไม่ใส่ on', pick(data, 'bad/happiness', 'promo_army_2') === 'รวม');
  check('ใบ 348 ตัวควบคุม: รหัสนอกตระกูล/ไม่มีรหัส ตกไปชุดตามหมวด', pick(data, 'good/happiness', 'other_01') === 'หมวด' && pick(data, 'mid', undefined) === 'หมวดกลาง');
  check('ใบ 348 ทุกแบบมี on ไม่ตรง = ตกไปชุดตามหมวด ไม่ใช่แบบผิดผล', pick(data, 'mid', 'office_x_1') === 'หมวดกลาง' && pick(data, 'good/happiness', 'office_x_1') === 'office-ดี');
  check('ใบ 348 on ใส่ชื่อเต็มหมวด/ค่า และเป็นรายการได้', pick({ cards: { a: [v('เต็ม', 'good/money')] } }, 'good/money', 'a') === 'เต็ม' && pick({ cards: { a: [v('เต็ม', 'good/money')] } }, 'good/health', 'a') === null && pick({ cards: { a: [v('สอง', ['mid', 'bad'])] } }, 'bad/health', 'a') === 'สอง');
  // ไม่ใส่ on เลย = ตรงกับสูตรเดิมทุก seed/อายุ (เซฟและ lifehash ไม่ขยับ)
  const old = (d, key, evId, age, seed) => {
    for (const [name, vs] of [[evId, d.cards?.[evId]], [key, d.sets?.[key]]]) {
      const fit = vs?.filter((x) => !x.ages || (age >= x.ages[0] && age <= x.ages[1]));
      if (fit?.length) return fit[makeRng(mixSeed(mixSeed(seed ^ 0x2c9277b5, age), hashStr(name))).int(0, fit.length - 1)];
    }
    return null;
  };
  const plain = { cards: { e1: [v('a'), v('b'), { ...v('c'), ages: [0, 20] }] }, sets: { mid: [v('x'), v('y'), v('z')] } };
  let same = true;
  for (let seed = 1; seed <= 40; seed++) for (const age of [5, 18, 40]) for (const [key, ev] of [['mid', 'e1'], ['mid', 'e2'], ['bad/money', 'e1']]) same &&= old(plain, key, ev, age, seed) === resultVariant(plain, key, ev, age, seed);
  check('ใบ 348 ไม่มีแบบ on = เลือกเท่าสูตรเดิมทุกไบต์ (40 seed × 3 วัย × 3 คู่)', same);
  const st = { content: { resultChoices: data }, age: 30, seed: 7 };
  check('ใบ 348 ช่อง rc ใส่เมื่อมีชุดที่ตรงผลเท่านั้น ไม่มีชุด = ไม่มีช่อง', resultSlot(st, 'good/happiness', 'promo_gov_1').rc === 'good/happiness' && !('rc' in resultSlot(st, 'bad/health', 'zzz')) && !('rc' in resultSlot({ ...st, content: { resultChoices: { cards: { a: [v('x', 'good')] } } } }, 'mid', 'a')));
}

// ใบ 348 ชุดแรก: promo_*/office_* ได้ชุดตามผลจากการ์ดที่ engine สร้างจริง · เซฟที่ค้างการ์ดผลโหลดเล่นต่อได้ตรงปุ่มเดิม
{
  const content = loadContent();
  const FIRST = { good: 'เลี้ยงทีมที่ช่วยกันมา', mid: 'ใช้เย็นไปอ่านเพิ่ม', bad: 'เล่าเรื่องนี้ให้คนไว้ใจฟัง' };
  const catOf = (rc) => (rc.startsWith('good') ? 'good' : rc.startsWith('bad') ? 'bad' : rc);
  const found = {};
  for (let s = 1; s <= 80 && Object.keys(found).length < 3; s++) {
    const st = newLife(s, content);
    const rng = makeRng(s ^ 0x5bd1e995);
    for (let g = 0; g < 2500; g++) {
      const card = nextCard(st);
      if (card.kind === 'death') break;
      if (card.kind === 'result' && /^promo_/.test(card.evId ?? '') && card.rc && card.choices?.length === 4 && !found[catOf(card.rc)]) found[catOf(card.rc)] = { card, text: snapshot348({ st, card }, content) };
      if (card.choices?.length) choose(st, random(card, rng, st));
    }
  }
  check('ใบ 348 บอทเจอการ์ดผล promo_* ครบ 3 ผล (ได้เลื่อน/ยังไม่ถึงคิว/โดนจับซอง)', ['good', 'mid', 'bad'].every((k) => found[k]), Object.keys(found).join());
  for (const k of ['good', 'mid', 'bad']) {
    const f = found[k];
    if (!f) continue;
    check(`ใบ 348 promo_* ผล ${k}: ปุ่มแรกเป็นชุดของผลนั้น (${f.card.rc})`, f.card.choices[0] === FIRST[k], f.card.choices[0]);
    const back = restore348(f.text, content);
    const stale = repairLife348(back.st, back.card);
    const same = JSON.stringify(back.card.choices) === JSON.stringify(f.card.choices);
    check(`ใบ 348 เซฟค้างการ์ดผล promo_* ${k}: โหลดแล้วปุ่มเดิม ชุดยังค้าง ไม่ถูกทิ้ง`, !stale && same && back.st.pending?.res?.key === f.card.rc && back.st.pending.choices.length === 4);
    const idx = openChoices(back.card).at(-1);
    let thrown = '';
    try { choose(back.st, idx); } catch (e) { thrown = e.message; }
    const last = back.st.log.at(-1);
    check(`ใบ 348 เซฟค้างการ์ดผล promo_* ${k}: กดต่อได้และบันทึกปุ่มที่กด`, !thrown && last?.id === 'result' && last.text === f.card.choices[idx], thrown || last?.text);
  }
  const rv = (key, evId) => resultVariant(content.resultChoices, key, evId, 30, 7)?.choices[0].text ?? null;
  check('ใบ 348 promo_* ทุกรหัสได้ชุดตามผล · on: good/bad ครอบทั้งหมวดทุกค่า',
    rv('good/happiness', 'promo_gov_1') === FIRST.good && rv('mid', 'promo_gov_1') === FIRST.mid && rv('bad/happiness', 'promo_gov_1') === FIRST.bad && rv('bad/money', 'promo_gov_1') === FIRST.bad && rv('good/money', 'promo_gov_1') === FIRST.good);
  check('ใบ 348 office_0..5 ชนะ=mid แพ้=bad คนละชุด · นอกรอบ office_budget_* ไม่โดนทับ',
    [0, 1, 2, 3, 4, 5].every((i) => rv('mid', `office_${i}`) === 'ออกรถขอบคุณคนที่เลือก' && rv('bad/happiness', `office_${i}`) === 'ไปขอบคุณคนที่ยังเลือกคุณ') && rv('mid', 'office_budget_1') !== 'ออกรถขอบคุณคนที่เลือก');
}

// ใบ 348 ชุดสอง: รหัสการ์ดจริงของ fam_try_baby_*/late_wed_* ได้ชุดถูกหมวด · คีย์รวมไม่กินรหัสตรง (ตรวจจากเนื้อหาจริง ทุก seed/อายุ)
{
  const content = loadContent();
  const cards = content.resultChoices.cards;
  const firsts = (key, cat) => new Set(cards[key].filter((v) => v.on === undefined || [].concat(v.on).some((o) => cat.startsWith(o))).map((v) => v.choices[0].text));
  const pick = (cat, evId, seed, age = 38) => resultVariant(content.resultChoices, cat, evId, age, seed)?.choices[0].text;
  const seeds = Array.from({ length: 40 }, (_, i) => i + 1);
  const ids = { baby: ['fam_try_baby_30_01', 'fam_try_baby_35_01', 'fam_try_baby_40_01'] };
  check('ใบ 348 fam_try_baby_* ทุกรหัสจริง: good/bad ได้ปุ่มแรกจากชุดของหมวดนั้นเท่านั้น',
    ids.baby.every((id) => ['good/happiness', 'bad/health'].every((cat) => seeds.every((sd) => firsts('fam_try_baby_*', cat).has(pick(cat, id, sd))))) && [...firsts('fam_try_baby_*', 'good')].every((t) => !firsts('fam_try_baby_*', 'bad/health').has(t)));
  const own = firsts('late_wed_mid_01', 'good/money'), wild = new Set(cards['late_wed_work_*'].map((v) => v.choices[0].text));
  check('ใบ 348 late_wed_mid_01 ไม่ถูกคีย์ late_wed_work_* กิน · late_wed_work_35_01 ไม่ได้ชุดของ mid_01',
    seeds.every((sd) => ['good/money', 'bad/health'].every((cat) => !wild.has(pick(cat, 'late_wed_mid_01', sd)) || firsts('late_wed_mid_01', cat).has(pick(cat, 'late_wed_mid_01', sd))) && own.has(pick('good/money', 'late_wed_mid_01', sd)) && !cards['late_wed_mid_01'].some((v) => v.choices[0].text === pick('good/money', 'late_wed_work_35_01', sd))));
}

// ใบ 394: ตัวเลือกบนการ์ดผล (chooseResult) พาชีวิตข้ามเกณฑ์สุขภาพ = การ์ดเตือนเข้าคิว · ชุดตัวเลือกฉีดเอง ไม่พึ่งเนื้อหา/สุ่ม
{
  const hurt = { text: 'ฝืนต่อ', effects: { health: -1 }, merit: [{ cat: 'neutral' }] };
  const content = { ...loadContent(), resultChoices: { sets: { h394: [{ choices: [hurt, { ...hurt, text: 'ฝืนอีกแบบ' }] }] } } };
  const run = (health) => {
    const st = newLife(3941, content);
    st.health = health; st.lowWarned = false;
    st.queue.unshift({ kind: 'result', type: 'A', age: st.age, stage: 'x', text: 'ผลทดสอบ', rc: 'h394' });
    const card = nextCard(st);
    const viaResult = st.pending?.res?.key === 'h394' && card.choices.length === 2;
    choose(st, 0);
    const reached = viaResult && st.log.at(-1)?.id === 'result' && st.health < health;
    const warns = st.queue.filter((c) => c.kind === 'warn').length;
    return { st, reached, warns };
  };
  const low = run(WARN.human + 1);
  check('ใบ 394 กดบนการ์ดผลแล้วหลอดข้ามเกณฑ์ = การ์ดเตือน 1 ใบเข้าคิว', low.reached && low.st.health <= WARN.human && low.warns === 1, `ถึง ${low.reached} · หลอด ${low.st.health} · เตือน ${low.warns}`);
  const next = nextCard(low.st);
  let thrown = '';
  try { choose(low.st, warnPick(next)); nextCard(low.st); } catch (e) { thrown = e.message; }
  check('ใบ 394 ใบถัดไปเป็นการ์ดเตือน กดแล้วเกมเดินต่อได้', next.kind === 'warn' && !thrown, thrown || next.kind);
  const high = run(90);
  check('ใบ 394 ตัวควบคุม: หลอดลดแต่ไม่ข้ามเกณฑ์ = ไม่มีการ์ดเตือน', high.reached && high.st.health > WARN.human && high.warns === 0, `ถึง ${high.reached} · หลอด ${high.st.health} · เตือน ${high.warns}`);
}

// ใบ 347: ชุดตัวเลือกการ์ดผลหมวดระบบ + แบบเด็ก/ผู้ใหญ่ตัดที่ 13
{
  const E = await import('../src/engine/index.mjs');
  const { resultVariant } = await import('../src/engine/results.mjs');
  const content = loadContent();
  const rc = content.resultChoices;
  const moneyOf = (c) => [c, ...(c.outcomes ?? [])].some((x) => x.effects?.money);
  // trip บนการ์ดจริง: เดินทริปจนกลับ แล้วกดทุกปุ่มของการ์ดผล trip — ต้องอยู่ชาติไทย ไม่วนกลับต่างโลก
  const entry = Object.keys(E.ENTRY_EVENTS).find((k) => E.ENTRY_EVENTS[k].trip);
  const tripCard = (seed) => {
    const st = newLife(mixSeed(seed, 3470), content);
    st.age = 25;
    st.pending = { entry, risk: true, choices: E.ENTRY_EVENTS[entry].choices.map((text) => ({ text })) };
    E.choose(st, E.ENTRY.accept);
    if (!st.trip) return null;
    for (let g = 0; g < 4000 && !st.dead; g++) {
      const c = nextCard(st);
      if (c.kind === 'result' && c.tag === 'trip') return { st, card: c };
      if (c.choices?.length) choose(st, openChoices(c)[0] ?? 0);
    }
    return null;
  };
  let tripOk = 0, tripTried = 0, tripWhy = '';
  for (let s = 1; s <= 30 && tripOk < 3; s++) {
    const a = tripCard(s);
    if (!a || a.card.choices.length !== 4) continue;
    tripTried++;
    let good = true;
    for (let i = 0; i < 4; i++) {
      const b = tripCard(s);
      choose(b.st, i);
      const nx = nextCard(b.st);
      if (b.st.trip || nx.kind === 'isekai' || nx.trip) { good = false; tripWhy = `seed ${s} ปุ่ม ${i} ไปต่างโลก`; }
    }
    if (good) tripOk++;
  }
  check('ใบ 347 trip: การ์ดผลจริงมี 4 ปุ่ม กดทุกปุ่มแล้วผลลงชาติไทย ไม่ไปต่างโลกซ้ำ (3 seed)', tripOk === 3 && tripOk === tripTried, `${tripOk}/${tripTried} ${tripWhy}`);

  // อายุ 12 ได้แบบเด็ก · 13 ได้แบบผู้ใหญ่ ทุกชุด mid/*
  const mids = ['mid', 'mid/health', 'mid/happiness', 'mid/knowledge', 'mid/relations', 'mid/money'];
  const kidBad = [], adultBad = [];
  for (const k of mids) {
    const vs = rc.sets[k] ?? [];
    const kid = vs.filter((v) => v.ages && v.ages[0] === 0 && v.ages[1] === 12), adult = vs.filter((v) => v.ages && v.ages[0] === 13 && v.ages[1] === 120);
    if (vs.length !== 2 || kid.length !== 1 || adult.length !== 1) { kidBad.push(`${k} แบบไม่ครบ`); continue; }
    for (let seed = 1; seed <= 20; seed++) {
      if (resultVariant(rc, k, undefined, 12, seed) !== kid[0]) kidBad.push(`${k} 12 ได้ผิดแบบ`);
      if (resultVariant(rc, k, undefined, 13, seed) !== adult[0]) adultBad.push(`${k} 13 ได้ผิดแบบ`);
    }
    if (kid[0].choices.some(moneyOf)) kidBad.push(`${k} เด็กมีผลเงิน`);
  }
  check('ใบ 347 อายุ 12 ได้แบบเด็ก (ไม่มีผลเงินสักปุ่ม) · 13 ได้แบบผู้ใหญ่ ทั้ง 6 ชุด mid/*', !kidBad.length && !adultBad.length, [...kidBad, ...adultBad].slice(0, 4).join(' · '));

  // ปุ่มหาเงินแบบผู้ใหญ่ 3 ปุ่ม: ไม่อ้างงานประจำ ข้อความไม่ซ้ำกัน
  const adultMoney = mids.flatMap((k) => rc.sets[k].find((v) => v.ages?.[0] === 13).choices).filter((c) => /^รับจ้าง|^ช่วยเขาทำของ/.test(c.text));
  const texts = adultMoney.map((c) => c.text);
  check('ใบ 347 ผู้ใหญ่: 3 ปุ่มรับจ้างเล็ก ๆ ข้อความไม่ซ้ำกัน และผลหลังกดไม่อ้างเลิกงานประจำ', adultMoney.length === 3 && new Set(texts).size === 3 && adultMoney.every((c) => !/เลิกงาน|งานประจำ|ลาออก/.test(c.result ?? '')), texts.join(' | '));

  // 9 หมวดระบบมีชุด · ที่ระบุ ages 18+ ไม่ออกก่อนอายุนั้น
  const sys = ['sick', 'inherit', 'loot', 'retire', 'bankrupt', 'nature', 'survive', 'trip', 'belief'];
  const miss = sys.filter((k) => !rc.sets[k]?.length);
  const adultOnly = ['inherit', 'retire'].filter((k) => !rc.sets[k].every((v) => v.ages?.[0] === 18 && v.ages[1] === 120) || resultVariant(rc, k, undefined, 17, 1) !== null);
  check('ใบ 347 ระบบ 9 หมวดมีชุดครบ · inherit/retire ออกเฉพาะ 18+', !miss.length && !adultOnly.length, `ขาด ${miss.join()} · ผิดอายุ ${adultOnly.join()}`);
}

import { isWorking as isWorking364, RETIRE_AGE as RETIRE_AGE364 } from '../src/engine/life.mjs';
import { earlyCard as earlyCard364 } from '../src/engine/rank.mjs';
// tld 364 นายพลถูกจับตา: ใบใบ้ตั้งธงได้เฉพาะยศสูงสายทหาร · ใบเรียกสอบออกทางนัดเท่านั้นและล้างธงทุกทาง · ไม่มีคำยึดอำนาจ
{
  const content = loadContent();
  const hint = content.events.find((e) => e.id === 'army_hint_01');
  const summon = content.events.find((e) => e.id === 'army_summon_01');
  check('tld364 มีการ์ดใบ้ + ใบเรียกสอบ', !!hint && !!summon);
  const texts = (e) => [e.title, e.text, ...e.choices.flatMap((c) => [c.text, c.hint, ...(c.outcomes ?? []).map((o) => o.text)])].filter(Boolean).join(' ');
  const BANNED = /ยึดอำนาจ|รัฐประหาร|ปฏิวัติ|กบฏ/;
  check('tld364 ไม่มีคำยึดอำนาจ/รัฐประหาร', !BANNED.test(texts(hint) + texts(summon)));
  check('tld364 ตัวควบคุม: สแกนจับคำได้', BANNED.test(texts({ ...hint, text: `${hint.text} รัฐประหาร` })));
  check('tld364 ใบใบ้อยู่ stage กลางคน (decisions 621)', hint.stage === 'กลางคน');
  check('tld364 ใบเรียกสอบอยู่ stage กลางคนคู่ใบใบ้ ภาพจึงอยู่ไฟล์เดียวกัน (decisions 625)', summon.stage === 'กลางคน');
  const setters = content.events.filter((e) => e.choices?.some((c) => c.sets_flags?.includes('army_watched') || c.outcomes?.some((o) => o.sets_flags?.includes('army_watched'))));
  check('tld364 ธง army_watched ตั้งจากใบใบ้ใบเดียว', setters.length === 1 && setters[0] === hint, setters.map((e) => e.id).join());

  const st = newLife(1, content);
  Object.assign(st, { age: 45, workFrom: 22, occupation: 'senior_officer', ladder: { id: 'army', rank: 5 } });
  check('tld364 ยศสูงสายทหาร อายุ 45 เข้าใบใบ้ได้', whenOk(st, hint.when));
  check('tld364 สายตำรวจยศสูงไม่ได้ใบใบ้', !whenOk({ ...st, ladder: { id: 'police', rank: 5 } }, hint.when));
  check('tld364 ทหารยังไม่ถึงยศสูงไม่ได้ใบใบ้', !whenOk({ ...st, occupation: 'officer' }, hint.when));
  check('tld364 อายุ 39 ไม่ได้ใบใบ้', !whenOk({ ...st, age: 39 }, hint.when));
  check('tld364 ใบใบ้อายุ 54 ได้ · 55 และ 60 ไม่ได้ (decisions 634)', whenOk({ ...st, age: 54 }, hint.when) && !whenOk({ ...st, age: 55 }, hint.when) && !whenOk({ ...st, age: RETIRE_AGE364 }, hint.when));
  check('tld364 ใบเรียกสอบไม่มีธง = ไม่ออก · มีธง = ออก', !whenOk(st, summon.when) && whenOk({ ...st, flags: { ...st.flags, army_watched: true } }, summon.when));
  check('tld364 ใบเรียกสอบไม่อยู่กองสุ่ม (ไม่มี weight)', !summon.weight);
  const watched = { ...st, flags: { ...st.flags, army_watched: true } };
  check('tld364 ใบเรียกสอบ: มีธงแต่สายตำรวจ/ยังไม่ถึงยศสูง = ไม่ออก (decisions 634)', !whenOk({ ...watched, ladder: { id: 'police', rank: 5 } }, summon.when) && !whenOk({ ...watched, occupation: 'officer' }, summon.when));
  const ri = summon.choices.findIndex((c) => c.id === 'ask_retire');
  const rx = newLife(1, content);
  Object.assign(rx, { age: 50, workFrom: 22, occupation: 'senior_officer', ladder: { id: 'army', rank: 3, from: 22 }, flags: { army_watched: true }, pending: summon });
  const workingBefore = isWorking364(rx, 51);
  choose(rx, ri);
  check('tld364 ขอเกษียณก่อนกำหนด = เกษียณจริงปีถัดไป (decisions 634)', ri >= 0 && workingBefore && rx.retiredAt === 51 && !isWorking364(rx, 51), `ri ${ri} ก่อน ${workingBefore} retiredAt ${rx.retiredAt}`);
  // บำนาญตอนขอออกก่อน (decisions 641): เทียบชีวิตเดียวกันที่เลือกอยู่ต่อจนถึง 60
  const officerAt50 = (seed) => Object.assign(newLife(seed, content), { age: 50, health: 95, workFrom: 22, occupation: 'senior_officer', ladder: { id: 'army', rank: 3, since: 45, prog: 0, from: 22 }, flags: { army_watched: true }, pending: summon });
  const stayAt = summon.choices.findIndex((c) => c.id !== 'ask_retire' && !c.requires);
  const pens = [];
  for (let seed = 1; seed <= 40 && pens.length < 5; seed++) {
    const early = officerAt50(seed), stay = officerAt50(seed), R = makeRng(seed);
    choose(early, ri);
    choose(stay, stayAt);
    for (let g = 0; g < 500 && !stay.dead && stay.age < RETIRE_AGE364; g++) {
      const c = nextCard(stay);
      if (c.kind === 'death' || stay.trip || stay.court) break;
      const open = c.choices?.length ? openChoices(c) : [];
      if (open.length) choose(stay, open[R.int(0, open.length - 1)]);
    }
    if (stay.age >= RETIRE_AGE364 && stay.ladder?.id === 'army' && stay.retiredAt === undefined) pens.push([early.pension, stay.pension]);
  }
  check('tld364 ขอเกษียณก่อนได้บำนาญ > 0 และไม่เกินทางที่อยู่ถึง 60 (decisions 641)', pens.length >= 3 && pens.every(([e, s]) => e > 0 && e <= s), pens.map(([e, s]) => `${Math.round(e)}/${Math.round(s)}`).join(' '));
  const out50 = officerAt50(1);
  choose(out50, ri);
  const pen364 = content.era.careers.pension, share = out50.pension * out50.incomeMult / out50.retireBase;
  check('tld364 บำนาญนับปีราชการถึงวันออก (decisions 641)', near(share, Math.min(pen364.cap, (51 - 22) / pen364.div)), `ส่วนของค่าจ้างสุดท้าย ${f2(share)}`);
  const office = Object.assign(newLife(1, content), { age: 52, workFrom: 22, occupation: 'clerk', ladder: { id: 'private', rank: 2, since: 45, prog: 0 } });
  office.pending = earlyCard364(office);
  choose(office, 0);
  check('tld364 early_retire ของสายไม่มีบำนาญยังได้ 0 (decisions 641)', office.retiredAt === 53 && office.pension === 0, `retiredAt ${office.retiredAt} บำนาญ ${office.pension}`);
  check('tld364 ใบเรียกสอบล้างธงทุกทาง', summon.choices.every((c) => c.clears_flags?.includes('army_watched')), summon.choices.filter((c) => !c.clears_flags?.includes('army_watched')).map((c) => c.id).join());

  // ทางที่ตั้งธงต้องนัดใบเรียกสอบ 2–5 ปี · ทางที่ไม่ตั้งธงไม่นัด
  const bad = [];
  hint.choices.forEach((c, idx) => {
    const x = newLife(1, content);
    Object.assign(x, { age: 45, workFrom: 22, occupation: 'senior_officer', ladder: { id: 'army', rank: 5 }, pending: hint });
    choose(x, idx);
    const due = x.scheduled.find((s) => s.event === summon.id);
    const flagged = !!x.flags.army_watched;
    if (flagged !== !!due) bad.push(`${c.id} ธง ${flagged} นัด ${!!due}`);
    if (due && (due.age < 47 || due.age > 50)) bad.push(`${c.id} นัดอายุ ${due.age}`);
  });
  // อายุสูงสุดที่ใบใบ้ออก นัดไกลสุดต้องยังไม่ถึงวัยเกษียณ
  const late = [];
  hint.choices.forEach((c, idx) => {
    const x = newLife(1, content);
    Object.assign(x, { age: hint.when.age[1], workFrom: 22, occupation: 'senior_officer', ladder: { id: 'army', rank: 5 }, pending: hint });
    choose(x, idx);
    const due = x.scheduled.find((s) => s.event === summon.id);
    if (due) late.push(due.age);
  });
  check('tld364 ใบใบ้อายุสูงสุด: นัดใบเรียกสอบไกลสุดก่อนอายุ 60 (decisions 634)', late.length > 0 && Math.max(...late) < RETIRE_AGE364, `นัด ${late.join(',')}`);
  const flaggedWays = hint.choices.filter((c) => c.sets_flags?.includes('army_watched')).length;
  check('tld364 ใบใบ้: ตั้งธง ⇔ นัดใบเรียกสอบใน 2–5 ปี', bad.length === 0 && flaggedWays > 0 && flaggedWays < hint.choices.length, bad.join(' · ') || `ตั้งธง ${flaggedWays}/${hint.choices.length} ทาง`);
}

// ใบ 371 ป้าย "ยังไม่เคยลอง" · ที่เก็บข้ามชีวิตเป็น object ล้วน (ห้าม Map/Set) · ไม่มีที่เก็บ = ไม่ขึ้นป้ายเท็จ
// โยน error กลางเทส = ตกเป็นข้อ ไม่ใช่ทำให้ทั้งไฟล์ล้ม (mutant ที่ทำที่เก็บพังจะเห็นเป็นข้อที่ตก)
try {
  const U = await import('../src/ui/untried.mjs');
  const mem = (init = {}) => {
    const s = { ...init };
    return { s, getItem: (k) => (k in s ? s[k] : null), setItem: (k, v) => { s[k] = String(v); } };
  };
  const key = U.UNTRIED_KEY;
  // 1) เซฟเก่า/เครื่องใหม่/ข้อมูลเสีย ⇒ ไม่มีป้ายเลย
  const bad = [undefined, 'ไม่ใช่ json', '[]', '"x"', '{"c":[]}', '{"c":null}', 'null'];
  // โยน error = ตก (ที่เก็บเสียต้องกลายเป็นที่เก็บว่าง ไม่ใช่ทำให้เกมพัง)
  const marksOf = (v) => { try { return U.untriedMarks(U.untriedRead(mem(v === undefined ? {} : { [key]: v })), 'ev_a', 3, 'L2').length; } catch { return -1; } };
  check('tld371 ไม่มีที่เก็บหรือข้อมูลเสีย ⇒ ไม่ขึ้นป้ายเท็จ ไม่โยน error', bad.every((v) => marksOf(v) === 0), bad.map(marksOf).join(' '));
  check('tld371 storage ที่โยน error ⇒ ไม่พัง ไม่มีป้าย', U.untriedMarks(U.untriedRead({ getItem: () => { throw new Error('x'); } }), 'ev_a', 3, 'L1').length === 0);
  // 2) ข้ามชีวิตผ่านที่เก็บจริง (stringify แล้วอ่านกลับ) — Map/Set จะหายตรงนี้
  const st = mem();
  const pick = (id, i, life) => U.untriedWrite(st, U.untriedNote(U.untriedRead(st), id, i, life));
  const marks = (id, n, life) => U.untriedMarks(U.untriedRead(st), id, n, life);
  check('tld371 ยังไม่เคยเจอการ์ด ⇒ ไม่ขึ้นป้าย', marks('ev_a', 3, 'L1').length === 0);
  pick('ev_a', 1, 'L1');
  check('tld371 การ์ดเดิมในชีวิตเดียวกัน ⇒ ไม่ขึ้นป้าย (ยังไม่ใช่ชีวิตก่อน)', marks('ev_a', 3, 'L1').length === 0);
  check('tld371 ชีวิตถัดไปเจอการ์ดเดิม ⇒ ป้ายเฉพาะทางที่ไม่เคยกด', marks('ev_a', 3, 'L2').join() === '0,2', marks('ev_a', 3, 'L2').join());
  check('tld371 การ์ดอื่นที่ไม่เคยเจอไม่ขึ้นป้าย', marks('ev_b', 3, 'L2').length === 0);
  pick('ev_a', 0, 'L2');
  check('tld371 กดทางใหม่แล้วป้ายทางนั้นหาย ทางอื่นยังอยู่', marks('ev_a', 3, 'L3').join() === '2', marks('ev_a', 3, 'L3').join());
  check('tld371 ทางที่เคยกดในชีวิตก่อนไม่ขึ้นป้าย (ไม่ใช่ทุกปุ่ม)', !marks('ev_a', 3, 'L3').includes(0) && !marks('ev_a', 3, 'L3').includes(1));
  pick('ev_a', 2, 'L3');
  check('tld371 ลองครบทุกทางแล้วไม่เหลือป้าย', marks('ev_a', 3, 'L4').length === 0);
  const raw = JSON.parse(st.s[key]);
  check('tld371 ที่เก็บเป็น object/อาร์เรย์ล้วน ไม่มี Map/Set', raw.c && typeof raw.c === 'object' && !Array.isArray(raw.c) && Array.isArray(raw.c.ev_a.p) && raw.c.ev_a.p.length === 3);
  // 3) คีย์แปลก ๆ ไม่ชนต้นแบบ object
  const o = U.untriedRead(mem());
  check('tld371 id ชื่อ constructor/__proto__ ไม่ทำให้พังหรือขึ้นป้ายเท็จ', U.untriedMarks(o, 'constructor', 3, 'L2').length === 0 && U.untriedMarks(o, '__proto__', 3, 'L2').length === 0);
  // 4) เพดานแถว
  const big = mem();
  const bs = U.untriedRead(big);
  for (let k = 0; k < 4005; k++) U.untriedNote(bs, `c${k}`, 0, 'L1');
  U.untriedWrite(big, bs);
  const kept = Object.keys(JSON.parse(big.s[key]).c);
  check('tld371 ที่เก็บเกินเพดานตัดแถวเก่า', kept.length === 4000 && kept[0] === 'c5' && kept.at(-1) === 'c4004', String(kept.length));

  // 5) สายไฟจริงใน app.mjs (ผูก DOM · import ตรงไม่ได้) → ตัดช่วงโค้ดมารันกับที่เก็บปลอม
  const app = readFileSync(new URL('../src/ui/app.mjs', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const from = app.indexOf('const untriedCard = ');
  const code = app.slice(from, app.indexOf('function veil(card, i) {'));
  check('tld371 ตัดโค้ด app.mjs ช่วงป้ายเจอ', from > 0 && code.includes('function untriedPick'));
  const mk = (life) => {
    const store = mem();
    const env = { localStorage: store, lifeKey: () => life.v, ...Object.fromEntries(Object.entries(U)) };
    const fn = new Function(...Object.keys(env), `${code}\nreturn { untriedFor, untriedPick };`);
    return { store, ...fn(...Object.values(env)) };
  };
  const life = { v: 'S:1' };
  const ui = mk(life);
  const ev = { kind: 'event', id: 'ev_a', choices: ['x', 'y', 'z'] };
  ui.untriedPick(ev, 1);
  life.v = 'S:2';
  check('tld371 app: ชีวิตถัดไปเจอการ์ดเดิม ป้ายตรงที่เก็บ', [...ui.untriedFor(ev)].join() === '0,2', [...ui.untriedFor(ev)].join());
  check('tld371 app: การ์ดที่ไม่ใช่ event / ไม่มี id / ตัวเลือกเดียว ไม่ขึ้นป้ายและไม่จด', (() => {
    for (const c of [{ kind: 'stage', id: 'ev_a', choices: ['x', 'y', 'z'] }, { kind: 'event', choices: ['x', 'y', 'z'] }, { kind: 'event', id: 'ev_a', choices: ['x'] }]) {
      ui.untriedPick(c, 0);
      if (ui.untriedFor(c).size) return false;
    }
    return JSON.parse(ui.store.s[key]).c.ev_a.p.join() === '1';
  })());
  // ใบ 468: ตัวแปร localStorage เองโยน error ตอนอ่าน (เบราว์เซอร์ปิดที่เก็บ) — ต้องจับก่อนถึงตัวอ่าน/เขียน
  const closed = Object.defineProperty({ lifeKey: () => 'S:1', ...U }, 'localStorage', { get() { throw new Error('off'); } });
  check('tld468 อ่านตัวแปร localStorage แล้วโยน error ⇒ ไม่พัง ไม่มีป้าย', (() => {
    try {
      const off = new Function('env', `with (env) {\n${code}\nreturn { untriedFor, untriedPick };\n}`)(closed);
      off.untriedPick(ev, 1);
      return off.untriedFor(ev).size === 0;
    } catch {
      return false;
    }
  })());
  const picked = app.slice(app.indexOf("const b = numbered(button(c, fx, () => {"), app.indexOf("if (card.kind === 'upgrade' && card.desc"));
  check('tld371 app: ปุ่มปกติจดตอนกด + ป้ายข้ามปุ่มที่ล็อก', picked.includes('untriedPick(card, i)') && picked.includes('!why && untried.has(i) ? UNTRIED_TEXT : null'));
  const loan = app.slice(app.indexOf('function loanButtons('), app.indexOf('b.firstChild.append', app.indexOf('function loanButtons(')));
  check('tld371 app: ปุ่มกู้จดตัวเลือกเดียวกัน', loan.includes('untriedPick(card, i);') && loan.includes('loanPick(i, o.kind)'));
  const bld = readFileSync(new URL('../build.mjs', import.meta.url), 'utf8');
  check('tld371 build.mjs ใส่ untried.mjs ก่อน app.mjs', bld.indexOf("'./src/ui/untried.mjs'") > 0 && bld.indexOf("'./src/ui/untried.mjs'") < bld.indexOf("'./src/ui/app.mjs'"));
  const tpl = readFileSync(new URL('../src/ui/template.html', import.meta.url), 'utf8');
  check('tld371 CSS ป้ายตามค่าเจ้าของเคาะ (ใต้ข้อความ 12px 600 #7A5C12 ไม่มีกรอบ)', /\.choice \.untried \{[^}]*display:block[^}]*calc\(12px[^}]*font-weight:600[^}]*color:#7A5C12/.test(tpl) && !/\.choice \.untried \{[^}]*border/.test(tpl));
} catch (e) {
  check('tld371 เทสป้ายไม่โยน error', false, String(e.message).slice(0, 120));
}
// ใบ 444 บรรทัดผลต่อใต้ใบเดิม: จอกับตัวนับด่าน 4 ตัดสินจาก mergedLines ตัวเดียว
try {
  const { mergedLines } = await import('../src/ui/merged.mjs');
  const res = (text, more) => ({ kind: 'result', age: 20, tag: 'good', text, ...more });
  const got = (head, queue = [], before = []) => mergedLines(head, queue, before, 20).map((c) => c.text).join();
  check('ใบ 444 บรรทัดผลของการกดรวมครบ', got(res('a'), [res('b')]) === 'a,b', got(res('a'), [res('b')]));
  check('ใบ 444 ตายกลางการ์ดผล ใบตายแยก', got(res('a'), [{ kind: 'death', age: 20 }, res('b')]) === 'a');
  check('ใบ 444 รอดตายกับคนอื่นจากไปออกใบแยก', got(res('s', { tag: 'survive' })) === '' && got(res('a'), [res('l', { tag: 'loss' })]) === 'a');
  check('ใบ 444 บรรทัดที่อยู่ในคิวก่อนกดออกใบของตัวเอง (หัวคิวเป็นสำเนา)', got(res('a'), [{ ...res('old') }], [res('old')]) === 'a');
  check('ใบ 444 ตัวเลือกไม่มีบรรทัดผล ข่าวปีถัดไปไม่รวมใต้ใบเก่า', got(res('next', { age: 21 }), [res('b', { age: 21 })]) === '');
  const pick = { choices: ['x', 'y'] };
  check('ใบ 444 การ์ดผลมีตัวเลือกออกใบของตัวเอง', got(res('p', pick)) === '' && got(res('a', { choices: [] }), [res('p', pick)]) === 'a');
  const app = readFileSync(new URL('../src/ui/app.mjs', import.meta.url), 'utf8');
  const sweep = readFileSync(new URL('../harness/sweep-worker.mjs', import.meta.url), 'utf8');
  check('ใบ 444 จอกับตัวนับส่งปีตอนกด ไม่ใช่อายุบนใบ', app.includes('const year = st.age;') && app.includes('mergedLines(next, st.queue, before, year)') && sweep.includes('year = h.age;') && sweep.includes('mergedLines(card, st.queue, before, year)'));
} catch (e) {
  check('ใบ 444 เทสรวมบรรทัดผลไม่โยน error', false, String(e.message).slice(0, 120));
}
// ใบ 411 แผงโหนดต้นไม้ต้องเปิดได้ทุกโหนด ทุกสถานะ (โหนด nolight ไม่มี light เคยโยน TypeError แผงไม่เปิด ทุ่มไม่ได้)
// แผงอยู่ใน src/ui/app.mjs (ผูก DOM · import ตรงไม่ได้) → ตัดช่วงโค้ดมารันกับ el ปลอมและชีวิตจริง
try {
  const E = await import('../src/engine/index.mjs');
  const V = await import('../src/ui/treeview.mjs');
  const app = readFileSync(new URL('../src/ui/app.mjs', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const code = app.slice(app.indexOf('const stageIdx = '), app.indexOf('function treeScreen(card) {'));
  check('ใบ 411 ตัดโค้ดแผงโหนดเจอ', code.includes('function tvNodeInfo(') && code.includes('function tvPanel('));
  const el = (tag, cls, text) => ({ tag, cls, textContent: text ?? '', kids: [], append(...k) { this.kids.push(...k); } });
  const st = newLife(1, loadContent());
  const names = [...new Set(code.match(/[A-Za-z_$][\w$]*/g))].filter((n) => n in E || n in V);
  // root = #app ระดับโมดูล · กดทุ่มเรียก tvBurnSync หาเมนู focus (ใบ 398) ไม่มี DOM ให้หาไม่เจอ
  const env = { ...Object.fromEntries(names.map((n) => [n, E[n] ?? V[n]])), el, st, saveWrite: () => {}, root: { querySelector: () => null } };
  const ui = new Function(...Object.keys(env), `${code}\nreturn { tvPanel, tvNodeInfo };`)(...Object.values(env));
  const defs = E.lifeTreeDefs(st);
  const ids = Object.keys(defs);
  const ageIn = (stage) => Array.from({ length: 100 }, (_, a) => a).find((a) => E.stageOf(a) === stage);
  const fresh = (done) => ({ cur: null, done, yrs: {}, cards: {}, hist: [] });
  const LIGHT = 'ปลดแล้วติดตัว: ';
  const want = {
    open: (id) => { st.tree = fresh(Object.fromEntries((defs[id].pre ?? []).map((p) => [p, 0]))); },
    act: (id) => { want.open(id); st.tree.cur = id; },
    done: (id) => { want.open(id); st.tree.done[id] = st.age; },
  };
  const bad = [];
  let lights = 0;
  const birth0 = st.birthYear;
  for (const id of ids) {
    st.age = ageIn(defs[id].stages[0]);
    // โหนดมี from_year: ตั้งปีเกิดให้ปีปัจจุบันถึง from_year พอดี · โหนดอื่นใช้ปีเกิดเดิมทุกรอบ
    st.birthYear = defs[id].from_year === undefined ? birth0 : defs[id].from_year - st.age;
    for (const [state, set] of Object.entries(want)) {
      try {
        set(id);
        const got = ui.tvNodeInfo(id).st;
        // เพิ่งเริ่มทุ่มแต่ไม่มีการ์ดให้ตอบก็ขึ้น wait ได้ ใช้แผงเดียวกัน
        if (got !== state && !(state === 'act' && got === 'wait')) { bad.push(`${id}/${state} ได้ ${got}`); continue; }
        const box = ui.tvPanel({}, id, () => {});
        if (box.kids[0]?.textContent !== defs[id].name) bad.push(`${id}/${state} ไม่มีชื่อ`);
        const row = box.kids.find((k) => k.textContent.startsWith(LIGHT));
        if (row && state === 'open') lights++;
        if (row && (!defs[id].light || row.textContent === LIGHT)) bad.push(`${id}/${state} บรรทัดติดตัวว่าง`);
        if (!row && defs[id].light && E.focusWords({ fx: defs[id].light }, E.STAT_LABELS)) bad.push(`${id}/${state} บรรทัดติดตัวหาย`);
        if (state !== 'open') continue;
        box.kids.find((k) => k.tag === 'button').onclick();
        if (st.tree.cur !== id) bad.push(`${id} กดทุ่มแล้วไม่ติด`);
      } catch (e) {
        bad.push(`${id}/${state} ${String(e.message).slice(0, 60)}`);
      }
    }
  }
  // ตัวควบคุม: โหนด from_year ในปีก่อน from_year ต้องล็อกด้วยคำของยุค ไม่ใช่เปิดหรือคำอื่น
  const dated = ids.filter((id) => defs[id].from_year !== undefined);
  const early = dated.filter((id) => {
    st.age = ageIn(defs[id].stages[0]);
    st.birthYear = defs[id].from_year - 1 - st.age;
    want.open(id);
    const i = ui.tvNodeInfo(id);
    return i.st !== 'lock' || i.word !== 'ยังไม่ถึงยุคที่ทุ่มได้';
  });
  st.birthYear = birth0;
  check('ใบ 411 โหนด from_year ก่อนถึงปีต้องล็อกด้วยคำของยุค', dated.length > 0 && early.length === 0, `from_year ${dated.length} โหนด · ไม่ตรง ${early.join(' ')}`);
  const dark = ids.filter((id) => defs[id].nolight);
  check('ใบ 411 มีโหนด nolight ให้วัด และโหนดอื่นยังบอกผลติดตัว', dark.length > 0 && lights > 0, `nolight ${dark.length} · มีบรรทัด ${lights} · ทั้งหมด ${ids.length}`);
  check('ใบ 411 แผงเปิดครบทุกโหนดทั้งทุ่มได้/กำลังทุ่ม/ปลดแล้ว และกดทุ่มติด', bad.length === 0, bad.slice(0, 4).join(' | '));
} catch (e) {
  check('ใบ 411 เทสแผงโหนดไม่โยน error', false, String(e.message).slice(0, 120));
}

// ใบ 413 วุฒิปัจจุบันในแผงตัวฉัน · standParts อยู่ใน src/ui/app.mjs (ผูก DOM · import ตรงไม่ได้) → ตัดฟังก์ชันจริงมารัน
try {
  const app = readFileSync(new URL('../src/ui/app.mjs', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const src = app.match(/\nfunction standParts\(card\) \{\n[\s\S]*?\n\}\n/)[0];
  const line = (st, { card = { kind: 'event', age: 30 } } = {}) => {
    const env = { st, classNow: () => 'ชนชั้นกลาง', jobText: () => 'ครู' };
    return new Function(...Object.keys(env), `${src}\nreturn standParts;`)(...Object.values(env))(card).join(' · ');
  };
  check('tld413 วุฒิต่อท้ายอาชีพ', line({ edu: 'อุดมศึกษา' }) === 'ฐานะชนชั้นกลาง · ครู · วุฒิอุดมศึกษา');
  check('tld413 ยังไม่มีวุฒิ ไม่ขึ้นอะไร', [null, undefined].every((edu) => line({ edu }) === 'ฐานะชนชั้นกลาง · ครู'));
  const st = { edu: 'มัธยม' };
  const before = line(st);
  st.edu = 'อาชีวะ';
  check('tld413 วุฒิขยับแล้วบรรทัดตาม', before.endsWith('วุฒิมัธยม') && line(st).endsWith('วุฒิอาชีวะ'));
  check('tld413 แผงตัวฉันใช้บรรทัดนี้', /\n  metaLine\(meta, standParts\(card\)\);\n/.test(app));
} catch (e) {
  check('tld413 เทสวุฒิไม่โยน error', false, String(e.message).slice(0, 120));
}
// ใบ 397: ธงจากหมุด 6 · 17 · 48 เปิดตัวเลือกเสริมบนการ์ดเดิม
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const ev = (id) => content.events.find((e) => e.id === id);
  const rows = [
    ['school_start', 'เรียนไปด้วย ช่วยงานที่บ้านไปด้วย', 'kid_helped_home', 'teen_part_time_01', 'help_at_home'],
    ['school_start', 'ตั้งใจเรียนเต็มที่', 'kid_studied_hard', 'bel_vow_exam', 'revise'],
    ['milestone_teen_crossroad', 'ฝากตัวฝึกวิชากับช่างในชุมชน', 'teen_apprentice', 'age_pass_on_62', 'teach_like_master'],
    ['milestone_teen_crossroad', 'หางานพิเศษเก็บเงินไว้เอง', 'teen_earner', 'young_loan_01', 'remember_wage'],
    ['milestone_fourth_cycle', 'ทำบุญวันเกิดเงียบ ๆ ที่วัด', 'gave_at_48', 'age_give_away_82', 'give_quietly'],
    ['milestone_fourth_cycle', 'ให้ทานเงียบ ๆ วันเกิด ไม่จัดงาน', 'gave_at_48', 'age_give_away_82', 'give_quietly'],
    ['milestone_fourth_cycle', 'เริ่มเรียนสิ่งที่อยากเรียนมานาน', 'learner_at_48', 'old_learn_new_01', 'keep_studying'],
    ['milestone_fourth_cycle', 'นั่งวางแผนเงินไว้ใช้ยามแก่', 'planned_old_age', 'mid_scam_01', 'kept_for_old'],
  ];
  const flags397 = [...new Set(rows.map((r) => r[2]))];
  const after = (pin, idx) => {
    const st = newLife(mixSeed(397, idx), content);
    st.age = pin.at_age;
    st.religion = pin.choices[idx].show_if?.religion?.[0] ?? 'พุทธ';
    st.pending = pin;
    choose(st, idx);
    return flags397.filter((f) => st.flags[f]).join();
  };
  for (const [pinId, text, flag, destId, cid] of rows) {
    const pin = ev(pinId), dest = ev(destId);
    const c = dest.choices.find((x) => x.id === cid);
    const got = after(pin, pin.choices.findIndex((x) => x.text === text));
    const st = newLife(mixSeed(397, 99), content);
    const bare = E.choiceHidden(st, c);
    st.flags = { ...st.flags, [flag]: true };
    check(`ใบ 397 ${flag}: หมุดตั้งธง · มีธงเห็น ${cid} · ไม่มีธงไม่เห็น`, got === flag && bare && !E.choiceHidden(st, c), `${got} bare=${bare}`);
  }
  const quiet = rows.map((r) => r[1]);
  const others = ['school_start', 'milestone_teen_crossroad', 'milestone_fourth_cycle'].flatMap((id) => ev(id).choices.map((c, i) => [ev(id), c, i])).filter(([, c]) => !quiet.includes(c.text) && !c.show_if?.tree); // ตัวเลือกโหนดต้นไม้ (395/396) ล็อกเมื่อยังไม่ปลด กดไม่ได้
  check('ใบ 397 ตัวควบคุม: ตัวเลือกหมุดข้ออื่นไม่ตั้งธง', others.length > 0 && others.every(([pin, , i]) => after(pin, i) === ''), String(others.length));
}
// ใบ 380 ยกวุฒิหลังทำงาน: effects.edu_up ยกทีละขั้น · ไม่เกินอุดมศึกษา · ไม่ลดวุฒิ · ตัวเลือกที่ไม่ผูกไม่ขยับ
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const ev = (id) => content.events.find((e) => e.id === id);
  const after = (id, choiceId, edu) => {
    const s = newLife(mixSeed(1, 3800), content);
    s.age = 21;
    s.edu = edu;
    s.pending = ev(id);
    const idx = s.pending.choices.findIndex((c) => c.id === choiceId);
    if (idx < 0) throw new Error(`ไม่มีตัวเลือก ${choiceId}`);
    E.choose(s, idx);
    return s.edu;
  };
  const LADDER = [null, 'ประถม', 'มัธยม', 'อาชีวะ', 'อุดมศึกษา'];
  const SW = ['young_scholarship_01', 'study_and_work'];
  check('ใบ 380 ยกทีละขั้น: ภาคค่ำ+ทำงานยกจากทุกวุฒิขึ้น 1 ขั้น', LADDER.slice(0, 4).every((e, i) => after(...SW, e) === LADDER[i + 1]));
  check('ใบ 380 เพดาน: อุดมศึกษาไม่ขยับ', after(...SW, 'อุดมศึกษา') === 'อุดมศึกษา');
  check('ใบ 380 ตัวเลือกที่ไม่ผูกไม่ขยับวุฒิ (take_job)', LADDER.every((e) => after('young_scholarship_01', 'take_job', e) === e));
  const ok = (id, cid) => ev(id).choices.find((c) => c.id === cid);
  const outcomesAll = (c) => c.outcomes.every((o) => o.effects?.edu_up === 1);
  check('ใบ 380 ทุนเรียน: ทุกผลของ take_scholarship ยก 1 ขั้น · จดหมายคำฝากเท่ากัน', outcomesAll(ok('young_scholarship_01', 'take_scholarship')) && ok('young_scholarship_01', 'heed_letter').effects.edu_up === 1);
  check('ใบ 380 ภาคค่ำจากซองคำฝาก night_class ยก 1 ขั้น', ok('heir_heed_study_01', 'night_class').effects.edu_up === 1 && after('heir_heed_study_01', 'night_class', 'มัธยม') === 'อาชีวะ');
  const withEdu = content.events.flatMap((e) => (e.choices ?? []).flatMap((c) => [c.effects, ...(c.outcomes ?? []).map((o) => o.effects)])).filter((x) => x?.edu_up !== undefined);
  check('ใบ 380 ค่า edu_up ในเนื้อหาเป็น 1 ทุกที่', withEdu.length >= 5 && withEdu.every((x) => x.edu_up === 1), String(withEdu.length));
  // ใบเรียนต่อกองสุ่ม career_study_01 (decisions 593)
  const cs = ev('career_study_01');
  const LOW = ['farmer', 'labor', 'factory', 'craft', 'service', 'clerk', 'technician'];
  const raises = cs.choices.filter((c) => c.effects?.edu_up === 1).map((c) => c.id).sort();
  check('ใบ 380 ใบเรียนต่อ: weight 3 · ≥4 ตัวเลือก · มีแค่ภาคค่ำกับสอบเทียบที่ยกวุฒิ', cs.weight === 3 && cs.choices.length >= 4 && raises.join() === 'equiv_exam,night_school', raises.join());
  check('ใบ 380 ใบเรียนต่อ: ออกเฉพาะอาชีพวุฒิ ≤ อาชีวะ (ยกแล้วเปิดอาชีพได้จริง)', JSON.stringify([...cs.when.occupation].sort()) === JSON.stringify([...LOW].sort()));
  check('ใบ 380 ใบเรียนต่อ: ภาคค่ำ/สอบเทียบยกจากทุกวุฒิ 1 ขั้น · ข้ามไม่ขยับ', ['night_school', 'equiv_exam'].every((cid) => LADDER.slice(0, 4).every((e, k) => after('career_study_01', cid, e) === LADDER[k + 1])) && LADDER.every((e) => after('career_study_01', 'skip', e) === e));
  check('ใบ 380 ใบเรียนต่อ: when.edu ตัดคนจบอุดมศึกษาออก (decisions 597)', JSON.stringify(cs.when.edu) === JSON.stringify(['ประถม', 'มัธยม', 'อาชีวะ']), JSON.stringify(cs.when.edu));
  let seen = 0, shown = 0, degreeInWindow = 0;
  // พื้น 8% ที่ 300 ชีวิต: อัตราจริงหลังชุดตัวเลือกผล 345/346 อยู่ราว 10–14% · 120 ชีวิตแกว่งพอให้หลุดเส้น 10% ทั้งที่ใบยังออกปกติ
  const NL = 300;
  for (let k = 0; k < NL; k++) {
    let hit = false, sawDegree = false;
    playLife(mixSeed(380, k), content, random, (card, s) => {
      if (card.id === 'career_study_01') { hit = true; if (s.edu === 'อุดมศึกษา') shown++; }
      // ต้องมีชีวิตที่ถึงอายุ 31–45 ด้วยอาชีพในกองและวุฒิอุดมศึกษา ไม่งั้นข้อห้ามด้านบนผ่านเพราะไม่เคยเจอเคส
      if (s.age >= 31 && s.age <= 45 && s.workFrom !== null && LOW.includes(s.occupation) && s.edu === 'อุดมศึกษา') sawDegree = true;
    });
    if (hit) seen++;
    if (sawDegree) degreeInWindow++;
  }
  check('ใบ 380 ใบเรียนต่อ: ไม่ออกให้คนวุฒิอุดมศึกษา (และเคสนี้เกิดจริงในตัวอย่าง)', shown === 0 && degreeInWindow > 0, `ออกให้จบอุดม ${shown} · ชีวิตเข้าเคส ${degreeInWindow}/${NL}`);
  check('ใบ 380 ใบเรียนต่อ: ออกจริงในชีวิตบอทสุ่ม ≥ 8%', seen / NL >= 0.08, `${seen}/${NL}`);
}
// เสี่ยงรายปีของโหนด (ใบ 82): เดินปีผ่าน lifeTreeYear ของจริง · chance 1/0 แทนการลุ้น seed
{
  const E = await import('../src/engine/index.mjs');
  const base = loadContent();
  const N = base.tree.nodes;
  const TEMPLE = ['o3', 'o4', 'm7'];
  const RISKY = ['mo3', ...TEMPLE];
  const own = (id, fx, kin, work) => { const k = N[id].risk; return k?.length === 1 && k[0].chance === 0.06 && JSON.stringify(k[0].fx) === JSON.stringify(fx) && k[0].kin === kin && k[0].work === work; };
  check('ใบ 82 ตัวเลขตามที่เคาะ: 6% งานหนักสุขภาพ -1 วัดความสัมพันธ์ -2', own('mo3', { health: -1 }, undefined, true) && TEMPLE.every((id) => own(id, { relations: -2 }, true)));
  check('ใบ 82 มีเสี่ยงเฉพาะ 4 โหนดที่เคาะ', Object.keys(N).filter((id) => N[id].risk).sort().join() === 'm7,mo3,o3,o4');
  // chance undefined = ถอดช่อง risk ออกทั้งต้น
  const arms = new Map();
  const withRisk = (chance) => {
    if (!arms.has(chance)) arms.set(chance, { ...base, tree: { ...base.tree, nodes: Object.fromEntries(Object.entries(N).map(([id, { risk, ...d }]) => [id, risk && chance !== undefined ? { ...d, risk: risk.map((k) => ({ ...k, chance })) } : d])) } });
    return arms.get(chance);
  };
  const texts = RISKY.map((id) => N[id].risk?.[0].text);
  const year = (id, chance, { seed = 82, prep = () => {}, catchUp = false } = {}) => {
    const st = newLife(seed, withRisk(chance));
    st.age = 40;
    st.due = [];
    st.workFrom = 20;
    st.health = st.relations = 50;
    st.tree = { cur: id, done: Object.fromEntries(['mo1', 'mo2', 'o1', 'o3', 'o4', 'r4'].filter((x) => x !== id).map((x) => [x, 40])), yrs: {}, cards: {}, hist: [] };
    if (id === 'm7') st.age = 50;
    prep(st);
    E.lifeTreeYear(st, catchUp);
    return { st, told: st.due.filter((x) => texts.includes(x.text)).length, moved: st.tree.hist.length };
  };
  const drop = (id, key, opt) => year(id, undefined, opt).st[key] - year(id, 1, opt).st[key];
  check('ใบ 82 งานหนักโดน = สุขภาพลด การ์ดผล 1 ใบ', year('mo3', 1).told === 1 && drop('mo3', 'health') > 0 && drop('mo3', 'relations') === 0, `${year('mo3', 1).told} · ${drop('mo3', 'health')}`);
  check('ใบ 82 วัดโดน = ความสัมพันธ์ลด การ์ดผล 1 ใบ ครบ 3 โหนด', TEMPLE.every((id) => year(id, 1).told === 1 && drop(id, 'relations') > 0 && drop(id, 'health') === 0), TEMPLE.map((id) => `${id} ${year(id, 1).told}/${drop(id, 'relations')}`).join(' '));
  check('ใบ 82 ทอยไม่โดน = เท่ากับไม่มีช่อง risk', RISKY.every((id) => { const a = year(id, 0).st, b = year(id, undefined).st; return a.health === b.health && a.relations === b.relations && a.due.length === b.due.length; }));
  const wait = (id) => year(id, 1, { prep: (st) => { st.tree.yrs[id] = N[id].years; } });
  check('ใบ 82 ปีรอการ์ดไม่ทอย ทั้งที่ปีนั้นยังนับว่าทุ่มอยู่', RISKY.every((id) => wait(id).told === 0 && wait(id).moved === 1));
  check('ใบ 82 ปีล้างโหนดไม่ทอย', year('mo3', 1, { prep: (st) => { st.tree.respec = st.age; } }).told === 0);
  const away = year('mo3', 1, { catchUp: true });
  check('ใบ 82 ปีที่ตัวอยู่ต่างโลกไม่ทอย แต่หลอดยังเดิน', away.told === 0 && away.moved === 1);
  const alone = { prep: (st) => { st.kin = []; st.parents = []; } };
  const lost = { prep: (st) => { for (const m of [...st.kin, ...st.parents]) m.alive = false; } };
  check('ใบ 82 วัด: ไม่มีครอบครัวหรือเสียไปหมด = ไม่ขึ้นการ์ด ความสัมพันธ์ไม่ลด', [alone, lost].every((o) => year('o3', 1, o).told === 0 && drop('o3', 'relations', o) === 0) && year('mo3', 1, alone).told === 1);
  const out = Object.keys(base.away.kinds).map((kind) => ({ kind, prep: (st) => { st.outside = { kind, from: 39 }; } }));
  check('ใบ 82 วัด: บวชเรียนหรืออยู่นอกบ้าน = ไม่ขึ้นการ์ด ความสัมพันธ์ไม่ลด แต่หลอดยังเดิน', out.some((o) => o.kind === 'monk') && out.every((o) => TEMPLE.every((id) => { const y = year(id, 1, o); return y.told === 0 && y.moved === 1 && drop(id, 'relations', o) === 0; })), out.map((o) => `${o.kind} ${TEMPLE.map((id) => year(id, 1, o).told).join('/')}`).join(' '));
  const work82 = Object.fromEntries(out.map((o) => [o.kind, year('mo3', 1, o).told]));
  check('ใบ 82 งานหนัก: บวชเรียนอยู่ไม่โดน ทำงานต่างแดนยังโดน', work82.monk === 0 && work82.abroad === 1, JSON.stringify(work82));
  const idle = [(st) => { st.workFrom = null; }, (st) => { st.workFrom = 45; }, (st) => { st.retiredAt = 39; }].map((prep) => ({ prep }));
  check('ใบ 82 งานหนัก: ยังไม่มีงาน ยังไม่เริ่มงาน หรือเลิกทำแล้ว = ไม่โดน แต่หลอดยังเดิน', idle.every((o) => { const y = year('mo3', 1, o); return y.told === 0 && y.moved === 1 && drop('mo3', 'health', o) === 0; }), idle.map((o) => year('mo3', 1, o).told).join(' '));
  check('ใบ 82 วัด: ไม่มีงานทำก็ยังโดน', TEMPLE.every((id) => year(id, 1, idle[0]).told === 1));
  const gone = year('mo3', 1, { prep: (st) => { st.tree.cur = 'zz_gone'; } });
  check('ใบ 82 เซฟเก่าที่ทุ่มโหนดซึ่งถูกถอดแล้ว: ปีเดินต่อได้ โหนดถูกล้าง', gone.st.tree.cur === null && gone.told === 0 && gone.moved === 0);
  const weak = { prep: (st) => { st.health = 3; } };
  const weakEnd = year('mo3', 1, weak).st.health;
  check('ใบ 82 สุขภาพไม่ถึง 0 จากผลนี้ (ผลเต็มแรงกว่าที่เหลือ)', drop('mo3', 'health') > 3 && weakEnd > 0 && year('mo3', 1, weak).told === 1, `${weakEnd}`);
  const N82 = 1500;
  let got = 0;
  for (let i = 0; i < N82; i++) got += year('mo3', 0.06, { seed: 1000 + i }).told;
  check('ใบ 82 โอกาสจริงใกล้ 6% ต่อปี', got / N82 > 0.04 && got / N82 < 0.08, `${got}/${N82}`);
  // m7 ต้องครบสองสาย (r และ o) บอทที่ทุ่มแขนงเดียวไม่ถึง จึงเดินเองด้วยการทุ่มและปิดปีของจริง
  const walk = (chance) => {
    const st = newLife(82, withRisk(chance));
    st.due = [];
    st.workFrom = 20;
    const told = () => st.due.filter((x) => x.text === N.m7.risk?.[0].text).length;
    for (const [id, age] of [['o1', 7], ['r1', 9], ['r2', 16], ['o3', 19], ['r3', 22], ['o4', 25], ['r4', 29], ['m7', 50]]) {
      st.age = age;
      E.treeInvestNode(st, id);
      if (id === 'm7') break;
      // การ์ดของโหนดนับว่าตอบครบแล้ว · โหนดมีการ์ดด่านปลดตอนตอบ
      // ปีจริงต่อโหนดขึ้นกับความเร็วตามวัยและฐานะ จึงเดินจนปลด
      for (let y = 0; y < 20 && st.tree.done[id] === undefined; y++, st.age++) {
        st.tree.cards[id] = N[id].cards;
        E.lifeTreeYear(st);
        if (st.tree.pend === id) { st.tree.done[id] = st.age; delete st.tree.pend; st.tree.cur = null; }
      }
      if (st.tree.done[id] === undefined) throw new Error(`เดินไม่ถึงปลด ${id}`);
      st.due = [];
    }
    st.relations = 50;
    E.lifeTreeYear(st);
    return { cur: st.tree.cur, yrs: st.tree.yrs.m7, told: told(), relations: st.relations };
  };
  const on = walk(1), off = walk(undefined);
  check('ใบ 82 m7: ทุ่มถึงได้จากสองสายจริง แล้วปีที่ทุ่มโดนเสี่ยง', on.cur === 'm7' && on.yrs > 0 && on.told === 1 && off.told === 0 && on.relations < off.relations, `${JSON.stringify(on)} · ไม่มีกติกา ${JSON.stringify(off)}`);
  check('ใบ 82 ไม่ดึงเลขสุ่มของโลก', year('mo3', 1).st.rng.next() === year('mo3', undefined).st.rng.next());
}
// หมดไฟ (ใบ 398): เดินปีผ่าน lifeTreeYear ของจริง · ต้นไม้ย่อ: long/other ยาวไม่มีการ์ด · short ปีเต็มแล้วรอการ์ด
{
  const E = await import('../src/engine/index.mjs');
  const base = loadContent();
  const B = base.tree.burnout;
  check('ใบ 398 ตัวเลขตามที่เคาะ: 10 ปี ตั้งแต่อายุ 18 ความสุข -3', B.years === 10 && B.from === 18 && B.happy === 3, JSON.stringify(B));
  const STG = ['เด็ก', 'วัยรุ่น', 'หนุ่มสาว', 'ทำงาน', 'กลางคน', 'ชรา'];
  const nd = (branch, over = {}) => ({ name: branch, branch, size: 's', stages: STG, pre: [], years: 60, cards: 0, cat: ['belief'], fx: {}, light: {}, roll: 0, ...over });
  const nodes = { long: nd('occ'), other: nd('rel'), short: nd('occ', { years: 3, cards: 1 }), gate: nd('occ', { years: 3, size: 'b', gate: { title: 'ด่าน', text: 'ด่าน', results: [{ text: 'ก', fx: {} }, { text: 'ข', fx: {} }] } }) };
  const withBurn = { ...base, tree: { ...base.tree, nodes, pace: null, start: undefined } };
  const noBurn = { ...withBurn, tree: { ...withBurn.tree, burnout: undefined } };
  // plan(st, i) สั่งก่อนปิดปีที่ i · คืนความสุขที่หายไปรายปี
  const walk = (from, years, plan, content = withBurn) => {
    const st = newLife(398, content);
    st.tree = undefined;
    st.age = from;
    const lost = [];
    for (let i = 0; i < years; i++) {
      plan(st, i);
      st.happiness = 50;
      E.lifeTreeYear(st);
      lost.push(50 - st.happiness);
      st.age += 1;
    }
    return { st, lost };
  };
  const go = (id) => (st) => { if (st.tree?.cur !== id) E.treeInvestNode(st, id); };
  const at = (id, from, n = 1) => (st, i) => go(i >= from && i < from + n ? id : 'long')(st);
  const rest = (from, n = 1) => (st, i) => (i >= from && i < from + n ? E.lifeTreeRest(st) : go('long')(st));
  const hits = (r) => r.lost.map((x, i) => (x ? i : -1)).filter((i) => i >= 0).join();

  const nine = walk(30, 9, go('long')), ten = walk(30, 12, go('long'));
  check('ใบ 398 ทุ่ม 9 ปี = ไม่หมดไฟ', hits(nine) === '' && nine.st.tree.burn.n === 9 && E.lifeTreeBurnt(nine.st) === null, hits(nine));
  check('ใบ 398 ครบปีที่ 10 = หมดไฟ ลดปีละ 3 ต่อเนื่อง บอกแขนงได้', ten.lost.slice(9).join() === '3,3,3' && hits(ten) === '9,10,11' && E.lifeTreeBurnt(ten.st) === 'occ', ten.lost.join());
  const kid = walk(8, 20, go('long'));
  check('ใบ 398 ปีก่อน 18 ไม่นับ: เริ่มอายุ 8 หมดไฟตอนอายุ 27', kid.lost.findIndex((x) => x) + 8 === 27, hits(kid));
  const sw = walk(30, 24, at('other', 12));
  check('ใบ 398 สลับแขนง 1 ปีหลังหมดไฟ = หายปีนั้น แล้วนับใหม่อีก 10 ปี', hits(sw) === '9,10,11,22,23', hits(sw));
  const rs = walk(30, 24, rest(12));
  check('ใบ 398 พักไม่ทุ่ม 1 ปี = หายเหมือนสลับ', hits(rs) === '9,10,11,22,23', hits(rs));
  check('ใบ 398 พัก 1 ปี แขนงเดิมยังไม่ขึ้นสนิม', (() => {
    const h = { tree: { cur: null, done: { long: 40 }, yrs: {}, cards: {}, hist: [] } };
    return !E.treeRusty(h, 'long', 41, base.tree.rust) && E.treeRusty(h, 'long', 40 + base.tree.rust.years, base.tree.rust);
  })());
  // รอการ์ด: long 8 ปี → short 3 ปี (นับได้ 3 รวมเกิน 10) เทียบกับช่วงรอที่ต้องไม่เพิ่มและไม่ล้าง
  const wait = walk(30, 14, (st, i) => go(i < 6 ? 'long' : i < 12 ? 'short' : 'long')(st));
  check('ใบ 398 ปีรอการ์ดหยุดนับ ไม่ตัดตอน: 6+3 ปี รอ 3 ปี แล้วปีถัดไปเป็นปีที่ 10', hits(wait) === '12,13', `${hits(wait)} · n ${wait.st.tree.burn?.n}`);
  const away = { tree: { cur: 'short', done: {}, yrs: { short: 3 }, cards: {}, hist: [], burn: { b: 'rel', n: 9 } } };
  check('ใบ 398 รอการ์ดของแขนงอื่น = ออกจากแขนงเดิมแล้ว ตัวนับเดิมหาย', E.treeBurnYear(away, nodes, 'ทำงาน', 40, B) === false && !away.tree.burn, JSON.stringify(away.tree.burn));
  const respec = walk(30, 13, (st, i) => { go('long')(st); if (i === 5) st.tree.respec = st.age; });
  check('ใบ 398 ปีล้างโหนดหยุดนับ ไม่ตัดตอน', hits(respec) === '10,11,12', hits(respec));
  const off = walk(30, 15, go('long'), noBurn);
  check('ใบ 398 ตัวควบคุม: ไม่มี burnout ใน content = ไม่ลด ไม่มีช่อง state ใหม่', hits(off) === '' && !('burn' in off.st.tree) && !('rest' in off.st.tree), JSON.stringify(Object.keys(off.st.tree)));
  // พักตอนการ์ดด่านค้าง: ตอบแล้วปลด แต่ต้องไม่เลื่อนกลับไปทุ่มเอง · ทุ่มใหม่ = เลิกพัก
  const answer = (resting) => {
    const { st } = walk(30, 3, go('gate'));
    if (st.tree.pend !== 'gate') return 'ไม่ถึงด่าน';
    if (resting) E.lifeTreeRest(st);
    E.treeGateDone(st, nodes, 'ทำงาน', 'gate', 0, st.age);
    return `${st.tree.done.gate !== undefined}|${st.tree.cur}`;
  };
  check('ใบ 398 พักอยู่แล้วตอบการ์ดด่าน = ปลดโหนด แต่ยังพัก', answer(true) === 'true|null' && answer(false) === 'true|long', `${answer(true)} · ${answer(false)}`);
  check('ใบ 398 ทุ่มใหม่ = เลิกพัก', (() => { const { st } = walk(30, 1, go('long')); E.lifeTreeRest(st); const on = st.tree.rest; E.treeInvestNode(st, 'other'); return on === true && !('rest' in st.tree) && st.tree.cur === 'other'; })());
}

// ---------- ใบ 132: เนื้อหาเกณฑ์ทหาร ----------
{
  const content = loadContent();
  const ev = (id) => content.events.find((e) => e.id === id);
  const lot = ev('sex_lottery_01');
  const ch = (id) => lot.choices.find((c) => c.id === id);
  const sched = (c) => JSON.stringify([c.schedules, ...(c.outcomes ?? []).map((o) => o.schedules)].flat().filter(Boolean));
  check('ใบ 132 การ์ดจับเป็นหลักไมล์อายุ 21 ไม่สุ่ม', lot.at_age === 21 && lot.weight === undefined);
  check('ใบ 132 ใบแดง/สมัครเอง/ส่งคนบ้านกลับ นัดการ์ดปลดประจำการ', sched(ch('draw')).includes('"after_years":[2,2]') && sched(ch('volunteer')).includes('"after_years":[1,1]') && sched(ch('send_family_home')).includes('draft_discharge_01'));
  check('ใบ 132 ตัวเลือกหลบหนีตั้งธง draft_evaded ต่อท้ายลิสต์', ch('evade')?.sets_flags?.[0] === 'draft_evaded' && lot.choices.at(-1).id === 'evade');
  check('ใบ 132 รด. ตั้งธง rotc_done · การ์ดจับข้ามคนที่มีธง', ev('draft_rotc_01').choices.some((c) => c.sets_flags?.includes('rotc_done')) && lot.when.flags.not.includes('rotc_done'));
  check('ใบ 132 การ์ดปลดประจำการออกทางนัดอย่างเดียว', ev('draft_discharge_01') && ev('draft_discharge_01').at_age === undefined && ev('draft_discharge_01').weight === undefined);
  const play = (mode) => {
    const seen = { lot: 0, rotc: 0, disch: 0, flag: 0 };
    for (let seed = 1; seed <= 40; seed++) {
      const pick = (card, rng) => {
        const ids = (ev(card.id)?.choices ?? []).map((c) => c.id);
        const want = card.id === 'draft_rotc_01' ? (mode === 'rotc' ? 'join' : 'skip_saturday') : card.id === 'sex_lottery_01' ? (mode === 'evade' ? 'evade' : 'draw') : null;
        return want && ids.includes(want) ? ids.indexOf(want) : random(card, rng);
      };
      const { state } = playLife(seed, content, pick, (card) => { if (card.id === 'sex_lottery_01') seen.lot++; if (card.id === 'draft_rotc_01') seen.rotc++; if (card.id === 'draft_discharge_01') seen.disch++; });
      if (state.flags.draft_evaded) seen.flag++;
    }
    return seen;
  };
  const evadeRun = play('evade'), rotcRun = play('rotc');
  check('ใบ 132 หลบหนี: ทุกคนที่เจอการ์ดจับติดธง ไม่มีการ์ดปลด', evadeRun.lot > 0 && evadeRun.flag === evadeRun.lot && evadeRun.disch === 0, JSON.stringify(evadeRun));
  check('ใบ 132 รด. ครบ: ไม่เจอการ์ดจับเลย', rotcRun.rotc > 0 && rotcRun.lot < evadeRun.lot, JSON.stringify(rotcRun));
}
// ---------- ใบ 405: ถูกจับทุจริตแล้วพ้นตำแหน่งทันที ----------
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const holder = (rank = 1) => {
    const st = newLife(mixSeed(405, 1), content);
    st.age = 40;
    if (rank >= 0) E.setOffice(st, rank);
    st.age = 42;
    return st;
  };
  const cheat = (x = {}) => ({ id: 't405', category: 'society', type: 'A', text: 'x', choices: [{ text: 'โกง', effects: {}, sets_flags: ['caught_fraud'], ...x }] });
  const lines = (st) => st.queue.filter((c) => c.kind === 'result' && c.text.includes('ต้องพ้นตำแหน่ง'));
  const officeCards = (st) => [...st.due, ...st.queue].filter((c) => E.isOfficeCard(c.ev)).length;
  const waiting = (st, ...evs) => evs.map((ev) => ({ kind: 'eraEvent', ev, age: st.age }));
  const other = { kind: 'eraEvent', ev: { id: 'recruit_gov' }, age: 42 };
  const answer = (st, ev) => { st.pending = ev; E.choose(st, 0); return st; };

  const a = holder();
  const name = E.officeName(a);
  answer(a, cheat({ result: 'ผลของการ์ด' }));
  check('ใบ 405 มีตำแหน่งแล้วติดธง = พ้น + บอก 1 บรรทัด ต่อหลังการ์ดผล', a.office === null && lines(a).length === 1 && lines(a)[0].text.includes(`พ้นตำแหน่ง${name}ทันที`) && lines(a)[0].tag === 'retire' && a.queue[0].text === 'ผลของการ์ด' && a.queue[1] === lines(a)[0], a.queue.map((c) => c.text).join(' | '));
  const plain = answer(holder(), cheat());
  const rolled = answer(holder(), cheat({ sets_flags: undefined, outcomes: [{ weight: 1, text: 'โดนจับ', effects: {}, sets_flags: ['caught_fraud'] }] }));
  check('ใบ 405 ตัวเลือกไม่มีข้อความผล และธงจากผลสุ่ม ก็พ้น + 1 บรรทัด', [plain, rolled].every((st) => st.office === null && lines(st).length === 1));
  const onResult = holder();
  onResult.pending = { res: { key: 'good' }, choices: cheat().choices };
  E.choose(onResult, 0);
  check('ใบ 405 ตัวเลือกบนการ์ดผล ติดธง = พ้น + 1 บรรทัด', onResult.office === null && lines(onResult).length === 1);
  const none = answer(holder(-1), cheat());
  check('ใบ 405 ไม่มีตำแหน่งติดธง = ไม่มีบรรทัดพ้นตำแหน่ง', none.flags.caught_fraud === true && !none.office && lines(none).length === 0);

  for (const rank of [1, -1]) {
    const st = holder(rank);
    const evs = [E.officeCard(st), ...(rank >= 0 ? [E.budgetCard(st)] : [])];
    st.due = [...waiting(st, ...evs), other];
    st.queue = [...waiting(st, ...evs), other];
    answer(st, cheat());
    check(`ใบ 405 การ์ดเลือกตั้ง/งบที่รออยู่ถูกทิ้ง ใบอื่นอยู่ครบ (${rank < 0 ? 'ไม่มี' : 'มี'}ตำแหน่ง)`, officeCards(st) === 0 && st.due.includes(other) && st.queue.includes(other) && st.office === null, String(officeCards(st)));
  }

  // ใบแดง/งบโดนจับถอดตำแหน่งเองในผลเดียวกับธง
  // ขั้นที่การ์ดมีผลถูกจับต่างกัน: ซื้อเสียงมีขั้นถัดไป · โกงงบแบบสุ่มเหลือแค่ขั้นบนสุด
  for (const [label, make, rank] of [['ใบแดง', E.officeCard, 1], ['งบโดนจับ', E.budgetCard, 4]]) {
    const st = holder(rank);
    const c = make(st).choices[1];
    const bad = c.outcomes.find((o) => o.sets_flags?.includes('caught_fraud'));
    answer(st, { id: 't405', category: 'society', type: 'A', text: 'x', choices: [{ ...c, requires: undefined, outcomes: [bad] }] });
    check(`ใบ 405 ${label} พ้นตำแหน่งแล้วไม่ขึ้นบรรทัดซ้ำ`, st.flags.caught_fraud === true && st.office === null && lines(st).length === 0);
  }

  const old = (rank, ev) => {
    const st = holder(rank);
    st.flags.caught_fraud = true;
    st.pending = ev(st);
    return { st, card: { choices: st.pending.choices } };
  };
  const o = old(1, E.officeCard);
  o.st.due = waiting(o.st, E.budgetCard(o.st));
  const stale = repairLife(o.st, o.card);
  check('ใบ 405 เซฟเก่ามีธงกับตำแหน่ง: โหลดแล้วพ้น + 1 บรรทัด การ์ดเลือกตั้งบนจอ/ที่รอใช้ไม่ได้', stale === true && o.st.office === null && o.st.pending === null && lines(o.st).length === 1 && o.st.queue[0] === lines(o.st)[0] && officeCards(o.st) === 0);
  repairLife(o.st, null);
  check('ใบ 405 โหลดซ้ำไม่ขึ้นบรรทัดอีก', lines(o.st).length === 1);
  const free = old(-1, () => E.officeCard(holder(-1)));
  check('ใบ 405 เซฟเก่าไม่มีตำแหน่ง: การ์ดชวนบนจอถูกทิ้ง ไม่มีบรรทัด', repairLife(free.st, free.card) === true && free.st.pending === null && lines(free.st).length === 0);
  const keepCard = old(1, () => cheat());
  check('ใบ 405 เซฟเก่าค้างการ์ดอื่น: การ์ดอยู่ต่อ พ้นตำแหน่ง', repairLife(keepCard.st, keepCard.card) === false && keepCard.st.pending?.id === 't405' && keepCard.st.office === null);
  const clean = holder();
  clean.pending = E.officeCard(clean);
  check('ใบ 405 ตัวควบคุม: เซฟไม่มีธง ตำแหน่งและการ์ดเลือกตั้งอยู่ครบ', repairLife(clean, { choices: clean.pending.choices }) === false && clean.office?.rank === 1 && !!clean.pending && lines(clean).length === 0);
  const gone = holder();
  gone.flags.caught_fraud = true;
  gone.dead = true;
  repairLife(gone, null);
  check('ใบ 405 เซฟชีวิตที่จบแล้ว: ตำแหน่งตอนตายคงเดิม', gone.office?.rank === 1 && lines(gone).length === 0);
}
// ใบ tld402 ป้ายผลหาไอคอนจากชื่อบนจอ — เปลี่ยนชื่อค่าแล้วลืมคีย์ จอจะแสดงเป็นคำแทนไอคอนโดยไม่มี error
{
  const E = await import('../src/engine/index.mjs');
  const { fxIconRow, ISEKAI_HP } = await import('../src/ui/labels.mjs');
  const WORD_ONLY = ['บารมี'];
  const names = [...Object.values(E.STAT_LABELS), ...Object.values(E.ISEKAI_FX), ISEKAI_HP, 'รายได้'];
  const bare = [...new Set(names)].filter((n) => !WORD_ONLY.includes(n) && !fxIconRow([n]));
  check('ใบ tld402 ชื่อค่าบนจอทั้งชาติไทยและต่างโลกมีไอคอนครบ', bare.length === 0, bare.join(' '));
}

// tld 33 ข้อเสนองานที่อื่น (decisions 712): สายบำนาญขั้น 1..ก่อนบนสุด · รับแล้วรายได้ไม่ตก · ปฏิเสธเลื่อนเร็วขึ้น · ครั้งเดียว/ชีวิต · เซฟค้างการ์ดโหลดได้
{
  const content = loadContent();
  const R33 = await import('../src/engine/rank.mjs');
  const L33 = await import('../src/engine/life.mjs');
  const lifeAt33 = (id, rank, seed = 1, age = 40) => {
    const x = Object.assign(newLife(seed, content), { age, workFrom: 22, occupation: content.era.careers.ladders[id].steps[rank].occ, ladder: { id, rank, since: age - 3, prog: 0, from: 22 } });
    x.occupationName = content.era.finance.occupations.find((o) => o.id === x.occupation).name;
    return x;
  };
  const dips33 = [], seen33 = [];
  for (const id of ['gov', 'army', 'police']) {
    const top = content.era.careers.ladders[id].steps.length - 1;
    for (let r = 1; r < top; r++) for (const seed of [1, 2, 3, 4, 5]) {
      const base = lifeAt33(id, r, seed), before = monthlyIncome(base), card = R33.offerCard(base);
      for (const [i, o] of card.choices[0].outcomes.entries()) {
        const x = lifeAt33(id, r, seed);
        L33.applyEffects(x, o.effects);
        const after = monthlyIncome(x);
        if (seed === 1) seen33.push(`${id}${r}/${i}->${x.ladder.rank}:${Math.round(after / before * 100) / 100}`);
        if (after < before || x.ladder.id !== 'private' || x.ladder.from !== undefined) dips33.push(`${id}${r}/${i} seed${seed} ${Math.round(before)}->${Math.round(after)}`);
      }
    }
  }
  check('tld33 รับข้อเสนอทุกขั้น x สองผล: รายได้จริงหลังย้ายไม่ต่ำกว่าก่อน · เข้าสายเอกชนไม่มีอายุราชการ', dips33.length === 0 && seen33.length > 0, dips33.join(' | ') || seen33.join(' '));
  const pen33 = lifeAt33('gov', 2);
  L33.applyEffects(pen33, R33.offerCard(pen33).choices[0].outcomes[1].effects);
  check('tld33 รับแล้วบำนาญหายหมด', !R33.ladderOf(pen33).pension, JSON.stringify(pen33.ladder));

  // ปฏิเสธ: ปีถึงคิวเลื่อนขั้นสั้นลง OFFER.loyal ปี เทียบตัวควบคุม
  const yrs33 = (reject) => {
    const x = lifeAt33('gov', 1);
    if (reject) L33.applyEffects(x, R33.offerCard(x).choices[1].outcomes[0].effects);
    let n = 0;
    while (!R33.promoDue(x) && n < 40) { R33.ageRank(x, 1); n++; }
    return n;
  };
  check('tld33 ปฏิเสธแล้วถึงคิวเลื่อนขั้นเร็วขึ้นตาม OFFER.loyal เทียบตัวควบคุม', yrs33(false) - yrs33(true) === R33.OFFER.loyal, `ควบคุม ${yrs33(false)} ปฏิเสธ ${yrs33(true)}`);

  // การ์ดที่เข้าคิวไว้แต่ผู้เล่นออกจากสายก่อนถึงตา: ข้ามไม่ขึ้นจอ · ผลปุ่มไม่พังเมื่อไม่มีสาย
  {
    const q = lifeAt33('gov', 2);
    q.queue = [{ kind: 'eraEvent', ev: R33.offerCard(q), age: q.age }];
    q.ladder = null;
    q.occupation = 'labor';
    q.occupationName = content.era.finance.occupations.find((o) => o.id === 'labor').name;
    const shown = nextCard(q);
    const n = lifeAt33('gov', 2);
    n.ladder = null;
    let threw = null;
    try { for (const o of R33.offerCard(lifeAt33('gov', 2)).choices[0].outcomes) L33.applyEffects(n, { ladder_prog: 1 }); } catch (e) { threw = e.message; }
    const still = lifeAt33('gov', 2);
    still.queue = [{ kind: 'eraEvent', ev: R33.offerCard(still), age: still.age }];
    check('tld33 ใบค้างคิวของคนที่ออกจากสายแล้วถูกข้าม · ใบของคนยังอยู่ในสายขึ้นจอ · ladder_prog ไม่พังเมื่อไม่มีสาย', shown.id !== 'job_offer' && nextCard(still).id === 'job_offer' && !threw, `ข้าม→${shown.id ?? shown.kind} ${threw ?? ''}`);
  }

  // ออกได้ไม่เกิน 1 ครั้งต่อชีวิต · ขั้น 0 ไม่ทอย ไม่เกิดช่อง offerRng/offered
  let hits33 = 0, multi33 = 0, leaked33 = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const x = lifeAt33('gov', 2, seed, 28);
    let h = 0;
    for (; x.age <= 54; x.age++) if (R33.offerDue(x)) h++;
    if (h > 1) multi33++;
    hits33 += h;
    const y = lifeAt33('gov', 0, seed, 40);
    R33.offerDue(y);
    if (y.offerRng !== undefined || y.offered !== undefined) leaked33++;
  }
  check('tld33 ออกไม่เกิน 1 ครั้งต่อชีวิต · ขั้น 0 ไม่ทอย ไม่สร้างช่อง', multi33 === 0 && leaked33 === 0 && hits33 > 0, `ซ้ำ ${multi33} ช่องรั่ว ${leaked33} ออก ${hits33}/200`);

  // เซฟที่ค้างการ์ดนี้โหลดเล่นต่อได้
  const sv33 = lifeAt33('police', 2);
  sv33.offered = true;
  sv33.pending = R33.offerCard(sv33);
  const back33 = restore(snapshot({ st: sv33 }, content), content).st;
  choose(back33, 0);
  check('tld33 เซฟค้างการ์ดข้อเสนอโหลดแล้วเลือกต่อได้', back33.ladder?.id === 'private' && back33.offered === true && !back33.pending, JSON.stringify(back33.ladder));

  // สัดส่วนชีวิตที่เจอใบนี้ (n เล็ก · ประมาณ ~26% ของสายยศ จึงเทียบกับทุกชีวิตเพดาน 20%)
  // ตัวหาร = ชีวิตที่เคยอยู่สายบำนาญขั้น 1 ขึ้นไป (เป้า ~1 ใน 4)
  let met33 = 0, pool33 = 0;
  const N33 = 120;
  for (let seed = 1; seed <= N33; seed++) {
    let met = false, pool = false;
    const st = newLife(seed, content);
    playLife(seed, content, random, (card) => {
      if (card.id === 'job_offer') met = true;
      if (R33.ladderOf(st)?.pension && st.ladder.rank >= 1) pool = true;
    }, st);
    if (pool) pool33++;
    if (met) met33++;
  }
  check('tld33 สัดส่วนคนสายบำนาญขั้น 1+ ที่เจอข้อเสนอ (n เล็ก) มีและอยู่ 10–45%', met33 > 0 && pool33 >= 5 && met33 / pool33 >= 0.1 && met33 / pool33 <= 0.45, `${met33}/${pool33} (ทุกชีวิต ${N33})`);
}

// ใบ 406: การ์ดตามมาหลังใบผ่านงานปลอม — นัดจากผลเลิกจ้างของ pay_damage ผลเดียว · อยู่นอกบ้านต้องเลื่อนจนกลับ ไม่ออกผิดที่และไม่หาย
{
  const content = loadContent();
  const ASK = 'risky_cert_asked_01';
  const caught = content.events.find((e) => e.id === 'risky_cert_caught_01');
  const asked = content.events.find((e) => e.id === ASK);
  const life = (seed) => {
    const st = newLife(seed, content);
    Object.assign(st, { age: 26, birthYear: 2534, workFrom: 18, occupation: 'clerk' });
    return st;
  };
  // บังคับผลทีละอัน: การ์ดสำเนาเหลือผลเดียว จึงไม่ต้องล่าหา seed
  const play = (seed, ci, oi) => {
    const c = caught.choices[ci];
    const only = c.outcomes ? { ...c, outcomes: [c.outcomes[oi]] } : c;
    const st = life(seed);
    st.pending = { ...caught, choices: caught.choices.map((x, i) => (i === ci ? only : x)) };
    choose(st, ci);
    return st.scheduled.filter((x) => x.event === ASK);
  };
  const paths = caught.choices.flatMap((c, ci) => (c.outcomes ?? [null]).map((o, oi) => ({ ci, oi, fired: c.id === 'pay_damage' && !o?.ok })));
  const wrong = paths.filter((p) => play(4061, p.ci, p.oi).length !== (p.fired ? 1 : 0)).map((p) => `${caught.choices[p.ci].id}#${p.oi}`);
  check('ใบ 406 นัดจากผลยังเลิกจ้างผลเดียว · ผลอื่นทุกทางไม่นัด', paths.filter((p) => p.fired).length === 1 && wrong.length === 0, wrong.join(' '));
  const hit = paths.find((p) => p.fired);
  const waits = new Set(Array.from({ length: 40 }, (_, k) => play(mixSeed(4062, k), hit.ci, hit.oi)[0]?.age - 26));
  check('ใบ 406 เว้น 1–2 ปี ออกครบทั้งสองค่า', [...waits].sort().join() === '1,2', [...waits].join());

// ใบ tld374 การ์ดของโรคที่นัด (decisions 944-946): แกนส่งเอง ปีละใบ เฉพาะโรคที่ตรง
{
  const content = loadContent();
  const care = content.events.filter((e) => e.ill_care);
  const CAUSES = ['heart', 'stroke', 'cancer', 'diabetes_kidney', 'liver', 'chronic_resp'];
  // วัดจากเงื่อนไขของใบตรง ๆ: ถอด when.illness ออกจากใบไหน ใบนั้นผ่านทุกโรคแล้วข้อนี้ตก
  const wrong = [];
  for (const e of care) for (const cause of CAUSES) for (const left of [0, 1, 2]) {
    const ok = whenOk({ terminal: { told: true, cause, age: 70 + left }, age: 70 }, e.when);
    if (ok !== (e.id.includes(`_${cause}_`) && (e.id.startsWith('ill_bye_') ? left === 0 : left > 0))) wrong.push(`${e.id} ${cause} ${left}`);
  }
  check('tld374 การ์ดโรคผ่านเฉพาะโรคและช่วงปีของตัวเอง', care.length === 12 && !wrong.length, `${care.length} ใบ ${wrong.slice(0, 3).join(' | ')}`);
  const diag = ['midh_diabetes_01', 'midh_cancer_early_01', 'midh_heart_01', 'midh_liver_01', 'midh_heart_checkup_01', 'oldh_stroke_01', 'oldh_cancer_01', 'oldh_kidney_01', 'oldh_copd_01', 'oldh_liver_01'];
  const open = diag.filter((id) => whenOk({ terminal: { told: true, cause: 'heart', age: 71 }, age: 70, flags: { smoker: true, heavy_drinker: true } }, content.events.find((e) => e.id === id).when));
  check('tld374 การ์ดตรวจเจอโรคใบเดิมไม่ออกหลังแจ้งโรค', !open.length, open.join(' '));
  let sick = 0, seen = 0, bad = 0, twice = 0;
  for (let i = 0; i < 120; i++) {
    let ill = null;
    const years = [];
    playLife(mixSeed(0x374, i), content, BOTS['สายครอบครัว'], (card, s) => {
      if (card.illness) ill = card.illness;
      if (card.kind !== 'event' || !String(card.id).startsWith('ill_')) return;
      years.push(s.age);
      if (!ill || !card.id.includes(`_${ill.cause}_`)) bad += 1;
    });
    if (!ill) continue;
    sick += 1;
    if (years.length) seen += 1;
    if (new Set(years).size !== years.length) twice += 1;
  }
  check('tld374 คนที่แจ้งโรคแล้วเจอการ์ดของโรคนั้น ปีละไม่เกินใบ', sick > 20 && seen > sick * 0.8 && !bad && !twice, `เจอ ${seen}/${sick} ผิดโรค ${bad} ซ้ำปี ${twice}`);
}

  // เดินผ่านทางออกการ์ดจริง · ตรึงอาชีพและธงกิจการไว้ ไม่ให้การ์ดอื่นระหว่างทางทำ when ตกจนวัดอย่างอื่นแทน
  const walk = (seed, kind) => {
    const st = life(seed);
    st.scheduled.push({ event: ASK, age: 27 });
    const bot = makeRng(seed);
    for (let g = 0; g < 200; g++) {
      Object.assign(st, { occupation: 'clerk', ladder: null });
      delete st.flags.own_business;
      if (kind && st.age < 30) st.outside = { kind, from: 26 };
      else delete st.outside;
      const card = nextCard(st);
      if (card.kind === 'death') return 'dead';
      if (card.id === ASK) return { age: st.age, away: st.outside?.kind ?? null };
      if (card.choices?.length) choose(st, random(card, bot));
    }
    return null;
  };
  const seeds = Array.from({ length: 24 }, (_, k) => mixSeed(4063, k));
  // ตายก่อนถึงปีนัดไม่ใช่เรื่องของนัด จึงตัดออก · เหลือน้อยเกินไปถือว่าไม่ได้วัด
  const alive = (list) => list.filter((r) => r !== 'dead');
  const say = (list) => list.map((r) => (r ? `${r.age}${r.away ? `@${r.away}` : ''}` : '-')).join();
  const home = alive(seeds.map((s) => walk(s)));
  check('ใบ 406 อยู่บ้าน: การ์ดนัดออกตรงปีที่นัด', home.length >= 12 && home.every((r) => r?.age === 27), say(home));
  for (const kind of ['abroad', 'monk']) {
    const got = alive(seeds.map((s) => walk(s, kind)));
    check(`ใบ 406 ${kind}: ไม่ออกตอนอยู่นอกบ้าน กลับแล้วออกปีนั้น`, got.length >= 12 && got.every((r) => r?.age === 30 && r.away === null), say(got));
  }
  // walk ข้างบนตรึงอาชีพ สาย และธงกิจการ จึงจับตัวกั้นใน when ไม่ได้ ต้องยิงตรง
  const open = (patch) => { const st = Object.assign(life(4064), { age: 27, ladder: null }, patch); return whenOk(st, asked.when); };
  const shut = { owner: { flags: { own_business: true } }, gov: { ladder: { id: 'gov' } }, farmer: { occupation: 'farmer' } };
  const leaked = Object.keys(shut).filter((k) => open(shut[k]));
  check('ใบ 406 ลูกจ้างได้ใบ · มีกิจการเอง รับราชการ หรืออาชีพนอกรายการไม่ได้', open({}) && leaked.length === 0, leaked.join(' '));
  check('ใบ 406 ทุกทางเลือกของการ์ดตามมาไม่ล็อกและไม่ตั้งธง', asked.choices.length === 4 && asked.choices.every((c) => !c.requires && !c.sets_flags && !(c.outcomes ?? []).some((o) => o.sets_flags)));
}
// ใบ 423: ล้างโหนดตอนการ์ดเปิดอยู่ — ปุ่มที่โหนดนั้นปลดไว้ต้องหายจากการ์ดใบเดิม ไม่ใช่ยังโชว์แล้ว choose throw
{
  const E = await import('../src/engine/index.mjs');
  const base = loadContent();
  const N = [{ cat: 'neutral' }];
  const ev = { id: 'relock423', type: 'A', category: 'society', stage: 'ทำงาน', years: [2000, 2800], title: 'ทดสอบ', text: 'ข้อความ', choices: [
    { text: 'เปิดเสมอ', merit: N }, { text: 'แพง', merit: N, requires: { money: { unit: 'income_x', amount: 999 } } },
    { text: 'ใช้โหนด', merit: N, show_if: { tree: ['o2'] } }, { text: 'อีกโหนด', merit: N, show_if: { tree: ['o3'] } }] };
  const content = { ...base, events: [...base.events, ev] };
  const open = () => {
    const st = newLife(mixSeed(1, 42300), content);
    st.age = 35;
    st.due = [];
    st.advance = false;
    st.money = 0;
    for (const e of base.events) if (e.id.startsWith('milestone_')) st.done[e.id] = true;
    st.tree = { cur: null, done: { o1: 5, o2: 12, o3: 20 }, yrs: {}, cards: {}, hist: [] };
    st.scheduled = [{ event: ev.id, age: 35 }];
    st.isekaiEntry = []; // ปิดนัดชวนต่างโลก ไม่ให้ลางออกก่อนการ์ดทดสอบ
    return { st, card: E.nextCard(st) };
  };
  const press =(st, i) => { try { E.choose(st, i); return 'ผ่าน'; } catch (e) { return e.message; } };
  const a = open();
  const gap = JSON.stringify(a.card.moneyGap);
  check('ใบ 423 ก่อนล้าง: ปุ่มของโหนดทั้งสองกดได้ ปุ่มแพงล็อก', a.card.id === ev.id && a.card.hidden?.join() === 'false,false,false,false' && !a.card.locked[2] && !!a.card.locked[1] && gap !== undefined, JSON.stringify([a.card.id, a.card.locked, a.card.hidden, gap]));
  E.lifeTreeRespec(a.st, 'o2', a.card);
  check('ใบ 423 ล้าง o2: ปุ่ม o2 ซ่อนและล็อก ปุ่มอื่นคงเดิม', a.card.hidden?.join() === 'false,false,true,false' && !!a.card.locked[2] && !!a.card.locked[1] && !a.card.locked[0] && !a.card.locked[3] && JSON.stringify(a.card.moneyGap) === gap, JSON.stringify([a.card.locked, a.card.hidden]));
  check('ใบ 423 ปุ่มที่การ์ดบอกว่ากดได้ กดได้จริงทุกปุ่ม', openChoices(a.card).join() === '0,3' && openChoices(a.card).every((i) => { const x = open(); E.lifeTreeRespec(x.st, 'o2', x.card); return press(x.st, i) === 'ผ่าน'; }), openChoices(a.card).join());
  const c = open();
  E.lifeTreeRespec(c.st, 'o2');
  check('ใบ 423 ตัวควบคุม: ล้างโดยไม่ส่งการ์ด = อาการเดิม', openChoices(c.card).includes(2) && press(c.st, 2) === 'ตัวเลือกนี้ล็อกอยู่');
  // การ์ดที่ไม่ใช่ใบที่ค้างอยู่ กับการ์ดที่คิดล็อกเอง ต้องไม่ถูกเขียนทับ
  const kept = [{ id: 'other' }, { cadet: true }, { kind: 'warn' }].map((x) => {
    const d = open();
    const card = { ...d.card, ...x, locked: ['x'] };
    E.lifeTreeRespec(d.st, 'o2', card);
    return card.locked.join();
  });
  check('ใบ 423 การ์ดใบอื่น/เตรียมทหาร/เตือนสุขภาพไม่ถูกแตะ', kept.join() === 'x,x,x', kept.join());
  // playLife ต้องส่งการ์ดให้ hook: ล้างแล้วบอทเลือกจากล็อกชุดใหม่
  let got = 0, miss = 0;
  const { state } = playLife(mixSeed(1, 42301), base, Object.assign((...x) => random(...x), { tree: (st, card) => { if (card?.kind) got++; else miss++; } }));
  check('ใบ 423 playLife ส่งการ์ดที่เปิดอยู่ให้ hook ต้นไม้ทุกครั้ง', state.dead && got > 20 && miss === 0, `${got}/${miss}`);
}
// ใบ 117 ธุดงค์: ผลตายของการ์ดนอกดันเจียนต้องจบชีวิตจริง · lint ยอม die เฉพาะการ์ดของคนถือโหนด o5 (accident) หรือตัวเลือกของนักล่า
{
  const E = await import('../src/engine/index.mjs');
  const { RULES } = await import('../src/node/lint/index.mjs');
  const content = loadContent();
  const card = content.events.find((e) => e.id === 'sex_tudong_01');
  const [year] = card.choices;
  const fatal = { ...card, choices: [{ ...year, outcomes: year.outcomes.filter((o) => o.effects?.die) }] };
  // ผลตายกดหลอดแบบเหตุเฉียบพลัน (ใบ 192 · decisions 1131): เกินหลอด = ตาย · ไม่เกิน = รอดเป็นแผล
  const go = (seed, health, stop = true) => {
    const st = newLife(mixSeed(seed, 117), content);
    const c = { ...fatal.choices[0], effects: { ...fatal.choices[0].effects, pool_stop: stop || undefined } };
    // healthNatural = 100 ให้หลอดเต็มแปลว่าเต็มเส้น ไม่งั้นแรงกระแทกไม่มีทางถึงหลอด
    Object.assign(st, { sex: 'ชาย', age: 35, poolAge: 35, poolLeft: 2, health, healthNatural: 100, pending: { ...card, choices: [c] } });
    E.choose(st, 0);
    return st;
  };
  const low = go(1, 1);
  check('ใบ 117 ธุดงค์ผลตายตอนหลอดต่ำ = ตายจริงด้วยอุบัติเหตุ', low.dead === true && low.cause === 'accident', ` ${low.cause}`);
  const full = Array.from({ length: 60 }, (_, i) => go(i + 1, 100));
  const lived = full.filter((s) => !s.dead);
  const told = lived.map((s) => s.queue.find((x) => x.kind === 'result')?.text ?? '');
  check('ใบ 117 ธุดงค์หลอดเต็ม: มีทั้งรอดและตาย · คนรอดได้ข้อความรอด ไม่ใช่ข้อความตายของใบ', lived.length > 0 && lived.length < full.length && told.every((t) => t.includes('รอดมาได้') && !t.includes('บาตรกับย่าม')), `รอด ${lived.length}/${full.length}`);
  // ใบ 439: คนรอดแบบบาดเจ็บยังอยู่ธุดงค์ทั้งปี · ตัวควบคุมถอด pool_stop แล้วต้องมีใบกองตาม
  const inPool = new Set(content.events.filter((e) => e.weight !== undefined).map((e) => e.id));
  const drawn = (stop) => Array.from({ length: 60 }, (_, i) => go(i + 1, 100, stop)).filter((s) => !s.dead).reduce((sum, st) => {
    for (let i = 0; i < 20 && !st.dead && st.age === 35; i++) {
      const next = E.nextCard(st);
      if (!next || st.age !== 35) break;
      if (inPool.has(next.id) && !st.scheduled.some((x) => x.event === next.id)) sum++;
      for (let k = 0; st.pending; k++) {
        try { E.choose(st, k); break; } catch (err) { if (k >= 8) throw err; }
      }
    }
    return sum;
  }, 0);
  const on = drawn(true), off = drawn(false);
  check('ใบ 439 ธุดงค์รอดแบบบาดเจ็บ: ปีนั้นยังไม่จั่วกองสุ่ม · ตัวควบคุมมี', on === 0 && off > 0, ` on ${on} off ${off}`);
  const rule = RULES.find((r) => r.id === 'dungeon-die');
  const hits = (when, die) => { let n = 0; rule.event({ when, choices: [{ id: 'a', outcomes: [{ weight: 1, effects: { die } }] }] }, {}, () => n++); return n; };
  check('ใบ 117 lint: o5 + accident ผ่าน · ไม่มี o5/hunter หรือสาเหตุอื่นตก', hits({ tree: ['o5'] }, 'accident') === 0 && hits({}, 'accident') === 1 && hits({ tree: ['o2'] }, 'accident') === 1 && hits({ tree: ['o5'] }, 'assault') === 1);
}
// ใบ 439 ธุดงค์/แม่ชีทั้งปี: ปีนั้นไม่จั่วกองสุ่มต่อ · ตัวควบคุม = การ์ดเดียวกันถอด pool_stop แล้วต้องมีใบกองตามมา
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const inPool = new Set(content.events.filter((e) => e.weight !== undefined).map((e) => e.id));
  for (const [id, pick, sex] of [['sex_tudong_01', 'tudong_year', 'ชาย'], ['sex_maechi_01', 'nun_year', 'หญิง']]) {
    const card = content.events.find((e) => e.id === id);
    const stay = card.choices.find((c) => c.id === pick);
    const run = (stop) => {
      let lives = 0, drawn = 0;
      for (let seed = 1; seed <= 40; seed++) {
        const st = newLife(mixSeed(seed, 439), content);
        const c = { ...stay, effects: { ...stay.effects, pool_stop: stop || undefined } };
        if (c.outcomes) c.outcomes = c.outcomes.filter((o) => o.ok);
        Object.assign(st, { sex, age: 35, poolAge: 35, poolLeft: 2, pending: { ...card, choices: [c] } });
        E.choose(st, 0);
        lives++;
        for (let i = 0; i < 20 && !st.dead && st.age === 35; i++) {
          const next = E.nextCard(st);
          if (!next || st.age !== 35) break;
          if (inPool.has(next.id) && !st.scheduled.some((x) => x.event === next.id)) drawn++;
          // ใบถัดมาอาจมีตัวเลือกล็อก — ลองไล่จนกดได้
          for (let k = 0; st.pending; k++) {
            try { E.choose(st, k); break; } catch (err) { if (k >= 8) throw err; }
          }
        }
      }
      return { lives, drawn };
    };
    const on = run(true), off = run(false);
    check(`ใบ 439 ${pick} ทั้งปีไม่มีใบกองสุ่มตาม · ตัวควบคุมมี`, stay.effects.pool_stop === true && on.drawn === 0 && off.drawn > 0, ` on ${on.drawn} off ${off.drawn}`);
  }
}
// ใบ 439 อีกฝั่ง: นัดของปีนั้นยังออก · เซฟกลางปีแล้วโหลดยังไม่จั่ว · ปีใหม่จั่วตามปกติ
// ใบ tld112 ศาลยมต้นวง: ก่อนศาลไม่ลงบัญชี · กรวดน้ำ/สารภาพ/ปฏิเสธขยับค่าเริ่มวง · ปฏิเสธ = พญายมเล่าบาปหนักสุด
{
  const E = await import('../src/engine/index.mjs');
  const { snapshot, restore } = await import('../src/engine/save.mjs');
  const content = loadContent();
  const inPool = new Set(content.events.filter((e) => e.weight !== undefined).map((e) => e.id));
  const card = content.events.find((e) => e.id === 'sex_tudong_01');
  const stay = card.choices.find((c) => c.id === 'tudong_year');
  const due = { id: 'probe439_due', type: 'B', stage: 'ทำงาน', title: 'นัด', text: 'นัด', choices: [{ id: 'a', text: 'ตกลง', merit: [{ cat: 'neutral' }] }] };
  const withDue = { ...content, events: [...content.events, due] };
  let lives = 0, dueSeen = 0, sameYear = 0, nextYear = 0;
  for (let seed = 1; seed <= 20; seed++) {
    let seen = false;
    let st = newLife(mixSeed(seed, 4390), withDue);
    Object.assign(st, { sex: 'ชาย', age: 35, poolAge: 35, poolLeft: 2, pending: { ...card, choices: [{ ...stay, outcomes: stay.outcomes.filter((o) => o.ok) }] } });
    E.choose(st, 0);
    st.scheduled.push({ event: due.id, age: 35 });
    st = restore(snapshot(st, withDue), withDue);
    for (let i = 0; i < 40 && !st.dead && st.age <= 36; i++) {
      const next = E.nextCard(st);
      if (!next) break;
      if (next.id === due.id && st.age === 35) seen = true;
      else if (inPool.has(next.id) && !st.scheduled.some((x) => x.event === next.id)) st.age === 35 ? sameYear++ : st.age === 36 && nextYear++;
      for (let k = 0; st.pending; k++) {
        try { E.choose(st, k); break; } catch (err) { if (k >= 8) throw err; }
      }
    }
    // ตายหรือข้ามต่างโลกก่อนถึงนัด = ชีวิตนั้นตัดสินเรื่องนัดไม่ได้
    if (!seen && (st.dead || st.trip)) continue;
    lives++;
    if (seen) dueSeen++;
  }
  check('ใบ 439 นัดปีนั้นยังออก · โหลดเซฟกลางปีแล้วไม่จั่ว · ปีใหม่จั่วได้', lives >= 10 && dueSeen === lives && sameYear === 0 && nextYear > 0, ` due ${dueSeen}/${lives} same ${sameYear} next ${nextYear}`);
}
// ใบ 204 รายชื่อคนรู้จักในวงนรก: เจอคนในการ์ด meet → ปีถัดไปใบ again เรียกชื่อเดิม + เรื่องที่เลือกไว้ · คนละไม่เกิน 2 ครั้งต่อวง
// · ไม่เลือกทางที่มี memo = ไม่มีใบต่อ · หายเมื่อจบวง · เซฟเก่ากลางวง (ไม่มีช่อง known) โหลดแล้วเล่นจนจบวงได้ · ภูมิอื่นไม่เห็นใบ meet/again
{
  const E = await import('../src/engine/index.mjs');
  const { snapshot, restore } = await import('../src/engine/save.mjs');
  const content = loadContent();
  const MEET = 'after_loop_hell_meet_01';
  const AGAIN = 'after_loop_hell_again_01';
  const meetEv = content.events.find((e) => e.id === MEET);
  const againEv = content.events.find((e) => e.id === AGAIN);
  const P = (id) => E.PATHS.findIndex((p) => p.id === id);
  const life = (k, sin) => {
    const { state } = playLife(mixSeed(1, 2040 + k), content, BOTS.สุ่ม);
    if (sin) state.ledger.sin = 28; // ขุมตื้น: โลกันตร์ไม่มีใบ meet
    return state;
  };
  const firstOpen = (card) => Math.max(0, (card.locked ?? []).findIndex((x) => !x));
  // pick(card) → เลขตัวเลือก · null = ตัวแรกที่ไม่ล็อก
  const play = (af, { pick, stop, card: shown } = {}) => {
    const cards = [];
    let card = shown ?? E.nextAfterCard(af);
    for (;;) {
      if (card.loop) cards.push(card);
      if (stop?.(card, af)) return { af, card, cards };
      if (card.choices?.length) E.chooseAfter(af, card.kind === 'path' ? P('reborn') : (pick?.(card) ?? firstOpen(card)));
      if (card.done) return { af, card, cards };
      card = E.nextAfterCard(af);
    }
  };
  const withMemo = (card) => (card.id === MEET ? meetEv.choices.findIndex((c) => c.memo) : null);
  const without = (card) => (card.id === MEET ? meetEv.choices.findIndex((c) => !c.memo) : null);
  const raw = (c) => /[{}]/.test(`${c.title ?? ''}${c.text}${(c.choices ?? []).join('')}`);

  let paired = 0, twice = 0, nameOk = 0, memoOk = 0, rawLeft = 0, orderBad = 0, leftAcq = 0, other = 0, noTail = 0, noTailMeet = 0, ctrlMeet = 0, ctrlAgain = 0;
  for (let k = 0; k < 40; k++) {
    // รายชื่อคนรู้จักเปลี่ยนเมื่อย้ายภูมิ จึงจดคนตอนใบ again ออก
    let seen;
    const see = (card, af) => { if (card.id === AGAIN) { const x = (af.loop.known ?? []).find((y) => y.id === MEET); seen = x && { ...x }; } return false; };
    const r = play(E.startAfterlife(life(k, true)), { pick: withMemo, stop: see });
    const who = r.af.loop.known ?? [];
    const ids = r.cards.filter((c) => c.kind === 'scene').map((c) => c.id);
    const mi = ids.indexOf(MEET);
    const ai = ids.indexOf(AGAIN);
    if (r.cards.some(raw)) rawLeft++;
    if (r.af.st.acq !== undefined) leftAcq++;
    if (ai >= 0 && (mi < 0 || mi > ai)) orderBad++;
    if (ids.filter((i) => i === MEET).length > 1 || ids.filter((i) => i === AGAIN).length > 1) twice++;
    if (mi >= 0 && ai >= 0) {
      paired++;
      const person = seen;
      const again = r.cards.find((c) => c.id === AGAIN);
      if (person && again.text.includes(person.name) && r.cards.find((c) => c.id === MEET).text.includes(person.name)) nameOk++;
      if (person?.memo && again.text.includes(person.memo)) memoOk++;
      if (person?.n > 2 || who.find((x) => x.id === MEET)?.n > 2) twice++;
    }
    // ไม่เลือกทางที่มี memo → ไม่มีใบต่อ
    const n = play(E.startAfterlife(life(k, true)), { pick: without });
    const nIds = n.cards.map((c) => c.id);
    if (nIds.includes(MEET)) { noTailMeet++; if (nIds.includes(AGAIN)) noTail++; }
    // ภูมิอื่น (ไม่ลงนรก) ไม่เห็นใบ meet/again
    const o = play(E.startAfterlife(life(k, false)));
    if (o.af.verdict.realm.id !== 'hell' && o.cards.some((c) => c.id === MEET || c.id === AGAIN)) other++;
    ctrlMeet += ids.includes(MEET);
    ctrlAgain += ids.includes(AGAIN);
  }
  check('ใบ 204 รายชื่อคนรู้จัก: ในวงนรกเจอคนแล้วปีต่อมาคนเดิมกลับมา (ชื่อตรง · อ้างเรื่องที่เลือกไว้)', paired > 0 && nameOk === paired && memoOk === paired, `คู่ ${paired} · ชื่อตรง ${nameOk} · memo ตรง ${memoOk}`);
  check('ใบ 204 ตัวควบคุม: ใบ meet ออกในวงนรกจริงหลายชีวิต (ไม่ใช่ผ่านเพราะไม่เคยออก)', ctrlMeet >= 5 && ctrlAgain >= 3, `meet ${ctrlMeet} · again ${ctrlAgain} จาก 40`);
  check('ใบ 204 คนรู้จักคนหนึ่งโผล่ ≤ 2 ครั้งต่อวง · ใบ again ไม่ออกก่อนใบ meet', twice === 0 && orderBad === 0, `เกิน ${twice} · ผิดลำดับ ${orderBad}`);
  check('ใบ 204 ไม่เลือกทางที่มี memo = ไม่มีใบต่อ', noTailMeet >= 5 && noTail === 0, `meet ${noTailMeet} · มีใบต่อ ${noTail}`);
  check('ใบ 204 ข้อความไม่มีช่อง {} ดิบหลุด · ไม่มี st.acq ค้างหลังเติม', rawLeft === 0 && leftAcq === 0, `ดิบ ${rawLeft} · ค้าง ${leftAcq}`);
  check('ใบ 204 ภูมิอื่นไม่เห็นใบ meet/again', other === 0, `${other}`);
  check('ใบ 204 ใบ again เรียกทั้งชื่อและเรื่องเก่า (ตัวควบคุมของข้อความ)', againEv.text.includes('{คนรู้จัก}') && againEv.text.includes('{เรื่องเก่า}'));

  // หายเมื่อจบวง วงใหม่ของชีวิตถัดไปเริ่มด้วยรายชื่อว่าง
  const first = play(E.startAfterlife(life(0, true)), { pick: withMemo });
  const next = play(E.startAfterlife(life(1, true)), { stop: (c) => c.kind === 'scene' && !!c.loop });
  check('ใบ 204 จบวง → รายชื่อว่าง · วงของชีวิตถัดไปไม่มีของค้าง', (next.af.loop.known ?? []).length === (next.card.id === MEET ? 1 : 0) && first.af.loop.end !== null);

  // เซฟกลางวงที่ไม่มีช่อง known: โหลดแล้วเล่นจนจบวงได้ · รายชื่อว่างจนกว่าจะเจอคนใหม่
  const back = (x) => restore(snapshot({ st: x.af.st, af: x.af, card: x.card, ui: {} }, content), content);
  const mid = play(E.startAfterlife(life(2, true)), { stop: (c) => c.loop?.year === 2 && c.kind === 'scene' && c.id !== MEET && c.id !== AGAIN });
  const snap = back(mid);
  delete snap.af.loop.known;
  let threw = null;
  let end;
  try { end = play(snap.af, { card: snap.card, pick: withMemo }); } catch (e) { threw = e.message; }
  check('ใบ 204 เซฟกลางวงไม่มีช่องรายชื่อ: โหลดแล้วไม่ throw · เล่นจนจบวงได้', !threw && end?.af.loop.end !== null, threw ?? '');
  // บางชีวิตจบวงโดยไม่จั่วใบ meet เลย จึงหาชีวิตแรกที่มีรายชื่อขณะวงยังไม่จบ
  let withRoster = null;
  for (let k = 3; k < 40 && !withRoster; k++) {
    const r = play(E.startAfterlife(life(k, true)), { pick: withMemo, stop: (c, af) => (af.loop?.known ?? []).length > 0 && c.kind === 'scene' && c.id !== MEET });
    if ((r.af.loop.known ?? []).length > 0 && !r.card.done) withRoster = r;
  }
  const saved = withRoster && back(withRoster);
  check('ใบ 204 เซฟกลางวงที่มีรายชื่อ: โหลดแล้วรายชื่อเท่าเดิม', !!saved && JSON.stringify(saved.af.loop.known) === JSON.stringify(withRoster.af.loop.known) && saved.af.loop.known.length > 0);
}

// แกนทักษะไทย (tld 68 · tld 754): ฝึกใช้ช่องเดียวกับต้นไม้ · ตัวนับปีของต้นไม้ไม่ขยับ
{
  const E = await import('../src/engine/index.mjs');
  const base = loadContent();
  const cfg = base.craft;
  check('ใบ 68 ตัวเลขตามที่เคาะ: ขั้นที่ 1/3/8 ปี สนิมทุก 5 ปี', cfg.levels.map((l) => l.years).join() === '1,3,8' && cfg.rust_years === 5, JSON.stringify([cfg.levels, cfg.rust_years]));
  const STG = ['เด็ก', 'วัยรุ่น', 'หนุ่มสาว', 'ทำงาน', 'กลางคน', 'ชรา'];
  const node = { name: 'n', branch: 'occ', size: 's', stages: STG, pre: [], years: 60, cards: 0, cat: ['belief'], fx: {}, light: {}, roll: 0 };
  const content = { ...base, tree: { ...base.tree, nodes: { long: node }, pace: null, start: undefined, burnout: undefined } };
  const open = () => {
    const st = newLife(68, content);
    st.tree = undefined;
    st.age = 20;
    return st;
  };
  const years = (st, n) => {
    for (let i = 0; i < n; i++) { E.lifeTreeYear(st); st.age += 1; }
  };
  const st = open();
  E.treeInvestNode(st, 'long');
  years(st, 2);
  const before = JSON.stringify(st.tree.yrs);
  E.lifeCraftTrain(st, 'music');
  years(st, 3);
  check('ใบ 68 ปีที่ฝึก ตัวนับปีของต้นไม้ไม่ขยับ โหนดพัก', JSON.stringify(st.tree.yrs) === before && st.tree.cur === null && st.tree.rest === true && st.craft.yrs.music === 3, JSON.stringify([before, st.tree.yrs, st.craft]));
  E.treeInvestNode(st, 'long');
  years(st, 1);
  check('ใบ 68 เลือกโหนด = หยุดฝึก ต้นไม้เดินต่อ', st.craft.sel === null && st.craft.yrs.music === 3 && JSON.stringify(st.tree.yrs) !== before, JSON.stringify([st.tree.yrs, st.craft]));
  E.lifeCraftTrain(st, 'music');
  E.lifeTreeRest(st);
  years(st, 1);
  check('ใบ 68 พัก = หยุดฝึก', st.craft.sel === null && st.craft.yrs.music === 3, JSON.stringify(st.craft));
  const up = open();
  E.lifeCraftTrain(up, 'cook');
  const got = [];
  for (let i = 0; i < 8; i++) { years(up, 1); got.push(E.craftLevel(up, cfg, 'cook', up.age - 1)); }
  check('ใบ 68 ขั้นขึ้นที่ปีสะสม 1/3/8', got.join() === '1,1,2,2,2,2,2,3', got.join());
  const last = up.craft.last.cook;
  const rust = [4, 5, 10, 50].map((d) => E.craftLevel(up, cfg, 'cook', last + d));
  check('ใบ 68 สนิม: ครบ 5 ปีลด 1 ขั้น ต่ำสุดขั้นแรก', rust.join() === '3,2,1,1', rust.join());
  up.age = last + 10;
  E.lifeCraftTrain(up, 'cook');
  years(up, 1);
  check('ใบ 68 ฝึกอีกปีเดียว กลับขั้นเต็ม', E.craftLevel(up, cfg, 'cook', up.age - 1) === 3);
  const tryAt = (age) => {
    const kid = open();
    kid.age = age;
    try { E.lifeCraftTrain(kid, 'music'); } catch { return false; }
    return kid.craft.sel === 'music';
  };
  check('ใบ 68 เริ่มฝึกได้ตั้งแต่ 6 ขวบ (tld 759)', cfg.min_age === 6 && !tryAt(5) && tryAt(6), JSON.stringify([cfg.min_age, tryAt(5), tryAt(6)]));
  const none = open();
  years(none, 5);
  check('ใบ 68 ชีวิตไม่เคยฝึก ไม่มี st.craft', none.craft === undefined && E.craftLevel(none, cfg, 'music', none.age) === 0);
}

// ลางถี่ขึ้นตอนทุ่มทางวัด (bitlife-5 ใบ 78 · ข้อ 716): เดินปีผ่าน stepYear ของจริง · โทนบัญชีพลิกจากดีเป็นร้าย ห่างลางก่อน gap ปี
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const defs = content.tree.nodes;
  check('ใบ 78 ตัวเลขตามที่เคาะ: o3 o4 m7 เว้น 3 ปี', content.tree.omen?.nodes.join() === 'o3,o4,m7' && content.tree.omen.gap === 3, JSON.stringify(content.tree.omen));
  const AGE = 50;
  const step = (cur, gap, { over = {}, merit = 0, sin = 50, c = content } = {}) => {
    const st = newLife(78, c);
    st.age = AGE;
    st.due = [];
    st.ledger = { ...st.ledger, merit, sin };
    st.omenTone = 'good';
    st.omenAge = AGE + 1 - gap;
    const done = Object.fromEntries((cur ? ['o1', ...(defs[cur].pre ?? [])] : []).filter((id) => id !== cur).map((id) => [id, 20]));
    st.tree = cur ? { cur, done, yrs: {}, cards: {}, hist: [], ...over } : undefined;
    E.stepYear(st);
    return { st, out: st.age === AGE + 1 && st.due.some((d) => d.kind === 'omen' && d.tone === 'bad') };
  };
  for (const id of ['o3', 'o4', 'm7']) {
    const r = [2, 3].map((g) => step(id, g));
    check(`ใบ 78 ทุ่ม ${id}: ห่าง 2 ปีไม่ออก 3 ปีออก`, !r[0].out && r[1].out && r[1].st.tree.hist.at(-1)?.[1] === id, r.map((x) => x.out).join());
  }
  const none = [4, 5].map((g) => step(null, g).out);
  check('ใบ 78 ไม่ทุ่มอะไร: ห่าง 4 ปีไม่ออก 5 ปีออก', none.join() === 'false,true', none.join());
  const other = [4, 5].map((g) => step('r4', g).out);
  check('ใบ 78 ทุ่มทางอื่น: ห่าง 4 ปีไม่ออก 5 ปีออก', other.join() === 'false,true', other.join());
  const full = (id) => ({ yrs: { [id]: defs[id].years }, cards: { [id]: defs[id].cards } });
  const last = step('o4', 3, { over: full('o4') });
  check('ใบ 78 ปีที่ทุ่มครบแล้วเลื่อนไปโหนดอื่น ยังนับเป็นปีที่ทุ่ม', last.out && last.st.tree.done.o4 === AGE && !content.tree.omen.nodes.includes(last.st.tree.cur), `${last.out} · cur ${last.st.tree.cur}`);
  const quit = step('o3', 4, { over: { cur: null, done: { o1: 20, o3: 40, o4: 45 } } });
  check('ใบ 78 เลิกทุ่มแล้ว แม้ปลดโหนดไว้: กลับไปเว้น 5 ปี', !quit.out);
  const same = step('o3', 10, { merit: 50, sin: 0 });
  check('ใบ 78 โทนเดิมไม่พลิก = ไม่มีลาง แม้ทุ่มอยู่', !same.st.due.some((d) => d.kind === 'omen') && same.st.omenTone === 'good');
  const bare = { ...content, tree: { ...content.tree, omen: undefined } };
  check('ใบ 78 ตัวควบคุม: ไม่มีบล็อก omen = ทุ่มก็เว้น 5 ปี', !step('o3', 4, { c: bare }).out && step('o3', 5, { c: bare }).out);
}

// ใบ 191 เลน B: โรคเรื้อรังที่ตรวจเจอแล้วลดหลอดเท่ากันทุกปี หมดตรงปีนัด — การ์ดดูแลที่บวกหลอดยืดชีวิตได้เอง
// นัดบังคับตอนอายุ 40–55 ด้วย st.terminal แบบเดียวกับที่ scheduleIllness ตั้ง (ยังไม่ told · แกนบอกต่อตอนขึ้นปี)
{
  // ตัดการ์ดค่ายา (ใบ 60): บอทที่เลือกจ่ายทำให้หลอดลดช้าลง อายุตายเลยนัดเอง — ที่นี่วัดแบบไม่มีใครดูแล
  const all = loadContent();
  const content = { ...all, events: all.events.filter((e) => !e.illness_plan) };
  const run = (cause, kAhead, id) => {
    const o = { lives: 0, rateBad: 0, zeroBad: 0, delta: {}, early: 0 };
    for (let i = 0; i < 300 && o.lives < 40; i++) {
      let T = 0, told = false;
      const st = playLife(mixSeed(191 + id, i), content, random, (card, s) => {
        if (!T && s.age >= 40 && s.age <= 55 && !s.dead && !s.trip && !s.court && !s.terminal) {
          T = s.age + kAhead;
          s.terminal = { cause, age: T, told: false };
        }
        // การ์ดแรกหลังบอก: อัตราลด = หลอดตอนบอก ÷ ปีที่เหลือ · นัดปีเดียวกับวันบอก = หลอดหมดทันที
        if (T && !told && s.terminal?.told && card.kind !== 'death') {
          told = true;
          const n = s.terminal.age - s.age;
          if (n > 0 ? !near(s.terminal.rate, s.health / n, 1e-9) : s.health > 0.01) o[n > 0 ? 'rateBad' : 'zeroBad']++;
        }
      }).state;
      if (!T || !told || st.cause !== cause) continue;
      o.lives++;
      const d = st.age - T;
      o.delta[d] = (o.delta[d] ?? 0) + 1;
      if (d < -2) o.early++;
    }
    return o;
  };
  for (const k of [1, 2, 3]) {
    const o = run('heart', k, k);
    const near0 = ((o.delta[-1] ?? 0) + (o.delta[0] ?? 0) + (o.delta[1] ?? 0)) / Math.max(o.lives, 1);
    check(`ใบ 191 นัดอีก ${k} ปี: อัตราลด = หลอดตอนบอก ÷ ปีเหลือ (นัดปีเดียวกัน = หลอดเหลือแค่พื้น)`, o.lives >= 20 && o.rateBad + o.zeroBad === 0, `${o.lives} ชีวิต · ผิด ${o.rateBad + o.zeroBad}`);
    check(`ใบ 191 นัดอีก ${k} ปี: ตายใน ±1 ปีของนัด ≥85% ไม่มีตายก่อนนัดเกิน 2 ปี`, near0 >= 0.85 && o.early === 0, `${(near0 * 100).toFixed(0)}% · ${JSON.stringify(o.delta)}`);
    check(`ใบ 191 นัดอีก ${k} ปี: ตายตรงปีนัดเป็นส่วนใหญ่ (≥80%)`, (o.delta[0] ?? 0) / Math.max(o.lives, 1) >= 0.8, `${o.delta[0] ?? 0}/${o.lives}`);
  }
  // ปีที่ยืดได้ = หลอดที่บวกในปีนัด ÷ อัตราลด: บวกไม่ถึง 1 ปีของ drain = ตายปีนัด · บวก 1.5 ปี = ตายปีถัดไป (ใบ 191 · decisions 576)
  const boost = (mult) => {
    const o = { lives: 0, at: 0, next: 0 };
    for (let i = 0; i < 300 && o.lives < 40; i++) {
      let T = 0, set = false;
      const st = playLife(mixSeed(1910, i), content, random, (card, s) => {
        if (!T && s.age >= 40 && s.age <= 55 && !s.dead && !s.trip && !s.court && !s.terminal) { T = s.age + 2; s.terminal = { cause: 'heart', age: T, told: false }; }
        if (T && !set && s.terminal?.told && s.age === T && card.kind !== 'death') { s.health = s.terminal.rate * mult; set = true; }
      }).state;
      if (!set || st.cause !== 'heart') continue;
      o.lives++;
      if (st.age === T) o.at++;
      if (st.age === T + 1) o.next++;
    }
    return o;
  };
  const small = boost(0.5), big = boost(1.5);
  check('ใบ 191 บวกหลอดปีนัด 0.5 ปีของ drain = ตายปีนัด (≥85%)', small.lives >= 20 && small.at / small.lives >= 0.85, `${small.at}/${small.lives}`);
  check('ใบ 191 บวกหลอดปีนัด 1.5 ปีของ drain = ตายปีถัดไป (≥70%)', big.lives >= 20 && big.next / big.lives >= 0.7, `${big.next}/${big.lives}`);
  // ตายก่อนนัดเพราะหลอดหมดเร็ว (ลดตามวัยซ้อน) ยังเป็นตายด้วยโรคที่บอกไว้ = ตายสงบ ได้การ์ดย้อนความทรงจำ · อุบัติเหตุไม่ได้
  const calm = (cause, termCause, at) => memoryEligible({ dead: true, age: 70, cause, terminal: { cause: termCause, age: at, told: true } }, () => false);
  check('ใบ 191 ตายก่อนนัด 1 ปีด้วยโรคที่บอก = ตายสงบ', calm('heart', 'heart', 71) && calm('heart', 'heart', 70));
  check('ใบ 191 ตัวควบคุม: ตายด้วยสาเหตุอื่นจากโรคที่บอก/อุบัติเหตุ = ไม่ตายสงบ', !calm('road', 'heart', 71) && !calm('road', 'road', 70));
}
// ใบ 191 เซฟเก่า: เซฟก่อน 191 มี terminal {cause, age, told} แต่ไม่มี rate — โหลดแล้วเล่นต่อต้องได้ผลเท่าเซฟใหม่ที่มี rate (ตั้งตอนหลอดลดปีแรกหลังโหลด)
{
  // ตัดการ์ดค่ายา (ใบ 60): บอทที่เลือกจ่ายทำให้หลอดลดช้าลง อายุตายเลยนัดเอง — ที่นี่วัดแบบไม่มีใครดูแล
  const all = loadContent();
  const content = { ...all, events: all.events.filter((e) => !e.illness_plan) };
  // เล่นถึงการ์ดแรกหลังบอก → ภาพถ่าย → (ถอด rate ตามเซฟเก่า) → restore → เล่นต่อจนตาย · สายสุ่ม/บอทเท่ากันทั้งสองทาง
  const play = (s, stripRate) => {
    let st = newLife(s, content), T = 0, i = 0, snapped = false;
    const bot = makeRng(s ^ 0x5bd1e995);
    for (let guard = 0; guard < 400; guard++) {
      let card = nextCard(st);
      if (!T && st.age >= 40 && st.age <= 55 && !st.dead && !st.trip && !st.court && !st.terminal) { T = st.age + 3; st.terminal = { cause: 'heart', age: T, told: false }; }
      if (T && !snapped && st.terminal?.told && card.kind !== 'death') {
        snapped = true;
        const snap = JSON.parse(snapshot({ st, card }, content));
        if (stripRate) delete snap.root.st.terminal.rate;
        const back = restore(JSON.stringify(snap), content);
        repairLife(back.st, back.card);
        st = back.st;
        card = back.card;
      }
      i++;
      if (card.kind === 'death') return { st, T, snapped, cards: i };
      if (card.choices?.length) choose(st, random(card, bot));
    }
    return { st, T, snapped, cards: i, stuck: true };
  };
  let pairs = 0, same = 0, rated = 0, dead = 0;
  const hist = {};
  // 200 คู่: ค่าจริงอยู่ราว 93% เหนือเกณฑ์ 90% นิดเดียว ตัวอย่างหลักสิบจึงตกตามการจัดลำดับเลขสุ่ม
  for (let k = 0; k < 4000 && pairs < 200; k++) {
    const s = mixSeed(1912, k);
    const a = play(s, false);
    if (!a.snapped || a.stuck || a.st.cause !== 'heart') continue;
    const b = play(s, true);
    pairs++;
    if (b.snapped && !b.stuck && b.st.dead) dead++;
    if (Number.isFinite(b.st.terminal?.rate) && b.st.terminal.rate > 0) rated++;
    // rate ของเซฟเก่าคิดตอนหลอดลดปีแรกหลังโหลด (หลังตัวเลือกของการ์ดที่ค้างอยู่ขยับหลอดแล้ว) ⇒ ตายห่างได้ปีเดียว ไม่เท่าเป๊ะ
    const dd = b.st.age - a.st.age;
    hist[dd] = (hist[dd] ?? 0) + 1;
    if (b.st.cause === a.st.cause && Math.abs(dd) <= 1) same++;
  }
  check('ใบ 191 เซฟเก่า (terminal ไม่มี rate · บอกแล้ว) โหลดแล้วเล่นต่อจนตาย', pairs >= 20 && dead === pairs, `${dead}/${pairs}`);
  check('ใบ 191 เซฟเก่า: ตั้ง rate ให้เองหลังโหลด (จำกัด · > 0)', pairs >= 20 && rated === pairs, `${rated}/${pairs}`);
  check('ใบ 191 เซฟเก่า: ผลใกล้เซฟใหม่ที่มี rate (สาเหตุเดิม · อายุตายห่างไม่เกิน 1 ปี ≥90%)', pairs >= 20 && same / pairs >= 0.9, `${same}/${pairs} ${JSON.stringify(hist)}`);
}
// ใบ 60: ค่ายาของโรคเรื้อรัง — ถามครั้งเดียว · จ่าย = หักทุกปี หลอดลดช้าลง · ไม่จ่าย/เงินไม่พอ = ชีวิตเดิมทุกอย่าง
{
  const content = loadContent();
  const bare = { ...content, events: content.events.filter((e) => !e.illness_plan) };
  const card = content.events.find((e) => e.illness_plan);
  const PLAN = card.id;
  const fx = card.choices.map((c) => JSON.stringify(c.effects ?? null));
  check('ใบ 60 ปุ่มคู่จ่าย/คู่ฟรีได้ผลเท่ากัน ไม่แตะความผูกพัน', fx.length === 4 && fx[0] === fx[1] && fx[2] === fx[3] && !fx.join().includes('relations'), fx.join(' | '));
  // ช่องตัวเลือกบนการ์ดค่ายา: 0 = จ่ายเอง · 2 = ชุดฟรี · เงินถูกตั้งทับทุกใบหลังนัด ให้สองฝั่งต่างกันแค่เรื่องจ่าย
  const play = (seed, pick, money, c = content) => {
    const st = newLife(seed, c);
    const bot = makeRng(seed ^ 0x5bd1e995);
    const o = { st, T: 0, seen: 0, reloaded: null };
    let next = null;
    for (let guard = 0; guard < 400; guard++) {
      // ตั้งเงินก่อนจั่ว: ปีขยับในการจั่ว และล็อกตัวเลือกคิดตอนจั่ว
      if (o.T && money !== null && !next) st.money = money;
      const card = next ?? nextCard(st);
      next = null;
      if (!o.T && st.age >= 40 && st.age <= 55 && !st.dead && !st.trip && !st.court && !st.terminal) { o.T = st.age + 3; st.terminal = { cause: 'heart', age: o.T, told: false }; }
      if (card.kind === 'death') return o;
      if (card.id === PLAN) {
        o.seen++;
        choose(st, pick);
        next = nextCard(st);
        o.reloaded = restore(snapshot({ st, card: next }, c), c)?.st.terminal ?? null;
      } else if (card.choices?.length) choose(st, random(card, bot));
    }
    return o;
  };
  const sum = { pairs: 0, later: 0, earlier: 0, half: 0, twice: 0, kept: 0, untouched: 0, full: 0, freeLater: 0, freeEarlier: 0, freeShift: 0, sameBroke: 0 };
  let head; // 30 คู่แรก: เช็กรายคู่ใช้ตัวอย่างเท่าเดิม ส่วน 200 คู่ใช้วัดความเอียง
  for (let k = 0; k < 800 && sum.pairs < 200; k++) {
    const s = mixSeed(60, k);
    const pay = play(s, 0, 1e9);
    if (!pay.seen || !pay.T || pay.st.cause !== 'heart') continue; // !T = ป่วยเองก่อนถึงจุดตั้งนัด เงินไม่ได้ถูกตั้ง
    const free = play(s, 2, 1e9), none = play(s, 2, 1e9, bare);
    const broke = play(s, 0, -1e9), brokeNone = play(s, 2, -1e9, bare);
    sum.pairs++;
    if (pay.seen > 1) sum.twice++;
    if (pay.st.age > free.st.age) sum.later++;
    if (pay.st.age < free.st.age) sum.earlier++;
    if (pay.st.terminal.eff === pay.st.terminal.rate * 0.5) sum.half++;
    if (!free.st.terminal.care && free.st.terminal.eff === undefined) sum.untouched++;
    if (broke.st.terminal.care && broke.st.terminal.eff === broke.st.terminal.rate) sum.full++;
    if (pay.reloaded?.care?.slow > 0) sum.kept++;
    if (free.st.age > none.st.age) sum.freeLater++;
    if (free.st.age < none.st.age) sum.freeEarlier++;
    sum.freeShift += free.st.age - none.st.age;
    if (broke.st.age === brokeNone.st.age && broke.st.cause === brokeNone.st.cause) sum.sameBroke++;
    if (sum.pairs === 30) head = { ...sum };
  }
  head ??= sum;
  const all = (n, of = head) => of.pairs >= 20 && n === of.pairs;
  check('ใบ 60 การ์ดค่ายาออกครั้งเดียวต่อชีวิต', sum.pairs >= 20 && sum.twice === 0, JSON.stringify(sum));
  check('ใบ 60 จ่ายค่ายา = หลอดลดครึ่งอัตรา ไม่มีตายเร็วขึ้น ส่วนใหญ่ตายช้าลง', all(head.half) && head.earlier === 0 && head.later / head.pairs >= 0.8, JSON.stringify(head));
  check('ใบ 60 รับชุดฟรี = อัตราลดของโรคไม่ถูกแตะ', all(sum.untouched, sum), JSON.stringify(sum));
  check('ใบ 60 เลือกจ่ายแต่เงินไม่พอ = ทรุดเต็มอัตรา', all(head.full), JSON.stringify(head));
  // การ์ดใบใหม่กินช่องสุ่มของชีวิตต่อจากนั้น ราว 1 ใน 5 ชีวิตจึงตายคนละปีกับเกมที่ไม่มีการ์ด
  // ชุดฟรีจึงวัดว่าไม่เอียง: ตายช้าลงกับเร็วขึ้นต้องใกล้กัน และอายุตายเฉลี่ยไม่ขยับ
  check('ใบ 60 รับชุดฟรี อายุตายไม่เอียงจากเกมที่ไม่มีการ์ด', sum.pairs >= 200 && Math.abs(sum.freeLater - sum.freeEarlier) / sum.pairs <= 0.1 && Math.abs(sum.freeShift) / sum.pairs <= 0.5, JSON.stringify(sum));
  check('ใบ 60 เงินไม่พอ ส่วนใหญ่ตายอายุเดียวกับเกมที่ไม่มีการ์ด', sum.sameBroke / sum.pairs >= 0.8, JSON.stringify(sum));
  check('ใบ 60 เซฟแล้วโหลด ยังจ่ายอยู่', all(sum.kept, sum), JSON.stringify(sum));
}
// ใบ 191 ปุ่มบนการ์ดผล (343) เป็นทางตายกลางปีอีกทาง — ปีนัดต้องรอตายขอบปีเหมือนปุ่มบนการ์ดปกติ ไม่งั้นข้ามการ์ดย้อนความทรงจำ
{
  const content = loadContent();
  const resultCard = { res: { key: 'mid' }, choices: [{ text: 'ก', effects: { health: -3 } }, { text: 'ข' }] };
  const plainCard = { id: 't191_plain', type: 'A', stage: 'ทำงาน', text: 't', choices: [{ id: 'a', text: 'ก', effects: { health: -3 }, merit: [{ cat: 'neutral' }] }, { id: 'b', text: 'ข', merit: [{ cat: 'neutral' }] }] };
  const press = (ahead, pending = resultCard) => {
    const o = { lives: 0, mid: 0, edge: 0 };
    for (let i = 0; i < 60 && o.lives < 20; i++) {
      const st = newLife(mixSeed(1913, i), content);
      const bot = makeRng(mixSeed(1914, i));
      let card = nextCard(st);
      for (let g = 0; g < 400 && card.kind !== 'death' && (st.age < 45 || st.trip || st.court || st.pending); g++) {
        if (card.choices?.length) choose(st, random(card, bot));
        if (st.age >= 45 && !st.pending && !st.trip && !st.court) break;
        card = nextCard(st);
      }
      if (st.dead || card.kind === 'death' || st.age < 45 || st.pending || st.terminal) continue;
      o.lives++;
      const at = st.age;
      st.terminal = { cause: 'heart', age: at + ahead, told: true, toldAge: at, rate: 5 };
      st.health = 0.001;
      st.pending = pending;
      choose(st, 0);
      if (st.dead) { o.mid++; continue; }
      for (let g = 0; g < 60 && !st.dead; g++) {
        const c = nextCard(st);
        if (!st.dead && c.choices?.length) { choose(st, random(c, bot)); st.health = Math.min(st.health, 0.001); }
      }
      if (st.dead && st.cause === 'heart' && st.age === at) o.edge++;
    }
    return o;
  };
  const due = press(0), before = press(5);
  check('ใบ 191 ปุ่มการ์ดผลทำหลอดหมดในปีนัด = ไม่ตายกลางปี ตายขอบปีนัดด้วยโรคที่บอก', due.lives >= 10 && due.mid === 0 && due.edge === due.lives, JSON.stringify(due));
  check('ใบ 191 ตัวควบคุม: ปุ่มการ์ดผลทำหลอดหมดก่อนปีนัด = ตายทันที', before.lives >= 10 && before.mid === before.lives, JSON.stringify(before));
  // การ์ดธรรมดาเดินอีกฟังก์ชันจากปุ่มการ์ดผล เงื่อนไขตายคนละบรรทัด
  const plainDue = press(0, plainCard), plainBefore = press(5, plainCard);
  check('ใบ 191 การ์ดธรรมดาทำหลอดหมดในปีนัด = ไม่ตายกลางปี ตายขอบปีนัดด้วยโรคที่บอก', plainDue.lives >= 10 && plainDue.mid === 0 && plainDue.edge === plainDue.lives, JSON.stringify(plainDue));
  check('ใบ 191 ตัวควบคุม: การ์ดธรรมดาทำหลอดหมดก่อนปีนัด = ตายทันที', plainBefore.lives >= 10 && plainBefore.mid === plainBefore.lives, JSON.stringify(plainBefore));
}

// ใบ 355: การ์ดเจอแบบเป็นแฟนเลย (add: partner) ต้องได้แฟนที่ถึงเกณฑ์อายุ เท่าคนจีบ
{
  const { applyFamily } = await import('../src/engine/family.mjs');
  const content = loadContent();
  const rows355 = [];
  for (let i = 0; i < 400; i++) {
    const st = newLife(mixSeed(355, i), content);
    st.age = 18;
    applyFamily(st, { family: [{ add: 'partner' }] });
    const m = st.kin.find((k) => k.role === 'partner');
    rows355.push({ age: st.birthYear + st.age - m.born, name: m.name, since: m.since });
  }
  const young = Math.min(...rows355.map((r) => r.age));
  check('ใบ 355 add: partner ตอนอายุ 18 → แฟนอายุ ≥18 ทุกชีวิต', young >= 18, `ต่ำสุด ${young}`);
  check('ใบ 355 add: partner มีชื่อ และเริ่มนับปีคบที่อายุตอนเจอ', rows355.every((r) => r.name && r.since === 18));
  check('ใบ 355 ตัวควบคุม: แฟนที่อายุมากกว่าเกณฑ์ยังสุ่มกระจาย ไม่ถูกบีบเป็นอายุเดียว', new Set(rows355.map((r) => r.age)).size >= 5);
}
// ใบ 355: การ์ดเจอนัดใบขอแต่ง ช่วงอายุต้องไปถึงใบขอ ไม่งั้นนัดหายเงียบ
{
  const content = loadContent();
  const byId = new Map(content.events.map((e) => [e.id, e]));
  const links = content.events.filter((e) => !e.id.startsWith('meet_ask_'))
    .flatMap((e) => e.choices.flatMap((c) => (c.schedules ?? []).filter((x) => x.event.startsWith('meet_ask_')).map((x) => ({ from: e, to: byId.get(x.event), after: x.after_years }))));
  const lost = links.filter((l) => l.from.when.age[1] + l.after[1] > l.to.when.age[1] || l.from.when.age[0] + l.after[1] < l.to.when.age[0]);
  check('ใบ 355 การ์ดเจอทุกใบนัดใบขอแต่งที่ช่วงอายุไปถึง', links.length >= 10 && !lost.length, lost.map((l) => `${l.from.id}→${l.to.id}`).join(' ') || `${links.length} นัด`);

  const late = byId.get('meet_ask_late_01').when;
  const young = byId.get('meet_ask_us_01').when;
  const at = (age) => {
    const st = newLife(355, content);
    st.age = 46;
    applyFamily(st, { family: [{ add: 'partner' }] });
    st.age = age;
    return st;
  };
  check('ใบ 355 แฟนที่เจอตอน 46: ใบขอวัยดึกออกได้ที่ 47 และ 62 · ใบขอวัยหนุ่มสาวไม่ออก', whenOk(at(47), late) && whenOk(at(62), late) && !whenOk(at(63), late) && !whenOk(at(47), young));
  const wed = at(48);
  applyFamily(wed, byId.get('meet_ask_late_01').choices.find((c) => c.id === 'meet_late_register'));
  check('ใบ 355 ตอบรับใบขอวัยดึก = ได้คู่สมรส และใบขอไม่ออกซ้ำ', wed.kin.some((m) => m.role === 'spouse' && m.alive) && !whenOk(wed, late));
  const alone = newLife(355, content);
  alone.age = 48;
  applyFamily(alone, { family: [{ marry: 'partner' }] });
  check('ใบ 174 op marry ตอนไม่มีแฟน: ไม่สร้างคู่ลอย ไม่ได้ธง married', !alone.kin.some((m) => m.role === 'spouse') && !alone.flags.married);
}
// tld102 หนีตามกัน: ปุ่มตามเพศที่ใช้พูด · ผลสองฝั่ง · การ์ดขอขมาตามนัด 4–7 ปี เงียบเมื่อคู่หรือพ่อแม่ไม่อยู่ หรือเป็นคู่คนใหม่
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const ev = (id) => content.events.find((e) => e.id === id);
  const ASK = ['young_wedding_01', 'young_wedding_poor_01', 'young_wedding_rich_01', 'meet_ask_them_01', 'meet_ask_home_01', 'court_ask_them_ring_01'];
  const play = (id, sex, { orphan = false, before, wait = 4 } = {}) => {
    const st = newLife(7, content);
    st.sex = sex;
    st.identity = 'ตามเพศกำเนิด';
    st.age = 24;
    applyFamily(st, { family: [{ add: 'partner' }] });
    st.age = 26;
    for (const p of st.parents) Object.assign(p, { alive: !orphan, bond: 60 });
    Object.assign(st, { queue: [{ kind: 'eraEvent', ev: ev(id), age: 26 }], due: [] });
    st.done[id] = true;
    const card = E.nextCard(st);
    const show = ['elope_her', 'elope_him'].map((k) => !card.hidden?.[ev(id).choices.findIndex((c) => c.id === k)]);
    const i = ev(id).choices.findIndex((c) => c.id === (sex === 'หญิง' ? 'elope_her' : 'elope_him'));
    if (!show.some(Boolean)) return { card: card.id, show: show.join() };
    const was = { rel: st.relations, hap: st.happiness, mate: st.kin.find((m) => m.role === 'partner').bond, money: st.money };
    E.choose(st, i);
    const mate = st.kin.find((m) => m.role === 'spouse');
    const nom = st.scheduled.filter((x) => x.event.startsWith('elope_'));
    const got = { card: card.id, show: show.join(), wed: !!mate && !!st.flags.married, parent: st.parents.map((p) => p.bond - 60), mate: mate?.bond - was.mate, rel: Math.sign(st.relations - was.rel), money: st.money - was.money, nom: nom.map((x) => x.event).join(), gap: nom[0]?.age - 26 };
    st.scheduled = nom;
    nom[0].age = 26 + wait;
    before?.(st, mate);
    Object.assign(st, { age: 26 + wait, queue: [], due: [], advance: false, poolAge: 26 + wait, poolLeft: 0 });
    got.back = '';
    for (let k = 0; k < 20 && st.age === 26 + wait; k++) {
      const c = E.nextCard(st);
      if (c.id?.startsWith('elope_')) got.back = c.id;
      if (c.choices?.length) E.choose(st, 0);
    }
    return got;
  };
  const her = ASK.map((id) => play(id, 'หญิง'));
  const him = ASK.map((id) => play(id, 'ชาย'));
  check('tld102 ปุ่มท้ายลิสต์ เห็นเฉพาะของเพศตัวเอง ครบ 4 ใบ', ASK.every((id, i) => her[i].card === id && her[i].show === 'true,false' && him[i].show === 'false,true' && ev(id).choices.filter((c) => c.id?.startsWith('elope_')).map((c) => c.id).join() === 'elope_her,elope_him'), JSON.stringify([her, him].map((r) => r.map((x) => x.show))));
  check('tld102 หญิง: ได้แต่ง ไม่เสียเงิน ผูกพันพ่อแม่ −10 คู่ +8', her.every((r) => r.wed && r.money === 0 && r.parent.every((d) => d === -10) && r.mate === 8), JSON.stringify(her[0]));
  check('tld102 ชาย: ได้แต่ง ไม่เสียเงิน ความสัมพันธ์ลด พ่อแม่ไม่ขยับ', him.every((r) => r.wed && r.money === 0 && r.rel === -1 && r.parent.every((d) => d === 0)), JSON.stringify(him[0]));
  check('tld102 นัดขอขมา 4–7 ปี แล้วออกจริง คนละใบตามเพศ', her.every((r) => r.nom === 'elope_own_01' && r.back === r.nom) && him.every((r) => r.nom === 'elope_inlaw_01' && r.back === r.nom) && [...her, ...him].every((r) => r.gap >= 4 && r.gap <= 7), JSON.stringify([...her, ...him].map((r) => [r.gap, r.back])));
  check('tld102 หญิงที่พ่อแม่ไม่อยู่แล้ว: ไม่เห็นปุ่ม', ASK.every((id) => play(id, 'หญิง', { orphan: true }).show === 'false,false'));
  const orphaned = (st) => { for (const p of st.parents) p.alive = false; };
  const widowed = (st, m) => { m.alive = false; };
  const divorced = (st, m) => Object.assign(m, { status: 'divorced', left: true, leftAge: 27 });
  const remarried = (st, m) => { divorced(st, m); st.age = 29; applyFamily(st, { family: [{ add: 'spouse' }] }); };
  check('tld102 พ่อแม่ตายหมดก่อนถึงปีนัด: ใบของหญิงเงียบ ใบของชายยังออก', play(ASK[0], 'หญิง', { before: orphaned }).back === '' && play(ASK[0], 'ชาย', { before: orphaned }).back === 'elope_inlaw_01');
  check('tld102 คู่ตาย หย่า หรือแต่งใหม่ก่อนถึงปีนัด: เงียบทั้งสองเพศ', ['หญิง', 'ชาย'].every((s) => [widowed, divorced, remarried].every((f) => play(ASK[1], s, { before: f }).back === '')));
  const P = (id) => E.PATHS.findIndex((p) => p.id === id);
  const pre = content.events.filter((e) => e.scene === 'transfer' || e.scene === 'devaduta');
  const nodes = pre.flatMap((e) => e.choices.flatMap((c) => [c, ...(c.outcomes ?? [])]));
  check('ใบ tld112 ก่อนศาลป้าย neutral ล้วน', nodes.length > 50 && nodes.every((n) => !n.merit || n.merit.every((t) => t.cat === 'neutral')), `${nodes.length}`);
  const pleas = pre.filter((e) => e.scene === 'devaduta').flatMap((e) => e.choices.map((c) => c.plea ?? '-'));
  const count = (v) => pleas.filter((x) => x === v).length;
  check('ใบ tld112 ป้ายเทวทูต: สารภาพ 11 · ปฏิเสธ 8 · จำนวนข้อเท่าเดิม', count('confess') === 11 && count('deny') === 8 && pleas.length === 26, `${count('confess')}/${count('deny')}/${pleas.length}`);

  let k = 0;
  const life = () => {
    const { state } = playLife(mixSeed(1, 1070 + k), content, BOTS.สุ่ม);
    state.deeds = [
      { age: 12, text: 'เบา', bad: true, weight: 1 },
      { age: 20, text: 'หนักแรก', bad: true, weight: 9 },
      { age: 30, text: 'หนักหลัง', bad: true, weight: 9 },
      { age: null, text: 'หลังตาย', bad: true, weight: 99 },
      { age: 40, text: 'บุญ', bad: false, weight: 99 },
    ];
    return state;
  };
  // ตอบเทวทูตด้วยป้าย want (null = เฉย) · กรวดน้ำเลือกข้อแรก (ทาน)
  const drive = (st, want, { save } = {}) => {
    let af = E.startAfterlife(st);
    const results = [];
    let start = null, court = null, picked;
    let card = E.nextAfterCard(af);
    for (;;) {
      if (card.kind === 'result' && !card.loop) results.push(card.text);
      if (card.kind === 'scene' && card.loop && !start) { start = card.loop; court = { ...af.court }; }
      if (card.choices?.length) {
        let i = 0;
        if (card.scene === 'devaduta') i = Math.max(0, af.pending.choices.findIndex((c) => (c.plea ?? null) === want));
        if (card.scene === 'devaduta') picked = af.pending.choices[i].plea ?? null;
        E.chooseAfter(af, card.kind === 'path' ? P('reborn') : i);
        if (save && card.scene === 'devaduta') af = restore(snapshot({ st: af.st, af, card, ui: {} }, content), content).af;
      }
      if (card.done) return { af, results, start, court, picked };
      card = E.nextAfterCard(af);
    }
  };
  // บางใบไม่มีข้อเฉย — หาชีวิตที่ใบเทวทูตมีครบทั้งสามคำตอบ
  for (; k < 50; k++) if (['confess', 'deny', null].every((v) => drive(life(), v).picked === v)) break;
  const none = drive(life(), null), yes = drive(life(), 'confess'), no = drive(life(), 'deny');
  const gift = none.court.happiness;
  check('ใบ tld112 กรวดน้ำ: ข้อทานขยับสุขวง +5 ต่อระดับ', (gift === 5 || gift === 10) && !none.court.knowledge, JSON.stringify(none.court));
  check('ใบ tld112 สารภาพ สุข +10 ปัญญา +10 · ปฏิเสธ สุข −10', yes.court.happiness === gift + 10 && yes.court.knowledge === 10 && no.court.happiness === gift - 10 && !no.court.knowledge, `${JSON.stringify(yes.court)} ${JSON.stringify(no.court)}`);
  const base = E.LOOP.start[none.start.realm];
  const half = Math.round(none.af.st.knowledge * E.LOOP.inherit);
  const clamp = (v) => Math.max(0, Math.min(100, v));
  check('ใบ tld112 วงเริ่มจากค่าภูมิ + ค่าศาล', yes.start.happiness === clamp(base.happiness + gift + 10) && yes.start.knowledge === clamp(half + 10) && no.start.happiness === clamp(base.happiness + gift - 10), `${yes.start.happiness}/${yes.start.knowledge}/${no.start.happiness}`);
  check('ใบ tld112 ปฏิเสธ: พญายมเล่าบาปหนักสุดตอนมีชีวิต เสมอเอาอันแรก', no.results.some((t) => t.endsWith('ปฏิเสธหรือ ตอนอายุ 20 เจ้าหนักแรก')) && !yes.results.some((t) => t.includes('ปฏิเสธหรือ')), no.results.join(' | '));
  const clean = life();
  clean.deeds = [];
  check('ใบ tld112 ปฏิเสธโดยไม่มีบาป: พลิกสมุดไม่เจอ', drive(clean, 'deny').results.some((t) => t.endsWith('พญายมพลิกสมุดอยู่นาน ไม่เจอเรื่องที่จะค้าน')));
  // ร่วมกับวงหลังต่างโลก (ใบ 120): คำให้การเป็นของศาลชาติไทย ไม่บวกซ้ำกับวงของชาติต่างโลกที่จบทีหลัง
  const abroad = (want) => {
    const af = E.startAfterlife(life());
    for (let g = 0; g < 200; g++) {
      if (af.isekai?.step === 'tick' && !af.isekai.ending) Object.assign(af.isekai, { step: 'over', ending: { title: 'จบ' } });
      const card = E.nextAfterCard(af);
      if (card.loop) return { start: card.loop, court: af.court, from: !!af.from };
      if (!card.choices?.length) continue;
      const plea = card.scene === 'devaduta' ? af.pending.choices.findIndex((c) => (c.plea ?? null) === want) : 0;
      E.chooseAfter(af, card.kind === 'path' ? P('isekai') : Math.max(0, plea));
    }
    return null;
  };
  const [ay, an] = [abroad('confess'), abroad('deny')];
  check('ใบ tld112 × 120 วงหลังต่างโลกไม่บวกคำให้การของศาลชาติไทยซ้ำ', !!ay && !!an && ay.from && an.from && ay.court.happiness !== an.court.happiness && ay.start.happiness === an.start.happiness && ay.start.knowledge === an.start.knowledge, JSON.stringify([ay?.court, ay?.start.happiness, an?.court, an?.start.happiness]));
  const saved = drive(life(), 'confess', { save: true });
  check('ใบ tld112 เซฟกลางศาลโหลดแล้วค่าไม่หาย', JSON.stringify(saved.court) === JSON.stringify(yes.court), JSON.stringify(saved.court));
}

// ใบ 53 บรรทัดราคาเป็นเดือนของรายได้ (decisions 1215–1218)
{
  const content = loadContent();
  const worker = () => {
    const st = newLife(5300, content);
    st.age = 30; st.money = 1e9;
    st.occupation = 'farmer'; st.workFrom = 18;
    return st;
  };
  const st = worker();
  const pay = monthlyIncome(st);
  const word = (x) => priceWords(st, x);
  check('ใบ 53 ตัวควบคุม: คนทำงานมีรายได้', isWorking(st) && pay > 0, `${pay}`);
  check('ใบ 53 คำราคา: หลายเดือน · ครึ่งเดือน · ไม่ถึงครึ่ง',
    word(pay * 2) === '≈ 2 เดือนของรายได้คุณ' && word(pay) === '≈ 1 เดือนของรายได้คุณ' && word(pay * 0.6) === '≈ ครึ่งเดือนของรายได้คุณ' && word(pay * 0.2) === 'ไม่ถึงครึ่งเดือนของรายได้คุณ',
    [2, 1, 0.6, 0.2].map((k) => word(pay * k)).join(' | '));

  check('ใบ 53 ขอบคำราคา: 0.74 ครึ่งเดือน · 0.75 · 0.94 · 1 = หนึ่งเดือน',
    word(pay * 0.74) === '≈ ครึ่งเดือนของรายได้คุณ' && [0.75, 0.94, 1].every((k) => word(pay * k) === '≈ 1 เดือนของรายได้คุณ'),
    [0.74, 0.75, 0.94, 1].map((k) => word(pay * k)).join(' | '));

  const kid = newLife(5300, content);
  kid.age = 8;
  check('ใบ 53 ไม่มีรายได้: ไม่มีบรรทัด', priceWords(kid, 5000) === null);
  const retired = worker();
  Object.assign(retired, { workFrom: null, occupation: null, ladder: null, office: null, retireBase: 1000, pension: 500 });
  const pension = (retired.pension * retired.price) / 12;
  check('ใบ 53 เกษียณ: หารด้วยบำนาญจริง', !isWorking(retired) && priceWords(retired, pension * 3) === '≈ 3 เดือนของรายได้คุณ', `${priceWords(retired, pension * 3)}`);
  retired.pension = 0;
  check('ใบ 53 เกษียณไม่มีบำนาญ: ไม่มีบรรทัด', priceWords(retired, 5000) === null);

  // ยอดในบรรทัดต้องตรงกับยอดที่หักจริงตอนกด — ทั้งการ์ดปกติและการ์ดกองสุ่มที่ผลถูกหรี่
  for (const [name, extra] of [['การ์ดปกติ', { era: true }], ['การ์ดกองสุ่ม', { weight: 1 }]]) {
    const s = worker();
    const ev = { id: 'tld53_probe', category: 'work_money', type: 'A', title: 'x', text: 'x', ...extra, choices: [{ text: 'จ่าย', effects: { money: { unit: 'income_x', amount: -5 } } }, { text: 'ไม่จ่าย', effects: {} }] };
    s.pending = ev;
    const line = choicePriceWords(s, 0);
    const before = s.money;
    const income = monthlyIncome(s);
    choose(s, 0);
    const paid = before - s.money;
    check(`ใบ 53 ${name}: บรรทัดตรงกับยอดที่หัก`, paid >= income && line === priceWords({ ...s, pending: null }, paid), `${line} · หัก ${Math.round(paid)} · รายได้ ${Math.round(income)}`);
    check(`ใบ 53 ${name}: ปุ่มที่ไม่จ่ายไม่มีบรรทัด`, choicePriceWords({ ...s, pending: ev }, 1) === null);
  }
}

// ใบ 52 ตลาดในชีวิต
{
  const content = loadContent();
  const shopper = (money = 1e9) => {
    const st = newLife(5200, content);
    st.age = 30; st.money = money;
    return st;
  };

  const st = shopper();
  const price = shopList52(st).find((r) => r.id === 'fit').price;
  const health = (st.health = 50);
  shopBuy52(st, 'fit');
  check('ใบ 52 ซื้อ: หักเงินตามราคา · ค่าขึ้น · ถือของ', st.money === 1e9 - price && st.health > health && st.market.fit.end === 31, `${st.money} · ${st.health}`);
  let twice = '';
  try { shopBuy52(st, 'fit'); } catch (e) { twice = e.message; }
  check('ใบ 52 ซื้อซ้ำก่อนปีสุดท้ายไม่ได้', twice === 'มีอยู่แล้ว', twice);
  st.age = 31; marketExpire(st); marketSee(st);
  const lastYear = shopList52(st).find((r) => r.id === 'fit');
  st.age = 32; marketExpire(st);
  check('ใบ 52 หมดอายุ: ปีสุดท้ายยังถือและซื้อต่อได้ ปีถัดไปหาย', lastYear.have && lastYear.can && lastYear.left === 0 && !st.market.fit);

  const broke = shopper(0);
  let short = '';
  try { shopBuy52(broke, 'fit'); } catch (e) { short = e.message; }
  check('ใบ 52 เงินไม่พอ: ซื้อไม่ได้ ไม่สร้างช่อง', short === 'เงินไม่พอ' && !broke.market && broke.money === 0, short);

  const kid = shopper();
  kid.age = 8;
  check('ใบ 52 ก่อนถึงช่วงวัย: ตลาดว่าง', shopList52(kid).length === 0);

  const ins = shopper();
  shopBuy52(ins, 'hins');
  const sameYear = [marketInsured(ins), marketDoctorMult(ins)];
  ins.age = 31;
  check('ใบ 52 ประกันสุขภาพ: คุ้มครองปีถัดไป ค่าหมอลด', !sameYear[0] && sameYear[1] === 1 && marketInsured(ins) && marketDoctorMult(ins) === content.market.items.hins.doctor_mult);

  const checkup = shopper();
  shopBuy52(checkup, 'check');
  check('ใบ 52 ตรวจสุขภาพ: เส้นเตือนสูงขึ้น', marketWarnLine(checkup, WARN.human) === content.market.items.check.warn_line, `${marketWarnLine(checkup, WARN.human)}`);

  const rider = shopper();
  const road = riskOf52(rider, 'road');
  shopBuy52(rider, 'bike');
  check('ใบ 52 มอเตอร์ไซค์: เสี่ยงถนนและรายได้ตามค่าในรายการ', Math.abs(riskOf52(rider, 'road') / road - content.market.items.bike.risk.road) < 1e-9 && marketIncomeMult(rider) === content.market.items.bike.income);
  rider.age = 38; marketExpire(rider); marketSee(rider);
  rider.age = 39; marketExpire(rider);
  check('ใบ 52 มอเตอร์ไซค์หมดอายุ: ความเสี่ยงหาย', riskOf52(rider, 'road') === road && !rider.marketRisk);

  // ประกันชีวิต: สองชีวิต seed เดียวกัน ต่างกันแค่ซื้อหรือไม่ซื้อ
  const dieWith = (buy) => {
    const s = shopper();
    addMember(s, 'spouse', { born: s.birthYear + 2, sex: 'หญิง' });
    const before = s.money;
    if (buy) shopBuy52(s, 'lins');
    s.money = before;
    s.age = 31;
    const sum = s.market?.lins.sum ?? 0;
    dieMidYear(s, 'training');
    let card = nextCard(s);
    for (let k = 0; k < 20 && card.kind !== 'death'; k++) {
      if (card.choices?.length) choose(s, openChoices(card)[0]);
      card = nextCard(s);
    }
    return { s, card, sum };
  };
  const bare = dieWith(false), covered = dieWith(true);
  check('ใบ 52 ประกันชีวิต: จ่ายเข้ามรดกและบอกบนการ์ดตาย', covered.sum > 0 && covered.s.estate.money - bare.s.estate.money === covered.sum && !!covered.card.insured && !bare.card.insured, `${covered.sum} · ${covered.s.estate.money - bare.s.estate.money}`);

  // ซื้อขณะการ์ดเตือนเปิดอยู่ แล้วเงินเหลือไม่พอค่าหมอ
  const warnAt = (money) => {
    const s = shopper(money);
    s.health = 15; s.lowWarned = true;
    s.queue.unshift(humanWarnCard(s.age, 'x'));
    return { s, card: nextCard(s) };
  };
  const fee = warnAt(0).card.moneyGap[1];
  const open = warnAt(fee + 1);
  const wasOpen = !open.card.locked?.[1];
  shopBuy52(open.s, 'fit');
  shopRefresh(open.s, open.card);
  check('ใบ 52 ซื้อขณะการ์ดเปิด: ปุ่มหมอล็อกตามเงินที่เหลือ', wasOpen && open.card.locked[1] === 'เงินไม่พอ' && open.card.moneyGap[1] > 0, JSON.stringify([wasOpen, open.card.locked, open.card.moneyGap]));

  // ซื้อทุกอย่างทั้งก่อนจั่วและขณะการ์ดเปิด: ปุ่มที่จอเห็นว่ากดได้ต้องกดได้จริง
  let midBuys = 0, err = '';
  for (let seed = 1; seed <= 20 && !err; seed++) {
    const bot = (c, rng, s) => {
      if (s.pending && !s.dead && !s.trip && !s.court) {
        const had = s.money;
        botMarket(s, 'all');
        if (s.money !== had) { midBuys++; shopRefresh(s, c); }
      }
      return c.choices ? random(c, rng) : 0;
    };
    bot.market = (s) => botMarket(s, 'all');
    try { playLife(mixSeed(0x52, seed), content, bot); } catch (e) { err = `seed ${seed}: ${e.message}`; }
  }
  check('ใบ 52 ซื้อขณะการ์ดเปิดแล้ว choose ไม่ throw', !err && midBuys > 0, err || `ซื้อกลางการ์ด ${midBuys} ครั้ง`);

  // บอทที่ไม่ประกาศ market ไม่มีช่องตลาดใน state
  const plain = playLife(5201, content, BOTS['สายสุขภาพ']).state;
  check('ใบ 52 บอทด่านไม่ซื้อ', !plain.market && !plain.marketRisk);

  // ฐานรายได้หลังเกษียณไม่รวมตัวคูณของตลาด — ค่าตอบแทนตำแหน่งไม่ถูกคูณ จึงหารยอดรวมไม่ได้
  const { setOffice, applyEffects } = await import('../src/engine/index.mjs');
  const steps = content.era.careers.office.steps;
  const offices = [null, 'ส.ส.', 'นายก อบต.', steps.at(-1).name];
  const bases = (name, buy) => {
    const at59 = () => {
      const s = shopper();
      s.age = 59; s.workFrom = 20; s.occupation = 'labor';
      if (name) setOffice(s, steps.findIndex((x) => x.name === name));
      if (buy) { shopBuy52(s, 'tool'); shopBuy52(s, 'bike'); }
      return s;
    };
    const card = at59(), year = at59();
    applyEffects(card, { retire: true });
    stepYear(year);
    return [card.retireBase, year.retireBase];
  };
  for (const name of offices) {
    const bare = bases(name, false), owned = bases(name, true);
    check(`ใบ 52 เกษียณ: ของในตลาดไม่ขยับฐานรายได้ (${name ?? 'ไม่มีตำแหน่ง'})`, bare.every((v, i) => v !== 0 && Math.abs(owned[i] / v - 1) < 1e-9), `ไม่ถือ ${bare.map(Math.round)} · ถือ ${owned.map(Math.round)}`);
  }
}

// tld 75 ต้มยาสมุนไพรเอง
{
  const content = loadContent();
  const { toll, brew } = content.market.items.herb;
  check('tld 75 ด่านฝีมืออยู่ในทะเบียน: ทักษะสมุนไพร ขั้นชำนาญ', content.craft.skills[brew.skill]?.name === 'สมุนไพร' && content.craft.levels[brew.rank - 1].word === 'ชำนาญ', JSON.stringify(brew));
  const at30 = () => {
    const st = newLife(7500, content);
    st.age = 30; st.money = 0; st.health = 50;
    return st;
  };
  const row = (st) => shopList52(st).find((r) => r.id === 'herb');
  const tryBrew = (st) => { try { shopBrew75(st, 'herb'); } catch (e) { return e.message; } return ''; };
  const pass = (st) => { st.age += 1; marketExpire(st); marketSee(st); };
  // เซฟเก่า: มีวิชาอื่นอยู่แล้วแต่ไม่มีช่อง herb
  const old = at30();
  old.craft = { sel: null, yrs: { cook: 8 }, last: { cook: 29 } };
  check('tld 75 เซฟเก่าไม่มีทักษะที่ 6: ปุ่มล็อก ต้มไม่ได้ ซื้อได้เหมือนเดิม', row(old).brew === false && row(old).can && tryBrew(old) !== '' && !old.market, JSON.stringify([row(old), old.market]));
  const two = at30();
  train75(two, 'herb');
  for (let i = 0; i < 2; i++) { year75(two); two.age += 1; }
  const short = row(two).brew;
  year75(two);
  two.age += 1;
  check('tld 75 ฝึกสองปียังไม่ได้ ปีที่สามต้มได้', short === false && row(two).brew === true, JSON.stringify([short, two.craft]));
  const free = tryBrew(two);
  check('tld 75 ต้มเองได้แม้ไม่มีเงิน ไม่หักเงิน หลอดขึ้น', free === '' && two.money === 0 && two.health > 50 && two.market.herb.end === two.age + 1, JSON.stringify([free, two.money, two.health]));
  two.money = 1e9;
  check('tld 75 ปีเดียวกันต้มซ้ำหรือซื้อซ้ำไม่ได้', !row(two).can && tryBrew(two) !== '');
  const mix = at30();
  mix.money = 1e9;
  mix.craft = { sel: null, yrs: { herb: 3 }, last: { herb: 29 } };
  const chronic = [];
  for (let i = 0; i < toll.after; i++) {
    if (i % 2) shopBuy52(mix, 'herb');
    else shopBrew75(mix, 'herb');
    chronic.push(mix.chronic.health ?? 0);
    pass(mix);
    mix.craft.last.herb = mix.age - 1;
  }
  check('tld 75 ยาต้มกับยาซื้อนับปีกินติดรวมกัน', chronic.slice(0, -1).every((c) => c === 0) && chronic.at(-1) < 0, chronic.join());
  const rusty = at30();
  rusty.craft = { sel: null, yrs: { herb: 3 }, last: { herb: 30 - content.craft.rust_years } };
  check('tld 75 สนิมลดต่ำกว่าชำนาญ = ต้มไม่ได้', row(rusty).brew === false);
  check('tld 75 ของอื่นในตลาดไม่มีปุ่มต้ม', shopList52(two).filter((r) => r.id !== 'herb').every((r) => r.brew === undefined));
}

// ใบ 54 ยาสมุนไพรบำรุง
{
  const content = loadContent();
  const after = content.market.items.herb.toll.after;
  const eater = () => {
    const st = newLife(5400, content);
    st.age = 30; st.money = 1e9; st.health = 50;
    return st;
  };
  // กินหนึ่งปีแล้วข้ามไปปีถัดไปแบบที่ stepYear หมดอายุของ
  const eat = (st) => {
    const health = st.health, chronic = st.chronic.health ?? 0, due = st.due.length;
    shopBuy52(st, 'herb');
    const got = { gain: st.health - health, chronic: (st.chronic.health ?? 0) - chronic, lines: st.due.slice(due).map((c) => c.text) };
    st.age += 1;
    marketExpire(st);
    marketSee(st);
    return got;
  };
  const st = eater();
  const years = Array.from({ length: after + 3 }, () => eat(st));
  const well = years.slice(0, after - 1), sick = years.slice(after - 1);
  check('ใบ 54 ก่อนถึงเกณฑ์: หลอดขึ้น ไม่มีค่าเรื้อรัง ไม่มีการ์ด', well.every((y) => y.gain > 0 && y.chronic === 0 && !y.lines.length), JSON.stringify(well));
  check('ใบ 54 ถึงเกณฑ์: หลอดไม่ขึ้นอีก · ค่าเรื้อรังชีวิตลงปีละ 1 จนเพดาน', sick.every((y) => y.gain === 0) && sick.map((y) => y.chronic).join() === '-1,-1,-1,0' && st.chronic.health === -3, JSON.stringify(sick));
  check('ใบ 54 การ์ดเตือนออกครั้งเดียว ปีที่เริ่มเสีย', sick[0].lines.join() === content.market.items.herb.toll.text && sick.slice(1).every((y) => !y.lines.length));
  const gap = eater();
  for (let i = 0; i < after - 1; i++) eat(gap);
  gap.age += 1;
  marketExpire(gap);
  const back = eat(gap);
  check('ใบ 54 เว้นหนึ่งปีแล้วเริ่มนับใหม่', back.gain > 0 && back.chronic === 0, JSON.stringify(back));
  const card = content.events.find((e) => e.choices?.some((c) => c.effects?.market === 'herb'));
  const given = eater();
  applyEffects54(given, card.choices.find((c) => c.effects?.market === 'herb').effects);
  const once = given.health;
  let twice = '';
  try { shopBuy52(given, 'herb'); } catch (e) { twice = e.message; }
  // บอทด่าน 3b เลี่ยงยา: เทียบชีวิตชุดเดียวกันกับบอทสุ่มที่ประกาศ seek
  const isHerb = (id, i) => content.events.find((e) => e.id === id)?.choices[i]?.effects?.market === 'herb';
  const ate = (bot) => {
    let reached = 0, took = 0;
    for (let i = 0; i < 200; i++) {
      const { state } = playLife(mixSeed(54, i), content, bot);
      const at = state.log.filter((l) => l.id === card.id);
      reached += at.length;
      took += at.filter((l) => isHerb(l.id, l.choice)).length;
    }
    return { reached, took };
  };
  const avoid = ate(BOTS.สุ่ม), seek = ate(withHealth(random, 'seek'));
  check('ใบ 54 บอทเลี่ยงทางสุขภาพไม่กดยาจากการ์ด บอท seek ยังกด', avoid.reached > 0 && avoid.took === 0 && seek.took > 0, `avoid ${avoid.took}/${avoid.reached} · seek ${seek.took}/${seek.reached}`);
  check('ใบ 54 ยาจากการ์ดนับเป็นปีที่กิน ซื้อซ้ำปีเดียวกันไม่ได้', given.market.herb.end === 31 && once > 50 && twice === 'มีอยู่แล้ว', `${once} · ${twice}`);
  const bought = eater();
  shopBuy52(bought, 'herb');
  const dosed = bought.health;
  applyEffects54(bought, { market: 'herb' });
  check('ใบ 54 ซื้อแล้วการ์ดให้ซ้ำปีเดียวกัน: หลอดไม่บวกสองรอบ', dosed > 50 && bought.health === dosed && bought.market.herb.end === 31, `${dosed} → ${bought.health}`);
  const fifth = eater();
  for (let i = 0; i < after - 1; i++) eat(fifth);
  const was = { health: fifth.health, due: fifth.due.length };
  applyEffects54(fifth, { market: 'herb' });
  check('ใบ 54 การ์ดให้ยาปีที่ถึงเกณฑ์: ลงโทษและออกการ์ดเตือน หลอดไม่ขึ้น', fifth.chronic.health === -1 && fifth.health <= was.health && fifth.due.slice(was.due).map((c) => c.text).join() === content.market.items.herb.toll.text, JSON.stringify([was.health, fifth.health, fifth.chronic.health]));

  const worn = eater();
  shopBuy52(worn, 'herb');
  const end = worn.market.herb.end;
  let repairs = 0;
  for (let k = 0; k < 200 && !worn.dead && worn.age <= end; k++) {
    worn.health = 100;
    const c = nextCard(worn);
    if (worn.pending?.repair) repairs++;
    if (c.kind === 'death') break;
    if (c.choices?.length) choose(worn, openChoices(c)[0]);
  }
  check('ใบ 54 ยาไม่มีใบซ่อม (ของกินหมดใน 1 ปี)', worn.age > end && repairs === 0, `อายุ ${worn.age} · หมด ${end} · ใบซ่อม ${repairs}`);

  // ตัวโหลดต้องตีกลับ toll ผิดรูป — เขียนสำเนาที่แก้ทีละข้อลง temp
  const source = readFileSync(new URL('../content/rules/market.yaml', import.meta.url), 'utf8');
  const tmp = join(tmpdir(), `market-toll-${process.pid}.yaml`);
  const rejects = (from, to) => {
    const broken = source.replace(from, to);
    writeFileSync(tmp, broken);
    try { loadMarket(pathToFileURL(tmp).href); return false; } catch (e) { return broken !== source && /herb\.toll/.test(e.message); }
  };
  const caught = [rejects(/after: \d+/, 'after: 1'), rejects('chronic: {health: -1}', 'chronic: {health: 1}'), rejects(/(\n\s+text: )"ต้มยา[^"]*"/, '$1""')];
  unlinkSync(tmp);
  check('ใบ 54 ตัวโหลดตีกลับ toll ผิดรูป (after · chronic · text)', caught.every(Boolean), JSON.stringify(caught));
}

// ใบ 465 ปีที่ไม่มีการ์ดไม่นับว่าขาด
{
  const content = loadContent();
  const holder = (id) => {
    const st = newLife(6500, content);
    st.age = 30; st.money = 1e9; st.health = 50;
    shopBuy52(st, id);
    return st;
  };
  const turn = (st, card) => { st.age += 1; marketExpire(st); if (card) marketSee(st); };

  const st = holder('fit');
  const was = [st.money, st.health];
  for (let i = 0; i < 6; i++) turn(st, false);
  const row = shopList52(st).find((r) => r.id === 'fit');
  check('ใบ 465 ปีเงียบติดกัน: ของยังอยู่ ต่อได้ ไม่คิดเงิน ไม่ให้ผลซ้ำ', row.have && row.can && row.left === 0 && st.money === was[0] && st.health === was[1], JSON.stringify([row.left, st.money - was[0], st.health - was[1]]));
  marketSee(st);
  turn(st, true);
  check('ใบ 465 ปีที่มีการ์ดแล้วไม่ต่อ: ของหมด', !st.market.fit);

  const renew = holder('fit');
  turn(renew, false); turn(renew, true);
  shopBuy52(renew, 'fit');
  check('ใบ 465 ต่อหลังปีเงียบ: อายุนับจากปีที่ต่อ', renew.market.fit.end === renew.age + content.market.items.fit.years, `${renew.age} → ${renew.market.fit.end}`);

  const ins = holder('hins');
  turn(ins, false); turn(ins, false);
  check('ใบ 465 ประกันคุ้มครองต่อในปีที่ยืด', marketInsured(ins) && ins.age === 32);

  // ปีเงียบคั่นทุกครั้งที่กิน: โทษมาครั้งที่ after พอดี ไม่ใช่ตามจำนวนปีที่ถือ
  const after = content.market.items.herb.toll.after;
  const herb = holder('herb');
  const since = herb.market.herb.since;
  const sick = [herb.chronic.health ?? 0];
  for (let i = 1; i < after; i++) {
    turn(herb, false); turn(herb, true);
    shopBuy52(herb, 'herb');
    sick.push(herb.chronic.health ?? 0);
  }
  check('ใบ 465 ยาข้ามปีเงียบ: ไม่ขาดช่วง และปีเงียบไม่นับเป็นปีที่กิน', herb.market.herb.since === since && sick.slice(0, -1).every((v) => v === 0) && sick.at(-1) === -1, sick.join());

  // ปีที่หายไปต่างโลกเดินด้วย stepYear โดยไม่มีการ์ดของชาติไทย
  const away = holder('fit');
  for (let i = 0; i < 3; i++) { away.health = 100; stepYear(away, true); }
  check('ใบ 465 ปีที่ไปต่างโลก: ของยังอยู่ตอนกลับ', away.age === 33 && away.market.fit?.end === 33, `${away.age} · ${away.market.fit?.end}`);
  away.trip = { step: 'x' };
  const tripSeen = away.marketSeen;
  try { nextCard(away); } catch { /* ทริปจำลองไม่มีเนื้อหา สนแค่ช่องปีที่เห็นการ์ด */ }
  check('ใบ 465 การ์ดต่างโลกไม่นับว่าได้โอกาสต่อ', away.marketSeen === tripSeen && away.marketSeen < away.age);

  // เซฟเก่าไม่มีช่อง marketSeen และบันทึกตอนการ์ดค้างจอเสมอ
  const old = holder('fit');
  turn(old, true);
  delete old.marketSeen;
  turn(old, true);
  const next = holder('fit');
  delete next.marketSeen;
  turn(next, false); turn(next, true);
  check('ใบ 465 เซฟเก่า: ปีที่บันทึกนับว่ามีการ์ด ปีเงียบหลังจากนั้นยืด', !old.market.fit && !!next.market.fit);

  // เดินปีจริง: ของที่หายไประหว่างการ์ดสองใบต้องเป็นของที่ใบก่อนหน้าอยู่ปีสุดท้ายแล้วเท่านั้น
  let silent = 0, stretched = 0, err = '';
  for (let seed = 1; seed <= 12 && !err; seed++) {
    let held = {}, last = null;
    const bot = (c, rng) => (c.choices ? random(c, rng) : 0);
    bot.market = (s) => {
      if (shopList52(s).length) { s.money = Math.max(s.money, 1e9); botMarket(s, 'all'); }
      held = Object.fromEntries(Object.entries(s.market ?? {}).map(([id, h]) => [id, h.end]));
    };
    const see = (card, s) => {
      if (s.dead || !shopList52(s).length) return;
      for (const [id, end] of Object.entries(held)) {
        if (last === null || end <= last || end >= s.age) continue;
        if (s.market?.[id]) stretched++; else silent++;
      }
      last = s.age;
    };
    try { playLife(mixSeed(0x465, seed), content, bot, see); } catch (e) { err = `seed ${seed}: ${e.message}`; }
  }
  check('ใบ 465 เดินปีจริง: ไม่มีของหมดเองก่อนได้โอกาสต่อ', !err && silent === 0 && stretched > 0, err || `หมดเอง ${silent} · ยืด ${stretched}`);

  const plain = playLife(6501, content, BOTS['สายสุขภาพ']).state;
  check('ใบ 465 ชีวิตที่ไม่ถือของไม่มีช่องใหม่ใน state', !plain.market && plain.marketSeen === undefined);
}
// ใบ 176 (decisions 1057–1059): งานแต่งตามภาค/ศาสนา เป็นปุ่มท้ายใบขอแต่ง
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const ev = (id) => content.events.find((e) => e.id === id);
  const CARDS = ['young_wedding_01', 'young_wedding_poor_01', 'young_wedding_rich_01', 'meet_ask_them_01', 'meet_ask_us_01', 'meet_ask_home_01', 'meet_ask_paper_01', 'court_ask_them_ring_01', 'court_ask_us_dinner_01', 'court_ask_us_plain_01', 'court_ask_them_paper_01'];
  const WHO = [['ตะวันออกเฉียงเหนือ', 'พุทธ', 'wed_khwan_isan'], ['ตะวันออกเฉียงเหนือ', 'อื่น ๆ', 'wed_khwan_isan'], ['เหนือ', 'พุทธ', 'wed_khwan_north'], ['เหนือ', 'อื่น ๆ', 'wed_khwan_north'], ['ใต้', 'อิสลาม', 'wed_nikah'], ['เหนือ', 'อิสลาม', 'wed_nikah'], ['ตะวันออกเฉียงเหนือ', 'คริสต์', 'wed_church'], ['กลาง', 'พุทธ', ''], ['ตะวันออกเฉียงเหนือ', 'อิสลาม', 'wed_nikah'], ['เหนือ', 'คริสต์', 'wed_church'], ['ใต้', 'พุทธ', ''], ['กลาง', 'อื่น ๆ', '']];
  const run = (id, region, religion) => {
    const st = newLife(7, content);
    st.age = 24;
    applyFamily(st, { family: [{ add: 'partner' }] });
    Object.assign(st, { age: 26, region, religion, queue: [{ kind: 'eraEvent', ev: ev(id), age: 26 }], due: [] });
    st.done[id] = true;
    const card = E.nextCard(st);
    const seen = ev(id).choices.map((c, i) => [c.id, i]).filter(([k, i]) => k.startsWith('wed_') && !card.hidden?.[i]);
    if (seen.length) E.choose(st, seen[0][1]);
    return { id, got: seen.map(([k]) => k).join(), wed: !!st.flags.married && !!st.kin.find((m) => m.role === 'spouse') };
  };
  const bad = CARDS.flatMap((id) => WHO.map(([region, religion, want]) => ({ region, religion, want, ...run(id, region, religion) })))
    .filter((r) => r.got !== r.want || r.wed !== !!r.want);
  check('ใบ 176 ทุกใบขอ: แต่ละภาค/ศาสนาเห็นปุ่มของตัวเองปุ่มเดียว กดแล้วได้แต่ง · นอกกลุ่มไม่เห็น', bad.length === 0, JSON.stringify(bad.slice(0, 4)));
  const asker = ['meet_ask_us_01', 'court_ask_us_dinner_01', 'court_ask_us_plain_01'];
  const lead = (id) => [...new Set(ev(id).choices.filter((c) => c.id.startsWith('wed_')).map((c) => c.text.split(' ')[0]))].join();
  check('ใบ 176 ใบที่ผู้เล่นเป็นฝ่ายขอขึ้นต้น "ขอ" · ใบที่ถูกขอขึ้นต้น "ตกลง"', CARDS.every((id) => lead(id) === (asker.includes(id) ? 'ขอ' : 'ตกลง')), CARDS.map((id) => `${id}:${lead(id)}`).join(' '));
}

// ใบ 176 หญิงข้ามเพศแต่งกับคู่ชาย: ไม่เห็นนิกาห์/โบสถ์ · คนอื่นศาสนาเดียวกันยังเห็น · ซ่อน ไม่ลบ
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const CARDS = content.events.filter((e) => e.choices?.some((c) => c.id === 'wed_nikah'));
  const RITE = { อิสลาม: 'wed_nikah', คริสต์: 'wed_church' };
  const weds = (c) => [c, ...(c.outcomes ?? [])].some((x) => x.sets_flags?.includes('married') || (x.family ?? []).some((f) => f.marry));
  const look = (ev, religion, sex, identity, money = 1e9) => {
    const st = newLife(7, content);
    Object.assign(st, { age: 24, sex, identity, religion });
    applyFamily(st, { family: [{ add: 'partner' }] });
    Object.assign(st, { age: 26, money, queue: [{ kind: 'eraEvent', ev, age: 26 }], due: [] });
    st.done[ev.id] = true;
    const card = E.nextCard(st);
    const i = ev.choices.findIndex((c) => c.id === RITE[religion]);
    const ways = ev.choices.filter((c, j) => weds(c) && !card.hidden?.[j] && !card.locked?.[j]).map((c) => c.id);
    return { ways, id: ev.id, religion, sex, shown: !card.hidden?.[i], size: card.choices.length === ev.choices.length, mate: st.kin.find((m) => m.role === 'partner')?.sex };
  };
  const all = (sex, identity) => CARDS.flatMap((ev) => Object.keys(RITE).map((religion) => look(ev, religion, sex, identity)));
  const trans = all('ชาย', 'หญิงข้ามเพศ');
  check('ใบ 176 หญิงข้ามเพศคู่ชาย: ไม่เห็นนิกาห์/โบสถ์ ครบ 11 ใบ', CARDS.length === 11 && trans.every((r) => r.mate === 'ชาย' && !r.shown), JSON.stringify(trans.filter((r) => r.shown).slice(0, 3)));
  check('ใบ 176 หญิงข้ามเพศ: ปุ่มถูกซ่อน ไม่ถูกลบ (เลขลำดับในเซฟเท่าเดิม)', trans.every((r) => r.size));
  const others = [...all('ชาย'), ...all('หญิง')];
  const broke = CARDS.flatMap((ev) => Object.keys(RITE).map((religion) => look(ev, religion, 'ชาย', 'หญิงข้ามเพศ', 0)));
  check('ใบ 176 หญิงข้ามเพศคู่ชาย ไม่มีเงินเลย: ทุกใบยังเหลือทางแต่ง', broke.every((r) => r.ways.length >= 1), JSON.stringify(broke.filter((r) => !r.ways.length).slice(0, 4)));
  check('ใบ 176 คนอื่นศาสนาเดียวกันยังเห็นนิกาห์/โบสถ์', others.every((r) => r.shown), JSON.stringify(others.filter((r) => !r.shown).slice(0, 3)));
}

// tld177 คลุมถุงชน: แต่งกับคนที่ผู้ใหญ่พามาเท่านั้น แม้มีคนจีบที่มาทีหลัง
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const ev = (id) => content.events.find((e) => e.id === id);
  const show = (st, id) => {
    Object.assign(st, { queue: [{ kind: 'eraEvent', ev: ev(id), age: st.age }], due: [] });
    st.done[id] = true;
    return E.nextCard(st);
  };
  const pressed = (st, id, choice) => {
    show(st, id);
    E.choose(st, ev(id).choices.findIndex((c) => c.id === choice));
  };
  const met = () => {
    const st = newLife(7, content);
    st.age = 24;
    pressed(st, 'wed_arr_meet_01', 'arr_yes');
    const brought = st.kin.find((m) => m.role === 'courter');
    st.age = 25;
    applyFamily(st, { family: [{ add: 'courter' }] });
    return { st, brought, other: st.kin.findLast((m) => m.role === 'courter') };
  };
  const day = ev('wed_arr_day_01');
  const a = met();
  check('tld177 ตอบรับ: ติดธงคนที่พามา + นัดวันแต่ง · คนจีบอื่นไม่ติดธง', a.brought.arranged === true && a.other !== a.brought && a.other.arranged === undefined && a.st.scheduled.some((x) => x.event === day.id));
  check('tld177 ใบวันแต่งผ่านเงื่อนไขเมื่อคนนั้นยังอยู่', whenOk(a.st, day.when));
  pressed(a.st, day.id, 'arr_small');
  check('tld177 แต่งกับคนที่พามา ไม่ใช่คนจีบคนล่าสุด · ได้ธง married · ไม่ค้างขั้นจีบ', a.brought.role === 'spouse' && a.other.role === 'courter' && a.st.flags.married && a.brought.stage === undefined && a.brought.due === undefined);
  const b = met();
  pressed(b.st, day.id, 'arr_cancel');
  check('tld177 ยกเลิก: หลุดเฉพาะคนที่พามา', b.brought.left === true && !b.other.left);
  check('tld177 คนที่พามาหลุดแล้ว: เหลือคนจีบอื่นก็ไม่ผ่านเงื่อนไข', !whenOk(b.st, day.when));
}

// tld177 ปุ่มยุค: โผล่ตามปี กดแล้วแต่งกับแฟน
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const CARDS = ['meet_ask_them_01', 'meet_ask_us_01', 'meet_ask_home_01', 'meet_ask_paper_01', 'court_ask_them_ring_01', 'court_ask_us_dinner_01', 'court_ask_us_plain_01', 'court_ask_them_paper_01', 'young_wedding_01', 'young_wedding_poor_01', 'young_wedding_rich_01'];
  const YEARS = [[2554, ''], [2555, 'era_prewed'], [2560, 'era_prewed,era_live'], [2563, 'era_prewed,era_live,era_covid'], [2565, 'era_prewed,era_live']];
  const run = (id, year, pick) => {
    const ev = content.events.find((e) => e.id === id);
    const st = newLife(7, content);
    st.age = 24;
    applyFamily(st, { family: [{ add: 'partner' }] });
    Object.assign(st, { age: 26, birthYear: year - 26, money: 1e9, queue: [{ kind: 'eraEvent', ev, age: 26 }], due: [] });
    st.done[id] = true;
    const card = E.nextCard(st);
    const seen = ev.choices.map((c, i) => [c.id, i]).filter(([k, i]) => k.startsWith('era_') && !card.hidden?.[i]);
    const hit = seen.find(([k]) => k === pick);
    if (hit) E.choose(st, hit[1]);
    return { id, year, got: seen.map(([k]) => k).join(), wed: !!st.flags.married && !!st.kin.find((m) => m.role === 'spouse') };
  };
  const seenBad = CARDS.flatMap((id) => YEARS.map(([year, want]) => ({ want, ...run(id, year) }))).filter((r) => r.got !== r.want);
  check('tld177 ปุ่มยุค 11 ใบขอ: โผล่ตามปี', seenBad.length === 0, JSON.stringify(seenBad.slice(0, 4)));
  const wedBad = CARDS.flatMap((id) => ['era_prewed', 'era_live', 'era_covid'].map((pick) => ({ pick, ...run(id, 2563, pick) }))).filter((r) => !r.wed);
  check('tld177 ปุ่มยุค กดแล้วได้แต่งทุกใบ', wedBad.length === 0, JSON.stringify(wedBad.slice(0, 4)));
}

// ใบ 87: ข่าวน้ำท่วมใหญ่เล่าตามสื่อของปีเกมและภาคที่อยู่ · เหตุอื่นใช้ข้อความเดิม
{
  const { eraStory } = await import('../src/engine/intro.mjs');
  const content = loadContent();
  const { media, events } = content.era;
  const flood = events.find((e) => e.id === 'great_flood');
  const NEAR = ['กลาง', 'กรุงเทพฯ และปริมณฑล'];
  const tell = (e, year, region) => eraStory({ birthYear: year - 30, age: 30, region, ses: 'central', province: 'ลพบุรี' }, e, media);
  const slots = [[2537, 'tv'], [2538, 'net'], [2555, 'net'], [2556, 'phone']];
  const off = slots.filter(([y, m]) => NEAR.some((r) => tell(flood, y, r) !== flood.news[m].near) || ['เหนือ', 'ใต้'].some((r) => tell(flood, y, r) !== flood.news[m].far));
  check('ใบ 87 สื่อเปลี่ยนที่ 2538 กับ 2556 · กลางและกรุงเทพฯ ปริมณฑลได้ข้อความในพื้นที่', off.length === 0, off.join(' '));
  check('ใบ 87 หกช่องข้อความไม่ซ้ำกัน', new Set(['tv', 'net', 'phone'].flatMap((m) => [flood.news[m].near, flood.news[m].far])).size === 6);
  check('ใบ 87 ปีก่อนสื่อแรกใช้สื่อแรก ไม่พัง', tell(flood, 2490, 'ใต้') === flood.news.tv.far);
  check('ใบ 87 น้ำท่วมไม่มี regions (decisions 726)', !flood.regions);
  const plain = { ...flood, news: undefined };
  check('ใบ 87 ตัวควบคุม: ถอด news ออกได้ข้อความกลางเดิม', tell(plain, 2560, 'กลาง').startsWith('ข่าวนี้อยู่ในความสนใจ'));
  const others = events.filter((e) => e !== flood);
  check('ใบ 87 เหตุอื่นไม่ขึ้นกับสื่อ', others.length > 10 && others.every((e) => !e.news && tell(e, 2520, 'กลาง') === tell(e, 2560, 'กลาง')));
  // ชีวิตจริง: ข้อความบนการ์ดตรงกับปีและภาคตอนออก · ข่าวที่มีใบรับมือถูกรวมไว้ที่ card.news
  let met = 0, wrong = 0;
  for (let i = 0; i < 40; i++) {
    playLife(mixSeed(87, i), content, random, (card, st) => {
      const story = card.news?.text === flood.name ? card.news.story : card.kind === 'era' && card.id === flood.id ? card.story : null;
      if (story === null) return;
      met++;
      if (story !== eraStory(st, flood, media)) wrong++;
    });
  }
  check('ใบ 87 ชีวิตจริงเจอข่าวน้ำท่วมด้วยข้อความตรงปีและภาค', met >= 10 && wrong === 0, `${met}/${wrong}`);
}
// ---------- ใบ 84: ค่าดิบคะแนนชีวิต (B24) ----------
{
  const { lifeScore, LIFE_SCORE } = await import('../src/engine/results.mjs');
  const { legacyUnits } = await import('../src/engine/index.mjs');
  const st0 = { statTrail: [{ age: 0, happiness: 10, health: 90, relations: 40 }, { age: 1, happiness: 30, health: 80, relations: 41 }] };
  const got = lifeScore(st0, { net: -2.5 }, Math.E - 1);
  check('ใบ 84 ค่าดิบตัวอย่างมือ', near(got.happiness, 20) && near(got.health, 85) && near(got.relations, 40.5) && near(got.estate, 1) && got.merit === -2.5, JSON.stringify(got));
  check('ใบ 84 ยังไม่ผ่านศาล = null', lifeScore(st0, null, 1) === null);
  check('ใบ 84 ทรัพย์ติดลบหรือศูนย์ = 0', lifeScore(st0, { net: 0 }, -3).estate === 0 && lifeScore(st0, { net: 0 }, 0).estate === 0);
  const w = LIFE_SCORE.weights;
  check('ใบ 84 น้ำหนักรวม 1 และครบทุกด้าน', near(Object.values(w).reduce((a, b) => a + b, 0), 1) && Object.keys(w).sort().join() === Object.keys(got).sort().join());
  const content = loadContent();
  let lives = 0, finite = 0, clean = 0, netOk = 0, rich = 0;
  for (let i = 0; i < 12; i++) {
    const { state } = playLife(mixSeed(84, i), content, random);
    const af = playAfterlife(state, random);
    const before = JSON.stringify({ ...state, content: null });
    const s = lifeScore(state, af.thaiVerdict, legacyUnits(state, 1));
    lives++;
    if (Object.values(s).every(Number.isFinite)) finite++;
    if (JSON.stringify({ ...state, content: null }) === before) clean++;
    if (s.merit === af.thaiVerdict.net) netOk++;
    if (s.estate > 0) rich++;
  }
  check('ใบ 84 ชีวิตจริงได้ตัวเลขครบทุกด้าน ไม่แตะ state', finite === lives && clean === lives && netOk === lives && rich > 0, `${lives} ชีวิต · มีทรัพย์ ${rich}`);
}
{
  const { LIFE_SCORE, lifeRank, lifeTotal, lifeRow, lifePercent } = await import('../src/engine/results.mjs');
  const line = Array.from({ length: 101 }, (_, i) => i * 2);
  check('ใบ 84 ตำแหน่งในจุดตัด: ตรงจุด · ระหว่างจุด · นอกขอบ', near(lifeRank(line, 60), 30) && near(lifeRank(line, 61), 30.5) && lifeRank(line, -1) === 0 && lifeRank(line, 999) === 100 && lifeRank(line, 0) === 0 && lifeRank(line, 200) === 100);
  const flat = line.map((v, i) => (i <= 40 ? 0 : v));
  check('ใบ 84 ค่าซ้ำหลายจุดตัดได้กลางช่วง', near(lifeRank(flat, 0), 20) && near(lifeRank(line.map(() => 5), 5), 50), `${lifeRank(flat, 0)}`);
  const dims = Object.keys(LIFE_SCORE.weights);
  const cuts = Object.fromEntries([...dims, 'total'].map((k) => [k, Array.from({ length: 101 }, (_, i) => i)]));
  const raw = { happiness: 10, health: 20, estate: 30, merit: 40, relations: 50 };
  check('ใบ 84 คะแนนรวมถ่วงตามน้ำหนัก', near(lifeTotal(cuts, raw), 29.5), `${lifeTotal(cuts, raw)}`);
  const low = { ...cuts, total: cuts.total.map((v) => v / 2) };
  const third = { ...cuts, total: cuts.total.map((v) => v / 3) };
  const table = { groups: LIFE_SCORE.groups.map((cls, i) => ({ cls, rows: [{ from: 2500, to: 2568, cuts: i === 1 ? third : cuts }, { from: 2569, to: 2569, cuts: low }] })) };
  const { CLASSES } = await import('../src/engine/index.mjs');
  check('ใบ 84 กลุ่มฐานะเรียงขึ้นและครอบทุกฐานะ', LIFE_SCORE.groups.every((c, i, g) => !i || c > g[i - 1]) && LIFE_SCORE.groups.at(-1) === CLASSES.length - 1);
  const [g0, g1, g2] = table.groups.map((g) => g.rows);
  check('ใบ 84 แถวตามปีเกิด · เลยปีสุดท้ายใช้แถวยุคอนาคต', lifeRow(table, 2568, 0) === g0[0] && lifeRow(table, 2569, 0) === g0[1] && lifeRow(table, 2590, 0) === g0[1]);
  check('ใบ 84 กลุ่มฐานะเกิด 0–3 · 4–6 · 7–9', CLASSES.every((_, c) => lifeRow(table, 2500, c) === (c <= 3 ? g0 : c <= 6 ? g1 : g2)[0]));
  const { loadLifePct } = await import('../src/node/load.mjs');
  const full = { scoreVersion: LIFE_SCORE.version, weights: { ...LIFE_SCORE.weights }, sha: 'x', groups: table.groups.map((g) => ({ ...g, rows: g.rows.map((r) => ({ ...r, n: 9 })) })) };
  const got = loadLifePct(full);
  check('ใบ 84 ตัวโหลดฝังเฉพาะช่วงปีกับจุดตัด และอ่าน % ได้เท่าตารางเต็ม', Object.keys(got).join() === 'groups' && got.groups.every((g) => Object.keys(g).join() === 'cls,rows' && g.rows.every((r) => Object.keys(r).join() === 'from,to,cuts')) && near(lifePercent(got, 2500, 5, raw), lifePercent(full, 2500, 5, raw)));
  check('ใบ 84 ไม่มีไฟล์ หรือสูตรคนละรุ่น = null', loadLifePct(null) === null && loadLifePct({ ...full, scoreVersion: LIFE_SCORE.version + 1 }) === null);
  const { happiness, ...fewer } = LIFE_SCORE.weights;
  const offWeights = [undefined, fewer, { ...LIFE_SCORE.weights, happiness: happiness + 0.05 }, { ...LIFE_SCORE.weights, extra: 0.1 }];
  check('ใบ 84 น้ำหนักไม่ตรงโค้ดทั้งที่เลขรุ่นตรง = null', loadLifePct(full) !== null && offWeights.every((weights) => loadLifePct({ ...full, weights }) === null));
  const [r0, r1] = full.groups[0].rows;
  const last = (rows) => ({ groups: full.groups.map((g, i) => (i === 2 ? { ...g, rows } : g)) });
  const broken = [
    { groups: undefined },
    { groups: full.groups.slice(0, 2) },
    { groups: full.groups.map((g, i) => (i === 1 ? { ...g, cls: 5 } : g)) },
    last([]),
    last([r0, { ...r1, from: 2570, to: 2570 }]),
    last([{ ...r0, from: 2569 }]),
    last([{ ...r0, cuts: { ...cuts, merit: undefined } }]),
    last([{ ...r0, cuts: { ...cuts, total: cuts.total.slice(1) } }]),
    last([{ ...r0, cuts: { ...cuts, total: [...cuts.total].reverse() } }]),
    last([{ ...r0, cuts: { ...cuts, estate: cuts.estate.map((v, i) => (i === 0 ? null : v)) } }]),
  ];
  const stopped = broken.filter((b) => { try { loadLifePct({ ...full, ...b }); return false; } catch (e) { return e.message.includes('life-pct.json'); } }).length;
  check('ใบ 84 ตารางผิดรูปหยุดตอนโหลด', stopped === broken.length, `${stopped}/${broken.length}`);
  check('ใบ 84 % เทียบในแถวของตัวเอง', near(lifePercent(table, 2500, 0, raw), 29.5) && near(lifePercent(table, 2590, 0, raw), 59) && near(lifePercent(table, 2500, 5, raw), 88.5), `${lifePercent(table, 2590, 0, raw)} ${lifePercent(table, 2500, 5, raw)}`);
}
{
  // รัน --check ตัวจริงแยก process เพราะผลที่ต้องกันคือ rc · แทนเฉพาะ play() ด้วยชีวิตที่รู้การกระจาย (ชุดบอทที่ใหญ่พอให้ KS ผ่านใช้เวลาหลายนาที)
  const { mkdtempSync, readFileSync, rmSync, writeFileSync } = await import('node:fs');
  const { join } = await import('node:path');
  const { spawn } = await import('node:child_process');
  const { LIFE_SCORE } = await import('../src/engine/results.mjs');
  const dir = mkdtempSync(join(tmpdir(), 'pct84-'));
  const line = Array.from({ length: 101 }, (_, i) => i);
  const cuts = Object.fromEntries([...Object.keys(LIFE_SCORE.weights), 'total'].map((k) => [k, line]));
  const table = join(dir, 'table.json');
  writeFileSync(table, JSON.stringify({ scoreVersion: LIFE_SCORE.version, weights: LIFE_SCORE.weights, seed: 1, lives: 200, groups: LIFE_SCORE.groups.map((cls) => ({ cls, rows: [{ from: 2500, to: 2569, cuts }] })) }));
  const src = readFileSync(new URL('../harness/life-pct.mjs', import.meta.url), 'utf8');
  const head = 'function play() {';
  const base = new URL('../harness/', import.meta.url);
  const run = (name, value) => new Promise((done) => {
    const file = join(dir, `${name}.mjs`);
    const fake = `${head} return Array.from({ length: 200 }, (_, i) => { const v = ${value}; return { bot: Object.keys(BOTS)[i % 6], birthYear: 2530, cls: i % 10, raw: Object.fromEntries(DIMS.map((k) => [k, v])) }; });`;
    writeFileSync(file, src.replace(head, () => fake).replace(/from '(\.\.?\/[^']+)'/g, (_, p) => `from '${new URL(p, base).href}'`));
    let out = '';
    const p = spawn(process.execPath, [file, '--check', '--out', table]);
    p.stdout.on('data', (d) => { out += d; });
    p.on('close', (rc) => done({ rc, ks: out.match(/KS D (\S+)/)?.[1] }));
  });
  const [even, skew, nan] = await Promise.all([run('even', '(i + 0.5) / 2'), run('skew', '((i + 0.5) / 2) * 0.96'), run('nan', 'i ? (i + 0.5) / 2 : NaN')]);
  rmSync(dir, { recursive: true, force: true });
  // เช็กค่า KS คู่กับ rc: สคริปต์ที่ล้มเองก็ได้ rc 1 เหมือนกัน
  check('ใบ 84 --check: KS ผ่านเกณฑ์ rc 0 · เกิน 0.03 หรือ NaN rc 1', src.includes(head) && even.rc === 0 && Number(even.ks) < 0.03 && skew.rc === 1 && Number(skew.ks) > 0.03 && Number(skew.ks) < 0.05 && nan.rc === 1 && nan.ks === 'NaN', JSON.stringify({ even, skew, nan }));
}
// ใบ 343 ป้ายช่วงชุดวิกฤต: ครบ 32 ใบตามชื่อที่เจ้าของเคาะ · ใบเดี่ยว/กิ่งข้างไม่มี · การ์ดที่ออกจริงพก crisisStep
{
  const content = loadContent();
  const STEPS = [
    ['น้ำขึ้น', 'flood_kid_01 flood_adult_01 flood_factory_01'],
    ['น้ำยังไม่ลด', 'flood_kid_02 flood_care_01'],
    ['หลังน้ำลด', 'flood_keep_01'],
    ['คลื่นเข้า', 'tsunami_kid_01 tsunami_shore_adult_01 tsunami_south_work_01'],
    ['ศูนย์พักพิง', 'tsunami_kid_02 tsunami_shore_care_01'],
    ['หาดหลังคลื่น', 'tsunami_shore_keep_01'],
    ['ข่าวด่วน', 'tsunami_adult_01'],
    ['รอข่าวคนรู้จัก', 'tsunami_news_care_01'],
    ['ข่าวซา', 'tsunami_news_keep_01'],
    ['เมืองปิด', 'covid_kid_01 covid_adult_01 covid_office_01'],
    ['ปิดกันยาว', 'covid_kid_02 covid_care_01'],
    ['เริ่มเปิดร้าน', 'covid_keep_01'],
    ['พายุเข้า', 'typhoon_adult_01 typhoon_south_farm_01'],
    ['หลังพายุ', 'typhoon_care_01'],
    ['โรคใหม่มา', 'sars_adult_01'],
    ['คนหากินไม่ได้', 'sars_care_01'],
  ].flatMap(([step, ids]) => ids.split(' ').map((id) => [`era_dis_${id}`, step]))
    .concat([
      ['บาทลอยตัว', 'kid_01 adult_01 office_01'],
      ['คนตกงาน', 'kid_02 care_01'],
      ['ผ่านปีนั้น', 'keep_01'],
    ].flatMap(([step, ids]) => ids.split(' ').map((id) => [`era_econ_tyk_${id}`, step])));
  const want = new Map(STEPS);
  const tagged = content.events.filter((e) => e.crisis_step);
  const wrong = [...want].filter(([id, step]) => content.events.find((e) => e.id === id)?.crisis_step !== step).map(([id]) => id);
  check('ใบ 343 ชื่อช่วงครบ 32 ใบตรงตามที่เคาะ', want.size === 32 && wrong.length === 0, `ตาราง ${want.size} · ผิด ${wrong.join(',') || 0}`);
  const extra = tagged.filter((e) => !want.has(e.id)).map((e) => e.id);
  check('ใบ 343 การ์ดเดี่ยว/กิ่งข้างไม่มีป้าย', extra.length === 0, extra.join(','));
  // วางลงคิวเหตุบ้านเมืองแล้วอ่านการ์ดที่ engine ส่งออกจริง · ถอด when เพราะวัดแค่การส่งป้าย ไม่ใช่เงื่อนไขออกการ์ด
  const shown = (id) => {
    const { when, ...ev } = content.events.find((e) => e.id === id);
    const st = newLife(mixSeed(343, 1), content);
    st.age = 30;
    st.queue = [{ kind: 'eraEvent', ev }];
    return nextCard(st);
  };
  const lost = [];
  for (const [id, step] of [...want, ['era_dis_flood_small_01', undefined], ['era_dis_covid_shop_boom_01', undefined]]) {
    const card = shown(id);
    if (card.id !== id || card.crisisStep !== step) lost.push(`${id}→${card.id}:${card.crisisStep}`);
  }
  check('ใบ 343 การ์ดที่ออกจริงพก crisisStep (ใบไม่มีป้าย = ไม่มีช่อง)', lost.length === 0, lost.slice(0, 4).join(' · '));
}

// ---------- ใบ 32: เหตุยุคมีตัวเลือกเข้าร่วม + การ์ดต่อ ----------
{
  const content = loadContent();
  const ev = (id) => content.events.find((e) => e.id === id);
  const SRC = [
    ['era_dis_typhoon_adult_01', 'go_help', 'era_dis_typhoon_help_01', 30],
    ['era_dis_sars_adult_01', 'airport_screening', 'era_dis_sars_screen_01', 25],
    ['era_econ_oil2_adult_01', 'join_fuel_pool', 'era_econ_oil2_pool_01', 35],
    ['era_econ_gfc_adult_01', 'join_laid_off_fund', 'era_econ_gfc_laid_01', 35],
    ['era_econ_gfc_old_01', null, 'era_econ_gfc_temple_01', 65],
  ];
  const click = (src, idx, age, follow, strip, religion) => {
    const st = newLife(mixSeed(32, 1), content);
    if (religion) st.religion = religion;
    const e = structuredClone(ev(src));
    if (strip) delete e.choices[idx].next;
    st.age = age;
    st.birthYear = ev(follow).years[0] + 1 - age;
    st.pending = e;
    choose(st, idx);
    return st;
  };
  for (const [src, cid, follow, age] of SRC) {
    const e = ev(src);
    const idx = cid ? e.choices.findIndex((c) => c.id === cid) : e.choices.findIndex((c) => c.next === follow);
    const queued = (st) => st.queue.some((x) => x.ev?.id === follow);
    check(`ใบ 32 ${src}: ตัวเลือกต้นทางชี้การ์ดต่อ ${follow}`, idx >= 0 && e.choices[idx].next === follow && !!ev(follow));
    check(`ใบ 32 ${src}: กดแล้วการ์ดต่อเข้าคิว`, idx >= 0 && queued(click(src, idx, age, follow, false)));
    check(`ใบ 32 ${src} ตัวควบคุม: ถอด next แล้วการ์ดต่อไม่ออก`, idx >= 0 && !queued(click(src, idx, age, follow, true)));
  }
  const old = ev('era_econ_gfc_old_01').choices.find((c) => c.next === 'era_econ_gfc_temple_01');
  for (const [religion, want] of [['พุทธ', true], ['อื่น ๆ', true], ['อิสลาม', false], ['คริสต์', false]]) {
    const st = click('era_econ_gfc_old_01', ev('era_econ_gfc_old_01').choices.indexOf(old), 65, 'era_econ_gfc_temple_01', false, religion);
    check(`ใบ 32 โรงทานวันพระ ศาสนา${religion}: ${want ? 'การ์ดต่อเข้าคิว' : 'จบที่ผลเดิม ไม่มีการ์ดต่อ'}`,
      st.queue.some((x) => x.ev?.id === 'era_econ_gfc_temple_01') === want && JSON.stringify(st.queue).includes(old.result));
  }
  check('ใบ 32 gfc_old: ผลเดิมไม่ถูกทับ ใส่แค่ next', old.text === 'ไม่ดูข่าว ไปช่วยงานวัดทุกวันพระ' && old.result.startsWith('ที่ศาลาวัด คนนั่งข้างกันเล่าว่าเงินก้อนสุดท้ายหายไป'));
}
// ---------- ใบ 61: บัตรเครดิต ----------
{
  const { newDebt, payDebt } = await import('../src/engine/finance.mjs');
  const content = loadContent();
  const ev = (id) => content.events.find((e) => e.id === id);
  const at = (id, year = 2550) => {
    const st = newLife(mixSeed(61, 1), content);
    Object.assign(st, { age: 35, birthYear: year - 35, workFrom: 20, money: 5e6, pending: structuredClone(ev(id)) });
    return st;
  };
  const press = (id, cid, edit) => {
    const st = at(id);
    if (id === 'debt_card_minimum_01') st.debts = [newDebt(content.era, st.seed, 'credit_card', 1000, 2550)];
    const i = st.pending.choices.findIndex((c) => c.id === cid);
    edit?.(st.pending.choices[i]);
    const owe = () => st.debts.filter((d) => d.kind === 'credit_card').reduce((a, d) => a + d.balance, 0);
    const cash = st.money, had = owe();
    choose(st, i);
    return { cash: st.money - cash, owe: owe() - had };
  };
  for (const [id, cid] of [['debt_card_swipe_01', 'swipe_all'], ['debt_card_minimum_01', 'pay_minimum']]) {
    const r = press(id, cid);
    check(`ใบ 61 ${cid}: ยอดหนี้เพิ่ม เงินสดไม่เพิ่ม`, r.owe > 0 && Math.abs(r.cash) < 1, JSON.stringify(r));
    const bad = press(id, cid, (c) => delete c.effects.money);
    check(`ใบ 61 ${cid} ตัวควบคุม: ถอด money แล้วได้เงินฟรี`, bad.cash > 1, JSON.stringify(bad));
  }
  // รูดผ่านตัวหรี่การ์ดกองสุ่มจริง ผ่อน 1-2 งวด แล้วกดการ์ดขั้นต่ำ · คนออมสูง (incomeMult 30) เคยขายของได้เกินราคาที่รูด
  const chain = (cid, mult, years, edit) => {
    const st = Object.assign(at('debt_card_swipe_01'), { incomeMult: mult, money: 5e7 });
    const net = () => st.money - st.debts.reduce((a, d) => a + d.balance, 0);
    const before = net();
    choose(st, st.pending.choices.findIndex((c) => c.id === 'swipe_all'));
    for (let k = 0; k < years; k++) {
      st.age++;
      for (const d of st.debts) st.money -= payDebt(content.era, st.seed, d, st.birthYear + st.age);
    }
    st.pending = structuredClone(ev('debt_card_minimum_01'));
    const i = st.pending.choices.findIndex((c) => c.id === cid);
    const c = st.pending.choices[i];
    if (c.outcomes) c.outcomes = [c.outcomes[0]];
    edit?.(c);
    const owed = st.debts.reduce((a, d) => a + d.balance, 0), cash = st.money;
    choose(st, i);
    return { owed, cash: st.money - cash, debt: st.debts.reduce((a, d) => a + d.balance, 0) - owed, net: net() - before };
  };
  const runs = [1, 30].flatMap((mult) => [1, 2].map((y) => [mult, y]));
  const all = (cid, ok) => runs.map(([mult, y]) => chain(cid, mult, y)).every((r) => r.owed > 1 && ok(r));
  const zero = (v) => Math.abs(v) < 1;
  check('ใบ 61 ขายของ: ได้ 0.4 ของหนี้ที่ค้าง สุทธิทั้งเรื่องไม่กำไร รวมคนออมสูง', all('sell_things', (r) => zero(r.cash - 0.4 * r.owed) && r.net < 0));
  check('ใบ 61 ขายของ ตัวควบคุม: หน่วย income_x ทำให้คนออมสูงกำไร', chain('sell_things', 30, 1, (c) => (c.effects.money = { unit: 'income_x', amount: 0.8 })).net > 0);
  check('ใบ 61 แบ่งงวด: เงินสดกับหนี้รวมไม่เปลี่ยน', all('ask_installment', (r) => zero(r.cash) && zero(r.debt)));
  check('ใบ 61 ปิดเต็ม: จ่ายเท่ายอดค้างพอดี', all('pay_full', (r) => zero(r.cash + r.owed) && zero(r.debt + r.owed)));
  check('ใบ 61 จ่ายขั้นต่ำ: หนี้เพิ่มครึ่งหนึ่งของยอดค้าง เงินสดไม่เพิ่ม', all('pay_minimum', (r) => zero(r.cash) && zero(r.debt - 0.5 * r.owed)));
  const amt = (c) => (c.outcomes?.find((o) => o.ok) ?? c).effects.money.amount;
  const swipe = Object.fromEntries(ev('debt_card_swipe_01').choices.map((c) => [c.id, c]));
  check('ใบ 61 หยิบออกครึ่งหนึ่งกับหารกับเพื่อน จ่ายครึ่งของยอดรูด', ['half_cash', 'ask_friend'].every((id) => amt(swipe[id]) * 2 === amt(swipe.swipe_all)));
  const poor = (d) => {
    const st = at('debt_card_minimum_01');
    st.debts = [{ ...newDebt(content.era, st.seed, 'credit_card', 1000, 2550) }];
    st.money = 1000 + d;
    try { choose(st, st.pending.choices.findIndex((c) => c.id === 'pay_full')); } catch (e) { return /ล็อกอยู่/.test(e.message) ? false : e.message; }
    return Math.abs(st.money - d) < 1 && st.debts.length === 0;
  };
  check('ใบ 61 ปิดเต็มเปิดเมื่อเงินพอยอดค้างพอดี ขาดบาทเดียวล็อก', poor(0) === true && poor(-1) === false, JSON.stringify([poor(0), poor(-1)]));
  const clear = at('debt_card_minimum_01');
  clear.pending.choices[2].outcomes = [clear.pending.choices[2].outcomes[0]];
  choose(clear, 2);
  check('ใบ 61 หนี้หมดก่อนการ์ดออก: แบ่งงวดไม่สร้างหนี้เปล่า', clear.debts.length === 0 && clear.money === 5e6);
  // นัดจากการรูดเดินผ่าน nextCard จริง: หนี้หมดก่อนถึงปีนัด การ์ดต้องไม่ออก
  const minimum = 'debt_card_minimum_01';
  const due = (kinds, seed, base = content) => {
    const st = newLife(mixSeed(61, seed), base);
    Object.assign(st, { age: 35, birthYear: 2515, workFrom: 20, money: 5e6, pending: null, queue: [], due: [] });
    st.done.debt_card_swipe_01 = true;
    st.debts = kinds.map((k) => newDebt(base.era, st.seed, k, 100000, 2550));
    st.scheduled = [{ event: minimum, age: 36, from: 35, pick: 'ยื่นบัตร' }];
    for (let k = 0; k < 200; k++) {
      const card = nextCard(st);
      if (card.id === minimum) return 'fired';
      if (st.dead) return 'dead';
      if (st.age > 36) return 'skipped';
      if (st.pending) choose(st, openChoices(card)[0]);
    }
    return 'stuck';
  };
  const dues = (kinds, base) => [1, 2, 3, 4, 5].map((s) => due(kinds, s, base));
  const only = (xs, want) => xs.every((x) => x === want);
  const noOwes = { ...content, events: content.events.map((e) => (e.id === minimum ? { ...e, when: undefined } : e)) };
  const dueRows = { none: dues([]), other: dues(['bank_loan', 'informal']), card: dues(['bank_loan', 'credit_card']), control: dues([], noOwes) };
  check('ใบ 61 นัดยอดขั้นต่ำ: หนี้บัตรเป็น 0 ไม่ออก', only(dueRows.none, 'skipped'), JSON.stringify(dueRows.none));
  check('ใบ 61 นัดยอดขั้นต่ำ: มีแต่หนี้ชนิดอื่น ไม่ออก', only(dueRows.other, 'skipped'), JSON.stringify(dueRows.other));
  check('ใบ 61 นัดยอดขั้นต่ำ: ยังค้างหนี้บัตร ออกตามนัด', only(dueRows.card, 'fired'), JSON.stringify(dueRows.card));
  check('ใบ 61 นัดยอดขั้นต่ำ ตัวควบคุม: ถอด when.owes แล้วออกทั้งที่ไม่มีหนี้', only(dueRows.control, 'fired'), JSON.stringify(dueRows.control));
  const m = ev('debt_card_swipe_01').multipliers;
  const mul = (lv) => poolMultiplier(Object.assign(at('debt_card_swipe_01'), { spendLevel: lv }), m);
  check('ใบ 61 โอกาสรูดตามระดับใช้จ่าย: หรูหรา 2.5 ปกติ 1 ประหยัด 0.5', mul('luxury') === 2.5 && mul('normal') === 1 && mul(undefined) === 1 && mul('frugal') === 0.5);
  check('ใบ 61 การ์ดบัตรเครดิตเริ่มปี 2515', ['debt_card_swipe_01', 'debt_card_minimum_01'].every((id) => ev(id).years[0] === 2515));
}
// ใบ 329 สายนักฟุตบอล: นัดที่ when ไม่ผ่านตกเงียบ และกองสุ่มไม่รู้ว่าใบไหนต้องอยู่บ้าน ⇒ กันคนแก้อายุ/ปีแล้วสายขาดโดยไม่มีใครเห็น
{
  const E329 = await import('../src/engine/index.mjs');
  const evs = loadContent().events;
  const card = (k) => evs.find((e) => e.id === `baller_${k}_01`);
  const links = evs.filter((e) => e.id.startsWith('baller_')).flatMap((e) => e.choices.flatMap((c) => [c, ...(c.outcomes ?? [])]).flatMap((x) => x.schedules ?? []).map((s) => ({ from: e, s })));
  const late = links.filter(({ from, s }) => {
    const to = evs.find((e) => e.id === s.event).when.age;
    return from.when.age[0] + s.after_years[0] < to[0] || from.when.age[1] + s.after_years[1] > to[1];
  });
  const targets = [...new Set(links.map(({ s }) => s.event))].sort().join(' ');
  check('ใบ 329 นัดทุกเส้นตกในช่วงอายุของใบปลายทาง', targets === 'baller_contract_01 baller_top_01 baller_trial_01 baller_unpaid_01' && !late.length, late.map(({ from, s }) => `${from.id}→${s.event}`).join(' ') || `${links.length} เส้น`);
  const st = newLife(329, loadContent());
  Object.assign(st, { sex: 'หญิง', age: 24 });
  st.flags.baller_play = true;
  const opens = [2555, 2556, 2559, 2560].filter((y) => { st.birthYear = y - st.age; return E329.whenOk(st, card('dayjob').when); });
  check('ใบ 329 งานกลางวันของทีมหญิงไม่ออกช่วงลีกหญิงขาด 2556–2559 แต่ออกปีก่อนและหลัง', opens.join() === '2555,2560', opens.join());
  // ทีมชาติตั้งแต่ 2552 ต้องเคยมีทีมนอกโรงเรียน · ก่อนนั้นเปิดไว้ให้หญิงยุคที่ไม่มีการ์ดเข้าทีม
  const called = (y, team) => { st.birthYear = y - st.age; st.flags.baller_team = team; return E329.whenOk(st, card('nation').when); };
  check('ใบ 329 ทีมชาติ: คนมีแค่ทีมโรงเรียนติดได้ถึง 2551 · ตั้งแต่ 2552 ต้องเคยมีทีม', called(2551, false) && !called(2552, false) && called(2552, true), [called(2551, false), called(2552, false), called(2552, true)].join(' '));
  const has = (x, f) => !!x.sets_flags?.includes(f);
  const entries = evs.filter((e) => e.id.startsWith('baller_')).flatMap((e) => e.choices.flatMap((c) => [c, ...(c.outcomes ?? [])]).filter((x) => has(x, 'baller_youth') || has(x, 'baller_pro')));
  const joins = [['office', 'sign_on'], ['office', 'roam'], ['dayjob', 'take_job'], ['dayjob', 'only_play'], ['dayjob', 'study']].map(([k, id]) => card(k).choices.find((c) => c.id === id));
  check('ใบ 329 ทุกทางที่ได้ทีมนอกโรงเรียนติดธง baller_team', entries.length === 5 && [...entries, ...joins].every((x) => has(x, 'baller_team')), `${entries.length} + ${joins.length}`);
  const home = ['trial', 'office', 'contract', 'knee', 'unpaid', 'top', 'nation', 'dayjob', 'last'].filter((k) => !['abroad', 'monk'].every((a) => card(k).away_block?.includes(a)));
  check('ใบ 329 การ์ดที่ต้องอยู่กับทีมไม่ออกตอนบวชหรืออยู่ต่างแดน', !home.length, home.join(' '));
}
// ---- ใบ 328 สายไฟแนนซ์: นัดซ้อนหลายระยะต้องลงหน้าต่างปีของใบปลายทางครั้งเดียวพอดี ไม่ว่าใบต้นทางออกปีไหน (ลง 0 = การ์ดหายเงียบ) ----
{
  const ev = Object.fromEntries(loadContent().events.map((e) => [e.id, e]));
  const lands = (from, choice, to, window = ev[from].years) => {
    const offs = ev[from].choices.find((c) => c.id === choice).schedules.filter((s) => s.event === to).map((s) => s.after_years[0]);
    const bad = [];
    for (let y = window[0]; y <= window[1]; y++) {
      const n = offs.filter((o) => y + o >= ev[to].years[0] && y + o <= ev[to].years[1]).length;
      if (n !== 1) bad.push(`${y}:${n}`);
    }
    return bad.join(' ');
  };
  for (const [from, choice, to] of [['fin_apply_01', 'sign', 'fin_tyk_desk_01'], ['fin_apply_01', 'trading', 'fin_tyk_desk_01'], ['fin_apply_01', 'sign', 'fin_after_01'], ['fin_apply_01', 'trading', 'fin_after_01'], ['fin_desk_01', 'push', 'fin_client_01'], ['fin_punter_01', 'margin', 'fin_tyk_call_01']]) {
    const bad = lands(from, choice, to);
    check(`ใบ 328 ${from}#${choice} นัด ${to} ลงปีถูกครั้งเดียวทุกปี`, bad === '', bad);
  }
  check('ใบ 328 ตัวควบคุม: ต้นทางนอกหน้าต่างปีต้องถูกจับ', lands('fin_apply_01', 'sign', 'fin_tyk_desk_01', [2529, 2529]) === '2529:0');
  const st = newLife(mixSeed(1, 32800), loadContent());
  const office = { ...ev.era_econ_tyk_office_01.when, age: undefined, occupation: undefined };
  const free = whenOk(st, office);
  st.flags.fin_career = true;
  check('ใบ 328 คนในสายไฟแนนซ์ไม่เจอฉากเก็บกล่องซ้ำ', free && !whenOk(st, office));
  // เซ็นแล้วต้องได้งานเอกชนจริง: คนที่เซ็นส่วนใหญ่มีงานอื่นอยู่แล้ว ถ้างานไม่เปลี่ยน ใบโต๊ะทำงานจะออกกับคนที่ไม่ได้ทำงานไฟแนนซ์
  for (const [i, id] of ['sign', 'trading'].entries()) {
    const u = newLife(mixSeed(1, 32801), loadContent());
    Object.assign(u, { age: 23, edu: 'อุดมศึกษา', school: null, workFrom: 22, occupation: 'labor', ladder: null, pending: ev.fin_apply_01 });
    choose(u, i);
    check(`ใบ 328 fin_apply_01#${id} เปลี่ยนงานเป็น professional สายเอกชน`, ev.fin_apply_01.choices[i].id === id && u.occupation === 'professional' && u.ladder?.id === 'private' && u.flags.fin_career === true, `${u.occupation}/${u.ladder?.id}`);
  }
  const teen = newLife(mixSeed(1, 32802), loadContent());
  Object.assign(teen, { age: 16, school: 'upper' });
  const inSchool = whenOk(teen, ev.fin_teen_01.when);
  teen.school = null;
  check('ใบ 328 fin_teen_01 ออกเฉพาะคนที่ยังเรียน', inSchool && !whenOk(teen, ev.fin_teen_01.when));
  for (const id of ['fin_desk_01', 'fin_bonus_01', 'fin_tyk_desk_01']) {
    const u = newLife(mixSeed(1, 32803), loadContent());
    Object.assign(u, { age: 30, school: null, workFrom: 22, occupation: 'professional', ladder: { id: 'private', rank: 0, since: 25, prog: 0 } });
    u.flags.fin_career = true;
    const on = whenOk(u, ev[id].when);
    u.ladder = null;
    const moved = whenOk(u, ev[id].when);
    u.ladder = { id: 'private', rank: 0, since: 25, prog: 0 };
    u.retiredAt = 30;
    const quit = whenOk(u, ev[id].when);
    check(`ใบ 328 ${id} ออกเฉพาะคนที่ยังทำงานเอกชน`, on && !moved && !quit, `ทำอยู่ ${on} ย้ายสาย ${moved} เลิกงาน ${quit}`);
  }
  // ใบเล่าว่าตัวอยู่ในเมืองไทย คนที่อยู่ต่างประเทศหรือบวชอยู่จึงต้องไม่เจอ · ถอดแค่เงื่อนไขปีกับ when ให้ป้ายของใบจริงเป็นตัวกันเพียงตัวเดียว
  const CUT = Symbol('cut'), atHome = [['fin_desk_01', 'fin_bonus_01', 'fin_tyk_desk_01'], ['fin_apply_01', 'fin_punter_01'], ['fin_client_01', 'fin_after_01']];
  const met = (kind, desk) => {
    const base = loadContent();
    const ch = (extra = {}) => ({ text: 'ตัวเลือก', merit: [{ cat: 'neutral' }], ...extra });
    const enter = { id: 't328_enter', type: 'A', category: 'family', stage: 'หนุ่มสาว', years: [2400, 2700], age: 20, text: 'ข้อความ', choices: [ch(kind ? { effects: { away_enter: kind } } : {}), ch(), ch(), ch()] };
    const cards = desk.map((id, i) => ({ ...ev[id], stage: 'หนุ่มสาว', years: [2400, 2700], age: 22 + i, when: undefined, choices: [ch(), ch(), ch(), ch()] }));
    const content = { ...base, events: [...base.events.filter((e) => !desk.includes(e.id) && !e.id.startsWith('abroad_') && !e.id.startsWith('pali_')), enter, ...cards] };
    const r = { lives: 0, away: 0, seen: Object.fromEntries(desk.map((id) => [id, 0])) };
    for (let i = 0; i < 60 && r.lives < 8; i++) {
      let entered = false, out = true;
      const seen = new Set();
      try {
        playLife(mixSeed(0x328, i), content, (c) => openChoices(c)[0], (c, s) => {
          if (c.kind === 'event' && c.id === 't328_enter') entered = true;
          else if (entered && s.age >= 22 && s.age <= 24) { out &&= s.outside?.kind === kind; if (c.kind === 'event' && desk.includes(c.id)) seen.add(c.id); }
          if (s.age > 24) throw CUT;
        });
      } catch (e) { if (e !== CUT) throw e; }
      if (!entered) continue;
      r.lives++;
      if (out) r.away++;
      for (const id of seen) r.seen[id]++;
    }
    return r;
  };
  // แบ่งชุดละไม่เกิน 3 ใบ เพราะวางใบละปีตั้งแต่อายุ 22 และต้องยังไม่กลับบ้านตลอดช่วงที่วัด
  for (const desk of atHome) {
    const home = met(null, desk);
    check(`ใบ 328 ตัวควบคุม: อยู่บ้านแล้วเจอครบ ${desk.join(' ')}`, home.lives > 0 && desk.every((id) => home.seen[id] > 0), JSON.stringify(home));
    for (const kind of ['abroad', 'monk']) {
      const r = met(kind, desk);
      for (const id of desk) check(`ใบ 328 ${id} ไม่ออกระหว่างนอกบ้าน (${kind})`, r.away > 0 && r.away === r.lives && r.seen[id] === 0, JSON.stringify(r));
    }
  }
}
// ใบ 447 (decisions 991): ข่าวการจากไปที่ยังรอคิวต้องออกก่อนเราตาย/หายไป ทุกทางออกจากชีวิต
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const fresh = () => { const st = newLife(mixSeed(1, 447), content); st.age = 25; return st; };
  const gone = { role: 'parent', name: 'ทดสอบ', sex: 'ชาย', age: 60, year: 2550, atYou: 25 };
  const line = () => ({ kind: 'result', type: 'A', age: 25, stage: stageOf(25), text: 'ข่าวการจากไป', loss: gone, tag: 'loss' });
  const grief = () => ({ kind: 'eraEvent', ev: content.events.find((e) => e.id === 'grief_parent_01'), age: 25, grief: gone });
  // เดินจนถึงมรณบัตร คืนลำดับการ์ด
  const drain = (st) => {
    const out = [];
    for (let g = 0; g < 60 && out.at(-1)?.kind !== 'death'; g++) {
      const c = nextCard(st);
      out.push(c);
      if (c.kind !== 'death' && c.choices?.length) choose(st, openChoices(c)[0]);
    }
    return out;
  };
  const told = (cards) => {
    const news = cards.findIndex((c) => c.loss);
    const end = cards.findIndex((c) => c.id === 'gone_search' || c.kind === 'death');
    return news >= 0 && end >= 0 && news < end && cards.filter((c) => c.loss).length === 1;
  };
  const seen = (cards) => cards.map((c) => (c.loss ? 'ข่าว' : (c.id ?? c.kind))).join(' ');

  for (const [name, item] of [['บรรทัดแจ้ง', line], ['การ์ดไว้อาลัย', grief]]) {
    const st = fresh();
    st.due = [item()];
    dieMidYear(st, 'training');
    const cards = drain(st);
    check(`ใบ 447 ตายกลางปี: ${name}ที่รอใน due ยังออกก่อนมรณบัตร`, told(cards), seen(cards));
  }

  {
    // ใบเนื้อหาที่ตัวเลือกแรกไม่แตะสุขภาพ: หลอดหมดอยู่แล้ว กดแล้วตายในการ์ด
    const ev = content.events.find((e) => e.choices?.length > 1 && !e.when && !e.entry && e.choices.every((c) => !c.effects && !c.outcomes && !c.requires && !c.show_if && !c.cost));
    const st = fresh();
    st.queue = [{ kind: 'eraEvent', ev, age: 25 }, grief()];
    const card = nextCard(st);
    st.health = 0;
    choose(st, openChoices(card)[0]);
    const cards = drain(st);
    check('ใบ 447 ตายในการ์ด: การ์ดไว้อาลัยที่รอคิวกลายเป็นบรรทัดแจ้งก่อนมรณบัตร', !!ev && st.dead && told(cards), `${ev?.id} · ${seen(cards)}`);
  }

  // ประตูบานเดียวกันออกได้ทั้งไปเลยและทริปตามการสุ่ม (tripRoll) จึงไล่ seed จนได้ทางที่จะวัด
  const accept = (entry, wantTrip) => {
    for (let s = 1; s <= 200; s++) {
      const st = newLife(mixSeed(s, 447), content);
      st.age = 25;
      st.pending = { entry, choices: E.ENTRY_EVENTS[entry].choices.map((text) => ({ text })) };
      st.due = [line()];
      E.choose(st, E.ENTRY.accept);
      if (!!st.trip === wantTrip) return st;
    }
    throw new Error(`ไม่พบ seed ที่ ${entry} ให้ทริป=${wantTrip}`);
  };
  const away = Object.keys(E.ENTRY_EVENTS).find((k) => E.ENTRY_EVENTS[k].gone && !E.ENTRY_EVENTS[k].trip);
  const stays = Object.keys(E.ENTRY_EVENTS).find((k) => !E.ENTRY_EVENTS[k].gone && !E.ENTRY_EVENTS[k].trip);
  for (const [name, entry] of [['หายตัว', away], ['มีงานศพ', stays]]) {
    const cards = drain(accept(entry, false));
    check(`ใบ 447 รับคำชวนต่างโลก (${name}): ข่าวออกก่อนการ์ดปิดชีวิต`, told(cards), `${entry} · ${seen(cards)}`);
  }

  {
    const st = accept(Object.keys(E.ENTRY_EVENTS).find((k) => E.ENTRY_EVENTS[k].trip), true);
    st.trip = { ...st.trip, step: 'over', home: false, ending: { id: 'lost', title: 'หลง' } };
    const cards = drain(st);
    check('ใบ 447 ไปต่างโลกแล้วไม่กลับ: ข่าวออกก่อนการ์ดประกาศคนหาย', st.tripLost === true && told(cards) && cards.some((c) => c.id === 'gone_search'), seen(cards));
  }
}

// ใบ 378: ตกสนามสอบเข้า (ฝนตามดวง) แล้วการ์ดประกาศผลส่งผลถึงด่านเรียนต่อจริง · พักปีสอบใหม่ 1 ครั้ง · จบ = เข้า + 4 ปี
{
  const content = loadContent();
  // ลำดับตัวเลือกตามไฟล์: teen_entrance_exam_01 ฝนตามดวง = 1 · teen_exam_after_01 อ่านรอบสอง = 0 พักปี = 1 · ด่านเรียนต่อ สอบรัฐ = 0
  const run = (seed, afterIdx, guess = 1) => {
    const log = [];
    const { state } = playLife(seed, content, (card, st) => {
      const open = openChoices(card, st);
      if (card.id === 'teen_entrance_exam_01' && open.includes(guess)) return guess;
      if (card.id === 'teen_exam_after_01') return afterIdx;
      if (/^school_gate_/.test(String(card.id)) && open.includes(0)) return 0;
      return open[0] ?? 0;
    }, (card, st) => {
      if (/^(teen_entrance_exam_01|teen_exam_after_01|school_gate_upper|first_job)$/.test(String(card.id))) log.push({ id: card.id, age: st.age, school: st.school, retried: !!st.examRetried, gap: st.examGap?.until ?? null });
    });
    return { log, state };
  };
  const at = (r, id) => r.log.filter((x) => x.id === id);
  // ค้นชีวิตที่ฝนตามดวงแล้วตกเอง ไม่ล็อก seed: เนื้อหาใหม่เลื่อนกองสุ่มแล้วการ์ดสนามสอบย้ายไปชีวิตอื่น
  const missed = [];
  for (let seed = 1; seed <= 300 && missed.length < 5; seed++) {
    const gap = run(seed, 1);
    if (at(gap, 'teen_exam_after_01').length) missed.push({ seed, gap, second: run(seed, 0) });
  }
  check('ใบ 378 มีชีวิตที่ตกสนามสอบแล้วเจอการ์ดประกาศผลให้ตรวจครบ 5 ชีวิต', missed.length === 5, `เจอ ${missed.length}`);
  for (const { seed, gap, second } of missed) {
    check(`ใบ 378 seed ${seed} ตกสนามสอบแล้วเจอการ์ดประกาศผลครั้งเดียว + ตั้งธง exam_missed`, at(gap, 'teen_exam_after_01').length === 1 && gap.state.flags.exam_missed === true, JSON.stringify(gap.log));
    check(`ใบ 378 seed ${seed} พักปี: ด่านเรียนต่อไม่ออกตอน 18 ออกตอน 19 ครั้งเดียว`, at(gap, 'school_gate_upper').length === 1 && at(gap, 'school_gate_upper')[0].age === 19, JSON.stringify(at(gap, 'school_gate_upper')));
    check(`ใบ 378 seed ${seed} พักปีใช้สิทธิ์แล้วไม่เหลือช่องรอ (ไม่พักซ้ำ)`, gap.state.examRetried === true && gap.state.examGap === undefined);
    // เคสลบ: อ่านรอบสองไม่พักปี ด่านออกที่ 18 ตามเดิม ไม่ติดช่องใหม่
    check(`ใบ 378 seed ${seed} อ่านรอบสอง: ถึงการ์ดประกาศผลจริง · ด่านที่ 18 · ไม่มีช่อง examGap/examRetried/uniFrom`, at(second, 'teen_exam_after_01').length === 1 && at(second, 'school_gate_upper')[0]?.age === 18 && second.state.examGap === undefined && second.state.examRetried === undefined && second.state.uniFrom === undefined, JSON.stringify(second.log));
  }
  // วันจบวัดได้เฉพาะคนที่สอบติดทั้งสองทาง: พักปี = เข้า 19 จบ 23 · ไม่พัก = จบ 22
  const passed = missed.filter(({ gap, second }) => gap.state.uniFrom !== undefined && at(second, 'first_job')[0]?.age === 22);
  check('ใบ 378 พักปีแล้วติด: จำอายุเข้า 19 · จบเข้า+4 = 23 (ออกการ์ดหางานปีนั้น) · คนไม่พักจบ 22', passed.length >= 2 && passed.every(({ gap }) => gap.state.uniFrom === 19 && at(gap, 'first_job')[0]?.age === 23), JSON.stringify(passed.map(({ seed, gap }) => [seed, gap.state.uniFrom, at(gap, 'first_job')[0]?.age])));
  // ชีวิตที่ไม่ตกสนามสอบ: ไม่เจอการ์ดประกาศผล · ไม่ติดธง · ไม่มีช่องใหม่
  const clean = run(1, 1, 0);
  check('ใบ 378 ชีวิตที่ไม่ตกสนามสอบ ไม่เจอการ์ดประกาศผล ไม่ติดธง exam_missed และไม่มีช่อง examGap/examRetried/uniFrom', at(clean, 'teen_exam_after_01').length === 0 && clean.state.flags.exam_missed === undefined && clean.state.examGap === undefined && clean.state.examRetried === undefined && clean.state.uniFrom === undefined, JSON.stringify(clean.log));
  // การ์ดนำศาลเจ้าก่อนสอบออกครั้งเดียวต่อชีวิต: คนพักปียังไม่เคยผ่านด่าน 18 จึงเจอที่ด่านสอบใหม่ได้ ไม่ซ้ำ
  const shrine = (r) => Object.keys(r.state.done).filter((id) => content.events.find((e) => e.id === id)?.prelude?.before === 'uni_exam').length;
  for (const { seed, gap } of missed) check(`ใบ 378 seed ${seed} การ์ดศาลเจ้าก่อนสอบออกไม่เกินครั้งเดียวต่อชีวิตแม้พักปีสอบใหม่`, shrine(gap) <= 1);
  // พักปีซ้อนกับสอบเตรียมทหารซ้ำ: สละที่นั่งปีแรก → ตกสนามสอบเข้า → พักปี → สอบเตรียมทหารอีกรอบ
  // ดันเฉพาะโอกาสเจอการ์ดสนามสอบและให้ฝนตามดวงตกเสมอ เพราะชีวิตที่ซ้อนกันจริงหายากเกินจะค้น · ไม่แก้ state
  const often = loadContent();
  const exam = often.events.find((e) => e.id === 'teen_entrance_exam_01');
  exam.weight *= 200;
  // เฉพาะปีที่ 18: ด่านเรียนต่อถูกเลื่อนไว้ตั้งแต่ต้นปีแล้วค่อยพักปี = ลำดับที่เคยปล่อยด่านออกก่อนปีสอบใหม่
  exam.when = { ...exam.when, age: [18, 18] };
  exam.choices[1].outcomes = exam.choices[1].outcomes.filter((o) => o.next === 'teen_exam_after_01');
  const dream = new Map(often.events.map((e) => [e.id, (e.choices ?? []).findIndex((c) => c.sets_flags?.includes('cadet_dream'))]));
  const DONE = Symbol('done');
  const retake = (seed, pass) => {
    const r = { seed, gap: false, again: false, gates: [], moves: [], stale: false, lived: false };
    let school;
    try {
      playLife(seed, often, (card, st) => {
        const open = openChoices(card, st), id = String(card.id);
        if (id === 'teen_entrance_exam_01' && open.includes(1)) return 1;
        if (id === 'teen_exam_after_01') return 1;
        if (id.startsWith('school_gate_') && open.includes(0)) return 0;
        if (open.includes(dream.get(id))) return dream.get(id);
        if (id === 'cadet:return_invite') { r.again = true; return 0; }
        if (id.startsWith('cadet:')) {
          if (r.again) return pass ? open[0] ?? 0 : open.at(-1);
          const no = (card.choices ?? []).findIndex((c) => /สละ|ไม่รายงานตัว|ไม่ไปรายงานตัว|ไม่ไปสักที่|ไม่เอาสัก/.test(typeof c === 'string' ? c : c.text ?? c.label ?? ''));
          if (open.includes(no)) return no;
        }
        return open[0] ?? 0;
      }, (card, st) => {
        if (st.examGap) r.gap = true;
        if (st.examGap && st.school && !['upper', 'voc'].includes(st.school)) r.stale = true;
        if (card.id === 'school_gate_upper') r.gates.push(st.age);
        if (st.school !== school) r.moves.push([school = st.school, st.age]);
        r.left = !!st.cadetInfo?.left;
        r.uniFrom = st.uniFrom;
        r.lived = st.age > 23;
        if (st.sex !== 'ชาย' || st.age > 23 || (st.age > 18 && !r.gap)) throw DONE;
      });
    } catch (e) { if (e !== DONE) throw e; }
    const i = r.moves.findIndex(([s]) => s === 'uni' || /cadet$/.test(s ?? ''));
    [r.kind, r.from] = r.moves[i] ?? [];
    r.to = r.moves[i + 1]?.[1];
    return r;
  };
  const won = [], lost = [];
  for (let seed = 1; seed <= 3000 && (won.length < 3 || lost.length < 3); seed++) {
    if (won.length < 3) { const r = retake(seed, true); if (r.gap && r.again && /cadet$/.test(r.kind ?? '') && !r.left && r.lived) won.push(r); }
    if (lost.length < 3) { const r = retake(seed, false); if (r.gap && r.again && r.kind === 'uni' && r.lived) lost.push(r); }
  }
  check('ใบ 378 มีชีวิตพักปีที่สอบเตรียมทหารซ้ำให้ตรวจ ทั้งติดและไม่ติดทางละ 3', won.length === 3 && lost.length === 3, `ติด ${won.length} ไม่ติด ${lost.length}`);
  for (const r of won) check(`ใบ 378 seed ${r.seed} พักปีแล้วติดเตรียมทหาร: ช่องพักปีไม่ค้าง · ติดยศตอน 22 ไม่ใช่ 19`, !r.stale && r.to === 22, JSON.stringify(r));
  for (const r of lost) check(`ใบ 378 seed ${r.seed} พักปีแล้วไม่ติดเตรียมทหาร: ด่านเรียนต่อออกครั้งเดียวตอน 19 · เรียนมหาวิทยาลัยครบ 4 ปี`, !r.stale && r.gates.join() === '19' && r.uniFrom === 19 && r.to === 23, JSON.stringify(r));
}
// ใบ 79 (decisions 886): การ์ดวัยกลางคนบอกโรคไปแล้ว ไม่เจอการ์ดอาการอีก
{
  const E79 = await import('../src/engine/index.mjs');
  const evs = loadContent().events;
  const TOLD = ['midh_diabetes_01', 'midh_pressure_01', 'midh_cancer_early_01', 'midh_heart_01', 'midh_kidney_stone_01', 'midh_liver_01'];
  // ใบประกันเจอแค่ติ่งเนื้อ บอกโรคเฉพาะผลที่กลายเป็นมะเร็ง
  const PART = 'midh_insurance_claim_01';
  const has = (x) => !!x.sets_flags?.includes('midh_told');
  const open = evs.filter((e) => /^midh_/.test(e.id) && e.weight).map((e) => e.id);
  check('ใบ 79 การ์ด midh_* ในกองสุ่มถูกจัดครบว่าบอกโรคหรือไม่ (ใบใหม่ต้องมาเติมที่นี่)', open.slice().sort().join() === [...TOLD, PART].sort().join(), open.join(' '));
  // สองใบนี้บางผลสรุปว่าไม่ได้ป่วย ผลนั้นต้องไม่ติดธง ไม่งั้นคนไม่ป่วยไม่เจอการ์ดอาการทั้งชีวิต
  const WELL = ['แค่กรดไหลย้อน', 'ผลแรกสลับชื่อ'];
  const well = (o) => WELL.some((t) => o.text.includes(t));
  const btns = TOLD.flatMap((id) => evs.find((e) => e.id === id).choices.map((c) => ({ at: `${id}/${c.id}`, c, outs: c.outcomes ?? [] })));
  const miss = btns.filter(({ c, outs }) => !has(c) && !(outs.length && outs.every((o) => has(o) || well(o)))).map((b) => b.at);
  check('ใบ 79 การ์ดที่บอกโรคติดธงทุกทาง เว้นผลที่ไม่ได้ป่วย', !miss.length, miss.join(' '));
  const wells = btns.flatMap(({ at, c, outs }) => outs.filter(well).map((o) => ({ at, bad: has(c) || has(o) })));
  check('ใบ 79 ผลที่สรุปว่าไม่ได้ป่วยไม่ติดธง (กรดไหลย้อน 2 ผล · สลับชื่อ 1)', wells.length === 3 && wells.every((x) => !x.bad), wells.filter((x) => x.bad).map((x) => x.at).join(' '));
  const outs = evs.find((e) => e.id === PART).choices.flatMap((c) => c.outcomes ?? []);
  check('ใบ 79 ใบประกันติดธงเฉพาะผลที่เป็นมะเร็ง', outs.some((o) => o.text.includes('มะเร็ง')) && outs.every((o) => has(o) === o.text.includes('มะเร็ง')));
  const symp = evs.filter((e) => /^symp_/.test(e.id));
  const st = newLife(79, loadContent());
  st.age = 50;
  const free = symp.filter((e) => E79.whenOk(st, e.when)).length;
  st.flags.midh_told = true;
  const told = symp.filter((e) => E79.whenOk(st, e.when)).map((e) => e.id);
  check('ใบ 79 บอกโรคแล้วการ์ดอาการไม่ออกสักใบ (ตัวควบคุม: ยังไม่บอกออกได้ครบ)', symp.length === 7 && free === symp.length && !told.length, `ก่อน ${free}/${symp.length} · หลัง ${told.join(' ')}`);
  // การ์ดย้อนความทรงจำเล่าเรื่องวัยกลางคนเฉพาะตัวเลือกที่ส่งผลต่อ ธงบอกโรคมีไว้กันการ์ดอาการเท่านั้น จึงต้องไม่ทำให้ถูกเล่า
  const { memoryStories } = await import('../src/engine/memory.mjs');
  const told79 = (id, choice, flags) => {
    const s = newLife(79, loadContent());
    const i = evs.find((e) => e.id === id).choices.findIndex((c) => c.id === choice);
    s.log = [{ id, choice: i, age: 50, text: 'เรื่องทดสอบ' }];
    s.flags = Object.fromEntries(flags.map((f) => [f, true]));
    return memoryStories(s, E79.stageOf).length;
  };
  const loud = [['midh_diabetes_01', 'quit_sugar'], ['midh_liver_01', evs.find((e) => e.id === 'midh_liver_01').choices.find((c) => has(c) && c.sets_flags.length === 1).id], ['midh_heart_01', 'call_ambulance']].filter(([id, c]) => told79(id, c, ['midh_told']));
  check('ใบ 79 ธงบอกโรคไม่ดันเรื่องป่วยขึ้นการ์ดย้อนความทรงจำ (ตัวควบคุม: ธงอื่นบนปุ่มเดียวกันยังดันได้)', !loud.length && told79('midh_heart_01', 'bike_life', ['sporty', 'midh_told']) === 1, loud.map((x) => x.join('/')).join(' '));
}
// ใบ 432: เลิกฝันเตรียมทหารแล้วการ์ดชักชวนไม่ตั้งฝันใหม่ · พ้นอายุสอบแล้วธงฝันที่ค้างไม่รั้งด่านจบ ม.6/การ์ดหางาน
{
  const content = loadContent();
  const last = content.cadet.numbers.last_age;
  const card = (id) => content.events.find((e) => e.id === id);
  const IDS = ['cadet_scholar_flyers_01', 'cadet_navy_diver_tv_01', 'cadet_mekong_patrol_01', 'cadet_first_flight_01', 'cadet_checkpoint_01'];
  const boy = (extra) => {
    const st = newLife(4320, content);
    Object.assign(st, { sex: 'ชาย', identity: 'ตามเพศกำเนิด', age: 16, school: 'upper', cls: 'ยากจน', region: 'เหนือ', flags: {} }, extra);
    return st;
  };
  const open = (flags) => IDS.filter((id) => whenOk(boy({ flags }), card(id).when));
  check('ใบ 432 คนเลิกฝันแล้วการ์ดชักชวน 5 ใบไม่ออก', open({ cadet_let_go: true }).length === 0, open({ cadet_let_go: true }).join(' '));
  check('ใบ 432 ตัวควบคุม: ยังไม่เคยเลิก การ์ดครบ 5 ใบออกได้', open({}).length === 5, `${open({}).length}`);

  // จำลองเซฟค้าง: ด่านจบ ม.6 ถูกเลื่อนไว้ ธงฝันยังอยู่ แล้วเลือกการ์ดอะไรก็ได้ 1 ใบ
  const step = (age, extra) => {
    const st = boy({ age, flags: { cadet_dream: true, cadet_let_go: true }, ...extra });
    st.pending = { id: 'wait_test', type: 'A', stage: 'วัยรุ่น', category: 'work', text: 'ปีหนึ่ง', choices: [{ text: 'ต่อ' }] };
    choose(st, 0);
    return st;
  };
  const stuck = step(last + 1, { trackWait: true });
  check('ใบ 432 พ้นอายุสอบ: ด่านจบ ม.6 ที่เลื่อนไว้ถูกปล่อย', stuck.trackWait === false, `trackWait ${stuck.trackWait}`);
  const young = step(last, { trackWait: true });
  check('ใบ 432 ตัวควบคุม: อายุยังสอบได้ ด่านยังรอ', young.trackWait === true, `trackWait ${young.trackWait}`);
  const job = step(last + 1, { needJob: true, school: null });
  check('ใบ 432 พ้นอายุสอบ: การ์ดหางานที่เลื่อนไว้ออก', job.needJob === false, `needJob ${job.needJob}`);
  const jobYoung = step(last, { needJob: true, school: null });
  check('ใบ 432 ตัวควบคุม: อายุยังสอบได้ การ์ดหางานยังรอ', jobYoung.needJob === true, `needJob ${jobYoung.needJob}`);
  // ค้างอยู่ตอนทุนครูพาเข้าคณะ: ปล่อยด่านเก่าต้องไม่จบมหาวิทยาลัยที่เพิ่งเข้า
  const kru = boy({ age: last + 1, flags: { cadet_dream: true, cadet_let_go: true, kru_aim: true, kru_local: true }, trackWait: true });
  kru.pending = card('kru_admit_local_01');
  choose(kru, 0);
  check('ใบ 432 ทุนครูพาเข้าคณะระหว่างด่านค้าง: ยังเรียนอยู่ ด่านเก่าหลุด', kru.school === 'uni' && kru.trackWait === false, `school ${kru.school} trackWait ${kru.trackWait}`);
}
const w = Math.max(...rows.map((r) => r[0].length));
for (const [a, b] of rows) console.log(`${a.padEnd(w)}  ${b}`);
// ใบ 165 ระลึกชาติ: ชีวิตแรกไม่เจอ · ชีวิตที่มีชาติก่อนเจอได้และออกครั้งเดียว · ตัวควบคุม: ชีวิตเดียวกันถอดความจำ = ไม่เจอ
{
  const content = loadContent();
  const id = 'past_recall_01';
  // ดันน้ำหนักให้สูงเฉพาะในเทส ไม่งั้นใบชั้นตำนานโผล่น้อยเกินจะวัด
  const card = content.events.find((e) => e.id === id);
  card.weight = 100000;
  const bot = Object.values(BOTS)[0];
  const N = 20;
  const shownIn = (seed, from) => {
    let shown = 0;
    const state = playLife(seed, content, bot, (c) => { if (c.id === id) shown++; }, from).state;
    return { shown, state };
  };
  let first = 0, past = 0, once = true, plain = 0;
  for (let i = 0; i < N; i++) {
    const a = shownIn(mixSeed(165, i));
    first += a.shown;
    const st = nextLife(playAfterlife(a.state, bot));
    const bare = nextLife(playAfterlife(a.state, bot));
    delete bare.past;
    const b = shownIn(st.seed, st);
    if (b.shown) past++;
    once = once && b.shown <= 1;
    plain += shownIn(bare.seed, bare).shown;
  }
  check('ใบ 165 ชีวิตแรกไม่เจอระลึกชาติ (ดันน้ำหนัก)', first === 0, `เจอ ${first}/${N}`);
  check('ใบ 165 ชีวิตที่มีชาติก่อนเจอได้ ครั้งเดียว', past > 0 && once, `${past}/${N}`);
  check('ใบ 165 ตัวควบคุม: ถอดความจำชาติก่อน = ไม่เจอ', plain === 0, `เจอ ${plain}/${N}`);
}

// ใบ tld 140: ความสูงภาพแชร์กรณียาวสุด · shareBlob ผูก DOM → ตัดโค้ดมาวาดบน canvas ปลอมที่วัดความกว้างเผื่อเกินจริง
{
  const app = readFileSync(new URL('../src/ui/app.mjs', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const cut = (from, to) => app.slice(app.indexOf(from), app.indexOf(to));
  const code = `${cut('const SHARE_URL = ', 'function downloadBlob(')}\n${cut('function shareFacts(card)', '// สรุปเป็นข้อความ (B38)')}\n${cut('const oneIn = ', '// ป้ายที่มาตัวเลข (B140)')}`;
  check('tld140 ตัดโค้ด app.mjs ช่วงภาพแชร์เจอ', ['async function shareBlob', 'function shareFacts', 'function birthOneIn'].every((x) => code.includes(x)));
  const base = loadContent();
  const birth = base.era.birth;
  const region = birth.regions.find((r) => r.name !== undefined);
  const province = region.provinces.reduce((a, b) => (b.name.length > a.name.length ? b : a));
  const st = { gen: 1, sex: 'หญิง', name: 'ประกายดาว ศรีสุวรรณรัตน์', province: province.name, region: region.name, cls: CLASSES[0], birthYear: 2500, edu: 'ปริญญาตรี', content: base };
  const draw = async ({ src = code, title, odds = 0.001, day = '26 ธันวาคม 2569', who = st } = {}) => {
    const out = [];
    const ctx = new Proxy({
      font: '',
      // สระบน/ล่างและวรรณยุกต์ไม่กินความกว้าง
      measureText(s) { return { width: [...s.replace(/[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/g, '')].length * Number(this.font.match(/(\d+)px/)[1]) * 0.6 }; },
      fillText(s, x, y) { out.push({ s, y, px: Number(this.font.match(/(\d+)px/)[1]), w: this.measureText(s).width }); },
    }, { get: (o, k) => (k in o ? o[k] : () => {}) });
    const env = {
      st: who, GAME_NAME: 'เกิดใหม่ทั้งที ชาตินี้ขอชิงมาเกิด', save: { from: { day } }, CLASSES,
      lifeTitles: () => ({ titles: title ? [title] : [] }), lifeLine: () => 'ชีวิตช่วงวัยชรา', avatarParts: () => null, artDraw: () => {},
      classNow: () => CLASSES.at(-1), provinceLabel: (x) => `จ.${x.province}`, classOdds: () => CLASSES.map(() => ({ p: odds })), regionRatio: () => 1,
      lifeEndWord: () => 'หายตัวไปตอนอายุ', isGone: () => true, goneKind: () => 'missing',
      document: { createElement: () => ({ getContext: () => ctx, toBlob: (ok) => ok({}) }), documentElement: {} },
      getComputedStyle: () => ({ getPropertyValue: () => '#000' }),
    };
    const fn = new Function(...Object.keys(env), `${src}\nreturn { shareBlob, shareFacts, birthOddsLine, top: SHARE_TOP, bottom: SHARE_BOTTOM };`)(...Object.values(env));
    const facts = fn.shareFacts({ age: 100, job: 'เจ้าหน้าที่พัฒนาชุมชน' });
    await fn.shareBlob(facts);
    const body = out.slice(0, -1);
    return { facts, odds: fn.birthOddsLine(), lines: body, fits: body.length > 0 && body.every((l) => l.y - l.px >= fn.top && l.y <= fn.bottom && l.w <= 880) };
  };
  const hint = 'ทำงานหนักมาตลอดชีวิตจนคนทั้งซอยจำได้ และยังแบ่งเวลาดูแลพ่อแม่ ส่งน้องเรียนจนจบ แล้วเก็บเงินซื้อบ้านให้ลูกหลานได้อยู่กันพร้อมหน้า';
  const long = { name: 'คนค้าขายหัวใจสู้ผู้ไม่เคยยอมแพ้', tier: 'ตำนาน', hint };
  const r = await draw({ title: long });
  const hintLines = r.lines.filter((l) => l.px <= 32 && hint.includes(l.s)).length;
  check('tld140 กรณียาวสุด (ชาติประจำวัน + คำอธิบาย 3 บรรทัด + ฉายา) ไม่ล้นภาพ', r.fits && hintLines === 3 && r.lines.some((l) => l.s.startsWith('ชาติประจำวัน')), `คำอธิบาย ${hintLines} บรรทัด · ล่างสุด ${Math.round(Math.max(...r.lines.map((l) => l.y)))}`);
  check('tld140 ตัวควบคุม: ยาวเกินต้องตก', !(await draw({ title: { ...long, hint: hint.repeat(40) } })).fits);
  const over = [];
  for (const t of [...TITLES, ...FAMILY_TITLES]) if (!(await draw({ title: t })).fits) over.push(t.id);
  check('tld140 ฉายาจริงทุกอันไม่ล้นภาพ', !over.length, over.join());
  check('tld140 ภาพแชร์: ฐานะตอนเกิด + 1 ใน N ตัวเดียวกับการ์ดแรกเกิด บรรทัดเดียว', (() => {
    const n = r.odds?.match(/1 ใน (.+?) คน/)?.[1];
    return !!n && r.facts.who === `หญิง · จ.${province.name} · เกิดฐานะ${CLASSES[0]} · 1 ใน ${n}` && r.lines.filter((l) => l.s === r.facts.who).length === 1;
  })(), r.facts.who);
  const old = await draw({ title: long, who: { ...st, province: undefined } });
  check('tld140 เซฟเก่าไม่มีจังหวัด: บรรทัดเดิม ฐานะปัจจุบัน', old.facts.who.endsWith(`· ฐานะ${CLASSES.at(-1)}`) && !old.facts.who.includes('1 ใน'), old.facts.who);
}
// ใบ keep-choices: การ์ดที่ค้างในเซฟต้องรอดเมื่อปุ่มเพิ่มท้าย/เกลาคำ และถูกทิ้งเมื่อปุ่มเดิมขยับหรือหาย
{
  const { snapshot, restore, repairLife, turningPoint, turningOk } = await import('../src/engine/save.mjs');
  const { whenOk } = await import('../src/engine/life.mjs');
  const content = loadContent();
  const src = content.events.find((e) => e.id === 'young_wedding_01');
  const extra = { id: 'x_extra', text: 'ปุ่มใหม่ของรุ่นถัดไป' };
  const old = { ...src, choices: src.choices.slice(0, 5) };
  const OPEN = { age: [0, 200] };
  const version = (choices, when = OPEN) => ({ ...content, events: content.events.map((e) => (e.id === src.id ? { ...src, choices, when } : e)) });
  const base = version(old.choices);
  const pendingSave = (ids) => {
    const st = newLife(7, base);
    let card = nextCard(st);
    for (let k = 0; k < 6; k++) { if (card.choices?.length) choose(st, Math.max(0, card.locked?.findIndex((x) => !x) ?? 0)); card = nextCard(st); }
    if (card.choices?.length) choose(st, Math.max(0, card.locked?.findIndex((x) => !x) ?? 0));
    st.queue = [{ kind: 'eraEvent', ev: base.events.find((e) => e.id === src.id) }];
    for (let k = 0; k < 8 && st.pending?.id !== src.id; k++) card = nextCard(st);
    const snap = snapshot({ st, af: null, card, ui: {} }, base);
    // เซฟก่อนมีช่อง ids: ลบออกจากภาพถ่าย
    return { snap: ids ? snap : snap.replace(/,"ids":\[[^\]]*\]/, ''), card };
  };
  const load = (save, choices, when) => {
    const r = restore(save.snap, version(choices, when));
    return { stale: repairLife(r.st, r.card), card: r.card, st: r.st };
  };
  const [c1, c2, c3, c4, c5] = old.choices;
  const reword = [{ ...c1, text: `${c1.text} (เกลา)` }, c2, c3, c4, c5];
  for (const [name, ids] of [['เซฟใหม่ (มี ids)', true], ['เซฟเก่า (ไม่มี ids)', false]]) {
    const s = pendingSave(ids);
    const same = load(s, old.choices);
    const more = load(s, [c1, c2, c3, c4, c5, extra]);
    const worded = load(s, reword);
    check(`keep-choices ${name}: ไม่เปลี่ยน = การ์ดเท่าเดิมทุกช่อง`, !same.stale && s.card.id === src.id && s.snap.includes('"ids"') === ids && JSON.stringify(same.card) === JSON.stringify(s.card));
    check(`keep-choices ${name}: เพิ่มท้าย = เก็บการ์ด · จอมีปุ่มใหม่ครบ`, !more.stale && more.card.choices.length === 6 && more.card.fx.length === 6 && more.card.locked.length === 6 && more.card.choices[5] === extra.text);
    check(`keep-choices ${name}: เกลาคำ = เก็บการ์ด · จอโชว์คำใหม่`, !worded.stale && worded.card.choices[0] === reword[0].text);
    check(`keep-choices ${name}: แทรกกลาง = ทิ้ง`, load(s, [c1, extra, c2, c3, c4, c5]).stale);
    check(`keep-choices ${name}: ปุ่มตำแหน่งเดิมเปลี่ยนทั้ง id และคำ = ทิ้งเมื่อเซฟมี ids (ไม่มี ids แยกจากเกลาคำไม่ได้)`, load(s, [c1, c2, { ...c3, id: 'x_swapped', text: 'ปุ่มคนละเรื่อง' }, c4, c5]).stale === ids);
    check(`keep-choices ${name}: ลดปุ่ม = ทิ้ง`, load(s, [c1, c2, c3, c4]).stale);
    check(`keep-choices ${name}: สลับลำดับ = ทิ้ง`, load(s, [c2, c1, c3, c4, c5]).stale);
    const partner = { id: 90001, role: 'partner', alive: true, born: 2500, sex: 'หญิง' };
    const WED = { ...OPEN, family: [{ role: 'partner', alive: true, count: [1, 1], years: [1, 99] }, { role: 'spouse', count: [0, 0] }] };
    const withKin = (st, kin) => Object.assign(st, { kin: [...st.kin.filter((m) => !['partner', 'spouse'].includes(m.role)), ...kin.map((m) => ({ since: st.age, ...m }))] });
    const wed = (...kin) => {
      const r = restore(s.snap, version(old.choices, WED));
      withKin(r.st, kin);
      return repairLife(r.st, r.card);
    };
    check(`keep-choices ${name}: คนรักคบไม่ถึงปี = เก็บการ์ด`, !wed(partner));
    // ใบเดียวกันที่ถอดธง married ออก = ใบที่ไม่ใช่ใบแต่ง: ไม่เติมคน
    const unwed = old.choices.map(({ sets_flags, outcomes, ...c }) => ({ ...c, ...(outcomes && { outcomes: outcomes.map(({ sets_flags: f, ...o }) => o) }) }));
    const mates = (st) => st.kin.filter((m) => m.role === 'partner' && m.alive && !m.left).length;
    const press = (choices, w, ...kin) => {
      const r = restore(s.snap, version(choices, w));
      withKin(r.st, kin);
      return { stale: repairLife(r.st, r.card), n: mates(r.st), r };
    };
    const lost = [[], [{ ...partner, alive: false }], [{ ...partner, left: true }]];
    check(`keep-choices ${name}: ใบแต่ง ไม่มีคนรัก/ตายแล้ว/เลิกแล้ว = เติมคนรักหนึ่งคนแล้วเก็บการ์ด`, lost.every((kin) => { const x = press(old.choices, WED, ...kin); return !x.stale && x.n === 1; }));
    check(`keep-choices ${name}: โหลดซ้ำไม่เติมคนซ้ำ`, (() => {
      const x = press(old.choices, WED);
      const next = version(old.choices, WED);
      const again = restore(snapshot({ st: x.r.st, af: null, card: x.r.card, ui: {} }, next), next);
      return !repairLife(again.st, again.card) && mates(again.st) === 1;
    })());
    check(`keep-choices ${name}: ไม่ใช่ใบแต่ง ไม่มีคนรัก = ทิ้ง ไม่เติมคน`, lost.every((kin) => { const x = press(unwed, WED, ...kin); return x.stale && x.n === 0; }));
    check(`keep-choices ${name}: ใบแต่งที่ปุ่มขยับ = ทิ้ง ไม่เติมคน`, (() => { const x = press([c1, extra, c2, c3, c4, c5], WED); return x.stale && x.n === 0; })());
    const asks = (st) => st.scheduled.filter((x) => x.event.startsWith('court_ask_') || x.event.startsWith('meet_ask_'));
    const aged = (age) => {
      const r = restore(s.snap, version(old.choices, WED));
      withKin(Object.assign(r.st, { age }), []);
      repairLife(r.st, r.card);
      return r;
    };
    check(`keep-choices ${name}: แฟนที่เติมได้นัดใบขอแต่งปีหน้า · โหลดซ้ำไม่นัดซ้ำ · พ้นวัยไม่นัด`, (() => {
      const x = aged(25);
      const next = version(old.choices, WED);
      const again = restore(snapshot({ st: x.st, af: null, card: x.card, ui: {} }, next), next);
      repairLife(again.st, again.card);
      return asks(x.st).length === 1 && asks(x.st)[0].age === 26 && asks(again.st).length === 1 && asks(aged(60).st).length === 0;
    })());
    check(`keep-choices ${name}: อายุ 20 หลาย seed · ใบที่นัดผ่านเงื่อนไขคนในอายุที่นัด`, Array.from({ length: 60 }, (_, seed) => seed + 1).every((seed) => {
      const r = restore(s.snap, version(old.choices, WED));
      withKin(Object.assign(r.st, { age: 20, seed }), []);
      repairLife(r.st, r.card);
      const [ask] = asks(r.st);
      const ev = content.events.find((e) => e.id === ask?.event);
      return !!ev && whenOk(Object.assign(r.st, { age: ask.age }), { age: ev.when.age, family: ev.when.family });
    }));
    const SOLO = { ...OPEN, family: [WED.family[0]] };
    const mate = { ...partner, id: 90002, role: 'spouse' };
    check(`keep-choices ${name}: มีคู่อยู่/แยกทาง (ใบไม่กั้นคู่) = ไม่เติมคน`, [mate, { ...mate, status: 'apart', left: true }].every((m) => [WED, SOLO].every((w) => { const x = press(old.choices, w, m); return x.stale && x.n === 0; })));
    check(`keep-choices ${name}: มีคู่สมรสแล้ว (count 0) = ทิ้ง`, wed(partner, { ...partner, id: 90002, role: 'spouse' }));
    const queued = (choicesFor, ...kin) => {
      const next = version(choicesFor, WED);
      const r = restore(s.snap, next);
      withKin(r.st, kin).queue = [{ kind: 'eraEvent', ev: next.events.find((e) => e.id === src.id), age: r.st.age }, { kind: 'result', text: 'x_keep' }];
      r.st.done[src.id] = true;
      repairLife(r.st, r.card);
      return { n: mates(r.st), cards: r.st.queue.filter((c) => c.ev).length, plain: r.st.queue.some((c) => c.text === 'x_keep'), done: !!r.st.done[src.id] };
    };
    const [alone, paired, other, taken] = [queued(old.choices), queued(old.choices, partner), queued(unwed), queued(old.choices, mate)];
    check(`keep-choices ${name}: ใบแต่งในคิว ไม่มีคนรัก = เติมหนึ่งคนแล้วอยู่ · มีคนรัก = อยู่`, [alone, paired].every((q) => q.cards === 1 && q.done && q.plain && q.n === 1));
    check(`keep-choices ${name}: ใบในคิวที่ไม่ใช่ใบแต่ง/มีคู่อยู่ = ตัดและคืน done · ใบที่ไม่มี when อยู่ครบ`, [other, taken].every((q) => q.cards === 0 && !q.done && q.plain && q.n === 0));
    check(`keep-choices ${name}: ช่องอื่นของ when ไม่ตรวจ`, !load(s, old.choices, { flags: { has: ['zz_never'] } }).stale);
    const st = restore(s.snap, base).st;
    const point = turningPoint(st, s.card, base);
    const turn = (choices, w, ...kin) => {
      const p = ids ? point : { ...point, choices: point.choices.map(({ id, ...c }) => c) };
      const r = restore(p.snap, base);
      if (kin.length) withKin(r.st, kin);
      return turningOk({ ...p, snap: snapshot({ st: r.st }, base) }, version(choices, w));
    };
    check(`keep-choices ${name}: ลองอีกทาง — เพิ่มท้าย/มีคนรัก ได้ · แทรกกลาง/ไม่มีคนรัก ไม่ได้`, turn([c1, c2, c3, c4, c5, extra]) && turn(old.choices, WED, partner) && !turn([c1, extra, c2, c3, c4, c5]) && !turn(old.choices, WED));
  }
}
// world-overlap เซฟเก่า: ชีวิตที่ค้างจากรุ่นก่อนมีชุดจบโลกเล่นต่อจนจบปกติ ชุดจบโลกเริ่มชีวิตถัดไป
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  // เทสนี้วัดการจบโลก: รับคำชวนประตูคือออกจากโลกก่อนจบ บอทของเทสนี้จึงปฏิเสธ (ดึงเลขสุ่มเท่าเดิม)
  const stay = (card, i) => (card.id === 'isekai_door' && i === E.ENTRY.accept ? E.ENTRY.decline : i);
  const pick = (rng) => (card) => stay(card, openChoices(card)[rng.int(0, openChoices(card).length - 1)]);
  // ชีวิตค่า 0 เดินถึงอายุ 30 แล้วตั้งค่าซ้อน ถ่ายตอนการ์ดรอเลือก
  const saved = (seed, overlap) => {
    let text = null;
    playLife(seed, content, pick(makeRng(seed)), (card, st) => {
      if (text || st.age < 30 || !card.choices?.length || !st.pending || st.pending.alloc) return;
      st.overlap = overlap;
      text = snapshot({ st, card }, content);
      st.overlap = 0;
    });
    return text;
  };
  const older = (text) => {
    const raw = JSON.parse(text);
    delete raw.w;
    return JSON.stringify(raw);
  };
  const go = (text, seed) => {
    const { st, card } = restore(text, content);
    const age = st.age;
    choose(st, stay(card, openChoices(card)[0]));
    playLife(seed, content, pick(makeRng(seed)), undefined, st);
    return { st, age };
  };
  const texts = Array.from({ length: 60 }, (_, i) => mixSeed(i, 3600)).map((seed) => ({ seed, text: saved(seed, E.OVERLAP_STAGE_MIN[4]) })).filter((x) => x.text);
  const held = texts.map((x) => go(older(x.text), x.seed));
  check('wo เซฟเก่าขั้นสุด: ชีวิตที่ค้างเล่นต่อจนจบ ไม่โลกสิ้น', texts.length >= 40 && held.every((h) => h.st.worldHold && h.st.dead && !h.st.worldEnded) && held.some((h) => h.st.age > h.age), `${held.filter((h) => h.st.worldEnded).length}/${texts.length} โลกสิ้น`);
  const now = texts.map((x) => go(x.text, x.seed));
  check('wo เซฟของรุ่นนี้เอง: ไม่ถูกเลื่อน โลกสิ้นปีเดิม', now.every((n) => !('worldHold' in n.st) && n.st.worldEnded && n.st.age === n.age), `${now.filter((n) => n.st.worldEnded).length}/${texts.length}`);
  const again = (text) => {
    const r = restore(text, content);
    return snapshot({ st: r.st, card: r.card }, content);
  };
  const thrice = texts.slice(0, 10).map((x) => go(again(again(older(x.text))), x.seed));
  check('wo เซฟเก่าโหลดซ้ำหลายรอบ: ยังเลื่อนอยู่', thrice.every((h) => h.st.worldHold && !h.st.worldEnded));
  const low = restore(older(saved(texts[0].seed, E.OVERLAP_STAGE_MIN[4] - 1)), content).st;
  const tripping = JSON.parse(older(saved(texts[0].seed, E.OVERLAP_STAGE_MIN[4] - 1)));
  const mid = restore(JSON.stringify(tripping), content);
  mid.st.trip = { probe: true };
  const midHeld = restore(older(snapshot({ st: mid.st, card: mid.card }, content)), content).st;
  check('wo ตัวควบคุม: ต่ำกว่าขั้นสุดหนึ่งแต้มไม่เพิ่มช่อง · มีทริปค้างอยู่จึงเลื่อน', !('worldHold' in low) && midHeld.worldHold === true);
  const dead = held[0].st;
  check('wo เซฟเก่าหน้าหลังตาย: ไม่เพิ่มช่อง', (() => {
    const st = restore(older(snapshot({ st: { ...dead, worldHold: undefined } }, content)), content).st;
    return !st.worldHold;
  })());
  const nexts = held.slice(0, 20).map((h, i) => {
    const heir = nextLife(playAfterlife(h.st, (card) => card.choices.findIndex((_, k) => !card.locked?.[k])));
    const inherited = 'worldHold' in heir;
    const { state } = playLife(mixSeed(i, 3601), content, pick(makeRng(i)), undefined, heir);
    return { inherited, state };
  }).filter((n) => n.state.age >= 13);
  check('wo รุ่นถัดจากชีวิตที่เลื่อน: ไม่สืบช่อง และเข้าชุดจบโลก', nexts.length >= 10 && nexts.every((n) => !n.inherited && n.state.worldEnded), `${nexts.filter((n) => n.state.worldEnded).length}/${nexts.length}`);
}

// ใบ 474 ตระกูลที่โลกต้องสิ้น: ปุ่มสายเลือด/ผู้สืบทอดล็อก · เกิดใหม่ยังเปิด
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const BLOOD = E.PATHS.findIndex((p) => p.id === 'blood');
  const REBORN = E.PATHS.findIndex((p) => p.id === 'reborn');
  const top = E.OVERLAP_STAGE_MIN[E.WORLD_END.stage];
  const life = (k) => playLife(mixSeed(k, 4740), content, BOTS.สุ่ม).state;
  const toPath = (st) => {
    const af = E.startAfterlife(st);
    for (let card = E.nextAfterCard(af); !card.done; card = E.nextAfterCard(af)) {
      if (card.kind === 'path') return { af, card };
      if (card.choices?.length) E.chooseAfter(af, openChoices(card)[0]);
    }
    return null;
  };
  const found = (role) => {
    for (let k = 0; k < 3000; k++) {
      const st = life(k);
      const heirs = st.dead && !st.worldEnded ? E.heirCandidates(st) : [];
      if (heirs.length && heirs.every((h) => (h.role === 'disciple') === (role === 'disciple')) && toPath({ ...life(k), overlap: 0 })) return k;
    }
    return null;
  };
  const at = (k, overlap, extra) => toPath({ ...life(k), overlap, ...extra });
  const refused = (p) => {
    try { E.chooseAfter(p.af, BLOOD, p.card.heirs[0].id); return false; } catch { return true; }
  };
  const locked = (p) => !!p.card.locked[BLOOD] && !p.card.locked[REBORN] && refused(p);
  for (const role of ['kin', 'disciple']) {
    const k = found(role);
    check(`474 ${role}: หาชีวิตที่มีผู้สืบได้`, k !== null);
    if (k === null) continue;
    const due = at(k, top), under = at(k, top - 1);
    check(`474 ${role}: ถึงขั้นสุด ปุ่มล็อก กดแล้วโยน เกิดใหม่เปิด`, locked(due), String(due.card.locked));
    E.chooseAfter(due.af, REBORN);
    check(`474 ${role}: เกิดใหม่กดได้จริง`, due.af.path === 'reborn');
    check(`474 ${role}: ต่ำกว่าขั้นสุดหนึ่งแต้ม ปุ่มเปิดและกดได้`, under.card.locked[BLOOD] === null && !refused(under));
    check(`474 ${role}: ชีวิตที่ถูกเลื่อนโลกสิ้น ตายแล้วล็อก`, locked(at(k, top, { worldHold: true })));
    // เซฟจากรุ่นก่อนมีกติกา: การ์ดที่ค้างจำช่องว่าง
    const old = at(k, top);
    old.card.locked[BLOOD] = null;
    const load = (p) => {
      const r = restore(snapshot({ st: p.af.st, af: p.af, card: p.card, ui: {} }, content), content);
      return { af: r.af, card: r.card };
    };
    const once = load(old);
    check(`474 ${role}: เซฟเก่าบนจอเลือกทาง โหลดแล้วล็อก โหลดซ้ำยังล็อก`, !!once.card.locked[BLOOD] && locked(load(once)));
    check(`474 ${role}: ตัวควบคุม โหลดตระกูลไม่ถึงคิว ปุ่มยังเปิด`, load(at(k, top - 1)).card.locked[BLOOD] === null);
  }
}

// tld 06: ชีวิตเพื่อนรุ่น = ฟังก์ชันล้วนจาก seed+id+ปีเกิด+เพศ
{
  const era = loadContent().era;
  const f = { id: 40001, sex: 'หญิง', born: 2525 };
  const lives = Array.from({ length: 4000 }, (_, i) => cohortLife(era, i + 1, f));
  check('tld06 เพื่อนรุ่น: เรียกซ้ำได้ชีวิตเดิม', lives.every((l, i) => JSON.stringify(l) === JSON.stringify(cohortLife(era, i + 1, { ...f }))));
  check('tld06 เพื่อนรุ่น: คนละ seed ได้ชีวิตต่างกัน', new Set(lives.map((l) => JSON.stringify(l))).size > 100);
  check('tld06 เพื่อนรุ่น: ไม่แต่ง = ไม่มีลูก ไม่หย่า', lives.every((l) => l.wed !== null || (l.kids.length === 0 && l.divorced === null)));
  const mean = lives.reduce((s, l) => s + l.kids.length, 0) / lives.length;
  check('tld06 เพื่อนรุ่น: ลูกเฉลี่ยทั้งรุ่นตรงตาราง', Math.abs(mean - era.cohort.childrenMean['2520']) < 0.08, mean.toFixed(3));
  const wedFloor = era.cohort.everMarried['2520'];
  check('tld06 เพื่อนรุ่น: รุ่นหลัง % เคยแต่งไม่ต่ำกว่ารุ่น 2520', ['2530', '2540'].every((k) => ['ชาย', 'หญิง'].every((s) => era.cohort.everMarried[k][s] >= wedFloor[s])));
  for (const born of [2535, 2545]) {
    const late = Array.from({ length: 4000 }, (_, i) => cohortLife(era, i + 1, { ...f, born }));
    const m = late.reduce((s, l) => s + l.kids.length, 0) / late.length;
    check(`tld06 เพื่อนรุ่น: ยกพื้นแล้วลูกเฉลี่ยรุ่นเกิด ${born} ยังตรงตาราง`, Math.abs(m - era.cohort.childrenMean[cohortKey(era.cohort, born)]) < 0.08, m.toFixed(3));
  }
  for (const born of [2505, 2525, 2545]) {
    const split = Array.from({ length: 4000 }, (_, i) => cohortLife(era, i + 1, { ...f, born })).filter((l) => l.divorced !== null);
    const { min, max } = era.cohort.divorceAfter;
    const many = split.filter((l) => l.kids.length > 1);
    check(`tld06 เพื่อนรุ่น: รุ่นเกิด ${born} ไม่มีลูกเกิดปีที่หย่าหรือหลังหย่า`, many.length > 50 && split.every((l) => l.kids.every((k) => k < l.divorced)), `หย่า ${split.length} · ลูก 2 คนขึ้นไป ${many.length}`);
    check(`tld06 เพื่อนรุ่น: รุ่นเกิด ${born} ปีหย่ายังอยู่ในช่วงของตาราง`, split.every((l) => l.divorced - l.wed >= min && l.divorced - l.wed <= max));
  }
  check('tld06 เพื่อนรุ่น: ปีเกิดนอกตารางใช้รุ่นขอบ', cohortKey(era.cohort, 2493) === '2500' && cohortKey(era.cohort, 2578) === '2540');
  const kid = cohortAt(era, 1, f, 10), old = cohortAt(era, 1, f, 70);
  check('tld06 เพื่อนรุ่น: เด็กยังไม่มีงาน · แก่เลิกทำงานแต่ยังจำงานได้', kid.job === null && kid.payRatio === null && !old.working && old.job !== null);
}
// tld 06 ขั้น 1: เพื่อนรุ่นเกิดพร้อมเราทุกชีวิต โดยคนอื่นในบ้านต้องเท่าชีวิตที่ไม่มีเขา
{
  const content = loadContent();
  const bare = (st) => { st.kin = st.kin.filter((m) => !m.cohort); return st; };
  const sts = Array.from({ length: 200 }, (_, i) => newLife(mixSeed(6, i), content));
  check('tld06 เกิด: ทุกชีวิตมีเพื่อนรุ่น 1 คน ปีเกิดและเพศเดียวกับเรา มีชื่อ', sts.every((st) => st.kin.filter((m) => m.cohort).length === 1 && cohortOf(st).born === st.birthYear && cohortOf(st).sex === st.sex && !!cohortOf(st).name));
  check('tld06 เกิด: ไม่เป็นคนเป้าของการ์ด · id ชุดของตัวเอง ไม่เลื่อน id คนในบ้าน', sts.every((st) => st.kinFocus?.peer === undefined && cohortOf(st)?.id === 40001));
  // เพื่อนไม่ชนชื่อ = คนใหม่ได้ชื่อเดิมทุกชีวิต · ชน = ได้ชื่ออื่น
  const clash = (make) => sts.slice(0, 60).every((_, i) => {
    const life = (name) => { const st = newLife(mixSeed(6, i), content); if (name) cohortOf(st).name = name; return st; };
    const want = make(bare(life()));
    const hit = make(life(want));
    return !!want && hit && hit !== want && make(life('ไม่ชนใคร')) === want && (cohortOf(life()).name === want || make(life()) === want);
  });
  check('tld06 ชื่อ: คนที่เข้าบ้านทีหลังได้ชื่อเดิม เว้นแต่ชนเพื่อน', clash((st) => { st.age = 25; return addMember(st, 'spouse').name; }));
  check('tld06 ชื่อ: คนรู้จักที่มาช่วยได้ชื่อเดิม เว้นแต่ชนเพื่อน', clash((st) => {
    st.age = 40;
    Object.assign(st, { network: 100, workFrom: 20 });
    for (let i = 0; i < 50; i++) {
      const aid = netAid(st, { category: 'health' }, { effects: {} });
      if (aid) return aid.name;
    }
    return null;
  }));
  const walk = (st) => { for (let a = 1; a <= 90; a++) { st.age = a; ageKin(st, st.birthYear + a); } return st; };
  const pairs = sts.slice(0, 60).map((_, i) => [walk(newLife(mixSeed(6, i), content)), walk(bare(newLife(mixSeed(6, i), content)))]);
  const rest = (st) => JSON.stringify([st.kin.filter((m) => !m.cohort), st.kinLoss, st.flags, st.kinRng.next(), st.kinCauseRng.next()]);
  check('tld06 รายปี: ญาติ การสูญเสีย ธง และตัวสุ่มของบ้านเท่าชีวิตที่ไม่มีเพื่อน', pairs.every(([a, b]) => rest(a) === rest(b)));
  const gone = pairs.map(([a]) => a).filter((st) => !cohortOf(st).alive);
  check('tld06 ตาย: เพื่อนรุ่นที่จากไปไม่เข้ารายชื่อผีญาติของตระกูล', gone.length > 0 && gone.every((st) => !deadKinOf(st).some((e) => e.role === 'peer')), `ตาย ${gone.length}/60`);
  const parent = playLife(mixSeed(6, 1), content, BOTS.สุ่ม).state;
  const heir = nextLife(playAfterlife(parent, BOTS.สุ่ม));
  check('tld06 ชีวิตถัดไป: ได้เพื่อนรุ่นใหม่ 1 คน ปีเกิดของตัวเอง', heir.kin.filter((m) => m.cohort).length === 1 && cohortOf(heir).born === heir.birthYear);

  // นัดเจอ + ความสัมพันธ์ (ขั้น 3): การ์ดจำลอง 4 ใบ ไม่พึ่งเนื้อหาจริง
  const ids = COHORT_PLAN.meets.map(([id]) => id);
  const none = { ...content, events: content.events.filter((e) => !ids.includes(e.id)) };
  const meet = (id) => ({ id, type: 'A', category: 'society', stage: 'ทำงาน', years: [2500, 2650], when: { family: [{ role: 'peer', alive: true }] }, text: 'เจอ{ชื่อเพื่อนรุ่น}', choices: ['ก', 'ข', 'ค', 'ง'].map((text) => ({ text, merit: [{ cat: 'neutral' }] })) });
  const cards = { ...none, events: [...none.events, ...ids.map(meet)] };
  const plan = (st) => st.scheduled.filter((x) => ids.includes(x.event));
  const born = Array.from({ length: 200 }, (_, i) => newLife(mixSeed(6, i), cards));
  check('tld06 นัด: ทุกชีวิตมี 4 นัดตามลำดับ ห่างอายุกลางไม่เกิน 3 ปี', born.every((st) => plan(st).length === 4 && plan(st).every((x, k) => x.event === ids[k] && Math.abs(x.age - COHORT_PLAN.meets[k][1]) <= 3)));
  check('tld06 นัด: อายุนัดกระจายครบ 7 ปีของทุกช่วง', ids.every((_, k) => new Set(born.map((st) => plan(st)[k].age)).size === 7));
  const strip = (st) => JSON.stringify([st.kin, st.scheduled.filter((x) => !ids.includes(x.event)), st.rng.next(), st.kinRng.next(), st.famRng.next()]);
  check('tld06 นัด: ไม่มีการ์ดในเนื้อหา = ไม่มีนัด · มีการ์ดแล้วตัวสุ่มอื่นตอนเกิดไม่ขยับ', born.slice(0, 60).every((st, i) => { const b = newLife(mixSeed(6, i), none); return !plan(b).length && strip(b) === strip(st); }));
  const late = Array.from({ length: 60 }, (_, i) => { const st = newLife(mixSeed(6, i), cards); const want = plan(st).filter((y) => y.age > 25); st.scheduled = []; st.age = 25; cohortPlan(st); return [want, plan(st)]; });
  check('tld06 นัด: เริ่มเล่นกลางวัยข้ามนัดที่ผ่านแล้ว นัดที่เหลืออายุเท่าเดิม', late.every(([want, got]) => JSON.stringify(want) === JSON.stringify(got)) && new Set(late.map(([, got]) => got.length)).size === 2);
  const old = newLife(mixSeed(6, 1), cards);
  const named = fillText('{ชื่อเพื่อนรุ่น}', old) === cohortOf(old).name;
  bare(old).scheduled = [];
  cohortPlan(old);
  famOps(old, { family: [{ tie: 'rival' }, { bond: 'peer', d: 5 }] });
  check('tld06 เซฟเก่าไม่มีเพื่อน: ไม่มีนัด · ชื่อเป็นคำกลาง · ตัวเลือกไม่พัง', named && !plan(old).length && fillText('{ชื่อเพื่อนรุ่น}', old) === 'เพื่อนรุ่นเดียวกัน');
  check('tld06 ช่องงาน/บ้าน: เซฟเก่าไม่มีเพื่อนได้คำกลาง', fillText('{งานเพื่อนรุ่น}|{บ้านเพื่อนรุ่น}', old) === 'มีงานของตัวเอง|มีบ้านของตัวเอง');
  // เทียบจากเส้นชีวิตดิบ (cohortLife) ไม่ผ่าน cohortAt — ช่องอ่าน seed หรืออายุผิดต้องตก
  const slots = { bad: 0, seen: new Set() };
  for (let i = 0; i < 200; i++) {
    const st = newLife(mixSeed(6, i), content);
    const l = cohortLife(st.content.era, st.seed, cohortOf(st));
    const t = st.content.era.cohort;
    for (const age of [22, 25, 42, 60, 63]) {
      st.age = age;
      const [job, home] = fillText('{งานเพื่อนรุ่น}|{บ้านเพื่อนรุ่น}', st).split('|');
      const word = COHORT_JOB_WORDS[l.job];
      const wantJob = age < t.workFrom[l.level] ? 'ยังเรียนอยู่' : age >= t.retireAt ? `เคย${word}` : word;
      const kids = l.kids.filter((k) => k <= age).length;
      const wed = l.wed !== null && age >= l.wed;
      const split = wed && l.divorced !== null && age >= l.divorced;
      const wantHome = !wed ? 'ยังโสด' : split ? `หย่าแล้ว${kids ? ` มีลูก ${kids} คน` : ''}` : `แต่งงานแล้ว ${kids ? `มีลูก ${kids} คน` : 'ไม่มีลูก'}`;
      if (!word || job !== wantJob || home !== wantHome) slots.bad++;
      slots.seen.add(age < t.workFrom[l.level] ? 'เรียน' : age >= t.retireAt ? 'เลิกงาน' : 'ทำงาน').add(home.replace(String(kids), 'N'));
    }
  }
  check('tld06 ช่องงาน/บ้าน: ตรงเส้นชีวิตของเพื่อนทุกอายุ และเจอครบทุกแบบ', slots.bad === 0 && slots.seen.size === 8, `ผิด ${slots.bad} · แบบ ${[...slots.seen].join(' / ')}`);
  check('tld06 ช่องงาน/บ้าน: ทุกอาชีพของตารางมีคำ · lint วัดความยาวไม่ต่ำกว่าคำจริง', content.era.cohort.jobs.every((j) => COHORT_JOB_WORDS[j] && cohortJobText({ job: j, working: false }).length <= LINT_SLOTS.งานเพื่อนรุ่น.length) && cohortHomeText({ status: 'married', children: 9 }).length <= LINT_SLOTS.บ้านเพื่อนรุ่น.length);
  const passed = newLife(mixSeed(6, 3), content);
  const slotAt = (age) => { passed.age = age; return fillText('{งานเพื่อนรุ่น}|{บ้านเพื่อนรุ่น}', passed); };
  const then = slotAt(25), later = slotAt(70);
  Object.assign(cohortOf(passed), { alive: false, diedAge: 25 });
  check('tld06 ช่องงาน/บ้าน: เพื่อนตายแล้วหยุดที่ตอนตาย', then !== later && slotAt(70) === then);
  // ตารางหน้าจบ: เทียบกับเส้นชีวิตดิบและ state ตรง ๆ ไม่ผ่าน cohortNow
  const tab = { n: 0, bad: 0, short: 0, seen: new Set() };
  for (let i = 0; i < 120; i++) {
    let end = null;
    const st = playLife(mixSeed(6, i), cards, BOTS.สุ่ม, (card) => { if (card.kind === 'death') end = card; }).state;
    if (!end) continue;
    if (end.short) { tab.short++; if (end.cohort) tab.bad++; continue; }
    tab.n++;
    const f = cohortOf(st), l = cohortLife(st.content.era, st.seed, f), at = f.alive ? st.age : f.diedAge;
    const rows = Object.fromEntries((end.cohort?.rows ?? []).map(([key, ...v]) => [key, v]));
    const num = (x) => Number(/\d+/.exec(x ?? '')?.[0] ?? 0);
    const ok = end.cohort?.name === f.name && Object.keys(rows).join() === 'อายุ,งาน,ลูก,สาเหตุ'
      && num(rows.อายุ[0]) === st.age && num(rows.อายุ[1]) === at && rows.อายุ[1].includes('ยังอยู่') === f.alive
      && num(rows.ลูก[0]) === st.kin.filter((m) => m.role === 'child').length && num(rows.ลูก[1]) === l.kids.filter((x) => x <= at).length
      && (at < st.content.era.cohort.workFrom[l.level] ? /^ยัง(ไม่ทำงาน|เรียนอยู่)$/.test(rows.งาน[1]) : rows.งาน[1].endsWith(COHORT_JOB_WORDS[l.job]))
      && (rows.สาเหตุ[1] === '–') === f.alive && Object.values(rows).flat().every((v) => v && !/undefined|null|NaN/.test(v));
    if (!ok) tab.bad++;
    tab.seen.add(f.alive ? 'อยู่' : 'ตายก่อน');
  }
  check('tld06 ตารางจบ: ทุกแถวตรงเส้นชีวิตของเรากับเพื่อน · ใบเด็กไม่มีตาราง', tab.n > 0 && tab.short > 0 && tab.bad === 0 && tab.seen.size === 2, `ตาราง ${tab.n} · ใบเด็ก ${tab.short} · ผิด ${tab.bad} · ${[...tab.seen].join('/')}`);
  const kidGone = newLife(mixSeed(6, 3), content);
  kidGone.age = 40;
  Object.assign(cohortOf(kidGone), { alive: false, diedAge: 3, cause: 'self_harm' });
  const early = cohortTable(kidGone).rows;
  kidGone.kin = kidGone.kin.filter((m) => !m.cohort);
  check('tld06 ตารางจบ: เพื่อนตายตอนเด็กไม่ขึ้น "ยังเรียนอยู่" · เหตุที่ไม่มีคำไม่หลุดคีย์ · เซฟเก่าไม่มีตาราง', early[1][2] === 'ยังไม่ทำงาน' && early[3][2] === 'ไม่ได้บันทึกไว้' && cohortTable(kidGone) === null);
  let met = 0, missed = 0, wrong = 0;
  for (let i = 0; i < 60; i++) {
    const seen = [];
    const st = playLife(mixSeed(6, i), cards, BOTS.สุ่ม, (card, s) => {
      if (card.kind !== 'event' || !ids.includes(card.id)) return;
      seen.push(card.id);
      if (!cohortOf(s).alive || !card.text.includes(cohortOf(s).name)) wrong++;
    }).state;
    met += seen.length;
    const f = cohortOf(st);
    if (!f.alive) missed += COHORT_PLAN.meets.filter(([id, mid]) => !seen.includes(id) && mid - 3 > f.diedAge && mid + 3 < st.age).length;
  }
  check('tld06 นัด: การ์ดออกเฉพาะตอนเพื่อนยังอยู่และเรียกชื่อเขา · เพื่อนตายแล้วนัดหาย', met > 0 && missed > 0 && wrong === 0, `ออก ${met} · หายเพราะตาย ${missed} · ผิด ${wrong}`);
  const t = newLife(mixSeed(6, 2), content);
  const peer = (tie) => famOk(t, { role: 'peer', alive: true, tie });
  const before = [peer('rival'), Object.hasOwn(cohortOf(t), 'tie')];
  famOps(t, { family: [{ tie: 'rival' }] });
  const rival = [peer('rival'), peer(['respect', 'rival']), peer('apart')];
  famOps(t, { family: [{ tie: 'apart' }] });
  check('tld06 ความสัมพันธ์: ยังไม่เลือกไม่มีช่อง · ตัวเลือกตั้งและเปลี่ยนได้ · เงื่อนไขอ่านตรงแบบ', JSON.stringify([before, rival, peer('apart'), peer('rival')]) === '[[false,false],[true,true,false],true,false]');
  const bond = cohortOf(t).bond;
  t.kinCared = false;
  famOps(t, { family: [{ bond: 'peer', d: 7 }] });
  check('tld06 ความผูกพัน: ขึ้นที่เพื่อน ไม่นับเป็นการดูแลคนในบ้าน', cohortOf(t).bond === bond + 7 && t.kinCared === false);
  famOps(t, { family: [{ bond: 'all', d: 1 }] });
  check('tld06 ความผูกพัน: ดูแลคนในบ้านยังนับเหมือนเดิม', t.parents.some((p) => p.alive) && t.kinCared === true);
  cohortOf(t).alive = false;
  famOps(t, { family: [{ tie: 'respect' }] });
  check('tld06 ความสัมพันธ์: เพื่อนตายแล้วไม่เปลี่ยน', cohortOf(t).tie === 'apart');
  const lintCard = (id, when, family) => lintAll([{ file: 'x.yaml', doc: { events: [{ ...meet(id), when, choices: meet(id).choices.map((c, i) => (i || !family ? c : { ...c, family })) }] } }], lintCtx()).map((p) => p.rule);
  const hit = (rule, when, family) => lintCard('cohort_lint', when, family).includes(rule);
  const F = (o) => ({ family: [{ role: 'peer', alive: true, ...o }] });
  check('tld06 lint: tie ผิดค่า/ผิดบทบาทตก · ถูกแบบผ่าน', hit('family-ops', F({}), [{ tie: 'friend' }]) && !hit('family-ops', F({}), [{ tie: 'rival' }]) && hit('when-shape', F({ tie: 'friend' })) && hit('when-shape', F({ tie: [] })) && hit('when-shape', F({ role: 'child', tie: 'rival' })) && !hit('when-shape', F({ tie: ['rival', 'apart'] })));
}
// tld 06 (decisions tld 773): นัดวัยหนุ่มสาวไม่หักโควตาการ์ดสุ่มของปี · นัดอื่นของชุดและการ์ดผู้ใหญ่ที่ติด quota_free: true ยังหัก 1
{
  const E = await import('../src/engine/index.mjs');
  const base = loadContent();
  const owedBy = (id, age, edit) => {
    const content = edit ? { ...base, events: base.events.map((e) => (e.id === id ? edit(e) : e)) } : base;
    const st = newLife(mixSeed(1, 77300), content);
    st.age = age;
    st.due = [];
    st.advance = false;
    for (const e of base.events) if (e.id.startsWith('milestone_')) st.done[e.id] = true;
    st.scheduled = [{ event: id, age }];
    const before = st.poolOwed ?? 0;
    const card = E.nextCard(st);
    return { id: card.id, owed: (st.poolOwed ?? 0) - before };
  };
  const got = COHORT_PLAN.meets.map(([id, mid]) => owedBy(id, mid));
  check('tld06 โควตา: การ์ดของทุกนัดออกจริง', got.every((g, i) => g.id === COHORT_PLAN.meets[i][0]), JSON.stringify(got));
  check('tld06 โควตา: เฉพาะนัดวัยหนุ่มสาวไม่หัก นัดอื่นหัก 1', got.every((g) => g.owed === (g.id === 'cohort_young' ? 0 : 1)), JSON.stringify(got));
  const plain = owedBy('cohort_young', 25, ({ quota_free, ...e }) => e), kidOnly = owedBy('cohort_young', 25, (e) => ({ ...e, quota_free: true }));
  check('tld06 โควตา: ตัวควบคุม ใบเดิมไม่ติดช่องหรือติดแบบวัยเด็ก หัก 1', [plain, kidOnly].every((g) => g.id === 'cohort_young' && g.owed === 1), JSON.stringify([plain, kidOnly]));
}
// tld 06: ค่าที่เจ้าของเคาะเขียนเป็นเลขตรง ๆ ไม่อ่านจาก COHORT_PLAN หรือ yaml เพราะแก้ต้นทางแล้วเทสต้องตก (decisions tld 506 อายุนัด · 670 ความผูกพันและปิดสาย)
{
  const E = await import('../src/engine/index.mjs');
  const base = loadContent();
  const MEET_AGES = { cohort_child: [7, 13], cohort_young: [22, 28], cohort_mid: [39, 45], cohort_old: [57, 63] };
  const BOND = { rival: 20, respect: 25, apart: -10, keep: 20 };
  const ids = Object.keys(MEET_AGES);
  const births = Array.from({ length: 200 }, (_, i) => newLife(mixSeed(6, i), base));
  const span = Object.fromEntries(ids.map((id) => {
    const ages = births.flatMap((st) => st.scheduled.filter((x) => x.event === id).map((x) => x.age));
    return [id, [Math.min(...ages), Math.max(...ages)]];
  }));
  check('tld06 ค่าเคาะ: นัดอายุ 10/25/42/60 บวกลบ 3', JSON.stringify(span) === JSON.stringify(MEET_AGES), JSON.stringify(span));
  // เล่นการ์ดจริงจนกดตัวเลือก · เริ่มความผูกพันที่ 50 ให้ห่างพื้นและเพดาน
  const play = (id, way) => {
    const ev = base.events.find((e) => e.id === id);
    const st = newLife(mixSeed(1, 77300), base);
    st.age = MEET_AGES[id][0] + 3;
    st.due = [];
    st.advance = false;
    for (const e of base.events) if (e.id.startsWith('milestone_')) st.done[e.id] = true;
    st.scheduled = [{ event: id, age: st.age }];
    cohortOf(st).bond = 50;
    if (E.nextCard(st).id !== id) return { id, way, bond: 'การ์ดไม่ออก' };
    E.choose(st, ev.choices.findIndex((c) => c.id === `${id}_${way}`));
    return { id, way, bond: cohortOf(st).bond - 50, end: !!st.arcs.cohort.end };
  };
  const plays = ids.flatMap((id) => Object.keys(BOND).map((way) => play(id, way)));
  const badBond = plays.filter((p) => p.bond !== BOND[p.way]);
  check('tld06 ค่าเคาะ: ความผูกพัน แข่ง +20 เคารพ +25 ห่าง -10 ตัวเลือกที่ 4 +20 ทุกใบ', plays.length === 16 && !badBond.length, JSON.stringify(badBond));
  const badEnd = plays.filter((p) => p.end !== (p.id === 'cohort_old'));
  check('tld06 ค่าเคาะ: ใบวัย 60 ปิดสายทุกตัวเลือก ใบก่อนหน้าไม่ปิด', !badEnd.length, JSON.stringify(badEnd));
}
// ---------- ใบ 429: ด่าน arcs แยก "คนของการ์ดตายก่อน" ออกจาก "นัดหาย" ----------
{
  const E = await import('../src/engine/index.mjs');
  const c = loadContent();
  const ev = c.events.find((e) => e.id === 'pupil_pass_02');
  const AGE = 65;
  const mk = (...k) => ({ birthYear: 2500, kin: k.map((m) => ({ role: 'disciple', born: 2522, alive: true, diedAge: null, ...m })) });
  const dead = (teacherAge) => ({ alive: false, diedAge: 2500 + teacherAge - 2522 });
  for (const [name, st, e, want] of [
    ['ศิษย์ตายก่อนปีนัด', mk(dead(60)), ev, true],
    ['ศิษย์ตายปีเดียวกับนัด', mk(dead(AGE)), ev, true],
    ['คนหนึ่งตาย อีกคนอายุไม่ถึง 28', mk(dead(60), { born: 2545 }), ev, true],
    ['ศิษย์ตายหลังปีนัด', mk(dead(AGE + 1)), ev, false],
    ['ศิษย์ยังอยู่', mk({}), ev, false],
    ['ไม่เคยมีศิษย์', mk(), ev, false],
    ['คนหนึ่งตาย อีกคนอายุถึง', mk(dead(60), {}), ev, false],
    ['การ์ดไม่ขอคน', mk(dead(60)), { id: 'x' }, false],
  ]) check(`ใบ 429 ${name}: ${want ? 'ไม่นับว่าหาย' : 'ยังนับว่าหาย'}`, personGone(st, e, AGE) === want);
  const mate = c.events.find((e) => e.id === 'cohort_old');
  const withMate = (diedAt) => ({ birthYear: 2500, kin: [{ role: 'peer', cohort: true, born: 2500, alive: false, diedAge: diedAt }] });
  check('ใบ 429 เพื่อนรุ่นตายปีเดียวกับนัด: ยังนับว่าหาย', mate?.arc === 'cohort' && personGone(withMate(60), mate, 60) === false);
  check('ใบ 429 ตัวควบคุม: การ์ดเดียวกันที่ไม่ใช่สายเพื่อนรุ่น ไม่นับว่าหาย', personGone(withMate(60), { ...mate, arc: 'x' }, 60) === true);
  // เล่นผ่านแกน: รับศิษย์ตอนครู 50 นัดไว้ตอน 65 · how = สิ่งที่เกิดตอนครู 60
  const live = (how) => {
    for (let i = 0; i < 40; i++) {
      let m, done, fired = false;
      const { state: st } = playLife(mixSeed(77, i), c, random, (card, s) => {
        if (!m && s.age >= 50) {
          s.kin = s.kin.filter((x) => x.role !== 'disciple');
          m = E.addMember(s, 'disciple', { born: s.birthYear + 22 });
          s.scheduled = [...s.scheduled.filter((x) => x.event !== ev.id), { event: ev.id, age: AGE }];
        }
        if (m && !done && s.age >= 60) {
          done = true;
          if (how === 'die') Object.assign(m, { alive: false, diedAge: s.birthYear + s.age - m.born });
          if (how === 'drop') s.scheduled = s.scheduled.filter((x) => x.event !== ev.id);
        }
        if (card.id === ev.id) fired = true;
      });
      if (m && st.age > AGE + 1 && (how === 'die' || m.alive)) return { fired, gone: personGone(st, ev, AGE) };
    }
    return null;
  };
  const [ok, die, drop] = [live(''), live('die'), live('drop')];
  check('ใบ 429 เล่นจริง ตัวควบคุม: ศิษย์อยู่ นัดอยู่ การ์ดออก', ok?.fired === true, JSON.stringify(ok));
  check('ใบ 429 เล่นจริง: ศิษย์ตายก่อนนัด การ์ดไม่ออกและไม่นับว่าหาย', die?.fired === false && die.gone === true, JSON.stringify(die));
  check('ใบ 429 เล่นจริง: ศิษย์ยังอยู่แต่นัดหลุด ยังนับว่าหาย', drop?.fired === false && drop.gone === false, JSON.stringify(drop));
}
// tld 07: นิสัยเพื่อน 1 คำ — ลำดับคำกับตารางการ์ดเขียนตรง ๆ ไม่อ่านจาก yaml หรือ cohortNature เพราะสลับลำดับที่ต้นทางแล้วเทสต้องตก
{
  const content = loadContent();
  const WORDS = ['เข้ากับคนง่าย', 'ใฝ่รู้', 'ขยันรับผิดชอบ', 'ใจกล้า', 'สงบใจ'];
  const LINES = {
    cohort_child: ['ชวนเด็กข้างบ้านมายืนเชียร์', 'วัดระยะด้วยนิ้วอยู่หลายรอบ', 'กวาดใบไม้ออกจากวงจนเกลี้ยง', 'ถอยไปยืนไกลกว่าเส้นอีกก้าว', 'รอจนลมหยุดแล้วค่อยย่อตัวเล็ง'],
    cohort_young: ['ชวนคนทั้งแถวคุยอยู่', 'อ่านป้ายประกาศรออยู่', 'ถือเอกสารมาครบทุกใบ', 'ถามเจ้าหน้าที่เสียงดัง', 'ยืนรอเฉย ๆ ไม่ชะเง้อ'],
    cohort_mid: ['ทักคนที่เดินผ่านหน้าบ้าน', 'มองหนังสือบนชั้นในบ้าน', 'ชี้ว่ารางน้ำหน้าบ้านหลุด', 'ชะโงกข้ามประตูเข้ามาดู', 'ยืนมองต้นไม้หน้าบ้านนาน'],
    cohort_old: ['เล่าทีละชื่อแล้วยื่นปากกา', 'ทวนปีเกิดแล้วยื่นปากกา', 'นับซ้ำแล้วยื่นปากกาให้', 'ดันปากกาใส่มือคุณ', 'วางปากกาลงข้างมือคุณ'],
  };
  const mark = '{นิสัยเพื่อน:0|1|2|3|4}';
  const word = (st) => familyOf(st).find((m) => m.role === 'peer')?.nature;
  const sts = Array.from({ length: 1000 }, (_, i) => newLife(mixSeed(7, i), content));
  const count = WORDS.map((w) => sts.filter((st) => word(st) === w).length / sts.length);
  check('tld07 นิสัย: ครบ 5 คำ คำละราว 20%', count.every((p) => Math.abs(p - 0.2) < 0.04), count.map((p) => p.toFixed(3)).join(' '));
  check('tld07 แผง: เฉพาะเพื่อนรุ่นที่มีคำนิสัย', sts.every((st) => familyOf(st).every((m) => (m.role === 'peer' ? WORDS.includes(m.nature) : !Object.hasOwn(m, 'nature')))));
  check('tld07 การ์ด: ลำดับทางตรงกับคำในแผง', sts.every((st) => WORDS[Number(fillText(mark, st))] === word(st)));
  const cards = Object.keys(LINES).map((id) => content.events.find((e) => e.id === id));
  const off = sts.slice(0, 100).flatMap((st) => cards.flatMap((e) => {
    const text = fillText(e.text, st);
    const hit = LINES[e.id].filter((l) => text.includes(l));
    return hit.length === 1 && hit[0] === LINES[e.id][WORDS.indexOf(word(st))] ? [] : [`${e.id}/${word(st)}`];
  }));
  check('tld07 การ์ด: 4 ใบเล่าตรงนิสัยในแผง', !off.length, off.slice(0, 3).join(' '));
  const moved = sts.slice(0, 60).filter((st) => {
    const want = word(st), before = snapshot({ st }, content);
    fillText(mark, st);
    const same = snapshot({ st }, content) === before;
    const back = restore(before, content).st;
    back.age = 60;
    return !same || word(back) !== want;
  });
  check('tld07 นิสัย: เท่าเดิมหลังเซฟ/โหลดและอายุมากขึ้น · อ่านแล้ว state ไม่เปลี่ยน', !moved.length, `ผิด ${moved.length}`);
  const gone = sts[0];
  cohortOf(gone).alive = false;
  const none = sts[1];
  none.kin = none.kin.filter((m) => !m.cohort);
  check('tld07 เพื่อนตาย: แผงไม่มีคำ', word(gone) === undefined);
  check('tld07 เซฟเก่าไม่มีเพื่อน: แผงไม่มีคำ การ์ดเว้นว่าง', word(none) === undefined && fillText(`[${mark}]`, none) === '[]');
}
// ใบ world-overlap 30 คนไทยแปลกหน้าหลงมิติ: ขั้น 0–1 ไม่เจอ · ขั้น 2 และ 4 เจอได้ทั้งสองใบ เฉพาะแคว้นเมืองใหญ่
{
  const I = await import('../src/engine/isekai.mjs');
  loadContent();
  const LOST = ['cp_lost_winrider', 'cp_lost_lottery'];
  const BIG = ['helvard', 'verdani', 'marishaven', 'red_sands'];
  const run = (overlapStage, n = 200) => {
    const seen = Object.fromEntries(LOST.map((id) => [id, 0]));
    let outside = 0;
    let most = 0;
    for (let seed = 1; seed <= n; seed++) {
      const isk = I.startIsekai({ seed, overlapStage });
      let inTrip = 0;
      for (let g = 0; g < 400; g++) {
        const c = I.nextIsekaiCard(isk);
        if (c.step === 'end') break;
        if (c.step === 'event' && LOST.includes(c.id)) {
          seen[c.id]++;
          most = Math.max(most, ++inTrip);
          if (!BIG.includes(isk.region)) outside++;
        }
        if (c.choices.length) I.chooseIsekai(isk, c.step === 'warn' ? 1 : Math.max(0, (c.locked ?? []).findIndex((x) => !x)));
      }
    }
    return { seen, total: LOST.reduce((t, id) => t + seen[id], 0), outside, most };
  };
  for (const stage of [0, 1]) {
    const r = run(stage);
    check(`ใบ wo30 ขั้น ${stage} ไม่เจอคนหลงมิติ`, r.total === 0, `${r.total} ครั้ง`);
  }
  for (const stage of [2, 4]) {
    const r = run(stage);
    check(`ใบ wo30 ขั้น ${stage} เจอได้ทั้งสองใบ`, LOST.every((id) => r.seen[id] > 0), JSON.stringify(r.seen));
    check(`ใบ wo30 ขั้น ${stage} ออกเฉพาะแคว้นเมืองใหญ่`, r.outside === 0, `นอกแคว้น ${r.outside}`);
  }
  // หนึ่งทริปใบเดียว · ตัวควบคุมถอดป้าย lost แล้วต้องมีทริปที่เจอสองใบ ไม่งั้นข้อบนผ่านเพราะบังเอิญ
  const many = run(2, 1000);
  check('ใบ wo30 หนึ่งทริปเจอคนหลงมิติใบเดียว', many.most === 1, `มากสุด ${many.most} ใบ`);
  const tagged = I.ISEKAI_EVENTS.filter((e) => LOST.includes(e.id));
  for (const e of tagged) delete e.lost;
  const loose = run(2, 1000);
  for (const e of tagged) e.lost = true;
  check('ใบ wo30 ตัวควบคุม: ถอดป้าย lost ⇒ มีทริปเจอสองใบ', loose.most === 2, `มากสุด ${loose.most} ใบ`);
  // ตัวควบคุม: ถอดเกณฑ์ขั้นแล้วขั้น 0 ต้องเจอ — ไม่งั้น "ขั้น 0 = 0" ผ่านเพราะการ์ดไปไม่ถึงเอง
  const cards = I.ISEKAI_EVENTS.filter((e) => LOST.includes(e.id));
  const keep = cards.map((e) => e.overlap_stage);
  for (const e of cards) delete e.overlap_stage;
  const open = run(0);
  cards.forEach((e, i) => { e.overlap_stage = keep[i]; });
  check('ใบ wo30 ตัวควบคุม: ถอดเกณฑ์ขั้น ⇒ ขั้น 0 เจอ', cards.length === 2 && open.total > 0, `${open.total} ครั้ง`);
}

// ญาติหลงมิติ (ใบ world-overlap/27): การ์ด kin ออกเฉพาะชาติที่มีชื่อจากรายชื่อคนตาย และหนึ่งชาติออกใบเดียว
{
  const I = await import('../src/engine/isekai.mjs');
  loadContent();
  const kinCards = I.ISEKAI_EVENTS.filter((e) => e.kin);
  const kin = { name: 'สมปอง', word: 'บรรพบุรุษ' };
  const run = (opt, mutate = () => {}, n = 600) => {
    const out = { seen: 0, twice: 0, bad: [], field: 0 };
    for (let s = 1; s <= n; s++) {
      const isk = I.startIsekai({ seed: s, ...opt });
      if ('kin' in isk) out.field++;
      let got = 0;
      for (let g = 0; g < 400; g++) {
        mutate(isk, g);
        const c = I.nextIsekaiCard(isk);
        if (c.step === 'end') break;
        if (c.step === 'event' && kinCards.some((e) => e.id === c.id)) {
          got++;
          if (!c.text.includes(kin.name) || /[{}]/.test(c.text)) out.bad.push(c.id);
        }
        if (c.choices.length) I.chooseIsekai(isk, c.step === 'warn' ? 1 : Math.max(0, (c.locked ?? []).findIndex((x) => !x)));
      }
      if (got) out.seen++;
      if (got > 1) out.twice++;
    }
    return out;
  };
  const real = run({ kin, overlapStage: 2 });
  check('ใบ wo27 มีชื่อ + ขั้น 2 ได้เจอการ์ดญาติ ข้อความแทนชื่อครบ', kinCards.length === 2 && real.seen > 0 && !real.bad.length, `เจอ ${real.seen}/600 · ผิด ${real.bad.length}`);
  check('ใบ wo27 หนึ่งชาติออกใบเดียว', real.twice === 0, `เจอซ้ำ ${real.twice}`);
  const none = run({ overlapStage: 2 });
  check('ใบ wo27 รายชื่อว่าง = การ์ดไม่ออก ไม่มีช่อง kin', none.seen === 0 && none.field === 0, `เจอ ${none.seen}`);
  const zero = run({ kin });
  check('ใบ wo27 ตระกูลค่าซ้อน 0 = ไม่เก็บ kin การ์ดไม่ออก', zero.seen === 0 && zero.field === 0, `เจอ ${zero.seen}`);
  const oldSave = run({ kin, overlapStage: 2 }, (isk) => { delete isk.kin; });
  check('ใบ wo27 เซฟเก่ากลางต่างโลก (ไม่มีช่อง kin) เล่นต่อจบ ไม่เจอการ์ด', oldSave.seen === 0, `เจอ ${oldSave.seen}`);
  const marks = kinCards.map((e) => e.kin);
  kinCards.forEach((e) => { delete e.kin; });
  const open = I.ISEKAI_EVENTS.filter((e) => /^cp_kin_/.test(e.id));
  let twice = 0;
  for (let s = 1; s <= 600; s++) {
    const isk = I.startIsekai({ seed: s, kin, overlapStage: 2 });
    for (let g = 0; g < 400; g++) {
      const c = I.nextIsekaiCard(isk);
      if (c.step === 'end') break;
      if (c.choices.length) I.chooseIsekai(isk, c.step === 'warn' ? 1 : Math.max(0, (c.locked ?? []).findIndex((x) => !x)));
    }
    if (open.filter((e) => isk.used.includes(e.id)).length > 1) twice++;
  }
  kinCards.forEach((e, i) => { e.kin = marks[i]; });
  check('ใบ wo27 ตัวควบคุม: ถอดกติกากลุ่ม = มีชาติที่เจอทั้งสองใบ', twice > 0, `${twice}/600`);
  // สองทางที่ส่งชื่อเข้าต่างโลกจริง: ทริปจากการ์ดชวน กับปรโลกเลือกทางเกิดต่างโลก
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const dead = [{ name: 'สมปอง', role: 'parent', cause: 'illness', bond: 60, gen: 1 }];
  const family = (seed) => {
    const st = newLife(mixSeed(seed, 2700), content);
    st.overlap = 2;
    st.deadKin = dead;
    return st;
  };
  const entry = Object.keys(E.ENTRY_EVENTS).find((k) => E.ENTRY_EVENTS[k].trip);
  const st = family(1);
  st.age = 25;
  st.pending = { entry, choices: E.ENTRY_EVENTS[entry].choices.map((text) => ({ text })) };
  E.choose(st, E.ENTRY.accept);
  check('ใบ wo27 ทริปจากการ์ดชวนได้ชื่อคนตายติดไป', st.trip?.kin?.name === dead[0].name, JSON.stringify(st.trip?.kin ?? null));
  const gate = E.PATHS.findIndex((p) => p.id === 'isekai');
  const bot = Object.values(BOTS)[0];
  const toIsekai = (card, rng, h) => (card.kind === 'path' && !card.locked?.[gate] ? gate : bot(card, rng, h));
  let born = null;
  for (let s = 1; s <= 40 && !born; s++) {
    const { state } = playLife(mixSeed(s, 2701), content, bot, () => {}, family(s));
    state.deadKin = dead;
    playAfterlife(state, Object.assign(toIsekai, bot, { isekai: true }), (card, af) => { born ??= af.isekai; });
  }
  check('ใบ wo27 เกิดต่างโลกจากปรโลกได้ชื่อคนตายติดไป', !!born?.kin?.name, JSON.stringify(born?.kin ?? null));
}

import { choose as choose30, nextCard as nextCard30, stepYear as stepYear30 } from '../src/engine/life.mjs';
import { PROMO as PROMO30, PROMO_OCC as PROMO_OCC30, promoOf as promoOf30, stepsOf as stepsOf30, stepName as stepName30, promoCard as promoCard30, promoDue as promoDue30, ageRank as ageRank30 } from '../src/engine/rank.mjs';
// tld 30 บันไดภาค: ชาวนา/ค้าขายไต่ 4 ขั้นตามภาค · แรงงาน/โรงงาน/ช่างคงเดิม 3 ขั้น
{
  const content = loadContent();
  const REGIONS30 = ['กรุงเทพฯ และปริมณฑล', 'กลาง', 'ตะวันออก', 'ตะวันตก', 'เหนือ', 'ตะวันออกเฉียงเหนือ', 'ใต้'];
  const mk = (occupation, rank, extra = {}) => Object.assign(newLife(1, content), { age: 40, workFrom: 20, occupation, occupationName: occupation, ladder: { id: 'trade', rank, since: 30, prog: 0, from: 20 }, ...extra });
  // (1) แรงงาน/โรงงาน/ช่างเท่า main: 3 ขั้น · ไม่มีช่วงเลื่อนที่ขั้นบนสุด · ช่วง 1-2 เท่าตาราง PROMO
  for (const occ of ['labor', 'factory', 'craft']) {
    const top = mk(occ, 2);
    check(`tld30 ${occ} คง 3 ขั้น ไม่มีช่วงเลื่อนต่อ`, stepsOf30(top).length === 3 && promoOf30(top) === undefined && !promoDue30({ ...top, ladder: { ...top.ladder, prog: 99 } }));
    check(`tld30 ${occ} ช่วง 1-2 ตรงตาราง PROMO`, [0, 1].every((r) => promoOf30(mk(occ, r)) === PROMO30.trade[r]) && [0, 1, 2].every((r) => !/^$/.test(stepName30(mk(occ, r), r))));
    check(`tld30 ${occ} ไม่มีการ์ดเงินก้อนตอนเลื่อนขั้นสุดท้าย`, !JSON.stringify(promoCard30(mk(occ, 1))).includes('rank_cash'));
  }
  // (2) ชาวนา/ค้าขาย 7 ภาค × 2 เพศ: ชื่อครบ 4 ขั้น ไม่ตกเป็นชื่ออาชีพ+suffix
  for (const occ of ['farmer', 'service']) {
    const bad = [];
    for (const region of REGIONS30) for (const sex of ['ชาย', 'หญิง']) {
      const st = mk(occ, 0, { region, sex, occupationName: '#อาชีพ#' });
      for (let r = 0; r < 4; r++) { const n = stepName30(st, r); if (!n || n.includes('#อาชีพ#')) bad.push(`${region}/${sex}/${r}`); }
    }
    check(`tld30 ${occ} ชื่อ 4 ขั้น × 7 ภาค × 2 เพศ ครบ`, bad.length === 0 && stepsOf30(mk(occ, 0)).length === 4, bad.slice(0, 4).join(' '));
  }
  // (3) เซฟเก่าขั้น 3 (rank 2) เล่นต่อ → ช่วง 3 → promote → ขั้น 4 · ปีนับเมื่อมีช่วง
  for (const occ of ['farmer', 'service']) {
    const st = mk(occ, 2, { region: 'กลาง', sex: 'ชาย' });
    const want3 = occ === 'farmer' ? PROMO_OCC30.trade.farmer[2] : PROMO30.trade[2];
    check(`tld30 ${occ} เซฟเก่าขั้น 3 มีช่วงเลื่อนต่อ`, promoOf30(st) === want3);
    check(`tld30 ${occ} ช่วง 3 โอกาส ${occ === 'farmer' ? 'ชาวนาต่ำกว่าค้าขาย' : 'ค้าขายคงเดิม 0.4'}`, occ === 'farmer' ? want3.odds < PROMO30.trade[2].odds : want3.odds === 0.4);
    ageRank30(st, 1);
    check(`tld30 ${occ} ปีนับในช่วง 3`, st.ladder.prog === 1 && !promoDue30(st));
    st.ladder.prog = want3.years;
    check(`tld30 ${occ} ถึงปีแล้วขึ้นการ์ดเลื่อนขั้น`, promoDue30(st) && promoCard30(st).id === 'promo_trade_2');
    // กดผ่าน choose() จริง: นัดอยู่ที่ตัวผลไม่ใช่ใน effects ไม่งั้น applyChoice ไม่อ่าน
    const pressed = (mutate) => {
      const wins = [];
      for (let i = 0; i < 40 && wins.length < 3; i++) {
        const s = Object.assign(newLife(mixSeed(30, i), content), { age: 40, workFrom: 20, occupation: occ, occupationName: occ, ladder: { id: 'trade', rank: 2, since: 30, prog: 8, from: 20 } });
        s.pending = mutate(promoCard30(s));
        choose30(s, 0);
        if (s.ladder.rank === 3) wins.push(s);
      }
      return wins;
    };
    // ผลของการ์ดเลื่อนขั้นกับฉากเปิดปีออกก่อน: กดผ่านจนเจอการ์ดที่ตามหา (ไม่เกิน 6 ใบ)
    const drain30 = (s, id) => { for (let k = 0; k < 6; k++) { const c = nextCard30(s); if (c?.id === id) return true; if (s.pending) choose30(s, 0); } return false; };
    const wins = pressed((c) => c);
    check(`tld30 ${occ} กดชนะจริง = ขั้น 4 และนัดการ์ดเงินก้อนครั้งเดียว`, wins.length > 0 && wins.every((s) => s.scheduled.filter((x) => x.event === `rank_cash_${occ}`).length === 1), `${wins.length} ชีวิต`);
    const due = wins[0]?.scheduled.find((x) => x.event === `rank_cash_${occ}`);
    check(`tld30 ${occ} การ์ดเงินก้อนออกตามนัด`, !!due && Object.assign(wins[0], { age: due.age }) && drain30(wins[0], `rank_cash_${occ}`), due ? `age ${due.age}` : 'ไม่มีนัด');
    const mutant = pressed((c) => ({ ...c, choices: c.choices.map((ch) => ({ ...ch, outcomes: ch.outcomes.map(({ schedules, ...o }) => (schedules ? { ...o, effects: { ...o.effects, schedules } } : o)) })) }));
    check(`tld30 ${occ} ตัวควบคุม: ใส่ schedules กลับใน effects = ไม่นัด`, mutant.length > 0 && mutant.every((s) => !s.scheduled.some((x) => x.event === `rank_cash_${occ}`)));
    // รอบประเมินเงียบ (ใบ 431) ผ่านเข้าขั้น 4 ต้องได้การ์ดเงินก้อนเท่าคนที่กดปุ่ม
    const quiet30 = [];
    for (let i = 0; i < 60; i++) {
      const s = Object.assign(newLife(mixSeed(3031, i), content), { age: 40, workFrom: 20, occupation: occ, occupationName: occ, ladder: { id: 'trade', rank: 2, since: 30, prog: 99, from: 20 }, promoSeen: { promo_trade_2: 2 } });
      stepYear30(s);
      if (s.ladder?.rank === 3) quiet30.push(s.scheduled.filter((x) => x.event === `rank_cash_${occ}` && x.age >= s.age && x.age <= s.age + 1).length);
    }
    check(`tld30 × ใบ 431 ${occ} ผ่านเงียบเข้าขั้น 4 นัดการ์ดเงินก้อนครั้งเดียว`, quiet30.length > 0 && quiet30.every((n) => n === 1), quiet30.join());
    st.ladder.rank = 3;
    check(`tld30 ${occ} ขั้น 4 ไม่มีช่วงต่อ`, promoOf30(st) === undefined);
  }
  // (4) การ์ดเงินก้อน: มีใน content · ผูกอาชีพ+สาย · ขั้น 2 ไม่นัด (นัดเฉพาะเลื่อนเข้าขั้นบนสุด)
  const cashIds = content.events.filter((e) => e.id.startsWith('rank_cash_')).map((e) => e.id).sort();
  check('tld30 มีการ์ดเงินก้อน 2 ใบ', cashIds.join() === 'rank_cash_farmer,rank_cash_service', cashIds.join());
  check('tld30 ขั้น 2→3 ไม่นัดการ์ดเงินก้อน', !JSON.stringify(promoCard30(mk('farmer', 1))).includes('rank_cash'));
  const cashMax = content.events.filter((e) => e.id.startsWith('rank_cash_')).map((e) => Math.max(...e.choices.map((c) => c.effects?.money?.amount ?? 0)));
  check('tld30 เงินก้อนไม่เกิน +2.0 เท่ารายได้ (decisions 714)', cashMax.every((m) => m <= 2), cashMax.join());
}

import { whenOk as whenOk31 } from '../src/engine/index.mjs';
// tld 31 การ์ดภาค: ชาวนา/ค้าขายทุกภาคมีของตัวเองหนึ่งใบ ไม่เห็นของภาคอื่น · อาชีพอื่นไม่เห็น
{
  const content = loadContent();
  const cards = content.events.filter((e) => e.id.startsWith('region_'));
  const seen = (occupation, region) => cards.filter((e) => whenOk31(Object.assign(newLife(1, content), { age: 38, workFrom: 20, occupation, region, ladder: { id: 'trade', rank: 1, since: 30, prog: 0, from: 20 } }), e.when)).map((e) => e.id);
  const regions = content.era.birth.regions.map((r) => r.name);
  const got = ['farmer', 'service'].flatMap((o) => regions.map((r) => [o, r, seen(o, r)]));
  const bad = got.filter(([o, , ids]) => ids.length !== 1 || !ids[0].startsWith(`region_${o}_`));
  check('tld31 ชาวนา/ค้าขาย 7 ภาค เจอการ์ดภาคของตัวเองภาคละหนึ่งใบไม่ซ้ำกัน', regions.length === 7 && !bad.length && new Set(got.map((g) => g[2][0])).size === cards.length, bad.map((g) => g.join('/')).slice(0, 4).join(' '));
  check('tld31 แรงงาน/โรงงาน/ช่างไม่เจอการ์ดภาค', ['labor', 'factory', 'craft'].every((o) => regions.every((r) => !seen(o, r).length)));
  check('tld31 การ์ดภาคไม่ตั้งให้ออกซ้ำ', cards.every((e) => !e.repeat));
}

// ใบ 153 · ค่าความเชื่อซ่อน: ตั้งต้นตามศาสนา+ธงบ้านจาก stream แยก ขยับตาม belief_shift ติดเพดาน 0–100 · เซฟเก่าได้ค่าเดิม · ไม่กินเลขสุ่มโลก
{
  const E = await import('../src/engine/index.mjs');
  const c153 = loadContent();
  const mk = (seed = 153) => newLife(seed, c153);
  const ev = { belief: { kind: 'fortune' } };
  const shift = (st, k) => E.beliefChoice(st, ev, { belief_shift: k });
  const a = mk();
  const f0 = E.beliefFaith(a);
  const rngBefore = mk().rng.next();
  const b = mk();
  E.beliefFaith(b);
  check('ใบ 153 ค่าความเชื่อตั้งต้น 0–100 ซ้ำได้ตาม seed เดียวกัน ไม่กินเลขสุ่มโลก', Number.isInteger(f0) && f0 >= 0 && f0 <= 100 && E.beliefFaith(mk()) === f0 && b.rng.next() === rngBefore, String(f0));
  const spread = new Set([1, 2, 3, 4, 5, 6, 7, 8].map((s) => E.beliefFaith(mk(s))));
  check('ใบ 153 ธงบ้านทำให้ค่าตั้งต้นต่างกันตาม seed', spread.size > 3, [...spread].join());
  shift(a, 'believe');
  const up = E.beliefFaith(a);
  shift(a, 'doubt');
  shift(a, 'doubt');
  const down = E.beliefFaith(a);
  shift(a, 'defile');
  check('ใบ 153 เชื่อ +10 สงสัย −10 ลบหลู่ −20', up === Math.min(100, f0 + 10) && down === Math.max(0, up - 20) && E.beliefFaith(a) === Math.max(0, down - 20), JSON.stringify([f0, up, down, E.beliefFaith(a)]));
  const z = mk();
  for (let i = 0; i < 20; i++) shift(z, 'defile');
  const t = mk();
  for (let i = 0; i < 20; i++) shift(t, 'believe');
  check('ใบ 153 ค่าความเชื่อติดเพดาน 0 และ 100', E.beliefFaith(z) === 0 && E.beliefFaith(t) === 100, `${E.beliefFaith(z)}/${E.beliefFaith(t)}`);
  const none = mk();
  E.beliefChoice(none, { id: 'x' }, { belief_shift: 'defile' });
  check('ใบ 153 การ์ดที่ไม่มี belief ไม่ขยับค่าความเชื่อและไม่สร้างก้อน belief', !none.belief, JSON.stringify(none.belief));
  const old = mk();
  shift(old, 'believe');
  const want = E.beliefFaith(old);
  const snap = JSON.parse(JSON.stringify(old.belief));
  delete snap.faith;
  const o2 = mk();
  o2.belief = snap;
  o2.religion = old.religion;
  repairLife(o2, null);
  check('ใบ 153 เซฟเก่าที่มี belief แต่ไม่มี faith เติมค่าตั้งต้นเดิมตอนโหลด', o2.belief.faith === f0, `${o2.belief.faith} vs ${f0} (want ${want})`);
}

// ขั้นแขนง (ใบ 69 · tld 771): นับโหนดที่ปลดต่อแขนง 1/3/5 · คำขั้นชุดเดียวกับทักษะ
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const defs = content.tree.nodes;
  const of = (br) => Object.keys(defs).filter((id) => defs[id].branch === br && !defs[id].and);
  const done = (ids) => ({ tree: { done: Object.fromEntries(ids.map((id) => [id, 20])) } });
  const got = [0, 1, 2, 3, 4, 5].map((n) => E.treeTier(done(of('occ').slice(0, n)), defs, 'occ'));
  check('ใบ 69 ขั้นแขนงที่ 1/3/5 โหนด', got.join() === '0,1,1,2,2,3', got.join());
  const mids = Object.keys(defs).filter((id) => defs[id].and);
  check('ใบ 69 โหนดกลางไม่นับเป็นขั้นของแขนงใด', ['money', 'rel', 'know', 'skill', 'occ', 'mid'].every((br) => E.treeTier(done(mids), defs, br) === 0));
  check('ใบ 69 ทุกแขนงมีโหนดพอถึงขั้นสูงสุด', ['money', 'rel', 'know', 'skill', 'occ'].every((br) => of(br).length >= E.TREE_TIER.at(-1)));
  check('ใบ 69 จำนวนขั้นเท่าคำขั้นของทักษะ', E.TREE_TIER.length === content.craft.levels.length);
  const st = newLife(69, content);
  st.tree = done(of('occ').slice(0, 3)).tree;
  const ok = (w) => whenOk(st, { tree_tier: w });
  check('ใบ 69 when.tree_tier: ถึงขั้นขึ้นไปผ่าน ไม่ถึงไม่ผ่าน ต้องครบทุกแขนง', ok({ occ: 1 }) && ok({ occ: 2 }) && !ok({ occ: 3 }) && !ok({ occ: 1, money: 1 }));
}

// ใบ tld20 ส่งวิชาลับก่อนตาย (tld 783): ได้วิชาเทียบไม่ได้ ต้องต่างกันเฉพาะคนที่เรียนไว้
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const cfg = content.craft;
  const bot = BOTS['สายครอบครัว'];
  const died = () => { for (let i = 0; i < 50; i++) { const { state } = E.playLife(mixSeed(0x20, i), content, bot); if (state.kin && !state.tripLost) return state; } throw new Error('ไม่มีชีวิตที่มีครอบครัว'); };
  // ล้างของที่บอทฝึก/สอนไว้เอง แล้วตั้งครอบครัวให้รู้ลำดับพี่น้อง
  const setup = ({ kids = 3, pupil = false, skill = true } = {}) => {
    const st = died();
    for (const m of st.kin) { delete m.secret; if (m.role === 'child' || m.role === 'disciple') { m.alive = false; m.diedAge = 30; } }
    delete st.craft;
    delete st.secretDue;
    st.workFrom = null;
    if (skill) st.craft = { sel: null, yrs: { music: cfg.levels[1].years }, last: { music: st.age } };
    const year = st.birthYear + st.age;
    const list = Array.from({ length: kids }, (_, i) => addMember(st, 'child', { born: year - E.HEIR_AGE[1] + i * 2 }));
    const disc = pupil ? addMember(st, 'disciple', { age: 18 }) : null;
    for (const m of [...list, ...(disc ? [disc] : [])]) m.bond = 70;
    // ธง has_kids ต้องเท่ากันทั้งฝั่งที่สอนและฝั่งเทียบ ไม่งั้นการ์ดปรโลกใบแรกต่างกัน
    applyFamily(st, { family: [] });
    return { st, list, disc };
  };
  const teach = (st, who) => applyFamily(st, { family: [{ teach: who }] });
  const heirOf = (st, path, id = null) => {
    const af = E.startAfterlife(st);
    for (let g = 0; g < 400 && !af.heir; g++) {
      const card = E.nextAfterCard(af);
      if (card.done) break;
      if (af.pending?.path) E.chooseAfter(af, E.PATHS.findIndex((p) => p.id === path), id);
      else if (card.choices?.length) E.chooseAfter(af, bot(card, af.botRng, af));
    }
    if (!af.heir) throw new Error('ไม่ถึงการ์ดส่งต่อ');
    return af;
  };

  const { st, list, disc } = setup({ pupil: true });
  teach(st, 'eldest');
  const bonds = [...list, disc].map((m) => m.bond);
  check('tld20 สอนคนโต: คนเรียนจดวิชา ลูกและศิษย์อื่นผูกพันลดตามที่เคาะ', list[0].secret?.skill === 'music' && bonds.join() === [70, 64, 64, 64].join(), JSON.stringify([list[0].secret, bonds]));
  const young = setup();
  teach(young.st, 'youngest');
  check('tld20 สอนคนเล็ก: ลงคนที่เกิดหลังสุด', young.list.at(-1).secret?.skill === 'music' && !young.list[0].secret);
  const none = setup({ skill: false });
  teach(none.st, 'eldest');
  check('tld20 ไม่มีวิชา: ไม่จดอะไร ไม่ลดผูกพัน · การ์ดไม่ออก', !none.list[0].secret && none.list.every((m) => m.bond === 70) && !whenOk(none.st, { secret_skill: true }) && whenOk(young.st, { secret_skill: true }));

  const play = (who, pick) => { const s = setup(); if (who) teach(s.st, who); const af = heirOf(s.st, 'blood', s.list[pick].id); return { af, nl: E.nextLife(af) }; };
  const got = play('eldest', 0), ctl = play(null, 0), other = play('eldest', 1);
  const diff = (a, b) => ['health', 'happiness', 'relations', 'network', 'knowledge'].map((k) => a.af.heir.bonus[k] - b.af.heir.bonus[k]);
  check('tld20 เล่นต่อเป็นคนที่เรียน: ค่าตรงสาย +8 ค่าเดียว · ขั้นชำนาญติดตัว', diff(got, ctl).join() === '0,8,0,0,0' && E.craftLevel(got.nl, cfg, 'music', got.nl.age) === cfg.secret.rank, JSON.stringify([diff(got, ctl), got.nl.craft]));
  check('tld20 เล่นต่อเป็นคนอื่น: ไม่ได้โบนัสไม่ได้วิชา', !other.af.heir.secret && !other.nl.craft && !ctl.nl.craft && !('secretDue' in ctl.nl));

  const s = setup({ kids: 0, pupil: true });
  teach(s.st, 'disciple');
  const p = heirOf(s.st, 'blood', s.disc.id);
  const pl = E.nextLife(p);
  check('tld20 ทางศิษย์: วิชาติดตัว', p.heir.secret?.skill === 'music' && E.craftLevel(pl, cfg, 'music', pl.age) === cfg.secret.rank);

  // ฝีมืองาน: ได้ขั้นติดตัว แต่ไม่นับเป็นปีทำงานจริง (ประวัติงาน · อาชีพหลัก)
  const { pastMainJob } = await import('../src/engine/past.mjs');
  const job = content.era.finance.occupations[0].id;
  const { years } = cfg.levels[cfg.secret.rank - 1];
  const w = setup({ kids: 0, pupil: true, skill: false });
  Object.assign(w.st, { workFrom: 20, occupation: job, workYears: { [job]: years } });
  teach(w.st, 'disciple');
  const wp = heirOf(w.st, 'blood', w.disc.id);
  const wl = E.nextLife(wp);
  const rank = E.craftRank(cfg, E.craftWorkYears(wl, job));
  const main = pastMainJob(wl).job;
  const again = E.craftSecret({ ...wl, craft: undefined, workFrom: wl.age, occupation: job }, cfg, wl.age);
  check('tld20 ส่งฝีมืองาน: ได้ขั้นชำนาญ สอนต่อได้เมื่อทำงานนั้น · ปีทำงานจริงไม่ขยับ', wp.heir.secret?.work === job && rank === cfg.secret.rank && again?.work === job && !wl.workYears?.[job] && main !== job, JSON.stringify([wp.heir.secret, rank, again, wl.workYears, main]));

  // ปุ่มเกิดเป็นลูกสุ่มคน: หาชีวิตที่ลงชั้นลูก แล้วเกิดเป็นทารก ได้วิชาตอนถึงอายุเริ่มฝึก
  const c = setup({ kids: 1 });
  teach(c.st, 'eldest');
  const af = heirOf(c.st, 'child');
  if (af.heir.tier === 1) {
    const baby = E.nextLife(af);
    const before = baby.secretDue?.skill === 'music' && !baby.craft;
    baby.age = cfg.min_age;
    E.lifeTreeYear(baby);
    check('tld20 เกิดเป็นลูก: ได้ขั้นตอนอายุเริ่มฝึก แล้วช่องรอถูกลบ', before && E.craftLevel(baby, cfg, 'music', baby.age) === cfg.secret.rank && !('secretDue' in baby), JSON.stringify([before, baby.craft, baby.secretDue]));
  } else check('tld20 เกิดเป็นลูก: ชีวิตทดสอบต้องลงชั้นลูก', false, `tier ${af.heir.tier}`);

  const ev = content.events.find((e) => e.id === 'old_secret_child_01');
  const live = newLife(20, content);
  live.age = 65;
  addMember(live, 'child', { born: live.birthYear + 30 });
  live.craft = { sel: null, yrs: { music: cfg.levels[1].years }, last: { music: 65 } };
  live.queue = [{ kind: 'eraEvent', ev, age: 65 }];
  const shown = E.nextCard(live);
  check('tld20 ลูกคนเดียว ไม่มีศิษย์: มี 4 ข้อ ข้อคนเล็กกับศิษย์ขึ้นล็อกพร้อมเหตุผล', shown.choices?.length === 4 && E.openChoices(shown).join() === '0,3' && shown.locked[1] === 'คุณมีลูกคนเดียว' && shown.locked[2] === 'ไม่มีศิษย์ให้เรียก', JSON.stringify([shown.evId, shown.choices, shown.locked]));
}

// ใบ tld70 ครูฝึกทักษะ (tld 877-879): เทียบคนฝึกเองด้านเดียวกัน ต่างกันเฉพาะครู
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const cfg = content.craft;
  const month = 1000;
  // ฝึกดนตรี n ปี ด้วยครู tier (null = ฝึกเอง) · ops = คำสั่งครูเพิ่มหลังจ้าง
  const train = (tier, n, { money = month * 100, ops = [] } = {}) => {
    const h = { money };
    E.craftTrain(h, cfg, 'music', 'ทำงาน', 30);
    if (tier) E.craftTeacherOp(h, { teacher: tier });
    for (const op of ops) E.craftTeacherOp(h, op);
    for (let i = 0; i < n; i++) E.craftYearEnd(h, cfg, 30 + i, month);
    return { h, years: h.craft.yrs.music, paid: money - h.money };
  };
  const got = (r) => JSON.stringify([r.years, r.paid]);
  const is = (r, want) => got(r) === JSON.stringify(want);
  const self = train(null, 2), plain = train('plain', 2), master = train('master', 1);
  check('tld70 ฝึกเอง: 2 ปีได้ 2 · เงินไม่ขยับ', is(self, [2, 0]), got(self));
  check('tld70 ครูธรรมดา: 2 ปีได้ 3 จ่ายปีละ 1 เดือน', is(plain, [3, 2 * month]), got(plain));
  check('tld70 ครูมือเก่า: 1 ปีได้ 2 จ่าย 2 เดือน', is(master, [2, 2 * month]), got(master));
  const poor = train('master', 1, { money: 2 * month - 1 });
  check('tld70 เงินไม่พอค่าครู: ได้ 1 ไม่หักเงิน', is(poor, [1, 0]), got(poor));
  const cut = train('master', 1, { ops: [{ cut: true }] });
  const back = train('master', 1, { ops: [{ cut: true }, { forgive: true }] });
  check('tld70 ถูกตัดศิษย์: ได้ 1 ไม่จ่าย · ขอขมาแล้วเร็วเท่าเดิม', is(cut, [1, 0]) && is(back, [2, 2 * month]), got(cut) + got(back));
  const state = (h) => ['none', 'has', 'cut'].filter((w) => whenOk({ ...newLife(70, content), craft: h.craft }, { teacher: w })).join();
  const states = [self.h, plain.h, cut.h].map(state).join('|');
  check('tld70 when.teacher: ไม่มีครู · มีครู · ถูกตัด แยกกัน', states === 'none|has|cut', states);

  // ครูติดกับด้านที่จ้าง: สลับด้านจ้างคนใหม่ ของเดิมไม่หาย · ขอขมาคืนคนที่เพิ่งตัด
  const two = train('master', 0, { ops: [{ cut: true }] }).h;
  E.craftTrain(two, cfg, 'sport', 'ทำงาน', 31);
  const fresh = whenOk({ ...newLife(70, content), craft: two.craft }, { teacher: 'none' });
  E.craftTeacherOp(two, { teacher: 'plain' });
  const kept = E.craftTeacherOf(two, 'music')?.cut === true && whenOk({ ...newLife(70, content), craft: two.craft }, { teacher: 'cut' });
  E.craftTeacherOp(two, { forgive: true });
  check('tld70 ครูแยกด้าน: จ้างด้านใหม่ไม่ล้างการถูกตัด · ขอขมาคืนถูกด้าน', fresh && kept && !E.craftTeacherOf(two, 'music').cut && E.craftTeacherOf(two, 'sport')?.tier === 'plain', JSON.stringify(two.craft));

  // การ์ดจริง: ข้อครูมือเก่าล็อกตามเส้นสาย · เลือกแล้วได้ครู · ไปดูสำนักอื่นแล้วถูกตัด · ยกขันครูแล้วคืน
  const live = newLife(70, content);
  live.age = 30;
  live.money = 1e9;
  E.lifeCraftTrain(live, 'music');
  const play = (id, choice) => {
    const ev = content.events.find((e) => e.id === id);
    live.queue = [{ kind: 'eraEvent', ev, age: live.age }];
    const card = E.nextCard(live);
    const open = E.openChoices(card);
    const i = ev.choices.findIndex((c) => c.id === choice);
    if (open.includes(i)) E.choose(live, i);
    return { open, card };
  };
  live.network = 49;
  const locked = play('teacher_find_work_01', 'master');
  check('tld70 เส้นสายไม่ถึง: ครูมือเก่าขึ้นล็อกพร้อมเหตุผล', !locked.open.includes(1) && locked.card.locked[1] === 'ยังไม่มีใครพาไปหาครูมือเก่า', JSON.stringify([locked.open, locked.card.locked]));
  live.pending = null;
  live.network = 50;
  play('teacher_find_work_01', 'master');
  const hired = whenOk(live, { teacher: 'has' });
  play('teacher_rival_work_01', 'go');
  const banned = whenOk(live, { teacher: 'cut' });
  play('teacher_forgive_01', 'offer');
  check('tld70 การ์ด: จ้าง → ถูกตัด → ยกขันครูคืน', hired && banned && whenOk(live, { teacher: 'has' }), JSON.stringify([hired, banned, live.craft]));
  const fee = cfg.teachers.master.months * monthlyIncome(live), before = live.money;
  E.lifeTreeYear(live);
  check('tld70 ปิดปีในชีวิตจริง: ค่าครูคิดจากรายได้บ้าน ได้ 2 ปี', fee > 0 && near(before - live.money, fee) && live.craft.yrs.music === 2, JSON.stringify([fee, before - live.money, live.craft.yrs]));
}

// tld72 แข่ง/สอบวัดระดับ: สอบคิดจากสถานะ ไม่ดึงเลขสุ่ม · แชมป์ประเทศเพิ่มแต้มชื่อเสียงตระกูล
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const cfg = content.craft;
  const who = (age, knowledge, yrs = {}) => ({ ...E.newLife(72, content), age, knowledge, craft: { sel: null, yrs, last: Object.fromEntries(Object.keys(yrs).map((k) => [k, age])) } });
  const exam = (age, knowledge, yrs) => E.craftExam(who(age, knowledge, yrs), cfg, age);
  const got = [exam(11, 100), exam(12, 74), exam(12, 75), exam(12, 55, { music: 3 }), exam(15, 84), exam(15, 75, { music: 1 })];
  check('tld72 สอบ: ก่อนอายุ 12 ไม่มีผล · เกณฑ์ 75/85 · ฝีมือขั้นละ 10', got.join() === ',fail,pass,pass,fail,pass', JSON.stringify(got));
  const none = who(20, 50, { music: 1 }), pro = who(20, 50, { music: 3 }), top = who(20, 50, { music: 8 });
  const when = (w) => [none, pro, top].map((h) => +E.craftIn(h, cfg, w, 20)).join('');
  const bands = [when({ skill: 'any', max: 1 }), when({ skill: 'music', min: 2, max: 2 }), when({ skill: 'music', min: 3 }), when({ skill: 'sport', min: 2 })];
  check('tld72 when.craft: ไม่มีวิชาเด่น · ชำนาญ · เชี่ยวชาญ แยกกัน', bands.join() === '100,010,001,000', bands.join());
  const st = E.newLife(72, content);
  const gain = E.famePoints({ ...st, flags: { national_champion: true } }, 0) - E.famePoints(st, 0);
  check('tld72 แชมป์ประเทศ: ชื่อเสียงตระกูล +1', gain === 1, String(gain));
  const cards = content.events.filter((e) => e.id.startsWith('contest_'));
  const open = cards.filter((e) => !['abroad', 'monk'].every((k) => e.away_block?.includes(k))).map((e) => e.id);
  check('tld72 อยู่นอกบ้าน: คนบวชหรืออยู่ต่างแดนไม่ได้ใบแข่ง/สอบ', cards.length === 17 && !open.length, `${cards.length} ใบ ค้าง ${open}`);
}

// tld74 ทักษะตรงสายเร่งเลื่อนขั้น: ชำนาญ +0.25 · เชี่ยวชาญ +0.5 · ไม่ตรงสาย/ไม่ฝึก = 0
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const who = (id, occupation, yrs = {}, last = 30) => ({ ...E.newLife(74, content), age: 30, occupation, ladder: { id, rank: 0, since: 25, prog: 0 }, craft: { sel: null, yrs, last: Object.fromEntries(Object.keys(yrs).map((k) => [k, last])) } });
  const gain = (h) => E.craftPromoGain(h, content.craft, h.age);
  const got = [1, 3, 8].map((n) => gain(who('gov', 'officer', { lang: n })));
  check('tld74 ขั้นฝีมือ: เริ่ม 0 · ชำนาญ 0.25 · เชี่ยวชาญ 0.5', got.join() === '0,0.25,0.5', got.join());
  const table = [['gov', 'officer', 'lang'], ['private', 'clerk', 'lang'], ['army', 'officer', 'sport'], ['police', 'officer', 'sport'], ['hunter', 'service', 'sport'], ['trade', 'craft', 'mech'], ['trade', 'service', 'cook']];
  const wrong = table.filter(([id, occ, skill]) => Object.keys(content.craft.skills).some((s) => gain(who(id, occ, { [s]: 8 })) !== (s === skill ? 0.5 : 0)));
  check('tld74 สาย↔ด้าน: เร่งเฉพาะด้านตรงสาย ดนตรีไม่เร่งสายใด', !wrong.length, wrong.map((r) => r.join('/')).join(' '));
  const rusty = gain(who('gov', 'officer', { lang: 8 }, 25));
  check('tld74 สนิมลดขั้น ส่วนเร่งลดตาม', rusty === 0.25, String(rusty));
  const prog = (h) => { E.ageRank(h, 1); return h.ladder.prog; };
  const none = who('gov', 'officer'); delete none.craft;
  check('tld74 ageRank: ไม่ฝึกนับเท่าตัวคูณความสุข · ฝึกแล้วบวกเพิ่ม', prog(none) === 1 && prog(who('gov', 'officer', { lang: 8 })) === 1.5);
  const years = E.PROMO.gov[0].years;
  const left = (h) => E.promoText({ ...h, knowledge: 100 }, 1);
  const [slow, fast] = [left(who('gov', 'officer')), left(who('gov', 'officer', { lang: 8 }))];
  const n = (t) => Number(/อีกราว ([0-9]+) ปี/.exec(t)?.[1]);
  check('tld74 ข้อความ "อีกราว N ปี" คิดความเร็วใหม่', n(slow) === years && n(fast) === Math.ceil(years / 1.5), JSON.stringify([slow, fast]));
}

// tld74 requires.craft: ฝีมือไม่ถึง = ซ่อนและล็อกคู่กัน (บอทอ่านแค่ locked) · ถึง = กดได้พร้อมป้าย
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const choices = ['ก', 'ข', 'ค', 'ง'].map((t) => ({ text: t, merit: [{ cat: 'neutral' }] }));
  choices.push({ text: 'เล่นดนตรี', requires: { craft: { skill: 'music', min: 2 } }, merit: [{ cat: 'neutral' }] });
  const ev = { id: 'tld74_need', type: 'A', stage: 'ทำงาน', years: [2400, 2900], weight: 1, text: 'งานวัด', choices };
  // บางเมล็ดเจอการ์ดระบบแทรกก่อน จึงไล่เมล็ดจนได้ใบที่ทดสอบ
  const card = (yrs) => {
    for (let seed = 1; seed < 40; seed++) {
      const st = E.newLife(seed, { ...content, events: [ev] });
      Object.assign(st, { age: 30, craft: { sel: null, yrs: { music: yrs }, last: { music: 30 } } });
      for (let g = 0; g < 3; g++) { const c = E.nextCard(st); if (c.id === ev.id) return c; }
    }
    return {};
  };
  const [low, high] = [card(1), card(3)];
  check('tld74 requires.craft ไม่ถึงขั้น: ปุ่มซ่อนและล็อก บอทไม่เห็น', low.hidden?.[4] === true && !!low.locked[4] && !E.openChoices(low).includes(4), JSON.stringify([low.hidden, low.locked]));
  check('tld74 requires.craft ถึงขั้น: กดได้ มีป้าย "ใช้ดนตรี" เฉพาะข้อนั้น', high.hidden?.[4] === false && high.locked[4] === null && high.uses?.join() === ',,,,ใช้ดนตรี', JSON.stringify([high.hidden, high.locked, high.uses]));
}

// tld74 ศิษย์จำวิชาที่สอน: any = ด้านขั้นสูงสุด · ศิษย์ทางอาชีพไม่มีช่อง · taught เรียกคนที่สอนวิชา
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const st = { ...E.newLife(74, content), age: 45, craft: { sel: null, yrs: { music: 3, cook: 8 }, last: { music: 45, cook: 45 } } };
  E.applyFamily(st, { family: [{ add: 'disciple' }] });
  E.applyFamily(st, { family: [{ add: 'disciple', craft: 'any' }] });
  E.applyFamily(st, { family: [{ add: 'disciple', craft: 'mech' }] });
  const got = st.kin.filter((m) => m.role === 'disciple');
  check('tld74 ศิษย์จำวิชา: ทางอาชีพไม่มีช่อง · any = ด้านขั้นสูงสุด · ระบุด้านได้', !('craft' in got[0]) && got[1].craft === 'cook' && got[2].craft === 'mech', JSON.stringify(got.map((m) => m.craft ?? null)));
  st.kinFocus = {};
  E.focusDisciple(st, [{ role: 'disciple', taught: true }]);
  check('tld74 taught: เรียกศิษย์ที่สอนวิชา ไม่ใช่คนแรก · นับ 2 จาก 3', st.kinFocus.disciple === got[1].id && E.familyOk(st, { role: 'disciple', taught: true, count: [2, 2] }) && E.familyOk(st, { role: 'disciple', taught: false, count: [1, 1] }), JSON.stringify(st.kinFocus));
}

// ใบ 431: การ์ดเลื่อนขั้นใบเดิมออกครบ PROMO_ASK ครั้งแล้วไม่ถามอีก แกนประเมินเงียบด้วยน้ำหนักปุ่มแรก
{
  const content = loadContent();
  const R = await import('../src/engine/rank.mjs');
  const L = await import('../src/engine/life.mjs');
  const at = (seed, seen) => {
    const x = Object.assign(newLife(seed, content), { age: 30, workFrom: 22, occupation: content.era.careers.ladders.gov.steps[0].occ, ladder: { id: 'gov', rank: 0, since: 22, prog: 0, from: 22 }, knowledge: 80, scheduled: [] });
    x.occupationName = content.era.finance.occupations.find((o) => o.id === x.occupation).name;
    if (seen) x.promoSeen = { promo_gov_0: seen };
    x.ladder.prog = R.PROMO.gov[0].years;
    return x;
  };

  const c = at(1, 0);
  const none = c.promoSeen;
  R.askPromo(c);
  const one = R.promoQuiet(c);
  R.promote(c, 0);
  const missed = c.promoSeen.promo_gov_0;
  const card = R.askPromo(c);
  check('ใบ 431 นับครั้งที่การ์ดออก: ยังไม่ออกไม่มีช่อง · 1 ครั้งยังถาม · 2 ครั้งเงียบ · ผลพลาดไม่นับซ้ำ', none === undefined && !one && missed === 1 && card.id === 'promo_gov_0' && R.promoQuiet(c) && c.promoSeen.promo_gov_0 === 2, JSON.stringify(c.promoSeen));
  R.promote(c, 1);
  check('ใบ 431 ได้เลื่อนแล้วขั้นใหม่ถามใหม่', c.ladder.rank === 1 && !R.promoQuiet(c));
  c.ladder.rank = 0;
  check('ใบ 431 เคยผ่านขั้นแล้วกลับมาขั้นเดิมก็ยังนับต่อ', R.promoQuiet(c));

  const year = (seed, seen) => {
    const x = at(seed, seen);
    L.stepYear(x);
    return { x, card: x.due.filter((d) => d.ev?.id === 'promo_gov_0').length, lines: x.due.filter((d) => d.text?.startsWith('ผลประเมินรอบนี้ออกแล้ว')) };
  };
  const asked = year(1, 1);
  check('ใบ 431 ออกมาแล้ว 1 ครั้ง: ยังได้การ์ดและนับเป็น 2 ไม่มีบรรทัดประเมินเงียบ', asked.card === 1 && asked.lines.length === 0 && asked.x.promoSeen.promo_gov_0 === 2);
  const quiet = Array.from({ length: 60 }, (_, i) => year(i + 1, 2));
  const won = quiet.filter((q) => q.x.ladder?.rank === 1), lost = quiet.filter((q) => q.x.ladder?.rank === 0);
  check('ใบ 431 ออกครบแล้วไม่ออกการ์ดอีก · รอบเงียบมีทั้งผ่านและไม่ผ่าน', quiet.every((q) => q.card === 0) && won.length > 0 && lost.length > 0, `ผ่าน ${won.length} ไม่ผ่าน ${lost.length}`);
  check('ใบ 431 ผ่านเงียบ = การ์ดผลใบเดียว บอกชื่อขั้นใหม่', won.every((q) => q.lines.length === 1 && q.lines[0].text.includes(`ได้เลื่อนเป็น${content.era.careers.ladders.gov.steps[1].name}`) && q.lines[0].tag === 'good' && !q.lines[0].rc));
  check('ใบ 431 ไม่ผ่านเงียบ = ไม่มีบรรทัด นับปีใหม่ทั้งรอบ', lost.every((q) => q.lines.length === 0 && q.x.ladder.prog === 0 && q.x.promoSeen.promo_gov_0 === 2));
  const ranks = () => Array.from({ length: 60 }, (_, i) => year(i + 1, 2).x.ladder.rank).join('');
  const l = lost[0].x.seed;
  check('ใบ 431 ผลรอบเงียบซ้ำได้จาก seed+อายุ', ranks() === quiet.map((q) => q.x.ladder.rank).join(''));
  check('ใบ 431 รอบเงียบไม่ดึง st.rng เทียบปีที่ยังถาม', year(l, 2).x.rng.next() === year(l, 1).x.rng.next());

  // ปีชดเชยหลังทริปเดิน stepYear รวดโดยใบยังไม่ตอบ — ใบที่ค้างยังไม่ได้ออก จึงไม่นับซ้ำและไม่ประเมินเงียบ
  const stuck = (x) => ({
    cards: x.due.filter((d) => d.ev?.id === 'promo_gov_0').length,
    quiet: x.due.filter((d) => d.text?.startsWith('ผลประเมินรอบนี้ออกแล้ว')).length,
    rank: x.ladder.rank, seen: x.promoSeen.promo_gov_0,
  });
  const held = [0, 1].flatMap((seen) => Array.from({ length: 30 }, (_, i) => {
    const x = at(i + 1, seen);
    for (let y = 0; y < 3; y++) L.stepYear(x, true);
    return { ...stuck(x), want: seen + 1 };
  }));
  check('ใบ 431 ปีชดเชย: ใบค้างใบเดียว นับครั้งเดียว ไม่ประเมินเงียบ', held.every((h) => h.cards === 1 && h.quiet === 0 && h.rank === 0 && h.seen === h.want), JSON.stringify(held.find((h) => h.cards !== 1 || h.quiet || h.rank || h.seen !== h.want)));
  const { startIsekai } = await import('../src/engine/isekai.mjs');
  const back = Array.from({ length: 30 }, (_, i) => {
    const x = at(i + 1, 1);
    x.trip = startIsekai({ seed: i + 1, trip: { age: 30, from: 30, thai: 3, money0: 0, wit: 1 } });
    Object.assign(x.trip, { step: 'over', home: true, ending: { title: 'กลับบ้าน' } });
    x.queue = [];
    L.nextCard(x);
    return { ...stuck(x), age: x.age, fresh: x.due.find((d) => d.ev?.id === 'promo_gov_0')?.ev.text.startsWith(`อายุ ${x.age} ปี`) };
  });
  check('ใบ 431 กลับจากทริป 3 ปี: ได้ใบเลื่อนขั้นใบเดียวสร้างจากปีล่าสุด ไม่เลื่อนเงียบ', back.every((h) => h.age === 33 && h.cards === 1 && h.quiet === 0 && h.rank === 0 && h.seen === 2 && h.fresh), JSON.stringify(back.find((h) => h.cards !== 1 || h.quiet || h.rank || h.seen !== 2 || !h.fresh)));

  // นิสัยตรงสาย: ผ่านเงียบต้องได้ค่าและป้ายเท่ากับกดปุ่มแรกแล้วผ่าน · คนใจกล้า (ค่าที่ใบนี้ไม่แตะ) เป็นตัวควบคุม
  const passed = (quietPath, nature) => {
    for (let seed = 1; seed <= 60; seed++) {
      const x = Object.assign(at(seed, quietPath ? 2 : 1), { nature, happiness: 50 });
      L.stepYear(x);
      let before = x.happiness, line = x.due.find((d) => d.text?.startsWith('ผลประเมินรอบนี้ออกแล้ว'));
      if (!quietPath) {
        x.queue = x.due.filter((d) => d.ev?.id === 'promo_gov_0');
        x.due = [];
        L.nextCard(x);
        before = x.happiness;
        L.choose(x, 0);
        line = L.nextCard(x);
      }
      if (x.ladder.rank === 1) return { seed, happiness: x.happiness, gain: x.happiness - before, because: line.because };
    }
  };
  const gain = (n) => passed(false, n).gain;
  const quietGain = passed(true, 'calm').happiness - passed(true, 'bold').happiness;
  const pressGain = gain('calm') - gain('bold');
  check('ใบ 431 ผ่านเงียบได้แรงนิสัยเท่ากดปุ่มแรก', pressGain > 0 && Math.abs(quietGain - pressGain) < 1e-9, `กด +${pressGain} · เงียบ +${quietGain}`);
  const why = (q, n) => passed(q, n).because;
  const calmLine = `เพราะคุณเป็นคน${content.nature.natures.calm.name} ผลดีเมื่อกี้เลยมากขึ้นอีกนิด`;
  check('ใบ 431 ผ่านเงียบขึ้นป้ายนิสัยเหมือนกดปุ่ม · นิสัยไม่ตรงไม่ขึ้น', why(false, 'calm') === calmLine && why(true, 'calm') === calmLine && why(true, 'bold') === undefined, JSON.stringify([why(false, 'calm'), why(true, 'calm'), why(true, 'bold')]));

  // เล่นทั้งชีวิตด้วยบอทที่กดรอตามคิว (ไม่มีทางถูกไล่ออกจากซอง): ใบเดิมออกไม่เกิน PROMO_ASK
  let most = 0, silent = 0;
  for (let i = 0; i < 150; i++) {
    const seen = {};
    playLife(mixSeed(431, i), content, (card, rng) => (/^promo_/.test(card.id ?? '') ? 0 : random(card, rng)), (card) => {
      if (card.kind !== 'result' && /^promo_/.test(card.id ?? '')) most = Math.max(most, seen[card.id] = (seen[card.id] ?? 0) + 1);
      if (card.text?.startsWith('ผลประเมินรอบนี้ออกแล้ว')) silent++;
    });
  }
  check('ใบ 431 ทั้งชีวิต: ใบเลื่อนขั้นใบเดิมออกไม่เกิน 2 ครั้ง และมีชีวิตที่ได้เลื่อนเงียบจริง', most === R.PROMO_ASK && silent > 0, `สูงสุด ${most} · เลื่อนเงียบ ${silent}`);
}

// ใบ 143: ล้มละลายอายุ b ⇒ engine นัดใบ after_bankrupt ตามปี · bk_morning ออกที่ b (ปีเดียวกัน หลัง stepYear) · bk_restart ออกที่ b+1
// บังคับล้มด้วยหนี้มหาศาลตอนอายุ at แล้วเล่นต่อด้วยบอทสุ่ม · ตัวควบคุม = เนื้อหาเดียวกันที่ถอด after_bankrupt ออก ต้องไม่เจอใบนัดเลย
// mutant: ถอดบรรทัดนัดใน checkBankrupt (life.mjs) บล็อกนี้ต้องตก
{
  const content = loadContent();
  const timed = content.events.filter((e) => e.after_bankrupt !== undefined);
  const plain = { ...content, events: content.events.map((e) => { if (e.after_bankrupt === undefined) return e; const c = { ...e }; delete c.after_bankrupt; return c; }) };
  const { debt } = content.era.finance;
  const run = (c, seed, at) => {
    let forced = false, b = null, last = 0, away = false;
    const seen = [];
    playLife(mixSeed(0x143, seed), c, random, (card, st) => {
      if (!forced && !st.bankruptcies && st.age === at) {
        forced = true;
        st.money = -1e12;
        st.debtYears = debt.bankrupt.n - 1;
      }
      if (b === null && st.bankruptcies) b = st.age;
      if (b !== null && st.age <= b + 1) {
        if (st.outside || st.trip || st.court || st.cadet?.school) away = true;
        if (!st.dead) last = st.age;
      }
      if (card.id?.startsWith('bk_')) seen.push([card.id, st.age - b]);
    });
    // นับเฉพาะชีวิตที่ล้มจากการบังคับ อยู่ถึงปีถัดมา และไม่ออกนอกบ้าน (นัดเลื่อนตามกติกานอกบ้าน)
    return b === at + 1 && last === b + 1 && !away ? seen : null;
  };
  check('ใบ 143 มีใบนัดทั้งปีเดียวกันและปีถัดมา', timed.some((e) => e.after_bankrupt === 0) && timed.some((e) => e.after_bankrupt === 1), timed.map((e) => `${e.id}+${e.after_bankrupt}`).join(' '));
  for (const at of [30, 50, 68]) {
    let n = 0, control = 0;
    const bad = [];
    for (let seed = 1; seed <= 80 && n < 5; seed++) {
      const seen = run(content, seed, at);
      if (!seen) continue;
      n++;
      for (const e of timed) {
        const got = seen.filter(([id]) => id === e.id).map(([, g]) => g);
        if (got.length !== 1 || got[0] !== e.after_bankrupt) bad.push(`seed${seed} ${e.id}:[${got}]`);
      }
      control += (run(plain, seed, at) ?? []).filter(([id]) => timed.some((e) => e.id === id)).length;
    }
    check(`ใบ 143 ล้มละลายอายุ ${at + 1}: ใบนัดทุกใบออกครั้งเดียวตรงปี (bk_morning ปีเดียวกัน · bk_restart ปีถัดมา)`, n === 5 && !bad.length, bad.slice(0, 4).join(' ') || `${n} ชีวิต`);
    check(`ใบ 143 อายุ ${at + 1} ตัวควบคุมไม่มี after_bankrupt = ไม่เจอใบนัด`, n > 0 && control === 0, `เจอ ${control}`);
  }
}

// ใบ 426: ตัวคูณรายได้ไม่มีผลกับคนที่เลิกทำงานแล้ว ทั้งเงินที่ได้และเงินที่จ่ายตามรายได้
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const full = content.era.careers.office.steps.findIndex((s) => s.full);
  const money = (patch, mult) => {
    const st = Object.assign(newLife(mixSeed(426, 1), content), patch, { incomeMult: mult });
    return [E.yearlySaving(st), E.moneyValue(st, { unit: 'income_x', amount: 1 }), E.moneyValue(st, { unit: 'income_x', amount: -1 })];
  };
  for (const [label, patch, counts] of [
    ['เกษียณ 65', { age: 65, workFrom: 22 }, false],
    ['เกษียณก่อนกำหนด 50', { age: 50, workFrom: 22, retiredAt: 45 }, false],
    ['ทำงาน 35', { age: 35, workFrom: 22 }, true],
    ['ไม่เคยทำงาน 30', { age: 30, workFrom: null }, true],
    ['ไม่เคยทำงาน 65', { age: 65, workFrom: null }, false],
    ['ตำแหน่งเต็มเวลา 65', { age: 65, workFrom: 22, office: { rank: full, since: 60, next: 68 } }, true],
  ]) {
    const base = money(patch, 1);
    for (const mult of [0.5, 2]) {
      const got = money(patch, mult);
      // ตำแหน่งเต็มเวลาได้ค่าที่มากกว่าระหว่างงานกับตำแหน่ง ตัวคูณจึงไม่เป็นสัดส่วนตรง — เทียบกับ monthlyIncome ของชีวิตเดียวกัน
      const st = Object.assign(newLife(mixSeed(426, 1), content), patch, { incomeMult: mult });
      const want = counts ? E.monthlyIncome(st) * 12 * content.era.birth.saveRate : base[0];
      check(`ใบ 426 ${label} ตัวคูณ ${mult}: เงินรับ ${counts ? 'ตามตัวคูณ' : 'ไม่ขยับ'}`, near(got[0], want) && near(got[1], want), `${f2(got[0])} · คาด ${f2(want)}`);
      if (!counts) check(`ใบ 426 ${label} ตัวคูณ ${mult}: เงินจ่ายไม่ขยับ`, near(got[2], base[2]), `${f2(got[2])} · คาด ${f2(base[2])}`);
    }
  }
  // ตัวควบคุม: ถ้าตัวคูณไม่ถึง yearlySaving เลย ข้อ "ไม่ขยับ" ข้างบนจะผ่านเปล่า
  const [on, off] = [2, 1].map((m) => money({ age: 35, workFrom: 22 }, m));
  check('ใบ 426 ตัวควบคุม: คนทำงานอยู่ ตัวคูณ 2 ได้เงินเก็บสองเท่า', off[0] > 0 && near(on[0], 2 * off[0]), `${f2(on[0])} / ${f2(off[0])}`);
  check('ใบ 426 ตัวควบคุม: คนทำงานอยู่ ตัวคูณขยับเงินจ่าย', money({ age: 35, workFrom: 22 }, 0.5)[2] !== off[2]);
  // ค่าตอบแทนตำแหน่งชนะค่างานที่ตัวคูณปกติ จึงต้องดันตัวคูณให้ค่างานชนะ ถึงจะเห็นว่าตัวคูณยังถูกใช้
  const officer = { age: 65, workFrom: 22, office: { rank: full, since: 60, next: 68 } };
  check('ใบ 426 ตำแหน่งเต็มเวลา 65: ตัวคูณสูงยังดันเงินเก็บขึ้น', money(officer, 100)[0] > money(officer, 1)[0]);
}

// ใบ 55 ซ่อมของสึก — เดินปีจริงด้วย nextCard ไม่เรียกตัวสร้างการ์ดเอง
{
  const content = loadContent();
  const own = (id, seed = 5500) => {
    const st = newLife(seed, content);
    st.age = 30; st.money = 1e9;
    shopBuy52(st, id);
    return st;
  };
  // เดินจนจอมีใบซ่อมของ id หรืออายุเกิน until · other = จำนวนใบอื่นที่มีตัวเลือกในปีเดียวกับใบซ่อม
  const walk = (st, id, until) => {
    const byAge = {};
    for (let k = 0; k < 800 && !st.dead; k++) {
      st.health = 100;
      const card = nextCard(st);
      if (st.age > until || card.kind === 'death') return null;
      if (st.pending?.repair === id) return card;
      if (card.choices?.length) { byAge[st.age] = (byAge[st.age] ?? 0) + 1; choose(st, openChoices(card)[0]); }
    }
    return null;
  };

  const st = own('bike');
  const end = st.market.bike.end;
  const card = walk(st, 'bike', end);
  const rule = content.market.repair;
  check('ใบ 55 ใบซ่อมขึ้นปีสุดท้ายของของ', !!card && st.age === end && card.choices.length === 2, `อายุ ${st.age} · หมด ${end}`);
  const before = st.money;
  const price = st.pending.choices[0].requires.money;
  check('ใบ 55 ปุ่มใบซ่อมผลแน่นอน ไม่ขึ้นป้ายโอกาส', !card.fx?.some(Boolean), JSON.stringify(card.fx));
  const shownCost = card.hints?.[0];
  choose(st, 0);
  check('ใบ 55 บรรทัดราคาบนปุ่มซ่อมเท่ากับที่หักจริง', shownCost === `ค่าซ่อม ${(before - st.money).toLocaleString('en-US')} บาท`, `${shownCost} · หัก ${before - st.money}`);
  const full = shopList52(st).find((r) => r.id === 'bike').price;
  check('ใบ 55 ซ่อม: หักหนึ่งในสามของราคาใหม่ · ต่ออายุครึ่งหนึ่ง · ไม่มีค่าสภาพ', before - st.money === price && price < full && st.market.bike.end === end + Math.ceil(content.market.items.bike.years / rule.years_div) && st.market.bike.fixed === 1 && Object.keys(st.market.bike).sort().join() === 'end,fixed,since', `${before - st.money} / ${full} · หมด ${st.market.bike.end}`);
  // ชีวิตเดียวกันตายก่อนถึงปีสุดท้ายรอบสองได้ — ยกชิ้นที่ซ่อมแล้วไปใส่ชีวิตใหม่ที่ปีสุดท้าย
  const twice = own('bike');
  twice.market.bike.fixed = 1;
  const last = twice.market.bike.end;
  const again = walk(twice, 'bike', last);
  check('ใบ 55 ซ่อมได้ครั้งเดียว', !again && !twice.dead && twice.age > last, `อายุ ${twice.age} · หมด ${last}`);

  // tool ซื้อได้เมื่อมีงานเท่านั้น — ตั้งงานเองก่อนซื้อ
  const fresh = newLife(5501, content);
  fresh.age = 30; fresh.money = 1e9; fresh.workFrom = 20; fresh.occupation = 'labor';
  shopBuy52(fresh, 'tool');
  fresh.market.tool.fixed = 1;
  fresh.age = fresh.market.tool.end;
  shopBuy52(fresh, 'tool');
  check('ใบ 55 ซื้อใหม่นับครั้งใหม่', fresh.market.tool.fixed === undefined);

  const short = own('fit');
  check('ใบ 55 ของอายุ 1 ปีไม่มีใบซ่อม', !walk(short, 'fit', short.market.fit.end) && !short.dead);

  const keep = own('bike');
  const keepEnd = keep.market.bike.end;
  walk(keep, 'bike', keepEnd);
  choose(keep, 1);
  const unchanged = keep.market.bike.end === keepEnd;
  walk(keep, 'bike', keepEnd + 1);
  check('ใบ 55 ไม่ซ่อม: ของหมดอายุตามเดิม', unchanged && !keep.market?.bike);

  const rebought = own('bike');
  walk(rebought, 'bike', rebought.market.bike.end);
  shopBuy52(rebought, 'bike');
  const paid = rebought.money, newEnd = rebought.market.bike.end;
  choose(rebought, 0);
  check('ใบ 55 ซื้อใหม่ตอนใบค้างจอ: กดซ่อมไม่หักเงิน', rebought.money === paid && rebought.market.bike.end === newEnd, `${paid - rebought.money}`);

  // ไม่กินโควตา: ปีที่มีใบซ่อมยังมีใบอื่นออกได้ · นับข้ามหลาย seed เพราะบางปีไม่มีใบอยู่แล้ว
  let shared = 0, shown = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const s = own('bike', seed);
    const at = s.market.bike.end;
    if (!walk(s, 'bike', at)) continue;
    shown++;
    choose(s, 1);
    for (let k = 0; k < 10 && !s.dead; k++) {
      const next = nextCard(s);
      if (s.age !== at) break;
      if (next.choices?.length) { shared++; break; }
    }
  }
  check('ใบ 55 ใบซ่อมไม่กินโควตาการ์ดของปี', shown > 0 && shared > 0, `${shared}/${shown}`);
}

// ใบ 426 + 52: monthlyIncome(st, year, mult, market) สองตัวคูณคนละเรื่อง สลับกันแล้วไม่มี error
// mult = รายได้ถาวรจากเหตุการณ์ · market = ของในตลาด ใช้กับค่าจ้างงานเท่านั้น
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const gain = content.market.items.tool.income;
  // mult ต้องห่างจาก gain มาก ไม่งั้นสลับกันแล้วเลขใกล้กันจนผ่าน
  const MULT = 2;
  const life = (age, held, mult = MULT) => Object.assign(newLife(mixSeed(426, 52), content), { age, workFrom: 22, incomeMult: mult, market: held ? { tool: { since: age - 1 } } : {} });
  const near = (a, b) => Math.abs(a - b) <= Math.abs(b) * 1e-9;
  const wage = (age) => E.monthlyIncome(life(age, false, 1));
  check('ใบ 52 ตัวควบคุม: ของในตลาดมีตัวคูณรายได้ และคนทำงานอยู่มีค่าจ้าง', gain > 1 && gain !== MULT && wage(35) > 0, `${gain} · ${wage(35)}`);
  const both = E.monthlyIncome(life(35, true));
  check('ใบ 52 คนทำงาน: รายได้ได้ทั้งตัวคูณเหตุการณ์และตลาด', near(both, wage(35) * MULT * gain), `${f2(both)} · คาด ${f2(wage(35) * MULT * gain)}`);
  const saving = E.yearlySaving(life(35, true)), bare = E.yearlySaving(life(35, false));
  check('ใบ 52 ตัวควบคุม: คนทำงาน เงินเก็บขยับตามของในตลาด', near(saving, bare * gain), `${f2(saving)} / ${f2(bare)}`);

  // ฐานหลังเกษียณ: เก็บตัวคูณเหตุการณ์ไว้ ตัดตลาดออก · สองทางที่ตั้ง retireBase
  const early = life(50, true);
  E.applyEffects(early, { retire: true });
  const wantEarly = (wage(50) * MULT * 12) / early.price;
  check('ใบ 52 เกษียณก่อนกำหนด: retireBase มี mult ไม่มีตลาด', near(early.retireBase, wantEarly), `${f2(early.retireBase)} · คาด ${f2(wantEarly)}`);
  const last = life(59, true);
  const wantLast = (wage(59) * MULT * 12) / last.price;
  stepYear(last);
  check('ใบ 52 ปีทำงานสุดท้าย: retireBase มี mult ไม่มีตลาด', near(last.retireBase, wantLast), `${f2(last.retireBase)} · คาด ${f2(wantLast)}`);

  for (const [label, patch] of [['เกษียณ 65', {}], ['เกษียณก่อนกำหนด 50', { age: 50, retiredAt: 45 }]]) {
    const has = E.yearlySaving(Object.assign(life(65, true), patch));
    const none = E.yearlySaving(Object.assign(life(65, false, 1), patch));
    check(`ใบ 426 ${label}: ของในตลาดและตัวคูณเหตุการณ์ไม่เพิ่มเงินเก็บ`, none > 0 && near(has, none), `${f2(has)} · คาด ${f2(none)}`);
  }
}

import { friendCap as friendCap62, loanOptions as loanOptions62, debtLabel as debtLabel62, friendMissed as friendMissed62, stepYear as stepYear62 } from '../src/engine/life.mjs';
import { newDebt as newDebt62, lendingRate as lendingRate62 } from '../src/engine/finance.mjs';
// tld 62: ยืมเพื่อนรุ่น (decisions 1065–1068)
{
  const content = loadContent();
  const life = (bond) => {
    const st = newLife(mixSeed(62, 1), content);
    st.age = 35;
    cohortOf(st).bond = bond;
    return st;
  };
  const cap = (bond) => friendCap62(life(bond));
  check('tld62 วงเงิน: ผูกพันต่ำกว่า 60 ยืมไม่ได้', cap(59) === 0);
  check('tld62 วงเงิน: 60–79 ครึ่งปีรายได้เพื่อน · 80+ หนึ่งปี', cap(60) > 0 && cap(79) === cap(60) && near(cap(80), cap(60) * 2), `${cap(60)} ${cap(80)}`);
  const offer = (st, gap) => loanOptions62(st, gap).find((o) => o.kind === 'friend');
  const st = life(80), max = cap(80);
  check('tld62 ปุ่ม: ยอดพอดีวงเงินมีทางยืม ชื่อเพื่อน ผ่อน 3 ปี', offer(st, max)?.name === cohortOf(st).name && offer(st, max).years === 3);
  check('tld62 ปุ่ม: ยอดเกินวงเงินไม่มีทางยืม', !offer(st, max + 1));
  const year = st.birthYear + st.age;
  check('tld62 ดอก: เท่าดอกเงินกู้ปีนั้น', near(offer(st, 1).rate, lendingRate62(content.era, st.seed, year)));
  const dead = life(80);
  cohortOf(dead).alive = false;
  check('tld62 ปุ่ม: เพื่อนตายแล้วไม่มีทางยืม', !offer(dead, 1));
  const owing = life(80);
  const loan = () => ({ ...newDebt62(content.era, owing.seed, 'friend', max, year), lender: cohortOf(owing).id });
  owing.debts.push({ ...newDebt62(content.era, owing.seed, 'coop', 1000, year) });
  check('tld62 หนี้แหล่งอื่นค้าง ยังยืมเพื่อนได้', !!offer(owing, 1));
  owing.debts = [{ ...newDebt62(content.era, owing.seed, 'friend', 1000, year), lender: cohortOf(owing).id }];
  check('tld62 มีหนี้เพื่อนค้าง ยืมเพิ่มไม่ได้แม้ยังไม่เต็มวงเงิน', max > 1001 && !offer(owing, 1));
  owing.debts = [loan()];
  check('tld62 ชื่อหนี้: ก้อนยืมเพื่อนใช้ชื่อเพื่อน · ก้อนเก่าชื่อเดิม', debtLabel62(owing, owing.debts[0]) === `ยืม${cohortOf(owing).name}` && debtLabel62(owing, { kind: 'coop' }) === 'กองทุนหมู่บ้าน/สหกรณ์');
  const tick = (money) => { owing.money = money; friendMissed62(owing); return cohortOf(owing).bond; };
  check('tld62 ผิดนัด: เงินไม่ติดลบ ผูกพันไม่ตก', tick(0) === 80 && !('missed' in owing.debts[0]));
  check('tld62 ผิดนัด: ติดลบครั้งแรกตก 20 พร้อมการ์ด', tick(-1) === 60 && owing.due.some((c) => c.text.includes(cohortOf(owing).name)));
  check('tld62 ผิดนัด: ก้อนเดิมไม่หักซ้ำ', tick(-1) === 60);
  cohortOf(owing).alive = false;
  owing.debts.push(loan());
  check('tld62 ผิดนัด: เพื่อนตายแล้วไม่มีผลผูกพัน หนี้ยังอยู่', tick(-1) === 60 && owing.debts.length === 2);
  // สองข้อล่างเดินทางจริง — ข้อบนเรียก friendMissed และใส่ lender เอง จับไม่ได้ถ้าจุดต่อใน engine หลุด
  const late = life(80);
  late.debts.push({ ...newDebt62(content.era, late.seed, 'friend', max, year), lender: cohortOf(late).id });
  late.money = -1e9;
  late.workFrom = 25;
  stepYear62(late);
  check('tld62 ผิดนัด: ขึ้นปีแล้วเงินติดลบ ก้อนยืมเพื่อนถูกนับผิดนัดเอง', late.debts.find((d) => d.lender !== undefined)?.missed === true && late.due.some((c) => c.text.includes(cohortOf(late).name)));
  // ยังไม่เคยทำงาน บ้านจ่ายส่วนขาดครบ: เทียบกับชีวิตเดียวกันที่เงินพอ ความผูกพันต้องเท่ากัน
  const yearUp = (money) => {
    const s = life(80);
    s.debts.push({ ...newDebt62(content.era, s.seed, 'friend', max, year), lender: cohortOf(s).id });
    s.money = money;
    stepYear62(s);
    return s;
  };
  const kid = yearUp(-1e9), rich = yearUp(1e9);
  check('tld62 ผิดนัด: บ้านจ่ายส่วนขาดให้ครบ ผูกพันเท่าเดิม ไม่มีข้อความ', kid.workFrom === null && kid.money === 0 && cohortOf(kid).bond === cohortOf(rich).bond && !kid.debts.some((d) => d.missed) && !kid.due.some((c) => c.text?.includes('มีเงินไม่ครบ')));
  const buyer = life(80);
  buyer.money = 0;
  buyer.pending = { id: 'tld62_buy', type: 'A', age: buyer.age, stage: 'ทำงาน', category: 'money', text: 'ซื้อ', choices: [{ text: 'จ่าย', requires: { money: 1000 }, effects: {} }] };
  choose(buyer, 0, 'friend');
  check('tld62 ยืม: กดยืมผ่าน choose แล้วหนี้จำคนให้ยืม', buyer.debts.length === 1 && buyer.debts[0].kind === 'friend' && buyer.debts[0].lender === cohortOf(buyer).id);
}

// tld 08: คู่อริ (เพื่อนรุ่น feud = enemy) ไม่มางานศพ ยืมไม่ได้ และไม่โดนหักตอนผิดนัด (decisions 1142 1149 1162 1229 1230)
{
  const { applyFamily, familyOk, funeralWho, letterTo } = await import('../src/engine/family.mjs');
  const content = loadContent();
  const life = (feud) => {
    const st = newLife(mixSeed(8, 1), content);
    st.age = 35;
    st.kin = st.kin.filter((m) => m.cohort);
    cohortOf(st).bond = 80;
    if (feud) applyFamily(st, { family: [{ feud }] });
    return st;
  };
  check('tld08 ยังไม่เข้าสาย: ไม่มีช่อง feud', !('feud' in cohortOf(life())));
  check('tld08 เงื่อนไขการ์ด: when.family feud ตรงระดับเท่านั้น', familyOk(life('enemy'), { role: 'peer', feud: 'enemy' }) && !familyOk(life('rival'), { role: 'peer', feud: 'enemy' }) && !familyOk(life(), { role: 'peer', feud: ['honor', 'rival', 'enemy'] }));
  const open = { role: 'peer', feud: ['none', 'honor', 'rival'] };
  check('tld08 การ์ดเปิดเรื่อง: เข้าได้ตอนยังไม่เข้าสาย · ปิดเมื่อเป็นอริ', familyOk(life(), open) && familyOk(life('rival'), open) && !familyOk(life('enemy'), open));
  const gone = (age) => { const st = life('enemy'); Object.assign(cohortOf(st), { alive: false, diedAge: age }); return st; };
  const heir = { role: 'peer', alive: false, feud: 'enemy', died: [40, 120] };
  check('tld08 ลูกของเขา: เพื่อนตายก่อนอายุ 40 ไม่มีใบ', familyOk(gone(55), heir) && !familyOk(gone(12), heir) && !familyOk(life('enemy'), heir));
  check('tld08 งานศพ: คู่อริไม่ถูกเล่าว่ามา · คู่ปรับยังมา', funeralWho(life('enemy'), 0)?.came === 0 && funeralWho(life('rival'), 0)?.came === 1);
  const foe = life('enemy');
  const chair = `เก้าอี้ที่เผื่อไว้ให้${cohortOf(foe).name}ว่างจนเก็บศาลา`;
  const deadFoe = life('enemy');
  cohortOf(deadFoe).alive = false;
  check('tld08 งานศพ: ตายขณะเป็นอริและเขายังอยู่ มีบรรทัดเก้าอี้ว่าง · เขาตายก่อน/คู่ปรับ ไม่มี', funeralWho(foe, 0)?.text === chair && funeralWho(deadFoe, 0) === null && !funeralWho(life('rival'), 0).text.includes('เก้าอี้'));
  check('tld08 จดหมายคำฝาก: ไม่ฝากให้คู่อริ', letterTo(life('enemy')) === null && letterTo(life('rival'))?.cohort === true);
  const made = life('enemy');
  applyFamily(made, { family: [{ feud: 'honor' }] });
  check('tld08 จดหมายคำฝาก: คืนดีแล้วฝากได้อีก', letterTo(made)?.cohort === true);
  check('tld08 วงเงิน: เป็นอริยืมไม่ได้', friendCap62(life('enemy')) === 0 && friendCap62(life('rival')) > 0);
  const owing = life('enemy');
  owing.debts = [{ ...newDebt62(content.era, owing.seed, 'friend', 1000, owing.birthYear + owing.age), lender: cohortOf(owing).id }];
  owing.money = -1;
  const queued = owing.due.length;
  friendMissed62(owing);
  const quiet = cohortOf(owing).bond === 80 && owing.due.length === queued;
  applyFamily(owing, { family: [{ feud: 'honor' }] });
  friendMissed62(owing);
  check('tld08 ผิดนัดตอนเป็นอริ: ไม่หัก ไม่ขึ้นการ์ด และคืนดีแล้วไม่หักย้อน', quiet && cohortOf(owing).bond === 80 && owing.due.length === queued);
  const { replaceLostRival } = await import('../src/engine/family.mjs');
  const lost = (diedAge, tie = 'rival', feud) => {
    const st = life(feud);
    Object.assign(cohortOf(st), { alive: false, diedAge, ...(tie && { tie }) });
    return st;
  };
  const swap = lost(30);
  const first = cohortOf(swap);
  const next = replaceLostRival(swap);
  check('tld08 เพื่อนตายก่อนเรื่องเปิด: คนใหม่รับช่องเพื่อนรุ่น เป็นคู่แข่ง id และชื่อไม่ซ้ำ', cohortOf(swap) === next && next.alive && next.tie === 'rival' && next.id !== first.id && next.name !== first.name && !first.cohort && familyOk(swap, open));
  const late = (st) => st.scheduled.filter((x) => x.event === 'cohort_mid' || x.event === 'cohort_old').length;
  check('tld08 คนมาใหม่ไม่ได้ใบเพื่อนรุ่นวัยทำงานกับวัยปลาย', late(swap) === 0 && late(life()) === 2);
  const { deadKinOf } = await import('../src/engine/family.mjs');
  check('tld08 เพื่อนเก่าที่ถูกแทนไม่กลายเป็นผีญาติของตระกูล', !deadKinOf(swap).some((e) => e.role === 'peer'));
  check('tld08 ไม่มีคนใหม่: ตายตอน 60 · ไม่เคยกดแข่ง · เรื่องเปิดแล้ว · ยังอยู่', [lost(60), lost(30, null), lost(30, 'respect'), lost(30, 'rival', 'rival'), life()].every((st) => replaceLostRival(st) === null));
  const E = await import('../src/engine/index.mjs');
  const card = { id: 'feud_heir', type: 'A', stage: 'กลางคน', category: 'society', years: [2500, 2650], title: 'ลูก', text: 'ลูก', when: { family: [heir] }, choices: [{ id: 'a', text: 'ก' }] };
  const withCard = { ...content, events: [...content.events, card] };
  const booked = (feud, cards = withCard) => {
    const st = newLife(mixSeed(8, 1), cards);
    st.age = 45;
    st.kin = st.kin.filter((m) => m.cohort);
    Object.assign(cohortOf(st), { alive: false, diedAge: 45, feud });
    E.stepYear(st);
    const first = st.scheduled.filter((x) => x.event === 'feud_heir');
    const wait = first[0] && first[0].age - st.age;
    E.stepYear(st);
    return { n: st.scheduled.filter((x) => x.event === 'feud_heir').length, first: first.length, wait };
  };
  const sent = booked('enemy');
  check('tld08 ลูกของเขา: เกมนัดส่งเองครั้งเดียว ภายใน 3 ปีหลังเขาตาย', sent.first === 1 && sent.n === 1 && sent.wait >= 1 && sent.wait <= 3);
  check('tld08 ลูกของเขา: ไม่เป็นอริ หรือไม่มีการ์ดในเนื้อหา = ไม่นัด', booked('rival').n === 0 && booked('enemy', { ...content, events: content.events.filter((e) => e.id !== 'feud_heir') }).n === 0);
  const rivalCards = content.events.filter((e) => e.id.startsWith('feud_'));
  check('tld08 การ์ดคู่แข่งทุกใบไม่ออกตอนบวชหรืออยู่ต่างประเทศ', rivalCards.length === 9 && rivalCards.every((e) => e.away_block?.includes('abroad') && e.away_block.includes('monk')));
  const school = content.events.find((e) => e.id === 'feud_open_school');
  const at = (kind) => { const st = life(); cohortOf(st).tie = 'rival'; Object.assign(st, { age: 17, school: kind }); return E.whenOk(st, school.when); };
  check('tld08 กระดานหน้าโรงเรียน: เฉพาะคนที่ยังเรียน', at('upper') && at('voc') && !at(null));
  // นัดใบ event ไว้ปีนี้แล้วเปิดการ์ดใบถัดไป · คืนใบที่ออกกับปีของนัดที่ยังค้าง
  const due = (event, age, feud, outside) => {
    const st = newLife(mixSeed(8, 1), content);
    Object.assign(st, { age, due: [], advance: false, scheduled: [{ event, age, wait: event === 'feud_heir' }], ...(outside && { outside: { kind: outside } }) });
    st.kin = st.kin.filter((m) => m.cohort);
    for (const e of content.events) if (e.id.startsWith('milestone_')) st.done[e.id] = true;
    Object.assign(cohortOf(st), { bond: 50, feud, ...(event === 'feud_heir' && { alive: false, diedAge: 45 }) });
    const got = E.nextCard(st)?.id;
    return { st, got, next: st.scheduled.find((x) => x.event === event)?.age - st.age };
  };
  const abroad = due('feud_heir', 50, 'enemy', 'abroad');
  check('tld08 ลูกของเขา: อยู่ต่างประเทศ นัดเลื่อน ไม่หาย', abroad.got !== 'feud_heir' && abroad.next === 1 && due('feud_heir', 50, 'enemy').got === 'feud_heir');
  for (const [event, age, last] of [['cohort_mid', 41, 45], ['cohort_old', 58, 63]]) {
    const held = due(event, age, 'enemy');
    const kept = held.got !== event && held.next === 1;
    applyFamily(held.st, { family: [{ feud: 'honor' }] });
    Object.assign(held.st, { age: held.st.age + 1, due: [], advance: false, pending: null });
    check(`tld08 ${event}: เป็นอริไม่ออกและนัดเลื่อน · คืนดีแล้วออก · พ้นอายุ ${last} นัดหมด`, kept && E.nextCard(held.st)?.id === event && !(due(event, last, 'enemy').next > 0) && due(event, age, 'rival').got === event);
  }
}
// ขบวน 23: การ์ดดูแลโรค (374) · อัตราลดของโรคที่นัด (191) · ของบำรุง (197) อยู่ด้วยกัน — บวกกันตรง ๆ ไม่ตัวไหนลบล้างหรือคูณอีกตัว
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const card = content.events.find((e) => e.id === 'ill_treat_heart_01');
  const rate = 4;
  const run = (item, treated) => {
    const st = newLife(mixSeed(1, 2300), content);
    Object.assign(st, { age: 70, health: 30, terminal: { cause: 'heart', age: 72, told: true, toldAge: 69, rate } });
    if (item) st.items = { wear: { ...E.itemsOf(st).wear, care: 'care_book' }, bag: [], cap: content.items.cap };
    if (treated) {
      st.queue = [];
      st.pending = card;
      E.choose(st, card.choices.findIndex((c) => c.id === 'ill_treat_heart_01_c1'));
    }
    const before = st.health;
    E.stepYear(st);
    return { before, after: st.health, terminal: st.terminal };
  };
  const plain = run(false, false), worn = run(true, false), treated = run(false, true), both = run(true, true);
  const gain = treated.before - plain.before;
  check('ขบวน 23 การ์ดดูแลโรคบวกหลอดจริง', gain > 0, f2(gain));
  check('ขบวน 23 ของบำรุงบวก +0.5 ต่อปีให้คนที่แจ้งโรคแล้ว (decisions 1133) · อัตราลดยังหักปีละครั้ง', near(worn.after - plain.after, 0.5) && plain.before - plain.after >= rate, `${f2(worn.after - plain.after)} · ลด ${f2(plain.before - plain.after)}`);
  check('ขบวน 23 สามอย่างรวมกัน = ผลของการ์ดบวกของบำรุง', near(both.after - plain.after, (treated.after - plain.after) + 0.5), `${f2(both.after - plain.after)} = ${f2(treated.after - plain.after)} + 0.5`);
  check('ขบวน 23 การ์ดกับของบำรุงไม่เลื่อนปีนัดและไม่เปลี่ยนอัตรา', [plain, worn, treated, both].every((r) => r.terminal.age === 72 && r.terminal.rate === rate));
}
// ใบ 470 (tld 1214): การ์ดที่มีทั้งได้และเสีย ยอดรับใช้ฐานและเพดานเดียวกับยอดจ่าย · การ์ดที่ให้อย่างเดียวยังโตตามรายได้
{
  const content = loadContent();
  const ix = (amount) => ({ money: { unit: 'income_x', amount } });
  const play = (choices) => {
    const st = newLife(7001, content);
    st.age = 30; st.incomeMult = 1000; st.money = 0;
    st.queue.unshift({ kind: 'eraEvent', ev: { id: 't470', type: 'B', text: 't', choices } });
    nextCard(st);
    const full = moneyValue(st, { unit: 'income_x', amount: 2 });
    const capped = -moneyValue(st, { unit: 'income_x', amount: -2 });
    choose(st, 0);
    return { got: st.money, full, capped };
  };
  const gamble = (win, loss) => ({ text: 'ลง', outcomes: [{ weight: win, ok: true, text: 'ได้', effects: ix(2) }, { weight: loss, text: 'เสีย', effects: ix(-1) }] });
  const sure = { text: 'ได้แน่', effects: ix(2) };
  const mixed = play([gamble(1, 0)]);
  check('ใบ 470 คนรายได้สูง: ยอดรับเต็มเกินเพดาน (ตัวควบคุม)', mixed.full > mixed.capped * 2, `${mixed.full} / ${mixed.capped}`);
  check('ใบ 470 การ์ดได้/เสีย: ยอดรับจากผลสุ่มเท่าฐานยอดจ่าย', near(mixed.got, mixed.capped, 1e-3), `${mixed.got} / ${mixed.capped}`);
  const beside = play([sure, gamble(1, 1)]);
  check('ใบ 470 การ์ดได้/เสีย: ตัวเลือกได้แน่บนใบเดียวกันติดเพดานด้วย', near(beside.got, beside.capped, 1e-3), `${beside.got} / ${beside.capped}`);
  const pure = play([sure, { text: 'จ่าย', effects: ix(-1) }]);
  check('ใบ 470 การ์ดที่ไม่มีตัวเลือกเสี่ยงได้/เสีย: ยอดรับยังโตตามรายได้', near(pure.got, pure.full, 1e-3), `${pure.got} / ${pure.full}`);
}

// ใบ 81 เงินล้นมือ: การ์ดออกเฉพาะเงินสดถึงเกณฑ์ของช่วงวัย · มุมละครั้งต่อชีวิต · ไม่มีผลถึงตาย
{
  const { moneyRatios } = await import('../src/engine/life.mjs');
  const content = loadContent();
  const cards = content.events.filter((e) => e.id.startsWith('stats_high_money_'));
  const want = { ทำงาน: [12, 35], กลางคน: [20, 52], ชรา: [50, 70] };
  check('ใบ 81 มีสองมุม มุมละสามช่วงวัย เกณฑ์ 12/20/50', cards.length === 6 && cards.every((c) => c.when.money_x.min === want[c.stage]?.[0]), cards.map((c) => `${c.id}:${c.when.money_x?.min}`).join());
  const bad = [];
  for (const card of cards) {
    const [min, age] = want[card.stage];
    const st = newLife(81, content);
    st.age = age;
    st.money = 1e6;
    const base = st.money / moneyRatios(st).money_x;
    const at = (x, flags = {}) => whenOk({ ...st, money: base * x, flags: { ...st.flags, ...flags } }, card.when);
    const [own, other] = card.id.includes('_kin_') ? ['money_kin_asked', 'money_eyed_asked'] : ['money_eyed_asked', 'money_kin_asked'];
    if (!at(min * 1.01) || at(min * 0.99) || at(min * 1.01, { [own]: true }) || !at(min * 1.01, { [other]: true })) bad.push(card.id);
    if (!card.choices.every((c) => c.sets_flags?.includes(own))) bad.push(`${card.id} ปุ่มไม่ตั้งธง`);
  }
  check('ใบ 81 ออกเมื่อเงินถึงเกณฑ์เท่านั้น และมุมเดิมไม่ออกซ้ำ', !bad.length, bad.join());
  const keys = new Set(cards.flatMap((c) => c.choices.flatMap((x) => [x, ...(x.outcomes ?? [])].flatMap((o) => Object.keys(o.effects ?? {})))));
  check('ใบ 81 ผลมีแต่เงินกับค่าชีวิต ไม่มีผลถึงตาย', [...keys].every((k) => ['money', 'relations', 'happiness', 'knowledge', 'health'].includes(k)), [...keys].join());
  // บังคับเงินกับสถานะหลังทุกการ์ด แล้วให้กองสุ่มของแกนจั่วเอง
  const seen = (kind) => {
    const ids = new Set();
    for (let i = 0; i < 200; i++) playLife(mixSeed(0x81, i), content, (c) => openChoices(c)[0], (c, st) => {
      // ปีที่กดกลับบ้าน สถานะถูกล้างก่อนจั่ว ใบที่ขึ้นตอนนั้นนับว่าอยู่บ้าน
      if (c.id?.startsWith('stats_high_money_') && st.outside?.kind === (kind ?? undefined)) ids.add(c.id);
      st.money = 1e12;
      st.outside = kind ? { kind, from: st.age } : null;
      delete st.flags.money_kin_asked;
    });
    return ids.size;
  };
  const got = [seen(null), seen('monk'), seen('abroad')];
  check('ใบ 81 บวชหรืออยู่ต่างแดนไม่ออก อยู่บ้านออกครบ 6 ใบ', got.join() === '6,0,0', got.join());
}
// ใบ 136 คนรวยบนสุด: ต้องทั้งเงินสดถึงเกณฑ์ช่วงวัยและรายได้สูง · ใบละครั้ง · ดีลที่ดินพึ่งเพดานยอดรับของใบ 470
{
  const { moneyRatios, monthlyIncome } = await import('../src/engine/life.mjs');
  const content = loadContent();
  const cards = content.events.filter((e) => e.id.startsWith('stats_high_rich_'));
  const want = { ทำงาน: [6, 35], กลางคน: [10, 52], ชรา: [25, 65] };
  check('ใบ 136 การ์ด 11 รายการ เกณฑ์ 6/10/25 และรายได้ 2 เท่า', cards.length === 11 && cards.every((c) => c.when.money_x.min === want[c.stage]?.[0] && c.when.income_x.min === 2), cards.map((c) => c.id).join());
  // รายได้ต่อเดือนเป็นกี่เท่าค่าแรงขั้นต่ำ = k
  const rich = (age, k) => {
    const st = newLife(136, content);
    st.age = age;
    st.workFrom = 22;
    if (age >= 60) st.retireBase = 1000; else st.incomeMult = 1;
    const now = moneyRatios(st).income_x;
    if (age >= 60) st.retireBase *= k / now; else st.incomeMult *= k / now;
    st.money = 1e6;
    return st;
  };
  const bad = [];
  for (const card of cards) {
    const [min, age] = want[card.stage];
    const own = card.choices[0].sets_flags[0];
    const at = (x, k, flags = {}) => {
      const st = rich(age, k);
      st.money *= x / moneyRatios(st).money_x;
      st.flags = { ...st.flags, own_business: 1, ...flags };
      return whenOk(st, card.when);
    };
    if (!at(min * 1.01, 2.1) || at(min * 0.99, 2.1) || at(min * 1.01, 1.9) || at(min * 1.01, 2.1, { [own]: 1 })) bad.push(card.id);
    if (!card.choices.every((c) => c.sets_flags?.includes(own))) bad.push(`${card.id} ปุ่มไม่ตั้งธง`);
  }
  check('ใบ 136 ชาวนาเงินเก็บสูงรายได้ต่ำไม่เจอ คนรายได้และเงินเก็บสูงเจอ ใบละครั้ง', !bad.length, bad.join());
  const land = cards.find((c) => c.id === 'stats_high_rich_land_01');
  const { when, ...ev } = land;
  let got = null;
  let capped = 0;
  for (let seed = 1; seed <= 40 && !(got > 0); seed++) {
    const st = newLife(seed, content);
    st.age = 35;
    st.incomeMult = 1000;
    st.money = 0;
    st.queue.unshift({ kind: 'eraEvent', ev });
    nextCard(st);
    capped = -moneyValue(st, { unit: 'income_x', amount: -3 });
    choose(st, 0);
    got = st.money;
  }
  check('ใบ 136 ดีลที่ดิน: คนรายได้สูงได้ไม่เกินที่เสียได้ (ต้องมีใบ 470 · tld 1214)', got > 0 && got <= capped * 1.001, `ได้ ${got} เพดาน ${capped}`);
  // บังคับฐานะ กิจการ และสถานะหลังทุกการ์ด แล้วให้กองสุ่มของแกนจั่วเอง · ปีที่กดกลับบ้าน สถานะถูกล้างก่อนจั่ว
  const seen = (kind) => {
    const ids = new Set();
    for (let i = 0; i < 200; i++) playLife(mixSeed(0x136, i), content, (c) => openChoices(c)[0], (c, st) => {
      if (c.id?.startsWith('stats_high_rich_') && st.outside?.kind === (kind ?? undefined)) ids.add(c.id);
      st.money = 1e15;
      st.incomeMult = 1000;
      st.outside = kind ? { kind, from: st.age } : null;
      st.flags.own_business = 1;
      for (const f of ['money_club_asked', 'money_land_asked', 'money_sign_asked', 'money_audit_asked']) delete st.flags[f];
    });
    return ids.size;
  };
  const home = [seen(null), seen('monk'), seen('abroad')];
  check('ใบ 136 บวชหรืออยู่ต่างแดนไม่ออก อยู่บ้านออกครบ 11 รายการ', home.join() === '11,0,0', home.join());
}
// ใบ 205 การ์ดสังคมนรก: 8 ใบอยู่กองนรกนอกกองทัณฑ์ · สองคู่คนรู้จักต่อเรื่องกับคนเดิม · เดินวงยาวเจอครบทุกใบ
{
  const E = await import('../src/engine/index.mjs');
  const { REALMS } = await import('../src/engine/afterlife.mjs');
  const content = loadContent();
  const ids = ['rope_01', 'rope_02', 'days_01', 'days_02', 'born_rain_01', 'born_far_01', 'shade_01', 'rumor_01'].map((x) => `after_loop_hell_${x}`);
  const byId = new Map(content.events.map((e) => [e.id, e]));
  check('ใบ 205: 8 ใบออกเฉพาะนรก ไม่ใช่กองทัณฑ์', ids.every((id) => byId.get(id)?.realm.join() === 'hell' && byId.get(id).scene === 'loop' && !byId.get(id).punish));
  const open = (seed) => {
    const st = newLife(mixSeed(205, seed), content);
    Object.assign(st, { age: 60, dead: true });
    st.ledger.byCat = { greed_harm: 3, adultery: 2 };
    const af = E.startAfterlife(st);
    Object.assign(af, { verdict: { realm: REALMS.find((r) => r.id === 'hell'), net: -10, x: 0 }, path: 'reborn', i: af.steps.indexOf('loop') });
    return af;
  };
  // ตัวเลือกแรกของใบเจอทุกใบมี memo · คืนการ์ดฉากตามลำดับ
  const walk = (seed, years) => {
    const af = open(seed);
    const cards = [];
    for (let guard = 0; cards.length < years && guard < years * 3; guard++) {
      const card = E.nextAfterCard(af);
      if (card.kind !== 'scene') continue;
      Object.assign(af.loop, { years: years + 1, health: 100 });
      cards.push({ ...card, known: structuredClone(af.loop.known ?? []) });
      E.chooseAfter(af, 0);
    }
    return cards;
  };
  const walks = Array.from({ length: 30 }, (_, i) => walk(i, 60));
  const all = walks.flat();
  const missing = ids.filter((id) => !all.some((c) => c.id === id));
  check('ใบ 205: เดินวงนรกยาว 30 วง เจอครบ 8 ใบ', !missing.length, missing.join(' '));
  for (const [meet, again] of [['rope_01', 'rope_02'], ['days_01', 'days_02']].map((p) => p.map((x) => `after_loop_hell_${x}`))) {
    let got = 0, same = 0;
    for (const w of walks) {
      const i = w.findIndex((c) => c.id === again);
      if (i < 0) continue;
      got++;
      const who = w[i].known.find((k) => k.id === meet);
      const text = `${w[i].title} ${w[i].text}`;
      if (w.findIndex((c) => c.id === meet) < i && who && text.includes(who.name) && text.includes(who.memo) && !/[{}]/.test(text)) same++;
    }
    check(`ใบ 205: ${again} มาหลังใบเจอ เรียกชื่อเดิมและเรื่องที่เลือกไว้`, got > 0 && got === same, `${same}/${got}`);
  }
}

// ใบ 109: คำใบ้เฉียดตายอ่าน 2 เล่ม
{
  const E = await import('../src/engine/index.mjs');
  const at = (sin, merit) => E.hintLevel({ sin, merit, byCat: {} });
  check('ใบ 109 บุญหนาบาปหนา = both (เดิมได้ฝั่งบาปอย่างเดียว)', at(40, 40) === 'both' && at(8, 25) === 'both', `${at(40, 40)} ${at(8, 25)}`);
  const one = [at(30, 24), at(7, 40), at(7, 24)];
  check('ใบ 109 ตัวควบคุม: ถึงเกณฑ์เล่มเดียวหรือไม่ถึงเลย ไม่ได้ both', one[0] === 'dark2' && one[1] === 'bright2' && one[2] !== 'both', one.join(' '));
  const bound = (sin, merit) => E.hintLevel({ sin, merit, byCat: {} }, true);
  check('ใบ 109 คนมุ่งพรหม: บาปถึงเกณฑ์สองเล่ม = both · บาปต่ำกว่าเพดานพรหม = สว่างสุด', bound(40, 40) === 'both' && bound(7, 40) === 'bright2', `${bound(40, 40)} ${bound(7, 40)}`);
}

// ใบ 220: เหตุแต่งยืมปีวิกฤตจริง — หมุดปีใน st.pins ทับการสุ่มรายปี ทุกชุดตัวเลขอ่านปีเดียวกัน เหตุจริงของปีนั้นไม่ออกซ้ำ
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent(), era = content.era;
  const card = content.events.find((e) => e.id.startsWith('drift_'));
  const P = card.proto_year, Y = 2580;
  const pinned = (seed, year = Y) => E.yearKey({ seed, pins: { [year]: P } });
  const seeds = Array.from({ length: 40 }, (_, i) => i + 1);
  check('ใบ 220 ไม่มีหมุด คีย์ปี = seed ตัวเดิม', E.yearKey({ seed: 7 }) === 7);
  check('ใบ 220 ปีหมุดยืมปีต้นแบบบนการ์ด ปีอื่นเท่าเดิม', seeds.every((s) => protoYear(era, pinned(s), Y) === P && protoYear(era, pinned(s), Y + 1) === protoYear(era, s, Y + 1)) && seeds.some((s) => protoYear(era, s, Y) !== P));
  // เงินเฟ้อ ราคา ค่าแรง ดอกเบี้ย พอร์ต ของปีหมุด ต้องเท่ากันทุก seed (อ่านปีเดียวกัน) · ตัวควบคุม: ไม่หมุดแล้วต่างกัน
  const job = era.finance.occupations.find((o) => o.wage > 0).id;
  const ses = newLife(1, content).ses;
  const read = (key) => [
    E.inflationRate(era, key, Y), E.priceRatio(era, key, Y - 1, Y), E.lendingRate(era, key, Y),
    E.minWage(era, key, Y) / E.minWage(era, key, Y - 1), E.monthlyWage(era, key, job, ses, Y) / E.monthlyWage(era, key, job, ses, Y - 1),
    portfolioReturn(era, key, { stock: 0.4, gold: 0.3, land: 0.3 }, Y),
  ].map((v) => v.toFixed(9));
  const spread = (keyOf) => read(keyOf(1)).map((_, i) => new Set(seeds.map((s) => read(keyOf(s))[i])).size);
  const same = spread(pinned), ctl = spread((s) => s);
  check('ใบ 220 ปีหมุด: เงินเฟ้อ ราคา ดอกเบี้ย ค่าแรง เงินเดือน พอร์ต อ่านปีต้นแบบเดียวกัน', same.every((n) => n === 1) && ctl.every((n) => n > 1), `หมุด ${same} · ตัวควบคุม ${ctl}`);
  // เหตุจริง: หา seed ที่ปี Y มีเหตุ แล้วหมุดปีเดียวกันต้องเงียบ · หมุดปีอื่นต้องยังออก
  const hit = Array.from({ length: 5000 }, (_, i) => i + 1).find((s) => E.eraEventsAt(era, s, Y).length);
  check('ใบ 220 ปีที่บังคับยืมไม่ออกเหตุจริงของปีนั้น', hit && E.eraEventsAt(era, pinned(hit), Y).length === 0);
  check('ใบ 220 ตัวควบคุม: ปิดกันซ้ำ (หมุดปีอื่น) เหตุจริงออก', hit && E.eraEventsAt(era, pinned(hit, Y + 1), Y).length > 0);
  check('ใบ 220 ปีต้นแบบบนการ์ดตรงกับที่ป้าย 📎 อ้าง (อยู่ในช่วงข้อมูลเงินเฟ้อ)', content.events.filter((e) => e.proto_year).every((e) => e.proto_year >= era.cpi.from && e.proto_year <= E.lastCpiYear(era)));
  // นัดเหตุแต่ง = หมุดปีที่นัด · สองใบช่วงอายุปีเดียวกันได้ใบเดียว
  const twin = (id, proto, age) => ({ ...card, id, proto_year: proto, when: { age } });
  const planOf = (cards, seed, stage = 2) => { const st = newLife(seed, { ...content, events: cards }); E.driftPlan(st, 0, stage); return st; };
  const pinsOk = (st, cards) => { const d = st.scheduled.filter((x) => x.drift); return d.length === Object.keys(st.pins ?? {}).length && d.every((x) => st.pins[st.birthYear + x.age] === cards.find((c) => c.id === x.event).proto_year); };
  const two = [twin('drift_t1', 2540, [30, 40]), twin('drift_t2', 2541, [30, 40])];
  check('ใบ 220 นัดเหตุแต่งหมุดปีที่นัดด้วยปีของการ์ด', seeds.every((s) => { const st = planOf(two, s); return st.scheduled.filter((x) => x.drift).length === 2 && pinsOk(st, two); }));
  const clash = [twin('drift_t1', 2540, [30, 30]), twin('drift_t2', 2541, [30, 30])];
  check('ใบ 220 ปีเดียวยืมได้ปีเดียว ใบที่ชนไม่ถูกนัด', seeds.every((s) => { const st = planOf(clash, s); return st.scheduled.filter((x) => x.drift).length === 1 && pinsOk(st, clash); }));
  const tight = [twin('drift_t1', 2540, [30, 31]), twin('drift_t2', 2541, [30, 31])];
  check('ใบ 220 ชนแล้วเลื่อนไปปีว่าง', seeds.every((s) => { const st = planOf(tight, s); return Object.keys(st.pins).length === 2 && pinsOk(st, tight); }));
  const kept = planOf(two, 3);
  const past = Object.entries(kept.pins);
  kept.age = 45;
  E.driftPlan(kept, 1, 2);
  check('ใบ 220 วางแผนใหม่กลางชีวิต ปีที่ผ่านแล้วคงหมุดเดิม', past.every(([y, p]) => kept.pins[y] === p), JSON.stringify(kept.pins));
  check('ใบ 220 หมุดปีรอดผ่านเซฟ', JSON.stringify(restore(snapshot(kept, kept.content), kept.content).pins) === JSON.stringify(kept.pins));
  check('ใบ 220 ขั้น 0 ไม่เพิ่มช่องหมุด', !('pins' in planOf(two, 5, 0)));
  // นัดติดช่วงนอกบ้าน: หมุดต้องย้ายตามการ์ดก่อนคิดเศรษฐกิจของปี
  {
    const { stepYear } = await import('../src/engine/life.mjs');
    const away = { ...twin('drift_t1', 2540, [18, 70]), away_block: ['abroad'] };
    // ตรึงนัดไว้อายุ 30 โดยช่วงอายุของการ์ดยังกว้างพอให้เลื่อน
    const at30 = (seed, only) => { const st = newLife(seed, only ?? { ...content, events: [away] }); st.scheduled = [...st.scheduled.filter((x) => !x.drift), { event: away.id, age: 30, drift: true }]; st.pins = { [st.birthYear + 30]: 2540 }; return st; };
    const abroad = (st) => { st.outside = { kind: 'abroad', from: 28 }; return st; };
    const at = (st) => Object.keys(st.pins).map((y) => Number(y) - st.birthYear);
    const held = (pins) => { const st = at30(3); if (pins) for (const [a, p] of pins) st.pins[st.birthYear + a] = p; st.age = 29; return abroad(st); };
    const run = held();
    const trail = [];
    for (let i = 0; i < 3; i++) { stepYear(run); trail.push(`${at(run)}/${run.scheduled.find((x) => x.drift).age}`); }
    check('ใบ 220 อยู่นอกบ้านติดกันหลายปี หมุดเลื่อนตามนัดทุกปี', trail.join(' ') === '31/31 32/32 33/33', trail.join(' '));
    const skip = held([[31, 2541]]);
    stepYear(skip);
    check('ใบ 220 ปีถัดไปถูกยืมแล้วข้าม', skip.pins[skip.birthYear + 32] === 2540 && skip.pins[skip.birthYear + 31] === 2541 && skip.scheduled.find((x) => x.drift).age === 32, JSON.stringify(skip.pins));
    const late = held();
    late.scheduled.find((x) => x.drift).age = 70;
    late.pins = { [late.birthYear + 70]: 2540 };
    late.age = 69;
    stepYear(late);
    check('ใบ 220 เลื่อนพ้นช่วงอายุการ์ด ปีนั้นคืนเป็นปีปกติ', Object.keys(late.pins).length === 0, JSON.stringify(late.pins));
    const open = at30(3);
    open.age = 29;
    stepYear(open);
    check('ใบ 220 ตัวควบคุม: อยู่บ้าน หมุดไม่ย้าย', String(at(open)) === '30' && open.scheduled.find((x) => x.drift).age === 30);
    const mid = held();
    stepYear(mid);
    const back = restore(snapshot(mid, mid.content), mid.content);
    stepYear(mid);
    stepYear(back);
    check('ใบ 220 เซฟกลางช่วงเลื่อนแล้วโหลดได้ผลเท่ากัน', snapshot(back, mid.content) === snapshot(mid, mid.content) && String(at(back)) === '32');
    const old = abroad(newLife(3, content));
    old.age = 29;
    stepYear(old);
    check('ใบ 220 เซฟเก่าที่ไม่มีหมุด ไม่ได้ช่องเพิ่ม', !('pins' in old));
    // เล่นจริง: อยู่ต่างประเทศอายุ 28–32 แล้วกลับ การ์ดต้องออกปีเดียวกับหมุด
    // การ์ดกลับบ้านของเกมต้องไม่อยู่ ไม่งั้นบางชีวิตกลับจริงกลางช่วงที่เทสตรึงว่าอยู่นอกบ้าน
    const only = { ...content, events: [...content.events.filter((e) => !e.id.startsWith('drift_') && !JSON.stringify(e).includes('away_leave')), away] };
    let shown = 0, wrong = 0, gone = 0, carried = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const st = at30(seed, only);
      let seen;
      // สถานะตั้งได้เฉพาะตอนมีการ์ดขึ้น ชีวิตที่ปี 28–29 ไม่มีการ์ดจะได้สถานะหลังเกมคิดปีที่หมุดไปแล้ว
      let held30 = false;
      const { state } = playLife(seed, only, random, (c, s) => {
        if (!s) return;
        // ทับสถานะนอกบ้านอื่น (เช่น บวชเณร) ด้วย: away_block กันแค่ต่างประเทศ
        if (s.age >= 28 && s.age < 33) { if (s.outside?.from !== 28) s.outside = { kind: 'abroad', from: 28 }; }
        else if (s.outside?.from === 28) delete s.outside;
        if ((s.age === 28 || s.age === 29) && s.outside?.from === 28) held30 = true;
        if (c.id === away.id) seen = s.age;
      }, st);
      if (seen !== undefined && !held30) continue;
      const pin = Object.keys(state.pins ?? {}).map((y) => Number(y) - state.birthYear);
      if (seen !== undefined) { shown++; if (String(pin) !== String(seen) || seen < 33) wrong++; }
      else if (state.age < 33) {
        gone++;
        const next = E.nextLife(E.playAfterlife(state, random));
        if (Object.keys(next.pins ?? {}).some((y) => !next.scheduled.some((x) => x.drift && next.birthYear + x.age === Number(y)))) carried++;
      }
    }
    check('ใบ 220 กลับมาแล้วการ์ดออกปีเดียวกับที่ยืมตัวเลข', shown > 0 && wrong === 0 && gone > 0, `ออก ${shown} · ไม่ตรง ${wrong}`);
    check('ใบ 220 ตายก่อนกลับ หมุดไม่ค้างถึงรุ่นถัดไป', carried === 0, `ตายก่อนกลับ ${gone} · ค้าง ${carried}`);
  }
  // ทุกจุดที่รับคีย์ปีต้องใช้แค่หาปีต้นแบบ: หมุดว่างตั้งแต่เกิด เดินทั้งชีวิตต้องเท่าเดิมทุกช่อง
  const walk = (seed, pins) => { const st = newLife(seed, content); if (pins) st.pins = {}; const { state } = playLife(seed, content, random, () => {}, st); delete state.pins; return snapshot(state, content); };
  const off = [1, 2, 3, 4, 5, 6].filter((s) => walk(s, false) !== walk(s, true));
  check('ใบ 220 คีย์ปีแบบหมุดว่างเดินเท่า seed ตัวเลขทั้งชีวิต', !off.length, `seed ต่าง ${off}`);
  // lint: การ์ดเหตุแต่งต้องมีปีต้นแบบในช่วงข้อมูล · การ์ดอื่นห้ามมี
  const lint = (patch) => lintAll([{ file: 'x.yaml', doc: { events: [{ ...card, ...patch }] } }], lintCtx()).some((p) => p.rule === 'proto-year');
  check('ใบ 220 lint: ขาดปี · นอกช่วง · การ์ดอื่นใส่ปี ตก · การ์ดจริงผ่าน', lint({ proto_year: undefined }) && lint({ proto_year: era.future.from - 1 }) && lint({ proto_year: era.future.to + 1 }) && lint({ id: 'x_not_drift' }) && !lint({}));
}

// button() ส่ง click event เข้า handler · start(seed, from) ต้องไม่รับ event เป็น seed (คีย์ปีแบบหมุดของใบ 220 เห็น object แล้วพัง)
// app.mjs ผูก DOM → ตัดบรรทัดปุ่มมารันกับ button ปลอม
{
  const app = readFileSync(new URL('../src/ui/app.mjs', import.meta.url), 'utf8');
  const line = app.match(/^\s*(choices\.append\(button\(BTN\.newFamily, .*\);)\s*$/m)?.[1] ?? '';
  let handler = null, got = null;
  if (line) new Function('choices', 'button', 'BTN', 'start', line)({ append: () => {} }, (label, cls, fn) => { handler = fn; }, {}, (...a) => { got = a; });
  handler?.({ type: 'click' });
  check('ปุ่มเริ่มตระกูลใหม่บนการ์ดหลังตาย: start ไม่รับ click event', got?.length === 0, `${line} · args ${got?.length}`);
}

// ประกาศชิดซ้ายใน app.mjs ต้องอยู่ระดับบนสุดจริง (แก้ชนเคยทิ้ง askArtFile ไว้ในปีกกา การ์ดระหว่างชาติขึ้นจอว่าง · node --check ผ่าน)
// export ชื่อที่ไม่ได้ประกาศระดับบนสุด = SyntaxError
{
  const { spawnSync } = await import('node:child_process');
  const topError = (src) => {
    const names = [...new Set([...src.matchAll(/^(?:const|let|class|(?:async )?function\*?) ?([A-Za-z_$][\w$]*)/gm)].map((m) => m[1]))];
    const r = spawnSync(process.execPath, ['--input-type=module', '--check', '-'], { input: `${src}\nexport { ${names.map((x, i) => `${x} as __t${i}`).join(', ')} };\n`, encoding: 'utf8' });
    return r.status ? r.stderr.split('\n').find((l) => /Error/.test(l)) ?? `exit ${r.status}` : '';
  };
  const err = topError(readFileSync(new URL('../src/ui/app.mjs', import.meta.url), 'utf8'));
  check('app.mjs: ประกาศชิดซ้ายอยู่ระดับบนสุดของไฟล์ทุกชื่อ', !err, err);
  check('ตัวควบคุม: ประกาศชิดซ้ายที่อยู่ในปีกกาต้องฟ้อง', topError('function a() {\nconst hidden = 1;\n}').includes('hidden'));
}

// ใบ 86 กล่องสรุปชีวิตบนการ์ดส่งไปเกิด
{
  const R = await import('../src/engine/results.mjs');
  // จุดตัด 0..100 ทุกด้าน = ตำแหน่งเท่าค่าดิบ · คะแนนรวมของชีวิตตัวอย่าง = 41.8
  const flat = (mul) => Array.from({ length: 101 }, (_, i) => i * mul);
  const row = (mul) => ({ from: 2400, to: 2700, cuts: { happiness: flat(1), health: flat(1), estate: flat(1), merit: flat(1), relations: flat(1), total: flat(mul) } });
  const table = { groups: [{ cls: 3, rows: [row(1)] }, { cls: 6, rows: [row(1)] }, { cls: 9, rows: [row(2)] }] };
  const life = (cls) => ({ statTrail: [{ happiness: 21.2, health: 40, relations: 60 }], birthYear: 2540, standing: [{ cls }] });
  const sum = (cls) => R.lifeSummary(table, life(cls), { net: 80 }, Math.expm1(10));
  const a = sum(1), b = sum(8);
  check('ใบ 86 X ปัดลง คะแนนรวมปัดใกล้', a.percent === 41 && a.total === 42 && !a.low, JSON.stringify(a));
  check('ใบ 86 แท่ง 5 ด้านคือตำแหน่งของแต่ละด้าน', Object.entries({ happiness: 21.2, health: 40, estate: 10, merit: 80, relations: 60 }).every(([k, v]) => Math.abs(a.sides[k] - v) < 1e-6), JSON.stringify(a.sides));
  check('ใบ 86 เทียบแถวฐานะเกิดของตัวเอง · ต่ำกว่า 30 ขึ้นคำเห็นใจ', b.percent === 20 && b.total === 42 && b.low, JSON.stringify(b));
  check('ใบ 86 ไม่มีตาราง หรือยังไม่เฉลยบัญชี = ไม่มีกล่อง', R.lifeSummary(null, life(1), { net: 80 }, 0) === null && R.lifeSummary(table, life(1), null, 0) === null);
}

// ชื่อเสียงตระกูลบนจอ (ใบ 156 · decisions 1285-1287 1323-1325)
{
  const E = await import('../src/engine/index.mjs');
  const words = [0, 1, 2, 3].map((fame) => E.fameWord({ fame }));
  check('ใบ 156 ขั้น 0 ไม่มีคำ · ขั้น 1-3 ตามที่เคาะ ไม่มีตัวเลข', words[0] === null && words.slice(1).join('|') === 'มีหน้ามีตา|ตระกูลมีบารมีในถิ่น|ตระกูลที่รู้จักทั้งจังหวัด' && !words.slice(1).some((w) => /\d/.test(w)), JSON.stringify(words));
  const move = (was, now, extra = {}) => E.fameMoveLine({ path: 'child', st: { fame: was, kin: [] }, heir: { fame: now }, ...extra });
  check('ใบ 156 บรรทัดขยับ: ขึ้น ลง ตกถึง 0 เท่าเดิม', move(1, 2) === 'คนเริ่มพูดถึงบ้านนี้ว่า "ตระกูลมีบารมีในถิ่น"' && move(3, 1) === 'ชื่อบ้านนี้เบาลง เหลือแค่ "มีหน้ามีตา"' && move(2, 0) === 'ชื่อบ้านนี้เงียบหายไปจากปากคน' && move(2, 2) === null, JSON.stringify([move(1, 2), move(3, 1), move(2, 0), move(2, 2)]));
  const pupil = move(2, 0, { path: 'blood', blood: 9, st: { fame: 2, kin: [{ id: 9, role: 'disciple' }] } });
  const child = move(2, 0, { path: 'blood', blood: 9, st: { fame: 2, kin: [{ id: 9, role: 'child' }] } });
  check('ใบ 156 ศิษย์กับคนแปลกหน้าไม่ขึ้นบรรทัดขยับ · สายเลือดยังขึ้น', pupil === null && move(2, 0, { path: 'stranger' }) === null && child === 'ชื่อบ้านนี้เงียบหายไปจากปากคน', JSON.stringify([pupil, child]));
  const titles = new Set([...E.TITLES, ...E.FAMILY_TITLES, ...E.FAMILY_GOALS].map((t) => t.name));
  check('ใบ 156 ชื่อขั้นไม่ซ้ำฉายา', E.FAME.names.every((n) => !titles.has(n)), E.FAME.names.filter((n) => titles.has(n)).join());
  // สามบรรทัดบนจออยู่ใน src/ui/app.mjs (ผูก DOM · import ตรงไม่ได้) → ตัดโค้ดจริงมารันกับ el ปลอม
  const app = readFileSync(new URL('../src/ui/app.mjs', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  const el = (tag, cls, text) => ({ textContent: text ?? '', kids: [], append(...k) { this.kids.push(...k); } });
  const texts = (nodes) => nodes.flatMap((n) => (n ? [n.textContent, ...texts(n.kids ?? [])] : [])).filter(Boolean);
  const run = (code, env) => new Function(...Object.keys(env), code)(...Object.values(env));
  const between = (from, to) => app.slice(app.indexOf(from), app.indexOf(to, app.indexOf(from)));
  const viewSrc = app.match(/\nfunction lineageView\([\s\S]*?\n\}\n/)[0];
  const view = (fame) => texts([run(`${viewSrc}\nreturn lineageView;`, { el, shelfLineageArt: () => null, lineageList: () => null, overlapVeil: () => null, fameWord: E.fameWord, CLASSES: E.CLASSES, ResizeObserver: undefined })([], 0, 0, '', { fame })]);
  check('ใบ 156 ใต้ผังตระกูลมีคำชื่อเสียง · ขั้น 0 ไม่มีบรรทัด', view(3).includes('ชื่อเสียงตระกูล: ตระกูลที่รู้จักทั้งจังหวัด') && !view(0).some((t) => t.includes('ชื่อเสียง')), JSON.stringify([view(3), view(0)]));
  const deathSrc = between('if (card.goals?.length)', 'if (card.cohort)');
  const death = (fame) => { const sum = []; run(deathSrc, { el, sum, card: {}, st: { fame }, fameWord: E.fameWord }); return texts(sum); };
  check('ใบ 156 การ์ดตายมีคำชื่อเสียง · ขั้น 0 ไม่มีบรรทัด', death(2).join() === 'ชื่อเสียงตระกูล: ตระกูลมีบารมีในถิ่น' && !death(0).length, JSON.stringify([death(2), death(0)]));
  const handSrc = between('if (card.lineage) {', 'if (card.keep)');
  const hand = (was, now) => {
    const body = el('div');
    const af = { path: 'child', st: { fame: was, kin: [] }, heir: { fame: now, lineage: [], cls: E.CLASSES[0] } };
    run(handSrc, { el, body, af, card: { lineage: [] }, lineageView: () => null, list: () => null, standingChart: () => null, standingGens: () => [], CLASSES: E.CLASSES, fameMoveLine: E.fameMoveLine });
    return texts(body.kids);
  };
  check('ใบ 156 การ์ดส่งต่อมีบรรทัดขาขึ้นกับขาลงที่ยังเหลือขั้น', hand(1, 2).includes('คนเริ่มพูดถึงบ้านนี้ว่า "ตระกูลมีบารมีในถิ่น"') && hand(3, 1).includes('ชื่อบ้านนี้เบาลง เหลือแค่ "มีหน้ามีตา"') && !hand(2, 2).some((t) => t.includes('บ้านนี้')), JSON.stringify([hand(1, 2), hand(3, 1), hand(2, 2)]));
}

// ใบ 507: การ์ดค่าเทอมมหาวิทยาลัยกับการ์ดจบ ปวช. ไม่ถามซ้ำทับทางที่ลูกคนนั้นตกลงไปแล้ว
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const cond = (id) => content.events.find((e) => e.id === id).when.family[0];
  const house = (kids) => {
    const st = newLife(mixSeed(507, 1), content);
    st.kin = st.kin.filter((m) => m.role !== 'child');
    const ids = kids.map((p3) => { const m = E.addMember(st, 'child', { age: 19 }); m.path = { p2: 'voc', ...(p3 && { p3 }) }; return m.id; });
    return { st, ids };
  };
  const open = (id) => [undefined, 'uni', 'work', 'hvoc'].filter((p3) => familyOk(house([p3]).st, cond(id))).map((p3) => p3 ?? 'ยังไม่ตั้ง').join(' ');
  const uni = open('mid_kid_uni_01');
  check('ใบ 507 การ์ดมหาวิทยาลัยออกเฉพาะลูกที่ยังไม่ตั้งทางหรือเลือกมหาวิทยาลัย', uni === 'ยังไม่ตั้ง uni', uni);
  for (const id of ['kidpath_voc_01', 'kidpath_voc_02']) {
    const got = open(id);
    check(`ใบ 507 ${id} ออกเฉพาะลูกที่ยังไม่ตั้งทางหรือเลือก ปวส.`, got === 'ยังไม่ตั้ง hvoc', got);
  }
  const { st, ids } = house(['hvoc', undefined]);
  st.kinFocus.child = ids[0];
  E.focusChildFit(st, [cond('mid_kid_uni_01')]);
  check('ใบ 507 บ้านมีลูกสองคน การ์ดมหาวิทยาลัยเรียกคนที่ยังไม่ได้เลือก ปวส.', st.kinFocus.child === ids[1], `${st.kinFocus.child} · ต้อง ${ids[1]}`);
}

// หลักไมล์ต่อสาย (ใบ 487): จำขั้นสูงสุด · อ่านอย่างเดียว
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const open = (age = 30) => Object.assign(newLife(487, content), { age });
  const rec = (st) => (E.recordPaths(st), st.paths);
  check('ใบ 487 ชีวิตที่ยังไม่ถึงขั้นไหน ไม่มีช่อง paths', rec(open(3)) === undefined);
  const gov = Object.assign(open(), { ladder: { id: 'gov', rank: 2 } });
  rec(gov);
  gov.ladder = { id: 'private', rank: 0 };
  check('ใบ 487 เปลี่ยนสายแล้วยศเดิมยังถูกจำ', rec(gov).office === 2, JSON.stringify(gov.paths));
  const old = open(50);
  Object.assign(old, { ladder: { id: 'army', rank: 4 }, officeTop: 2, edu: 'อุดมศึกษา' });
  Object.assign(old.flags, { own_business: true, married: true, has_kids: true, home_owner: true, pali_left: true });
  const got = rec(old);
  check('ใบ 487 เซฟเก่าเติมจากยศ ตำแหน่ง วุฒิ และธง', got.office === 4 && got.politics === 3 && got.learn === 3 && got.business >= 2 && got.family >= 2 && got.wealth >= 1 && got.dharma === 2, JSON.stringify(got));
  const drawn = Object.assign(open(), { officeTop: 0 });
  E.nextCard(drawn);
  check('ใบ 487 จั่วการ์ดแล้วจดเอง', drawn.paths?.politics === 1, JSON.stringify(drawn.paths));
  const short = (flags) => {
    const st = Object.assign(open(70), { workFrom: 20, dead: true, paths: { shortcut: 2 } });
    Object.assign(st.flags, { dirty_money: true }, flags);
    return rec(st).shortcut;
  };
  check('ใบ 487 ทางลัดปลายสาย: ตายโดยไม่โดนจับเท่านั้น', short({}) === 3 && short({ caught_fraud: true }) === 2, JSON.stringify([short({}), short({ caught_fraud: true })]));
  const heir = Object.assign(open(0), { gates: ['o5', 'mo7'] });
  rec(heir);
  check('ใบ 487 ทายาทอายุ 0 ไม่ได้ขั้นจากประตูที่รุ่นก่อนเปิด', heir.paths?.dharma === undefined && heir.paths?.shortcut === undefined, JSON.stringify(heir.paths));
  const done = Object.assign(open(), { tree: { done: { o5: 20, mo7: 20 } } });
  const flagged = open();
  Object.assign(flagged.flags, { 'gate:o5': 1, 'gate:mo7': 1 });
  const own = [rec(done), rec(flagged)];
  check('ใบ 487 ปลดประตูเองในชีวิตนี้ได้ขั้นธรรม · เปิดโหนดทางลัดอย่างเดียวไม่นับ', own.every((v) => v?.dharma === 2 && v?.shortcut === undefined), JSON.stringify(own));
  const took = open();
  took.flags.dirty_money = true;
  const washed = Object.assign(open(), { flagAge: { dirty_money: 25 } });
  const dirty = [rec(took), rec(washed)];
  check('ใบ 487 ทางลัดขั้น 1: รับเงินผิดทางในชีวิตนี้ แม้ธงหลุดแล้ว', dirty.every((v) => v?.shortcut === 1), JSON.stringify(dirty));
  const demoted = Object.assign(open(), { ladder: { id: 'gov', rank: 4 } });
  rec(demoted);
  demoted.ladder.rank = 0;
  check('ใบ 487 ยศลดแล้วขั้นสูงสุดไม่ลดตาม', rec(demoted).office === 4, JSON.stringify(demoted.paths));
  const upper = (age) => rec(Object.assign(open(age), { edu: 'มัธยม', school: 'upper' })).learn;
  check('ใบ 487 อยู่ ม.ปลาย: ยังไม่จบได้ขั้น 1 ถึงอายุจบได้ขั้น 2', upper(16) === 1 && upper(18) === 2, JSON.stringify([upper(16), upper(18)]));
  const academy = ['cadet', 'police_cadet'].map((school) => rec(Object.assign(open(19), { edu: 'มัธยม', school })).learn);
  check('ใบ 487 นักเรียนนายร้อยอายุเกินจบ ม.ปลาย ได้ขั้น 2', academy.join() === '2,2', JSON.stringify(academy));
  const base = newLife(487, content);
  const heirAt = (age, kidPath) => rec(newLife(9, content, { birthYear: base.birthYear, sex: base.sex, region: { name: base.region, ses: base.ses }, cls: base.cls, province: base.province, religion: base.religion, bonus: {}, parents: structuredClone(base.parents), start: { age }, kidPath }))?.learn;
  const grown = [heirAt(19, { p2: 'general', p3: 'work' }), heirAt(30, { p2: 'general', p3: 'work' }), heirAt(30, { p2: 'work' })];
  check('ใบ 487 ทายาทผู้ใหญ่: จบ ม.ปลายได้ขั้น 2 · ออกแค่ ม.ต้นได้ 1', grown.join() === '2,2,1', JSON.stringify(grown));
  const oldSave = (id) => rec(Object.assign(open(40), { edu: 'มัธยม', school: null, log: [{ id, age: 18 }] })).learn;
  check('ใบ 488 เซฟเก่า: ด่านจบ ม.ปลายใน log ได้ขั้น 2 · จบแค่ ม.ต้นได้ 1', oldSave('school_gate_upper') === 2 && oldSave('school_gate_lower') === 1, JSON.stringify([oldSave('school_gate_upper'), oldSave('school_gate_lower')]));
  const quit = Object.assign(open(19), { edu: 'มัธยม', school: 'cadet' });
  const { leaveCadetSchool } = await import('../src/engine/life.mjs');
  leaveCadetSchool(quit);
  check('ใบ 487 ออกจากเตรียมทหารหลังอายุจบ ม.ปลาย ได้ขั้น 2', rec(quit).learn === 2, JSON.stringify(quit.paths));
  // ครบสี่รุ่นก่อนจั่ว พ่อแม่จากไประหว่างปีที่เดิน: ต้องจดก่อนจั่ว
  const four = Object.assign(open(70), { advance: true, health: 100, due: [], queue: [], kin: [{ id: 'c', role: 'child', alive: true, born: 0 }, { id: 'g', role: 'grandchild', alive: true, born: 0 }] });
  for (const [i, k] of four.kin.entries()) Object.assign(k, { born: four.birthYear + 40 + 20 * i, sex: four.sex });
  for (const p of four.parents) Object.assign(p, { alive: true, ancestor: false, age: 200, diesAt: 201, cause: 'heart' });
  E.nextCard(four);
  check('ใบ 487 จดก่อนจั่ว: สี่รุ่นที่หายไปในปีนั้นยังถูกจำ', four.paths?.family === 4 && !four.parents.some((p) => p.alive), JSON.stringify([four.paths, four.parents.map((p) => p.alive)]));
  // ตายระหว่างจั่วแบบไม่มีคิวงานศพ (วัยเด็ก) คืนการ์ดตายตรง ๆ: ต้องจดหลังจั่ว
  const last = Object.assign(open(5), { advance: true, due: [], queue: [], health: 0, workFrom: 20, paths: { shortcut: 2 } });
  E.nextCard(last);
  check('ใบ 487 จดหลังจั่ว: ตายในปีนั้นได้ขั้นปลายสาย', last.dead && last.paths.shortcut === 3, JSON.stringify([last.dead, last.paths]));
  // มั่งคั่ง 2 ต้องอยู่ระดับนั้นติดกัน 5 ปี · ขั้น 3 ติดกัน 20 ปี (ใบ 510 · 488-10)
  // ตั้งเป็นคนเกษียณไม่มีบำนาญฐาน: ฐานะมาจากเงินเก็บอย่างเดียว เลือกระดับได้ด้วยยอดเงิน
  const rich = (money, age = 40) => Object.assign(open(age), { workFrom: 20, cls: E.CLASSES[0], money, retiredAt: 21, retireBase: null });
  const moneyAt = (level) => {
    const st = rich(0);
    for (let m = 1000; m < 1e13; m *= 1.15) if (E.standingOf({ ...st, money: m }) === level) return m;
    return null;
  };
  // เผื่อเหนือขอบ: รายได้ประเทศโตทุกปี ยอดพอดีขอบจะหลุดระดับกลางคัน
  const top = moneyAt(E.CLASSES.length - 1) * 100;
  const mid = moneyAt(2);
  const years = (st, n) => {
    for (let i = 0; i < n; i++, st.age++) E.noteWealthYear(st);
    return st.paths?.wealth ?? 0;
  };
  check('ใบ 510 ตัวตั้งเทส: ยอดเงินพาถึงระดับบนสุดกับระดับขยับ 2 ขั้นได้ และเงินศูนย์ไม่ถึง', top > 0 && mid !== null && E.standingOf(rich(0)) < 2, JSON.stringify([top, mid, E.standingOf(rich(0))]));
  check('ใบ 510 อยู่ระดับบนสุด 4 ปียังไม่นับ ปีที่ 5 ถึง 19 ได้ขั้น 2', years(rich(top), 4) === 0 && years(rich(top), 5) === 2 && years(rich(top), 19) === 2);
  check('ใบ 488 ระดับบนสุดปีที่ 20 ได้ขั้น 3', years(rich(top), 20) === 3);
  const kept = rich(0);
  kept.paths = { wealth: 3 };
  check('ใบ 488 เซฟที่ได้ขั้น 3 ไปแล้วไม่ถูกถอด', years(kept, 5) === 3 && rec(kept).wealth === 3, JSON.stringify(kept.paths));
  check('ใบ 510 ขยับ 2 ขั้นแต่ไม่ถึงบนสุด 5 ปี ได้ขั้น 2', years(rich(mid), 4) === 0 && years(rich(mid), 9) === 2);
  const broke = rich(top);
  years(broke, 19);
  broke.money = 0;
  years(broke, 1);
  broke.money = top;
  check('ใบ 510 หลุดระดับหนึ่งปีต้องนับใหม่', years(broke, 19) === 2 && years(broke, 1) === 3);
  const twice = rich(top);
  for (let i = 0; i < 9; i++) E.noteWealthYear(twice);
  check('ใบ 510 เรียกซ้ำอายุเดิมนับปีเดียว', (twice.paths?.wealth ?? 0) === 0 && twice.wealthHold.two === 1, JSON.stringify(twice.wealthHold));
  const dying = rich(top);
  years(dying, 19);
  dying.dead = true;
  check('ใบ 510 ปีที่ตายนับเป็นปีที่ 20', rec(dying)?.wealth === 3, JSON.stringify(dying.paths));
  const saved = rich(top);
  saved.flags.home_owner = true;
  check('ใบ 510 เซฟเก่าไม่มีตัวนับ: เริ่มนับจากปีที่เปิดเล่นต่อ', saved.wealthHold === undefined && rec(saved).wealth === 1 && years(saved, 20) === 3, JSON.stringify(saved.paths));
  const home = (flags) => {
    const st = open(30);
    Object.assign(st.flags, flags);
    return rec(st)?.wealth ?? 0;
  };
  check('ใบ 510 บ้านมรดกไม่นับมั่งคั่งขั้น 1 · บ้านที่หาเองนับ', home({ home_owner: true, home_inherited: true }) === 0 && home({ home_owner: true }) === 1);
  let held = 0;
  for (let seed = 0; seed < 40; seed++) if ((E.playLife(seed, content, (card) => Math.max(0, (card.choices ?? []).findIndex((_, i) => !card.locked?.[i]))).state.paths?.wealth ?? 0) >= 2) held++;
  check('ใบ 510 ชีวิตเล่นจริงนับรายปีจนถึงขั้น 2 ได้', held > 0, `${held}/40`);
  const ids = new Set(E.LIFE_PATHS.map((p) => p.id));
  const first = (card) => Math.max(0, (card.choices ?? []).findIndex((_, i) => !card.locked?.[i]));
  const end = E.playLife(487, content, first).state;
  const plain = Object.entries(end.paths ?? {});
  check('ใบ 487 ชีวิตเต็ม: paths เป็น object ธรรมดา คีย์ตรงตาราง ขั้นอยู่ในช่วง', plain.length > 0 && plain.every(([k, v]) => ids.has(k) && v >= 1 && v <= E.LIFE_PATHS.find((p) => p.id === k).steps.length), JSON.stringify(end.paths));
}
// ใบ 488 ตอนจบตามสายที่ไกลสุด
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const T = new Set(E.TITLES.map((t) => t.name));
  const names = E.LIFE_PATHS.flatMap((p) => p.ends);
  check('ใบ 488 ชื่อตอนจบครบทุกขั้น ไม่ซ้ำกันและไม่ซ้ำฉายา', E.LIFE_PATHS.every((p) => p.ends.length === p.steps.length) && new Set(names).size === names.length && !names.some((n) => T.has(n)));
  const st = E.newLife(488, content);
  check('ใบ 488 ยังไม่ถึงสักสาย = ไม่มีตอนจบ', E.pathEndings(st).length === 0);
  // การเมืองได้ 3/5 ต้องแพ้มั่งคั่ง 2/3 ทั้งที่จำนวนขั้นดิบมากกว่า
  st.paths = { learn: 2, politics: 3, family: 4, wealth: 2 };
  const got = E.pathEndings(st);
  check('ใบ 488 เรียงตามสัดส่วน ตัดที่ 3', got.map((e) => e.id).join() === 'family,wealth,politics', got.map((e) => e.id).join());
  check('ใบ 488 ปลายสายได้ชื่อพิเศษ', got[0].tip && got[0].name === 'ต้นไม้ใหญ่สี่รุ่น' && !got[1].tip);
  check('ใบ 488 คนหายไม่มีศพ = ไม่มีตอนจบทุกสาย', E.pathEndings({ ...st, tripLost: true }).length === 0);
  check('ใบ 488 โลกสิ้นไม่ใช่คนหาย ยังมีตอนจบ', E.pathEndings({ ...st, worldEnded: true }).length === 3);
  const old = E.newLife(488, content);
  old.edu = 'อุดมศึกษา';
  const before = JSON.stringify(old);
  check('ใบ 488 เซฟไม่มี st.paths ยังเห็นขั้น และการอ่านไม่เขียน state', E.pathReach(old).find((p) => p.id === 'learn').got === 3 && JSON.stringify(old) === before);
}
// ใบ 43: ชนชั้นคิดสด · หนี้ขัดดอกตอนเกิด · การ์ดที่แกนส่งเอง · หน่วย wage_year
{
  const content = loadContent();
  const E = await import('../src/engine/index.mjs');
  const card = (id) => content.events.find((e) => e.id === id);
  const poor = [], other = [];
  for (let k = 0; k < 30000 && (poor.filter((x) => x.st.flags.debt_bond).length < 3 || poor.length < 800); k++) {
    const seed = mixSeed(43, k);
    const st = newLife(seed, content);
    (st.cls === 'ยากไร้' ? poor : other).push({ seed, st });
  }
  const hit = poor.filter((x) => x.st.flags.debt_bond);
  check('ใบ 43 หนี้ขัดดอกตอนเกิด: เฉพาะยากไร้ ราว 2%', hit.length / poor.length > 0.005 && hit.length / poor.length < 0.05 && other.every((x) => !x.st.flags.debt_bond), `${hit.length}/${poor.length} · นอกกลุ่ม ${other.filter((x) => x.st.flags.debt_bond).length}/${other.length}`);

  const heirOf = (pathId, pupil = false) => {
    const { state: p } = playLife(mixSeed(1, 2525), content, BOTS.สุ่ม);
    if (!p.kin.some((m) => m.role === 'child' && m.alive)) addMember(p, 'child', { born: p.birthYear + p.age - 20 });
    p.flags.has_kids = true;
    const disciple = pupil ? addMember(p, 'disciple', { born: p.birthYear + p.age - 20 }) : null;
    const af = E.startAfterlife(p);
    const P = E.PATHS.findIndex((x) => x.id === pathId);
    for (let c = E.nextAfterCard(af); !c.done; c = E.nextAfterCard(af)) {
      if (c.kind === 'path') E.chooseAfter(af, P, disciple?.id);
      else if (c.choices?.length) E.chooseAfter(af, Math.max(0, (c.locked ?? []).findIndex((x) => !x)));
    }
    return af.heir;
  };
  const child = heirOf('child'), reborn = heirOf('reborn'), pupil = heirOf('blood', true);
  const seed = hit[0].seed;
  const as = (h) => !!newLife(seed, content, { ...h, cls: 'ยากไร้' }).flags.debt_bond;
  check('ใบ 43 ทายาทในตระกูลไม่สุ่ม · เกิดใหม่บ้านสุ่มสุ่มได้', !child.freshHome && !as(child) && reborn.freshHome === true && as(reborn), `${child.freshHome}/${as(child)} ${reborn.freshHome}/${as(reborn)}`);
  check('ใบ 43 เล่นต่อเป็นศิษย์สุ่มได้ (เริ่มกลางวัย)', pupil.freshHome === true && !!pupil.start && as(pupil), `${pupil.freshHome}/${pupil.start?.age}`);

  const ladder = (st, id, rank, occupation) => Object.assign(st, { workFrom: 20, ladder: { id, rank, since: st.age, prog: 0 }, ...(occupation && { occupation }) });
  const standing = (set) => {
    const st = newLife(mixSeed(43, 1), content);
    Object.assign(st, { age: 45, workFrom: 20, ladder: null, office: null, flags: {} });
    set(st);
    return thaiStanding(st, isWorking(st));
  };
  const table = [
    ['อธิบดี', 'influential', (st) => ladder(st, 'gov', 3)],
    ['ผอ.กอง', 'common', (st) => ladder(st, 'gov', 2)],
    ['พลตรี', 'influential', (st) => ladder(st, 'army', 3)],
    ['พันเอก', 'common', (st) => ladder(st, 'army', 2)],
    ['พลตำรวจตรี', 'influential', (st) => ladder(st, 'police', 3)],
    ['CEO', 'common', (st) => ladder(st, 'private', 4)],
    ['ชาวนาขั้นบนสุด', 'influential', (st) => ladder(st, 'trade', 3, 'farmer')],
    ['ชาวนาขั้นรอง', 'common', (st) => ladder(st, 'trade', 2, 'farmer')],
    ['โรงงานขั้นบนสุด', 'common', (st) => ladder(st, 'trade', 2, 'factory')],
    ['นักล่าขั้นบนสุด', 'common', (st) => ladder(st, 'hunter', 3)],
    ['อธิบดีเกษียณ', 'common', (st) => { ladder(st, 'gov', 3); st.age = 61; }],
    ['ผู้ใหญ่บ้านชุมชนหมู่บ้าน', 'common', (st) => { st.office = { rank: 0, since: 40, next: 50 }; }],
    ['ผู้ใหญ่บ้านชุมชนตำบล', 'influential', (st) => { st.office = { rank: 0, since: 40, next: 50 }; st.comm = { lvl: 1 }; }],
    ['นายก อบต.', 'influential', (st) => { st.office = { rank: 1, since: 40, next: 50 }; }],
    ['อธิบดีติดหนี้', 'bonded', (st) => { ladder(st, 'gov', 3); st.flags.debt_bond = true; }],
  ];
  const wrong = table.map(([name, want, set]) => [name, want, standing(set)]).filter(([, want, got]) => want !== got);
  check('ใบ 43 ตารางสถานะ', !wrong.length, JSON.stringify(wrong));

  // เดินปีต่อปีแบบไม่กดการ์ด แล้วเก็บว่าใบชนชั้นใบไหนเข้าคิวปีใด
  const years = (set, n, k = 7) => {
    const st = newLife(mixSeed(43, k), content);
    Object.assign(st, { due: [], queue: [], flags: {} }, set);
    const got = [];
    for (let i = 0; i < n && !st.dead; i++) {
      st.due = [];
      st.health = 90;
      stepYear(st);
      got.push(...st.due.filter((d) => d.ev?.id.startsWith('class_th_')).map((d) => ({ id: d.ev.id, age: st.age })));
    }
    return got;
  };
  const show = (l) => l.map((x) => `${x.id.slice(9)}@${x.age}`).join(' ');
  const child7 = years({ age: 6, flags: { debt_bond: true } }, 6);
  check('ใบ 43 เด็กติดหนี้ได้สมุดของเถ้าแก่ครั้งเดียว', show(child7) === 'born_debt@7', show(child7));
  const grad = years({ age: 25, flags: { debt_bond: true }, workFrom: 22, edu: 'อาชีวะ' }, 20);
  check('ใบ 43 จบอาชีวะได้เงินก้อนแรก และโต๊ะรับเรื่องตามมาปีอื่น', grad[0]?.id === 'class_th_first_pay' && grad.filter((x) => x.id === 'class_th_desk').length === 2 && grad.length === 3 && new Set(grad.map((x) => x.age)).size === 3, show(grad));
  const school = years({ age: 25, flags: { debt_bond: true }, workFrom: 22, edu: 'มัธยม' }, 20);
  check('ใบ 43 วุฒิไม่ถึงอาชีวะไม่ได้เงินก้อนแรก', school.length === 2 && school.every((x) => x.id === 'class_th_desk'), show(school));
  const waits = Array.from({ length: 60 }, (_, k) => years({ age: 17, flags: { debt_bond: true } }, 25, 100 + k)[0]?.age);
  check('ใบ 43 โต๊ะรับเรื่องสุ่มปีหลังอายุ 18 ช้าสุดอายุ 23', waits.every((a) => a >= 18 && a <= 23) && new Set(waits).size >= 4 && waits.includes(23), [...new Set(waits)].sort((a, b) => a - b).join());
  const late = Array.from({ length: 20 }, (_, k) => years({ age: 30, flags: { debt_bond: true } }, 3, 200 + k)[0]?.age);
  check('ใบ 43 ติดหนี้ตอนโตได้โต๊ะรับเรื่องปีถัดไป', late.every((a) => a === 31), late.join());
  const twice = Array.from({ length: 60 }, (_, k) => years({ age: 17, flags: { debt_bond: true } }, 40, 300 + k));
  const gaps = twice.map((l) => (l.length === 2 ? l[1].age - l[0].age : null));
  check('ใบ 43 ยังติดหนี้ โต๊ะกลับมาครั้งเดียวใน 3-5 ปี', gaps.every((g) => g >= 3 && g <= 5) && new Set(gaps).size === 3, [...new Set(gaps)].sort().join());
  // หลุดหนี้หลังเจอครั้งแรก ต้องไม่กลับมา · เซฟกลางทางโหลดแล้วยังกลับมา
  const afterDesk = (k) => {
    const st = newLife(mixSeed(43, k), content);
    Object.assign(st, { age: 22, due: [], queue: [], flags: { debt_bond: true } });
    for (let i = 0; i < 2 && st.deskAt === undefined; i++) { st.due = []; st.health = 90; stepYear(st); }
    return st;
  };
  const more = (st) => {
    let n = 0;
    for (let i = 0; i < 10 && !st.dead; i++) { st.due = []; st.health = 90; stepYear(st); n += st.due.filter((d) => d.ev?.id === 'class_th_desk').length; }
    return n;
  };
  const freed = afterDesk(7);
  delete freed.flags.debt_bond;
  const kept = restore(snapshot({ st: afterDesk(7) }, content), content).st;
  const got = [more(freed), more(kept)];
  check('ใบ 43 หลุดหนี้แล้วโต๊ะไม่กลับ · เซฟที่โหลดใหม่ยังกลับ', got.join() === '0,1', got.join());
  const boss = years({ age: 40, office: { rank: 1, since: 40, next: 99 }, workFrom: 20 }, 5);
  check('ใบ 43 ผู้มีอิทธิพลได้ซองครั้งเดียว', show(boss) === 'rise@41', show(boss));
  const none = years({ age: 6 }, 30);
  check('ใบ 43 ตัวควบคุม: ไม่มีธงไม่มีตำแหน่ง ไม่มีใบชนชั้น', !none.length, show(none));

  const pay = newLife(mixSeed(43, 2), content);
  pay.age = 30;
  const year = pay.birthYear + pay.age;
  const wage = moneyValue(pay, { unit: 'wage_year', amount: 2 });
  const min = E.minWage(content.era, E.yearKey(pay), year) * content.era.finance.daysPerMonth * 24;
  check('ใบ 43 wage_year = ค่าแรงขั้นต่ำต่อปี', wage > 0 && Math.abs(wage - min) < 1e-6, `${wage} vs ${min}`);

  // กดตัวเลือกจริงจากการ์ด: ทางสำเร็จของผลสุ่มและปุ่มจ่ายเงินต้นล้างธง
  const press = (id, choiceId, k) => {
    const st = newLife(mixSeed(43, 200 + k), content);
    Object.assign(st, { age: id === 'class_th_teacher' ? 9 : 25, due: [], queue: [], money: 1e9, flags: { debt_bond: true } });
    st.due = [{ kind: 'eraEvent', ev: card(id), age: st.age }];
    const c = nextCard(st);
    choose(st, card(id).choices.findIndex((x) => x.id === choiceId));
    return { id: c.id, bonded: !!st.flags.debt_bond };
  };
  const district = Array.from({ length: 30 }, (_, k) => press('class_th_teacher', 'district', k));
  check('ใบ 43 ผลสุ่มสำเร็จล้างหนี้ ผลร้ายยังติด', district.every((r) => r.id === 'class_th_teacher') && district.some((r) => r.bonded) && district.some((r) => !r.bonded), district.map((r) => +r.bonded).join(''));
  const principal = press('class_th_desk', 'principal', 0);
  check('ใบ 43 จ่ายเงินต้นล้างหนี้', principal.id === 'class_th_desk' && !principal.bonded, JSON.stringify(principal));

  const { catalogHtml } = await import('../src/site/spoilers.mjs');
  const page = catalogHtml(content);
  check('ใบ 43 หน้าเฉลยอ่านหน่วย wage_year ออก', page.includes('ต้องมีเงิน 1 ปีของค่าแรงขั้นต่ำ') && page.includes('เงิน −1 ปีของค่าแรงขั้นต่ำ') && !page.includes('wage_year') && !page.includes('ค่าเงินปี undefined'));

  // บวชหรืออยู่ต่างประเทศ การ์ดที่เกิดที่บ้านต้องไม่ออก
  const away = years({ age: 25, flags: { debt_bond: true }, workFrom: 22, edu: 'อาชีวะ', outside: { kind: 'abroad' } }, 3);
  check('ใบ 43 อยู่ต่างประเทศไม่มีใบชนชั้น', !away.length && content.events.filter((e) => e.id.startsWith('class_th_')).every((e) => e.away_block?.join() === 'abroad,monk'), show(away));
}


// ขบวน 19: สายเพื่อนรุ่นไม่กินระยะห่างของสายอื่น
{
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const st = (arcs) => ({ arcs: Object.fromEntries(Object.entries(arcs).map(([k, age]) => [k, { n: 1, age }])) });
  check('ขบวน 19 การ์ดเพื่อนรุ่นไม่ดันสายอาชีพ', E.arcFrom(st({ cohort: 40 }), 'job_factory') === -Infinity && E.arcFrom(st({ job_factory: 38, cohort: 40 }), 'job_factory') === 42);
  check('ขบวน 19 สายอื่นยังเว้นระยะกันตามเดิม', E.arcFrom(st({ job_farmer: 40 }), 'job_factory') === 40 + E.ARC.gap && E.arcFrom(st({ job_factory: 40 }), 'job_factory') === 40 + E.ARC.same);
  check('ขบวน 19 สายเพื่อนรุ่นยังเว้นจากสายอื่นและจากตัวเอง', E.arcFrom(st({ job_factory: 40 }), 'cohort') === 40 + E.ARC.gap && E.arcFrom(st({ cohort: 40 }), 'cohort') === 40 + E.ARC.same);
  const booked = Object.assign(newLife(19, content), { age: 40, advance: true, health: 100, due: [], queue: [], arcs: { cohort: { n: 3, age: 40 } } });
  booked.scheduled = [{ event: 'arc_factory_02', age: 41 }];
  booked.flags.story_factory = true;
  const card = E.nextCard(booked);
  check('ขบวน 19 นัดอาชีพปีถัดจากการ์ดเพื่อนรุ่นออกตรงปี', card.id === 'arc_factory_02' && booked.age === 41, JSON.stringify([card.id, booked.age, booked.scheduled]));
}
// ใบ 12 แกน: เพื่อนรุ่นกับเพื่อนคนที่สองเป็นคนละเป้า · วงมีไม่เกินสองคน · รู้ล่วงหน้าหนึ่งปีว่าใครจะจากไป
{
  const { CHRONIC: CHRONIC12 } = await import('../src/engine/death.mjs');
  const E = await import('../src/engine/index.mjs');
  const content = loadContent();
  const life = (seed = 12) => newLife(mixSeed(seed, 1), content);
  const two = () => {
    const st = life();
    const old = E.cohortOf(st);
    const next = E.addMember(st, 'friend');
    return { st, old, next };
  };
  {
    const { st, old, next } = two();
    const before = [old.bond, next.bond];
    E.applyFamily(st, { family: [{ bond: 'peer', d: 10 }] });
    check('ใบ 12 ผลของการ์ดเพื่อนรุ่นลงเพื่อนรุ่น ไม่ลงคนที่เพิ่งได้', old.bond === before[0] + 10 && next.bond === before[1], `${old.bond} · ${next.bond}`);
    E.applyFamily(st, { family: [{ bond: 'friend', d: 5 }] });
    check('ใบ 12 ผลของการ์ดเพื่อนในวงลงคนเป้า', next.bond === before[1] + 5 && old.bond === before[0] + 10, `${old.bond} · ${next.bond}`);
    check('ใบ 12 วงมีสองคนแล้วรับเพิ่มไม่ได้', E.addMember(st, 'friend') === null && E.familyOk(st, { role: 'friend', count: [2, 2] }), '');
    old.alive = false;
    check('ใบ 12 เพื่อนรุ่นตายแล้ว การ์ดเพื่อนรุ่นไม่ผ่านแม้ยังมีอีกคน และคนตายไม่กินที่', !E.familyOk(st, { role: 'peer', alive: true }) && E.familyOk(st, { role: 'friend', alive: true }) && E.addMember(st, 'friend') !== null, '');
  }
  {
    const { st, old, next } = two();
    old.feud = 'enemy';
    check('ใบ 12 อริไม่นับเป็นเพื่อนในวง', E.familyOk(st, { role: 'friend', count: [1, 1] }) && E.focusOf(st, 'friend')?.id === next.id, '');
    E.applyFamily(st, { family: [{ leave: 'friend' }] });
    check('ใบ 12 ออกจากวงเฉพาะคนเป้า แล้วนับเป็นไม่มีเพื่อน', next.left === true && !old.left && E.familyOk(st, { role: 'friend', count: [0, 0] }), '');
  }
  {
    // คนในบ้านต้องได้เลขสุ่มชุดเดิม ไม่ว่าจะมีเพื่อนคนที่สองหรือไม่
    const a = life(34), b = life(34);
    E.addMember(b, 'friend');
    const draw = (st) => [st.kinRng.next(), st.kinCauseRng.next(), st.rng.next()].join();
    check('ใบ 12 เพื่อนคนที่สองไม่ขยับเลขสุ่มของใคร', draw(a) === draw(b), '');
  }
  {
    const { st, old, next } = two();
    E.applyFamily(st, { family: [{ cut: 'friend' }] });
    check('ใบ 12 ตัดขาดคนที่สอง = ออกจากวง ไม่เป็นอริ', next.left === true && next.feud === undefined && !old.left, `${next.left} · ${next.feud}`);
    st.kinFocus.friend = old.id;
    E.applyFamily(st, { family: [{ cut: 'friend' }] });
    check('ใบ 12 ตัดขาดเพื่อนรุ่น = เป็นคู่อริ ยังไม่หายไปไหน', old.feud === 'enemy' && !old.left, `${old.feud} · ${old.left}`);
  }
  {
    const st = life(77);
    const ex = E.addMember(st, 'courter');
    st.kinFocus.courter = ex.id;
    const gate = { role: 'courter', alive: true, softNo: true };
    E.applyFamily(st, { family: [{ drop: 'courter', soft: true }] });
    const other = E.addMember(st, 'courter');
    st.kinFocus.courter = other.id;
    E.applyFamily(st, { family: [{ drop: 'courter' }] });
    const met = E.familyOk(st, gate);
    ex.alive = false;
    const gone = !E.familyOk(st, gate);
    ex.alive = true;
    check('ใบ 12 ใบหลังปฏิเสธออกเฉพาะตอนคนนั้นยังอยู่', met && gone, `${met} · ${gone}`);
    E.applyFamily(st, { family: [{ add: 'friend', from: 'courter' }] });
    const got = st.kin.find((m) => m.own && !m.cohort && m.role === 'peer');
    const word = E.letterToText(got);
    const panel = E.familyOf(st).find((m) => m.id === got.id);
    got.alive = false;
    check('ใบ 12 เพื่อนที่ตายไม่เข้ารายชื่อคนตายของตระกูล', !E.deadKinOf(st).some((x) => x.name === got.name), '');
    got.alive = true;
    check('ใบ 12 คนที่สองไม่ถูกเรียกว่าเพื่อนรุ่น', word === `เพื่อน ${got.name}` && !panel.cohort && E.letterToText(E.cohortOf(st)).startsWith('เพื่อนรุ่นเดียวกัน'), word);
    check('ใบ 12 คนที่รับคำปฏิเสธได้ = คนเดิม ชื่อเดิม', got?.name === ex.name && got?.sex === ex.sex && got?.born === ex.born, `${got?.name} · ${ex.name}`);
  }
  {
    const { st, next } = two();
    const opposite = next.sex !== st.sex;
    check('ใบ 12 second เลือกคนที่ไม่ใช่เพื่อนรุ่น · opposite เทียบเพศกับเรา', E.familyOk(st, { role: 'friend', second: true, count: [1, 1] }) && E.familyOk(st, { role: 'friend', second: true, opposite }) && !E.familyOk(st, { role: 'friend', second: true, opposite: !opposite }), '');
  }
  {
    const teach = content.events.find((e) => e.id === 'friend_bye_entrust').choices[0];
    const st = life(88);
    st.age = 50;
    for (let i = 0; i < 2; i++) E.addMember(st, 'disciple');
    const open2 = !E.familyOk(st, teach.hide_if.family[0]);
    E.addMember(st, 'disciple');
    check('ใบ 19 ศิษย์ครบ 3 ปุ่มรับสอนถูกซ่อน (1379)', open2 && E.familyOk(st, teach.hide_if.family[0]), '');
  }
  {
    const { st, old } = two();
    old.tie = 'rival';
    old.alive = false;
    old.diedAge = 30;
    const heir = E.replaceLostRival(st);
    check('ใบ 12 คู่แข่งคนใหม่แทนคนที่ตาย วงยังไม่เกินสอง', !!heir && E.familyOk(st, { role: 'friend', alive: true, count: [2, 2] }) && E.addMember(st, 'friend') === null, '');
  }
  {
    // ตัวทำนายต้องตรงกับการทอยจริงของปีถัดไปทุกคน: บอกลาเฉพาะคนที่จะตายด้วยโรคเรื้อรัง และการถามไม่ทิ้งร่องรอยบนตัวเพื่อน
    let wrong = 0, sick = 0, sudden = 0, alive = 0, marked = 0;
    // เดินทีละปี: นัดโรคเรื้อรังเกิดล่วงหน้าหลายปี กระโดดอายุแล้วจะไม่มีใครป่วย
    for (let seed = 0; seed < 300; seed++) {
      const st = life(1000 + seed);
      E.addMember(st, 'friend');
      const friends = st.kin.filter((m) => m.role === 'peer');
      for (st.age = 20; st.age < 95 && friends.some((m) => m.alive); ) {
        const living = friends.filter((m) => m.alive);
        const said = living.map((m) => { const before = JSON.stringify(m); const yes = E.diesNextYear(st, m); if (JSON.stringify(m) !== before) marked++; return yes; });
        st.age += 1;
        E.ageKin(st, st.birthYear + st.age);
        living.forEach((m, i) => {
          const chronic = !m.alive && CHRONIC12.includes(m.cause);
          if (said[i] !== chronic) wrong++;
          if (m.alive) alive++; else if (chronic) sick++; else sudden++;
        });
      }
    }
    check('ใบ 12 รู้ล่วงหน้าหนึ่งปีเฉพาะโรคเรื้อรัง', wrong === 0 && sick > 0 && sudden > 0 && alive > 0, `ผิด ${wrong} · เรื้อรัง ${sick} · กะทันหัน ${sudden} · รอด ${alive}`);
    check('ใบ 12 ทอยล่วงหน้าไม่แตะตัวเพื่อน', marked === 0, `${marked}`);
  }
}

// ใบ 168: อธิษฐานก่อนตาย · กดผ่านใบจริง ติดไปเฉพาะทางที่สุ่มบ้านใหม่ เอียงสัดส่วนเล็กน้อย
{
  const content = loadContent();
  const E = await import('../src/engine/index.mjs');
  const { PRAY_WISHES, prayOf, prayYear } = await import('../src/engine/pray.mjs');
  const { pickBirthYear } = await import('../src/engine/era.mjs');
  const card = (id) => content.events.find((e) => e.id === id);
  const choices = content.events.filter((e) => /^funeral_(wishes|pray)/.test(e.id)).flatMap((e) => e.choices);
  check('ใบ 168 opens ชี้การ์ดจริง และคำขอบนการ์ดครบตามตาราง', choices.every((c) => !c.opens || card(c.opens)) && choices.filter((c) => c.prays).map((c) => c.prays).sort().join() === Object.keys(PRAY_WISHES).sort().join());
  check('ใบ 168 บัญชีกลาง ×1.2 แกว่ง ×1.1–1.3 ตามบุญ', [-1, 0, 1].map((l) => prayOf('occ_farm', l).x.toFixed(1)).join() === '1.1,1.2,1.3');

  const run = (pathId, picks) => {
    const { state: st } = playLife(mixSeed(168, 1), content, BOTS.สุ่ม);
    const kid = addMember(st, 'child', { born: st.birthYear + st.age - 20 });
    Object.assign(st, { due: [], queue: [], pending: card('funeral_wishes_01') });
    delete st.flags.wish_pray;
    delete st.wishBirth;
    const seen = [];
    for (const id of picks) {
      let c = st.pending ?? nextCard(st);
      while (c && !c.choices?.length) c = nextCard(st);
      seen.push(c.id);
      choose(st, card(c.id).choices.findIndex((x) => x.id === id));
    }
    const af = E.startAfterlife(st);
    const P = E.PATHS.findIndex((x) => x.id === pathId);
    for (let c = E.nextAfterCard(af); !c.done; c = E.nextAfterCard(af)) {
      if (c.kind === 'path') E.chooseAfter(af, P, kid.id);
      else if (c.choices?.length) E.chooseAfter(af, Math.max(0, (c.locked ?? []).findIndex((x) => !x)));
    }
    return { st, heir: af.heir, seen };
  };
  const flow = ['pray', 'era', 'fields'];
  const reborn = run('reborn', flow), child = run('child', flow), none = run('reborn', ['pray', 'none']);
  check('ใบ 168 กดจากคำสั่งเสียสามใบ ได้คำขอเดียว', reborn.seen.join() === 'funeral_wishes_01,funeral_pray_01,funeral_pray_era_01' && reborn.st.wishBirth.ask === 'era_fields' && !!reborn.st.flags.wish_pray, reborn.seen.join());
  check('ใบ 168 ติดไปทางเกิดใหม่ ทางลูกหลานหายเงียบ ไม่ขอก็ไม่มี', reborn.heir.wishBirth?.ask === 'era_fields' && !('wishBirth' in child.heir) && !('wishBirth' in none.heir) && !!none.st.flags.wish_pray);

  // ไปต่างโลกก่อน คำขอติดไปจนกลับมาเกิดเป็นคน (decisions 1569)
  const P = (id) => E.PATHS.findIndex((x) => x.id === id);
  const trip = E.playAfterlife(run('reborn', flow).st, (c, rng, af) => (c.kind === 'path' ? P(af.isekaiLives.length ? 'reborn' : 'isekai') : Math.max(0, (c.locked ?? []).findIndex((x) => !x))));
  check('ใบ 168 ผ่านชาติต่างโลกแล้วเกิดใหม่ คำขอยังอยู่', trip.isekaiLives.length > 0 && trip.heir?.wishBirth?.ask === 'era_fields', `${trip.isekaiLives.length} · ${trip.path} · ${trip.heir?.wishBirth?.ask}`);
  // หลังวันโลกสิ้นบ้านสุ่มใหม่เหมือนเกิดใหม่ คำขอจึงยังมีผล (decisions 1578)
  const ended = run('reborn', flow).st;
  ended.worldEnded = true;
  const after = E.playAfterlife(ended, (c) => (c.kind === 'path' ? 0 : Math.max(0, (c.locked ?? []).findIndex((x) => !x))));
  check('ใบ 168 หลังวันโลกสิ้น คำขอยังมีผล', after.heir.wishBirth?.ask === 'era_fields' && after.heir.tier === null, `${after.path} · ${after.heir.wishBirth?.ask} · ${after.heir.tier}`);
  const N = 4000;
  const share = (list) => list.filter(Boolean).length / list.length;
  const expect = (p, x) => (x * p) / (1 + (x - 1) * p);
  const wishYear = prayOf('era_fields', 0);
  const years = Array.from({ length: N }, (_, i) => { const y = pickBirthYear(makeRng(mixSeed(9, i)), content.era); return [y, prayYear(content.era, wishYear, i + 1, y)]; });
  const inF = (y) => y <= 2519;
  const p0 = share(years.map(([a]) => inF(a))), p1 = share(years.map(([, b]) => inF(b)));
  check('ใบ 168 ยุคที่ขอออกบ่อยขึ้นตามน้ำหนัก ไม่การันตี และไม่ดันคนที่ได้อยู่แล้วออก', Math.abs(p1 - expect(p0, 1.2)) < 0.02 && p1 > p0 && p1 < 0.6 && years.every(([a, b]) => (inF(a) ? a === b : a === b || inF(b))), `${p0.toFixed(3)} → ${p1.toFixed(3)}`);

  const heir = { ...reborn.heir, occupation: null, parents: null, legacy: null, start: undefined, wishBirth: undefined };
  const lives = (wishBirth) => Array.from({ length: 1500 }, (_, i) => newLife(mixSeed(11, i), content, { ...heir, ...(wishBirth && { wishBirth }) }));
  const face = (s) => [s.familyOcc, s.parents[0].age, s.parents[1].age - s.parents[0].age, s.province, s.religion, s.name].join();
  const plain = lives(null);
  for (const [ask, hit] of [['occ_farm', (s) => s.familyOcc === 'farmer'], ['par_young', (s) => s.parents[0].age <= 24]]) {
    const got = lives(prayOf(ask, 1));
    const a = share(plain.map(hit)), b = share(got.map(hit));
    check(`ใบ 168 ${ask}: สัดส่วนสูงขึ้นเล็กน้อย ชีวิตที่ไม่ถูกย้ายเหมือนเดิม`, b > a && b - a < 0.1 && got.every((s, i) => hit(s) || face(s) === face(plain[i])), `${a.toFixed(3)} → ${b.toFixed(3)}`);
  }
  check('ใบ 168 ตัวควบคุม: ตัวคูณ 1 = ชีวิตเดิมทุกคน', lives({ ask: 'par_young', x: 1 }).every((s, i) => face(s) === face(plain[i])));
}

// ใบ 46: ลูกรับหนี้ขัดดอกต่อ ไม่เจอการ์ดเจ้าหนี้ · ทายาทที่เริ่มตอนโตได้การ์ดชื่อในสมุด
{
  const content = loadContent();
  const E = await import('../src/engine/index.mjs');
  const card = (id) => content.events.find((e) => e.id === id);
  const collectors = ['kid_collector_door_01', 'blood_collector_01', 'blood_collector_again_01'];
  const nextGen = (pathId, flags, { role = 'child', age = 20, seed = 2525 } = {}) => {
    const { state: p } = playLife(mixSeed(1, seed), content, BOTS.สุ่ม);
    const kin = addMember(p, role, { born: p.birthYear + p.age - age });
    p.flags.has_kids = true;
    delete p.flags.debt_bond;
    delete p.flags.loan_shark;
    Object.assign(p.flags, flags);
    const af = E.startAfterlife(p);
    const P = E.PATHS.findIndex((x) => x.id === pathId);
    for (let c = E.nextAfterCard(af); !c.done; c = E.nextAfterCard(af)) {
      if (c.kind === 'path') E.chooseAfter(af, P, kin.id);
      else if (c.choices?.length) E.chooseAfter(af, Math.max(0, (c.locked ?? []).findIndex((x) => !x)));
    }
    return { heir: af.heir, st: nextLife(af) };
  };
  const both = { debt_bond: true, loan_shark: true };
  // ทาง "กลับมาเกิด" สุ่มชั้น ลูก/หลาน/เหลน — หาชีวิตที่ได้ชั้นลูก
  let seed = 2525;
  while (seed < 2560 && nextGen('child', both, { seed }).heir.tier !== 1) seed++;
  const kid = nextGen('child', both, { seed }), blood = nextGen('blood', both), freed = nextGen('child', { loan_shark: true }, { seed }), grand = nextGen('blood', both, { role: 'grandchild', age: 17 });
  const bonded = (r) => !!r.st.flags.debt_bond;
  check('ใบ 46 ลูกและสายเลือดรับหนี้ต่อ · หลานไม่รับ · พ่อแม่หลุดแล้วลูกไม่ติด', bonded(kid) && bonded(blood) && !bonded(grand) && !bonded(freed), [kid, blood, grand, freed].map(bonded).join());
  // ถามแต่เงื่อนไขธงบ้าน: ตัดอายุกับ blood_heir ออกจากคำถาม
  const opens = (r, id) => whenOk(r.st, { parent_flags: card(id).when.parent_flags });
  check('ใบ 46 ลูกที่ตกทอดไม่เจอการ์ดเจ้าหนี้สามใบ · ลูกของคนหนี้ค้างเฉย ๆ ยังเจอ', collectors.every((id) => !opens(kid, id) && !opens(blood, id) && opens(freed, id)), collectors.map((id) => [kid, blood, freed].map((r) => +opens(r, id)).join('')).join(' '));

  const walk = (st, n) => {
    const got = [];
    for (let i = 0; i < n && !st.dead; i++) {
      st.due = [];
      st.health = 90;
      stepYear(st);
      got.push(...st.due.filter((d) => /^class_th_(born_debt|heir_book)$/.test(d.ev?.id ?? '')).map((d) => `${d.ev.id.slice(9)}@${st.age}`));
    }
    return got.join(' ');
  };
  const adult = walk(blood.st, 5);
  check('ใบ 46 สายเลือดที่เริ่มตอนโตได้ชื่อในสมุดครั้งเดียว', adult === 'heir_book@21', adult);
  const child = walk(kid.st, 25);
  check('ใบ 46 ลูกที่เกิดใหม่ได้สมุดของเถ้าแก่ ไม่ได้ชื่อในสมุด', child === 'born_debt@7', child);
  const teen = walk(nextGen('blood', both, { age: 16 }).st, 6);
  check('ใบ 46 สายเลือดเริ่มก่อน 18 ได้ชื่อในสมุดตอนอายุ 18', teen === 'heir_book@18', teen);
  const again = nextGen('blood', kid.st.flags.debt_bond ? both : {});
  check('ใบ 46 ส่งต่อเป็นทอด', bonded(again), String(again.st.flags.debt_bond));

  // ทายาทที่รับหนี้ใช้โต๊ะรับเรื่องได้เท่าคนรุ่นแรก: เจอแล้วกลับมาอีกครั้งเดียว
  const desks = (st) => {
    const got = [];
    for (let i = 0; i < 40 && !st.dead; i++) {
      st.due = [];
      st.health = 90;
      stepYear(st);
      got.push(...st.due.filter((d) => d.ev?.id === 'class_th_desk').map(() => st.age));
    }
    return got;
  };
  const heirs = [nextGen('blood', both), nextGen('child', both, { seed })].map((r) => desks(r.st));
  check('ใบ 46 ทายาทรับหนี้เจอโต๊ะรับเรื่อง กลับมาครั้งเดียว ไม่มีครั้งที่สาม', heirs.every((l) => l.length === 2 && l[1] - l[0] >= 3 && l[1] - l[0] <= 5), JSON.stringify(heirs));
}

// world-drift 224: เหตุการเมืองแต่งสองพรรค · ผู้ถือตำแหน่งกับคนในพรรคนั้นไม่เจอ · ค่าผลเล็กตามที่เคาะ
{
  const content = loadContent();
  const cards = content.events.filter((e) => e.id.startsWith('drift_party_'));
  check('wd224 หกใบ ยืมปีการเมือง 2551 สี่ปุ่มมีผลหลังเลือก', cards.length === 6 && cards.every((e) => e.proto_year === 2551 && e.choices.length === 4 && e.choices.every((c) => c.result)), `${cards.length}`);
  const fx = cards.flatMap((e) => e.choices.map((c) => c.effects));
  check('wd224 ค่าผลเล็ก ±1 ไม่มีเงิน ไม่แตะสุขภาพนอกที่เคาะ', fx.every((x) => !x.money && Object.values(x).every((v) => Math.abs(v) === 1)) && cards.find((e) => e.id === 'drift_party_promise_01').choices.find((c) => c.id === 'boots').effects.happiness === 1 && !fx.some((x) => x.health));
  const st = playLife(mixSeed(224, 1), content, BOTS.สุ่ม).state;
  const kid = { ...st, age: 45, office: null, party: null };
  const open = (e, patch) => whenOk({ ...kid, ...patch }, { ...e.when, family: undefined });
  const byId = (s) => cards.find((e) => e.id === `drift_party_${s}_01`);
  const inParty = (id) => ({ party: { id } });
  check('wd224 ชาวบ้านเปิดได้ · ถือตำแหน่งไม่เจอสักใบ', ['trucks', 'seed', 'stage', 'sticker', 'dinner'].every((s) => open(byId(s), {})) && open(byId('promise'), { age: 65 }) && cards.every((e) => !open(e, { age: e.when.age[0], office: { rank: 1 } })));
  check('wd224 คนในพรรคไม่เจอใบของพรรคตัวเอง', !open(byId('seed'), inParty('chaonakaona')) && open(byId('seed'), inParty('khonbanrao')) && !open(byId('stage'), inParty('khonbanrao')) && open(byId('stage'), inParty('chaonakaona'))
    && ['trucks', 'sticker', 'dinner'].every((s) => !open(byId(s), inParty('chaonakaona')) && !open(byId(s), inParty('khonbanrao'))));
  check('wd224 วงข้าวต้องมีพ่อที่ยังอยู่', JSON.stringify(byId('dinner').when.family) === JSON.stringify([{ role: 'parent', sex: 'ชาย', alive: true }]));
}

if (fails.length) {
  for (const f of fails) console.log(`  ✗ ${f}`);
  console.log(`ไม่ผ่าน ${fails.length} ข้อ`);
  process.exitCode = 1;
} else console.log(`ผ่านทั้งหมด ${rows.length} ข้อ`);
