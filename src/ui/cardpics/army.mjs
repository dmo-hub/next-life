// ภาพการ์ดหมวด army_* (นายทหารกับพลทหารรับใช้บ้านพัก · ย้ายไปชายแดน) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const cap = (x, top) => `M${x - 9} ${top - 14}q9-11 18 0h6v3h-24z`;
const soldier = (x, top, foot = 108, w = 9) => body(x, top, foot, w) + cap(x, top);
const house = (x, w, h) => [n(`M${x - 6} ${108 - h}l${w / 2 + 6}-22l${w / 2 + 6} 22z`), s(rect(x, 108 - h, w, h))];

export default {
  army_bent_turn_01: [
    GROUND,
    n(soldier(50, 56, 108, 10)),
    s(soldier(112, 62)),
    s(soldier(172, 70, 108, 7)),
    a('M186 58q-7 9 0 11q7-2 0-11z'),
    f('M70 70l24 2', 2),
  ],
  army_clean_tempt_01: [
    GROUND,
    ...house(112, 70, 48),
    k(rect(136, 78, 20, 30)),
    gl('M12 106l3-8l3 8M24 106l3-8l3 8M88 106l3-8l3 8M100 106l3-8l3 8', 1.4),
    s(soldier(40, 68)),
    f('M50 74l24 24', 2),
    a('M64 94h22v10H64z'),
    n(circ(66, 106, 4) + circ(84, 106, 4)),
  ],
  army_border_01: [
    GROUND,
    gl('M8 70l34-34l24 24l30-36l40 44', 1.4),
    s('M110 108l30-40l30 40z'),
    k('M130 108l10-18l10 18z'),
    f('M180 108V34', 2),
    n('M180 34h-22v14h22z'),
    s(soldier(60, 62)),
    a(rect(20, 82, 24, 16)),
    l('M20 82l12 9l12-9', 1),
  ],
  army_batman_01: [
    GROUND,
    ...house(132, 52, 50),
    k(rect(148, 78, 20, 30)),
    f('M12 40q40 8 84 0', 1.4),
    s('M20 43h16v18H20zM72 43h16v16H72z'),
    a('M44 45l8-2l3 4l3-4l8 2l-3 8v12H47V53z'),
    s(soldier(34, 88, 108, 7) + soldier(96, 88, 108, 7)),
  ],
  army_hint_01: [
    GROUND,
    n(soldier(150, 58, 84, 11)),
    s(soldier(48, 66, 84, 9)),
    s(rect(20, 84, 160, 8)),
    f('M30 92V108M170 92V108', 2),
    l('M88 70h34M90 64h30M92 58h26', 1.4),
    a(rect(86, 74, 38, 9)),
    f('M140 50q10 6 20 0', 1.4),
  ],
  army_summon_01: [
    GROUND,
    ...house(118, 60, 52),
    k(rect(134, 76, 22, 32)),
    s(soldier(145, 68, 108, 8)),
    n(soldier(40, 64)),
    f('M54 76l26 6', 2),
    a('M80 72h28v20h-28z'),
    l('M80 72l14 11l14-11', 1.2),
  ],
};
