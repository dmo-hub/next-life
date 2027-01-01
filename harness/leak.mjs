// ค่าบัญชีห้ามออกไปกับการ์ดหรือค่าที่หน้าจอวาด — ตัวจับชื่อคีย์ชุดเดียวของ merit · pact · isekai · lineage · near-death
// "sin" เป็นคำเต็มเท่านั้น (sin · sins · totalSin · total_sin) — substring จะจับ `since` ของสมาชิกครอบครัวผิด
const LEAK_SUBSTR = /ledger|merit|karma|byCat|broken|omenTone|omenAge/i;
const LEAK_SIN = /(?<![A-Za-z])sins?(?![a-z])|(?<![A-Z])Sins?(?![a-z])|(?<![A-Za-z])SINS?(?![A-Za-z])/;
// extra = คีย์ต้องห้ามเฉพาะด่านนั้น
export const leakKey = (extra) => ({ test: (k) => LEAK_SUBSTR.test(k) || LEAK_SIN.test(k) || !!extra?.test(k) });
// ตัวควบคุมของ regex เอง: คีย์ปลอมต้องจับ · since ต้องไม่จับ
for (const [k, want] of [['sin', true], ['sins', true], ['sinTotal', true], ['totalSin', true], ['total_sin', true], ['SIN', true], ['merit', true], ['since', false], ['sinceYear', false], ['Since', false]]) {
  if (leakKey().test(k) !== want) { console.error(`LEAK regex ผิด: ${k} ควรได้ ${want}`); process.exit(1); }
}
