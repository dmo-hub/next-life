// ร้านบุญท้ายวงปรโลก (tld118): รายการ ราคา เงื่อนไขการซื้อ และผลที่ลงชาติหน้า
// ร้านไม่ดึงเลขสุ่มของโลก — ของเลือกเกิดทับหลังสุ่มครบแล้ว คนที่ไม่ซื้อจึงได้ทายาทเท่าเดิมทุกไบต์

import { CLASSES } from './life.mjs';

// ค่าจอ: ข้อความผ่านการเคาะแล้ว · ลำดับในรายการคือลำดับบนจอ
export const SHOP = [
  { id: 'bless_health', group: 'พร', name: 'เกิดมาแข็งแรง', note: 'ชีวิตเริ่มต้นสูง', price: 4 },
  { id: 'bless_wit', group: 'พร', name: 'หัวไว', note: 'ความรู้เริ่มต้นสูง', price: 4 },
  { id: 'bless_charm', group: 'พร', name: 'คนเอ็นดู', note: 'ความสัมพันธ์เริ่มต้นสูง', price: 3 },
  { id: 'bless_long', group: 'พร', name: 'อายุยืน', note: 'ตายช้าลง', price: 6 },
  { id: 'bless_luck', group: 'พร', name: 'ดวงดี', note: 'เรื่องเสี่ยงมักออกมาดี', price: 5 },
  { id: 'bless_calm', group: 'พร', name: 'ใจเบา', note: 'ความสุขเริ่มต้นสูง', price: 3 },
  { id: 'brahma_still', group: 'พรพรหม', name: 'ใจนิ่ง', note: 'เรื่องร้ายทำให้สุขตกน้อยลง', price: 6 },
  { id: 'birth_sex', group: 'เลือกเกิด', name: 'เลือกเพศ', note: 'หญิงหรือชาย', price: 2, pick: 'sex' },
  { id: 'birth_region', group: 'เลือกเกิด', name: 'เลือกภูมิภาค', note: 'เกิดในภาคที่เลือก', price: 2, pick: 'region', place: true },
  { id: 'birth_province', group: 'เลือกเกิด', name: 'เลือกจังหวัด', note: 'รวมภูมิภาคด้วย', price: 3, pick: 'province', place: true },
  { id: 'birth_near', group: 'เลือกเกิด', name: 'เกิดใกล้คนรู้จัก', note: 'จังหวัดเดิมของชาติก่อน', price: 3, place: true },
  { id: 'birth_class', group: 'เลือกเกิด', name: 'ฐานะดีขึ้น 1 ขั้น', note: 'บ้านที่เกิดมีมากขึ้น', price: 10 },
];
const SHOP_ITEM = Object.fromEntries(SHOP.map((x) => [x.id, x]));
export const SHOP_LEAVE = 'ไปเกิด';
export const SHOP_TEXT = 'ก่อนไปเกิด เอาแต้มบุญไปแลกอะไรติดตัวได้';

// ขนาดผลพร: ค่าชั่วคราวรอเจ้าของเลือกจากผลวัด ยกเว้นใจนิ่ง (สุขที่เสียลดครึ่ง)
export const BLESS = { health: 10, knowledge: 10, relations: 10, happiness: 10, long: 0.85, luck: 1.2, calm: 0.5 };
const START_STAT = { bless_health: 'health', bless_wit: 'knowledge', bless_charm: 'relations', bless_calm: 'happiness' };
const LIFELONG = { bless_long: 'long', bless_luck: 'luck', brahma_still: 'calm' };

// ปิดร้านใช้กับด่านเทียบชีวิตเท่านั้น (ต้องต่างจากฐาน 0)
let shopOn = true;
export const setShop = (on) => { shopOn = on; };
export const shopOpen = (af) => shopOn && !!af.loop;

const shopOwned = (af, id) => (af.bought ?? []).find((b) => b.id === id);
// ของที่กำหนดที่เกิดซื้อได้อย่างเดียวต่อรอบ
const shopPlaceTaken = (af, item) => !!item.place && (af.bought ?? []).some((b) => SHOP_ITEM[b.id].place);
const shopOffered = (af, item) => (item.group !== 'เลือกเกิด' || af.path === 'reborn') && (item.group !== 'พรพรหม' || af.loop.realm === 'brahma');

// แถวที่ขึ้นจอ: ซื้อแล้ว/ปิด = เห็นแต่กดไม่ได้ · แต้มไม่พอ = ไม่ขึ้น
export function shopRows(af) {
  const points = af.points ?? 0;
  return SHOP.filter((x) => shopOffered(af, x)).flatMap((x) => {
    const got = shopOwned(af, x.id);
    const closed = !got && shopPlaceTaken(af, x);
    if (!got && !closed && x.price > points) return [];
    return [{ ...x, ...(got && { got: true, ...(got.value && { value: got.value }) }), ...(closed && { closed: true }) }];
  });
}

// ตัวเลือกของจอเลือกย่อย
export function shopValues(af, pick) {
  const regions = af.st.content.era.birth.regions;
  if (pick === 'sex') return ['หญิง', 'ชาย'];
  if (pick === 'region') return regions.map((r) => r.name);
  return regions.flatMap((r) => r.provinces.map((p) => p.name));
}

export function buyShopItem(af, id, chosen) {
  const item = SHOP_ITEM[id];
  if (!item || !shopOffered(af, item) || shopOwned(af, id) || shopPlaceTaken(af, item) || item.price > (af.points ?? 0)) throw new Error('ซื้อรายการนี้ไม่ได้');
  // ตัวขับที่กดเลขปุ่มเฉย ๆ (บอท ด่าน) ไม่ส่งค่ามา = ใช้ค่าของชาตินี้
  const value = item.pick ? chosen ?? af.st[item.pick] : null;
  if (item.pick && !shopValues(af, item.pick).includes(value)) throw new Error('ต้องเลือกค่าของรายการนี้');
  af.points -= item.price;
  (af.bought ??= []).push({ id, ...(item.pick && { value }) });
}

// ทับผลลงบนทายาทที่สร้างเสร็จแล้ว · ไม่ซื้อ = คืนตัวเดิม
export function applyShop(af, heir) {
  if (!af.bought?.length) return heir;
  const regions = af.st.content.era.birth.regions;
  const out = { ...heir, bonus: { ...heir.bonus } };
  const place = (name) => {
    const r = regions.find((x) => x.name === name);
    out.region = { name: r.name, ses: r.ses };
  };
  for (const { id, value } of af.bought) {
    if (START_STAT[id]) out.bonus[START_STAT[id]] += BLESS[START_STAT[id]];
    else if (LIFELONG[id]) out.bless = { ...out.bless, [LIFELONG[id]]: BLESS[LIFELONG[id]] };
    else if (id === 'birth_sex') out.sex = value;
    else if (id === 'birth_region') {
      place(value);
      out.province = null;
    } else if (id === 'birth_province') {
      place(regions.find((r) => r.provinces.some((p) => p.name === value)).name);
      out.province = value;
    } else if (id === 'birth_near') {
      place(af.st.region);
      out.province = af.st.province;
    } else if (id === 'birth_class') {
      out.cls = CLASSES[Math.min(CLASSES.length - 1, CLASSES.indexOf(out.cls) + 1)];
    }
  }
  return out;
}
