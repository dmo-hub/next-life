// ภาพการ์ดหมวด lot_* (สลากกินแบ่ง: แผงหน้าโต๊ะข้าว · ลงขันหารสลาก · ต้นขั้วเต็มลิ้นชัก · โพยหวยใต้ดิน · สลากใบเก่าในเสื้อ) — ใบ 210 ขั้น ㉙ · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const kidBody = (x, top, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 7);
const old = (x, top) => circ(x + 4, top - 9, 8) + `M${x - 8} 108V${top + 10}q4-12 14-10t8 12V108z`;
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
const door = (x, y, w, h) => [s(rect(x, y, w, h)), k(rect(x + 4, y + 4, w - 8, h - 4))];
// สลากใบเดียว: กรอบ + เส้นเลข
const ticket = (x, y, w = 14, h = 20) => [a(rect(x, y, w, h)), l(`M${x + 3} ${y + 5}h${w - 6}M${x + 3} ${y + 10}h${w - 6}M${x + 3} ${y + 15}h${w - 9}`, 1)];

export default {
  lot_vendor_01: [
    GROUND,
    ...table(16, 110, 80),
    n(kidBody(34, 62, 80) + kidBody(62, 62, 80) + kidBody(90, 62, 80) + kidBody(118, 62, 80)),
    s(body(166, 58, 108, 9)),
    f('M158 70l-8-12M174 70l8-12', 1.6),
    s(rect(146, 72, 40, 4)),
    ...[148, 156, 164, 172, 180].map((x) => a(rect(x, 62, 5, 10))),
  ],
  lot_pool_split_01: [
    GROUND,
    ...table(36, 128, 84),
    n(kidBody(52, 64, 84) + kidBody(86, 64, 84) + kidBody(120, 64, 84) + kidBody(154, 64, 84)),
    s(body(100, 40, 84, 9)),
    ...ticket(90, 62, 20, 18),
    gl('M72 36q-4-10 2-16M136 36q6-8 0-16', 1.4),
  ],
  lot_pool_small_01: [
    GROUND,
    s(body(70, 56, 108, 15)),
    k(rect(60, 84, 20, 14)),
    ...ticket(64, 70, 12, 22),
    n(rect(120, 76, 56, 8) + rect(124, 66, 48, 8) + rect(128, 56, 40, 8) + rect(132, 46, 32, 8)),
    l('M138 50h20M134 60h28', 1),
    gl('M100 30q10-10 20 0', 1.4),
  ],
  lot_habit_drain_01: [
    GROUND,
    s(rect(34, 56, 110, 52)),
    k(rect(42, 64, 94, 28)),
    f('M70 100h36', 3),
    ...[48, 58, 68, 78, 88, 98, 108, 118].map((x, i) => a(rect(x, 60 - (i % 3) * 3, 6, 18))),
    n(body(172, 62, 108, 9)),
    gl('M150 40l10 8M154 34l6 12', 1.4),
  ],
  lot_jackpot_kin_01: [
    GROUND,
    ...door(14, 36, 54, 72),
    s(body(100, 62, 108, 9)),
    n(body(134, 52, 108, 9)),
    s(body(166, 66, 108, 9)),
    a('M96 70l12-4l2 6l-12 4z'),
    l('M98 70l8-2', 1),
    f('M84 78l10-6M150 74l-10-8', 1.6),
  ],
  lot_underground_mid_01: [
    GROUND,
    s('M20 30h110l-8 14h-94z'),
    s(rect(20, 72, 110, 8)),
    f('M26 80V108M124 80V108', 3),
    n(old(60, 52)),
    a(rect(84, 56, 16, 20)),
    l('M88 62h8M88 67h8', 1),
    s(body(162, 58, 108, 9)),
    gl('M146 76l-14-4', 1.4),
  ],
  lot_old_drawer_01: [
    GROUND,
    s(rect(18, 28, 70, 80)),
    k(rect(24, 34, 58, 68)),
    f('M53 34V102', 1.4),
    n('M30 46h12l4 6v34h-20v-34z'),
    f('M36 40v6', 1.2),
    n(old(120, 60)),
    s(kidBody(168, 70)),
    ...ticket(150, 62, 12, 14),
    al('M150 60l-4-6M162 60l4-6', 1.4),
  ],
  lot_snitch_soi_01: [
    GROUND,
    n(circ(56, 98, 10) + circ(136, 98, 10)),
    f('M56 98l22-26h30l28 26M78 72l-8-8h-8M108 72l4-10h10', 2),
    s(rect(82, 62, 36, 8)),
    a('M82 62l16 8l-8 0l-10-6z'),
    al('M88 58l24 16M96 56l20 14', 1.6),
    s(body(172, 62, 108, 8)),
    gl('M160 86l-14 6M154 76l-10-2', 1.4),
  ],
};
