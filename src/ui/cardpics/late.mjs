// ภาพการ์ดหมวด late_* (แต่งงานตอนอายุมาก) — ใบ 210 ขั้น ㉛ · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = คำชวนที่รอคำตอบ
import { gl, s, a, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top = 56, foot = 108, w = 9) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
const cup = (x, y) => [s(`M${x} ${y}h12l-2 12h-8z`), f(`M${x + 12} ${y + 2}q6 3-1 7`, 1.2)];

export default {
  late_wed_work_35_01: [
    GROUND,
    gl(circ(168, 24, 10), 1.2),
    s(body(62, 56, 108)),
    n(body(138, 56, 108)),
    f('M128 74l-20 2', 1.6),
    a(rect(90, 70, 18, 14)),
    k(circ(99, 77, 3)),
    l('M90 70l4-6h10l4 6', 1.4),
  ],
  late_wed_work_45_01: [
    GROUND,
    s(circ(168, 26, 12)),
    l('M168 18v8h-6', 1.4),
    ...table(60, 80),
    s(body(40, 56, 108)),
    n(body(160, 56, 108)),
    ...cup(70, 72),
    ...cup(118, 72),
    a('M100 52l-9-9q-2-9 9-4 11-5 9 4z'),
  ],
  late_wed_mid_01: [
    GROUND,
    gl('M94 108V74M106 108V74M88 82h24M88 96h24', 1.4),
    s(body(44, 58, 108)),
    n(body(152, 58, 108)),
    a('M82 66h36l-4 14H86z'),
    l('M86 66q14-14 28 0', 1.4),
    f('M142 74l-24 0', 1.6),
  ],
};
