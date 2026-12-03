// ภาพการ์ดหมวด cd_* (ต่างโลก ศึกชิงบัลลังก์) — ใบ 210 ขั้น ㊱ · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = ของที่ทำให้ต้องตัดสินใจ
import { gl, s, a, f, n, circ, rect, GROUND } from './parts.mjs';

const body = (x, top = 56, foot = 108, w = 9) => circ(x, top - 9, 8) + `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
const helm = (x) => `M${x - 10} 46q0-16 10-16t10 16z`;

export default {
  cd_throne_war_levy: [
    GROUND,
    gl('M82 108l12-62M118 108l-12-62', 1.4),
    n(body(30, 54) + body(170, 54)),
    s(helm(30) + helm(170)),
    f('M10 108V16M190 108V16', 2),
    s('M10 16h24l-7 8 7 8H10z'),
    n('M190 16h-24l7 8-7 8h24z'),
    ...table(20, 46, 82),
    ...table(134, 46, 82),
    s(rect(30, 74, 22, 8) + rect(148, 74, 22, 8)),
    s(body(100, 72, 108, 8)),
    a('M86 32l2-18 7 9 5-12 5 12 7-9 2 18z'),
  ],
};
