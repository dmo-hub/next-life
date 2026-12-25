// ภาพการ์ดหมวด debt_* (หนี้แต่ละแบบ: กยศ. · ออกรถ · เซ็นค้ำ · ผ่อนบ้าน · เงินด่วนบนเสาไฟ · หนี้นอกระบบทวงถึงบ้าน · รีไฟแนนซ์ · เพื่อนหนีหนี้ · ที่ดินตาบอด) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const kidBody = (x, top, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 7);
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
const phone = (x, y, w = 40, h = 64) => [n(rect(x, y, w, h)), k(rect(x + 4, y + 6, w - 8, h - 14))];
const msg = (x, y, w) => rect(x, y, w, 6);
const roof = (x, w, top) => `M${x - 6} ${top}l${w / 2 + 6}-22l${w / 2 + 6} 22z`;
const house = (x, w, h) => [n(roof(x, w, 108 - h)), s(rect(x, 108 - h, w, h))];
const moto = (x) => [n(circ(x, 100, 8) + circ(x + 40, 100, 8)), s(`M${x} 100l10-18h18l12 18z`), f(`M${x + 30} 82l6-10`, 2)];
const car = (x, w = 80) => `M${x} 100V84l12-16h${w - 34}l14 16h8v16z`;
const wheels = (x, w = 80) => circ(x + 16, 100, 8) + circ(x + w - 16, 100, 8);
const door = (x, y = 40) => s(rect(x, y, 34, 108 - y));
const rubber = (x) => `${rect(x - 2, 50, 4, 58)}${circ(x, 46, 10)}`;
const old = (x, top) => circ(x + 4, top - 9, 8) + `M${x - 8} 108V${top + 10}q4-12 14-10t8 12V108z`;

export default {
  debt_student_loan_01: [
    GROUND,
    s(rect(130, 20, 56, 88)),
    k(rect(138, 30, 14, 12) + rect(164, 30, 14, 12) + rect(138, 52, 14, 12) + rect(164, 52, 14, 12)),
    ...table(14, 104),
    a(rect(40, 58, 30, 26)),
    l('M45 66h20M45 72h20M45 78h12', 1),
    s(body(96, 60, 84, 9)),
  ],
  debt_car_buy_01: [
    GROUND,
    a(car(20, 96)),
    n(wheels(20, 96)),
    k('M40 82l8-10h22v10zM76 82v-10h18l8 10z'),
    s(body(140, 58, 108, 9)),
    s(rect(150, 70, 12, 8)),
    gl(circ(168, 102, 6) + circ(186, 102, 6) + 'M168 102l6-12h8l4 12', 1),
  ],
  debt_guarantor_ask_01: [
    ...table(20, 160),
    s(body(40, 60, 84, 10)),
    n(body(160, 60, 84, 10)),
    a(rect(80, 64, 34, 20)),
    l('M84 70h24M84 76h14', 1),
    f('M118 80l14-14', 1.6),
  ],
  debt_guarantor_default_01: [
    GROUND,
    ...house(20, 70, 60),
    k(rect(44, 74, 22, 34)),
    gl('M30 60h14M30 66h10', 1),
    s(body(140, 58, 108, 10)),
    a(rect(152, 66, 22, 28)),
    l('M156 74h14M156 80h14M156 86h8', 1),
  ],
  debt_house_buy_01: [
    GROUND,
    ...house(14, 40, 44),
    ...house(64, 40, 44),
    n(roof(114, 44, 60)),
    a(rect(114, 60, 44, 48)),
    k(rect(128, 80, 14, 28)),
    s(body(178, 64, 108, 8)),
  ],
  debt_house_squatter_01: [
    GROUND,
    ...house(70, 90, 64),
    k(rect(84, 60, 26, 20)),
    n(circ(97, 68, 6)),
    k(rect(130, 74, 18, 34)),
    a(rect(88, 82, 18, 12)),
    s(body(30, 58, 108, 10)),
  ],
  debt_cash_short_01: [
    GROUND,
    ...house(110, 76, 58),
    k(rect(134, 76, 22, 32)),
    f('M44 108V20M38 24h12', 3),
    a(rect(48, 46, 26, 34)),
    l('M52 54h18M52 60h18M52 66h12', 1),
  ],
  debt_shark_collect_01: [
    GROUND,
    door(140),
    k(rect(146, 48, 22, 20)),
    ...moto(14),
    n(body(84, 58, 108, 10) + body(112, 58, 108, 10)),
    a(rect(122, 66, 14, 18)),
  ],
  debt_shark_threat_01: [
    GROUND,
    s(rect(40, 30, 120, 78)),
    a(rect(70, 42, 60, 66)),
    k('M78 58l10-6l8 8l10-8l10 6l8-4M80 76h36'),
    s(body(176, 60, 108, 8)),
  ],
  debt_shark_collect_mid_01: [
    GROUND,
    s('M14 50h70l-8-12h-54z'),
    f('M20 50V108M78 50V108', 2),
    s(rect(16, 80, 66, 6)),
    s(body(56, 60, 80, 8)),
    n(body(130, 56, 108, 10)),
    gl('M144 46q8 4 0 10M150 42q12 8 0 18', 1),
    a(rect(110, 66, 12, 18)),
    s(body(176, 62, 108, 7)),
  ],
  debt_refinance_01: [
    GROUND,
    ...house(16, 60, 54),
    k(rect(38, 76, 16, 32)),
    s('M110 108V50h76v58z'),
    n('M104 50l44-20l44 20z'),
    f('M120 60V100M136 60V100M152 60V100M168 60V100', 2.4),
    a(rect(80, 62, 22, 16)),
    l('M80 62l11 8l11-8', 1),
  ],
  debt_house_sell_01: [
    GROUND,
    ...house(20, 80, 60),
    k(rect(50, 76, 20, 32)),
    f('M126 108V60', 2),
    a(rect(112, 44, 30, 18)),
    ...phone(156, 44, 30, 46),
  ],
  debt_shark_collect_old_01: [
    GROUND,
    s(old(40, 62)),
    f('M58 76l8 32', 2),
    n(body(110, 56, 108, 10)),
    a(rect(122, 66, 16, 20)),
    l('M126 72h8M126 78h8', 1),
    s(kidBody(26, 84)),
    ...moto(144),
  ],
  debt_shark_young_door_01: [
    GROUND,
    s(rect(14, 30, 172, 78)),
    k(rect(24, 44, 32, 64)),
    n(rect(84, 44, 32, 64)),
    k(rect(144, 44, 32, 64)),
    s('M144 44l10 4v60l-10 0z'),
    s(body(70, 58, 108, 8)),
    a(rect(76, 66, 10, 14)),
  ],
  debt_shark_young_deadline_01: [
    ...phone(70, 14, 60, 94),
    s(msg(78, 26, 30)),
    a(rect(78, 36, 44, 34)),
    k(circ(100, 50, 8)),
    s(msg(78, 76, 44) + msg(78, 86, 36)),
  ],
  debt_shark_found_01: [
    GROUND,
    ...house(14, 70, 60),
    k(rect(38, 76, 20, 32)),
    s(car(90, 70)),
    n(wheels(90, 70)),
    a(rect(146, 88, 14, 6)),
    s(body(178, 60, 108, 8)),
    s(rect(158, 62, 8, 12)),
  ],
  debt_shark_deadline_01: [
    GROUND,
    s(rect(20, 14, 70, 94)),
    k(rect(28, 22, 16, 12) + rect(54, 22, 16, 12) + rect(28, 44, 16, 12) + rect(54, 44, 16, 12) + rect(44, 80, 22, 28)),
    n(body(110, 58, 108, 10)),
    s(rect(140, 30, 46, 46)),
    k(rect(144, 42, 38, 30)),
    a(rect(166, 60, 14, 10)),
  ],
  debt_friend_gone_01: [
    ...phone(66, 14, 68, 94),
    s(rect(74, 24, 52, 46)),
    k(circ(100, 40, 7) + 'M90 70v-14q10-8 20 0v14z'),
    a(rect(112, 54, 8, 10)),
    s(msg(74, 76, 40) + msg(74, 86, 30)),
  ],
  debt_friend_reunion_01: [
    ...table(14, 120),
    s(body(30, 62, 84, 8) + body(56, 62, 84, 8) + body(82, 62, 84, 8) + body(108, 62, 84, 8)),
    n(rect(150, 30, 36, 78)),
    a(body(168, 60, 108, 9)),
    GROUND,
  ],
  debt_landlocked_01: [
    GROUND,
    gl('M12 100h176', 1),
    s(rubber(20) + rubber(40) + rubber(168) + rubber(186)),
    a(rect(60, 80, 80, 20)),
    gl('M12 114q44-4 88 0t88 0', 1.2),
    s(body(148, 60, 108, 8)),
  ],
  debt_invest_offer_01: [
    GROUND,
    s('M14 108V50h70v58z'),
    n('M10 50h78l-8-12h-62z'),
    k(rect(24, 70, 50, 26)),
    s('M110 108V54h76v54z'),
    a(rect(118, 62, 60, 16)),
    k(rect(136, 84, 24, 24)),
    s(body(96, 60, 108, 8)),
  ],
  debt_card_swipe_01: [
    GROUND,
    ...table(70, 116, 76),
    n(body(160, 50, 76, 10)),
    s('M84 76l4-20h24l4 20z'),
    k(rect(122, 58, 22, 18)),
    l('M126 63h14M126 68h14', 1),
    s(body(40, 52, 108, 10)),
    a(rect(54, 62, 22, 14)),
    gl('M12 92h14M10 100h14', 1),
  ],
  debt_card_minimum_01: [
    ...table(14, 172),
    s(rect(34, 16, 62, 68)),
    l('M42 26h46M42 34h46M42 42h30', 1),
    k(rect(42, 50, 46, 10)),
    a(rect(42, 66, 24, 10)),
    n(rect(124, 50, 44, 34)),
    f('M146 50V84', 2),
  ],
};
