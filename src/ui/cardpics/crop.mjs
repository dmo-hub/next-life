// ภาพการ์ดหมวด crop_* (งานเกษตรและชีวิตหมู่บ้าน: ควาย · ลานข้าว · แปลงผัก · ยุ้ง) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const kidBody = (x, top, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 7);
const old = (x, top) => circ(x + 4, top - 9, 8) + `M${x - 8} 108V${top + 10}q4-12 14-10t8 12V108z`;
const house = (x, w, h) => [n(`M${x - 6} ${108 - h}l${w / 2 + 6}-22l${w / 2 + 6} 22z`), s(rect(x, 108 - h, w, h))];
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
const sprout = (x, y) => `M${x} ${y}q-8-2-8-10q8 0 8 10q0-12 8-12q0 10-8 12z`;
const row = (x, y, count, step = 16) => Array.from({ length: count }, (_, i) => sprout(x + i * step, y)).join('');
const pine = (x) => `${circ(x, 96, 8)}M${x} 88l-8-14l6 6l2-12l2 12l6-6z`;

export default {
  crop_buffalo_graze_01: [
    GROUND,
    s('M96 96q-4-34 34-34h26q22 2 22 22v12h-6v12h-8V96h-44v12h-8V96z'),
    s('M102 70q-18-4-20 12q2 16 18 10z'),
    n('M98 70q-22 0-24-18q10 12 28 8zM110 70q18-4 16-20q-4 14-20 10z'),
    a('M82 86q-16 14-34-4l2-4q16 14 30 2z'),
    s(kidBody(40, 74)),
    gl('M60 108l3-8l3 8M180 108l3-8l3 8M14 108l3-8l3 8', 1.4),
  ],
  crop_cane_market_01: [
    GROUND,
    f('M22 108L34 22M34 108L40 26M46 108L42 30', 3),
    s(rect(64, 76, 76, 32)),
    n('M58 40h88l-10-16h-68z'),
    f('M68 40v36M136 40v36', 2),
    s(circ(88, 62, 13)),
    f('M88 62l10-8', 2.4),
    a('M112 60h16l-3 16h-10z'),
    s(body(166, 62, 108, 9)),
  ],
  crop_dung_floor_01: [
    GROUND,
    s('M14 108q10-14 86-14t86 14z'),
    gl('M30 102q20-8 44-2M110 104q24-10 52-2', 1.6),
    s(body(44, 54, 100, 9)),
    n(body(158, 58, 100, 9)),
    a('M88 74h26l-4 24H92z'),
    f('M88 74q13-18 26 0', 2),
    gl('M96 62q-6-8 0-14M108 60q-6-8 0-14', 1.4),
  ],
  crop_home_plot_01: [
    GROUND,
    s('M14 108l12-18h66l-6 18zM100 108l6-18h66l14 18z'),
    f(row(36, 92, 4), 1.6),
    f('M112 98l4-6M122 102l2-8M130 96l6-4M142 104l-2-8M154 98l6-6M164 104l2-8', 1.6),
    n(body(34, 52, 90, 8)),
    s(old(162, 50)),
    a('M82 34q9-7 18 0q9-7 18 0v22q-9-7-18 0q-9-7-18 0z'),
    l('M100 34v22', 1),
  ],
  crop_harvest_help_01: [
    GROUND,
    gl('M14 108l4-24M22 108l2-28M30 108l6-22M170 108l-2-26M178 108l4-22M186 108l-6-28', 1.6),
    s(old(56, 64)),
    n(body(150, 60, 108, 9)),
    a(rect(86, 56, 28, 36)),
    l('M92 66h16M92 73h16M92 80h10', 1),
    s('M60 74q18-4 18 12q-10 2-14-8z'),
  ],
  crop_coop_shop_01: [
    GROUND,
    s(rect(30, 46, 110, 62)),
    n('M20 46l65-30l65 30z'),
    k(rect(42, 62, 50, 24)),
    gl('M42 74h50M58 62v24M76 62v24', 1.4),
    a(rect(104, 58, 24, 30)),
    l('M108 66h16M108 72h16M108 78h10', 1),
    s(body(168, 62, 108, 9)),
  ],
  crop_mixed_plot_01: [
    GROUND,
    s('M10 108l20-44h140l20 44z'),
    gl('M74 64L62 108M100 64v44M126 64l12 44', 1.4),
    f(row(30, 96, 2, 14) + row(40, 80, 2, 14), 1.8),
    a('M124 64h46l20 44h-52z'),
    f('M82 108V76M114 108V76', 1.6),
    l(row(142, 98, 3, 14) + row(138, 80, 2, 14), 1.4),
  ],
  crop_tarp_pond_01: [
    GROUND,
    s(rect(38, 64, 108, 44)),
    k('M46 70q12-6 23 0t23 0t23 0t23 0v6H46z'),
    f('M38 64v44M74 76v32M110 76v32M146 64v44', 2.4),
    a('M64 92q10-12 24 0q-14 12-24 0zM88 92l10-7v14z'),
    gl(circ(124, 90, 3) + circ(130, 82, 2), 1.4),
    s(body(172, 62, 108, 8)),
  ],
  crop_pineapple_rows_01: [
    GROUND,
    s(rect(44, 40, 7, 68) + rect(104, 40, 7, 68) + rect(164, 40, 7, 68)),
    n(circ(48, 32, 15) + circ(108, 32, 15) + circ(168, 32, 15)),
    s(pine(76)),
    s(pine(136)),
    a(pine(24)),
  ],
  crop_tower_call_01: [
    GROUND,
    s(rect(40, 30, 6, 78)),
    a('M46 34l30-16v40L46 42z'),
    s('M40 34l-24-12v32l24-12z'),
    gl('M84 24q10 14 0 28M94 18q16 20 0 40', 1.8),
    ...house(122, 60, 40),
    k(rect(140, 82, 20, 26)),
  ],
  crop_khao_kab_01: [
    GROUND,
    ...table(80, 108, 70),
    s(circ(98, 62, 9) + circ(124, 62, 9) + circ(150, 62, 9)),
    a(circ(172, 62, 9)),
    l('M95 60h2M101 64h2M122 64h2M127 59h2M148 60h2', 1.6),
    s(old(36, 60)),
    gl('M60 40q-6-8 0-16M70 44q-6-8 0-16', 1.4),
  ],
  crop_ferment_uncle_01: [
    GROUND,
    s('M82 108q-8-30 0-52h40q8 22 0 52z'),
    n(rect(78, 48, 48, 8)),
    l('M80 70h44M80 94h44', 1.6),
    a(circ(102, 82, 9)),
    s(old(42, 62)),
    s(body(158, 66, 108, 8)),
    f(row(178, 106, 1), 1.6),
  ],
  crop_friend_quits_01: [
    GROUND,
    f('M12 108V78M40 108V78M68 108V78M12 86h56M12 98h56', 2),
    s(body(100, 62, 108, 9)),
    f(row(130, 106, 4), 1.8),
    a('M136 70q-8 20 6 22q14-2 6-22l-3-6h-6z'),
    f('M142 64v-12h12', 2),
  ],
  crop_elder_class_01: [
    GROUND,
    f('M20 108V34M180 108V34', 3),
    n('M12 34l88-24l88 24z'),
    s(old(46, 72)),
    s(old(92, 72)),
    s(old(138, 72)),
    a(rect(100, 90, 16, 14)),
    l('M104 90v-4h8v4', 1.2),
  ],
  crop_granary_fix_01: [
    GROUND,
    f('M56 108V88M96 108V88M136 108V88', 4),
    s(rect(48, 44, 96, 44)),
    n('M40 44l56-28l56 28z'),
    gl('M64 44v44M80 44v44M112 44v44M128 44v44', 1.4),
    a(rect(88, 58, 18, 30)),
    s(kidBody(24, 78)),
    s(old(166, 66)),
  ],
};
