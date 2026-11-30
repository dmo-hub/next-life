// ภาพการ์ดหมวด hobby_* (งานอดิเรก: ปลากัด · แสตมป์ · พระเครื่อง · ไม้ด่าง · ตกปลา · ตั้งวงดนตรี) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
const jar = (x, y = 84, w = 16, h = 18) => `M${x} ${y}V${y - h + 4}q0-4 4-4h${w - 8}q4 0 4 4V${y}z`;
const fish = (x, y) => `M${x} ${y}q6-5 12 0q-6 5-12 0zM${x + 12} ${y}l5-4v8z`;
const water = gl('M12 100q8-4 16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0', 1.2);
const pot = (x) => `M${x - 14} 108l-4-20h36l-4 20z`;

export default {
  hobby_betta_leaf_01: [
    gl('M150 108V50M134 60q16-24 34-6q10 10-12 14q-18 4-22-8z', 1),
    ...table(20, 100),
    s(jar(34) + jar(62)),
    n(fish(36, 74) + fish(64, 74)),
    a('M92 76l10-8l10 8l-10 8z'),
  ],
  hobby_betta_bottles_01: [
    ...table(16, 168),
    s('M24 84V66h8v18zM38 84V62h8v22zM52 84V68h8v16zM66 84V62h8v22zM94 84V66h8v18zM108 84V62h8v22zM122 84V68h8v16z'),
    a('M80 84V62h8v22z'),
    n(body(164, 60, 84, 10)),
  ],
  hobby_betta_strain_01: [
    ...table(16, 110),
    s(rect(24, 62, 26, 22) + rect(90, 62, 26, 22)),
    n(fish(28, 72) + fish(94, 72)),
    a(rect(56, 62, 26, 22)),
    k(fish(60, 72)),
    s(body(150, 58, 108, 10)),
    n(body(180, 60, 108, 9)),
  ],
  hobby_betta_contest_01: [
    GROUND,
    s(rect(110, 24, 76, 54)),
    l('M116 34h30M152 34h28M116 44h30M152 44h28M116 54h30M152 54h28M116 64h30M152 64h28', 1),
    f('M118 78V108M178 78V108', 2),
    ...table(20, 60),
    a(jar(42)),
    s(body(90, 60, 108, 9)),
  ],
  hobby_stamp_tweezers_01: [
    ...table(20, 150),
    s(rect(40, 70, 40, 14)),
    k(rect(44, 72, 8, 8) + rect(56, 72, 8, 8) + rect(68, 72, 8, 8)),
    a('M100 80l18-16l2 2l-18 16zM104 80l18-12l1 2l-18 12z'),
    n(body(150, 60, 84, 10)),
  ],
  hobby_stamp_yellow_01: [
    ...table(20, 150),
    s(body(50, 60, 84, 10)),
    a(rect(84, 74, 10, 10)),
    s(rect(98, 74, 10, 10) + rect(112, 74, 10, 10)),
    gl(circ(89, 62, 8), 1.4),
    f('M84 68l-6 6', 2),
    n(body(170, 60, 108, 9)),
  ],
  hobby_stamp_show_01: [
    GROUND,
    s(rect(14, 50, 50, 34) + rect(70, 50, 50, 34)),
    k(rect(18, 54, 42, 26) + rect(74, 54, 42, 26)),
    f('M20 84V108M58 84V108M76 84V108M114 84V108', 1.6),
    s(body(160, 58, 108, 10)),
    a(rect(138, 72, 14, 12)),
    gl('M180 20q6-6 12 0', 1),
  ],
  hobby_amulet_lens_01: [
    s('M12 60q40-24 80 0z'),
    f('M52 60V84', 1.6),
    ...table(16, 80),
    n(body(52, 64, 84, 9)),
    a('M120 72q0-10 6-10t6 10v8h-12z'),
    gl(circ(126, 72, 12), 1.4),
    s(body(160, 58, 108, 10)),
  ],
  hobby_amulet_contest_01: [
    GROUND,
    s(rect(20, 30, 50, 54)),
    k(rect(26, 36, 38, 42)),
    n('M40 64q0-12 5-12t5 12v8h-10z'),
    f('M26 84V108M64 84V108', 2),
    ...table(90, 90),
    s(body(110, 60, 84, 8) + body(160, 60, 84, 8)),
    a('M131 78q0-8 4-8t4 8v6h-8z'),
  ],
  hobby_plant_leaf_01: [
    GROUND,
    s(pot(80)),
    f('M80 88V56', 2),
    s('M80 70q-24-6-26-22q20 0 26 22zM80 62q18-12 30-6q-10 14-30 6z'),
    a('M80 56q-6-20 6-30q8 16-6 30z'),
    s(body(150, 58, 108, 10)),
  ],
  hobby_plant_mail_01: [
    GROUND,
    s('M30 108V80h70v28zM30 80l-10-10h40zM100 80l10-10H70z'),
    f('M66 80V36', 1.6),
    s('M66 60q-10-2-12-10q10 0 12 10zM66 50q10-4 14 0q-6 6-14 0z'),
    a('M66 36q-4-8 2-12q4 8-2 12z'),
    s(rect(76, 92, 14, 8)),
    s(body(150, 58, 108, 10)),
  ],
  hobby_plant_cutting_01: [
    ...table(20, 100),
    s('M50 84l-4-14h28l-4 14z'),
    f('M60 70V58', 1.6),
    s('M60 60q-8-2-10-8q8 0 10 8z'),
    al('M42 70V50q0-12 18-12q18 0 18 12v20', 2),
    s(body(150, 58, 108, 10)),
  ],
  hobby_fish_release_01: [
    water,
    s('M12 80h60v28H12z'),
    s(body(30, 50, 80, 9) + body(54, 50, 80, 9)),
    f('M62 64l60-30M38 62l40-30', 1.2),
    gl('M122 34V96M78 32V60', 1),
    a(fish(110, 92)),
  ],
  hobby_fish_trip_01: [
    gl('M12 40h40v60H12z', 1),
    water,
    s('M90 98h70l-8 8h-54z'),
    s(body(124, 70, 98, 9)),
    a(rect(116, 72, 16, 16)),
    f('M132 74l30-30', 1.2),
  ],
  hobby_band_practice_01: [
    GROUND,
    s(rect(14, 30, 80, 78)),
    k(rect(30, 50, 34, 58)),
    a('M36 100h16l-2 6h-12z'),
    s(body(120, 58, 108, 10)),
    n('M106 82q-8-6 0-12l20-6l2 4l-18 8q4 4-4 6z'),
    s('M156 108V90h30v18zM152 90h38v-4h-38z'),
    n(body(170, 66, 86, 9)),
  ],
};
