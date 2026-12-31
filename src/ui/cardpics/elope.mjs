// ภาพการ์ดหมวด elope_* (หลังหนีตามกัน) — จุดเด่นแดง = มะม่วง ของชิ้นแรกที่บ้านส่งข่าวมา
import { gl, s, a, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top = 56, foot = 108, w = 9) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const mango = (x, y) => `M${x} ${y}q-12 4-10 16q4 10 16 4q10-8 4-18q-4-6-10-2z`;

export default {
  // จดหมายบรรทัดเดียว มะม่วงหน้าบ้านสุก
  elope_own_01: [
    GROUND,
    k(rect(28, 36, 100, 64)),
    l('M28 36l50 30l50-30', 1.6),
    l('M42 82h70', 2),
    s('M152 108V64M134 52q-6-18 14-20q8-16 26-6q18 4 12 22q6 16-14 18h-26q-14-2-12-14z'),
    a(mango(150, 46) + mango(170, 54)),
  ],
  // ญาติฝั่งนั้นหิ้วถุงมะม่วงมายืนรอหน้าประตู
  elope_inlaw_01: [
    GROUND,
    gl(rect(18, 14, 60, 94) + circ(68, 62, 2.5), 1.4),
    n(body(46, 54, 108, 10)),
    s(body(146, 54, 108, 10)),
    f('M136 68l-22 6', 2.4),
    k('M96 74h30l6 30H90z'),
    f('M102 74q0-12 9-12t9 12', 1.6),
    a(mango(104, 78) + mango(120, 84)),
    gl('M168 30h18M172 40h14', 1.4),
  ],
};
