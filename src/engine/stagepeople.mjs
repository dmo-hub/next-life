import { BOND_START, BOND_LEVELS, spouseStatus, petCall } from './family.mjs';

// บรรทัดคนในการ์ด "เข้าสู่ช่วง…" (ใบ 83 · ข้อความตาม decisions 709) — อ่าน state ล้วน ไม่ดึงเลขสุ่ม
// ลำดับตัดเสมอเมื่อผูกพันเท่ากัน: คู่ชีวิต → แม่ → พ่อ → ลูก → แฟน → พี่น้อง → หลาน
const TIE = ['spouse', 'mother', 'father', 'child', 'stepchild', 'partner', 'sibling', 'grandchild'];
const [HIGH, NEAR] = [BOND_LEVELS[0][0], BOND_LEVELS[1][0]];
const WARM = 70, PLAIN = 50;

const bondOf = (m) => m.bond ?? BOND_START[m.role ?? 'parent'];
// หย่า/แยกกันอยู่/เลิกกับแฟน = ไม่ได้อยู่ข้างกันแล้ว · คนที่ย้ายออก (left) ก็ไม่นับ
// ลูก/ลูกติดที่อยู่ไกลหรือไปอยู่กับอีกฝ่าย (custody other) ไม่นับเป็นคนในบ้าน · custody self ยังนับ
// หลานตามพ่อแม่ของหลาน (m.of): พ่อแม่ far หรือ custody other = หลานไม่ได้อยู่ใกล้ตัว (decisions 727)
// พ่อแม่ของหลานเสียชีวิตแล้ว = หลานนับเป็นคนในบ้าน
const elsewhere = (m) => m.far || m.custody === 'other';
const apart = (st, m) => (m.role === 'child' || m.role === 'stepchild' ? elsewhere(m) : m.role === 'grandchild' ? elsewhere(st.kin.find((k) => k.id === m.of && k.alive) ?? {}) : false);
const here = (st, m) => m.alive && !m.left && !apart(st, m) && ((m.role !== 'spouse' && m.role !== 'partner') || spouseStatus(m) === 'together');

function people(st) {
  const out = [];
  for (const p of st.parents) {
    if (p.alive) out.push({ slot: p.sex === 'หญิง' ? 'mother' : 'father', word: p.sex === 'หญิง' ? 'แม่' : 'พ่อ', name: p.name, bond: bondOf(p) });
  }
  for (const m of st.kin ?? []) {
    if (!here(st, m)) continue;
    const word = { spouse: 'คู่ชีวิต', partner: 'แฟน', child: 'ลูก', stepchild: 'ลูกติด', grandchild: 'หลาน' }[m.role] ?? (m.role === 'sibling' ? (m.born < st.birthYear ? 'พี่' : 'น้อง') : null);
    if (word) out.push({ slot: m.role, word, name: m.name, bond: bondOf(m) });
  }
  return out;
}

const pick = (list) => list.reduce((a, b) => (b.bond > a.bond || (b.bond === a.bond && TIE.indexOf(b.slot) < TIE.indexOf(a.slot)) ? b : a));

// คืน 0–2 บรรทัด · away = ตอนนี้อยู่นอกบ้าน (st.outside) ใช้ชุด "ที่บ้าน"
export function stagePeople(st) {
  const away = !!st.outside;
  const all = people(st);
  const lines = [];
  if (all.length) {
    const p = pick(all);
    const who = `${p.word}${p.name ? ` ${p.name}` : ''}`;
    if (p.bond >= HIGH) lines.push(away ? `${who} ยังรออยู่ที่บ้าน` : `${who} ยังอยู่ข้างคุณเสมอ`);
    else if (p.bond >= NEAR) lines.push(away ? `${who} อยู่ที่บ้าน ยังคุยกันได้` : `${who} ยังอยู่ใกล้ ๆ คุยกันได้`);
    else lines.push(`${who} ยังอยู่ แต่ไม่ได้สนิทกันนัก`);
  } else {
    const pet = (st.kin ?? []).find((m) => m.role === 'pet' && m.alive && !m.left);
    if (pet) lines.push(away ? `ที่บ้านเหลือ${petCall(pet)} เฝ้าอยู่` : `ในบ้านเหลือ${petCall(pet)} อยู่เป็นเพื่อน`);
    else lines.push('บ้านเงียบ ไม่มีใครรออยู่');
  }
  if (all.length >= 2) {
    const avg = all.reduce((s, p) => s + p.bond, 0) / all.length;
    const at = away ? 'ที่บ้าน' : 'ในบ้าน';
    lines.push(avg >= WARM ? 'บ้านอบอุ่นดี' : avg >= PLAIN ? `${at}อยู่กันไปเรียบ ๆ` : `${at}ต่างคนต่างอยู่`);
  }
  return lines;
}
