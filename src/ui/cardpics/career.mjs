// ภาพการ์ดหมวด career_* (ทางแยกงานประจำ: ถูกซื้อตัว · ฝันเปิดร้าน · ย้ายสาขา · ขึ้นหัวหน้า · โรงงาน · เข้าเมือง · เส้นสาย) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
const board = (x, y, w, h) => [s(rect(x, y, w, h)), l(`M${x + 6} ${y + 10}h${w - 12}M${x + 6} ${y + 18}h${w - 12}M${x + 6} ${y + 26}h${w - 12}`, 1)];

export default {
  career_poach_01: [
    GROUND,
    ...table(30, 120),
    s(body(70, 60, 84, 10)),
    s('M100 80h24l-2 4h-20z'),
    a(rect(132, 70, 10, 14)),
    gl('M146 68q4 4 0 8M150 64q6 8 0 16', 1),
  ],
  career_poach_cornered_01: [
    gl('M12 30H188', 1),
    GROUND,
    n(body(30, 60, 108, 9) + body(52, 60, 108, 9) + body(74, 60, 108, 9) + body(96, 60, 108, 9)),
    ...table(126, 60),
    s(circ(160, 59, 8)),
    a(torso(160, 68, 84, 9)),
  ],
  career_dream_01: [
    n('M30 16a8 8 0 1 0 6 14a6 6 0 1 1-6-14z'),
    ...table(40, 120),
    s(body(150, 62, 84, 10)),
    a('M60 80l26-4l26 4v4H60z'),
    l('M72 78l6-4l6 4M90 77h12', 1),
  ],
  career_dream_crossroad_01: [
    GROUND,
    s(rect(14, 40, 80, 68)),
    s('M10 40h88l-6-10H16z'),
    k(rect(30, 60, 48, 48)),
    s(body(120, 58, 108, 10)),
    n(body(170, 56, 108, 10)),
    f('M162 72l-14 2', 1.6),
    a(rect(140, 70, 10, 7)),
  ],
  career_transfer_01: [
    GROUND,
    s(rect(50, 24, 90, 60)),
    al('M58 34h60', 2.6),
    l('M58 46h74M58 56h74M58 66h74', 1),
    f('M60 84V108M130 84V108', 2),
    s(body(170, 58, 108, 10)),
  ],
  career_lead_01: [
    gl(rect(130, 20, 60, 40), 1),
    gl('M136 54v-6M144 54v-6M152 54v-6M160 54v-6M168 54v-6M176 54v-6M184 54v-6', 1),
    GROUND,
    ...table(20, 70),
    n(body(54, 62, 84, 10)),
    a('M100 108V84h22v24M98 84V60h26v24z'),
    s(body(150, 60, 108, 10)),
  ],
  career_lead_mutiny_01: [
    GROUND,
    ...table(20, 160),
    n(body(50, 60, 84, 10)),
    a(rect(90, 52, 30, 32)),
    l('M94 60h22M94 66h18M94 72h22M94 78h14', 1),
    s(body(156, 60, 84, 10)),
  ],
  career_midlife_restart_01: [
    GROUND,
    ...table(30, 130),
    a(rect(50, 64, 30, 6) + rect(52, 70, 30, 6) + rect(48, 76, 30, 8)),
    s(rect(100, 76, 10, 8)),
    s(body(140, 60, 84, 10)),
  ],
  career_factory_tech_01: [
    GROUND,
    n(rect(20, 40, 90, 68)),
    k(circ(50, 70, 14) + rect(80, 56, 20, 10)),
    s(circ(50, 70, 6)),
    s(body(150, 58, 108, 10)),
    a('M128 74l12-8l3 3l-12 8zM124 76l4-4l3 3l-4 4z'),
    n(body(184, 60, 108, 8)),
  ],
  career_factory_exam_01: [
    GROUND,
    ...board(16, 24, 50, 50),
    al('M22 44h38', 2.6),
    f('M26 74V108M56 74V108', 2),
    s(body(84, 62, 108, 7) + body(104, 62, 108, 7) + body(124, 62, 108, 7) + body(144, 62, 108, 7) + body(164, 62, 108, 7) + body(184, 62, 108, 7)),
  ],
  career_farm_city_01: [
    n('M180 16a8 8 0 1 0 6 14a6 6 0 1 1-6-14z'),
    GROUND,
    gl('M14 104l10-6l8 4l10-6M40 106l8-6l10 4', 1),
    s(body(60, 58, 108, 10)),
    s('M90 100V56h90q10 0 10 10V100z'),
    a(rect(98, 64, 16, 12)),
    k(rect(120, 64, 16, 12) + rect(142, 64, 16, 12) + rect(164, 64, 16, 12)),
    n(circ(110, 100, 8) + circ(170, 100, 8)),
  ],
  career_nepotism_01: [
    GROUND,
    ...board(120, 24, 60, 50),
    al('M126 42h48', 2.4),
    f('M128 74V108M172 74V108', 2),
    n(body(40, 56, 108, 11)),
    s(body(78, 60, 108, 10)),
    gl('M54 50q4-4 8 0', 1),
  ],
  // ใบสมัครเรียนต่อ: กระดานห้องเรียนรอบเย็น · โต๊ะ + ผู้ใหญ่นั่งเรียน · แดง = สมุด/ใบสมัครบนโต๊ะ
  career_study_01: [
    GROUND,
    ...board(18, 24, 70, 46),
    al('M26 42h50', 2.4),
    ...table(104, 70),
    s(body(124, 64, 84, 9)),
    a(rect(142, 78, 18, 6)),
    gl('M52 14q4 4 0 8', 1),
  ],
};
