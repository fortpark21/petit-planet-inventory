// node fetch_images.js : ดาวน์โหลดภาพไอเทมจาก gameta.gg ครั้งเดียว -> ../PetitPlanetDB/images/<หมวด>/*.png + images.csv (ไว้ใช้ร่วมกับโปรเจคอื่น)
// เพิ่มไฟล์ใหม่เท่านั้น ไม่แก้ข้อมูลเดิมของ DB; ไฟล์ที่ได้ตรวจว่าเป็น PNG ก่อนบันทึก
const fs = require('fs'), path = require('path');
const BASE = 'https://gameta.gg/petit-planet', OUT = path.join(__dirname, '..', 'PetitPlanetDB', 'images');
const page = async p => (await fetch(`${BASE}/th/${p}/`)).text();
// แยกการ์ด <a href="/th/<cat>/<slug>/">...</a> แล้วเก็บรูป /pp/<hash>.webp กับ alt
function cards(html, cat) {
  const out = [], re = new RegExp(`<a[^>]*href="/petit-planet/th/${cat}/([a-z0-9-]+)/"[^>]*>([\\s\\S]*?)</a>`, 'g'); let m;
  while ((m = re.exec(html))) { const imgs = [...m[2].matchAll(/<img[^>]*>/g)].map(t => ({
      hash: (t[0].match(/\/pp\/([0-9a-f]+)\.webp/) || [])[1], alt: ((t[0].match(/alt="([^"]*)"/) || [])[1] || '').replace(/^Petit Planet /, '') })).filter(i => i.hash);
    out.push({slug: m[1], imgs, text: m[2].replace(/<[^>]+>/g, ' ')}); }
  return out;
}
(async () => {
  const rows = [], add = (cat, file, name_th, srcPage, hash) => { if (!rows.some(r => r.cat === cat && r.file === file)) rows.push({cat, file, name_th, srcPage, hash}); };
  for (const [p, cat] of [['fish', 'fish'], ['bugs', 'bug'], ['shore-creatures', 'shore'], ['crops', 'crop']])
    for (const c of cards(await page(p), p)) if (c.imgs[0]) add(cat, c.slug, c.imgs[0].alt, `${p}/${c.slug}/`, c.imgs[0].hash);
  for (const c of cards(await page('flowers'), 'flowers')) for (const i of c.imgs) if (i.alt) add('flower', i.alt, i.alt, `flowers/${c.slug}/`, i.hash);
  for (const c of cards(await page('trees'), 'trees')) // ต้นผลไม้: รูปที่ 2 = ผลผลิต; เห็ด: รูปแรก = ตัวเห็ด; ต้นไม้อื่นให้แค่ไม้ ไม่เอา
    if (/^(apple-tree|plum-tree|mango-tree|avocado-tree|cactus|bamboo)$/.test(c.slug) && c.imgs[1]) add('fruit', c.slug, '', `trees/${c.slug}/`, c.imgs[1].hash);
    else if (/-mushroom$/.test(c.slug) && c.imgs[0]) add('mushroom', c.slug, c.imgs[0].alt, `trees/${c.slug}/`, c.imgs[0].hash);
  for (const c of cards(await page('recipes'), 'recipes')) if (c.imgs[0] && c.imgs[0].alt) add('dish', c.slug, c.imgs[0].alt, `recipes/${c.slug}/`, c.imgs[0].hash);
  console.log('พบ', rows.length, 'ภาพ', JSON.stringify(rows.reduce((a, r) => (a[r.cat] = (a[r.cat] || 0) + 1, a), {})));
  let ok = 0;
  for (const r of rows) {
    const dir = path.join(OUT, r.cat), file = path.join(dir, r.file + '.png'); fs.mkdirSync(dir, {recursive: true});
    r.url = `${BASE}/_ipx/f_png&s_160x112&fit_inside/pp/${r.hash}.webp`;
    if (!fs.existsSync(file)) {
      const buf = Buffer.from(await (await fetch(r.url)).arrayBuffer());
      if (buf.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') { console.log('ไม่ใช่ PNG:', r.cat, r.file); continue; }
      fs.writeFileSync(file, buf); await new Promise(res => setTimeout(res, 150)); }
    ok++; r.ok = 1;
  }
  const q = s => '"' + String(s).replace(/"/g, '""') + '"';
  fs.writeFileSync(path.join(OUT, 'images.csv'), '﻿category,file,name_th,source_page,image_url\n' +
    rows.filter(r => r.ok).map(r => [r.cat, `${r.cat}/${r.file}.png`, r.name_th, `${BASE}/th/${r.srcPage}`, r.url].map(q).join(',')).join('\n') + '\n');
  console.log('บันทึก', ok, 'ภาพ ->', OUT);
})();
