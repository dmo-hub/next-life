// ภาพการ์ดหมวด bridal_* (งานแต่งในฐานะคนรอบตัว: เด็กกั้นประตู · คนยกขันหมาก · พิธีกร · เถ้าแก่ · ผู้หลั่งน้ำสังข์) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const kidBody = (x, top, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 7);
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
// พานทรงสูง: ถาด + ก้าน + ฐาน · x กลาง · y ขอบถาด
const tray = (x, y, w = 12) => `M${x - w} ${y}h${2 * w}l-${w - 4} 6h-${w + w - 8}zM${x - 2} ${y + 6}h4v6h-4zM${x - 7} ${y + 12}h14v3h-14z`;
// ซองใส่เงิน: ตัวซอง (ทรง) + ฝาพับ (ช่องเจาะ)
const envelope = (x, y, w = 20, h = 13) => [rect(x, y, w, h), `M${x} ${y}l${w / 2} ${h / 2}l${w / 2}-${h / 2}`];
// ประตูซุ้มโค้ง · x ซ้าย · w กว้าง · top ยอดโค้ง
const arch = (x, w, top = 40) => `M${x} 108V${top + w / 2}q0-${w / 2} ${w / 2}-${w / 2}t${w / 2} ${w / 2}V108h-5V${top + w / 2}q0-${w / 2 - 5} ${-(w / 2 - 5)}-${w / 2 - 5}t${-(w / 2 - 5)} ${w / 2 - 5}V108z`;
// กลองยาวสะพายบ่า
const drum = (x, y) => `M${x} ${y}h22l4 6l-4 6h-22z`;

export default {
  bridal_gate_kid_01: [
    GROUND,
    s(kidBody(30, 84) + kidBody(90, 84)),
    a('M36 92q24 12 48 0', 2),
    n(kidBody(60, 88)),
    s(body(140, 62, 108, 11)),
    f('M128 78l-10 8', 1.6),
    s(rect(108, 82, 12, 8)),
    n(body(176, 64, 108, 10)),
  ],
  bridal_kitchen_errand_01: [
    GROUND,
    s('M20 108V84h50V108z' + 'M90 108V90h40V108z'),
    l('M20 92h50M90 96h40', 1),
    n('M14 84h62v-4h-62zM84 90h52v-4h-52z'),
    gl('M36 76q4-8 0-14M54 76q4-8 0-14M108 82q4-8 0-14', 1),
    s(kidBody(156, 86)),
    n(body(180, 64, 108, 9)),
    al('M148 58q0-10 10-10t10 9q0 6-8 9v4M160 76v2', 2),
  ],
  bridal_drum_line_01: [
    GROUND,
    n(body(30, 64, 108, 9) + body(58, 64, 108, 9)),
    s(drum(26, 74)),
    l('M26 74l-6-10M48 74l4-10', 1.2),
    s(body(100, 64, 108, 10)),
    a('M112 82h14v16h-14zM114 82q5-8 10 0'),
    f('M92 76l-10-10M108 76l10-8', 1.6),
    n(body(160, 66, 108, 9)),
    gl('M146 40l6-6l6 6M174 40l-6-6', 1),
  ],
  bridal_keepsake_short_01: [
    GROUND,
    ...table(20, 60, 84),
    s(body(50, 60, 84, 10)),
    a(rect(30, 70, 40, 14)),
    k(rect(34, 73, 8, 8) + rect(46, 73, 8, 8) + rect(58, 73, 8, 8)),
    n(body(110, 64, 108, 11)),
    s(body(140, 66, 108, 10) + body(166, 68, 108, 9)),
    s(rect(100, 76, 14, 9)),
  ],
  bridal_mc_mic_01: [
    GROUND,
    s(rect(10, 80, 110, 28)),
    s(body(60, 50, 80, 11)),
    s(rect(64, 56, 16, 12)),
    l('M67 60h10M67 64h8', 1),
    a('M46 60l-6-12a4 4 0 0 1 6-3l4 13z'),
    gl('M36 40l-6-6M36 30l-8 0', 1),
    ...table(140, 50, 90),
    n(body(152, 80, 90, 8) + body(178, 80, 90, 8)),
    f('M164 66l6-10', 1.6),
  ],
  bridal_tray_bearer_01: [
    GROUND,
    n(body(20, 66, 108, 9) + body(50, 66, 108, 9) + body(80, 66, 108, 9)),
    n(tray(50, 28, 11)),
    f('M42 64l-2-21M58 64l2-21', 1.6),
    s(body(140, 66, 108, 10)),
    a(tray(140, 30, 16) + 'M130 30v-18h3v18zM138 30q0-10 6-14q4 2 2 14zM146 30q4-12 10-12q0 8-4 12z'),
    f('M130 64l-6-19M150 64l6-19', 1.6),
    gl('M118 84l4-4M162 84l-4-4', 1),
  ],
  bridal_envelope_sum_01: [
    GROUND,
    ...table(20, 160, 80),
    s(rect(34, 60, 30, 20) + rect(70, 56, 30, 24)),
    l('M40 66h18M76 62h18M76 68h12', 1),
    s(rect(106, 58, 30, 22)),
    l('M112 64h18M112 70h12', 1),
    a(envelope(148, 64, 26, 16).join('')),
    k('M148 64l13 8l13-8'),
  ],
  bridal_gate_ledger_01: [
    GROUND,
    s(arch(110, 30, 40)),
    s(arch(148, 30, 30)),
    gl('M184 108V60h6V108', 1),
    s(body(60, 62, 108, 11)),
    a(envelope(70, 72, 20, 13)[0] + envelope(74, 78, 20, 13)[0]),
    k('M70 72l10 6l10-6'),
    n(body(130, 66, 108, 10)),
  ],
  bridal_odd_trays_01: [
    GROUND,
    ...table(14, 172, 84),
    s(tray(32, 68) + tray(62, 68) + tray(92, 68) + tray(152, 68)),
    al('M110 68h24l-4 6h-16zM120 74v10', 1.6),
    n(body(168, 54, 66, 9)),
    s(rect(176, 52, 10, 14)),
  ],
  bridal_seating_feud_01: [
    GROUND,
    ...table(10, 40, 84),
    ...table(150, 40, 84),
    n(body(22, 72, 84, 8)),
    s(body(178, 72, 84, 8)),
    a(rect(70, 74, 60, 6)),
    f('M76 80V108M124 80V108', 2),
    s('M82 74q6-8 12 0zM106 74q6-8 12 0z'),
    gl('M46 64h12M154 64h-12', 1),
  ],
  bridal_emergency_elder_01: [
    GROUND,
    s(rect(120, 20, 50, 70)),
    k(rect(124, 24, 42, 62)),
    gl('M132 30l10 16M150 40l8 12', 1),
    f('M70 24v6', 1.6),
    a('M70 30l-8 6h-14l-6 30h8l4-18v40h32v-40l4 18h8l-6-30h-14z'),
    k('M66 36l4 8l4-8z'),
    s(body(150, 64, 108, 10)),
  ],
  bridal_token_dowry_01: [
    GROUND,
    s('M10 108V78h40V108zM150 108V78h40V108z'),
    n(body(30, 66, 80, 10)),
    s(body(170, 66, 80, 10)),
    ...table(70, 60, 88),
    a(tray(100, 72, 16) + rect(90, 62, 20, 10)),
    k('M90 67h20'),
    gl('M80 52q4-6 8 0M112 52q4-6 8 0', 1),
  ],
  bridal_bag_return_01: [
    GROUND,
    gl('M10 108V50h40V108M140 108V50h50V108', 1),
    s(body(80, 64, 108, 11)),
    a('M90 84h18v20h-18zM93 84q6-10 12 0'),
    n(body(150, 70, 108, 10)),
    f('M140 82l-14-4', 1.6),
  ],
  bridal_term_dispute_01: [
    GROUND,
    ...table(30, 140, 82),
    n(body(46, 70, 82, 9)),
    s(body(154, 70, 82, 9)),
    s('M70 82q6-8 12 0zM118 82q6-8 12 0z'),
    al('M88 70q12 14 24 0M100 77v5', 2),
    s(body(100, 50, 64, 8)),
    gl('M70 40l-6-6M130 40l6-6M66 50h-8M134 50h8', 1),
  ],
  bridal_conch_blessing_01: [
    GROUND,
    s(rect(20, 92, 70, 6)),
    s(body(40, 76, 92, 9) + body(70, 76, 92, 9)),
    s(body(130, 60, 108, 11)),
    f('M120 72l-20 4', 1.8),
    a('M84 70q8-8 18-4q4 6-2 10q-10 2-16-6z'),
    gl('M86 80v4M84 86v3', 1),
    n(body(176, 64, 108, 9)),
  ],
};
