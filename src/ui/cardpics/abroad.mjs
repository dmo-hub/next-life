// ภาพการ์ดหมวด abroad_* (ไปทำงานเมืองนอก: นายหน้า · ด่านตรวจ · หอหลังโรงงาน · ไร่ผักนอกระบบ · ส่งเงินกลับบ้าน) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, al, k, l, f, n, circ, rect, stick, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const kidBody = (x, top, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 7);
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
const house = (x, w, roof) => `M${x} 108V${roof + 24}l${w / 2}-24l${w / 2} 24V108z`;
const paper = (x, y, w, h) => `M${x} ${y}h${w - 6}l6 6v${h - 6}h${-w}z`;
const plane = (x, y) => `M${x} ${y}h40l8-4h4l-4 6l4 6h-4l-8-4h-40zM${x + 16} ${y}l8-12h6l-4 12zM${x + 16} ${y + 4}l8 12h6l-4-12z`;
// เรือนกระจกโค้ง · x ซ้าย · w กว้าง
const greenhouse = (x, w) => gl(`M${x} 108V70q${w / 2}-30 ${w} 0V108M${x + w / 3} 108V56M${x + (2 * w) / 3} 108V56`, 1.2);
const crops = (x, n0) => gl(Array.from({ length: n0 }, (_, i) => `M${x + i * 14} 108q-4-8 0-12q4 4 0 12`).join(''), 1);

export default {
  abroad_village_01: [
    GROUND,
    s(house(14, 50, 50)),
    l('M20 82h38M20 92h38M20 102h38', 1),
    s('M84 108V44h60V108zM80 44h68l-34-18z'),
    k(rect(94, 56, 14, 12) + rect(120, 56, 14, 12) + rect(104, 80, 20, 28)),
    a(plane(140, 18)),
    n(body(170, 66, 108, 9)),
  ],
  abroad_recruit_01: [
    GROUND,
    s(body(50, 56, 108, 11)),
    a('M70 50h30q4 0 4 4v40q0 4-4 4H70q-4 0-4-4V54q0-4 4-4z'),
    k(rect(70, 56, 30, 32)),
    l('M74 84V68h22v16M80 68v-8M88 68v-6', 1),
    n(body(150, 58, 108, 11)),
    gl('M130 100h50M130 94h50M130 88h50', 1),
  ],
  abroad_gate_01: [
    GROUND,
    gl('M10 24h180', 1),
    n(body(30, 66, 108, 8) + body(54, 66, 108, 8) + body(78, 66, 108, 8) + body(102, 66, 108, 8)),
    s(body(126, 64, 108, 9)),
    a('M150 108V40h34V108z'),
    k('M156 108V46h22V108z'),
    l(circ(162, 78, 2), 1.4),
  ],
  abroad_dorm_01: [
    GROUND,
    s('M14 108V30h6v78zM70 108V30h6v78zM20 50h50v6H20zM20 80h50v6H20z'),
    n(circ(32, 44, 5) + circ(32, 74, 5)),
    s('M100 108V30h6v78zM156 108V30h6v78zM106 50h50v6h-50zM106 80h50v6h-50z'),
    n(circ(144, 44, 5) + circ(144, 74, 5)),
    a(paper(170, 40, 24, 30)),
    l('M174 50h14M174 56h10M174 62h14', 1),
  ],
  abroad_ghost_01: [
    GROUND,
    greenhouse(14, 80),
    crops(24, 5),
    n(stick(70, 108, 30) + stick(46, 108, 30)),
    a('M120 100V86l10-12h36l8 12h6v14z'),
    k(circ(134, 100, 6) + circ(168, 100, 6) + 'M136 76h12v9h-18zM152 76h12l6 9h-18z'),
    gl('M118 92h-12M118 98h-14', 1),
  ],
  abroad_sick_01: [
    GROUND,
    s(rect(20, 84, 110, 8)),
    f('M24 92V108M126 92V108', 2),
    n(circ(36, 76, 8) + 'M46 84q20-10 70 0z'),
    gl('M30 60q4-6 0-10M40 58q4-6 0-10', 1),
    ...table(140, 50, 88),
    a('M148 88V70h12v18zM166 88V74h12v14zM150 70v-4h8v4zM168 74v-4h8v4z'),
    k('M150 76h8v6h-8zM168 78h8v4h-8z'),
  ],
  abroad_amnesty_01: [
    GROUND,
    f('M30 108V20', 2),
    s('M30 20h28v18H30z'),
    f('M60 108V40M150 108V40', 3),
    a(rect(52, 34, 106, 50)),
    k(rect(58, 40, 94, 38)),
    l('M64 48h80M64 56h70M64 64h76M64 72h50', 1),
    n(body(80, 90, 108, 8) + body(130, 90, 108, 8)),
  ],
  abroad_raid_01: [
    GROUND,
    crops(16, 10),
    gl('M170 108V40M180 108V50M190 108V36', 1),
    s('M10 72h30l6-8h24l6 8h4v14H10z'),
    k(circ(22, 86, 5) + circ(60, 86, 5)),
    a('M100 108l4-10h30l4 10zM132 98a7 7 0 1 1 0.1 0'),
    n(stick(160, 108, 34)),
  ],
  abroad_remit_01: [
    GROUND,
    s('M120 108V30h70V108z'),
    k(rect(130, 44, 50, 26)),
    s(rect(120, 70, 70, 8)),
    n(body(30, 66, 108, 9) + body(54, 66, 108, 9)),
    s(body(90, 62, 108, 10)),
    a(rect(104, 68, 22, 12)),
    k(circ(115, 74, 3)),
  ],
  abroad_renew_01: [
    GROUND,
    ...table(30, 140, 84),
    a(paper(76, 56, 36, 28)),
    l('M80 66h22M80 72h18M80 78h24', 1),
    s(body(150, 52, 84, 11)),
    n(body(46, 54, 84, 10)),
    gl('M34 40q6 6 0 12M58 40q6 6 0 12', 1.4),
  ],
  abroad_return_01: [
    GROUND,
    s(house(110, 80, 34)),
    k(rect(140, 80, 20, 28)),
    s(body(60, 58, 108, 11)),
    a('M74 108V82h30v26zM82 82v-6h14v6'),
    n(kidBody(30, 72) + body(190, 62, 108, 6)),
  ],
  abroad_left_behind_01: [
    GROUND,
    s(rect(120, 80, 50, 28)),
    l('M120 80l25 10l25-10', 1),
    n(kidBody(70, 70)),
    a(rect(84, 50, 26, 30)),
    k(rect(87, 53, 20, 20)),
    l(circ(97, 60, 3) + 'M93 72v-6h8v6M90 56V53M104 56V53', 1),
    s(kidBody(30, 72)),
  ],
  abroad_late_01: [
    GROUND,
    s(rect(14, 18, 66, 56)),
    k(rect(18, 22, 58, 48)),
    al('M47 26v40M40 32h14M38 40h18M38 48h18M40 56h14', 1.6),
    s(body(104, 62, 108, 10)),
    n(body(146, 62, 108, 11)),
    gl(kidBody(182, 74), 1),
  ],
};
