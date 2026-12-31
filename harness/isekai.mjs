// harness ต่างโลก (B68a): เรียก isekai.mjs ตรง ไม่ผ่านปรโลก · บอท 6 บุคลิกชุดเดียวกับ bots.mjs
// ด่าน: seed เดิมผลเดิม (รวดเดียว + เซฟ/โหลดกลางทาง) · จบได้ทุกชีวิตภายในเพดานการ์ด · ตอนจบ/บทบาท/สกิล/เหตุการณ์มีบอทถึง
// · ค่าอยู่ในช่วง · การ์ดไม่เผยบุญบาป · ทางเลือกหลังจบ (กลับโลกเดิม/อยู่ต่อ) กับเพดานชาติติดกันผ่านปรโลกจริง
// ใบต่างโลกถัดไปเติมด่านลงไฟล์นี้ (SPEC หัว Testing)
import { startIsekai, nextIsekaiCard, chooseIsekai, isekaiFocusCard, isekaiFocusPick, ISEKAI, ISEKAI_ROLES, ISEKAI_SKILLS, ISEKAI_EVENTS, ISEKAI_STAT, ISEKAI_STAGES, ENTRY, roleInfo, ISEKAI_KNOW, ISEKAI_KNOW_T, ISEKAI_LORE, ISEKAI_FAME, ISEKAI_POTION, ISEKAI_TIME, ISEKAI_LINK, LINK, tripCarry, tripSettle, isekaiLineage, tripLineage, isekaiWorldLore, isekaiWorldLegends, isekaiChance, ENTRY_EVENTS, TRIP, TRIP_QUEST, tripRoll, GONE_SEARCH, carryAmount, CARRY_WORDS, playLife, startAfterlife, nextAfterCard, chooseAfter, openChoices, makeRng, mixSeed, WARN, ISEKAI_FOCUS } from '../src/engine/index.mjs';
import { CONT_LIFE, CONT_REGIONS, CONT_RACES, CONT_END, CONT_MOVE, contNeighbors } from '../src/engine/index.mjs';
import { loadContent } from '../src/node/load.mjs';
import { BOTS, isekaiBot } from './bots.mjs';
import { GODDESS_VOWS } from '../src/engine/index.mjs';
import { contDeckWrong } from './continent.mjs';

// ล็อก DLC (NL_DLC=locked): ด่านนี้พาผู้เล่นเข้าต่างโลก/ซ้อนทับโดยตั้งใจ ล็อกแล้วทำไม่ได้ — รายงานแทนด้วยด่าน dlc (ชีวิตเข้าต่างโลก = 0 · ค่าซ้อนทับ = 0)
if (process.env.NL_DLC === 'locked') {
  process.argv.splice(2);
  await import('./dlc.mjs');
}
const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? Number(args[i + 1]) : def;
};
const n = opt('n', 2000);
const seed = opt('seed', 1);
const lives = opt('lives', 40);
// ชาติต่างโลกเวลาเดินเอง (B68b): ใบตาละปีถึงวัยชรา + ตาละ 5 ปีหลังชรา + เหตุการณ์ × (การ์ด + ผล) + ทุ่มเทต่อช่วงวัย ≈ 100 ใบ
// เอลฟ์แก่ช้าแต่ตาละ 3 ปี จำนวนตาเท่ามนุษย์ — เพดานเผื่อเท่าตัว
const CARD_CAP = 240;

// กติกาเดียวกับ harness/merit.mjs: key ของบัญชีห้ามออกไปกับการ์ด · เพิ่มฝั่งข้อความ = คำบุญ/บาปติดตัวเลข
// สุข/รู้ของต่างโลก (joy · wit · inner) เป็นค่าซ่อน (เจ้าของเคาะ) — ห้ามออกไปกับการ์ดเหมือนบัญชี
// ความรู้โลกเดิม (B68h · know · knowLast) เป็นค่าซ่อนเหมือนกัน
const LEAK = /ledger|merit|sin|karma|byCat|broken|omenTone|omenAge|^joy$|^wit$|^inner$|^know$|^knowLast$/i;
const LEAK_TEXT = /(บุญ|บาป)\s*[+\-−]?\s*\d/;
function* keys(v) {
  if (Array.isArray(v)) for (const x of v) yield* keys(x);
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { yield k; yield* keys(x); }
}
function* strings(v) {
  if (typeof v === 'string') yield v;
  else if (Array.isArray(v)) for (const x of v) yield* strings(x);
  else if (v && typeof v === 'object') for (const x of Object.values(v)) yield* strings(x);
}
const leakOf = (card) => [...keys(card)].filter((k) => LEAK.test(k)).length + [...strings(card)].filter((s) => LEAK_TEXT.test(s)).length;

// ช่วงของค่าบนหน้าต่างสถานะ: HP/เป้าหมาย 0–100 · ค่าอื่นไม่ติดลบ
const RANGE = { hp: [0, 100], goal: [0, 100] };
const rangeOf = (s) => {
  if (!s) return 0;
  let bad = 0;
  for (const k of ['hp', 'goal', 'gold', 'fame', ...Object.keys(ISEKAI_STAT)]) {
    const [lo, hi] = RANGE[k] ?? [0, Infinity];
    if (!Number.isFinite(s[k]) || s[k] < lo || s[k] > hi) bad++;
  }
  return bad;
};

// ตั้งต้นของชาติที่ i — กระจายกรรม −1..1 · รอบติดกัน · ความทรงจำ · เทพธิดาอารมณ์ดี ให้ครอบทุกทางเข้าของ startIsekai
// ตำนานชาติก่อน (B68i): บางชาติเกิดในโลกที่จำวีรบุรุษ บางชาติจำคนร้ายมากกว่า ให้เหตุการณ์ตำนานมีบอทถึง
const MEM = Object.keys(ISEKAI_STAT);
const WORLDS = [...new Set(Object.keys(ISEKAI_ROLES).map((r) => roleInfo(r).world ?? r)), CONT_LIFE.world];
const HERO = { name: 'ท่านสมปอง', ending: 'ผู้กล้าผู้กอบกู้โลก', dark: false };
const DARK = { name: 'จอมเวทวิเชียร', ending: 'ตายอีกครั้งในต่างโลก', dark: true };
const legendsOf = (ls) => Object.fromEntries(WORLDS.map((w) => [w, ls]));
const LEG_HERO = legendsOf([HERO]);
const LEG_DARK = legendsOf([HERO, DARK, DARK]);
const setup = (i) => ({
  seed: mixSeed(seed, i),
  karma: ((i % 21) - 10) / 10,
  past: 'สมชาย',
  run: i % (ISEKAI.stay + 1),
  memory: i % 4 === 0 ? null : MEM[i % MEM.length],
  blessed: i % 5 === 0,
  // 06b: ชาติคู่เริ่มด้วยแฟ้มบทบาทเดิม (เส้นทดสอบ) ให้การ์ด 4 โลกยังมีบอทถึงจนกว่า 06c ลบ · ชาติคี่เกิดในทวีปแบบผู้เล่นใหม่
  legacy: i % 2 === 0,
  ...(i % 7 === 3 && { legends: LEG_HERO }),
  ...(i % 7 === 5 && { legends: LEG_DARK }),
});

// เล่นหนึ่งชาติ: picks ที่ส่งมา = เล่นซ้ำตามนั้น (โหลดเซฟ) · หมด picks แล้วให้บอทเลือกต่อ
function play(cfg, bot, botRng, picks = []) {
  const isk = startIsekai(cfg);
  const trace = [], cards = [], used = [], turns = [];
  for (let guard = 0; guard < CARD_CAP; guard++) {
    const was = { age: isk.age, hp: isk.st?.hp, lifeAdd: isk.lifeAdd ?? 0, held: !!isk.held };
    const card = nextIsekaiCard(isk);
    if (isk.age !== was.age) turns.push({ ...was, to: isk.age, hpTo: isk.st?.hp, heldTo: !!isk.held, rbdTo: !!isk.rbdUsed });
    cards.push(card);
    trace.push(JSON.stringify(card));
    if (card.step === 'end') return { isk, trace, cards, picks: used, turns, ended: true };
    // ตาแรกของช่วงวัย (ui-redo 83): บอทเลือกโฟกัสจากใบรูปเดิมที่ผู้เล่นไม่เห็น · ลำดับ pick เดียวกับตัวเลือกการ์ด เซฟเล่นซ้ำจึงตรง
    if (card.entered) {
      const fc = isekaiFocusCard(isk);
      const f = used.length < picks.length ? picks[used.length] : bot(fc, botRng, {});
      used.push(f);
      card.focusPick = fc.choices[f];
      isekaiFocusPick(isk, f);
    }
    if (!card.choices.length) continue;
    const k = used.length < picks.length ? picks[used.length] : bot(card, botRng, {});
    used.push(k);
    card.pick = k;
    chooseIsekai(isk, k);
  }
  return { isk, trace, cards, picks: used, turns, ended: false };
}

const fail = [];
const rows = [];
const check = (label, bad, detail = '') => {
  rows.push(`${label}: ${bad ? `ตก ${bad}` : 'ผ่าน'}${detail ? ` · ${detail}` : ''}`);
  if (bad) fail.push(label);
};

const seen = { end: new Set(), role: new Set(), skill: new Set(), event: new Set(), choice: new Set(), shortcut: new Set() };
let mismatch = 0, resumeBad = 0, stuck = 0, leaks = 0, rangeBad = 0, cardsSeen = 0;
// โหลดเนื้อหาก่อนอ่านกอง: การ์ดทวีปจาก content/isekai ต่อเข้า ISEKAI_EVENTS ตอนโหลด (06c-2)
const content = loadContent();
const EVENT = Object.fromEntries(ISEKAI_EVENTS.map((e) => [e.id, e]));
const ADULT_NAMES = ISEKAI_STAGES.filter((s) => ['adult', 'middle', 'old'].includes(s.id)).map((s) => s.name);
const SHORTCUT = Object.fromEntries(Object.entries(ISEKAI_KNOW).map(([k, v]) => [v.focus.name, k]));
let knowAdultBad = 0, loreSys = 0, loreBad = 0, loreGot = 0;
// ตำนาน (B68i): เหตุการณ์ตำนานมาเฉพาะโลกที่จำแบบนั้น เรียกชื่อถูก ไม่เหลือ {legend} · การ์ดจบมีช่องตำนานตรงเกณฑ์
let legendEvBad = 0, legendTextBad = 0, legendEndBad = 0, legendGot = 0, legendDark = 0;
let potionBad = 0, potionOver = 0, courtBad = 0, courtOver = 0, courtVisit = 0;
const potionFrom = [], potionAdd = {};
// เวลาเดินเอง (B68b): ใบตาไม่มีตัวเลือก แต่บอกสิ่งที่ทุ่มเทได้ · การ์ดบทบาทมีคนธรรมดาเสมอ · สิ้นอายุเฉพาะหลังวัยชรา
let tickBad = 0, roleBad = 0, oldBad = 0, capTurns = 0, capJump = 0, oldJump = 0, holds = 0, holdLong = 0;
// ชาติทวีป (06b): ไม่มีบทบาท · มีแคว้น/เผ่า/ชาติ · แฟ้มเกิดครบจำนวน · ไม่มีใบทุ่มเทของบทบาท · อายุบนการ์ดเป็นเลขเต็ม
let contBad = 0, contLives = 0, ageFrac = 0;
const contSeen = { region: new Set(), race: new Set(), movedIn: new Set() };
// ย้ายแคว้น (06c-1): ทางเดินตามถนน · ชาติเก่าไม่มีใบทางแยก
let moveBad = 0, moveCards = 0;
const moveCount = [];
// ทางกลับบ้าน (B154): ชาติที่เกิดในต่างโลกไม่เห็นเควส/อีเวนต์ทริป
let tripEvBad = 0;
// กองทวีป (06c-2): การ์ดแคว้น/ข้อพิพาท/ขั้วมาเฉพาะชาติที่เข้าเงื่อนไข ณ แคว้นที่อยู่ตอนนั้น · ไม่เหลือตัวแทนดิบ · นับเหตุการณ์ต่อชาติทวีป
let deckBad = 0, deckRaw = 0;
const deckSeen = { regions: 0, dispute: 0, power: 0 }, contEvents = [];
const REGION_BY_NAME = Object.fromEntries(Object.entries(CONT_REGIONS).map(([id, r]) => [`${CONT_LIFE.name} · ${r.name}`, id]));
const DECK_RAW = /\{(land|major|falling|rising|dispute)\}/;
let warnBad = 0, warnSeen = 0, warnFocus = 0, warnFocusBad = 0;
const lens = [], clicks = [], humanAges = [], raceAges = {};
const commonerName = roleInfo('commoner').name;
Object.values(BOTS).forEach((bot, b) => {
  for (let i = 0; i < n; i++) {
    const cfg = setup(i);
    const rngSeed = mixSeed(seed ^ 0x15e4, b * n + i);
    const a = play(cfg, bot, makeRng(rngSeed));
    if (!a.ended) { stuck++; continue; }
    const again = play(cfg, bot, makeRng(rngSeed));
    if (again.trace.join('\n') !== a.trace.join('\n')) mismatch++;
    // เซฟของหน้าเว็บ = ตั้งต้น + ลำดับปุ่มที่กด → ผ่าน JSON แล้วเล่นซ้ำกลางทาง ต้องได้การ์ดเดิมทุกใบ
    const cut = a.picks.length >> 1;
    const saved = JSON.parse(JSON.stringify({ cfg, picks: a.picks.slice(0, cut) }));
    const resumed = play(saved.cfg, () => { throw new Error('เซฟสั้นกว่าที่เล่น'); }, null, [...saved.picks, ...a.picks.slice(cut)]);
    if (resumed.trace.join('\n') !== a.trace.join('\n')) resumeBad++;

    lens.push(a.cards.length);
    clicks.push(a.picks.length);
    // การ์ดเตือน (B161): HP บนจอ (ปัดขึ้น) ตกจากเหนือเกณฑ์ลงถึงเกณฑ์แต่ยังไม่หมด = ใบถัดไปต้องเป็นการ์ดเตือน · เตือนนอกจังหวะนี้ = เกิน
    // เลือกเปลี่ยนโฟกัส = ใบทุ่มเทชี้ "พักผ่อน" · ทางที่กดต้องเป็นโฟกัสบนใบตาถัดไป
    let hpPrev = null, wantWarn = false, focusPick = null;
    a.cards.forEach((card, j) => {
      if (card.step === 'warn') {
        if (!wantWarn || card.choices.length !== 2 || card.choices[1] !== WARN.ignore) warnBad++;
        warnSeen++;
        if (card.pick === 0) warnFocus++;
      } else if (wantWarn) warnBad++;
      wantWarn = false;
      const hp = card.status?.hp;
      if (hp != null) {
        if (hpPrev !== null && hpPrev > WARN.isekai && hp <= WARN.isekai && hp > 0 && card.step !== 'end') wantWarn = true;
        hpPrev = hp;
      }
      if (card.step === 'focus' && card.warn) {
        if (card.choices[card.suggest] !== ISEKAI_FOCUS.rest.name) warnFocusBad++;
        focusPick = card.choices[card.pick];
      } else if (card.step === 'tick' && focusPick !== null) {
        if (card.focusChoices[card.focus] !== focusPick) warnFocusBad++;
        focusPick = null;
      }
      // ตกเกณฑ์ที่ใบสุดท้ายก่อนจบ = ไม่มีใบถัดไปให้เตือน · เลือกโฟกัสแล้วตายในเหตุการณ์ก่อนถึงใบตาไม่นับ
      if (j === a.cards.length - 1 && wantWarn) warnBad++;
    });
    for (const card of a.cards) {
      cardsSeen++;
      leaks += leakOf(card);
      rangeBad += rangeOf(card.status);
      if (card.step === 'event') {
        seen.event.add(card.id);
        seen.choice.add(`${card.id}#${card.pick}`);
        if (EVENT[card.id].trip) tripEvBad++;
        const ev = EVENT[card.id];
        if (contDeckWrong(a.isk, ev, REGION_BY_NAME[card.status?.world])) deckBad++;
        for (const k of Object.keys(deckSeen)) if (ev[k] !== undefined) deckSeen[k]++;
      }
      if ([...strings(card)].some((s) => DECK_RAW.test(s))) deckRaw++;
      for (const name of card.step === 'focus' ? card.choices : card.step === 'tick' ? card.focusChoices : []) if (name === TRIP_QUEST.focus.name) tripEvBad++;
      if (card.step === 'tick' && (card.choices.length || card.focusChoices.length < 2 || !(card.focus >= -1))) tickBad++;
      // ความรู้โลกเดิม (B68h): เรื่องอันตรายเฉพาะวัยผู้ใหญ่ขึ้นไป · โลกจำเฉพาะตอนชื่อเสียงถึง · ทางลัดที่เปิดได้
      if (card.step === 'event' && EVENT[card.id].adult && !ADULT_NAMES.includes(card.status.stage)) knowAdultBad++;
      if (card.step === 'result' && card.sys?.startsWith('โลกนี้จะจำ')) {
        loreSys++;
        if (card.status.fame < ISEKAI_KNOW_T.loreFame) loreBad++;
      }
      for (const name of card.step === 'focus' ? card.choices : card.step === 'tick' ? card.focusChoices : []) if (SHORTCUT[name]) seen.shortcut.add(SHORTCUT[name]);
      if (card.step === 'event' && EVENT[card.id].legend) {
        const ls = cfg.legends?.[a.isk.world] ?? [];
        const want = ls.findLast((l) => (l.dark ? 'dark' : 'hero') === EVENT[card.id].legend);
        if (!want) legendEvBad++;
        else if (EVENT[card.id].text.includes('{legend}') && !card.text.includes(want.name)) legendTextBad++;
      }
      if ([...strings(card)].some((s) => s.includes('{legend}'))) legendTextBad++;
    }
    const end = a.cards.at(-1);
    const famous = a.isk.st.fame >= ISEKAI_FAME.legend;
    if (famous !== !!end.legend || (end.legend && end.legend.dark !== a.isk.fameDark * 2 > a.isk.st.fame)) legendEndBad++;
    if (end.legend) {
      legendGot++;
      if (end.legend.dark) legendDark++;
    }
    if (a.isk.log.some((s) => s.includes('{legend}')) || a.isk.chron.some((l) => l.text.includes('{legend}'))) legendTextBad++;
    loreGot += a.isk.lore.length;
    const { isk } = a;
    if (cfg.legacy && !a.cards[0].choices.includes(commonerName)) roleBad++;
    if (!cfg.legacy) {
      contLives++;
      const want = CONT_LIFE.offers + (cfg.blessed ? 1 : 0);
      if (isk.role || !CONT_REGIONS[isk.region] || !CONT_RACES[isk.race] || !isk.nation || a.cards[0].choices.length !== want || a.cards.some((c) => c.step === 'tick' && c.focusChoices.includes(roleInfo('commoner').focus.name))) contBad++;
      // แคว้นเกิด = ต้นทางของการย้ายครั้งแรก (06c-1 · isk.region คือแคว้นสุดท้าย)
      const moves = isk.moves ?? [];
      contSeen.region.add(moves[0]?.from ?? isk.region);
      // ย้ายได้เฉพาะถนนบนแผนที่ · ต่อจากแคว้นที่อยู่ล่าสุด · จบที่แคว้นปลายทางของครั้งท้าย · ใบทางแยกเท่าจำนวนครั้งที่ยื่น ตัวเลือก ≤ offers + อยู่ที่เดิม
      moves.forEach((m, k) => {
        contSeen.movedIn.add(m.to);
        if (!contNeighbors(m.from).includes(m.to) || (k && moves[k - 1].to !== m.from)) moveBad++;
      });
      if (moves.length && moves.at(-1).to !== isk.region) moveBad++;
      const mc = a.cards.filter((c) => c.step === 'move');
      if (mc.length < moves.length || mc.some((c) => c.choices.length < 2 || c.choices.length > CONT_MOVE.offers + 1)) moveBad++;
      moveCards += mc.length;
      moveCount.push(moves.length);
      contSeen.race.add(isk.race);
      (raceAges[isk.race] ??= []).push(isk.age);
      contEvents.push(a.cards.filter((c) => c.step === 'event').length);
    } else if (a.cards.some((c) => c.step === 'move') || isk.moves) moveBad++;
    for (const c of a.cards) if ((typeof c.age === 'number' && !Number.isInteger(c.age)) || (c.status && !Number.isInteger(c.status.age))) ageFrac++;
    const pace = isk.race ? CONT_RACES[isk.race].pace : ISEKAI_ROLES[isk.role].pace ?? 1;
    if (isk.natural && isk.age < ISEKAI_STAGES.at(-1).from * pace) oldBad++;
    if (isk.natural && pace === 1) humanAges.push(isk.age);
    // ใบ 194: เพดานอายุเป็นตัวเร่งทีละตา ไม่ใช่ดับวูบ — ตาที่ข้ามเพดานต้องไม่พา HP จากเกิน 30 ลงถึง 0 ในตาเดียว
    for (const t of a.turns) {
      if (t.to < (ISEKAI_STAGES.at(-1).from + t.lifeAdd + ISEKAI_TIME.cap) * pace) continue;
      capTurns++;
      if (t.hp > 30 && t.hpTo <= 0) capJump++;
    }
    // ใบ 382: ตาวัยชราทุกตา (ไม่ใช่แค่ข้ามเพดาน) ไม่พา HP จากเกิน holdFrom ถึง 0 · ตาที่ถูกค้างไว้ที่ holdHp ต้องเป็นตารองสุดท้ายของชาติ
    a.turns.forEach((t, k) => {
      if (t.age < (ISEKAI_STAGES.at(-1).from + t.lifeAdd) * pace) return;
      if (t.hp > ISEKAI_TIME.holdFrom && t.hpTo <= 0) oldJump++;
      // ดูธง ไม่ดูค่า: เสื่อมจนหมดแล้วอาชีพบวกคืนก็ลงที่ holdHp พอดีได้โดยไม่ได้ถูกค้าง
      if (t.heldTo && !t.held) {
        holds++;
        // จบด้วยการ์ดก่อนถึงตาถัดไปก็นับว่าจบ · ย้อนเวลาหลังถูกค้างได้ชีวิตต่อ จึงไม่นับ
        if (!(isk.rbdUsed && !t.rbdTo) && (k < a.turns.length - 2 || (k === a.turns.length - 2 && a.turns.at(-1).hpTo > 0))) holdLong++;
      }
    });
    seen.end.add(`${isk.role ?? CONT_LIFE.world}:${isk.ending.id}`);
    if (isk.role) seen.role.add(isk.role);
    for (const s of isk.skills) seen.skill.add(s);
    // ยาต่ออายุ (B68k): อายุที่ต่อตรงกับจำนวนขวดแต่ไม่เกินเพดาน · บาปฝืนธรรมชาติเฉพาะขวดที่เกิน free · ตายจากความแก่ไม่เกินเพดานใหม่
    const P = ISEKAI_POTION;
    const drunk = isk.potions.length;
    if (isk.lifeAdd !== Math.min(P.cap, drunk * P.years) || (isk.ledger.byCat.against_nature ?? 0) !== Math.max(0, drunk - P.free) * 0.5 * P.level) potionBad++;
    if (isk.age > (ISEKAI_STAGES.at(-1).from + isk.lifeAdd + ISEKAI_TIME.cap + ISEKAI_TIME.oldStep * (isk.held || isk.rbdUsed ? 2 : 1)) * pace) potionBad++;
    for (const id of isk.potions) (potionFrom[b] ??= new Set()).add(id);
    if (drunk) {
      const g = isk.potions.every((id) => id === 'pt_shop') ? 'shop' : isk.potions.includes('pt_shop') ? 'mix' : 'other';
      (potionAdd[g] ??= []).push(isk.lifeAdd);
    }
    if (drunk > P.free) potionOver++;
    // ศาล (B153): ดื่มเกินเพดาน = ถูกเรียกตัวแล้วจบชาติอายุนั้น · ย้อนเวลาเมื่อตายใช้แล้ว = ใบเยือนหนึ่งใบ · นอกนั้นไม่มีใบศาล
    const summons = a.cards.filter((c) => c.court === 'summons');
    const visits = a.cards.filter((c) => c.court === 'visit').length;
    if (drunk * P.years > P.cap) {
      courtOver++;
      if (summons.length !== 1 || !isk.dead || summons[0].age !== end.age) courtBad++;
    } else if (summons.length) courtBad++;
    if (visits !== (isk.rbdUsed ? 1 : 0)) courtBad++;
    courtVisit += visits;
  }
});
check('ศาล: ดื่มเกินเพดานถูกเรียกตัวแล้วตายอายุนั้นทุกชาติ · ย้อนเวลาเมื่อตาย = ใบเยือน 1 ใบ', courtBad + (courtOver && courtVisit ? 0 : 1), `ดื่มเกินเพดาน ${courtOver} ชาติ · ใบเยือน ${courtVisit}`);

const total = n * Object.keys(BOTS).length;
for (const xs of [lens, clicks, humanAges]) xs.sort((x, y) => x - y);
const p50 = (xs) => xs[xs.length >> 1];
const avg = (xs = []) => (xs.length ? xs.reduce((s, v) => s + v, 0) / xs.length : 0);
console.log(`ชาติต่างโลก ${n} ต่อบอท × ${Object.keys(BOTS).length} บอท · seed ${seed} · การ์ด min/p50/max ${lens[0]}/${p50(lens)}/${lens.at(-1)} · กดต่อชาติ p50 ${p50(clicks)} · สิ้นอายุ (มนุษย์) p50 ${p50(humanAges)}`);
check('seed เดิมผลเดิม (รวดเดียว)', mismatch, `${total} ชาติ`);
check('เซฟ/โหลดกลางทางได้การ์ดเดิม', resumeBad);
check(`จบได้ทุกชีวิต ภายใน ${CARD_CAP} การ์ด`, stuck);
check('การ์ดไม่เผยบุญบาป', leaks, `${cardsSeen.toLocaleString('en-US')} การ์ด`);
check('ค่าบนหน้าต่างสถานะอยู่ในช่วง', rangeBad);
check('ใบตาเวลาเดินเอง ไม่มีตัวเลือก แต่เปลี่ยนสิ่งที่ทุ่มเทได้', tickBad);
check('เทพธิดายื่นบทบาทคนธรรมดามีอาชีพทุกครั้ง (เส้นทดสอบบทบาทเดิม)', roleBad);
check('ชาติทวีป: ไม่มีบทบาท · มีแคว้น/เผ่า/ชาติ · แฟ้มเกิดครบ · ไม่มีทุ่มเทของบทบาท', contBad, `${contLives} ชาติ`);
moveCount.sort((x, y) => x - y);
check('ย้ายแคว้นตามถนนเท่านั้น · ชาติเก่าไม่มีใบทางแยก', moveBad, `ใบทางแยก ${moveCards} · ชาติที่ย้าย ${moveCount.filter((x) => x).length}/${moveCount.length} · ย้ายต่อชาติ p50/p90/max ${p50(moveCount)}/${moveCount[Math.floor(moveCount.length * 0.9)] ?? 0}/${moveCount.at(-1) ?? 0}`);
check('อายุบนการ์ด/หน้าต่างสถานะเป็นเลขเต็ม (pace ไม่เต็มปัดตอนแสดง)', ageFrac);
check('สิ้นอายุเฉพาะหลังวัยชรา', oldBad);
// ไม่มีตาที่ข้ามเพดานเลย = วัดไม่ได้ ⇒ นับว่าตก
check('ข้ามเพดานอายุ: HP ไม่ดับจากเกิน 30 ถึง 0 ในตาเดียว', capJump + (capTurns ? 0 : 1), `${capJump}/${capTurns} ตาที่ข้ามเพดาน`);
// ไม่มีตาที่ถูกค้างเลย = กลไกไม่ได้ถูกทดสอบ ⇒ นับว่าตก
check('วัยชรา: HP ไม่ดับจากเกิน 30 ถึง 0 ในตาเดียว · ตาที่ค้างไว้จบในตาถัดไป', oldJump + holdLong + (holds ? 0 : 1), `ตกวูบ ${oldJump} · ค้างแล้วไม่จบตาถัดไป ${holdLong}/${holds}`);
check(`การ์ดเตือนออก 1 ใบต่อการตก HP ถึง ${WARN.isekai}`, warnBad, `${warnSeen} ใบ`);
check('เตือนแล้วเปลี่ยนโฟกัส: ชี้พักผ่อน · ใบตาถัดไปทุ่มเทตามที่กด', warnFocusBad + (warnFocus ? 0 : 1), `กดเปลี่ยน ${warnFocus} ครั้ง`);
// กดน้อยกว่าชาติไทยชัดเจน (เจ้าของเคาะ) · อายุขัยแบบมนุษย์ ไม่สั้นจนวัยชราหาย ไม่ยาวจนวัยชราน่าเบื่อ
check('กดต่อชาติ p50 ไม่เกิน 40', p50(clicks) > 40 ? 1 : 0, `p50 ${p50(clicks)}`);
check('สิ้นอายุ (มนุษย์) p50 อยู่ในช่วง 65–95', p50(humanAges) < 65 || p50(humanAges) > 95 ? 1 : 0, `p50 ${p50(humanAges)}`);
// ช่วงเดียวกับมนุษย์คูณ pace ของเผ่าเกิด · เฉลี่ยทุกการตาย (รวมตายก่อนสิ้นอายุ) · เผ่าที่ไม่มีชาติให้วัดนับว่าตก
const raceBand = (r) => [65, 95].map((y) => y * CONT_RACES[r].pace);
const raceAgeOut = (ages) => Object.keys(CONT_RACES).filter((r) => {
  const [lo, hi] = raceBand(r);
  const m = avg(ages[r]);
  return !(m >= lo && m <= hi);
});
const raceOut = raceAgeOut(raceAges);
for (const r of Object.keys(CONT_RACES)) {
  check(`อายุตายเฉลี่ย ${CONT_RACES[r].name} อยู่ในช่วง ${raceBand(r).map((y) => +y.toFixed(1)).join('–')}`, raceOut.includes(r) ? 1 : 0, `${avg(raceAges[r]).toFixed(1)} · pace ${CONT_RACES[r].pace} · ${raceAges[r]?.length ?? 0} ชาติ`);
}
check('ความรู้อันตรายเฉพาะวัยผู้ใหญ่ขึ้นไป', knowAdultBad);
// ทุกครั้งที่บอกว่าโลกจะจำ ต้องลงรายการจริง และชื่อเสียงถึงเกณฑ์ (สำเร็จ + คนยอมรับ)
check('โลกจำเฉพาะที่ชื่อเสียงถึง', loreBad + (loreSys !== loreGot ? 1 : 0), `${loreGot} รายการ`);
check('เหตุการณ์ตำนานมาเฉพาะโลกที่จำแบบนั้น + เรียกชื่อคนในตำนาน', legendEvBad + legendTextBad);
// ยาต่ออายุ (B68k): ทุกทางมีบอทถึง ≥ 1 ตัว และบอทสุ่มถึงครบ — ทางยาไม่ตาย · บอทบุคลิกเลี่ยงบางทางตามนิสัยได้ (เจ้าของเคาะ 2026-10-31)
// ต้องมีชาติที่ดื่มเกิน free ให้ด่านบาปได้ตรวจจริง · ซื้อร้านอย่างเดียวไม่ได้อายุเกินทางอื่นมาก (เฉลี่ยไม่เกิน 1.5 เท่า)
const POTION_SRC = ISEKAI_EVENTS.filter((e) => e.choices.some((c) => c.potion || c.win?.potion)).map((e) => e.id);
const RANDOM_BOT = Object.keys(BOTS).indexOf('สุ่ม');
const potionMiss = [
  ...POTION_SRC.filter((id) => !potionFrom.some((s) => s?.has(id))).map((id) => `ไม่มีบอทไหน:${id}`),
  ...POTION_SRC.filter((id) => !potionFrom[RANDOM_BOT]?.has(id)).map((id) => `สุ่ม:${id}`),
];
const shopAvg = avg(potionAdd.shop), otherAvg = avg(potionAdd.other);
check('ยาต่ออายุ: อายุที่ต่อไม่เกินเพดาน · บาปเฉพาะขวดที่เกิน · ทุกทางมีบอทถึงและบอทสุ่มถึงครบ', potionBad + potionMiss.length + (potionOver ? 0 : 1), `${POTION_SRC.length} ทาง · ดื่มเกิน ${ISEKAI_POTION.free} ขวด ${potionOver} ชาติ${potionMiss.length ? ` · ขาด ${potionMiss.slice(0, 6).join(' ')}` : ''}`);
check('ซื้อร้านอย่างเดียวไม่ชนะขาด', !otherAvg || shopAvg > otherAvg * 1.5 ? 1 : 0, `ต่อเฉลี่ย ร้าน ${shopAvg.toFixed(1)} · ทางอื่น ${otherAvg.toFixed(1)} · ปน ${avg(potionAdd.mix).toFixed(1)} ปี`);
// ทางคนร้ายหายากกว่าวีรบุรุษ — ต้องเจอทั้งสองแบบ ไม่งั้นด่านผ่านทั้งที่ไม่ได้ตรวจ
check(`ดังถึง ${ISEKAI_FAME.legend} = โลกจำชื่อ · คนร้ายตามชื่อเสียงจากทางบาป`, legendEndBad + (legendGot - legendDark ? 0 : 1) + (legendDark ? 0 : 1), `${legendGot} ชาติ · คนร้าย ${legendDark}`);

// ทางกลับบ้าน (B154): ทริปไม่กลับเองตามเวลา · การ์ดทางกลับมาเมื่อตามหาครบปีที่ทอย (นับใหม่เมื่อปฏิเสธ) · กลับบ้านได้ทางเดียวคือเลือกตัวเลือก home
// ทริปที่ไม่ได้กลับจบด้วยตาย/สิ้นอายุเท่านั้น · การ์ดทริปเข้า seen ให้ด่านมีบอทถึงข้างล่างนับด้วย
let questEarly = 0, homeBad = 0, questGot = 0, eventHome = 0, tripRuns = 0;
Object.values(BOTS).forEach((bot, b) => {
  for (let i = 0; i < n >> 2; i++) {
    const trip = { ...tripRoll(mixSeed(seed, 0xb154 + i), 'door'), age: 18 + (i % 25), wit: 0 };
    const a = play({ ...setup(i), trip }, bot, makeRng(mixSeed(seed ^ 0xb154, b * n + i)));
    if (!a.ended) { stuck++; continue; }
    tripRuns++;
    let sought = 0, homePick = false;
    for (const card of a.cards) {
      if (card.step === 'tick' && card.focusChoices[card.focus] === TRIP_QUEST.focus.name) sought += card.years;
      if (card.step !== 'event') continue;
      seen.event.add(card.id);
      seen.choice.add(`${card.id}#${card.pick}`);
      const c = EVENT[card.id].choices[card.pick];
      if (card.id === TRIP_QUEST.event) {
        questGot++;
        if (sought < trip.years) questEarly++;
        if (!c.home) sought = 0;
      }
      if (c.home) {
        homePick = true;
        if (card.id !== TRIP_QUEST.event) eventHome++;
        // กลับก่อนครบปีไทยที่ทอย = อายุร่างกายน้อยกว่าอายุไทย
        if (card.age - trip.age < trip.thai) questEarly++;
      }
    }
    const end = a.cards.at(-1);
    if (!!end.home !== homePick || !!end.home !== !!a.isk.home || (!end.home && !a.isk.dead && !a.isk.natural)) homeBad++;
  }
});
check('ทางกลับบ้าน: เควสครบปีที่ทอย · กลับเฉพาะเมื่อเลือก · ไม่กลับเองตามเวลา', questEarly + homeBad + (questGot && eventHome ? 0 : 1), `${tripRuns} ทริป · การ์ดทางกลับ ${questGot} · กลับด้วยอีเวนต์ ${eventHome}`);
check('ชาติที่เกิดในต่างโลกไม่เห็นเควส/อีเวนต์ทริป', tripEvBad);
// เหตุการณ์ต่อชาติทวีปเป็นตัวเลขรายงาน (06b ได้ p50 20) ไม่ใช่เกณฑ์ · ต้องเห็นครบทั้ง 3 กอง ไม่งั้นด่านผ่านทั้งที่ไม่ได้ตรวจ
contEvents.sort((x, y) => x - y);
const q = (f) => contEvents[Math.floor((contEvents.length - 1) * f)];
check('กองทวีป: การ์ดแคว้น/ข้อพิพาท/ขั้วมาเฉพาะชาติและแคว้นที่เข้าเงื่อนไข · ไม่เหลือตัวแทนดิบ', deckBad + deckRaw + (deckSeen.regions && deckSeen.dispute && deckSeen.power ? 0 : 1), `เห็น แคว้น ${deckSeen.regions} · ข้อพิพาท ${deckSeen.dispute} · ขั้ว ${deckSeen.power} ใบ · ผิดที่ ${deckBad} · ตัวแทนดิบ ${deckRaw} · เหตุการณ์ต่อชาติทวีป p10/p50/p90 ${q(0.1)}/${q(0.5)}/${q(0.9)}`);

// ทางแยกที่ต้องมีบอทถึง: ตอนจบทุกแบบของทุกบทบาท (+ ตายกลางทาง) · ทุกบทบาท · ทุกสกิล · ทุกเหตุการณ์ · ทุกตัวเลือก
const missing = (want, got) => want.filter((x) => !got.has(x));
// การ์ดขั้นซ้อนทับ (overlap_stage) ออกเฉพาะชาติที่ข้ามมาตอนตระกูลขั้น ≥ 1 — ด่านนี้เริ่มชาติต่างโลกเองโดยไม่มีตระกูล จึงถึงไม่ได้โดยโครงสร้าง
// ด่านว่าการ์ดพวกนี้ถึงได้จริงอยู่ที่ npm run overlap · ISEKAI_OVERLAP_SKIP=off ไม่ข้าม (ตัวควบคุม: การ์ดพวกนี้ต้องกลับมาตก)
const overlapOff = process.env.ISEKAI_OVERLAP_SKIP === 'off';
const OVERLAP_ONLY = new Set(overlapOff ? [] : ISEKAI_EVENTS.filter((e) => e.overlap_stage).map((e) => e.id));
console.log(`ข้ามที่ด่านมีบอทถึง (ตัดสินที่ npm run overlap): การ์ดขั้นซ้อนทับ ${OVERLAP_ONLY.size} ใบ${OVERLAP_ONLY.size ? ` (${[...OVERLAP_ONLY].join(' · ')})` : ''}${overlapOff ? ' · ตัวควบคุมไม่ข้าม' : ''}`);
const reachEvents = ISEKAI_EVENTS.filter((e) => !OVERLAP_ONLY.has(e.id));
const wantEnd = Object.keys(ISEKAI_ROLES).flatMap((r) => Object.keys(roleInfo(r).end).map((t) => `${r}:${t}`).concat(`${r}:death`)).concat([...Object.keys(CONT_END), 'death'].map((t) => `${CONT_LIFE.world}:${t}`));
const reach = {
  ตอนจบ: missing(wantEnd, seen.end),
  บทบาท: missing(Object.keys(ISEKAI_ROLES), seen.role),
  สกิล: missing(Object.keys(ISEKAI_SKILLS), seen.skill),
  เหตุการณ์: missing(reachEvents.map((e) => e.id), seen.event),
  ตัวเลือก: missing(reachEvents.flatMap((e) => e.choices.map((_, j) => `${e.id}#${j}`)), seen.choice),
  ทางลัดความรู้: missing(Object.keys(ISEKAI_KNOW), seen.shortcut),
  แคว้นเกิด: missing(Object.keys(CONT_REGIONS), contSeen.region),
  แคว้นที่ย้ายเข้า: missing(Object.keys(CONT_REGIONS), contSeen.movedIn),
  เผ่าเกิด: missing(Object.keys(CONT_RACES), contSeen.race),
};
for (const [k, m] of Object.entries(reach)) check(`${k}มีบอทถึง`, m.length, m.length ? m.slice(0, 8).join(' ') : '');

// ทางเลือกหลังจบผ่านปรโลกจริง: บอทอยู่ต่างโลกต่อทุกครั้งที่เปิด แล้วกลับโลกเดิมเมื่อทางนั้นล็อก
// ต้องได้ชาติต่างโลกติดกัน = stay + 1 พอดี · ปรโลกตัดสินทุกชาติ · ผังตระกูลต่อแถวต่างโลกครบ · ขากลับเกิดเป็นคน
const PATH_ISEKAI = 2, PATH_REBORN = 1;
let stayBad = 0, backBad = 0, loreCarryBad = 0, legendCarryBad = 0, legendRows = 0, stayMax = 0;
// คำสัญญา: เทพธิดาโผล่ = ผู้เล่นเลือกเองหลังห้องสีขาว · ไม่โผล่ = ไม่มีใบ · เซฟที่มีคำสัญญาแล้วไม่ถามซ้ำ
let vowBad = 0;
for (let i = 0; i < lives; i++) {
  const cfg = { seed: mixSeed(seed, 0x27 + i), past: 'สมชาย' };
  const enter = (isk) => { nextIsekaiCard(isk); chooseIsekai(isk, 0); return isk; };
  const isk = enter(startIsekai({ ...cfg, blessed: true }));
  const card = nextIsekaiCard(isk);
  const k = i % GODDESS_VOWS.length;
  if (card.step !== 'vow' || isk.vow !== null || card.choices.length !== GODDESS_VOWS.length || GODDESS_VOWS.length < 2) vowBad++;
  if (JSON.stringify(nextIsekaiCard(isk)) !== JSON.stringify(card)) vowBad++;
  try { chooseIsekai(isk, GODDESS_VOWS.length); vowBad++; } catch { /* ต้องโยน */ }
  chooseIsekai(isk, k);
  if (isk.vow !== GODDESS_VOWS[k].id || nextIsekaiCard(isk).step !== 'skill') vowBad++;
  const plain = enter(startIsekai(cfg));
  if (plain.vow !== null || nextIsekaiCard(plain).step !== 'skill') vowBad++;
  const old = startIsekai({ ...cfg, blessed: true });
  old.vow = GODDESS_VOWS[k].id;
  if (enter(old).step !== 'skill') vowBad++;
}
check('เทพธิดาโผล่ = เลือกคำสัญญาเองในห้องสีขาว', vowBad, `${lives} ชาติ`);

// เพดานการ์ดของลูปอยู่ต่อ: ทุกชาติติดกันจบในเพดานของชาติเดียว + การ์ดปรโลกรอบละไม่ถึงร้อย — ชนเพดาน = บอทวนไม่จบ
const STAY_GUARD = (ISEKAI.stay + 1) * (CARD_CAP + 100);
const stayPick = (card, rng, af) => (af.pending?.path ? (card.locked?.[PATH_ISEKAI] ? PATH_REBORN : PATH_ISEKAI) : BOTS.สุ่ม(card, rng));
const backPick = (card, rng, af) => (af.pending?.path ? (af.from ? PATH_REBORN : PATH_ISEKAI) : BOTS.สุ่ม(card, rng));
for (let i = 0; i < lives; i++) {
  for (const [pick, want] of [[stayPick, ISEKAI.stay + 1], [backPick, 1]]) {
    const { state } = playLife(mixSeed(seed, 9000 + i), content, BOTS.สุ่ม);
    const af = startAfterlife(state);
    let verdicts = 0, locked = 0, lastIsk = null, guard = 0;
    for (; guard < STAY_GUARD; guard++) {
      // ชาติต่างโลกที่เพิ่งเริ่มต้องรู้ของที่โลกจำจากทุกชาติก่อนหน้า (ผังตระกูล + ชาติต่างโลกที่จบในช่วงนี้)
      if (af.isekai && af.isekai !== lastIsk) {
        lastIsk = af.isekai;
        if (JSON.stringify(af.isekai.loreAll) !== JSON.stringify(isekaiWorldLore([...(state.lineage ?? []), ...af.isekaiLives]))) loreCarryBad++;
        if (JSON.stringify(af.isekai.legendAll) !== JSON.stringify(isekaiWorldLegends([...(state.lineage ?? []), ...af.isekaiLives]))) legendCarryBad++;
        legendRows += af.isekaiLives.filter((r) => r.legend).length;
      }
      const card = nextAfterCard(af);
      if (card.kind === 'verdict') verdicts++;
      if (card.kind === 'path' && af.from && card.locked?.[PATH_ISEKAI]) locked++;
      if (card.choices?.length) chooseAfter(af, pick(card, af.botRng, af));
      if (card.done) break;
    }
    stayMax = Math.max(stayMax, guard + 1);
    const got = af.isekaiLives.length;
    if (got !== want || verdicts !== 1 + got || !af.heir) stayBad++;
    // เพดานต้องล็อกพอดีตอนชาติสุดท้าย — ทางอยู่ต่อที่ไม่ล็อก = บอทวนไม่จบ
    if (pick === stayPick && locked !== 1) stayBad++;
    const rows = af.heir?.lineage ?? [];
    if (rows.filter((r) => r.isekai).length !== got || af.heir?.gen !== (state.gen ?? 1) + 1 + got) backBad++;
  }
}
check(`อยู่ต่อติดเพดาน ${ISEKAI.stay + 1} ชาติ แล้วปรโลกตัดสินทุกชาติ`, stayBad, `${lives} ชีวิต × 2 แบบ · การ์ดมากสุด ${stayMax}/${STAY_GUARD}`);
check('กลับโลกเดิมลงผังตระกูลครบ', backBad);
check('ชาติต่างโลกถัดไปได้ของที่โลกจำจากผังตระกูล', loreCarryBad);
check('ชาติต่างโลกถัดไปได้ตำนานชาติก่อนจากผังตระกูล', legendCarryBad + (legendRows ? 0 : 1), `แถวตำนานที่ส่งต่อ ${legendRows}`);

// โลกจำ (B68h): ทุกโลกจำครบทุกอย่างแล้ว ⇒ เรื่องคิดค้นของที่มีอยู่แล้วไม่มาอีก · ใบตาแรกบอกว่าโลกยังจำอะไร
// แถวผังตระกูลพกรายการไปกลับได้ · ชาติที่ไม่มีของให้จำ แถวผังรูปเดิม
const ALL_LORE = Object.fromEntries(WORLDS.map((w) => [w, Object.keys(ISEKAI_LORE)]));
let loreSkipBad = 0, loreLineBad = 0;
for (let i = 0; i < lives * 5; i++) {
  const a = play({ ...setup(i), lore: ALL_LORE }, BOTS.สุ่ม, makeRng(mixSeed(seed ^ 0x10e, i)));
  if (a.cards.some((c) => c.step === 'event' && EVENT[c.id].loreOf)) loreSkipBad++;
  if (!a.cards.find((c) => c.lore)?.lore.includes('ที่นี่ยังมี')) loreLineBad++;
}
const row = (lore) => isekaiLineage({ name: 'ก', role: 'commoner', world: 'commoner', ending: { title: 'จบ' }, lore }, 2);
const trip = isekaiWorldLore([row(['soap']), row([]), row(['soap', 'ledger'])]);
const tripBad = (JSON.stringify(trip) !== JSON.stringify({ commoner: ['soap', 'ledger'] }) ? 1 : 0) + ('lore' in row([]) ? 1 : 0);
check('โลกที่จำแล้วไม่ต้องคิดค้นซ้ำ + บอกในใบตาแรก', loreSkipBad + loreLineBad + tripBad, `${lives * 5} ชาติ`);

// ตำนาน (B68i): แถวผังพกตำนานไปกลับได้ · ใบตาแรกเล่าชื่อคนในตำนาน · บารมีได้โบนัสตามชื่อเสียง (มีเพดาน) โลกที่จำคนร้ายมากกว่าทำให้ยากขึ้น
const legendRow = (legend) => isekaiLineage({ name: 'ก', role: 'commoner', world: 'commoner', ending: { title: 'จบ' }, lore: [], legend }, 2);
const backL = isekaiWorldLegends([legendRow({ world: 'commoner', name: 'ก', ending: 'จบ', dark: false }), legendRow(null), { trips: [{ legend: { world: 'commoner', name: 'ข', ending: 'หาย', dark: true } }] }]);
let legendUnitBad = (JSON.stringify(backL) !== JSON.stringify({ commoner: [{ name: 'ก', ending: 'จบ', dark: false }, { name: 'ข', ending: 'หาย', dark: true }] }) ? 1 : 0) + ('legend' in legendRow(null) ? 1 : 0);
for (let i = 0; i < lives; i++) {
  const a = play({ ...setup(i), legends: LEG_HERO }, BOTS.สุ่ม, makeRng(mixSeed(seed ^ 0x1e9, i)));
  if (!a.cards.find((c) => c.lore)?.lore.includes(HERO.name)) legendUnitBad++;
}
const fake = (fame, worldLegends) => ({ st: { cha: 10, str: 10, fame }, inner: { wit: 0 }, skills: [], flags: {}, karma: 0, worldLegends });
const C = { stat: 'cha', dc: 10 };
const F = ISEKAI_FAME;
for (const [fame, ls, want] of [[0, [], 50], [F.chaPer * 2, [], 52], [1000, [], 50 + F.chaCap], [1000, [HERO, DARK, DARK], 50 + F.chaCap - F.dark], [1000, [HERO, DARK], 50 + F.chaCap]]) {
  if (isekaiChance(fake(fame, ls), C) !== want) legendUnitBad++;
}
if (isekaiChance(fake(1000, []), { stat: 'str', dc: 10 }) !== 50) legendUnitBad++;
check('ตำนานในแถวผัง + บรรทัดใบทุ่มเทแรก + โบนัสบารมีตามชื่อเสียง', legendUnitBad, `${lives} ชาติ`);

// แคว้นติดสภาพจากตำนาน: แคว้นตอนจบ (ไม่ใช่แคว้นเกิด) · ทริปอ่านกลับผ่าน trips · ป้ายอยู่ถูกโลก · แถวหลังทับ
const realmBad = [];
const realmEnd = (cfg, move) => {
  const isk = startIsekai(cfg);
  if (!cfg.trip) { nextIsekaiCard(isk); chooseIsekai(isk, 0); }
  nextIsekaiCard(isk); chooseIsekai(isk, 0);
  const born = isk.region;
  if (move) { isk.moveOffers = contNeighbors(born).slice(0, 1); isk.step = 'move'; chooseIsekai(isk, 0); }
  Object.assign(isk, { step: 'end', home: !!cfg.trip });
  isk.st.fame = move === null ? ISEKAI_FAME.legend - 1 : ISEKAI_FAME.legend;
  nextIsekaiCard(isk);
  return { isk, born };
};
for (let i = 0; i < lives; i++) {
  const cfg = { seed: mixSeed(seed, 0x24e + i), past: 'สมชาย' };
  const { isk, born } = realmEnd(cfg, true);
  if (born === isk.region || isk.legend?.region !== isk.region) realmBad.push('end');
  if (isekaiWorldLegends([isekaiLineage(isk, 2)])[CONT_LIFE.world]?.[0].region !== isk.region) realmBad.push('row');
  const low = realmEnd(cfg, null).isk;
  if (low.legend || 'legend' in isekaiLineage(low, 2)) realmBad.push('low');
  const trip = realmEnd({ ...cfg, trip: { years: 3, thai: 1, role: 'commoner', age: 20, wit: 0 } }, false).isk;
  if (isekaiWorldLegends([{ trips: [tripLineage(trip)] }])[CONT_LIFE.world]?.[0].region !== trip.region) realmBad.push('trip');
}
const at = (region, name, dark = false) => ({ name, ending: 'จบ', dark, region });
for (let i = 0; i < lives; i++) {
  const cfg = { seed: mixSeed(seed, 0x42e + i), past: 'สมชาย' };
  const plain = nextIsekaiCard(startIsekai(cfg));
  const id = startIsekai(cfg).worldOffers[0].region;
  const hero = nextIsekaiCard(startIsekai({ ...cfg, legends: { [CONT_LIFE.world]: [at(id, 'เก่า', true), at(id, 'ใหม่')] } }));
  if (hero.desc[0] !== `${CONT_REGIONS[id].about} · คนแถบนี้ยังเล่าถึงใหม่`) realmBad.push('hero');
  const dark = nextIsekaiCard(startIsekai({ ...cfg, legends: { [CONT_LIFE.world]: [at(id, 'ร้าย', true)] } }));
  if (dark.desc[0] !== `${CONT_REGIONS[id].about} · คนแถบนี้ยังกลัวชื่อร้าย`) realmBad.push('dark');
  const other = nextIsekaiCard(startIsekai({ ...cfg, legends: { commoner: [at(id, 'ใหม่')] } }));
  if (JSON.stringify(other.desc) !== JSON.stringify(plain.desc)) realmBad.push('world');
  const isk = startIsekai(cfg);
  nextIsekaiCard(isk); chooseIsekai(isk, 0); nextIsekaiCard(isk); chooseIsekai(isk, 0);
  const near = contNeighbors(isk.region)[0];
  Object.assign(isk, { step: 'move', moveOffers: [near], worldLegends: [at(near, 'ปลายทาง'), at(isk.region, 'ที่นี่', true)] });
  const fork = nextIsekaiCard(isk);
  if (fork.desc[0] !== `${CONT_REGIONS[near].about} · คนแถบนี้ยังเล่าถึงปลายทาง` || fork.desc[1] !== 'คนแถบนี้ยังกลัวชื่อที่นี่') realmBad.push('fork');
}
check('แคว้นติดสภาพจากตำนาน', realmBad.length, `${lives} ชาติ ${[...new Set(realmBad)].join(',')}`);

// ทางเข้าจากเหตุการณ์ในชีวิต (B68d): บอทสายต่างโลกกดรับการ์ดชวนใบแรก
// อยู่ถึงอายุนัดแรก = เจอการ์ดชวน · กดรับแบบตายมีงานศพ · แบบหายตัวไม่มีงานศพ มีใบตามหาใบเดียว (B137)
// ปรโลกไม่มีการ์ดทางเกิด · เข้าต่างโลกแบบ fated · บอทสุ่มไม่เคยกดรับ
let entryBad = 0, entryLives = 0, entryGone = 0, declineBad = 0;
for (let i = 0; i < lives; i++) {
  let offers = 0, funeral = false, search = 0;
  const r = playLife(mixSeed(seed, 9500 + i), content, isekaiBot, (c) => {
    if (c.entry) offers++;
    if (c.funeral) funeral = true;
    if (c.id === GONE_SEARCH.id) search++;
  });
  if (r.age < (r.state.isekaiEntry?.[0]?.age ?? Infinity)) continue;
  // ได้ไปกลับ (B68m) ตรวจในด่านทริปข้างล่าง
  if (r.state.trips?.length) continue;
  entryLives++;
  const gone = !!ENTRY_EVENTS[r.state.isekaiVia]?.gone;
  if (gone) entryGone++;
  if (offers !== 1 || !r.state.flags.isekai_call || funeral === gone || search !== (gone ? 1 : 0)) {
    entryBad++;
    continue;
  }
  const af = startAfterlife(r.state);
  let paths = 0;
  for (let guard = 0; guard < 50 && !af.isekai; guard++) {
    const card = nextAfterCard(af);
    if (card.kind === 'path') paths++;
    if (card.choices?.length) chooseAfter(af, BOTS.สุ่ม(card, af.botRng, af));
  }
  if (paths || !af.isekai?.fated) entryBad++;
  if (playLife(mixSeed(seed, 9500 + i), content, BOTS.สุ่ม).state.flags.isekai_call) declineBad++;
}
check('การ์ดชวนในชีวิต กดรับ: ตาย = งานศพ · หายตัว = ใบตามหา + วาร์ปข้ามโลก', entryBad + (entryGone && entryGone < entryLives ? 0 : 1), `${entryLives} ชีวิต · หายตัว ${entryGone} · นัด ${ENTRY.bands.length} ช่วงวัย`);
check('บอทที่ไม่ประกาศ isekai ไม่เคยกดรับ', declineBad);

// อายุไทยจากการ์ดชวน (decisions isekai ข้อ 2): บอทกดรับทุกใบตายเร็วกว่าบอทปฏิเสธเฉลี่ยไม่เกิน N ปี
// คู่ seed ชีวิตเดียวกัน — บอทรับไม่ดึงเลขสุ่มกับการ์ดชวน ชีวิตจึงเดินเท่ากันจนถึงใบที่กดรับ ส่วนต่างมาจากการ์ดชวนล้วน
// N=60 เจ้าของเลือกจากค่าวัดบนตัวเกม 53.7–56.8 (เผื่อ ~3 ปี) · ชีวิตน้อยกว่านี้ seed เดียวแกว่งเกิน N ได้เอง
// --age-gap ตั้งเพดานชั่วคราวไว้ลองว่าด่านตกจริงเมื่อเพดานต่ำกว่าส่วนต่าง
const ENTRY_AGE_GAP = opt('age-gap', 60);
const ENTRY_AGE_LIVES = opt('age-lives', 300);
let accSum = 0, decSum = 0;
for (let i = 0; i < ENTRY_AGE_LIVES; i++) {
  const s = mixSeed(seed, 12000 + i);
  decSum += playLife(s, content, BOTS.สุ่ม).age;
  accSum += playLife(s, content, isekaiBot).age;
}
const entryAgeGap = (decSum - accSum) / ENTRY_AGE_LIVES;
console.log(`อายุไทยตอนจบ ${ENTRY_AGE_LIVES} คู่: ปฏิเสธการ์ดชวน ${(decSum / ENTRY_AGE_LIVES).toFixed(2)} · กดรับ ${(accSum / ENTRY_AGE_LIVES).toFixed(2)} · ส่วนต่าง ${entryAgeGap.toFixed(2)} ปี`);
check(`การ์ดชวน: บอทกดรับอายุไทยเฉลี่ยลดไม่เกิน ${ENTRY_AGE_GAP} ปี`, entryAgeGap > ENTRY_AGE_GAP ? 1 : 0, `ส่วนต่าง ${entryAgeGap.toFixed(2)} ปี`);

// ไปกลับกลางชีวิต (B68m): การ์ดประตูได้กลับทุกครั้ง · การ์ดหายตัวได้กลับบางที · การ์ดตายไม่เคย
// ทริปจบแบบกลับบ้าน = ชีวิตไทยเดินต่อ อายุร่างกายนับปีต่างโลก · ตายในต่างโลก = หายตัว ไม่มีงานศพ มีใบตามหา (B137) · เวลาไทยผ่านไปตามที่ทอย
// seed เดิมผลเดิม + เล่นซ้ำจากลำดับปุ่ม (แบบเซฟ) ได้การ์ดเดิม · การ์ดทริปไม่เผยบุญบาป · โลกจำจากทริปลงผังตระกูลชาติไทย
let tripLives = 0, tripHome = 0, tripLost = 0, tripFail = 0, tripReplayBad = 0, tripLeak = 0, tripCards = 0, tripLoreBad = 0;
const rollBad = Object.keys(ENTRY_EVENTS).filter((id) => {
  const e = ENTRY_EVENTS[id];
  const got = Array.from({ length: 200 }, (_, k) => !!tripRoll(mixSeed(seed, k), id));
  return e.trip ? got.includes(false) : e.gone ? !got.includes(true) || !got.includes(false) : got.includes(true);
});
check('ทอยทริป: ประตูกลับเสมอ · หายตัวกลับบางที · ตายไม่กลับ', rollBad.length, rollBad.join(' '));
const tripTrace = (s, picks = null) => {
  const out = [], used = [];
  const replay = (f) => (card, rng, h) => {
    const k = picks ? picks[used.length] : f(card, rng, h);
    used.push(k);
    return k;
  };
  const bot = Object.assign(replay(isekaiBot), { isekai: true, trip: replay((card, rng) => {
    const open = card.choices.map((_, k) => k).filter((k) => !card.locked?.[k]);
    return open[Math.floor(rng.next() * open.length)];
  }) });
  const r = playLife(s, content, bot, (c) => out.push(JSON.stringify(c)));
  return { r, out, used };
};
for (let i = 0; i < lives * 10; i++) {
  const s = mixSeed(seed, 9700 + i);
  const a = tripTrace(s);
  const t = a.r.state.trips ?? [];
  if (!t.length) continue;
  tripLives++;
  const b = tripTrace(s);
  const c = tripTrace(s, a.used);
  if (b.out.join('\n') !== a.out.join('\n') || c.out.join('\n') !== a.out.join('\n')) tripReplayBad++;
  for (const x of a.out) {
    const card = JSON.parse(x);
    if (!card.trip) continue;
    tripCards++;
    tripLeak += leakOf(card);
  }
  const st = a.r.state;
  for (const x of t) {
    // ทริปกลับเมื่อผู้เล่นเลือกบนการ์ดทางกลับ (B154) ไม่มีปีกลับตายตัวให้เทียบ
    if (x.years < 0) tripFail++;
    if (x.home) tripHome++;
  }
  const lost = t.at(-1).home ? 0 : 1;
  tripLost += lost;
  // หายตัวต้องเป็นทริปสุดท้าย · ชีวิตที่กลับบ้านครบอายุร่างกาย ≥ อายุไทย · การ์ดกลับบ้านมีทุกทริปที่กลับ
  if (t.slice(0, -1).some((x) => !x.home) || (lost && !st.tripLost) || (!lost && st.tripLost) || (st.away ?? 0) < 0) tripFail++;
  if (a.out.filter((x) => x.includes('"trip":true') && x.includes('"kind":"result"')).length !== t.filter((x) => x.home).length) tripFail++;
  if (lost && (a.out.some((x) => x.includes('"funeral":true')) || a.out.filter((x) => x.includes(`"id":"${GONE_SEARCH.id}"`)).length !== 1)) tripFail++;
  // แถวทริปที่มีของให้โลกจำ อ่านกลับได้จาก isekaiWorldLore
  const want = t.filter((x) => x.lore);
  const got = isekaiWorldLore([{ trips: t }]);
  if (want.some((x) => !x.lore.ids.every((id) => got[x.lore.world]?.includes(id)))) tripLoreBad++;
}
check('ไปกลับกลางชีวิต: กลับบ้านเดินต่อ · ตายในต่างโลกหายตัว + ใบตามหา ไม่มีงานศพ', tripFail + (tripLives && tripHome ? 0 : 1), `${tripLives} ชีวิต · กลับ ${tripHome} · หายตัว ${tripLost}`);
check('ทริป seed เดิมผลเดิม + เล่นซ้ำจากลำดับปุ่ม', tripReplayBad);
check('การ์ดทริปไม่เผยบุญบาป', tripLeak, `${tripCards.toLocaleString('en-US')} การ์ด`);
check('โลกจำจากทริปอ่านกลับได้', tripLoreBad);

// ค่าจริงสะท้อนกลับ (B136): ปีที่ทุ่มเทสะท้อน LINK.tick ของอัตราผลการ์ด (ค่าที่ไม่ชนเพดาน) · ทริปกลับบ้านเขียนค่าจริงลงชีวิตไทย + เงินทางเดียว
// ทริปตายนับแค่เงิน · ชาติที่ไม่มี real ไม่แตะอะไร
const REAL0 = { stats: { health: 50, happiness: 50, knowledge: 50, relations: 50, network: 50 }, money: 0, unit: 1000, age: 30 };
let linkTickBad = 0, linkTicks = 0;
for (let i = 0; i < lives; i++) {
  const isk = startIsekai({ ...setup(i), real: REAL0 });
  for (let guard = 0; guard < CARD_CAP; guard++) {
    const st0 = { ...(isk.st ?? {}) }, r0 = isk.st && JSON.parse(JSON.stringify(isk.real));
    const card = nextIsekaiCard(isk);
    if (card.step === 'end') break;
    // ตาที่ย้อนเวลาเมื่อตายตั้ง HP หลังปีเดินจบ ไม่ใช่ผลของการทุ่มเท ⇒ ข้าม
    if (card.step === 'tick' && r0 && !card.sys?.includes('ย้อนเวลา')) {
      linkTicks++;
      // HP กับพลังลงสุขภาพทั้งคู่ ตามลำดับคีย์ของ isk.st · ชนเพดาน 0–100 ทีละขั้น
      const c01 = (v) => Math.max(0, Math.min(100, v));
      const want = JSON.parse(JSON.stringify(r0));
      for (const k of Object.keys(isk.st)) {
        const d = (isk.st[k] - st0[k]) * LINK.tick;
        if (k === 'hp') want.stats.health = c01(want.stats.health + d);
        else if (k === 'gold') want.money += (d * want.unit) / LINK.gold;
        else if (ISEKAI_LINK[k]) want.stats[ISEKAI_LINK[k]] = c01(want.stats[ISEKAI_LINK[k]] + d * LINK.div);
      }
      if (Math.abs(isk.real.money - want.money) > 1e-6 || Object.keys(want.stats).some((w) => Math.abs(isk.real.stats[w] - want.stats[w]) > 1e-9)) linkTickBad++;
    }
    if (card.choices.length) chooseIsekai(isk, BOTS.สุ่ม(card, makeRng(mixSeed(seed, i * 977 + guard))));
  }
}
const settle = (home) => {
  const st = { money: 1000, health: 40, happiness: 40, knowledge: 40, relations: 40, network: 40 };
  tripSettle(st, { home, trip: { money0: 500 }, real: { money: 800, stats: { health: 90, happiness: 10, knowledge: 120, relations: 55, network: 60 } } });
  return st;
};
const home = settle(true), lost = settle(false), none = { money: 1000, health: 40 };
tripSettle(none, { home: true, trip: {}, real: null });
const settleBad = (home.money !== 1300 || home.health !== 90 || home.knowledge !== 100 ? 1 : 0) + (lost.money !== 1300 || lost.health !== 40 ? 1 : 0) + (none.money !== 1000 ? 1 : 0) + ('gold' in tripCarry({ st: { fame: 10 }, know: { a: 1 } }) ? 1 : 0);
check('ค่าจริงสะท้อนกลับ: ปีที่ทุ่มเท 1/4 · ทริปกลับเขียนค่าจริง เงินทางเดียว · ทริปตายนับแค่เงิน', linkTickBad + settleBad + (linkTicks ? 0 : 1), `${linkTicks.toLocaleString('en-US')} ตา`);
// ทริปหาย (ตายในต่างโลก) ราว 1 ใน 90 ทริป — ลูปข้างบนอาจไม่เจอสักชีวิต ⇒ ไล่ seed ต่อจนเจอ 5 ชีวิต แล้วตรวจว่าไม่มีงานศพ มีใบตามหาใบเดียว (B137)
let lostSeen = 0, lostBad = 0;
const tripBot = Object.assign((c, r, h) => isekaiBot(c, r, h), { isekai: true, trip: (card, rng) => {
  const open = card.choices.map((_, k) => k).filter((k) => !card.locked?.[k]);
  return open[Math.floor(rng.next() * open.length)];
} });
for (let i = 0; i < lives * 200 && lostSeen < 5; i++) {
  let funeral = 0, search = 0;
  const r = playLife(mixSeed(seed, 9700 + i), content, tripBot, (c) => {
    if (c.funeral) funeral++;
    if (c.id === GONE_SEARCH.id) search++;
  });
  if (!r.state.tripLost) continue;
  lostSeen++;
  if (funeral || search !== 1) lostBad++;
}
check('ทริปหาย: ไม่มีงานศพ · ใบตามหาใบเดียว', lostBad + (lostSeen ? 0 : 1), `${lostSeen} ชีวิต`);

// คำกรรมที่ส่งต่อ (B137): การ์ดส่งต่อบอกคำตามบุญ+บาปที่ติดตัวไปจริง ไม่ใช่สัดส่วนที่สุ่ม · บัญชีว่าง = แทบไม่มี
let carryBad = 0;
const carryWords = new Set();
for (let i = 0; i < lives; i++) {
  const { state } = playLife(mixSeed(seed, 9900 + i), content, BOTS.สุ่ม);
  const af = startAfterlife(state);
  for (let guard = 0; guard < 200; guard++) {
    const card = nextAfterCard(af);
    if (card.kind === 'carry') {
      const l = af.heir.ledger;
      const want = CARRY_WORDS.find(([cut]) => l.merit + l.sin < cut)?.[1] ?? 'มาก';
      carryWords.add(want);
      if (!card.text.includes(`ติดตัวไปครั้งนี้${want} `)) carryBad++;
    }
    if (card.choices?.length) chooseAfter(af, BOTS.สุ่ม(card, af.botRng, af));
    if (card.done) break;
  }
}
const carryCtl = carryAmount({ kept: 0, carried: 0.7 }) === 'แทบไม่มี' && carryAmount({ carried: 0.7 }) === 'มาก' ? 0 : 1;
check('คำกรรมที่ส่งต่ออ่านขนาดกรรมจริง', carryBad + carryCtl, `${lives} ชีวิต · คำที่เจอ ${[...carryWords].join(' ')}`);

// ตัวควบคุม: ตัววัดต้องจับของเสียที่ปลูกไว้ได้ — ไม่งั้นด่านผ่านเพราะวัดไม่เป็น
const ctl = [
  ['รั่วจาก key', leakOf({ text: 'ก', status: { karma: 0.3 } }) > 0],
  ['รั่วจากข้อความ', leakOf({ text: 'ได้บุญ +5' }) > 0],
  ['รั่วความรู้ซ่อน', leakOf({ text: 'ก', know: { food: 10 } }) > 0],
  ['ข้อความทำบุญปกติไม่นับรั่ว', leakOf({ text: 'คนที่บ้านทำบุญให้คุณทุกวันพระ' }) === 0],
  ['HP ทะลุเพดาน', rangeOf({ hp: 101, goal: 0, gold: 0, fame: 0, str: 1, mag: 1, cha: 1, luk: 1 }) > 0],
  ['ทองติดลบ', rangeOf({ hp: 50, goal: 0, gold: -1, fame: 0, str: 1, mag: 1, cha: 1, luk: 1 }) > 0],
  // ตัดอายุตายจริงของทีละเผ่าเหลือครึ่ง ด่านต้องชี้เผ่านั้นเพิ่มเผ่าเดียว
  ['เผ่าตายเร็วผิดช่วง', Object.keys(CONT_RACES).every((r) => raceAgeOut({ ...raceAges, [r]: (raceAges[r] ?? []).map((a) => a / 2) }).join() === Object.keys(CONT_RACES).filter((x) => x === r || raceOut.includes(x)).join())],
];
check('ตัวควบคุม', ctl.filter(([, ok]) => !ok).length, ctl.filter(([, ok]) => !ok).map(([k]) => k).join(' '));

for (const r of rows) console.log(r);
console.log(fail.length ? `\nตก ${fail.length} ด่าน` : '\nผ่านทุกด่าน');
process.exit(fail.length ? 1 : 0);
