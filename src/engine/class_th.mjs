import { makeRng, mixSeed } from './rng.mjs';
import { stepsOf } from './rank.mjs';

// ชนชั้นไทย (ใบ 43): คิดสดจากสถานะที่มีอยู่ ไม่เก็บช่องใหม่ในเซฟ · จอไม่ขึ้นป้าย การ์ดบอกฐานะเอง
export const DEBT_BOND = 'debt_bond';
export const DEBT_BOND_BIRTH = { cls: 'ยากไร้', p: 0.02, salt: 0x51b0d943 };
// สองขั้นบนของสายยศ · สายบริษัทไม่นับ (decisions 1458) · trade นับเฉพาะอาชีพที่ไต่ 4 ขั้น ขั้นบนสุด
const TOP_TWO = ['gov', 'army', 'police'];
const TRADE_STEPS = 4;
// โต๊ะหน้าอำเภอออกในปีสุ่มหลังเข้าเกณฑ์ (decisions 1488): ทอยรายปี จึงไม่ต้องจดปีที่เลือกลงเซฟ
// รอไม่เกิน 5 ปีจากอายุ 18: ถึง lastAge แล้วออกแน่ คนที่ติดหนี้ตอนโตกว่านั้นได้ปีถัดไปทันที
export const DESK = { p: 1 / 3, lastAge: 23, salt: 0x2d6e1a07, back: [3, 5], backSalt: 0x67a1c3f5 };

const topRank = (st, working) => {
  if (!working || !st.ladder) return false;
  const n = stepsOf(st).length;
  if (TOP_TWO.includes(st.ladder.id)) return st.ladder.rank >= n - 2;
  return st.ladder.id === 'trade' && n === TRADE_STEPS && st.ladder.rank === n - 1;
};
// นายก อบต. ขึ้นไป · ผู้ใหญ่บ้าน/กำนันนับเมื่อชุมชนถึงระดับตำบล (decisions 1409)
const holdsOffice = (st) => !!st.office && (st.office.rank >= 1 || (st.comm?.lvl ?? 0) >= 1);

// นายคน (decisions 90 1289): ตัวกรองเดียวที่การ์ดภาระคนเป็นนายกับลูกน้องใช้ · สายยศตั้งแต่ขั้นที่สาม + ผู้มีอิทธิพล
// สายชาวนา/ค้าขายนับสองขั้นบนของอาชีพที่ไต่ 4 ขั้น · หัวหน้าแรงงานไม่นับ
const BOSS_LADDERS = ['gov', 'army', 'police', 'private'];
const BOSS_RANK = 2;
const bossRank = (st, working) => working && !!st.ladder && st.ladder.rank >= BOSS_RANK
  && (BOSS_LADDERS.includes(st.ladder.id) || (st.ladder.id === 'trade' && stepsOf(st).length === TRADE_STEPS));
export const isBoss = (st, working) => bossRank(st, working) || holdsOffice(st);
// ลูกน้องในความดูแล: ตำแหน่งการเมืองอย่างเดียวไม่ได้ · เงินรายปีเฉพาะขั้นกิจการที่ต่ำกว่าขั้นบนสุด (ขั้นบนได้ชุมชน ไม่ได้รายได้ประจำ)
export const hasCrewPost = bossRank;
export const crewPays = (st, working) => bossRank(st, working) && st.ladder.id === 'trade' && st.ladder.rank < TRADE_STEPS - 1;

// working ให้ผู้เรียกส่งมา — isWorking อยู่ใน life.mjs ซึ่ง import โมดูลนี้
export const thaiStanding = (st, working) => (st.flags?.[DEBT_BOND] ? 'bonded' : topRank(st, working) || holdsOffice(st) ? 'influential' : 'common');

export const debtBondAtBirth = (seed, cls) => cls === DEBT_BOND_BIRTH.cls && makeRng((seed ^ DEBT_BOND_BIRTH.salt) >>> 0).next() < DEBT_BOND_BIRTH.p;
export const deskYear = (st) => st.age >= DESK.lastAge || makeRng(mixSeed(st.seed ^ DESK.salt, st.age)).next() < DESK.p;
// ปีที่โต๊ะกลับมาใช้คีย์แยกจากปีแรก ไม่ดึง st.rng
export const deskBack = (st) => st.age >= st.deskAt + makeRng(mixSeed(st.seed ^ DESK.backSalt, st.deskAt)).int(...DESK.back);
