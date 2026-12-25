// เซฟแบบภาพถ่ายสถานะ (B128): เก็บสถานะชีวิตจริงแทน seed + ลำดับปุ่ม — อัปเดตเนื้อหาแล้วชีวิตที่ค้างยังเล่นต่อได้
// เดินทั้งก้อนครั้งเดียว: เนื้อหาเกมไม่เก็บ (ผูกกลับตอนโหลด) · การ์ดเนื้อหาเก็บแค่ id · ตัวสุ่มเก็บสถานะภายใน
// object ที่ถูกอ้างหลายที่ (af.st = st · kinLoss ชี้คนใน kin · thaiVerdict) เก็บครั้งเดียวแล้วอ้างด้วยเลข — ต่อกลับเป็นตัวเดียวกัน
import { makeRng } from './rng.mjs';
import { pickRealName, pickReligion, DEFAULT_RELIGION } from './birth.mjs';
import { beliefFaith } from './belief.mjs';
import { REALMS } from './afterlife.mjs';
import { pastFromLineage } from './past.mjs';
import { lifeTreeMigrate, lifeGatesMigrate, choose, oustFraud, isOfficeCard } from './life.mjs';
import { OFFICE_V1 } from './rank.mjs';
import { commMigrate } from './community.mjs';

export const SNAP_V = 1;
// o = รุ่นเลขขั้นการเมืองในภาพถ่าย · ภาพถ่ายไม่มี o = เลขขั้นก่อนรวบผู้ใหญ่บ้าน/กำนัน (05a) — แปลงตอนโหลด ไม่ขึ้น SNAP_V เพราะโครงภาพถ่ายเหมือนเดิม
export const OFFICE_SCHEME = 2;
const isRng = (v) => typeof v.next === 'function' && typeof v.int === 'function';

export function snapshot(root, content) {
  const events = new Set(content.events);
  const seen = new Map();
  const count = (v) => {
    if (v === null || typeof v !== 'object' || v === content || events.has(v) || isRng(v)) return;
    const n = seen.get(v) ?? 0;
    seen.set(v, n + 1);
    if (n) return;
    for (const x of Array.isArray(v) ? v : Object.values(v)) count(x);
  };
  count(root);
  const ids = new Map();
  const enc = (v) => {
    if (v === null || typeof v !== 'object') return v;
    if (v === content) return { $c: 1 };
    if (events.has(v)) return { $ev: v.id };
    if (isRng(v)) return { $rng: v.state };
    if (ids.has(v)) return { $ref: ids.get(v) };
    const shared = seen.get(v) > 1;
    if (shared) ids.set(v, ids.size);
    const body = Array.isArray(v) ? v.map(enc) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)]));
    return shared ? { $id: ids.get(v), $v: body } : body;
  };
  return JSON.stringify({ v: SNAP_V, o: OFFICE_SCHEME, root: enc(root) });
}

// การ์ดเนื้อหาที่ id หายจากเนื้อหาใหม่ = null (ผู้เรียกทิ้งแล้วจั่วใหม่) · ตัวสุ่มคืนเป็นตัวใหม่ที่เดินต่อจากเลขเดิม
export function restore(text, content) {
  const snap = JSON.parse(text);
  if (snap?.v !== SNAP_V) throw new Error('เซฟรูปแบบอื่น');
  const byId = new Map(content.events.map((e) => [e.id, e]));
  const table = [];
  const dec = (v) => {
    if (v === null || typeof v !== 'object') return v;
    if (Array.isArray(v)) return v.map(dec);
    if (v.$c) return content;
    if ('$ev' in v) return byId.get(v.$ev) ?? null;
    if ('$rng' in v) return makeRng(v.$rng);
    if ('$ref' in v) return table[v.$ref];
    if ('$id' in v) {
      // จองช่องก่อนถอดตัวใน — ลูกที่อ้างกลับมาหาพ่อ (วน) ได้ตัวเดียวกัน
      const out = Array.isArray(v.$v) ? [] : {};
      table[v.$id] = out;
      if (Array.isArray(out)) out.push(...v.$v.map(dec));
      else for (const [k, x] of Object.entries(v.$v)) out[k] = dec(x);
      return out;
    }
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dec(x)]));
  };
  const root = dec(snap.root);
  if (snap.o !== OFFICE_SCHEME) officeV1(root, content);
  bagV1(root.st, root.st?.trip);
  bagV1(root.af?.st, root.af?.isekai);
  return root;
}

// เซฟที่ค้างในต่างโลกตั้งแต่ก่อนกระเป๋าข้ามโลกได้: isk ไม่มีช่อง items ทั้งที่ชีวิตไทยถือของอยู่
// ไม่เติม = ได้ของชิ้นแรกในนั้นแล้วเริ่มกระเป๋าเปล่า ขากลับเขียนทับของเดิมหายหมด · ชาติที่เริ่มหลังมีระบบมีช่องเสมอเมื่อมีของ จึงไม่เข้าทางนี้
function bagV1(st, isk) {
  if (st?.items && isk && !isk.items) isk.items = structuredClone(st.items);
}

// เลขขั้นการเมืองของเซฟเก่าอยู่ 3 ที่: ตำแหน่งตอนนี้ (office.rank) · ตำแหน่งสูงสุด (officeTop) · ผังตระกูล/ผลการ์ดเลือกตั้งที่ค้าง (office เป็นเลข)
// เดินทั้งก้อนครั้งเดียว ข้ามเนื้อหาเกม — object ที่อ้างซ้ำ (af.st = st) แปลงครั้งเดียว · กำนัน/ผู้ใหญ่บ้านเดิมเก็บเป็นชื่อย่อยของผู้นำท้องถิ่น
function officeV1(root, content) {
  const skip = new Set([content, ...content.events]);
  const seen = new Set();
  const subs = content.era.careers.office.steps[0].subs.map((s) => s.name);
  const map = (r) => (r >= 0 ? OFFICE_V1[r] ?? r : r);
  const walk = (v) => {
    if (v === null || typeof v !== 'object' || skip.has(v) || seen.has(v) || isRng(v)) return;
    seen.add(v);
    if (typeof v.officeTop === 'number') v.officeTop = map(v.officeTop);
    if (typeof v.office === 'number') v.office = map(v.office);
    else if (typeof v.office?.rank === 'number' && !seen.has(v.office)) {
      seen.add(v.office);
      if (subs[v.office.rank]) v.office.sub = subs[v.office.rank];
      v.office.rank = map(v.office.rank);
    }
    for (const x of Array.isArray(v) ? v : Object.values(v)) walk(x);
  };
  walk(root);
}

// ซ่อมสถานะชีวิตหลังโหลดบนเนื้อหาใหม่: ของที่อ้าง id แล้ว id หาย ให้ทางปลอดภัยแทนการพัง
// card = การ์ดที่ค้างบนจอตอนเซฟ · คืน true = การ์ดนั้นใช้ไม่ได้แล้ว (การ์ดเนื้อหาหาย/จำนวนตัวเลือกเปลี่ยน) ผู้เรียกจั่วใบถัดไปใหม่
export function repairLife(st, card) {
  const ev = st.pending && !st.pending.alloc ? st.pending : null;
  // การ์ดทริปต่างโลก (B68m) ไม่ผ่าน st.pending — สถานะทั้งชาติอยู่ใน st.trip ที่ภาพถ่ายเก็บไว้แล้ว จั่วใหม่ = นับใบซ้ำ + ดึงเลขสุ่มเกิน
  // ทริปศาล (B153) เหมือนกัน: ใบที่รอเลือกอยู่ใน st.court · เส้นเตรียมทหารอยู่ใน st.cadet.cur
  let stale = !st.trip && !st.court && !st.cadet?.cur && !!card?.choices?.length && (!st.pending || (ev && ev.choices.length !== card.choices.length));
  if (stale) st.pending = null;
  const q = st.queue ?? [];
  st.queue = q.filter((c) => !('ev' in c) || c.ev);
  // เซฟก่อนมีกติกาถูกจับแล้วพ้นตำแหน่ง: ธงติดแล้วจึงไม่ผ่านจุดติดธงอีก ปลดตอนโหลด · การ์ดเลือกตั้ง/งบที่ค้างบนจอใช้ไม่ได้
  if (st.flags?.caught_fraud) {
    if (isOfficeCard(st.pending)) {
      st.pending = null;
      stale = true;
    }
    // แยกบรรทัด: oustFraud สร้าง st.queue ใหม่ เรียกใน unshift ตรง ๆ จะเติมลงคิวเก่า
    const told = oustFraud(st);
    st.queue.unshift(...told);
  }
  commMigrate(st);
  // เซฟก่อนมีชื่อจริง (names-fun) — สุ่มจาก seed เดิม โหลดกี่ครั้งก็ได้ชื่อเดียวกัน
  st.realName ??= pickRealName(st.seed, st.sex, st.birthYear, st.content.era.names);
  // เซฟก่อนมีศาสนา (B93) — สุ่มจาก seed+จังหวัดเดิมด้วย stream เดียวกับตอนเกิด โหลดกี่ครั้งก็ได้ค่าเดียว · ไม่มีจังหวัด/ตาราง = ค่าเริ่มต้น
  st.religion ??= st.province ? pickReligion(makeRng(st.seed ^ 0x3b9aca07), st.content.era.birth, st.province) : DEFAULT_RELIGION;
  // เซฟก่อนมีค่าความเชื่อซ่อน (ใบ 153) — เติมจากศาสนา + ธงบ้านของ seed เดิม · เซฟที่ไม่เคยแตะสายลี้ลับไม่ต้องสร้างก้อน belief
  if (st.belief) beliefFaith(st);
  const occ = st.content.era.finance.occupations;
  if (st.occupation && !occ.some((o) => o.id === st.occupation)) st.occupation = occ[0].id;
  const ladders = st.content.era.careers?.ladders;
  if (st.ladder && ladders && !ladders[st.ladder.id]) st.ladder = null;
  // เซฟก่อนมีสาเหตุตาย (B110) — เริ่ม stream ใหม่จาก seed เหมือนชีวิตที่เกิดใหม่
  st.causeRng ??= makeRng(st.seed ^ 0x9b05688c);
  st.terminal ??= null;
  // เซฟก่อนญาติมีสาเหตุ (B110 ชิ้น 2) — ญาติที่จากไปแล้วไม่มีสาเหตุย้อนหลัง · คนที่ยังอยู่เริ่มนับจากนี้
  st.kinCauseRng ??= makeRng(st.seed ^ 0xc1059ed8);
  st.heredity ??= [];
  // เซฟก่อนมีความจำข้ามชาติ (ใบ 159) — รุ่นที่มีผังตระกูลได้ความจำจากแถวท้าย ไม่มีอาชีพ จึงไม่มีพรสวรรค์ · ชีวิตแรกไม่มีช่องเหมือนเดิม
  if (!('past' in st)) {
    const past = pastFromLineage(st.lineage, (name) => REALMS.find((r) => r.name === name)?.id ?? null);
    if (past) st.past = past;
  }
  lifeTreeMigrate(st);
  lifeGatesMigrate(st);
  // เซฟก่อน ft15: กลไกโฟกัสรายปีถูกตัดแล้ว — ล้างสถานะค้าง (focusYears แปลงเป็น st.gates ใน lifeGatesMigrate แล้วตัด)
  for (const k of ['focus', 'focusAt', 'focusMet', 'focusDoom', 'focusBorn', 'focusHeir', 'focusWarn']) delete st[k];
  return stale;
}

// จุดเปลี่ยนที่ลองอีกทางได้หลังตาย: การ์ดเนื้อหาติดป้าย heavy turning · การ์ดที่แกนสร้างเองใส่ป้ายในไฟล์ไม่ได้จึงระบุ id ที่นี่
export const TURNING_ENGINE = ['first_job'];
const isTurning = (ev) => !!ev && (TURNING_ENGINE.includes(ev.id) || !!ev.heavy?.includes('turning'));

// เรียกตอนการ์ดรอเลือก: ถ่ายสถานะก่อนเลือกไว้ — เล่นซ้ำทั้งชีวิตไม่ได้เพราะเนื้อหาเปลี่ยนแล้วตัวสุ่มเดินคนละทาง
export function turningPoint(st, card, content) {
  const ev = st.pending;
  if (!isTurning(ev) || card.id !== ev.id || !card.choices?.length) return null;
  return {
    id: ev.id, age: card.age, stage: card.stage, title: card.title ?? null, text: card.text,
    choices: card.choices.map((label, i) => ({ label, fx: card.fx?.[i] ?? null, hint: card.hints?.[i] ?? null, locked: !!card.locked?.[i], hidden: !!card.hidden?.[i] })),
    snap: snapshot({ st }, content),
  };
}

// สถานะคืนใหม่ทุกครั้ง ชีวิตจริงจึงไม่ถูกแตะ · เนื้อหาเปลี่ยนจนการ์ดหรือจำนวนข้อไม่ตรง = null
function turningState(point, content) {
  const { st } = restore(point.snap, content);
  return st.pending?.id === point.id && st.pending.choices.length === point.choices.length ? st : null;
}
export const turningOk = (point, content) => !!turningState(point, content);

// การ์ดผลของทางนั้น · อ่านจากคิวตรง ๆ ไม่จั่วใบถัดไป (จั่วแล้วปีเดินต่อ ได้ผลของเรื่องอื่นปนมา) · ข้อที่ไม่มีการ์ดผล = null
export function turningTry(point, idx, content) {
  const st = turningState(point, content);
  if (!st) return null;
  choose(st, idx);
  const r = st.queue.find((c) => c.kind === 'result' && c.evId === point.id && c.tag !== 'loot');
  return r ? { text: r.text, story: r.story ?? null } : null;
}
