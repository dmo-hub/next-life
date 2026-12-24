// ภาพการ์ดหมวด localvote_* (เลือกตั้งท้องถิ่นทุกวัย: หีบที่ศาลาหมู่บ้าน · ยกมือเลือกกรรมการ · ลงขันเทถนน · หมู่บ้านแตกสองฝั่ง · กฐินสามัคคี) — ใบ 210 ขั้น ② · ผืน 200×125 พื้น y=108 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, al, k, f, n, circ, rect, GROUND } from './parts.mjs';

const torso = (x, top, foot, w) => `M${x - w} ${foot}V${top + w}q0-${w} ${w}-${w}t${w} ${w}V${foot}z`;
const body = (x, top, foot, w) => circ(x, top - 9, 8) + torso(x, top, foot, w);
const kidBody = (x, top, foot = 108) => circ(x, top - 6, 6) + torso(x, top, foot, 7);
const old = (x, top) => circ(x + 4, top - 9, 8) + `M${x - 8} 108V${top + 10}q4-12 14-10t8 12V108z`;
const table = (x, w, y = 84) => [s(rect(x, y, w, 5)), f(`M${x + 4} ${y + 5}V108M${x + w - 4} ${y + 5}V108`, 2)];
const sala = (x, w, top = 44) => [n(`M${x - 8} ${top}l${w / 2 + 8}-20l${w / 2 + 8} 20z`), f(`M${x + 4} ${top}V108M${x + w - 4} ${top}V108`, 3)];
const box = (x, y) => `M${x} ${y}h24v20h-24zM${x + 8} ${y}v-2h8v2z`;
const roof = (x, w, top) => `M${x - 6} ${top}l${w / 2 + 6}-22l${w / 2 + 6} 22z`;
const house = (x, w, h) => [n(roof(x, w, 108 - h)), s(rect(x, 108 - h, w, h))];
const temple = (x, w, h) => [n(`M${x - 8} ${108 - h}l${w / 2 + 8}-${h / 2}l${w / 2 + 8} ${h / 2}z`), s(rect(x, 108 - h, w, h))];

export default {
  localvote_child_booth_01: [
    GROUND,
    ...sala(20, 110),
    s(body(50, 64, 108, 8) + body(70, 64, 108, 8)),
    a(box(92, 70)),
    f('M144 80h44M150 80V108M182 80V108', 2),
    n(kidBody(160, 84) + kidBody(176, 86)),
  ],
  localvote_molam_poll_01: [
    GROUND,
    s(rect(100, 64, 86, 12)),
    n(body(130, 50, 64, 8) + body(158, 50, 64, 8)),
    gl('M110 30q30-12 66 0', 1),
    s(body(50, 60, 108, 9)),
    a(box(62, 66)),
    s(body(22, 62, 108, 8)),
  ],
  localvote_phapa_name_01: [
    GROUND,
    s('M30 108V60h8V108z'),
    s(circ(34, 44, 22)),
    n(rect(18, 58, 10, 16) + rect(42, 58, 10, 16)),
    s(body(100, 58, 108, 9)),
    a(rect(110, 64, 20, 26)),
    f('M90 64l-4-14', 2),
    n(body(160, 60, 108, 8) + body(180, 60, 108, 8)),
  ],
  localvote_homeward_trip_01: [
    GROUND,
    a('M20 100V40h120v60z'),
    k(rect(28, 48, 20, 18) + rect(54, 48, 20, 18) + rect(80, 48, 20, 18) + rect(106, 48, 26, 30)),
    n(circ(44, 100, 8) + circ(116, 100, 8)),
    s(body(168, 60, 108, 9)),
  ],
  localvote_harvest_guest_01: [
    GROUND,
    gl('M12 96l8-12M24 96l8-12M36 96l8-12M150 96l8-12M162 96l8-12M174 96l8-12', 1.2),
    s(body(40, 62, 108, 8) + body(70, 62, 108, 8)),
    n(body(130, 58, 108, 9)),
    a('M144 62q10-2 12 8q-4-4-10-2l-2 14h-2z'),
  ],
  localvote_sick_notice_01: [
    GROUND,
    s(rect(14, 80, 100, 14)),
    s(rect(14, 64, 10, 44)),
    f('M110 94V108', 3),
    n(circ(36, 74, 7)),
    s('M44 80h66v-6q-34-6-66 0z'),
    a(rect(140, 30, 40, 78)),
    k(rect(146, 36, 28, 72)),
    s(body(160, 62, 108, 8)),
  ],
  localvote_committee_hand_01: [
    GROUND,
    ...sala(14, 172, 40),
    s(body(40, 74, 108, 8) + body(64, 74, 108, 8) + body(124, 74, 108, 8) + body(148, 74, 108, 8)),
    gl('M40 66V50M148 66V50', 3),
    n(body(94, 74, 108, 8)),
    al('M100 70l4-24', 4),
  ],
  localvote_concrete_pool_01: [
    GROUND,
    gl('M12 100h176', 1),
    n('M30 108q10-6 20 0zM90 108q12-6 24 0zM150 108q8-5 16 0z'),
    s(body(40, 60, 100, 8)),
    a('M120 64h26l4 26h-34z'),
    n(body(170, 58, 100, 9)),
  ],
  localvote_kin_or_friend_01: [
    GROUND,
    n(body(40, 58, 108, 10)),
    n(body(160, 58, 108, 10)),
    s(body(100, 60, 108, 9)),
    a(rect(94, 74, 12, 10)),
    s(body(18, 64, 108, 7)),
  ],
  localvote_age_limit_01: [
    ...table(40, 120),
    s(old(30, 64)),
    n(body(170, 60, 84, 9)),
    s(rect(80, 76, 10, 8) + rect(110, 76, 10, 8)),
    s(body(100, 56, 84, 8)),
    a('M110 20h40v18h-26l-6 6v-6h-8z'),
  ],
  localvote_road_width_01: [
    GROUND,
    gl('M60 108L84 40M140 108L116 40', 1.4),
    f('M14 90h30M14 98h30M14 90V108M28 90V108M156 90h30M156 98h30M172 90V108M186 90V108', 1.4),
    al('M70 96h60M70 96l6-4M70 96l6 4M130 96l-6-4M130 96l-6 4', 2),
    s(body(100, 52, 80, 7)),
  ],
  localvote_envelope_feast_01: [
    GROUND,
    ...house(90, 90, 56),
    k(rect(120, 76, 24, 32)),
    gl('M90 52h90', 1),
    s(body(40, 60, 108, 9)),
    a(rect(52, 68, 18, 12)),
  ],
  localvote_kathin_sides_01: [
    GROUND,
    s(body(30, 60, 108, 9) + body(50, 62, 108, 8)),
    n(body(150, 60, 108, 9) + body(170, 62, 108, 8)),
    a('M70 108V86h60v22z'),
    k(rect(80, 94, 12, 10) + rect(108, 94, 12, 10)),
    s('M76 86q0-14 20-14v14zM104 86v-14q20 0 20 14z'),
  ],
  localvote_elder_ballot_01: [
    GROUND,
    n(circ(40, 26, 10)),
    gl('M40 8v4M40 40v4M22 26h4M54 26h4', 1),
    s(old(40, 66)),
    f('M56 80l6 28', 2),
    ...sala(120, 64, 60),
    a(box(140, 78)),
  ],
  localvote_kathin_queue_01: [
    GROUND,
    ...temple(14, 90, 70),
    k(rect(48, 80, 22, 28)),
    a('M150 108V80h30v28z'),
    n('M144 80l21-14l21 14z'),
    s(body(122, 64, 108, 8)),
  ],
};
