#!/usr/bin/env node
// คัดใบที่น่าสงสัยก่อนให้ Claude อ่าน — จับได้แค่อาการที่เป็นรูปคำ ผ่านแล้วยังต้องอ่านรอบ 2-4 เอง
// ใช้: node scan.mjs --root <repo> --config <projects/x.scan.json> [--only CODE,CODE] [--max 40]
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { createRequire } from 'node:module';

const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
const root = arg('root') && resolve(arg('root'));
const cfgPath = arg('config');
if (!root || !cfgPath) { console.error('usage: scan.mjs --root <repo> --config <file.scan.json> [--only CODES] [--max N]'); process.exit(2); }
const cfg = JSON.parse(readFileSync(cfgPath, 'utf8'));
const only = arg('only')?.split(',');
const maxShow = Number(arg('max', 40));
// ใช้ตัวอ่าน yaml ของโปรเจกต์เอง — skill ไม่มี node_modules
const { parse } = createRequire(join(root, 'package.json'))('yaml');

const len = (s) => [...s].length;
const walkDir = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walkDir(p) : [p]; });
const files = cfg.dirs.flatMap((d) => walkDir(join(root, d))).filter((p) => /\.ya?ml$/.test(p) && !(cfg.exclude ?? []).some((x) => relative(root, p).split(sep).join('/').startsWith(x)));

const PH = /\{([^{}]+)\}/g;
const unknownPh = new Map();
// คืนทุกแบบที่ตัวแปรแทนได้ (ผลคูณค่าตัวอย่าง จำกัด 12 แบบ) — ค่าตัวอย่างอยู่ใน config
function fills(s) {
  let outs = [s];
  for (const [, name] of s.matchAll(PH)) {
    // {ป้าย:ข้อความ|ข้อความ} = ข้อความแทรกตามเงื่อนไข ไม่แทรกก็ได้
    const vals = name.includes(':') ? ['', ...name.slice(name.indexOf(':') + 1).split('|')] : cfg.placeholders[name];
    if (!vals) { unknownPh.set(name, (unknownPh.get(name) ?? 0) + 1); continue; }
    outs = outs.flatMap((o) => vals.map((v) => o.replace(`{${name}}`, v))).slice(0, 12);
  }
  return [...new Set(outs)];
}

const RULES = [
  { code: 'TH1', re: /(?<!ที่)ทำการ(?!บ้าน)|ได้รับการ|อย่างไรก็ตาม|นอกจากนี้|ทั้งนี้|ซึ่งเป็น/g, msg: 'ภาษาแปล/คำเชื่อม' },
  { code: 'TH2', re: /อันเงียบสงบ|อย่างลึกซึ้ง|เปี่ยมไปด้วย|อันแสน|อย่างแท้จริง/g, msg: 'คำสวยติดมือ' },
  { code: 'TH2x', count: /ราวกับ|ดั่ง|เสมือน/g, over: 1, msg: 'อุปมาเกิน 1 ต่อข้อความ' },
  { code: 'S1', re: /รู้สึก(?:เศร้า|เสียใจ|ดีใจ|โกรธ|กลัว|เหงา|ผิดหวัง|ภูมิใจ|อบอุ่น|โล่ง|ว่างเปล่า|หดหู่)|อย่างบอกไม่ถูก|ใจสลาย|หัวใจ(?:แตก|เต้นแรง)/g, msg: 'ประกาศอารมณ์' },
  { code: 'S4', re: /ได้เรียนรู้ว่า|เข้าใจแล้วว่า|ในที่สุดก็เข้าใจ|ชีวิต(?:ก็)?คือ|สิ่งสำคัญที่สุด|ไม่มีใครเตรียมใจ/g, msg: 'ข้อคิด/คำคม' },
  { code: 'S5', re: /คุณ(?:เห็นว่า|ได้ยินเสียง|รู้สึกได้ถึง|สังเกตเห็น)/g, msg: 'คำกรองผัสสะ' },
];
// คำท้ายวลีซ้ำติดกัน — นับเฉพาะคู่ที่เกิดหลังแทนค่าตัวแปร · คู่ที่ผู้เขียนวางเองมักตั้งใจเป็นจังหวะ
const ECHO_TAIL = /(แล้ว|อยู่|ไป|มา|เลย)$/;
const echoes = (v) => { const c = v.split(/\s+/).filter(Boolean); const out = []; for (let i = 1; i < c.length; i++) { const a = c[i - 1].match(ECHO_TAIL)?.[1]; if (a && a === c[i].match(ECHO_TAIL)?.[1]) out.push({ a, pair: `${c[i - 1]} ${c[i]}` }); } return out; };

const hits = [];
const lenHits = [];
const add = (h) => { if (!only || only.includes(h.code)) hits.push(h); };

for (const f of files) {
  const raw = readFileSync(f, 'utf8');
  const lines = raw.split('\n');
  let doc;
  try { doc = parse(raw); } catch (e) { console.error(`parse fail ${relative(root, f)}: ${e.message}`); continue; }
  const lineOf = (s) => { const k = s.slice(0, 20); const i = lines.findIndex((l) => l.includes(k)); return i + 1; };
  const visit = (node, path, id) => {
    if (Array.isArray(node)) return node.forEach((x, i) => visit(x, `${path}[${i}]`, id));
    if (!node || typeof node !== 'object') return;
    const myId = node.id ?? id;
    for (const [k, v] of Object.entries(node)) {
      if (typeof v === 'string' && cfg.fields.includes(k)) check(v, k, `${path}.${k}`, myId, node);
      else visit(v, `${path}.${k}`, myId);
    }
  };
  const check = (s, field, path, id, parent) => {
    const at = { file: relative(root, f).replaceAll('\\', '/'), line: lineOf(s), id, path };
    // ตัวเลือกบางชุดเก็บป้ายใน t และผลใน text
    const inChoice = /choices\[\d+\]\.\w+$/.test(path);
    const kind = inChoice && (field === 't' || (field === 'text' && parent.t === undefined)) ? 'choice' : field === 't' ? 'choice' : field;
    const rawEcho = new Set(echoes(s).map((e) => e.pair));
    for (const v of fills(s)) {
      for (const r of RULES) {
        if (r.re) for (const m of v.matchAll(r.re)) add({ ...at, code: r.code, msg: r.msg, hit: m[0], text: v });
        if (r.count) { const n = [...v.matchAll(r.count)].length; if (n > r.over) add({ ...at, code: r.code, msg: `${r.msg} (${n})`, hit: '', text: v }); }
      }
      if (v !== s) for (const e of echoes(v)) if (!rawEcho.has(e.pair)) add({ ...at, code: 'ECHO', msg: `รอยต่อตัวแปร ลงท้าย "${e.a}" ซ้ำ`, hit: e.pair, text: v });
      const cap = cfg.maxLen?.[kind];
      if (cap && len(v) > cap) lenHits.push({ ...at, code: 'LEN', msg: `${kind} ${len(v)}/${cap}`, text: v });
    }
  };
  visit(doc, '', undefined);
}

// รวมจุดซ้ำ (ค่าตัวแปรหลายแบบให้ hit เดียวกัน)
const key = (h) => `${h.file}:${h.line}:${h.code}:${h.hit}`;
const uniq = [...new Map([...hits, ...(only && !only.includes('LEN') ? [] : lenHits)].map((h) => [key(h), h])).values()];
const byCode = {};
for (const h of uniq) byCode[h.code] = (byCode[h.code] ?? 0) + 1;

console.log(`ไฟล์ ${files.length} · จุดสงสัย ${uniq.length}`);
console.log('ต่อรหัส:', Object.entries(byCode).map(([c, n]) => `${c} ${n}`).join(' · ') || '-');
if (unknownPh.size) console.log('ตัวแปรที่ config ไม่มีค่าตัวอย่าง (ไม่ได้แทนค่า):', [...unknownPh].map(([k, n]) => `{${k}}×${n}`).join(' '));
console.log('');
for (const h of uniq.slice(0, maxShow)) console.log(`${h.code}\t${h.file}:${h.line}\t${h.id ?? '-'}\t${h.msg}${h.hit ? ` «${h.hit}»` : ''}\n\t${h.text}`);
if (uniq.length > maxShow) console.log(`… อีก ${uniq.length - maxShow} จุด (--max / --only)`);
