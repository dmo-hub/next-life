// คนที่การ์ดนัดต้องใช้ตายไปก่อน การ์ดจึงไม่ออกตามเงื่อนไขของตัวเอง — แยกจากนัดที่หายเพราะบั๊ก
// อ่าน when.family ของการ์ด ไม่ผูกชื่อสาย: สายที่คนยังอยู่ครบแล้วนัดหาย ต้องยังนับว่าหาย
// ตายปีเดียวกับนัดนับด้วย: stepYear ทอยคนตายก่อนเปิดการ์ดของปีนั้น
export function personGone(st, ev, age) {
  const year = st.birthYear + age;
  const diedBy = (m) => !m.alive && m.diedAge !== null && m.born + m.diedAge <= year;
  const fits = (m, f) => !m.left && !diedBy(m) && m.born <= year && (!f.age || (year - m.born >= f.age[0] && year - m.born <= f.age[1]));
  return (ev?.when?.family ?? []).some((f) => {
    if (f.alive !== true || f.count || f.role === 'parent') return false;
    const all = (st.kin ?? []).filter((m) => m.role === f.role);
    return all.some(diedBy) && !all.some((m) => fits(m, f));
  });
}
