// ภาพการ์ดลูกจบ ปวช. kidpath_voc_* (ใบ 493) — ชื่อแฟ้มไม่ตรงหมวด id เพราะ kidpath_primary/lower ยังไม่มีภาพ · ผืน 200×125 พื้น y=108
// จุดเด่นแดง = ใบแสดงผลการเรียนในมือลูก · สองใบเรื่องเดียวกันแต่ออกคนละช่วงวัยพ่อแม่
import { gl, s, a, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top = 58, foot = 108, w = 9) => circ(x, top - 9, 8) + torso(x, top, foot, w);
// โรงงานหลังคาฟันเลื่อย
const factory = (x, y) => `M${x} 108V${y + 16}l22-16v16l22-16v16l22-16V108z`;
const paper = (x, y) => [a(rect(x, y, 16, 22)), l(`M${x + 3} ${y + 6}h10M${x + 3} ${y + 11}h10M${x + 3} ${y + 16}h6`, 1)];

export default {
  kidpath_voc_01: [
    GROUND,
    gl(factory(116, 34) + 'M188 34V14h-8v30', 1.4),
    s(body(46, 58, 108, 11)),
    s(body(104, 62)),
    f('M95 74L84 82', 2),
    ...paper(70, 72),
  ],
  kidpath_voc_02: [
    GROUND,
    gl(factory(12, 30), 1.4),
    s(body(112, 62)),
    f('M103 74l-12 6', 2),
    ...paper(76, 70),
    s(body(166, 56, 108, 11)),
    f('M155 70l-16 10M166 40h12l-2-8h-20l-2 8z', 2),
  ],
};
