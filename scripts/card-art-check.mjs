// ด่านตรวจภาพการ์ดเป็นชุด (ใบ 17) · node scripts/card-art-check.mjs [--out <โฟลเดอร์>] [--no-sheet]
// สร้างทะเบียน card-art-manifest.json + แผ่นรวมภาพ card-art-sheet.html (default: โฟลเดอร์ temp) · exit 1 เมื่อตก
// ตรวจ: ภาพไม่มีการ์ด · ชิ้นพัง · ภาพว่าง (ไม่มีตัวภาพนอกพื้น) · ล้นกรอบ · บทบาทเกินกรอบชุด · ทะเบียนนับตรงภาพใน docs/play-art-*.js · ตัวควบคุมจับภาพว่าง+id ผิดได้
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';
import { loadContent } from '../src/node/load.mjs';
import { loadCardPics, cardPicFiles, cardPicCss } from '../src/site/card-art.mjs';
import { ART_GROUPS, artFile } from '../src/site/play-files.mjs';
import { auditArt, contactSheet } from '../src/site/card-art-audit.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const outDir = arg('--out') ?? path.join(tmpdir(), 'next-life-art-check');

const content = loadContent();
const cards = [...content.events, ...content.isekai];
const pics = await loadCardPics();
// ไฟล์ต้นทางของแต่ละภาพ (โหลดทีละแฟ้ม เหมือน loadCardPics)
const fileOf = new Map();
for (const f of cardPicFiles()) for (const id of Object.keys((await import(new URL(`../src/ui/cardpics/${f}`, import.meta.url))).default ?? {})) fileOf.set(id, f);

const audit = auditArt(pics, cards, { fileOf });

// ภาพที่ build ส่งจริง (docs/play-art-*.js) → นับ id ต่อไฟล์ เทียบทะเบียน
const built = {};
for (const g of ART_GROUPS) {
  const p = path.join(root, 'docs', artFile(g.id));
  if (!existsSync(p)) { built[g.id] = null; continue; }
  const self = {};
  vm.runInNewContext(readFileSync(p, 'utf8'), { self });
  built[g.id] = Object.keys(self.NL_CARD_ART?.pics ?? {}).length;
}
const buildDiff = ART_GROUPS.filter((g) => built[g.id] !== audit.groups[g.id]).map((g) => `${artFile(g.id)} build=${built[g.id] ?? 'ไม่มีไฟล์'} ทะเบียน=${audit.groups[g.id]}`);

// ตัวควบคุม: ภาพว่าง 1 + id ผิด 1 ต้องจับได้ · ภาพล้นกรอบ 1 · บทบาทเกินกรอบ 1
const fake = { ...pics, __ctl_empty: [['gl', 'M12 108H188', 1.2]], __ctl_out: [['s', 'M0 0h260v40z']], no_such_card_ctl: [['s', 'M10 10h20v20z']] };
const ctlCard = { ...cards[0], id: '__ctl_empty', stage: 'เด็ก' }, ctlCard2 = { ...cards[0], id: '__ctl_out', stage: 'เด็ก' };
const ctl = auditArt(fake, [...cards, ctlCard, ctlCard2]);
const capped = auditArt({ x: ['g', 'gl', 's', 'a'].map((r) => [r, 'M10 10h20v20z']) }, [{ id: 'x', stage: 'เด็ก' }], { caps: { young: 3, adult: 3, late: 3 } });
const caught = {
  'ภาพว่าง': ctl.rows.find((r) => r.id === '__ctl_empty')?.problems.includes('ภาพว่าง'),
  'id ผิด': ctl.gaps.orphan.includes('no_such_card_ctl') && ctl.rows.find((r) => r.id === 'no_such_card_ctl')?.problems.includes('ไม่มีการ์ด'),
  'ล้นกรอบ': ctl.rows.find((r) => r.id === '__ctl_out')?.problems.some((x) => x.startsWith('ล้นกรอบ')),
  'บทบาทเกิน': capped.rows[0]?.problems.some((x) => x.startsWith('บทบาทเกิน')),
  'ทะเบียนไม่ตรง build': (() => { const d = { ...audit.groups, young: audit.groups.young + 1 }; return ART_GROUPS.some((g) => built[g.id] !== d[g.id]); })(),
};
const ctlBad = Object.entries(caught).filter(([, v]) => !v).map(([k]) => k);

mkdirSync(outDir, { recursive: true });
const manifest = { cards: audit.cards, pics: audit.pics, missing: audit.gaps.missing.length, groups: audit.groups, built, rows: audit.rows.map(({ ok, problems, roles, ...r }) => ({ ...r, roles, ok, problems })) };
writeFileSync(path.join(outDir, 'card-art-manifest.json'), JSON.stringify(manifest, null, 1));
if (!process.argv.includes('--no-sheet')) writeFileSync(path.join(outDir, 'card-art-sheet.html'), contactSheet(audit, pics, cardPicCss(), { stamp: process.env.ART_SHA ? `sha ${process.env.ART_SHA}` : '' }));

const stages = Object.entries(audit.missingByStage).map(([s, ids]) => `${s} ${ids.length}`).join(' · ');
console.log(`ภาพ ${audit.pics}/${audit.cards} การ์ด · ยังไม่มีภาพ ${audit.gaps.missing.length}${stages ? ` (${stages})` : ''}`);
console.log(`ชุด ${ART_GROUPS.map((g) => `${artFile(g.id)} ทะเบียน ${audit.groups[g.id]} / build ${built[g.id] ?? '-'}`).join(' · ')}`);
console.log(`ตัวควบคุม ${ctlBad.length ? `จับไม่ได้: ${ctlBad.join(' ')}` : 'จับได้ครบ'} · ออก ${outDir}`);
for (const r of audit.warns) console.log(`เตือน ${r.id}: ${r.warn.join(' · ')} (ไม่ตก · ปลายเส้นโดนตัดนิดเดียว)`);
for (const r of audit.bad.slice(0, 20)) console.log(`ตก ${r.id}: ${r.problems.join(' · ')}`);
for (const d of buildDiff) console.log(`ทะเบียนไม่ตรง build: ${d}`);
const fails = audit.bad.length + buildDiff.length + ctlBad.length;
console.log(fails ? `ตก ${fails}` : 'ผ่าน');
process.exit(fails ? 1 : 0);
