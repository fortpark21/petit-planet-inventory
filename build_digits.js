// node build_digits.js : สร้าง digits.js (แม่แบบตัวเลขจากภาพจริงใน samples.json) ให้อ่านจำนวนได้โดยไม่ต้องสอน
const vm = require('vm'), fs = require('fs');
global.window = global; for (const f of ['config.js', 'data.js', 'core.js']) vm.runInThisContext(fs.readFileSync(__dirname + '/' + f, 'utf8'));
const S = JSON.parse(fs.readFileSync(__dirname + '/samples.json', 'utf8')), out = new Map();
for (const [file, t] of Object.entries(S)) {
  const img = require('./png.js')(fs.readFileSync(__dirname + '/' + file));
  PPI.analyze(img, PPI.detectSlots(img, CONFIG), {icons: [], rarityRef: {}, digits: []}, CONFIG).forEach((c, i) => {
    const s = String(t.counts[i]); if (!(t.countMiss || []).includes(i) && t.counts[i] > 1 && c.glyphs.length === s.length) [...s].forEach((d, j) => out.set(c.glyphs[j].join(''), d)); });
}
fs.writeFileSync(__dirname + '/digits.js', '// สร้างโดย build_digits.js\nwindow.DEFAULT_DIGITS=' + JSON.stringify([...out].map(([bits, d]) => ({d, bits}))) + ';\n');
console.log(out.size, 'แม่แบบ', [...new Set(out.values())].sort().join(''));
