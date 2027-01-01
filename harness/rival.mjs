// ใบ 08: วัดว่าการ์ดสายคู่แข่งแต่ละใบออกกี่ชีวิต และทางจบแต่ละทางถึงเกณฑ์ 1 ใน 400 ไหม
// node harness/rival.mjs [--n 2000] [--seed 1] [--bot สุ่ม] [--draft ไฟล์การ์ดที่ยังไม่ลง content]
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { loadContent } from '../src/node/load.mjs';
import { playLife, mixSeed, cohortOf } from '../src/engine/index.mjs';
import { BOTS } from './bots.mjs';

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? fallback : process.argv[i + 1];
};
const n = Number(arg('n', 2000));
const seed = Number(arg('seed', 1));
const draft = arg('draft');
const bot = arg('bot', 'สุ่ม');
if (!BOTS[bot]) throw new Error(`ไม่มีบอท ${bot} · มี ${Object.keys(BOTS).join(' ')}`);

const content = loadContent();
const added = draft ? parse(readFileSync(draft, 'utf8')).events : [];
const events = [...content.events, ...added];
const ids = events.filter((e) => e.id.startsWith('feud_')).map((e) => e.id);
const seen = Object.fromEntries(ids.map((id) => [id, 0]));
const end = { honor: 0, rival: 0, enemy: 0 };
let entered = 0;

for (let i = 0; i < n; i++) {
  const here = new Set();
  const life = playLife(mixSeed(seed, i), { ...content, events }, BOTS[bot], (card) => {
    const id = card.ev?.id ?? card.id;
    if (id in seen) here.add(id);
  });
  for (const id of here) seen[id]++;
  const feud = cohortOf(life.state)?.feud;
  if (feud) {
    entered++;
    end[feud]++;
  }
}

const share = (k) => `${k} (1 ใน ${k ? Math.round(n / k) : '-'})`;
console.log(`บอท ${bot} · ชีวิต ${n} · seed ${seed} · เข้าสาย ${share(entered)}`);
console.log(`ระดับตอนตาย: ${Object.entries(end).map(([k, v]) => `${k} ${v}`).join(' · ')}`);
for (const id of ids) console.log(`${seen[id] * 400 >= n ? 'ผ่าน' : 'ต่ำ '} ${id} ${share(seen[id])}`);
if (!ids.length) console.log('ไม่มีการ์ด feud_ ในเนื้อหา — ส่ง --draft');
