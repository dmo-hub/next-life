// ภาพการ์ดของ content/felt_health.yaml (ร่างกายบอกผลของนิสัย) — ใบ 210 · ผืน 200×125 · บทบาทชิ้นดู parts.mjs
// จุดเด่นแดงหนึ่งจุดต่อภาพ = สิ่งที่การ์ดถามผู้เล่น
import { gl, s, a, f, circ, rect, stick, GROUND } from './parts.mjs';

export default {
  // บันไดหลายชั้น คนหนึ่งเกาะราวหอบ อีกคนขึ้นนำ
  felt_sporty_stairs_01: [
    GROUND,
    s('M30 108V96h24V84h24V72h24V60h24V48h24V36h24v72z'),
    f('M30 78L150 18', 1.8),
    f(stick(138, 48, 38), 2),
    f('M62 84l2-14l-8-8M64 70l10-4l6 4', 2),
    s(circ(54, 58, 6)),
    a(rect(122, 30, 10, 10)),
    gl('M40 52l-8-4M42 62l-10 2', 1.4),
  ],
};
