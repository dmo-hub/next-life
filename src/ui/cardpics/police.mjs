// ภาพการ์ดหมวด police_* (ตำรวจ: ซองต้นเดือน · เปลี่ยนตัวคนขับ · ด่านกลางดึก) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const cap = (x, top) => `M${x - 9} ${top - 14}q9-12 18 0l4 3h-22z`;
const cop = (x, top, foot = 108, w = 9) => body(x, top, foot, w) + cap(x, top);
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
const envelope = (x, y) => [a(rect(x, y, 28, 17)), l(`M${x} ${y}l14 9l14-9`, 1)];

export default {
  police_bent_turn_01: [
    GROUND,
    s(circ(100, 50, 8) + torso(100, 59, 84, 9)),
    ...table(60, 80),
    n(cop(32, 60)),
    s(cop(168, 64)),
    ...envelope(86, 67),
  ],
  police_clean_tempt_01: [
    GROUND,
    ...table(48, 104),
    s(cop(26, 60)),
    n(body(174, 56, 108, 11)),
    s(rect(62, 72, 10, 12) + rect(128, 72, 10, 12)),
    gl('M66 66q-4-5 0-10M132 66q-4-5 0-10', 1),
    a('M80 56l20-10l20 10l-20 8z'),
    f('M116 58v14M88 60v8q12 8 24 0v-8', 1.6),
  ],
  police_envelope_01: [
    GROUND,
    s(cop(150, 58)),
    ...table(24, 96),
    s(rect(32, 70, 24, 14)),
    ...envelope(68, 66),
    n(body(182, 62, 108, 8)),
  ],
  police_swap_driver_01: [
    n(rect(8, 8, 184, 100)),
    k(circ(28, 26, 7)),
    s('M16 98V80l16-18h46l18 18h14v18z'),
    k('M36 78l10-12h26l12 12z'),
    s(circ(36, 100, 8) + circ(90, 100, 8)),
    s(circ(122, 100, 7) + circ(146, 100, 7)),
    k('M122 100l8-12h14M130 88l16 12z'),
    s(cop(170, 58)),
    a(rect(148, 62, 12, 20)),
  ],
  police_night_shift_01: [
    n(rect(8, 8, 184, 100)),
    k(circ(172, 26, 9)),
    n(circ(176, 23, 8)),
    s(rect(20, 80, 78, 10)),
    s(rect(24, 90, 6, 18) + rect(86, 90, 6, 18)),
    l('M26 88l8-6M46 88l8-6M66 88l8-6', 3),
    s(cop(136, 58)),
    a('M104 68h18v16q-9 6-18 0z'),
    gl('M110 62q-4-6 0-10M118 62q-4-6 0-10', 1.4),
  ],
};
