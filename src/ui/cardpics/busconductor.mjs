// ภาพการ์ดหมวด busconductor_* (กระเป๋ารถเมล์: กระบอกตั๋ว · บันไดหลัง · เหรียญทอน) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น · การ์ด after_ สามวัยใช้วงคุยคนละที่ ไอคอนรถเมล์ในฟองคำพูดบอกว่าคุยเรื่องเดียวกัน
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const kidBody = (x, top, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 7);
// กระบอกตั๋ว · x ซ้าย · y ฝาบน
const tube = (x, y, h = 20) => `${rect(x, y + 3, 8, h - 3)}M${x - 1} ${y}h10v3h-10z`;
// รถเมล์มองข้าง หน้าไปขวา · x ซ้าย · y หลังคา · w ยาว · ล้อแตะพื้น
const bus = (x, y, w) => [
  s(`M${x} ${y}h${w - 10}q10 0 10 10V100H${x}z`),
  k(Array.from({ length: Math.floor((w - 16) / 22) }, (_, i) => rect(x + 6 + i * 22, y + 8, 16, 12)).join('')),
  n(circ(x + 16, 100, 8) + circ(x + w - 18, 100, 8)),
];
// ภายในรถ: กรอบหน้าต่างพื้นหลัง + ราวจับบนเพดาน
const cabin = gl('M12 22H188M20 30h40v26h-40zM80 30h40v26h-40zM140 30h40v26h-40z', 1);
const bench = (x, w, y = 84) => [s(rect(x, y, w, 8)), f(`M${x + 4} ${y + 8}V108M${x + w - 4} ${y + 8}V108M${x} ${y}V${y - 18}`, 2)];
const stop = (x) => [f(`M${x} 108V30`, 2), s(rect(x - 12, 18, 24, 16))];
// วงคุยหลังเหตุการณ์: สามคนรอบผู้เล่น + ฟองคำพูดมีรถเมล์จิ๋ว
const talk = (bx, by) => [
  s(`M${bx} ${by}h44q6 0 6 6v18q0 6-6 6h-30l-8 8v-8h-6q-6 0-6-6v-18q0-6 6-6z`),
  k(`M${bx + 8} ${by + 6}h30q4 0 4 4v10h-34z`),
  n(circ(bx + 14, by + 22, 2) + circ(bx + 34, by + 22, 2)),
];

export default {
  busconductor_why_bag_01: [
    cabin,
    GROUND,
    s(body(130, 60, 108, 11)),
    a(tube(144, 66)),
    f('M141 72l4 0', 2),
    n(kidBody(64, 84)),
    gl('M72 72q16-10 30-6', 1),
    ...bench(20, 40, 92),
  ],
  busconductor_coin_relay_01: [
    cabin,
    GROUND,
    n(body(30, 72, 108, 9) + body(62, 70, 108, 9) + body(94, 72, 108, 9) + body(158, 70, 108, 9)),
    s(body(126, 70, 108, 10)),
    f('M38 58l20-8l20 4l20-6l20 4', 1.6),
    a(rect(128, 46, 16, 9)),
    k(circ(136, 50, 2)),
  ],
  busconductor_back_step_01: [
    GROUND,
    s('M10 100V24h120V100z'),
    k(rect(18, 32, 26, 20) + rect(52, 32, 26, 20)),
    k('M90 30h32V96H90z'),
    n(body(102, 58, 90, 8) + body(116, 56, 90, 8)),
    n(circ(30, 100, 8)),
    a('M86 92h40v6h-40z'),
    s(body(150, 56, 92, 9)),
    f('M130 30V96M142 64l-12-20', 2),
  ],
  busconductor_fancy_tube_01: [
    GROUND,
    s('M20 108V24h60V108zM120 108V24h60V108z'),
    k(rect(36, 50, 28, 58) + rect(136, 50, 28, 58)),
    n(body(150, 70, 108, 10)),
    a(tube(164, 58, 26) + 'M168 68l1 3h3l-2 2l1 3l-3-2l-3 2l1-3l-2-2h3z'),
    k('M168 68l1 3h3l-2 2l1 3l-3-2l-3 2l1-3l-2-2h3z'),
    s(body(100, 70, 108, 10)),
    f('M110 82l10-6', 1.6),
  ],
  busconductor_real_sleep_01: [
    GROUND,
    gl('M12 22H188', 1),
    s(rect(20, 30, 70, 40)),
    k(rect(24, 34, 62, 32)),
    a('M58 50V36h24v10H58'),
    f('M58 50v4', 2),
    ...bench(20, 70, 86),
    n(circ(64, 62, 8) + torso(58, 72, 86, 10)),
    s(body(140, 56, 108, 11)),
    f('M128 68l-50-2', 1.6),
    gl('M50 48l4-3M44 44l4-3', 1),
  ],
  busconductor_stop_or_not_01: [
    GROUND,
    ...stop(40),
    ...bus(90, 40, 100),
    s(body(62, 60, 108, 10)),
    al('M70 68l14-14', 2.6),
    gl('M84 50l-2-8M88 56l6-4', 1),
  ],
  busconductor_payday_note_01: [
    cabin,
    GROUND,
    n(body(30, 72, 108, 9) + body(176, 72, 108, 9)),
    s(body(70, 64, 108, 10) + body(136, 60, 108, 11)),
    k(tube(150, 66)),
    l(tube(150, 66), 1),
    a(rect(84, 62, 30, 16)),
    k(circ(99, 70, 4)),
  ],
  busconductor_dark_shift_01: [
    GROUND,
    gl('M178 26a10 10 0 1 1-8-14a8 8 0 0 0 8 14z', 1),
    s('M30 108V40h100V108z'),
    k(rect(70, 70, 22, 38)),
    s(rect(106, 86, 36, 6)),
    f('M110 92V108M138 92V108M142 86V60', 2),
    n(circ(124, 60, 8) + torso(124, 70, 86, 11)),
    s(rect(150, 92, 32, 4)),
    f('M154 96V108M178 96V108', 2),
    a('M154 92q12 10 24 0zM158 92q8-9 16 0z'),
  ],
  busconductor_house_bus_01: [
    GROUND,
    ...bus(10, 36, 130),
    n(circ(26, 50, 5) + circ(70, 50, 5) + circ(114, 50, 5)),
    a('M120 98V64h14v34z'),
    ...stop(158),
    s(body(150, 70, 108, 8) + body(172, 72, 108, 8) + body(186, 70, 108, 6)),
  ],
  busconductor_last_seat_01: [
    cabin,
    GROUND,
    ...bench(30, 100, 84),
    n(body(52, 62, 84, 10)),
    a(rect(80, 76, 40, 8)),
    s(body(160, 56, 108, 11)),
    k(tube(174, 64)),
    l(tube(174, 64), 1),
  ],
  busconductor_plain_tube_01: [
    cabin,
    GROUND,
    gl(tube(30, 70, 26) + 'M32 78l4 4l-4 4M36 78l-4 4', 1),
    gl(tube(54, 70, 26) + 'M56 80h4v4h-4z', 1),
    gl(tube(78, 70, 26) + 'M80 84l3 3', 1),
    a(tube(122, 60, 30)),
    s(body(150, 56, 108, 11)),
    f('M139 68l-8 4', 2),
  ],
  busconductor_ticket_box_01: [
    GROUND,
    s(rect(30, 84, 140, 6)),
    f('M36 90V108M164 90V108', 2),
    s('M62 84V62h60V84z'),
    k('M66 66h52v14H66z'),
    a('M70 64l10-8l4 6zM86 60l12-6l2 6zM104 62l10-6l2 8z'),
    s(body(40, 60, 84, 10)),
    n(kidBody(160, 66, 84)),
  ],
  busconductor_dropped_tube_01: [
    cabin,
    GROUND,
    ...bench(20, 60, 86),
    ...bench(124, 60, 86),
    a('M86 106l22-10l3 6l-22 10z'),
    s(circ(60, 104, 3) + circ(132, 104, 3) + circ(150, 102, 3) + circ(40, 102, 3)),
    n(circ(100, 64, 8) + 'M92 76q8 4 16 0l6 18h-28z'),
  ],
  busconductor_thirty_sway_01: [
    cabin,
    GROUND,
    n('M38 108l6-44l12 0l-2 44zM62 108l8-44h12l-4 44z' + circ(50, 54, 7) + circ(78, 54, 7)),
    f('M50 64l2-38M78 64l4-38', 1.4),
    s(body(140, 56, 108, 11)),
    al('M131 92q9 4 18 0', 2.6),
    k(tube(154, 64)),
    l(tube(154, 64), 1),
  ],
  busconductor_sandpaper_01: [
    GROUND,
    ...bus(100, 34, 92),
    ...bench(20, 56, 88),
    s(body(48, 64, 88, 11)),
    s(tube(70, 66, 18)),
    a('M64 76l22-4l2 6l-22 4z'),
    gl('M90 70l4-2M90 78l4 0', 1),
  ],
  busconductor_after_teen_01: [
    GROUND,
    ...bench(20, 160, 88),
    n(kidBody(44, 66, 88) + kidBody(76, 64, 88) + kidBody(140, 64, 88)),
    a(kidBody(108, 66, 88)),
    ...talk(118, 14),
  ],
  busconductor_after_young_01: [
    GROUND,
    s(rect(50, 78, 100, 6)),
    f('M60 84V108M140 84V108', 2),
    n(body(40, 58, 108, 10) + body(160, 58, 108, 10) + body(76, 52, 78, 9)),
    a(body(124, 52, 78, 9)),
    ...talk(8, 10),
  ],
  busconductor_after_work_01: [
    GROUND,
    s(rect(16, 46, 22, 62)),
    k(rect(20, 50, 14, 20)),
    n(body(62, 60, 108, 10) + body(104, 58, 108, 10) + body(176, 60, 108, 10)),
    a(body(140, 58, 108, 10)),
    ...talk(72, 8),
  ],
};
