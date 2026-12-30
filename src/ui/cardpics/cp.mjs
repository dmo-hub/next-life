// ภาพการ์ดหมวด cp_* (ต่างโลก ทวีป) — ใบ 210 ขั้น ㊱ · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = ของที่ทำให้ต้องตัดสินใจ
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top = 56, foot = 108, w = 9) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const small = (x, top = 82, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 6);
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
const cup = (x, y) => `M${x} ${y}h12l-2 11h-8z`;

export default {
  cp_major_envoy: [
    GROUND,
    gl('M8 108V64h18V50h14v58M164 108V58h14V44h14v64', 1.4),
    s(body(52, 58)),
    n(body(96, 50, 108, 12)),
    s('M84 34q12-18 24 0z'),
    f('M128 108V18', 2),
    a('M128 18h32l-8 10 8 10h-32z'),
    s(body(146, 68)),
    s('M38 8h42v22H70l8 12-18-12H38z'),
    l('M44 15h30M44 22h24', 1.4),
  ],
  cp_overlap_familiar: [
    GROUND,
    gl(rect(12, 12, 40, 52) + 'M12 30h40M12 48h40', 1.2),
    s('M66 34q18-8 34 2 16-10 34-2v54q-18-8-34 2-16-10-34-2z'),
    f('M100 36v54', 1.4),
    l('M74 48h18M74 58h18M74 68h14', 1.2),
    k(circ(117, 52, 9)),
    l('M106 76q2-14 11-14t11 14M113 51h2M120 51h2', 1.4),
    al(circ(117, 55, 22), 2),
    n(body(168, 56)),
    f('M158 68l-20 8', 2),
    s(body(36, 80)),
  ],
  cp_rite_alms: [
    GROUND,
    gl('M170 18a12 12 0 1 0 0 .1M6 64h40M150 74h44', 1.2),
    gl(house(10, 30, 44, 78), 1.2),
    s(body(78, 52)),
    f('M86 66l20 10', 2),
    s('M96 82q12 10 30 0l-6-6h-18z'),
    a('M102 76q9-14 18 0z'),
    s(small(152, 78)),
    k(circ(149, 72, 2) + circ(155, 72, 2)),
    f('M146 90l-10-4', 2),
  ],
  cp_rite_chant: [
    GROUND,
    gl(rect(10, 14, 34, 34) + 'M27 14v34', 1.2),
    s(circ(62, 62, 10) + 'M46 98q0-22 16-22t16 22z'),
    s(rect(32, 98, 62, 10)),
    al('M82 52q8-10 0-18M94 58q14-18 0-36M108 62q16-24 0-46', 1.8),
    gl(rect(134, 26, 48, 82), 1.4),
    k('M134 26l18 8v66l-18 8z'),
    n(body(166, 58)),
    f('M158 70l-8 2', 2),
  ],
  cp_rite_soulcall: [
    GROUND,
    gl(rect(150, 18, 36, 34) + 'M168 18v34', 1.2),
    s(rect(26, 86, 100, 10)),
    f('M26 108V66M126 108V78M32 96v12M120 96v12', 2.2),
    s(circ(44, 76, 8) + 'M54 86q6-16 26-12t42 12z'),
    k(rect(37, 68, 15, 4)),
    n(body(148, 58)),
    s(body(180, 54)),
    f('M148 72l-42 6', 2),
    al('M106 78q-12-22-26-4t-24-8', 1.8),
    s('M164 90h10l3 18h-16z'),
  ],
  cp_rite_precepts: [
    GROUND,
    gl('M18 12h34v32H18zM18 20h34', 1.2),
    gl(circ(35, 32, 7), 1.2),
    s(body(36, 58, 82)),
    n(body(102, 46, 82, 12)),
    s(body(170, 58, 82)),
    ...table(18, 166, 82),
    s(cup(46, 71) + cup(154, 71)),
    f('M112 60l18 4', 2.4),
    a(cup(128, 58)),
    s('M80 82V68q0-8 6-10v-8h6v8q6 2 6 10v14z'),
  ],
  // คนไทยหลงมิติ (world-overlap 30): จุดแดง = เสื้อกั๊กวิน / สลากใบเดียวที่ยื่นให้
  cp_lost_winrider: [
    GROUND,
    gl('M10 108V50h16V36h12v14h16v58M54 108V72q14-20 28 0v36', 1.4),
    s(body(122, 52, 108, 11)),
    a('M112 56h6l4 8 4-8h6v30h-20z'),
    l('M118 72h9M118 78h9', 1.4),
    s('M136 82q0-13 13-13t13 13z'),
    f('M131 66l12 12', 2),
    n(body(176, 58)),
  ],
  cp_lost_lottery: [
    GROUND,
    gl('M10 108V58h44v50M6 58l26-18 26 18M150 108V66h38v42', 1.4),
    s(body(98, 48, 108, 11)),
    s(rect(72, 70, 52, 30)),
    l('M78 78h12M94 78h12M110 78h10M78 86h12M94 86h12M110 86h10M78 94h12M94 94h12', 1.4),
    f('M74 70l20-12M122 70l-20-12', 1.4),
    f('M108 66l30-6', 2),
    a(rect(136, 52, 18, 11)),
    n(body(172, 58)),
  ],
};

function house(x, y, w, h) {
  return `M${x} ${y + h}V${y + 14}l${w / 2}-14 ${w / 2} 14V${y + h}z`;
}
