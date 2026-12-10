// สร้าง src/node/lint/health-cost-baseline.json จากตัวเลือกที่ตก health-plus-cost ตอนนี้ (รันครั้งเดียวตอนเจ้าของเคาะ allowlist · ห้ามรันซ้ำเพื่อ "ล้างข้อผิด" ของการ์ดใหม่)
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { parse } from 'yaml';
import { choicesOf } from '../src/node/lint/util.mjs';
import { healthPlusNoCost, effectFingerprint } from '../src/node/lint/shape.mjs';

const root = new URL('../', import.meta.url);
const out = {};
for (const f of readdirSync(new URL('content/', root)).filter((n) => n.endsWith('.yaml')).sort()) {
  const doc = parse(readFileSync(new URL(`content/${f}`, root), 'utf8'));
  for (const e of doc.events ?? []) for (const { c, path } of choicesOf(e)) if (healthPlusNoCost(c)) out[`${e.id}${path}`] = effectFingerprint(c);
}
writeFileSync(new URL('src/node/lint/health-cost-baseline.json', root), JSON.stringify(out, null, 1) + '\n');
console.log(`baseline ${Object.keys(out).length} ตัวเลือก`);
