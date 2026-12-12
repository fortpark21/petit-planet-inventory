// node test_i18n.js : English page phrase table (no browser needed)
global.window = global; global.location = {search: '?lang=en', pathname: ''};
global.localStorage = {setItem() {}, getItem() { return null; }}; global.document = {addEventListener() {}, documentElement: {}};
const vm = require('vm'), fs = require('fs'), a = require('assert');
vm.runInThisContext(fs.readFileSync(__dirname + '/data.js', 'utf8')); vm.runInThisContext(fs.readFileSync(__dirname + '/i18n.js', 'utf8'));
a.strictEqual(T('เห็นล่าสุด 12 ธ.ค. 2569 04:45'), 'last seen 12 Dec 2026 04:45'); // Buddhist year after a month only
a.strictEqual(T('เหลือทำอีก 2540 โด'), 'Still to cook: 2540 Dough');     // other 25xx numbers untouched
a.strictEqual(T('แมลง 1★: เก็บไว้ทำปุ๋ย ไม่ขาย (ไม่ใช้ทำอาหาร)'), 'Bug 1★: keep for compost do not sell (not for cooking)');
a.strictEqual(T('เว็บแฟนเมด ไม่เกี่ยวข้องกับ HoYoverse · '), 'Fan-made, not affiliated with HoYoverse · '); // ประกาศท้ายหน้า
a.match(fs.readFileSync(__dirname + '/index.html', 'utf8'), /<footer>[^]*Copyright © COGNOSPHERE\. All Rights Reserved\.[^]*respective rights holders\.[^]*<\/footer>/);
console.log('i18n OK');
