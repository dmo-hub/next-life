// ภาพการ์ดหมวด garbage_* (รถเก็บขยะกับคนท้ายรถ: ถังห้อย · ถุงหน้าบ้าน · กะตีสอง) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น · การ์ด after_ สามวัยใช้วงคุยคนละที่ ไอคอนรถขยะในฟองคำพูดบอกว่าคุยเรื่องเดียวกัน
import { gl, s, a, al, k, l, f, n, circ, rect, stick, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const kidBody = (x, top, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 7);
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
const moon = gl('M178 26a10 10 0 1 1-8-14a8 8 0 0 0 8 14z', 1);
// รถขยะมองข้าง หัวไปขวา · x ซ้าย · w ยาวทั้งคัน · ล้อแตะพื้น
const truck = (x, w) => [
  s(`M${x} 96V44h${w - 34}V96zM${x + w - 32} 96V62l8-14h${18}q6 0 6 6V96z`),
  k(`M${x + w - 22} 54h12v12h-16z`),
  n(circ(x + 18, 100, 8) + circ(x + w - 18, 100, 8)),
];
// ถุงขยะผูกปาก · x กลาง · foot พื้น
const bag = (x, foot = 108, r = 9) => `M${x - r} ${foot}q-2-${r * 1.8} ${r - 3}-${r * 2}h6q${r + 1} ${r * 0.2} ${r - 3} ${r * 2}zM${x - 3} ${foot - r * 2}l-3-5h12l-3 5z`;
const bin = (x, foot = 108, w = 18, h = 24) => `${rect(x, foot - h, w, h)}M${x - 2} ${foot - h - 4}h${w + 4}v4h${-(w + 4)}z`;
const talk = (bx, by) => [
  s(`M${bx} ${by}h44q6 0 6 6v18q0 6-6 6h-30l-8 8v-8h-6q-6 0-6-6v-18q0-6 6-6z`),
  k(`M${bx + 8} ${by + 8}h20v12h-20zM${bx + 30} ${by + 12}h8l4 6v2h-12z`),
];

export default {
  garbage_song_truck_kid_01: [
    GROUND,
    ...truck(80, 110),
    a(bin(88, 82, 14, 18) + bag(112, 86, 7) + bin(126, 90, 12, 14)),
    n(stick(70, 106, 30)),
    s(body(24, 72, 108, 10)),
    n(kidBody(42, 86)),
    f('M48 80l6-12', 1.6),
  ],
  garbage_bin_drag_teen_01: [
    GROUND,
    moon,
    gl('M20 108V30M180 108V30', 1),
    s(bin(30) + bin(52) + bin(140) + bin(162)),
    a(bin(96, 104, 18, 22)),
    n(body(80, 64, 108, 9)),
    f('M88 76l10 4', 1.8),
    gl('M118 100h14', 1),
  ],
  garbage_bow_teen_01: [
    GROUND,
    s('M110 108V34h76V108z'),
    k(rect(124, 66, 20, 42)),
    s(bag(60, 108, 18) + bag(96, 108, 11)),
    a('M60 72l-12-8v12zM60 72l12-8v12zM56 70h8v5h-8z'),
    n(kidBody(160, 66)),
  ],
  garbage_shop_water_ya_01: [
    GROUND,
    s('M14 108V30h96V108z'),
    f('M8 30h108', 3),
    k(rect(24, 44, 40, 64)),
    a(rect(30, 52, 7, 16) + rect(41, 52, 7, 16) + rect(52, 52, 7, 16)),
    l('M24 72h40M24 90h40', 1),
    n(body(88, 66, 108, 10)),
    s(body(150, 62, 108, 11)),
    f('M138 76l-40-6', 1.4),
  ],
  garbage_sort_myth_ya_01: [
    GROUND,
    ...truck(110, 82),
    n(stick(100, 108, 36)),
    s(bin(14) + bin(38)),
    a(circ(23, 72, 4) + 'M44 70h8v10h-8z'),
    s(body(70, 62, 108, 10)),
    f('M80 72l12-6', 1.6),
  ],
  garbage_cousin_shift_ya_01: [
    GROUND,
    moon,
    s(rect(20, 82, 70, 10)),
    f('M24 92V108M86 92V108', 2),
    n(circ(32, 76, 6)),
    s(body(140, 56, 108, 11)),
    a('M100 108l4-14h8l2 6h12v8z'),
    s(circ(60, 30, 12)),
    k(circ(60, 30, 9)),
    l('M60 30V24M60 30l-4 3', 1.2),
  ],
  garbage_uncle_study_ya_01: [
    GROUND,
    ...table(30, 140, 84),
    n(body(54, 58, 84, 10) + body(146, 58, 84, 10) + body(178, 60, 108, 9)),
    s(body(100, 52, 84, 12)),
    l('M88 66h24', 2),
    a('M108 76l14-6l14 6l-14 6zM115 79v4q7 4 14 0v-4'),
  ],
  garbage_glass_box_work_01: [
    GROUND,
    s(rect(60, 70, 60, 38)),
    l('M60 70l-8-10M120 70l8-10', 1.4),
    a('M74 62l6-14l4 14zM92 60l4-18l6 18zM108 64l4-10l3 10z'),
    s(bag(160, 108, 12)),
    gl('M30 100l4-4M24 106l6-2M40 104l2-6', 1),
  ],
  garbage_parked_car_work_01: [
    GROUND,
    gl('M30 108V36M170 108V36', 1),
    a('M36 100V86l8-10h28l8 10v14z'),
    n(circ(46, 102, 5) + circ(70, 102, 5)),
    s('M120 100V86l8-10h28l8 10v14z'),
    k(circ(130, 102, 5) + circ(154, 102, 5)),
    s(bag(96, 108, 7)),
    gl('M80 70V46h28v24zM108 70V56l6-8h10v22z' + circ(88, 72, 3) + circ(118, 72, 3), 1),
  ],
  garbage_no_leave_work_01: [
    GROUND,
    ...table(30, 100, 80),
    s(body(56, 52, 80, 10)),
    n(body(150, 52, 80, 11)),
    f('M142 80V108M158 80h14V108', 3),
    al('M156 74q9-6 18 2', 2.6),
    gl(rect(84, 18, 32, 30) + 'M88 28h24M88 34l4 4M96 34l4 4M104 34l4 4M88 40l4 4M96 40l4 4', 1),
  ],
  garbage_cold_water_mid_01: [
    GROUND,
    moon,
    s('M100 108V36h86V108z'),
    k(rect(128, 66, 22, 42)),
    a('M50 108V82h36V108zM56 82v-6h24v6'),
    k('M54 90h28'),
    s(body(28, 64, 108, 10)),
    gl(circ(70, 32, 10) + 'M70 32v-6M70 32h4', 1),
  ],
  garbage_gold_mid_01: [
    GROUND,
    s(rect(20, 50, 80, 58)),
    l('M20 70h80M20 88h80', 1),
    a('M14 58h92v10H14z'),
    k('M20 60h80v6H20z'),
    s(body(150, 58, 108, 11)),
    f('M138 70l-30 0', 1.6),
    gl('M170 30a8 8 0 1 1-12 0', 1),
  ],
  garbage_holiday_mid_01: [
    GROUND,
    moon,
    gl('M10 40h40v68M150 40h40v68', 1),
    a(bag(70, 108, 9) + bag(88, 108, 10) + bag(106, 108, 9) + bag(80, 90, 8)),
    ...truck(124, 70),
    gl('M196 70l-10 4M196 80l-10 0', 1),
  ],
  garbage_knee_elder_01: [
    GROUND,
    s(rect(50, 84, 70, 8)),
    f('M58 92V108M112 92V108', 3),
    s(circ(84, 52, 8) + 'M76 62q8-4 16 0l2 22h-20z'),
    f('M76 84h-2v24M94 84l14 0v24', 3),
    al('M100 80q8-6 14 2', 2.6),
    gl(rect(140, 40, 40, 68), 1),
  ],
  garbage_magic_elder_01: [
    GROUND,
    s(rect(14, 20, 60, 70)),
    k(rect(20, 26, 48, 58)),
    n(circ(44, 64, 7) + 'M34 84q10-12 20 0z'),
    moon,
    ...truck(96, 80),
    al(stick(86, 108, 24) + stick(186, 108, 24) + stick(108, 44, 16) + stick(122, 44, 16) + stick(136, 44, 16), 1.4),
  ],
  garbage_after_teen_01: [
    GROUND,
    s(rect(20, 88, 160, 6)),
    f('M26 94V108M174 94V108', 2),
    n(kidBody(44, 66, 88) + kidBody(76, 64, 88) + kidBody(140, 64, 88)),
    a(kidBody(108, 66, 88)),
    ...talk(118, 14),
  ],
  garbage_after_young_01: [
    GROUND,
    s(rect(50, 78, 100, 6)),
    f('M60 84V108M140 84V108', 2),
    n(body(40, 58, 108, 10) + body(160, 58, 108, 10) + body(76, 52, 78, 9)),
    a(body(124, 52, 78, 9)),
    ...talk(8, 10),
  ],
  garbage_after_work_01: [
    GROUND,
    s(rect(16, 46, 22, 62)),
    k(rect(20, 50, 14, 20)),
    n(body(62, 60, 108, 10) + body(104, 58, 108, 10) + body(176, 60, 108, 10)),
    a(body(140, 58, 108, 10)),
    ...talk(72, 8),
  ],
};
