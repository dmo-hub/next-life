// ตรวจภาพการ์ดเป็นชุด (ใบ 17): ทะเบียนจากโค้ด+เนื้อหา · bbox ของ path · จำนวนบทบาทสี · แผ่นรวมภาพ · tooling ผู้เล่นไม่เห็น ไม่เข้า play.js
// ของที่ cardPicGaps (card-art.mjs) ตรวจแล้ว — id ไม่มีการ์ด · ชิ้นพัง · การ์ดไม่มีภาพ — เรียกใช้ต่อ ไม่เขียนซ้ำ
import { Buffer } from 'node:buffer';
import { CARD_PIC_W, CARD_PIC_H } from '../ui/cardpics/parts.mjs';
import { artGroupOf, ART_GROUPS } from './play-files.mjs';
import { cardPicGaps } from './card-art.mjs';

// พื้น (g/gl) ไม่นับเป็นตัวภาพ: ภาพที่มีแต่เส้นพื้นคือภาพว่าง
// ล้นกรอบ ≤ OUT_TOL หน่วย = เตือน (ปลายใบไม้/เส้นโดนตัดนิดเดียว) · เกิน = ตก
export const OUT_TOL = 3;
export const GROUND_ROLES = ['g', 'gl'];
const ARGS = { m: 2, l: 2, h: 1, v: 1, q: 4, t: 2, c: 6, s: 4, a: 7, z: 0 };

// bbox ของ path (M L H V Q T C S A Z · ตัวเล็ก = สัมพัทธ์) — ใช้จุดปลาย+จุดควบคุม (กรอบกว้างกว่าจริงเล็กน้อย) พอตัดสิน "ว่าง/ล้นกรอบ"
export function pathBox(d) {
  const toks = String(d).match(/[a-zA-Z]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) ?? [];
  let x = 0, y = 0, sx = 0, sy = 0, cmd = '', i = 0;
  const box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  const put = (px, py) => { box.x0 = Math.min(box.x0, px); box.x1 = Math.max(box.x1, px); box.y0 = Math.min(box.y0, py); box.y1 = Math.max(box.y1, py); };
  while (i < toks.length) {
    if (/[a-zA-Z]/.test(toks[i])) { cmd = toks[i++]; if (/z/i.test(cmd)) { x = sx; y = sy; } if (!(cmd.toLowerCase() in ARGS)) return null; continue; }
    const c = cmd.toLowerCase(), rel = cmd === c, n = ARGS[c];
    if (!cmd || !n) return null;
    const v = toks.slice(i, i + n).map(Number);
    if (v.length < n || v.some((t) => !Number.isFinite(t))) return null;
    i += n;
    const ox = rel ? x : 0, oy = rel ? y : 0;
    if (c === 'h') x = ox + v[0];
    else if (c === 'v') y = oy + v[0];
    else {
      for (let k = 0; k < n - 2 && c !== 'a'; k += 2) put(ox + v[k], oy + v[k + 1]);
      x = ox + v[n - 2]; y = oy + v[n - 1];
    }
    put(x, y);
    if (c === 'm') { sx = x; sy = y; cmd = rel ? 'l' : 'L'; }
  }
  return box.x0 === Infinity ? null : box;
}
const union = (bs) => bs.reduce((u, b) => (b ? { x0: Math.min(u.x0, b.x0), y0: Math.min(u.y0, b.y0), x1: Math.max(u.x1, b.x1), y1: Math.max(u.y1, b.y1) } : u), { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity });

// ผลต่อภาพ: ตัวภาพ (ไม่นับพื้น) กว้าง/สูง · ล้นกรอบ · บทบาทที่ใช้ · ชิ้นที่ parse ไม่ได้
export function picStats(parts) {
  const body = parts.filter((p) => !GROUND_ROLES.includes(p[0]));
  const bad = parts.filter((p) => !pathBox(p[1])).length;
  const b = union(body.map((p) => pathBox(p[1])));
  const all = union(parts.map((p) => pathBox(p[1])));
  const w = b.x1 - b.x0, h = b.y1 - b.y0;
  const empty = !(w > 0 && h > 0);
  const out = Math.round(Math.max(0, -all.x0, -all.y0, all.x1 - CARD_PIC_W, all.y1 - CARD_PIC_H));
  return { w: empty ? 0 : Math.round(w), h: empty ? 0 : Math.round(h), empty, out, bad, roles: [...new Set(parts.map((p) => p[0]))], parts: parts.length };
}

// ทะเบียน: หนึ่งแถวต่อภาพ · ไฟล์ที่มาจาก (cardPicFiles) · group = ไฟล์ play-art ที่ภาพไปอยู่
export function buildManifest(pics, cards, fileOf) {
  const byId = new Map(cards.map((c) => [c.id, c]));
  return Object.entries(pics).map(([id, parts]) => {
    const card = byId.get(id);
    const st = Array.isArray(parts) ? picStats(parts.filter((p) => Array.isArray(p) && typeof p[1] === 'string')) : null;
    return { id, file: fileOf?.get(id) ?? null, group: card ? artGroupOf(card.stage) : null, stage: card?.stage ?? null, title: card?.title ?? null, bytes: Buffer.byteLength(JSON.stringify(parts)), ...st };
  });
}

// กรอบสีต่อชุด = จำนวนบทบาทสูงสุดที่ภาพที่ผ่านด่านของชุดนั้นใช้อยู่ตอนนี้ + เผื่อ 0 (ภาพใหม่ใช้บทบาทเกินภาพเดิมทั้งชุดต้องเคาะ) · ใส่ผ่าน caps
export const ROLE_CAP = { young: 9, adult: 9, late: 9 };

export function auditArt(pics, cards, { fileOf, caps = ROLE_CAP } = {}) {
  const ids = cards.map((c) => c.id);
  const gaps = cardPicGaps(pics, ids);
  const rows = buildManifest(pics, cards, fileOf);
  const broken = new Set(gaps.broken), orphan = new Set(gaps.orphan);
  const fail = (r) => {
    const why = [];
    if (orphan.has(r.id)) why.push('ไม่มีการ์ด');
    if (broken.has(r.id)) why.push('ชิ้นพัง');
    else {
      if (r.bad) why.push(`path อ่านไม่ได้ ${r.bad}`);
      if (r.empty) why.push('ภาพว่าง');
      if (r.out > OUT_TOL) why.push(`ล้นกรอบ ${r.out}`);
      if (r.group && r.roles.length > (caps[r.group] ?? 9)) why.push(`บทบาทเกิน ${r.roles.length}>${caps[r.group]}`);
    }
    return why;
  };
  for (const r of rows) { r.problems = fail(r); r.ok = !r.problems.length; r.warn = r.out > 0 && r.out <= OUT_TOL ? [`ล้นกรอบ ${r.out}`] : []; }
  const stageOf = new Map(cards.map((c) => [c.id, c.stage ?? '-']));
  const missingByStage = {};
  for (const id of gaps.missing) (missingByStage[stageOf.get(id)] ??= []).push(id);
  const groups = Object.fromEntries(ART_GROUPS.map((g) => [g.id, rows.filter((r) => (r.group ?? ART_GROUPS.at(-1).id) === g.id).length]));
  return { rows, warns: rows.filter((r) => r.warn?.length), gaps, groups, missingByStage, cards: ids.length, pics: rows.length, bad: rows.filter((r) => !r.ok) };
}

// แผ่นรวมภาพ: ทุกภาพบนหน้าเดียว แยกตามชุด (ใช้ css ของหน้าเล่น ไม่ copy) · ภาพตกด่านขึ้นกรอบแดง
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export function contactSheet(audit, pics, css, { title = 'แผ่นรวมภาพการ์ด', stamp = '' } = {}) {
  const cell = (r) => {
    const parts = pics[r.id];
    const svg = Array.isArray(parts) ? `<svg class="cp" viewBox="0 0 ${CARD_PIC_W} ${CARD_PIC_H}" aria-hidden="true">${parts.filter((p) => Array.isArray(p) && typeof p[1] === 'string').map(([ro, d, w]) => `<path class="r-${esc(ro)}" d="${esc(d)}"${w === undefined ? '' : ` stroke-width="${esc(w)}"`}/>`).join('')}</svg>` : '';
    return `<figure class="${r.ok ? (r.warn?.length ? 'warn' : '') : 'bad'}">${svg}<figcaption><b>${esc(r.id)}</b><br>${esc(r.stage ?? '-')} · ${r.bytes} B${r.ok ? (r.warn?.length ? `<br>· ${esc(r.warn.join(' · '))}` : '') : `<br>⚠ ${esc(r.problems.join(' · '))}`}</figcaption></figure>`;
  };
  const sections = ART_GROUPS.map((g) => {
    const rs = audit.rows.filter((r) => (r.group ?? ART_GROUPS.at(-1).id) === g.id).sort((a, b) => a.id.localeCompare(b.id));
    return `<h2>${esc(g.id)} · ${esc(g.stages.join(' / '))} · ${rs.length} ภาพ</h2><div class="grid">${rs.map(cell).join('')}</div>`;
  }).join('\n');
  return `<!doctype html><html lang="th"><meta charset="utf-8"><title>${esc(title)}</title>
<style>:root{--page:#F4ECDC;--ink:#1B2A4A;--paper:#FBF6EA;--red:#A62B1F;--muted:#5B5648}
body{margin:0;padding:16px;background:var(--page);color:var(--ink);font:14px/1.5 system-ui,sans-serif}
h1{font-size:20px;margin:0 0 4px}h2{font-size:16px;margin:24px 0 8px}p{margin:0;color:var(--muted)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px}
figure{margin:0;padding:6px;background:var(--paper);border:1px solid #C9B98F;border-radius:6px}figure.bad{border:2px solid var(--red)}figure.warn{border:2px dashed #8C7A52}
figcaption{font-size:11px;word-break:break-all}
${css}</style>
<h1>${esc(title)}</h1><p>${audit.pics} ภาพ / ${audit.cards} การ์ด · ยังไม่มีภาพ ${audit.gaps.missing.length} · ตกด่าน ${audit.bad.length} · เตือน ${audit.warns.length}${stamp ? ` · ${esc(stamp)}` : ''}</p>
${sections}</html>`;
}
