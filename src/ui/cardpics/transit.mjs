// ภาพการ์ดหมวด transit_* (เดินทางในเมืองตามยุค: กระบอกตั๋ว · รถไฟชั้นสาม · เรือคลอง · รถไฟฟ้า · วินมอเตอร์ไซค์) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const kidBody = (x, top, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 7);
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
const tube = (x, y, h = 20) => `${rect(x, y + 3, 8, h - 3)}M${x - 1} ${y}h10v3h-10z`;
const cabin = gl('M12 22H188M20 30h40v26h-40zM80 30h40v26h-40zM140 30h40v26h-40z', 1);
const bus = (x, y, w) => [
  s(`M${x} ${y}h${w - 10}q10 0 10 10V100H${x}z`),
  k(Array.from({ length: Math.floor((w - 16) / 22) }, (_, i) => rect(x + 6 + i * 22, y + 8, 16, 12)).join('')),
  n(circ(x + 16, 100, 8) + circ(x + w - 18, 100, 8)),
];
const car = (x) => [s(`M${x} 100V84l14-16h44l12 16h12v16z`), k(`M${x + 17} 70h18v13h-26zM${x + 39} 70h16l10 13h-26z`), n(circ(x + 20, 100, 8) + circ(x + 70, 100, 8))];
const water = gl('M12 100q8-4 16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0', 1.2);

export default {
  transit_ticket_tube_01: [
    cabin,
    GROUND,
    s(body(130, 58, 108, 11)),
    s(tube(144, 64)),
    n(kidBody(60, 84)),
    a(circ(76, 80, 4)),
    k(circ(76, 80, 1.6)),
    f('M68 82l6-2', 1.6),
  ],
  transit_school_van_01: [
    GROUND,
    s('M20 100V44h120l30 24v32z'),
    k(rect(30, 52, 20, 14) + rect(56, 52, 20, 14) + rect(82, 52, 20, 14) + 'M108 52h28l20 16h-48z'),
    n(circ(40, 60, 5) + circ(66, 60, 5) + circ(92, 60, 5) + circ(40, 100, 8) + circ(146, 100, 8)),
    a(rect(60, 70, 14, 10)),
    l('M67 70v10', 1),
  ],
  transit_third_class_01: [
    GROUND,
    gl('M12 22H188', 1),
    s(rect(70, 30, 60, 36)),
    k(rect(74, 34, 52, 28)),
    gl('M78 54q12-8 20-2t22-6', 1),
    al('M100 22v6M86 28h28', 2.4),
    s(rect(20, 70, 50, 38) + rect(130, 70, 50, 38)),
    n(kidBody(44, 64, 80)),
    s(circ(156, 58, 8) + torso(156, 66, 82, 10)),
  ],
  transit_canal_boat_01: [
    water,
    s('M10 80h60v28H10z'),
    f('M14 80V40M66 80V40M10 40h60', 2),
    s('M90 96h96l-8 10h-84z'),
    s('M100 96V74h70v22z'),
    k(rect(106, 78, 14, 10) + rect(128, 78, 14, 10) + rect(150, 78, 14, 10)),
    al('M72 82h16', 2.6),
    n(body(52, 56, 80, 9)),
  ],
  transit_van_moved_01: [
    GROUND,
    s('M10 20h180v12H10z'),
    f('M30 32V108M170 32V108', 4),
    s('M60 100V62h70l14 14v24z'),
    k(rect(66, 66, 20, 12) + rect(92, 66, 20, 12)),
    n(circ(76, 100, 7) + circ(130, 100, 7)),
    a(rect(146, 44, 22, 18)),
    l('M150 50h14M150 56h10', 1.2),
    s(body(186, 64, 108, 6)),
  ],
  transit_wrong_bus_01: [
    GROUND,
    ...bus(30, 40, 130),
    a(rect(138, 46, 20, 10)),
    s(body(20, 62, 108, 9)),
    gl('M100 30q-6-6 0-10M120 30q-6-6 0-10', 1),
  ],
  transit_platform_crush_01: [
    GROUND,
    s('M10 30h180v66H10z'),
    k(rect(70, 38, 60, 58)),
    n(body(84, 56, 96, 9) + body(116, 56, 96, 9) + body(100, 54, 96, 9)),
    a(rect(124, 38, 6, 58)),
    s(body(150, 62, 108, 10)),
  ],
  transit_rain_meter_01: [
    gl('M20 14l-4 8M60 12l-4 8M150 16l-4 8M180 12l-4 8', 1),
    GROUND,
    ...car(30),
    s('M64 62h20v6H64z'),
    a(rect(52, 72, 12, 8)),
    s(body(160, 62, 108, 10)),
    gl('M140 106q10-4 20 0t20 0', 1),
  ],
  transit_highway_home_01: [
    GROUND,
    gl('M12 70H188', 1),
    s('M14 66V56l6-8h20l6 8v10zM60 66V56l6-8h20l6 8v10zM150 66V56l6-8h20l6 8v10z'),
    ...car(56),
    a(rect(78, 72, 8, 10)),
    n(circ(106, 76, 4)),
  ],
  transit_first_car_01: [
    GROUND,
    ...car(10),
    ...table(120, 60, 82),
    a(rect(132, 66, 26, 16)),
    l('M136 70h18M136 74h14M136 78h18', 1),
    s(body(170, 54, 82, 9)),
    n(body(120, 54, 82, 9)),
  ],
  transit_last_conductor_01: [
    cabin,
    GROUND,
    s(body(80, 58, 108, 11)),
    s(tube(94, 64)),
    a('M130 60h20v30h-20z'),
    k(rect(134, 64, 12, 10)),
    f('M140 90V108', 2),
    n(body(170, 60, 108, 10)),
  ],
  transit_win_vest_01: [
    GROUND,
    n(circ(40, 100, 8) + circ(90, 100, 8)),
    s('M40 100l10-18h30l10 18M80 82l-4-10h-8'),
    s(circ(64, 50, 8)),
    a('M54 60h20l2 22H52z'),
    s(rect(120, 84, 66, 6)),
    f('M126 90V108M180 90V108', 2),
    n(body(140, 62, 84, 9) + body(166, 62, 84, 9)),
  ],
  transit_tuktuk_haggle_01: [
    GROUND,
    a('M30 100V62q0-14 16-16h50q8 0 8 10v44z'),
    k('M40 60h22v20H40zM70 60h26v20H70z'),
    n(circ(44, 100, 8) + circ(94, 100, 8)),
    s(body(130, 62, 108, 9)),
    n(body(152, 62, 108, 9) + body(172, 62, 108, 9) + body(190, 62, 108, 6)),
  ],
  transit_free_ride_01: [
    GROUND,
    s('M40 108V60h20v48zM100 108V60h20v48z'),
    s('M60 74h22v6H60z'),
    s(body(150, 62, 108, 11)),
    a(rect(124, 70, 16, 10)),
    n(kidBody(186, 72)),
  ],
  transit_pier_moved_01: [
    water,
    al('M14 96V60h40v36M10 60h48M20 64l28 24M48 64l-28 24', 1.8),
    s('M80 96h100l-8 10H88z'),
    s('M90 96V76h70v20z'),
    k(rect(96, 80, 14, 10) + rect(118, 80, 14, 10) + rect(140, 80, 14, 10)),
    s(body(170, 66, 96, 8)),
    gl('M186 84l8-4', 1),
  ],
};
