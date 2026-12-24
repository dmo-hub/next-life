// ภาพการ์ดหมวด dilemma_* (ทางเลือกที่ได้อย่างเสียอย่าง) — ใบ 210 ขั้น ㉝ · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่บีบให้ต้องเลือก
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top = 56, foot = 108, w = 9) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const sheet = (x, y, w = 26, h = 32) => [s(rect(x, y, w, h)), l(`M${x + 4} ${y + 8}h${w - 8}M${x + 4} ${y + 14}h${w - 8}M${x + 4} ${y + 20}h${w - 14}`, 1)];
const heart = (x, y) => `M${x} ${y + 14}q-16-10-11-18 6-7 11 2 5-9 11-2 5 8-11 18z`;

export default {
  dilemma_mother_or_tuition_01: [
    GROUND,
    s(rect(14, 90, 58, 8)),
    f('M18 98v10M68 98v10M14 90V70', 2),
    n(circ(27, 83, 7)),
    s('M36 90q8-12 22-8t14 8z'),
    a(heart(46, 48)),
    s(body(100, 60)),
    ...sheet(144, 34, 36, 28),
    s('M162 12l24 9-24 9-24-9z'),
    f('M184 22v14', 1.2),
    n(body(162, 82, 108, 8)),
    f('M90 72l-16-4M110 72l30-14', 2),
  ],
  dilemma_father_diagnosis_01: [
    GROUND,
    s(rect(96, 18, 52, 90)),
    k(rect(102, 24, 40, 84)),
    f('M142 24l22 10v74l-22 0', 1.4),
    n(body(120, 56)),
    ...sheet(112, 66, 20, 24),
    s(body(46, 62)),
    f('M34 74l-10 34', 2),
    al('M62 20q10-10 18-1t-6 15v6M74 47v2', 3),
  ],
  dilemma_team_cut_01: [
    GROUND,
    gl(rect(70, 14, 60, 30) + 'M78 24h44M78 34h30', 1.2),
    s(rect(46, 82, 108, 6)),
    f('M54 88v20M146 88v20', 2),
    n(body(26, 54) + body(174, 60)),
    s(body(100, 62, 82)),
    ...sheet(62, 60, 20, 22),
    a(rect(106, 74, 30, 5)),
    f('M106 74l-6-2', 1.6),
  ],
  dilemma_father_care_01: [
    GROUND,
    gl('M30 12a11 11 0 1 0 12 15a9 9 0 0 1-12-15z', 1.4),
    s(rect(124, 30, 52, 78)),
    k(rect(130, 36, 40, 72)),
    f('M130 36l-18 8v64h18', 1.4),
    s(body(76, 60)),
    f('M62 74l-10 34M70 76l-14 8', 2),
    a('M92 108q-1-6 8-6h6v6zM108 108q-1-6 8-6h6v6z'),
    n(body(152, 58)),
  ],
};
