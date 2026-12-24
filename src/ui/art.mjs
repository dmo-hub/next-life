// ภาพประกอบวาดด้วยโค้ด (B56): ข้อมูลรูปทรงล้วน ไม่แตะ DOM — จอวาดเป็น SVG ภาพแชร์วาดด้วย Path2D จากชุดเดียวกัน
// ทุกชิ้นเป็น path สตริงเดียวต่อชิ้น { d, fill, stroke, w } เพราะ Path2D รับสตริง path ของ SVG ได้ตรง ๆ
// สีตายตัวทุกธีม (เจ้าของเคาะ): แผ่นรักดำ+ทอง · ธีมสว่างก็เป็นแผ่นเข้มเหมือนกรอบภาพบนพื้นขาว
// ชื่อระดับบนสุดขึ้นต้น ART/art ทั้งหมด — build ต่อทุกโมดูลเป็นสคริปต์เดียว ชื่อซ้ำกับแกนหรือ app.mjs จะพังทั้งหน้า

export const ART_INK = { lacquer: '#17110D', lacquer2: '#221912', gold: '#D9B45A', gold2: '#F0D78C', cream: '#EFE3C2', bronze2: '#8A6D3B' };
const ART_LINE = { stroke: ART_INK.gold, w: 1.6 };

const artCirc = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
// คลื่นต่อเนื่องจาก x0 ถึง x1 — ใช้ทั้งน้ำท่วม คลื่นยักษ์ และพายุ
const artWave = (x0, x1, y, step, amp) => {
  let d = `M${x0} ${y}q${step / 2} ${-amp} ${step} 0`;
  for (let x = x0 + step; x + step <= x1; x += step) d += `t${step} 0`;
  return d;
};
const artLine = (d, extra) => ({ d, ...ART_LINE, ...extra });
const artFill = (d, fill = ART_INK.gold2) => ({ d, fill });

// กรอบแผ่นภาพยุค: ขอบทองคู่ + ลายกนกม้วนที่มุม (ลายไทยทองบนพื้นเข้ม)
export const ERA_ART_W = 200, ERA_ART_H = 80;
export const ERA_FRAME = [
  { d: `M0 0h${ERA_ART_W}v${ERA_ART_H}h-${ERA_ART_W}z`, fill: ART_INK.lacquer2 },
  artLine(`M4 4h${ERA_ART_W - 8}v${ERA_ART_H - 8}h-${ERA_ART_W - 8}z`, { w: 1.2 }),
  artLine(`M7 7h${ERA_ART_W - 14}v${ERA_ART_H - 14}h-${ERA_ART_W - 14}z`, { stroke: ART_INK.bronze2, w: 0.6 }),
  artLine('M10 22q0-12 12-12q-6 3-6 8q0 4 4 4q3 0 3-3', { w: 1 }),
  artLine(`M${ERA_ART_W - 10} 22q0-12-12-12q6 3 6 8q0 4-4 4q-3 0-3-3`, { w: 1 }),
  artLine(`M10 ${ERA_ART_H - 22}q0 12 12 12q-6-3-6-8q0-4 4-4q3 0 3 3`, { w: 1 }),
  artLine(`M${ERA_ART_W - 10} ${ERA_ART_H - 22}q0 12-12 12q6-3 6-8q0-4-4-4q-3 0-3 3`, { w: 1 }),
];
// บนจอ ภาพยุคและฉากใช้สีธีม (ใบ 350): ตัดแผ่นกรอบออก แล้วชี้สีประจำชิ้นไปที่ตัวแปรธีม · ตัวข้อมูลยังเป็นรักดำทองให้ภาพโซเชียล (og-image) กับพื้นหลังจางใช้ต่อ
const ART_THEME_STROKE = { [ART_INK.gold]: 'var(--ink)', [ART_INK.gold2]: 'var(--ink)', [ART_INK.cream]: 'var(--ink2)', [ART_INK.bronze2]: 'var(--rule)', [ART_INK.lacquer2]: 'var(--paper)' };
const ART_THEME_FILL = { [ART_INK.gold]: 'var(--red)', [ART_INK.gold2]: 'var(--red)', [ART_INK.cream]: 'var(--ink2)', [ART_INK.bronze2]: 'var(--rule)', [ART_INK.lacquer2]: 'var(--paper)' };
export const artThemed = (parts) => parts.slice(ERA_FRAME.length).map((p) => ({
  d: p.d,
  ...(p.fill && { fill: ART_THEME_FILL[p.fill] ?? p.fill }),
  ...(p.stroke && { stroke: ART_THEME_STROKE[p.stroke] ?? p.stroke, w: p.w }),
}));
const ART_GROUND = artLine('M26 66H174', { stroke: ART_INK.bronze2, w: 1 });
const artBarrel = (x, y) => artLine(`M${x} ${y}h18v28h-18zM${x} ${y + 8}h18M${x} ${y + 20}h18`);
const artCar = (x) => [artLine(`M${x} 60h28v-7l-6-6h-15l-7 6zM${x + 9} 47v6`), artLine(artCirc(x + 7, 61, 3), { w: 1.2 }), artLine(artCirc(x + 21, 61, 3), { w: 1.2 })];
const artUp = (x) => artLine(`M${x} 60V24M${x - 7} 31l7-7l7 7`, { stroke: ART_INK.cream });
const artVirus = (cx, cy, r) => {
  const spikes = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4, x1 = cx + Math.cos(a) * r, y1 = cy + Math.sin(a) * r, x2 = cx + Math.cos(a) * (r + 6), y2 = cy + Math.sin(a) * (r + 6);
    return `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }).join('');
  const knobs = Array.from({ length: 8 }, (_, i) => artCirc(+(cx + Math.cos((i * Math.PI) / 4) * (r + 7)).toFixed(1), +(cy + Math.sin((i * Math.PI) / 4) * (r + 7)).toFixed(1), 1.6)).join('');
  return [artLine(artCirc(cx, cy, r)), artLine(spikes, { w: 1.2 }), artFill(knobs), artFill(artCirc(cx - 3, cy - 2, 1.6) + artCirc(cx + 4, cy + 3, 1.3), ART_INK.gold)];
};
const artHouse = (x, base, s = 1) => artLine(`M${x} ${base}v${-14 * s}l${12 * s} ${-10 * s}l${12 * s} ${10 * s}v${14 * s}zM${x + 9 * s} ${base}v${-7 * s}h${6 * s}v${7 * s}`);

const artPerson = (x, base, s = 1) => [
  artLine(artCirc(x, base - 16 * s, 3 * s), { w: 1.2 }),
  artLine(`M${x} ${base - 13 * s}v${7 * s}l${-3 * s} ${6 * s}M${x} ${base - 6 * s}l${3 * s} ${6 * s}M${x - 4 * s} ${base - 10 * s}h${8 * s}`, { w: 1.2 }),
];
const artFlame = (x, y) => artFill(`M${x} ${y}c3 4 4 7 0 9c-4-2-3-5 0-9z`);
const artBox = (x, y, w, h) => artLine(`M${x} ${y}h${w}v${h}h${-w}zM${x + w / 2} ${y}v${h * 0.4}`, { w: 1.2 });
const artBag = (x, y) => artLine(`M${x} ${y}h12q2 0 2 3t-2 3h-12q-2 0-2-3t2-3z`, { w: 1 });
const artFish = (x, y) => [artFill(`M${x} ${y}q8-6 16 0q-8 6-16 0zM${x} ${y}l-5-4v8z`), artFill(artCirc(x + 12, y - 1, 0.9), ART_INK.lacquer2)];
const artPlane = (x, y) => artLine(`M${x} ${y}h26q6 0 8 3q-2 3-8 3h-26zM${x + 4} ${y}l-4-8h4l6 8M${x + 12} ${y + 3}l6 8h4l-2-8`, { w: 1.2 });
const artPalm = (x, base) => [artLine(`M${x} ${base}q-2-18 8-32`, { w: 2 }), artLine(`M${x + 8} ${base - 32}q-12-4-18 6M${x + 8} ${base - 32}q12-6 18 4M${x + 8} ${base - 32}q-4-10-14-10`)];
const artStilt = (x) => artLine(`M${x - 2} 40l14-12l14 12zM${x} 40v12h24v-12M${x + 2} 52v10M${x + 22} 52v10M${x + 9} 52v-7h6v7`, { w: 1.2 });
const artWheel = (cx, cy, r) => artLine(artCirc(cx, cy, r), { w: 1.2 });

// ยุคละภาพเดียว ใช้กับทุกการ์ดของยุคนั้น — คีย์ตาม id เหตุการณ์ใน data/era-events.json
const ERA_SCENES = {
  oil_crisis_1: [ART_GROUND, artBarrel(56, 38), artBarrel(78, 38), artBarrel(67, 10), artFill('M128 18c0 0-11 15-11 24a11 11 0 0 0 22 0c0-9-11-24-11-24z'), artUp(158)],
  oil_crisis_2: [ART_GROUND, artLine('M56 66V26h24v40zM61 32h14v10h-14zM80 36h6v20q0 5-4 5'), artLine('M82 60h-6', { w: 1.2 }), ...artCar(104), ...artCar(140), artUp(36)],
  typhoon_gay: [
    artLine('M100 38m-3 0a3 3 0 1 1 6 0a7 7 0 1 1-14 0a11 11 0 1 1 22 0a15 15 0 1 1-30 0'),
    artLine('M28 24h26M34 32h22M140 22l-6 10M152 22l-6 10M164 22l-6 10M146 36l-6 10M158 36l-6 10', { stroke: ART_INK.cream, w: 1.2 }),
    artLine(artWave(24, 176, 64, 16, 7)),
  ],
  tom_yum_kung: [
    artLine('M30 16V64H112', { stroke: ART_INK.bronze2, w: 1 }),
    artLine('M34 24l14 6l12-4l14 20l12-3l16 16M96 52l6 7l-9 1', { stroke: ART_INK.cream }),
    artLine(artCirc(148, 38, 15)),
    artLine(artCirc(148, 38, 11), { w: 0.8 }),
    artLine('M145 30v16M145 30h4a4 4 0 0 1 0 8h-4m4 0a4 4 0 0 1 0 8h-4M147 27v22', { w: 1.3 }),
    artLine(artCirc(124, 22, 4) + artCirc(172, 58, 4), { w: 1.2 }),
    artLine('M124 12v4M172 48v4', { stroke: ART_INK.cream, w: 1 }),
  ],
  sars: [
    artLine(artCirc(76, 38, 17)),
    { d: 'M62 38q14 8 28 0v9q-14 9-28 0z', fill: ART_INK.cream },
    artLine('M62 40l-5-6M90 40l5-6', { w: 1 }),
    artFill(artCirc(70, 32, 1.6) + artCirc(82, 32, 1.6), ART_INK.gold2),
    artLine('M136 16v32', { w: 4 }),
    artFill(artCirc(136, 54, 6)),
    artLine('M142 22h4M142 30h4M142 38h4', { stroke: ART_INK.cream, w: 1 }),
    ...artVirus(166, 26, 5),
  ],
  tsunami: [
    artLine('M24 66C46 66 52 22 92 18C122 15 130 40 114 46C104 50 98 40 106 36'),
    artLine('M40 66C58 64 66 34 92 30M58 66C70 62 78 44 96 42', { stroke: ART_INK.cream, w: 1.1 }),
    artLine('M160 66q-5-20 2-38', { w: 2 }),
    artLine('M162 28q-14-4-20 6M162 28q14-6 22 4M162 28q-6-12-16-12M162 28q8-12 18-10'),
    artLine(artWave(122, 180, 66, 12, 4), { stroke: ART_INK.bronze2, w: 1 }),
  ],
  global_financial_crisis: [
    ART_GROUND,
    artLine('M34 66V40h16v26M54 66V28h18v38M76 66V46h14v20M118 66V32h16v34M138 66V44h20v22'),
    artFill('M58 34h3v3h-3zM65 34h3v3h-3zM58 42h3v3h-3zM122 38h3v3h-3zM128 38h3v3h-3zM122 46h3v3h-3z', ART_INK.gold),
    artLine('M26 18l30 10l20-6l30 22l24-4l34 18M164 52l2 7l-8 1', { stroke: ART_INK.cream }),
  ],
  great_flood: [
    artHouse(46, 54, 1.1),
    artHouse(108, 54),
    artLine('M150 50h26l-4 6h-18zM162 50v-10M159 44h6', { w: 1.3 }),
    artFill(artCirc(162, 37, 2.5)),
    artLine(artWave(24, 176, 56, 12, 4), { stroke: ART_INK.cream, w: 1.2 }),
    artLine(artWave(24, 176, 64, 12, 4)),
  ],
  covid19: [
    ART_GROUND,
    ...artVirus(70, 36, 13),
    artLine('M120 66V42l20-16l20 16v24zM133 66V52h14v14'),
    artLine('M128 46h6v-6M152 46h-6v-6', { stroke: ART_INK.cream, w: 1 }),
    artFill(artCirc(140, 40, 2.2)),
  ],
  aids_first_case: [
    ART_GROUND,
    artLine('M40 66V36l20-14l20 14v30zM54 66V50h12v16'),
    artLine('M100 20h40v34h-40zM108 30h24M108 38h24M108 46h14', { w: 1.2 }),
    artFill(artCirc(166, 36, 5)),
    artLine('M160 66V46q6-4 12 0v20', { w: 1.2 }),
  ],
  aids_idu_wave: [
    ART_GROUND,
    artLine('M30 66V30h30v36M38 40h14M38 48h14'),
    ...artVirus(100, 38, 9),
    artLine('M136 66V36h26v30M142 44h14', { stroke: ART_INK.cream, w: 1.2 }),
    artLine('M170 28v16M162 36h16', { w: 2 }),
  ],
  kathun_landslide: [
    artLine('M24 66L70 24L108 40L176 66', { stroke: ART_INK.bronze2 }),
    artLine('M70 24C78 40 70 54 56 62M92 34C98 46 90 56 80 64', { stroke: ART_INK.cream, w: 1.2 }),
    artFill('M96 54l8-4l6 6l-6 6zM112 58l6-3l5 5l-7 3z'),
    artHouse(136, 64, 0.9),
    artLine(artWave(24, 176, 70, 12, 3), { stroke: ART_INK.bronze2, w: 1 }),
  ],
  mobile_phone_boom: [
    ART_GROUND,
    artLine('M44 66V16M36 66h16M38 30l6-6l6 6M36 42l8-8l8 8'),
    artLine('M60 24q8 6 0 14M68 20q12 10 0 22', { stroke: ART_INK.cream, w: 1.2 }),
    artLine('M110 18h30q4 0 4 4v42q0 4-4 4h-30q-4 0-4-4V22q0-4 4-4zM112 26h26v22h-26zM119 56h12', { w: 1.2 }),
    artFill(artCirc(125, 37, 3), ART_INK.gold),
    artLine('M156 30q8 8 0 18M164 26q12 12 0 26', { stroke: ART_INK.cream, w: 1.2 }),
  ],
  aids_condom_campaign: [
    ART_GROUND,
    artLine('M30 62V18h56v44zM36 24h44M36 32h30', { w: 1.2 }),
    artFill('M50 42h16v14h-16z', ART_INK.cream),
    artLine('M108 50q0-10 8-10t8 10q0 8-8 8t-8-8zM124 50h12', { w: 1.2 }),
    ...artPerson(150, 66, 1.4),
    artLine('M164 40h14M171 33v14', { stroke: ART_INK.cream, w: 1.6 }),
  ],
  toy_factory_fire: [
    ART_GROUND,
    artLine('M40 66V34h60v32M46 66V46h14v20M72 66V46h14v20'),
    artFlame(56, 24), artFlame(76, 20), artFlame(90, 26),
    artLine('M110 30q8-6 6-14q10 6 6 16M118 24q8-6 4-14', { stroke: ART_INK.cream, w: 1.2 }),
    artLine('M132 66V50h20v16M138 58h8', { w: 1.2 }),
    artBox(160, 46, 14, 20),
  ],
  hotel_collapse: [
    ART_GROUND,
    artLine('M36 66V22h40v14l-6 8v22M40 30h8M56 30h8M40 40h8M40 50h8'),
    artLine('M84 66l10-10l12 6l10-14l14 10l12-2l12 10', { stroke: ART_INK.cream }),
    artFill('M96 62l6-4l6 4zM120 62l6-4l6 4z'),
    artLine('M150 40l10-8l8 8M156 66V46', { w: 1.2 }),
    artLine('M60 12v6M70 14l-2 5M50 14l2 5', { stroke: ART_INK.cream, w: 1 }),
  ],
  asian_games_bangkok: [
    ART_GROUND,
    artLine('M30 66V44q0-12 14-12h112q14 0 14 12v22M44 66V50h112v16'),
    artLine('M60 50V38M80 50V38M100 50V38M120 50V38M140 50V38', { stroke: ART_INK.cream, w: 1 }),
    artLine('M70 20a8 8 0 1 0 0.01 0M90 20a8 8 0 1 0 0.01 0M110 20a8 8 0 1 0 0.01 0M80 26a8 8 0 1 0 0.01 0M100 26a8 8 0 1 0 0.01 0', { w: 1.1 }),
    artFill(artCirc(166, 16, 3), ART_INK.gold),
  ],
  bts_opening: [
    ART_GROUND,
    artLine('M20 30h160M20 36h160', { stroke: ART_INK.cream, w: 1.2 }),
    artLine('M40 36V66M100 36V66M160 36V66', { w: 2 }),
    artLine('M54 26h44q4 0 4 4v6H50v-6q0-4 4-4zM58 26v10M70 26v10M82 26v10M94 26v10', { w: 1.2 }),
    artFill(artCirc(60, 34, 1) + artCirc(94, 34, 1), ART_INK.gold),
    artLine('M120 66V46h30v20M128 54h14', { stroke: ART_INK.bronze2, w: 1 }),
  ],
  internet_commercial: [
    ART_GROUND,
    artLine('M50 20h60v34h-60zM56 26h48v22h-48zM70 54v8h20v-8M62 62h36'),
    artLine('M64 34h20M64 40h30', { stroke: ART_INK.cream, w: 1 }),
    artLine(artCirc(150, 36, 14), { w: 1.2 }),
    artLine('M136 36h28M150 22q-8 14 0 28M150 22q8 14 0 28', { stroke: ART_INK.cream, w: 1 }),
    artLine('M112 36h22', { stroke: ART_INK.bronze2, w: 1 }),
  ],
  avian_flu: [
    ART_GROUND,
    artLine('M30 66V44l14-10l14 10v22M44 66V54h6v12'),
    artLine('M86 56q10-18 24-10q6-4 10 2l6 0l-4 4q-2 12-14 14q-14 2-22-10zM116 46l-4-2', { w: 1.3 }),
    artFill(artCirc(118, 48, 1), ART_INK.gold),
    ...artVirus(160, 30, 6),
    artLine('M140 60h30', { stroke: ART_INK.bronze2, w: 1 }),
  ],
  suvarnabhumi_opening: [
    ART_GROUND,
    artLine('M24 66h152'),
    artLine('M30 52h140v14M30 52q0-12 20-12h100q20 0 20 12', { w: 1.2 }),
    artLine('M70 40V18h16v22M62 18h32', { w: 1.2 }),
    artPlane(112, 22),
    artLine('M104 28q-12 4-24 12', { stroke: ART_INK.cream, w: 1 }),
    artLine('M36 58h8M52 58h8M68 58h8M84 58h8M100 58h8M116 58h8M132 58h8M148 58h8', { stroke: ART_INK.cream, w: 1 }),
  ],
  pm25_haze: [
    artLine(artWave(20, 180, 20, 8, 5), { stroke: ART_INK.cream, w: 1.2 }),
    artLine(artWave(20, 180, 32, 8, 5), { stroke: ART_INK.bronze2, w: 1.2 }),
    ART_GROUND,
    artLine('M30 66V48h18v18M60 66V36h22v30M92 66V44h16v22M124 66V30h24v36M156 66V46h16v20'),
    artLine('M64 42h6M64 50h6M128 38h8M128 46h8', { stroke: ART_INK.cream, w: 1 }),
    artLine(artCirc(100, 17, 5), { stroke: ART_INK.cream, w: 1 }),
  ],
};

export function eraArt(id) {
  const scene = ERA_SCENES[id];
  return scene ? [...ERA_FRAME, ...scene] : null;
}


// สมุดภาพบ้านเมือง (B130): ภาพละช่อง ปลดตามวัยที่เจอการ์ดของเหตุการณ์ หรือการ์ดตามมา (sp) · กรอบเดียวกับภาพยุค
// [ช่อง, ป้ายช่อง, คำบรรยายภาพ, รูปทรง] · ภาพหลักของเหตุการณ์คือภาพยุคเดิม ไม่อยู่ในรายการนี้
export const ERA_PICS = {
  oil_crisis_2: [
    ['kid', 'วัยเด็ก', 'ตะเกียงบนโต๊ะกินข้าว ไฟดับทั้งซอย', [
      artLine('M40 52h70M46 52v14M104 52v14'),
      artLine('M48 52q5 5 10 0M92 52q5 5 10 0', { w: 1.2 }),
      artLine('M68 52h14l-2-4h-10zM70 48q-3-8 2-14h6q5 6 2 14zM70 34q5-8 10 0', { w: 1.2 }),
      artFlame(75, 37),
      artLine('M60 32l-5-3M90 32l5-3M75 26v-5', { stroke: ART_INK.cream, w: 1 }),
      artHouse(130, 66), artHouse(156, 66, 0.8),
      artFill('M168 14a7 7 0 1 0 6 11a6 6 0 1 1-6-11z', ART_INK.cream),
    ]],
    ['adult', 'วัยทำงาน', 'ประตูโรงงานติดป้ายลดกะ', [
      ART_GROUND,
      artLine('M30 66V40l14-10v10l14-10v10l14-10v10l14-10V66M92 66V20h8v46'),
      artLine('M110 66V44h56v22M118 44v22M126 44v22M134 44v22M142 44v22M150 44v22M158 44v22', { w: 1.2 }),
      { d: 'M118 28h40v13h-40z', fill: ART_INK.cream },
      { d: 'M122 32h32M122 37h20', stroke: ART_INK.lacquer2, w: 1.4 },
    ]],
    ['old', 'วัยชรา', 'บิลค่าไฟกับเทียนบนหิ้ง', [
      artLine('M36 38h86M44 38v6M114 38v6', { stroke: ART_INK.bronze2 }),
      artLine('M54 38v-14h6v14z', { w: 1.2 }), artFlame(57, 15),
      { d: 'M78 38l4-22h24l-4 22z', fill: ART_INK.cream },
      { d: 'M85 22h15M84 27h13M83 32h8', stroke: ART_INK.lacquer2, w: 1.2 },
      artFill('M152 16l-12 22h10l-6 22l16-28h-10l6-16z'),
      ART_GROUND,
      artLine('M58 66v-12h20v12M58 62h20M58 58h20', { w: 1.2 }),
    ]],
    ['sp', 'พิเศษ · นาผืนเก่า', 'ทุ่งนากับควาย คนกลับบ้านทำนา', [
      ART_GROUND,
      artLine([30, 42, 54, 66, 78].map((x) => `M${x} 66v-8M${x} 61l-4-4M${x} 61l4-4`).join(''), { w: 1 }),
      ...artPerson(98, 66), artFill('M91 50l7-5l7 5z'),
      artLine('M122 44h30q6 0 6 6v4q0 4-4 4h-32q-4 0-4-4v-4q0-6 4-6zM126 58v8M134 58v8M146 58v8M154 58v8M152 44l10-2q4 4 0 10h-6M160 42q6-6 12-2M122 46q-4 4-2 10'),
      artFill(artCirc(40, 22, 6), ART_INK.gold),
    ]],
  ],
  typhoon_gay: [
    ['kid', 'วัยเด็ก', 'หลังคาสังกะสีปลิวกลางลม', [
      ART_GROUND,
      artLine('M40 66V42h36v24M52 66V54h10v12'),
      artLine('M88 30l30-10l4 8l-30 10z'),
      artLine('M94 28l3 7M101 26l3 7M108 23l3 7M115 21l3 7', { w: 0.8 }),
      artLine('M130 30q16-4 30 2M126 42q20-4 42 2M134 54q14-2 28 2', { stroke: ART_INK.cream, w: 1.2 }),
    ]],
    ['adult', 'วัยทำงาน', 'เรือประมงคว่ำบนหาด', [
      artLine('M24 60q70-8 152 2', { stroke: ART_INK.bronze2, w: 1 }),
      artLine(artWave(24, 72, 66, 12, 4), { stroke: ART_INK.cream, w: 1.2 }),
      artLine('M68 56q30-22 62 0zM99 45v-6M130 56l6-3'),
      ...artPalm(154, 62),
      artLine('M30 22h24M36 30h20', { stroke: ART_INK.cream, w: 1.2 }),
    ]],
  ],
  tom_yum_kung: [
    ['kid', 'วัยเด็ก', 'กล่องย้ายบ้านหน้าห้องแถว', [
      ART_GROUND,
      artLine('M30 66V26h90v40M60 26v40M90 26v40'),
      artLine('M34 46h22M34 51h22M34 56h22M34 61h22M64 46h22M64 51h22M64 56h22M64 61h22', { stroke: ART_INK.bronze2, w: 0.8 }),
      artLine('M34 30h22v8h-22zM64 30h22v8h-22zM94 30h22v8h-22z', { w: 1 }),
      artBox(128, 50, 20, 16), artBox(150, 50, 20, 16), artBox(139, 34, 20, 16),
    ]],
    ['adult', 'วัยทำงาน', 'เปิดท้ายขายของมือสอง', [
      ART_GROUND,
      artLine('M36 60V48h40v12M76 60V40h14l10 10v10zM36 60l-10 4'),
      artWheel(48, 61, 4), artWheel(90, 61, 4),
      artLine('M42 48v-8h12v8M56 48v-6h14v6', { w: 1 }),
      artLine('M120 66v-14M114 52h12l-3-7h-6zM134 66v-4h-2v-14h22v14h-2v4zM134 52h14v8h-14z', { w: 1.2 }),
      { d: 'M158 40l8-8h8v8l-8 8z', fill: ART_INK.cream },
      artFill(artCirc(170, 36, 1.4), ART_INK.lacquer2),
    ]],
    ['old', 'วัยชรา', 'สร้อยทองบนตาชั่งร้านทอง', [
      artLine('M24 66h152', { stroke: ART_INK.bronze2, w: 1 }),
      artLine('M100 64V22M86 64h28M70 26h60M72 26l-6 18M72 26l6 18M128 26l-6 18M128 26l6 18M62 44q10 6 20 0zM118 44q10 6 20 0z'),
      artFill(artCirc(100, 22, 2.2)),
      artFill([66, 70, 74, 78, 68, 76].map((x, i) => artCirc(x, i < 4 ? 42 : 39, 1.8)).join('')),
      artFill('M124 42h6v-4h-6zM131 42h5v-3h-5z', ART_INK.gold),
    ]],
  ],
  sars: [
    ['kid', 'วัยเด็ก', 'ปรอทวัดไข้กับหน้ากาก', [
      artLine('M60 56l38-28', { w: 4 }),
      artFill(artCirc(57, 58, 5)),
      artLine('M72 42l3 3M80 36l3 3M88 30l3 3', { stroke: ART_INK.cream, w: 1 }),
      { d: 'M112 34q20-8 40 0v14q-20 10-40 0z', fill: ART_INK.cream },
      { d: 'M114 39q18-6 36 0M114 45q18-6 36 0', stroke: ART_INK.lacquer2, w: 1 },
      artLine('M112 36q-8 5 0 12M152 36q8 5 0 12', { w: 1.2 }),
    ]],
    ['adult', 'หนุ่มสาว', 'สนามบินว่าง เครื่องบินจอดเรียง', [
      ART_GROUND,
      artPlane(28, 52), artPlane(68, 52), artPlane(108, 52),
      artLine('M158 66V32h-4l4-10h12l4 10h-4v34', { w: 1.2 }),
      artLine('M40 22q4-6 10-2q6-4 10 2z', { stroke: ART_INK.cream, w: 1 }),
    ]],
  ],
  tsunami: [
    ['kid', 'วัยเด็ก', 'ทะเลถอย ปลาดิ้นบนทราย', [
      artLine(artWave(24, 176, 24, 12, 3), { stroke: ART_INK.cream, w: 1.2 }),
      artLine('M24 38q76-6 152 0', { stroke: ART_INK.bronze2, w: 1 }),
      ...artFish(44, 52), ...artFish(84, 60), ...artFish(118, 48), ...artFish(146, 60),
      artLine('M66 46q3-3 6 0M104 62q3-3 6 0', { w: 1 }),
    ]],
    ['adult', 'วัยทำงาน', 'ป้ายเส้นทางหนีคลื่น', [
      ART_GROUND,
      artLine('M70 66V36'),
      { d: 'M44 16h52v20h-52z', fill: ART_INK.cream },
      { d: 'M50 30q4-6 8 0t8 0M72 32l12-8M78 24h6v6', stroke: ART_INK.lacquer2, w: 1.4 },
      artLine('M96 60l24-12M114 46l6 2l-2 6', { stroke: ART_INK.cream }),
      artLine('M120 66q20-36 56-40'),
    ]],
    ['sp', 'พิเศษ · นายหน้าเคาะประตู', 'บังกะโลริมหาดสร้างใหม่', [
      artLine(artWave(24, 176, 66, 12, 3), { stroke: ART_INK.bronze2, w: 1 }),
      artStilt(36), artStilt(74),
      artLine('M118 62V30h24v32M118 40h24M118 50h24M118 30l24 10M118 40l24 10', { w: 1 }),
      ...artPalm(160, 62),
    ]],
  ],
  global_financial_crisis: [
    ['kid', 'วัยเด็ก', 'ขนมทำเองในกล่องส่งของ', [
      ART_GROUND,
      artFill(artCirc(70, 44, 5) + artCirc(84, 42, 5) + artCirc(98, 44, 5), ART_INK.gold),
      artLine('M60 46h50v20h-50zM60 46l-8-10M110 46l8-10M85 46v20'),
      artLine('M134 22h22v40h-22zM142 58h6', { w: 1.2 }),
      artFill('M139 30h12v7h-8l-4 3z'),
    ]],
    ['adult', 'วัยทำงาน', 'กล่องของบนโต๊ะทำงานว่าง', [
      ART_GROUND,
      artLine('M36 54h94M42 54v12M124 54v12'),
      artLine('M58 54V40h34v14zM58 40l6-6h22l6 6', { w: 1.2 }),
      artLine('M72 34q-2-10 6-14M78 34q4-8 10-8', { stroke: ART_INK.cream, w: 1 }),
      artLine('M144 50h18M144 50V30M146 50v16M160 50v16', { w: 1.2 }),
    ]],
    ['old', 'วัยชรา', 'ศาลาวัดกับหลานตัวเล็ก', [
      ART_GROUND,
      artLine('M36 36l40-22l40 22zM48 36l28-14l28 14M36 36q-4-6 0-10M116 36q4-6 0-10M46 36v30M106 36v30M76 36v30'),
      ...artPerson(144, 66, 1.1), artLine('M149 54l4 12', { w: 1.2 }),
      ...artPerson(162, 66, 0.7),
    ]],
    ['sp', 'พิเศษ · กาแฟแก้วนี้ขายได้', 'รถเข็นกาแฟหน้าตึก', [
      ART_GROUND,
      artLine('M112 66V14h50v52', { stroke: ART_INK.bronze2, w: 1 }),
      artFill('M120 22h4v4h-4zM132 22h4v4h-4zM144 22h4v4h-4zM120 34h4v4h-4zM144 34h4v4h-4zM132 46h4v4h-4z', ART_INK.bronze2),
      artLine('M40 50h50v12h-50zM38 30q27-18 54 0zM65 30v20'),
      artWheel(48, 63, 3), artWheel(82, 63, 3),
      artLine('M70 44h8l-1 6h-6z', { w: 1.2 }),
      artLine('M72 42q-2-3 0-6M76 42q2-3 0-6', { stroke: ART_INK.cream, w: 1 }),
    ]],
  ],
  great_flood: [
    ['kid', 'วัยเด็ก', 'กะละมังลอยในบ้าน', [
      artLine('M120 18h30v20h-30zM135 18v20M120 28h30', { w: 1.2 }),
      artLine('M50 46h40l-6 10h-28z'),
      ...artPerson(70, 48, 0.6),
      artLine(artWave(24, 176, 52, 12, 3), { stroke: ART_INK.cream, w: 1.2 }),
      artLine(artWave(24, 176, 62, 12, 3)),
      artLine('M110 50h10q2 0 2 2h-12z', { w: 1 }),
    ]],
    ['adult', 'วัยทำงาน', 'กำแพงถุงทรายหน้าบ้าน', [
      artHouse(118, 66, 1.3),
      ...[[62, 60], [76, 60], [90, 60], [69, 54], [83, 54], [76, 48]].map(([x, y]) => artBag(x, y)),
      artLine(artWave(24, 56, 60, 8, 3), { stroke: ART_INK.cream, w: 1.2 }),
      artLine(artWave(24, 56, 66, 8, 3)),
      ART_GROUND,
    ]],
  ],
  covid19: [
    ['kid', 'วัยเด็ก', 'แท็บเล็ตเรียนออนไลน์บนโต๊ะ', [
      artLine('M36 62h128'),
      artLine('M68 22h64v36h-64zM96 58l-6 4M104 58l6 4', { w: 1.2 }),
      artFill([0, 1, 2].flatMap((i) => [0, 1].map((j) => artCirc(80 + i * 20, 30 + j * 15, 2.6))).join('')),
      artLine([0, 1, 2].flatMap((i) => [0, 1].map((j) => `M${75 + i * 20} ${38 + j * 15}q5-4 10 0`)).join(''), { w: 1 }),
      artLine('M144 62v-10h8v10', { w: 1.2 }),
    ]],
    ['adult', 'วัยทำงาน', 'ไรเดอร์บนถนนว่าง', [
      ART_GROUND,
      artLine('M30 66h10M56 66h10M134 66h10M160 66h10', { stroke: ART_INK.cream, w: 1.4 }),
      artLine('M28 50V24h20v26M152 50V28h22v22', { stroke: ART_INK.bronze2, w: 1 }),
      artWheel(78, 58, 5), artWheel(106, 58, 5),
      artLine('M78 58l10-10h12l6 10M96 48l-4-8l-6 6', { w: 1.2 }),
      artFill('M70 34h14v12h-14z'),
      artLine(artCirc(94, 34, 3), { w: 1.2 }),
    ]],
    ['sp', 'พิเศษ · ออเดอร์ล้นห้อง', 'กล่องพัสดุกองล้นห้อง', [
      ART_GROUND,
      artLine('M150 66V24h22v42M166 46h2', { w: 1.2 }),
      ...[[30, 52], [52, 52], [74, 52], [96, 52], [118, 52], [41, 38], [63, 38], [85, 38], [107, 38], [52, 24], [74, 24], [96, 24]].map(([x, y]) => artBox(x, y, 20, 14)),
    ]],
  ],
};

export function eraPicArt(id, slot) {
  const pic = ERA_PICS[id]?.find(([k]) => k === slot);
  return pic ? [...ERA_FRAME, ...pic[3]] : null;
}

// ภาพฉากสำคัญของชีวิต (ui-redo 31): เกิด · แต่ง · มีลูก · เกษียณ · ตาย — กรอบ สี และขนาดเดียวกับภาพยุค · ฉากละ 1–3 ภาพ
// [ป้ายบรรยายภาพ, รูปทรง] · ผู้เรียกเลือกฉากจากการ์ด (app.mjs SCENE_OF) — ไฟล์นี้ไม่รู้จัก id การ์ด
const artCradle = (x, y) => [artLine(`M${x} ${y}q22 16 44 0`, { w: 1.6 }), artFill(artCirc(x + 22, y + 4, 4), ART_INK.cream), artLine(`M${x + 14} ${y + 6}q8 6 16 0`, { stroke: ART_INK.bronze2, w: 1 })];
const artCrib = (x, y, w = 50) => [
  artLine(`M${x} ${y}h${w}M${x} ${y + 18}h${w}M${x} ${y - 4}v28M${x + w} ${y - 4}v28`, { w: 1.4 }),
  artLine(Array.from({ length: Math.floor(w / 8) - 1 }, (_, i) => `M${x + 8 * (i + 1)} ${y}v18`).join(''), { w: 0.8 }),
  artFill(artCirc(x + w / 2, y + 8, 4), ART_INK.cream),
];
const artStar = (x, y) => artLine(`M${x} ${y - 3}v6M${x - 3} ${y}h6`, { stroke: ART_INK.cream, w: 1 });
const artGift = (x, y) => [artBox(x, y, 14, 12), artLine(`M${x + 3} ${y}q4-5 4 0q0-5 4 0`, { w: 1 })];
const artRing = (x, y) => [artLine(artCirc(x, y, 6), { w: 1.6 }), artFill(`M${x - 3} ${y - 6}l3-5l3 5z`, ART_INK.cream)];
const artCandle = (x) => [artLine(`M${x} 66V40h6v26`, { w: 1.2 }), artFlame(x + 3, 30)];
const artLotus = (x, y) => [artFill(`M${x} ${y}q-6-10 0-18q6 8 0 18z`), artFill(`M${x} ${y}q-12-4-14-12q10 0 14 12z`, ART_INK.bronze2), artFill(`M${x} ${y}q12-4 14-12q-10 0-14 12z`, ART_INK.bronze2)];
const ART_SCENES = {
  birth_poor: ['บ้านใต้ถุนสูง เปลผ้าแขวนรอบเด็กแรกเกิด', [ART_GROUND, artStilt(28), artLine('M100 18h60M108 18v20M152 18v20', { w: 1.2 }), ...artCradle(108, 38), artLine('M162 66V20', { stroke: ART_INK.bronze2, w: 2 }), artStar(76, 18), artStar(180, 30)]],
  birth_mid: ['บ้านในเมือง เตียงเด็กข้างหน้าต่าง', [ART_GROUND, artHouse(28, 66, 1.6), ...artCrib(104, 40), artLine('M129 14v10M119 24h20M121 24v6M137 24v6', { stroke: ART_INK.cream, w: 1 }), artStar(172, 22)]],
  birth_rich: ['เตียงเด็กมีมุ้งครอบ กล่องของขวัญรอบห้อง', [ART_GROUND, artLine('M96 22q34-16 68 0v40M96 22v40', { stroke: ART_INK.cream, w: 1 }), ...artCrib(104, 38), ...artGift(40, 54), ...artGift(58, 54), ...artGift(49, 42), artLine('M176 66V36M170 40q6-10 12 0', { w: 1.2 }), artFlame(176, 26)]],
  wed_ask: ['ขอแต่งงานข้างเตาหมูกระทะ', [ART_GROUND, artLine('M60 54h80M68 54v12M132 54v12', { w: 1.2 }), artLine('M84 54q16-16 32 0M80 54h40', { w: 1.6 }), artLine('M92 40q2-6 0-10M100 38q2-6 0-10M108 40q2-6 0-10', { stroke: ART_INK.cream, w: 1 }), ...artPerson(44, 66, 1.4), ...artPerson(156, 66, 1.4), ...artRing(100, 20)]],
  wed_rite: ['รดน้ำสังข์ มงคลแฝดคล้องคู่บ่าวสาว', [ART_GROUND, ...artPerson(80, 66, 1.6), ...artPerson(120, 66, 1.6), artLine('M70 30q10-10 20 0M110 30q10-10 20 0M90 26q10-6 20 0', { stroke: ART_INK.cream, w: 1.2 }), artLine('M150 30q10-6 18 0l-4 6h-10z', { w: 1.2 }), artLine('M150 36q-4 6-8 8', { stroke: ART_INK.cream, w: 1, }), ...artLotus(40, 64), ...artLotus(166, 64)]],
  baby_news: ['ที่ตรวจขึ้นสองขีด', [artLine('M64 46h72v12h-72zM82 46v12M90 46v12', { w: 1.6 }), artLine('M110 49h14v6h-14z', { stroke: ART_INK.bronze2, w: 1 }), artFill('M100 30c-4-6-12-2-8 4l8 8l8-8c4-6-4-10-8-4z'), artStar(62, 26), artStar(140, 24)]],
  baby_home: ['บ้านหลังแรก รถเข็นเด็กหน้าบ้าน', [ART_GROUND, artHouse(36, 66, 1.8), artLine('M128 50h30q0 10-10 10h-14zM128 50q-2-10 8-14', { w: 1.4 }), artWheel(134, 63, 3), artWheel(152, 63, 3), artLine('M158 50l8-8', { w: 1.4 }), artStar(110, 20)]],
  retire_home: ['เปลญวนใต้ต้นไม้ แดดเย็นวันเกษียณ', [ART_GROUND, ...artPalm(40, 66), artLine('M48 40q40 22 80 0', { w: 1.6 }), artLine('M128 40l8-14M128 40v26', { stroke: ART_INK.bronze2, w: 2 }), artLine(artCirc(160, 30, 9), { stroke: ART_INK.cream, w: 1.2 }), artLine('M146 46h28M150 52h20', { stroke: ART_INK.cream, w: 1 })]],
  retire_early: ['ถือกล่องของออกจากที่ทำงาน', [ART_GROUND, artLine('M120 66V18h48v48M128 26h8v8h-8zM144 26h8v8h-8zM128 42h8v8h-8zM144 42h8v8h-8zM138 66v-10h12v10', { w: 1.2 }), ...artPerson(70, 66, 1.6), artBox(76, 42, 16, 10), artLine('M30 30q10-8 20 0', { stroke: ART_INK.cream, w: 1 })]],
  death: ['เทียนคู่ ธูป และดอกบัว', [ART_GROUND, ...artCandle(64), ...artCandle(130), artLine('M100 66V52M96 52h8', { w: 1.2 }), artLine('M97 52l-3-22M100 52v-24M103 52l3-22', { stroke: ART_INK.bronze2, w: 1 }), artFill(artCirc(94, 30, 1.2), ART_INK.cream), artFill(artCirc(100, 28, 1.2), ART_INK.cream), artFill(artCirc(106, 30, 1.2), ART_INK.cream), ...artLotus(40, 64), ...artLotus(160, 64)]],
  // ปรโลก (ui-redo 15): ศาล · สวรรค์ · นรก — ไม่วาดพระหรือพระพุทธรูป · นรกภาพเดียวก่อน (ขุมนรกยังไม่เคาะ)
  after_court: ['ศาลาตัดสิน โต๊ะวางบัญชีบุญบาป ตะเกียงสองข้าง', [
    ART_GROUND,
    artLine('M64 32L100 12L136 32M74 32L100 18L126 32M100 12V6M64 32q-6 0-6-6M136 32q6 0 6-6'),
    artLine('M70 32V66M130 32V66', { w: 1.4 }),
    artLine('M84 66V50h32v16M80 50h40', { w: 1.2 }),
    artLine('M89 49q5.5-5 11 0q5.5-5 11 0', { stroke: ART_INK.cream, w: 1.2 }),
    artLine('M44 66h8M48 66V48M156 66h-8M152 66V48', { stroke: ART_INK.bronze2, w: 1.2 }),
    artFlame(48, 38), artFlame(152, 38),
  ]],
  after_heaven: ['วิมานบนหมู่เมฆ ดาวรอบฟ้า', [
    artLine(`M28 66${'a8 8 0 0 1 16 0'.repeat(9)}`, { stroke: ART_INK.cream }),
    artLine('M76 56h48M82 56V40h36v16M96 56v-9h8v9', { w: 1.2 }),
    artLine('M78 40L100 26L122 40M88 30L100 20L112 30M100 20V10M78 40q-5 0-5-5M122 40q5 0 5-5'),
    artStar(40, 20), artStar(160, 18), artStar(148, 34), artStar(54, 32),
    artFill(artCirc(30, 36, 1.2) + artCirc(172, 40, 1.2), ART_INK.cream),
  ]],
  after_hell: ['กระทะทองแดงบนกองไฟ ภูเขาหนามสองข้าง', [
    ART_GROUND,
    artLine('M30 66L40 42L46 52L54 34L64 66M136 66L146 34L154 52L160 42L170 66', { stroke: ART_INK.bronze2, w: 1 }),
    artLine('M66 40h68M70 40l6 18h48l6-18M82 58v8M118 58v8', { w: 1.4 }),
    artLine('M88 32q2-4 0-8M100 30q2-4 0-8M112 32q2-4 0-8', { stroke: ART_INK.cream, w: 1 }),
    artFlame(90, 57), artFlame(100, 56), artFlame(110, 57),
  ]],
  gone: ['ทางที่ไม่มีใครเห็นปลาย โคมแขวนรอ', [artLine('M30 66l60-40M170 66l-60-40', { stroke: ART_INK.bronze2, w: 1 }), artLine('M88 28h24', { stroke: ART_INK.bronze2, w: 0.8 }), artLine('M150 66V22h14', { w: 1.4 }), artLine('M160 22v6M154 28h12v12h-12z', { w: 1.2 }), artFlame(160, 30), artLine('M92 60l2-4M100 52l2-4M106 44l2-4', { stroke: ART_INK.cream, w: 1 })]],
};
export const ART_SCENE_IDS = Object.keys(ART_SCENES);
export function sceneArt(id) {
  const s = ART_SCENES[id];
  return s ? { label: s[0], parts: [...ERA_FRAME, ...s[1]] } : null;
}

// ภาพหมวดการ์ดผล (ui-redo 62 · ข้อ 120 · วาดแบบภาพประจำการ์ด ใบ 350): 10 หมวด · ชิ้น = [บทบาท, path, ความหนา?] สีมาจาก CSS .cp · จุดแดงหนึ่งจุดต่อภาพ
// ข้อห้ามภาพ (ข้อ 156): ไม่วาดพระสงฆ์หรือพระพุทธรูป
export const CAT_ART_W = 200, CAT_ART_H = 125;
const artRole = (r, d, w) => (w === undefined ? [r, d] : [r, d, w]);
const artBlock = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`;
const artCloud = (x, y) => `M${x} ${y}q-12 0-12-9q0-9 12-9q4-10 16-8q8-10 20-3q12-3 16 7q12 0 12 11t-12 11z`;
const ART_FLOOR = artRole('gl', 'M12 108H188', 1.2);
const CAT_ART = {
  after: ['ดอกบัวบานบนเมฆ', [
    artRole('s', artCloud(40, 106) + artCloud(116, 106)),
    artRole('a', 'M100 84q-12-14 0-32q12 18 0 32zM100 84q-22 0-26-20q20-2 26 20zM100 84q22 0 26-20q-20-2-26 20z'),
    artRole('gl', 'M100 34V22M76 40l-8-8M124 40l8-8', 1.6),
  ]],
  far: ['ประตูโค้งที่มีแสงลอดออกมา', [
    ART_FLOOR,
    artRole('s', 'M70 108V54a30 30 0 0 1 60 0v54z'),
    artRole('k', 'M82 108V58a18 18 0 0 1 36 0v50z'),
    artRole('a', artCirc(100, 74, 7)),
    artRole('gl', 'M60 40l-14-8M140 40l14-8M54 66H36M146 66h18', 1.6),
  ]],
  loss: ['กระถางธูป ควันลอยขึ้น', [
    ART_FLOOR,
    artRole('s', 'M70 108l8-26h44l8 26z'),
    artRole('n', artBlock(66, 76, 68, 7)),
    artRole('f', 'M90 76V46M100 76V40M110 76V46', 2),
    artRole('a', artCirc(100, 38, 3.4)),
    artRole('gl', 'M90 38q-8-10 0-18q6-6 0-14M110 38q-8-10 0-18q6-6 0-14', 1.6),
  ]],
  ill: ['ขวดยา เม็ดยา และกากบาท', [
    ART_FLOOR,
    artRole('s', artBlock(54, 62, 40, 46)),
    artRole('n', artBlock(60, 48, 28, 14)),
    artRole('l', 'M54 76h40M54 94h40', 1.4),
    artRole('a', 'M118 52h14v-14h12v14h14v12h-14v14h-12V64h-14z'),
    artRole('s', artCirc(130, 100, 7) + artCirc(152, 102, 6)),
  ]],
  pet: ['แมวนั่งข้างชามข้าว', [
    ART_FLOOR,
    artRole('s', 'M76 108q-6-34 12-46l-3-18l13 11h6l13-11l-3 18q18 12 12 46z'),
    artRole('f', 'M122 102q22 4 20-18', 3),
    artRole('k', artCirc(94, 66, 2.6) + artCirc(108, 66, 2.6)),
    artRole('a', 'M138 108q0-14 18-14t18 14z'),
  ]],
  self: ['ทางแยกกับป้ายบอกทาง', [
    ART_FLOOR,
    artRole('gl', 'M40 108l44-22M160 108l-44-22', 1.6),
    artRole('n', artBlock(97, 28, 6, 80)),
    artRole('a', 'M103 34h44l10 9l-10 9h-44z'),
    artRole('s', 'M97 60H55l-10 9l10 9h42z'),
  ]],
  luck: ['สลากกับดาวโชค', [
    ART_FLOOR,
    artRole('s', artBlock(40, 48, 84, 52)),
    artRole('l', 'M62 48v52', 1.4),
    artRole('l', 'M72 62h42M72 74h30M72 86h36', 1.6),
    artRole('a', 'M148 30l7 15l16 2l-12 11l4 16l-15-9l-15 9l4-16l-12-11l16-2z'),
    artRole('gl', 'M24 28v12M18 34h12M176 90v12M170 96h12', 1.6),
  ]],
  good: ['พระอาทิตย์ขึ้นพ้นขอบฟ้า', [
    artRole('a', 'M70 100a30 30 0 0 1 60 0z'),
    artRole('gl', 'M100 52V30M70 68L54 52M130 68l16-16M52 94H28M148 94h24', 2.4),
    artRole('s', 'M12 108q40-18 88-6q48-14 88 6z'),
  ]],
  bad: ['เมฆฝน ฟ้าแลบ', [
    artRole('s', artCloud(70, 66) + artCloud(104, 56)),
    artRole('a', 'M106 66l-18 26h14l-10 22l28-32h-14l12-16z'),
    artRole('f', 'M52 76l-6 14M68 82l-6 14M138 76l-6 14M154 82l-6 14M170 74l-6 14', 2),
  ]],
  mid: ['สมุดบันทึกเปิดค้างไว้', [
    ART_FLOOR,
    artRole('s', 'M100 106V44q-30-14-60-4v62q30-10 60 4q30-14 60-4V40q-30-10-60 4z'),
    artRole('l', 'M52 52q18-4 36 2M52 66q18-4 36 2M52 80q18-4 36 2M112 54q18-6 36-2M112 68q18-6 36-2', 1.4),
    artRole('a', 'M150 46l18-22l9 7l-18 22l-12 5z'),
  ]],
};
export const CAT_IDS = Object.keys(CAT_ART);
export function catArt(k) {
  const c = CAT_ART[k];
  return c ? { label: c[0], parts: c[1] } : null;
}

// หมวดของการ์ดผลจากข้อมูลบนการ์ด (ข้อ 83 · ป้าย tag ใบ 60) — ลำดับตัดสินเดียวกับ resultCat ใน harness/result-cats.mjs ที่เจ้าของเห็นสัดส่วนในข้อ 120
export function resultArtCat(card) {
  if (card.tag === 'afterlife') return 'after';
  if (card.trip || card.tag === 'trip') return 'far';
  // สัตว์ในบ้านตาย (loss.role pet/herd) เป็นหมวดสัตว์เลี้ยง ไม่ใช่คนในบ้านจากไป — ไม่งั้นหมวด pet ไม่มีวันขึ้น
  if (card.loss && ['pet', 'herd'].includes(card.loss.role)) return 'pet';
  if (card.digest === 'kin_loss' || card.tag === 'loss') return 'loss';
  if (card.digest === 'kin_ill' || card.illness || (card.tag === 'sick' && !card.focusRisk)) return 'ill';
  if (card.digest === 'pet' || card.tag === 'pet') return 'pet';
  if ('nature' in card || card.focusRisk) return 'self';
  if (card.tag === 'belief') return 'luck';
  return card.tag === 'good' || card.tag === 'bad' ? card.tag : 'mid';
}

// ฐานะ 10 ระดับของ standingOf → จน/กลาง/รวย ตามชื่อระดับ (ยากไร้–ค่อนข้างจน · ชนชั้นกลางล่าง–กลางบน · มีอันจะกิน–มั่งคั่ง)
export const artTier = (level) => (level <= 3 ? 0 : level <= 6 ? 1 : 2);

// รูปตัวละคร 40×40 — ช่วงวัยตามลำดับ STAGES (เด็ก วัยรุ่น หนุ่มสาว ทำงาน กลางคน ชรา) × เพศ × ฐานะ 3 ขั้น
// สัดส่วนหัวต่อตัวเล็กลงตามวัย · ผมหงอกจากกลางคน · ชราใส่แว่น · ฐานะบอกด้วยสีเสื้อและเครื่องประดับ ไม่ใช่ตัวเลข
export const AVATAR_SIZE = 40;
const AV_BODY = [
  { cx: 20, cy: 17, r: 8.5, sy: 29, w: 9 },
  { cx: 20, cy: 15, r: 7.5, sy: 26, w: 10 },
  { cx: 20, cy: 14, r: 7, sy: 25, w: 11 },
  { cx: 20, cy: 14, r: 7, sy: 25, w: 12 },
  { cx: 20, cy: 14.5, r: 7.2, sy: 25.5, w: 13 },
  { cx: 20, cy: 15, r: 7, sy: 26, w: 12 },
];
const AV_HAIR = ['#1F1A17', '#1F1A17', '#1F1A17', '#2A2420', '#6A635C', '#D8D4CC'];
const AV_SHIRT = ['#7A5C3A', '#3A5F8F', '#6B1F1A'];
const AV_SKIN = '#E0B48A';
const AV_DARK = '#1F1A17';

export function avatarArt(stage, sex, tier) {
  const { cx, cy, r, sy, w } = AV_BODY[stage];
  const girl = sex === 'หญิง';
  const hair = AV_HAIR[stage];
  // วัยรุ่นใส่ชุดนักเรียนเสื้อขาว ฐานะย้ายไปอยู่ที่เนกไท/โบ
  const shirt = stage === 1 ? '#EDEDED' : AV_SHIRT[tier];
  const parts = [{ d: artCirc(20, 20, 20), fill: ART_INK.lacquer2 }];
  if (girl && stage === 0) parts.push({ d: artCirc(cx - r - 1, cy - 1, 3) + artCirc(cx + r + 1, cy - 1, 3), fill: hair });
  parts.push({ d: `M${20 - w} 40v-${40 - sy - 3}q0-3 3-3h${2 * w - 6}q3 0 3 3v${40 - sy - 3}z`, fill: shirt });
  // ผมยาวปรกบ่า วาดทับเสื้อ — วาดไว้หลังเสื้อจะโดนบังจนหญิงกับชายวัยเดียวกันหน้าตาเหมือนกัน
  if (girl && stage >= 2 && stage <= 4) parts.push({ d: `M${cx - r - 1.5} ${cy}h${2 * r + 3}v${stage === 4 ? r + 2 : r + 7}h-${2 * r + 3}z`, fill: hair });
  parts.push({ d: `M18 ${cy + r - 1.5}h4v${sy - cy - r + 2}h-4z`, fill: AV_SKIN });
  // ชายชราหัวล้าน เหลือผมข้างหู · หญิงชรามวยผม
  if (stage === 5 && !girl) parts.push({ d: artCirc(cx - r + 0.5, cy - 1, 2.6) + artCirc(cx + r - 0.5, cy - 1, 2.6), fill: hair });
  else parts.push({ d: artCirc(cx, cy - 1.1, r + 0.7), fill: hair });
  if (girl && stage === 5) parts.push({ d: artCirc(cx, cy - r - 1.5, 3), fill: hair });
  if (girl && stage === 1) parts.push({ d: `M${cx - r - 0.7} ${cy - 1}h${2 * r + 1.4}v${r - 1}h-${2 * r + 1.4}z`, fill: hair });
  parts.push({ d: artCirc(cx, cy + 0.8, r - 0.6), fill: AV_SKIN });
  // หน้าม้า/ไรผมทับหน้าผาก — ไม่งั้นหน้ากลมเต็มดูเหมือนหัวล้านทุกวัย
  if (!(stage === 5 && !girl)) parts.push({ d: `M${cx - r + 0.6} ${cy - 0.8}q${r - 0.6} ${-r * 0.9} ${2 * r - 1.2} 0q${-(r - 0.6)} ${-r * 0.35} ${-(2 * r - 1.2)} 0z`, fill: hair });
  parts.push({ d: artCirc(cx - 2.6, cy + 1.2, 0.9) + artCirc(cx + 2.6, cy + 1.2, 0.9), fill: AV_DARK });
  parts.push({ d: `M${cx - 1.8} ${cy + 3.8}q1.8 1.4 3.6 0`, stroke: '#8A4B3A', w: 0.7 });
  if (stage === 5) parts.push({ d: artCirc(cx - 2.6, cy + 1.2, 1.9) + artCirc(cx + 2.6, cy + 1.2, 1.9) + `M${cx - 0.7} ${cy + 1.2}h1.4`, stroke: ART_INK.gold, w: 0.6 });
  // ฐานะ: จน = เสื้อปะ · กลาง = ปกเสื้อ (ผู้ใหญ่ชายผูกไท) · รวย = สร้อยทอง+เข็มกลัด
  const top = sy;
  if (stage === 1) {
    const tie = AV_SHIRT[tier];
    parts.push(girl ? { d: `M17 ${top + 1}l3 2l3-2v4l-3-2l-3 2z`, fill: tie } : { d: `M19 ${top}h2l1 8l-2 2l-2-2z`, fill: tie });
    if (tier === 2) parts.push({ d: artCirc(20 + w - 4, top + 5, 1.3), fill: ART_INK.gold2 });
  } else if (tier === 0) {
    parts.push({ d: `M${20 + w - 6} ${top + 5}h3.5v3.5h-3.5z`, fill: '#5A4630' });
  } else if (tier === 1) {
    parts.push({ d: `M17 ${top}l3 4l3-4`, stroke: ART_INK.cream, w: 0.9 });
    if (stage >= 3 && !girl) parts.push({ d: `M19.2 ${top + 3.5}h1.6l0.8 7l-1.6 1.5l-1.6-1.5z`, fill: '#1F2430' });
  } else {
    parts.push({ d: `M16 ${top + 0.5}q4 5 8 0`, stroke: ART_INK.gold, w: 0.9 });
    parts.push({ d: artCirc(20, top + 4.6, 1.3), fill: ART_INK.gold2 });
    if (stage >= 3) parts.push({ d: `M${20 - w + 2} 40v-${40 - top - 4}M${20 + w - 2} 40v-${40 - top - 4}`, stroke: ART_INK.gold, w: 0.6 });
  }
  parts.push({ d: artCirc(20, 20, 19.4), stroke: ART_INK.gold, w: 1.2 });
  return parts;
}
