// ภาพการ์ดหมวด tech_* (เครื่องมือสื่อสารกับชีวิต: โทรศัพท์ · แชต · ร้านเน็ต · เกม) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, k, l, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const kidBody = (x, top, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 7);
const old = (x, top) => circ(x + 4, top - 9, 8) + `M${x - 8} 108V${top + 10}q4-12 14-10t8 12V108z`;
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
// มือถือจอใหญ่กลางภาพ: ตัวเครื่อง + จอเจาะ ของบนจอวางทับ
const mobile = (x, y, w = 56, h = 92) => [n(rect(x, y, w, h)), k(rect(x + 5, y + 8, w - 10, h - 18))];
const bubble = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${12 - w}l-8 8v-8h-4z`;
const handset = (x, y) => `M${x} ${y}q18-14 36 0l-4 8l-8-4v-4q-6-3-12 0v4l-8 4z`;
const desk = (x, y) => [s(rect(x, y, 40, 28)), k(rect(x + 5, y + 5, 30, 18)), f(`M${x + 20} ${y + 28}v8`, 3)];

export default {
  tech_sms_parcel_01: [
    GROUND,
    ...mobile(74, 14),
    s(bubble(84, 28, 36, 20)),
    a(rect(86, 66, 32, 12)),
    l('M90 34h24M90 40h18', 1),
    s(rect(20, 82, 32, 26)),
    f('M36 82v26M20 92h32', 1.4),
    s(body(164, 62, 108, 9)),
  ],
  tech_cheap_coat_01: [
    GROUND,
    ...mobile(70, 8, 64, 100),
    s('M86 40l12-8q4 6 8 0l12 8l-4 14l-4-2v22H94V52l-4 2z'),
    a(circ(120, 28, 9)),
    l('M116 32l8-8M117 25h1M123 31h1', 1.4),
    gl('M88 88h28', 2),
    s(body(34, 66, 108, 8)),
  ],
  tech_post_viral_01: [
    GROUND,
    ...mobile(72, 16),
    s(rect(82, 30, 36, 26)),
    l('M87 38h26M87 44h20M87 50h24', 1),
    a('M100 82l-12-12q-3-10 6-10q5 0 6 5q1-5 6-5q9 0 6 10z'),
    s(bubble(14, 22, 38, 16) + bubble(146, 40, 40, 16) + bubble(20, 66, 34, 16) + bubble(150, 78, 36, 14)),
  ],
  tech_group_dig_01: [
    GROUND,
    ...mobile(68, 8, 64, 100),
    s(bubble(78, 22, 38, 14) + bubble(86, 46, 36, 14) + bubble(78, 70, 30, 14)),
    a(circ(112, 90, 8)),
    l('M108 92q4 4 8 0M108 87h1M115 87h1', 1.2),
    n(body(32, 66, 108, 8)),
  ],
  tech_free_review_01: [
    GROUND,
    s(rect(12, 50, 76, 58)),
    n('M6 50h88l-8-16H14z'),
    k(rect(22, 62, 56, 24)),
    s(circ(122, 53, 8) + torso(122, 62, 108, 10)),
    f('M134 70l24-14', 2),
    a(rect(158, 36, 20, 26)),
    k(rect(161, 40, 14, 18)),
  ],
  tech_phone_line_01: [
    GROUND,
    s(rect(22, 20, 46, 54)),
    a(rect(30, 28, 30, 38)),
    l('M34 36h22M34 43h22M34 50h14', 1),
    s(rect(90, 20, 96, 88)),
    k(rect(112, 40, 52, 68)),
    n(body(138, 64, 108, 10)),
    gl('M8 12q60 14 120 0t64 4', 1.4),
  ],
  tech_phone_bill_01: [
    GROUND,
    a('M30 16h40v82l-7-5l-6 5l-7-5l-7 5l-6-5l-7 5z'),
    l('M36 26h28M36 33h28M36 40h28M36 47h28M36 54h28M36 61h28M36 68h28M36 75h18', 1),
    ...table(98, 88),
    s(rect(120, 70, 30, 14)),
    n(handset(117, 58)),
    f('M150 76q20-2 14-24', 1.6),
  ],
  tech_morning_lotus_01: [
    GROUND,
    ...mobile(70, 8, 64, 100),
    a('M102 70q-10-14 0-30q10 16 0 30zM102 70q-18 0-22-18q18-2 22 18zM102 70q18 0 22-18q-18-2-22 18z'),
    gl('M82 80h40M90 86h24', 1.6),
    s(circ(34, 32, 12)),
    gl('M34 12v5M34 47v5M14 32h5M49 32h5', 1.6),
    n(body(168, 66, 108, 8)),
  ],
  tech_allowance_rumor_01: [
    GROUND,
    ...mobile(76, 10, 60, 98),
    a(bubble(86, 28, 40, 30)),
    k(rect(104, 33, 4, 14) + circ(106, 53, 2)),
    gl('M90 74h32M90 82h22', 1.6),
    s(old(36, 62)),
    s(rect(156, 50, 28, 58)),
    f('M156 72h28M162 60v8M162 78v10', 2),
  ],
  tech_voice_clone_01: [
    n(rect(8, 8, 184, 100)),
    k(circ(28, 26, 7)),
    s(body(52, 62, 108, 10)),
    s(rect(66, 46, 10, 18)),
    gl('M84 42q8 12 0 26M94 36q14 18 0 38', 1.8),
    s(circ(150, 58, 16) + 'M126 108V96q4-18 24-18t24 18v12z'),
    a('M144 52q0-8 8-8t7 7q-1 5-7 8v5h-4v-8q8-3 7-7q-3-5-7 3zM148 68h5v5h-5z'),
  ],
  tech_new_phone_01: [
    GROUND,
    ...mobile(64, 8, 68, 100),
    s('M84 74q-6-26 6-40q18 6 14 40z'),
    a('M80 84q0-10 9-14l14-6q8 0 6 8l-12 16q-8 6-17-4z'),
    s(old(30, 64)),
    s('M156 108l4-18h18l4 18z'),
    f('M169 90V70M169 78l-9-8M169 76l10-9', 1.6),
  ],
  tech_net_cafe_01: [
    GROUND,
    ...desk(34, 46),
    ...desk(124, 46),
    s(rect(18, 82, 164, 6)),
    f('M24 88v20M176 88v20', 2),
    a(rect(86, 56, 28, 26)),
    k('M94 56h12v8H94z'),
    l('M92 72h16M92 76h10', 1),
    n(body(100, 100, 108, 12)),
  ],
  tech_night_status_01: [
    n(rect(8, 8, 184, 100)),
    gl('M26 16l-5 14M44 20l-5 14M164 14l-5 14M180 24l-5 14M150 28l-4 10', 1.6),
    s(rect(56, 28, 88, 60)),
    k(rect(62, 34, 76, 48)),
    s(rect(88, 88, 24, 8) + rect(74, 96, 52, 6)),
    a(bubble(96, 54, 36, 16)),
    s(circ(104, 62, 2) + circ(114, 62, 2) + circ(124, 62, 2)),
    l('M70 44h30M70 51h20', 1.4),
  ],
  tech_chat_meetup_01: [
    GROUND,
    s(rect(104, 36, 80, 72)),
    n('M98 36h92l-10-16h-72z'),
    k(rect(116, 52, 56, 26)),
    s('M135 70l9 14l9-14z' + circ(144, 64, 9)),
    a(torso(58, 62, 108, 14)),
    s(circ(58, 52, 9)),
    l('M48 74h20M48 86h20M48 98h20M52 64v42M62 64v42', 1),
  ],
  tech_night_raid_01: [
    n(rect(8, 8, 184, 100)),
    s(rect(70, 20, 112, 70)),
    k(rect(76, 26, 100, 58)),
    s('M104 82q-6-36 24-36t24 36zM110 52l-10-14l18 8zM146 52l10-14l-18 8z'),
    n(circ(119, 62, 3) + circ(137, 62, 3)),
    a(circ(38, 40, 18)),
    l('M38 28v12l9 5', 2),
    s(body(40, 82, 108, 12)),
  ],
};
