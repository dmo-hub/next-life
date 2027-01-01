// ภาพการ์ดหมวด funeral_* (คำสั่งเสียและงานศพ) — ใบ 210 ขั้น ㉟ · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่ยังฝากไว้
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top = 56, foot = 108, w = 9) => circ(x, top - 9, 8) + torso(x, top, foot, w);

const cards = {
  funeral_wishes_01: [
    GROUND,
    s(rect(18, 86, 112, 10)),
    f('M18 108V62M130 108V80M24 96v12M124 96v12', 2.2),
    s(circ(36, 74, 9) + 'M46 86q6-14 28-10t52 10z'),
    n('M146 108V80q0-14 10-22l-22-4 4-8 34 8q10 6 8 20v34z' + circ(142, 38, 9)),
    gl('M52 58q-6-10 4-16t2-16', 1.4),
    al('M70 54q14-10 36-8', 2.4),
    gl(rect(160, 12, 28, 30), 1.2),
  ],
  funeral_rite_01: [
    GROUND,
    gl('M104 22l40-18 40 18M116 20v88M172 20v88', 1.2),
    s(rect(112, 78, 64, 22)),
    s('M118 78l6-10h40l6 10z'),
    f('M120 100v8M168 100v8', 2),
    n(body(86, 72) + body(66, 76)),
    s(body(188, 70, 108, 7)),
    gl('M26 78V50q0-24 14-24t14 24v28l-7-6-7 8-7-8z', 1.8),
    gl(circ(35, 46, 1.5) + circ(46, 46, 1.5), 1.6),
    a(circ(144, 60, 5)),
    f('M144 54q-6-8 0-14t0-12', 1.2),
  ],
  funeral_letter_01: [
    GROUND,
    ...[s(rect(30, 86, 140, 6)), f('M38 92v16M162 92v16', 2.2)],
    s('M46 26h58v60H46z'),
    l('M54 38h42M54 48h42M54 58h26', 1.4),
    n('M104 34l8-4 22 40-4 12-8-8z'),
    s('M126 62q16-6 24 6l-6 14h-18z'),
    s(rect(144, 70, 40, 16)),
    l('M144 70l20 10 20-10', 1.2),
    a(circ(164, 80, 4)),
    f('M138 58l-4-5M144 54l-2-7', 1.2),
  ],
};
// ใบย่อยของคำสั่งเสีย (อธิษฐาน · ใบ 168) อยู่ฉากเดียวกับคำสั่งเสีย จึงใช้ภาพเดียวกัน
for (const id of ['funeral_pray_01', 'funeral_pray_job_01', 'funeral_pray_era_01', 'funeral_pray_parents_01']) cards[id] = cards.funeral_wishes_01;

export default cards;
