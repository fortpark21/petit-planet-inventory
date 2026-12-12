// node test.js : ภาพจริงใน samples.json -> หาช่อง/สี/ดาว/เลข/ไอคอน -> กฎ -> แผนทำอาหาร
const vm = require('vm'), fs = require('fs'), assert = require('assert');
global.window = global; for (const f of ['config.js', 'data.js', 'core.js']) vm.runInThisContext(fs.readFileSync(__dirname + '/' + f, 'utf8'));
const C = CONFIG;
const S = JSON.parse(fs.readFileSync(__dirname + '/samples.json', 'utf8')), IMG = {};
for (const f in S) IMG[f] = require('./png.js')(fs.readFileSync(__dirname + '/' + f));
const RN = {g: 'gold', p: 'purple', w: 'white', t: 'teal'};
// 1) ภาพจริงทุกภาพ: หาช่อง / สี / ดาว / ตำแหน่งเลข (ยังไม่มีแม่แบบเลข -> ต้องได้ ? ไม่เดา)
for (const [f, t] of Object.entries(S)) {
  const cells = PPI.analyze(IMG[f], PPI.detectSlots(IMG[f], C), {icons: [], rarityRef: {}, digits: []}, C);
  assert.strictEqual(cells.length, t.counts.length, f + ' หาช่องได้ ' + cells.length);
  assert.deepStrictEqual(cells.map(c => c.rarity), [...t.rarity].map(k => RN[k]), f + ' สี');
  assert.deepStrictEqual(cells.map(c => c.stars).join(''), [...t.stars].map((s, i) => t.rarity[i] === 'g' && s < '3' ? '0' : s).join(''), f + ' ดาว (ทองต่ำกว่า 3★ รอยืนยัน)');
  const miss = i => (t.countMiss || []).includes(i);
  assert.deepStrictEqual(cells.map((c, i) => miss(i) ? -1 : c.glyphs.length), t.counts.map((n, i) => miss(i) ? -1 : n > 1 ? String(n).length : 0), f + ' ตำแหน่งเลข');
  assert(cells.every((c, i) => t.counts[i] > 1 ? c.count === null : c.count === 1), f + ' ยังไม่สอนเลข');
}
// 2) ตรวจไขว้: แม่แบบเลขจาก sample2 อย่างเดียว ต้องอ่าน sample1 ถูกทุกช่อง
{ const L = {icons: [], rarityRef: {}, digits: []}, t = S['sample2.png'];
  PPI.analyze(IMG['sample2.png'], PPI.detectSlots(IMG['sample2.png'], C), L, C).forEach((c, i) => {
    if (t.counts[i] > 1) [...String(t.counts[i])].forEach((d, j) => L.digits.push({d, bits: c.glyphs[j]})); });
  const c1 = PPI.analyze(IMG['sample1.png'], PPI.detectSlots(IMG['sample1.png'], C), L, C);
  assert.deepStrictEqual(c1.map(c => c.count), S['sample1.png'].counts, 'ตรวจไขว้เลข'); }
// 3) แม่แบบเลขในตัว (digits.js) อ่านทุกภาพได้เลยไม่ต้องสอน
vm.runInThisContext(fs.readFileSync(__dirname + '/digits.js', 'utf8'));
for (const [f, t] of Object.entries(S))
  assert.deepStrictEqual(PPI.analyze(IMG[f], PPI.detectSlots(IMG[f], C), {icons: [], rarityRef: {}, digits: []}, C).map(c => c.count), t.counts.map((n, i) => (t.countMiss || []).includes(i) ? null : n), f + ' เลขในตัว (countMiss = อ่านไม่ออก ต้องได้ ? ไม่ใช่เลขผิด)');

// 3b) ไอคอนจากเว็บในตัว (icons.js): ชื่อที่ได้ต้องถูกทุกช่อง (ช่องที่ไม่แน่ใจต้องเป็นยังไม่รู้ ไม่ใช่เดาผิด)
vm.runInThisContext(fs.readFileSync(__dirname + '/icons.js', 'utf8'));
let named = 0, total = 0; const per = {};
for (const [f, t] of Object.entries(S)) {
  const cs = PPI.analyze(IMG[f], PPI.detectSlots(IMG[f], C), {icons: [], rarityRef: {}, digits: []}, C);
  cs.forEach((c, i) => { total++; const k = (PPI.byName(t.names[i] || c.name) || {k: '?'}).k, p = per[k] ||= [0, 0]; p[1]++;
    if (c.name) { named++; p[0]++; assert.strictEqual(c.name, t.names[i], f + ' ช่อง ' + i + ' จับชื่อผิด'); } });
}
assert(named >= 250, 'จับชื่ออัตโนมัติได้น้อยไป: ' + named);
console.log('ไอคอนเว็บ: รู้ชื่อเอง', named, '/', total, 'ช่อง, ผิด 0 |', Object.entries(per).map(([k, [a, b]]) => k + ' ' + a + '/' + b).join(', '));
{ // ภาพจริงที่ซ้อนกัน 3 ภาพ (sample1/5/6 = หน้าเดียวกันคนละเวลา) ในชุดเดียว: ไม่นับซ้ำ, จำนวนเท่าภาพที่เห็นมากสุด (6)
  const cs = f => PPI.analyze(IMG[f], PPI.detectSlots(IMG[f], C), {icons: [], rarityRef: {}, digits: []}, C), six = cs('sample6.png');
  const m = PPI.mergeShots(['sample1.png', 'sample5.png', 'sample6.png'].map(cs)), sum = a => a.reduce((t, c) => t + c.count, 0);
  assert.strictEqual(sum(m.items), sum(six.filter(c => c.name)), 'รวมภาพซ้อนต้องไม่นับซ้ำ'); assert.strictEqual(m.items.length, new Set(six.filter(c => c.name).map(c => [c.name, c.rarity, c.stars].join())).size); }
const WEB_SAVED = window.WEB_ICONS; window.WEB_ICONS = []; // ส่วนที่เหลือทดสอบการสอนเอง ไม่ใช้ไอคอนเว็บ

// 4) ไอคอน + กฎ + ทำอาหาร บน sample1
const img = IMG['sample1.png'], COUNT = S['sample1.png'].counts, SAME = [[8, 9], [23, 24]]; // ปลาชนิดเดียวกัน
const slots = PPI.detectSlots(img, C), L = {icons: [], rarityRef: {}, digits: []};
let cells = PPI.analyze(img, slots, L, C);
// สอนไอคอนทุกช่อง ยกเว้นตัวที่สองของคู่ชนิดเดียวกัน -> ต้องจับคู่เองได้ และช่องอื่นต้องไม่จับคู่ผิด
const fish = DATA.items.filter(x => x.k === 'fish'), bug = DATA.items.find(x => x.k === 'bug');
const names = cells.map((_, i) => i === 12 ? bug.n : fish[i].n); SAME.forEach(([a, b]) => names[b] = names[a]);
cells.forEach((c, i) => { if (!SAME.some(p => p[1] === i)) L.icons.push({sig: c.sig, name: names[i], radiant: i === 0}); });
slots.forEach((s, i) => { if (S['sample1.png'].rarity[i] === 'g') s.ov = {stars: +S['sample1.png'].stars[i]}; }); // ผู้ใช้กดยืนยันดาวทอง
cells = PPI.analyze(img, slots, L, C);
assert.deepStrictEqual(cells.map(c => c.count), COUNT);
assert.deepStrictEqual(cells.map(c => c.name), names);
// ช่องที่ยังไม่สอน ต้องไม่ถูกเดาชื่อ
const L2 = {icons: L.icons.filter(t => t.name !== names[10]), rarityRef: {}, digits: L.digits};
assert.strictEqual(PPI.analyze(img, slots, L2, C)[10].name, undefined);

// sample2: สอนตัวแรกของคู่ชนิดเดียวกัน -> ตัวที่สองต้องจับคู่ได้ (ยกเว้นคู่ 20-21 ที่ต่างกันเกินเกณฑ์ ต้องสอนซ้ำ) และไม่มีช่องอื่นจับคู่ผิด
{ const im = IMG['sample2.png'], sl = PPI.detectSlots(im, C), c = PPI.analyze(im, sl, {icons: [], rarityRef: {}, digits: []}, C);
  const P = [[9, 10], [12, 13], [14, 15], [16, 17], [24, 25], [27, 28], [27, 29]], Lb = {icons: [], rarityRef: {}, digits: []};
  c.forEach((x, i) => { if (![10, 13, 15, 17, 25, 28, 29].includes(i)) Lb.icons.push({sig: x.sig, name: 'n' + i}); });
  const got = PPI.analyze(im, sl, Lb, C).map(x => x.name);
  P.forEach(([a, b]) => assert.strictEqual(got[b], 'n' + a, 'คู่ ' + a + '-' + b));
  got.forEach((n, i) => { if (![10, 13, 15, 17, 25, 28, 29].includes(i)) assert.strictEqual(n, 'n' + i, 'ช่อง ' + i); }); }

// กฎ: 0 radiant แดง; 1 ทอง x3 -> ขาย 1; 12 แมลงม่วง x1 -> เก็บ; 9 ปลาม่วง 1★ x4 เลเวล3 -> เก็บไว้ทำอาหาร
PPI.applyRules(cells, C, 3);
assert.strictEqual(cells[0].status, 'red');
assert.strictEqual(cells[1].sellable, 1); assert.strictEqual(cells[1].status, 'green');
assert.strictEqual(cells[12].status, 'yellow');
assert.strictEqual(cells[9].status, 'red'); assert.strictEqual(cells[9].sellable, 0); assert.strictEqual(cells[9].cookAvail, 2); // ปลาม่วง: ห้ามขาย แต่ทำอาหารได้ (เหลือ 2 ทำเควส)
PPI.applyRules(cells, C, 1); assert.strictEqual(cells[9].sellable, 0, 'ทุกเลเวล');
{ const sh = {name: 'Tuxedo Sea Urchin', rarity: 'purple', stars: 3, count: 5, empty: false}, wf = {name: 'Bluegill', rarity: 'white', stars: 3, count: 5, empty: false};
  const w1 = Object.assign({}, wf, {stars: 1}), w2 = Object.assign({}, wf, {stars: 2}), ws = {name: 'Hermit Crab', rarity: 'white', stars: 1, count: 5, empty: false};
  PPI.applyRules([sh, wf, w1, w2, ws], C, 1); assert.strictEqual(sh.status, 'red', 'เม่นม่วง 3★ ห้ามขาย'); assert.strictEqual(wf.sellable, 0, 'ปลาขาว 3★ ไม่ขายสด'); assert.strictEqual(wf.cookAvail, 3, 'ปลาขาว 3★ เอาไปทำอาหาร (เหลือ 2)'); assert.match(wf.rule.note, /ทำอาหาร/);
  assert.strictEqual(w1.status, 'red', 'ปลาขาว 1★ ห้ามขาย'); assert.strictEqual(w1.cookAvail, 3, 'แต่ทำอาหารได้ (เหลือ 2)'); assert.strictEqual(w2.sellable, 3, 'ปลาขาว 2★ ขายได้ แต่เหลือ 2 (นับแยกตามดาว)'); assert.strictEqual(ws.status, 'red', 'ปูขาว 1★ ห้ามขายสด'); assert.strictEqual(ws.sellable, 0); assert.strictEqual(ws.cookAvail, 3, 'ปูขาว 1★ ทำอาหาร (เหลือ 2)'); assert.match(ws.rule.note, /ทำอาหาร/); }
{ // สัตว์ทะเลพื้นขาว 1-2★ ทุกชนิด: ห้ามขายสด เก็บไว้ทำอาหาร (ขายเป็นอาหารแทน); 3★ ใช้กฎ 3★
  const s2 = ['Tiger Prawn', 'Pearl Oyster', 'Sea Urchin', 'Blue Crab'].map(n => ({name: n, rarity: 'white', stars: 2, count: 5, empty: false}));
  const s3 = {name: 'Blue Crab', rarity: 'white', stars: 3, count: 5, empty: false};
  PPI.applyRules([...s2, s3], C, 3);
  for (const c of s2) { assert.strictEqual(c.sellable, 0, c.name + ' ขาว 2★ ไม่ขายสด'); assert.strictEqual(c.cookAvail, 3, c.name + ' ทำอาหารได้'); assert(c.rule.noSell, 'ต้นทุนทำอาหาร = 0'); }
  assert.match(s3.rule.note, /^3★/, 'ขาว 3★ ใช้กฎ 3★'); }
{ // แมลง 1★ ทุกชนิดทุกสีพื้น: เก็บ ไม่ขาย; 2★/3★ กฎเดิม
  const b = (rarity, stars, name = 'Ground Beetle') => ({name, rarity, stars, count: 5, empty: false});
  const one = ['white', 'purple', 'gold'].map(r => b(r, 1)), w2 = b('white', 2, 'Odorous House Ant'), p2 = b('purple', 2), w3 = b('white', 3);
  PPI.applyRules([...one, w2, p2, w3], C, 1);
  for (const c of one) { assert.strictEqual(c.sellable, 0, 'แมลง 1★ ' + c.rarity + ' ไม่ขาย'); assert.strictEqual(c.status, 'yellow', 'แมลง 1★ ' + c.rarity + ' = เก็บ'); assert.strictEqual(c.cookAvail, 0, 'ไม่ใช้ทำอาหาร'); assert.match(c.rule.note, /ทำปุ๋ย/, 'เหตุผล: เก็บไว้ทำปุ๋ย'); }
  assert.strictEqual(w2.sellable, 3, 'แมลงขาว 2★ ขายได้ แต่เหลือไว้ 2 ทำเควส'); assert.strictEqual(p2.sellable, 3, 'แมลงม่วง 2★ เก็บ 2 ขาย 3'); assert.strictEqual(w3.sellable, 0, 'แมลง 3★ ไม่ขายสด'); assert.strictEqual(w3.cookAvail, 3, 'แมลง 3★ เอาไปทำอาหาร (เหลือ 2)'); }
PPI.applyRules(cells, C, 3);
const r = PPI.planCooking(cells, C, {unlocked: rc => true, ignoreOther: true, covered: C.groups.creature.k});
assert(cells.slice(0, 8).every(c => c.cookUsed === 0), 'ห้ามแตะของทอง/radiant');
console.log('plan:', r.plan.map(e => e.rc.d + ' x' + e.n + ' profit ' + e.profit), 'skipped', r.skipped.length);

// 5) คลังของฉัน: รวมหลายภาพไม่นับซ้ำ + หมวด + ทำอาหารใช้พืชจากคลัง
const it = (name, count, stars = 1, rarity = 'white') => ({name, rarity, stars, count, empty: false});
const m = PPI.mergeShots([[it('Bluegill', 3), it('Bluegill', 2), it('Bluegill', 1, 2), {empty: false, count: 4}], [it('Bluegill', 3), it('Rice', 7)]]);
const get = (n, st) => m.items.find(x => x.name === n && x.stars === st).count;
assert.strictEqual(get('Bluegill', 1), 5, 'ในภาพเดียวรวมทุกช่อง, ภาพที่ซ้อนกันเอาค่ามากสุด'); assert.strictEqual(get('Bluegill', 2), 1);
assert.strictEqual(get('Rice', 1), 7); assert.strictEqual(m.unk, 1);
const ig = Object.assign(it('x', 5), {ignored: true, name: null}); assert.strictEqual(PPI.mergeShots([[ig]]).unk, 0, 'ไอเทมอื่นไม่นับเป็นยังไม่รู้');
PPI.applyRules([ig], C, 3); assert.strictEqual(ig.status, 'ign'); assert.strictEqual(ig.sellable, 0);
{ // สอนไอคอนเป็น "ไอเทมอื่น": ช่องนั้นถูกข้าม (ชนะชื่อจากไอคอนเว็บ) ไม่นับเป็นยังไม่รู้
  window.WEB_ICONS = WEB_SAVED; const im = IMG['sample2.png'], sl = PPI.detectSlots(im, C), c0 = PPI.analyze(im, sl, {icons: [], rarityRef: {}, digits: []}, C)[4];
  const cs = PPI.analyze(im, sl, {icons: [{sig: c0.sig, name: PPI.IGNORE}], rarityRef: {}, digits: []}, C); window.WEB_ICONS = [];
  assert(c0.name && cs[4].ignored && !cs[4].name, 'ช่องที่สอนว่าไอเทมอื่นต้องถูกข้าม'); assert.strictEqual(PPI.mergeShots([cs]).unk, cs.filter(c => !c.empty && !c.ignored && !c.name).length); }
const rice = it('Rice', 9); const stock = [...cells.filter(c => !c.empty).map(c => Object.assign({}, c)), rice];
PPI.applyRules(stock, C, 3); assert.strictEqual(rice.status, 'yellow', 'พืช: เก็บไว้ทำอาหาร');
const all = Object.values(C.groups).flatMap(g => g.k), skip = cov => PPI.planCooking(stock, C, {unlocked: rc => rc.d === 'Crystal Fish Rice', ignoreOther: false, covered: cov}).skipped.length;
assert.strictEqual(skip(all), 0, 'มีภาพหมวดพืชแล้ว: ข้าว/ผักนับจากคลัง ไม่ข้ามสูตร');
assert.strictEqual(skip(C.groups.creature.k), 1, 'หมวดพืชยังไม่มีภาพ: ไม่รู้ว่ามีข้าวไหม -> ข้ามสูตร');
{ // ราคาจานจริง = ผลรวมราคาขายสดวัตถุดิบ (รวมดาว) × ตัวคูณความชำนาญ: ยอดขายจริง 8 ครั้งของบอส ต้องตรง ±1
  const v = (name, stars, rarity = 'white') => PPI.rawValue({name, stars, rarity}), W = v('Wheat', null);
  const sales = [[[v('Bluelined Angelfish', 1), v('Bluelined Angelfish', 1)], 3, 37], [[v('Goldfish', 1), v('Bluelined Angelfish', 1)], 3, 38],
    [[v('Bluegill', 1), v('Bluelined Angelfish', 1)], 3, 60], [[v('Bluegill', 2), v('Bluelined Angelfish', 1)], 3, 64], [[v('Bluegill', 1), v('Bluegill', 1)], 3, 83],
    [[v('True Lobster', 1), W], 2, 79], [[v('Milky Fiddler Crab', 1), W], 2, 77], [[v('Spear Lobster', 3), W], 2, 99]];
  assert.strictEqual(v('Spear Lobster', 3), 78, 'หอก 3★ ขายสด 78');
  for (const [raws, lv, real] of sales) assert(Math.abs(PPI.dishPrice(raws, lv, C) - real) <= 1, raws + ' ชำนาญ ' + lv + ': ' + PPI.dishPrice(raws, lv, C) + ' ≠ ' + real); }
{ // ทอง 3★: เอาไปทำอาหาร ไม่ขายสด; Radiant ยังห้ามทั้งคู่
  const g3 = it('Bluegill', 5, 3, 'gold'), rd = Object.assign(it('Goldfish', 5, 3, 'gold'), {radiant: true}), one = it('Goldfish', 2, 2);
  PPI.applyRules([g3, rd, one], C, 3); assert.strictEqual(g3.sellable, 0); assert.strictEqual(g3.cookAvail, 3, 'ทอง 3★ ทำอาหาร (เหลือ 2)'); assert.strictEqual(rd.cookAvail, 0);
  assert.strictEqual(one.sellable, 0, 'มีแค่ 2: เก็บไว้ทำเควสทั้งหมด'); assert.strictEqual(one.cookAvail, 0); }
{ // วางแผน: ชำนาญเริ่ม 3, เหลือทุกไอเทมอย่างน้อย 2, ได้ลำดับ จาน -> กี่จาน -> ใช้อะไร -> ได้กี่โด
  const st = [it('Bluelined Angelfish', 6), it('Bluegill', 4, 1, 'purple'), it('Wheat', 5, null), it('True Lobster', 3, 1, 'purple')];
  PPI.applyRules(st, C, 3); const pl = PPI.planCooking(st, C, {unlocked: () => true, ignoreOther: false, covered: all});
  const left = {}; for (const c of st) left[c.name] = (left[c.name] || 0) + c.count - c.cookUsed - c.sellable;
  for (const n in left) assert(left[n] >= 2, n + ' เหลือ ' + left[n]);
  assert(pl.plan.length && pl.plan.every(e => e.n > 0 && e.dough > 0 && Object.keys(e.mats).length), 'แผนมี จาน/จำนวน/วัตถุดิบ/โด');
  assert.strictEqual(pl.plan[0].mastery, 3, 'ชำนาญเริ่มต้น 3');
  const pl1 = PPI.planCooking(st, C, {unlocked: () => true, ignoreOther: false, covered: all, mastery: () => 1});
  assert(pl1.plan.reduce((a, e) => a + e.dough, 0) < pl.plan.reduce((a, e) => a + e.dough, 0), 'ชำนาญ 1 ได้น้อยกว่า 3');
  console.log('แผนตัวอย่าง:', pl.plan.map(e => e.rc.d + ' x' + e.n + ' = ' + e.dough + ' โด (+' + e.profit + ')')); }

{ // "Seafood" = สัตว์ชายฝั่ง (ปู กุ้ง หอย เม่น) เท่านั้น ปลาใส่ไม่ได้ (บอสลองในเกม: สตูว์ซีฟู้ดอบใช้ปลาไม่ได้)
  const sf = PPI.parseIng('Seafood', C).spec, by = n => PPI.byName(n);
  assert(!PPI.matchSpec(sf, by('Bluelined Angelfish')), 'ปลาทะเลไม่ใช่ Seafood'); assert(!PPI.matchSpec(sf, by('Bluegill')), 'ปลาน้ำจืดไม่ใช่ Seafood');
  for (const n of ['Spear Lobster', 'Hermit Crab', 'Pearl Oyster', 'Sea Urchin', 'Tiger Prawn']) assert(PPI.matchSpec(sf, by(n)), n + ' เป็น Seafood');
  const st = [it('Bluelined Angelfish', 9, 1, 'purple'), it('Hermit Crab', 4)]; PPI.applyRules(st, C, 3);
  const pl = PPI.planCooking(st, C, {unlocked: rc => rc.d === 'Steamed Seafood', ignoreOther: false, covered: all});
  assert.strictEqual(st[0].cookUsed, 0, 'สตูว์ซีฟู้ดอบไม่ใช้ปลา'); assert.strictEqual(st[1].cookUsed, 2, 'ใช้ปูเสฉวน 2 (เหลือ 2)'); }
{ // ปลากระเบน: ชื่อปลา แต่ใส่ซุปปลาตามฤดูกาลไม่ได้ (บอสลองในเกม)
  const fsp = PPI.parseIng('Fish', C).spec, by = n => PPI.byName(n);
  for (const n of ['Red Stingray', 'Leopard Whipray', 'Bluespotted Ribbontail Ray', 'Giant Freshwater Stingray']) assert(!PPI.matchSpec(fsp, by(n)), n + ' ไม่ใช่ Fish');
  assert(PPI.matchSpec(fsp, by('Bluegill')) && PPI.matchSpec(fsp, by('Bluelined Angelfish')), 'ปลาปกติยังเป็น Fish'); }
{ // แผนเป็นขั้น: วัตถุดิบ A + B กี่จาน (ม่วง/ทองก่อน ขาวท้ายสุด) และติ๊ก "ทำแล้ว" หักของจากคลัง
  const st = [it('Bluelined Angelfish', 8), it('Bluegill', 6, 1, 'purple'), it('Goldfish', 6)]; PPI.applyRules(st, C, 3);
  const pl = PPI.planCooking(st, C, {unlocked: rc => rc.d === 'Catch of the Day Soup', ignoreOther: false, covered: all});
  assert(pl.steps.length >= 1, 'มีขั้นตอน');
  assert.strictEqual(pl.steps.reduce((a, s) => a + s.n, 0), pl.plan.reduce((a, e) => a + e.n, 0), 'จำนวนจานในขั้น = ในแผน');
  for (const s of pl.steps) { const r = s.items.map(x => C.rarityOrder.indexOf(x.rarity)); assert.deepStrictEqual(r, [...r].sort((a, b) => b - a), 'ม่วงก่อน ขาวท้าย');
    assert.strictEqual(s.items.reduce((a, x) => a + x.qty, 0), 2 * s.n, 'ซุปปลาใช้ 2 ชิ้นต่อจาน'); assert(s.dough > 0 && s.key); }
  // เกมทำได้ทีละ 5 จาน: หนึ่งขั้น = หนึ่งรอบปรุง ไม่เกิน 5 จาน เต็ม 5 ก่อน เมนูเดียวกันติดกัน
  const tot = pl.plan.reduce((a, e) => a + e.n, 0); assert(tot > 5, 'ทดสอบด้วยของมากกว่า 5 จาน');
  assert(pl.steps.every(s => s.n >= 1 && s.n <= 5), 'ขั้นละไม่เกิน 5 จาน');
  assert.strictEqual(pl.steps.length, pl.plan.reduce((a, e) => a + Math.ceil(e.n / 5), 0), 'จำนวนรอบน้อยที่สุด');
  const ds = pl.steps.map(s => s.rc.d); assert(ds.every((d, i) => i === 0 || d === ds[i - 1] || !ds.slice(0, i).includes(d)), 'เมนูเดียวกันอยู่ติดกัน');
  assert.strictEqual(new Set(pl.steps.map(s => s.key)).size, pl.steps.length, 'key ไม่ซ้ำ');
  const used = {}; for (const s of pl.steps) for (const x of s.items) used[x.key] = (used[x.key] || 0) + x.qty;
  for (const c of st) assert.strictEqual(used[[c.name, c.rarity, c.stars, !!c.radiant].join('|')] || 0, c.cookUsed, c.name + ' ขั้นตอนใช้เท่าแผน');
  const stock = {'A|white|1|false': {count: 10, t: 1}, 'B|white|1|false': {count: 5, t: 3}};
  PPI.applyDone(stock, [{t: 2, use: {'A|white|1|false': 4, 'B|white|1|false': 2}}]);
  assert.strictEqual(stock['A|white|1|false'].count, 6, 'ทำแล้ว: หักของที่ใช้');
  assert.strictEqual(stock['B|white|1|false'].count, 5, 'ภาพคลังที่ใหม่กว่าการติ๊ก = ตัวเลขจริงแล้ว ไม่หักซ้ำ'); }
{ // โหมดเน้นพลัง: เลือกวัตถุดิบต้นทุนต่ำสุดต่อพลังที่ได้ (ต้นทุน = ราคาขายสดที่เสียไป; ของห้ามขาย = 0)
  const soup = DATA.recipes.find(r => r.d === 'Catch of the Day Soup');
  assert.strictEqual(soup.e, 40, 'พลังจาก DB: Strength +40');
  assert.strictEqual(DATA.recipes.find(r => r.d === 'Berry Rice Delight').e, 35, 'เติมจากคอลัมน์ strength (u7buy)');
  assert(DATA.recipes.find(r => r.d === 'Mysterious Tea').e == null, 'ไม่มีข้อมูล = null ไม่เดา');
  const st = [it('Bluelined Angelfish', 6), it('Goldfish', 9, 2)]; PPI.applyRules(st, C, 3);
  const opt = {unlocked: rc => ['Catch of the Day Soup', 'Campfire-Grilled Fish'].includes(rc.d), ignoreOther: false, covered: all};
  const pe = PPI.planCooking(st, C, Object.assign({goal: 'energy'}, opt));
  assert(pe.steps.length && pe.steps.every(s => s.energy === s.n * s.rc.e && s.cost >= 0 && s.n <= C.batch), 'ขั้นมีพลังและต้นทุน');
  const r = pe.steps.map(s => s.energy / (s.cost + 1)); assert.deepStrictEqual(r, [...r].sort((a, b) => b - a), 'คุ้มพลังที่สุดก่อน');
  // ปลาขาว 1★ ห้ามขาย (ต้นทุน 0) ใช้ให้หมดก่อน; ขั้นแรกถูกที่สุด
  assert.strictEqual(st[0].cookUsed, 6 - C.keepMin, 'ใช้ของห้ามขายจนเหลือ 2');
  assert(pe.steps[0].items.some(x => x.name === 'Bluelined Angelfish'), 'ขั้นแรกใช้ของต้นทุน 0');
  const used = {}; for (const s of pe.steps) for (const x of s.items) used[x.key] = (used[x.key] || 0) + x.qty;
  for (const c of st) { assert.strictEqual(used[[c.name, c.rarity, c.stars, false].join('|')] || 0, c.cookUsed); assert(c.count - c.cookUsed >= C.keepMin, 'เก็บ 2'); }
  const pm = PPI.planCooking(st, C, opt); assert(pm.steps.every(s => s.dough > 0), 'โหมดเงินยังเหมือนเดิม'); }
{ // ปูใบ้หลังเต่าแดง (Red Egg Crab) มีพิษ: เกมไม่ให้ทำอาหาร -> ขายได้ เก็บ 2 ทุกสีพื้น/ดาว; Radiant ยังห้ามทุกอย่าง
  for (const [r, s] of [['white', 1], ['white', 2], ['purple', 1], ['gold', 3]]) {
    const c = it('Red Egg Crab', 10, s, r); PPI.applyRules([c], C, 3);
    assert.strictEqual(c.rule.act, 'sell', r + s + ' ขายได้'); assert.strictEqual(c.cookAvail, 0, r + s + ' ห้ามทำอาหาร'); assert.strictEqual(c.sellable, 8, r + s + ' เก็บ 2'); }
  const rd = Object.assign(it('Red Egg Crab', 5), {radiant: true}); PPI.applyRules([rd], C, 3); assert.strictEqual(rd.rule.act, 'no', 'Radiant ชนะ');
  const st = [it('Red Egg Crab', 20), it('Hermit Crab', 10)]; PPI.applyRules(st, C, 3);
  for (const goal of ['money', 'energy']) { const pl = PPI.planCooking(st, C, {unlocked: () => true, ignoreOther: false, covered: all, goal});
    assert(pl.steps.length && pl.steps.every(s => s.items.every(x => x.name !== 'Red Egg Crab')), goal + ': ไม่ใช้ปูพิษ'); } }
{ // ทั้งเน้นเงินและเน้นพลัง: ทำตามแผนครบ + ติ๊กทำแล้วทุกรอบ ต้องเหลือทุกไอเทม (ชื่อ+สีพื้น+ดาว) >= keepMin
  const mk = () => [it('Bluelined Angelfish', 14), it('Goldfish', 9, 2), it('Bluegill', 7, 1, 'purple'), it('Hermit Crab', 12), it('Pearl Oyster', 3), it('Blue Crab', 2), it('Sardine', 1)];
  for (const goal of ['money', 'energy']) {
    let st = mk(); PPI.applyRules(st, C, 99);
    const pl = PPI.planCooking(st, C, {unlocked: () => true, ignoreOther: false, covered: all, goal});
    for (const c of st) assert(c.count - c.cookUsed - c.sellable >= Math.min(c.count, C.keepMin), goal + ' แผน: ' + c.name + ' เหลือไม่ถึง 2');
    const stock = Object.fromEntries(st.map(c => [[c.name, c.rarity, c.stars, false].join('|'), {count: c.count, t: 1}]));
    PPI.applyDone(stock, pl.steps.map(s => ({t: 2, use: Object.fromEntries(s.items.map(x => [x.key, x.qty]))})));
    for (const c of st) assert(stock[[c.name, c.rarity, c.stars, false].join('|')].count >= Math.min(c.count, C.keepMin), goal + ' ติ๊กครบ: ' + c.name);
    st = Object.entries(stock).map(([k, v]) => { const [n, r, s] = k.split('|'); return it(n, v.count, +s, r); }); PPI.applyRules(st, C, 99);
    const again = PPI.planCooking(st, C, {unlocked: () => true, ignoreOther: false, covered: all, goal});
    assert.strictEqual(again.steps.length, 0, goal + ': หลังติ๊กครบ ไม่มีรอบใหม่มากินของที่เก็บ'); } }
{ // ยอดรวม: เงิน = ผลรวมราคาจาน, พลัง = ผลรวม (จำนวนจาน × Strength ของเมนู) ไม่ปนกันระหว่างโหมด
  for (const goal of ['money', 'energy']) {
    const st = [it('Bluelined Angelfish', 14), it('Goldfish', 9, 2), it('Hermit Crab', 12), it('Pearl Oyster', 8)]; PPI.applyRules(st, C, 99);
    const pl = PPI.planCooking(st, C, {unlocked: () => true, ignoreOther: false, covered: all, goal}), sum = k => pl.steps.reduce((a, s) => a + s[k], 0);
    assert.strictEqual(sum('dough'), pl.plan.reduce((a, e) => a + e.dough, 0), goal + ': ยอดโด = ผลรวมราคาจาน');
    assert.strictEqual(sum('energy'), pl.steps.reduce((a, s) => a + s.n * s.rc.e, 0), goal + ': ยอดพลัง = จาน × Strength');
    assert.notStrictEqual(sum('energy'), sum('dough'), goal + ': ยอดพลังไม่ใช่ยอดโด'); } }
// วงกลมสองวงชิดกันพอดี ต้องแยกเป็น 2 ช่อง
{ const w = 400, h = 160, im = {width: w, height: h, data: new Uint8ClampedArray(w*h*4)};
  for (let i = 0; i < w*h; i++) im.data.set([229, 225, 203, 255], i*4);
  for (const ox of [50, 134]) for (let y = -42; y <= 42; y++) for (let x = -42; x <= 42; x++) if (x*x + y*y <= 42*42) im.data.set([159,133,165,255], ((50+y)*w + ox+x)*4);
  assert.strictEqual(PPI.detectSlots(im, C).length, 2, 'วงชิดกัน'); }
{ // ทองที่อ่านดาวไม่ได้: ต้องตรวจ ไม่ใช่ขายได้
  const g = it('Bluegill', 5, 0, 'gold'); PPI.applyRules([g], C, 3);
  assert.strictEqual(g.status, 'unk'); assert.strictEqual(g.sellable, 0); assert.strictEqual(g.cookAvail || 0, 0);
  const p = it('Red Egg Crab', 5, 0, 'gold'); PPI.applyRules([p], C, 3); assert.strictEqual(p.status, 'unk', 'ทองมีพิษ อ่านดาวไม่ได้ ก็ห้ามขาย'); }
{ // ทอง 1-2★ จากภาพจริงทุกภาพ: ไม่ขายจนกว่ายืนยันดาว; ยืนยันแล้วขายได้
  let gold = 0;
  for (const f in S) { const sl = PPI.detectSlots(IMG[f], C), L0 = {icons: [], rarityRef: {}, digits: []};
    const idx = [...S[f].rarity].flatMap((r, i) => r === 'g' && S[f].stars[i] < '3' ? [i] : []);
    const read = () => { const cs = PPI.analyze(IMG[f], sl, L0, C); idx.forEach(i => cs[i].name = 'Bluegill'); return PPI.applyRules(cs, C, 3); };
    let cs = read(); for (const i of idx) { gold++; assert.strictEqual(cs[i].status, 'unk', f + ':' + i); assert.strictEqual(cs[i].sellable, 0); assert.match(cs[i].rule.note, /ยืนยันดาว/); }
    idx.forEach(i => sl[i].ov = {name: 'Bluegill', stars: +S[f].stars[i], count: 5}); cs = read(); if (idx.length) assert(cs[idx[0]].sellable > 0, f + ' ยืนยันแล้วขายได้'); }
  assert(gold > 0, 'ภาพตัวอย่างมีทอง'); }
{ // คลังของฉัน: ของเก่าที่ยังไม่ยืนยัน และภาพใหม่ที่ยังไม่ยืนยัน ต้องไม่เหลือแถวทองที่ขายได้ค้าง
  const e = (stars, t, sure) => ({name: 'Bluegill', rarity: 'gold', stars, radiant: false, count: 5, t, sure});
  const old = PPI.unsureGold({'Bluegill|gold|2|false': e(2, 1), 'Goldfish|gold|3|false': Object.assign(e(3, 1), {name: 'Goldfish'})});
  assert.deepStrictEqual(Object.keys(old).sort(), ['Bluegill|gold||false', 'Goldfish|gold|3|false']);
  const two = PPI.unsureGold({'Bluegill|gold|1|false': e(1, 1), 'Bluegill|gold|2|false': Object.assign(e(2, 2), {count: 3})});
  assert.deepStrictEqual(Object.values(two).map(v => [v.count, v.t]), [[8, 2]], 'ยุบ 1★ กับ 2★ ต้องไม่ทำจำนวนหาย');
  assert.deepStrictEqual(Object.keys(PPI.unsureGold({'Rice|gold|2|false': Object.assign(e(2, 1), {name: 'Rice'})})), ['Rice|gold|2|false'], 'พืชไม่ต้องยืนยันดาว');
  const s1 = PPI.updateStock({'Bluegill|gold|2|false': e(2, 1, true)}, [e(null)], 2); assert.deepStrictEqual(Object.keys(s1), ['Bluegill|gold||false']);
  const s2 = PPI.updateStock(s1, [e(1)], 3); assert.deepStrictEqual(Object.keys(s2), ['Bluegill|gold|1|false']); assert.deepStrictEqual(Object.keys(PPI.unsureGold(s2)), ['Bluegill|gold|1|false'], 'ยืนยันแล้วไม่ถูกรีเซ็ต'); }
{ // วัตถุดิบไม่มีราคา: เน้นพลังทำได้, เน้นเงินข้ามพร้อมบอกเหตุผล, ราคาจานนับเฉพาะของที่รู้ราคา
  const opt = d => ({unlocked: rc => rc.d === d, ignoreOther: false, covered: all});
  const only = DATA.recipes.find(r => r.ing.length && r.e != null && r.ing.every(([n]) => { const x = PPI.byName(n); return x && x.p == null; }));
  assert(only, 'มีสูตรที่ใช้แต่ของไม่มีราคา');
  const mk = () => { const st = only.ing.map(([n]) => it(n, 20, null)); PPI.applyRules(st, C, 99); return st; };
  const money = PPI.planCooking(mk(), C, opt(only.d));
  assert.strictEqual(money.steps.length, 0); assert(money.skipped.some(([r, why]) => r === only && /ไม่ทราบราคา/.test(why)), 'เน้นเงินต้องบอกเหตุผล');
  const energy = PPI.planCooking(mk(), C, Object.assign({goal: 'energy'}, opt(only.d)));
  assert(energy.steps.length && energy.steps.every(s => s.dough === 0 && s.noPrice.length), 'เน้นพลังทำได้ ไม่เดาราคา');
  const mixed = DATA.recipes.find(r => { const p = r.ing.map(([n]) => PPI.byName(n)); return p.every(Boolean) && p.some(x => x.p == null) && p.some(x => x.p != null); });
  if (mixed) { const st = mixed.ing.map(([n]) => it(n, 20, 1)); PPI.applyRules(st, C, 99);
    const s = PPI.planCooking(st, C, opt(mixed.d)).steps[0];
    if (s) assert(s.noPrice.length && s.dough > 0, 'สูตรผสม: มีราคาเฉพาะส่วนที่รู้'); const st1 = mixed.ing.map(([n]) => it(n, 20, 1)); PPI.applyRules(st1, C, 99);
    const p1 = PPI.planCooking(st1, C, Object.assign({mastery: () => 1}, opt(mixed.d)));
    assert(p1.steps.length || p1.skipped.some(([r, why]) => r === mixed && /ไม่ทราบราคา/.test(why)), 'ชำนาญ 1: ห้ามหายเงียบ');
    console.log('สูตรผสม:', mixed.d, s ? s.dough : 'ไม่คุ้ม'); } }
{ // ลืมสิ่งที่สอน: แยกสี เลข ไอคอน
  const mk = () => [{icons: [1], rarityRef: {gold: [[1, 2, 3]]}, digits: [1]}, [{ov: {name: 'x', radiant: true, rarity: 'gold', count: 2, stars: 3}}, {}]];
  for (const [kind, gone] of [['rarityRef', ['rarity']], ['digits', ['count']], ['icons', ['name', 'radiant']]]) { const [L, sl] = mk(); PPI.forget(L, sl, kind);
    assert.deepStrictEqual(L[kind], kind === 'rarityRef' ? {} : []); assert.strictEqual(Object.keys(L).filter(k => JSON.stringify(L[k]).length > 2).length, 2, 'อีกสองอย่างยังอยู่');
    assert.deepStrictEqual(Object.keys(sl[0].ov).sort(), ['count', 'name', 'radiant', 'rarity', 'stars'].filter(k => !gone.includes(k))); } }
console.log('ALL OK');
