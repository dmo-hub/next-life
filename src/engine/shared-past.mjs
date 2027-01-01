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
  const add = (age, text, k) => age !== undefined && age !== null && age >= 0 && out.push({ age, text, k });
  const bornAt = m.born === undefined ? undefined : m.born - st.birthYear;
  if (m.role === 'partner' && m.status !== 'ex' && !m.filled) add(m.since, 'เริ่มคบกัน', 'dating');
  if (m.role === 'spouse') {
    if (!m.dated?.filled) add(m.dated?.since, 'เริ่มคบกัน', 'dating');
    add(m.since, 'แต่งงานกัน', 'wed');
    if (m.status === 'apart') add(m.leftAge, 'แยกกันอยู่', 'apart');
    add(m.reconciledAge, 'กลับมากินข้าวโต๊ะเดียวกัน', 'back');
    add(m.divorcedAge, 'หย่ากัน');
    if (m.reunited !== undefined) add(m.reunited, `แต่งกันอีกรอบ หลังหย่าไป ${m.reunitedGap} ปี`, 'again');
  }
  if (m.role === 'child' || m.role === 'stepchild') {
    if (m.adopted) add(bornAt === undefined ? undefined : bornAt + m.adoptAge, `รับเป็นลูกตอนเขา ${m.adoptAge} ขวบ`, 'adopted');
    else if (m.role === 'child') add(bornAt, 'เกิด', 'born');
    if (m.left) add(m.leftAge, 'ไปอยู่กับอีกบ้าน', 'other_home');
  }
  if (m.role === 'sibling') {
    if (bornAt > 0) add(bornAt, 'เกิด', 'sib_born');
    if (m.left) add(m.leftAge, 'ขนของออกไปอยู่เอง', 'moved_out');
  }
  if (m.role === 'grandchild') add(bornAt, 'เกิด', 'grand_born');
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

// คนใกล้สุดพูดถึงเราตอนจากไป (ใบ 482): ทุกประโยคชี้กลับหาเรื่องที่เกิดจริง ไม่บอกว่าเรื่องจบดีหรือร้าย (เกมไม่ได้จดผล)
export const VOICE_MAX = 3;
const VOICE_BIG = {
  dating: 'ตอนเริ่มคบกัน ไม่ได้คิดไว้เลยว่าจะต้องมาพูดถึงแบบนี้',
  wed: 'ยังนับอยู่เลยว่าแต่งกันมากี่ปี',
  apart: 'ช่วงอยู่คนละบ้าน โต๊ะกินข้าวกว้างกว่าเดิม',
  back: 'วันกลับมากินข้าวโต๊ะเดียวกัน หยิบจานสองใบเหมือนเดิม',
  again: 'แต่งกันสองรอบ เลือกคนเดิมทั้งสองรอบ',
  born: 'ตั้งแต่จำความได้ก็มีอยู่ตรงนั้นแล้ว',
  adopted: 'เป็นลูกของบ้านนี้เพราะมีคนเลือกไว้',
  other_home: 'ถึงจะไปโตอีกบ้าน ก็ยังเรียกคำเดิม',
  sib_born: 'เกิดมาก็มีพี่อยู่ก่อนแล้ว',
  moved_out: 'วันขนของออกไปอยู่เอง คิดว่าอีกไม่นานก็แวะกลับมา',
  grand_born: 'เกิดมาก็เป็นหลานของคนนี้แล้ว',
};
// ใบที่ไม่มีประโยค (ลูกยังจำความไม่ได้) ใช้เรื่องใหญ่แทน
const VOICE_CARD = {
  baby_spoon_01: 'ยังทำเสียงรถไฟแบบเดิมได้อยู่ ถ้ามีคนจะกิน',
  baby_steps_01: 'แขนยังจำท่านั่งยองกางรอได้',
  baby_haircut_01: 'ผ้าขาวม้าผืนที่ผูกคอตอนจะตัดผม ยังนึกลายออก',
  kid_bullied_01: 'รอยช้ำที่แขนวันนั้น ยังจำได้ว่าอยู่ตรงไหน',
  kid_move_01: 'ตัวแค่นั้น เรื่องย้ายบ้านก็ยังถามความเห็นกันแล้ว',
  child_dengue_01: 'ไข้สามวันนั้น มือยังจำหน้าผากร้อน ๆ ได้',
  child_drown_01: 'วันตกคลอง กอดไว้แน่นจนเสื้อตัวเองเปียกไปด้วย',
  crop_home_plot_01: 'ที่ถามว่าจะปลูกตามตำราหรือแบบแม่ คำตอบวันนั้นยังจำได้',
  highwater_old_wok_01: 'วันน้ำลดกอดกระทะใบเก่าไว้ ก็มีคนยืนอยู่ข้าง ๆ คนหนึ่ง',
  patient_one_chair_01: 'ห้าคืนในหอผู้ป่วยรวม ม้านั่งหน้าตึกมีคนอยากอยู่ด้วยเต็มไปหมด',
  dilemma_father_care_01: 'ร้านข้าวต้มคืนนั้น จำได้ว่ามีคนมารับ',
  court_go_home_01: 'บอกว่าไม่ต้องคิดมาก แล้วที่บ้านทำกับข้าวเพิ่มตั้งเจ็ดอย่าง',
  court_go_sick_01: 'คืนที่ไข้สามสิบเก้า คนแรกที่นึกออกก็คนนี้',
  court_go_trip_01: 'ทะเลเที่ยวนั้นเจอฝนตั้งแต่ลงรถ ฝนแบบนั้นยังพาให้นึกถึง',
  court_go_fan_01: 'เรื่องพัดลมครึ่งชั่วโมงนั้น ตอนนี้ไม่มีใครเถียงด้วยแล้ว',
  old_spouse_memory_01: 'กินข้าวหรือยัง วันนี้ถามไปหรือยังนะ',
  transit_highway_home_01: 'บนรถกลับบ้านสงกรานต์ ถามว่าถึงยังไม่รู้กี่รอบ อยากถามอีกรอบ',
  school_parade_costume_01: 'คืนที่เพิ่งบอกว่าต้องใส่ชุดทะเล ในบ้านมีแต่ถุงดำกับกล่องกระดาษ',
  tech_phone_bill_01: 'เดือนที่บิลโทรศัพท์ยาวสองหน้า บอกว่าคุยการบ้าน',
  mid_kid_uni_01: 'ตอนยืนรอเรื่องค่าเทอมอยู่ที่ประตู ยังจำสีหน้าคนคิดเลขได้',
  draftee_son_lottery_01: 'วันตรวจเลือก รู้ว่ามีคนมาถึงสนามตั้งแต่เช้ามืด',
  mid_child_far_01: 'คืนที่บอกว่าได้งานไกลบ้าน ยังอยากถามอีกทีว่าคิดยังไง',
  old_child_back_01: 'ตอนโทรบอกว่าจะย้ายกลับมา กลัวแต่หลานจะจำหน้าไม่ได้',
  old_kids_care_02: 'ตอนเย็นมือยังจะกดเบอร์นั้น จะถามว่ากินข้าวหรือยัง',
};
// คะแนนผูกพันเสมอกันบ่อย (ผลการ์ดลงทั้งบ้าน) จึงตัดสินต่อด้วยจำนวนเรื่อง บทบาท แล้ว id
const VOICE_ORDER = ['spouse', 'partner', 'child', 'stepchild', 'sibling', 'grandchild', 'parent'];
const VOICE_CALL = { spouse: 'คู่ครอง', partner: 'แฟน', child: 'ลูก', stepchild: 'ลูก', sibling: 'พี่น้อง', grandchild: 'หลาน' };
const BABY_AGE = 2;

// เรื่องจากการ์ดก่อนเรื่องใหญ่ หลายเรื่องเอาใหม่สุด · null = ไม่มีเรื่องให้พูด
function voiceOf(st, m, key) {
  const card = (st.log ?? []).findLast((r) => r.mem?.includes(key) && VOICE_CARD[r.id]);
  if (card) return VOICE_CARD[card.id];
  const big = pastMajor(st, m).filter((x) => VOICE_BIG[x.k]).sort((a, b) => b.age - a.age)[0];
  return big ? VOICE_BIG[big.k] : null;
}

export function closingVoices(st, bondOfRole) {
  const people = [
    ...(st.parents ?? []).map((p, i) => ({ m: { ...p, role: 'parent' }, key: `p${i}` })),
    ...(st.kin ?? []).map((m) => ({ m, key: m.id })),
  ];
  return people
    .filter(({ m }) => PAST_ROLES.includes(m.role) && m.alive && !m.gone && m.status !== 'divorced' && m.status !== 'ex' && m.paternity !== 'cut' && !(m.born !== undefined && m.role !== 'parent' && memberAge(st, m) <= BABY_AGE))
    .map((x) => ({ ...x, say: voiceOf(st, x.m, x.key), n: sharedPast(st, x.m, x.key).length, bond: x.m.bond ?? bondOfRole[x.m.role] }))
    .filter((x) => x.say)
    .sort((a, b) => b.bond - a.bond || b.n - a.n || VOICE_ORDER.indexOf(a.m.role) - VOICE_ORDER.indexOf(b.m.role) || String(a.key).localeCompare(String(b.key), 'en', { numeric: true }))
    // หลานสองคนมีแค่เรื่องเกิดเหมือนกัน — ประโยคซ้ำติดกันอ่านเป็นบั๊ก คนถัดไปได้พูดแทน
    .filter((x, i, all) => all.findIndex((y) => y.say === x.say) === i)
    .slice(0, VOICE_MAX)
    .map(({ m, key, say }) => ({ key, who: m.name ?? (m.role === 'parent' ? (m.sex === 'หญิง' ? 'แม่' : 'พ่อ') : VOICE_CALL[m.role]), say }));
}
