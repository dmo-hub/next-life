// กติกาฉากช่วงที่ 7 (B06): ฉากระหว่างชาติอ่านโดย afterlife.mjs ไม่ใช่ลูปชีวิต — ฟิลด์ที่ลูปชีวิตใช้จึงไม่มีผลที่นี่
import { AFTERLIFE_STAGE, STAT_KEYS, CATEGORIES } from './vocab.mjs';
import { SCENES, REALM_SCENES, REALMS, LOOP_KEYS, BRAHMA, PIT_DEPTHS, LOOP, LOKANTARA_STEP } from '../../engine/afterlife.mjs';
import { COURT_SCENES, NEAR_DEATH } from '../../engine/court.mjs';
import { meritId, SIN_CATS } from '../../engine/merit.mjs';
import { isObj, list, choicesOf, effectSites } from './util.mjs';

const REALM_IDS = REALMS.map((r) => r.id);
const PILE_TAGS = ['ทัณฑ์', 'งาน', 'กลาง'];
// คนตายไม่มีเงิน/งาน/ธงให้เปลี่ยน · ไม่มีปีให้นัด — ผลมีแค่ป้ายบุญบาปกับค่าเริ่มชาติหน้า
const DEAD_EVENT_KEYS = ['at_age', 'era', 'repeat', 'systems', 'belief'];
const DEAD_NODE_KEYS = ['requires', 'cost', 'sets_flags', 'clears_flags', 'schedules', 'next'];

export const rules = [
  {
    id: 'afterlife-shape',
    desc: `ฉากระหว่างชาติ: stage ${AFTERLIFE_STAGE} ⇔ มี scene (${SCENES.join('|')}) · type B · realm (${REALM_IDS.join('|')}) ใช้ได้เฉพาะ scene ${REALM_SCENES.join('|')} · ไม่มี ${DEAD_EVENT_KEYS.join(' ')} · ผลมีแค่ค่าสถานะ (ค่าเริ่มชาติหน้า) ไม่มี ${DEAD_NODE_KEYS.join(' ')}`,
    event(e, ctx, r) {
      const after = e.stage === AFTERLIFE_STAGE;
      if (!after) {
        for (const k of ['scene', 'realm']) if (e[k] !== undefined) r(`.${k}`, `${k} ใช้ได้เฉพาะ stage ${AFTERLIFE_STAGE}`);
        return;
      }
      if (!SCENES.includes(e.scene) && !COURT_SCENES.includes(e.scene)) r('.scene', `scene ต้องเป็น ${[...SCENES, ...COURT_SCENES].join('|')} ได้ ${JSON.stringify(e.scene)}`);
      if (e.type !== 'B') r('.type', 'ฉากระหว่างชาติเป็นการ์ดลายรดน้ำ type B (ใบ 06)');
      if (e.realm !== undefined) {
        if (!REALM_SCENES.includes(e.scene)) r('.realm', `realm ใช้ได้เฉพาะ scene ${REALM_SCENES.join('|')} — ก่อนปรโลกยังไม่รู้ภูมิ`);
        if (!(Array.isArray(e.realm) && e.realm.length && e.realm.every((x) => REALM_IDS.includes(x)))) r('.realm', `realm ต้องเป็นรายการจาก ${REALM_IDS.join(' ')}`);
      }
      for (const k of DEAD_EVENT_KEYS) if (e[k] !== undefined) r(`.${k}`, `ฉากระหว่างชาติไม่มี ${k}`);
      for (const { node, path } of [...choicesOf(e).map(({ c, path }) => ({ node: c, path })), ...effectSites(e).filter((x) => x.path.includes('outcomes'))]) {
        for (const k of DEAD_NODE_KEYS) if (node[k] !== undefined) r(`${path}.${k}`, `ฉากระหว่างชาติไม่มี ${k}`);
        const fx = isObj(node.effects) ? Object.keys(node.effects) : [];
        for (const k of fx) if (!STAT_KEYS.includes(k)) r(`${path}.effects.${k}`, `ผลในระหว่างชาติมีแค่ค่าสถานะ (${STAT_KEYS.join(' ')}) = ค่าเริ่มชาติหน้า`);
        // การ์ดวงปรโลก: ผลลงค่าวง 4 ค่า (แกนไม่อ่านคีย์อื่น) · แกนไม่ลงบัญชีในวง — ป้ายที่ไม่ใช่ neutral จะหายเงียบ
        if (e.scene === 'loop') {
          for (const k of fx) if (STAT_KEYS.includes(k) && !LOOP_KEYS.includes(k)) r(`${path}.effects.${k}`, `ผลในวงปรโลกมีแค่ ${LOOP_KEYS.join(' ')}`);
          if (list(e.realm).includes('brahma') && fx.includes('happiness')) r(`${path}.effects.happiness`, 'พรหมไม่มีสุข/ทุกข์');
          if (list(node.merit).some((t) => !isObj(t) || meritId(t.cat) !== 'neutral')) r(`${path}.merit`, 'การ์ดวงปรโลกไม่ลงบัญชี — ป้ายต้องเป็น neutral');
        }
      }
    },
  },
  {
    id: 'hell-pile-shape',
    desc: `กองนรก (tld113): punish = หมวดบาป (${SIN_CATS.join(' ')}) · tags = ${PILE_TAGS.join('|')} (ป้ายให้โฟกัสถ่วง) · ใช้ได้เฉพาะ scene loop realm [hell]`,
    event(e, ctx, r) {
      const hell = e.scene === 'loop' && Array.isArray(e.realm) && e.realm.length === 1 && e.realm[0] === 'hell';
      for (const [k, ok] of [['punish', SIN_CATS], ['tags', PILE_TAGS]]) {
        if (e[k] === undefined) continue;
        if (!hell) r(`.${k}`, `${k} ใช้ได้เฉพาะ scene loop realm [hell]`);
        if (!(Array.isArray(e[k]) && e[k].length && e[k].every((x) => ok.includes(x)))) r(`.${k}`, `${k} ต้องเป็นรายการจาก ${ok.join(' ')}`);
      }
    },
  },
  {
    id: 'loop-cat',
    desc: `loop_cat = หมวดที่โฟกัสปรโลกถ่วง (${CATEGORIES.join(' ')}) ใช้ได้เฉพาะ scene loop (tld114)`,
    event(e, ctx, r) {
      if (e.loop_cat === undefined) return;
      if (e.scene !== 'loop') r('.loop_cat', 'loop_cat ใช้ได้เฉพาะ scene loop');
      if (!CATEGORIES.includes(e.loop_cat)) r('.loop_cat', `loop_cat ต้องเป็นหนึ่งใน ${CATEGORIES.join(' ')}`);
    },
  },
  {
    id: 'deva-omen',
    desc: 'omen = นิมิตก่อนจุติ (1 = ปีรองสุดท้าย · 2 = ปีสุดท้าย) ใช้ได้เฉพาะ scene loop realm [deva] และไม่มี when (tld114)',
    event(e, ctx, r) {
      if (e.omen === undefined) return;
      if (!(e.scene === 'loop' && list(e.realm).join() === 'deva')) r('.omen', 'omen ใช้ได้เฉพาะ scene loop realm [deva]');
      if (e.omen !== 1 && e.omen !== 2) r('.omen', 'omen ต้องเป็น 1 หรือ 2');
      if (e.when !== undefined) r('.when', 'ใบ omen ไม่มี when — บังคับออกทุกคนที่อยู่ถึงท้ายวง');
    },
  },
  {
    id: 'afterlife-coverage',
    desc: 'ทุก scene ที่มีเนื้อหาต้องมีใบที่ไม่มี when (ออกได้ทุกคน) · scene ที่แยกภูมิต้องมีใบแบบนั้นครบทุกภูมิ — ไม่งั้นบางคนตายแล้วไม่มีการ์ด',
    all(events, ctx, r) {
      const after = events.filter((x) => x.e.stage === AFTERLIFE_STAGE && SCENES.includes(x.e.scene));
      for (const scene of SCENES) {
        const xs = after.filter((x) => x.e.scene === scene);
        if (!xs.length) continue;
        const open = xs.filter((x) => x.e.when === undefined);
        const need = REALM_SCENES.includes(scene) && xs.some((x) => x.e.realm !== undefined) ? REALM_IDS : [null];
        for (const realm of need) {
          // พรหมไม่รับใบกลางในฉาก realm/loop (pickScene) และวงห้ามออกซ้ำ จึงต้องมีใบของตัวเองครบทั้งวง
          const own = realm === 'brahma' && (scene === 'realm' || scene === 'loop');
          const fit = open.filter((x) => (realm === null || x.e.realm === undefined ? !own : list(x.e.realm).includes(realm)));
          const min = own && scene === 'loop' ? BRAHMA.years / BRAHMA.step : 1;
          if (fit.length < min) r(xs[0], '', `scene ${scene}${realm ? ` ภูมิ ${realm}` : ''} ${min > 1 ? `ต้องมีใบที่ไม่มี when อย่างน้อย ${min} ใบ มี ${fit.length}` : 'ไม่มีใบที่ไม่มี when'}`);
        }
      }
    },
  },
  {
    id: 'shop-point',
    desc: 'ปุ่มแต้มร้านบุญ (tld118): point: true ใช้ได้เฉพาะ scene loop และปุ่มนั้นต้องมีทางที่ชีวิตทิพย์ลด (decisions 1361)',
    event(e, ctx, r) {
      list(e.choices).forEach((c, i) => {
        if (c?.point === undefined) return;
        if (c.point !== true) r(`.choices[${i}].point`, 'point ต้องเป็น true');
        if (e.scene !== 'loop') r(`.choices[${i}].point`, 'point ใช้ได้เฉพาะ scene loop');
        const hurts = [c.effects, ...list(c.outcomes).map((o) => o.effects)].some((x) => (x?.health ?? 0) < 0);
        if (!hurts) r(`.choices[${i}].point`, 'ปุ่มแต้มต้องมีทางที่ชีวิตทิพย์ลด');
      });
    },
  },
  {
    id: 'hell-depth',
    desc: `ขุมนรก (tld203): depth = ${PIT_DEPTHS.join('|')} ใช้ได้เฉพาะ scene loop realm [hell] · ใบ lokantara ไม่ขยับชีวิตทิพย์ ไม่มี meet/again และมีใบที่ไม่มี when พอไม่ให้วนถี่`,
    event(e, ctx, r) {
      if (e.depth === undefined) return;
      if (!(e.scene === 'loop' && list(e.realm).join() === 'hell')) r('.depth', 'depth ใช้ได้เฉพาะ scene loop realm [hell]');
      if (!PIT_DEPTHS.includes(e.depth)) r('.depth', `depth ต้องเป็นหนึ่งใน ${PIT_DEPTHS.join(' ')}`);
      if (e.depth !== 'lokantara') return;
      // สัตว์นรกในโลกันตร์ไม่ตายจนกรรมสิ้น — ผลที่ลดชีวิตทิพย์จะพาออกก่อนครบปี
      for (const { node, path } of effectSites(e)) if (node.effects?.health !== undefined) r(`${path}.effects.health`, 'ใบโลกันตร์ไม่ขยับชีวิตทิพย์');
      for (const k of ['meet', 'again']) if (e[k] !== undefined) r(`.${k}`, `ใบโลกันตร์ไม่มี ${k}`);
    },
    all(events, ctx, r) {
      const deep = events.filter((x) => x.e.depth !== undefined);
      if (!deep.length) return;
      const min = Math.ceil(LOOP.cap / LOKANTARA_STEP / 2);
      const n = deep.filter((x) => x.e.depth === 'lokantara' && x.e.when === undefined).length;
      if (n < min) r(deep[0], '', `ใบโลกันตร์ที่ไม่มี when ต้องมีอย่างน้อย ${min} ใบ มี ${n}`);
    },
  },
  {
    id: 'acquaintance-shape',
    desc: 'รายชื่อคนรู้จักในวงปรโลก (ใบ 204): meet = ใบที่ให้เจอคนใหม่ (รายชื่ออย่างน้อย 3 ชื่อ ไม่ซ้ำ ≤ 20 ตัวอักษร) · again = ใบต่อเรื่อง ชี้ id ของ meet ที่มีจริง · ใช้ได้เฉพาะ scene loop ภูมินรก (realm: [hell]) · memo อยู่เฉพาะตัวเลือกของใบ meet และมีอย่างน้อย 1 ทางให้ใบ again หยิบ',
    all(events, ctx, r) {
      const meets = new Map(events.filter((x) => x.e.meet !== undefined).map((x) => [x.e.id, x]));
      for (const x of events) {
        const e = x.e;
        const bad = (path, msg) => r(x, path, msg);
        const memos = choicesOf(e).filter(({ c }) => c.memo !== undefined);
        if (e.meet === undefined && e.again === undefined) {
          for (const { path } of memos) bad(`${path}.memo`, 'memo ใช้ได้เฉพาะตัวเลือกของใบ meet');
          continue;
        }
        if (e.meet !== undefined && e.again !== undefined) bad('', 'meet กับ again อยู่ในใบเดียวกันไม่ได้');
        if (e.stage !== AFTERLIFE_STAGE || e.scene !== 'loop') bad('', 'meet/again ใช้ได้เฉพาะ scene loop ในช่วงระหว่างชาติ');
        if (!(Array.isArray(e.realm) && e.realm.length === 1 && e.realm[0] === 'hell')) bad('.realm', 'meet/again เปิดแค่ภูมินรกก่อน (379) — realm ต้องเป็น [hell]');
        if (e.when !== undefined) bad('.when', 'meet/again ไม่มี when — แกนคุมการออกเองจากรายชื่อ');
        if (e.meet !== undefined) {
          const names = Array.isArray(e.meet) ? e.meet : null;
          if (!names || names.length < 3 || names.some((n) => typeof n !== 'string' || !n.trim() || n.length > 20) || new Set(names).size !== names.length) bad('.meet', 'meet ต้องเป็นรายชื่ออย่างน้อย 3 ชื่อ ไม่ซ้ำ ยาวไม่เกิน 20 ตัวอักษร');
          if (!memos.length) bad('.choices', 'ใบ meet ต้องมีตัวเลือกที่มี memo อย่างน้อย 1 ทาง — ไม่มีก็ไม่มีเรื่องให้ต่อ');
          for (const { c, path } of memos) if (typeof c.memo !== 'string' || !c.memo.trim() || c.memo.length > 40) bad(`${path}.memo`, 'memo ต้องเป็นข้อความ ไม่เกิน 40 ตัวอักษร');
          if (!`${e.text}`.includes('{คนรู้จัก}')) bad('.text', 'ใบ meet ต้องเรียก {คนรู้จัก} ในเนื้อ');
        } else {
          if (typeof e.again !== 'string' || !meets.has(e.again)) bad('.again', `again ต้องชี้ id ของใบ meet ที่มีจริง (${[...meets.keys()].join(' ') || 'ยังไม่มี'})`);
          for (const { path } of memos) bad(`${path}.memo`, 'memo ใช้ได้เฉพาะตัวเลือกของใบ meet');
          if (!`${e.text}`.includes('{คนรู้จัก}') || !`${e.text}`.includes('{เรื่องเก่า}')) bad('.text', 'ใบ again ต้องเรียกทั้ง {คนรู้จัก} และ {เรื่องเก่า}');
        }
      }
    },
  },
  {
    id: 'court-shape',
    desc: `ทริปศาลขณะยังมีชีวิต (scene ${COURT_SCENES.join('|')}): ไม่มี when/weight/realm · ตัวเลือกไม่มี effects (ค่าสถานะเข้าสูตรชีวิต อายุตายจะเลื่อน) · near/visit ป้ายบุญบาปเป็น neutral ล้วน · near: ${NEAR_DEATH.causes.join('|')} มีเฉพาะ scene near`,
    event(e, ctx, r) {
      const court = e.stage === AFTERLIFE_STAGE && COURT_SCENES.includes(e.scene);
      if (e.near !== undefined && !(court && e.scene === 'near')) r('.near', 'near ใช้ได้เฉพาะ scene near');
      if (!court) return;
      for (const k of ['when', 'weight', 'realm', 'multipliers']) if (e[k] !== undefined) r(`.${k}`, `ฉากศาลไม่มี ${k} — แกนเลือกใบเอง`);
      if (e.scene === 'near') {
        if (!NEAR_DEATH.causes.includes(e.near)) r('.near', `scene near ต้องมี near: ${NEAR_DEATH.causes.join('|')}`);
      }
      for (const { c, path } of choicesOf(e)) {
        if (c.effects !== undefined) r(`${path}.effects`, 'ฉากศาลไม่มีผลต่อค่าสถานะ');
        if (c.outcomes !== undefined) r(`${path}.outcomes`, 'ฉากศาลไม่มีผลสุ่ม');
        if (e.scene !== 'summons' && list(c.merit).some((t) => !isObj(t) || meritId(t.cat) !== 'neutral')) r(`${path}.merit`, 'ฉากเยือนศาลลงบัญชีไม่ได้ — ป้ายต้องเป็น neutral ล้วน');
      }
    },
  },
];
