// node test_i18n.js : English page phrase table (no browser needed)
global.window = global; global.location = {search: '?lang=en', pathname: ''};
global.localStorage = {setItem() {}, getItem() { return null; }}; global.document = {addEventListener() {}, documentElement: {}};
const vm = require('vm'), fs = require('fs'), a = require('assert');
vm.runInThisContext(fs.readFileSync(__dirname + '/data.js', 'utf8')); vm.runInThisContext(fs.readFileSync(__dirname + '/i18n.js', 'utf8'));
a.strictEqual(T('เห็นล่าสุด 12 ธ.ค. 2569 04:45'), 'last seen 12 Dec 2026 04:45'); // Buddhist year after a month only
a.strictEqual(T('เหลือทำอีก 2540 โด'), 'Still to cook: 2540 Dough');     // other 25xx numbers untouched
a.strictEqual(T('แมลง 1★: เก็บไว้ทำปุ๋ย ไม่ขาย (ไม่ใช้ทำอาหาร)'), 'Bug 1★: keep for compost do not sell (not for cooking)');
a.strictEqual(T('สำหรับเควส (เก็บไว้ 2 ชิ้น) ที่เหลือเก็บไว้ทำปุ๋ย'), 'For quests (keep 2) keep the rest for compost');
a.strictEqual(T('สำหรับเควส (เก็บไว้ 2 ชิ้น) ที่เหลือขาย'), 'For quests (keep 2) sell the rest');
a.strictEqual(T('แตะวงกลมหรือปุ่ม "เลือกภาพ" แล้วเลือกภาพหน้าคลัง (เลือกหลายภาพพร้อมกันได้)'), 'Tap the circle or "Choose images", then pick inventory screenshots (several at once is fine)');
a.strictEqual(T('เว็บแฟนเมด ไม่เกี่ยวข้องกับ HoYoverse · '), 'Fan-made, not affiliated with HoYoverse · '); // ประกาศท้ายหน้า
a.match(fs.readFileSync(__dirname + '/index.html', 'utf8'), /<footer>[^]*Copyright © COGNOSPHERE\. All Rights Reserved\.[^]*respective rights holders\.[^]*<\/footer>/);
// ตัวนับคนเข้า: มีแค่สคริปต์ GoatCounter ตัวเดียว path คงที่ (ให้ bossweb รวมยอดได้)
{ const h = fs.readFileSync(__dirname + '/index.html', 'utf8'), g = h.match(/<script data-goatcounter=[^>]*>/g) || [];
  a.strictEqual(g.length, 1); a.match(g[0], /fortpark21\.goatcounter\.com\/count/); a.match(g[0], /"path":"\/petit-planet-inventory\/"/); }
// ลิงก์ไปเครื่องมือพี่น้อง: เปิดแท็บใหม่เสมอ
{ const h = fs.readFileSync(__dirname + '/index.html', 'utf8');
  for (const u of ['https://fortpark21.github.io/petit-planet-farm-planner/', 'https://fortpark21.github.io/petit-planet-farm-planner/kitchen-garden/'])
    a.match(h, new RegExp('<a href="' + u.replace(/[.\/]/g, '\\$&') + '" target="_blank" rel="noopener"'));
  a.strictEqual(T('ผังปลูกผัก ↗'), 'Farm planner ↗'); a.strictEqual(T('ครัวในสวน ↗'), 'Kitchen garden ↗'); }
console.log('i18n OK');
