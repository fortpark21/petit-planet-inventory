// ตัวถอด PNG ขั้นต่ำสำหรับเทสต์ใน node (8-bit, ไม่ interlace, RGB/RGBA/Gray) -> {width,height,data RGBA}
const zlib = require('zlib');
module.exports = function readPng(buf) {
  let p = 8, w, h, ct, idat = [];
  while (p < buf.length) { const len = buf.readUInt32BE(p), type = buf.toString('ascii', p+4, p+8), d = buf.subarray(p+8, p+8+len);
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; if (d[8] !== 8 || d[12]) throw new Error('png ไม่รองรับ'); }
    if (type === 'IDAT') idat.push(d); p += 12 + len; }
  const ch = {0: 1, 2: 3, 4: 2, 6: 4}[ct], raw = zlib.inflateSync(Buffer.concat(idat)), st = w*ch, out = new Uint8ClampedArray(w*h*4);
  let prev = new Uint8Array(st);
  for (let y = 0; y < h; y++) { const f = raw[y*(st+1)], line = raw.subarray(y*(st+1)+1, (y+1)*(st+1)), cur = new Uint8Array(st);
    for (let i = 0; i < st; i++) { const a = i >= ch ? cur[i-ch] : 0, b = prev[i], c = i >= ch ? prev[i-ch] : 0;
      const pr = () => { const q = a + b - c, pa = Math.abs(q-a), pb = Math.abs(q-b), pc = Math.abs(q-c); return pa <= pb && pa <= pc ? a : pb <= pc ? b : c; };
      cur[i] = line[i] + [0, a, b, (a+b)>>1, f === 4 ? pr() : 0][f]; }
    for (let x = 0; x < w; x++) { const s = x*ch, o = (y*w+x)*4;
      if (ch < 3) out.set([cur[s], cur[s], cur[s], ch === 2 ? cur[s+1] : 255], o); else out.set([cur[s], cur[s+1], cur[s+2], ch === 4 ? cur[s+3] : 255], o); }
    prev = cur; }
  return {width: w, height: h, data: out};
};
