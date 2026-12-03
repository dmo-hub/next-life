// ภาพการ์ดหมวด cr_* (ต่างโลก แคว้น) — ใบ 210 ขั้น ㊱ · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = ของที่ทำให้ต้องตัดสินใจ
import { gl, s, a, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const WIN = [[58, 40], [88, 40], [118, 40], [48, 66], [68, 66], [128, 66]];
const bricks = (x, y) => `M${x} ${y + 6}h18M${x} ${y + 12}h18M${x + 9} ${y}v6M${x + 5} ${y + 6}v6M${x + 12} ${y + 12}v6`;

export default {
  cr_helvard_window: [
    GROUND,
    gl('M6 108V54l16-14 16 14M162 54l16-14 16 14v54', 1.2),
    s('M42 108V34l58-26 58 26v74z'),
    k(rect(90, 80, 20, 28)),
    s(WIN.slice(0, 5).map(([x, y]) => rect(x, y, 18, 18)).join('')),
    l(WIN.slice(0, 5).map(([x, y]) => bricks(x, y)).join(''), 1.2),
    a(rect(128, 66, 18, 18)),
    k(rect(91, 18, 18, 14)),
    l('M100 18v14M91 25h18', 1.2),
    n(circ(176, 74, 7) + 'M167 108V90q0-9 9-9t9 9v18z'),
    f('M168 90l-14-8', 2),
  ],
};
