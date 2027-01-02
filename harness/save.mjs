// เซฟภาพถ่ายสถานะ (B128): เล่นถึงกลางทาง → snapshot → restore → เล่นต่อด้วยปุ่มเดิม ต้องได้รอยการเล่นเท่าเล่นรวด
// ทุกบอท · ทั้งชีวิตและระหว่างชาติ · ตัวควบคุม: restore แล้วเลื่อนตัวสุ่ม 1 ครั้ง ต้องจับได้ว่าไม่เท่า
import { createHash } from 'node:crypto';
import { newLife, nextCard, choose, startAfterlife, nextAfterCard, chooseAfter, mixSeed, makeRng, snapshot, restore, repairLife, RESULT_TAGS } from '../src/engine/index.mjs';
import { RESULT_STATS } from '../src/engine/results.mjs';
import { loadContent, loadResultChoices } from '../src/node/load.mjs';
import { isResultKey } from '../src/node/lint/results.mjs';
import { BOTS } from './bots.mjs';
import { setAfterlifeHold, afterlifeHeld } from '../src/engine/dlc.mjs';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? Number(process.argv[i + 1]) : d; };
const n = arg('--n', 120), seed = arg('--seed', 1);
const content = loadContent();
// การ์ดฉากระหว่างชาติที่โหลดคืนจากเซฟ (ไม่นับรอบตัวควบคุม)
const scenes = { story: 0, loop: 0 };

// เล่นทั้งชีวิตต่อด้วยระหว่างชาติ · cut = ลำดับการ์ดที่จะ snapshot/restore ก่อนกด · nudge = ตัวควบคุมเลื่อนตัวสุ่มหลัง restore
// ct = เนื้อหาที่เล่น · rcAt = ลำดับการ์ดผลมีตัวเลือกใบแรก (343) · rcKept = โหลดตรงการ์ดนั้นแล้วตัวเลือกยังอยู่
function run(s, bot, cut = -1, nudge = false, sizes = null, ct = content) {
  const h = createHash('sha256');
  const bRng = makeRng(s ^ 0x5bd1e995);
  let root = { st: newLife(s, ct), af: null };
  let i = 0, rcAt = -1, rcKept = false, loopAt = -1;
  const hop = (card) => {
    if (i++ !== cut) return card;
    const text = snapshot({ ...root, card }, ct);
    sizes?.push(text.length);
    const back = restore(text, ct);
    const stale = !back.af && repairLife(back.st, back.card);
    if (back.card.kind === 'result' && back.card.choices?.length) rcKept = !stale && !!back.st.pending?.res;
    if (nudge) (back.af ? back.af.rng : back.st.rng).next();
    else if (back.card.kind === 'scene') scenes[back.card.scene === 'loop' ? 'loop' : 'story']++;
    root = { st: back.st, af: back.af };
    return back.card;
  };
  for (;;) {
    const card = hop(nextCard(root.st));
    if (rcAt < 0 && card.kind === 'result' && card.choices?.length) rcAt = i - 1;
    h.update(JSON.stringify(card) + root.st.money.toFixed(6));
    if (card.kind === 'death') break;
    if (card.choices?.length) choose(root.st, bot(card, bRng, root.st));
  }
  root.af = startAfterlife(root.st);
  for (let g = 0; g < 400; g++) {
    const card = hop(nextAfterCard(root.af));
    if (loopAt < 0 && card.scene === 'loop') loopAt = i - 1;
    h.update(JSON.stringify(card));
    if (card.choices?.length) chooseAfter(root.af, bot(card, root.af.botRng, root.af));
    if (card.done) break;
  }
  return { hash: h.digest('hex'), cards: i, rcAt, rcKept, loopAt };
}

const fail = [];
const sizes = [];
let pairs = 0, ctlCaught = 0, ctlRuns = 0;
// สองรอบ: ตามค่าที่เกมตั้งไว้ (ผู้เล่นเจอตอนนี้) แล้วปลดฉากระหว่างชาติ — การ์ดฉากต้องเซฟ/โหลดได้ก่อนเปิดคืน
const held = afterlifeHeld();
for (const lifted of [false, true]) {
if (lifted) setAfterlifeHold(false);
for (const [name, bot] of Object.entries(BOTS)) {
  for (let k = 0; k < n / Object.keys(BOTS).length; k++) {
    const s = mixSeed(seed, k);
    const base = run(s, bot);
    // จุดตัด: ต้นชีวิต · กลาง · ช่วงระหว่างชาติ (การ์ดท้าย ๆ) · การ์ดวงใบแรก (ท้ายชีวิตมีร้านบุญต่อวง จุดท้าย ๆ จึงไม่ตกในวง)
    for (const cut of [5, Math.floor(base.cards / 2), base.cards - 3, ...(base.loopAt < 0 ? [] : [base.loopAt])]) {
      const got = run(s, bot, cut, false, sizes);
      pairs++;
      if (got.hash !== base.hash) fail.push(`${lifted ? 'ปลด · ' : ''}${name} seed ${s} ตัดที่การ์ด ${cut}/${base.cards}`);
    }
    if (k < 3) {
      ctlRuns++;
      // ตัดต้นชีวิต: จุดกลางอาจตกปลายชีวิตที่ตายเพราะสุขภาพหมด (ไม่อ่านตัวสุ่มอีก) ตัวควบคุมจะจับไม่ได้ทั้งที่เซฟพังจริง
      if (run(s, bot, 5, true).hash !== base.hash) ctlCaught++;
    }
  }
}
console.log(`การ์ดฉากที่โหลดคืน (${lifted ? 'ปลด' : 'ตามเกมตอนนี้'}): เรื่องเล่า ${scenes.story} · วง ${scenes.loop}`);
}
setAfterlifeHold(held);
// ตัวควบคุม: รอบปลดต้องตัดโดนการ์ดฉากทั้งสองกลุ่ม ไม่งั้นรอบนั้นไม่ได้วัดอะไร
const uncovered = [];
if (!(scenes.story > 0)) uncovered.push('ไม่มีการ์ดฉากเรื่องเล่าที่โหลดคืน');
if (!(scenes.loop > 0)) uncovered.push('ไม่มีการ์ดฉากวงที่โหลดคืน');
// เนื้อหาเปลี่ยนระหว่างเซฟกับโหลด (จำลอง bump): ตัดการ์ดที่ค้างอยู่ออกจากเนื้อหา + ตัวเลือกการ์ดอื่นถูกลบหนึ่งทาง → ต้องเล่นต่อจนตายได้ ไม่พัง
let bumped = 0, bumpFail = 0, hadPending = 0;
for (let k = 0; k < 30; k++) {
  const st0 = newLife(mixSeed(seed + 7, k), content);
  const bRng = makeRng(k);
  let card = nextCard(st0);
  for (let t = 0; t < 40 && card.kind !== 'death'; t++) {
    if (card.choices?.length) choose(st0, BOTS.สุ่ม(card, bRng, st0));
    card = nextCard(st0);
  }
  const text = snapshot({ st: st0, af: null, card }, content);
  const gone = st0.pending?.id;
  if (gone) hadPending++;
  const next = { ...content, events: content.events.filter((e) => e.id !== gone) };
  try {
    const back = restore(text, next);
    let c = repairLife(back.st, back.card) ? nextCard(back.st) : back.card;
    for (let t = 0; t < 2000 && c.kind !== 'death'; t++) {
      if (c.choices?.length) choose(back.st, BOTS.สุ่ม(c, bRng, back.st));
      c = nextCard(back.st);
    }
    if (c.kind !== 'death') throw new Error('ไม่ถึงการ์ดตาย');
    bumped++;
  } catch (e) {
    bumpFail++;
    if (bumpFail <= 3) console.log('bump:', gone, e.message);
  }
}
console.log(`เนื้อหาเปลี่ยนแล้วโหลด (การ์ดที่ค้างถูกลบ) เล่นต่อจนตาย ${bumped}/${bumped + bumpFail} (มีการ์ดค้างที่ถูกลบ ${hadPending})`);
if (bumpFail) fail.push('bump');
// การ์ดผลมีตัวเลือก (343): ชุดทดสอบเติมทุกหมวด → เซฟตอนการ์ดผลมีปุ่มค้างบนจอ โหลดแล้วเล่นต่อต้องเท่าเล่นรวด
// + ชุดหายจากเนื้อหาระหว่างเซฟกับโหลด ต้องกดตัวเลือกเดิมได้ (pending เก็บตัวเลือกดิบ) แล้วเล่นต่อจนตาย
const rc = loadResultChoices(content.events, 'content-fixtures/harness/result-choices/result-choices.yaml');
const one = Object.values(rc.sets)[0];
for (const k of RESULT_TAGS.flatMap((t) => [t, ...RESULT_STATS.map((x) => `${t}/${x}`)]).filter(isResultKey)) rc.sets[k] ??= one;
const rcContent = { ...content, resultChoices: rc };
const noSets = { ...content, resultChoices: { sets: {}, cards: {} } };
let rcPairs = 0, rcMiss = 0, rcGone = 0;
for (let k = 0; k < 20; k++) {
  const s = mixSeed(seed + 11, k);
  const base = run(s, BOTS.สุ่ม, -1, false, null, rcContent);
  if (base.rcAt < 0) continue;
  const got = run(s, BOTS.สุ่ม, base.rcAt, false, null, rcContent);
  rcPairs++;
  if (got.hash !== base.hash || !got.rcKept) rcMiss++;
  // ชุดหาย: เล่นถึงการ์ดผลใบนั้น · เซฟ · โหลดด้วยเนื้อหาไม่มีชุด
  const st0 = newLife(s, rcContent);
  const bRng = makeRng(s ^ 0x5bd1e995);
  let card = nextCard(st0);
  for (let t = 0; t < base.rcAt; t++) {
    if (card.choices?.length) choose(st0, BOTS.สุ่ม(card, bRng, st0));
    card = nextCard(st0);
  }
  try {
    if (card.kind !== 'result' || !card.choices?.length) throw new Error(`การ์ดที่ ${base.rcAt} ไม่ใช่การ์ดผลมีตัวเลือก`);
    const back = restore(snapshot({ st: st0, af: null, card }, rcContent), noSets);
    if (repairLife(back.st, back.card)) throw new Error('ซ่อมทิ้งการ์ดผลที่ค้าง');
    choose(back.st, BOTS.สุ่ม(back.card, bRng, back.st));
    if (back.st.log.at(-1)?.id !== 'result') throw new Error('กดแล้วไม่ลงบันทึกการ์ดผล');
    let c = nextCard(back.st);
    for (let t = 0; t < 2000 && c.kind !== 'death'; t++) {
      if (c.choices?.length) choose(back.st, BOTS.สุ่ม(c, bRng, back.st));
      c = nextCard(back.st);
    }
    if (c.kind !== 'death') throw new Error('ไม่ถึงการ์ดตาย');
  } catch (e) {
    rcGone++;
    if (rcGone <= 3) console.log('rc-gone:', s, e.message);
  }
}
console.log(`การ์ดผลมีตัวเลือก: เซฟตอนค้างแล้วเล่นต่อ ${rcPairs} คู่ · ไม่เท่าเล่นรวด/ตัวเลือกหาย ${rcMiss} · ชุดหายแล้วโหลดพัง ${rcGone}`);
if (rcMiss || rcGone) fail.push('result-choices');
if (rcPairs < 10) fail.push(`result-choices: เจอการ์ดผลมีตัวเลือกแค่ ${rcPairs}/20 ชีวิต`);
sizes.sort((a, b) => a - b);
const kb = (x) => (x / 1024).toFixed(1);
console.log(`เซฟกลางทางแล้วเล่นต่อ ${pairs} คู่ · ไม่เท่าเล่นรวด ${fail.length}${fail.length ? ' · ' + fail.slice(0, 5).join(' · ') : ''}`);
if (uncovered.length) console.log(`ด่านยังไม่ได้วัด · ${uncovered.join(' · ')}`);
console.log(`ขนาดเซฟ มัธยฐาน ${kb(sizes[Math.floor(sizes.length / 2)])} KB · p95 ${kb(sizes[Math.floor(sizes.length * 0.95)])} KB · สูงสุด ${kb(sizes.at(-1))} KB`);
console.log(`ตัวควบคุม (เลื่อนตัวสุ่มหลังโหลด) จับได้ ${ctlCaught}/${ctlRuns}`);
const ok = !fail.length && !uncovered.length && ctlCaught === ctlRuns;
console.log(ok ? 'ผ่าน' : 'ตก');
process.exit(ok ? 0 : 1);
