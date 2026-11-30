// ภาพการ์ดหมวด nextdoor_* (เรื่องกับบ้านข้าง ๆ: รั้ว · กิ่งข้ามแนว · เสียง · ทางเดินร่วม) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const kidBody = (x, top, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 7);
const house = (x, w, roof) => `M${x} 108V${roof + 24}l${w / 2}-24l${w / 2} 24V108z`;
const fence = (x, w, top = 74) => gl(Array.from({ length: Math.floor(w / 8) + 1 }, (_, i) => `M${x + i * 8} 108V${top}`).join('') + `M${x} ${top + 8}h${w}M${x} ${top + 24}h${w}`, 1.2);
// หมานอน หัวไปขวา · x ซ้าย · foot พื้น
const dog = (x, foot) => `M${x} ${foot}v-10q0-6 6-6h22v-4l6-4h6v10h-4v14z`;
const tree = (x, r, trunk = 40) => [f(`M${x} 108V${108 - trunk}`, 4), s(circ(x, 108 - trunk - r * 0.6, r))];
const paper = (x, y, w, h) => `M${x} ${y}h${w - 6}l6 6v${h - 6}h${-w}z`;
const car = (x) => [s(`M${x} 100V84l14-16h44l12 16h12v16z`), k(`M${x + 17} 70h18v13h-26zM${x + 39} 70h16l10 13h-26z`), n(circ(x + 20, 100, 8) + circ(x + 70, 100, 8))];

export default {
  nextdoor_shoe_dog_01: [
    GROUND,
    s('M80 108V96h100V108zM80 50h100v8H80z'),
    f('M84 58V96M176 58V96M130 58V96', 3),
    k('M80 60h100v34H80z'),
    n(dog(100, 94)),
    a('M134 94v-9h12l9 5h7v4z'),
    s(kidBody(40, 66)),
    gl('M52 104h8M64 102h8', 1),
  ],
  nextdoor_guava_branch_01: [
    GROUND,
    fence(100, 88, 70),
    ...tree(156, 22, 40),
    f('M140 54q-30-4-64 6', 3),
    a(circ(84, 70, 7)),
    s(kidBody(70, 84)),
    n(body(176, 72, 108, 8)),
  ],
  nextdoor_bottle_night_01: [
    GROUND,
    gl('M178 26a10 10 0 1 1-8-14a8 8 0 0 0 8 14z', 1),
    s(rect(20, 82, 70, 6)),
    f('M24 88V108M86 88V108M30 82l10-24h10', 2),
    s(rect(40, 74, 30, 8)),
    n(kidBody(70, 72, 82)),
    s('M130 108V30h60V108z'),
    s('M140 108V86h22V108z'),
    a('M152 70l4-10h4l1 10l-4 4z'),
    gl('M148 80l-4-4M164 80l4-4', 1),
  ],
  nextdoor_grill_smoke_01: [
    GROUND,
    s(rect(40, 82, 40, 8)),
    f('M44 90V108M76 90V108', 2),
    l('M44 84h32', 1.2),
    s(body(30, 58, 108, 9)),
    n(kidBody(92, 72)),
    al('M60 78q-6-12 10-20t20-20q8-8 34-8', 2.4),
    s('M120 108V20h70V108z'),
    k(rect(130, 30, 26, 22)),
    l('M160 60h26M164 60v10M174 60v10M184 60v10', 1),
  ],
  nextdoor_shop_noise_01: [
    GROUND,
    s('M10 108V34h86V108zM104 108V34h86V108z'),
    f('M6 34h94M100 34h94', 3),
    k(rect(20, 50, 66, 58) + rect(114, 50, 66, 58)),
    s(rect(30, 78, 30, 10)),
    n(body(70, 74, 108, 9)),
    n(body(146, 72, 108, 9) + rect(124, 86, 16, 10)),
    al('M100 50l-6 6l6 6l-6 6l6 6', 2.6),
  ],
  nextdoor_flat_bill_01: [
    GROUND,
    s('M14 108V36h172V108z'),
    l('M71 36V108M128 36V108', 1.4),
    k(rect(30, 54, 26, 40) + rect(86, 54, 26, 40) + rect(142, 54, 26, 40)),
    l(circ(43, 74, 6) + 'M43 80v14', 1),
    l(rect(90, 62, 8, 30) + rect(100, 62, 8, 30), 1),
    a(paper(54, 14, 30, 32)),
    l('M58 24h18M58 30h14M58 36h18', 1),
  ],
  nextdoor_car_block_01: [
    GROUND,
    gl('M14 108V60h60M126 60h60V108M74 60V108M126 60V108', 1.4),
    ...car(10),
    a('M96 100V86l12-14h40l10 14h10v14z'),
    k(circ(114, 100, 7) + circ(156, 100, 7)),
    s(body(184, 64, 108, 7)),
  ],
  nextdoor_fence_creep_01: [
    GROUND,
    ...tree(60, 22, 44),
    fence(80, 104, 76),
    al('M64 92h16M64 88v8M80 88v8', 1.8),
    gl('M110 92h40M110 88v8M150 88v8', 1),
    s(body(30, 64, 108, 10)),
  ],
  nextdoor_old_fee_01: [
    GROUND,
    s(house(14, 90, 34)),
    k(rect(48, 80, 20, 28)),
    s(body(140, 60, 108, 11)),
    a(rect(108, 60, 22, 28)),
    k('M108 60l11 8l11-8'),
    l('M108 66h22M108 72h22', 1),
    f('M128 74h2', 1.6),
  ],
  nextdoor_pothole_fund_01: [
    gl('M12 108H64M136 108H188', 1.2),
    a('M64 108q4 10 36 10q32 0 36-10z'),
    s('M120 92h40v8h-40z'),
    n(circ(126, 104, 4) + circ(154, 104, 4)),
    f('M160 92l12-10', 2),
    s(body(30, 64, 108, 10)),
    gl('M110 98q-20-14-40 0', 1),
  ],
  nextdoor_mediator_paper_01: [
    GROUND,
    s('M20 40l80-24l80 24z'),
    f('M30 40V108M170 40V108', 3),
    s(rect(70, 82, 60, 5)),
    f('M74 87V108M126 87V108', 2),
    a(paper(86, 66, 28, 16)),
    l('M90 74h8M102 76h8', 1.2),
    n(body(50, 66, 108, 10) + body(150, 66, 108, 10)),
  ],
  nextdoor_path_seller_01: [
    GROUND,
    gl('M10 70h60M130 70h60', 1),
    s(house(140, 40, 26) + house(10, 36, 34)),
    a('M84 108l10-60h12l10 60z'),
    s(body(60, 72, 108, 9)),
    n(body(130, 72, 108, 9)),
  ],
  nextdoor_trash_witness_01: [
    GROUND,
    s('M10 108V30h54V108z'),
    k(rect(20, 40, 30, 22)),
    n(circ(35, 54, 6)),
    s(house(80, 50, 40) + house(140, 50, 40)),
    gl('M156 60q-24-34-48-10', 1),
    a('M98 66q-1-9 5-9h4q6 0 5 9zM101 57l-2-4h10l-2 4z'),
    n(body(178, 70, 108, 8)),
  ],
  nextdoor_tamarind_notice_01: [
    GROUND,
    fence(90, 30, 70),
    f('M50 108V60', 5),
    s(circ(50, 46, 22)),
    a('M70 44q30-6 60 6q-10 10-40 6z'),
    gl('M130 108v-14l6-4M146 108v-14l6-4M162 108v-14l6-4M178 108v-14l6-4', 1),
    s(body(176, 62, 108, 8)),
  ],
  nextdoor_pet_gate_01: [
    GROUND,
    s(house(10, 60, 40)),
    gl('M70 108V70M76 108V70', 1.2),
    a('M80 108V72l26-10v46z'),
    n(dog(110, 108)),
    s(body(170, 62, 108, 10)),
    s('M150 92h16v12h-16z'),
  ],
};
