// ภาพการ์ดหมวด divlove_* (รักครั้งใหม่หลังหย่า) — ใบ 210 ขั้น ㉞ · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = ของที่ชวนให้เริ่มใหม่
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top = 56, foot = 108, w = 9) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
const sheet = (x, y, w = 26, h = 32) => [s(rect(x, y, w, h)), l(`M${x + 4} ${y + 8}h${w - 8}M${x + 4} ${y + 14}h${w - 8}M${x + 4} ${y + 20}h${w - 14}`, 1)];
const bench = (x, w, y = 86) => [s(rect(x, y, w, 5)), f(`M${x + 6} ${y + 5}V108M${x + w - 6} ${y + 5}V108M${x} ${y - 22}h${w}M${x + 6} ${y}v-22M${x + w - 6} ${y}v-22`, 2)];
const office = () => gl('M30 40h140M30 40l16-26h108l16 26M92 24h16', 1.2);
const plant = (x, y) => `M${x} ${y}h14l-2 12h-10z`;

export default {
  divlove_work_01: [
    GROUND,
    gl(rect(14, 12, 44, 34) + 'M14 22h44M25 22v24M36 22v24M47 22v24M14 34h44', 1.2),
    ...table(44, 112, 82),
    s(body(30, 54)),
    n(body(170, 54)),
    f('M160 68l-24 6', 2),
    s(rect(58, 70, 30, 12)),
    l('M73 70v12', 1),
    a(rect(110, 70, 30, 12)),
    f('M116 64q-4-6 1-10M130 64q-4-6 1-10', 1.2),
  ],
  divlove_mid_01: [
    GROUND,
    office(),
    ...bench(44, 112),
    s(body(74, 58, 86)),
    n(body(126, 58, 86)),
    ...sheet(66, 66, 18, 22), ...sheet(116, 66, 18, 22),
    s(rect(166, 44, 26, 22)),
    f('M179 66v42', 2),
    a(rect(171, 49, 16, 12)),
  ],
  divlove_old_01: [
    GROUND,
    gl('M10 108V54l20-18 20 18M190 108V54l-20-18-20 18', 1.2),
    f('M100 108V66M112 108V66M88 108V72M124 108V72M84 82h44M84 96h44', 1.8),
    s(body(58, 56)),
    n(body(152, 54)),
    f('M144 68l-30-14M66 70l22-14', 2),
    s(plant(93, 52)),
    f('M100 52V34M100 44l-11-8M100 40l11-8', 1.6),
    a('M89 36q-7 8-2 16 5-6 2-16zM111 32q7 8 2 16-5-6-2-16z'),
  ],
  divlove_wedding_work_01: [
    GROUND,
    office(),
    ...table(60, 100, 80),
    s(body(176, 50)),
    n(body(40, 52)),
    s(body(18, 60)),
    s('M78 80l4-14q14-6 22 2 8-8 22-2l4 14z'),
    l('M104 68v12', 1.2),
    ...sheet(136, 52, 18, 28),
    a('M62 62h10v8h4v10H58V70h4z'),
  ],
  divlove_wedding_mid_01: [
    GROUND,
    office(),
    ...bench(34, 132),
    s(body(82, 58, 86)),
    n(body(118, 58, 86)),
    f('M90 70l6 6M110 70l-6 6', 2),
    a(rect(91, 70, 18, 14)),
    l('M95 77h10', 1.4),
    gl(circ(180, 62, 8) + 'M180 70v38', 1.2),
  ],
  divlove_wedding_old_01: [
    GROUND,
    office(),
    ...table(78, 60, 80),
    n(body(108, 50, 80)),
    ...sheet(96, 66, 24, 14).slice(0, 1),
    s(body(40, 58) + body(64, 56)),
    a('M146 86h22v22h-22zM168 94l20-12 3 5-23 17z'),
    f('M148 86q9-14 18 0', 1.8),
    f('M12 108q0-14 8-18M20 108q0-12-4-22M20 100l9-8', 1.6),
  ],
};
