// ตรรกะล้วน (ไม่แตะ DOM) ใช้ได้ทั้งเบราว์เซอร์และ node (test.js)
(function (root) {
  const dist = (a, b) => Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2]);
  const median = a => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
  const px = (img, x, y) => { x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= img.width || y >= img.height) return [0,0,0];
    const i = (y * img.width + x) * 4; return [img.data[i], img.data[i+1], img.data[i+2]]; };
  const medColor = pts => [0,1,2].map(c => median(pts.map(p => p[c])));
  const sat = c => { const mx = Math.max(...c), mn = Math.min(...c); return mx ? (mx-mn)/mx : 0; };

  // ---- ภาพ ----
  function blobs(w, h, mask, minArea) { // 4-connected components -> [{x0,y0,x1,y1,n}]
    const seen = new Uint8Array(w*h), out = [];
    for (let s = 0; s < w*h; s++) {
      if (!mask[s] || seen[s]) continue;
      const st = [s]; seen[s] = 1; const b = {x0: w, y0: h, x1: 0, y1: 0, n: 0};
      while (st.length) { const p = st.pop(), x = p % w, y = (p / w) | 0;
        b.n++; b.x0 = Math.min(b.x0, x); b.x1 = Math.max(b.x1, x); b.y0 = Math.min(b.y0, y); b.y1 = Math.max(b.y1, y);
        for (const q of [p-1, p+1, p-w, p+w]) { if (q < 0 || q >= w*h) continue;
          if ((q === p-1 && x === 0) || (q === p+1 && x === w-1)) continue;
          if (mask[q] && !seen[q]) { seen[q] = 1; st.push(q); } } }
      if (b.n >= minArea) out.push(b);
    }
    return out;
  }
  function glyphBits(sub, w, mask, b) { // ย่อ glyph เป็นบิต 6x9
    const GW = 10, GH = 15, bits = [], bw = b.x1-b.x0+1, bh = b.y1-b.y0+1;
    for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
      let on = 0, tot = 0;
      for (let y = Math.floor(gy*bh/GH); y < Math.max(Math.ceil((gy+1)*bh/GH), Math.floor(gy*bh/GH)+1); y++)
        for (let x = Math.floor(gx*bw/GW); x < Math.max(Math.ceil((gx+1)*bw/GW), Math.floor(gx*bw/GW)+1); x++) {
          tot++; if (mask[(b.y0+y)*w + b.x0+x]) on++; }
      bits.push(on/tot > 0.4 ? 1 : 0);
    }
    return bits;
  }
  // grid = {x0,y0,dx,dy,cols,rows}  (x0,y0 = จุดกึ่งกลางช่องแรก)
  // ---- หาวงกลมอัตโนมัติ (ไม่สนว่าเรียงเป็นแถวหรือโค้ง) -> [{cx,cy,R}] ----
  function pageBg(img) { // สีที่พบบ่อยสุด (ควอนไทซ์ 16 ระดับ) = พื้นหน้าคลัง
    const h = new Map(), step = Math.max(1, Math.floor(img.width*img.height / 200000));
    for (let i = 0; i < img.width*img.height; i += step) { const d = img.data, k = (d[i*4]>>4)<<8 | (d[i*4+1]>>4)<<4 | d[i*4+2]>>4; h.set(k, (h.get(k) || 0) + 1); }
    let bk = 0, bn = -1; for (const [k, n] of h) if (n > bn) { bn = n; bk = k; }
    return [(bk>>8)*16+8, ((bk>>4)&15)*16+8, (bk&15)*16+8];
  }
  function detectSlots(img, C) {
    const D = C.vision.detect, W = img.width, H = img.height, bg = D.pageBg || pageBg(img);
    let m = new Uint8Array(W*H);
    for (let i = 0; i < W*H; i++) m[i] = dist([img.data[i*4], img.data[i*4+1], img.data[i*4+2]], bg) > D.bgDist ? 1 : 0;
    { // อุดรู: พื้นที่สีคล้ายพื้นที่ไม่ต่อกับขอบภาพ = ส่วนสว่างของตัวสัตว์ในวง
      const out = new Uint8Array(W*H), st = [];
      for (let x = 0; x < W; x++) st.push(x, (H-1)*W + x); for (let y = 0; y < H; y++) st.push(y*W, y*W + W-1);
      while (st.length) { const p = st.pop(); if (out[p] || m[p]) continue; out[p] = 1; const x = p % W;
        if (x > 0) st.push(p-1); if (x < W-1) st.push(p+1); if (p >= W) st.push(p-W); if (p < W*(H-1)) st.push(p+W); }
      for (let i = 0; i < W*H; i++) m[i] = out[i] ? 0 : 1; }
    for (let k = 0; k < D.erode; k++) { const e = new Uint8Array(W*H); // กัดขอบ แยกวงที่ชิดกัน
      for (let y = 1; y < H-1; y++) for (let x = 1; x < W-1; x++) { const i = y*W+x; e[i] = m[i] & m[i-1] & m[i+1] & m[i-W] & m[i+W]; }
      m = e; }
    const minR = D.minR, out = [];
    for (const b of blobs(W, H, m, Math.PI*minR*minR*0.7)) {
      // จุดศูนย์กลาง/รัศมีจากพื้นที่; เช็คว่ากลม: ในวงรัศมี r ต้องเต็มเกือบหมด
      let sx = 0, sy = 0, n = 0;
      for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) if (m[y*W+x]) { sx += x; sy += y; n++; }
      const cx = sx/n, cy = sy/n, r = Math.sqrt(b.n/Math.PI); let inn = 0, tot = 0;
      for (let y = Math.ceil(cy-r); y <= cy+r; y++) for (let x = Math.ceil(cx-r); x <= cx+r; x++)
        if ((x-cx)**2 + (y-cy)**2 <= r*r) { tot++; if (x >= 0 && y >= 0 && x < W && y < H && m[y*W+x]) inn++; }
      if (inn/tot >= D.round && r <= D.maxRFrac * Math.min(W, H)) out.push({cx, cy, R: r + D.erode});
    }
    // ตัดของที่ขนาดไม่เข้าพวก (ปุ่ม/ป้าย) เทียบมัธยฐาน
    const med = median(out.map(s => s.R) || [0]);
    const slots = out.filter(s => Math.abs(s.R - med) <= D.sizeTol * med);
    return sortSlots(slots);
  }
  function sortSlots(slots) { // เรียงเลขช่อง: ต่อเป็นแถวจากซ้ายไปขวา (แถวโค้งได้) แล้วเรียงแถวบน->ล่าง
    const rows = [];
    for (const x of [...slots].sort((a, b) => a.cx - b.cx)) {
      let best = null, bd = 1e9;
      for (const r of rows) { const l = r[r.length-1], dy = Math.abs(x.cy - l.cy);
        if (x.cx - l.cx < 3*x.R && dy < 1.2*x.R && dy < bd) { bd = dy; best = r; } }
      best ? best.push(x) : rows.push([x]);
    }
    const my = r => r.reduce((t, x) => t + x.cy, 0) / r.length;
    return rows.sort((a, b) => my(a) - my(b)).flat();
  }
  let DEF = null; // แม่แบบตัวเลขจากภาพจริง (digits.js) ใช้คู่กับที่ผู้ใช้สอน
  const defDigits = () => DEF && DEF.length ? DEF : DEF = (root.DEFAULT_DIGITS || []).map(t => ({d: t.d, bits: [...t.bits].map(Number)}));
  function analyzeCell(img, cx, cy, R, L, C) {
    const V = C.vision;
    // สีพื้นวง: มัธยฐาน 16 จุดชิดขอบ (0.92R) เพราะตัวปู/เม่นใหญ่ทับวงด้านใน
    const ring = medColor(Array.from({length: 16}, (_, i) => px(img, cx + 0.92*R*Math.cos(i*Math.PI/8), cy + 0.92*R*Math.sin(i*Math.PI/8))));
    const bg = medColor([[1,1],[-1,1],[1,-1],[-1,-1]].map(([sx, sy]) => px(img, cx + sx*1.15*R*0.8, cy + sy*1.15*R*0.8)));
    const cell = {cx, cy, R, ring, empty: dist(ring, bg) < V.emptyDist};
    if (cell.empty) return cell;
    // ความหายาก: ใกล้สีอ้างอิง (ค่าตั้งต้น + ที่เรียนไว้)
    let best = 1e9;
    for (const k of new Set([...C.rarityOrder, ...Object.keys(V.rarityRef), ...Object.keys(L.rarityRef)])) for (const ref of [...(V.rarityRef[k] || []), ...(L.rarityRef[k] || [])]) {
      const d = dist(ring, ref); if (d < best) { best = d; cell.rarity = k; } }
    // ดาว: นับกลุ่มสี ✦ มุมซ้ายบน
    const sx0 = Math.round(cx - 1.0*R), sy0 = Math.round(cy - 1.0*R), sw = Math.round(0.8*R), sh = sw;
    const m = new Uint8Array(sw*sh);
    for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) { const p = px(img, sx0+x, sy0+y); const rr = Math.hypot(sx0+x-cx, sy0+y-cy) / R; m[y*sw+x] = rr > V.sparkle.rMin && rr < V.sparkle.rMax && dist(p, V.sparkle.color) < V.sparkle.tol ? 1 : 0; } // ✦ อยู่บนขอบวง
    const sp = blobs(sw, sh, m, V.sparkle.minArea).filter(b => Math.hypot(sx0+(b.x0+b.x1)/2-cx, sy0+(b.y0+b.y1)/2-cy) / R >= V.sparkle.rCenter); // ศูนย์กลาง ✦ อยู่บนขอบวง (ไม่ใช่ปีกสีครีมในวง)
    cell.stars = Math.min(sp.length, 3) || 0; // 0 = อ่านไม่ได้
    // จำนวน: glyph ที่ต่างจากสีพื้นวงกลมมุมขวาล่าง (ตัว+ขอบ). ไม่มี glyph = 1
    const kx0 = Math.round(cx + 0.1*R), ky0 = Math.round(cy + 0.35*R), kw = Math.round(0.95*R), kh = Math.round(0.7*R);
    const km = new Uint8Array(kw*kh);
    for (let y = 0; y < kh; y++) for (let x = 0; x < kw; x++) {
      const p = px(img, kx0+x, ky0+y);
      km[y*kw+x] = (p[0]+p[1]+p[2])/3 < V.count.darkLum ? 1 : 0; } // เลขสีน้ำตาลเข้ม ขอบขาว
    const halo = (b, o) => { if (!o) return Math.max(halo(b, 1), halo(b, 2)); let n = 0, t = 0; // สัดส่วนพิกเซลขอบสว่างบนกรอบห่าง o px รอบ glyph
      for (let x = b.x0-o; x <= b.x1+o; x++) for (let y = b.y0-o; y <= b.y1+o; y++) if (x === b.x0-o || x === b.x1+o || y === b.y0-o || y === b.y1+o) {
        const p = px(img, kx0+x, ky0+y), l = (p[0]+p[1]+p[2])/3; t++; if ((l > V.count.haloLum && dist(p, ring) > V.count.haloRingDist) || l < V.count.darkLum) n++; } // สว่างแต่ไม่ใช่พื้นวงสีขาว; มืด = เลขตัวข้างๆ
      return n / t; };
    if (root.DEBUG) console.log("blobs", blobs(kw, kh, km, 3).map(b => [b.x0,b.y0,b.x1-b.x0+1,b.y1-b.y0+1,(b.n/((b.x1-b.x0+1)*(b.y1-b.y0+1))).toFixed(2),halo(b).toFixed(2)].join(",")).join(" | "));
    // เลข 5 ขีดกลางบางสีอ่อนกว่า -> ขาดเป็นสองก้อนบน/ล่าง: รวมก้อนที่ซ้อนกันแนวตั้ง ห่าง <= 3px
    const bl = blobs(kw, kh, km, 3).sort((a, b) => a.y0 - b.y0);
    for (let i = 0; i < bl.length; i++) for (let j = i + 1; j < bl.length; j++) { const a = bl[i], b = bl[j];
      const ov = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) + 1;
      const short = g => g.y1 - g.y0 + 1 < V.count.minH*R; // แต่ละก้อนเตี้ยเกินเป็นเลขเองได้
      if (a.y0 > 0 && short(a) && short(b) && b.y1 > a.y1 && b.y0 - a.y1 <= 3 && ov >= 0.6 * Math.min(a.x1 - a.x0 + 1, b.x1 - b.x0 + 1)) {
        Object.assign(a, {x0: Math.min(a.x0, b.x0), x1: Math.max(a.x1, b.x1), y1: Math.max(a.y1, b.y1), n: a.n + b.n}); bl.splice(j--, 1); } }
    const gl = bl.filter(b => b.y0 > 0 && b.y1-b.y0+1 >= V.count.minH*R && b.n / ((b.x1-b.x0+1)*(b.y1-b.y0+1)) >= V.count.minFill && halo(b) >= V.count.halo) // เลขจริงมีขอบสว่างล้อม และไม่ต่อลงมาจากตัวสัตว์ด้านบน
      .sort((a, b) => a.x0 - b.x0);
    cell.glyphs = gl.map(b => glyphBits(null, kw, km, b));
    if (!gl.length) cell.count = 1;
    else { let s = '';
      for (const bits of cell.glyphs) { let bd = 1, bk = null;
        for (const t of [...L.digits, ...defDigits()]) { if (t.bits.length !== bits.length) continue; const d = t.bits.reduce((a, v, i) => a + (v !== bits[i]), 0) / bits.length; if (d < bd) { bd = d; bk = t.d; } }
        if (bd > V.count.maxDigitDist) { s = null; break; } s += bk; }
      cell.count = s === null ? null : +s; }          // null = เลขอ่านไม่ออก (ต้องสอน)
    // ลายนิ้วมือไอคอน 10x10 ตัดสีพื้น
    const S = 10, sig = [], half = 0.6*R;
    for (let i = 0; i < S*S; i++) { const gx = i % S, gy = (i / S) | 0, a = [];
      for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++)
        a.push(px(img, cx - half + (gx + (dx+.5)/3)*2*half/S, cy - half + (gy + (dy+.5)/3)*2*half/S));
      const col = [0,1,2].map(k => a.reduce((s, p) => s + p[k], 0) / 9);
      sig.push(dist(col, ring) < V.sig.bgDist || (gx >= 7 && gy >= 7) ? null : col.map(Math.round)); } // มุมขวาล่าง = ตัวเลขจำนวน ไม่นับ
    cell.sig = sig;
    return cell;
  }
  function sigDist(a, b) { let s = 0, n = 0;
    for (let i = 0; i < a.length; i++) { if (!a[i] && !b[i]) continue; n++; s += a[i] && b[i] ? dist(a[i], b[i]) : 100; }
    return n ? s/n : 1e9; }
  // ---- ไอคอนจากเว็บ (icons.js) ----
  // แปลงภาพไอคอนพื้นใส -> ลายนิ้วมือแบบเดียวกับช่องในเกม: ตัวสัตว์ (กรอบทึบ) กว้างสุด = k×R วางกลางวง
  function iconSig(icon, k, dx = 0, dy = 0) {
    const {width: W, height: H, data: d} = icon; let x0 = W, y0 = H, x1 = 0, y1 = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y*W+x)*4+3] > 128) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const sc = Math.max(x1-x0+1, y1-y0+1) / k, bx = (x0+x1)/2, by = (y0+y1)/2, S = 10, half = 0.6, sig = [];
    for (let i = 0; i < S*S; i++) { const gx = i % S, gy = (i / S) | 0, a = [];
      for (let yy = 0; yy < 3; yy++) for (let xx = 0; xx < 3; xx++) {
        const X = Math.round(bx + (-half + (gx + (xx+.5)/3)*2*half/S - dx)*sc), Y = Math.round(by + (-half + (gy + (yy+.5)/3)*2*half/S - dy)*sc);
        if (X >= 0 && Y >= 0 && X < W && Y < H && d[(Y*W+X)*4+3] > 128) a.push([d[(Y*W+X)*4], d[(Y*W+X)*4+1], d[(Y*W+X)*4+2]]); }
      sig.push(a.length >= 5 ? [0,1,2].map(c => Math.round(a.reduce((s, p) => s + p[c], 0) / a.length)) : null); }
    return sig;
  }
  const hex = sig => sig.map(c => c ? c.map(v => v.toString(16).padStart(2, '0')).join('') : '------').join('');
  const unhex = h => Array.from({length: h.length / 6}, (_, i) => { const s = h.substr(i*6, 6); return s[0] === '-' ? null : [0, 2, 4].map(j => parseInt(s.substr(j, 2), 16)); });
  let WEB = [], WEB_SRC = null;
  const webIcons = () => { if (WEB_SRC !== root.WEB_ICONS) { WEB_SRC = root.WEB_ICONS; WEB = (WEB_SRC || []).map(t => ({name: t.n, sigs: [].concat(t.h).map(unhex)})); } return WEB; };
  // จับคู่กับไอคอนเว็บ: ตัดสีที่ใกล้สีพื้นวงของช่องนี้ออกเหมือนฝั่งเกม แล้วต้องชนะอันดับสองชัดเจน (กันเดาผิด)
  function matchWeb(cell, C) {
    const V = C.vision, W2 = webIcons(); if (!W2.length || !cell.sig) return null;
    let b1 = 1e9, b2 = 1e9, bi = null;
    for (const t of W2) { const d = Math.min(...t.sigs.map(sg => sigDist(cell.sig, sg.map(c => c && dist(c, cell.ring) >= V.sig.bgDist ? c : null))));
      if (d < b1) { b2 = b1; b1 = d; bi = t; } else if (d < b2) b2 = d; }
    cell.webDist = b1; cell.webMargin = b2 - b1;
    return b1 <= V.web.maxDist && b2 - b1 >= Math.max(V.web.minMargin, (V.web.minRatio || 0) * b1) ? bi : null;
  }
  const IGNORE = '__ignore__';
  function matchItem(sig, L, C) { let bd = 1e9, bi = null;
    for (const t of L.icons) { const d = sigDist(sig, t.sig); if (d < bd) { bd = d; bi = t; } }
    return bd <= C.vision.sig.maxDist ? bi : null; }
  function analyze(img, slots, L, C) { // slots[i].ov = ค่าที่แก้มือ
    return slots.map((s, idx) => {
      const cell = analyzeCell(img, s.cx, s.cy, s.R, L, C); cell.idx = idx;
      if (!cell.empty) { const t = matchItem(cell.sig, L, C); // ที่ผู้ใช้สอนมาก่อน แล้วค่อยไอคอนเว็บ
        if (t && t.name === IGNORE) cell.ignored = true; // ไอเทมอื่นที่ผู้ใช้สั่งข้าม (เศษไม้ วัสดุ ฯลฯ)
        else if (t) { cell.name = t.name; cell.radiant = !!t.radiant; }
        else { const w = matchWeb(cell, C); if (w) { cell.name = w.name; cell.fromWeb = true; } } }
      if (s.ov) { Object.assign(cell, s.ov); cell.empty = false; }
      // ทอง 3★ ห้ามขายสด และโปรแกรมอาจอ่านเป็น 1-2★: สัตว์พื้นทองที่อ่านได้ต่ำกว่า 3★ ถือว่าไม่รู้ดาวจนกว่าผู้ใช้กดยืนยัน (ov.stars)
      const k = (byName(cell.name) || {}).k;
      if (cell.rarity === 'gold' && cell.stars < 3 && !(s.ov && s.ov.stars) && (!k || ['fish', 'bug', 'shore'].includes(k))) cell.stars = 0;
      return cell;
    });
  }

  // ลืมสิ่งที่สอน: kind = 'rarityRef' | 'digits' | 'icons' (ล้างค่าที่แก้มือในภาพที่เปิดอยู่ด้วย)
  function forget(L, slots, kind) {
    L[kind] = kind === 'rarityRef' ? {} : [];
    const keys = {rarityRef: ['rarity'], digits: ['count'], icons: ['name', 'radiant', 'ignored']}[kind];
    for (const s of slots) if (s.ov) for (const k of keys) delete s.ov[k];
  }

  // ---- กฎ ----
  const DB = () => root.DATA.items;
  const byName = n => DB().find(x => x.n === n);
  const unk = note => ({act: 'unk', reserve: 0, cook: false, note});
  const questLabel = C => 'สำหรับเควส (เก็บไว้ ' + C.reserve + ' ชิ้น)';
  const isQuestBug = (it, C) => !!it && it.k === 'bug' && (C.questBugs || []).includes(it.n);
  // แมลงเควส: ผลขายใด ๆ ต้องเก็บไว้ reserve ชิ้น และขึ้นป้ายสำหรับเควส
  function rule(cell, C, cookLv) { // -> {act:'no'|'keep'|'sell'|'unk', reserve, cook, note}
    const ru = baseRule(cell, C, cookLv), it = byName(cell.name);
    if (ru.act !== 'sell' || !isQuestBug(it, C)) return ru;
    return Object.assign({}, ru, {reserve: Math.max(ru.reserve, C.reserve), quest: true, note: questLabel(C) + (cell.rarity === 'white' ? ' ที่เหลือขาย/หมัก' : ' ที่เหลือขาย')});
  }
  function baseRule(cell, C, cookLv) {
    const it = byName(cell.name); if (!it) return unk('ยังไม่รู้ชื่อไอเทม');
    const {rarity: r, stars: s} = cell, K = it.k, res = C.reserve;
    if (cell.radiant) return {act: 'no', reserve: 0, cook: false, note: 'Radiant: ห้ามขาย/ทำอาหาร/หมัก'};
    // ยังไม่มีกฎขายสำหรับพืช/อาหาร: เก็บไว้ก่อน (พืชนับเป็นวัตถุดิบทำอาหาร)
    if (K === 'dish') return {act: 'keep', reserve: 0, cook: false, note: 'อาหาร: ยังไม่มีกฎขาย (เก็บไว้ก่อน)'};
    if (!['fish', 'bug', 'shore'].includes(K)) return {act: 'keep', reserve: 0, cook: true, note: 'วัตถุดิบ: เก็บไว้ทำอาหาร (ยังไม่มีกฎขาย)'};
    if (r === 'gold' && !s) return unk('ทอง: กดยืนยันดาวก่อน (อาจเป็น 3★)'); // ก่อนกฎขายทุกข้อของทอง (รวมของมีพิษ)
    if (C.noCook.includes(it.n)) return {act: 'sell', reserve: res, cook: false, note: 'มีพิษ ทำอาหารไม่ได้: เก็บ ' + res + ' ที่เหลือขาย'};
    // แมลง 1★: เก็บไว้ทำปุ๋ย เว้นแต่ผู้เล่นเลือก "ขาย" (bugMode = 'sell') จึงไปใช้กฎแมลงข้อถัดไปตามสีพื้น
    if (s === 1 && C.keep1Star.includes(K) && !(K === 'bug' && C.bugMode === 'sell'))
      return {act: 'keep', reserve: 0, cook: false, quest: isQuestBug(it, C), note: isQuestBug(it, C) ? questLabel(C) + ' ที่เหลือเก็บไว้ทำปุ๋ย' : 'แมลง 1★: เก็บไว้ทำปุ๋ย ไม่ขาย (ไม่ใช้ทำอาหาร)'};
    const THREE = {act: 'keep', reserve: 0, cook: true, noSell: true, note: '3★: เอาไปทำอาหาร ได้มากกว่าขายสด'};
    if (r === 'gold' && s === 3) return THREE;
    if (!s) return unk('อ่านดาวไม่ได้');
    if (r === 'gold') return {act: 'sell', reserve: res, cook: false, note: 'ทอง: เก็บ ' + res + ' ที่เหลือขาย'};
    if (r === 'purple' && K === 'bug') return {act: 'sell', reserve: res, cook: false, note: 'แมลงม่วง: เก็บ ' + res + ' ที่เหลือขาย'};
    if (r === 'purple' && C.noSellPurple.includes(K)) return {act: 'no', reserve: 0, cook: true, noSell: true, note: 'ม่วง ปลา/สัตว์ทะเล: ห้ามขายทุกดาว (ใช้ทำอาหารได้)'};
    if (r === 'white' && s === 1 && C.noSellWhite1Star.includes(K)) return {act: 'no', reserve: 0, cook: true, noSell: true, note: 'ปลาขาว 1★: ห้ามขาย เก็บไว้ทำอาหาร'};
    // ทดสอบในเกม: ราคา 3★ ติดไปกับจาน (หอกม่วง 3★ 78 + ข้าวสาลี 12) × 1.10 = 99 > ขายสด
    if (r === 'white' && s <= 2 && (C.noSellWhite12Star || []).includes(K)) return {act: 'no', reserve: 0, cook: true, noSell: true, note: 'สัตว์ทะเลขาว ' + s + '★: ห้ามขายสด เก็บไว้ทำอาหาร (ขายเป็นอาหารแทน)'};
    if (s === 3) return THREE;
    if (r === 'white' && K === 'bug') { const keep = C.keepWhiteBugs.some(w => (it.n + it.th).toLowerCase().includes(w));
      return {act: 'sell', reserve: keep ? res : 0, cook: false, note: keep ? 'แมลงขาว (ผีเสื้อ/ด้วง/หิ่งห้อย): เก็บ ' + res + ' ที่เหลือขาย/หมัก' : 'แมลงขาว: ขายหรือหมัก'}; }
    if (r === 'white' && K === 'fish') return {act: 'sell', reserve: 0, cook: true, note: 'ปลาขาว: ทำอาหารถ้าคุ้มสุด ไม่งั้นขาย'};
    return {act: 'keep', reserve: 0, cook: true, note: 'ยังไม่มีกฎขายสำหรับ' + ({shore: 'สัตว์ทะเล', fish: 'ปลา', bug: 'แมลง'}[K] || '') + 'แบบนี้: เก็บไว้ก่อน (ใช้ทำอาหารได้)'};
  }
  // แจกสำรองต่อ (ชนิด+ความหายาก) ให้ช่องดาวสูงก่อน; คืน cells เติม rule/keepN/sellable
  function applyRules(cells, C, cookLv) {
    const left = {};
    for (const c of cells) if (c.ignored) { c.status = 'ign'; c.sellable = c.cookAvail = 0; c.rule = {act: 'ign', note: 'ไอเทมอื่น: ไม่เกี่ยวข้อง (ข้าม)'}; }
    for (const cell of [...cells].filter(c => !c.empty && !c.ignored).sort((a, b) => (b.stars || 0) - (a.stars || 0))) {
      const ru = cell.rule = rule(cell, C, cookLv), n = cell.count;
      if (n == null) { cell.rule = unk('อ่านจำนวนไม่ได้'); cell.sellable = 0; cell.status = 'unk'; continue; }
      const key = cell.name + '|' + cell.rarity; if (!(key in left)) left[key] = ru.reserve;
      const keepN = Math.min(n, left[key]); left[key] -= keepN;
      cell.sellable = ru.act === 'sell' ? n - keepN : 0; cell.keepN = ru.act === 'sell' ? keepN : n;
      cell.status = ru.act === 'no' ? 'red' : ru.act === 'unk' ? 'unk' : cell.sellable > 0 ? 'green' : 'yellow';
      // หน่วยที่ทำอาหารได้ (ไม่แตะของที่กฎสั่งเก็บ/ห้าม)
      cell.cookAvail = ru.cook ? (ru.act === 'sell' ? n - keepN : n) : 0;
    }
    // เหลือไว้ keepMin ต่อไอเทม (ชื่อ+สีพื้น+ดาว+Radiant) ไว้ทำเควส ทั้งตอนขายและทำอาหาร
    const kOf = c => [c.name, c.rarity, c.stars || 0, !!c.radiant].join('|'), free = {};
    for (const c of cells) if (c.rule && c.count != null && !c.ignored) free[kOf(c)] = (free[kOf(c)] || 0) + c.count;
    for (const k in free) free[k] = Math.max(0, free[k] - (C.keepMin || 0));
    for (const c of cells) { if (!(c.rule && c.count != null && kOf(c) in free)) continue;
      const f = Math.min(c.count, free[kOf(c)]); free[kOf(c)] -= f;
      c.sellable = Math.min(c.sellable, f); c.cookAvail = Math.min(c.cookAvail, f); c.keepN = c.count - c.sellable;
      if (c.status === 'green' && !c.sellable) c.status = 'yellow'; }
    return cells;
  }

  // ---- คลังของฉัน: รวมหลายภาพ ----
  // ชุดภาพที่วางพร้อมกัน (ไม่แยกหมวด) เลื่อนแล้วซ้อนกันเห็นช่องเดิมซ้ำ: ในภาพเดียวรวมทุกช่อง, ข้ามภาพเอาค่ามากสุดต่อ (ชื่อ+ความหายาก+ดาว+Radiant)
  // shortcut: ไอเทมคีย์เดียวกันที่อยู่คนละช่องในส่วนที่ไม่ซ้อนของสองภาพจะนับน้อยไป, แก้ถ้าเจอบ่อย (ต้องจับตำแหน่งภาพซ้อน)
  function mergeShots(shots) {
    const best = {}; let unk = 0;
    for (const cells of shots) { const per = {};
      for (const c of cells) { if (c.empty || c.ignored) continue; if (!c.name || c.count == null) { unk++; continue; }
        const k = [c.name, c.rarity, c.stars, !!c.radiant].join('|'); per[k] = (per[k] || 0) + c.count; }
      for (const k in per) best[k] = Math.max(best[k] || 0, per[k]); }
    return {items: Object.entries(best).map(([k, count]) => { const [name, rarity, stars, rad] = k.split('|');
      return {name, rarity, stars: +stars || null, radiant: rad === 'true', count}; }), unk};
  }

  // ใส่ผลของชุดภาพเวลา t ลงคลัง; ทองที่ยังไม่ยืนยันดาว (stars null) กับที่ยืนยันแล้ว แทนที่ของเก่ากันได้ ไม่ให้เหลือจำนวนค้างที่ขึ้นว่าขายได้
  const stockKey = it => [it.name, it.rarity, it.stars, it.radiant].join('|');
  function updateStock(stock, items, t) {
    for (const it of items) {
      if (it.rarity === 'gold' && !(it.stars >= 3)) for (const stars of it.stars ? [null] : [1, 2]) { const k = stockKey(Object.assign({}, it, {stars})); if (stock[k] && stock[k].t < t) delete stock[k]; }
      stock[stockKey(it)] = Object.assign(it, {t, sure: true});
    }
    return stock;
  }
  // คลังที่บันทึกก่อนมีการยืนยันดาว: ทอง 1-2★ กลับเป็นยังไม่ยืนยัน
  function unsureGold(stock) {
    for (const [k, v] of Object.entries(stock)) if (v.rarity === 'gold' && v.stars < 3 && v.stars && !v.sure && !['dish', 'crop', 'fruit', 'mushroom', 'flower'].includes((byName(v.name) || {}).k)) {
      delete stock[k]; v.stars = null; const n = stockKey(v), old = stock[n]; // 1★ กับ 2★ ยุบเป็นแถวเดียว: รวมจำนวน
      stock[n] = old ? Object.assign(v, {count: v.count + old.count, t: Math.max(v.t, old.t)}) : v; }
    return stock;
  }

  // ---- ทำอาหาร ----
  function matchSpec(spec, it) {
    if (spec.any) return spec.any.some(s => matchSpec(s, it));
    return (!spec.n || spec.n.includes(it.n)) && (!spec.k || spec.k.includes(it.k)) && (!spec.sub || spec.sub.includes(it.sub)) && (!spec.notSub || !spec.notSub.includes(it.sub)) && (!spec.notName || !it.n.split(" ").some(w => spec.notName.includes(w)));
  }
  function parseIng(name, C) { const m = /^(.*?)\s*(?:\((.*)\))?$/.exec(name); const base = m[1], q = m[2];
    return {base, spec: C.ingredientMap[base] || (byName(base) ? {n: [base]} : null), minRar: q == null ? 0 : (q in C.quality ? C.quality[q] : 99), exact: q === 'Rare'}; }
  // opts: unlocked(dish->bool), ignoreOther, covered = ชนิด (k) ที่มีภาพคลังแล้ว (ไม่ใส่ = ทุกชนิด). คืน {plan[], skipped[]} และเติม cell.cookUsed
  // วัตถุดิบหมวดที่ยังไม่มีภาพคลัง = ไม่รู้ว่ามีไหม -> นับเป็นวัตถุดิบอื่น
  const coveredSpec = (spec, cov) => !cov || DB().some(it => cov.includes(it.k) && matchSpec(spec, it));
  // ราคาขายสดของ 1 ชิ้น (รวมดาว) / ราคาจาน: ดู starValue, mastery ใน config.js
  function rawValue(cell, C = root.CONFIG) { const it = byName(cell.name); return it && it.p != null ? Math.round(it.p * (C.starValue[cell.stars] || 1)) : null; }
  const dishPrice = (raws, lv, C) => Math.round(raws.reduce((a, b) => a + b, 0) * (C.mastery[lv] || 1));
  function planCooking(cells, C, opts) {
    const pool = cells.filter(c => c.cookAvail > 0).map(c => ({cell: c, left: c.cookAvail, it: byName(c.name), rar: Math.max(0, C.rarityOrder.indexOf(c.rarity))}));
    cells.forEach(c => c.cookUsed = 0);
    const cand = [], skipped = [];
    for (const rc of root.DATA.recipes) {
      if (!opts.unlocked(rc)) continue;
      const EN = opts.goal === 'energy';
      if (EN && rc.e == null) { skipped.push([rc, 'ไม่มีข้อมูลพลังในฐานข้อมูล']); continue; }
      const slots = []; let other = false, bad = false;
      for (const [n, q] of rc.ing) { const p = parseIng(n, C);
        if (/unknown|pending|[฀-๿]/.test(n)) bad = true; else if (!p.spec || !coveredSpec(p.spec, opts.covered)) other = true; else for (let i = 0; i < q; i++) slots.push(p); }
      if (bad) { skipped.push([rc, 'สูตรในฐานข้อมูลไม่สมบูรณ์']); continue; }
      if (!slots.length) continue;
      if (other && !opts.ignoreOther) { skipped.push([rc, 'ต้องใช้วัตถุดิบที่ไม่อยู่ในคลังของฉัน (ติ๊ก "สมมติว่ามีวัตถุดิบ..." เพื่อรวม)']); continue; }
      cand.push({rc, slots});
    }
    // ต้นทุน = ราคาขายสดที่เสียไป; ของที่กฎห้ามขายสด ขายไม่ได้อยู่แล้ว = 0
    // วัตถุดิบนอกคลัง (นม ไข่ ฯลฯ ตอนติ๊กสมมติ) ไม่รู้ราคา: ไม่นับทั้งราคาจานและต้นทุน
    const cost1 = u => u.cell.rule && u.cell.rule.noSell ? 0 : u.raw;
    pool.forEach(u => { const v = rawValue(u.cell, C); u.noPrice = v == null; u.raw = v ?? 0; }); // ไม่รู้ราคา = ไม่นับ (เหมือนวัตถุดิบนอกคลัง)
    const unpriced = new Set(); // สูตรที่ทำได้แต่ไม่คุ้มเมื่อคิดเงิน เพราะมีของไม่ทราบราคา
    const lvOf = rc => (opts.mastery && opts.mastery(rc)) || C.defaultMastery || 1;
    const res = {}, steps = new Map();
    const keyOf = c => [c.name, c.rarity, c.stars, !!c.radiant].join('|');
    for (let guard = 0; guard < 2000; guard++) {
      let best = null;
      for (const cd of cand) {
        const used = [], tmp = new Map(), m = lvOf(cd.rc); let cost = 0, ok = true;
        for (const s of cd.slots) {
          let pick = null;
          for (const u of pool) { if ((tmp.get(u) ?? u.left) <= 0 || !matchSpec(s.spec, u.it) || u.rar < s.minRar || (s.exact && u.rar !== s.minRar)) continue;
            // เน้นพลัง: หยิบชิ้นที่เสียเงินน้อยสุด (เท่ากันเอาชิ้นราคาต่ำกว่า เก็บของดีไว้ขาย)
            const sc = opts.goal === 'energy' ? -cost1(u) - u.raw / 1e4 : u.raw * C.mastery[m] - cost1(u); if (!pick || sc > pick.sc) pick = Object.assign(u, {sc}); }
          if (!pick) { ok = false; break; }
          tmp.set(pick, (tmp.get(pick) ?? pick.left) - 1); used.push(pick); cost += cost1(pick); }
        if (!ok) continue;
        const price = dishPrice(used.map(u => u.raw), m, C), profit = price - cost;
        if (opts.goal === 'energy') { const val = cd.rc.e / (cost + 1); // พลังต่อโดที่เสียไป
          if (!best || val > best.val || (val === best.val && cd.rc.e > best.cd.rc.e)) best = {cd, used, profit, cost, price, m, val}; continue; }
        if (profit <= 0 && used.some(u => u.noPrice)) unpriced.add(cd.rc);
        if (profit > 0 && (!best || profit > best.profit || (profit === best.profit && used.length < best.used.length))) best = {cd, used, profit, cost, price, m};
      }
      if (!best) break;
      const e = res[best.cd.rc.d] ||= {rc: best.cd.rc, n: 0, profit: 0, dough: 0, mastery: best.m, mats: {}};
      e.n++; e.profit += best.profit; e.dough += best.price;
      // จำวัตถุดิบของแต่ละจานไว้ แบ่งเป็นรอบปรุงตอนท้าย
      (steps.get(best.cd.rc.d) || steps.set(best.cd.rc.d, {rc: best.cd.rc, m: best.m, dishes: []}).get(best.cd.rc.d)).dishes.push({noPrice: best.used.filter(u => u.noPrice).map(u => u.it.n), cells: best.used.map(u => u.cell), price: best.price, profit: best.profit, cost: best.cost});
      for (const u of best.used) { u.left--; u.cell.cookUsed++; e.mats[u.it.n + ' (' + u.cell.rarity + ' ' + u.cell.stars + '★)'] = (e.mats[u.it.n + ' (' + u.cell.rarity + ' ' + u.cell.stars + '★)'] || 0) + 1; }
    }
    if (opts.goal !== 'energy') for (const rc of unpriced) if (!res[rc.d]) skipped.push([rc, 'ไม่ทราบราคาวัตถุดิบ']);
    // หน่วยที่ใช้ทำอาหารไม่ถือว่าขายได้
    for (const c of cells) if (c.cookUsed && c.rule && c.rule.act === 'sell') { c.sellable = Math.max(0, c.sellable - c.cookUsed);
      c.status = c.sellable > 0 ? 'green' : 'yellow'; }
    // เกมปรุงได้ทีละ C.batch (5) จาน: หนึ่งขั้น = หนึ่งรอบ จานที่ใช้ของม่วง/ทองมากกว่ามาก่อน ขาวท้ายสุด
    const rk = c => C.rarityOrder.indexOf(c.rarity), out = [];
    for (const e of Object.values(res).sort((a, b) => b.dough - a.dough)) {
      const ds = steps.get(e.rc.d).dishes.map(d => Object.assign(d, {w: d.cells.reduce((a, c) => a + rk(c), 0)})).sort((a, b) => opts.goal === 'energy' ? a.cost - b.cost : b.w - a.w);
      const nb = Math.ceil(ds.length / C.batch);
      for (let i = 0; i < nb; i++) { const part = ds.slice(i * C.batch, (i + 1) * C.batch), items = [];
        for (const c of part.flatMap(d => d.cells)) { const k = keyOf(c), x = items.find(x => x.key === k);
          if (x) x.qty++; else items.push({key: k, name: c.name, rarity: c.rarity, stars: c.stars, radiant: !!c.radiant, qty: 1}); }
        items.sort((a, b) => rk(b) - rk(a) || (b.stars || 0) - (a.stars || 0));
        out.push({noPrice: [...new Set(part.flatMap(d => d.noPrice))], key: e.rc.d + '#' + (i + 1), rc: e.rc, round: i + 1, rounds: nb, n: part.length, per: part[0].cells.length, mastery: e.mastery, items,
          dough: part.reduce((a, d) => a + d.price, 0), profit: part.reduce((a, d) => a + d.profit, 0), cost: part.reduce((a, d) => a + d.cost, 0), energy: e.rc.e == null ? null : part.length * e.rc.e}); }
    }
    if (opts.goal === 'energy') out.sort((a, b) => b.energy / (b.cost + 1) - a.energy / (a.cost + 1)); // คุ้มพลังที่สุดก่อน
    return {plan: Object.values(res).sort((a, b) => b.dough - a.dough), steps: out, skipped};
  }
  // ติ๊ก "ทำแล้ว": หักของที่ใช้ออกจากคลัง เฉพาะของที่เห็นในภาพก่อนติ๊ก (ภาพที่ใหม่กว่า = ตัวเลขจริงแล้ว)
  function applyDone(stock, done) {
    for (const d of done || []) for (const [k, q] of Object.entries(d.use)) { const s = stock[k]; if (s && (s.t || 0) <= d.t) s.count = Math.max(0, s.count - q); }
    return stock; }
  root.PPI = {updateStock, unsureGold, forget, applyDone, rawValue, dishPrice, matchSpec, IGNORE, mergeShots, parseIng, iconSig, hex, matchWeb, analyze, detectSlots, sortSlots, analyzeCell, applyRules, planCooking, rule, byName, sigDist, dist};
})(typeof window !== 'undefined' ? window : globalThis);
