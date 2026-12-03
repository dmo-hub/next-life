// ภาพการ์ดหมวด service_* (งานราชการ: จัดซื้อ) — ใบ 210 ขั้น ㉞ · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = ซองที่แลกกับสเปก
import { gl, s, a, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top = 56, foot = 108, w = 9) => circ(x, top - 9, 8) + torso(x, top, foot, w);

export default {
  service_procure_01: [
    GROUND,
    gl(rect(70, 10, 60, 40) + 'M80 38V24h24v14zM112 20h10M112 28h10M112 36h6', 1.2),
    s(rect(44, 78, 112, 5)),
    f('M50 83v25M150 83v25', 2),
    s(body(26, 54)),
    n(body(174, 52)),
    s(rect(56, 50, 24, 28)),
    l('M61 58h14M61 64h14M61 70h8', 1),
    s(circ(100, 74, 4) + 'M96 60h8v10h-8z'),
    f('M164 68l-14 22-24 4', 2),
    a(rect(100, 88, 28, 16)),
    k('M100 88l14 8 14-8z'),
  ],
};
