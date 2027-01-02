// ด้านหน้าการ์ดบนหน้ารวมการ์ด (B65): แสดงแค่สิ่งที่ผู้เล่นเห็นบนจอ (ชื่อ ข้อความ ตัวเลือก) — ผลลัพธ์ ผลต่อค่า เงิน น้ำหนัก ป้ายบุญบาป อยู่ใน <template> เท่านั้น (กติกา merit ใบ 12)
// ทั้งหน้าประกอบใน spoilers.mjs (catalogHtml)

export const CATEGORY = { family: 'ครอบครัว', study: 'การเรียน', work_money: 'งานและเงิน', health: 'สุขภาพ', society: 'สังคม', belief: 'ความเชื่อ' };
import { readdirSync, readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { sinceTag } from './card-since.mjs';

export const AFTER = 'ระหว่างชาติ';

// ตารางการ์ดแต่ละหมวดบนหน้ารวมการ์ด: ไฟล์ content → หมวด ที่เดียว · ชื่อไฟล์ลงท้าย * = ขึ้นต้นด้วยคำนั้น
// ไฟล์ที่ไม่ตรงหมวดไหนเลยทำ build และ site:check ตก (ไฟล์ใหม่ต้องเลือกหมวดก่อนถึงขึ้นตาราง) · ตรงหลายหมวด = หมวดแรกในลิสต์
export const CARD_GROUPS = [
  { name: 'สุขภาพ', files: ['*_health', 'stats_extremes'] },
  { name: 'อาชีพเฉพาะทาง', files: ['job_*', '*_career', 'singer', 'boxer', 'baller', 'pageant'] },
  { name: 'งานและเงิน', files: ['work_*', 'business', 'debt*', 'corruption', 'office_projects', 'too_honest', 'lottery', 'grey_money', 'career_first', 'crop_rural', 'labor_abroad', 'disciple', 'rank_cash', 'teacher', 'contest', 'class_th'] },
  { name: 'สายเตรียมทหาร', files: ['cadet_*'] },
  { name: 'ครอบครัว', files: ['child_family', 'child_far', 'child_infant', 'old_family', 'echoes_family', 'life_divorce', 'life_not_mine', 'life_reconcile_ex', 'pets', 'remarry', 'spouse_secret', 'remarry_divorced', 'heir', 'grief', 'funeral', 'sib_feud', 'close_asks'] },
  { name: 'ชีวิตประจำวัน', files: ['daily_*', 'life_*', 'street_*', 'tour_local'] },
  { name: 'คนรอบตัว', files: ['people_*', 'nbr_home', 'cohort', 'friend_rival', 'friend_circle'] },
  { name: 'วัฒนธรรม', files: ['culture_*', 'meme', 'festivals'] },
  { name: 'ด่านชีวิต', files: ['ordeal_*', 'dilemmas', 'risky_cases', 'court', 'dungeon', 'overlap', 'world_end'] },
  { name: 'สังคม', files: ['era_*', 'echoes', 'echoes_bankrupt', 'echoes_debt', 'sex_roles', 'sin_deeds'] },
  { name: 'ช่วงวัยและก้าวสำคัญ', files: ['young', 'mid', 'milestones*', 'time_capsule', 'prepared', 'drift', 'drift_disaster', 'childhood_echoes', 'past_life', 'past_treasure', 'tree_rare'] },
  { name: 'ความเชื่อ', files: ['belief', 'belief_prophecy', 'religion_practice'] },
  { name: 'การเรียน', files: ['teen', 'scholarship_bond', 'pali_monk'] },
  { name: AFTER, files: ['afterlife'] },
];
const fileHits = (pat, name) => (pat.endsWith('*') ? name.startsWith(pat.slice(0, -1)) : pat.startsWith('*') ? name.endsWith(pat.slice(1)) : name === pat);

// นับการ์ดต่อหมวดจากไฟล์ content จริง · unmapped = ไฟล์ที่ไม่อยู่ในหมวดไหน
export function cardGroupCounts(groups = CARD_GROUPS, dir = new URL('../../content/', import.meta.url)) {
  const counts = groups.map((g) => ({ ...g, n: 0, hit: [] }));
  const unmapped = [];
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.yaml')).sort()) {
    const name = f.replace(/\.yaml$/, '');
    const g = counts.find((c) => c.files.some((p) => fileHits(p, name)));
    if (!g) {
      unmapped.push(name);
      continue;
    }
    g.n += parse(readFileSync(new URL(f, dir), 'utf8')).events.length;
    g.hit.push(name);
  }
  return { rows: counts, unmapped, total: counts.reduce((s, g) => s + g.n, 0) };
}

export function cardGroupRows(groups, dir) {
  const { rows, unmapped } = cardGroupCounts(groups, dir);
  if (unmapped.length) throw new Error(`ไฟล์ content ไม่อยู่ในหมวดการ์ดบนหน้ารวมการ์ด (CARD_GROUPS ใน src/site/catalog.mjs): ${unmapped.join(', ')}`);
  return rows.map((g) => `<tr><td>${esc(g.name)}</td><td>${g.n.toLocaleString('en-US')}</td><td>${esc(g.files.join(', '))}</td></tr>`).join('\n      ');
}

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// ช่องแทนค่าเหลือเป็นคำในวงเล็บ ผู้อ่านรู้ว่าตรงนี้เกมเติมชื่อ/อายุของชีวิตนั้น
export const text = (s) => esc(s).replace(/\{([^{}]*)\}/g, (m, k) => `<i class="ph">${esc(k)}</i>`);
export const choiceText = (c) => c.text ?? c.label ?? '';

// เนื้อเฉลยอยู่ใน <template> ⇒ ไม่อยู่ใน DOM ไม่ถูก Ctrl+F เจอจนกด "ดูผล" (ข้อ 187) · <details>/hidden="until-found" ใช้ไม่ได้ เบราว์เซอร์ค้นเจอแล้วกางให้เอง
export const spoilSlot = (id, back) => `<template data-spoil="${esc(id)}">${back}</template><p class="sp-ft"><button type="button" class="sp-btn" aria-expanded="false">ดูผล</button></p>`;
// ด่านอ่านหน้าเป็นสองส่วน: visible = ที่อยู่ใน DOM ก่อนกด · spoilOnly = เนื้อเฉลยทุก template ต่อกัน
const SPOIL_RE = /<template data-spoil="[^"]*">([\s\S]*?)<\/template>/g;
export const visible = (html) => html.replace(SPOIL_RE, '');
export const spoilOnly = (html) => [...html.matchAll(SPOIL_RE)].map((m) => m[1]).join('\n');

// ภาพประจำการ์ดในรายการ (ใบ 349 · ค่าเจ้าของจากหน้า tweak 345): จอกว้างลอยขวาของข้อความ · จอแคบไม่แสดงและไม่โหลดไฟล์ภาพ
export const CATALOG_PIC = { side: 140, gap: 8, narrow: 640 };

// ไฟล์ภาพชุดเดียวกับหน้าเล่น โหลดหลังหน้าเปิด ไม่ฝังลง HTML · ภาพอยู่ใน .sp-front จึงซ่อนเองตอนกดดูผล
export function catalogArtHtml(srcs, picCss, pic = CATALOG_PIC) {
  return `<style>
.c > .sp-front { display: flow-root; }
.c .cpic { float: right; width: ${pic.side}px; margin: 0 0 ${pic.gap}px ${pic.gap}px; --red: var(--seal); --paper: var(--surface); }
${picCss}
@media (max-width: ${pic.narrow}px) { .c .cpic { display: none; } }
</style>
<script>
(() => {
  const wide = matchMedia('(min-width: ${pic.narrow + 1}px)');
  const NS = 'http://www.w3.org/2000/svg';
  const node = (tag, attrs) => {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  };
  const draw = () => {
    const art = self.NL_CARD_ART;
    if (!art) return;
    for (const card of document.querySelectorAll('article.c[id]')) {
      const parts = art.pics[card.id];
      const text = card.querySelector(':scope > .sp-front > p:not(.tags)');
      if (!parts || !text || text.parentElement.querySelector(':scope > .cpic')) continue;
      const svg = node('svg', { class: 'cp', viewBox: '0 0 ' + art.w + ' ' + art.h, 'aria-hidden': 'true' });
      for (const [role, d, w] of parts) svg.append(node('path', { class: 'r-' + role, d, ...(w !== undefined && { 'stroke-width': w }) }));
      const box = document.createElement('div');
      box.className = 'cpic';
      box.append(svg);
      text.before(box);
    }
  };
  let asked = false;
  const load = () => {
    if (asked || !wide.matches) return;
    asked = true;
    for (const src of ${JSON.stringify(srcs)}) {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = draw;
      document.body.append(s);
    }
  };
  wide.addEventListener('change', load);
  load();
})();
</script>`;
}

// ด้านหน้าอยู่ใน .sp-front ⇒ กดดูผลแล้วซ่อนทั้งก้อน เหลือชื่อการ์ดกับกล่องเฉลย (พลิกหลังการ์ด ข้อ 237)
export function catalogCard(e, back) {
  const tags = [e.era ? 'บ้านเมือง' : CATEGORY[e.category], e.belief ? 'ความเชื่อ' : null, e.crisis_step].filter((t, i, a) => t && a.indexOf(t) === i);
  const choices = (e.choices ?? []).filter((c) => !c.hidden).map((c) => `<li>${text(choiceText(c))}</li>`).join('');
  return [
    `<article class="c a" id="${esc(e.id)}">`,
    `<h4>${text(e.title ?? 'ไม่มีชื่อการ์ด')}</h4>`,
    sinceTag(e.id),
    '<div class="sp-front">',
    tags.length ? `<p class="tags">${tags.map((t) => `<span>${esc(t)}</span>`).join('')}</p>` : '',
    `<p>${text(e.text)}</p>`,
    choices ? `<ul>${choices}</ul>` : '<p class="none">การ์ดเล่าเรื่อง ไม่มีตัวเลือก</p>',
    '</div>',
    spoilSlot(e.id, back),
    '</article>',
  ].join('');
}
