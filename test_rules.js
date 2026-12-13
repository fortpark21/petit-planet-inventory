// node test_rules.js : กฎขาย/เก็บที่ไม่ต้องใช้ภาพตัวอย่าง (แมลง 1★ เก็บทำปุ๋ยหรือขาย + แมลงเควส)
const vm = require('vm'), fs = require('fs'), a = require('assert');
global.window = global; for (const f of ['config.js', 'data.js', 'core.js']) vm.runInThisContext(fs.readFileSync(__dirname + '/' + f, 'utf8'));
const C0 = CONFIG, cfg = o => Object.assign({}, C0, o);
const b = (name, rarity, stars, count = 5) => ({name, rarity, stars, count, empty: false});
const QUEST = ['Silk Moth', 'Ground Beetle', 'Kabuto Beetle', 'Honey Bee', 'Firefly', 'Green Tortoise Beetle'];
a.deepStrictEqual(C0.questBugs, QUEST, 'แมลงเควส 6 ชนิด');
for (const n of QUEST) a.strictEqual((PPI.byName(n) || {}).k, 'bug', n + ' อยู่ใน data.js เป็นแมลง');
a.strictEqual(C0.bugMode, 'compost', 'ค่าเริ่มต้น = เก็บไว้ทำปุ๋ย (เหมือนเดิม)');
const NONQ = 'Odorous House Ant';

{ // เก็บไว้ทำปุ๋ย (ค่าเริ่มต้น): แมลง 1★ ทุกสีพื้นเก็บหมด ไม่ขาย; แมลงเควสขึ้นป้ายสำหรับเควส
  const C = cfg({bugMode: 'compost'});
  const q = ['white', 'purple', 'gold'].map(r => b('Silk Moth', r, 1)), n = b(NONQ, 'white', 1);
  PPI.applyRules([...q, n], C, 1);
  for (const c of q) { a.strictEqual(c.sellable, 0, 'เควส 1★ ' + c.rarity + ' ไม่ขาย'); a.strictEqual(c.status, 'yellow');
    a.match(c.rule.note, /^สำหรับเควส \(เก็บไว้ 2 ชิ้น\)/, 'ป้ายเควส'); a.match(c.rule.note, /ทำปุ๋ย/); a.strictEqual(c.cookAvail, 0); }
  a.strictEqual(n.sellable, 0); a.match(n.rule.note, /^แมลง 1★: เก็บไว้ทำปุ๋ย/, 'แมลงไม่ใช่เควส ข้อความเดิม'); }

{ // ขายได้: แมลง 1★ ใช้กฎแมลงปกติ (ยังเหลือ keepMin 2); แมลงเควสเก็บ 2 ขึ้นป้ายเควส
  const C = cfg({bugMode: 'sell'});
  const qs = QUEST.map(nm => b(nm, 'white', 1)), qp = b('Honey Bee', 'purple', 1), n = b(NONQ, 'white', 1);
  PPI.applyRules([...qs, qp, n], C, 1);
  for (const c of [...qs, qp]) { a.strictEqual(c.sellable, 3, c.name + ' ' + c.rarity + ' 1★ ขาย 3 เก็บ 2'); a.strictEqual(c.keepN, 2);
    a.strictEqual(c.status, 'green'); a.match(c.rule.note, /^สำหรับเควส \(เก็บไว้ 2 ชิ้น\) ที่เหลือ/); }
  a.strictEqual(n.sellable, 3, 'แมลงไม่ใช่เควส 1★ ขายได้ (เหลือ 2 ตามกฎเก็บขั้นต่ำ)'); a.doesNotMatch(n.rule.note, /เควส/);
  const one = b('Firefly', 'white', 1, 2); PPI.applyRules([one], C, 1); a.strictEqual(one.sellable, 0, 'มี 2 ชิ้น = ขายไม่ได้'); }

{ // กฎอื่นไม่เปลี่ยน: Radiant ห้ามขาย, ทองยังไม่ยืนยันดาว = ต้องตรวจ, 3★ ทำอาหาร, แมลงเควส 2★ ยังเก็บ 2
  for (const mode of ['compost', 'sell']) { const C = cfg({bugMode: mode});
    const rad = Object.assign(b('Kabuto Beetle', 'white', 1), {radiant: true}), g0 = b('Firefly', 'gold', 0), s3 = b('Firefly', 'white', 3), w2 = b('Ground Beetle', 'white', 2), p2 = b('Green Tortoise Beetle', 'purple', 2);
    PPI.applyRules([rad, g0, s3, w2, p2], C, 1);
    a.strictEqual(rad.status, 'red', mode + ' Radiant'); a.strictEqual(rad.sellable, 0);
    a.strictEqual(g0.status, 'unk', mode + ' ทองรอยืนยัน'); a.strictEqual(s3.sellable, 0, mode + ' 3★ ไม่ขายสด'); a.match(s3.rule.note, /^3★/);
    for (const c of [w2, p2]) { a.strictEqual(c.sellable, 3, mode + ' ' + c.name + ' 2★'); a.match(c.rule.note, /^สำหรับเควส/); } } }

{ // บล็อกเดิมใน test.js (แมลง 1★ ทุกสีพื้น เก็บ; 2★/3★ กฎเดิม) ต้องยังผ่านกับค่าเริ่มต้น
  const C = C0, one = ['white', 'purple', 'gold'].map(r => b('Ground Beetle', r, 1)), w2 = b(NONQ, 'white', 2), p2 = b('Ground Beetle', 'purple', 2), w3 = b('Ground Beetle', 'white', 3);
  PPI.applyRules([...one, w2, p2, w3], C, 1);
  for (const c of one) { a.strictEqual(c.sellable, 0); a.strictEqual(c.status, 'yellow'); a.strictEqual(c.cookAvail, 0); a.match(c.rule.note, /ทำปุ๋ย/); }
  a.strictEqual(w2.sellable, 3); a.strictEqual(p2.sellable, 3); a.strictEqual(w3.sellable, 0); a.strictEqual(w3.cookAvail, 3); }
console.log('rules OK');
