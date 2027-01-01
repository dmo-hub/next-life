// งานหนึ่งชิ้นของ harness เต็ม: บอทหนึ่งตัว × seed หนึ่งชุด × n ชีวิต (เล่นต่อถึงระหว่างชาติ) แล้วคืนผลรวม
// แยก worker ต่อชิ้นเพราะ 20,000 ชีวิตใช้ราวนาทีครึ่งต่อชิ้น — 12 ชิ้นต่อกันเกิน 15 นาที
import { parentPort, workerData } from 'node:worker_threads';
import { playLife, playAfterlife, mixSeed, newLife, overlapPlan, OVERLAP_PLAN, OVERLAP_STAGE_MIN } from '../src/engine/index.mjs';
import { loadContent } from '../src/node/load.mjs';
import { mergedLines } from '../src/ui/merged.mjs';
import { BOTS } from './bots.mjs';
import { addGroup, groupKey, cardsInRange, reachChain, CHAIN_ROOTS } from './gates.mjs';
import { setAfterlifeHold } from '../src/engine/dlc.mjs';
// ความครอบคลุมนับการ์ดระหว่างชาติ · วัดชุดเต็ม (ปิด hold ds05)
setAfterlifeHold(false);

// stage > 0 = ชุดตระกูลค่าซ้อนทับสูง: ชีวิตเดียวกันแต่เกิดมาในขั้นนั้น (ค่าเริ่มของขั้น + ตารางนัดการ์ดซ้อน)
const { bot, seed, n, stage = 0 } = workerData;
const content = loadContent();
const era = content.era;
const INDEX = new Map(content.events.map((e, i) => [e.id, i]));
// การ์ดทั้งโซ่ซ้อนทับ (ใบนัด + ใบตาม) ไม่นับในเป้าแฟนตาซี · โควตาซ้อนนับเฉพาะใบในตารางนัด (ดันเจียน 1 รอบ = 1 ใบ)
const OVERLAP_CHAIN = reachChain(content.events, CHAIN_ROOTS.overlap).events;
const STAT_KEYS = ['health', 'happiness', 'knowledge', 'relations', 'network'];

const inc = (m, k, v = 1) => m.set(k, (m.get(k) ?? 0) + v);
const r = {
  bot, seed, n, stage,
  ageSum: 0, statBad: 0,
  groups: new Map(),
  cardsOver60: [],
  // เลขก่อนหักบรรทัดผลที่จอรวมใต้ใบเดิม (tld 444)
  cardsRawOver60: [],
  // ชีวิตที่เจอเหตุการณ์นั้น (นับครั้งเดียวต่อชีวิต) · ครั้งที่กดตัวเลือก id#ลำดับ · ธงที่เคยติด
  fired: new Map(), picks: new Map(), flags: new Set(),
  // ชี้ต้นเหตุ (blame ใน gates.mjs) ต้องรู้ว่าแต่ละชีวิตเจออะไรตอนอายุเท่าไร — รายชีวิตของบอทสุ่ม (ด่าน 3b/4 ตัดสินบอทนี้ตัวเดียว):
  // [กลุ่ม 3b, อายุตาย, ส่วนต่างอายุ, หลุดช่วงด่าน 4 (null = ไม่ถึง 60), ลำดับเหตุการณ์ในเนื้อหา, อายุที่เจอ]
  lives: [],
  // การ์ดเหตุการณ์ในชีวิต (ไม่นับระหว่างชาติ) ต่อ ช่วงวัย|หมวด · แฟนตาซีต่อชีวิต (แนว B + ลางบัญชี + ลางภัยยุค) และหวยสายลี้ลับ
  // fantasyParts = ผลรวมใบแยกชนิด — ส่วน b ต้องเท่าตัวนับแบบเดิม (B อย่างเดียว) ที่ sha เดียวกัน
  cells: new Map(), fantasy: new Map(), fantasyParts: { b: 0, omen: 0, herald: 0 }, numen: 0,
  // ใบนัดซ้อนทับต่อชีวิต (จำนวนใบ → ชีวิต) · fantasyOverlap = ใบในโซ่ซ้อนที่เจอ (ตัวควบคุม: ถ้านับรวมเป็นแฟนตาซี ค่าเฉลี่ยจะเป็นเท่าไร)
  overlap: new Map(), fantasyOverlap: 0,
  // เหตุการณ์ลี้ลับ (ใบ 153 · B85 ข้อ 4) = การ์ดที่มีคีย์ belief: ออกจริงในชีวิต · นับแยกโควตา ไม่รวมกับแฟนตาซี 5–8 (decisions 261) · เป้า 2–3 ต่อชีวิต
  occult: 0,
};
const t0 = Date.now();
const pick = BOTS[bot];
for (let i = 0; i < n; i++) {
  // อายุที่เจอครั้งแรก เฉพาะการ์ดในชีวิต — ฉากระหว่างชาติเกิดหลังตาย เป็นต้นเหตุของอายุตายไม่ได้
  const seenAt = new Map();
  const seen = new Set();
  let fantasy = 0;
  let overlap = 0;
  let merged = 0;
  let before = null;
  let year = 0;
  const choose = (card, rng, h) => {
    const idx = pick(card, rng, h);
    if (card.kind === 'result') {
      before = [...h.queue];
      year = h.age;
    }
    if (card.id) inc(r.picks, `${card.id}#${idx}`);
    return idx;
  };
  // ตัวห่อนับตัวเลือกต้องพานโยบายโฟกัสของบอทไปด้วย — ไม่งั้นด่านนี้ไม่มีชีวิตไหนเปิดประตูเข้าสาย (โฟกัสใบ 04)
  choose.focus = pick.focus;
  const onCard = (card, st) => {
    if (before) {
      merged += mergedLines(card, st.queue, before, year).length;
      before = null;
    }
    for (const k of STAT_KEYS) if (!(st[k] >= 0 && st[k] <= 100)) r.statBad++;
    if (!Number.isFinite(st.money)) r.statBad++;
    for (const f of Object.keys(st.flags)) r.flags.add(f.split(':')[0]);
    // ลางบัญชีไม่ใช่การ์ดเหตุการณ์ แต่ MAP นับเป็นแฟนตาซีในชีวิต
    if (card.kind === 'omen') {
      fantasy++;
      r.fantasyParts.omen++;
    }
    if (card.kind !== 'event') return;
    seen.add(card.id);
    if (!seenAt.has(card.id)) seenAt.set(card.id, card.age);
    // หาจากเนื้อหาด้วย id — การ์ดเล่าเรื่อง (0 ตัวเลือก) ไม่ตั้ง st.pending · การ์ดที่แกนสร้างเอง (หางาน) ไม่อยู่ในเนื้อหา
    const ev = content.events[INDEX.get(card.id)] ?? {};
    inc(r.cells, `${card.stage}|${ev.category ?? '-'}`);
    if (card.id?.startsWith(OVERLAP_PLAN.prefix)) overlap++;
    if (OVERLAP_CHAIN.has(card.id)) {
      r.fantasyOverlap++;
    } else {
      if (card.type === 'B') {
        fantasy++;
        r.fantasyParts.b++;
      }
      // ลางภัยยุคเป็นแนว A แต่เจ้าของเคาะให้นับในเป้า · ใบลางที่ติดแนว B นับไปแล้วข้างบน
      if (ev.herald_of) {
        r.fantasyParts.herald++;
        if (card.type !== 'B') fantasy++;
      }
    }
    if (ev.belief?.kind === 'lottery_numen') r.numen++;
    if (ev.belief) r.occult++;
  };
  let born;
  if (stage) {
    born = newLife(mixSeed(seed, i), content);
    born.overlap = OVERLAP_STAGE_MIN[stage];
    overlapPlan(born);
  }
  const { age, cards: raw, state } = playLife(mixSeed(seed, i), content, choose, onCard, born);
  const cards = raw - merged;
  r.ageSum += age;
  inc(r.fantasy, fantasy);
  inc(r.overlap, overlap);
  const diff = addGroup(r.groups, era, state, age);
  if (age > 60) {
    r.cardsOver60.push(cards);
    r.cardsRawOver60.push(raw);
  }
  if (bot === 'สุ่ม') {
    // การ์ดที่แกนสร้างเอง (หางาน · ด่านเรียนต่อ) ไม่อยู่ในเนื้อหา ตัดทิ้ง
    const ids = [...seenAt.keys()].filter((id) => INDEX.has(id));
    r.lives.push([groupKey(state), age, diff, age > 60 ? (cardsInRange(cards) ? 0 : 1) : null, Int16Array.from(ids, (id) => INDEX.get(id)), Uint8Array.from(ids, (id) => seenAt.get(id))]);
  }
  playAfterlife(state, choose, (card) => {
    if (card.kind === 'scene') seen.add(card.id);
  });
  for (const id of seen) inc(r.fired, id);
}
r.ms = Date.now() - t0;
parentPort.postMessage(r);
