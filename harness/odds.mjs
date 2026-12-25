// ด่าน "1 ใน N" (ใบ tld 139 · ข้อ 843): N ที่เขียนไว้เทียบอัตราที่วัดรอบนี้แบบสองตัวอย่าง เพราะ N เองก็มาจากการวัดที่ n เท่ากัน
// Z คุมโอกาสตกเองรวม 5% ที่ 30 รายการ — จำนวนรายการเปลี่ยนมากต้องคิดใหม่
// ไม่มีกฎ "น้อยกว่า 30 ครั้งไม่ตัดสิน": ใบที่หายากขึ้นจะเหลือไม่กี่ครั้งแล้วด่านจะข้ามเงียบ
const Z = 3.137;
export function oddsCheck(hits, total, odds) {
  const p = hits / total, p0 = 1 / odds, q = (p + p0) / 2;
  const gap = Math.abs(p - p0), se = Math.sqrt((2 * q * (1 - q)) / total);
  return gap > Z * se ? 'fail' : gap > 1.96 * se ? 'warn' : 'ok';
}
// ตัวควบคุมของสูตรเอง: ตรงพอดีต้องผ่าน · ไม่เจอเลยและเจอ 3 เท่าต้องตก
for (const [hits, want] of [[48, 'ok'], [0, 'fail'], [144, 'fail']]) {
  if (oddsCheck(hits, 14400, 300) !== want) throw new Error(`oddsCheck ผิด: ${hits}/14400 เทียบ 1 ใน 300 ควรได้ ${want}`);
}

const SAY = { ok: 'ok', warn: 'เตือน เริ่มเพี้ยน', fail: '✗ เลขเพี้ยน', none: '✗ ยังไม่มีเลข' };
// rows = [{ id, name, hits, total, odds }] · swap = id ที่คูณ N สิบเท่า (ตัวควบคุม ด่านต้องตก) · คืนจำนวนที่ตก
export function oddsGate(rows, swap) {
  if (swap && !rows.some((r) => r.id === swap && r.odds)) throw new Error(`ตัวควบคุม N: ${swap} ไม่มี odds`);
  let fail = 0, warn = 0;
  console.log(`\nเลข "1 ใน N" เทียบอัตราที่วัด ${rows.length} รายการ${swap ? ` · ตัวควบคุมคูณ N สิบเท่า ${swap}` : ''}`);
  for (const r of rows) {
    const odds = r.id === swap ? r.odds * 10 : r.odds;
    const v = odds ? oddsCheck(r.hits, r.total, odds) : 'none';
    if (v === 'fail' || v === 'none') fail++;
    if (v === 'warn') warn++;
    const got = r.hits ? (r.total / r.hits).toFixed(1) : '-';
    console.log(`  ${r.name.padEnd(40)} เขียน ${String(odds ?? '-').padStart(6)} วัดได้ ${got.padStart(7)} (${r.hits}/${r.total})  ${SAY[v]}`);
  }
  console.log(fail ? `ด่าน N ตก ${fail} รายการ` : `ด่าน N ผ่าน · เตือน ${warn}`);
  return fail;
}
