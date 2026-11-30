// ภาพการ์ดหมวด money_* (เงินในมือแต่ละวัย: กระปุกออมสิน · วงแชร์ · แอปเงินกู้ · บัตรเครดิต · ผ่อนศูนย์เปอร์เซ็นต์ · ทองสลึง · สลากสองแผง · เงินผู้สูงอายุ) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, al, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const kidBody = (x, top, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 7);
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
const phone = (x, y, w = 40, h = 64) => [n(rect(x, y, w, h)), k(rect(x + 4, y + 6, w - 8, h - 14))];
const msg = (x, y, w) => rect(x, y, w, 6);
const stall = (x) => [s(`M${x} 50h60l-6-10h-48z`), f(`M${x + 6} 50V108M${x + 54} 50V108`, 2), s(rect(x + 2, 80, 56, 6))];

export default {
  money_piggy_day_01: [
    GROUND,
    s(rect(110, 30, 80, 78)),
    k(rect(130, 60, 40, 48)),
    s(body(40, 60, 108, 10)),
    n(kidBody(70, 80)),
    a('M78 70q0-10 12-10t12 10q0 8-12 8t-12-8zM100 66l4-2v6z'),
    k(rect(86, 61, 8, 2)),
  ],
  money_class_share_01: [
    ...table(20, 160),
    a(rect(60, 74, 40, 10)),
    s('M110 78l6-6l6 6zM124 78l6-6l6 6zM138 78l6-6l6 6z'),
    n(kidBody(40, 64, 84) + kidBody(170, 64, 84)),
  ],
  money_app_fee_01: [
    ...phone(70, 18, 60, 90),
    s(msg(78, 30, 44) + msg(78, 40, 36)),
    a(rect(78, 54, 44, 18)),
    s(rect(84, 82, 32, 10)),
  ],
  money_card_bill_01: [
    ...table(20, 160),
    a(rect(56, 30, 50, 54)),
    l('M62 40h30M62 48h30M62 56h38M62 66h38M62 74h20', 1),
    s(rect(120, 76, 24, 8)),
    s(body(166, 60, 84, 10)),
  ],
  money_washer_01: [
    GROUND,
    a(rect(40, 44, 50, 64)),
    k(circ(65, 78, 16)),
    gl('M53 82q12-6 24 0', 1),
    l('M46 52h20', 1),
    s(body(130, 58, 108, 10)),
    s(rect(144, 70, 10, 16)),
  ],
  money_tv_zero_01: [
    GROUND,
    n(rect(30, 26, 90, 56)),
    k(rect(34, 30, 82, 48)),
    f('M60 82v8M90 82v8M50 90h50', 2),
    a(rect(126, 40, 28, 18)),
    f('M140 58V108', 1.6),
    s(body(172, 60, 108, 9)),
  ],
  money_app_contacts_01: [
    ...table(14, 172),
    s(body(44, 60, 84, 10)),
    a(rect(66, 66, 10, 16)),
    gl('M80 64q4 4 0 8M84 60q6 8 0 16', 1),
    n(circ(140, 70, 8) + torso(140, 74, 84, 10)),
  ],
  money_gold_box_01: [
    GROUND,
    s('M110 108V56h70v52z'),
    n('M106 56l40-24l14 8l-6 4l10 2l20 10z'),
    gl('M150 40l6 10', 1),
    ...table(20, 70),
    a(rect(36, 72, 30, 12)),
    k(rect(42, 76, 6, 4) + rect(52, 76, 6, 4)),
  ],
  money_line_lender_01: [
    GROUND,
    s(rect(14, 30, 24, 78) + rect(40, 30, 24, 78) + rect(66, 30, 24, 78)),
    l('M20 40h12M46 40h12M72 40h12', 1),
    n(body(108, 58, 108, 10)),
    a(rect(118, 72, 12, 8)),
    s(body(146, 60, 108, 8) + body(166, 60, 108, 8) + body(186, 60, 108, 8)),
  ],
  money_share_silent_01: [
    ...phone(60, 16, 80, 92),
    s(msg(68, 28, 40) + msg(68, 38, 52) + msg(68, 48, 36) + msg(68, 58, 48)),
    a(msg(84, 72, 48)),
    s(circ(76, 75, 4)),
  ],
  money_paddy_tree_01: [
    gl('M12 96l20-4M40 98l20-4M140 96l20-4M168 98l20-4', 1),
    GROUND,
    s('M90 108V56h14v52z'),
    s('M56 60q0-36 40-40q42 2 44 36q-14 14-40 10q-28 8-44-6z'),
    a(rect(88, 76, 18, 8)),
    gl('M12 108l60-8M30 108l50-6', 1.2),
  ],
  money_two_stalls_01: [
    GROUND,
    ...stall(14),
    a(rect(26, 66, 18, 14)),
    s(rect(48, 66, 18, 14)),
    ...stall(122),
    s(rect(130, 66, 18, 14) + rect(152, 66, 18, 14)),
    s(rect(132, 34, 40, 8)),
    s(body(98, 58, 108, 9)),
  ],
  money_daily_rate_01: [
    ...table(20, 160),
    a(rect(70, 52, 34, 32)),
    k(rect(74, 56, 26, 8)),
    l('M76 70h4M84 70h4M92 70h4M76 76h4M84 76h4M92 76h4', 1.4),
    s(rect(120, 74, 20, 10)),
    s(body(166, 60, 84, 10)),
  ],
  money_coop_slip_01: [
    ...table(20, 160),
    a(rect(50, 54, 36, 30)),
    l('M54 60h28M54 66h28M54 72h28M54 78h20', 1),
    s(rect(96, 54, 36, 30)),
    l('M100 60h28M100 66h28M100 72h28M100 78h20', 1),
    n(body(162, 60, 84, 10)),
  ],
  money_allowance_day_01: [
    GROUND,
    s(rect(14, 36, 40, 72)),
    k(rect(20, 44, 28, 20)),
    s(circ(80, 54, 7) + torso(80, 62, 108, 8) + circ(104, 54, 7) + torso(104, 62, 108, 8)),
    s(circ(140, 54, 7) + torso(140, 62, 108, 8)),
    a('M152 74h8v24h-8z'),
    l('M152 86h8', 1),
  ],
};
