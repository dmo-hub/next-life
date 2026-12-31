// ก้อนของ harness-test ที่กินเวลาที่สุด แยกมาคำนวณใน worker ขนานกับไฟล์หลัก · ที่นี่คืนแต่ตัวเลข ด่าน check อยู่ไฟล์หลัก
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { playLife, newLife, mixSeed, lifeGateOpen, OFFICE_GATE, moneyTight, sinPicks, DARK_GATE, nextLife, playAfterlife, setAfterlifeHold } from '../src/engine/index.mjs';
import { choiceHidden } from '../src/engine/index.mjs';
import { loadContent, loadEvents } from '../src/node/load.mjs';
import { BOTS } from '../harness/bots.mjs';

const JOBS = {
  // B41: ทายาทนิสัยเดียวกับพ่อแม่ · override = ตัวควบคุม heir_nature
  heirs({ n, override }) {
    const content = loadContent();
    if (override !== undefined) content.nature.heir_nature = override;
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
  },

  // ใบ 04: ตัวเลือกติดป้ายประตูบนชีวิตจริงทั้งกอง
  gateLives({ n }) {
    const base = loadContent();
    const byId = new Map(base.events.map((e) => [e.id, e]));
    let wrong = 0, invites = 0, invitesClosed = 0;
    for (let i = 0; i < n; i++) {
      const seed = mixSeed(404, i);
      const bot = BOTS[Object.keys(BOTS)[i % 6]];
      playLife(seed, base, bot, (c, s) => {
        const ev = c.kind === 'event' && byId.get(c.id);
        if (ev && ev.choices.some((x) => x.gate)) {
          // ตัวเลือกครบตามเนื้อหา (ลำดับไม่เลื่อน) · ซ่อน = ล็อกด้วยเสมอ · ซ่อนตรงสถานะประตู · ปุ่มจากโหนดตามธงโหนด
          const noNode = (x) => !!x.show_if?.tree && !x.show_if.tree.every((id) => s.tree?.done?.[id] !== undefined);
          // hide_if ที่ไม่ใช่ประตู/โหนด (ตัวเลือกพ่อค้าแม่ค้าใบ 65 บนการ์ดเดียวกับประตู) ถามเครื่องยนต์
          const ownRule = (x) => !x.show_if?.tree && choiceHidden(s, x);
          const shut = ev.choices.map((x) => (!!x.gate && ![x.gate].flat().some((id) => lifeGateOpen(s, id))) || noNode(x) || ownRule(x));
          if (c.choices.length !== ev.choices.length || shut.some((h, k) => h !== !!c.hidden?.[k] || (h && !c.locked?.[k]))) wrong++;
        }
        if (/^office_/.test(c.id ?? '') && !s.office) { invites++; if (!lifeGateOpen(s, OFFICE_GATE)) invitesClosed++; }
      });
    }
    return { wrong, invites, invitesClosed };
  },

  // ใบ B99a: ประตูทางมืด สายบาป/สายบุญ/ตัวควบคุมถอดประตู
  darkGate() {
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
    return {
      sin: run(dark, 'สายบาป', 600),
      merit: run(dark, 'สายบุญ', 150),
      open: run(dark.map((e) => ({ ...e, when: { ...e.when, dark_gate: undefined } })), 'สายบุญ', 150),
    };
  },
};

export const heavy = (job, args = {}) => new Promise((resolve, reject) => {
  const w = new Worker(new URL(import.meta.url), { workerData: { job, args } });
  w.once('message', resolve);
  w.once('error', reject);
  // ออกก่อนส่งผล = ห้ามปล่อยให้ await ค้างจน node จบเงียบ
  w.once('exit', (code) => reject(new Error(`worker ${job} จบก่อนส่งผล (exit ${code})`)));
});

if (!isMainThread && workerData?.job in JOBS) {
  // ค่าเดียวกับที่ harness-test ตั้งไว้ทั้งไฟล์
  setAfterlifeHold(false);
  parentPort.postMessage(JOBS[workerData.job](workerData.args));
}
