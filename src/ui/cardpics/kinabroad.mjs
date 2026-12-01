// ภาพการ์ดหมวด kinabroad_* (คนในซอยไปทำงานเมืองนอก: คนรอ · เงินส่งกลับ · คนกลับมา) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const kidBody = (x, top, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 7);
const old = (x, top) => circ(x + 4, top - 9, 8) + `M${x - 8} 108V${top + 10}q4-12 14-10t8 12V108z`;
const house = (x, w, h) => [n(`M${x - 6} ${108 - h}l${w / 2 + 6}-22l${w / 2 + 6} 22z`), s(rect(x, 108 - h, w, h))];
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
const paper = (x, y, w = 24, h = 18) => rect(x, y, w, h);
const lines = (x, y, w = 16) => l(`M${x} ${y}h${w}M${x} ${y + 5}h${w}M${x} ${y + 10}h${w - 6}`, 1);
const hen = (x, y) => `M${x} ${y}q2-10 12-8q2-8 8-6l-2 6q2 14-8 16q-8 0-10-8zM${x + 6} ${y + 8}v4h2v-4zM${x + 12} ${y + 8}v4h2v-4z`;
const chair = (x) => `M${x} 60h6v26h24v6h-2v16h-5V92h-12v16h-5V92h-6z`;

export default {
  kinabroad_kid_village_01: [
    GROUND,
    ...house(134, 50, 42),
    s(kidBody(60, 78)),
    n(body(108, 60, 108, 9)),
    f('M118 68l10-6', 2),
    a(hen(20, 96)),
    s(circ(82, 100, 3) + circ(88, 104, 2)),
  ],
  kinabroad_letter_wait_01: [
    GROUND,
    s(rect(96, 86, 86, 8)),
    f('M104 94v14M174 94v14', 3),
    s(circ(142, 56, 8) + 'M130 86V72q4-8 12-6t10 10v10z'),
    n(kidBody(50, 74)),
    a(paper(68, 66)),
    l('M68 66l12 9l12-9', 1),
  ],
  kinabroad_airport_wait_01: [
    n(rect(8, 8, 184, 100)),
    s('M30 34l50-8l14-14h8l-6 14l30-2l6 6l-30 8l-8 16h-6l2-14l-48 2z'),
    s(kidBody(96, 74) + kidBody(124, 74)),
    s(rect(140, 38, 4, 36)),
    a(rect(126, 38, 32, 18)),
    l('M131 44h22M131 50h16', 1.4),
  ],
  kinabroad_house_wait_01: [
    GROUND,
    gl('M96 108V50h86v58M96 74h86M124 50V108M154 50V108', 1.6),
    s('M92 108l16-22h24l16 22z'),
    a(rect(60, 92, 28, 7) + rect(54, 100, 28, 7)),
    n(body(30, 60, 108, 9)),
    s(body(170, 62, 108, 8)),
  ],
  kinabroad_porch_talk_01: [
    GROUND,
    s(rect(20, 90, 160, 7)),
    f('M28 97v11M172 97v11', 3),
    s(circ(46, 56, 8) + 'M34 90V78q2-14 14-12t10 14v10z'),
    s(body(100, 68, 90, 8)),
    n(body(156, 60, 90, 9)),
    a('M122 40l14-4l-8 10l12 2l-18 10l6-10l-10-2z'),
  ],
  kinabroad_cement_lane_01: [
    GROUND,
    s('M70 92V54h60l14 38z'),
    s(rect(144, 70, 26, 28)),
    k(rect(150, 76, 14, 10)),
    n(circ(88, 100, 8) + circ(112, 100, 8) + circ(158, 100, 8)),
    gl('M54 62q-10-6-4-14M48 80q-14-2-14-14M62 44q-4-10 6-14', 1.8),
    n(body(22, 64, 108, 8)),
    a(rect(80, 62, 36, 14)),
  ],
  kinabroad_lend_fare_01: [
    GROUND,
    ...house(14, 46, 56),
    k(rect(28, 74, 18, 34)),
    n(body(88, 60, 108, 9)),
    s(circ(142, 60, 8) + torso(138, 70, 108, 9)),
    a(rect(106, 74, 22, 14)),
    l('M110 78h14M110 83h14', 1),
    s(hen(162, 96)),
  ],
  kinabroad_chair_front_01: [
    ...house(120, 60, 56),
    GROUND,
    s(circ(24, 26, 10)),
    gl('M24 8v4M24 40v4M6 26h4M38 26h4M12 14l4 4M36 38l-4-4', 1.6),
    a(chair(62)),
    s(old(124, 62)),
    n(body(168, 70, 108, 7)),
  ],
  kinabroad_empty_visit_01: [
    GROUND,
    ...house(120, 62, 52),
    k(rect(140, 76, 20, 32)),
    s(circ(96, 66, 8) + 'M84 108V86q2-12 14-10t10 14v10h12v8z'),
    a('M112 82l28 10l-6 16h-30z'),
    l('M116 88l20 18M108 96l18 12M130 90l-20 18M122 86l-14 14', 1),
    n(body(34, 62, 108, 9)),
  ],
  kinabroad_deed_rent_01: [
    GROUND,
    n(body(34, 58, 108, 10)),
    a(rect(80, 38, 36, 46)),
    k(circ(98, 52, 7)),
    l('M86 66h24M86 72h24M86 78h14', 1),
    s(body(150, 62, 108, 8)),
    s('M168 108q-4-22 10-22t10 22z'),
  ],
  kinabroad_interest_day_01: [
    GROUND,
    s(rect(96, 56, 86, 52)),
    n('M90 56h98l-8-14h-82z'),
    k(rect(110, 66, 58, 24)),
    s(old(30, 64)),
    s(kidBody(66, 74)),
    a(paper(44, 74, 14, 18)),
    l('M47 79h8M47 84h8', 1),
  ],
  kinabroad_months_left_01: [
    ...table(24, 152),
    GROUND,
    s(body(46, 60, 84, 9)),
    n(body(154, 60, 84, 9)),
    s(circ(78, 80, 4) + circ(90, 80, 4) + circ(102, 80, 4)),
    a(rect(112, 72, 22, 12)),
    l('M118 78h10', 1.4),
    s(rect(82, 20, 36, 30)),
    gl('M82 30h36M94 20v30M106 20v30M82 40h36', 1),
  ],
  kinabroad_safe_wish_01: [
    n(rect(8, 8, 184, 100)),
    k(circ(168, 28, 9)),
    s(rect(20, 88, 130, 6)),
    s(rect(28, 94, 6, 14) + rect(136, 94, 6, 14)),
    s(old(52, 62)),
    s(body(118, 66, 88, 8)),
    a('M70 38q-6-8 0-11q5-1 6 5q1-6 6-5q6 3 0 11l-6 6z'),
  ],
  kinabroad_first_group_01: [
    GROUND,
    gl('M8 96q40-30 90-8t94-20', 1.6),
    s(body(150, 76, 96, 6) + body(170, 72, 90, 6)),
    a(rect(136, 78, 10, 12)),
    s(rect(120, 84, 8, 10)),
    n(body(34, 58, 108, 9)),
    s(kidBody(68, 76)),
    s(rect(76, 78, 10, 14)),
  ],
  kinabroad_next_gen_01: [
    GROUND,
    ...house(130, 50, 50),
    k(rect(146, 76, 18, 32)),
    n(body(46, 60, 108, 9)),
    s(body(84, 62, 108, 8)),
    f('M80 40q-6-6-14-2', 1.6),
    a('M96 80h20v22H96z'),
    l('M101 80v-6h10v6', 1.6),
  ],
};
