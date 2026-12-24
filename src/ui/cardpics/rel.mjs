// ภาพการ์ดหมวด rel_* (ศาสนาตลอดชีวิต: อิสลาม · คริสต์) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const kidBody = (x, top, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 7);
const old = (x, top) => circ(x + 4, top - 9, 8) + `M${x - 8} 108V${top + 10}q4-12 14-10t8 12V108z`;
const mosque = (x) => [s(rect(x, 66, 56, 42)), n(`M${x + 10} 66q-4-18 18-30q22 12 18 30z`), s(rect(x + 62, 34, 10, 74)), n(`M${x + 60} 34l7-14l7 14z`)];
const church = (x) => [s(`M${x} 108V62l30-24l30 24v46z`), n(rect(x + 22, 16, 16, 30)), f(`M${x + 30} 4v12M${x + 25} 8h10`, 2)];
const book = (x, y) => `M${x} ${y}q8-6 14 0q6-6 14 0v12q-8-6-14 0q-6-6-14 0z`;

export default {
  rel_islam_kid_quran: [
    GROUND,
    s(rect(14, 26, 172, 6)),
    f('M22 32V108M178 32V108', 3),
    n(body(46, 62, 108, 9)),
    s(kidBody(130, 82)),
    f('M82 108l24-20M106 108l-24-20', 2),
    a(book(80, 74)),
  ],
  rel_islam_teen_fast: [
    ...mosque(120),
    n(rect(14, 14, 60, 36)),
    k(circ(30, 28, 8)),
    n(circ(34, 25, 7)),
    s(body(40, 68, 84, 8)),
    s(rect(14, 84, 100, 5)),
    f('M18 89V108M108 89V108', 2),
    a(rect(66, 74, 24, 10)),
    l('M70 78h16M70 81h10', 1),
  ],
  rel_islam_work_zakat: [
    GROUND,
    s(body(44, 56, 84, 10)),
    s(rect(20, 84, 160, 5)),
    f('M26 89V108M174 89V108', 2),
    s(book(76, 70)),
    l('M80 74h8M94 74h8', 1),
    a('M132 84q-8-16 6-22l-4-8h16l-4 8q14 6 6 22z'),
    n(circ(170, 80, 4) + circ(162, 80, 4)),
  ],
  rel_islam_old_prayer: [
    GROUND,
    ...mosque(122),
    gl('M104 40q-8 8 0 16M96 34q-14 14 0 28', 1.4),
    s(old(34, 66)),
    s(kidBody(72, 82)),
    a('M48 108q0-6 10-6h8v6z'),
  ],
  rel_christ_kid_sunday: [
    GROUND,
    s(rect(14, 82, 108, 14)),
    f('M18 96V108M118 96V108', 3),
    a('M38 64l12-8q8 8 16 0l12 8l-5 9l-5-3v12H48V70l-5 3z'),
    n(kidBody(96, 72, 82)),
    ...church(128),
  ],
  rel_christ_teen_carol: [
    n(rect(10, 8, 180, 100)),
    k(circ(28, 26, 7)),
    s(rect(132, 56, 48, 52)),
    k(rect(146, 72, 18, 16)),
    s(kidBody(40, 72) + kidBody(70, 68) + kidBody(100, 74)),
    a(circ(118, 70, 7)),
    f('M112 76l-4 8', 2),
    gl('M52 38v10l6-3M82 30v10l6-3', 1.6),
  ],
  rel_christ_work_offering: [
    GROUND,
    ...church(24),
    gl('M96 30l-3 8M108 22l-3 8M100 50l-3 8', 1.4),
    k(circ(54, 62, 6)),
    s(body(120, 62, 108, 9)),
    a(rect(134, 68, 28, 18)),
    l('M134 68l14 10l14-10', 1),
    n(body(176, 62, 108, 8)),
  ],
  rel_christ_old_visit: [
    GROUND,
    s(rect(16, 62, 120, 5)),
    f('M22 62V108M130 62V108', 3),
    s(rect(16, 82, 120, 6)),
    a(rect(78, 72, 22, 10)),
    s(old(42, 62)),
    n(body(168, 58, 108, 9)),
  ],
};
