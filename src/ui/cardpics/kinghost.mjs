// ภาพการ์ดหมวด kinghost_* (ญาติผู้ล่วงลับมาหา) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, al, k, f, n, circ, rect, GROUND } from './parts.mjs';

const ghost = (x, top) => circ(x, top - 9, 8) + `M${x - 12} 100q0-${100 - top} 12-${100 - top}t12 ${100 - top}l-6-5l-6 6l-6-6z`;

export default {
  kinghost_haunt_01: [
    n(rect(8, 8, 184, 100)),
    s(rect(118, 20, 56, 88)),
    k(rect(124, 26, 44, 82)),
    a(ghost(146, 56)),
    s(rect(20, 82, 70, 14)),
    s(circ(40, 72, 8) + 'M48 82q10-14 36 0z'),
    k(circ(60, 28, 8)),
    GROUND,
  ],
  kinghost_warn_01: [
    GROUND,
    s(rect(14, 50, 8, 58)),
    s(rect(22, 84, 92, 12) + circ(36, 74, 8)),
    n('M46 84q20-16 64 0z'),
    s(ghost(130, 56)),
    f('M140 66l22-4M156 56l8 6l-9 5', 2),
    s(rect(166, 28, 24, 80)),
    k(circ(172, 70, 3)),
    al('M100 70q-8-8 0-16t0-16t0-14', 2),
    gl(circ(130, 47, 15), 1),
  ],
};
