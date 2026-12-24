// ภาพการ์ดหมวด canecutter_* (ชุดตัดอ้อยหน้าหีบ: มัดอ้อย · ถุงมือ · คิวหน้าโรงงาน · เพิงพักริมไร่) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น · การ์ด after_ สามวัยใช้วงคุยหัวแปลงคนละแบบ ท่อนอ้อยในฟองคำพูดบอกว่าคุยเรื่องเดียวกัน
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const kidBody = (x, top, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 7);
// ดงอ้อยพื้นหลัง: ลำตั้ง + ใบโค้ง · x ซ้าย · n0 จำนวนลำ
const cane = (x, n0, top = 30) => gl(Array.from({ length: n0 }, (_, i) => { const cx = x + i * 10; return `M${cx} 108V${top}M${cx} ${top + 10}q-8-2-12 6M${cx} ${top + 20}q8-2 12 6`; }).join(''), 1);
// มัดอ้อยนอน · x ซ้าย · y บน · w ยาว
const bundle = (x, y, w = 40) => `${rect(x, y, w, 8)}M${x + w * 0.3} ${y - 1}v10M${x + w * 0.7} ${y - 1}v10`;
const tree = (x, r, trunk = 40) => [f(`M${x} 108V${108 - trunk}`, 4), s(circ(x, 108 - trunk - r * 0.6, r))];
const truck = (x, w) => [s(`M${x} 96V54h${w - 30}V96zM${x + w - 28} 96V66l8-12h14q6 0 6 6V96z`), k(`M${x + w - 18} 60h10v10h-14z`), n(circ(x + 16, 100, 8) + circ(x + w - 16, 100, 8))];
const talk = (bx, by) => [
  s(`M${bx} ${by}h44q6 0 6 6v18q0 6-6 6h-30l-8 8v-8h-6q-6 0-6-6v-18q0-6 6-6z`),
  k(`M${bx + 8} ${by + 14}l30-6l1 4l-30 6z`),
];

export default {
  canecutter_shade_kid_01: [
    GROUND,
    cane(130, 6),
    ...tree(60, 30, 44),
    s(circ(40, 80, 8) + 'M30 108q-2-18 10-18t10 18z'),
    n(kidBody(78, 86)),
    a('M88 78l12-16l3 2l-12 16z'),
  ],
  canecutter_tie_break_01: [
    GROUND,
    cane(120, 7),
    s(bundle(20, 96, 44) + bundle(24, 88, 40)),
    a('M70 98h44v8H70zM88 96v12h6V96z'),
    n(kidBody(100, 76, 96)),
    s(body(170, 62, 108, 9)),
  ],
  canecutter_long_sleeve_01: [
    GROUND,
    cane(14, 6),
    cane(136, 6),
    n(circ(100, 58, 8) + torso(100, 68, 108, 11)),
    s('M89 72l-12 16h6l10-12zM111 72l12 16h-6l-10-12z'),
    al('M80 84l4-4M84 86l4-4M116 84l4-4M120 86l4-4', 1.6),
  ],
  canecutter_rice_runner_01: [
    GROUND,
    cane(120, 7),
    n(circ(30, 100, 8) + circ(76, 100, 8)),
    f('M30 100l14-18h20l12 18M44 82l-4-8h-6M64 82l4-10', 2),
    a(rect(70, 64, 22, 12)),
    s(body(54, 56, 82, 9)),
  ],
  canecutter_bundle_tally_01: [
    GROUND,
    s(bundle(70, 98, 50) + bundle(74, 90, 44) + bundle(78, 82, 38)),
    n(body(40, 64, 108, 10) + body(160, 64, 108, 10)),
    f('M50 76l18 6M150 76l-18 6', 1.6),
    a(rect(96, 46, 18, 22)),
    l('M99 52h12M99 57h10M99 62h12', 1),
    s(circ(105, 30, 8)),
  ],
  canecutter_weigh_queue_01: [
    GROUND,
    gl('M160 108V40h28V108M170 40V14h8v26', 1.2),
    ...truck(70, 70),
    gl('M14 96V60h46V96M24 100a6 6 0 1 0 0.1 0M50 100a6 6 0 1 0 0.1 0', 1),
    s(body(30, 64, 108, 8)),
    a('M38 90q-2-10 6-10h4q8 0 6 10l-2 18H40z'),
  ],
  canecutter_glove_care_01: [
    GROUND,
    s(bundle(20, 98, 50) + bundle(26, 90, 44)),
    s('M120 40v40h40V40l-6 0v24h-4V30h-6v34h-4V28h-6v36h-4V32h-6v32h-4z'),
    a('M108 84q-14-14-2-22l10 10z'),
    gl('M110 74l4 4', 1),
  ],
  canecutter_rate_talk_01: [
    GROUND,
    cane(140, 5),
    n(body(40, 60, 108, 11)),
    a(rect(56, 58, 22, 16)),
    l('M60 64h14M60 69h10', 1),
    s(body(100, 60, 108, 11)),
    n(body(130, 66, 108, 8) + body(150, 66, 108, 8) + body(170, 66, 108, 8)),
  ],
  canecutter_rain_hut_01: [
    GROUND,
    gl('M20 14l-4 10M50 10l-4 10M150 12l-4 10M180 16l-4 10', 1),
    s('M30 50l70-24l70 24z'),
    f('M40 50V108M160 50V108', 3),
    a('M86 108V84q0-6 14-6t14 6V108z'),
    l('M92 84q8 4 16 0', 1),
    n(body(60, 72, 108, 8) + body(140, 72, 108, 8)),
  ],
  canecutter_load_back_01: [
    GROUND,
    ...truck(100, 90),
    s(bundle(110, 46, 50)),
    n(circ(70, 56, 8) + 'M62 66q8-6 16 0l14 14l-6 4l-10-8V108h-10z'),
    al('M58 72q-4 10 2 18', 2.6),
    s(bundle(78, 70, 30)),
  ],
  canecutter_crew_dishes_01: [
    GROUND,
    s(rect(20, 84, 160, 6)),
    f('M26 90V108M174 90V108', 2),
    a('M40 84q8 8 16 0zM58 84q8 8 16 0zM76 84q8 8 16 0zM40 78q8 8 16 0zM58 78q8 8 16 0zM76 78q8 8 16 0zM40 72q8 8 16 0zM58 72q8 8 16 0zM76 72q8 8 16 0z'),
    s('M110 84V66h30v18zM106 64h38v-4h-38z'),
    gl('M150 84V56h20v28', 1),
  ],
  canecutter_yard_cane_01: [
    GROUND,
    gl('M120 108V70M132 108V70M144 108V70M156 108V70M168 108V70M180 108V70M116 78h70M116 94h70', 1.2),
    n(kidBody(132, 76) + kidBody(152, 74) + kidBody(172, 78)),
    s(bundle(14, 98, 50) + bundle(18, 90, 44)),
    a('M74 104l18-4l1 3l-18 4zM78 96l16 2v3l-16-2zM96 104l14-6l1 3l-14 6z'),
    s(body(100, 62, 108, 10)),
  ],
  canecutter_move_camp_01: [
    GROUND,
    ...truck(40, 120),
    s('M48 54V40h20v14zM72 54V44h12v10z'),
    a('M90 54V40h40v14z'),
    k('M94 44h32v2H94zM94 50h32v2H94z'),
    n('M136 54q0-10 8-10l4-4l2 4q4 4 0 10z'),
    s(body(184, 64, 108, 7)),
  ],
  canecutter_thick_hands_01: [
    GROUND,
    s('M60 108V70q0-14 16-14h-4q-10-24 14-28q24 4 14 28h-4q16 0 16 14V108z'),
    s('M110 70l20-4l20 10l-4 6l-16-4l-20 2z'),
    a('M134 70l16 6l-4 8l-14-4z'),
    n(kidBody(176, 70)),
  ],
  canecutter_shade_clock_01: [
    GROUND,
    cane(130, 6),
    ...tree(56, 30, 44),
    s(circ(44, 78, 8) + 'M34 108q-2-20 10-20t10 20z'),
    a(circ(66, 92, 7)),
    k(circ(66, 92, 4.5)),
    l('M66 92v-3M66 92h3', 1),
    gl('M170 26a8 8 0 1 1 0.1 0', 1),
  ],
  canecutter_after_ya_01: [
    GROUND,
    cane(14, 4),
    n(body(70, 62, 108, 9) + body(100, 60, 108, 9) + body(170, 62, 108, 9)),
    a(body(136, 60, 108, 9)),
    ...talk(70, 8),
  ],
  canecutter_after_work_01: [
    GROUND,
    ...truck(110, 80),
    n(body(30, 62, 108, 9) + body(80, 62, 108, 9)),
    a(body(54, 60, 108, 9)),
    ...talk(6, 6),
  ],
  canecutter_after_mid_01: [
    GROUND,
    s('M30 44l60-20l60 20z'),
    f('M40 44V108M140 44V108', 3),
    s(rect(50, 86, 80, 6)),
    n(body(66, 70, 108, 9) + body(114, 70, 108, 9)),
    a(body(90, 68, 108, 9)),
    ...talk(140, 8),
  ],
};
