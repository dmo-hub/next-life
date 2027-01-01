// ภาพการ์ดหมวด cohort_* (เพื่อนรุ่นเดียวกัน 4 ช่วง) — ตัวเข้ม = ผู้เล่น · จุดเด่นแดง = ของที่ผูกสองคนในตอนนั้น
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top = 56, foot = 108, w = 9) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const small = (x, top = 82, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 6);

export default {
  // ลูกแก้วเม็ดเดียวกลางวง
  cohort_child: [
    GROUND,
    al('M58 100q42-18 84 0q-42 14-84 0z', 2),
    n(small(44)),
    s(small(156)),
    f('M50 90l20 8M150 90l-20 8', 2.4),
    s(circ(100, 98, 6)),
    l('M97 97q1-3 4-3', 1.4),
    gl('M14 24h10M19 19v10M170 30a9 9 0 1 0 18 0a9 9 0 1 0-18 0', 1.2),
  ],
  // แถวหน้าช่องทำบัตร ป้านั่งบนม้านั่ง
  cohort_young: [
    GROUND,
    s(rect(150, 30, 38, 78)),
    k(rect(156, 40, 26, 22)),
    s(body(124, 56)),
    n(body(94, 56)),
    a(rect(100, 70, 14, 18)),
    s(circ(40, 66, 8) + 'M30 92q-2-18 10-18t12 18z'),
    f('M18 92h46M22 92v16M60 92v16', 2.4),
  ],
  // คืนร่มหน้าประตูบ้าน
  cohort_mid: [
    GROUND,
    gl(rect(16, 14, 66, 94) + circ(72, 62, 2.5), 1.4),
    n(body(48, 54, 108, 10)),
    s(body(146, 54, 108, 10)),
    a('M104 40l12 34h-24z'),
    f('M104 34v6M104 74v12q0 5-6 4M138 70l-30 6M56 70l34 6', 2.4),
  ],
  // รายชื่อที่ขีดฆ่า ชื่อสองคนอยู่ติดกัน
  cohort_old: [
    GROUND,
    k(rect(66, 14, 68, 90)),
    l('M76 26h48M76 36h40M76 46h46M76 76h44M76 86h38M76 96h46', 1.4),
    f('M72 30l56-9M72 50l54-9M72 90l48-9', 2.6),
    al(rect(72, 54, 56, 16), 2.4),
    l('M78 59h30M78 65h36', 1.4),
    n(body(32, 56)),
    s(body(170, 56)),
    f('M162 70l-24-4', 2.6),
  ],
};
