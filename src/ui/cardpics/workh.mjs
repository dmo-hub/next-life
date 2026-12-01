// ภาพการ์ดหมวด workh_* (สุขภาพวัยทำงาน · หมอกระดูกพื้นบ้าน) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const old = (x, top) => circ(x + 4, top - 9, 8) + `M${x - 8} 108V${top + 10}q4-12 14-10t8 12V108z`;
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];

export default {
  workh_office_syndrome_01: [
    GROUND,
    ...table(86, 96),
    s(rect(130, 42, 42, 30)),
    k(rect(135, 47, 32, 20)),
    f('M151 72v12', 3),
    s(body(54, 60, 94, 10)),
    s(rect(34, 94, 40, 5)),
    f('M40 99v9M68 99v9M34 94V60', 2),
    a('M64 56l16-14l-5 10l10-1l-17 15l4-10z'),
    f('M64 74l36 10', 2),
  ],
  workh_road_accident_01: [
    GROUND,
    s(rect(16, 80, 128, 10)),
    f('M22 90V108M138 90V108M16 80V58', 3),
    s(circ(34, 68, 9) + 'M44 80q4-14 24-12h24v12z'),
    a('M92 68l48-18l5 12l-45 18z'),
    f('M142 54V26h-20', 2),
    n(body(172, 60, 108, 9)),
  ],
  workh_burnout_01: [
    GROUND,
    n(body(36, 62, 108, 9) + body(164, 62, 108, 9)),
    s(circ(100, 48, 15) + 'M76 84V76q0-12 24-12t24 12v8z'),
    k(circ(94, 45, 2) + circ(106, 45, 2)),
    a('M94 49q-7 11 0 13q7-2 0-13z'),
    ...table(14, 172),
    s(rect(122, 76, 18, 8)),
  ],
  workh_drunk_drive_01: [
    n(rect(8, 8, 184, 100)),
    k(circ(170, 26, 8)),
    s('M84 98V82l18-20h48l20 20h14v16z'),
    k('M104 78l10-10h28l12 10z'),
    s(circ(106, 100, 8) + circ(162, 100, 8)),
    s(body(40, 58, 108, 9)),
    s('M46 62l18 8l-3 6l-17-7z'),
    a(circ(70, 74, 9) + 'M78 71h22v12h-5v-6h-5v8h-5v-8h-7z'),
    gl('M28 26q8-8 16 0t-8 6M52 22q6-8 12 0', 1.6),
  ],
  workh_fatty_liver_01: [
    GROUND,
    s(rect(84, 16, 96, 70)),
    n(rect(90, 22, 84, 58)),
    a('M102 40q28-16 62-2q-6 28-34 30q-20 0-28-28z'),
    k(circ(122, 46, 3) + circ(136, 52, 4) + circ(148, 42, 3) + circ(130, 38, 2)),
    f('M132 86v22', 3),
    s(body(40, 60, 108, 10)),
    f('M54 70l28-18', 2),
  ],
  workh_smoker_cough_01: [
    GROUND,
    s(body(60, 60, 108, 10)),
    s(rect(72, 52, 22, 5)),
    a(rect(94, 52, 7, 5)),
    gl('M103 48q10-6 4-16q-6-10 6-16M110 54q16 2 18-10q2-8 14-8', 1.6),
    n(body(172, 64, 108, 8)),
    f('M30 40l-12-4M30 50H16M32 60l-12 4', 1.6),
  ],
  workh_viral_offer_01: [
    GROUND,
    n(body(20, 60, 108, 9)),
    s(body(180, 60, 108, 9)),
    ...table(34, 132),
    s(rect(52, 70, 12, 14) + rect(136, 70, 12, 14)),
    a(rect(80, 64, 40, 20)),
    l('M100 80V68M94 74l6-6l6 6M85 78h6M109 78h6', 1.6),
  ],
  workh_bone_healer_call_01: [
    GROUND,
    s(old(36, 54)),
    n(body(164, 62, 92, 9)),
    s(rect(20, 92, 160, 6)),
    f('M28 98v10M172 98v10', 3),
    a(rect(70, 76, 60, 12)),
    l('M74 80h52M74 84h52', 1),
    k(circ(86, 82, 2) + circ(114, 82, 2)),
  ],
};
