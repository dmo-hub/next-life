// ภาพการ์ดหมวด nurse_* (สายพยาบาล: เด็กนอนโรงพยาบาล → เกษียณสอนคนเฝ้าไข้) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const kidBody = (x, top, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 7);
// หมวกพยาบาลทรงพับ · x กลางหัว · y ยอดหัว
const cap = (x, y) => `M${x - 8} ${y + 5}h16l-3-6h-10z`;
const nurse = (x, top = 60, foot = 108, w = 11) => [s(body(x, top, foot, w)), n(cap(x, top - 22))];
// เตียงคนไข้ · x ซ้าย · w ยาว · y พื้นเตียง
const bed = (x, w, y = 88) => [s(rect(x, y, w, 7)), f(`M${x + 4} ${y + 7}V108M${x + w - 4} ${y + 7}V108M${x} ${y}v-16`, 2)];
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
// จอวัดชีพจรบนขาตั้ง · x ซ้าย · y บน
const monitor = (x, y) => [s(rect(x, y, 26, 20)), k(rect(x + 3, y + 3, 20, 14)), f(`M${x + 13} ${y + 20}V108`, 1.6)];
const clock = (x, y, r) => [s(circ(x, y, r)), k(circ(x, y, r - 3))];

export default {
  nurse_kid_01: [
    GROUND,
    ...bed(20, 96, 90),
    s(circ(36, 78, 7) + 'M44 90V84q0-6 6-6h56v12z'),
    a('M62 70l12-8l3 6l9-3l-9 9l-6-1z'),
    ...nurse(152, 58),
    f('M140 72l-14 6', 1.6),
  ],
  nurse_teen_01: [
    GROUND,
    gl(rect(20, 22, 64, 44) + 'M28 32h48M28 40h40M28 48h44M28 56h30', 1),
    n(body(40, 74, 108, 10)),
    f('M50 82l18-20', 1.6),
    s(body(110, 70, 108, 10)),
    a(rect(128, 66, 22, 28) + 'M132 74h14M132 80h14'),
    k('M132 74h14v1h-14zM132 80h14v1h-14z'),
    l('M134 88q4-4 6 0t6 0', 1),
    n(body(172, 72, 108, 9)),
  ],
  nurse_admit_01: [
    GROUND,
    s('M110 108V34h76V108z'),
    k(rect(120, 44, 14, 12) + rect(150, 44, 14, 12) + rect(120, 66, 14, 12) + rect(150, 66, 14, 12) + rect(140, 88, 16, 20)),
    ...clock(148, 22, 10),
    l('M148 22v-5M148 22h4', 1.2),
    s(body(60, 62, 108, 12)),
    al('M44 82q16 8 32 0', 2.2),
    gl(rect(20, 30, 30, 24) + 'M24 38h22M24 44h18', 1),
  ],
  nurse_ward_01: [
    GROUND,
    ...bed(10, 50, 90),
    ...bed(140, 50, 90),
    ...monitor(64, 50),
    ...monitor(110, 50),
    al('M68 62h5l3-6l4 10l3-4h3M114 62h5l3-6l4 10l3-4h3', 1.4),
    n(kidBody(100, 86)),
    s(rect(104, 88, 8, 10)),
  ],
  nurse_license_01: [
    GROUND,
    ...table(20, 50, 84),
    ...table(120, 60, 84),
    n(body(45, 70, 84, 10)),
    s(body(150, 64, 84, 11)),
    a(rect(132, 76, 26, 8)),
    gl('M178 26l4 6l-4 6l-4-6zM186 40l3 4l-3 4l-3-4z', 1),
  ],
  nurse_temp_01: [
    GROUND,
    gl('M120 108V30h66V108M132 42h12v10h-12zM162 42h12v10h-12zM132 64h12v10h-12zM162 64h12v10h-12z', 1),
    ...nurse(70, 62),
    f('M62 74l-8 14', 1.6),
    s(circ(40, 34, 16)),
    k(circ(40, 34, 13)),
    al('M40 34V24M40 34h8M40 21v-1M53 34h1M40 47v1M27 34h-1', 1.6),
  ],
  nurse_casual_01: [
    GROUND,
    s(rect(90, 20, 90, 60)),
    k(rect(94, 24, 82, 52)),
    l('M100 32h56M100 40h64M100 48h50M100 64h60M100 72h44', 1),
    al(rect(98, 53, 70, 7), 1.6),
    f('M100 80V108M170 80V108', 2),
    ...nurse(50, 60),
  ],
  nurse_frontline_01: [
    GROUND,
    ...bed(120, 66, 90),
    n(circ(136, 78, 7) + 'M144 90V84q0-6 6-6h30v12z'),
    a('M58 108V66q0-12 12-12h-4q-10-24 14-28q24 4 14 28h-4q12 0 12 12V108z'),
    k('M70 36h20v10q-10 6-20 0z'),
    l('M80 66v40', 1),
  ],
  nurse_abroad_01: [
    GROUND,
    s(body(70, 62, 108, 12)),
    n(cap(70, 40)),
    f('M80 76l22-12', 1.8),
    a(rect(102, 36, 30, 48)),
    k(rect(105, 40, 24, 38)),
    l('M117 50v16M110 54l14 8M110 62l14-8', 1),
    gl('M150 30v10M145 35h10M170 52v8M166 56h8', 1),
  ],
  nurse_night_01: [
    GROUND,
    gl('M178 26a10 10 0 1 1-8-14a8 8 0 0 0 8 14z', 1),
    ...table(40, 110, 80),
    n(body(56, 66, 80, 9) + body(84, 66, 80, 9) + body(136, 66, 80, 9)),
    a('M100 80V58q0-4 4-4h12q4 0 4 4V80z'),
    k(rect(104, 60, 12, 14)),
    l('M64 79h12M92 79h12M124 79h12', 2),
  ],
  nurse_head_01: [
    GROUND,
    s(rect(70, 20, 116, 66)),
    k(rect(74, 24, 108, 58)),
    l('M74 38h108M74 52h108M74 66h108M101 24v58M128 24v58M155 24v58', 1),
    al(circ(88, 31, 3) + circ(142, 45, 3) + circ(114, 59, 3) + circ(168, 73, 3), 2),
    f('M80 86V108M176 86V108', 2),
    ...nurse(40, 62),
  ],
  nurse_family_01: [
    GROUND,
    gl('M30 28a10 10 0 1 1-8-14a8 8 0 0 0 8 14z', 1),
    s('M80 108V56l40-28l40 28V108z'),
    a(rect(110, 70, 20, 38)),
    k(circ(126, 90, 2)),
    n(body(60, 70, 108, 10)),
    f('M70 82l36 0', 1.6),
    gl('M100 80l-4-4M100 86l-6 0M100 92l-4 4', 1),
  ],
  nurse_old_01: [
    GROUND,
    s(rect(110, 24, 70, 84)),
    k(rect(114, 28, 62, 76)),
    f('M120 34h50', 1.6),
    a('M136 34l-12 10v40h32v-40l-12-10z'),
    k('M140 40v8'),
    s(body(60, 66, 108, 12)),
    f('M74 80l12 28', 2),
  ],
};
