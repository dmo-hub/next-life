// ภาพการ์ดหมวด sport_* (กีฬาในชีวิตประจำวัน: วงตะกร้อ · บอล · พนันบอล · งานวิ่ง · ไทเก๊กในสวน) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const kidBody = (x, top, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 7);
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
// ลูกตะกร้อ: วงกลม + ลายหวายไขว้
const takraw = (x, y, r = 7) => circ(x, y, r) + `M${x - r} ${y}h${2 * r}M${x} ${y - r}v${2 * r}`;
// จอทีวีบนโต๊ะ · (x, y) มุมบนซ้าย · w×h ขนาดจอ
const tv = (x, y, w, h) => [s(rect(x, y, w, h)), k(rect(x + 4, y + 4, w - 8, h - 8)), f(`M${x + w / 2} ${y + h}v6M${x + w / 2 - 10} ${y + h + 6}h20`, 2)];
// จักรยานมองข้าง · x ล้อหลัง · ระยะล้อ 40
const bike = (x, y = 96, r = 12) => circ(x, y, r) + circ(x + 40, y, r) + `M${x} ${y}l14-20h18l8 20M${x + 14} ${y - 20}l-4-6M${x + 32} ${y - 20}l2-6h6`;
const clock = (x, y, r) => [s(circ(x, y, r)), k(circ(x, y, r - 3))];

export default {
  sport_takraw_ring_01: [
    GROUND,
    gl('M40 104q60 10 120 0', 1),
    n(kidBody(40, 80) + kidBody(160, 80)),
    s(kidBody(76, 84) + kidBody(124, 84)),
    f('M82 100l10-6', 1.6),
    a(takraw(100, 40, 8)),
    gl('M100 52v8M96 56l4 4l4-4', 1),
  ],
  sport_estate_pitch_01: [
    GROUND,
    gl('M10 108l20-30h80l20 30', 1),
    gl(rect(56, 62, 28, 16), 1),
    s(kidBody(40, 86) + kidBody(70, 86)),
    s(circ(96, 103, 5)),
    a(body(150, 66, 92, 9)),
    n('M140 56h20l-4-6h-12z'),
    n(circ(136, 98, 10) + circ(170, 98, 10)),
    k(circ(136, 98, 7) + circ(170, 98, 7)),
    f('M136 98l12-14h16l6 14', 1.6),
  ],
  sport_takraw_net_01: [
    GROUND,
    f('M100 108V52', 2),
    gl('M40 56h120M40 62h120M40 68h120M40 74h120M40 56v18M60 56v18M80 56v18M120 56v18M140 56v18M160 56v18', 1),
    f('M40 52V108M160 52V108', 2),
    n(kidBody(130, 88) + kidBody(150, 88)),
    s(kidBody(60, 86)),
    a(rect(70, 74, 16, 20)),
    k('M73 79h10v1h-10zM73 84h10v1h-10zM73 89h7v1h-7z'),
    s(takraw(176, 100, 6)),
  ],
  sport_class_bet_01: [
    GROUND,
    ...table(20, 70, 84),
    s(rect(30, 76, 18, 8)),
    s(kidBody(55, 74, 84)),
    n(kidBody(140, 70)),
    a(rect(104, 66, 20, 26)),
    k('M108 72h12v1h-12zM108 78h12v1h-12zM108 84h8v1h-8z'),
    f('M98 90l30-30', 2),
  ],
  sport_cheer_card_01: [
    GROUND,
    s('M10 108V40h180V108z'),
    k(Array.from({ length: 4 }, (_, r) => Array.from({ length: 8 }, (_, c) => rect(18 + c * 21, 48 + r * 14, 15, 9)).join('')).join('')),
    a(rect(102, 76, 15, 9)),
  ],
  sport_stadium_01: [
    GROUND,
    s('M10 80q90-60 180 0V108H10z'),
    k('M30 90q70-40 140 0V108H30z'),
    gl('M30 90q70-40 140 0', 1),
    n(circ(60, 70, 4) + circ(80, 62, 4) + circ(100, 58, 4) + circ(120, 62, 4) + circ(140, 70, 4)),
    s(body(70, 92, 108, 9)),
    a('M84 82h28v14h-28zM84 89h28'),
    k('M98 84v2M98 92v2'),
  ],
  sport_wc_night_01: [
    GROUND,
    gl('M178 24a10 10 0 1 1-8-14a8 8 0 0 0 8 14z', 1),
    ...tv(20, 40, 70, 48),
    s(circ(55, 64, 8)),
    k('M51 61l4-3l4 3l-2 5h-4z'),
    s(rect(10, 94, 90, 14)),
    a(circ(140, 74, 14)),
    k(circ(140, 74, 11)),
    l('M140 74v-8M140 74l-5-3', 1.4),
    f('M130 86l-4 6M150 86l4 6M132 60l-4-4M148 60l4-4', 1.6),
  ],
  sport_office_bet_01: [
    GROUND,
    s(rect(10, 40, 50, 68)),
    l('M10 74h50M30 52v14', 1),
    ...table(90, 50, 84),
    s(body(110, 70, 84, 10)),
    s(rect(120, 78, 14, 6)),
    n(body(168, 62, 108, 11)),
    f('M158 76l-12 6', 1.8),
    a(rect(132, 74, 16, 9)),
    k(circ(140, 78.5, 2)),
  ],
  sport_pitch_split_01: [
    GROUND,
    gl('M10 108l16-24h148l16 24', 1),
    s(kidBody(30, 84) + kidBody(52, 84) + kidBody(74, 84) + kidBody(96, 84)),
    n(kidBody(118, 84) + kidBody(138, 84)),
    s(body(170, 64, 108, 10)),
    a(rect(150, 70, 14, 18)),
    k('M153 75h8v1h-8zM153 80h8v1h-8z'),
  ],
  sport_first_race_01: [
    GROUND,
    s(rect(110, 20, 76, 88)),
    k(rect(114, 24, 68, 22) + rect(114, 50, 68, 22) + rect(114, 76, 68, 28)),
    n('M120 44v-8h10l8 8zM150 44v-8h10l8 8zM120 70v-6h8l6 6zM154 70l4-6h8l2 6z'),
    a('M136 102v-12h14l14 12z'),
    s(body(62, 62, 108, 11)),
    f('M74 76l20 10', 1.8),
  ],
  sport_bike_gear_01: [
    GROUND,
    gl('M10 70q40-6 90 0t90 0', 1),
    f(bike(24), 2),
    f(rect(58, 72, 14, 8), 1.6),
    al(bike(120, 96, 13), 2.6),
  ],
  sport_spouse_bet_01: [
    GROUND,
    ...tv(130, 38, 52, 36),
    s('M80 108V82q0-6 6-6h40v32z'),
    n(body(100, 66, 82, 10)),
    s(rect(10, 60, 50, 48)),
    l('M10 76h50M10 92h50', 1),
    l('M30 68h10M30 84h10', 1.6),
    a(rect(16, 98, 34, 8) + 'M20 98v-4h26v4'),
  ],
  sport_waikhru_tv_01: [
    GROUND,
    s(rect(60, 16, 80, 50)),
    k(rect(64, 20, 72, 42)),
    gl('M64 52h72', 1),
    a(circ(96, 32, 5) + 'M88 52l2-12h12l4 12zM102 42l10-6'),
    ...table(20, 60, 86),
    ...table(120, 60, 86),
    n(body(40, 72, 86, 9)),
    s(body(150, 72, 86, 9)),
  ],
  sport_medal_night_01: [
    GROUND,
    s(rect(130, 30, 60, 78)),
    gl('M130 30l30-10l30 10', 1),
    f('M92 56h48', 2),
    s(rect(96, 24, 40, 30)),
    k(rect(99, 27, 34, 24)),
    a('M104 34h24M106 30v8M126 30v8' + circ(116, 42, 3) + 'M116 45v5'),
    n(circ(30, 96, 7) + torso(30, 102, 108, 9) + circ(56, 96, 7) + torso(56, 102, 108, 9) + circ(84, 98, 6) + torso(84, 104, 108, 7)),
    s(body(110, 76, 108, 9)),
  ],
  sport_taichi_park_01: [
    GROUND,
    s(circ(160, 38, 26)),
    f('M160 64V108', 3),
    n(body(30, 66, 108, 9) + body(64, 66, 108, 9)),
    s(body(98, 66, 108, 9)),
    f('M18 74l-6-8M42 74l6-8M52 74l-6-8M76 74l6-8M86 74l-6-8M110 74l6-8', 1.6),
    al(circ(132, 96, 10), 1.8),
  ],
};
