// ภาพการ์ดหมวด date_* (คนที่สามเข้ามาตอนมีแฟน) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { s, a, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);

export default {
  date_tempt_young_01: [
    GROUND,
    s(rect(16, 82, 108, 6)),
    f('M22 88V108M118 88V108', 2),
    s('M40 82l4-16h20l4 16z'),
    a(rect(76, 70, 22, 12)),
    l('M80 74h14M80 78h10', 1),
    n(body(158, 58, 108, 9)),
    s(rect(134, 66, 16, 10)),
  ],
  date_tempt_work_01: [
    GROUND,
    s(body(52, 58, 108, 9)),
    n(body(130, 56, 108, 10)),
    f('M122 68l-24 2', 3),
    a(rect(80, 56, 18, 30)),
    k(rect(83, 61, 12, 18)),
    s(body(182, 66, 108, 7)),
  ],
  date_cheat_found_01: [
    GROUND,
    s(body(36, 60, 86, 9)),
    n(body(166, 60, 86, 9)),
    s(rect(20, 86, 160, 5)),
    f('M28 91V108M172 91V108', 2),
    a(rect(68, 26, 62, 46)),
    k(rect(73, 31, 52, 32)),
    s(circ(88, 42, 5) + circ(108, 42, 5) + 'M80 63q8-18 16 0zM100 63q8-18 16 0z'),
    f('M150 70l-20-12', 3),
  ],
};
