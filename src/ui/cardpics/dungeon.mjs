// ภาพการ์ดหมวด dungeon_* (ในเกต: โถงบอส · ทางแยก · เกตแตก) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const sitting = (x) => circ(x, 74, 7) + `M${x - 8} 108V92q0-10 8-10t8 10v8h16v8z`;
const crystal = (x, y) => `M${x} ${y}l6-14l6 14l-6 6z`;

export default {
  dungeon_hunt_mid_01: [
    GROUND,
    s('M132 108V44q0-26 28-26t28 26v64z'),
    k('M146 108V52q0-14 14-14t14 14v56z'),
    a(circ(154, 66, 3) + circ(167, 66, 3)),
    n(body(38, 64, 108, 9)),
    s(sitting(76)),
    f('M90 108l4-8l4 8l4-8l4 8', 2),
    gl('M106 104l14-6M110 98l10 8M14 106l10-4', 2),
  ],
  dungeon_hunt_boss_01: [
    GROUND,
    s('M66 108q-4-46 52-50q50-2 66 30q6 14-4 20z'),
    n('M92 66l8-16l10 10l10-16l10 14l12-10l4 16z'),
    k('M70 90q12-8 24 0q-12 8-24 0z'),
    gl('M96 84q10-6 20 0M124 80q10-6 20 0M110 96q10-6 20 0', 1.6),
    s(body(28, 76, 108, 7)),
    a(crystal(44, 100) + crystal(176, 96)),
  ],
  dungeon_pull_mid_01: [
    s('M8 8h184v100H8z'),
    k('M20 108V60q18-24 34 0v48zM76 108V50q22-28 42 0v58zM142 108V60q18-24 34 0v48z'),
    gl('M158 66l-14-8M158 72h-16M158 78l-14 8', 1.6),
    a(circ(162, 72, 6)),
    n(body(66, 62, 108, 8)),
    n(sitting(124)),
  ],
  dungeon_pull_out_01: [
    GROUND,
    n('M8 8h184v20q-90-12-150 14q-18 8-34 2z'),
    s('M156 108V52q0-24 18-24t18 24v56z'),
    k('M164 108V54q0-14 10-14t10 14v54z'),
    s('M62 108q0-26 30-24q30 0 34 24z'),
    k('M70 98q6 3 12 0'),
    gl('M96 76h8l-8 8h8M112 62h6l-6 6h6', 1.4),
    n(body(28, 70, 108, 8)),
    a('M134 108V92q0-8 9-8t9 8v16z'),
    l('M138 94h10', 1.2),
  ],
  dungeon_breach_01: [
    n('M10 108V50h30V30h26v78zM140 108V40h24v18h28v50z'),
    s(circ(102, 44, 30)),
    a('M102 18l-8 18l12 6l-10 16l6 12l2-14l12-8l-12-10z'),
    n('M82 100l4-24l8 8l8-14l6 16l10-8l-2 22z'),
    k(circ(94, 90, 2) + circ(108, 90, 2)),
    s(body(34, 82, 108, 7) + body(58, 86, 108, 6)),
    s(rect(122, 96, 52, 6)),
    f('M126 102v6M170 102v6', 2),
    GROUND,
  ],
};
