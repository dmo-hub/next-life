// ภาพการ์ดหมวด remarry_* (รักครั้งใหม่หลังคู่เก่าจากไป) — ใบ 210 ขั้น ㉞ · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = ของที่อยู่ระหว่างคนเก่ากับคนใหม่
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top = 56, foot = 108, w = 9) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const small = (x, top = 80, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 7);
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
const bowl = (x, y) => `M${x} ${y}h22q-1 11-11 11t-11-11z`;
const photo = (x, y, w = 28, h = 32) => [s(rect(x, y, w, h)), k(rect(x + 4, y + 4, w - 8, h - 8)), n(circ(x + w / 2 - 4, y + 13, 3) + circ(x + w / 2 + 4, y + 13, 3) + `M${x + 6} ${y + h - 6}q3-12 8-6 5-6 8 6z`)];
const moon = (x, y) => `M${x} ${y}a11 11 0 1 0 12 15a9 9 0 0 1-12-15z`;
const temple = (x) => gl(`M${x} 108V56l26-36 26 36v52M${x + 26} 20V8M${x + 14} 108V76h24v32`, 1.2);
const ringBox = (x, y) => [s(rect(x, y, 30, 16)), s(`M${x} ${y}l4-14h22l4 14z`)];
const ring = (x, y) => circ(x, y, 6) + circ(x, y, 3);

export default {
  remarry_love_work_01: [
    GROUND,
    gl(moon(168, 12), 1.4),
    ...table(44, 112, 82),
    s(body(30, 54)),
    n(body(172, 54)),
    f('M162 68l-22 6', 2),
    ...photo(86, 50),
    s(bowl(52, 71) + bowl(126, 71)),
    al('M146 42q-12-8-9-15t9 1q6-8 9-1t-9 15z', 2.4),
  ],
  remarry_love_mid_01: [
    GROUND,
    gl('M20 16q80 18 160 0M44 23l5 10 6-9M96 30l5 10 6-10M146 23l5 10 6-9', 1.2),
    ...table(52, 96, 82),
    s(body(38, 56)),
    n(body(162, 56)),
    s('M68 64h12l-2 18h-8zM120 64h12l-2 18h-8z'),
    k(circ(100, 38, 14)),
    l('M100 38v-10M100 38l5-8', 1.6),
    al('M100 81q-11-7-8-13t8 1q5-7 8-1t-8 13z', 2),
  ],
  remarry_love_old_01: [
    GROUND,
    temple(136),
    s(body(48, 58)),
    n(body(106, 54)),
    f('M98 68l-20 2M54 70l10 2', 2),
    a('M64 70h20v10H64zM64 82h20v10H64zM64 94h20v9H64z'),
    f('M61 103V66q13-14 26 0v37', 1.6),
    f('M20 40v-16l10 4M30 24v14' + 'M118 28v-14l8 4', 1.4),
    n(circ(17, 40, 3) + circ(27, 38, 3) + circ(115, 28, 3)),
  ],
  remarry_wedding_work_01: [
    GROUND,
    s(rect(14, 62, 8, 46) + rect(22, 84, 62, 14)),
    f('M80 98v10', 2),
    k(rect(26, 74, 24, 10)),
    ...table(94, 46, 80),
    ...ringBox(102, 64),
    a(ring(117, 60)),
    n(body(170, 52)),
    s(body(60, 50, 84)),
    ...photo(100, 12, 30, 34),
  ],
  remarry_wedding_mid_01: [
    GROUND,
    gl('M10 36h180', 1.2),
    s([20, 38, 56, 74, 92, 110, 128, 146, 164].map((x) => circ(x + 8, 52, 5) + `M${x} 76q0-18 8-18t8 18z`).join('')),
    f('M12 76h180', 2),
    al('M16 64q12 10 18 0t18 0 18 0 18 0 18 0 18 0 18 0 18 0 18 0', 1.4),
    n(body(52, 90) + body(148, 90)),
    ...ringBox(85, 94),
    k(circ(100, 90, 3)),
  ],
  remarry_wedding_old_01: [
    GROUND,
    gl('M18 34h164l-22-24H40zM26 34v74M174 34v74', 1.2),
    s('M44 78h36q0 22-18 22T44 78z'),
    f('M40 78h44M52 108l4-9M72 108l-4-9M54 68q-5-7 1-12M68 68q-5-7 1-12', 1.6),
    n(body(32, 62) + small(94, 78)),
    s(body(128, 58) + body(156, 60)),
    ...table(100, 14, 90),
    a(rect(101, 78, 12, 12)),
    k(ring(107, 68)),
  ],
};
