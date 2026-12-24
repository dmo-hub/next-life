// ภาพการ์ดหมวด social_* (กระแสโซเชียลตามยุค: จดหมายลูกโซ่ · คลิปเต้น · ไม้เซลฟี่ · สติกเกอร์ · ภาพสวัสดีตอนเช้า · ข้อความเตือนส่งต่อ) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
// มือถือตั้ง (x, y) = มุมซ้ายบน · กรอบทรงหลัก จอเป็นช่องเจาะ
const phone = (x, y, w = 40, h = 64) => [n(rect(x, y, w, h)), k(rect(x + 4, y + 6, w - 8, h - 14))];
const msg = (x, y, w) => rect(x, y, w, 6);

export default {
  social_chainmail_01: [
    ...table(20, 160),
    s(rect(40, 70, 30, 14) + rect(44, 66, 30, 14) + rect(48, 62, 30, 14)),
    a(rect(96, 64, 34, 20)),
    l('M100 70h20M100 75h24M100 80h14', 1),
    f('M140 82l14-18', 2),
    s(body(166, 60, 84, 9)),
  ],
  social_danceclip_01: [
    ...table(14, 96),
    s(body(30, 64, 84, 8) + body(54, 64, 84, 8) + body(78, 64, 84, 8)),
    s(body(126, 56, 108, 9)),
    f('M118 64l-8-14M134 64l8-14', 1.6),
    n(body(176, 58, 108, 9)),
    a(rect(150, 64, 14, 10)),
  ],
  social_powder_01: [
    ...phone(70, 24, 60, 84),
    k(circ(100, 54, 14)),
    l(circ(100, 54, 14), 1.2),
    a(circ(94, 52, 2) + circ(106, 52, 2) + 'M94 60q6 4 12 0v2q-6 4-12 0z'),
    s(msg(78, 76, 30) + msg(78, 86, 40)),
  ],
  social_selfiestick_01: [
    GROUND,
    s(body(50, 60, 108, 10)),
    f('M58 70l26-36', 2),
    a(rect(80, 22, 10, 14)),
    s(body(150, 60, 108, 10)),
    f('M142 70l-20-44', 3),
    n(rect(116, 20, 10, 12)),
  ],
  social_sticker_01: [
    ...phone(60, 20, 80, 92),
    s(msg(68, 32, 56) + msg(68, 42, 60) + msg(68, 52, 48)),
    a(circ(116, 72, 8)),
    k(circ(113, 70, 1.4) + circ(119, 70, 1.4)),
    s(circ(76, 90, 6)),
  ],
  social_icebucket_01: [
    GROUND,
    gl('M78 50l-4 6M92 48v8M106 50l4 6', 1),
    s(body(92, 66, 108, 10)),
    f('M84 70l-6-30M100 70l6-30', 1.6),
    a('M74 40l4-18h28l4 18z'),
    gl('M70 90q-6 8 0 18M114 90q6 8 0 18', 1),
  ],
  social_toplist_01: [
    ...table(20, 160),
    a(rect(60, 30, 44, 54)),
    l('M66 38h32M66 44h32M66 50h32M66 56h32M66 62h32M66 68h32M66 74h24', 1),
    s(body(150, 60, 84, 10)),
  ],
  social_freeze_01: [
    ...table(14, 172),
    n(body(34, 60, 84, 9)),
    s(body(80, 60, 84, 9)),
    a(rect(90, 52, 8, 10)),
    n(body(126, 60, 84, 9)),
    s(rect(162, 56, 16, 12)),
    f('M170 68v16', 1.6),
  ],
  social_oldchat_01: [
    ...table(20, 140),
    s(rect(50, 36, 60, 40)),
    k(rect(54, 40, 52, 32)),
    a(msg(58, 44, 30) + msg(70, 54, 32) + msg(58, 64, 24)),
    f('M80 76v8', 2),
    s(body(140, 60, 84, 10)),
    n(rect(170, 100, 12, 8)),
  ],
  social_askprice_01: [
    ...phone(30, 20, 60, 88),
    s(msg(38, 30, 30) + msg(38, 40, 34) + msg(38, 50, 30) + msg(38, 60, 36) + msg(38, 70, 28) + msg(38, 80, 34)),
    a('M120 108V78h40v30zM128 78q0-14 12-14t12 14'),
    s(body(176, 62, 108, 8)),
  ],
  social_idcard_01: [
    ...table(20, 160),
    a(rect(64, 50, 60, 34)),
    k(rect(70, 56, 18, 22)),
    n(circ(79, 63, 5) + 'M72 78q0-8 7-8t7 8z'),
    l('M94 60h24M94 66h24M94 72h18', 1),
    s(body(160, 60, 84, 10)),
  ],
  social_homefit_01: [
    GROUND,
    s('M40 100l90-8l2 6l-90 8zM128 92l6-6'),
    s(circ(140, 86, 7)),
    f('M50 100v8M120 94v14', 2),
    a(rect(160, 90, 10, 18)),
  ],
  social_blessing_01: [
    ...phone(50, 20, 64, 88),
    s(msg(58, 32, 40) + msg(58, 44, 48) + msg(58, 56, 36)),
    a(rect(58, 68, 48, 18)),
    s(circ(160, 54, 7) + torso(160, 62, 108, 8)),
    GROUND,
  ],
  social_goodmorning_01: [
    gl(circ(170, 30, 10), 1.2),
    ...phone(50, 20, 64, 88),
    a(`${circ(82, 54, 8)}M82 62v20`),
    f('M82 72l-6-4', 1.4),
    s(msg(58, 88, 40)),
  ],
  social_coldwater_01: [
    ...phone(40, 20, 64, 88),
    a(rect(48, 32, 48, 22)),
    s(msg(48, 62, 40) + msg(48, 72, 44) + msg(48, 82, 30)),
    s('M140 108V64q0-6 4-8v-6h8v6q4 2 4 8v44z'),
    k(rect(141, 60, 14, 22)),
  ],
};
