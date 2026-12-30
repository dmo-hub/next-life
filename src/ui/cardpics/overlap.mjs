// ภาพการ์ดหมวด overlap_* (โลกซ้อน: เกตเปิดกลางเมือง · ผีกับบรรพบุรุษข้ามม่าน) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น · สีเกตในข้อความ (ม่วง เขียว แดง ฟ้า) ไม่ลงสี ใช้จุดเด่นแดงเดียวทุกใบ
import { gl, s, a, al, k, l, f, n, circ, rect, stick, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const oval = (cx, cy, rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`;
const swirl = (cx, cy, r) => `M${cx - r} ${cy}q${r} ${-r} ${r * 1.4} 0q-${r * 0.6} ${r * 0.7}-${r * 1.1} 0`;
const house = (x, w, roof) => `M${x} 108V${roof + 24}l${w / 2}-24l${w / 2} 24V108z`;
const moon = gl('M178 26a10 10 0 1 1-8-14a8 8 0 0 0 8 14z', 1);
const cow = (x, foot) => `M${x} ${foot - 22}h26q5 0 5 5v7h-31zM${x + 26} ${foot - 26}h9v9h-9zM${x + 2} ${foot - 10}v10h4v-10zM${x + 24} ${foot - 10}v10h4v-10z`;

export default {
  overlap_dungeon_01: [
    GROUND,
    s('M10 96h180v12H10z'),
    gl('M10 30h180M30 30V96M170 30V96', 1),
    a(oval(100, 62, 20, 32)),
    k(oval(100, 62, 12, 22)),
    l(swirl(100, 62, 8), 1.4),
    s('M140 40l20 6l-4 14l-20-6z'),
    gl('M136 54l-12 4M140 62l-14 2', 1),
    n(stick(40, 96, 32) + stick(56, 96, 30)),
  ],
  overlap_dungeon_02: [
    GROUND,
    s('M20 108V60h50V108z'),
    f('M14 60h62', 3),
    a(oval(110, 104, 30, 8)),
    s('M96 98l6-14h18l4 14z'),
    gl('M90 96l-8-4M132 96l8-4', 1),
    f('M150 108V70M190 108V70M150 76h40', 1.4),
    n(stick(170, 108, 30)),
  ],
  overlap_dungeon_03: [
    GROUND,
    gl('M12 90h60M140 90h48', 1),
    a('M70 108v-14h8v14zM86 108v-20h8v20zM104 108v-22h8v22zM122 108v-18h8v18zM138 108v-12h8v12z'),
    gl(oval(108, 104, 44, 6), 1),
    n(cow(96, 100)),
    s(cow(150, 108)),
    s(body(30, 64, 108, 9)),
  ],
  overlap_dungeon_04: [
    GROUND,
    s('M10 18h180v8H10z'),
    gl('M40 108V26M90 108V26M140 108V26', 1),
    s('M14 100V86l10-12h22l8 12h4v14zM96 100V86l10-12h22l8 12h4v14z'),
    a('M150 108V44h32V108z'),
    k('M156 108V52h20V108z'),
    gl('M60 34l6 6M66 34l-6 6M110 34l6 6M116 34l-6 6', 1),
  ],
  overlap_medium_01: [
    GROUND,
    s(house(14, 54, 38)),
    moon,
    f('M84 108h100', 3),
    s(body(104, 72, 108, 10)),
    n(stick(164, 108, 30)),
    gl(swirl(104, 34, 12) + swirl(118, 26, 7), 1),
    a(oval(130, 58, 7, 4)),
  ],
  world_end_01: [
    GROUND,
    s(house(14, 56, 44)),
    a('M20 30q50-16 90-4t70-10'),
    gl('M96 42q6-6 12 0q6-6 12 0M124 58q6-6 12 0q6-6 12 0', 1),
    n(stick(150, 108, 30)),
  ],
  world_end_02: [
    GROUND,
    f('M30 108V84h140v24', 3),
    s(rect(64, 26, 72, 46)),
    k(rect(72, 33, 56, 32)),
    l('M80 44h40M80 52h30', 1.2),
    a(oval(150, 80, 6, 4)),
    s('M40 84V66h18v18'),
  ],
  world_end_03: [
    GROUND,
    s(house(12, 50, 40) + house(138, 50, 40)),
    moon,
    f('M74 108v-10M100 108v-10M126 108v-10', 3),
    a(oval(74, 92, 3, 5) + oval(100, 92, 3, 5) + oval(126, 92, 3, 5)),
    n(stick(88, 108, 30)),
    gl(stick(114, 108, 30), 1),
  ],
  world_end_04: [
    GROUND,
    s(house(14, 56, 44)),
    a(oval(40, 26, 10, 10)),
    a(oval(168, 30, 8, 8)),
    f('M108 108l6-14M122 108l4-18M136 108l6-12M150 108l4-16M164 108l6-12', 1.4),
    n(stick(90, 108, 30)),
  ],
  overlap_rumor_01: [
    GROUND,
    moon,
    s(house(10, 50, 40)),
    n(body(80, 66, 108, 9) + body(104, 66, 108, 9)),
    s(body(140, 62, 108, 10)),
    s('M110 20h70q8 0 8 8v24q0 8-8 8h-46l-8 8v-8h-16q-8 0-8-8v-24q0-8 8-8z'),
    k('M110 26h70v28h-70z'),
    gl('M112 48h66', 1),
    a(oval(146, 40, 6, 10)),
  ],
  overlap_hunter_recruit_01: [
    GROUND,
    f('M50 108V70M150 108V70', 3),
    s(rect(30, 14, 140, 58)),
    a(rect(38, 20, 60, 46)),
    k(circ(68, 36, 9)),
    l('M44 54h48M44 60h40', 1.2),
    l('M106 24h56M106 30h50M106 36h56M106 42h44M106 48h52M106 54h48M106 60h56', 1),
    s(body(100, 80, 108, 9)),
  ],
  overlap_ghost_01: [
    GROUND,
    moon,
    f('M60 108V50', 5),
    s('M30 52q30-40 60 0q10 14-14 14h-32q-24 0-14-14z'),
    a('M70 108V80q0-10 8-10t8 10V108l-4-4l-4 4l-4-4z' + circ(78, 62, 7)),
    k(circ(75, 61, 1.4) + circ(81, 61, 1.4)),
    n(body(150, 62, 108, 10)),
    gl(stick(120, 108, 34), 1),
  ],
  overlap_ancestor_01: [
    GROUND,
    gl('M178 26a10 10 0 1 1-8-14a8 8 0 0 0 8 14z', 1),
    s('M14 108V74h110v14H14zM14 74V56h10v18M124 74V64h10v44h-10'),
    s(circ(34, 66, 7)),
    s('M40 74h80v-6q-40-6-80 0z'),
    a(body(160, 52, 108, 11)),
    k(circ(157, 42, 1.4) + circ(163, 42, 1.4)),
  ],
};
