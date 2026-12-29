// ด่านปุ่มติดล่างจอห้ามทับเรื่อง (tld 430 · 440): การ์ดที่มีและไม่มีกล่องยายกระซิบ + การ์ดทบทวนเงิน
// วัดจากจอเองว่าแถบที่ติดอยู่กินเนื้อของการ์ดไหม ไม่เรียกตัววัดของเกม · จอ 390x844 · 390x667 · 844x390 · 1280x720 · error 0
// ต้องมี playwright-core + Chromium (ดูหัว scripts/shots.mjs) · ใช้: node scripts/pin-cover.mjs
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { GATE_KEY, readGateHash } from '../src/site/gate.mjs';

const require = createRequire(import.meta.url);
let pw;
try {
  pw = require(process.env.PW_CORE ?? 'playwright-core');
} catch {
  console.error('ไม่พบ playwright-core — ติดตั้งตามหัวไฟล์ scripts/shots.mjs หรือตั้ง PW_CORE');
  process.exit(2);
}
const docs = new URL('../docs/', import.meta.url);
const bundle = readFileSync(new URL('play.js', docs), 'utf8');
const BOOT = /notesBoot\(newDevice\);\r?\n/;
if (!BOOT.test(bundle)) {
  console.error('ไม่พบ notesBoot(newDevice) ในบันเดิล — แก้ BOOT ให้ตรง src/ui/app.mjs');
  process.exit(1);
}
// การ์ดพวกนี้กดเล่นให้เจอตามสั่งไม่ได้ ⇒ เปิดช่องบังคับการ์ดในบันเดิลเฉพาะตอนตรวจ
const HOOK = `window.__start = (seed) => start(seed);
window.__pin = (id) => {
  st.age = 35; st.birthYear = 2525; st.sex = 'ชาย'; st.religion = 'พุทธ'; st.occupation = 'farmer'; st.province = 'ขอนแก่น'; st.money = 200000;
  st.pending = null; st.due = []; st.dead = false; st.workFrom = 18; st.lastAllocYear = null;
  const ev = st.content.events.find((e) => e.id === id);
  st.queue = [ev ? { kind: 'eraEvent', ev, age: 35 } : allocCard(st, 2560, 'วัยกลางคน')];
  render(nextCard(st));
  return ev ? st.pending?.id : st.pending ? 'alloc' : null;
};
`;
const js = bundle.replace(BOOT, (m) => m + HOOK);
const gate = [GATE_KEY, String(readGateHash())];
const CARDS = ['boxer_temple_01', 'boxer_ko_01', 'alloc'];
// ต้องยังตรึง: ไม่งั้นโค้ดที่ถอดตรึงทุกใบก็ผ่าน · การ์ดตายต้องมาจากการเล่นจริง ใบที่บังคับสร้างไม่มีบรรทัดฉายากับปุ่มที่สองจึงเตี้ยกว่าของจริง
const DEATH_SIZES = ['844x390', '390x667'];
const SEEDS = [1, 2, 3];
const SIZES = [[390, 844], [390, 667], [844, 390], [1280, 720]];
const WHISPERS = ['locked', 'chance', 'school', 'job', 'alloc', 'debt'];
const browser = await pw.chromium.launch(process.env.PW_EXE ? { executablePath: process.env.PW_EXE } : {});

let fail = 0;
let tips = 0;
for (const [width, height] of SIZES) {
  const page = await browser.newPage({ viewport: { width, height } });
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.route('**/play.js*', (r) => r.fulfill({ contentType: 'text/javascript', body: js }));
  await page.addInitScript((g) => sessionStorage.setItem(...g), gate);
  await page.goto(new URL('play.html', docs).href);
  await page.waitForTimeout(1200);
  if (await page.locator('.sheet').count()) await page.keyboard.press('Escape');
  for (const id of CARDS) {
    for (const seen of [[], WHISPERS]) {
      const got = await page.evaluate(([card, list]) => {
        localStorage.setItem('next-life-whisper-v1', JSON.stringify({ seen: list, off: [] }));
        scrollTo(0, 0);
        return window.__pin(card);
      }, [id, seen]);
      // ภาพการ์ดโหลดทีหลังแล้ววาดใหม่ — รอให้นิ่งก่อนวัด
      await page.waitForTimeout(1200);
      const m = await page.evaluate(() => {
        scrollTo(0, 0);
        const card = document.querySelector('#app > .card');
        const choices = card.querySelector('.choices');
        const pinned = getComputedStyle(choices).position === 'sticky';
        const top = choices.getBoundingClientRect().top;
        const story = [...card.querySelectorAll('.body > :not(.whisper):not(.note)')].filter((e) => e.offsetParent);
        const under = pinned ? Math.max(0, ...story.map((e) => Math.round(e.getBoundingClientRect().bottom - top))) : 0;
        return { pinned, under, rows: story.length, tip: !!card.querySelector('.whisper'), wide: document.documentElement.scrollWidth > innerWidth };
      });
      if (m.tip) tips++;
      const ok = got === id && m.rows > 0 && m.under === 0 && !m.wide;
      if (!ok) fail++;
      console.log(`${ok ? 'ok ' : 'ตก '} ${width}x${height} ${id} ${m.tip ? 'มีกล่องยาย' : 'ไม่มีกล่อง'} · ติดล่าง ${m.pinned ? 'ใช่' : 'ไม่'} · ทับ ${m.under}px${got === id ? '' : ` · บังคับการ์ดไม่ได้ (${got})`}${m.wide ? ' · ล้นจอ' : ''}`);
    }
  }
  for (const seed of DEATH_SIZES.includes(`${width}x${height}`) ? SEEDS : []) {
    const dead = await page.evaluate(async (n) => {
      window.__start(n);
      let x = n * 7 + 1;
      for (let i = 0; i < 3000; i++) {
        if (document.querySelector('#app > .card .d-rest')) return true;
        document.querySelector('.sheet .sheet-x')?.click();
        const all = [...document.querySelectorAll('#app > .card .choices button:not(:disabled)')].filter((b) => b.offsetParent);
        const picks = all.filter((b) => b.classList.contains('choice'));
        const pool = picks.length ? picks : all;
        x = (x * 48271) % 2147483647;
        pool[x % pool.length]?.click();
        await new Promise((r) => setTimeout(r, pool.length ? 0 : 30));
      }
      return false;
    }, seed);
    await page.waitForTimeout(1200);
    const m = dead && await page.evaluate(() => {
      scrollTo(0, 0);
      const card = document.querySelector('#app > .card');
      const choices = card.querySelector('.choices');
      return { pinned: getComputedStyle(choices).position === 'sticky', title: !!card.querySelector('.d-tl'), buttons: [...choices.querySelectorAll('button')].filter((b) => b.offsetParent).length };
    });
    const ok = m && m.pinned && m.title && m.buttons > 1;
    if (!ok) fail++;
    console.log(`${ok ? 'ok ' : 'ตก '} ${width}x${height} ตายจริง seed ${seed} ${m ? `ติดล่าง ${m.pinned ? 'ใช่' : 'ไม่'} · ฉายา ${m.title ? 'มี' : 'ไม่มี'} · ปุ่ม ${m.buttons}` : 'เล่นไม่ถึงการ์ดตาย'}`);
  }
  if (errors.length) {
    fail++;
    console.log(`ตก  ${width}x${height} error ${errors.length}: ${errors[0]}`);
  }
  await page.close();
}
await browser.close();
if (!tips) {
  console.log('ตก  ไม่มีเคสไหนขึ้นกล่องยายเลย');
  fail++;
}
console.log(fail ? `ตก ${fail}` : 'ผ่านทั้งหมด');
process.exit(fail ? 1 : 0);
