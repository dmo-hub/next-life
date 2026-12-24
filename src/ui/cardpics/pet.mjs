// ภาพการ์ดหมวด pet_* (สัตว์เลี้ยง: หมาจรตามกลับบ้าน · ลูกแมว · หมาจรที่ทำงาน · ป่วย · หาย · ย้ายห้อง · จากไป) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const kidBody = (x, top, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 7);
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
// หมาหันขวา (x = สะโพก, y = เท้า) · ยาว 38
const dog = (x, y = 108) => `${rect(x, y - 20, 28, 10)}${circ(x + 32, y - 24, 6)}M${x + 2} ${y - 10}h4v10h-4zM${x + 22} ${y - 10}h4v10h-4zM${x} ${y - 18}l-6-6l2-2l6 6z`;
// แมวนั่ง (x = ตัว, y = ก้น)
const cat = (x, y = 108) => `${circ(x, y - 8, 8)}${circ(x + 8, y - 20, 5)}M${x + 4} ${y - 24}l1-6l4 4zM${x + 10} ${y - 24}l3-5l2 5z`;
const phone = (x, y, w = 40, h = 64) => [n(rect(x, y, w, h)), k(rect(x + 4, y + 6, w - 8, h - 14))];
const door = (x) => [s(rect(x, 30, 44, 78)), k(rect(x + 8, 40, 28, 68))];
const rattan = (x) => f(`M${x} 108V82h30v26M${x} 82V58M${x + 30} 82V64M${x} 70h30`, 2);
const petBed = (x) => `M${x} 108v-8q0-6 6-6h28q6 0 6 6v8z`;

export default {
  pet_stray_kid_01: [
    GROUND,
    ...door(130),
    s(body(150, 60, 108, 10)),
    f('M142 72h16', 2),
    n(kidBody(100, 82)),
    a(dog(46)),
  ],
  pet_kitten_gift_01: [
    ...phone(60, 18, 80, 90),
    s(cat(84, 88) + cat(116, 88)),
    a(cat(100, 96)),
    s(rect(68, 28, 50, 6)),
  ],
  pet_stray_work_01: [
    gl('M20 10l-6 12M50 14l-6 12M80 10l-6 12M150 10l-6 12M180 14l-6 12', 1),
    s('M60 50h90l-6-10H66z'),
    f('M66 50V108M144 50V108', 2),
    GROUND,
    a(dog(86)),
    n(rect(90, 106, 6, 2)),
    s(body(176, 58, 108, 10)),
  ],
  pet_breed_buy_01: [
    ...phone(30, 18, 70, 90),
    s(dog(44, 80)),
    a(rect(120, 50, 40, 50)),
    l('M126 60h28M126 68h28M126 76h20', 1),
    n(circ(150, 90, 5)),
  ],
  pet_kid_asks_01: [
    ...table(20, 160),
    a(rect(70, 66, 30, 18)),
    l('M74 72h20M74 78h16', 1),
    n(kidBody(130, 66, 84)),
    s(body(40, 60, 84, 10)),
  ],
  pet_old_cat_01: [
    GROUND,
    rattan(70),
    s(circ(85, 50, 8) + 'M76 82V64q0-6 9-6t9 6v18z'),
    a(cat(100, 82)),
    s(rect(20, 70, 30, 38)),
  ],
  pet_sick_work_01: [
    GROUND,
    s(rect(30, 80, 100, 6)),
    f('M36 86V108M124 86V108', 2),
    a(dog(60, 80)),
    n(body(150, 58, 108, 10)),
    s(body(30, 62, 108, 9)),
  ],
  pet_sick_old_01: [
    GROUND,
    s(dog(30)),
    gl('M36 108l-4-10', 1),
    s(circ(110, 54, 7) + torso(110, 62, 108, 8)),
    a('M136 74h10v14h-10zM138 70h6v4h-6z'),
  ],
  pet_lost_01: [
    gl('M30 10l-8 16h8l-6 14', 1.4),
    gl('M60 14l-6 12M90 10l-6 12M150 14l-6 12M180 10l-6 12', 1),
    GROUND,
    a('M30 108V84l20-14l20 14v24h-12v-14h-16v14z'),
    gl('M110 108l30-40h30l-10 40', 1),
  ],
  pet_move_01: [
    GROUND,
    s(rect(30, 24, 80, 84)),
    k(rect(40, 34, 20, 16) + rect(80, 34, 20, 16) + rect(40, 60, 20, 16) + rect(80, 60, 20, 16) + rect(60, 84, 20, 24)),
    a(rect(116, 50, 30, 20)),
    f('M131 70V108', 1.6),
    s(body(184, 58, 108, 10)),
    s(dog(138, 108)),
  ],
  pet_farewell_01: [
    GROUND,
    ...door(130),
    s(petBed(60)),
    a('M30 108l4-8h22l4 8z'),
  ],
  pet_farewell_old_01: [
    GROUND,
    rattan(70),
    a(rect(70, 76, 30, 6)),
    gl('M78 74l2-3M86 74l2-3M94 74l1-3', 1),
    s(rect(140, 36, 40, 72)),
  ],
  pet_farewell_kid_01: [
    GROUND,
    ...door(30),
    n(kidBody(110, 82)),
    a(rect(122, 80, 10, 12)),
    s(petBed(140)),
  ],
  pet_farewell_teen_01: [
    ...table(20, 140),
    a(rect(60, 72, 40, 12)),
    l('M64 76h30M64 80h20', 1),
    s(rect(110, 72, 16, 12)),
    s(body(150, 62, 84, 9)),
  ],
  pet_farewell_young_01: [
    ...table(20, 160),
    a(rect(70, 64, 30, 20)),
    l('M70 72h30', 1),
    s(rect(110, 74, 16, 10)),
    gl('M150 40h30v40h-30z', 1),
  ],
  pet_farewell_mid_01: [
    GROUND,
    ...door(140),
    a(petBed(96)),
    s(body(60, 58, 108, 10)),
  ],
  pet_farewell_mid_02: [
    GROUND,
    ...door(40),
    s(body(110, 58, 108, 10)),
    f('M100 72l-14 2', 1.6),
    a(circ(84, 74, 2.5) + rect(76, 73, 6, 2)),
    s(petBed(150)),
  ],
};
