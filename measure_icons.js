// node measure_icons.js : วัดว่าไอคอนในคลังแยกกันออกไหม (ทุกไอเทมที่มีภาพ) โดยวาดไอคอนลงช่องจำลอง
// ขนาดคลาด ±8% เลื่อน ±4% แล้วให้ matchWeb ตอบ -> ถูก / ไม่แน่ใจ (ไม่ตอบ) / ผิด แยกตามหมวด
// ไม่ใช่ความแม่นกับภาพเกมจริง: ภาพจริงมีตัวเลข ดาว การย่อภาพของเกม ที่การจำลองนี้ไม่มี
const vm = require('vm'), fs = require('fs'), png = require('./png.js');
global.window = global; for (const f of ['config.js', 'data.js', 'icons.js', 'core.js']) vm.runInThisContext(fs.readFileSync(__dirname + '/' + f, 'utf8'));
const C = CONFIG, RING = {white: [203, 203, 198], purple: [159, 133, 165], gold: [211, 166, 60]}, SAND = [229, 225, 203];
function slot(icon, ring, scale, ox, oy) {
  const R = 60, W = 160, cx = 80, cy = 80, d = new Uint8ClampedArray(W * W * 4), {width: w, height: h, data: s} = icon;
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (s[(y*w+x)*4+3] > 128) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const sc = 1.55 * R * scale / Math.max(x1-x0+1, y1-y0+1), bx = (x0+x1)/2, by = (y0+y1)/2;
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    let c = Math.hypot(x - cx, y - cy) <= R ? ring : SAND, a = 0;
    const X = Math.round(bx + (x - cx - ox*R) / sc), Y = Math.round(by + (y - cy - oy*R) / sc);
    if (X >= 0 && Y >= 0 && X < w && Y < h) { const i = (Y*w+X)*4; a = s[i+3] / 255; c = c.map((v, k) => v * (1 - a) + s[i+k] * a); }
    d.set([...c, 255], (y*W+x)*4); }
  return {img: {width: W, height: W, data: d}, cx, cy, R};
}
const L = {icons: [], rarityRef: {}, digits: []}, res = {}, bad = [];
for (const it of DATA.items.filter(i => i.f && fs.existsSync(`${__dirname}/../PetitPlanetDB/images/${i.f}`))) {
  const icon = png(fs.readFileSync(`${__dirname}/../PetitPlanetDB/images/${it.f}`)), r = res[it.k] ||= {n: 0, ok: 0, none: 0, wrong: 0};
  for (const [ring, scale, ox, oy] of [['white', 1, 0, 0], ['purple', 0.92, 0.04, -0.03], ['gold', 1.08, -0.04, 0.03]]) {
    const S = slot(icon, RING[ring], scale, ox, oy), cell = PPI.analyzeCell(S.img, S.cx, S.cy, S.R, L, C), m = PPI.matchWeb(cell, C);
    r.n++; if (!m) r.none++; else if (m.name === it.n) r.ok++; else { r.wrong++; bad.push(`${it.k}: ${it.n} -> ${m.name}`); } }
}
for (const [k, r] of Object.entries(res)) console.log(k.padEnd(9), `ถูก ${(100*r.ok/r.n).toFixed(0)}%  ไม่แน่ใจ ${(100*r.none/r.n).toFixed(0)}%  ผิด ${r.wrong}/${r.n}`);
if (bad.length) console.log('ผิด:', bad.slice(0, 30).join(' | '));
// ไอเทมที่ไม่อยู่ในคลังภาพ (เศษไม้ วัสดุ ฯลฯ) จำลองด้วยการเอาไอคอนตัวเองออกจากคลัง: ควรได้ "ไม่แน่ใจ" ไม่ใช่ชื่ออื่น
const ALL = WEB_ICONS, fp = {}, fpBad = [];
for (const it of DATA.items.filter(i => i.f && fs.existsSync(`${__dirname}/../PetitPlanetDB/images/${i.f}`))) {
  window.WEB_ICONS = ALL.filter(t => t.n !== it.n); const r = fp[it.k] ||= {n: 0, wrong: 0};
  const S = slot(png(fs.readFileSync(`${__dirname}/../PetitPlanetDB/images/${it.f}`)), RING.white, 1, 0, 0), m = PPI.matchWeb(PPI.analyzeCell(S.img, S.cx, S.cy, S.R, L, C), C);
  r.n++; if (m) { r.wrong++; fpBad.push(`${it.n} -> ${m.name}`); } }
console.log('\nไอเทมนอกคลังภาพถูกเดาเป็นชื่ออื่น:'); for (const [k, r] of Object.entries(fp)) console.log(k.padEnd(9), `${r.wrong}/${r.n}`);
console.log(fpBad.slice(0, 40).join(' | '));
// node measure_icons.js <โฟลเดอร์ภาพไอเทมอื่น> : ไอเทมจริงที่ไม่อยู่ในคลังภาพ (วัสดุ ไม้ ฯลฯ) ไม่ควรได้ชื่อ
window.WEB_ICONS = ALL;
if (process.argv[2]) { let n = 0, w = []; for (const f of fs.readdirSync(process.argv[2]).filter(f => f.endsWith('.png'))) {
  const S = slot(png(fs.readFileSync(process.argv[2] + '/' + f)), RING.white, 1, 0, 0), c = PPI.analyzeCell(S.img, S.cx, S.cy, S.R, L, C), m = PPI.matchWeb(c, C);
  n++; if (m) w.push(f + ' -> ' + m.name + ' ' + c.webDist.toFixed(0) + '/' + c.webMargin.toFixed(0)); }
  console.log(`\nไอเทมอื่นจริงถูกเดาเป็นชื่อในคลัง: ${w.length}/${n}`); console.log(w.join(' | ')); }
