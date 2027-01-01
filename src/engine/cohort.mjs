// เพื่อนรุ่น (tld 06): ชีวิตของเขาเป็นฟังก์ชันล้วนของ seed + id + ปีเกิด + เพศ ตามตัวเลขรุ่นเดียวกัน — ไม่เก็บใน state
// ใช้สายสุ่มของตัวเอง และดึงเลขตามลำดับตายตัว ผลเกมส่วนอื่นจึงไม่ขยับ
// การตายไม่อยู่ที่นี่: เขาเป็นคนใน st.kin ตายตามตารางชีพแบบญาติ ผู้เรียกส่งอายุที่ตัดที่วันตายมาเอง
import { makeRng, mixSeed } from './rng.mjs';

const COHORT_SALT = 0x0c0407;
const NATURE_SALT = 0x0c0707;

// ทศวรรษเกิดของตารางรุ่น · นอกช่วงข้อมูลใช้รุ่นขอบ
export const cohortKey = (table, born) => String(Math.max(table.from, Math.min(table.to, Math.floor(born / 10) * 10)));

const bandAt = (bands, year) => bands.findLast((b) => year >= b.from) ?? bands[0];

// สุ่มดัชนีตามน้ำหนัก ด้วยเลข u ที่ดึงมาแล้ว
function pickWeighted(w, u) {
  let r = u * w.reduce((s, x) => s + x, 0);
  for (let i = 0; i < w.length; i++) {
    r -= w[i];
    if (r < 0) return i;
  }
  return w.findLastIndex((x) => x > 0);
}

// จำนวนลูกของเพื่อนที่เคยแต่งงาน (คนไม่แต่งไม่มีลูก — ผู้เรียกตัดไปแล้ว)
// mean = ลูกเฉลี่ยต่อคนของทั้งรุ่น "รวมคนโสด" · childless = % คนเคยแต่งที่ไม่มีลูก · married = % คนในรุ่นที่เคยแต่ง
// u = เลขสุ่ม [0,1) ตัวเดียว · คืนจำนวนเต็ม ≥ 0
export function childCount({ mean, childless, married }, u) {
  const none = childless / 100;
  if (u < none) return 0;
  // ปรับค่าเฉลี่ยทั้งรุ่นขึ้นเป็นค่าของคนที่มีลูก แล้วปัดขึ้น/ลงสองค่า ค่าเฉลี่ยทั้งรุ่นจึงยังตรงข้อมูล
  const each = mean / (married / 100) / (1 - none);
  const low = Math.floor(each);
  return low + ((u - none) / (1 - none) < each - low ? 1 : 0);
}

// ชีวิตทั้งเส้นของเพื่อน · friend = {id, sex, born}
export function cohortLife(era, seed, friend) {
  const t = era.cohort;
  const rng = makeRng(mixSeed(seed ^ COHORT_SALT, friend.id));
  const [uEdu, uJob, uWed, uWedAge, uDiv, uDivAt, uKids] = Array.from({ length: 7 }, () => rng.next());
  const key = cohortKey(t, friend.born);
  const level = t.eduLevels[pickWeighted(t.education[key][friend.sex], uEdu)];
  const job = t.jobs[pickWeighted(t.occupation[friend.sex][level], uJob)];
  const married = t.everMarried[key][friend.sex];
  let wed = null;
  let divorced = null;
  const kids = [];
  if (uWed * 100 < married) {
    const { years, min } = t.wedSpread;
    const mean = bandAt(t.wedAge, friend.born + 25)[friend.sex];
    wed = Math.max(min, Math.round(mean - years + uWedAge * 2 * years));
    const n = childCount({ mean: t.childrenMean[key], childless: t.childless[key], married }, uKids);
    for (let i = 0; i < n; i++) kids.push(wed + t.birthGap.first + i * t.birthGap.next);
    if (uDiv < bandAt(t.divorce, friend.born + wed).target) {
      // หย่าได้ตั้งแต่ปีถัดจากลูกคนสุดท้าย: ตัดลูกที่เกิดหลังหย่าทิ้งแทน จะทำให้ลูกเฉลี่ยของรุ่นต่ำกว่าข้อมูล
      const from = Math.max(t.divorceAfter.min, n ? kids.at(-1) - wed + 1 : 0);
      const to = Math.max(t.divorceAfter.max, from);
      divorced = wed + from + Math.floor(uDivAt * (to - from + 1));
    }
  }
  return { level, edu: t.eduGroup[level], job, wed, divorced, kids };
}

// นิสัยเพื่อน 1 คำ (tld 07): โอกาสเท่ากันทุกนิสัย (เจ้าของเคาะ) · สายสุ่มแยกจากชีวิตเพื่อน และไม่เก็บใน state — เซฟเก่าได้ค่าเดิมทุกครั้ง
// คืนลำดับใน natures (content/rules/nature.yaml) ซึ่งเป็นลำดับทางของ {นิสัยเพื่อน:…} บนการ์ดด้วย
export const cohortNature = (natures, seed, id) => Math.floor(makeRng(mixSeed(seed ^ NATURE_SALT, id)).next() * Object.keys(natures).length);

// ภาพของเพื่อนตอนอายุ age (ใช้ทั้งการ์ดนัดเจอและตารางหน้าจบ)
export function cohortAt(era, seed, friend, age) {
  const t = era.cohort;
  const life = cohortLife(era, seed, friend);
  const working = age >= t.workFrom[life.level] && age < t.retireAt;
  const grown = age >= t.workFrom[life.level];
  const pay = t.income[friend.born + age <= t.incomeSwitch ? 'early' : 'late'];
  const status = life.wed === null || age < life.wed ? 'single' : life.divorced !== null && age >= life.divorced ? 'divorced' : 'married';
  return {
    edu: grown ? life.edu : null,
    job: grown ? life.job : null,
    working,
    // รายได้เทียบฐาน (ลูกจ้างจบประถม) ของชุดปีนั้น — ไม่ใช่บาทในเกม
    payRatio: working ? pay[friend.sex][t.eduColumn[life.level]] : null,
    status,
    children: life.kids.filter((a) => a <= age).length,
  };
}

// คำบนการ์ดของภาพจาก cohortAt: วลีต่อท้ายชื่อเขาได้ตรง ๆ ("{ชื่อเพื่อนรุ่น}{งานเพื่อนรุ่น}")
export const COHORT_JOB_WORDS = {
  farmer: 'ทำไร่ทำนา', labor: 'รับจ้างทั่วไป', factory: 'ทำงานโรงงาน', craft: 'เป็นช่างฝีมือ', service: 'ค้าขาย', clerk: 'ทำงานสำนักงาน',
  technician: 'เป็นช่างเทคนิค', professional: 'ทำงานวิชาชีพ', manager: 'เป็นผู้บริหาร',
};
export const cohortJobText = (now) => (now.job === null && !now.work ? 'ยังเรียนอยู่' : `${now.working ? '' : 'เคย'}${now.work ?? COHORT_JOB_WORDS[now.job]}`);
export function cohortHomeText({ status, children }) {
  if (status === 'single') return 'ยังโสด';
  const kids = children ? `มีลูก ${children} คน` : status === 'married' ? 'ไม่มีลูก' : '';
  return [status === 'married' ? 'แต่งงานแล้ว' : 'หย่าแล้ว', kids].filter(Boolean).join(' ');
}
