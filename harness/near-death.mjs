// harness เฉียดตาย + โกงความตายถูกเรียกตัว (B153): บอทสุ่มเล่นเนื้อหาจริง
// ด่าน: เฉียดตาย ≤1 ครั้งต่อชีวิต · สัดส่วนชีวิตที่ถึง 30 แล้วเคยเฉียดตายอยู่ในกรอบ · ทริปออกการ์ดครบลำดับ near → visit → คำใบ้
// · ถือธง cheat_death ตั้งแต่เกิด ⇒ ถูกเรียกตัวทุกชีวิต และตายอายุเดียว สาเหตุเดียวกับชีวิตเดียวกันที่ไม่ถือธง
// · การ์ดศาลไม่เผยบัญชี (ชุดเดียวกับ harness/isekai)
// อายุตาย/ทางเดินชีวิตเท่าฐานรายชีวิตตรวจด้วย life-hash เทียบต้นไม้ฐาน — ที่นี่ตรวจได้แค่ภายในต้นไม้เดียว
// ตัวควบคุม: --ctl-flag-age ⇒ ธงติดตอน 30 แทนแรกเกิด ชีวิตที่ตายก่อน 30 ต้องไม่ถูกเรียกตัว (ตัวนับ summons ต้องลดลง)
import { playLife, newLife, mixSeed, NEAR_DEATH, hintLevel, brahmaBound, courtCard, setAfterlifeHold } from '../src/engine/index.mjs';
import { loadContent } from '../src/node/load.mjs';
import { random } from './bots.mjs';

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? Number(args[i + 1]) : def;
};
const n = opt('n', 20000);
const seed = opt('seed', 1);
// เป้าสัดส่วนชีวิตที่ถึง 30 แล้วเคยเฉียดตาย (ค่าตั้งของเกม)
const TARGET = [0.03, 0.08];
// ปรโลกถูกพักไว้ใน engine (AFTERLIFE_HOLD) — ไม่ปิด ก็ไม่มีเฉียดตายให้ตรวจเลย
setAfterlifeHold(false);
const content = loadContent();
// ชั้นต้องคิดแบบเดียวกับ courtCard — คนมุ่งพรหมได้ชุดสว่างสุดแม้บัญชีบุญยังไม่ถึง
const levelOf = (st) => hintLevel(st.ledger, brahmaBound(st));

const LEAK = /ledger|merit|sin|karma|byCat|broken|omenTone|omenAge|^joy$|^wit$|^inner$|^know$|^knowLast$/i;
const LEAK_TEXT = /(บุญ|บาป)\s*[+\-−]?\s*\d/;
function* keys(v) {
  if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) {
    if (!Array.isArray(v)) yield k;
    yield* keys(x);
  }
}
function* strings(v) {
  if (typeof v === 'string') yield v;
  else if (v && typeof v === 'object') for (const x of Object.values(v)) yield* strings(x);
}
const leakOf = (card) => [...keys(card)].filter((k) => LEAK.test(k)).length + [...strings(card)].filter((s) => LEAK_TEXT.test(s)).length;

let reach30 = 0, near30 = 0, nearLives = 0, twice = 0, badOrder = 0, leaks = 0, courtCards = 0, wrongCause = 0, wrongLevel = 0;
const levels = {};
const base = [];
const cardFlag = [], cardSummons = new Set();
for (let i = 0; i < n; i++) {
  let near = 0;
  const seq = [];
  const r = playLife(mixSeed(seed, i), content, random, (card, st) => {
    if (card.kind === 'death') return;
    if (card.court) {
      courtCards++;
      leaks += leakOf(card);
      // ใบ summons ของชีวิตที่ได้ธงจากการ์ดเอง ไม่ใช่ทริปเฉียดตาย — นับแยกที่ด่านธงจากการ์ด
      if (card.court === 'summons') { cardSummons.add(i); return; }
      seq.push(card.id === 'court_hint' ? 'hint' : card.id.startsWith('near_') ? 'near' : 'visit');
      if (card.id.startsWith('near_')) {
        near++;
        const ev = content.events.find((e) => e.id === card.id);
        if (ev.near !== st.court.near) wrongCause++;
      }
      if (card.id === 'court_hint') {
        const lv = levelOf(st);
        levels[lv] = (levels[lv] ?? 0) + 1;
        if (!content.nearHints[lv].includes(card.text)) wrongLevel++;
      }
    }
  });
  const st = r.state;
  if (near > 1) twice++;
  if (st.nearDeath != null) {
    nearLives++;
    if (seq.join(' ') !== 'near visit hint') badOrder++;
  } else if (seq.length) badOrder++;
  if (r.age >= 30) {
    reach30++;
    if (st.nearDeath != null) near30++;
  }
  base.push({ age: r.age, cause: st.cause });
  if (st.flags.cheat_death) cardFlag.push(i);
}

// ธงจากการ์ดจริง (ใบ 206): บอทสุ่มกดตัวเลือกที่ตั้ง cheat_death เอง ⇒ ถูกเรียกตัวทุกชีวิต · ชีวิตเดียวกันบนเนื้อหาที่ตัวเลือกพวกนั้นไม่ตั้งธง ต้องตายอายุ+สาเหตุเดิมและไม่ไปศาล
const setsCheat = (c) => (c.sets_flags ?? []).includes('cheat_death');
const noCheat = { ...content, events: content.events.map((e) => (e.choices?.some(setsCheat) ? { ...e, choices: e.choices.map((c) => (setsCheat(c) ? { ...c, sets_flags: c.sets_flags.filter((f) => f !== 'cheat_death') } : c)) } : e)) };
const setterChoices = content.events.flatMap((e) => (e.choices ?? []).filter(setsCheat).map((c) => `${e.id}#${c.id}`));
let cardMiss = 0, cardMoved = 0;
for (const i of cardFlag) {
  if (!cardSummons.has(i)) cardMiss++;
  let court = false;
  const r = playLife(mixSeed(seed, i), noCheat, random, (card) => { if (card.court === 'summons') court = true; });
  if (court || r.age !== base[i].age || r.state.cause !== base[i].cause) cardMoved++;
}

// ใบ 109: ดันสองเล่มให้ถึงเกณฑ์ก่อนใบคำใบ้ ⇒ ต้องได้ข้อความระดับ both
let bothSeen = 0, bothBad = 0;
for (let i = 0; i < n && bothSeen < 50; i++) {
  playLife(mixSeed(seed, i), content, random, (card, st) => {
    if (card.court !== 'visit') return;
    if (card.id !== 'court_hint') Object.assign(st.ledger, { sin: 30, merit: 60 });
    else {
      bothSeen++;
      if (!content.nearHints.both.includes(card.text)) bothBad++;
    }
  });
}

const flagAge = args.includes('--ctl-flag-age') ? 30 : 0;
let summoned = 0, summonsMiss = 0, ageMoved = 0, summonsLeak = 0;
for (let i = 0; i < n; i++) {
  const s = mixSeed(seed, i);
  const st = newLife(s, content);
  if (!flagAge) st.flags.cheat_death = true;
  let seen = false;
  const r = playLife(s, content, random, (card, x) => {
    if (flagAge && x.age >= flagAge) x.flags.cheat_death = true;
    if (card.court === 'summons') {
      seen = true;
      summonsLeak += leakOf(card);
    }
  }, st);
  if (seen) summoned++;
  else summonsMiss++;
  if (r.age !== base[i].age || r.state.cause !== base[i].cause) ageMoved++;
}

// บอทสุ่มแทบไม่ได้คนมุ่งพรหมที่เฉียดตาย จึงบังคับ 1 ชีวิต: ภาวนาถึงเกณฑ์ บุญยังไม่ถึงเกณฑ์เทวดา
const bound = playLife(mixSeed(1, 1071), content, random).state;
Object.assign(bound.ledger, { sin: 0, merit: 10, byCat: { bhavana: 6 } });
Object.assign(bound, { bhavanaIn: 0, religion: 'พุทธ', court: { mode: 'visit', steps: ['hint'], i: 0, wait: false } });
const boundText = courtCard(bound).text;
const boundLevel = levelOf(bound);

const pct = (a, b) => `${((100 * a) / Math.max(1, b)).toFixed(2)}%`;
const share = near30 / Math.max(1, reach30);
let fail = 0;
const check = (name, ok, detail) => {
  if (!ok) fail++;
  console.log(`${ok ? 'ผ่าน' : 'ตก  '} ${name} · ${detail}`);
};
console.log(`[near-death] n ${n} seed ${seed} · band ${NEAR_DEATH.band} · minAge ${NEAR_DEATH.minAge}`);
check('เฉียดตาย ≤1 ครั้งต่อชีวิต', twice === 0, `เกิน 1 ครั้ง ${twice} ชีวิต · เคยเฉียดตาย ${nearLives} ชีวิต`);
check(`สัดส่วนเฉียดตายในชีวิตที่ถึง 30 อยู่ในกรอบ ${TARGET.map((x) => `${x * 100}%`).join('–')}`, share >= TARGET[0] && share <= TARGET[1], `${near30}/${reach30} = ${pct(near30, reach30)}`);
check('ทริปเฉียดตายออกครบลำดับ near → visit → คำใบ้', badOrder === 0, `ผิดลำดับ ${badOrder} · ใบ near สาเหตุไม่ตรง ${wrongCause} · ระดับคำใบ้ ${JSON.stringify(levels)}`);
check('ชั้นคำใบ้ที่นับตรงกับข้อความบนการ์ด', wrongLevel === 0 && content.nearHints[boundLevel].includes(boundText), `ไม่ตรง ${wrongLevel} ใบ · ตัวอย่างคนมุ่งพรหมนับ ${boundLevel}`);
check(`ได้ธงจากการ์ด (${setterChoices.join(' · ') || 'ไม่มีตัวเลือกตั้งธง'}) ⇒ ถูกเรียกตัวทุกชีวิต`, setterChoices.length > 0 && cardFlag.length > 0 && cardMiss === 0, `${cardFlag.length - cardMiss}/${cardFlag.length}`);
check('ได้ธงจากการ์ดแล้วตายอายุ+สาเหตุเดิม', cardMoved === 0, `ต่างจากชีวิตเดียวกันที่ตัวเลือกไม่ตั้งธง ${cardMoved}/${cardFlag.length}`);
check('สองเล่มถึงเกณฑ์ ⇒ คำใบ้บอกว่ามีทั้งสองทาง', bothSeen > 0 && bothBad === 0, `ตรง ${bothSeen - bothBad}/${bothSeen}`);
check('การ์ดศาลไม่เผยบัญชี', leaks + summonsLeak === 0, `${leaks + summonsLeak} จุด · การ์ดศาล ${courtCards}`);
if (flagAge) {
  console.log(`ตัวควบคุม: ธงติดตอน ${flagAge} · ถูกเรียกตัว ${summoned}/${n} (ต้องน้อยกว่า n) · ตายต่างจากไม่ถือธง ${ageMoved}`);
  check('ตัวควบคุมจับได้', summoned < n, `ไม่ถูกเรียกตัว ${summonsMiss}`);
} else {
  check('ถือธง cheat_death ⇒ ถูกเรียกตัวทุกชีวิต', summonsMiss === 0, `${summoned}/${n}`);
  check('ถูกเรียกตัวแล้วตายอายุ+สาเหตุเดิม', ageMoved === 0, `ต่างจากชีวิตเดียวกันที่ไม่ถือธง ${ageMoved}`);
}
console.log(fail ? `ตก ${fail} ข้อ` : 'ผ่านทั้งหมด');
process.exit(fail ? 1 : 0);
