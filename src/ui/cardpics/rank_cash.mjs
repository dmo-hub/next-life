// ภาพการ์ดหมวด rank_cash_* (เงินก้อนของขั้นอาชีพ) — จุดเด่นแดง = สิ่งที่จะเปลี่ยนมือ
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top = 56, foot = 108, w = 9) => circ(x, top - 9, 8) + torso(x, top, foot, w);

export default {
  // แนวถนนตัดผ่านแปลง เจ้าหน้าที่ถือแฟ้ม
  rank_cash_farmer: [
    GROUND,
    gl('M14 92h90M14 100h90M24 84h70', 1.2),
    gl('M18 92l4-12l4 12M40 92l4-12l4 12M62 92l4-12l4 12', 1.4),
    al('M112 108l30-84M140 108l34-84', 2.4),
    f('M106 108V72M100 72h12v8h-12', 2),
    n(body(48, 46, 92, 10)),
    k('M36 31h24l-4-9H40z'),
    s(body(92, 52, 108, 10)),
    k(rect(64, 60, 18, 24)),
    l('M68 68h10M68 74h8', 1.4),
  ],
  // คนใส่สูทมายืนหน้าร้าน เสนอเซ้ง
  rank_cash_service: [
    GROUND,
    s(rect(16, 42, 92, 66)),
    a('M10 42l10-20h84l10 20z'),
    k(rect(26, 56, 72, 30)),
    f('M26 86h72', 2.4),
    n(body(62, 68, 86, 9)),
    s(body(150, 52, 108, 11)),
    k('M146 52l4 6l4-6z'),
    f('M150 58v18', 2),
    k(rect(112, 68, 24, 16)),
    l('M116 74h16M116 79h10', 1.4),
    f('M140 66l-6 6', 2.4),
  ],
};
