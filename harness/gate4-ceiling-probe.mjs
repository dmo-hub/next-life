// Measurement only, never merge: gate 4 share under several ceilings with card groups removed
// node harness/gate4-ceiling-probe.mjs --n 2000 --seed 7
import { parseArgs } from 'node:util';
import { playLife, mixSeed } from '../src/engine/index.mjs';
import { loadContent } from '../src/node/load.mjs';
import { random } from './bots.mjs';
const RUN = ['main', 'no196', 'no361'];
const { values } = parseArgs({ options: { n: { type: 'string', default: '2000' }, seed: { type: 'string', default: '7' } } });
const n = Number(values.n), seed = Number(values.seed);
const A196 = /^h196_/, A361 = /^age_(pass_on_62|wet_floor_66|front_seat_70|pill_basket_74|phone_book_78|give_away_82)$/;
const HALF = /^(age_wet_floor_66|age_pill_basket_74|age_give_away_82|h196_checkup_mid|h196_folk_doctor|h196_exercise_habit)$/;
const CUT = { main: [() => false, 0], no196: [(i) => A196.test(i), 7], no361: [(i) => A361.test(i), 6], half: [(i) => HALF.test(i), 6], none: [(i) => A196.test(i) || A361.test(i), 13] };
for (const name of RUN) {
  const [cut, want] = CUT[name];
  const c = loadContent(), before = c.events.length;
  c.events = c.events.filter((e) => !cut(e.id));
  if (before - c.events.length !== want) throw new Error(`${name}: removed ${before - c.events.length}, expected ${want}`);
  const xs = [];
  for (let i = 0; i < n; i++) { const { age, cards } = playLife(mixSeed(seed, i), c, random, () => {}); if (age > 60) xs.push(cards); }
  xs.sort((a, b) => a - b);
  const sh = (lo, hi) => (xs.filter((x) => x >= lo && x <= hi).length / xs.length * 100).toFixed(2);
  const p = (q) => xs[Math.floor(xs.length * q)];
  console.log(`seed ${seed} ${name} cut ${want} · lives ${xs.length} · p5 ${p(.05)} p50 ${p(.5)} p90 ${p(.9)} p95 ${p(.95)} · ` + [180, 185, 190, 195, 200, 210, 220].map((m) => `<=${m} ${sh(100, m)}`).join(' · ') + ` · 150-260 ${sh(150, 260)}`);
}
console.log('DONE');
