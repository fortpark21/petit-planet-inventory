// node build_icons.js : ../PetitPlanetDB/images/*.png (จาก fetch_images.js) -> icons.js ลายนิ้วมือไอคอนในตัว ใช้จับชื่ออัตโนมัติแบบออฟไลน์
const vm = require('vm'), fs = require('fs'), png = require('./png.js');
global.window = global; for (const f of ['config.js', 'data.js', 'core.js']) vm.runInThisContext(fs.readFileSync(__dirname + '/' + f, 'utf8'));
const out = [];
for (const c of DATA.items) { const f = c.f && `${__dirname}/../PetitPlanetDB/images/${c.f}`;
  if (f && fs.existsSync(f)) { const ic = png(fs.readFileSync(f)); out.push({n: c.n, h: CONFIG.vision.web.ks.map(k => PPI.hex(PPI.iconSig(ic, k)))}); } } // หลายขนาด: เกมวาดแต่ละตัวใหญ่ไม่เท่ากัน
fs.writeFileSync(__dirname + '/icons.js', '// สร้างโดย build_icons.js (ภาพจาก gameta.gg)\nwindow.WEB_ICONS=' + JSON.stringify(out) + ';\n');
console.log(out.length, 'ไอคอน จาก', DATA.items.length, 'ไอเทม');
