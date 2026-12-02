// ภาพการ์ดหมวด biz_* (เปิดกิจการ: ร้านชำ · รถเข็น · ร้านอาหาร · สวน · แฟรนไชส์ · หุ้นส่วน · วงแชร์ลูกโซ่ · สมุดเชื่อ · โต๊ะจีนหอการค้า) — ใบ 210 ขั้น ㉙ · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const small = (x, top, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 7);
const old = (x, top) => circ(x + 4, top - 9, 8) + `M${x - 8} 108V${top + 10}q4-12 14-10t8 12V108z`;
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
const phone = (x, y, w = 40, h = 64) => [n(rect(x, y, w, h)), k(rect(x + 4, y + 6, w - 8, h - 14))];
const tree = (x, r, trunk = 40) => [f(`M${x} 108V${108 - trunk}`, 4), s(circ(x, 108 - trunk - r * 0.6, r))];
// หน้าร้าน: ผนัง + ช่องร้าน + ชายคา
const shop = (x, w, top = 44) => [s(rect(x, top, w, 108 - top)), k(rect(x + 8, top + 20, w - 16, 108 - top - 20)), n(`M${x - 4} ${top}h${w + 8}l-6-12h${-w + 8}z`)];

export default {
  biz_grocery_01: [
    GROUND,
    ...shop(34, 100),
    f('M142 108V54', 2),
    a(rect(142, 54, 36, 22)),
    l('M148 62h24M148 69h16', 1),
    s(body(160, 76, 108, 7)),
  ],
  biz_grocery_rival_01: [
    GROUND,
    ...shop(14, 60, 66),
    s(rect(100, 26, 90, 82)),
    k(rect(108, 48, 74, 60)),
    a(rect(112, 30, 66, 12)),
    gl('M96 24l-10-10M104 20V8M188 20l8-10', 1.4),
    n(small(86, 82)),
    al('M60 98h26', 1.6),
  ],
  biz_food_cart_01: [
    GROUND,
    gl('M20 48h40v60H20zM64 36h30v72H64z', 1.2),
    s(rect(100, 70, 56, 22)),
    f('M156 76l22-8', 2),
    n(circ(112, 98, 8) + circ(146, 98, 8)),
    s('M104 62q24-24 48 0z'),
    a(rect(124, 58, 10, 12)),
    n(body(36, 62, 108, 9)),
    gl('M110 46q-4-8 2-14M130 46q-4-8 2-14', 1.4),
  ],
  biz_restaurant_01: [
    GROUND,
    ...shop(76, 110, 40),
    a(rect(100, 24, 62, 12)),
    f('M112 36v-6M150 36v-6', 1.4),
    n(body(40, 62, 108, 9)),
    gl('M20 20q-6-10 6-14t14 8q8 0 6 8t-12 4', 1.2),
    n('M118 74h30v12h-30zM126 74q0-12 8-12t8 12'),
  ],
  biz_farm_expand_01: [
    GROUND,
    gl('M14 98q40-6 80 0M14 90q40-6 80 0', 1.2),
    ...tree(30, 18, 34),
    ...tree(68, 18, 34),
    f('M100 108V60', 3),
    a(rect(92, 56, 26, 14)),
    gl('M124 98q30-6 64 0M124 90q30-6 64 0', 1.2),
    n(old(150, 62)),
    s(rect(130, 82, 18, 26)),
  ],
  biz_farm_buyer_01: [
    GROUND,
    ...tree(24, 20, 36),
    ...tree(62, 20, 36),
    s('M96 96V68h40v-10h20l10 14h14v24z'),
    n(circ(112, 100, 8) + circ(170, 100, 8)),
    k(rect(140, 62, 12, 8)),
    n(body(178, 50, 90, 8)),
    a(rect(160, 70, 22, 10)),
  ],
  biz_franchise_01: [
    GROUND,
    s('M40 52h80l8-14h-96z'),
    f('M48 52V108M112 52V108', 2),
    s(rect(46, 76, 72, 6)),
    a(rect(60, 56, 10, 20)),
    a(rect(76, 56, 10, 20)),
    n(body(158, 58, 108, 9)),
    f('M148 72l-16 6', 1.6),
    s(rect(164, 66, 16, 22)),
    l('M167 72h10M167 78h10', 1),
  ],
  biz_partner_01: [
    GROUND,
    n(body(46, 56, 108, 9)),
    s(body(154, 56, 108, 9)),
    f('M58 74l30 6M142 74l-30 6', 2.4),
    n(rect(88, 74, 24, 10)),
    a(rect(90, 52, 20, 24)),
    l('M94 58h12M94 63h12', 1),
    gl('M30 30q10-8 20 0M150 30q10-8 20 0', 1.4),
  ],
  biz_ponzi_01: [
    GROUND,
    s(rect(10, 78, 180, 8)),
    s(body(40, 40, 78, 9)),
    f('M50 54l16-8', 1.6),
    a('M92 76V60h34l6-12h22l8 12h6v16z'),
    n(circ(106, 78, 6) + circ(150, 78, 6)),
    ...[30, 56, 82, 108, 134, 160].map((x) => n(small(x, 98))),
    gl('M140 24l16 16M156 24l-16 16', 1.4),
  ],
  biz_ponzi_pay_01: [
    GROUND,
    f('M100 39V54M100 54L60 78M100 54L140 78M60 78L40 100M60 78L80 100M140 78L120 100M140 78L160 100', 1.6),
    n(circ(60, 78, 7) + circ(140, 78, 7)),
    s(circ(40, 100, 6) + circ(80, 100, 6) + circ(120, 100, 6) + circ(160, 100, 6)),
    a(circ(100, 26, 14) + 'M100 18v16M94 26h12'),
  ],
  biz_ponzi_crash_01: [
    GROUND,
    s(rect(30, 26, 140, 82)),
    k('M42 34h6v74h-6zM62 34h6v74h-6zM82 34h6v74h-6zM102 34h6v74h-6zM122 34h6v74h-6zM142 34h6v74h-6z'),
    a(rect(90, 66, 20, 16)),
    f('M94 66v-6q6-8 12 0v6', 2),
    ...[20, 44, 68, 92, 116, 140, 164].map((x) => n(small(x, 90))),
  ],
  biz_ponzi_again_01: [
    GROUND,
    s(body(50, 56, 108, 10)),
    ...phone(76, 38, 34, 56),
    a('M130 96h48l-6-14h-36zM138 82h32l-6-14h-20z'),
    gl('M124 40q16-14 32 0M132 48q8-8 16 0', 1.4),
    f('M62 70l16-8', 1.6),
    n(circ(150, 58, 8)),
  ],
  biz_credit_book_01: [
    GROUND,
    gl('M14 28h60V108H14z', 1.2),
    f('M14 60h60M14 84h60', 1),
    ...table(40, 150, 82),
    a('M62 62h36v20h-36zM102 62h36v20h-36z'),
    l('M68 68h24M68 74h20M108 68h24M108 74h20', 1),
    n(body(166, 52, 82, 9)),
    f('M62 62V82M138 62V82', 1.2),
  ],
  biz_politics_invite_01: [
    GROUND,
    s('M30 76q70-16 140 0v8H30z'),
    f('M100 84V108M80 108h40', 2),
    n(body(40, 46, 76, 9)),
    f('M50 56l14-14', 1.8),
    n('M60 36h8l-2 10h-4z'),
    s(body(160, 46, 76, 9)),
    a(rect(86, 56, 28, 24)),
    k('M94 62h12v2h-12z'),
    gl('M70 30l-4-8M118 38l4-10', 1.4),
  ],
};
