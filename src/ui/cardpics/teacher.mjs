// ภาพการ์ดหมวด teacher_* (หาครู · อีกสำนัก · ขอขมา) — ตัวเข้ม = ผู้เล่น · จุดเด่นแดง = สิ่งที่ผูกตัวกับสำนัก
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top = 56, foot = 108, w = 9) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const small = (x, top = 82, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 6);
const gate = (x) => gl(`M${x} 108V30M${x + 52} 108V30M${x - 8} 30h68l-34-18z`, 1.6);
// ครูนั่งบนแคร่
const master = (x) => [s(rect(x - 24, 90, 48, 7)), f(`M${x - 18} 97v11M${x + 18} 97v11`, 2.4), s(body(x, 62, 90, 11))];

export default {
  // ยืนดูครูสอนอยู่ปากซอยถัดไป เงินค่าครูในมือ
  teacher_find_teen_01: [
    GROUND, gate(116), ...master(142),
    n(small(48, 72)),
    a(rect(58, 76, 16, 10)),
    k(circ(66, 81, 3)),
    gl('M12 108V60h16v48', 1.4),
  ],
  // ทำกี่รอบก็ได้เท่าเดิม
  teacher_find_young_01: [
    GROUND,
    n(body(64, 54)),
    al('M140 44a22 22 0 1 1-8-17', 3),
    al('M124 24l9 3-3 9', 3),
    f('M72 70l12-6', 2.4),
    s(body(166, 56)),
    f('M158 70l-22 4', 2.4),
    k(rect(124, 68, 16, 12)),
  ],
  // ปฏิทินเหลือเสาร์ช่องเดียว
  teacher_find_work_01: [
    GROUND,
    k(rect(64, 18, 100, 62)),
    s(rect(64, 18, 100, 12)),
    l('M84 30v50M104 30v50M124 30v50M144 30v50M64 47h100M64 63h100', 1.2),
    a(rect(144, 47, 20, 16)),
    n(body(34, 56)),
    f('M42 70l18-8', 2.4),
  ],
  // ถูกชวนปากซอย ครูยืนมองจากบ้าน
  teacher_rival_young_01: [
    GROUND, gate(14),
    s(body(40, 56)),
    n(small(104, 66)),
    s(body(152, 54, 108, 10)),
    a(rect(122, 68, 18, 12)),
    f('M144 68l-6 6', 2.4),
    gl('M94 36l-10-6M104 32v-12', 1.4),
  ],
  teacher_rival_work_01: [
    GROUND, gate(14),
    s(body(40, 56)),
    f('M48 70h20', 2.6),
    n(body(108, 56)),
    s(body(160, 52, 108, 11)),
    f('M148 68l-30 2', 2.4),
    a(rect(120, 58, 18, 14)),
    l('M123 63h12M123 68h8', 1.2),
    gl('M178 108V40', 1.6),
  ],
  // ยกขันครู ดอกไม้ธูปเทียน
  teacher_forgive_01: [
    GROUND, ...master(150),
    n(circ(68, 68, 8) + 'M50 108q0-30 18-30q12 2 18 20l6 10z'),
    f('M76 86l22-8', 3),
    s('M92 76h34q0 14-17 14t-17-14z'),
    a(circ(100, 70, 5) + circ(118, 70, 5)),
    f('M108 76V50M112 76V52', 1.4),
    gl('M108 46q-5-6 0-12', 1.2),
  ],
};
