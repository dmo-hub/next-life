// ภาพการ์ดหมวด draftee_* (เกณฑ์ทหาร: วันตรวจเลือก · ใบดำใบแดง · จดหมายจากค่าย · กองหนุน · ญาติเยี่ยมค่าย) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const kidBody = (x, top, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 7);
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
const fence = (x1, x2) => f(`M${x1} 76H${x2}M${x1} 90H${x2}` + Array.from({ length: Math.floor((x2 - x1) / 12) + 1 }, (_, i) => `M${x1 + i * 12} 70V108`).join(''), 1.4);
const chair = (x) => `M${x - 8} 90h16v-18h-16zM${x - 8} 90v18M${x + 8} 90v18`;

export default {
  draftee_hair_rule_01: [
    GROUND,
    s(body(70, 60, 108, 10)),
    n('M62 50q0-12 8-14q8 2 8 14z'),
    s(body(130, 60, 108, 10)),
    f('M120 72l-30-20', 1.6),
    a('M88 54l2-14l3 0l-2 14z'),
  ],
  draftee_bike_shop_01: [
    GROUND,
    s('M12 40h70l-6-10H18z'),
    f('M18 40V108M76 40V108', 2),
    n(circ(34, 96, 10) + circ(62, 96, 10)),
    f('M34 96l12-16h12l4 16', 2),
    n(body(120, 60, 108, 9)),
    a(rect(134, 70, 16, 12)),
    s(body(170, 60, 108, 9)),
  ],
  draftee_first_table_01: [
    GROUND,
    ...table(20, 70),
    n(body(50, 60, 84, 10)),
    s(rect(30, 78, 16, 6)),
    s(body(120, 58, 108, 10)),
    a(rect(122, 70, 6, 8)),
    n(body(170, 60, 108, 9)),
  ],
  draftee_water_stall_01: [
    GROUND,
    s('M14 44q40-24 80 0z'),
    f('M54 44V84', 1.6),
    ...table(20, 70),
    s(rect(28, 72, 8, 12) + rect(40, 72, 8, 12) + rect(52, 72, 8, 12)),
    n(body(76, 62, 84, 9)),
    a(chair(110)),
    s(body(150, 60, 108, 10)),
    fence(170, 196),
  ],
  draftee_plastic_chair_01: [
    GROUND,
    s(chair(30) + chair(56) + chair(108)),
    s(circ(82, 61, 8) + torso(82, 70, 90, 9)),
    a(chair(82)),
    fence(130, 196),
    s(body(170, 58, 108, 10)),
  ],
  draftee_red_card_friend_01: [
    GROUND,
    fence(14, 110),
    s(circ(80, 76, 8) + 'M70 108V92q0-8 10-8t10 8v16z'),
    a(rect(92, 88, 8, 12)),
    s(body(150, 58, 108, 10)),
  ],
  draftee_letter_home_01: [
    GROUND,
    s(rect(14, 40, 70, 68)),
    s('M10 40h78l-6-10H16z'),
    k(rect(34, 64, 24, 44)),
    s(body(110, 60, 108, 10)),
    a('M124 70h22v14h-22z'),
    l('M124 70l11 7l11-7', 1),
    s(circ(170, 56, 7) + torso(170, 64, 108, 8)),
  ],
  draftee_reserve_call_01: [
    ...table(20, 160),
    s(body(46, 60, 84, 10)),
    a(rect(84, 70, 30, 14)),
    l('M88 74h20M88 78h14', 1),
    n(body(154, 60, 84, 10)),
    s(rect(130, 76, 8, 8)),
  ],
  draftee_measure_tape_01: [
    GROUND,
    f('M60 108V24', 2),
    l('M60 40h6M60 56h6M60 72h6M60 88h6', 1),
    a(rect(54, 40, 18, 4)),
    s(body(80, 52, 108, 10)),
    fence(124, 196),
    n(body(146, 62, 108, 8) + body(168, 62, 108, 8)),
  ],
  draftee_coworker_roll_01: [
    gl('M30 108l10-20M70 108l10-20M110 108l10-20', 1),
    GROUND,
    s(body(50, 56, 108, 10)),
    f('M60 70l20-6', 1.6),
    a(torso(100, 64, 108, 8)),
    s(circ(100, 55, 8)),
    n(body(166, 60, 108, 9)),
  ],
  draftee_son_lottery_01: [
    GROUND,
    s(body(150, 58, 108, 10)),
    a(rect(118, 70, 20, 16)),
    k(rect(124, 70, 8, 3)),
    fence(14, 100),
    s(body(30, 66, 108, 8) + body(54, 66, 108, 8)),
    n(body(80, 62, 108, 9)),
  ],
  draftee_visit_food_01: [
    GROUND,
    s('M20 100V84l16-18h70l18 18h20v16z'),
    k('M40 70h28v14h-38zM74 70h26l14 14h-40z'),
    a('M84 74h16v8h-16z'),
    gl('M88 70q-2-4 2-6M96 70q-2-4 2-6', 1),
    n(circ(44, 100, 8) + circ(126, 100, 8)),
  ],
  draftee_sendoff_01: [
    GROUND,
    n(body(40, 56, 108, 10)),
    s(circ(110, 54, 7) + torso(110, 62, 108, 8)),
    s(body(136, 58, 108, 9)),
    s(body(176, 62, 108, 8)),
    a('M96 30q8-10 14 0q-6 10-14 0z'),
    f('M110 30l4-6', 1.2),
  ],
  draftee_name_origin_01: [
    GROUND,
    s(body(60, 58, 108, 10)),
    n(rect(80, 66, 10, 14)),
    a(rect(94, 66, 10, 14)),
    s(circ(150, 76, 6) + 'M142 108V90q0-6 8-6t8 6v18z'),
  ],
  draftee_old_friend_tea_01: [
    ...table(14, 110),
    s(body(40, 60, 84, 9) + body(100, 60, 84, 9)),
    a(rect(64, 74, 10, 10)),
    f('M70 74l4-10', 1.2),
    ...table(140, 50),
    n(body(176, 62, 84, 9)),
  ],
};
