// ภาพการ์ดหมวด homefront_* (บ้านที่มีคนไปทำงานเมืองนอก: จดหมาย · ของส่งกลับ · เงินในตระกูล · เด็กอยู่กับยาย) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const kidBody = (x, top, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 7);
const granny = (x) => circ(x, 54, 7) + torso(x, 62, 108, 8);
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
const house = (x) => [s(rect(x, 44, 60, 64)), s(`M${x - 4} 44l34-20l34 20z`), k(rect(x + 20, 72, 20, 36))];
const bubble = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w + 14}l-8 8v-8h-6z`;

export default {
  homefront_toys_01: [
    ...table(60, 80),
    a(rect(92, 64, 16, 20)),
    k(circ(96, 70, 1.5) + circ(104, 70, 1.5)),
    f('M108 74h6', 1.6),
    n(kidBody(40, 78) + kidBody(160, 78)),
    s(kidBody(130, 80)),
  ],
  homefront_bicycle_01: [
    GROUND,
    s('M120 44h66l-6-10h-54z'),
    f('M126 44V108M180 44V108', 2),
    a(rect(140, 60, 16, 20)),
    k(rect(144, 64, 8, 2)),
    n(circ(40, 96, 12) + circ(96, 96, 12)),
    f('M40 96l22-26h22l12 26M62 70l-6-8', 2),
    s(body(70, 48, 72, 9)),
  ],
  homefront_dropout_01: [
    ...house(120),
    GROUND,
    s(granny(104)),
    ...table(20, 60),
    a('M30 84V70h40v14z'),
    s(kidBody(54, 102, 108)),
  ],
  homefront_letter_read_01: [
    GROUND,
    s(granny(40)),
    s(body(90, 60, 108, 10)),
    a(rect(100, 64, 18, 20)),
    l('M103 70h12M103 75h12M103 80h8', 1),
    n(kidBody(160, 92)),
    s(rect(176, 100, 8, 8)),
  ],
  homefront_tailor_01: [
    GROUND,
    s('M12 36h86l-6-10H18z'),
    f('M18 36V108M92 36V108M30 44h50', 2),
    a('M48 44h14l6 30h-26z'),
    s(body(120, 60, 108, 9) + body(144, 60, 108, 9) + body(168, 60, 108, 9)),
  ],
  homefront_tractor_01: [
    gl('M12 100l40-6M12 106l40-6M60 100l40-6', 1),
    GROUND,
    a('M110 92V72h30l6-14h16v34z'),
    n(circ(120, 96, 12) + circ(160, 100, 8)),
    s(body(150, 46, 64, 8)),
    s(body(40, 60, 108, 10)),
  ],
  homefront_borrow_aunt_01: [
    ...house(130),
    GROUND,
    n(body(112, 58, 108, 10)),
    a(rect(90, 70, 14, 8)),
    s(body(30, 60, 108, 9) + body(54, 60, 108, 9) + body(78, 60, 108, 9)),
  ],
  homefront_meeting_01: [
    ...table(20, 160),
    s(body(40, 60, 84, 9)),
    n(body(80, 60, 84, 9)),
    s(body(120, 60, 84, 9)),
    s(body(160, 60, 84, 9)),
    a(rect(140, 76, 14, 8)),
  ],
  homefront_shops_01: [
    GROUND,
    s(rect(12, 40, 40, 68) + rect(56, 40, 40, 68) + rect(100, 40, 40, 68) + rect(144, 40, 40, 68)),
    k(rect(18, 50, 28, 58) + rect(62, 50, 28, 58) + rect(106, 50, 28, 58) + rect(150, 50, 28, 58)),
    s(body(96, 84, 108, 8)),
    a('M106 98h5v-10h-1v-3h-3v3h-1z'),
  ],
  homefront_merit_01: [
    ...table(20, 160),
    a(rect(70, 52, 50, 32)),
    l('M76 60h30M76 66h30M76 72h30M76 78h20', 1),
    s(body(150, 60, 84, 10)),
  ],
  homefront_rumor_01: [
    s('M20 64q0-30 34-34q36 2 36 30q-12 12-34 8q-22 6-36-4z'),
    s('M50 108V64h8v44z'),
    GROUND,
    s(circ(30, 86, 6) + circ(76, 86, 6) + 'M22 108V98q0-6 8-6t8 6v10zM68 108V98q0-6 8-6t8 6v10z'),
    n(circ(170, 50, 8) + torso(170, 59, 108, 9)),
    a(bubble(100, 40, 40, 20)),
  ],
  homefront_sandwich_01: [
    ...house(130),
    GROUND,
    s(body(96, 56, 108, 10)),
    a(rect(72, 74, 12, 12) + rect(108, 72, 14, 18)),
    s(granny(40)),
    n(kidBody(60, 84)),
  ],
  homefront_ten_kin_01: [
    ...table(30, 140),
    s(body(40, 64, 84, 8) + body(62, 64, 84, 8) + body(84, 64, 84, 8) + body(116, 64, 84, 8) + body(138, 64, 84, 8) + body(160, 64, 84, 8)),
    a(rect(94, 74, 16, 10)),
    s(rect(50, 78, 6, 6) + rect(150, 78, 6, 6)),
  ],
  homefront_chair_01: [
    ...house(120),
    GROUND,
    a('M60 84h26v-24h-4v18h-18v-18h-4zM60 84l-2 24M86 84v24'),
    s(granny(104)),
    s(body(30, 58, 108, 10)),
  ],
  homefront_baby_01: [
    GROUND,
    f('M14 76H110M14 90H110M20 70V108M44 70V108M68 70V108M92 70V108', 1.4),
    s(body(70, 54, 108, 10)),
    n('M52 70q8-6 14 0v8q-8 4-14 0z'),
    a('M84 84h6v12h-6zM86 96h2v4h-2z'),
    s(body(150, 58, 108, 10)),
  ],
};
