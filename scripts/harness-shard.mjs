#!/usr/bin/env node
// แบ่ง scripts/harness-test.mjs เป็นส่วนขนาน (ใบ 515) โดยไม่แก้ไฟล์เทส — ทุก branch เติมเทสท้ายไฟล์นั้น แยกไฟล์จริงแล้วชนกันหมด
//   node scripts/harness-shard.mjs --shard 1/3 --out <dir> [--reverse] [--drop <เลขบล็อก>]
//   node scripts/harness-shard.mjs --verify <dir> --of 3 [--names <ไฟล์>]
//   node scripts/harness-shard.mjs --plan --of 3
// หนึ่งบล็อก = คำสั่งระดับบนสุดที่เป็นปีกกา/try/if/ลูป · นอกนั้น (import · ของใช้ร่วม) อยู่ทุกส่วน
// บรรทัดของบล็อกที่ไม่ใช่ส่วนนี้ถูกทำให้ว่าง เลขบรรทัดใน error จึงตรงกับ harness-test.mjs
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as acorn from 'acorn';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SOURCE = path.join(HERE, 'harness-test.mjs');
const TIMES = path.join(HERE, 'harness-times.json');
const UNITS = new Set(['BlockStatement', 'TryStatement', 'IfStatement', 'ForStatement', 'ForOfStatement', 'ForInStatement', 'WhileStatement']);

const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const die = (msg) => {
  console.error(`harness-shard: ${msg}`);
  process.exit(2);
};

function walk(node, hit) {
  if (!node || typeof node.type !== 'string') return false;
  if (hit(node)) return true;
  return Object.values(node).some((v) => (Array.isArray(v) ? v.some((x) => walk(x, hit)) : walk(v, hit)));
}
const isCheck = (n) => n.type === 'CallExpression' && n.callee.name === 'check';
// นอกบล็อก: ตัวฟังก์ชันไม่รันตอนโหลด จึงไม่นับ · check/await ที่รันตอนโหลดจะถูกรันซ้ำทุกส่วน
const runsOnLoad = (node) => !!node && typeof node.type === 'string' && !/Function/.test(node.type)
  && (isCheck(node) || node.type === 'AwaitExpression' || Object.values(node).some((v) => (Array.isArray(v) ? v.some(runsOnLoad) : runsOnLoad(v))));

function parse() {
  const text = fs.readFileSync(SOURCE, 'utf8').replace(/\r\n/g, '\n');
  const lines = text.split('\n');
  const program = acorn.parse(text, { ecmaVersion: 'latest', sourceType: 'module', allowHashBang: true, locations: true });
  const blocks = [];
  const printer = [];
  let footer = null;
  const keys = new Map();
  let lastEnd = -1;
  for (const node of program.body) {
    const start = node.loc.start.line - 1;
    const end = node.loc.end.line - 1;
    const unit = UNITS.has(node.type);
    if (start === lastEnd && (unit || blocks.at(-1)?.end === lastEnd)) die(`บรรทัด ${start + 1} มีบล็อกใช้ร่วมกับคำสั่งอื่น`);
    lastEnd = end;
    const code = text.slice(node.start, node.end);
    if (node.type === 'ForOfStatement' && node.right.name === 'rows') {
      // ลูปพิมพ์ผลกลางไฟล์ของเดิม ส่วนท้ายที่สร้างใหม่พิมพ์แทน
      printer.push({ start, end });
    } else if (unit && code.includes('process.exitCode')) {
      if (footer) die('เจอบล็อกสรุปผลมากกว่าหนึ่ง');
      footer = { start, end };
    } else if (unit) {
      let head = start;
      while (head > 0 && lines[head - 1].startsWith('//')) head--;
      // คีย์ไม่ใช้เลขบรรทัด เทสที่เติมด้านบนจะได้ไม่ทำให้เวลาที่จดไว้เลื่อนคีย์
      const base = (head < start ? lines[head] : lines.slice(start, end + 1).find((l) => l.includes('check(')) ?? lines[start + 1] ?? lines[start]).trim().slice(0, 90);
      const n = (keys.get(base) ?? 0) + 1;
      keys.set(base, n);
      blocks.push({ id: blocks.length, start, end, key: n > 1 ? `${base} #${n}` : base, checks: walk(node, isCheck) });
    } else if (runsOnLoad(node)) die(`มี check/await นอกบล็อก บรรทัด ${start + 1}`);
  }
  if (!footer) die('ไม่เจอบล็อกสรุปผล (process.exitCode)');
  return { lines, blocks, footer, printer, hash: createHash('sha256').update(text).digest('hex').slice(0, 16) };
}

// ใบนานก่อน ลงส่วนที่รวมน้อยสุด · บล็อกที่ยังไม่มีเวลาใช้ค่ากลาง — เวลาเก่าทำให้ไม่สมดุลเท่านั้น ไม่ทำให้บล็อกหาย
function assign(blocks, of) {
  const times = fs.existsSync(TIMES) ? JSON.parse(fs.readFileSync(TIMES, 'utf8')) : {};
  const known = Object.values(times).sort((a, b) => a - b);
  const median = known.length ? known[known.length >> 1] : 1;
  const load = Array(of).fill(0);
  const shard = new Map();
  for (const b of [...blocks].sort((a, c) => (times[c.key] ?? median) - (times[a.key] ?? median) || a.id - c.id)) {
    const k = load.indexOf(Math.min(...load));
    shard.set(b.id, k);
    load[k] += times[b.key] ?? median;
  }
  return { shard, load };
}

function build(src, mine, reverse) {
  const owner = new Map();
  for (const b of [...src.blocks, src.footer, ...src.printer]) for (let i = b.start; i <= b.end; i++) owner.set(i, b);
  const wrap = (b) => {
    const body = src.lines.slice(b.start, b.end + 1);
    body[0] = `__begin(${b.id});${body[0]}`;
    body[body.length - 1] = `${body.at(-1)}\n;__end(${b.id}, ${JSON.stringify(b.key)});`;
    return body;
  };
  if (reverse) {
    const common = src.lines.filter((l, i) => !owner.has(i));
    return [...common, ...[...mine].reverse().flatMap(wrap)];
  }
  const picked = new Set(mine.map((b) => b.id));
  return src.lines.flatMap((l, i) => {
    const b = owner.get(i);
    if (!b) return [l];
    if (!picked.has(b.id)) return [''];
    return i === b.start ? wrap(b) : [];
  });
}

const HEAD = [
  'const __done = []; const __open = new Map();',
  'const __begin = (id) => __open.set(id, [Date.now(), rows.length]);',
  'const __end = (id, key) => { const [t, n] = __open.get(id); const ms = Date.now() - t; __done.push({ id, key, ms, rows: rows.length - n }); console.log(`[block] ${id} ${ms} ms ${rows.length - n} ข้อ · ${key}`); };',
].join(' ');

const footerCode = (file, info) => `
{
  const __fs = await import('node:fs');
  const w = Math.max(0, ...rows.map((r) => r[0].length));
  for (const [a, b] of rows) console.log(\`\${a.padEnd(w)}  \${b}\`);
  __fs.writeFileSync(${JSON.stringify(file)}, JSON.stringify({ ...${JSON.stringify(info)}, done: __done, rows: rows.map((r) => r[0]), fails }));
  if (fails.length) {
    for (const f of fails) console.log(\`  ✗ \${f}\`);
    console.log(\`ไม่ผ่าน \${fails.length} ข้อ\`);
    process.exitCode = 1;
  } else console.log(\`ผ่านทั้งส่วน \${rows.length} ข้อ\`);
}
`;

function run() {
  const [k, of] = String(opt('shard') ?? '').split('/').map(Number);
  if (!(k >= 1 && k <= of)) die('ใช้ --shard <k>/<n>');
  const out = path.resolve(opt('out') ?? '.cache/harness-shard');
  fs.mkdirSync(out, { recursive: true });
  const result = path.join(out, `shard-${k}.json`);
  fs.rmSync(result, { force: true });
  const src = parse();
  const { shard } = assign(src.blocks, of);
  const drop = opt('drop') ? Number(opt('drop')) : -1;
  const reverse = args.includes('--reverse');
  const mine = src.blocks.filter((b) => shard.get(b.id) === k - 1 && b.id !== drop);
  const gen = path.join(HERE, `.harness-shard-${k}.mjs`);
  const [first, ...rest] = build(src, mine, reverse);
  // HEAD ต่อในบรรทัดแรกเพื่อไม่ให้เลขบรรทัดเลื่อน (บรรทัดแรกเป็น shebang/คอมเมนต์ จึงขึ้นก่อน) · rows ถูกอ่านตอนบล็อกรันเท่านั้น
  fs.writeFileSync(gen, [`${HEAD} ${first.startsWith('#!') ? '' : first}`, ...rest].join('\n') + footerCode(result, { shard: k, of, hash: src.hash, reverse }));
  // --gen สร้างไฟล์ไว้ให้ดูหรือ node --check โดยไม่รัน
  if (args.includes('--gen')) return;
  console.log(`ส่วน ${k}/${of}: ${mine.length} จาก ${src.blocks.length} บล็อก`);
  const r = spawnSync(process.execPath, [...process.execArgv, gen], { stdio: 'inherit' });
  if (!process.env.HARNESS_KEEP) fs.rmSync(gen, { force: true });
  process.exit(r.status ?? 1);
}

function verify() {
  const dir = opt('verify');
  const of = Number(opt('of'));
  if (!dir || !of) die('ใช้ --verify <dir> --of <n>');
  const src = parse();
  const problems = [];
  const seen = new Map();
  const names = [];
  let fails = 0;
  for (let k = 1; k <= of; k++) {
    const f = path.join(dir, `shard-${k}.json`);
    if (!fs.existsSync(f)) {
      problems.push(`ส่วน ${k} ไม่ส่งผล`);
      continue;
    }
    const r = JSON.parse(fs.readFileSync(f, 'utf8'));
    if (r.hash !== src.hash || r.of !== of) problems.push(`ส่วน ${k} รันคนละไฟล์หรือคนละจำนวนส่วน`);
    for (const d of r.done) seen.set(d.id, [...(seen.get(d.id) ?? []), d]);
    names.push(...r.rows);
    fails += r.fails.length;
    for (const x of r.fails) problems.push(`ส่วน ${k} ตก: ${x}`);
  }
  for (const b of src.blocks) {
    const runs = seen.get(b.id) ?? [];
    if (runs.length !== 1) problems.push(`บล็อก ${b.id} (บรรทัด ${b.start + 1}) รัน ${runs.length} ครั้ง · ${b.key}`);
    else if (b.checks && !runs[0].rows) problems.push(`บล็อก ${b.id} (บรรทัด ${b.start + 1}) ได้ 0 ข้อ · ${b.key}`);
  }
  const times = Object.fromEntries([...seen.values()].map(([d]) => [d.key, d.ms]));
  fs.writeFileSync(path.join(dir, 'harness-times.json'), `${JSON.stringify(times, null, 1)}\n`);
  if (opt('names')) fs.writeFileSync(opt('names'), `${[...names].sort().join('\n')}\n`);
  console.log(`บล็อก ${seen.size}/${src.blocks.length} · ข้อรวม ${names.length} · ตก ${fails}`);
  if (problems.length) {
    for (const p of problems.slice(0, 40)) console.log(`  ✗ ${p}`);
    process.exit(1);
  }
}

if (args.includes('--verify')) verify();
else if (args.includes('--plan')) {
  const src = parse();
  const of = Number(opt('of') ?? 3);
  const { shard, load } = assign(src.blocks, of);
  console.log(`บล็อก ${src.blocks.length} (มี check ${src.blocks.filter((b) => b.checks).length}) · บรรทัดในบล็อก ${src.blocks.reduce((n, b) => n + b.end - b.start + 1, 0)}/${src.lines.length}`);
  for (let k = 0; k < of; k++) console.log(`ส่วน ${k + 1}: ${[...shard.values()].filter((v) => v === k).length} บล็อก · น้ำหนัก ${load[k]}`);
} else run();
