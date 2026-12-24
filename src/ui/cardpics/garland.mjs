// ภาพการ์ดหมวด garland_* (คนขายพวงมาลัยตามแยก: ไฟแดง · มะลิ · ถาดร้อยพวง) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น · การ์ด after_ สามวัยใช้วงคุยคนละที่ พวงมาลัยในฟองคำพูดบอกว่าคุยเรื่องเดียวกัน
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const kidBody = (x, top, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 7);
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
// พวงมาลัย: ห่วงมะลิ + อุบะห้อย · x กลาง · y ยอดห่วง
const wreath = (x, y, h = 14) => `M${x} ${y}q-${h * 0.45} ${h * 0.6} 0 ${h}q${h * 0.45}-${h * 0.4} 0-${h}zM${x - 1.5} ${y + h}h3v${h * 0.45}h-3z`;
// รถเก๋งมองข้าง หน้าไปซ้าย · x ซ้าย · ล้อแตะพื้น
const car = (x) => [s(`M${x} 100V84l14-16h44l12 16h12v16z`), k(`M${x + 17} 70h18v13h-26zM${x + 39} 70h16l10 13h-26z`), n(circ(x + 20, 100, 8) + circ(x + 70, 100, 8))];
const light = (x) => [f(`M${x} 108V40`, 2), s(rect(x - 7, 14, 14, 30)), k(circ(x, 21, 3.5) + circ(x, 29, 3.5) + circ(x, 37, 3.5))];
const talk = (bx, by) => [
  s(`M${bx} ${by}h44q6 0 6 6v18q0 6-6 6h-30l-8 8v-8h-6q-6 0-6-6v-18q0-6 6-6z`),
  k(wreath(bx + 17, by + 6, 12) + wreath(bx + 31, by + 6, 12)),
];

export default {
  garland_kid_red_light_01: [
    GROUND,
    ...light(20),
    ...car(40),
    n(circ(88, 76, 5)),
    s(body(156, 60, 108, 11)),
    a(wreath(140, 66, 12) + wreath(146, 70, 12) + wreath(152, 66, 12)),
  ],
  garland_teen_dawn_thread_01: [
    GROUND,
    gl('M178 26a10 10 0 1 1-8-14a8 8 0 0 0 8 14z', 1),
    ...table(40, 120, 82),
    a(rect(70, 74, 60, 8)),
    k(rect(102, 76, 26, 4)),
    l(wreath(78, 60, 12) + wreath(90, 60, 12), 1),
    s(body(40, 56, 108, 10)),
    n(kidBody(168, 70)),
    s(rect(20, 92, 16, 16)),
  ],
  garland_teen_wet_jasmine_01: [
    GROUND,
    gl('M20 14l-4 10M40 18l-4 10M150 12l-4 10M170 16l-4 10M186 22l-4 10', 1),
    a('M70 108l-8-30h76l-8 30z'),
    k(circ(84, 80, 3) + circ(96, 76, 3) + circ(108, 80, 3) + circ(120, 76, 3)),
    s(body(40, 60, 108, 10)),
    n(kidBody(166, 70)),
    gl('M150 60q4-6 0-10M158 58q4-6 0-10', 1),
  ],
  garland_young_wrong_side_01: [
    gl('M100 108L80 60M100 108l20-48M60 108l30-48M140 108l-30-48', 1),
    s('M10 20h180v14H10zM10 34h14v74H10zM176 34h14v74h-14z'),
    s('M10 96h180v12H10z'),
    a(wreath(100, 34, 24)),
    f('M100 34v-6', 1.4),
  ],
  garland_young_rain_scent_01: [
    GROUND,
    gl('M20 14l-4 8M60 12l-4 8M150 16l-4 8', 1),
    ...car(20),
    s('M150 108V58q0-10 10-14q10 4 10 14V108z' + circ(160, 36, 8)),
    a(wreath(134, 56, 14)),
    f('M150 64l-14 -6', 1.6),
    gl('M110 60q-4-6 0-10M100 62q-4-6 0-10', 1),
  ],
  garland_young_dusk_tray_01: [
    GROUND,
    gl('M184 22a8 8 0 1 1-10-10', 1),
    s('M10 108V40h50V108z'),
    l('M10 52h50', 1),
    s(body(100, 62, 108, 10)),
    a(rect(82, 72, 36, 6)),
    k(circ(90, 75, 1.6) + circ(98, 75, 1.6) + circ(106, 75, 1.6) + circ(114, 75, 1.6)),
    n(body(150, 62, 108, 10)),
  ],
  garland_young_bright_outfit_01: [
    GROUND,
    s(circ(90, 38, 8)),
    n('M66 32h48v4H66z'),
    a('M74 50q16-6 32 0l10 58H64z'),
    s(wreath(122, 62, 14)),
    n(body(160, 64, 108, 10)),
    gl('M150 40l6 4M146 30l4 6', 1),
  ],
  garland_work_smile_window_01: [
    GROUND,
    ...car(20),
    al('M37 70h18v13h-26z', 2.6),
    n(circ(48, 76, 5)),
    s(body(150, 60, 108, 11)),
    s(wreath(132, 40, 14)),
    f('M144 70l-10-14', 1.6),
    l('M146 52q4 3 8 0', 1.2),
  ],
  garland_work_holy_eve_01: [
    GROUND,
    ...table(20, 130, 84),
    a(wreath(40, 60, 18) + wreath(52, 60, 18) + wreath(64, 60, 18)),
    s('M90 84q20-14 40 0z'),
    s(body(110, 50, 84, 10)),
    s(circ(172, 30, 12)),
    k(circ(172, 30, 9)),
    l('M172 30V22M172 30v-8', 1.2),
  ],
  garland_work_carpool_rule_01: [
    GROUND,
    ...car(92),
    n(circ(114, 76, 4) + circ(126, 76, 4) + circ(138, 76, 4) + circ(148, 76, 4)),
    a(wreath(132, 70, 10)),
    s('M30 100V86l10-12h36l8 12h4v14z'),
    k(circ(44, 100, 6) + circ(76, 100, 6)),
    s(body(14, 76, 108, 6)),
    gl(wreath(22, 80, 8), 1),
  ],
  garland_mid_friday_regular_01: [
    GROUND,
    ...car(10),
    s(body(140, 60, 108, 11)),
    a(wreath(118, 52, 16) + 'M112 52h12v3h-12z'),
    f('M130 72l-10-6', 1.6),
    gl(rect(160, 14, 28, 26) + 'M160 22h28M166 30h6M176 30h6', 1),
  ],
  garland_mid_squashed_seat_01: [
    GROUND,
    s('M30 108V60q0-8 8-8h20q8 0 8 8v30h90v18z'),
    a('M70 88q20 4 40 0q10 4 20 0v4q-30 6-60 0z'),
    s('M112 88V62h28v26z'),
    l('M116 62q10-10 20 0', 1.4),
    n(kidBody(160, 66, 88)),
  ],
  garland_mid_old_classmate_01: [
    GROUND,
    ...car(10),
    n(circ(60, 76, 5)),
    a(body(150, 60, 108, 11)),
    s(wreath(126, 44, 14)),
    f('M140 72l-10-18M160 72l10-20', 1.8),
  ],
  garland_elder_temple_friend_01: [
    GROUND,
    gl('M20 50l40-26l40 26M30 50V108M90 50V108M140 30l20-14l20 14', 1),
    s(rect(60, 92, 80, 6)),
    s(circ(80, 70, 8) + 'M70 92q-2-14 10-14t10 14z'),
    n(circ(124, 70, 8) + 'M114 92q-2-14 10-14t10 14z'),
    al('M92 82l14-4M106 78q6 6 0 12', 1.6),
    s(wreath(70, 84, 10)),
  ],
  garland_elder_jasmine_bush_01: [
    GROUND,
    s('M14 108q-6-30 16-40q10-20 30-8q24-4 20 24q6 14 0 24z'),
    k(circ(30, 80, 2.4) + circ(44, 70, 2.4) + circ(56, 82, 2.4) + circ(66, 72, 2.4) + circ(40, 94, 2.4) + circ(62, 96, 2.4)),
    a('M104 108l-6-24h44l-6 24zM96 84q24-10 48 0'),
    s(body(166, 62, 108, 11)),
    f('M154 76l-12 8', 1.6),
  ],
  garland_after_teen_01: [
    GROUND,
    s(rect(20, 88, 160, 6)),
    f('M26 94V108M174 94V108', 2),
    n(kidBody(44, 66, 88) + kidBody(76, 64, 88) + kidBody(140, 64, 88)),
    a(kidBody(108, 66, 88)),
    ...talk(118, 14),
  ],
  garland_after_young_01: [
    GROUND,
    s(rect(50, 78, 100, 6)),
    f('M60 84V108M140 84V108', 2),
    n(body(40, 58, 108, 10) + body(160, 58, 108, 10) + body(76, 52, 78, 9)),
    a(body(124, 52, 78, 9)),
    ...talk(8, 10),
  ],
  garland_after_work_01: [
    GROUND,
    s(rect(16, 46, 22, 62)),
    k(rect(20, 50, 14, 20)),
    n(body(62, 60, 108, 10) + body(104, 58, 108, 10) + body(176, 60, 108, 10)),
    a(body(140, 58, 108, 10)),
    ...talk(72, 8),
  ],
};
