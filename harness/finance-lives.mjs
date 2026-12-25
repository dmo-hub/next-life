// ลูปชีวิตของ finance แยกตามช่วง index [from, to) — เธรดหลัก (--workers 1) กับ worker ใช้ตัวเดียวกัน
// ชีวิตหนึ่งขึ้นกับ mixSeed(seed, i) เท่านั้น ⇒ ต่อผลตามลำดับช่วงแล้วได้เท่าลูปเดียว
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { playLife, openChoices, mixSeed, CLASSES, standingOf } from '../src/engine/index.mjs';
import { loadContent } from '../src/node/load.mjs';
import { BOTS, withSpend, botMarket } from './bots.mjs';

const randomBot = (card, rng) => {
  const open = openChoices(card);
  return open[rng.int(0, open.length - 1)];
};
const FINANCE_BOTS = { random: randomBot, health: BOTS.สายสุขภาพ, frugal: withSpend(randomBot, 'frugal') };

// ปิดผลจุดเกิด 3 ทางในสำเนาของข้อมูล ไม่แตะแกนเกม
function flat(content) {
  const era = structuredClone(content.era);
  const mid = era.finance.occByClass[CLASSES[5]];
  for (const c of CLASSES) era.finance.occByClass[c] = mid;
  era.birth.income = era.birth.income.map((row) => Object.fromEntries(Object.entries(row).map(([k, v]) => [k, k === 'y' ? v : row.all])));
  era.birth.startMoney = era.birth.startMoney.map(() => 1);
  return { ...content, era };
}

function context(content) {
  let flattened;
  const gated = new Map(content.events.filter((e) => e.when?.class).map((e) => [e.id, e.when.class]));
  return { content, gated, flat: () => (flattened ??= flat(content)) };
}

const TASKS = {
  lives(ctx, { seed, from, to, bot = 'random', flatBirth = false }) {
    const content = flatBirth ? ctx.flat() : ctx.content;
    const out = [];
    for (let i = from; i < to; i++) {
      const { age, state } = playLife(mixSeed(seed, i), content, FINANCE_BOTS[bot]);
      out.push({ age, d: CLASSES.indexOf(state.cls), ses: state.ses, decade: Math.floor(state.birthYear / 10) * 10, w: state.estate.moneyAtBirth, occ: state.occupation, bk: state.bankruptcies });
    }
    return out;
  },

  // ตลาดในชีวิต (ใบ 52): บอทสุ่มตัวเดิมที่ซื้อของทุกปีที่เงินพอตามนโยบาย
  shop(ctx, { seed, from, to, policy }) {
    const out = [];
    for (let i = from; i < to; i++) {
      let buys = 0;
      const seen = new Set();
      const bot = (card, rng) => randomBot(card, rng);
      bot.market = (st) => {
        for (const id of botMarket(st, policy)) {
          buys++;
          seen.add(id);
        }
      };
      const { state } = playLife(mixSeed(seed, i), ctx.content, bot);
      out.push({ w: state.estate.moneyAtBirth, bk: state.bankruptcies, buys, kinds: seen.size });
    }
    return out;
  },

  classCheck(ctx, { seed, from, to }) {
    const r = { fired: 0, leak: 0, moved: 0 };
    for (let i = from; i < to; i++) {
      playLife(mixSeed(seed, i), ctx.content, randomBot, (card, st) => {
        const allow = card.kind === 'event' && ctx.gated.get(card.id);
        if (!allow) return;
        r.fired++;
        if (!allow.includes(CLASSES[standingOf(st)])) r.leak++;
        if (!allow.includes(st.cls)) r.moved++;
      });
    }
    return r;
  },

  // บอทกู้นับตัวเลือกที่ขาดเงินเป็นตัวเลือกด้วย แล้วกู้จากแหล่งที่สุ่มได้
  loans(ctx, { seed, from, to }) {
    const loanBot = (card, rng) => {
      const open = openChoices(card);
      const loanable = (card.loans ?? []).map((l, i) => (l ? i : -1)).filter((i) => i >= 0);
      const pick = rng.int(0, open.length + loanable.length - 1);
      if (pick < open.length) return open[pick];
      const i = loanable[pick - open.length];
      return { i, loan: card.loans[i][rng.int(0, card.loans[i].length - 1)].kind };
    };
    const r = { bySource: {}, lives: 0, errors: 0, firstError: null, flagLeak: 0, neg: 0, bk: 0 };
    for (let i = from; i < to; i++) {
      let took = false;
      const bot = (card, rng) => {
        const p = loanBot(card, rng);
        if (typeof p === 'object') {
          took = true;
          r.bySource[p.loan] = (r.bySource[p.loan] ?? 0) + 1;
        }
        return p;
      };
      try {
        const { state } = playLife(mixSeed(seed ^ 0x10a7, i), ctx.content, bot, (card, st) => {
          if (!!st.flags.informal_debt !== st.debts.some((d) => d.kind === 'informal')) r.flagLeak++;
        });
        if (took) {
          r.lives++;
          if (state.estate.moneyAtBirth < 0) r.neg++;
          if (state.bankruptcies > 0) r.bk++;
        }
      } catch (e) {
        r.errors++;
        r.firstError ??= e.message;
      }
    }
    return r;
  },
};

// ตัวควบคุม: --fail <ชื่องาน> (finance.mjs) ทำให้ช่วงแรกของงานนั้นล้ม — ด่านต้อง exit ไม่เป็น 0
function runTask(ctx, task, job, fail) {
  if (fail === task && job.from === 0) throw new Error(`ตัวควบคุม: งาน ${task} ล้ม`);
  return TASKS[task](ctx, job);
}

// คืน run(task, count, args) → ผลรายช่วงเรียงตาม index
export function financePool(content, seed, workers, fail) {
  if (workers <= 1) {
    const ctx = context(content);
    return { run: async (task, count, args) => [runTask(ctx, task, { ...args, seed, from: 0, to: count }, fail)], close: async () => {} };
  }
  const list = Array.from({ length: workers }, () => new Worker(new URL(import.meta.url), { workerData: { financeLives: true, seed, fail } }));
  const run = (task, count, args) => {
    // ช่วงเล็กกว่าจำนวน worker หลายเท่า: ชีวิตยาวไม่เท่ากัน แบ่งก้อนเดียวต่อ worker แล้วตัวช้าสุดลากทั้งงาน
    const size = Math.max(1, Math.ceil(count / (workers * 8)));
    const chunks = [];
    for (let from = 0; from < count; from += size) chunks.push({ ...args, from, to: Math.min(count, from + size) });
    const out = new Array(chunks.length);
    let next = 0;
    let left = chunks.length;
    return new Promise((done, fail) => {
      if (!left) return done(out);
      const detach = [];
      for (const w of list) {
        const feed = () => {
          if (next < chunks.length) w.postMessage({ k: next, task, job: chunks[next++] });
        };
        const onMessage = ({ k, result }) => {
          out[k] = result;
          if (--left) return feed();
          for (const off of detach) off();
          done(out);
        };
        const onExit = (code) => fail(new Error(`finance worker จบก่อนงานครบ (exit ${code})`));
        w.on('message', onMessage).on('error', fail).on('exit', onExit);
        detach.push(() => w.off('message', onMessage).off('error', fail).off('exit', onExit));
        feed();
      }
    });
  };
  return { run, close: () => Promise.all(list.map((w) => w.terminate())) };
}

if (!isMainThread && workerData?.financeLives) {
  const ctx = context(loadContent());
  parentPort.on('message', ({ k, task, job }) => parentPort.postMessage({ k, result: runTask(ctx, task, { ...job, seed: workerData.seed }, workerData.fail) }));
}
