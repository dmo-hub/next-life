// ภาพการ์ดหมวด grey_* (เงินก้อนที่อธิบายไม่ได้) — ใบ 210 ขั้น ㉛ · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = ทางที่เงินก้อนนั้นจะถูกจับได้หรือถูกฟอก
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top = 56, foot = 108, w = 9) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
const cup = (x, y) => [s(`M${x} ${y}h12l-2 12h-8z`), f(`M${x + 12} ${y + 2}q6 3-1 7`, 1.2)];
const cash = (x, y) => [s(rect(x, y, 30, 8)), s(rect(x + 2, y - 8, 30, 8)), l(`M${x + 12} ${y}v8M${x + 14} ${y - 8}v8`, 1)];

export default {
  grey_audit_01: [
    GROUND,
    ...table(24, 152),
    s(rect(36, 54, 40, 30)),
    l('M42 62h28M42 69h28M42 76h18', 1),
    s(rect(84, 60, 36, 24)),
    l('M90 68h24M90 75h16', 1),
    f(circ(138, 50, 18), 3),
    f('M151 63l17 19', 4),
    a(rect(130, 46, 16, 8)),
  ],
  grey_ex_partner_01: [
    GROUND,
    ...table(48, 76),
    s(body(30, 56, 108)),
    s(body(90, 50, 84)),
    ...cup(60, 72),
    ...cup(106, 72),
    al('M104 32h12M122 28h12M140 32h8', 2),
    n(body(168, 56, 108)),
    gl('M154 36q-8 8 0 16', 1.4),
  ],
  grey_land_01: [
    GROUND,
    gl('M12 70l50-8 62 6 64-10', 1.2),
    f('M30 108V84M70 108V84M110 108V84M30 90h80', 1.6),
    a('M70 84V44l30 8-30 9z'),
    n(body(146, 56, 108)),
    s(rect(160, 66, 24, 30)),
    l('M164 74h16M164 82h16', 1),
  ],
  grey_front_shop_01: [
    GROUND,
    s(rect(30, 50, 140, 58)),
    n('M22 50h156l-14-22H36z'),
    k(rect(42, 62, 70, 30)),
    f('M42 78h70', 1.4),
    k(rect(128, 66, 28, 42)),
    a('M56 62h10v26l-3-3-2 3-3-3-2 3z'),
    ...cash(76, 84),
  ],
  grey_temple_01: [
    GROUND,
    s(rect(22, 66, 82, 42)),
    n('M14 66h98L63 22z'),
    k(rect(52, 80, 22, 28)),
    f('M63 22V8M108 108V40M122 108V40M108 54h14M108 76h14', 1.4),
    a(rect(132, 52, 48, 30)),
    l('M138 61h36M138 68h36M138 75h22', 1.2),
    f('M156 82v26', 3),
  ],
};
