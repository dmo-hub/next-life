// ภาพการ์ดหมวด sib_* · blood_* (ของที่รุ่นก่อนทิ้งไว้: วงแบ่งทรัพย์ · ร้าน · โฉนด · หนี้ที่ตามมาถึงทายาท) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const kidBody = (x, top, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 7);
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
const house = (x, w, roof) => `M${x} 108V${roof + 24}l${w / 2}-24l${w / 2} 24V108z`;
// เอกสารมุมพับ · x y มุมซ้ายบน
const paper = (x, y, w, h) => `M${x} ${y}h${w - 6}l6 6v${h - 6}h${-w}z`;
const moto = (x) => [n(circ(x, 100, 8) + circ(x + 40, 100, 8)), s(`M${x} 100l10-16h18l6 8h6l-4-14h-6`), f(`M${x + 10} 84l-4-6`, 2)];

export default {
  sib_feud_teen_01: [
    GROUND,
    ...table(56, 96, 80),
    s(body(64, 50, 80, 10) + body(104, 46, 80, 11) + body(144, 50, 80, 10)),
    a(paper(90, 70, 26, 10)),
    n(kidBody(22, 86) + kidBody(38, 84)),
    gl('M28 72q2-4 6-2', 1),
  ],
  sib_feud_01: [
    GROUND,
    ...table(30, 140, 82),
    a(paper(84, 60, 32, 22)),
    l('M90 68h18M90 74h14', 1),
    f('M124 80l14-22', 2),
    s(body(52, 52, 82, 11)),
    n(body(158, 52, 82, 11)),
    gl(rect(70, 18, 26, 26) + rect(104, 18, 26, 26), 1),
  ],
  blood_shop_left_01: [
    GROUND,
    s('M20 108V30h110V108z'),
    l('M24 44h102M24 56h102M24 68h102M24 80h102M24 92h102', 1),
    f('M14 30h122', 3),
    ...table(136, 54, 84),
    s(rect(140, 66, 28, 18)),
    l('M144 71h20M144 76h16', 1),
    a(circ(176, 76, 6) + 'M182 76h8v6h-3v-4h-5z'),
    k(circ(176, 76, 2.5)),
  ],
  blood_home_deed_01: [
    GROUND,
    s(house(20, 80, 40)),
    k(rect(50, 82, 20, 26) + rect(30, 70, 14, 12)),
    a(paper(116, 30, 46, 58)),
    k(circ(150, 76, 6)),
    l('M122 42h30M122 50h34M122 58h26', 1),
    s(body(178, 62, 108, 9)),
  ],
  blood_fraud_victim_01: [
    GROUND,
    gl('M10 40h180M20 40V108M180 40V108', 1),
    ...table(30, 140, 90),
    s(rect(90, 80, 20, 10)),
    s(body(50, 60, 90, 10) + body(150, 60, 90, 10)),
    al('M140 66l-28-6', 2.2),
    n(body(100, 56, 80, 10)),
    gl('M96 76h8', 1),
  ],
  blood_collector_01: [
    GROUND,
    s(house(10, 70, 40)),
    k(rect(36, 82, 18, 26)),
    ...moto(128),
    n(body(150, 62, 92, 9)),
    s(body(104, 62, 108, 9)),
    a(paper(82, 58, 18, 26)),
    l('M85 66h10M85 71h8M85 76h10', 1),
    f('M96 74h4', 1.6),
  ],
  blood_collector_again_01: [
    GROUND,
    gl('M178 26a10 10 0 1 1-8-14a8 8 0 0 0 8 14z', 1),
    s('M20 108V50h100V108z'),
    l('M30 50V108M45 50V108M60 50V108M75 50V108M90 50V108M105 50V108', 1),
    al('M34 66q14-10 26 4t28 0M40 90l50-10', 3),
    n(body(146, 64, 108, 9) + body(170, 62, 108, 9)),
    gl('M186 56l6-4M188 50l4-6', 1),
  ],
  blood_guarantor_01: [
    GROUND,
    ...table(24, 150, 86),
    a(rect(58, 44, 70, 42)),
    k(`M58 44l35 24l35-24`),
    k('M93 54v-6M85 56h16M86 56l-3 6h6zM100 56l-3 6h6z'),
    s(body(160, 56, 86, 11)),
    gl(rect(20, 18, 30, 40), 1),
  ],
};
