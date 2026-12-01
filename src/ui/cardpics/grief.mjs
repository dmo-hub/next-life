// ภาพการ์ดหมวด grief_* (วันหลังงานศพ: พ่อแม่ · คู่ชีวิต · ลูก) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = ของที่คนจากไปทิ้งไว้
import { gl, s, a, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);

export default {
  grief_parent_01: [
    GROUND,
    s(rect(16, 14, 168, 94)),
    k(rect(130, 28, 38, 34)),
    gl('M149 28v34M130 45h38', 1.4),
    f('M76 26v8', 2),
    a('M62 44l14-10l14 10l10 18l-10 4l-4-8v30H66V58l-4 8l-10-4z'),
    n(body(136, 76, 108, 9)),
  ],
  grief_spouse_01: [
    GROUND,
    s(rect(14, 40, 8, 68)),
    s(rect(22, 80, 118, 16)),
    f('M136 96V108', 3),
    a('M26 80q-2-16 18-15t16 15z'),
    s('M64 80q-2-14 16-13t14 13z'),
    n(body(166, 66, 108, 9)),
    k(rect(110, 82, 30, 4)),
  ],
  grief_child_01: [
    GROUND,
    s(rect(14, 20, 172, 88)),
    n(rect(70, 80, 96, 18)),
    f('M78 98V108M158 98V108', 3),
    a(rect(88, 44, 34, 36)),
    k(rect(93, 49, 24, 26)),
    s(circ(105, 58, 6) + 'M96 75q9-18 18 0z'),
    n(body(40, 66, 108, 9)),
  ],
};
