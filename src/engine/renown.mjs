// ชื่อเสียง: ค่าคงที่ของชื่อเสียงตระกูล (คิดตอนตาย · afterlife.mjs) และขั้นคิดสดระหว่างชีวิต (tld 51)
// โมดูลแยกเพราะ life.mjs (เงื่อนไขการ์ด) กับ afterlife.mjs ต้องอ่านชุดเดียวกัน
import { commOwn } from './community.mjs';

// ชื่อเสียงตระกูล (B95b · เจ้าของเคาะ 4 ขั้น) — แต้มของรุ่นที่เพิ่งจบ บวกกับครึ่งหนึ่งของขั้นเดิม ปัดครึ่งลง (ปัดขึ้นแล้วขั้น 1 ไม่จางเลย) ⇒ ไม่ทำอะไรต่อสองสามรุ่นก็จางเอง
// office = แต้มตามตำแหน่งสูงสุดที่เคยได้ (ผู้นำท้องถิ่น นายก อบต. ส.ส. หัวหน้าพรรค นายกฯ) · rich = ฐานะตอนตายตั้งแต่ระดับ 8 (index 7) · guests = แขกงานศพที่นับว่างานใหญ่ · network = คอนเน็คชั่นตั้งต้นของทายาทต่อขั้น
export const FAME = { names: ['ไร้ชื่อ', 'มีหน้ามีตา', 'ตระกูลมีบารมีในถิ่น', 'ตระกูลที่รู้จักทั้งจังหวัด'], decay: 0.5, rich: 7, guests: 300, network: 5, office: [0, 1, 2, 2, 3] };

// ขั้นชื่อเสียงคิดสด (decisions 75 87 1326–1329): อ่านช่องเดิมล้วน ไม่เก็บค่าใหม่ ไม่ดึงเลขสุ่ม ไม่โชว์บนจอ
// ตัดแต้มงานศพ · ปณิธานตระกูลนับตอนตายอย่างเดิม · ฐานะอย่างเดียวไม่นับ · จับโกงกับป้ายอัปยศรวมกันหักครั้งเดียว
// index = FAME.office ต่อขั้นการเมือง · community = ตำบล/ตำบลต้นแบบ ที่สร้างเองตอนมีตำแหน่ง (ขั้นที่รับมาอยู่ในชื่อเสียงตระกูลแล้ว)
export const RENOWN = { community: [0, 1, 2] };
// standing/worth ส่งมาจากผู้เรียก — อยู่ใน life.mjs ซึ่ง import โมดูลนี้ · shame: false = ขั้นก่อนหักป้าย (การ์ดคนเกรง · decisions 1330)
export function renownOf(st, { standing, worth }, { shame = true } = {}) {
  const known = (FAME.office[st.officeTop ?? -1] ?? 0) + (st.flags.national_champion ? 1 : 0) + RENOWN.community[commOwn(st)] + (st.fame ?? 0) * FAME.decay;
  const rich = known > 0 && standing >= FAME.rich ? 1 : 0;
  const broke = (st.bankruptcies > 0 ? 1 : 0) + (worth < 0 ? 1 : 0);
  const marked = shame && (st.flags.caught_fraud || st.shame?.length) ? 1 : 0;
  return Math.max(0, Math.min(FAME.names.length - 1, Math.ceil(known + rich - broke - marked - 0.5)));
}
