// ภาพการ์ดหมวด locksmith_* (ช่างทำกุญแจแผงหน้าตลาด: เครื่องกัดดอก · กระดานดอกเปล่า · กุญแจคล้อง · ตู้เซฟ · ประตูงับ) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const kidBody = (x, top, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 7);
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
const umbrella = (x) => [s(`M${x - 36} 40q36-28 72 0z`), f(`M${x} 40V84`, 1.6)];
// ดอกกุญแจหัวกลม (x, y) = กลางหัว · ยาวไปทางขวา 22
const key = (x, y) => `${circ(x, y, 4)}M${x + 4} ${y - 1.5}h14v3h-2v3h-2v-3h-3v3h-2v-3h-5z`;
const gate = f('M20 108V40M40 108V40M60 108V40M80 108V40M100 108V40M14 40h92M14 76h92', 2);
const stall = [...umbrella(60), s(body(60, 60, 108, 10)), ...table(30, 60)];
const handIn = f('M140 74h-14', 1.6);
const keySet = a(circ(104, 74, 3) + key(110, 76));

export default {
  locksmith_grinder_watch_01: [
    s('M80 30q0-20 30-22q32 2 32 22q-10 10-30 6q-22 6-32-6z'),
    f('M110 36V60', 2),
    GROUND,
    s(body(128, 56, 108, 10)),
    ...table(74, 70),
    s(rect(84, 68, 34, 16)),
    n(circ(101, 62, 6)),
    gl('M108 58l6-6M110 63l8-2', 1),
    n(kidBody(30, 84)),
    al('M44 106h16', 2.4),
  ],
  locksmith_blank_board_01: [
    GROUND,
    s(rect(40, 20, 90, 64)),
    k(key(50, 34) + key(78, 34) + key(106, 34) + key(50, 52) + key(78, 52) + key(106, 52) + key(50, 70) + key(78, 70) + key(106, 70)),
    f('M48 84V108M122 84V108', 2),
    s(kidBody(164, 84)),
    a(key(136, 78)),
  ],
  locksmith_brass_or_cheap_01: [
    GROUND,
    ...table(30, 90),
    s(rect(48, 70, 12, 12)),
    f('M50 70v-4a4 4 0 0 1 8 0v4', 1.6),
    a(rect(80, 64, 20, 20)),
    f('M83 64v-6a7 7 0 0 1 14 0v6', 2),
    s(body(150, 58, 108, 10)),
    f('M140 72l-30-4', 1.6),
  ],
  locksmith_spare_lost_01: [
    GROUND,
    ...umbrella(70),
    s(body(70, 60, 108, 10)),
    ...table(40, 60),
    s(body(150, 56, 108, 10)),
    f('M140 72h-12', 1.6),
    a(key(108, 72)),
  ],
  locksmith_two_am_01: [
    n('M30 16a8 8 0 1 0 6 14a6 6 0 1 1-6-14z'),
    f('M20 108V62', 1.2),
    n(circ(20, 60, 3)),
    GROUND,
    s(rect(60, 30, 80, 78)),
    n(rect(70, 50, 24, 58)),
    k(rect(104, 50, 28, 22)),
    a(key(110, 62)),
    s(body(164, 58, 108, 10)),
  ],
  locksmith_bent_key_01: [
    gl(circ(100, 26, 12), 1.2),
    GROUND,
    s(body(70, 60, 108, 10)),
    f('M78 70l14-24', 1.6),
    a(`${circ(94, 42, 4)}M97 40l12-6l1 3l-2 1l1 3l-2 1l-1-3l-7 4z`),
    s(body(150, 58, 108, 10)),
  ],
  locksmith_safe_dial_01: [
    GROUND,
    ...table(40, 90),
    s(rect(60, 50, 40, 34)),
    a(circ(80, 66, 7)),
    l('M80 66V61', 1.2),
    n(rect(92, 62, 4, 10)),
    s(body(156, 56, 108, 10)),
    f('M146 72l-14 4', 1.6),
  ],
  locksmith_rusty_gate_01: [
    GROUND,
    gate,
    a(rect(52, 74, 14, 12)),
    f('M55 74v-4a4 4 0 0 1 8 0v4', 1.6),
    s(body(140, 58, 108, 10)),
    s(rect(122, 72, 14, 12)),
    n('M176 90h12v18h-12z'),
    f('M188 94l8-8', 1.6),
  ],
  locksmith_old_big_key_01: [
    GROUND,
    s(rect(130, 40, 60, 68)),
    l('M130 56h60M130 72h60M130 88h60M160 40v68', 1),
    s(body(56, 56, 108, 10)),
    a(`${circ(76, 60, 6)}M82 58h36v4h-4v6h-4v-6h-4v6h-4v-6h-20z`),
  ],
  locksmith_whole_ring_01: [
    GROUND,
    s(rect(20, 30, 40, 78)),
    k(circ(40, 64, 2)),
    s(rect(70, 74, 40, 34)),
    k(circ(90, 86, 2)),
    f('M120 108V60M134 108V60M148 108V60M114 60h40', 1.6),
    s(body(174, 58, 108, 10)),
    al(circ(90, 44, 8), 2.4),
  ],
  locksmith_rain_door_01: [
    gl('M20 10l-6 12M40 14l-6 12M60 10l-6 12M80 14l-6 12M100 10l-6 12M150 10l-6 12M170 14l-6 12', 1),
    GROUND,
    s('M30 30h70l-4-8H34z'),
    s(rect(40, 30, 50, 78)),
    a(circ(78, 66, 3) + rect(77, 68, 2, 6)),
    gl(circ(100, 66, 4) + circ(108, 62, 3), 1),
    s(body(128, 58, 108, 10)),
  ],
  locksmith_neighbor_drawer_01: [
    GROUND,
    s(rect(30, 60, 80, 48)),
    a(rect(40, 50, 60, 14)),
    k(key(46, 57) + key(72, 57)),
    s(body(130, 58, 108, 10)),
    n(body(176, 58, 108, 9)),
    f('M160 108V70M172 108V70M184 108V70M154 78h36', 1.6),
  ],
  locksmith_same_stall_01: [
    GROUND,
    ...umbrella(60),
    s(torso(60, 60, 108, 10)),
    k(circ(60, 51, 8)),
    l(circ(60, 51, 8), 1.2),
    ...table(30, 60),
    a(key(42, 80)),
    s(body(140, 56, 108, 10)),
    n(body(168, 66, 108, 8)),
  ],
  locksmith_listen_teeth_01: [
    GROUND,
    ...umbrella(84),
    s(body(70, 72, 108, 9)),
    s(body(100, 72, 108, 9)),
    gl('M126 70q-4 6 0 12M120 68q-6 8 0 16', 1),
    a(rect(136, 70, 12, 12)),
    f('M139 70v-4a3 3 0 0 1 6 0v4', 1.4),
    s(body(162, 56, 108, 10)),
  ],
  locksmith_combo_stiff_01: [
    GROUND,
    gate,
    a(rect(50, 72, 18, 20)),
    l('M50 78h18M50 84h18', 1),
    f('M53 72v-6a6 6 0 0 1 12 0v6', 1.6),
    s(body(126, 58, 108, 10)),
    n(body(170, 60, 108, 9)),
    s(rect(176, 80, 12, 12)),
  ],
  locksmith_after_ya_01: [GROUND, ...stall, s(body(150, 62, 108, 9)), handIn, keySet],
  locksmith_after_work_01: [GROUND, ...stall, s(body(150, 56, 108, 10)), n(rect(160, 74, 10, 14)), handIn, keySet],
  locksmith_after_mid_01: [GROUND, ...stall, s(circ(150, 52, 8) + 'M141 108V64q0-6 9-4t9 6V108z'), handIn, keySet],
};
