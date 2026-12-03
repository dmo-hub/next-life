// ภาพการ์ดหมวด fraud_* (ซองใต้โต๊ะ · ตาชั่งโกง · กองทุนหมู่บ้าน · คดีตามมา) — ใบ 210 ขั้น ㉜ · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = ของที่เป็นหลักฐานผูกตัว
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top = 56, foot = 108, w = 9) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const small = (x, top = 80, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 7);
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
const door = (x, y = 30, w = 44) => [s(rect(x, y, w, 108 - y)), k(rect(x + 5, y + 5, w - 10, 103 - y))];
const lines = (x, y, w, h) => l(`M${x + 4} ${y + 8}h${w - 8}M${x + 4} ${y + 14}h${w - 8}M${x + 4} ${y + 20}h${w - 14}`, 1);
const sheet = (x, y, w = 26, h = 32) => [s(rect(x, y, w, h)), lines(x, y, w, h)];
const redSheet = (x, y, w = 26, h = 32) => [a(rect(x, y, w, h)), lines(x, y, w, h)];
const redEnvelope = (x, y, w = 30, h = 20) => [a(rect(x, y, w, h)), l(`M${x} ${y}l${w / 2} ${h / 2}l${w / 2}-${h / 2}`, 1)];
const phone = (x, y, w = 24, h = 40) => [n(rect(x, y, w, h)), k(rect(x + 3, y + 5, w - 6, h - 11))];
// ตาชั่งสองจาน: tilt > 0 = จานขวาต่ำ
const scale = (x, y, tilt = 0) => [
  f(`M${x} ${y + 34}V${y}M${x - 24} ${y + 4 - tilt}L${x + 24} ${y + 4 + tilt}M${x - 24} ${y + 4 - tilt}v12M${x + 24} ${y + 4 + tilt}v12`, 1.6),
  s(`M${x - 35} ${y + 16 - tilt}h22q-11 10-22 0zM${x + 13} ${y + 16 + tilt}h22q-11 10-22 0z`),
  n(`M${x - 10} ${y + 40}l4-6h12l4 6z`),
];
const stall = (x, w) => [n(`M${x} 34h${w}l-6-14h-${w - 12}z`), f(`M${x + 4} 34v74M${x + w - 4} 34v74`, 1.4), s(rect(x, 82, w, 26))];
const bench = (y) => n(small(30, y) + small(54, y) + small(146, y) + small(170, y));

export default {
  fraud_sign_bribe_01: [
    GROUND,
    ...table(40, 120),
    s(body(30, 52)),
    n(body(172, 52)),
    ...sheet(58, 54, 24, 30),
    f('M82 66l12 14', 1.6),
    ...redEnvelope(104, 66, 34, 18),
    f('M160 68l-22 6', 1.6),
  ],
  fraud_whistle_01: [
    GROUND,
    gl(rect(26, 16, 40, 28) + 'M46 16v28', 1.2),
    n(body(160, 46)),
    ...table(36, 92),
    s(body(30, 56)),
    ...redSheet(66, 66, 26, 18),
    s(`M108 72h16v12h-16z`),
    f('M148 62l-20 6', 2),
  ],
  fraud_contract_01: [
    GROUND,
    s(rect(122, 30, 58, 78)),
    l('M130 42h42M130 50h42M130 58h30', 1.2),
    k(rect(136, 72, 30, 6)),
    ...table(24, 82, 74),
    n(body(40, 48)),
    s(body(88, 48)),
    ...redEnvelope(48, 88, 30, 14),
    f('M48 66l8 24', 1.4),
  ],
  fraud_scale_01: [
    GROUND,
    ...stall(116, 66),
    ...table(24, 80, 82),
    ...scale(64, 42, 7),
    a(circ(88, 72, 5)),
    n(body(150, 52, 82)),
    f('M138 62l-22-4', 1.4),
    s(circ(32, 77, 5) + circ(44, 77, 5)),
  ],
  fraud_materials_01: [
    GROUND,
    s(rect(16, 92, 44, 8) + rect(20, 82, 36, 8) + rect(16, 100, 44, 8)),
    f('M70 40h-40M30 40v42M70 40v68', 1.4),
    s(body(96, 54)),
    n(body(130, 52)),
    ...redSheet(104, 62, 18, 22),
    s('M152 108V86h32v22z'),
    f('M156 86l8-12 8 8 8-14', 1.8),
  ],
  fraud_scale_rumor_01: [
    GROUND,
    ...stall(66, 68),
    s(body(100, 54, 82)),
    f('M100 82V64M78 66h44M78 66v6M122 66v6', 1.6),
    a('M67 72h22q-11 11-22 0zM111 72h22q-11 11-22 0z'),
    n(body(26, 64) + body(172, 64)),
    gl('M22 30h24v14h-10l-6 8v-8h-8zM154 26h28v14h-12l-6 8v-8h-10z', 1.2),
    f('M28 37h12M160 33h16', 1.4),
  ],
  fraud_village_fund_01: [
    GROUND,
    s(rect(44, 66, 112, 42)),
    k(rect(52, 74, 96, 12)),
    f('M92 96h16', 2.4),
    s(rect(58, 52, 84, 18)),
    ...redSheet(82, 34, 36, 34),
    gl('M148 34h30v28h-30zM148 44h30M156 34v-6', 1.2),
    f('M28 20v20M20 40h16', 1.4),
    gl(circ(28, 44, 10), 1),
  ],
  fraud_village_meeting_01: [
    GROUND,
    f('M20 108V22M180 108V22', 2),
    n('M10 24h180l-24-16H34z'),
    n(body(100, 50, 84)),
    f('M90 62l-22 14', 2),
    bench(90),
    s(small(80, 96) + small(122, 96)),
    a('M92 98h16v-8H92z'),
    l('M96 94h8', 1),
  ],
  fraud_wage_squeeze_01: [
    GROUND,
    ...table(30, 66, 80),
    n(body(24, 52)),
    s(body(78, 52, 80)),
    ...redEnvelope(48, 62, 22, 16),
    s(body(128, 66, 108, 7) + body(150, 62, 108, 7) + body(172, 68, 108, 7)),
    gl('M116 22h26v18h-26zM110 40l19-26 19 26', 1.2),
    f('M160 28h20v16h-20zM164 44v4M176 44v4', 1.2),
  ],
  fraud_audit_back_01: [
    GROUND,
    ...door(122, 20, 60),
    n(body(140, 52) + body(166, 52)),
    s(body(60, 58)),
    f('M122 20v88', 3),
    ...redSheet(94, 60, 22, 30),
    f('M130 68l-14 4', 1.6),
    gl(circ(32, 28, 12) + 'M32 10v-4M14 28h-4M32 46v4', 1.2),
  ],
  fraud_ledger_ghost_01: [
    GROUND,
    gl(rect(138, 18, 44, 48) + 'M138 34h44M138 50h44', 1.2),
    ...table(60, 76, 82),
    s(body(40, 56)),
    s(body(158, 62, 108, 8)),
    s('M70 82l4-28 24 4v24z'),
    s('M126 82l-4-28-24 4v24z'),
    l('M78 62l16 2M78 70l16 1M104 64l16-2M104 71l16-1', 1),
    a(circ(110, 69, 5)),
  ],
  fraud_sting_bail_01: [
    GROUND,
    ...table(36, 128),
    s(body(26, 56)),
    n(body(176, 52)),
    ...sheet(62, 52, 28, 32),
    ...redSheet(110, 52, 28, 32),
    f(circ(46, 74, 5) + circ(46, 92, 5) + 'M46 79v8', 1.4),
  ],
  fraud_blacklist_01: [
    GROUND,
    ...sheet(20, 44, 34, 44),
    f('M26 52l22 28M48 52L26 80', 1.8),
    s(rect(18, 94, 38, 5) + rect(22, 101, 38, 5)),
    ...phone(88, 38, 30, 56),
    a(circ(103, 82, 5)),
    gl('M126 52q10 14 0 28M134 44q18 22 0 44', 1.4),
    n(body(166, 58)),
    s(rect(144, 70, 12, 10)),
  ],
  fraud_scale_gossip_01: [
    GROUND,
    ...stall(14, 62),
    ...scale(45, 46, 0),
    ...stall(122, 64),
    ...scale(154, 46, 8),
    n(body(94, 70, 108, 7) + body(110, 74, 108, 6)),
    a('M82 32h36v18h-14l-8 9v-9H82z'),
    k(circ(92, 41, 2) + circ(100, 41, 2) + circ(108, 41, 2)),
  ],
  fraud_village_court_01: [
    GROUND,
    s(rect(66, 34, 68, 28)),
    n(body(100, 24, 40)),
    f('M122 28l12-10M128 14l12 12', 2),
    bench(88),
    s(body(84, 74)),
    n(body(116, 74)),
    a(rect(92, 82, 14, 18)),
    l('M95 88h8M95 94h8', 1),
  ],
};
