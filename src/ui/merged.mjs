// บรรทัดผลที่รวมใต้การ์ดใบเดิมหลังกดปุ่ม (tld 444) — หน้าจอกับตัวนับด่าน 4 ต้องตัดสินจากฟังก์ชันเดียวกัน
// เทียบกับคิวก่อนกดด้วยเนื้อความ ไม่ใช่ตัว object: nextCard/openResult คืนหัวคิวเป็นสำเนาได้
// ใบที่มีตัวเลือก (344) ต้องออกใบของตัวเอง ไม่งั้นปุ่มหายและ T.next โยน error
// loss/survive เป็นเรื่องของคนอื่นหรือความตายเฉียดผ่าน ต้องออกใบแยก
// year = st.age ตอนกด (ไม่ใช่อายุบนใบ: ใบรอดตายประทับก่อนขึ้นปี) · ตัวเลือกที่ไม่มีบรรทัดผลพาไปปีใหม่ ข่าวปีนั้นต้องออกใบของตัวเอง
export function mergedLines(head, queue, before, year) {
  const lines = [];
  for (const c of [head, ...queue]) {
    if (c.kind !== 'result' || c.choices?.length || c.age !== year || c.tag === 'loss' || c.tag === 'survive') break;
    if (before.some((b) => b.kind === c.kind && b.age === c.age && b.text === c.text)) break;
    lines.push(c);
  }
  return lines;
}
