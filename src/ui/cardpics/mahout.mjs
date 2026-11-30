// ภาพการ์ดหมวด mahout_* (ควาญช้างในหมู่บ้าน: อาบน้ำช้าง · ต้นกล้วย · หญ้าเนเปียร์ · ยาสมุนไพร · ควาญเก่าสอนรุ่นหลาน) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const kidBody = (x, top, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 7);
const water = gl('M12 100q8-4 16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0', 1.2);
// ช้างหันซ้าย · x = ไหล่หน้า · ตัวกว้าง 70 หัวยื่นซ้าย 18 · up = งวงชูดมลม
const elephant = (x, up = false) => [
  s(`M${x} 96V66q0-14 16-14h40q14 0 14 14v30z`),
  f(`M${x + 8} 96v12M${x + 20} 96v12M${x + 50} 96v12M${x + 62} 96v12`, 4),
  s(circ(x - 4, 66, 14)),
  f(up ? `M${x - 14} 62q-10-10-4-24` : `M${x - 14} 72q-6 14 2 30`, 4),
  l(`M${x - 2} 58q8 8 0 18`, 1.2),
  k(circ(x - 10, 62, 1.6)),
];
const bubble = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w + 14}l-8 8v-8h-6z`;

export default {
  mahout_bath_watch_01: [
    water,
    ...elephant(90),
    a(circ(106, 52, 4) + circ(116, 49, 5) + circ(126, 52, 4)),
    s(body(176, 60, 100, 9)),
    s(body(22, 58, 108, 9)),
    n(kidBody(42, 82)),
  ],
  mahout_banana_break_01: [
    GROUND,
    f('M14 108V70M74 108V70M14 80h60', 1.6),
    a(rect(20, 96, 44, 6) + rect(24, 90, 36, 6)),
    n(kidBody(88, 84)),
    ...elephant(126, true),
  ],
  mahout_tamarind_ball_01: [
    gl('M150 108V70M166 108V70M182 108V70M144 78h50', 1),
    GROUND,
    s('M20 108V96h110v12z'),
    s(body(54, 74, 96, 10)),
    s('M66 92h40l-4 4h-32z'),
    n(circ(76, 89, 3) + circ(84, 89, 3) + circ(92, 89, 3)),
    n(kidBody(122, 78, 96)),
    a(circ(132, 76, 4)),
  ],
  mahout_picky_grass_01: [
    GROUND,
    ...elephant(90),
    s('M60 108q8-14 16 0z'),
    a('M24 108q4-10 8-4q4-8 8 0q4-8 8 4z'),
    n(body(176, 58, 108, 9)),
  ],
  mahout_selective_ear_01: [
    water,
    ...elephant(48),
    s(body(160, 56, 108, 10)),
    f('M150 70l-10-10', 1.6),
    a('M128 54q4-8 12-6l-2 4q-6 0-8 4zM132 58q4-8 12-6l-2 4q-6 0-8 4z'),
  ],
  mahout_chatty_visitor_01: [
    GROUND,
    ...elephant(48),
    s(body(140, 58, 108, 9)),
    f('M132 70l-8 0', 1.6),
    al('M124 70l-6 0', 2.6),
    s(body(176, 60, 108, 9)),
    gl('M164 50q-4-4 0-8M158 52q-6-6 0-12', 1),
  ],
  mahout_sleepy_name_01: [
    n('M30 16a8 8 0 1 0 6 14a6 6 0 1 1-6-14z'),
    GROUND,
    ...elephant(120),
    s(body(60, 60, 108, 10)),
    a(bubble(68, 26, 30, 16)),
  ],
  mahout_napier_night_01: [
    n('M180 16a8 8 0 1 0 6 14a6 6 0 1 1-6-14z'),
    GROUND,
    s('M14 108l6-50l4 50zM30 108l6-56l4 56zM46 108l6-48l4 48zM62 108l6-54l4 54z'),
    s(body(110, 60, 108, 10) + body(140, 60, 108, 10)),
    a('M168 104q10-12 22-6l-2 2q-10-4-18 6h-2z'),
    f('M168 104l-6 4', 2),
  ],
  mahout_early_supper_01: [
    gl(circ(30, 40, 10), 1.2),
    gl('M12 52H50', 1),
    GROUND,
    ...elephant(120),
    a('M66 108l-4-16h28l-4 16z'),
    l('M64 98h24', 1),
    n(body(36, 62, 108, 9)),
  ],
  mahout_good_side_01: [
    GROUND,
    s(body(32, 58, 108, 9)),
    ...elephant(80),
    s(body(150, 58, 108, 9)),
    n(circ(180, 49, 8)),
    a(torso(180, 58, 108, 8)),
  ],
  mahout_herb_tonic_01: [
    GROUND,
    a('M40 108l-6-26h40l-6 26z'),
    f('M54 82l10-30', 3),
    s(body(100, 62, 108, 10)),
    s('M140 108V90h40v18z'),
    s('M136 90h48v-4h-48z'),
    gl('M150 82q-4-6 0-12M162 82q-4-6 0-12M174 82q-4-6 0-12', 1),
  ],
  mahout_clean_water_01: [
    GROUND,
    a('M26 108q-10-20 4-40h24q14 20 4 40z'),
    s(rect(24, 64, 36, 4)),
    s(body(76, 58, 108, 10)),
    s('M86 80h14l-2 14h-10z'),
    ...elephant(122),
  ],
  mahout_quiet_season_01: [
    GROUND,
    f('M30 108V40M60 108V44', 3),
    s('M30 40q-20-6-18 10M30 40q20-10 24 6M60 44q-20-6-18 10M60 44q20-10 24 6'),
    a('M36 52h8v14h-8z'),
    s(body(96, 58, 108, 10)),
    ...elephant(126),
  ],
  mahout_forty_years_01: [
    GROUND,
    s('M12 50h70l-6-10H18z'),
    f('M18 50V108M76 50V108', 2),
    s(body(40, 78, 108, 9)),
    s(body(62, 78, 108, 9)),
    al('M50 66l50-2', 1.6),
    ...elephant(122),
  ],
  mahout_old_teacher_01: [
    GROUND,
    s(body(20, 62, 108, 9)),
    s(body(56, 62, 108, 9)),
    f('M64 76h12', 1.6),
    a('M74 74l18-10l2 3l-18 10z'),
    ...elephant(118),
    n('M86 108q6-8 14-4l-2 4z'),
  ],
  mahout_after_ya_01: [
    GROUND,
    s(kidBody(40, 74) + kidBody(70, 74) + kidBody(130, 74)),
    n(kidBody(100, 72)),
    a(bubble(82, 26, 40, 20)),
    k('M90 42v-6q0-6 8-6h10q6 0 6 6v6zM88 36q-4 4 0 8'),
  ],
  mahout_after_work_01: [
    GROUND,
    s(body(40, 60, 108, 9) + body(150, 60, 108, 9)),
    s(rect(60, 84, 80, 5)),
    f('M66 89V108M134 89V108', 2),
    n(body(100, 58, 84, 10)),
    s(rect(72, 76, 8, 8) + rect(120, 76, 8, 8)),
    a(bubble(110, 20, 40, 20)),
    k('M118 36v-6q0-6 8-6h10q6 0 6 6v6zM116 30q-4 4 0 8'),
  ],
  mahout_after_mid_01: [
    GROUND,
    n(circ(70, 54, 8) + 'M61 108V66q0-6 9-4t9 6V108z'),
    s(body(130, 54, 108, 10)),
    a(bubble(140, 20, 40, 20)),
    k('M148 36v-6q0-6 8-6h10q6 0 6 6v6zM146 30q-4 4 0 8'),
  ],
};
