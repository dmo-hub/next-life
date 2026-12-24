// ภาพการ์ดหมวด inmate_* (คนรอบตัวที่อยู่หรือเพิ่งออกจากเรือนจำ: งานฝีมือ · ฝึกอาชีพ · เยี่ยม · กลับบ้าน) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น · คนที่เคยต้องโทษวาดเป็นคนธรรมดาในฉาก ไม่ใส่ชุดนักโทษหรือลูกกรงตรงตัวคน
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const kidBody = (x, top, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 7);
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
const house = (x, w, roof) => `M${x} 108V${roof + 24}l${w / 2}-24l${w / 2} 24V108z`;
const paper = (x, y, w, h) => `M${x} ${y}h${w - 6}l6 6v${h - 6}h${-w}z`;
// กำแพงสูงพื้นหลัง + ลวดบนสัน · x ซ้าย · w ยาว
const wall = (x, w, top = 30) => gl(`M${x} 108V${top}h${w}V108M${x} ${top - 4}h${w}M${x + 10} ${top - 8}v8M${x + w - 10} ${top - 8}v8`, 1.2);
const crops = (x, n0) => gl(Array.from({ length: n0 }, (_, i) => `M${x + i * 14} 108q-4-8 0-12q4 4 0 12`).join(''), 1);

export default {
  inmate_toy_01: [
    GROUND,
    s('M20 40h110l-6-12H26z'),
    f('M26 40V108M124 40V108', 3),
    ...table(30, 90, 80),
    s('M76 80V66h12v14zM94 80V60h16v20z'),
    a('M40 80V68h26v12zM66 72h6'),
    n(circ(46, 82, 3) + circ(60, 82, 3)),
    s(body(150, 62, 108, 10)),
    n(kidBody(176, 74)),
  ],
  inmate_neighbor_teen_01: [
    GROUND,
    s(house(110, 70, 40)),
    k(rect(134, 82, 22, 26)),
    n(body(96, 70, 108, 10)),
    a(circ(60, 98, 10) + circ(30, 98, 10)),
    k(circ(60, 98, 7) + circ(30, 98, 7)),
    f('M30 98l12-14h12l6 14M42 84l-2-6', 1.6),
    gl(kidBody(170, 72) + kidBody(186, 74), 1),
  ],
  inmate_field_trip_01: [
    GROUND,
    wall(110, 80),
    crops(116, 5),
    n(kidBody(30, 74) + kidBody(46, 74) + kidBody(78, 74)),
    s(kidBody(62, 72)),
    al('M68 66l6-20', 2.4),
    s(body(140, 64, 108, 9)),
  ],
  inmate_coffee_wall_01: [
    GROUND,
    wall(10, 120),
    s(rect(50, 72, 60, 36)),
    f('M46 72h68', 3),
    s(body(80, 50, 72, 9)),
    a('M118 66h12l-2 16h-8z'),
    s(body(160, 62, 108, 10)),
    f('M148 74l-16-4', 1.6),
  ],
  inmate_halfway_01: [
    GROUND,
    gl('M10 60l30-20l30 20M16 60V108M64 60V108', 1),
    s(house(80, 70, 40)),
    k(rect(104, 82, 22, 26)),
    a(rect(160, 60, 24, 30)),
    l('M164 68h16M164 74h12M164 80h16', 1),
    n(body(40, 66, 108, 9)),
  ],
  inmate_hire_01: [
    GROUND,
    gl('M120 108V30h70V108M130 30v-8h50v8', 1),
    ...table(20, 110, 84),
    a(paper(60, 56, 30, 28)),
    l('M64 66h20M64 72h16M64 78h20', 1),
    s(body(40, 54, 84, 11)),
    n(body(160, 62, 108, 10)),
  ],
  inmate_factory_van_01: [
    GROUND,
    ...table(14, 70, 84),
    ...table(110, 76, 84),
    n(body(30, 60, 84, 8) + body(54, 60, 84, 8) + body(74, 60, 84, 8)),
    s(body(126, 60, 84, 8) + body(150, 60, 84, 8)),
    a('M166 108V90h14v-24h4v42z'),
  ],
  inmate_family_day_01: [
    GROUND,
    gl('M10 30h100V108M10 30V108', 1),
    n(body(60, 62, 108, 10)),
    s(kidBody(84, 74)),
    s('M110 108V70q0-10 10-12q10 2 10 12V108z' + circ(120, 48, 8)),
    a('M134 76h14l2 16h-18z'),
    s(body(176, 62, 108, 10)),
  ],
  inmate_massage_wait_01: [
    GROUND,
    gl(rect(20, 18, 50, 40) + 'M20 28h50M28 36h6M40 36h6M52 36h6M28 46h6M40 46h6M52 46h6', 1),
    n(body(110, 62, 108, 11)),
    al('M96 80q-8 4-10 12M124 80q8 4 10 12', 2.4),
    s(body(170, 64, 108, 10)),
  ],
  inmate_center_shift_01: [
    GROUND,
    s('M20 40h80l-6-12H26z'),
    f('M26 40V108M94 40V108', 3),
    a(rect(30, 80, 60, 10)),
    s('M36 80V70h14v10zM56 80V72h12v8zM72 80V68h14v12z'),
    n(body(130, 62, 108, 10)),
    s(body(170, 62, 108, 10)),
    gl(circ(140, 26, 10) + 'M140 26v-6M140 26h5', 1),
  ],
  inmate_visit_quota_01: [
    GROUND,
    wall(130, 60, 34),
    a('M146 108V60h28v48z'),
    k('M152 108V66h16v42z'),
    s('M10 100V76h60V62h30l10 14h10v24z'),
    n(circ(22, 70, 5) + circ(34, 68, 5) + circ(46, 70, 5) + circ(58, 68, 5) + circ(84, 68, 5)),
    n(circ(30, 100, 7) + circ(100, 100, 7)),
    s(body(126, 66, 108, 8)),
  ],
  inmate_screen_visit_01: [
    GROUND,
    ...table(30, 140, 86),
    s(rect(70, 30, 60, 46)),
    k(rect(74, 34, 52, 38)),
    l(circ(100, 48, 7) + 'M88 72q12-14 24 0', 1.2),
    a(circ(150, 48, 9)),
    k(circ(150, 48, 6)),
    s(body(50, 56, 86, 10)),
    n(body(176, 56, 86, 10)),
  ],
  inmate_digital_letter_01: [
    GROUND,
    s('M110 108V40h80V108z'),
    k(rect(120, 50, 60, 24)),
    s(rect(110, 74, 80, 8)),
    a(paper(60, 54, 22, 28) + paper(72, 50, 22, 28)),
    k('M76 60h14M76 66h12M76 72h14'),
    s(body(40, 62, 108, 10)),
  ],
  inmate_scam_flyer_01: [
    GROUND,
    s('M30 40l70-20l70 20z'),
    f('M50 40V108M150 40V108', 3),
    s(rect(60, 50, 80, 44)),
    k(rect(64, 54, 72, 36)),
    a('M84 58h32v22H84zM86 80v8M92 80v8M98 80v8M104 80v8'),
    k('M88 62h24M88 68h20M88 74h24'),
  ],
  inmate_elder_return_01: [
    GROUND,
    a('M110 108v-12h16v-12h16v-12h16v-12h16v-12h14V108z'),
    s(body(70, 62, 108, 10)),
    f('M84 76l6 32', 2),
    n(body(30, 64, 108, 9)),
  ],
};
