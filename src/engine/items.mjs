// กระเป๋าใบเดียวของสองโลก (world-overlap 24): ชีวิตไทยถือที่ st.items ชาติต่างโลกถือที่ isk.items รูปเดียวกัน · ไม่ดึงเลขสุ่มทุกตัว
// reg = content.items (ทะเบียน content/rules/items.yaml)
export const emptyItems = (reg) => ({ wear: Object.fromEntries(Object.keys(reg.slots).map((k) => [k, null])), bag: [], cap: reg.cap });
// ของทุกชิ้นที่ถือ: ที่สวมตามลำดับช่อง แล้วของในเป้ — ลำดับนี้คือเลขปุ่มเลือกของที่พกในเซฟ
export const itemIds = (it) => (it ? [...Object.values(it.wear).filter(Boolean), ...it.bag] : []);
// ลงช่องชนิดตรงถ้าว่าง ไม่งั้นเข้าเป้ · คืน 'wear' | 'bag' | null (เป้เต็ม ผู้เรียกขายชิ้นใหม่เอง)
// ของบำรุง (ใบ 197): ชิ้นที่บวกมากกว่าขึ้นสวมแทน — 'swap' ชิ้นเก่าลงเป้ · 'swap-sold' เป้เต็ม ผู้เรียกขายชิ้นเก่า (อ่านชิ้นเก่าจากช่องก่อนเรียก)
export function placeItem(reg, it, id) {
  const { slot, yearly } = reg.list[id];
  if (slot && !it.wear[slot]) {
    it.wear[slot] = id;
    return 'wear';
  }
  const old = slot && it.wear[slot];
  if (old && yearly && yearly.health > reg.list[old].yearly.health) {
    it.wear[slot] = id;
    if (it.bag.length >= it.cap) return 'swap-sold';
    it.bag.push(old);
    return 'swap';
  }
  if (it.bag.length >= it.cap) return null;
  it.bag.push(id);
  return 'bag';
}
export function packItems(reg, ids) {
  const it = emptyItems(reg);
  for (const id of ids) placeItem(reg, it, id);
  return it;
}
