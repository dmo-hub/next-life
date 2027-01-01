// ภาพการ์ดหมวด stats_* (ค่าชีวิตสุดขั้ว: หมดแรง · โดดเดี่ยว · ทุน · ตำแหน่ง · แข็งแรงวัยชรา) — ใบ 210 ขั้น ㉜ · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = ประตูที่เปิดอยู่ตรงหน้า
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top = 56, foot = 108, w = 9) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const small = (x, top = 80, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 7);
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
const phone = (x, y, w = 24, h = 40) => [n(rect(x, y, w, h)), k(rect(x + 3, y + 5, w - 6, h - 11))];
const lines = (x, y, w, h) => l(`M${x + 4} ${y + 8}h${w - 8}M${x + 4} ${y + 14}h${w - 8}M${x + 4} ${y + 20}h${w - 14}`, 1);

// เงินล้นมือ (ใบ 81): สองมุม มุมละภาพ ใช้ร่วมทุกช่วงวัย
const moneyKin = [
  GROUND,
  gl(rect(20, 30, 56, 78) + 'M20 46h56M48 30v16', 1.2),
  s(body(46, 58)),
  ...table(62, 36, 84),
  a(rect(72, 70, 16, 14)),
  l('M76 76h8M76 80h8', 1),
  s(body(122, 62) + small(148, 76) + body(172, 60, 108, 8)),
  f('M113 76l-16 2M141 86l-14-4M164 74l-22 0', 1.8),
];
const moneyEyed = [
  GROUND,
  gl(rect(18, 46, 56, 62) + 'M14 46l32-22 32 22', 1.2),
  k(rect(30, 62, 16, 16)),
  s(circ(38, 70, 4) + 'M31 78q7-8 14 0z'),
  s('M96 96V80h26l12-16h26v16h24v16z'),
  k(rect(137, 68, 18, 11)),
  n(circ(115, 98, 10) + circ(167, 98, 10)),
  a(circ(148, 75, 4)),
  gl('M188 108V34h-14M174 34l-8 10h16z', 1.2),
];

// คนรวยบนสุด (ใบ 136): ใบละภาพ ใช้ร่วมทุกช่วงวัย
const richClub = [
  GROUND,
  gl(rect(22, 20, 60, 70) + 'M52 20v70M22 55h60', 1.2),
  ...table(80, 60, 80),
  a(rect(102, 74, 16, 6)),
  s(body(66, 58) + body(154, 58)),
  l('M96 76h4M122 76h4', 1.8),
];
const richLand = [
  GROUND,
  s(body(52, 56) + body(150, 56)),
  ...table(68, 66, 82),
  n(rect(74, 68, 54, 14)),
  l('M76 78q16-12 30-4t20-6', 1.4),
  a(circ(112, 74, 3)),
  gl('M168 108V70M160 70h18l-6 8h-12z', 1.2),
];
const richRival = [
  GROUND,
  s(rect(16, 66, 56, 42)),
  k(rect(24, 74, 24, 12)),
  s(rect(122, 56, 62, 52)),
  a(rect(126, 30, 54, 22)),
  l('M134 38h38M134 45h30', 1.8),
  s(body(94, 62)),
];
const richAudit = [
  GROUND,
  ...table(48, 76, 82),
  n(rect(62, 62, 34, 20)),
  l('M62 62l17 12 17-12', 1.4),
  a(circ(79, 74, 4)),
  s(body(150, 58)),
  s(rect(16, 90, 24, 18) + rect(20, 74, 22, 16)),
];

export default {
  stats_high_rich_club_01: richClub,
  stats_high_rich_club_02: richClub,
  stats_high_rich_club_03: richClub,
  stats_high_rich_land_01: richLand,
  stats_high_rich_land_02: richLand,
  stats_high_rich_land_03: richLand,
  stats_high_rich_rival_01: richRival,
  stats_high_rich_rival_02: richRival,
  stats_high_rich_audit_01: richAudit,
  stats_high_rich_audit_02: richAudit,
  stats_high_rich_audit_03: richAudit,
  stats_high_money_kin_01: moneyKin,
  stats_high_money_kin_02: moneyKin,
  stats_high_money_kin_03: moneyKin,
  stats_high_money_eyed_01: moneyEyed,
  stats_high_money_eyed_02: moneyEyed,
  stats_high_money_eyed_03: moneyEyed,
  stats_low_happiness_01: [
    GROUND,
    gl(rect(24, 16, 46, 38) + 'M24 26h46M24 36h46M24 46h46', 1.2),
    s(rect(30, 86, 100, 12)),
    f('M30 98v10M130 98v10M30 86V70', 2),
    n(circ(50, 76, 8)),
    s('M60 86q8-16 30-10t38 10z'),
    ...phone(152, 50, 28, 48),
    a('M159 66q0-5 5-3l3 6-3 3q3 7 9 9l3-3 6 3q1 6-5 6-17-2-18-21z'),
  ],
  stats_low_relations_01: [
    GROUND,
    s(rect(130, 48, 52, 38)),
    k(rect(135, 53, 42, 28)),
    f('M146 48l-8-12M166 48l8-12M156 86v22', 1.4),
    ...table(60, 48, 82),
    s(body(42, 56)),
    s(rect(68, 72, 24, 10)),
    l('M80 72v10', 1),
    ...phone(94, 56, 14, 26),
    a(circ(108, 54, 4)),
  ],
  stats_high_knowledge_01: [
    GROUND,
    gl('M120 108V48h66v60M114 48l39-24 39 24', 1.2),
    f('M134 108V60M153 108V60M172 108V60', 1.4),
    s(body(40, 58)),
    s(rect(60, 46, 38, 46)),
    lines(60, 46, 38, 46),
    a(circ(88, 82, 8)),
    f('M84 89l-4 12 8-5 8 5-4-12', 1.4),
  ],
  stats_high_network_01: [
    GROUND,
    gl(rect(130, 22, 52, 86) + 'M138 34h12M162 34h12M138 50h12M162 50h12M138 66h12M162 66h12M138 82h12M162 82h12', 1.2),
    s(body(52, 52)),
    ...phone(66, 40, 14, 26),
    gl('M86 42q8 10 0 20M94 36q14 16 0 32', 1.4),
    s(rect(108, 80, 14, 28)),
    a('M100 62h30v16h-30zM109 62v-5h12v5'),
  ],
  stats_high_health_old_01: [
    GROUND,
    gl('M60 108l54-66 20 26 16-18 38 58', 1.2),
    f('M114 42V22', 1.4),
    a('M114 22h18l-5 6 5 6h-18z'),
    s(body(52, 62)),
    f('M64 76l8 32M42 76l-10-14', 1.8),
    n(body(86, 56, 98, 8) + small(110, 70, 86)),
  ],
};
