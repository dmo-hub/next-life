// เรื่องที่ผ่านด้วยกันกับคนในบ้าน และบรรทัดสภาพตอนนี้ (ใบ 481) — อ่านอย่างเดียว ไม่ดึงเลขสุ่ม ไม่มีอะไรในชีวิตอ่านกลับ
// เรื่องใหญ่อ่านย้อนจากช่องบนตัวคน (เซฟที่ไม่มีช่องไหน = ไม่มีเรื่องนั้น ห้ามเดา) · เรื่องจากการ์ดจดเป็นตัวชี้ใน st.log[].mem ข้อความอยู่ที่นี่ที่เดียว
// คนใน st.parents ไม่มี id ใช้ 'p0' 'p1' · คนใน st.kin ใช้ id
import { focusOf, memberAge } from './family.mjs';

// การ์ดที่คัด → คนที่เรื่องนั้นเกิดด้วย + สิ่งที่เกิดก่อนกดปุ่ม (จริงไม่ว่าเลือกปุ่มไหน)
export const CARD_MEMORY = {
  baby_spoon_01: ['แม่', 'ทำเสียงรถไฟพาช้อนข้าวมาจ่อปาก'],
  baby_steps_01: ['พ่อ', 'นั่งยองกางแขนรอ ห่างออกไปสามก้าว'],
  baby_haircut_01: ['พ่อ', 'ผูกผ้าขาวม้า จะตัดผมให้เอง'],
  kid_bullied_01: ['แม่', 'จับแขนที่มีรอยช้ำ ถามว่าไปโดนอะไรมา'],
  kid_move_01: ['พ่อแม่', 'ถามว่าอยากย้ายไปต่างจังหวัดด้วยกันไหม'],
  child_dengue_01: ['แม่', 'เอามือแตะหน้าผาก ตอนไข้ไม่ลดสามวัน'],
  child_drown_01: ['แม่', 'วิ่งมากอดตัวสั่น วันที่ตกคลอง'],
  crop_home_plot_01: ['แม่', 'ถามว่าจะปลูกผักตามตำราหรือแบบแม่'],
  highwater_old_wok_01: ['แม่', 'กอดกระทะใบเก่าไว้แน่น หลังน้ำลด'],
  patient_one_chair_01: ['พ่อ', 'ผ่าตัดไส้เลื่อน นอนโรงพยาบาลห้าคืน'],
  dilemma_father_care_01: ['พ่อ', 'เดินออกจากบ้านกลางดึก คนขายข้าวต้มโทรตาม'],
  court_go_home_01: ['partner', 'ชวนไปกินข้าวที่บ้าน บอกว่าไม่ต้องคิดมาก'],
  court_go_sick_01: ['partner', 'โทรมาเสียงแหบตอนตีสอง ไข้สามสิบเก้า'],
  court_go_trip_01: ['partner', 'ไปทะเลด้วยกัน เจอฝนตั้งแต่ลงรถ'],
  court_go_fan_01: ['partner', 'เถียงกันเรื่องพัดลมอยู่ครึ่งชั่วโมง'],
  old_spouse_memory_01: ['spouse', 'ถามว่ากินข้าวหรือยัง สี่รอบในวันเดียว'],
  legend_nursery_01: ['child', 'ร้องกลางดึกสามคืนติด'],
  transit_highway_home_01: ['child', 'ถามว่าถึงยัง รอบที่สี่สิบ บนรถกลับบ้านสงกรานต์'],
  school_parade_costume_01: ['child', 'เพิ่งบอกตอนสามทุ่ม ว่าพรุ่งนี้ต้องใส่ชุดทะเล'],
  tech_phone_bill_01: ['child', 'คุยโทรศัพท์จนบิลยาวสองหน้า'],
  mid_kid_uni_01: ['child', 'ยืนรอคำตอบเรื่องค่าเทอมอยู่ที่ประตู'],
  draftee_son_lottery_01: ['child', 'ถึงวันตรวจเลือกทหาร คุณมาถึงสนามตั้งแต่เช้ามืด'],
  mid_child_far_01: ['child', 'บอกตอนกินข้าว ว่าได้งานไกลบ้าน'],
  old_child_back_01: ['child', 'โทรมาบอกว่าจะย้ายกลับมาอยู่ใกล้ ๆ'],
  old_kids_care_02: ['child', 'โทรมาถามทุกเย็นว่ากินข้าวหรือยัง'],
};
const MEMORY_PARENT_SEX = { แม่: ['หญิง'], พ่อ: ['ชาย'], พ่อแม่: ['หญิง', 'ชาย'] };

// คนที่การ์ดใบนี้พูดถึง · เรียกหลังคนเป้าของการ์ดถูกเลือกแล้ว · การ์ดที่ไม่ได้คัด = ว่าง
export function memoryKeys(st, ev) {
  const who = CARD_MEMORY[ev.id]?.[0];
  // แบบอยู่ไกลบ้านเป็นคนละเหตุการณ์กับเรื่องที่จด (คู่ชีวิตโทรมา ไม่ใช่คนขายข้าวต้ม)
  if (!who || (st.outside && ev.away_call)) return [];
  if (MEMORY_PARENT_SEX[who]) return (st.parents ?? []).flatMap((p, i) => (p.alive && MEMORY_PARENT_SEX[who].includes(p.sex) ? [`p${i}`] : []));
  const m = who === 'child' ? memoryChild(st, ev) : focusOf(st, who);
  return m?.alive ? [m.id] : [];
}
// การ์ดบางใบไม่เรียกชื่อลูก คนเป้าที่สุ่มไว้จึงอาจไม่ตรงเงื่อนไขของใบ (ลูกชายวัยเกณฑ์ทหาร) — เลือกคนที่ตรง
function memoryChild(st, ev) {
  const need = (ev.when?.family ?? []).filter((f) => f.role === 'child');
  const inside = (v, r) => !r || (v >= r[0] && v <= r[1]);
  const fit = (st.kin ?? []).filter((m) => m.role === 'child' && m.alive && !m.left && need.every((f) => (!f.sex || m.sex === f.sex) && inside(memberAge(st, m), f.age)));
  const named = focusOf(st, 'child');
  return fit.includes(named) ? named : fit[0];
}

const pastMajor = (st, m) => {
  const out = [];
  const add = (age, text) => age !== undefined && age !== null && age >= 0 && out.push({ age, text });
  const bornAt = m.born === undefined ? undefined : m.born - st.birthYear;
  if (m.role === 'partner' && m.status !== 'ex' && !m.filled) add(m.since, 'เริ่มคบกัน');
  if (m.role === 'spouse') {
    if (!m.dated?.filled) add(m.dated?.since, 'เริ่มคบกัน');
    add(m.since, 'แต่งงานกัน');
    if (m.status === 'apart') add(m.leftAge, 'แยกกันอยู่');
    add(m.reconciledAge, 'กลับมากินข้าวโต๊ะเดียวกัน');
    add(m.divorcedAge, 'หย่ากัน');
    if (m.reunited !== undefined) add(m.reunited, `แต่งกันอีกรอบ หลังหย่าไป ${m.reunitedGap} ปี`);
  }
  if (m.role === 'child' || m.role === 'stepchild') {
    if (m.adopted) add(bornAt === undefined ? undefined : bornAt + m.adoptAge, `รับเป็นลูกตอนเขา ${m.adoptAge} ขวบ`);
    else if (m.role === 'child') add(bornAt, 'เกิด');
    if (m.left) add(m.leftAge, 'ไปอยู่กับอีกบ้าน');
  }
  if (m.role === 'sibling') {
    if (bornAt > 0) add(bornAt, 'เกิด');
    if (m.left) add(m.leftAge, 'ขนของออกไปอยู่เอง');
  }
  if (m.role === 'grandchild') add(bornAt, 'เกิด');
  if (!m.alive) add(m.diedAtYou ?? (m.born !== undefined && m.diedAge != null ? bornAt + m.diedAge : undefined), 'จากไป');
  return out;
};
// บทบาทที่มีแถวในตาราง — สัตว์ ฝูง เพื่อนรุ่น ศิษย์ คนจีบ ไม่มีเรื่อง
const PAST_ROLES = ['parent', 'spouse', 'partner', 'child', 'stepchild', 'sibling', 'grandchild'];

// ใหม่สุดก่อน · อายุเท่ากันเรื่องใหญ่ขึ้นก่อนเรื่องจากการ์ด
export function sharedPast(st, m, key) {
  if (!PAST_ROLES.includes(m.role ?? 'parent')) return [];
  const big = pastMajor(st, { role: 'parent', ...m }).map((x) => ({ ...x, rank: 0 }));
  const small = (st.log ?? []).filter((r) => r.mem?.includes(key) && CARD_MEMORY[r.id]).map((r) => ({ age: r.age, text: CARD_MEMORY[r.id][1], rank: 1 }));
  // จดใหม่กว่าอยู่หน้าในอายุเดียวกัน
  return [...big, ...small.reverse()].sort((a, b) => b.age - a.age || a.rank - b.rank).map(({ age, text }) => ({ age, text }));
}

// อายุที่ทางเรียนซึ่งเลือกให้ลูกจบ — ตามขั้นไกลสุดที่ลงไว้
const kidSchoolEnd = (path) => (path.p3 === 'uni' ? 22 : path.p3 === 'hvoc' ? 20 : path.p3 === 'work' || path.p2 === 'work' ? 0 : 18);

// สภาพตอนนี้เท่าที่เกมรู้ · null = ไม่ขึ้นบรรทัด · ตายแล้ว หย่า เลิกกัน หรือเราตายแล้ว ไม่มีบรรทัด
export function nowLine(st, m) {
  const role = m.role ?? 'parent';
  if (st.dead || !PAST_ROLES.includes(role) || m.status === 'divorced' || m.status === 'ex') return null;
  if (role === 'parent') {
    if (m.gone) return 'ไม่มีใครเห็นมาตั้งแต่ปีนั้น';
    return m.alive && m.ill?.toldAt !== undefined ? 'ตอนนี้ป่วยอยู่' : null;
  }
  if (!m.alive) return null;
  const sick = !m.left && m.ill?.toldAt !== undefined;
  if (role === 'spouse' || role === 'partner') return sick ? 'ตอนนี้ป่วยอยู่' : role === 'spouse' && m.status === 'apart' ? 'ตอนนี้อยู่คนละบ้าน' : null;
  if (role === 'sibling') return m.left ? 'ย้ายออกไปแล้ว' : null;
  const age = memberAge(st, m);
  if (age <= 2) return 'ตอนนี้ยังต้องอุ้ม';
  if (role === 'grandchild') return null;
  if (m.path && !m.left && age < kidSchoolEnd(m.path)) return 'ตอนนี้เรียนสายที่เลือกกันไว้';
  if (m.far && !m.left) return 'ตอนนี้อยู่ไกลบ้าน';
  if (m.left) return 'ตอนนี้อยู่กับอีกบ้าน';
  return (st.kin ?? []).some((g) => g.role === 'grandchild' && g.alive && g.of === m.id) ? 'ตอนนี้มีลูกของตัวเองแล้ว' : null;
}
