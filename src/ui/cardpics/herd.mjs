// ภาพการ์ดหมวด herd_* (เลี้ยงไก่ · วัว · โรคระบาด) — ใบ 210 ขั้น ㉝ · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = ของที่ชี้ชะตาฝูง
import { gl, s, a, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top = 56, foot = 108, w = 9) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const hen = (x, y = 98) => `M${x - 10} ${y - 8}q2 10 12 10t10-12l4-4-6-2q-2-6-7-2l-3 6q-4 4-10 4z`;
const cow = (x, y = 70) => `M${x} ${y}h46v-8l8-4 2-6 4 6 8 2v14h-12l-4 6v28h-6V${y + 22}h-28v16h-6V${y + 18}l-6-6z`;
const legs = (x, y) => f(`M${x - 2} ${y}v10M${x + 4} ${y}v10`, 1.2);

export default {
  herd_start_01: [
    GROUND,
    gl('M12 82h66M12 94h66M20 74v34M44 74v34M68 74v34', 1.2),
    s(cow(110, 66)),
    n(hen(30, 98) + hen(60, 98)),
    legs(32, 99),
    legs(62, 99),
    s(body(90, 56)),
    a('M78 76h-16l2 14h12z'),
    f('M62 76q8-10 16 0', 1.4),
  ],
  herd_disease_01: [
    GROUND,
    gl('M12 70h176M12 86h176M24 62v46M176 62v46', 1.2),
    s('M52 108q-4-20 14-24h48q8 0 12-8l10-2 12 6v12l-14 4-6 12z'),
    l('M138 82h6', 1.6),
    f('M150 74l4-9M132 73l-6-7', 1.6),
    n(body(36, 54)),
    s(rect(80, 24, 40, 34)),
    k(rect(85, 29, 30, 24)),
    a('M95 31h10v6h6v10h-6v6H95v-6h-6V37h6z'),
    n(hen(172, 102)),
  ],
};
