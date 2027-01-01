// ด่านหน้าเว็บ (B65): ตัวเลขบนหน้าเท่าค่าจริง · build ใหม่แล้วเลขเปลี่ยนตามข้อมูล (ตัวควบคุม) · ลิงก์ในเว็บไม่ตาย
// · หน้ารวมการ์ดไม่มีผล/บุญบาป/น้ำหนัก · ทุกการ์ดใน content อยู่บนหน้ารวมการ์ด
// · ส่วนต่างโลก (B88b) ทั้งสองหน้าครบทุกการ์ด · หน้ารวมการ์ดไม่มีผลสำเร็จ/พลาด ความยาก หรือตอนจบ
// · หน้าเฉลย (B88) ครบทุกการ์ด/ตัวเลือก/ผลสุ่ม และเฉลยจริง — กฎ "ไม่หลุดบุญบาป" ของหน้ารวมการ์ดไม่ใช้กับหน้านี้
import { cardIds, readSince } from '../src/site/card-since.mjs';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { loadContent, readLifePct, lifePctStale, LIFE_PCT_FILE } from '../src/node/load.mjs';
import { LIFE_SCORE } from '../src/engine/results.mjs';
import { siteFacts, injectFacts, readVersion, versionLines, releaseLog, notesLines, NOTE_CUT } from '../src/site/facts.mjs';
import { visible, spoilOnly } from '../src/site/catalog.mjs';
import { FACT_PAGES, GEN_PAGES, toLf } from '../src/site/build.mjs';
import { meritName, meritId, MERIT_WEIGHTS, ISEKAI_EVENTS, ISEKAI_ROLES, roleInfo, ISEKAI_SKILLS, ISEKAI_CAREERS, CONT_REGIONS, CONT_RACES, CONT_END, contBirth, makeRng } from '../src/engine/index.mjs';
import { isekaiCardCount, ISEKAI_SECTION, contEndTitles, text as isekaiText } from '../src/site/otherworld.mjs';
import { specFiles, specHtmlFiles, bareUrls, docId, SPEC_DIR, SPEC_START, SPEC_END } from '../src/site/spec.mjs';
import { BTN } from '../src/ui/labels.mjs';
import { BTN_HELP } from '../src/site/guide.mjs';
import { demoHtml, DEMO_START, DEMO_END } from '../src/site/demo.mjs';
import { treeViewLayout, treeViewNeed, treeViewNeedText } from '../src/ui/treeview.mjs';
import { focusWords, STAT_LABELS, ISEKAI_FOCUS, ISEKAI_KNOW } from '../src/engine/index.mjs';
import { catalogHtml, spoilerBacks, flagNames, systemNames, SECRET_NOTE } from '../src/site/spoilers.mjs';
import { cadetHtml, readCadet, schoolYears } from '../src/site/cadet-cards.mjs';
import { matchItem, recentVersions } from '../src/site/catalog-filter.mjs';
import { FILTER_CATS } from '../src/site/catalog-ui.mjs';
import { simDrift, careerSim, SIM_FILE } from '../src/site/career.mjs';
import { cardGroupCounts, cardGroupRows } from '../src/site/catalog.mjs';
import { designFiles, designPage, designPages, designHtml, DESIGN_AT } from '../src/site/design.mjs';
import { navHtml, navBlocks, NAV_CSS, devNavHtml, injectDevNav, DEV_TABS, MOVED_MARK, movedHtml, DEV_MAPS, DEV_MAPS_PAGE, mapsMoved } from '../src/site/nav.mjs';
import { uiPage, designMoved, cssVars, UI_PAGE, UI_MOVED_FROM } from '../src/site/ui.mjs';
import { soonCats, soonId, soonItems, roadmapHtml, dropDone, soonTicketProblems, DONE_FILE, TICKET_ID, ROAD_START, ROAD_END, PLAN_ID, PLAN_FROM, planPart, planProblems } from '../src/site/roadmap.mjs';
import { sceneArt, ART_SCENE_IDS, catArt, CAT_IDS, resultArtCat } from '../src/ui/art.mjs';
import { RESULT_TAGS } from '../src/engine/life.mjs';
import { gatedFiles, gateBlock, gateBlockOf, injectGate, readGateHash, GATE_OPEN, GATE_OFF, PUBLIC_HIDE } from '../src/site/gate.mjs';
import { SITE, SEO_START, SEO_END, OG_IMAGE, OG_W, OG_H, FAVICON_SVG, FAVICON_PNG, TOUCH_ICON, SITEMAP, seoBlock, pageMeta, sitemapXml } from '../src/site/seo.mjs';
import { docsScope, injectDocsLayout, pageKind, DOCS_LAYOUT_START, DOCS_LAYOUT_END } from '../src/site/docs-layout.mjs';
import { FONTS, FONT_DIR, FONT_CSS, PLAY_FACES, fontsCss, playFonts } from '../src/site/fonts.mjs';
import { PLAY_FILES, ART_FILES, ART_GROUPS, artFile, artGroupOf, playAssets, playScripts, swJs } from '../src/site/play-files.mjs';
import { loadCardPics, cardArtBuild, cardStages, cardPicGaps, cardPicFiles } from '../src/site/card-art.mjs';

const docs = new URL('../docs/', import.meta.url);
const read = (p) => readFileSync(new URL(p, docs), 'utf8');
const content = loadContent();
const facts = siteFacts(content);
let fail = 0;
const check = (name, bad, extra = '') => {
  console.log(`${name}${extra} → ${bad ? 'ตก' : 'ผ่าน'}`);
  if (bad) fail++;
};

// 1) ตัวเลขบนหน้า = ค่าที่คิดจากข้อมูลตอนนี้ (หน้าที่ยังไม่ได้ build ใหม่หลังแก้ข้อมูล = ตก)
const designOut = designPages();
const pages = [...FACT_PAGES, ...GEN_PAGES.map(([name]) => name), ...designOut.map(([f]) => DESIGN_AT + f.replace(/\.html$/, ''))];
let seen = 0;
const wrong = [];
for (const p of pages) {
  for (const [, key, val] of read(`${p}.html`).matchAll(/data-fact="([^"]+)"[^>]*>([^<]*)</g)) {
    seen++;
    if (facts[key] !== val) wrong.push(`${p}.html ${key}: หน้า "${val}" ค่าจริง "${facts[key]}"`);
  }
}
check('ตัวเลขบนหน้าเท่าค่าจริง', wrong.length || !seen, ` ${seen} จุด ใน ${pages.length} หน้า${wrong.length ? ` · ผิด ${wrong.length}: ${wrong.slice(0, 5).join(' | ')}` : ''}`);

// 2) ตัวควบคุม: ข้อมูลเปลี่ยน (ตัดการ์ดออก 1 ใบ · ฉายาหาย 1 ตัว) ⇒ เลขที่ฉีดต้องเปลี่ยนตาม — ไม่งั้นข้อ 1 ผ่านเพราะเขียนเลขมือตรงกันพอดี
const less = { ...content, events: content.events.slice(1) };
const f2 = { ...siteFacts(less), titles: String(Number(facts.titles) - 1) };
// ฉายาย้ายจากหน้าแรกไปกลไกในเกม (ui-redo 69) · เลขการ์ดเหลือแค่หน้ารวมการ์ดหลังหน้าแรกเหลือแค่หัว (ui-redo 105) ⇒ ตรวจหลายหน้ารวมกัน
const probe = ['index.html', 'guide.html', 'catalog.html'].map((p) => injectFacts(read(p), f2)).join('');
const moved = ['cards', 'titles'].every((k) => probe.includes(`data-fact="${k}">${f2[k]}<`) && f2[k] !== facts[k]);
check('ตัวควบคุม: ข้อมูลเปลี่ยนแล้วเลขบนหน้าเปลี่ยนตาม', !moved, ` (การ์ด ${facts.cards} → ${f2.cards} · ฉายา ${facts.titles} → ${f2.titles})`);

// 3) ลิงก์ภายในเว็บไม่ตาย (ไฟล์ · รูป · ที่มาจากหน้าใน docs/ และ docs/spec/ ที่หน้าเว็บลิงก์ถึง)
const all = [...pages, 'whatsnew', 'dev/index', 'dev/spec'];
const dead = [];
for (const p of all) {
  const html = read(`${p}.html`);
  const base = new URL(`${p}.html`, docs);
  for (const [, ref] of html.matchAll(/(?:href|src)="([^"#]+)(?:#[^"]*)?"/g)) {
    if (/^(https?:|mailto:|tel:|data:|javascript:)/.test(ref)) continue;
    if (!existsSync(new URL(ref, base))) dead.push(`${p}.html → ${ref}`);
  }
  for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) if (!html.includes(`id="${id}"`)) dead.push(`${p}.html → #${id}`);
}
check('ลิงก์ภายในไม่ตาย', dead.length, ` ${all.length} หน้า${dead.length ? ` · ตาย ${dead.length}: ${dead.slice(0, 6).join(' | ')}` : ''}`);

// 4) หน้ารวมการ์ด: ครบทุกใบ และไม่มีค่าที่ผู้เล่นไม่เห็นบนจอ
// ส่วนต่างโลกต่อท้ายหน้า (otherworld.mjs) — แยกนับที่หัวข้อนั้น ไม่ให้เลขการ์ดชาติไทยปนการ์ดต่างโลก
const cut = (html) => {
  const i = html.indexOf(`<summary>${ISEKAI_SECTION} `);
  return i < 0 ? [html, ''] : [html.slice(0, i), html.slice(i)];
};
const escHtml = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// หน้าเดียวอ่านสองชั้น (ข้อ 187): ก่อนกด = ตัด <template> ออก ใช้กฎห้ามเผยผลเดิม · เฉลย = เนื้อ template ใช้กฎนับชิ้นเดิม
const page = read('catalog.html');
const cards = visible(page);
const MORE = '<section class="more"';
// หมวดสายเตรียมทหาร (ใบ 136) เป็นของมันเอง — ตัดออกก่อนแบ่งส่วนไทย/ต่างโลกที่ด่านเดิมนับด้วย content.events กับ ISEKAI_EVENTS
const CADET_RE = /<!--cadet:start-->[\s\S]*<!--cadet:end-->/;
const cadetBlock = page.match(CADET_RE)?.[0] ?? '';
const pageBase = page.replace(CADET_RE, '');
const moreAt = pageBase.indexOf(MORE);
const [pageTh, pageIsk] = cut(pageBase.slice(0, moreAt));
const [moreJobs, moreIsk] = pageBase.slice(moreAt).split('<h2 id="isk-more">');
const cardsTh = visible(pageTh);
const cardsIsk = visible(pageIsk);
const shown = (cardsTh.match(/<article class="c /g) ?? []).length;
const openCards = content.events.filter((e) => !e.secret_card);
check('หน้ารวมการ์ดมีครบทุกใบ (ไม่นับการ์ดลับ)', shown !== openCards.length, ` ${shown}/${openCards.length}`);
// การ์ดลับ (ใบ 149): ฉีดการ์ดทดสอบที่มีการ์ดอื่นนัด/ต่อไปหา + ผูกอาชีพ + มีในผลจำลอง ต้องไม่หลุดชื่อ/ข้อความ/รหัส · ตัวควบคุม = ถอดป้ายแล้วต้องโผล่
const secretProbe = (flag) => {
  const job = content.events.find((e) => e.when?.occupation && e.choices.length);
  const card = { ...job, id: 'zz_secret_probe', title: undefined, text: 'ความลับทดสอบห้ามขึ้นเว็บ', secret_card: flag };
  const host = content.events.find((e) => e.choices.length);
  const [first, ...rest] = host.choices;
  const linked = { ...host, choices: [{ ...first, next: card.id, schedules: [{ event: card.id, after_years: [1, 2], closed: card.id, heir: card.id }] }, ...rest] };
  const events = [...content.events.map((e) => (e === host ? linked : e)), card];
  const sim = structuredClone(careerSim());
  for (const u of Object.values(sim?.units ?? {})) if (u.lives) {
    u.cards.push({ id: card.id, n: u.lives });
    u.entries.push({ id: card.id, text: 'ตัวเลือกลับทดสอบ', n: u.lives });
  }
  return catalogHtml({ ...content, events }, '', flagNames(), systemNames(), sim);
};
const secretOn = secretProbe(true);
const secretLeak = ['zz_secret_probe', 'ความลับทดสอบ', 'ตัวเลือกลับทดสอบ'].filter((t) => secretOn.includes(t));
const secretCtl = secretProbe(undefined);
check('การ์ดลับไม่ขึ้นหน้าเฉลย/รายการการ์ด และมีบรรทัดบอกว่ามีความลับ (ตัวควบคุม: ถอดป้ายแล้วโผล่)',
  secretLeak.length || !secretOn.includes(SECRET_NOTE) || !secretCtl.includes('ความลับทดสอบ') || page.includes(SECRET_NOTE) !== openCards.length < content.events.length,
  secretLeak.length ? ` · หลุด ${secretLeak.join(' ')}` : '');
const cats = Object.keys(MERIT_WEIGHTS).flatMap((id) => [id, meritName(id)]).filter((s) => s && s !== 'neutral' && s.length > 1);
// แถวสุดท้าย = คลาสที่มีแค่ในเนื้อเฉลย — ผลจริงเขียน "ชีวิต +1" regex ตัวเลขข้างบนจับไม่ได้ ถ้า template หลุดต้องตกที่นี่
const leak = [/"weight"|multipliers|"merit"|outcomes/, /บัญชีบุญบาป\s*[-+]?\d/, /[+-]\d+\s*(?:สุขภาพ|ความสุข|ความรู้|ความสัมพันธ์|คอนเน็คชั่น)/, /<b class="pct">|<span class="m (?:good|sin)">|<p class="when">|<ol class="chs">|<b class="sim"/];
const leaks = leak.filter((re) => re.test(visible(catalogHtml(content)))).map(String);
// ชื่อหมวดบุญบาปภาษาไทยอาจเป็นคำธรรมดาในข้อความการ์ด — นับเฉพาะ id อังกฤษของหมวด
const ids = cats.filter((s) => /^[a-z_]+$/.test(s) && new RegExp(`\\b${s}\\b`).test(cards));
check('หน้ารวมการ์ดไม่มีผล/น้ำหนัก/ป้ายบุญบาป', leaks.length || ids.length, leaks.length || ids.length ? ` · เจอ ${[...leaks, ...ids].join(' ')}` : '');

// 4b) หมวดสายเตรียมทหาร (ใบ 136): จำนวนใบบนหน้า = จำนวนในไฟล์ (นับจากคีย์ในไฟล์ตรง ๆ ไม่ผ่านตัวสร้าง) · ฉากโรงเรียนอยู่ปีเดียว · ด้านหน้าไม่มีผล
const cadetDoc = readCadet();
const cadetWant = ['apply', 'interludes', 'passed', 'failed', 'interviewQs', 'interviewFunny'].reduce((s, k) => s + cadetDoc[k].length, 0) + Object.keys(cadetDoc.school.scenes).length;
const cadetGot = (cadetBlock.match(/<article class="k c" id="/g) ?? []).length;
const cadetIdsMissing = [...cadetDoc.apply, ...cadetDoc.interludes, ...cadetDoc.passed, ...cadetDoc.failed].map((e) => e.id).concat(Object.keys(cadetDoc.school.scenes)).filter((id) => !cadetBlock.includes(`<article class="k c" id="${escHtml(id)}">`));
// ตัวควบคุม: ถอดฉากออกจากไฟล์ 1 ใบ แล้วตัวสร้างต้องให้จำนวนต่างจากเดิม
const cadetLess = { ...cadetDoc, school: { ...cadetDoc.school, scenes: Object.fromEntries(Object.entries(cadetDoc.school.scenes).slice(1)) } };
const cadetCtl = (cadetHtml(cadetLess).match(/<article class="k c" id="/g) ?? []).length === cadetWant - 1;
const yrs = schoolYears(cadetDoc.school);
const yrBoth = yrs.y1.filter((id) => yrs.y2.includes(id));
const cadetLeak = [/<b class="pct">|<p class="fx">|<span class="m /].filter((re) => re.test(visible(cadetBlock))).map(String);
check('หมวดสายเตรียมทหารครบทุกใบในไฟล์ ฉากโรงเรียนแยกปี 1/2 ครบ ไม่เผยผลก่อนกด', cadetGot !== cadetWant || cadetIdsMissing.length || !cadetCtl || yrs.y1.length + yrs.y2.length !== Object.keys(cadetDoc.school.scenes).length || yrBoth.length || cadetLeak.length, ` ใบ ${cadetGot}/${cadetWant} · ปี 1 ${yrs.y1.length} · ปี 2 ${yrs.y2.length} · ขาด ${cadetIdsMissing.slice(0, 3).join(' ')} · ตัวควบคุมจับได้ ${cadetCtl}${cadetLeak.length ? ` · เจอ ${cadetLeak.join(' ')}` : ''}`);

// 4c) ตัวกรองการ์ด: รันตัวกรองตัวเดียวกับที่ฝังในหน้า กับการ์ดบนหน้าจริง · กรองหมวด X แล้วเหลือแต่การ์ดที่มีป้าย X · ตัวควบคุม = ตัวกรองที่ไม่กรองต้องตก
const secs = [...page.matchAll(/<details id="[^"]*" data-st="([^"]*)"/g)];
const stageItems = secs.flatMap((m, i) => {
  const end = i + 1 < secs.length ? secs[i + 1].index : page.indexOf(MORE);
  return [...page.slice(m.index, end).matchAll(/<article class="[^"]*c[^"]*"[^>]*>([\s\S]*?)<\/article>/g)].map((a) => ({
    cats: [...(a[1].match(/<p class="tags">([\s\S]*?)<\/p>/)?.[1] ?? '').matchAll(/<span>([^<]*)<\/span>/g)].map((s) => s[1]),
    st: m[1],
    v: a[1].match(/เพิ่มใน (v[\d.]+)/)?.[1] ?? '',
  }));
});
const none = { cat: [], st: [], since: 'all', vers: [] };
const bad = [];
const noFilter = () => true;
for (const c of FILTER_CATS) {
  const hit = stageItems.filter((it) => matchItem(it, { ...none, cat: [c] }));
  if (!hit.length || hit.length === stageItems.length || hit.some((it) => !it.cats.includes(c)) || !stageItems.filter((it) => noFilter(it, { ...none, cat: [c] })).some((it) => !it.cats.includes(c))) bad.push(`หมวด ${c} ${hit.length}`);
}
for (const s of ['สายเตรียมทหาร', 'ต่างโลก', 'ปรโลก', 'เด็ก']) {
  const hit = stageItems.filter((it) => matchItem(it, { ...none, st: [s] }));
  if (!hit.length || hit.some((it) => it.st !== s)) bad.push(`ช่วง ${s} ${hit.length}`);
}
const vAll = stageItems.map((it) => it.v);
const [vNew] = recentVersions(vAll, 1);
const vHit = stageItems.filter((it) => matchItem(it, { ...none, since: 'latest', vers: [vNew] }));
if (!vHit.length || vHit.some((it) => it.v !== vNew) || recentVersions(['v0.6.13', 'v0.6.104', 'v0.6.9'], 2).join() !== 'v0.6.104,v0.6.13') bad.push(`รุ่น ${vNew} ${vHit.length}`);
const both = stageItems.filter((it) => matchItem(it, { ...none, cat: ['การเรียน'], st: ['วัยรุ่น'] }));
if (both.some((it) => !it.cats.includes('การเรียน') || it.st !== 'วัยรุ่น')) bad.push('ข้ามกลุ่ม = และ');
// หน้าฝังซอร์สตัวกรองชุดเดียวกับที่ด่านเรียก · ไม่มี JS = การ์ดไม่ถูกซ่อน
// เทียบหลัง normalize ปลายบรรทัด: core.autocrlf=true ทำซอร์สที่ checkout เป็น CRLF ส่วนหน้าเป็น LF
const eolLf = (s) => s.replace(/\r\n/g, '\n');
const pageLf = eolLf(page);
const shipped = pageLf.includes(eolLf(matchItem.toString())) && pageLf.includes(eolLf(recentVersions.toString()));
const hiddenCard = /<article[^>]*\shidden/.test(page);
check('ตัวกรองการ์ด: กรองแล้วเหลือแต่ใบที่ตรง · หน้าฝังตัวกรองชุดเดียวกับที่ตรวจ · ไม่มี JS เห็นครบ', bad.length || !shipped || hiddenCard || stageItems.length < content.events.filter((e) => !e.secret_card).length, ` ใบ ${stageItems.length} · ${bad.join(' · ')}${shipped ? '' : ' · ซอร์สตัวกรองไม่ตรง'}${hiddenCard ? ' · มีการ์ดซ่อนมาตั้งแต่ต้น' : ''}`);

// 5) หน้าเฉลย: นับชิ้นบนหน้าเทียบ content ตรง ๆ — ตัวสร้างทำตกหล่นสักทาง (ตัวเลือกซ่อน · ผลสุ่ม · ป้ายบุญบาป) เลขจะไม่เท่า
const spoilTh = spoilOnly(pageTh);
const spoilIsk = `${spoilOnly(pageIsk)}\n${spoilOnly(moreIsk ?? '')}`;
// การ์ดลับไม่ขึ้นหน้าเฉลย (ข้อ 266) จึงไม่นับเป็นของที่ต้องมี
const listed = content.events.filter((e) => !e.secret_card);
const nodes = listed.flatMap((e) => e.choices.flatMap((c) => [c, ...(c.outcomes ?? [])]));
const want = {
  การ์ด: listed.length,
  ตัวเลือก: listed.reduce((s, e) => s + e.choices.length, 0),
  ผลสุ่ม: nodes.filter((n) => n.weight !== undefined).length,
  ป้ายบุญบาป: nodes.flatMap((n) => n.merit ?? []).filter((t) => meritId(t.cat) !== 'neutral').length,
};
const got = {
  การ์ด: (pageTh.match(/<template data-spoil=/g) ?? []).length,
  ตัวเลือก: (spoilTh.match(/<p class="ch">/g) ?? []).length,
  ผลสุ่ม: (spoilTh.match(/<b class="pct">/g) ?? []).length,
  ป้ายบุญบาป: (spoilTh.match(/<span class="m (?:good|sin)">/g) ?? []).length,
};
const off = Object.keys(want).filter((k) => want[k] !== got[k] || !want[k]);
check('หน้าเฉลยครบทุกการ์ด ตัวเลือก ผลสุ่ม ป้ายบุญบาป', off.length, ` ${Object.keys(want).map((k) => `${k} ${got[k]}/${want[k]}`).join(' · ')}`);
// 5a) การ์ดกับ template คู่กัน 1:1 · ลิงก์ในหน้าชี้ id ที่อยู่ใน DOM ก่อนกด (ในเฉลยก็ลิงก์ไปการ์ดอื่น) · id ไม่ซ้ำ
// การ์ดเลือกสกิล/บทบาทไม่มี id ไม่มีปุ่ม — เฉลยอยู่กล่องท้ายหน้า
const hostsOff = (html) => {
  const out = [];
  for (const m of html.matchAll(/<article class="c [ax]"(?: id="([^"]*)")?>([\s\S]*?)<\/article>/g)) {
    const tpl = [...m[2].matchAll(/<template data-spoil="([^"]*)">/g)].map((t) => t[1]);
    if (m[1] ? tpl.length !== 1 || tpl[0] !== m[1] : tpl.length) out.push(m[1] ?? 'การ์ดไม่มี id');
  }
  const slots = (html.match(/<template data-spoil=/g) ?? []).length;
  const btns = (html.match(/<button type="button" class="sp-btn" aria-expanded="false">ดูผล<\/button>/g) ?? []).length;
  if (slots !== btns) out.push(`template ${slots} ปุ่ม ${btns}`);
  return out;
};
const pairOff = hostsOff(page);
const firstTpl = page.match(/<template data-spoil="[^"]*">[\s\S]*?<\/template>/)[0];
check('การ์ดกับ template เฉลยคู่กัน 1:1', pairOff.length || !hostsOff(page.replace(firstTpl, '')).length, ` ${(page.match(/<template data-spoil=/g) ?? []).length} ใบ${pairOff.length ? ` · ไม่คู่ ${pairOff.slice(0, 5).join(' ')}` : ''}`);
const idsOf = (html) => [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
const domIds = idsOf(cards);
const dupIds = domIds.filter((id, i) => domIds.indexOf(id) !== i);
const linkOff = (html) => [...new Set([...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]))].filter((id) => !idsOf(visible(html)).includes(id));
const badLinks = linkOff(page);
const tplIds = idsOf(spoilOnly(page));
const firstCard = spoilOnly(page).match(/href="#([^"]+)"/)?.[1];
const linkCtl = !!firstCard && linkOff(page.replaceAll(` id="${firstCard}"`, '')).includes(firstCard);
check('ลิงก์ในหน้าการ์ดชี้ id นอก template · id ไม่ซ้ำ', badLinks.length || dupIds.length || tplIds.length || !linkCtl, ` ${domIds.length} id${badLinks.length ? ` · ตาย ${badLinks.slice(0, 5).join(' ')}` : ''}${dupIds.length ? ` · ซ้ำ ${dupIds.slice(0, 5).join(' ')}` : ''}${tplIds.length ? ` · id ใน template ${tplIds.slice(0, 5).join(' ')}` : ''} · ตัวควบคุม${linkCtl ? 'จับได้' : 'จับไม่ได้'}`);
// 6) ส่วนต่างโลก: นับเทียบโมดูลในเอนจินตรง ๆ · หน้ารวมการ์ดห้ามมีข้อความผลสำเร็จ/พลาด ชื่อตอนจบ หรือความยาก
const ISEKAI_ROLE_INFO = Object.keys(ISEKAI_ROLES).map(roleInfo);
const iskWant = {
  // การ์ดเลือกสกิล/บทบาทเฉลยในกล่องท้ายหน้า เหลือแฟ้มเกิดใบเดียวที่มี template
  การ์ด: ISEKAI_EVENTS.length + 1,
  ตัวเลือก: ISEKAI_EVENTS.reduce((s, e) => s + e.choices.length, 0),
  ผล: ISEKAI_EVENTS.reduce((s, e) => s + e.choices.reduce((n, c) => n + (c.stat || c.know ? 2 : 1), 0), 0),
  // บทบาทที่ไม่มีเนื้อเรื่องของโลกมีแค่ 3 ตอนจบ ไม่มีตอนจบพิเศษ
  // + ตอนจบชาติทวีป (06d)
  ตอนจบ: ISEKAI_ROLE_INFO.reduce((s, w) => s + new Set(['best', 'good', 'bad', w.special?.[1] ?? 'best']).size, 0) + Object.keys(CONT_END).length,
  บทบาท: ISEKAI_ROLE_INFO.length,
  สกิล: Object.keys(ISEKAI_SKILLS).length,
};
const iskGot = {
  การ์ด: (pageIsk.match(/<template data-spoil=/g) ?? []).length,
  ตัวเลือก: (spoilIsk.match(/<p class="ch">/g) ?? []).length,
  ผล: (spoilIsk.match(/<b class="rk">/g) ?? []).length,
  ตอนจบ: (spoilIsk.match(/<li class="end">/g) ?? []).length,
  บทบาท: ISEKAI_ROLE_INFO.filter((w) => spoilIsk.includes(`<b>${escHtml(w.name)}</b>`)).length,
  สกิล: Object.values(ISEKAI_SKILLS).filter((x) => spoilIsk.includes(`<b>${escHtml(x.name)}</b>`)).length,
};
const iskOff = Object.keys(iskWant).filter((k) => iskWant[k] !== iskGot[k] || !iskWant[k]);
check('หน้าเฉลยส่วนต่างโลกครบ', iskOff.length, ` ${Object.keys(iskWant).map((k) => `${k} ${iskGot[k]}/${iskWant[k]}`).join(' · ')}`);
const catIsk = (cardsIsk.match(/<article class="c x"/g) ?? []).length;
const catFull = ISEKAI_EVENTS.filter((e) => cardsIsk.includes(`<h4>${escHtml(e.title)}</h4>`) && e.choices.every((c) => cardsIsk.includes(`<li>${isekaiText(c.t)}</li>`))).length;
check('หน้ารวมการ์ดมีส่วนต่างโลกครบ', catIsk !== isekaiCardCount() || catFull !== ISEKAI_EVENTS.length, ` การ์ด ${catIsk}/${isekaiCardCount()} · เหตุการณ์ที่ชื่อและตัวเลือกครบ ${catFull}/${ISEKAI_EVENTS.length}`);
const hidden = [
  // ตัวเลือกความรู้โลกเดิม (B68h · c.know) ทอยเหมือนตัวเลือกค่าสถานะ
  ...ISEKAI_EVENTS.flatMap((e) => e.choices.flatMap((c) => (c.stat || c.know ? [c.win.text, c.lose.text] : [c.text]))),
  ...ISEKAI_ROLE_INFO.flatMap((w) => Object.values(w.end).map(([title]) => title)),
  ...contEndTitles(),
];
const iskLeak = hidden.filter((t) => cards.includes(escHtml(t)));
if (/ความยาก|class="rk"/.test(cardsIsk)) iskLeak.push('ความยาก/ผล');
check('หน้ารวมการ์ดส่วนต่างโลกไม่เฉลยผลหรือตอนจบ', iskLeak.length || !cardsIsk, iskLeak.length ? ` · เจอ ${iskLeak.slice(0, 3).join(' | ')}` : ` (ตรวจ ${hidden.length} ข้อความ)`);
check('spoilers.html เป็นหน้าส่งต่อไปหน้าการ์ด และหน้าการ์ดไม่ลิงก์กลับ', !read('spoilers.html').includes(`${MOVED_MARK} content="catalog.html"`) || cards.includes('href="spoilers.html"'));
// กลไกในเกมรวมเข้าวิธีเล่น (ui-redo 98 · ข้อ 190 191): about.html เป็นหน้าส่งต่อที่พก # · id หัวเดิมทุกตัว + ตัวเลขจาก data ทุกคีย์ของ about เดิมอยู่ใน guide · ลิงก์ในหน้า/เกมไม่ชี้ about
const ABOUT_IDS = ['core', 'rules', 'life', 'choice', 'career', 'family', 'money', 'death', 'merit', 'belief', 'titles'];
const ABOUT_FACTS = ['build', 'carryMax', 'carryMin', 'classes', 'disputePct', 'eraEvents', 'fameLevels', 'fameNames', 'familyTitles', 'futureFrom', 'kinNames', 'lotteryCap', 'lotteryMult', 'meritMin', 'provinces', 'realmNames', 'realms', 'regions', 'sinAll', 'sinCanon', 'sinMax', 'standMix', 'taxFrom', 'taxPct', 'taxYear', 'titles', 'tracks', 'version', 'yearFrom', 'yearTo'];
const aboutGap = (movedPage, guide, srcs) => [
  !movedPage.includes(`${MOVED_MARK} content="guide.html"`) && 'about.html ไม่ใช่หน้าส่งต่อไป guide',
  /location\.replace\([^)]*\+ location\.hash/.test(movedPage) || 'หน้าส่งต่อไม่พก #',
  ...ABOUT_IDS.filter((id) => !guide.includes(`id="${id}"`)).map((id) => `guide ขาด id="${id}"`),
  ...ABOUT_FACTS.filter((k) => !guide.includes(`data-fact="${k}"`)).map((k) => `guide ขาด data-fact "${k}"`),
  ...srcs.filter(([, s]) => /about\.html/.test(s)).map(([n]) => `${n} ยังลิงก์ about.html`),
].filter((x) => x && x !== true);
const aboutSrcs = [['src/ui/app.mjs', readFileSync(new URL('../src/ui/app.mjs', import.meta.url), 'utf8')], ['src/ui/template.html', readFileSync(new URL('../src/ui/template.html', import.meta.url), 'utf8')], ['src/site/focus.html', readFileSync(new URL('../src/site/focus.html', import.meta.url), 'utf8')], ['docs/guide.html', read('guide.html')]];
const aboutNow = aboutGap(read('about.html'), read('guide.html'), aboutSrcs);
const aboutCtl = [
  aboutGap(read('about.html').replace(`${MOVED_MARK} content="guide.html"`, `${MOVED_MARK} content="index.html"`), read('guide.html'), aboutSrcs),
  aboutGap(read('about.html'), read('guide.html').replace('id="merit"', 'id="x"'), aboutSrcs),
  aboutGap(read('about.html'), read('guide.html').replaceAll('data-fact="sinMax"', 'data-fact="x"'), aboutSrcs),
  aboutGap(read('about.html'), read('guide.html'), [...aboutSrcs, ['ctl', '<a href="about.html">']]),
  aboutGap(read('about.html').replace(' + location.hash', ''), read('guide.html'), aboutSrcs),
].filter((g) => !g.length).length;
check('about.html เป็นหน้าส่งต่อไป guide พก # · id หัว + data-fact เดิมครบใน guide · ไม่มีลิงก์ค้างไป about', aboutNow.length || aboutCtl, aboutNow.length ? ` · ${aboutNow.slice(0, 4).join(' | ')}` : ` (${ABOUT_IDS.length} id · ${ABOUT_FACTS.length} คีย์ · ตัวควบคุมจับ ${5 - aboutCtl}/5)`);
// หน้าต่างโลกรวมเข้าหน้า "โลก" (ui-redo 42 · ข้อ 41 131 134): otherworld.html เป็นหน้าส่งต่อไปส่วนต่างโลก พก # ได้ · หัว h2 ทุกหัวของ 2 หน้าเดิมอยู่ในหน้าโลก (10 หัว) · id ลิงก์เก่าครบ · ไม่มีลิงก์ค้างไป otherworld.html
const WORLD_H2 = ['ชาตินี้', 'ปรโลก', 'ต่างโลก', 'ปรโลกและรุ่นถัดไป', 'ไปต่างโลกได้ทางไหน', 'ชาติต่างโลก', 'ทางเข้าจากเกมหลัก', 'กติกาต่างโลกทั้งหมด', 'ต่างโลกในเกมหลัก', 'ที่มาของต่างโลก'];
const WORLD_IDS = ['otherworld', 'entry', 'isekai', 'rules', 'afterlife'];
const owGap = (movedPage, world, srcs) => {
  const h2 = [...world.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => m[1].replace(/<span class="tag[^>]*>[^<]*<\/span>/g, '').replace(/<[^>]+>/g, '').trim());
  return [
    !movedPage.includes(`${MOVED_MARK} content="worlds.html#otherworld"`) && 'otherworld.html ไม่ใช่หน้าส่งต่อไป worlds#otherworld',
    /location\.replace\([^)]*\+ \(location\.hash \|\|/.test(movedPage) || 'หน้าส่งต่อไม่พก #',
    ...WORLD_H2.filter((t) => !h2.includes(t)).map((t) => `หน้าโลกขาดหัว "${t}"`),
    ...WORLD_IDS.filter((id) => !world.includes(`id="${id}"`)).map((id) => `หน้าโลกขาด id="${id}"`),
    ...srcs.filter(([, s]) => /href="(\.\.\/)*otherworld\.html/.test(s)).map(([n]) => `${n} ยังลิงก์ otherworld.html`),
  ].filter((x) => x && x !== true);
};
const owSrcs = [['docs/guide.html', read('guide.html')], ['docs/worlds.html', read('worlds.html')], ['docs/index.html', read('index.html')], ['docs/whatsnew.html', read('whatsnew.html')], ['src/site/guide.html', readFileSync(new URL('../src/site/guide.html', import.meta.url), 'utf8')], ['src/ui/app.mjs', aboutSrcs[0][1]], ['src/ui/template.html', aboutSrcs[1][1]]];
const owNow = owGap(read('otherworld.html'), read('worlds.html'), owSrcs);
const owCtl = [
  owGap(read('otherworld.html').replace('content="worlds.html#otherworld"', 'content="worlds.html"'), read('worlds.html'), owSrcs),
  owGap(read('otherworld.html'), read('worlds.html').replace('>กติกาต่างโลกทั้งหมด<', '>x<'), owSrcs),
  owGap(read('otherworld.html'), read('worlds.html').replace('id="entry"', 'id="x"'), owSrcs),
  owGap(read('otherworld.html'), read('worlds.html'), [...owSrcs, ['ctl', '<a href="otherworld.html#entry">']]),
  owGap(read('otherworld.html').replace(' + (location.hash ||', ' + (x ||'), read('worlds.html'), owSrcs),
].filter((g) => !g.length).length;
check('otherworld.html เป็นหน้าส่งต่อไปหน้าโลก พก # · หัว h2 ทั้ง 10 + id เดิมครบในหน้าโลก · ไม่มีลิงก์ค้างไป otherworld.html', owNow.length || owCtl, owNow.length ? ` · ${owNow.slice(0, 4).join(' | ')}` : ` (${WORLD_H2.length} หัว · ${WORLD_IDS.length} id · ตัวควบคุมจับ ${5 - owCtl}/5)`);
// 5b) เส้นทางงาน (ui-redo ใบ 21): ทุกอาชีพในทุกสายของ careers.json + การเมือง มีกล่องบนหน้า
// ผลจำลองค้าง (การ์ดเพิ่ม/ลบ/เปลี่ยน id หลังรันจำลอง) = เตือน ไม่ตก — จำลองรันสั่งแยก ไม่ผูก build
const occsOf = (l) => (l.occs ? l.occs.length : new Set(l.steps.map((x) => x.occ)).size);
const jobWant = Object.values(content.era.careers.ladders).reduce((s, l) => s + occsOf(l), 0) + (content.era.careers.office ? 1 : 0);
const jobGot = (moreJobs.match(/<div class="job">/g) ?? []).length;
check('หน้าเฉลยมีเส้นทางงานครบทุกอาชีพในทุกสาย', jobGot !== jobWant || !moreJobs.includes('id="career"'), ` ${jobGot}/${jobWant}`);
const drift = simDrift(content);
// ตารางการ์ดแต่ละหมวด (ใบ 324): ทุกไฟล์ content อยู่ในหมวด · ผลรวมหมวด = การ์ดทั้งหมด · แถวบนหน้า build แล้วตรงที่นับตอนนี้
const grp = cardGroupCounts();
check('ไฟล์ content ทุกไฟล์อยู่ในหมวดบนตารางการ์ดแต่ละหมวด (CARD_GROUPS)', grp.unmapped.length > 0, grp.unmapped.length ? ` ไม่มีหมวด: ${grp.unmapped.join(', ')}` : ` (${grp.rows.length} หมวด)`);
check('ผลรวมตารางการ์ดแต่ละหมวด = การ์ดทั้งหมด', grp.total !== content.events.length, ` ${grp.total}/${content.events.length}`);
const catalogNow = read('catalog.html');
check('ตารางการ์ดแต่ละหมวดบนหน้า = ที่นับจากไฟล์ตอนนี้ (ยังไม่ build ใหม่ = ตก)', !cardGroupRows().split('\n').every((r) => catalogNow.includes(r.trim())));
check('key กล่องเส้นทางงานทุกกล่องมีในไฟล์ผลจำลอง (ladder/ขั้นเปลี่ยนแล้วต้องรัน career:sim ใหม่)', !drift.noFile && drift.staleKeys.length > 0, drift.staleKeys.length ? ` ตกรุ่น ${drift.staleKeys.length}: ${drift.staleKeys.slice(0, 5).join(', ')}` : '');
if (drift.noFile) console.log(`⚠ เตือน: ไม่มี ${SIM_FILE} — หน้าเฉลยส่วนเส้นทางงานไม่มีเลข · รัน npm run career:sim`);
else if (drift.missing.length || drift.gone.length)
  console.log(`⚠ เตือน: ผลจำลองเส้นทางงานค้าง — การ์ดใหม่ไม่มีผล ${drift.missing.length} (${drift.missing.slice(0, 5).join(', ')}) · การ์ดที่หายจากกอง ${drift.gone.length} (${drift.gone.slice(0, 5).join(', ')}) · รัน npm run career:sim แล้ว build`);
else console.log(`ผลจำลองเส้นทางงานตรงชุดการ์ดในกอง (${careerSim().cards.length} ใบ · เกมรุ่น ${careerSim().sha})`);

// ตารางคะแนนชีวิต (ใบ 84): ไม่มีไฟล์หรือสูตรคนละรุ่น = เกมไม่มีตารางใช้ · เตือน ไม่ตก (รันสั่งแยกแบบ career:sim)
const lifePct = readLifePct();
if (!lifePct) console.log(`⚠ เตือน: ไม่มี ${LIFE_PCT_FILE} — เกมไม่มีตารางเทียบคะแนนชีวิต · รัน npm run percentile แล้ว build`);
else if (lifePctStale(lifePct)) console.log(`⚠ เตือน: ${LIFE_PCT_FILE} สูตรรุ่น ${lifePct.scoreVersion} แต่โค้ดรุ่น ${LIFE_SCORE.version} หรือน้ำหนักไม่ตรงกัน — เกมไม่ใช้ตารางนี้ · รัน npm run percentile แล้ว build`);
else console.log(`ตารางคะแนนชีวิตตรงสูตรรุ่น ${LIFE_SCORE.version} (${lifePct.lives} ชีวิต · เกมรุ่น ${lifePct.sha})`);

// 6b) ชาติใหม่เกิดในทวีป (06d): ส่วนหลักของหน้าเฉลยมีครบทุกแคว้น เผ่า อาชีพ · หน้าที่ผู้เล่นใหม่อ่านไม่พูดถึงการเลือกบทบาท (กลุ่มพับชาติเก่ายกเว้น)
// · โอกาสต่อแฟ้มบนหน้าเท่าที่ contBirth สุ่มจริง ±1 จุด
const noOld = (html) => html.replace(/<details class="old"[\s\S]*?<\/details>/, '');
const contMiss = (html) => {
  const has = (name) => html.includes(`<b>${escHtml(name)}</b>`);
  return [...Object.values(CONT_REGIONS), ...Object.values(CONT_RACES), ...Object.values(ISEKAI_CAREERS)].filter((x) => !has(x.name)).map((x) => x.name);
};
const ROLE_TALK = /เทพธิดายื่นบทบาท|เลือกบทบาท|บทบาทตอนเกิด/;
const newPages = { 'catalog ต่างโลก': noOld(cardsIsk), 'spoilers ต่างโลก': noOld(spoilIsk), otherworld: read('worlds.html'), index: read('index.html'), 'guide (กลไกในเกม)': read('guide.html') };
const roleLeft = Object.entries(newPages).filter(([, h]) => ROLE_TALK.test(h)).map(([p]) => p);
// หน้าต่างโลก (กติกาต่างโลกทั้งหมด ย้ายจากหน้า GDD เดิม) เล่าตอนจบชาติทวีปด้วยเกณฑ์ชื่อเสียงจากโค้ด — ไม่งั้นเหลือแค่ระดับตอนจบของบทบาท 4 โลกเดิม
const endTalk = (html) => html.includes('data-fact="contFame"');
if (!endTalk(newPages.otherworld)) roleLeft.push('otherworld (ตอนจบชาติทวีป)');
const spoilNew = noOld(spoilIsk);
const contGone = contMiss(spoilNew);
const regGone = Object.values(CONT_REGIONS).filter((g) => !noOld(cardsIsk).includes(`<b>${escHtml(g.name)}</b>`)).map((g) => g.name);
// ตัวควบคุม: ใส่คำเลือกบทบาทกลับในส่วนใหม่ · ตัดแคว้นแรกออกจากหน้าเฉลย ⇒ ทั้งคู่ต้องถูกจับ
const firstReg = Object.values(CONT_REGIONS)[0].name;
const ctl = ROLE_TALK.test(`${spoilNew}<p>เทพธิดายื่นบทบาทให้เลือก</p>`) && !endTalk(newPages.otherworld.replaceAll('data-fact="contFame"', '')) && contMiss(spoilNew.replaceAll(`<b>${escHtml(firstReg)}</b>`, '')).includes(firstReg);
check('ส่วนต่างโลกพูดถึงทวีปแทนบทบาท: ครบทุกแคว้น เผ่า อาชีพ · ไม่มีคำเลือกบทบาทนอกกลุ่มชาติเก่า', contGone.length || regGone.length || roleLeft.length || !ctl, ` แคว้น ${Object.keys(CONT_REGIONS).length} · เผ่า ${Object.keys(CONT_RACES).length} · อาชีพ ${Object.keys(ISEKAI_CAREERS).length}${contGone.length ? ` · หน้าเฉลยขาด ${contGone.join(' ')}` : ''}${regGone.length ? ` · หน้ารวมการ์ดขาด ${regGone.join(' ')}` : ''}${roleLeft.length ? ` · ยังพูดถึงบทบาท: ${roleLeft.join(' ')}` : ''} · ตัวควบคุม${ctl ? 'จับได้' : 'จับไม่ได้'}`);
const N_BIRTH = 10000;
const brng = makeRng(0xb127);
const born = {};
for (let i = 0; i < N_BIRTH; i++) {
  const b = contBirth(brng);
  born[b.region] = (born[b.region] ?? 0) + 1;
}
const odds = Object.fromEntries([...spoilNew.matchAll(/data-reg="([^"]+)">(\d+)</g)].map((m) => [m[1], Number(m[2])]));
const oddOff = Object.keys(CONT_REGIONS).filter((id) => odds[id] === undefined || Math.abs(odds[id] - (100 * (born[id] ?? 0)) / N_BIRTH) > 1);
check('โอกาสต่อแฟ้มบนหน้าเฉลยตรงที่เกมสุ่ม ±1 จุด', oddOff.length, ` ${Object.keys(odds).length}/${Object.keys(CONT_REGIONS).length} แคว้น · สุ่ม ${N_BIRTH} ครั้ง${oddOff.length ? ` · เพี้ยน ${oddOff.map((id) => `${id} หน้า ${odds[id]}% เกม ${((100 * (born[id] ?? 0)) / N_BIRTH).toFixed(1)}%`).join(' | ')}` : ''}`);

// 7) ภาคผนวกสเปกใน GDD (B115): ทุกไฟล์ .md ใน docs/spec มีหัวข้อบนหน้า · URL อ้างอิงทุกตัวในต้นฉบับกดได้ · หน้าเว็บไม่พาไปหน้า tree/blob บน GitHub อีก
const specPage = read('dev/spec.html');
const spec = specPage.slice(specPage.indexOf(SPEC_START), specPage.indexOf(SPEC_END));
const specHref = new Set([...spec.matchAll(/href="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&')));
const urlsIn = (hrefs) => specFiles().flatMap((f) => bareUrls(readFileSync(new URL(f, SPEC_DIR), 'utf8')).filter((u) => !hrefs.has(u)).map((u) => `${f} ${u}`));
const noDoc = specFiles().filter((f) => !spec.includes(`<details class="doc" id="${docId(f)}">`));
const noHtml = specHtmlFiles().filter((f) => !specHref.has(`../spec/${f}`));
const unlinked = urlsIn(specHref);
// ตัวควบคุม: ตัด URL อ้างอิงตัวแรกออกจากชุด href แล้วด่านต้องจับได้ — กันด่านที่ผ่านเพราะนับไม่เจออะไรเลย
const firstUrl = specFiles().flatMap((f) => bareUrls(readFileSync(new URL(f, SPEC_DIR), 'utf8')))[0];
const caught = firstUrl && urlsIn(new Set([...specHref].filter((h) => h !== firstUrl))).length > 0;
check('ภาคผนวกสเปกใน GDD ครบทุกไฟล์และลิงก์อ้างอิงกดได้', noDoc.length || noHtml.length || unlinked.length || !caught, ` ไฟล์ ${specFiles().length - noDoc.length}/${specFiles().length} · URL ไม่เป็นลิงก์ ${unlinked.length}${unlinked.length ? `: ${unlinked.slice(0, 3).join(' | ')}` : ''}${noHtml.length ? ` · ไม่มีลิงก์ ${noHtml.join(' ')}` : ''} · ตัวควบคุม${caught ? 'จับได้' : 'จับไม่ได้'}`);
const gh = all.flatMap((p) => [...read(`${p}.html`).matchAll(/https?:\/\/github\.com\/[^"\s]*\/(?:tree|blob)\/[^"\s]*/g)].map((m) => `${p}.html → ${m[0]}`));
check('หน้าเว็บไม่ลิงก์ไปหน้า tree/blob บน GitHub', gh.length, ` ${all.length} หน้า${gh.length ? ` · เจอ ${gh.slice(0, 3).join(' | ')}` : ''}`);

// 7b) หน้าคำตัดสินเกม: ทุกไฟล์ใน design/ มีหัวข้อบนหน้าของเรื่องนั้น · หน้าใน docs/dev/ ตรงกับที่ build จาก design/ ตอนนี้ (sync สำเนาใหม่แล้วลืม build = ตก · git checkout ได้ CRLF ไม่นับ)
// CRLF ตัดทั้งสองฝั่ง: checkout แบบ core.autocrlf=true ได้แม่แบบ src/site/design.html + design/*.md เป็น CRLF ⇒ ของที่ build ในด่านก็ CRLF
// ตัวควบคุม: ถอดเอกสารแรกออกจากหน้าสารบัญ ⇒ ต้องถูกจับว่าไม่ครบ และไม่ตรงของที่ build
const designTpl = injectFacts(readFileSync(new URL('../src/site/design.html', import.meta.url), 'utf8'), facts);
const lf = (s) => s?.replace(/\r\n/g, '\n');
// หน้าที่ build เขียนได้กล่องรหัสต่อท้ายเสมอ (ui-redo 72) ⇒ ของคาดหวังต้องผ่าน injectGate ชุดเดียวกัน
const gateHash = readGateHash();
const gated = (html, file) => injectGate(injectDocsLayout(html, pageKind(file), file), gateHash, file);
// หน้าอยู่ใต้ DESIGN_AT · ที่เดิมใต้ docs/ ต้องเป็นหน้าส่งต่อไปหน้าใหม่ (ui-redo 43) — หน้าส่งต่อไม่นับเป็น "เกิน"
const readOr = (p) => (existsSync(new URL(p, docs)) ? read(p) : null);
const designGap = (out, readPage, readOld = readOr) => [
  ...designFiles().filter((f) => !readPage(designPage(f))?.includes(`<details class="doc" id="${docId(f)}"`)).map((f) => `ไม่มี ${f}`),
  ...out.filter(([f, pg]) => lf(readPage(f)) !== lf(gated(designHtml(designTpl, pg, f), DESIGN_AT + f))).map(([f]) => `ค้าง ${f}`),
  ...out.filter(([f, pg]) => lf(readOld(f)) !== designMoved(f, pg.title)).map(([f]) => `ไม่มีหน้าส่งต่อ ${f}`),
  // หน้าเรื่องที่ถูกรวม/ลบแล้วยังค้าง ทั้งที่ใหม่และที่เดิม
  ...readdirSync(new URL(DESIGN_AT, docs)).filter((n) => /^design-.+\.html$/.test(n) && !out.some(([f]) => f === n)).map((n) => `เกิน ${DESIGN_AT}${n}`),
  ...readdirSync(docs).filter((n) => /^design-.+\.html$/.test(n) && !out.some(([f]) => f === n)).map((n) => `เกิน ${n}`),
];
const designMiss = designGap(designOut, (f) => readOr(DESIGN_AT + f));
const cutFirst = designOut.map(([f, pg], i) => [f, i ? pg : { ...pg, body: pg.body.replace(/<details class="doc"[\s\S]*?<\/details>/, '') }]);
const designCtl = designGap(designOut, (f) => gated(designHtml(designTpl, cutFirst.find(([x]) => x === f)[1], f), DESIGN_AT + f)).length >= 2;
// ตัวควบคุมหน้าส่งต่อ: ลบหน้าส่งต่อ 1 ไฟล์ ⇒ ต้องถูกจับ
const movedCtl = designGap(designOut, (f) => readOr(DESIGN_AT + f), (f) => (f === designOut[0][0] ? null : readOr(f))).some((x) => x.startsWith('ไม่มีหน้าส่งต่อ'));
check('หน้าคำตัดสินเกมใต้ dev/ ครบทุกไฟล์ใน design/ ตรงของที่ build และที่เดิมเป็นหน้าส่งต่อ', designMiss.length || !designCtl || !movedCtl, ` ไฟล์ ${designFiles().length} · ${designOut.length} หน้า${designMiss.length ? ` · ${designMiss.slice(0, 4).join(' | ')}` : ''} · ตัวควบคุม${designCtl && movedCtl ? 'จับได้' : 'จับไม่ได้'}`);

// 7c) แถบบนชุดเดียวทุกหน้า: ทุกหน้าใต้ docs/ และ docs/spec/ (ยกเว้น play.html) มี marker ชุดเดียว เนื้อ = ที่ nav.mjs สร้างให้หน้านั้น (ชี้หน้าปัจจุบันถูก) · ไม่มีแถบเก่าค้าง
// อ่านรายชื่อหน้าจากโฟลเดอร์ ⇒ หน้าใหม่ที่ลืมวาง marker ตกเอง · ตัวควบคุม: ถอด marker · แถบของหน้าอื่น · แถบเก่าซ้อน ⇒ ต้องถูกจับทั้งสาม
const navFiles = [...readdirSync(docs).filter((n) => n.endsWith('.html') && n !== 'play.html' && !read(n).includes(MOVED_MARK)), ...readdirSync(new URL('spec/', docs)).filter((n) => n.endsWith('.html')).map((n) => `spec/${n}`)];
const navBad = (file, raw) => {
  const html = raw.replace(/\r\n/g, '\n');
  const b = navBlocks(html);
  if (b.count !== 1 || b.nav === null || b.css === null) return 'ไม่มีแถบ';
  if (b.nav !== navHtml(file) || b.css !== NAV_CSS) return 'แถบไม่ตรง';
  if (html.split('<nav class="top"').length !== 2 || /<nav class="site"/.test(html)) return 'แถบซ้อน';
  return '';
};
const navMiss = navFiles.map((f) => [f, navBad(f, read(f))]).filter(([, why]) => why).map(([f, why]) => `${f} ${why}`);
const navCtl =
  navBad('index.html', read('index.html').replace(/<!--NAV:START-->[\s\S]*?<!--NAV:END-->/, '')) === 'ไม่มีแถบ' &&
  navBad('worlds.html', read('guide.html')) === 'แถบไม่ตรง' &&
  navBad('guide.html', read('guide.html').replace('<header>', '<nav class="top"><a href="index.html">หน้าแรก</a></nav><header>')) === 'แถบซ้อน';
const curOk = navHtml('catalog.html').includes('href="catalog.html" aria-current="page"') && !navHtml('index.html').includes('design') && navHtml('spec/lore-finance-series.html').includes('href="../play.html"');

// 7c2) แถบห้องผู้พัฒนา: หน้าเขียนมือใต้ docs/dev/ ที่มีแถบแท็บ มีครบทุกแท็บใน DEV_TABS (หน้าที่ build สร้างใช้ devNavHtml) · หน้าเรื่องคำตัดสินเกมชี้แท็บนั้น
// ตัวควบคุม: ถอดแท็บคำตัดสินเกมออกจากหน้าแรกของห้อง ⇒ ต้องถูกจับ
const devFiles = readdirSync(new URL('dev/', docs), { recursive: true }).map((f) => `dev/${f.replace(/\\/g, '/')}`).filter((f) => f.endsWith('.html'));
// อ่านเฉพาะบล็อกแท็บ — เนื้อหน้าสารบัญมีลิงก์ชื่อเดียวกันอยู่ด้วย
const devTabMiss = (html) => {
  const tabs = html.match(/<div class="nl-tabs"[\s\S]*?<\/div><\/div>/)?.[0] ?? '';
  return DEV_TABS.filter(([, t]) => !tabs.includes(`>${t}</a>`)).map(([, t]) => t);
};
const devMiss = devFiles.map((f) => [f, read(f)]).filter(([, h]) => h.includes('class="nl-tabs"')).map(([f, h]) => [f, devTabMiss(h)]).filter(([, m]) => m.length).map(([f, m]) => `${f} ขาด ${m.join(' ')}`);
const devCtl = devTabMiss(read('dev/index.html').replace(/<a href="[^"]*dev\/design\.html"[^>]*>คำตัดสินเกม<\/a>/, '')).length === 1;
const devCur = devNavHtml('dev/design-lore.html').includes('href="../dev/design.html" aria-current="true"') && devNavHtml('dev/design.html').includes('href="../dev/design.html" aria-current="page"') && devNavHtml(DEV_MAPS_PAGE).includes('href="../../dev/maps/continent.html" aria-current="page"') && !devNavHtml('dev/plan.html').split('class="nl-tabs"')[1].includes('aria-current');
// 7c3) แถบเว็บแทนแถวบนห้องผู้พัฒนา (ข้อ 292 293): ทุกหน้าที่มีแถวแท็บตรงแถบที่ build เขียน และมีแถบเว็บแถบเดียว · ตัวควบคุม: คืนแถวบนเดิม ⇒ ต้องถูกจับ
const devBarBad = (f, h) => lf(h) !== lf(injectDevNav(h, f)) || h.split('<nav class="top"').length !== 2;
const devBarMiss = devFiles.filter((f) => read(f).includes('class="nl-tabs"') && devBarBad(f, read(f)));
const devBarCtl = devBarBad('dev/index.html', read('dev/index.html').replace('<div class="nl-nav nl-dev">', '<div class="nl-nav nl-dev"><div class="nl-top"></div>'));
// 7e) หน้าดีไซน์ UI (ui-redo 44): ตรงของที่ build ตอนนี้ · design.html เดิมส่งต่อมาที่นี่ · สีทุกตัวแปรในเกมขึ้นหน้า
// · ชิ้นส่วนตัวอย่างอยู่ใน iframe sandbox ว่าง (ไม่มีสคริปต์ ไม่มี same-origin ⇒ แตะ localStorage ไม่ได้) และ srcdoc ไม่มี <script
// ตัวควบคุม: แก้สีในเกม 1 ค่า ⇒ หน้าที่ build ต้องเปลี่ยนและมีค่าใหม่ · เติม allow-scripts ⇒ ต้องถูกจับ
const uiTpl = readFileSync(new URL('../src/ui/template.html', import.meta.url), 'utf8');
const uiBuilt = (tpl) => gated(designHtml(designTpl, uiPage(content, docs, tpl), UI_PAGE.slice(DESIGN_AT.length)), UI_PAGE);
const uiNow = uiBuilt(uiTpl);
const uiHtml = readOr(UI_PAGE) ?? '';
const uiColors = cssVars(uiTpl.match(/<style>([\s\S]*?)<\/style>/)[1]).flatMap((g) => g.vars).filter(([, v]) => /^(#|rgba?\(|hsla?\()/i.test(v));
const uiFrameBad = (html) => {
  const frames = [...html.matchAll(/<iframe[^>]*>/g)].map((m) => m[0]);
  return !frames.length || frames.some((f) => !/ sandbox=""/.test(f) || /&lt;script|<script/i.test(f));
};
const uiMiss = [
  ...(lf(uiHtml) !== lf(uiNow) ? [`ค้าง ${UI_PAGE}`] : []),
  ...(lf(readOr(UI_MOVED_FROM)) !== designMoved(UI_MOVED_FROM, '') ? [`${UI_MOVED_FROM} ไม่ส่งต่อมา ${UI_PAGE}`] : []),
  ...uiColors.filter(([, v]) => !uiHtml.includes(`background:${v}`)).map(([k]) => `ไม่มีสี ${k}`),
  ...(uiFrameBad(uiHtml) ? ['iframe ไม่ปิดสคริปต์'] : []),
];
const [uiK, uiV] = uiColors[0] ?? ['', ''];
const uiRecolor = uiBuilt(uiTpl.replace(`${uiK}:${uiV}`, `${uiK}:#010203`));
const uiCtl =
  uiRecolor !== uiNow && uiRecolor.includes('background:#010203') &&
  uiFrameBad(uiHtml.replace(' sandbox=""', ' sandbox="allow-scripts"'));
check('หน้าดีไซน์ UI ตรงของที่ build สีจากเกมครบ ตัวอย่างไม่รันสคริปต์', uiMiss.length || !uiCtl, ` สี ${uiColors.length}${uiMiss.length ? ` · ${uiMiss.slice(0, 4).join(' | ')}` : ''} · ตัวควบคุม${uiCtl ? 'จับได้' : 'จับไม่ได้'}`);

// 7e3) dev/maps หน้าเดียว (ui-redo 101): ทุกผังมีหัว · ปุ่มสลับ · สคริปต์ห่อของตัวเอง · id ในหน้าไม่ซ้ำ (เดิมทุกหน้าใช้ map/info/here) · ที่เดิมส่งต่อมา #ผัง
// ตัวควบคุม: ถอดหัวผังแรก ⇒ ต้องนับขาด · id ซ้ำ ⇒ ต้องถูกจับ
const mapsGap = (html) => {
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  const dup = [...new Set(ids.filter((x, i) => ids.indexOf(x) !== i))];
  return [
    ...DEV_MAPS.flatMap(([id]) => [
      ...(html.includes(`<section id="${id}"`) ? [] : [`ขาดหัว ${id}`]),
      ...(html.includes(`<a href="#${id}">`) ? [] : [`ขาดปุ่ม ${id}`]),
      ...(html.includes(`MAPS.${id} = () => {\nconst document = mapDoc('${id}');`) ? [] : [`สคริปต์ไม่ห่อ ${id}`]),
    ]),
    ...(dup.length ? [`id ซ้ำ ${dup.slice(0, 3).join(' ')}`] : []),
  ];
};
const mapsHtml = lf(readOr(DEV_MAPS_PAGE) ?? '');
const mapsMiss = [...mapsGap(mapsHtml), ...DEV_MAPS.filter((m) => lf(readOr(`dev/maps/${m[0]}.html`)) !== mapsMoved(m)).map(([id]) => `dev/maps/${id}.html ไม่ส่งต่อมา #${id}`)];
const mapsCtl = mapsGap(mapsHtml.replace(`<section id="${DEV_MAPS[0][0]}"`, '<section')).length === 1 && mapsGap(mapsHtml.replace('</body>', `<i id="${DEV_MAPS[0][0]}"></i></body>`)).some((x) => x.startsWith('id ซ้ำ'));
check('dev/maps หน้าเดียวสลับครบทุกผัง id ไม่ซ้ำ ที่เดิมส่งต่อ', mapsMiss.length || !mapsCtl, ` ผัง ${DEV_MAPS.length}${mapsMiss.length ? ` · ${mapsMiss.slice(0, 4).join(' | ')}` : ''} · ตัวควบคุม${mapsCtl ? 'จับได้' : 'จับไม่ได้'}`);
check('หน้าห้องผู้พัฒนามีแท็บครบชุดเดียวกัน', devMiss.length || !devCtl || !devCur, ` ${devFiles.length} หน้า${devMiss.length ? ` · ${devMiss.slice(0, 4).join(' | ')}` : ''} · ตัวควบคุม${devCtl ? 'จับได้' : 'จับไม่ได้'}`);
check('หน้าห้องผู้พัฒนาใช้แถบเว็บชุดเดียวกับที่ build เขียน', devBarMiss.length || !devBarCtl, ` ${devBarMiss.length ? `ค้าง ${devBarMiss.slice(0, 4).join(' ')} (build ใหม่)` : 'ตรงทุกหน้า'} · ตัวควบคุม${devBarCtl ? 'จับได้' : 'จับไม่ได้'}`);
check('ทุกหน้ามีแถบบนชุดเดียวและชี้หน้าปัจจุบัน', navMiss.length || !navCtl || !curOk, ` ${navFiles.length} หน้า${navMiss.length ? ` · ${navMiss.slice(0, 4).join(' | ')}` : ''} · ตัวควบคุม${navCtl ? 'จับได้' : 'จับไม่ได้'}`);

// 7c4) เลย์เอาต์เว็บเอกสาร (ui-redo 32): ทุกหน้าในขอบเขต (คิดจาก docs/ ตอนนี้) มีบล็อกเลย์เอาต์ตรงที่ build ฉีด · ขอบเขตมีชุดหลักครบ ไม่มีหน้านอกขอบเขต (ตัวเกม · หน้าส่งต่อ)
// ตัวควบคุม: ถอดบล็อกเลย์เอาต์ออกจากหน้าแรกของขอบเขต ⇒ ต้องถูกจับ
const dtScope = docsScope(docs);
const dtFiles = dtScope.map((p) => p.f);
const layoutBad = (p, html) => lf(html) !== lf(injectDocsLayout(html, p.k, p.f)) || !html.includes(DOCS_LAYOUT_START);
const dtMust = ['index.html', 'guide.html', 'whatsnew.html', 'worlds.html', 'catalog.html', 'spec/lore-finance-series.html', 'dev/ui.html', 'dev/design.html', 'dev/index.html', 'dev/spec.html', DEV_MAPS_PAGE];
const dtOut = (f) => f === 'play.html' || read(f).includes(MOVED_MARK);
const dtMiss = [
  ...dtScope.filter((p) => layoutBad(p, read(p.f))).map((p) => `เลย์เอาต์ค้าง ${p.f} (build ใหม่)`),
  ...dtMust.filter((f) => !dtFiles.includes(f)).map((f) => `ขาด ${f}`),
  ...dtFiles.filter((f) => !existsSync(new URL(f, docs)) || dtOut(f)).map((f) => `เกิน ${f}`),
  ...(dtScope.filter((p) => p.k === 'map').length !== dtFiles.filter((f) => f.startsWith('dev/maps/')).length ? ['dev/maps ไม่ได้ชนิดแผนที่'] : []),
];
const dtCut = (h) => h.slice(0, h.indexOf(DOCS_LAYOUT_START)) + h.slice(h.indexOf(DOCS_LAYOUT_END) + DOCS_LAYOUT_END.length);
const dtCtl = dtScope.length > 0 && layoutBad(dtScope[0], dtCut(read(dtScope[0].f)));
check('ทุกหน้าในขอบเขตเว็บเอกสารมีเลย์เอาต์กลางชุดปัจจุบัน', dtMiss.length || !dtCtl, ` ${dtFiles.length} หน้า${dtMiss.length ? ` · ${dtMiss.slice(0, 4).join(' | ')}` : ''} · ตัวควบคุม${dtCtl ? 'จับได้' : 'จับไม่ได้'}`);

// 7c5) header แบบเดียวทุกหน้า (ui-redo 78): ทุกหน้าในขอบเขตมี <header> เว็บ (ยกเว้นหน้าแรก = header.home · แผนที่ = แถบเลือกผังเต็มจอ) · CSS header อยู่ที่ HEAD_CSS ที่เดียว หน้าไม่ฝัง header{…} เอง (header.sb ในจอจำลองไม่นับ)
// ตัวควบคุม: (ก) ถอด header หน้าเดียว ⇒ ตก (ข) ฝัง header{background:#2F3833} กลับหน้าเดียว ⇒ ตก
const headFree = new Set(['index.html', DEV_MAPS_PAGE]);
const headStyles = (html) => (dtCut(html).match(/<style[^>]*>[\s\S]*?<\/style>/g) ?? []).join('\n');
const headOwnRule = (html) => /(^|[{};\n])\s*header(\s+[a-z0-9]+)?\s*\{/.test(headStyles(html));
const headBad = (f, html) => [...(!headFree.has(f) && !html.includes('<header>') ? [`ไม่มี header ${f}`] : []), ...(f !== 'index.html' && headOwnRule(html) ?[`ฝัง header{} เอง ${f}`] : [])];
const headMiss = dtFiles.flatMap((f) => headBad(f, read(f)));
const headPick = dtFiles.find((f) => !headFree.has(f));
const headCtlA = headBad(headPick, read(headPick).replace('<header>', '<div>')).length > 0;
const headCtlB = headBad(headPick, read(headPick).replace('</style>', 'header{background:#2F3833}</style>')).length > 0;
check('ทุกหน้าในขอบเขตใช้ header เว็บแบบเดียว ไม่ฝัง CSS เอง', headMiss.length || !headCtlA || !headCtlB, ` ${dtFiles.length} หน้า${headMiss.length ? ` · ${headMiss.slice(0, 4).join(' | ')}` : ''} · ตัวควบคุม ก${headCtlA ? 'จับได้' : 'จับไม่ได้'} ข${headCtlB ? 'จับได้' : 'จับไม่ได้'}`);

// 7d) แผนงาน (ui-redo 23 · ย้ายไป whatsnew ui-redo 69): แถวหมวดใต้หัวกำลังทำ = ชื่อหมวดของหัว "กำลังทำ" ใน whatsnew ตามลำดับ ไม่มีตัวเลข · ทุกลิงก์มี id ปลายทางในหน้า whatsnew
// · rel.mjs ยังเห็นว่าหัวกำลังทำแบ่งหมวด (หัวมี id แล้ว — guard ที่หาแค่ <h3> เปล่าจะหลุด)
// ตัวควบคุม: เติมหมวดใหม่ 1 หมวดใน whatsnew ⇒ กล่องที่คาดต้องเปลี่ยน · ถอด id หัวแรก ⇒ ลิงก์ต้องหาปลายทางไม่เจอ
const wn = read('whatsnew.html');
const roadCats = soonCats(wn);
const roadIn = (html) => { const a = html.indexOf(ROAD_START); const b = html.indexOf(ROAD_END); return a < 0 || b < a ? null : html.slice(a + ROAD_START.length, b); };
const roadNow = roadIn(wn);
// หน้าแรกเหลือแค่หัว + ปุ่มเล่น (ui-redo 105 · ข้อ 220) — กล่องแผนงาน/ระบบหลักกลับมา = ตก
const homeLeftIn = (html) => ['ROADMAP:START', 'class="road"', 'class="sys"', '>ระบบหลัก<', 'class="footnote"'].filter((s) => html.includes(s));
const homeLeft = homeLeftIn(read('index.html'));
const homeCtl = homeLeftIn(read('index.html').replace('</div></header>', '<details class="sys"><summary><h2>ระบบหลัก</h2></summary></details>\n</div></header>')).length === 2;
const coreAbout = read('guide.html').includes('<h2 id="core">ระบบหลัก</h2>');
const roadNoId = (w) => soonCats(w).filter((c) => !w.includes(`id="${c.id}"`)).map((c) => c.name);
const relSrc = readFileSync(new URL('../scripts/rel.mjs', import.meta.url), 'utf8');
const relSees = /\/<h3\[\\s>\]\//.test(relSrc);
// แทรกหน้า <h2> ที่ปิดหัวกำลังทำ — หัววางแผนไว้คั่นก่อนแพตช์โน้ต หมวดของมันไม่ใช่แผนงาน
const soonStart = wn.indexOf('<h2>กำลังทำ</h2>');
const soonEnd = soonStart + 1 + wn.slice(soonStart + 1).search(/<h2[\s>]/);
const wnMore = `${wn.slice(0, soonEnd)}<h3>หมวดทดสอบ</h3>\n  <ul>\n    <li>x</li>\n  </ul>\n\n  ${wn.slice(soonEnd)}`;
const roadCtl = roadmapHtml(soonCats(wnMore)) !== roadNow && roadNoId(wn.replace(`<h3 id="${roadCats[0]?.id}">`, '<h3>')).length === 1;
const roadBad = [!roadCats.length && 'whatsnew ไม่มีหมวดใต้กำลังทำ', roadNow !== roadmapHtml(roadCats) && 'แถวหมวดใน whatsnew ไม่ตรงหัวกำลังทำ (build ใหม่)', homeLeft.length && `หน้าแรกยังมี ${homeLeft.join(' ')}`, !coreAbout && 'guide ไม่มีหัวระบบหลัก (กลไกในเกม)', roadNoId(wn).length && `หัวไม่มี id: ${roadNoId(wn).join(' ')}`, !relSees && 'rel.mjs guard ไม่เห็นหัวที่มี id', /\d/.test((roadNow ?? '').replace(/<[^>]+>/g, '')) && 'แถวมีตัวเลข'].filter(Boolean);
check('แถวหมวดใต้หัวกำลังทำใน whatsnew ตรงหมวดและลิงก์ถึงหัวหมวด · หน้าแรกไม่มีแผนงาน/ระบบหลัก · guide มีระบบหลัก', roadBad.length || !roadCtl || !homeCtl, ` ${roadCats.length} หมวด${roadBad.length ? ` · ${roadBad.join(' | ')}` : ''} · ตัวควบคุม${roadCtl && homeCtl ? 'จับได้' : 'จับไม่ได้'}`);

// 7d) ข้อในกำลังทำผูกกับใบ (ui-redo 128): ทุกข้อมี data-tickets หรือ data-backlog · ไม่มีข้อที่ใบปิดแล้วยังค้าง (รายการปิดแล้วอยู่ใน repo ที่ rel.mjs เขียน)
// · rel.mjs ถอดได้จริง: ปิดทุกใบของหมวดแรก ⇒ หมวดหายทั้งหมวดพร้อมแถวลิงก์ · เลขที่ไม่มีใครอ้าง ⇒ unknown
// ตัวควบคุม: ข้อปลอมผูกกับใบที่ปิดแล้ว ⇒ ตก · ข้อไม่มีป้าย ⇒ ตก
const doneIds = Object.keys(JSON.parse(readFileSync(new URL(`../${DONE_FILE}`, import.meta.url), 'utf8')));
const soonNow = soonItems(wn);
const tkBad = [...(!doneIds.length || doneIds.some((id) => !TICKET_ID.test(id)) ? [`${DONE_FILE} ว่าง/เลขแปลก`] : []), ...soonTicketProblems(wn, doneIds)];
const fakeLi = (a) => wn.replace(/(<h2>กำลังทำ<\/h2>[\s\S]*?<ul>)/, `$1\n    <li${a}><span class="tag soon">กำลังทำ</span><b>ข้อทดสอบ</b></li>`);
const firstCat = soonNow[0]?.cat;
const firstIds = [...new Set(soonNow.filter((it) => it.cat === firstCat).flatMap((it) => it.tickets))];
const dropCat = dropDone(wn, firstIds);
const tkCtl = soonTicketProblems(fakeLi(` data-tickets="${doneIds[0]}"`), doneIds).length > tkBad.length
  && soonTicketProblems(fakeLi(''), doneIds).length > tkBad.length
  && soonItems(wn).length === soonNow.length
  && (soonNow.some((it) => it.cat === firstCat && it.backlog) || (!soonCats(dropCat.html).some((c) => c.name === firstCat) && !roadIn(dropCat.html).includes(soonId(firstCat)) && !dropCat.unknown.length))
  && dropDone(wn, ['zz999']).unknown[0] === 'zz999';
check('ข้อในกำลังทำผูกกับใบ และไม่มีข้อที่ใบปิดแล้วค้าง', tkBad.length || !tkCtl, ` ${soonNow.length} ข้อ · backlog ${soonNow.filter((it) => it.backlog).length} · ปิดแล้ว ${doneIds.length} ใบ${tkBad.length ? ` · ${tkBad.slice(0, 5).join(' | ')}${tkBad.length > 5 ? ` …อีก ${tkBad.length - 5}` : ''}` : ''} · ตัวควบคุม${tkCtl ? 'จับได้' : 'จับไม่ได้'}`);

// 7d) แผนข้างหน้า (ui-redo 100): หัว "วางแผนไว้" มี id · อยู่นอกหัวกำลังทำ · ไม่มีคำของห้องผู้พัฒนา/โลกที่ปิดอยู่ · หัวกำลังทำอ่านได้ครบเท่าตอนไม่มีส่วนแผน · dev/plan เป็นหน้าส่งต่อมาที่นี่ และไม่อยู่ในแถบห้องผู้พัฒนา
// ตัวควบคุม: เติมคำ "ใบงาน" ในส่วนแผน ⇒ ตก · ย้ายส่วนแผนเข้าไปในหัวกำลังทำ ⇒ ตก
const planAt = planPart(wn);
const planSect = planAt ? wn.slice(...planAt) : '';
const wnNoPlan = planAt ? wn.slice(0, planAt[0]) + wn.slice(planAt[1]) : wn;
const soonShort = (w) => JSON.stringify(soonCats(w)) !== JSON.stringify(soonCats(wnNoPlan)) || soonItems(w).length !== soonItems(wnNoPlan).length;
const planBadOf = (w) => [...planProblems(w), ...(soonShort(w) ? ['หัวกำลังทำอ่านได้ไม่เท่าตอนไม่มีส่วนแผน'] : [])];
const planPage = read(PLAN_FROM);
const planBad = [
  ...planBadOf(wn),
  ...(!planPage.includes(`${MOVED_MARK} content="whatsnew.html#${PLAN_ID}"`) ? [`${PLAN_FROM} ไม่ใช่หน้าส่งต่อไป whatsnew#${PLAN_ID}`] : []),
  ...(DEV_TABS.some(([h]) => h === PLAN_FROM) ? [`แถบห้องผู้พัฒนายังมี ${PLAN_FROM}`] : []),
];
const midSoon = wnNoPlan.indexOf('</ul>', wnNoPlan.indexOf('<h2>กำลังทำ</h2>')) + '</ul>'.length;
const planCtl = !!planAt
  && planBadOf(`${wn.slice(0, planAt[1])}<ul><li>ข้อทดสอบ ใบงาน</li></ul>\n  ${wn.slice(planAt[1])}`).length > planBadOf(wn).length
  && planBadOf(`${wnNoPlan.slice(0, midSoon)}${planSect}${wnNoPlan.slice(midSoon)}`).length > planBadOf(wn).length;
check('แผนข้างหน้าอยู่ในแพตช์โน้ตเป็นภาษาผู้เล่น นอกหัวกำลังทำ · dev/plan ส่งต่อมาที่นี่', planBad.length || !planCtl, ` ${(planSect.match(/<li[\s>]/g) ?? []).length} ข้อ${planBad.length ? ` · ${planBad.join(' | ')}` : ''} · ตัวควบคุม${planCtl ? 'จับได้' : 'จับไม่ได้'}`);

// 7d) หน้าโลกที่เล่นได้ (three-worlds 08): บอกแค่ทางที่ผู้เล่นเห็นบนจอเสมอ — ทางลับที่เป็นเหตุสุ่ม (ทริปศาลทั้งตัว court.mjs) ห้ามมีแม้แต่คำ
// · ทางเกิดครบทุกทางจาก PATHS · แผนภาพ 3 กล่องไม่มีป้ายบนลูกศร (svg มีแค่ <text> ชื่อฉาก) · ลิงก์ไปหน้าต่างโลก
// ตัวควบคุม: เติมคำทางลับ 1 คำ · ป้ายบนลูกศร 1 ป้าย ⇒ ต้องถูกจับ
const SECRET_TALK = /เฉียดตาย|เกือบตาย|เรียกตัว|ศาลยม|ผู้ลงทัณฑ์|โกงความตาย/;
const WORLD_NAMES = ['ชาตินี้', 'ปรโลก', 'ต่างโลก'];
const worldsBad = (html) => {
  const why = [];
  if (SECRET_TALK.test(html)) why.push(`คำทางลับ "${html.match(SECRET_TALK)[0]}"`);
  const svg = html.match(/<svg[\s\S]*?<\/svg>/)?.[0] ?? '';
  const labels = [...svg.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
  if (labels.length !== 3 || !WORLD_NAMES.every((n) => labels.includes(n))) why.push(`แผนภาพ: ${labels.join(' ') || 'ไม่มี'}`);
  const pathsMiss = Object.keys(facts).filter((k) => /^path[A-Z]/.test(k) && !html.includes(`data-fact="${k}"`));
  if (pathsMiss.length) why.push(`ทางเกิดขาด ${pathsMiss.join(' ')}`);
  if (!html.includes('href="#otherworld"') || !html.includes('id="otherworld"')) why.push('ไม่ลิงก์ส่วนต่างโลก');
  return why;
};
const worldsHtml = read('worlds.html');
const worldsMiss = worldsBad(worldsHtml);
const worldsCtl = worldsBad(worldsHtml.replace('</main>', '<p>เฉียดตาย</p></main>')).length === 1 && worldsBad(worldsHtml.replace('</svg>', '<text>ตาย</text></svg>')).length === 1;
check('หน้าโลกที่เล่นได้: ไม่มีคำทางลับ · แผนภาพ 3 กล่องไม่มีป้ายลูกศร · ทางเกิดครบ · ลิงก์ส่วนต่างโลก', worldsMiss.length || !worldsCtl, `${worldsMiss.length ? ` · ${worldsMiss.join(' | ')}` : ''} · ตัวควบคุม${worldsCtl ? 'จับได้' : 'จับไม่ได้'}`);

// 8) คู่มือ (B121): ป้ายปุ่มทุกตัวในค่ากลางขึ้นคู่มือพร้อมคำอธิบาย · หน้าจอเกมไม่เขียนป้ายเหล่านั้นตรงซ้ำ (ไม่งั้นแก้ค่ากลางแล้วเกมไม่ตาม)
const guide = read('guide.html');
const appSrc = readFileSync(new URL('../src/ui/app.mjs', import.meta.url), 'utf8');
const literal = (src) => Object.values(BTN).filter((v) => src.includes(`button('${v}'`));
const noGuide = Object.entries(BTN).filter(([k, v]) => !guide.includes(`<b class="btn">${v}</b>`) || !BTN_HELP[k]);
// ตัวควบคุม: ซอร์สที่เขียนป้ายตรงต้องถูกจับ
const litCaught = literal(`button('${BTN.next}', null, f)`).length === 1;
check('คู่มือมีป้ายปุ่มจากค่ากลางครบ และเกมไม่เขียนป้ายซ้ำ', noGuide.length || literal(appSrc).length || !litCaught, ` ปุ่ม ${Object.keys(BTN).length - noGuide.length}/${Object.keys(BTN).length}${literal(appSrc).length ? ` · เขียนตรง: ${literal(appSrc).join(' ')}` : ''} · ตัวควบคุม${litCaught ? 'จับได้' : 'จับไม่ได้'}`);

// 9) เลขรุ่นในเกมลิงก์แพตช์โน้ต (B121): text fragment เลื่อนไปที่คำแรกที่ตรง ⇒ เลขรุ่นแต่ละตัวต้องโผล่ครั้งแรกที่หัวข้อของรุ่นนั้น
// หน้าเล่นแยกไฟล์ (ui-redo 96): เลขรุ่น/โน้ต/โค้ดอยู่ใน play.js · ด่านที่อ่าน "ตัวเกม" อ่าน HTML + สคริปต์รวมกัน
const play = `${read('play.html')}\n${read(PLAY_FILES.app)}`;
// id ของหัวรุ่นไม่ใช่ข้อความบนจอ text fragment ไม่นับ
const notes = read('whatsnew.html').replace(/<h3 id="v[\d.]+">/g, '<h3>');
const vers = [...notes.matchAll(/<h3>(v\d+\.\d+\.\d+)/g)].map((m) => [m[1], m.index + 4]);
const early = vers.filter(([v, at]) => notes.search(new RegExp(`${v.replace(/\./g, '\\.')}(?!\\d)`)) !== at).map(([v]) => v);
check('เลขรุ่นในเกมเป็นลิงก์แพตช์โน้ต และหัวข้อแต่ละรุ่นเป็นจุดแรกที่เลขนั้นโผล่', !play.includes('whatsnew.html#:~:text=') || !play.includes('<a id="appVer"') || !vers.length || early.length, ` ${vers.length} รุ่น${early.length ? ` · โผล่ก่อนหัวข้อ: ${early.slice(0, 5).join(' ')}` : ''}`);

// 9a) เลขเวอร์ชันมีที่เดียว (src/version.json): ซอร์สอื่นใต้ src/ ไม่ถือเลข ไม่งั้น bump ต้องแก้หลายไฟล์และชนกันตอน merge · เกมที่ build แล้วใช้เลขจากไฟล์นั้น
// ตัวควบคุม: ใส่บรรทัดเลขกลับใน app.mjs · เกมที่ build จากเลขอื่น ⇒ ต้องถูกจับทั้งคู่
const ver = readVersion();
const verRe = new RegExp(`APP_(?:VERSION|BUILD)\\s*=\\s*['"\`]|${ver.version.replace(/\./g, '\\.')}(?!\\d)`);
const srcRoot = new URL('../src/', import.meta.url);
const srcFiles = readdirSync(srcRoot, { recursive: true }).map((f) => f.replace(/\\/g, '/')).filter((f) => /\.(mjs|html)$/.test(f));
const verHeld = (files) => files.filter(([, text]) => verRe.test(text)).map(([f]) => f);
const srcTexts = srcFiles.map((f) => [f, readFileSync(new URL(f, srcRoot), 'utf8')]);
const held = verHeld(srcTexts);
const playVer = (html, v) => html.includes(versionLines(v));
const verCtl = verHeld([['ui/app.mjs', `${appSrc}\nconst APP_VERSION = '${ver.version}';`]]).length > 0 && !playVer(play, { ...ver, version: 'v0.0.00' });
check('เลขเวอร์ชันอยู่ที่ src/version.json ที่เดียว และเกมใช้เลขนั้น', held.length || !playVer(play, ver) || !verCtl, ` ${ver.version} · ${ver.build} · ซอร์ส ${srcTexts.length} ไฟล์${held.length ? ` · ถือเลขเอง: ${held.join(' ')}` : ''}${playVer(play, ver) ? '' : ' · play.html ไม่ได้ build จากเลขนี้'} · ตัวควบคุม${verCtl ? 'จับได้' : 'จับไม่ได้'}`);

// 9c) แจ้งอัปเดตในเกม (ui-redo 22): เกมที่ build แล้วฝังรุ่นที่มีโน้ตชุดเดียวกับแพตช์โน้ต · ข้อความไม่มีแท็ก/entity หลุด และไม่ยาวเกินเพดานตัด
// รุ่นปัจจุบันไม่มีโน้ต (bump ของเลน) = เตือน ไม่ตก — แผ่นใช้รุ่นล่าสุดที่มีโน้ต
// ตัวควบคุม: ล้างข้อของรุ่นบนสุดใน whatsnew ⇒ รุ่นนั้นต้องหลุดจากชุด และชุดที่ได้ต้องไม่ตรงที่ฝัง
const wnNow = read('whatsnew.html');
const notesLog = releaseLog(wnNow);
const notesIn = (html, log) => html.includes(notesLines(log));
const notesDirty = notesLog.flatMap((r) => r.items).filter((t) => /[<>]|&[#\w]+;/.test(t) || t.length > NOTE_CUT);
const topV = notesLog[0]?.v;
const wnEmptied = topV ? wnNow.replace(new RegExp(`(<h3[^>]*>${topV.replace(/\./g, '\\.')} <small>[^<]*</small></h3>\\s*<ul>)[\\s\\S]*?(</ul>)`), '$1$2') : wnNow;
const cutLog = releaseLog(wnEmptied);
const notesCtl = !!topV && cutLog[0]?.v !== topV && !notesIn(play, cutLog);
if (topV !== ver.version) console.log(`  ⚠ ${ver.version} ไม่มีข้อในแพตช์โน้ต — แผ่นแจ้งอัปเดตใช้ ${topV ?? '(ไม่มีรุ่นไหนมีโน้ต)'} (เตือน ไม่ตก)`);
check('แจ้งอัปเดตในเกม: เกมฝังรุ่นที่มีโน้ตชุดเดียวกับแพตช์โน้ต ข้อความล้วนไม่เกินเพดาน', !notesLog.length || !notesIn(play, notesLog) || notesDirty.length || !notesCtl, ` ${notesLog.length} รุ่น · ล่าสุด ${topV} ${notesLog[0]?.items.length ?? 0} ข้อ${notesIn(play, notesLog) ? '' : ' · play.html ไม่ได้ build จากแพตช์โน้ตนี้'}${notesDirty.length ? ` · ข้อความไม่สะอาด ${notesDirty.length}: ${notesDirty[0].slice(0, 60)}` : ''} · ตัวควบคุม${notesCtl ? 'จับได้' : 'จับไม่ได้'}`);

// 9a2) ภาพฉากสำคัญ (ui-redo 31): ทุกชิ้นของทุกฉากเป็น path จริง (ลืม ... กับตัวช่วยที่คืนหลายชิ้น = ชิ้นนั้นหายจากภาพเงียบ ๆ) · การ์ดที่ผูกใน SCENE_OF มีอยู่จริง · ฉากที่ผูกมีภาพ
// ตัวควบคุม: id การ์ดปลอม 1 ตัว · ชิ้นภาพซ้อน array 1 ชิ้น ⇒ ต้องถูกจับ
const sceneMap = [...(appSrc.match(/const SCENE_OF = new Map\(\[([\s\S]*?)\]\);/)?.[1] ?? '').matchAll(/\['([\w-]+)', '([\w-]+)'\]/g)].map((m) => [m[1], m[2]]);
const sceneUsed = [...sceneMap.map(([, v]) => v), ...(appSrc.match(/const BIRTH_SCENE = \[([^\]]*)\]/)?.[1] ?? '').match(/[\w-]+/g) ?? [], ...[...appSrc.matchAll(/sceneSvg\(gone \? '([\w-]+)' : '([\w-]+)'/g)].flatMap((m) => [m[1], m[2]])];
const ENGINE_CARDS = ['early_retire'];
const sceneBadParts = (ids, get) => ids.filter((id) => !get(id) || get(id).parts.some((x) => !x || typeof x.d !== 'string'));
const sceneNoCard = (pairs, evs) => pairs.filter(([id]) => !evs.has(id) && !ENGINE_CARDS.includes(id)).map(([id]) => id);
const evIds = new Set(content.events.map((e) => e.id));
const sceneMiss = [...sceneBadParts([...new Set(sceneUsed)], sceneArt).map((id) => `ภาพ ${id} พัง/ไม่มี`), ...sceneNoCard(sceneMap, evIds).map((id) => `ไม่มีการ์ด ${id}`)];
const sceneCtl = sceneNoCard([...sceneMap, ['no_such_card', 'death']], evIds).includes('no_such_card') && sceneBadParts(['death'], () => ({ parts: [...sceneArt('death').parts, [sceneArt('death').parts[0]]] })).length === 1;
check('ภาพฉากสำคัญ: ทุกชิ้นวาดได้ · การ์ดที่ผูกมีจริง', sceneMiss.length || sceneMap.length < 1 || !sceneCtl, ` ${ART_SCENE_IDS.length} ภาพ · ผูก ${sceneMap.length} การ์ด + แรกเกิด + การ์ดตาย${sceneMiss.length ? ` · ${sceneMiss.join(' | ')}` : ''} · ตัวควบคุม${sceneCtl ? 'จับได้' : 'จับไม่ได้'}`);
// หน้าเล่นวาดฉากก่อนภาพประจำการ์ด — ผูกฉากให้การ์ดที่วาดภาพเองแล้ว = ภาพนั้นหายเงียบ
{
  const own = await loadCardPics();
  const hidden = (pairs) => pairs.filter(([id]) => Object.hasOwn(own, id)).map(([id]) => id);
  const bad = hidden(sceneMap);
  const ctlHit = hidden([['young_wedding_poor_01', 'wed_ask']]).length === 1;
  check('ภาพฉากสำคัญ: ไม่ทับภาพประจำการ์ด', bad.length || !ctlHit, `${bad.length ? ` ฉากทับภาพของการ์ด: ${bad.join(' ')}` : ''} · ตัวควบคุม${ctlHit ? 'จับได้' : 'จับไม่ได้'}`);
}

// 9a3) ภาพหมวดการ์ดผล (ui-redo 62 · ข้อ 120): ครบ 10 หมวด ทุกชิ้นเป็น path จริง · ป้ายใบ 60 ทุกค่าตกหมวดที่มีภาพ · หน้าเล่นวาดภาพหมวดจริง (ภาพหมวดหาย = การ์ดผลไม่มีภาพเงียบ ๆ)
// ตัวควบคุม: ถอดภาพ 1 หมวด · ชิ้นภาพซ้อน array · ป้ายที่ไม่มีหมวด · ถอดการวาดออกจาก app.mjs ⇒ ต้องถูกจับ
const CAT_WANT = ['after', 'far', 'loss', 'ill', 'pet', 'self', 'luck', 'good', 'bad', 'mid'];
const catBad = (ids, get) => ids.filter((k) => !get(k) || cardPicGaps({ [k]: get(k).parts }, [k]).broken.length);
const catTagBad = (tags, ok) => tags.filter((t) => !ok.includes(resultArtCat({ tag: t })));
const catDrawn = (src) => /catSvg\(resultArtCat\(card\)\)/.test(src);
const catMiss = [...catBad(CAT_WANT, catArt).map((k) => `ภาพ ${k} พัง/ไม่มี`), ...CAT_IDS.filter((k) => !CAT_WANT.includes(k)).map((k) => `หมวดเกิน ${k}`), ...catTagBad(RESULT_TAGS, CAT_IDS).map((t) => `ป้าย ${t} ไม่ตกหมวดที่มีภาพ`), ...(catDrawn(appSrc) ? [] : ['app.mjs ไม่วาดภาพหมวด'])];
const catCtl = catBad(CAT_WANT, (k) => (k === 'loss' ? null : catArt(k))).length === 1
  && catBad(['loss'], () => ({ parts: [...catArt('loss').parts, [catArt('loss').parts[0]]] })).length === 1
  && catTagBad(['good'], ['mid']).length === 1;
const catCtl2 = !catDrawn(appSrc.replace('catSvg(resultArtCat(card))', 'null'));
check('ภาพหมวดการ์ดผลครบ 10 หมวด · ป้ายทุกค่าตกหมวดที่มีภาพ · หน้าเล่นวาดจริง', catMiss.length || !catCtl || !catCtl2, ` ${CAT_IDS.length} หมวด · ป้าย ${RESULT_TAGS.length} ค่า${catMiss.length ? ` · ${catMiss.join(' | ')}` : ''} · ตัวควบคุม${catCtl && catCtl2 ? 'จับได้' : 'จับไม่ได้'}`);

// 9b) ฟอนต์ไฟล์ในเว็บชุดเดียวทุกหน้า (ui-redo 96 · ข้อ 205): หน้าเล่นมี @font-face ครบทุกแบบที่ใช้ ชี้ fonts/*.woff2 ที่มีจริงและตรงต้นฉบับ src/ui/fonts
// · fonts.css ตรงตาราง FONTS · ทุกไฟล์ใต้ docs/ (html/js/css) ไม่ดึง Google Fonts
// ตัวควบคุม: ถอด @font-face หนึ่งแบบ · เติม <link> Google Fonts ในหน้าเอกสาร · ลบไฟล์ฟอนต์หนึ่งไฟล์ ⇒ ต้องถูกจับทุกแบบ
{
  const srcFont = (f) => readFileSync(new URL(`../src/ui/fonts/${f}.woff2`, import.meta.url));
  const has = (f) => existsSync(new URL(`${FONT_DIR}${f}.woff2`, docs)) && readFileSync(new URL(`${FONT_DIR}${f}.woff2`, docs)).equals(srcFont(f));
  const playGap = (html, ok = has) => playFonts().filter(([fam, w, f]) => !html.includes(`@font-face { font-family:"${fam}"; font-weight:${w}; font-style:normal; font-display:swap; src:url(${FONT_DIR}${f}.woff2) format('woff2'); }`) || !ok(f)).map(([fam, w]) => `${fam} ${w}`);
  const webFiles = (dir = '') => readdirSync(new URL(dir, docs), { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? webFiles(`${dir}${d.name}/`) : /\.(html|js|css)$/.test(d.name) ? [`${dir}${d.name}`] : []));
  const GOOGLE = /fonts\.(googleapis|gstatic)\.com/;
  const googleIn = (rd) => webFiles().filter((f) => GOOGLE.test(rd(f)));
  const cssOk = existsSync(new URL(FONT_CSS, docs)) && toLf(read(FONT_CSS)) === fontsCss(FONTS, '');
  const fileMiss = FONTS.filter(([, , f]) => !has(f)).map(([, , f]) => f);
  const miss = [...playGap(read('play.html')).map((x) => `หน้าเล่นขาด ${x}`), ...googleIn(read).map((f) => `ดึง Google Fonts ${f}`), ...fileMiss.map((f) => `ไม่มี/ไม่ตรง ${FONT_DIR}${f}.woff2`), ...(cssOk ? [] : [`${FONT_CSS} ไม่ตรงตาราง`])];
  const [f0] = playFonts();
  const ctl = {
    'ถอด @font-face': playGap(read('play.html').replace(`font-family:"${f0[0]}"; font-weight:${f0[1]};`, '')).length > 0,
    'Google Fonts ในหน้าเอกสาร': googleIn((f) => (f === 'guide.html' ? read(f).replace('</head>', '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Pridi"></head>') : read(f))).includes('guide.html'),
    'ไฟล์ฟอนต์หาย': playGap(read('play.html'), (f) => f !== f0[2] && has(f)).length > 0,
  };
  const ctlBad = Object.entries(ctl).filter(([, v]) => !v).map(([k]) => k);
  check('ฟอนต์ไฟล์ในเว็บชุดเดียว: หน้าเล่นครบทุกแบบ · ไฟล์ตรงต้นฉบับ · fonts.css ตรงตาราง · ไม่มีไฟล์ไหนดึง Google Fonts', miss.length || ctlBad.length, ` หน้าเล่น ${PLAY_FACES.length} แบบ · ไฟล์ ${FONTS.length - fileMiss.length}/${FONTS.length} · ตรวจ ${webFiles().length} ไฟล์${miss.length ? ` · ${miss.slice(0, 4).join(' | ')}` : ''} · ตัวควบคุม${ctlBad.length ? `จับไม่ได้: ${ctlBad.join(' ')}` : 'จับได้'}`);
}

// 9b2) หน้าเล่นแยกไฟล์ (ui-redo 96 · ข้อ 192 203 204): HTML ≤ 100 KB · สคริปต์ชื่อคงที่ต่อ ?v=เลขรุ่น defer ข้อมูลก่อนโค้ด · service worker เก็บชุดเดียวกัน
// · โครงหน้าเปิด (หัว + ปุ่มเริ่ม) อยู่ใน HTML ก่อนสคริปต์ · boot() ล้างโครงก่อนวาดจอจริง
// ตัวควบคุม: หน้าแบบเดิม (ฝังสคริปต์) เกินเพดาน · สลับลำดับสคริปต์ · เลขรุ่นอื่น · ตัดโครงหน้าเปิด ⇒ ต้องถูกจับทุกแบบ
{
  const PLAY_MAX = 100 * 1024;
  const artHash = cardArtBuild(await loadCardPics(), [...content.events, ...content.isekai]).hash;
  const html = read('play.html');
  const bytes = (s) => Buffer.byteLength(s, 'utf8');
  const fontFiles = playFonts().map(([, , f]) => `${FONT_DIR}${f}.woff2`);
  const shellOf = (h) => h.match(/<main id="app">([\s\S]*?)<\/main>/)?.[1] ?? '';
  const splitGap = (h, v = ver.version, sw = read(PLAY_FILES.sw)) => [
    ...(bytes(h) > PLAY_MAX ? [`play.html ${bytes(h).toLocaleString('en-US')} B เกิน`] : []),
    ...(!h.includes(playScripts(v)) ? ['สคริปต์ไม่ตรงชุด (ลำดับ/ ?v= / defer)'] : []),
    ...(h.indexOf(playAssets(v)[0]) > h.indexOf(playAssets(v)[1]) ? ['ข้อมูลมาหลังโค้ด'] : []),
    ...(toLf(sw) !== swJs(v, fontFiles, artHash) ?['sw.js ไม่ตรงรุ่น/ชุดไฟล์'] : []),
    ...(!/<header class="logo">/.test(h.slice(0, h.indexOf('<script'))) || !/<button[^>]*>[^<]+<\/button>/.test(shellOf(h)) ? ['ไม่มีหัว/ปุ่มเริ่มก่อนสคริปต์'] : []),
  ];
  const bootClears = /function boot\(\) \{\s*(?:\/\/[^\n]*\n\s*)*root\.replaceChildren\(\);/.test(appSrc);
  const miss = [...splitGap(html), ...(bootClears ? [] : ['boot() ไม่ล้างโครงหน้าเปิด'])];
  const ctl = {
    'หน้าแบบฝังสคริปต์': splitGap(`${html}<script>${read(PLAY_FILES.data)}${read(PLAY_FILES.app)}</script>`).length > 0,
    'สลับลำดับ': splitGap(html.replace(playScripts(ver.version), playScripts(ver.version).split('\n').slice(0, 2).reverse().join('\n') + '\n' + playScripts(ver.version).split('\n')[2])).length > 0,
    'เลขรุ่นอื่น': splitGap(html, 'v0.0.00').length > 0 && splitGap(html, ver.version, swJs('v0.0.00', fontFiles, artHash)).length > 0,
    'ตัดโครงหน้าเปิด': splitGap(html.replace(/(<main id="app">)[\s\S]*?(<\/main>)/, '$1$2')).length > 0,
  };
  const ctlBad = Object.entries(ctl).filter(([, v]) => !v).map(([k]) => k);
  check('หน้าเล่นแยกไฟล์: HTML ≤ 100 KB · สคริปต์ ?v=เลขรุ่น ข้อมูลก่อนโค้ด · service worker ชุดเดียวกัน · หัว + ปุ่มเริ่มขึ้นก่อนสคริปต์', miss.length || ctlBad.length, ` play.html ${bytes(html).toLocaleString('en-US')} B · ${PLAY_FILES.data} ${bytes(read(PLAY_FILES.data)).toLocaleString('en-US')} B · ${PLAY_FILES.app} ${bytes(read(PLAY_FILES.app)).toLocaleString('en-US')} B${miss.length ? ` · ${miss.join(' | ')}` : ''} · ตัวควบคุม${ctlBad.length ? `จับไม่ได้: ${ctlBad.join(' ')}` : 'จับได้'}`);
}

// 9b3) ภาพประจำการ์ด (ใบ 210 · ข้อ 492 494): ไฟล์ภาพแยกตามวัย play-art-<วัย>.js ตรงภาพใน src/ui/cardpics · ภาพอยู่ไฟล์ตรงวัยของการ์ด (stage)
// · play.js รู้วัย → ไฟล์ตาม hash เนื้อภาพ · ภาพไม่อยู่ CORE ของ service worker · sw แคชภาพแยกตาม hash รวม · ไม่มีไฟล์ภาพชื่ออื่นค้างใน docs/
// · ทุก id ภาพมีการ์ดจริง · ชิ้นวาดได้ · แฟ้มที่ชื่อตรงหมวด id (kid.mjs = kid_*) ต้องครบทุกใบในหมวด · หน้าเล่นวาดภาพจริง เรียกกฎ 429 และขอไฟล์ตามอายุ
// การ์ดที่ยังไม่มีภาพรายงานเป็นตัวเลข ไม่ตก — วาดทีละหมวด (ข้อ 492 ④)
// ตัวควบคุม: id ภาพปลอม · ชิ้นบทบาทผิด · ถอดภาพ 1 ใบจากหมวดที่มีแฟ้ม · ภาพเข้า CORE · hash เก่า · ภาพผิดไฟล์วัย · ไฟล์ภาพเก่าค้าง · ถอดการวาด ⇒ ต้องถูกจับ
{
  const pics = await loadCardPics();
  const cards = [...content.events, ...content.isekai];
  const art = cardArtBuild(pics, cards);
  const stage = cardStages(cards);
  const ids = cards.map((e) => e.id);
  const cats = new Set(ids.map((id) => id.split('_')[0]));
  const fileCats = cardPicFiles().map((f) => f.replace(/\.mjs$/, '')).filter((c) => cats.has(c));
  const catHoles = (p) => fileCats.flatMap((c) => ids.filter((id) => id.startsWith(`${c}_`) && !(id in p)));
  const core = (sw) => JSON.parse(sw.match(/^const CORE = (.*);$/m)?.[1] ?? '[]');
  const docsArt = () => readdirSync(docs).filter((f) => /^play-art.*\.js$/.test(f)).sort();
  // ภาพในไฟล์วัย g ที่การ์ดของมันไม่ได้อยู่วัย g — อ่านจากข้อความไฟล์จริงแบบที่หน้าเล่นอ่าน
  const misplaced = (files) => Object.entries(files).flatMap(([g, text]) => {
    const self = {};
    new Function('self', text)(self);
    return Object.keys(self.NL_CARD_ART?.pics ?? {}).filter((id) => artGroupOf(stage.get(id)) !== g).map((id) => `${id} อยู่ ${artFile(g)}`);
  });
  const fileNow = Object.fromEntries(ART_GROUPS.map((g) => [g.id, existsSync(new URL(artFile(g.id), docs)) ? read(artFile(g.id)) : '']));
  const artGap = (files, app, sw, list) => [
    ...art.groups.filter((g) => files[g.id] !== g.text).map((g) => `${artFile(g.id)} ไม่ตรงภาพใน src/ui/cardpics (ยังไม่ build)`),
    ...misplaced(files),
    ...(!app.includes(`const ART_SRC = ${JSON.stringify(art.srcByStage)};`) ? ['play.js ไม่ได้ขอไฟล์ภาพตามวัย/hash ปัจจุบัน'] : []),
    ...(!app.includes(`const ART_BARE = ${JSON.stringify(art.bare)};`) ? ['play.js ไม่รู้ว่าใบไหนยังไม่มีภาพ'] : []),
    ...(core(sw).some((f) => f.startsWith('play-art')) ? ['ภาพอยู่ใน CORE ของ service worker'] : []),
    ...(!sw.includes(`const ART = "nl-art-${art.hash}";`) ? ['sw.js ไม่มีแคชภาพตาม hash'] : []),
    ...list.filter((f) => !ART_FILES.includes(f)).map((f) => `ไฟล์ภาพค้าง ${f}`),
  ];
  const drawn = (src) => /const pic = !scene && card\.kind === 'event' && cardPic\(card\.id\);/.test(src) && /else if \(pic\) body\.append\(pic\);/.test(src) && /\n  fitPic\(box\);/.test(src) && /\n  askArt\(st\.age\);/.test(src) && /STAGES\.filter\(\(s\) => s\.from <= age \+ ART_AHEAD\)\.map\(\(s\) => ART_SRC\[s\.name\]\)/.test(src);
  // รันโค้ดภาพการ์ดของหน้าเล่นกับ DOM ปลอม: ช่องจองก่อนไฟล์มา · เติมเมื่อมา · ใบไม่มีภาพ/ไฟล์เสียไม่จอง · อายุมากขอไฟล์วัยก่อนด้วย
  const lazyGap = async (src) => {
    const code = src.replaceAll('\r\n', '\n').match(/\nconst ART_AHEAD = [^]*?(?=\n\/\/ ข้อ 429:)/)?.[0];
    if (!code) return ['ไม่พบโค้ดภาพการ์ด'];
    const tags = [], self = {};
    const node = () => ({ dataset: {}, kids: [], append(...k) { this.kids.push(...k); }, replaceChildren(...k) { this.kids = k; }, setAttribute() {} });
    const srcs = { 'เด็ก': 'young', 'หนุ่มสาว': 'adult', 'ชรา': 'late', isekai: 'late' };
    const stages = [{ name: 'เด็ก', from: 0 }, { name: 'หนุ่มสาว', from: 19 }, { name: 'ชรา', from: 60 }];
    const events = [{ id: 'old', stage: 'ชรา' }, { id: 'none', stage: 'ชรา' }, { id: 'kid', stage: 'เด็ก' }];
    const isekai = [{ id: 'away' }];
    const api = new Function('STAGES', 'stageOf', 'ART_SRC', 'ART_BARE', 'CONTENT', 'document', 'self', 'el', 'svgEl', `${code}\nreturn { askArt, cardPic };`)(
      stages, (age) => stages.findLast((s) => age >= s.from).name, srcs, ['none'], { events, isekai }, { createElement: node, head: { append: (s) => tags.push(s) } }, self, node, node);
    const paths = (box) => box?.kids[0]?.kids.length ?? -1;
    const out = [];
    api.askArt(25);
    if (tags.map((t) => t.src).join() !== 'young,adult') out.push(`อายุ 25 ขอ ${tags.map((t) => t.src).join()}`);
    const box = api.cardPic('old');
    if (paths(box) !== 0) out.push('ไฟล์ยังไม่มา ไม่จองช่องภาพ');
    if (api.cardPic('none')) out.push('ใบไม่มีภาพถูกจองช่อง');
    const asked = tags.length;
    if (api.cardPic('made_by_engine') || tags.length !== asked) out.push('การ์ดที่ไม่มีใน content ถูกจองช่อง/ขอไฟล์');
    if (paths(api.cardPic('away')) !== 0) out.push('การ์ดต่างโลกไม่จองช่อง');
    self.NL_CARD_ART = { w: 200, h: 125, pics: { old: [['s', 'M0 0h1']] } };
    tags.find((t) => t.src === 'late')?.onload();
    await new Promise((ok) => setTimeout(ok));
    if (paths(box) !== 1) out.push('ไฟล์มาแล้วไม่เติมช่องภาพ');
    // หน้าใหม่ (โหลดซ้ำ) ตอนอายุมาก
    tags.length = 0;
    const fresh = new Function('STAGES', 'stageOf', 'ART_SRC', 'ART_BARE', 'CONTENT', 'document', 'self', 'el', 'svgEl', `${code}\nreturn { askArt, cardPic };`)(
      stages, (age) => stages.findLast((s) => age >= s.from).name, srcs, ['none'], { events, isekai }, { createElement: node, head: { append: (s) => tags.push(s) } }, {}, node, node);
    fresh.askArt(70);
    if (tags.map((t) => t.src).join() !== 'young,adult,late') out.push(`อายุ 70 ขอ ${tags.map((t) => t.src).join()}`);
    tags.find((t) => t.src === 'young')?.onerror?.();
    await new Promise((ok) => setTimeout(ok));
    if (fresh.cardPic('kid')) out.push('ไฟล์โหลดไม่ได้ยังจองช่องใบต่อไป');
    return out;
  };
  const lazy = await lazyGap(appSrc);
  const isk = (src) => src.replace(/\r\n/g, '\n').match(/\nfunction renderIsekai\(card\) \{\n[^]*?\n\}\n/)?.[0] ?? '';
  const drawnIsk = (src) => /\n  const pic = card\.step === 'event' && cardPic\(card\.id\);\n  if \(pic\) body\.append\(pic\);/.test(isk(src)) && /\n  fitPic\(box\);/.test(isk(src)) && /\n  askArtSrc\(\[ART_SRC\.isekai\]\);/.test(isk(src));
  // หน้า "เล่นต่อ" ต้องขอไฟล์ภาพเอง: การ์ดใบแรกหลังเปิดเกมใหม่วาดก่อนใบอื่นได้ขอ
  const resumed = (src) => {
    const home = src.replace(/\r\n/g, '\n').match(/\nfunction home\(card\) \{\n[^]*?\n\}\n/)?.[0] ?? '';
    return /\n  askArt\(st\.age\);\n/.test(home) && /\n  if \(card\.kind === 'isekai'\) askArtSrc\(\[ART_SRC\.isekai\]\);\n/.test(home) && /\n  if \(af\) askArtFile\(ART_SRC\['ระหว่างชาติ'\]\);\n/.test(home);
  };
  // จอระหว่างชาติวาดเอง (ใบ 485): การ์ดฉากที่มีภาพต้องถูกวาด กันปุ่มตกจอ และขอไฟล์ของวัย "ระหว่างชาติ" — ตรวจเฉพาะในตัว renderAfter
  const afterDrawn = (src) => {
    const body = src.replaceAll('\r\n', '\n').match(/\nfunction renderAfter\(card\) \{[\s\S]*?\n\}\n/)?.[0] ?? '';
    return [/askArtFile\(ART_SRC\['ระหว่างชาติ'\]\);/, /const own = card\.kind === 'scene' && \(AFTER_OWN_PIC_FIRST \|\| !pic\) && cardPic\(card\.id\);/, /if \(own\) body\.append\(own\);/, /\n  fitPic\(box\);/].every((re) => re.test(body));
  };
  const gaps = cardPicGaps(pics, ids);
  const appNow = read(PLAY_FILES.app), swNow = read(PLAY_FILES.sw);
  const holes = catHoles(pics);
  const miss = [...gaps.orphan.map((id) => `ภาพไม่มีการ์ด ${id}`), ...gaps.broken.map((id) => `ชิ้นพัง ${id}`), ...holes.map((id) => `หมวดมีแฟ้มแต่ไม่มีภาพ ${id}`), ...artGap(fileNow, appNow, swNow, docsArt()), ...lazy, ...(drawn(appSrc) ? [] : ['app.mjs ไม่วาดภาพการ์ด/ไม่เรียก fitPic/askArt ตามอายุ']), ...(drawnIsk(appSrc) ? [] : ['renderIsekai ไม่วาดภาพการ์ด/ไม่เรียก fitPic/ไม่ขอไฟล์ภาพต่างโลก']), ...(resumed(appSrc) ? [] : ['home() ไม่ขอไฟล์ภาพ — กด "เล่นต่อ" แล้วการ์ดไม่มีภาพ']), ...(afterDrawn(appSrc) ? [] : ['app.mjs renderAfter ไม่วาดภาพการ์ดฉาก/ไม่เรียก fitPic/ไม่ขอไฟล์ภาพ'])];
  const one = Object.keys(pics)[0];
  const [g0, g1] = art.groups;
  const moved = one && (() => {
    const from = art.groups.find((g) => fileNow[g.id].includes(`"${one}":`));
    const to = art.groups.find((g) => g !== from);
    const piece = `"${one}":${JSON.stringify(pics[one])}`;
    const cut = (t) => (t.includes(`${piece},`) ? t.replace(`${piece},`, '') : t.replace(`,${piece}`, '').replace(piece, ''));
    return { ...fileNow, [from.id]: cut(fileNow[from.id]), [to.id]: fileNow[to.id].replace('pics, {', `pics, {${piece},`).replace(',})', '})') };
  })();
  // ตัวควบคุม: ถอดตัวแก้ทีละชิ้น ต้องจับได้ทุกชิ้น
  const lfSrc = appSrc.replaceAll('\r\n', '\n');
  const lazyCtl = [
    ['  askArtSrc([src]);\n  const file', '  const file'],
    ['  file.ready.then(fill);\n', ''],
    ['CONTENT.isekai.some((x) => x.id === id) ? ART_SRC.isekai : null', 'ART_SRC.isekai'],
    ['STAGES.filter((s) => s.from <= age + ART_AHEAD).map((s) => ART_SRC[s.name])', '[ART_SRC[stageOf(age)], ART_SRC[stageOf(age + ART_AHEAD)]]'],
  ];
  const lazyCaught = [];
  for (const [a, b] of lazyCtl) lazyCaught.push(lfSrc.includes(a) && (await lazyGap(lfSrc.replace(a, b))).length > 0);
  const ctl = {
    'ถอดการขอ/เติมภาพของใบที่เปิด': lazyCaught.every(Boolean),
    'id ภาพปลอม': cardPicGaps({ ...pics, no_such_card: [['s', 'M0 0h1']] }, ids).orphan.includes('no_such_card'),
    'ชิ้นบทบาทผิด': cardPicGaps({ x: [['zz', 'M0 0']] }, ['x']).broken.length === 1 && cardPicGaps({ x: [[['s', 'M0 0']]] }, ['x']).broken.length === 1,
    'ถอดภาพในหมวด': !one || catHoles(Object.fromEntries(Object.entries(pics).filter(([id]) => id !== one))).includes(one),
    'ภาพเข้า CORE': artGap(fileNow, appNow, swNow.replace(/^const CORE = \[/m, `const CORE = ["${g0.src}",`), ART_FILES).length > 0,
    'hash เก่า': artGap(fileNow, appNow.replace(g1.src, artFile(g1.id) + '?h=0000000000'), swNow, ART_FILES).length > 0,
    'ภาพผิดไฟล์วัย': !one || misplaced(moved).some((x) => x.startsWith(`${one} `)),
    'ไฟล์ภาพเก่าค้าง': artGap(fileNow, appNow, swNow, [...ART_FILES, 'play-art.js']).length > 0,
    'ถอดการวาด': !drawn(appSrc.replace('else if (pic) body.append(pic);', '')) && !drawn(appSrc.replaceAll('askArt(st.age);', 'askArt();')),
    'ถอดการขอภาพหน้าเล่นต่อ': !resumed(appSrc.replaceAll('askArt(st.age);', 'askArt();')) && !resumed(appSrc.replace("if (card.kind === 'isekai') askArtSrc([ART_SRC.isekai]);", '')) && !resumed(appSrc.replace("if (af) askArtFile(ART_SRC['ระหว่างชาติ']);", '')),
    'ถอดการวาดต่างโลก': !drawnIsk(appSrc.replace(/\n  if \(pic\) body\.append\(pic\);/, '')) && !drawnIsk(appSrc.replace('askArtSrc([ART_SRC.isekai]);', '')),
    'ถอดการวาดระหว่างชาติ': !afterDrawn(appSrc.replace('if (own) body.append(own);', '')) && !afterDrawn(appSrc.replace("askArtFile(ART_SRC['ระหว่างชาติ']);", '')),
  };
  const ctlBad = Object.entries(ctl).filter(([, v]) => !v).map(([k]) => k);
  check('ภาพประจำการ์ด: ทุกภาพมีการ์ด วาดได้ · หมวดที่มีแฟ้มครบ · ไฟล์แยกตามวัย ภาพตรงวัย · hash ไม่อยู่ CORE · หน้าเล่นวาด+กฎ 429 ขอไฟล์ตามอายุ', miss.length || ctlBad.length,
    ` ภาพ ${Object.keys(pics).length}/${ids.length} ใบ (ยังไม่มี ${gaps.missing.length}) · แฟ้ม ${cardPicFiles().join(',') || '-'} · ${art.groups.map((g) => `${artFile(g.id)} ${g.count} ภาพ ${Buffer.byteLength(g.text, 'utf8').toLocaleString('en-US')} B`).join(' · ')}${miss.length ? ` · ${miss.slice(0, 5).join(' | ')}` : ''} · ตัวควบคุม${ctlBad.length ? `จับไม่ได้: ${ctlBad.join(' ')}` : 'จับได้'}`);
}

// 10) เดโมการ์ดบนหน้ารวมการ์ด (B121): ทุกทางมีผลให้อ่าน มีข้อความผลจริงอย่างน้อยหนึ่งทาง ไม่แตะ storage/network · build ซ้ำได้หน้าเดิม
const demo = cards.slice(cards.indexOf(DEMO_START), cards.indexOf(DEMO_END));
const res = [...demo.matchAll(/data-res="([^"]*)"/g)].map((m) => m[1]);
const real = res.filter((r) => !r.startsWith('ผลลงที่ค่าสถานะ')).length;
const touches = /localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest/.test(demo);
const same = cards.includes(demoHtml(content));
// B133 สายเรื่องต่อ: ทุกขั้นมีทางที่กดได้และทุกทางมีผล · ปลายทางของทุกปุ่มมีขั้นนั้นจริง · ทุกขั้นที่ซ่อนมีปุ่มพาไปถึง · มีเรื่องต่ออย่างน้อยหนึ่งทาง
const steps = [...demo.matchAll(/<div class="tstep" data-step="(\d+)"[^>]*>([\s\S]*?)<p class="tres"/g)].map((m) => ({ id: m[1], btns: [...m[2].matchAll(/<button [^>]*>/g)].map((b) => b[0]) }));
const live = (s) => s.btns.filter((b) => !b.includes('data-lock'));
const gos = steps.flatMap((s) => live(s).map((b) => b.match(/data-go="(\d+)"/)?.[1]).filter(Boolean));
const stepIds = new Set(steps.map((s) => s.id));
const broken = [
  ...steps.filter((s) => !live(s).length || live(s).some((b) => !/data-res="[^"]+"/.test(b))).map((s) => `ขั้น ${s.id} มีทางไม่มีผล`),
  ...gos.filter((g) => !stepIds.has(g)).map((g) => `ชี้ขั้น ${g} ที่ไม่มี`),
  ...steps.slice(1).filter((s) => !gos.includes(s.id)).map((s) => `ขั้น ${s.id} ไปไม่ถึง`),
];
check('เดโมการ์ดหน้ารวมการ์ดกดได้ครบทุกทาง ไม่แตะเซฟ', res.length < 3 || res.some((r) => !r) || !real || touches || !same || !steps.length || live(steps[0]).length < 3, ` ทาง ${res.length} · ข้อความผลจริง ${real}${touches ? ' · แตะ storage/network' : ''}${same ? '' : ' · build ใหม่แล้วหน้าเปลี่ยน (ยังไม่ได้ build?)'}`);
check('เดโมการ์ดหน้ารวมการ์ดมีเรื่องต่อ และกดไปได้ถึงทุกขั้น', !gos.length || broken.length, ` ขั้น ${steps.length} · ทางที่มีเรื่องต่อ ${gos.length}${broken.length ? ` · ${broken.slice(0, 3).join(' · ')}` : ''}`);

// 11) หน้าเฉลยไม่ตัดเงื่อนไขทิ้งเงียบ: ถอด key ใน when / multipliers / requires ที่ content ใช้จริงออกทีละตัว ⇒ การ์ดบนหน้าเฉลยต้องเปลี่ยน
// วัดจากผลวาดแทนรายการชื่อ key — รายการเขียนมือจะไม่ตามตัวสร้าง · key ที่ตั้งใจไม่เฉลยใส่ SPOILER_SKIP พร้อมเหตุผล
const SPOILER_SKIP = new Set([]);
const fNames = flagNames();
const sNames = systemNames();
const drawn = (e) => {
  try {
    return spoilerBacks({ ...content, events: [e] }, [e.id], fNames, sNames)[0];
  } catch (err) {
    return `throw ${err.message}`;
  }
};
const without = (obj, path) => {
  const out = structuredClone(obj);
  const parent = path.slice(0, -1).reduce((o, k) => o[k], out);
  if (Array.isArray(parent)) parent.splice(path.at(-1), 1);
  else delete parent[path.at(-1)];
  return out;
};
// เส้นทางที่ถอดได้: key ชั้นแรกของ when / multipliers / requires + key ย่อยของ flags · family[] · loss · stats ที่ตัวสร้างต้องแยกวาด
const probes = (e) => {
  const out = [];
  const walk = (node, at, label, deep) => {
    for (const [k, v] of Object.entries(node ?? {})) {
      out.push([[...at, k], `${label}.${k}`]);
      if (!deep.includes(k) || !v || typeof v !== 'object') continue;
      if (Array.isArray(v)) v.forEach((x, i) => Object.keys(x).forEach((kk) => out.push([[...at, k, i, kk], `${label}.${k}[].${kk}`])));
      else if (k === 'stats') Object.entries(v).forEach(([s, b]) => typeof b === 'object' && Object.keys(b).forEach((kk) => out.push([[...at, k, s, kk], `${label}.${k}.*.${kk}`])));
      else Object.keys(v).forEach((kk) => out.push([[...at, k, kk], `${label}.${k}.${kk}`]));
    }
  };
  walk(e.when, ['when'], 'when', ['flags', 'family', 'loss', 'stats']);
  walk(e.multipliers, ['multipliers'], 'multipliers(การ์ด)', []);
  e.choices.forEach((c, i) => {
    walk(c.requires, ['choices', i, 'requires'], 'requires', ['flags', 'family', 'stats']);
    walk(c.multipliers, ['choices', i, 'multipliers'], 'multipliers(ตัวเลือก)', []);
    (c.outcomes ?? []).forEach((o, j) => walk(o.multipliers, ['choices', i, 'outcomes', j, 'multipliers'], 'multipliers(ผล)', []));
  });
  return out;
};
const silent = (events) => {
  const miss = new Map();
  for (const e of events) {
    const base = drawn(e);
    for (const [path, label] of probes(e)) {
      if (SPOILER_SKIP.has(label) || drawn(without(e, path)) !== base) continue;
      if (!miss.has(label)) miss.set(label, new Set());
      miss.get(label).add(e.id);
    }
  }
  return miss;
};
const missing = silent(content.events);
// ตัวควบคุม: key ปลอมทุกชั้นต้องถูกจับ — กันด่านที่ผ่านเพราะไม่ได้ถอดอะไรเลย
const fake = structuredClone(content.events.find((e) => e.choices.some((c) => c.outcomes?.length)));
const fc = fake.choices.find((c) => c.outcomes?.length);
fake.when = { ...fake.when, zz_fake: 1 };
fake.multipliers = { ...fake.multipliers, zz_fake: 2 };
fc.requires = { ...fc.requires, zz_fake: 1 };
fc.outcomes[0].multipliers = { ...fc.outcomes[0].multipliers, zz_fake: 2 };
const fakeMiss = silent([fake]);
const fakeCaught = ['when.zz_fake', 'multipliers(การ์ด).zz_fake', 'requires.zz_fake', 'multipliers(ผล).zz_fake'].every((k) => fakeMiss.has(k));
const missLines = [...missing].map(([k, ids]) => `${k} ${ids.size} ใบ เช่น ${[...ids].slice(0, 3).join(',')}`);
check('หน้าเฉลยวาดทุกเงื่อนไขและตัวคูณที่การ์ดใช้', missing.size || !fakeCaught, ` key ไม่ขึ้นหน้า ${missing.size}${missLines.length ? `: ${missLines.join(' | ')}` : ''} · ตัวควบคุม${fakeCaught ? 'จับได้' : 'จับไม่ได้'}`);

// merge=build เก็บไฟล์ฝั่งตัวเองตอน merge — ใส่กับหน้าเขียนมือ = เนื้อที่อีก branch เขียนหายเงียบ · หน้าสร้างใหม่ที่ไม่ได้ใส่ = ชนทุก merge
const attrs = readFileSync(new URL('../.gitattributes', import.meta.url), 'utf8').split(/\r?\n/).map((l) => l.trim().split(/\s+/));
const mergeBuild = (lines) => new Set(lines.filter(([p, ...w]) => !p.startsWith('#') && w.includes('merge=build')).map(([p]) => p));
const wantBuild = [...['play', ...GEN_PAGES.map(([name]) => name)].map((n) => `docs/${n}.html`), ...[...Object.values(PLAY_FILES), ...ART_FILES, FONT_CSS].map((f) => `docs/${f}`)];
const sameSet = (got) => got.size === wantBuild.length && wantBuild.every((p) => got.has(p));
const gotBuild = mergeBuild(attrs);
const handBuild = FACT_PAGES.filter((n) => gotBuild.has(`docs/${n}.html`));
// ตัวควบคุม: เติมหน้าเขียนมือเข้ารายการแล้วต้องตก
const ctlCaught = !sameSet(mergeBuild([...attrs, [`docs/${FACT_PAGES[0]}.html`, 'merge=build']]));
// eol=lf ต้องครอบโฟลเดอร์ย่อย (docs/dev · docs/spec ฯลฯ) — `docs/*.html` ไม่ข้าม / ⇒ หน้าย่อยออกเป็น CRLF แล้วขึ้น M ทุก build
// ตัวควบคุม: ถอดบรรทัด eol ⇒ ต้องตก
const lfOf = (lines) => lines.some(([p, ...w]) => p === 'docs/**/*.html' && w.includes('eol=lf'));
const lfAttr = lfOf(attrs);
const lfCtl = !lfOf(attrs.filter(([, ...w]) => !w.includes('eol=lf')));
const allHtml = (dir) => readdirSync(new URL(dir, docs), { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? allHtml(`${dir}${d.name}/`) : d.name.endsWith('.html') ? [`${dir}${d.name}`] : []));
const htmlAll = [...allHtml(''), ...Object.values(PLAY_FILES), ...ART_FILES, FONT_CSS];
const crPages = htmlAll.filter((f) => read(f).includes('\r'));
check('.gitattributes merge=build ครบหน้าที่ build สร้าง ไม่มีหน้าเขียนมือ · docs/** eol=lf · html ทุกโฟลเดอร์ไม่มี CR', !sameSet(gotBuild) || handBuild.length || !ctlCaught || !lfAttr || !lfCtl || crPages.length,
  ` merge=build ${gotBuild.size}/${wantBuild.length}${handBuild.length ? ` หน้ามือ ${handBuild.join(',')}` : ''} · eol=lf ${lfAttr ? 'มี' : 'ไม่มี'} · มี CR ${crPages.length}/${htmlAll.length} หน้า${crPages.length ? ` (${crPages.slice(0, 5).join(',')})` : ''} · ตัวควบคุม merge=build ${ctlCaught ? 'จับได้' : 'จับไม่ได้'} · ถอด eol ${lfCtl ? 'จับได้' : 'จับไม่ได้'}`);

// กล่องรหัส (ui-redo 72): ทุกหน้า docs/ ที่ไม่ใช่หน้าแรก/ตัวเกม/หน้าส่งต่อ มีบล็อกชุดเดียวใน <head> ตรง hash ปัจจุบัน + noindex · หน้าแรก/ตัวเกมไม่มี
// ตัวควบคุม: ถอดบล็อก · hash อื่น · ย้ายไปท้าย body · ใส่บล็อกให้หน้าแรก ⇒ ต้องถูกจับทุกแบบ
{
  const BLOCK = /<!--GATE:START-->[\s\S]*?<!--GATE:END-->/;
  const gateGap = (files, readPage) => [
    ...files.flatMap((f) => {
      const html = readPage(f);
      const blk = gateBlockOf(html);
      if (!blk) return [`ไม่มีกล่องรหัส ${f}`];
      const head = html.search(/<\/head>/i);
      return [
        ...(blk.count !== 1 ? [`กล่องรหัสซ้ำ ${f}`] : []),
        ...(blk.body !== gateBlock(gateHash, f) ? [`กล่องรหัสไม่ตรง hash ปัจจุบัน ${f}`] : []),
        ...(head < 0 || html.search(BLOCK) > head ? [`กล่องรหัสไม่อยู่ใน <head> ${f}`] : []),
        ...(!blk.body.includes('<meta name="robots" content="noindex">') ? [`ไม่มี noindex ${f}`] : []),
      ];
    }),
    ...GATE_OPEN.filter((f) => gateBlockOf(readPage(f))).map((f) => `หน้าไม่ติดรหัสมีกล่อง ${f}`),
  ];
  const files = gatedFiles(docs);
  const miss = gateGap(files, read);
  const [g0, g1] = files;
  const other = gateHash === 'f'.repeat(64) ? 'e'.repeat(64) : 'f'.repeat(64);
  const only = (want, fn) => (f) => (f === want ? fn(read(f), f) : read(f));
  const ctl = {
    ถอดบล็อก: only(g0, (h) => h.replace(BLOCK, '')),
    // ปิดชั่วคราว: บล็อกไม่มี hash ⇒ ตัวควบคุม hash อื่นใช้ไม่ได้ · ใช้บล็อกตอนเปิดแทน
    ...(GATE_OFF ? { 'บล็อกตอนเปิด': only(g0, (h) => h.replace(BLOCK, `<!--GATE:START-->${gateBlock(other, g0, false)}<!--GATE:END-->`)) } : { 'hash อื่น': only(g0, (h, f) => injectGate(h, other, f)) }),
    'ท้าย body': only(g1, (h) => { const b = h.match(BLOCK)[0]; return h.replace(BLOCK, '').replace(/<\/body>/i, `${b}</body>`); }),
    หน้าแรกติด: only('index.html', (h, f) => injectGate(h, gateHash, f)),
  };
  const ctlBad = Object.entries(ctl).filter(([, rp]) => !gateGap(files, rp).length).map(([k]) => k);
  check('หน้าเว็บติดรหัสครบ (กล่องใน head · hash ปัจจุบัน · noindex) หน้าแรก/ตัวเกมไม่ติด', miss.length || ctlBad.length || files.length < 20, ` ${files.length} หน้า · hash ${GATE_OFF ? 'ปิดชั่วคราว (เหลือ noindex)' : gateHash ? 'ตั้งแล้ว' : 'ยังไม่ตั้ง (กล่องบอกว่ายังเปิดไม่ได้)'}${miss.length ? ` · ${miss.slice(0, 4).join(' | ')}` : ''} · ตัวควบคุม${ctlBad.length ? `จับไม่ได้: ${ctlBad.join(', ')}` : 'จับได้'}`);
}

// ซ่อนโลกที่สามบนหน้าไม่ติดรหัส (ui-redo 70): หน้าแรก · หน้าส่งต่อทั้งหน้า และ <head> ของ play.html (ตัวเกมใน body ไม่นับ)
// นับข้อความที่เห็น + title + ค่าในแอตทริบิวต์ที่คนหรือเครื่องอ่าน (content · alt · title · aria-label) — คอมเมนต์/CSS/สคริปต์ไม่นับ
// ตัวควบคุม: ใส่คำกลับในย่อหน้าหน้าแรก · ใน description · ใน title ของ play · ในชื่อหน้าส่งต่อ ⇒ ต้องถูกจับทุกแบบ
{
  const seen = (html) => {
    const h = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, '');
    const attrs = [...h.matchAll(/\s(?:content|alt|title|aria-label)="([^"]*)"/gi)].map((m) => m[1]);
    return `${h.replace(/<[^>]+>/g, ' ')} ${attrs.join(' ')}`;
  };
  const headOf = (html) => html.slice(0, html.search(/<\/head>/i));
  const moved = [];
  const walk = (dir) => {
    for (const d of readdirSync(new URL(dir, docs), { withFileTypes: true })) {
      const f = `${dir}${d.name}`;
      if (d.isDirectory()) walk(`${f}/`);
      else if (f.endsWith('.html') && read(f).includes(MOVED_MARK)) moved.push(f);
    }
  };
  walk('');
  const pages = (rd) => [['index.html', seen(rd('index.html'))], ['play.html <head>', seen(headOf(rd('play.html')))], ...moved.map((f) => [f, seen(rd(f))])];
  const hits = (rd) => pages(rd).filter(([, t]) => PUBLIC_HIDE.test(t)).map(([f, t]) => `${f}: "${t.match(PUBLIC_HIDE)[0]}"`);
  const miss = hits(read);
  const swap = (want, fn) => (f) => (f === want ? fn(read(f)) : read(f));
  const ctl = {
    'ย่อหน้าหน้าแรก': swap('index.html', (h) => h.replace('</p>\n  <a class="play big"', ' ต่างโลก</p>\n  <a class="play big"')),
    description: swap('index.html', (h) => h.replace('<meta name="description" content="', '<meta name="description" content="isekai ')),
    'title play': swap('play.html', (h) => h.replace('</title>', ' ต่างโลก</title>')),
    'หน้าส่งต่อ': swap(moved[0], (h) => h.replace('</title>', ' ต่างโลก</title>')),
  };
  const ctlBad = Object.entries(ctl).filter(([, rd]) => !hits(rd).length).map(([k]) => k);
  // ตัวเกมยังพาไปต่างโลกได้ — คำต้องยังอยู่ใน body ของ play.html (ไม่ได้ตัดตัวเกม)
  const gameKeeps = PUBLIC_HIDE.test(`${read('play.html').slice(headOf(read('play.html')).length)}${read(PLAY_FILES.app)}`);
  check('หน้าไม่ติดรหัส (หน้าแรก · head ของ play · หน้าส่งต่อ) ไม่มีคำต่างโลก ตัวเกมคงเดิม', miss.length || ctlBad.length || !moved.length || !gameKeeps, ` ${pages(read).length} หน้า (ส่งต่อ ${moved.length})${miss.length ? ` · เจอ ${miss.join(' | ')}` : ''}${gameKeeps ? '' : ' · ตัวเกมไม่มีคำ (ตัดเกิน)'} · ตัวควบคุม${ctlBad.length ? `จับไม่ได้: ${ctlBad.join(', ')}` : 'จับได้'}`);
}

// SEO หน้าแรก + sitemap (ui-redo 68 · ข้อ 102): canonical · og:image ไฟล์จริง 1200×630 < 300KB · JSON-LD parse ได้ มี VideoGame + WebSite ไม่มีคำซ่อน
// · บล็อกตรงของที่ build จาก title/description ปัจจุบัน · head ของ play มี description + canonical · sitemap ทุก URL มีไฟล์จริง ไม่ติดรหัส ไม่ noindex
// ตัวควบคุม: ถอด canonical · JSON-LD พัง · ภาพผิดขนาด · ใส่หน้าติดรหัสใน sitemap ⇒ ต้องถูกจับทุกแบบ
{
  const pngSize = (buf) => (buf?.length > 24 && buf.toString('latin1', 12, 16) === 'IHDR' ? [buf.readUInt32BE(16), buf.readUInt32BE(20)] : null);
  const fileOf = (url) => (url.startsWith(SITE) ? decodeURIComponent(url.slice(SITE.length)) || 'index.html' : null);
  const bin = (f) => (existsSync(new URL(f, docs)) ? readFileSync(new URL(f, docs)) : null);
  const seoGap = ({ index, play, sitemap, png }) => {
    const out = [];
    const a = index.indexOf(SEO_START);
    const b = index.indexOf(SEO_END);
    const blk = a < 0 || b < a ? '' : index.slice(a + SEO_START.length, b);
    if (!blk) return ['หน้าแรกไม่มีบล็อก SEO'];
    if (blk.trim() !== seoBlock(pageMeta(index, 'docs/index.html'))) out.push('บล็อก SEO ไม่ตรง title/description ปัจจุบัน (build ใหม่)');
    if (!blk.includes(`<link rel="canonical" href="${SITE}">`)) out.push('ไม่มี canonical');
    const img = blk.match(/<meta property="og:image" content="([^"]+)">/)?.[1];
    const dim = pngSize(png);
    if (img !== SITE + OG_IMAGE || !png) out.push(`og:image ไม่มีไฟล์ ${img}`);
    else if (dim?.[0] !== OG_W || dim?.[1] !== OG_H || png.length >= 300 * 1024) out.push(`og:image ${dim?.join('×')} ${Math.round(png.length / 1024)}KB`);
    let ld = null;
    try { ld = JSON.parse(blk.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1] ?? ''); } catch {}
    const types = Array.isArray(ld) ? ld.map((x) => x['@type']) : [];
    if (!types.includes('VideoGame') || !types.includes('WebSite')) out.push(`JSON-LD ${ld ? `ได้ ${types.join(',')}` : 'parse ไม่ได้'}`);
    if (PUBLIC_HIDE.test(blk)) out.push('บล็อก SEO มีคำซ่อน');
    for (const f of [FAVICON_SVG, FAVICON_PNG, TOUCH_ICON]) if (!existsSync(new URL(f, docs))) out.push(`ไม่มี ${f}`);
    const head = play.slice(0, play.search(/<\/head>/i));
    if (!/<meta name="description" content="[^"]+">/.test(head) || !head.includes(`<link rel="canonical" href="${SITE}play.html">`)) out.push('head ของ play ไม่มี description/canonical');
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    if (lf(sitemap) !== sitemapXml()) out.push('sitemap ไม่ตรงของที่ build');
    for (const u of locs) {
      const f = fileOf(u);
      const html = f && existsSync(new URL(f, docs)) ? (f === 'index.html' ? index : read(f)) : null;
      if (!html) out.push(`sitemap ลิงก์ตาย ${u}`);
      else if (gateBlockOf(html) || /<meta name="robots" content="[^"]*noindex/.test(html)) out.push(`sitemap มีหน้า noindex ${u}`);
    }
    return out;
  };
  const now = { index: read('index.html'), play: read('play.html'), sitemap: read(SITEMAP), png: bin(OG_IMAGE) };
  const miss = seoGap(now);
  const fakePng = Buffer.from(now.png ?? Buffer.alloc(32));
  fakePng.writeUInt32BE(OG_W - 1, 16);
  const ctl = {
    'ถอด canonical': { ...now, index: now.index.replace(/<link rel="canonical"[^>]*>\n/, '') },
    'JSON-LD พัง': { ...now, index: now.index.replace('<script type="application/ld+json">[', '<script type="application/ld+json">[,') },
    'ภาพผิดขนาด': { ...now, png: fakePng },
    'sitemap มีหน้าติดรหัส': { ...now, sitemap: now.sitemap.replace('</urlset>', `  <url><loc>${SITE}about.html</loc></url>\n</urlset>`) },
  };
  const ctlBad = Object.entries(ctl).filter(([, v]) => !seoGap(v).length).map(([k]) => k);
  check('SEO หน้าแรก (canonical · og:image จริง · JSON-LD) · play มี description/canonical · sitemap ทุก URL ไฟล์จริงไม่ noindex', miss.length || ctlBad.length, ` sitemap ${[...now.sitemap.matchAll(/<loc>/g)].length} URL${miss.length ? ` · ${miss.join(' | ')}` : ''} · ตัวควบคุม${ctlBad.length ? `จับไม่ได้: ${ctlBad.join(', ')}` : 'จับได้'}`);
}

// 12) หน้าโฟกัส: ทุกโฟกัสโลกนี้ขึ้นพร้อมป้ายเดียวกับปุ่มในเกม · ทุ่มเท/ทางลัด/อาชีพต่างโลกครบ · เงื่อนไข need มีคำครบ
// · ระดับคู่มือ: ไม่มีข้อความเสี่ยง (ผลที่เกิดจริง) หรือตัวเลขโอกาส/ตัวคูณ · หน้าที่มีเมนูลิงก์มาที่หน้านี้
const focusPage = read('focus.html');
const focusGap = (html) => [
  ...[...Object.values(ISEKAI_FOCUS), ...Object.values(ISEKAI_KNOW).map((k) => k.focus), ...Object.values(ISEKAI_CAREERS)].filter((x) => !html.includes(`<b>${escHtml(x.name)}</b>`)).map((x) => x.name),
];
const focusLeak = (html) => [...(/\d\s*%|×\s*\d|\d+\.\d+/.test(html.slice(html.indexOf('<main'))) ? ['ตัวเลขโอกาส/ตัวคูณ'] : [])];
const noLink = !read('guide.html').includes('href="focus.html"');
// ตัวควบคุม: ตัดทุ่มเทต่างโลกตัวแรกออก · แปะตัวเลขโอกาส ⇒ ต้องถูกจับทั้งคู่
const f0 = Object.values(ISEKAI_FOCUS)[0];
const focusCtl = focusGap(focusPage.replaceAll(`<b>${escHtml(f0.name)}</b>`, '')).includes(f0.name) && focusLeak(`${focusPage}<main><p>50 %</p>`).length > 0;
const fGap = focusGap(focusPage);
const fLeak = focusLeak(focusPage);
check('หน้าโฟกัสครบทุ่มเทต่างโลกพร้อมป้ายเดียวกับเกม ไม่เผยตัวเลข และหน้าวิธีเล่นลิงก์ถึง', fGap.length || fLeak.length || noLink || !focusCtl, ` ขาด ${fGap.join(',')} · เผย ${fLeak.join(',')} · ลิงก์ ${noLink} · ตัวควบคุม ${focusCtl}`);

// 12b) ต้นไม้โฟกัส: ป้ายชื่อโหนดไม่ถูกเส้น/โหนด/ป้ายอื่น/ป้ายแขนงทับ (ft12 เส้นทำบุญ→ถือศีลวิ่งผ่านป้าย "เข้าค่ายธรรมะ" · เส้นออกจากรากทับป้ายราก)
// ตัวควบคุม: ต้นสามโหนดรากมีสองลูก บังคับป้ายใต้โหนดทุกตัว ⇒ ต้องจับได้ · เลือกเองแล้วต้องว่าง
// ป้ายรากที่ถูกดันลงไประหว่างลูกสองตัว ⇒ ต้องจับได้ว่าอยู่ใกล้โหนดอื่นกว่าโหนดตัวเอง (stray)
const tvDefs = content.tree?.nodes ?? {};
const tvCtl = { a: { name: 'ราก', branch: 'occ', pre: [] }, b: { name: 'ซ้าย', branch: 'occ', pre: ['a'] }, c: { name: 'ขวา', branch: 'occ', pre: ['a'] } };
const tvBad = treeViewLayout(tvDefs).overlaps;
const tvCtlOk = treeViewLayout(tvCtl, { labelPos: 'below' }).overlaps.length > 0 && treeViewLayout(tvCtl).overlaps.length === 0
  && treeViewLayout(tvCtl, { labelPos: 'p:90:76' }).overlaps.some((o) => o.id === 'a' && o.kind === 'stray');
check('ต้นไม้โฟกัส ป้ายชื่อโหนดไม่ถูกเส้น/โหนด/ป้ายอื่นทับ และอยู่ใกล้โหนดตัวเองกว่าโหนดอื่น (ตัวควบคุมจับป้ายใต้โหนดรากกับป้ายหลงได้)', tvBad.length || !tvCtlOk, ` ชน ${tvBad.map((o) => `${o.id}↔${o.kind}:${o.with}`).join(' ')}${tvCtlOk ? '' : ' · ตัวควบคุมไม่ตก'}`);

// 12c) แผงโหนดล็อก/ช่อง ? บอกชื่อต้นทางที่ต้องปลดก่อน (ft12b) · and = "และ" · ไม่ and = "หรือ" · ต้นทางที่ยังซ่อนอยู่ห้ามเผยชื่อ
// ตัวควบคุม: โค้ดแอปที่ไม่ต่อสายคำกับแผง (คำเดิมล้วน) ⇒ ต้องตก
const needDone = {};
const needReach = (p) => needDone[p] !== undefined;
const needDefs = { a: { name: 'ก', pre: [] }, b: { name: 'ข', pre: [] }, h: { name: 'ลับ', hidden: true, pre: ['a'] }, or: { name: 'ค', pre: ['a', 'b'] }, and: { name: 'ง', and: true, pre: ['a', 'b'] }, onHid: { name: 'จ', pre: ['h'] } };
const needTxt = (id, tail) => { const n = treeViewNeed(needDefs, id, needDone, needReach); return n ? treeViewNeedText(n, tail) : null; };
const needReal = Object.entries(tvDefs).filter(([id, d]) => d.hidden && (d.pre ?? []).length).map(([id]) => treeViewNeed(tvDefs, id, {}, () => false)?.names.length ?? 0);
const needApp = readFileSync(new URL('../src/ui/app.mjs', import.meta.url), 'utf8');
const needWired = (src) => src.includes("treeViewNeedText(need, 'ก่อน')") && src.includes("treeViewNeedText(need, 'แล้วจะเห็น')");
const needBad = [
  needTxt('or', 'ก่อน') !== 'ต้องปลด "ก" หรือ "ข" ก่อน' && 'หรือ',
  needTxt('and', 'ก่อน') !== 'ต้องปลด "ก" และ "ข" ก่อน' && 'และ',
  needTxt('h', 'แล้วจะเห็น') !== 'ปลด "ก" แล้วจะเห็น' && 'ช่อง ?',
  needTxt('onHid', 'ก่อน') !== null && 'เผยชื่อต้นทางที่ซ่อน',
  needReal.some((n) => !n) && 'ช่อง ? ของจริงไม่มีชื่อต้นทาง',
  !needWired(needApp) && 'แผงไม่ต่อสายคำ',
].filter(Boolean);
check('แผงโหนดล็อก/ช่อง ? บอกชื่อต้นทางที่ต้องปลด · และ/หรือตรงกฎ · ไม่เผยชื่อต้นทางที่ซ่อน (ตัวควบคุมจับโค้ดคำเดิมได้)', needBad.length || needWired(needApp.replaceAll('treeViewNeedText', 'x')), ` ${needBad.join(' · ')}`);

// 285) ป้ายเวอร์ชันบนหน้าการ์ด: การ์ดที่ปล่อยแล้วต้องมีเวอร์ชันในทะเบียน · เวอร์ชันนั้นต้องมีหัวใน whatsnew · หัวรุ่นทุกหัวมี id
// การ์ดใหม่ที่ไม่อยู่ในฐาน keep = รอ rel.mjs เติมตอนปล่อย ไม่ตก · ต่างโลกไม่อยู่ในฐาน keep จึงเตือนอย่างเดียว
// ตัวควบคุม: ลบ id หนึ่งจากทะเบียน · ถอด id หัวรุ่น ⇒ ต้องจับได้
const sinceIds = await cardIds();
const sinceMap = readSince();
const sinceKeep = new Set(Object.values(JSON.parse(readFileSync(new URL('../harness/keep-ids.json', import.meta.url), 'utf8'))).flat());
const sinceWn = read('whatsnew.html');
const sinceProblems = (map, wnHtml) => {
  const heads = new Set([...wnHtml.matchAll(/<h3 id="(v\d+\.\d+\.\d+)">\1 /g)].map((m) => m[1]));
  return [...sinceIds.filter((id) => !map[id] && sinceKeep.has(id)).map((id) => `ไม่มีเวอร์ชัน ${id}`), ...[...new Set(sinceIds.map((id) => map[id]).filter(Boolean))].filter((v) => !heads.has(v)).map((v) => `ไม่มีหัว ${v}`), ...[...wnHtml.matchAll(/<h3>(v\d+\.\d+\.\d+)/g)].map((m) => `หัวไม่มี id ${m[1]}`)];
};
const sinceBad = sinceProblems(sinceMap, sinceWn);
const sinceFirst = sinceIds.find((id) => sinceMap[id] && sinceKeep.has(id));
const { [sinceFirst]: _dropped, ...sinceLess } = sinceMap;
const sinceCtl = sinceProblems(sinceLess, sinceWn).length === sinceBad.length + 1 && sinceProblems(sinceMap, sinceWn.replace(`<h3 id="${sinceMap[sinceFirst]}">`, '<h3>')).length > sinceBad.length;
const sinceShown = sinceIds.filter((id) => sinceMap[id] && !page.includes(`<a href="whatsnew.html#${sinceMap[id]}">เพิ่มใน ${sinceMap[id]}</a>`));
const sinceWait = sinceIds.filter((id) => !sinceMap[id] && !sinceKeep.has(id));
if (sinceWait.length) console.log(`  ⚠ การ์ดรอเวอร์ชันตอนปล่อย ${sinceWait.length} ใบ: ${sinceWait.slice(0, 8).join(' ')}`);
check('ป้ายเวอร์ชันการ์ด: การ์ดที่ปล่อยแล้วมีเวอร์ชันและหัวใน whatsnew · หน้าการ์ดแสดงป้าย', sinceBad.length || sinceShown.length || !sinceCtl, ` การ์ด ${sinceIds.length} · ทะเบียน ${Object.keys(sinceMap).length} · ${sinceBad.slice(0, 5).join(' ')}${sinceShown.length ? ` ไม่ขึ้นป้าย ${sinceShown.slice(0, 5).join(' ')}` : ''} · ตัวควบคุมจับได้ ${sinceCtl}`);

// ขนาดตัวอักษร (ใบ 346): ส่วนเนื้อหาของหน้าเล่นต้องเขียน calc(Npx * var(--ts, 1)) · ตรง ๆ ได้เฉพาะโครงตามค่าที่เจ้าของเคาะ (หัวเว็บ แถบค่า หัวการ์ด เมนู ท้ายหน้า ป้ายปุ่มลัด)
// ตัวควบคุม: เติมกฎเนื้อหาที่ลืมคูณ ทั้งรูป font-size และรูปย่อ font ⇒ ต้องถูกจับทั้งคู่
const TS_CHROME = /\.(logo|foot|mnav|sb|top|bar|skip|mh|mk)(?![\w-])|\.(sb|hd)-|kbd/;
const tsRaw = (tpl) =>
  [...tpl.match(/<style>([\s\S]*?)<\/style>/)[1].replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap(([, sel, body]) => {
    if (TS_CHROME.test(sel)) return [];
    const rest = body.replace(/calc\([\d.]+px \* var\(--ts, 1\)\)/g, '');
    return /(?<![-\w])font(-size)?\s*:[^;]*\d(px|pt|rem)/.test(rest) ? [sel.trim()] : [];
  });
// สคริปต์หน้าจอตั้งขนาดเองก็หลุดตัวคูณเหมือนกัน (ตัวอักษรใน canvas กับ SVG ฉากตายไม่ขยายตามโดยตั้งใจ)
const tsJs = readdirSync(new URL('../src/ui/', import.meta.url))
  .filter((f) => f.endsWith('.mjs') && /style\.font(Size)?\s*=|font-size:\s*[\d.]+(px|pt|rem)/.test(readFileSync(new URL(`../src/ui/${f}`, import.meta.url), 'utf8')));
const tsMiss = [...tsRaw(uiTpl), ...tsJs];
const tsCtl = ['.body p.x { font-size:13px; }', '.me .x { font:600 13px/1 var(--ft); }'].every((r) => tsRaw(uiTpl.replace('</style>', `${r}\n</style>`)).length === tsRaw(uiTpl).length + 1);
check('ขนาดตัวอักษร: ส่วนเนื้อหาของหน้าเล่นคูณ --ts ทุกจุด', tsMiss.length || !tsCtl, ` ลืมคูณ ${tsMiss.length} จุด ${tsMiss.slice(0, 5).join(' · ')} · ตัวควบคุมจับได้ ${tsCtl}`);

console.log(fail ? `ไม่ผ่าน ${fail} ข้อ` : 'ผ่านทั้งหมด');
process.exit(fail ? 1 : 0);
