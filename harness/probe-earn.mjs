// probe ใบ 52: วัดทางแก้ตลาดของหาเงินในสำเนาของข้อมูล — ไม่แตะราคาจริง ไม่ใช่ด่าน
import { playLife, openChoices, mixSeed } from '../src/engine/index.mjs';
import { loadContent } from '../src/node/load.mjs';
import { botMarket } from './bots.mjs';

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? Number(args[i + 1]) : def;
};
const n = opt('n', 500);
const seed = opt('seed', 1);
const randomBot = (card, rng) => {
  const open = openChoices(card);
  return open[rng.int(0, open.length - 1)];
};
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const rate = (xs, ok) => ((xs.filter(ok).length / xs.length) * 100).toFixed(2);
const baht = (v) => Math.round(v).toLocaleString('en-US');

function run(content, once) {
  let buys = 0;
  const out = [];
  for (let i = 0; i < n; i++) {
    const seen = new Set();
    const bot = (card, rng) => randomBot(card, rng);
    if (once !== null) {
      bot.market = (st) => {
        for (const id of botMarket(st, 'earn', { skip: once ? seen : undefined })) {
          buys++;
          seen.add(id);
        }
      };
    }
    const { state } = playLife(mixSeed(seed, i), content, bot);
    out.push({ w: state.estate.moneyAtBirth, bk: state.bankruptcies });
  }
  return { out, buys: buys / n };
}

const variant = (edit) => {
  const content = loadContent();
  const market = structuredClone(content.market);
  edit(market);
  return { ...content, market };
};
const full = (m) => { m.probeFullSave = true; };
const cheapBike = (m) => { full(m); m.items.bike.price = 2.5; };
const needWork = (m) => { cheapBike(m); m.items.bike.need = 'work'; m.items.course.need = 'work'; };

const none = run(variant(() => {}), null).out;
const row = (name, { out, buys }) => {
  const delta = out.map((x, i) => x.w - none[i].w);
  console.log(`${name.padEnd(34)} หนี้ตอนตาย ${rate(out, (x) => x.w < 0)}% · ล้มละลาย ${rate(out, (x) => x.bk > 0)}% · มรดกมัธยฐาน ${baht(median(out.map((x) => x.w)))} · ซื้อ ${buys.toFixed(2)} ครั้ง · ต่างรายชีวิตมัธยฐาน ${baht(median(delta))} · จนลง ${rate(delta, (d) => d < 0)}%`);
};
console.log(`ชีวิต ${n} · seed ${seed}`);
row('ไม่ซื้อ', { out: none, buys: 0 });
for (const [name, edit] of [['0 ปัจจุบัน', () => {}], ['1 เข้าเงินเก็บเต็ม', full], ['2 = 1 + bike 2.5 เดือน', cheapBike], ['3 = 2 + bike/course ต้องมีงาน', needWork]]) {
  const content = variant(edit);
  row(`${name} · ซื้อซ้ำ`, run(content, false));
  row(`${name} · ชนิดละครั้ง`, run(content, true));
}
