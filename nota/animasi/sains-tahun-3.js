// Animasi Nota Sains Tahun 3 (科学三年级). Kunci 'bab.topik' → satu fungsi adegan bagi setiap ayat nota, ikut susunan ayat.
// t = saat sejak adegan bermula. Jika ayat dalam nota/sains-tahun-3.json ditambah atau dibuang, ubah bilangan adegan di sini juga.
ANIMASI.daftar('sains-tahun-3', A => {
  const { W, H, INK, clamp, pr, pop, lerp, camp, rawak, gb, grp, kotak, bulat, bujur, garis, jalan, klip, tx, lab, panah, betul, salah, larang, fikir, langit } = A;
  const L = A.latar, { sin, cos, PI, floor, min, max, abs, round } = Math;
  const AIR = '#8fd0f5', AIR2 = '#5bb4ea', OREN = '#ff8a3d', HIJAU = '#2e9b5b', MERAH = '#e0524f', KACA = '#6b8394';
  const S = {};

  // ================= Alat bersama =================
  // Bekas kaca berisi air: x tengah, y dasar, p = paras 0–1
  function bikar(x, y, w, h, p, col = AIR, t = 0) {
    if (p > .01) { const y2 = y - h * p; jalanAir(x - w / 2 + 2, y2, w - 4, h * p - 2, col, t); }
    garis([x - w / 2 - 7, y - h - 3, x - w / 2, y - h + 5, x - w / 2, y, x + w / 2, y, x + w / 2, y - h], KACA, 3.5);
    for (let i = 1; i < 4; i++) garis([x + w / 2 - 4, y - h * i / 4.2, x + w / 2 - 15, y - h * i / 4.2], KACA, 2);
  }
  function jalanAir(x, y, w, h, col, t) {
    const q = [];
    for (let i = 0; i <= 10; i++) q.push(x + w * i / 10, y + sin(i * 1.3 + t * 4) * 1.3);
    garis([...q, x + w, y + h, x, y + h], null, 0, { f: col });
  }
  function silinder(x, y, w, h, p, col = AIR, n = 10) {
    if (p > .005) { kotak(x - w / 2, y - h * p, w, h * p, 3, col); bujur(x, y - h * p, w / 2, 2.5, 'rgba(255,255,255,.55)'); }
    garis([x - w / 2 - 5, y - h - 6, x - w / 2, y - h - 2, x - w / 2, y, x + w / 2, y, x + w / 2, y - h - 6], KACA, 3);
    for (let i = 1; i < n; i++) garis([x - w / 2 + 2, y - h * i / n, x - w / 2 + (i % 5 ? 8 : 13), y - h * i / n], KACA, 1.6);
    kotak(x - w / 2 - 9, y, w + 18, 7, 3, KACA);
  }
  function titis(x, y, r, col = AIR2) { if (r > .3) grp(x, y, { s: r / 10 }, () => jalan('M0 -14 C5 -5 9 0 9 5 A9 9 0 0 1 -9 5 C-9 0 -5 -5 0 -14z', col)); }
  function buih(x, y, w, h, t, n = 8, col = 'rgba(255,255,255,.85)', s = '#9cc9e4') {
    for (let i = 0; i < n; i++) { const p = (t * (.35 + rawak(i) * .3) + rawak(i + 9)) % 1; bulat(x + (rawak(i + 20) - .5) * w + sin(t * 3 + i) * 3, y - p * h, (2.5 + rawak(i + 40) * 5) * (1 - p * .3), col, s, 1.2); }
  }
  // Mata air jatuh dari (x,y) sehingga y2
  function curah(x, y, y2, w, t, col = AIR2) { if (y2 <= y) return; garis([x, y, x, y2], col, w); garis([x - w * .2, y + (t * 90 % 18), x - w * .2, y2], 'rgba(255,255,255,.55)', w * .22, { d: [7, 11], do: -t * 90 }); }
  // Anak pokok: p 0–1 tinggi & daun
  function tunas(x, y, p, h = 60, col = '#4ea84a') {
    if (p <= 0) return;
    const T = y - h * p; garis([x, y, x, T], col, 3 + h * .03);
    [[.38, 1], [.6, -1], [.85, 1], [.98, -1]].forEach(([q, a], i) => { const k = clamp((p - q * .8) * 5); if (k) grp(x, y - h * p * q, { r: a * -.5, s: k * h / 60 }, () => bujur(a * 12, 0, 12, 5.5, i % 2 ? '#6cc261' : '#58b14f', '#3f8f3f', 1.2)); });
  }
  function akarnya(x, y, p, n = 5, z = 22) { for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * .42, l = z * p * (1 - abs(a) * .3); garis([x, y, x + sin(a) * l * .5 + sin(i) * 2, y + cos(a) * l * .55, x + sin(a) * l, y + cos(a) * l], '#f0dcae', 2.4); } }
  function cawan(x, y, s, t) { gb('hot-beverage', x, y, s); }
  function mentol(x, y, on) { if (on) bulat(x, y + 4, 34, 'rgba(255,226,120,.35)'); gb('light-bulb', x, y, 34, { r: PI, a: on ? 1 : .45 }); garis([x, 0, x, y - 16], '#8a8a8a', 2.5); }
  function kilat(x, y, r, t, n = 8, col = '#ffc145') { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, q = 1 + sin(t * 5) * .08; garis([x + cos(a) * r * q, y + sin(a) * r * q, x + cos(a) * (r + 9) * q, y + sin(a) * (r + 9) * q], col, 3.5); } }
  // Kertas litmus: tepi bawah bertukar warna
  function litmus(x, y, h, asal, baru, p) { kotak(x - 8, y - h, 16, h, 3, asal, 'rgba(0,0,0,.25)', 1.5); if (p > 0) kotak(x - 8, y - h * .55 * p, 16, h * .55 * p, 3, baru); }
  const BIRU = '#5b8def', MRH = '#ef5b6b';
  function orang(n, x, y, s, t, o = {}) { gb(n, x, y + abs(sin(t * 6)) * -(o.h || 0), s, o); }

  // ================= BAB 1: 科学技能 =================
  S['1.0'] = [
    t => { // memerhati
      L.polos('#fff1dc', '#fffaf2');
      gb('red-apple', 200, 128, 92 + sin(t * 3) * 2);
      [['eye', 72, 66], ['ear', 328, 66], ['nose', 72, 196], ['tongue', 200, 226], ['raised-hand', 328, 196]].forEach(([n, x, y], i) => {
        const a = .3 + i * .85, k = pop(t, a); if (!k) return;
        const nyala = t > a && t < a + 1; const d = pr(t, a + .2, a + .7);
        const ux = (200 - x), uy = (128 - y), l = Math.hypot(ux, uy) || 1;
        if (n !== 'tongue') garis([x + ux / l * 34, y + uy / l * 34, x + ux / l * lerp(34, l - 50, d), y + uy / l * lerp(34, l - 50, d)], '#e8743b', 3, { d: [6, 6], do: -t * 20 });
        bulat(x, y, 31 * k, nyala ? '#ffd98a' : '#fff', '#f2b56b', 3); gb(n, x, y, 40 * k);
      });
    },
    t => { // mengelas
      L.polos('#eaf6ff', '#fff');
      const p0 = pop(t, 0);
      grp(100, 178, { s: p0 }, () => kotak(-82, -52, 164, 122, 18, '#ffe9d6', '#e8743b', 3)); grp(300, 178, { s: p0 }, () => kotak(-82, -52, 164, 122, 18, '#dff3e6', HIJAU, 3));
      lab(100, 215, '水果|shuǐ guǒ|buah', { p: 1, s: p0 }); lab(300, 215, '动物|dòng wù|haiwan', { p: 1, s: p0 });
      ['red-apple', 'cat-face', 'banana', 'dog-face', 'rabbit-face', 'grapes'].forEach((n, i) => {
        const buah = [0, 2, 5].includes(i), j = buah ? [0, 2, 5].indexOf(i) : [1, 3, 4].indexOf(i);
        const x0 = 50 + i * 60, a = .9 + i * .6, p = pr(t, a, a + .6);
        gb(n, lerp(x0, (buah ? 48 : 248) + j * 52, p), lerp(48, 156, p) - sin(p * PI) * 26, 46 * pop(t, i * .08) * lerp(1, .95, p), { r: sin(p * PI) * .4 });
      });
    },
    t => { // mengukur
      L.polos('#fff1dc', '#fffaf2');
      const k = pr(t, .2, .9);
      grp(24, 150, { a: k }, () => { kotak(0, 0, 230, 46, 6, '#ffd97a', '#d49b2c', 3); for (let i = 0; i <= 20; i++) garis([10 + i * 10.5, 2, 10 + i * 10.5, i % 2 ? 9 : 16], '#7a5a18', 2); for (let i = 0; i <= 10; i++) tx(i, 10 + i * 21, 30, 13, '#7a5a18'); });
      const n = pr(t, 1, 3) * 8, x = 34 + n * 21;
      kotak(34, 112, 168 - 24, 20, 3, '#ff8a3d', '#c65f1c', 2); garis([178, 112, 202, 122, 178, 132], '#c65f1c', 2, { f: '#ffe0b5' }); kotak(34, 112, 14, 20, 4, '#ff9fb0', '#c65f1c', 2);
      if (t > 1) { garis([x, 96, x, 166], MERAH, 3); kotak(x - 33, 62, 66, 32, 10, '#fff', MERAH, 3); tx(floor(n + .01) + ' cm', x, 79, 18, MERAH); }
      gb('stopwatch', 326, 112, 120 * pop(t, .3)); const s = floor(t * 1.6);
      kotak(288, 184, 76, 36, 10, '#fff', '#2b8fd0', 3); tx(s + ' s', 326, 203, 21, '#2b8fd0');
    },
    t => { // inferens
      L.bilik(150);
      for (let i = 0; i < 7; i++) gb('paw-prints', 28 + i * 42, 214 + (i % 2 ? -12 : 12), 28 * pop(t, .2 + i * .22), { r: PI / 2, a: .85 });
      gb('detective', 330, 170, 92); gb('magnifying-glass-tilted-left', 286, 206 + sin(t * 3) * 3, 40);
      bulat(306, 112, 5 * pop(t, 2), '#fff', '#c9d6e2', 2); bulat(290, 96, 8 * pop(t, 2.2), '#fff', '#c9d6e2', 2);
      fikir(196, 66, 168, 92, t, 2.5, () => { gb('cat', sin(t * 2) * 14, 2, 70, { f: 1 }); });
    },
    t => { // meramal
      const g = pr(t, .3, 2.2); langit(camp('#bfe6ff', '#8b9bb0', g), camp('#eefaff', '#d3dbe4', g)); A.c.fillStyle = '#a9d98a'; A.c.fillRect(0, 206, W, 60);
      gb('sun', 60, 50, 60, { a: 1 - g });
      gb('cloud', lerp(-70, 86, g), 54, 100); gb('cloud', lerp(480, 316, g), 44, 110); gb('cloud', lerp(480, 206, pr(t, .8, 2.6)), 38, 96);
      gb('child', 92, 186, 78);
      bulat(140, 150, 5 * pop(t, 2.4), '#fff', '#c9d6e2', 2); bulat(156, 140, 8 * pop(t, 2.6), '#fff', '#c9d6e2', 2);
      fikir(256, 146, 176, 92, t, 2.8, () => { gb('cloud-with-rain', -34, 0, 66); gb('umbrella-with-rain-drops', 40, 2 + sin(t * 4) * 2, 60); });
      tx('?', 366, 110, 44 * pop(t, 3.4) || 1, OREN);
    },
    t => { // berkomunikasi
      L.bilik(200);
      gb('girl', 74, 172, 84); ['boy', 'child', 'student'].forEach((n, i) => gb(n, 226 + i * 66, 190 - (t > 3 ? abs(sin(t * 5 + i)) * 7 : 0), 62));
      const k = pop(t, .4);
      grp(150, 74, { s: k }, () => { kotak(-92, -56, 184, 104, 20, '#fff', '#2b8fd0', 3); garis([-52, 46, -62, 72, -30, 47], '#2b8fd0', 3, { f: '#fff' }); kotak(-40, 43, 30, 5, 0, '#fff'); [30, 52, 40, 66].forEach((h, i) => { const q = h * pr(t, .9 + i * .3, 1.5 + i * .3); kotak(-66 + i * 36, 34 - q, 24, q, 4, ['#ff8a3d', '#2bb3a3', '#ffc145', '#8e6cd8'][i]); }); garis([-76, 36, 76, 36], INK, 2.5); });
      for (let i = 0; i < 3; i++) gb('light-bulb', 226 + i * 66, 138, 30 * pop(t, 2.8 + i * .25));
    }
  ];
  const lopak = p => { bujur(150, 226, 92 * p, 14 * p, '#7cc4ee', '#5bb0e0', 2); bujur(290, 240, 52 * p, 9 * p, '#7cc4ee', '#5bb0e0', 2); };
  S['1.1'] = [
    t => {
      L.luar(196, '#c9b28f'); gb('sun', 346, 46, 62, { r: t * .2 }); lopak(1); gb('sparkles', 176, 222, 24, { a: .5 + sin(t * 4) * .5 });
      gb('thinking-face', 74, 166, 72);
      bulat(112, 122, 5 * pop(t, .9), '#fff', '#c9d6e2', 2); bulat(124, 108, 7 * pop(t, 1.1), '#fff', '#c9d6e2', 2);
      fikir(198, 72, 172, 104, t, 1.3, () => { gb('cloud', 0, -18, 70); for (let i = 0; i < 10; i++) { const p = (t * 1.6 + rawak(i)) % 1; garis([-30 + i * 6.6, 4 + p * 32, -32 + i * 6.6, 12 + p * 32], AIR2, 2.6); } });
      const k = pop(t, 2.3); lab(332, 150, '刚才|gāng cái|tadi', { s: k, st: '#2b8fd0' }); if (k) panah(312, 114, 288, 90, '#2b8fd0', 5, pr(t, 2.6, 3.1));
    },
    t => {
      const g = pr(t, 0, 1.4); langit(camp('#bfe6ff', '#8293a9', g), '#dfe6ec'); A.c.fillStyle = '#c9b28f'; A.c.fillRect(0, 196, W, 70);
      gb('cloud', lerp(-60, 120, g), 48, 118); gb('cloud', lerp(460, 290, g), 44, 126); gb('cloud', 205, lerp(-60, 40, g), 104);
      gb('thinking-face', 60, 176, 70, { a: 1 - pr(t, 3.6, 4) }); gb('umbrella-with-rain-drops', 60, 172, 82 * pop(t, 3.8));
      const h = pr(t, 3.2, 4.2); if (h) for (let i = 0; i < 46; i++) { const p = (t * 1.5 + rawak(i)) % 1; garis([60 + rawak(i + 60) * 330, 78 + p * 118, 58 + rawak(i + 60) * 330, 90 + p * 118], 'rgba(60,140,205,' + .85 * h + ')', 2.8); }
      const k = pop(t, 1.6); panah(150, 150, 226, 150, '#2b8fd0', 7, pr(t, 1.9, 2.6)); lab(292, 150, '接下来|jiē xià lái|selepas ini', { s: k, st: '#2b8fd0' });
      if (t > 3.6) grp(0, 0, { a: pr(t, 3.6, 5) }, () => lopak(.8));
    },
    t => {
      L.luar(186, '#c9b28f'); grp(0, 0, {}, () => lopak(1)); tx('?', 200, 222, 34, '#fff', { ol: '#2b8fd0' });
      [[70, 'cloud-with-rain'], [200, 'bucket'], [330, 'potable-water']].forEach(([x, n], i) => {
        const a = .3 + i * .8, k = pop(t, a);
        panah(x, 126, lerp(x, 200, .45), 172, '#8fa6b8', 5, pr(t, a + .3, a + .7));
        grp(x, 74, { s: k }, () => { kotak(-54, -50, 108, 98, 24, '#fff', '#2b8fd0', 3); gb(n, 0, 0, 66, { r: n === 'bucket' ? sin(t * 3) * .25 : 0 }); });
      });
      betul(110, 36, 34, t, 3.4); salah(240, 36, 34, t, 3.9); salah(370, 36, 34, t, 4.3);
    }
  ];
  S['1.2'] = [
    t => { // spesimen
      L.makmal(); kotak(28, 176, 92, 22, 6, '#8fb7c9', '#5f8ea3', 2.5); kotak(232, 186, 120, 11, 5, '#fff', KACA, 3);
      const p = pr(t, 1.8, 2.8), q = pr(t, 4, 5), x = lerp(lerp(74, 292, p), 74, q), y = 168 - sin((p < 1 ? p : q) * PI) * 78;
      gb('butterfly', x, y, 46);
      const g = pop(t, .3);
      const hx = t < 1.2 ? 200 : x + 8, hy = t < 1.2 ? 90 : y - 46;
      const m = pr(t, 1.2, 1.8); gb('gloves', lerp(200, hx, m), lerp(90, hy, m), 74 * g);
      lab(74, 224, '原处|yuán chù|tempat asal', { s: .9 }); if (t < 1.5) kilat(200, 90, 48, t);
      betul(140, 150, 40, t, 5.1);
    },
    t => { // kaca
      L.makmal(); const p = pr(t, .3, 1.8);
      gb('open-hands', lerp(80, 128, p), 176, 84, { a: 1 - pr(t, 2, 2.6) });
      bikar(lerp(80, 128, p), lerp(130, 196, p), 58, 74, .55, AIR, t); betul(128, 86, 40, t, 2);
      const k = pop(t, 2.8);
      grp(290, 110, { s: k }, () => { kotak(-86, -76, 172, 150, 26, '#fff4f2', MERAH, 3); const j = pr(t, 3.2, 3.8);
        if (j < 1) grp(0, lerp(-36, 36, j * j), { r: j * 1.2 }, () => bikar(0, 26, 40, 50, 0)); else { [[-34, 44, .3], [-10, 38, 1.1], [16, 46, 2], [36, 40, .7]].forEach(([x, y, r]) => grp(x, y, { r }, () => garis([-10, 6, 0, -14, 10, 7], KACA, 2.5, { f: '#dff0f8' }))); gb('collision', 0, 26, 40 * (1 - pr(t, 3.9, 4.3))); } });
      gb('warning', 290, 74, 46 * pop(t, 4));
    },
    t => { // lukis
      L.bilik(214); gb('herb', 84, 128, 118); lab(84, 224, '标本|biāo běn|spesimen');
      grp(276, 122, { s: pop(t, .1) }, () => { kotak(-92, -104, 184, 200, 8, '#fff', '#d8c5ae', 3); });
      const p = pr(t, .7, 4.4), n = [[276, 206], [276, 150], [226, 128], [276, 144], [326, 110], [276, 134], [246, 82], [276, 118], [276, 46], [306, 80], [276, 122]];
      const d = 'M276 206 V150 C240 156 222 140 218 112 C250 110 270 126 276 146 C284 122 304 100 338 100 C334 130 312 148 278 152 M276 146 V108 C250 92 250 62 276 38 C302 62 302 92 276 108';
      jalan(d, null, '#2e7d43', 4, [p, 640]);
      const pt = titikLaluan(d, p); gb('pencil', pt[0] + 16, pt[1] - 16, 50, { f: 0 });
      betul(346, 44, 38, t, 4.6);
    },
    t => { // cuci
      L.makmal(214); kotak(120, 0, 26, 40, 4, '#9fb2bf', '#74899a', 2); kotak(106, 36, 54, 14, 6, '#9fb2bf', '#74899a', 2);
      const g = min(1, t * 2); curah(133, 50, 50 + 74 * g, 12, t);
      grp(150 + sin(t * 2) * 4, 176, { r: -.12 }, () => { bikar(0, 26, 66, 84, .3 + .1 * sin(t), '#bfe6fa', t); });
      gb('sponge', 150 + sin(t * 5) * 26, 160 + cos(t * 5) * 12, 60, { a: pr(t, .8, 1.2) }); if (t > 1) buih(150, 210, 130, 110, t, 14);
      grp(306, 150, { s: pop(t, 2.6) }, () => { gb('test-tube', 0, 0, 100); }); if (t > 3) gb('sparkles', 344, 100, 44 * (1 + sin(t * 5) * .15));
      if (t > 3.4) gb('sparkles', 184, 96, 40 * (1 + sin(t * 5) * .15));
    },
    t => { // keringkan & simpan
      L.makmal(214); const q = pr(t, 3, 4.2);
      kotak(24, 170, 150, 10, 4, '#c08e58'); kotak(34, 180, 8, 34, 0, '#a87643'); kotak(156, 180, 8, 34, 0, '#a87643');
      kotak(244, 40, 132, 174, 8, '#e4c49b', '#a87643', 4); [96, 152].forEach(y => kotak(246, y, 128, 7, 0, '#a87643'));
      [0, 1].forEach(i => { const x0 = 64 + i * 68, x1 = 282 + i * 58, a = pr(t, 3 + i * .5, 4 + i * .5), x = lerp(x0, x1, a), y = lerp(168, 150, a) - sin(a * PI) * 50;
        grp(x, y, { r: (1 - a) * PI }, () => grp(0, a < .5 ? 58 : 0, {}, () => bikar(0, 0, 38, 50, 0)));
        if (t < 3) { const z = (t * .8 + i * .4) % 1; titis(x0 + 10 - i * 18, 172 + z * 30, 6 * (1 - t / 3.2)); } });
      gb('sun', 100, 52, 60, { r: t * .4, a: 1 - q }); if (t < 3) for (let i = 0; i < 3; i++) gb('dashing-away', 190 - ((t * 60 + i * 50) % 150), 120 + i * 14, 26, { a: .6 });
      betul(310, 26, 38, t, 4.8);
    }
  ];
  // Titik pada laluan SVG (untuk pensel mengikut garisan)
  const TL = {};
  function titikLaluan(d, p) {
    let e = TL[d]; if (!e) { e = TL[d] = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); e.pj = e.getTotalLength(); }
    const q = e.getPointAtLength(min(p * 640, e.pj)); return [q.x, q.y];
  }
  const TNH = [['沙土|shā tǔ|tanah pasir', '#ecd08a', .8], ['壤土|rǎng tǔ|tanah gembur', '#9a6a43', .5], ['黏土|nián tǔ|tanah liat', '#c4673f', .16]];
  function corong(t, p, hasil) {
    L.makmal(236);
    TNH.forEach(([n, col, m], i) => {
      const x = 72 + i * 128, q = p * m;
      silinder(x, 230, 40, 78, q, AIR, 8);
      garis([x - 44, 52, x + 44, 52, x + 8, 112, x + 8, 134, x - 8, 134, x - 8, 112], KACA, 3, { f: 'rgba(225,242,250,.8)' });
      garis([x - 35, 66, x + 35, 66, x + 8, 110, x - 8, 110], null, 0, { f: col }); for (let j = 0; j < 9; j++) bulat(x - 22 + rawak(j + i * 9) * 44, 70 + rawak(j + 30) * 16, 1.8, 'rgba(60,30,10,.35)');
      const sisa = clamp(1 - p * (.35 + m)); if (!hasil && sisa > .05 && t > .6) garis([x - 35 - 6 * sisa, 66 - 11 * sisa, x + 35 + 6 * sisa, 66 - 11 * sisa, x + 35, 66, x - 35, 66], null, 0, { f: 'rgba(90,180,234,.75)' });
      if (!hasil && p > 0 && p < 1) { const n2 = i === 0 ? 3 : i === 1 ? 2 : 1; for (let j = 0; j < n2; j++) { const z = (t * (i === 2 ? .6 : 1.3) + j / n2) % 1; titis(x, 138 + z * (92 - 78 * q), 5); } }
      if (!hasil) lab(x, 28, n, { s: .86 * pop(t, 1.7 + i * .15) });
    });
  }
  S['1.3'] = [
    t => { corong(t, pr(t, 1.2, 6)); TNH.forEach((_, i) => { const a = pr(t, 0, .4) * (1 - pr(t, 1.3, 1.7)); if (a > 0) grp(0, 0, { a }, () => { gb('pouring-liquid', 94 + i * 128, 24, 44, { f: 1 }); }); }); },
    t => {
      corong(t, 1, true);
      TNH.forEach(([n, , m], i) => { const x = 72 + i * 128, y = 230 - 78 * m; panah(x + 46, y, x + 26, y, MERAH, 4, pr(t, .3 + i * .5, .8 + i * .5)); lab(x, 28, n, { s: .86 }); });
      const w = [['强|qiáng|kuat', HIJAU], ['中|zhōng|sederhana', '#c98a12'], ['弱|ruò|lemah', MERAH]];
      w.forEach(([s, c2], i) => lab(72 + i * 128, 122, s, { s: pop(t, 2 + i * .5) * .8, st: c2, c: c2 })); if (t > 3.4) kilat(72, 122, 38, t);
    }
  ];

  // ================= BAB 2: 科学室规则 =================
  function pintu(x, y, buka) { kotak(x, y, 76, 132, 5, '#5a4632'); kotak(x + 4, y + 4, 68, 128, 3, '#fff6d8'); grp(x + 4, y + 4, { sx: 1 - buka * .75 }, () => { kotak(0, 0, 68, 128, 3, '#c98a4b', '#8f5d2c', 3); bulat(56, 68, 4, '#ffd34d'); kotak(14, 14, 40, 38, 4, '#cfeafb', '#8f5d2c', 2); }); }
  S['2.0'] = [
    t => {
      L.bilik(212); const b = pr(t, 1.8, 2.4); pintu(296, 80, b);
      gb('woman-teacher', 262, 158, 84); const k = pop(t, 1.2); grp(236, 84, { s: k }, () => { kotak(-34, -28, 68, 52, 16, '#fff', HIJAU, 3); gb('ok-hand', 0, -2, 38); });
      ['girl', 'boy', 'child'].forEach((n, i) => { const a = 2.5 + i * .8, m = pr(t, a, a + 1.8), x = lerp(184 - i * 62, 338, m); if (m < 1) orang(n, x, 184 - m * 8, 56 * (1 - m * .25), t, { h: m > 0 && m < 1 ? 7 : 0, a: 1 - pr(t, a + 1.4, a + 1.8) }); });
    },
    t => {
      L.makmal(); gb('woman-teacher', 68, 148, 96); const ok = t > 1.8; const k = pop(t, .3);
      grp(140, 62, { s: k }, () => { kotak(-36, -30, 72, 56, 18, '#fff', ok ? HIJAU : '#e2a93a', 3); gb(ok ? 'check-mark-button' : 'hourglass-not-done', 0, -2, 40); });
      gb('student', 342, 148, 86); bikar(222, 196, 62, 78, .5, ok ? camp('#8fd0f5', '#b78cf0', pr(t, 2, 3)) : AIR, ok ? t : 0);
      if (t > 2) { buih(222, 188, 40, 80, t, 9); gb('test-tube', lerp(292, 262, pr(t, 1.9, 2.4)), 96, 54, { r: -.6 }); }
    },
    t => {
      L.makmal(176); const j = pr(t, .2, .8);
      if (j < 1) grp(120 + j * 26, lerp(140, 212, j * j), { r: j * 1.5 }, () => silinder(0, 26, 22, 62, .4)); else { bujur(146, 226, 46, 9, '#8fd0f5'); [[-34, 0, .2], [-14, -5, 1], [10, 2, 2.2], [32, -3, .6]].forEach(([x, y, r]) => grp(146 + x, 222 + y, { r }, () => garis([-9, 6, 0, -13, 9, 6], KACA, 2.5, { f: '#e6f5fc' }))); gb('warning', 146, 186, 38 * pop(t, .9)); }
      const m = pr(t, 1.4, 2.6); orang(t < 1.3 ? 'astonished-face' : 'person-raising-hand', lerp(66, 220, m), 122, 70, t, { h: m > 0 && m < 1 ? 7 : 0 });
      gb('woman-teacher', 338, 124, 96); const k = pop(t, 2.7);
      grp(250, 48, { s: k }, () => { kotak(-44, -30, 88, 56, 18, '#fff', MERAH, 3); tx('！', 4, -2, 38, MERAH); }); gb('stop-sign', 146, 150, 34 * pop(t, 3.6));
    },
    t => {
      L.makmal(214); kotak(238, 44, 138, 170, 8, '#e4c49b', '#a87643', 4); [98, 154].forEach(y => kotak(240, y, 134, 7, 0, '#a87643'));
      curah(84, 0, 118, 11, t < 2.6 ? t : 0, t < 2.6 ? AIR2 : 'rgba(0,0,0,0)'); const p = pr(t, 2.8, 4), x = lerp(84, 304, p), y = lerp(200, 154, p) - sin(p * PI) * 40;
      bikar(x, y, 58, 72, 0); if (t < 2.7) { gb('sponge', 84 + sin(t * 6) * 22, 168 + cos(t * 6) * 10, 52); buih(84, 206, 100, 100, t, 12); } else gb('sparkles', x + 34, y - 74, 34 * (1 + sin(t * 6) * .15));
      gb('test-tube', 270, 74, 46); gb('petri-dish', 340, 74, 44); betul(350, 126, 38, t, 4.2);
    },
    t => {
      L.bilik(206); const p1 = t > 2.4, p2 = clamp(1 - (t - 3.4) / 1); mentol(110, 44, !p1);
      const sudut = t < 3.4 ? t * 12 : 3.4 * 12 + 6 * (1 - p2 * p2); garis([290, 0, 290, 30], '#8a8a8a', 4); grp(290, 36, { sy: .3 }, () => { for (let i = 0; i < 3; i++) grp(0, 0, { r: sudut + i * 2.094 }, () => bujur(38, 0, 34, 12, '#7fa3b8', '#5c7f94', 2)); bulat(0, 0, 11, '#5c7f94'); });
      if (t < 2.2) { const x = 60 + (t * 90) % 170; gb('broom', x, 176, 82, { r: sin(t * 9) * .25 }); for (let i = 0; i < 5; i++) bulat(x + 36 + rawak(i) * 26, 222 - rawak(i + 4) * 14, 3, '#b08a60'); }
      gb('sparkles', 70, 200, 34 * pop(t, 2.2)); gb('sparkles', 180, 226, 28 * pop(t, 2.3));
      if (p1) { A.c.fillStyle = 'rgba(30,35,70,' + (.22 * pr(t, 2.4, 2.8)) + ')'; A.c.fillRect(0, 0, W, H); }
      pintu(312, 90, 1 - pr(t, 5, 5.6)); const m = pr(t, 4.2, 5.4); orang('student', lerp(210, 346, m), 184, 66, t, { h: m > 0 && m < 1 ? 7 : 0, a: 1 - pr(t, 5, 5.5) });
    }
  ];
  S['2.1'] = [
    t => { L.makmal(); bikar(330, 196, 54, 70, .5, '#b8e59a', t); gb('test-tube', 62, 158, 60); const m = pr(t, .4, 1.2); gb('hamburger', lerp(40, 148, m), 120, 82, { r: sin(t * 3) * .08 }); gb('cup-with-straw', lerp(380, 254, m), 118, 82, { r: -sin(t * 3) * .08 }); larang(200, 120, 88, t, 1.8); },
    t => { L.makmal(206); bikar(346, 206, 46, 60, .5, AIR, t); const x = (t * 95) % 520 - 60; gb('person-running', x, 156, 84, { f: 1 }); gb('person-running', x - 100, 160, 76, { f: 1 }); for (let i = 0; i < 2; i++) gb('dashing-away', x - 46 - i * 100, 190, 30, { f: 0 }); larang(200, 110, 76, t, 1.9); },
    t => { L.makmal(206); gb('boy', 70, 162, 84); gb('girl', 334, 162, 84); if (t < 2.6) { gb('megaphone', 128, 130, 64, { f: 1, r: sin(t * 20) * .06 }); for (let i = 0; i < 4; i++) { const p = (t * .9 + i / 4) % 1; A.c.globalAlpha = 1 - p; A.c.beginPath(); A.c.arc(156, 122, 14 + p * 90, -.6, .6); A.c.strokeStyle = OREN; A.c.lineWidth = 6; A.c.stroke(); A.c.globalAlpha = 1; } larang(206, 110, 70, t, 1.4); } else { gb('shushing-face', 200, 104, 104 * pop(t, 2.6)); } },
    t => { L.makmal(206); gb('nose', 82, 74, 62); gb('tongue', 82, 158, 62); const m = pr(t, .4, 1.6); grp(lerp(300, 164, m), 118, { r: -1.0 }, () => gb('test-tube', 0, 0, 92, { r: 0 })); for (let i = 0; i < 4; i++) { const p = (t * .6 + i / 4) % 1; bulat(lerp(lerp(280, 144, m), 100, p), 76 - sin(p * 6 + i) * 6, 6 * (1 - p) + 2, 'rgba(140,200,90,' + (1 - p) * .8 + ')'); } gb('skull-and-crossbones', 322, 72, 66 * pop(t, 2.6)); larang(140, 118, 84, t, 1.9); },
    t => { L.makmal(206); pintu(312, 80, .8); const m = pr(t, .3, 1.5), x = lerp(120, 214, m); gb('magnifying-glass-tilted-left', lerp(70, x, pr(t, .3, 1)), lerp(178, 160, pr(t, .3, 1)), 48); gb('backpack', x, 164, 92); gb('microscope', 44, 164, 70); larang(x, 140, 72, t, 1.8); const b = pr(t, 3.2, 4); gb('magnifying-glass-tilted-left', lerp(x, 104, b), 170 - sin(b * PI) * 50, 48 * (b > 0 ? 1 : 0)); betul(104, 116, 38, t, 4.1); }
  ];

  // ================= BAB 3: 人类 =================
  // Gigi: x tengah, y garis gusi, a = 1 menghala ke bawah / -1 ke atas
  function gigi(j, x, y, w, h, a, o = {}) {
    const d = { kacip: 'M-10 0 C-11 8 -10 17 -9 20 Q0 22 9 20 C10 17 11 8 10 0z', taring: 'M-9 0 C-9 8 -4 17 0 22 C4 17 9 8 9 0z', geraham: 'M-15 0 C-17 8 -16 16 -14 19 Q-10 22 -6 19 Q0 22 6 19 Q10 22 14 19 C16 16 17 8 15 0z' }[j];
    grp(x, y, { sx: w / 20, sy: a * h / 20, r: o.r || 0, a: o.a }, () => jalan(d, o.col || '#fffdf6', '#c9b79a', 1.6));
  }
  const gusi = (x, y, w, h) => kotak(x - w / 2, y, w, h, 12, '#ff9a9a', '#e57f80', 2);
  function rahang(j, n, x, w, tutup, y1 = 70, y2 = 210, h = 46) { // n gigi atas dan bawah
    const g = w * n; const a = lerp(0, (y2 - y1) / 2 - h + 3, tutup);
    gusi(x, y1 - 26 + a, g + 16, 30); gusi(x, y2 - 4 - a, g + 16, 30);
    for (let i = 0; i < n; i++) { const X = x - g / 2 + w * (i + .5); gigi(j, X, y1 + a, w * .92 / (j === 'geraham' ? 1.55 : 1), h, 1); gigi(j, X, y2 - a, w * .92 / (j === 'geraham' ? 1.55 : 1), h, -1); }
  }
  S['3.0'] = [
    t => {
      L.polos('#ffe9e6', '#fff7f4'); const f = (t % 2.6), g = f < .5 ? pr(f, 0, .5) : 1 - pr(f, .7, 1.2), n = floor(t / 2.6) + (f > .5 ? 1 : 0);
      const pj = max(20, 150 - n * 34), X = 226; kotak(X, 126, pj, 28, 13, '#ff9a3d', '#d9731c', 2.5); for (let i = 0; i < pj / 26 - 1; i++) garis([X + 16 + i * 26, 130, X + 20 + i * 26, 140], '#d9731c', 2); if (pj > 40) gb('herb', X + pj + 14, 138, 42, { r: 1.57 });
      if (n > 0) { const z = f > .5 ? f - .5 : f + 2.1; grp(200 - z * 26, 140 + z * z * 40, { r: -z * 2, a: 1 - pr(z, 1.2, 1.9) }, () => kotak(-15, -14, 30, 28, 6, '#ff9a3d', '#d9731c', 2.5)); }
      rahang('kacip', 3, 190, 34, g); gb('scissors', 58, 134, 74, { r: sin(t * 7) * .14 }); lab(58, 208, '切|qiē|potong', { c: '#c65f1c', st: OREN });
    },
    t => {
      L.polos('#ffe9e6', '#fff7f4'); const f = t % 3.4, g = pr(f, 0, .5) * (1 - pr(f, 2.6, 3.1)), tarik = pr(f, .8, 1.9);
      const dx = tarik * 66; grp(204, 140, {}, () => { gb('cut-of-meat', 0, 0, 96); }); if (tarik > 0) { grp(262 + dx, 140, {}, () => { garis([-30 - dx * .5, -8, -8, -20, 26, -16, 32, 10, 8, 22, -22, 14], '#a8433a', 2.5, { f: '#d9685c' }); }); if (tarik < .7) for (let i = 0; i < 4; i++) garis([222, 126 + i * 9, 248 + dx, 128 + i * 8], '#e98a80', 3 * (1 - tarik)); }
      rahang('taring', 2, 204, 52, g * .92, 62, 216, 58); gb('fork-and-knife', 56, 134, 74); lab(56, 208, '撕|sī|koyak', { c: '#c65f1c', st: OREN });
    },
    t => {
      L.polos('#ffe9e6', '#fff7f4'); const g = .62 + .38 * abs(sin(t * 3)), gs = sin(t * 3) * 7, q = pr(t, .3, 4.5);
      for (let i = 0; i < 26; i++) { const r = lerp(11, 3.5, q) * (.7 + rawak(i) * .5); bulat(216 + (rawak(i + 7) - .5) * 150 + gs * rawak(i), 140 + (rawak(i + 31) - .5) * lerp(30, 16, q), r, ['#f2c14e', '#e39a3b', '#8fc35a'][i % 3]); }
      grp(gs, 0, {}, () => rahang('geraham', 3, 216, 58, g * .8, 66, 212, 46)); gb('rock', 58, 134, 76, { r: sin(t * 3) * .2 }); lab(58, 208, '磨|mó|lumat', { c: '#c65f1c', st: OREN });
    }
  ];
  // Mulut terbuka: n gigi (separuh atas, separuh bawah), k = bilangan yang sudah muncul
  function mulut(x, y, R, n, t, a, laju, sz, o = {}) {
    bujur(x, y, R, R * 1.02, '#ff9a9a', '#e57f80', 3); bujur(x, y, R * .68, R * .7, '#9c3a46'); bujur(x, y + R * .34, R * .4, R * .28, '#e8707c');
    const m = n / 2;
    for (let i = 0; i < n; i++) { const atas = i < m, j = atas ? i : i - m, s = lerp(PI * 1.06, PI * 1.94, (j + .5) / m) + (atas ? 0 : PI), k = o.semua ? 1 : pop(t, a + i * laju, .25); if (o.hilang === i) { if (o.kosong) bujur(x + cos(s) * R * .82, y + sin(s) * R * .84, sz * .5, sz * .55, '#d9606a'); continue; }
      grp(x + cos(s) * R * .82, y + sin(s) * R * .84, { r: s + PI / 2, s: k }, () => kotak(-sz / 2, -sz * .55, sz, sz * 1.1, sz * .28, '#fffdf6', '#d2bfa2', 1.5)); }
  }
  S['3.1'] = [
    t => { L.polos('#e8f4ff', '#fff'); mulut(270, 130, 104, 20, t, .4, .17, 17); gb('baby', 72, 96, 100); const n = clamp(floor((t - .4) / .17) + 1, 0, 20); grp(72, 200, { s: 1 + .12 * (n === 20 ? pop(t, 3.8) : 0) }, () => { kotak(-46, -28, 92, 56, 16, '#fff', '#2b8fd0', 3); tx(n + ' 颗', 0, 2, 30, '#2b8fd0'); }); },
    t => { L.polos('#e8f4ff', '#fff'); mulut(270, 130, 116, 32, t, .3, .12, 17.5); gb('boy', 72, 96, 100); const n = clamp(floor((t - .3) / .12) + 1, 0, 32); grp(72, 200, { s: 1 + .12 * (n === 32 ? pop(t, 4.2) : 0) }, () => { kotak(-46, -28, 92, 56, 16, '#fff', '#2b8fd0', 3); tx(n + ' 颗', 0, 2, 30, '#2b8fd0'); }); if (t > 4.3) gb('flexed-biceps', 130, 48, 44 * pop(t, 4.3)); },
    t => {
      L.polos('#e8f4ff', '#fff'); mulut(270, 124, 112, 32, t, 0, 0, 17, { semua: 1, hilang: 8, kosong: 1 });
      const s = lerp(PI * 1.06, PI * 1.94, 8.5 / 16), x = 270 + cos(s) * 92, y = 124 + sin(s) * 94, j = t < 1.4 ? 0 : t - 1.4, yy = min(y + j * j * 190, 232);
      grp(lerp(x, 214, pr(t, 1.4, 2.5)), yy, { r: t < 1.4 ? sin(t * 18) * .22 : j * 3 * (yy < 232 ? 1 : 0) + (yy >= 232 ? 1.4 : 0) }, () => gb('tooth', 0, 0, 34));
      gb(t < 2 ? 'face-with-raised-eyebrow' : 'crying-face', 70, 92, 92); if (t > 2.6) { kilat(x, y, 16, t, 8, MERAH); }
      const k = pop(t, 3); lab(74, 196, '不会再长|bú huì zài zhǎng|tidak tumbuh lagi', { s: k, st: MERAH, c: '#b8322f' });
    }
  ];
  const GB = 'M150 96 C150 44 176 34 200 48 C224 34 250 44 250 96 C250 128 242 150 236 216 C234 236 222 236 219 216 C214 184 208 172 200 172 C192 172 186 184 181 216 C178 236 166 236 164 216 C158 150 150 128 150 96z';
  const DT = 'M163 100 C162 62 178 52 200 64 C222 52 238 62 237 100 C237 128 231 148 227 202 C218 172 210 160 200 160 C190 160 182 172 173 202 C169 148 163 128 163 100z';
  const PL = 'M176 104 C176 84 186 78 200 86 C214 78 224 84 224 104 C224 124 220 140 222 184 C214 158 208 146 200 146 C192 146 186 158 178 184 C180 140 176 124 176 104z';
  function gigiLapis(hl, t) {
    L.polos('#ffeef4', '#fff'); const d = i => hl === i ? 1 : .42, ny = .5 + .5 * sin(t * 5);
    grp(0, 0, { a: hl === 4 ? 1 : .55 }, () => { jalan('M86 118 Q118 100 146 124 L160 150 L166 240 H86z', hl === 4 ? camp('#ff9a9a', '#ff6f7d', ny) : '#ffb3b3'); jalan('M314 118 Q282 100 254 124 L240 150 L234 240 H314z', hl === 4 ? camp('#ff9a9a', '#ff6f7d', ny) : '#ffb3b3'); kotak(150, 214, 100, 30, 0, '#ffb3b3'); });
    jalan(GB, '#fffdf6', '#c9b79a', 2.5);
    A.c.save(); A.c.beginPath(); A.c.rect(0, 0, 400, 128); A.c.clip(); jalan(GB, hl === 0 ? camp('#dff1ff', '#8fccf7', ny) : '#f4faff', hl === 0 ? '#2b8fd0' : '#c9b79a', hl === 0 ? 4 : 2.5); A.c.restore();
    jalan(DT, hl === 1 ? camp('#ffe08a', '#ffc233', ny) : '#fbe9b8', hl === 1 ? '#d99a12' : null, 3); jalan(PL, '#ff9aa8');
    grp(0, 0, { a: d(3) + .1 }, () => jalan('M193 212 M190 176 C190 140 188 120 192 98 M190 130 C186 116 184 108 186 100', null, '#e02f3c', hl === 3 ? 5.5 : 3.5));
    grp(0, 0, { a: d(2) + .1 }, () => jalan('M210 176 C210 140 212 120 208 98 M210 130 C214 116 216 108 214 100', null, '#f2a900', hl === 2 ? 5.5 : 3.5));
  }
  S['3.2'] = [
    t => { gigiLapis(0, t); const f = (t * .7) % 1, y = f < .5 ? lerp(-10, 36, f * 2) : lerp(36, 0, (f - .5) * 2); gb('rock', 200 + (f > .5 ? (f - .5) * 160 : 0), y - 6, 34); if (f > .48 && f < .62) kilat(200, 42, 14, t, 8); gb('shield', 320, 62, 62 * pop(t, .8)); lab(76, 62, '釉质|yòu zhì|enamel', { st: '#2b8fd0' }); garis([112, 66, 152, 76], '#2b8fd0', 3); },
    t => { gigiLapis(1, t); lab(76, 62, '釉质|yòu zhì|enamel', { a: .6 }); garis([112, 64, 152, 74], '#9bb', 2); lab(326, 70, '牙本质|yá běn zhì|dentin', { st: '#d99a12' }); garis([286, 76, 232, 92], '#d99a12', 3); },
    t => {
      gigiLapis(2, t); const m = floor(t / 1.7) % 3, f = (t % 1.7) / 1.7; gb(['ice-cream', 'hot-beverage', 'rock'][m], 200, 24, 46);
      const y = lerp(96, 214, clamp(f * 1.4)); gb('high-voltage', 210, y, 30); gb(['cold-face', 'hot-face', 'confounded-face'][m], 336, 76, 80 * pop(t % 1.7, .5, .3));
      lab(336, 150, ['冷|lěng|sejuk', '热|rè|panas', '痛|tòng|sakit'][m], { s: pop(t % 1.7, .6, .3) }); lab(66, 74, '神经|shén jīng|saraf', { st: '#f2a900' }); garis([100, 80, 206, 128], '#f2a900', 3);
    },
    t => { gigiLapis(3, t); for (let i = 0; i < 7; i++) { const p = (t * .32 + i / 7) % 1; titis(190 + sin(p * 9) * 2, lerp(236, 96, p), 6.5, '#e02f3c'); } ['glass-of-milk', 'fish', 'egg'].forEach((n, i) => gb(n, 296 + i * 38, 60 + (i % 2) * 14, 36 * pop(t, .5 + i * .3))); lab(334, 128, '营养|yíng yǎng|nutrien', { s: pop(t, 1.4) }); lab(66, 74, '血管|xuè guǎn|salur darah', { st: '#e02f3c' }); garis([106, 80, 188, 122], '#e02f3c', 3); },
    t => { gigiLapis(4, t); lab(56, 74, '牙龈|yá yín|gusi', { st: '#e8596b' }); garis([80, 92, 110, 132], '#e8596b', 3); const k = pr(t, .5, 1.6); panah(110, 176, 110 + 34 * k, 176, '#fff', 7); panah(290, 176, 290 - 34 * k, 176, '#fff', 7); }
  ];
  const GG = 'M-52 -20 C-54 -62 -26 -70 0 -56 C26 -70 54 -62 52 -20 C52 10 42 30 38 66 C36 80 24 80 21 66 C16 40 10 28 0 28 C-10 28 -16 40 -21 66 C-24 80 -36 80 -38 66 C-42 30 -52 10 -52 -20z';
  S['3.3'] = [
    t => {
      L.polos('#eaf8ec', '#fff'); jalan2(200, 138, 1.35, GG); const l = pr(t, 2.6, 5);
      gb('candy', 150, 60, 40 * (1 - pr(t, 1, 2.4))); gb('cookie', 250, 58, 40 * (1 - pr(t, 1.2, 2.6)));
      for (let i = 0; i < 5; i++) { const p = pr(t, .2 + i * .15, 1.4 + i * .1), X = 140 + i * 30; gb('microbe', lerp(i % 2 ? 420 : -20, X, p), lerp(20, 62 + (i % 2) * 14, p) + sin(t * 6 + i) * 3, 36); }
      if (t > 2) for (let i = 0; i < 6; i++) { const z = (t * .8 + i / 6) % 1; titis(166 + i * 13, 78 + z * 26, 5, '#9bd43a'); }
      if (l > 0) { bujur(200, 104, 24 * l, 17 * l, '#5a3b25', '#3b2415', 2); bujur(196, 100, 13 * l, 8 * l, '#2c1a0d'); }
      lab(70, 130, '酸|suān|asid', { s: pop(t, 2.2), st: '#7fb52a' }); lab(336, 140, '蛀牙|zhù yá|gigi reput', { s: pop(t, 4.2), st: MERAH });
    },
    t => {
      L.polos('#eaf8ec', '#fff'); jalan2(190, 138, 1.3, GG); const cuci = t < 3.4;
      for (let i = 0; i < 4; i++) { const p = pr(t, .8 + i * .4, 1.7 + i * .4); if (p < 1) gb('microbe', 150 + i * 28 + p * (i < 2 ? -170 : 220), 80 + (i % 2) * 26 - p * 40, 34, { r: p * 5 }); }
      if (cuci) { gb('toothbrush', 212 + sin(t * 9) * 34, 96, 112, { r: .25 }); buih(190, 150, 130, 80, t, 14); } else { const p = pr(t, 3.4, 4.2); for (let i = 0; i < 10; i++) { const z = (t * .9 + rawak(i)) % 1; titis(120 + i * 15, 40 + z * 170, 6 * p); } gb('sparkles', 262, 74, 44 * pop(t, 4.4)); gb('sparkles', 126, 170, 32 * pop(t, 4.6)); }
      gb('sun-with-face', 338, 62, 58 * pop(t, .3)); gb('crescent-moon', 338, 148, 50 * pop(t, .8)); tx('× 2', 338, 206, 28 * pop(t, 1.3) || 1, HIJAU);
    },
    t => {
      L.polos('#eaf8ec', '#fff'); const n = 7 - clamp(floor(t / .7), 0, 6); lab(100, 214, '糖果|táng guǒ|gula-gula');
      ['candy', 'lollipop', 'doughnut', 'cupcake', 'candy', 'cookie', 'lollipop'].forEach((g, i) => { const p = i < n ? 0 : pr(t - (7 - i) * .7, 0, .5); gb(g, 54 + (i % 3) * 46 + (i > 5 ? 46 : 0), 58 + floor(i / 3) * 46, 44 * (1 - p), { r: p * 3 }); });
      panah(176, 110, 176, 176, MERAH, 9, pr(t, .4, 1.2)); const k = pr(t, 2, 4.5); jalan2(296, 134, 1.15, GG); gb('smiling-face-with-smiling-eyes', 296, 104, 62 * pop(t, 2.6)); if (t > 3.4) { kilat(296, 126, 98, t, 14); }
    }
  ];
  function jalan2(x, y, s, d) { grp(x, y, { s }, () => jalan(d, '#fffdf6', '#c9b79a', 2.4)); }
  function bar(x, y, w, h, p, col) { kotak(x, y, w, h, h / 2, '#fff', '#c9d6e2', 2.5); kotak(x + 3, y + 3, max(h - 6, (w - 6) * p), h - 6, h / 2, col); }
  S['3.4'] = [
    t => { L.luar(200); const m = pr(t, .8, 1.8); ['cooked-rice', 'spaghetti', 'bread'].forEach((n, i) => gb(n, lerp(48 + i * 60, 90, pr(t, .8 + i * .3, 1.6 + i * .3)), lerp(56, 150, pr(t, .8 + i * .3, 1.6 + i * .3)), 54 * (1 - pr(t, 1.3 + i * .3, 1.7 + i * .3)))); const l = pr(t, 1.4, 3); bar(204, 28, 170, 26, l, '#ffb020'); gb('high-voltage', 200, 40, 40); if (t < 2.6) gb('child', 90, 162, 82); else { const x = 90 + ((t - 2.6) * 120) % 380; gb('person-running', x, 160, 88, { f: 1 }); gb('dashing-away', x - 56, 180, 32); } },
    t => { L.bilik(222); ['egg', 'fish', 'poultry-leg'].forEach((n, i) => gb(n, lerp(40 + i * 52, 210, pr(t, .8 + i * .5, 1.6 + i * .5)), lerp(50, 150, pr(t, .8 + i * .5, 1.6 + i * .5)), 52 * (1 - pr(t, 1.3 + i * .5, 1.7 + i * .5)))); const s = lerp(62, 150, pr(t, 1.6, 4)); gb('boy', 214, 222 - s / 2, s); kotak(312, 40, 22, 182, 3, '#ffd97a', '#d49b2c', 2.5); for (let i = 0; i < 9; i++) garis([314, 60 + i * 20, 322, 60 + i * 20], '#7a5a18', 2); garis([256, 222 - s, 338, 222 - s], MERAH, 3, { d: [6, 5] }); panah(364, 210, 364, 222 - s + 6, HIJAU, 7, 1); },
    t => { langit('#cfe3f5', '#f4faff'); A.c.fillStyle = '#fff'; A.c.fillRect(0, 212, W, 50); for (let i = 0; i < 14; i++) gb('snowflake', rawak(i) * 400, (rawak(i + 5) * 260 + t * 30) % 280 - 10, 20, { r: t }); const p = pr(t, 1, 2.2), h = pr(t, 2, 3.4); gb('butter', lerp(60, 200, p), lerp(70, 150, p), 64 * (1 - pr(t, 1.8, 2.2))); if (h) { const g = A.c.createRadialGradient(200, 150, 20, 200, 150, 110); g.addColorStop(0, 'rgba(255,160,60,' + .75 * h + ')'); g.addColorStop(1, 'rgba(255,190,90,0)'); A.c.fillStyle = g; A.c.fillRect(80, 30, 240, 230); } gb(h < .5 ? 'cold-face' : 'smiling-face', 200 + (h < .5 ? sin(t * 40) * 2 : 0), 152, 104); lab(330, 130, '保暖|bǎo nuǎn|hangat', { s: pop(t, 3.2), st: OREN }); },
    t => { L.polos('#f1ecff', '#fff'); ['tangerine', 'grapes', 'broccoli', 'carrot', 'kiwi-fruit'].forEach((n, i) => { const p = pr(t, .5 + i * .3, 1.5 + i * .3); gb(n, lerp(40, 176, p), lerp(40 + i * 44, 150, p), 44 * (1 - pr(t, 1.2 + i * .3, 1.6 + i * .3))); }); gb('girl', 180, 146, 104); const k = pop(t, 2.8); if (k) { bulat(180, 146, 84 * k, 'rgba(120,200,140,.18)', HIJAU, 4); } for (let i = 0; i < 3; i++) { const f = (t * .5 + i / 3) % 1, z = t > 2.8 ? (f < .5 ? lerp(420, 274, f * 2) : lerp(274, 430, f * 2 - 1)) : 380 - i * 14; gb('microbe', z, 90 + i * 52, 38, { r: t }); } gb('red-heart', 180, 36, 36 * pop(t, 3.4) * (1 + sin(t * 6) * .08)); },
    t => { L.polos('#f1ecff', '#fff'); const m = pr(t, .5, 1.5); gb('glass-of-milk', lerp(60, 104, m), 128, 110, { r: m * .5 * (1 - pr(t, 2.4, 3)) }); for (let i = 0; i < 6; i++) { const p = pr(t, 1.3 + i * .25, 2.2 + i * .25); if (p > 0 && p < 1) bulat(lerp(140, 262, p), lerp(100, i % 2 ? 80 : 170, p) - sin(p * PI) * 30, 6, '#fff', '#b9c6d2', 2); } gb('bone', 290, 176, 88 * (1 + .1 * pr(t, 2.4, 3.4))); gb('tooth', 290, 82, 80 * (1 + .1 * pr(t, 2.4, 3.4))); if (t > 3) { gb('sparkles', 340, 60, 36 * (1 + sin(t * 5) * .15)); gb('sparkles', 342, 152, 36 * (1 + cos(t * 5) * .15)); } },
    t => { L.polos('#f1ecff', '#fff'); const d = 'M120 46 C260 30 330 60 300 100 C270 134 130 90 110 134 C92 176 210 176 270 190'; jalan(d, null, '#f29a8e', 44); jalan(d, null, '#ffd0c4', 28); ['broccoli', 'leafy-green', 'broccoli'].forEach((n, i) => gb(n, 46, 46 + i * 50, 48 * pop(t, i * .2))); for (let i = 0; i < 5; i++) { const p = clamp((t - .8 - i * .35) / 3.4); if (p > 0 && p < 1) { const e = titikP(d, p); bulat(e[0], e[1], 11, i % 2 ? '#8a5a34' : '#a26b3f'); garis([e[0] - 6, e[1] - 4, e[0] + 6, e[1] + 4], '#6cbf4e', 3); } } gb('toilet', 330, 200, 78); gb('smiling-face', 330, 126, 40 * pop(t, 4.4)); },
    t => { L.luar(214, '#e8d59a'); gb('sun', 344, 50, 74, { r: t * .2 }); const p = pr(t, 1.4, 4); gb(p < .5 ? 'hot-face' : 'smiling-face', 150, 150, 108); if (p < .6) for (let i = 0; i < 3; i++) { const z = (t * .7 + i / 3) % 1; titis(104 + i * 46, 116 + z * 60, 6); } grp(60, 170, { r: .3 * pr(t, .6, 1.2) }, () => { kotak(-20, -34, 40, 64, 6, 'rgba(255,255,255,.7)', KACA, 3); const q = 1 - pr(t, 1, 3.4) * .9; kotak(-17, 27 - 52 * q, 34, 52 * q, 4, AIR2); }); kotak(262, 60, 26, 130, 13, '#fff', '#9fb0bd', 3); bulat(275, 198, 21, camp('#e0524f', '#49a8e8', p), '#9fb0bd', 3); kotak(268, lerp(78, 128, p), 14, lerp(116, 66, p), 7, camp('#e0524f', '#49a8e8', p)); panah(318, 110, 318, 160, '#2b8fd0', 8, pr(t, 2, 2.8)); }
  ];
  function titikP(d, p) { titikLaluan(d, 0); const e = TL[d], q = e.getPointAtLength(p * e.pj); return [q.x, q.y]; }
  const PR = [['cooked-rice', 'spaghetti', 'bread'], ['broccoli', 'red-apple', 'carrot', 'banana'], ['fish', 'poultry-leg', 'glass-of-milk'], ['candy', 'salt']], PW = ['#f6c667', '#8fce74', '#f29a8e', '#e4b9ee'];
  function piramid(k, t) {
    L.polos('#eaf8ec', '#fff'); const y0 = 246, h = 57, X = 176;
    for (let i = 0; i <= k; i++) { const b = lerp(168, 0, i * h / 232), a = lerp(168, 0, (i + 1) * h / 232), y = y0 - i * h, m = i === k ? pop(t, .1) : 1; grp(X, y, { sy: m, a: i === k ? 1 : .55 }, () => garis([-b, 0, b, 0, a, -h + 3, -a, -h + 3], '#fff', 3, { f: PW[i] })); const n = PR[i]; n.forEach((g, j) => gb(g, X + (j - (n.length - 1) / 2) * (i === 3 ? 23 : i === 2 ? 34 : i === 1 ? 44 : 62), y - h / 2 + (i === 3 ? 9 : 1), (i === 3 ? 22 : i === 2 ? 34 : 42) * (i === k ? pop(t, .6 + j * .3) * (1 + sin(t * 4 + j) * .04) : 1), { a: i === k ? 1 : .6 })); }
    lab(338, 60, ['足够|zú gòu|secukupnya', '多吃|duō chī|makan banyak', '适量|shì liàng|sederhana', '最少|zuì shǎo|paling sedikit'][k], { s: pop(t, 1.6), st: ['#d99a12', HIJAU, '#e0705f', '#a05bb5'][k] });
    if (k === 1) for (let i = 0; i < 3; i++) gb('thumbs-up', 312 + i * 28, 116, 28 * pop(t, 2.2 + i * .2)); if (k === 3) { gb('pinching-hand', 338, 122, 46 * pop(t, 2.2)); }
  }
  S['3.5'] = [0, 1, 2, 3].map(k => t => piramid(k, t));
  // Badan kecil di kiri menunjukkan kedudukan organ; kanan ialah organ dibesarkan.
  function badan(k, t) {
    L.polos('#ffeef4', '#fff'); kotak(8, 8, 116, 244, 18, '#fff', '#f3c4d6', 2.5);
    bujur(66, 48, 27, 30, '#ffd9b8', '#d9a67c', 2.5); jalan('M54 76 h24 v14 h16 q14 2 14 18 v124 h-84 v-124 q0 -16 14 -18 h16z', '#ffe4cc', '#d9a67c', 2.5); bulat(56, 44, 2.6, INK); bulat(76, 44, 2.6, INK);
    const on = i => k === i ? camp('#ff7d8f', '#ffc145', .5 + .5 * sin(t * 6)) : '#f3aeb5';
    bujur(66, 58, 9, 5, on(0), '#b3505d', 2); garis([66, 66, 66, 124], on(1), 7); jalan('M66 122 C88 116 96 140 82 152 C72 160 58 156 58 148 C66 146 62 136 62 128z', on(2), '#b3505d', 2);
    jalan('M38 210 V172 H94 V206 H70 V218', null, on(4), 9); jalan('M58 156 C44 168 88 172 82 182 C76 188 48 180 50 190 C54 200 82 190 80 200', null, on(3), 6); bulat(69, 226, 5, on(5), '#b3505d', 2);
  }
  S['3.6'] = [
    t => { badan(0, t); const g = abs(sin(t * 3.4)); grp(262, 0, {}, () => { const q = pr(t, .3, 4.6); bujur(0, 134, 124, 108, '#c9545f', '#a63b47', 3); bujur(sin(t * 3.4) * 14, 196, 72, 26 + g * 6, '#ff8a96', '#e06a78', 2.5); for (let i = 0; i < 18; i++) bulat((rawak(i) - .5) * 130 + sin(t * 3 + i) * 5, 138 + (rawak(i + 8) - .5) * 40 + g * 6, lerp(10, 4, q) * (.7 + rawak(i + 3) * .6), ['#f2c14e', '#8fc35a', '#e39a3b'][i % 3]); for (let i = 0; i < 6; i++) { const z = (t * .7 + i / 6) % 1; titis(-80 + i * 32, 84 + z * 80, 5, '#bfe3f7'); } for (let i = 0; i < 5; i++) { gigi('geraham', -76 + i * 38, 50 + g * 14, 23, 34, 1); gigi('geraham', -76 + i * 38, 226 - g * 14, 23, 30, -1); } }); lab(352, 34, '唾液|tuò yè|air liur', { s: pop(t, 1.4) }); },
    t => { badan(1, t); grp(250, 0, {}, () => { const p = (t * .36) % 1, y = lerp(-10, 236, p); const kiri = [], kanan = []; for (let i = 0; i <= 26; i++) { const Y = i * 10, d = Y - y, w = 26 + 20 * Math.exp(-d * d / 700) - 9 * Math.exp(-((d + 44) ** 2) / 500); kiri.push(-w, Y); kanan.unshift(w, Y); } garis([...kiri, ...kanan], '#d46a78', 7, { f: '#ffb9c0' }); bujur(0, y, 25, 22, '#e39a3b', '#b8741f', 2.5); [[-8, -5], [7, 4], [-3, 9]].forEach(([a, b]) => bulat(a, y + b, 4, '#8fc35a')); panah(-74, y - 44, -44, y - 40, '#e8596b', 6); panah(74, y - 44, 44, y - 40, '#e8596b', 6); }); gb('playground-slide', 352, 206, 62 * pop(t, 1)); panah(352, 60, 352, 130, OREN, 9, pr(t, .4, 1.2)); },
    t => { badan(2, t); const q = pr(t, .4, 4.6), w = sin(t * 3) * .05; grp(262, 134, { r: w, sx: 1 + sin(t * 3) * .05, sy: 1 - sin(t * 3) * .05 }, () => { const d = 'M-46 -124 L-46 -70 C-48 -30 -96 -10 -92 40 C-88 92 -20 108 40 92 C104 74 116 0 92 -44 C74 -78 24 -92 -4 -66 L-8 -124z'; jalan(d, '#ffc2c8', '#d46a78', 6); A.c.save(); A.c.beginPath(); A.c.rect(-120, -4, 240, 120); A.c.clip(); grp(0, 0, { s: .92 }, () => jalan(d, camp('#dfe67a', '#d9a24f', q))); A.c.restore(); for (let i = 0; i < 16; i++) { const a = i * .8 + t * 1.4; bulat(cos(a) * (20 + rawak(i) * 50), 40 + sin(a) * 26, lerp(10, 2, q), ['#f2c14e', '#8fc35a', '#e39a3b'][i % 3]); } }); buih(262, 210, 120, 60, t, 7, 'rgba(255,255,220,.7)', '#c7b04a'); lab(356, 34, '胃液|wèi yè|jus gaster', { s: pop(t, 1), st: '#c7b04a' }); },
    t => { badan(3, t); kotak(136, 60, 256, 96, 30, '#ffd0c4', '#d46a78', 5); for (let i = 0; i < 9; i++) grp(152 + i * 28, 154, { r: sin(t * 2.4 + i) * .16 }, () => jalan('M-9 2 C-9 -26 -6 -34 0 -34 C6 -34 9 -26 9 2z', '#f7939c', '#d46a78', 2)); kotak(136, 184, 256, 34, 12, '#e02f3c', '#a61f2b', 3); for (let i = 0; i < 5; i++) bujur(((i * 56 + t * 50) % 250) + 142, 201, 10, 7, '#ff7d85'); for (let i = 0; i < 12; i++) { const f = (t * .32 + rawak(i)) % 1, x = 150 + ((i * 41) % 230), y = f < .45 ? 86 + sin(i + t * 2) * 14 : lerp(92, 200, pr(f, .45, .9)); gb(['yellow-circle', 'green-circle', 'orange-circle'][i % 3], x, y, 15); } lab(330, 34, '营养素|yíng yǎng sù|nutrien', { s: pop(t, .6) }); lab(200, 238, '血|xuè|darah', { s: .8 * pop(t, 1.6) }); panah(376, 128, 376, 176, HIJAU, 7, pr(t, 1.4, 2)); },
    t => { badan(4, t); const d = 'M172 222 V72 H346 V214 H300'; jalan(d, null, '#d46a78', 58); jalan(d, null, '#ffc9bd', 46); for (let i = 0; i < 6; i++) { const p = (t * .13 + i / 6) % 1, e = titikP(d, p); bulat(e[0], e[1], lerp(17, 11, p), camp('#c99a55', '#7d4e2b', p)); } for (let i = 0; i < 9; i++) { const f = (t * .55 + i / 9) % 1, p = i / 9, e = titikP(d, p), dx = p < .33 ? -1 : p < .7 ? 0 : 1, dy = p >= .33 && p < .7 ? -1 : 0; titis(e[0] + dx * (12 + f * 36), e[1] + dy * (12 + f * 36), 8 * (1 - f * .6)); } lab(258, 148, '水分|shuǐ fèn|air', { s: pop(t, .8), st: '#2b8fd0' }); },
    t => { badan(5, t); jalan('M214 0 V84 C214 104 246 104 246 84 V0z', '#ffc9bd', '#d46a78', 5); const f = (t * .34) % 1; for (let i = 0; i < 2; i++) { const y = lerp(10, 206, pr(f, i * .2, .75 + i * .2)); if (y < 198) bujur(230, y, 13, 16, '#8a5a34', '#6b4323', 2); } gb('toilet', 236, 194, 118); lab(326, 60, '残渣|cán zhā|sisa', { s: pop(t, .6), st: '#8a5a34' }); garis([290, 64, 250, 56], '#8a5a34', 3); gb('soap', 344, 198, 46 * pop(t, 2.4)); if (t > 2.6) buih(344, 190, 50, 60, t, 6); }
  ];

  // ================= BAB 4: 动物 =================
  function rumput(x, y, n, p, h = 34) { for (let i = 0; i < n; i++) { const X = x + i * 8, z = h * (.7 + rawak(i + x) * .5) * p; garis([X - 3, y, X + sin(i * 2) * 5, y - z, X + 3, y], '#3f9a3f', 1, { f: i % 2 ? '#5fbb4e' : '#4aa742' }); } }
  function kunyah(n, x, y, s, t, o = {}) { gb(n, x, y + abs(sin(t * 7)) * 3, s, { ...o, sy: 1 - abs(sin(t * 7)) * .05 }); }
  S['4.0'] = [
    t => { L.luar(186); const p = 1 - .75 * pr(t, 1.2, 5); [['elephant', 62, 88], ['cow', 160, 76], ['rabbit', 250, 58], ['giraffe', 338, 104]].forEach(([n, x, s], i) => { const k = pop(t, i * .3); kunyah(n, x, 196 - s / 2, s * k, t > 1.2 ? t + i : 0); rumput(x - 40, 226, 9, p); }); gb('deciduous-tree', 384, 90, 76, { a: 0 }); lab(200, 34, '草食动物|cǎo shí dòng wù|herbivor', { st: HIJAU }); const m = 0; if (t > 2) for (let i = 0; i < 4; i++) gb('leaf-fluttering-in-wind', 48 + i * 94, 208 - ((t * 24 + i * 20) % 40), 18, { a: .8 }); },
    t => { L.luar(186, '#d9c98a'); [['tiger', 72], ['lion', 196], ['crocodile', 322]].forEach(([n, x], i) => { const a = 1.2 + i * .9, m = pr(t, a, a + .6), gone = pr(t, a + .7, a + 1.8); gb(['cut-of-meat', 'meat-on-bone', 'poultry-leg'][i], x, lerp(-20, 214, m) - (m >= 1 ? gone * 24 : 0), 46 * (1 - gone)); kunyah(n, x, 140, 98 * pop(t, i * .25), m >= 1 && gone < 1 ? t * 1.3 : 0); gb('red-heart', x + 38, 82, 26 * pop(t, a + 1.8)); }); lab(200, 34, '肉食动物|ròu shí dòng wù|karnivor', { st: MERAH }); },
    t => { L.luar(186); [['rooster', 'ear-of-corn', 'worm'], ['monkey', 'banana', 'cricket'], ['bear', 'honey-pot', 'fish']].forEach(([n, a1, a2], i) => { const x = 72 + i * 126, a = .9 + i * .5, p = pr(t, a, a + .6), g1 = pr(t, a + .9, a + 1.6), q = pr(t, a + 1.7, a + 2.3), g2 = pr(t, a + 2.5, a + 3.1); kunyah(n, x, 142, 88 * pop(t, i * .2), (g1 > 0 && g1 < 1) || (g2 > 0 && g2 < 1) ? t * 1.3 : 0); gb(a1, x - 24, lerp(290, 216, p), 40 * (1 - g1)); gb(a2, x + 24, lerp(290, 216, q), 40 * (1 - g2)); tx('✓', x - 24, 222, 24 * g1 || 1, HIJAU, { a: g1 }); tx('✓', x + 24, 222, 24 * g2 || 1, HIJAU, { a: g2 }); }); lab(200, 34, '杂食动物|zá shí dòng wù|omnivor', { st: OREN }); }
  ];
  function panel(x, y, w, h, col, isi) { kotak(x, y, w, h, 18, '#fff', col, 3); klip(q => q.rect(x + 2, y + 2, w - 4, h - 4), isi); }
  // Rahang kecil berulang dalam panel
  function mini(j, x, y, s, t, w = 34, n = 2) { const g = abs(sin(t * 3)); grp(x, y, { s }, () => rahang(j, n, 0, w, j === 'geraham' ? .55 + .35 * g : .3 + .62 * g, -62, 62, 40)); }
  S['4.1'] = [
    t => { L.polos('#e8f4ff', '#fff'); gb('cow-face', 60, 132, 96); panel(118, 26, 130, 178, '#2b8fd0', () => { const u = (t * .95) % 1; rumputTegak(183, 115, t); mini('kacip', 183, 115, .95, t, 30, 3); }); panel(260, 26, 130, 178, HIJAU, () => { for (let i = 0; i < 14; i++) bulat(325 + (rawak(i) - .5) * 84 + sin(t * 3) * 6, 115 + (rawak(i + 9) - .5) * 14, 4, '#5fbb4e'); grp(sin(t * 3) * 5, 0, {}, () => mini('geraham', 325, 115, .9, t, 46, 2)); }); lab(183, 226, '切断|qiē duàn|potong', { s: pop(t, .5) }); lab(325, 226, '磨碎|mó suì|lumat', { s: pop(t, 1.4) }); },
    t => { L.polos('#fdeedd', '#fff'); gb('lion', 74, 130, 120); const f = t % 3, g = pr(f, .3, .8) * (1 - pr(f, 2.2, 2.7)); panel(150, 16, 238, 196, MERAH, () => { gb('meat-on-bone', 270, 118, 104, { r: g * sin(t * 14) * .08 }); const a = g * 24; gusi(270, -4 + a, 190, 40); gusi(270, 194 - a, 190, 40); [0, 1, 2].forEach(i => { gigi('kacip', 249 + i * 21, 34 + a, 19, 18, 1); gigi('kacip', 249 + i * 21, 196 - a, 19, 18, -1); }); gigi('taring', 210, 34 + a, 28, 58, 1); gigi('taring', 330, 34 + a, 28, 58, 1); gigi('taring', 222, 196 - a, 24, 48, -1); gigi('taring', 318, 196 - a, 24, 48, -1); }); lab(270, 228, '犬齿|quǎn chǐ|gigi taring', { s: pop(t, .8), st: MERAH }); },
    t => { L.polos('#fff3e0', '#fff'); gb('bear', 40, 34, 62); [['kacip', '切|qiē|potong', 'carrot', OREN], ['taring', '撕|sī|koyak', 'cut-of-meat', MERAH], ['geraham', '磨|mó|lumat', 'peanuts', HIJAU]].forEach(([j, l, m, col], i) => { const x = 72 + i * 128, k = pop(t, .2 + i * .9); if (!k) return; grp(x, 130, { s: k }, () => grp(-x, -130, {}, () => { panel(x - 58, 64, 116, 136, col, () => { gb(m, x, 132, 44); mini(j, x, 132, .78, t > .2 + i * .9 ? t : 0, j === 'geraham' ? 50 : 34, j === 'geraham' ? 2 : j === 'taring' ? 2 : 3); }); lab(x, 228, l, { st: col }); })); }); },
    t => { langit('#bfe6ff', '#fff'); gb('eagle', 86, 74, 96, { r: sin(t * 2) * .04, f: 1 }); gb('tooth', 52, 176, 50); larang(52, 176, 34, t, .7); const f = t % 2.6, g = pr(f, .2, .6), u = pr(f, .8, 1.4) * (1 - pr(f, 2.2, 2.6)); grp(270, 130, {}, () => { gb('cut-of-meat', 6, 76, 88); if (u > 0) garis([-4, 50 - u * 22, 16, 48 - u * 22, 20, 66, 2, 66], '#8f3a33', 2, { f: '#d9685c' }); grp(0, -30 + g * 14 - u * 26, { r: -.05 + u * .1 }, () => { jalan('M-96 -44 C-60 -86 30 -80 44 -30 C48 -6 20 14 -24 12 L-96 26z', '#fdfdfd', '#c8ccd2', 3); jalan('M34 -48 C78 -46 86 -8 52 40 C50 14 40 4 14 6 C24 -8 32 -28 34 -48z', '#ffb52e', '#c97f0c', 3); bulat(2, -34, 9, '#ffd34d', '#8a6a10', 2); bulat(3, -34, 4, INK); garis([-14, -50, 14, -44], '#a7adb6', 4); }); }); lab(362, 168, '喙|huì|paruh', { s: pop(t, .4), st: '#c97f0c' }); garis([352, 138, 334, 112], '#c97f0c', 3 * pop(t, .4) || .01); }
  ];
  function rumputTegak(x, y, t) { for (let i = 0; i < 5; i++) garis([x - 26 + i * 13, 150, x - 26 + i * 13 + sin(t * 2 + i) * 2, y - 14], i % 2 ? '#5fbb4e' : '#3f9a3f', 6); }
  S['4.2'] = [
    t => { const p = pr(t, 2.4, 3); L.luar(196); if (p) grp(0, 0, { a: p }, () => L.bilik(196)); if (t < 2.7) { const x = (t * 130) % 520; gb('mouse', lerp(180, 330, pr(t, .4, 2)), 208, 44, { f: 1 }); gb('cat', lerp(60, 250, pr(t, .4, 2)), 180, 90, { f: 1 }); lab(200, 40, '肉|ròu|daging'); } else { gb('woman', 72, 142, 92 * pop(t, 2.8)); gb('house-with-garden', 340, 56, 70, { a: .9 }); gb('bowl-with-spoon', lerp(100, 210, pr(t, 3.1, 3.9)), 216, 56); kunyah('cat', 292, 172, 92, t > 4 ? t : 0); gb('red-heart', 300, 104, 28 * pop(t, 4.6)); } },
    t => { langit('#cfe6f7', '#f7fcff'); A.c.fillStyle = '#7cc4ee'; A.c.fillRect(0, 210, W, 50); garis([0, 176, 250, 172, 290, 214, 0, 222], '#c6def0', 3, { f: '#fff' }); gb('mountain', 330, 160, 110, { a: .5 }); for (let i = 0; i < 12; i++) gb('snowflake', rawak(i) * 400, (rawak(i + 5) * 240 + t * 26) % 250, 15, { r: t }); gb('polar-bear', lerp(70, 180, pr(t, 2.4, 3.6)), 138, 116, { f: 1 }); if (t < 2.4) fikir(236, 60, 116, 74, t, .3, () => { gb('herb', 0, 0, 50); }); larang(236, 60, 32, t < 2.4 ? t : 0, 1.1); const j = pr(t, 2.6, 3.4), y = t < 2.6 ? 280 : 222 - sin(j * PI) * 90; gb('fish', lerp(340, 236, j), lerp(y, 160, pr(t, 3.3, 3.6)), 50 * (1 - pr(t, 4.4, 5))); gb('red-heart', 236, 70, 30 * pop(t, 5)); },
    t => { L.luar(192, '#d3c08a'); gb('sun', 350, 42, 54); gb('rabbit', 64, 60, 46, { a: .8 }); larang(64, 60, 28, t, .5); gb('deciduous-tree', 330, 134, 124); const m = pr(t, 1.4, 3), x = lerp(110, 246, m); gb('fox', x, 184 - (m > 0 && m < 1 ? abs(sin(t * 8)) * 5 : 0), 84, { f: 1 }); if (t < 1.6) { gb('thought-balloon', 160, 124, 50); tx('?', 160, 120, 24, MERAH); } const e = pr(t, 3.6, 4.6); gb('cherries', 304, 212, 40 * (1 - e)); gb('grapes', 346, 214, 40 * (1 - pr(t, 4.6, 5.4))); gb('flexed-biceps', 226, 116, 42 * pop(t, 4.8)); }
  ];

  // ================= BAB 5: 植物 =================
  // Setiap cara pembiakan dilukis dalam kotak setempat: (0,0) = permukaan tanah di tengah; p = 0–1.
  const seg = (p, a, b) => pr(p, a, b);
  const paku = (x, y, h, p) => { if (p <= 0) return; for (let k = -1; k <= 1; k++) { const n = 9, L2 = h * p; let q = []; for (let i = 0; i <= n; i++) { const u = i / n, X = x + k * u * u * L2 * .75 + (k ? 0 : sin(u * 2) * 3), Y = y - u * L2 * (k ? .82 : 1); q.push(X, Y); if (i > 1) [-1, 1].forEach(s => grp(X, Y, { r: s * .9 + k * u * .8 }, () => bujur(s * 7 * (1.15 - u), 0, 8 * (1.15 - u) * p, 2.8, '#57ad4d'))); } garis(q, '#3f8f3f', 2.4); } };
  const pisang = (x, y, s) => { if (s <= 0) return; grp(x, y, { s }, () => { kotak(-9, -78, 18, 80, 7, '#b9cf74', '#8ba44c', 2); [-1.25, -.7, 0, .7, 1.25].forEach((r, i) => grp(0, -76, { r }, () => jalan('M0 4 C-17 -16 -14 -48 0 -62 C14 -48 17 -16 0 4z', i % 2 ? '#64b856' : '#4fa648', '#3b8a3b', 2))); }); };
  const CARA = {
    biji(p, t, g = 'watermelon') { const s = seg(p, .05, .2); bujur(0, lerp(-90, 22, s), 8, 5.5, '#4a2f1b', '#2f1d0f', 1.5, .4); if (p > .3) akarnya(0, 25, seg(p, .3, .55), 5, 26); tunas(0, 18, seg(p, .38, .8), 100); gb(g, 32, -14, 46 * pop(p * 5, 4.1)); },
    spora(p, t) { paku(-46, 2, 92, 1); for (let i = 0; i < 12; i++) { const a = .12 + i * .03, q = clamp((p - a) / .3), X = -20 + rawak(i) * 26, Y = -58 + rawak(i + 9) * 24; if (q < 1) bulat(lerp(X, 30 + rawak(i + 4) * 46, q) + sin(q * 9 + i) * 4, lerp(Y, 0, q * q), 3, '#8a5a2b'); } paku(44, 2, 62, seg(p, .55, .95)); },
    batang(p, t, g = 'rose') { garis([-56, 0, -56, -78], '#4ea84a', 6); gb(g, -56, -88, 38); const m = seg(p, .25, .45), x = lerp(-56, 42, m), y = lerp(-34, 14, m) - sin(m * PI) * 46; grp(x, y, { r: sin(m * PI) * .5 }, () => { if (p > .2) { garis([0, 0, 0, -48], '#4ea84a', 6); akarnya(0, 0, seg(p, .5, .72), 5, 20); [[-14, 1], [-32, -1], [-44, 1]].forEach(([Y, s], i) => { const k = seg(p, .6 + i * .07, .75 + i * .07); if (k) grp(0, Y, { r: s * -.5, s: k }, () => bujur(s * 13, 0, 13, 6, '#6cc261', '#3f8f3f', 1.4)); }); gb(g, 0, -56, 36 * pop(p * 5, 4.3)); } }); if (p < .26) { grp(-56, 0, {}, () => { const b = 1; garis([0, 0], '#4ea84a', 1); }); gb('scissors', lerp(10, -36, seg(p, .02, .14)), -34, 46, { r: -1.57 + sin(p * 90) * .15 }); } },
    daun(p, t) { const s = seg(p, .02, .18); grp(0, lerp(-90, -6, s), { r: lerp(.6, 0, s) }, () => jalan('M-58 0 C-34 -26 34 -26 58 0 C34 14 -34 14 -58 0z', '#5db653', '#3b8a3b', 2.5)); garis([-54, -6, 54, -6], '#3b8a3b', 2); if (s >= 1) [-46, -22, 6, 30, 52].forEach((x, i) => { const q = seg(p, .3 + i * .08, .62 + i * .08); if (i % 1 === 0) { akarnya(x, 0, q, 3, 14); tunas(x, -8, q, 42 + (i % 2) * 8); } }); },
    sulur(p, t, g) { const s = seg(p, .15, .85); if (g === 'pineapple') { nanas(-34, 0, 1); garis([-28, 14, 4, 20, 34, 10], '#d8c08a', 6); nanas(38, 0, s * .7, 1); } else { pisang(-34, 2, .84); akarnya(-34, 4, 1, 5, 26); const q = seg(p, .05, .3); garis([-30, 14, lerp(-30, 4, q), 14 + 9 * q, lerp(-30, 40, q), lerp(14, 6, q)], '#cdb47c', 7); pisang(42, 2, s * .52); if (g) gb(g, -14, -46, 28); } },
    bawah(p, t, g = 'potato') { const n = [[0, 34], [-34, 46], [32, 48]]; garis([0, 0, 0, 30], '#d9c79a', 4); n.forEach(([x, y], i) => { if (i) garis([0, 26, x, y], '#d9c79a', 2.5 * seg(p, .6, .7) || .01); gb(g, x, y, (i ? 32 : 42) * (i ? pop(p * 5, 3.1 + i * .4) : pop(p * 5, 0))); }); akarnya(0, 48, seg(p, .15, .4), 5, 18); tunas(0, 18, seg(p, .2, .65), 92); }
  };
  const nanas = (x, y, s, muda) => { if (s <= 0) return; grp(x, y, { s }, () => { for (let i = -3; i <= 3; i++) grp(0, 0, { r: i * .33 }, () => jalan('M-5 2 C-7 -24 -2 -52 0 -60 C2 -52 7 -24 5 2z', i % 2 ? '#7cbf6a' : '#5aa653', '#3b8a3b', 1.6)); if (!muda) gb('pineapple', 0, -62, 52); }); };
  const cr = (f, g, l) => t => { L.tanah(160); const p = clamp(t / 5); grp(200, 160, { s: 1.35 }, () => CARA[f](p, t, g)); lab(332, 40, l, { st: OREN }); };
  S['5.0'] = [
    cr('biji', 'watermelon', '种子|zhǒng zi|biji benih'), cr('spora', null, '孢子|bāo zǐ|spora'), cr('batang', 'rose', '切茎|qiē jīng|keratan batang'),
    cr('daun', null, '叶子|yè zi|daun'), cr('sulur', 'banana', '吸芽|xī yá|anak pokok'), cr('bawah', 'potato', '地下茎|dì xià jīng|batang bawah tanah')
  ];
  const dua = (f, g, imgs, l, g2) => t => {
    L.tanah(170); garis([200, 74, 200, 260], 'rgba(255,255,255,.7)', 4, { d: [8, 8] });
    imgs.forEach((n, i) => gb(n, 200 + (i - (imgs.length - 1) / 2) * 46, 32, 42 * pop(t, i * .2)));
    klip(q => q.rect(0, 0, 198, H), () => grp(104, 170, { s: .98 }, () => CARA[f](clamp((t - .6) / 3), t, g))); klip(q => q.rect(202, 0, 198, H), () => grp(296, 170, { s: .98 }, () => CARA.biji(clamp((t - 2.4) / 3), t, g2)));
    lab(64, 34, l, { st: OREN, s: .95 }); lab(338, 34, '种子|zhǒng zi|biji benih', { s: .95 * pop(t, 2), st: HIJAU }); lab(200, 96, '或|huò|atau', { s: .8 * pop(t, 1.8) });
  };
  S['5.1'] = [dua('batang', 'hibiscus', ['rose', 'hibiscus'], '切茎|qiē jīng|keratan batang', 'hibiscus'), dua('bawah', 'onion', ['onion', 'garlic'], '地下茎|dì xià jīng|batang bawah tanah', 'onion'), dua('sulur', 'pineapple', ['pineapple', 'banana'], '吸芽|xī yá|anak pokok', 'pineapple'), dua('daun', null, ['potted-plant'], '叶子|yè zi|daun', 'blossom')];
  S['5.2'] = [
    t => { L.tanah(196); const n = t < .8 ? 1 : t < 1.9 ? 2 : t < 3.1 ? 4 : t < 4.2 ? 8 : 12; const X = [200, 260, 140, 320, 80, 230, 170, 290, 110, 350, 50, 20]; for (let i = 11; i >= 0; i--) { const a = [0, .8, 1.9, 1.9, 3.1, 3.1, 3.1, 3.1, 4.2, 4.2, 4.2, 4.2][i], b = i > 4; tunas(X[i], 192 + (b ? -4 : 12), i ? pr(t, a, a + .8) : 1, b ? 68 : 92); } gb('sunflower', 200, 104, 40); kotak(160, 14, 80, 36, 14, '#fff', HIJAU, 3); tx('× ' + n, 200, 33, 23, HIJAU); },
    t => { L.luar(200); gb('deciduous-tree', 200, 118, 176); gb('child', 56, 190, 72); gb('rabbit', 344, 200, 60); const a = pr(t, .5, 1.4), b = pr(t, .9, 1.8); gb('red-apple', lerp(170, 98, a), lerp(110, 180, a) - sin(a * PI) * 30, 34); gb('carrot', lerp(230, 306, b), lerp(170, 218, b), 34); if (t > 2) for (let i = 0; i < 8; i++) { const p = (t * .28 + i / 8) % 1, s = i % 2 ? 1 : -1; grp(200 + s * (50 + p * 110), 100 - sin(p * PI) * 50 + p * 50, { a: sin(p * PI) }, () => { bulat(0, 0, 14, 'rgba(210,240,255,.95)', '#5bb4ea', 2.5); tx('O₂', 0, 1, 12, '#1d6fa5'); }); } lab(200, 228, '氧气|yǎng qì|oksigen', { s: pop(t, 2.2) * .9, st: '#5bb4ea' }); },
    t => { L.polos('#e8f4ff', '#fff'); const kapas = (x, y, s) => grp(x, y, { s }, () => { garis([0, 60, 0, 16], '#6b8f4a', 5); grp(-12, 40, { r: -.5 }, () => bujur(-8, 0, 13, 6, '#6cc261', '#3f8f3f', 1.5)); [[-13, 4], [13, 4], [0, -10], [0, 10]].forEach(([a, b]) => bulat(a, b, 14, '#fff', '#c9d2dc', 2)); [[-13, 4], [13, 4], [0, -10], [0, 10]].forEach(([a, b]) => bulat(a, b, 12, '#fff')); }); kapas(76, 56, pop(t, .1)); panah(136, 70, 236, 70, '#2b8fd0', 9, pr(t, .7, 1.5)); gb('t-shirt', 314, 70, 100 * pop(t, 1.5)); gb('wood', 76, 188, 96 * pop(t, 2.2)); panah(136, 188, 236, 188, '#2b8fd0', 9, pr(t, 2.7, 3.5)); gb('chair', 314, 188, 100 * pop(t, 3.5)); },
    t => { L.luar(214); gb('deciduous-tree', 200, 128, 228); const a = pr(t, .3, 1.3); gb('bird', lerp(-30, 146, a), lerp(40, 78, a) - sin(a * PI) * 20 + sin(t * 9) * (1 - a) * 5, 44, { f: 1 }); gb('nest-with-eggs', 150, 112, 46 * pop(t, 1)); const b = pr(t, 1.6, 2.6); gb('monkey', lerp(420, 256, b), 128 - sin(b * PI) * 40, 54); const d = pr(t, 2.8, 3.8); gb('chipmunk', lerp(-30, 176, d), lerp(224, 190, d), 42, { f: 1 }); gb('owl', 206, 58, 44 * pop(t, 4)); gb('red-heart', 200, 22, 26 * pop(t, 4.6)); }
  ];
  S['5.3'] = [
    t => { L.makmal(208); tunas(62, 206, 1, 104); const a = pr(t, .5, 1.6), x = lerp(76, 196, a), y = lerp(120, 188, a) - sin(a * PI) * 50; const g = pr(t, 1.8, 2.8); if (a < 1) gb('leaf-fluttering-in-wind', x, y, 26); bujur(196, 198, 46, 12, '#dff3fa', KACA, 3); if (a >= 1) for (let i = 0; i < 7; i++) bulat(196 + cos(i * .9) * 24 * g, 194 + sin(i * .9) * 5 * g, 4 + g * 2, '#6cc261', '#3f8f3f', 1.4); [0, 1, 2, 3, 4, 5].forEach(i => { const k = pop(t, 2.8 + i * .3), X = 288 + (i % 3) * 40, Y = i < 3 ? 110 : 206; if (!k) return; grp(X, Y, { s: k }, () => { kotak(-15, -58, 30, 58, 6, 'rgba(225,244,250,.9)', KACA, 2.5); kotak(-13, -13, 26, 11, 4, '#e9d9a0'); tunas(0, -10, pr(t, 3 + i * .3, 4.4 + i * .3), 38); }); }); kotak(266, 110, 134, 7, 2, '#a87643'); panah(248, 160, 270, 146, HIJAU, 6, pr(t, 2.4, 2.9)); lab(196, 40, '幼苗|yòu miáo|anak benih', { s: pop(t, 3.6) }); },
    t => { L.luar(214); const k = pr(t, 3.9, 4.9), dx = lerp(0, 70, k), dy = lerp(0, 122, k), r = lerp(0, -1.2, k); kotak(0, 60, 34, 156, 6, '#9a6a43', '#74492a', 3); garis([30, 110, 176, 96], '#9a6a43', 17); // dahan
      grp(176 + dx, 96 + dy, { r }, () => { garis([0, 0, 118, -14], '#9a6a43', 17); [[60, -26], [92, 6], [112, -34], [128, -4]].forEach(([x, y], i) => bujur(x, y, 20, 10, i % 2 ? '#6cc261' : '#4fa648', '#3b8a3b', 2, i % 2 ? .5 : -.5)); const c1 = pr(t, .5, 1.2); if (c1) garis([-6, 1, lerp(-6, 26, c1), -2], '#ffe9c4', 18, {}); const b = pop(t, 1.6); if (b) { bujur(10, 0, 32 * b, 25 * b, '#7a4a2b', '#5a331a', 2.5); [-14, 10, 34].forEach(x => garis([x, -20, x, 20], '#e9e2d0', 2.5)); } const a = pr(t, 2.5, 3.5); if (a) for (let i = 0; i < 6; i++) garis([-14 + i * 9, 18, -18 + i * 10, 18 + 20 * a], '#f0dcae', 3); }); gb('scissors', lerp(150, 164, pr(t, 3.4, 3.8)), 60, 54 * (t > 3.2 && t < 4.4 ? 1 : 0), { r: PI / 2 }); if (t < 1.4) gb('kitchen-knife', 186 + sin(t * 8) * 10, 66, 48); if (t > 1.6 && t < 3.8) lab(200, 172, '泥土|ní tǔ|tanah', { s: pop(t, 1.8) }); if (t > 4.8) { gb('sparkles', 330, 110, 40 * pop(t, 5)); } },
    t => { L.tanah(196); const pk = (x, s) => { if (s <= 0) return; grp(x, 196, { s }, () => { gb('deciduous-tree', 0, -68, 150); [[-32, -92], [4, -112], [34, -86], [-4, -72]].forEach(([a, b]) => gb('mango', a, b, 26)); }); }; pk(96, 1); pk(300, lerp(.3, 1, pr(t, .5, 3))); lab(96, 230, '母树|mǔ shù|pokok induk'); lab(300, 230, '新植物|xīn zhí wù|tumbuhan baharu', { s: pop(t, .6) }); const e = pop(t, 3.2); if (e) grp(200, 116, { s: e }, () => { bulat(0, 0, 28, '#fff', HIJAU, 4); tx('=', 0, 0, 40, HIJAU); }); gb('thumbs-up', 200, 60, 40 * pop(t, 3.8)); }
  ];

  // ================= BAB 6: 测量 =================
  S['6.0'] = [
    t => { L.polos('#fff1dc', '#fffaf2'); const p = pr(t, .4, 1.6), q = pr(t, 1.8, 4.2); kotak(30, 120, 80, 60, 5, '#fff', '#c9a26d', 3); klip(k => k.rect(32, 122, 76 * p, 56), () => kotak(32, 122, 76, 56, 3, '#8fd3c4')); kotak(150, 32, 226, 176, 6, '#fff', '#c9a26d', 3); klip(k => k.rect(152, 34, 222 * q, 172), () => kotak(152, 34, 222, 172, 4, '#ffb98a')); if (p < 1) gb('paintbrush', 32 + 76 * p, 146, 52); else if (q < 1) gb('paintbrush', 152 + 222 * q, 118 + sin(t * 9) * 60, 62); lab(70, 222, '小|xiǎo|kecil', { s: pop(t, 1.4) }); lab(262, 120, '大|dà|besar', { s: pop(t, 4) * 1.2 }); },
    t => { L.polos('#fff1dc', '#fffaf2'); [['cm²', '平方厘米|píng fāng lí mǐ|sentimeter persegi', 26, '#ff8a3d'], ['m²', '平方米|píng fāng mǐ|meter persegi', 66, '#2bb3a3'], ['km²', '平方公里|píng fāng gōng lǐ|kilometer persegi', 106, '#8e6cd8']].forEach(([u, l, s, col], i) => { const k = pop(t, .2 + i * 1.2), x = 68 + i * 132; if (!k) return; grp(x, 118, { s: k }, () => { if (i === 2) { kotak(-53, -53, 106, 106, 4, '#bfe3a8', col, 4); garis([-53, 10, -10, -4, 53, 22], '#e9d9a0', 8); garis([-20, -53, 6, 0, -8, 53], '#8fd0f5', 7); gb('houses', -26, 26, 34); gb('deciduous-tree', 30, -24, 30); } else kotak(-s / 2, -s / 2, s, s, 4, camp(col, '#ffffff', .55), col, 4); if (i === 1) { gb('child', 0, 2, 50); } tx(u, 0, -76, 26, col); }); lab(x, 212, l, { s: k * .92 }); }); if (t < 1.4) gb('pinching-hand', 90, 146, 40); },
    t => { L.polos('#fff1dc', '#fffaf2'); const n = clamp(floor((t - .5) / .32), 0, 12), z = 42; gb('straight-ruler', 48, 200, 52); kotak(96, 60, z * 4, z * 3, 3, '#cfe6fa', '#2b8fd0', 4); for (let i = 0; i < n; i++) { const x = 96 + (i % 4) * z, y = 60 + floor(i / 4) * z, f = i === n - 1 ? pr((t - .5) % .32, 0, .2) : 1; grp(x + z / 2, y + z / 2, { s: lerp(1.5, 1, n === 12 ? 1 : f), a: n === 12 ? 1 : f }, () => { kotak(-z / 2, -z / 2, z, z, 2, '#ffd9b0', OREN, 2.5); tx(i + 1, 0, 1, 18, '#a5541a'); }); } tx('1 cm', 117, 46, 14, '#a5541a'); garis([97, 53, 137, 53], '#a5541a', 2.5); lab(332, 84, '面积|miàn jī|luas'); kotak(284, 126, 96, 46, 14, '#fff', OREN, 3); tx(n + ' cm²', 332, 150, 22, '#c65f1c'); betul(332, 208, 40, t, 4.6); },
    t => { // daun pada kertas petak: petak dikira jika sekurang-kurangnya separuh ditutup
      L.polos('#fff1dc', '#fffaf2'); const z = 27, X0 = 22, Y0 = 26, NX = 9, NY = 7; const tepi = u => 2.55 * (1 - Math.pow(abs(u / 4.1), 1.8)), di = (x, y) => { const u = x - 4.5, v = y - 3.5 + sin(u * .8) * .35; return abs(u) < 4.1 && abs(v) < tepi(u); };
      if (!DN.n) { DN.n = []; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { let q = 0; for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) if (di(i + (a + .5) / 10, j + (b + .5) / 10)) q++; if (q) DN.n.push([i, j, q / 100]); } DN.k = DN.n.filter(q => q[2] >= .5).length; }
      kotak(X0, Y0, z * NX, z * NY, 2, '#fff', '#b9c6d2', 2); const m = floor(clamp((t - 1.4) / 3.2) * DN.n.length); let n = 0;
      const q = []; for (let u = -4.1; u <= 4.1; u += .2) q.push(X0 + (u + 4.5) * z, Y0 + (3.5 - sin(u * .8) * .35 - tepi(u)) * z); for (let u = 4.1; u >= -4.1; u -= .2) q.push(X0 + (u + 4.5) * z, Y0 + (3.5 - sin(u * .8) * .35 + tepi(u)) * z);
      grp(0, 0, { a: pr(t, .1, .8) }, () => garis(q, '#3b8a3b', 3, { f: '#8fd07c' }));
      DN.n.slice(0, m).forEach(([i, j, f]) => { const x = X0 + i * z, y = Y0 + j * z; if (f >= .5) { n++; kotak(x + 1, y + 1, z - 2, z - 2, 2, 'rgba(255,170,70,.55)'); tx(n, x + z / 2, y + z / 2 + 1, 12, '#8a4310'); } else tx('×', x + z / 2, y + z / 2, 17, MERAH); });
      for (let i = 1; i < NX; i++) garis([X0 + i * z, Y0, X0 + i * z, Y0 + z * NY], 'rgba(90,120,150,.4)', 1.2); for (let i = 1; i < NY; i++) garis([X0, Y0 + i * z, X0 + NX * z, Y0 + i * z], 'rgba(90,120,150,.4)', 1.2);
      kotak(290, 36, 30, 30, 3, '#fff', '#8fa6b8', 2); kotak(291, 37, 20, 28, 2, '#8fd07c'); betul(350, 51, 28, t, .8); kotak(290, 84, 30, 30, 3, '#fff', '#8fa6b8', 2); kotak(291, 85, 8, 28, 2, '#8fd07c'); salah(350, 99, 24, t, 1); kotak(278, 140, 108, 48, 14, '#fff', OREN, 3); tx(n + ' cm²', 332, 165, 23, '#c65f1c'); }
  ];
  const DN = {};
  // Kubus isometrik: (x,y) = bucu bawah hadapan
  function kubus(x, y, s, col, a = 1) { const w = s * .87, h = s * .5; grp(x, y, { a }, () => { garis([0, 0, -w, -h, -w, -h - s, 0, -s], 'rgba(60,40,20,.45)', 1.6, { f: camp(col, '#000000', .12) }); garis([0, 0, w, -h, w, -h - s, 0, -s], 'rgba(60,40,20,.45)', 1.6, { f: camp(col, '#000000', .28) }); garis([0, -s, -w, -h - s, 0, -2 * h - s, w, -h - s], 'rgba(60,40,20,.45)', 1.6, { f: camp(col, '#ffffff', .25) }); }); }
  S['6.1'] = [
    t => { L.polos('#e8f4ff', '#fff'); const b = (x, r, a, g) => { kotak(x - 74, 74, 148, 160, 6, null, '#2b8fd0', 4); const p = pr(t, a, a + .8), y = lerp(-60, 232 - r, p); if (p >= 1) { A.c.save(); A.c.globalAlpha = .3 + .15 * sin(t * 4); bulat(x, y, r + 7, null, OREN, 5); A.c.restore(); } gb(g, x, y, r * 2.08); }; b(104, 24, .4, 'softball'); b(296, 68, 1.6, 'basketball'); lab(104, 34, '体积小|tǐ jī xiǎo|isi padu kecil', { s: pop(t, 1.4) * .9 }); lab(296, 34, '体积大|tǐ jī dà|isi padu besar', { s: pop(t, 2.8) * .9 }); },
    t => { L.polos('#e8f4ff', '#fff'); const k = pop(t, .2), q = pop(t, 1.8); grp(96, 156, { s: k }, () => kubus(0, 0, 30, '#ffb15c')); tx('1 cm', 60, 150, 14, '#a5541a', { a: k }); tx('cm³', 96, 62, 28, OREN, { a: k }); lab(96, 216, '立方厘米|lì fāng lí mǐ|sentimeter padu', { s: k * .92 }); grp(284, 184, { s: q }, () => kubus(0, 0, 66, '#59c2b1')); gb('child', 370, 152, 48 * q); tx('m³', 284, 32, 26, '#1d8579', { a: q }); lab(284, 224, '立方米|lì fāng mǐ|meter padu', { s: q * .92 }); },
    t => { L.polos('#e8f4ff', '#fff'); const s = 40, w = s * .87, h = s * .5, X = 150, Y = 236, n = clamp(floor((t - .5) / .34), 0, 12); // 3 × 2 × 2
      const pt = (a, b, c2) => [X + (b - a) * -w, Y - (a + b) * h - c2 * s]; const P = (a, b, c2) => pt(a, b, c2); const G2 = (L2, st) => garis(L2.flat(), st, 2.5, { d: [6, 5] });
      const urut = []; for (let c2 = 0; c2 < 2; c2++) for (let b = 1; b >= 0; b--) for (let a = 2; a >= 0; a--) urut.push([a, b, c2]);
      G2([P(3, 0, 0), P(3, 2, 0), P(0, 2, 0)], '#9bb8cc'); G2([P(3, 2, 0), P(3, 2, 2)], '#9bb8cc');
      urut.slice(0, n).forEach(([a, b, c2], i) => { const [x, y] = pt(a, b, c2), f = i === n - 1 && n < 12 ? pr((t - .5) % .34, 0, .22) : 1; kubus(x, y - (1 - f) * 40, s, i < 6 ? '#ffb15c' : '#7cc9f0', f); });
      G2([P(0, 0, 0), P(3, 0, 0), P(3, 0, 2), P(0, 0, 2), P(0, 0, 0)], '#2b8fd0'); G2([P(0, 0, 0), P(0, 2, 0), P(0, 2, 2), P(0, 0, 2)], '#2b8fd0'); G2([P(3, 0, 2), P(3, 2, 2), P(0, 2, 2)], '#2b8fd0');
      kotak(288, 60, 100, 50, 14, '#fff', '#2b8fd0', 3); tx(n + ' cm³', 338, 86, 22, '#2b8fd0'); lab(338, 146, '体积|tǐ jī|isi padu', { s: pop(t, 4.7) }); betul(338, 204, 40, t, 5); }
  ];
  S['6.2'] = [
    t => { L.makmal(212); const p = pr(t, .4, 3); bikar(104, 212, 96, 130, p * .86, AIR, t); if (p > 0 && p < 1) curah(104, 0, 212 - 112 * p, 10, t); kotak(56, 22, 98, 34, 12, '#fff', '#2b8fd0', 3); tx(round(p * 1000) + ' mℓ', 105, 40, 19, '#2b8fd0'); const e = pop(t, 3.2); if (e) grp(204, 128, { s: e }, () => { bulat(0, 0, 24, '#fff', HIJAU, 4); tx('=', 0, 0, 34, HIJAU); }); const k = pop(t, 3.6); if (k) grp(304, 212, { s: k }, () => { jalan('M-40 0 V-90 C-40 -112 -16 -112 -16 -134 H16 C16 -112 40 -112 40 -90 V0z', '#dff1fb', KACA, 3.5); jalan('M-37 -2 V-88 C-37 -96 -30 -102 -24 -106 H24 C30 -102 37 -96 37 -88 V-2z', AIR); kotak(-20, -150, 40, 18, 5, '#2b8fd0'); kotak(-32, -70, 64, 40, 8, '#fff', '#2b8fd0', 2.5); tx('1 ℓ', 0, -49, 24, '#2b8fd0'); }); },
    t => { L.makmal(206); silinder(112, 206, 48, 150, .5, AIR, 20); bikar(288, 206, 104, 108, .5, AIR, 0); const k = pr(t, .8, 2); [0, 1, 2, 3].forEach(i => { if (i < k * 4) tx([100, 80, 60, 40][i], 74, 56 + i * 30, 14, '#4c6475'); }); if (t > 2.2) { garis([80, 131, 140, 131], MERAH, 3); tx('50 mℓ', 170, 131, 18, MERAH); } if (t > 3) tx('≈ ?', 288, 88, 24, '#9a7b22'); betul(112, 28, 34, t, 3.4); lab(216, 232, '量筒比较准确|liáng tǒng bǐ jiào zhǔn què|silinder lebih tepat', { s: pop(t, 3.4) * .88, st: HIJAU }); },
    t => { L.polos('#e6f4f8', '#fff'); const a = pr(t, 1.8, 3); const r = lerp(-.16, 0, a); grp(200, 206, { r }, () => { kotak(-140, 0, 280, 14, 5, '#d9a873', '#a87643', 3); silinder(0, -7, 44, 142, 0, AIR, 10); klip(k => { k.rect(-22, -149, 44, 142); }, () => grp(0, -74, { r: -r }, () => kotak(-60, 0, 120, 120, 0, AIR))); }); kotak(80, 226, 14, 40, 0, '#a87643'); kotak(306, 226, 14, 40, 0, '#a87643'); salah(330, 60, 52, t < 1.8 ? t : 0, .7); betul(330, 60, 56, t, 3.1); lab(66, 60, '平|píng|rata', { s: pop(t, 3) }); },
    t => { L.makmal(214); const p = pr(t, .8, 5); silinder(150, 214, 48, 140, p * .55, AIR, 10); grp(236, 44, { r: -.95 + sin(t * 2) * .03 }, () => { bikar(0, 34, 64, 74, 0); kotak(-30, 2 + p * 14, 60, 30 - p * 14, 4, AIR); }); if (t > .6 && t < 5.2) curah(152, 66, 214 - 140 * .55 * p, 4.5, t * .6); gb('snail', 324, 186, 62); lab(324, 130, '慢慢|màn màn|perlahan-lahan', { s: pop(t, 1), st: HIJAU }); },
    t => { L.makmal(230); const yy = 142; kotak(96, 30, 68, 200, 4, '#f2fafd', KACA, 4); jalan('M98 134 Q130 152 162 134 V228 H98z', AIR); jalan('M98 134 Q130 152 162 134', null, AIR2, 4); for (let i = 0; i < 9; i++) garis([98, 52 + i * 18, i % 2 ? 120 : 112, 52 + i * 18], KACA, 2.4); tx('30', 80, 143, 16, '#4c6475'); tx('40', 80, 106, 16, '#4c6475'); tx('20', 80, 179, 16, '#4c6475'); const e = t < 1.5 ? 58 : t < 3 ? lerp(58, 220, pr(t, 1.4, 1.9)) : lerp(220, yy, pr(t, 2.9, 3.5)), ok = t > 3.5; garis([134, yy, 300, e], ok ? HIJAU : MERAH, 3.5, { d: [9, 7] }); gb('eye', 324, e, 60); if (ok) betul(372, 104, 40, t, 3.5); else salah(372, e, 34, t < 1.5 ? t : t - 1.6, .5); lab(236, 92, '弯月面|wān yuè miàn|meniskus', { s: pop(t, 3.8), st: HIJAU }); if (ok) panah(204, 116, 152, 138, HIJAU, 4, pr(t, 4, 4.4)); }
  ];
  // Kaedah sesaran air: silinder 0–50 mℓ setinggi 175
  function sesaran(v, batu, t) { L.makmal(232); const h = 175, x = 150, y = 230; if (batu != null) grp(x, batu, {}, () => jalan('M-22 14 L-19 -8 L-4 -18 L14 -13 L23 4 L18 15z', '#8d8177', '#64594f', 2.5)); kotak(x - 32, y - h * v / 50, 64, h * v / 50, 3, 'rgba(120,195,240,.62)'); garis([x - 32, y - h * v / 50, x + 32, y - h * v / 50], AIR2, 3.5); garis([x - 40, y - h - 14, x - 32, y - h - 6, x - 32, y, x + 32, y, x + 32, y - h - 14], KACA, 4); for (let i = 1; i <= 10; i++) garis([x - 30, y - h * i / 10, x - (i % 2 ? 20 : 12), y - h * i / 10], KACA, 2); [10, 20, 30, 40, 50].forEach(n => tx(n, x - 48, y - h * n / 50, 15, '#4c6475')); kotak(x - 44, y, 88, 9, 4, KACA); }
  const yv = v => 230 - 175 * v / 50;
  S['6.3'] = [
    t => { const v = 20 * pr(t, .4, 3); sesaran(v, null, t); if (t > .3 && v < 19.9) curah(150, 0, yv(v), 9, t); if (t > 3) { panah(262, yv(20), 192, yv(20), '#2b8fd0', 6, pr(t, 3, 3.5)); const k = pop(t, 3.3); if (k) grp(312, yv(20), { s: k }, () => { kotak(-46, -21, 92, 42, 13, '#fff', '#2b8fd0', 3); tx('20 mℓ', 0, 1, 22, '#2b8fd0'); }); } },
    t => { const p = pr(t, .5, 2.2), b = lerp(-20, 213, p), q = clamp((b + 14 - yv(20)) / 34), v = 20 + 15 * q; sesaran(v, b, t); if (p < 1) garis([150, 0, 150, b - 16], '#8a6a44', 2.5); garis([184, yv(20), 236, yv(20)], '#2b8fd0', 3, { d: [6, 5] }); tx('20', 252, yv(20), 18, '#2b8fd0'); if (t > 2.3) { panah(210, yv(20), 210, yv(35) + 2, OREN, 8, pr(t, 2.3, 3)); const k = pop(t, 3); if (k) grp(312, yv(35), { s: k }, () => { kotak(-46, -21, 92, 42, 13, '#fff', OREN, 3); tx('35 mℓ', 0, 1, 22, '#c65f1c'); }); garis([184, yv(35), 262, yv(35)], OREN, 3, { d: [6, 5] }); } },
    t => { sesaran(35, 213, t); kotak(118, yv(35), 64, yv(20) - yv(35), 0, 'rgba(255,150,60,' + (.45 + .2 * sin(t * 4)) + ')'); garis([192, yv(35), 206, yv(35), 206, yv(20), 192, yv(20)], OREN, 4); const k = pop(t, .5); grp(302, 82, { s: k }, () => { kotak(-84, -26, 168, 52, 16, '#fff', '#2b8fd0', 3); tx('35 − 20 = ' + (t > 2 ? '15' : '?'), 0, 1, 25, INK); }); const j = pr(t, 2.6, 3.3); if (j) { gb('sparkles', 368, 152, 34 * pop(t, 3.3)); grp(290, 190, { s: pop(t, 2.8) }, () => { grp(-44, 0, { s: 1.1 }, () => jalan('M-22 14 L-19 -8 L-4 -18 L14 -13 L23 4 L18 15z', '#8d8177', '#64594f', 2.5)); tx('= 15 cm³', 34, 0, 23, '#c65f1c'); }); } }
  ];
  S['6.4'] = [
    t => { L.bilik(214); const c2 = (x, p, had, col) => { garis([x - 34, 120, x - 26, 208, x + 26, 208, x + 34, 120], KACA, 3.5, { f: 'rgba(255,255,255,.7)' }); const y = 206 - 82 * p, w = lerp(25, 33, p); garis([x - 25, 206, x + 25, 206, x + w, y, x - w, y], null, 0, { f: col }); garis([x - 34, had, x + 34, had], MERAH, 3, { d: [6, 4] }); }; const p = pr(t, .8, 2.4); const bt = (x, y, r) => grp(x, y, { r }, () => { kotak(-20, -28, 40, 62, 8, '#b5651d', '#7d430f', 3); kotak(-11, -44, 22, 17, 3, '#fff', '#c9d2dc', 2); kotak(-15, -10, 30, 26, 4, '#fff'); tx('+', 0, 3, 24, MERAH); }); c2(150, p * .55, 161, '#e86a8f'); if (p < 1) { bt(206, 62, -2.0); if (t > .6) curah(158, 80, 206 - 82 * .55 * p, 5, t, '#e86a8f'); } else bt(56, 176, 0); betul(150, 92, 40, t, 2.7); gb('smiling-face', 300, 146, 92 * pop(t, 3)); gb('shield', 354, 92, 44 * pop(t, 3.6)); lab(300, 224, '安全|ān quán|selamat', { s: pop(t, 3.4), st: HIJAU }); },
    t => { L.bilik(214); const a = t < 2.8, W2 = 190; kotak(180, 60, 206, 154, 4, '#fdfaf3', '#b98a5a', 5); const uk = pr(t, 3, 3.9); if (a) { const p = pr(t, .3, 1.2); sofa(lerp(-120, 78, p) + (t > 1.2 ? sin(t * 26) * 3 * (1 - pr(t, 1.6, 2)) : 0), 212, 1.75, '#e8743b'); salah(96, 56, 48, t, 1.5); gb('money-with-wings', 60 + t * 6, 104 - t * 8, 44 * pop(t, 1.9)); } else { panah(283, 96, 283 - 90 * uk, 96, '#2b8fd0', 5); panah(283, 96, 283 + 90 * uk, 96, '#2b8fd0', 5); tx('2 m', 283, 78, 19, '#2b8fd0', { a: uk }); gb('triangular-ruler', 84, 120, 70 * pop(t, 2.9)); sofa(lerp(-120, 283, pr(t, 3.8, 4.8)), 211, 1.12, '#2bb3a3'); betul(84, 52, 48, t, 4.9); gb('money-bag', 84, 190, 50 * pop(t, 5)); } }
  ];
  function sofa(x, y, s, col) { grp(x, y, { s }, () => { const d = camp(col, '#000000', .3); kotak(-56, -62, 112, 48, 12, col, d, 2); kotak(-66, -44, 24, 36, 9, col, d, 2); kotak(42, -44, 24, 36, 9, col, d, 2); kotak(-44, -30, 44, 20, 6, camp(col, '#ffffff', .25), d, 1.5); kotak(0, -30, 44, 20, 6, camp(col, '#ffffff', .25), d, 1.5); kotak(-54, -8, 8, 8, 1, '#7d5a36'); kotak(46, -8, 8, 8, 1, '#7d5a36'); }); }

  // ================= BAB 7: 密度 =================
  function tangki(x, y, w, h, t, col = '#bfe6fa') { jalanAir(x + 2, y, w - 4, h, col, t); garis([x, y - 34, x, y + h, x + w, y + h, x + w, y - 34], KACA, 5); }
  // Kedudukan y objek dijatuhkan pada masa a. Tenggelam ke yb, atau terapung di ya.
  function jatuh(t, a, ya, yb, tenggelam) { if (t < a) return null; const d = t - a; if (d < .5) return lerp(-30, ya, (d / .5) ** 2); if (tenggelam) return lerp(ya, yb, pr(d, .5, 1.9)); return ya + sin((d - .5) * 5) * 14 * Math.exp(-(d - .5) * 1.6) + sin(t * 2 + a) * 2; }
  const percik = (x, y, t, a) => { const d = t - a - .45; if (d > 0 && d < .6) for (let i = 0; i < 6; i++) titis(x + (i - 2.5) * 15 * d * 1.8, y - 60 * d + 120 * d * d, 5 * (1 - d)); };
  const syiling = (x, y, r) => { bujur(x, y, r, r * .92, '#ffd34d', '#b98a00', 3); bujur(x, y, r * .68, r * .62, null, '#d9a916', 2); tx('10', x, y + 1, r * .72, '#9a7208'); };
  const batu = (x, y, s) => grp(x, y, { s }, () => jalan('M-22 14 L-19 -8 L-4 -18 L14 -13 L23 4 L18 15z', '#8d8177', '#64594f', 2.5));
  const gabus = (x, y, s) => grp(x, y, { s }, () => { kotak(-17, -13, 34, 26, 5, '#d3a06a', '#9b6d3c', 2.5); bulat(-6, -3, 2, '#9b6d3c'); bulat(6, 4, 2, '#9b6d3c'); });
  S['7.0'] = [
    t => { L.makmal(236); tangki(40, 96, 320, 140, t); [[100, .3], [200, 1.3], [300, 2.3]].forEach(([x, a], i) => { const y = jatuh(t, a, 100, i === 1 ? 208 : 212, true); if (y == null) return; if (i === 0) syiling(x, y, 20); else if (i === 1) gb('nut-and-bolt', x, y, 48, { r: (y - 96) * .01 }); else batu(x, y + 2, 1.35); percik(x, 96, t, a); if (t > a + .6 && t < a + 1.9) buih(x, y - 14, 20, 40, t, 4); lab(x, 160, ['硬币|yìng bì|syiling', '螺丝钉|luó sī dīng|skru', '石头|shí tou|batu'][i], { s: pop(t, a + 1.9) * .9 }); }); panah(384, 120, 384, 210, MERAH, 7, pr(t, 4.2, 4.8)); lab(200, 34, '沉|chén|tenggelam', { s: pop(t, 4.4), st: MERAH }); },
    t => { L.makmal(236); tangki(40, 100, 320, 136, t); [[88, .3], [168, 1.1], [248, 1.9]].forEach(([x, a], i) => { const y = jatuh(t, a, 94, 0, false); if (y == null) return; if (i === 0) gabus(x, y, 1.2); else if (i === 1) gb('feather', x, y - 6, 46, { r: .9 }); else gb('ice', x, y + 5, 48); percik(x, 100, t, a); lab(x, 158, ['木塞|mù sāi|gabus', '羽毛|yǔ máo|bulu burung', '冰块|bīng kuài|ais'][i], { s: pop(t, a + 1) * .86 }); }); const m = pr(t, 3, 4); if (t > 2.7 && t < 4) curah(326, 40, 100, 6, t, '#f2c230'); if (m) bujur(326, 101, 30 * m, 7 * m, '#f2c230', '#c99a12', 2); lab(326, 158, '食油|shí yóu|minyak', { s: pop(t, 3.8) * .86 }); lab(200, 34, '浮|fú|terapung', { s: pop(t, 4.4), st: HIJAU }); panah(384, 200, 384, 116, HIJAU, 7, pr(t, 4.2, 4.8)); }
  ];
  S['7.1'] = [
    t => { L.makmal(240); tangki(40, 116, 320, 122, t); const y = jatuh(t, .5, 114, 0, false); if (y != null) grp(200, y, { r: sin(t * 1.6) * .02 }, () => { kotak(-84, -40, 168, 74, 8, '#c98a4b', '#8f5d2c', 4); [-18, 0, 18].forEach(k => jalan('M-74 ' + k + ' Q-30 ' + (k - 9) + ' 0 ' + k + ' T74 ' + k, null, '#a56c34', 2.5)); }); percik(140, 116, t, .5); percik(260, 116, t, .5); lab(70, 52, '重|zhòng|berat', { s: pop(t, .2) }); lab(330, 52, '浮|fú|terapung', { s: pop(t, 2.6), st: HIJAU }); },
    t => { L.makmal(240); tangki(40, 96, 320, 142, t); const y = jatuh(t, .8, 100, 222, true); if (y != null) syiling(200, y, 15); else gb('pinching-hand', 200, 40, 50); percik(200, 96, t, .8); gb('feather', 58, 30, 26); lab(100, 52, '轻|qīng|ringan', { s: pop(t, .2) }); lab(320, 52, '沉|chén|tenggelam', { s: pop(t, 2.8), st: MERAH }); if (t > 1.4 && t < 2.8) buih(200, y - 8, 16, 60, t, 4); },
    t => { L.makmal(240); tangki(40, 104, 320, 134, t); const pm = (x, y, w) => { kotak(x - w / 2, y - 12, w, 24, 4, '#ff9fb8', '#d0607f', 2.5); if (w > 30) kotak(x - w / 2, y - 12, w * .5, 24, 4, '#7aa7e8', '#4b76b5', 2.5); }; if (t < 1.6) { const s = pr(t, .8, 1.4) * 14; [-1.5, -.5, .5, 1.5].forEach(i => kotak(200 + i * (22 + s) - 11, 48, 22, 24, 3, i < 0 ? '#7aa7e8' : '#ff9fb8', i < 0 ? '#4b76b5' : '#d0607f', 2.5)); gb('scissors', 200 + sin(t * 9) * 30, 22, 44, { r: PI }); } else [110, 170, 230, 290].forEach((x, i) => { const y = jatuh(t, 1.6 + i * .5, 106, 224 - (i % 2) * 2, true); if (y != null) { kotak(x - 11, y - 12, 22, 24, 3, i < 2 ? '#7aa7e8' : '#ff9fb8', i < 2 ? '#4b76b5' : '#d0607f', 2.5); percik(x, 104, t, 1.6 + i * .5); } }); lab(200, 164, '还是沉|hái shi chén|tetap tenggelam', { s: pop(t, 5), st: MERAH }); }
  ];
  function tomatoGelas(t, y, gula, larut) { L.makmal(236); bikar(200, 234, 150, 176, .82, camp('#cdeefd', '#9fd3ee', larut), t); return y; }
  S['7.2'] = [
    t => { tomatoGelas(t, 0, 0, 0); const y = jatuh(t, .5, 92, 212, true); if (y != null) gb('tomato', 200, y, 44); percik(200, 92, t, .5); lab(336, 200, '沉|chén|tenggelam', { s: pop(t, 2.8), st: MERAH }); if (t > 2.4) panah(336, 106, 336, 160, MERAH, 7, pr(t, 2.4, 3)); },
    t => { const l = pr(t, 1.5, 5); tomatoGelas(t, 0, 0, l); gb('tomato', 200 + (t > 2.4 ? sin(t * 5) * 8 : 0), 212, 44); if (t < 2.6) { gb('salt', 246, 34, 60, { r: -2.2 + sin(t * 14) * .12 }); for (let i = 0; i < 26; i++) { const p = (t * .9 + rawak(i)) % 1; kotak(196 + rawak(i + 7) * 40, 54 + p * 150, 4, 4, 1, '#fff', '#b9c6d2', 1); } } else { const x = 200 + sin(t * 5) * 38; garis([x + 26, 24, x, 196], '#aab7c2', 6); bujur(x, 200, 10, 6, '#c5d0d9', '#8fa0ad', 2, .2); for (let i = 0; i < 18; i++) { const a = i + t * 3; kotak(200 + cos(a) * 54, 150 + sin(a * 1.3) * 44, 3.5, 3.5, 1, 'rgba(255,255,255,' + (1 - l) + ')'); } } lab(340, 70, '盐|yán|garam', { s: pop(t, .3) }); lab(340, 160, '溶解|róng jiě|larut', { s: pop(t, 4) }); },
    t => { tomatoGelas(t, 0, 0, 1); const p = pr(t, .8, 3), y = lerp(212, 94, p) + (p >= 1 ? sin(t * 2.4) * 3 : 0); gb('tomato', 200, y, 44, { r: sin(t * 2) * .1 }); for (let i = 0; i < 46; i++) bulat(130 + rawak(i) * 140, 100 + rawak(i + 60) * 128, 1.8, 'rgba(255,255,255,.9)'); if (p < 1) panah(150, 200, 150, 130, HIJAU, 7, pr(t, .6, 1.3)); lab(338, 92, '浮|fú|terapung', { s: pop(t, 3), st: HIJAU }); gb('party-popper', 62, 100, 60 * pop(t, 3.3)); lab(338, 180, '密度变大|mì dù biàn dà|lebih tumpat', { s: pop(t, .4) * .92 }); },
    t => { const l = pr(t, .6, 2.6); tomatoGelas(t, 0, 0, l); const p = pr(t, 2.8, 4.6); gb('tomato', 200, lerp(212, 94, p) + (p >= 1 ? sin(t * 2.4) * 3 : 0), 44); [0, 1, 2, 3, 4].forEach(i => { const y = jatuh(t, .3 + i * .25, 96, 190, true), k = 1 - pr(t, 1.4 + i * .2, 2.8); if (y != null && k > 0) grp(150 + i * 25, y, { s: k }, () => kotak(-9, -9, 18, 18, 3, '#fff', '#b9c6d2', 2)); }); if (t > 1.6 && t < 3) { const x = 200 + sin(t * 6) * 38; garis([x + 26, 24, x, 190], '#aab7c2', 6); } lab(62, 70, '糖|táng|gula'); betul(336, 92, 46, t, 4.7); }
  ];
  S['7.3'] = [
    t => { langit('#bfe6ff', '#e8f7ff'); jalanAir(-6, 74, 412, 190, '#7cc4ee', t); const p = pr(t, .8, 3), n = 7, Y = i => 78 + sin(t * 2 + i) * 2; const yb = lerp(100, 224, p); const X = i => 60 + i * 47; for (let i = 0; i < n; i++) garis([X(i), Y(i), X(i) + sin(t + i) * 3, yb], '#fff', 2); for (let j = 1; j < 6; j++) { const q = []; for (let i = 0; i < n; i++) q.push(X(i), lerp(Y(i), yb, j / 6)); garis(q, '#fff', 2); } garis([X(0), Y(0), X(6), Y(6)], '#8a6a44', 3); garis([X(0), yb, X(6), yb], '#8a6a44', 3); for (let i = 0; i < n; i++) { bulat(X(i), Y(i), 11, '#ff8a3d', '#c65f1c', 2.5); bujur(X(i), yb + 5, 9, 8, '#6d7680', '#474f57', 2.5); } gb('motor-boat', 350, 50, 62); if (t > 3) { gb('fish', lerp(-30, 170, pr(t, 3, 4.4)), 150, 40, { f: 1 }); gb('tropical-fish', lerp(430, 250, pr(t, 3.3, 4.8)), 180, 40); } lab(74, 32, '浮球|fú qiú|pelampung', { s: pop(t, .3) * .92, st: OREN }); lab(230, 236, '坠子|zhuì zi|pemberat', { s: pop(t, 3) * .86 }); },
    t => { L.polos('#d9ecfa', '#eef7fd'); const x = 170, h = 176, y = 228, a = pr(t, .5, 1.6), b = pr(t, 1.9, 3.1), d = pr(t, 3.4, 4.6); const l1 = 46 * a, l2 = 62 * b, l3 = 52 * d; kotak(x - 48, y - l1, 96, l1, 2, '#3b2113'); kotak(x - 48, y - l1 - l2, 96, l2, 0, '#ffffff'); kotak(x - 48, y - l1 - l2 - l3, 96, l3, 0, '#c4783a'); [[.5, 1.6, '#3b2113'], [1.9, 3.1, '#ffffff'], [3.4, 4.6, '#c4783a']].forEach(([p, q, col], i) => { if (t > p && t < q) curah(x, 0, y - [l1, l1 + l2, l1 + l2 + l3][i], 8, t, col); }); garis([x - 54, y - h, x - 49, y, x + 49, y, x + 54, y - h], KACA, 4.5); lab(306, 204, '黑糖浆|hēi táng jiāng|sirap gula hitam', { s: pop(t, 1.6) * .92, st: '#3b2113' }); garis([222, 206, 250, 206], '#3b2113', 3 * pop(t, 1.6) || .01); lab(306, 148, '奶|nǎi|susu', { s: pop(t, 3.1) * .92 }); lab(306, 92, '茶|chá|teh', { s: pop(t, 4.6) * .92 }); if (t > 5) { panah(56, 110, 56, 206, MERAH, 8, pr(t, 5, 5.6)); } lab(56, 74, '密度大|mì dù dà|lebih tumpat', { s: pop(t, 5) * .8 }); },
    t => { langit('#bfe6ff', '#eefaff'); A.c.fillStyle = '#8fcf7a'; A.c.fillRect(0, 92, W, 40); [30, 100, 190, 280, 366].forEach((x, i) => gb('evergreen-tree', x, 78, 62 + (i % 2) * 12)); jalanAir(-6, 122, 412, 150, '#7cc4ee', t); for (let i = 0; i < 7; i++) garis([((i * 70 + t * 50) % 460) - 30, 150 + i * 14, ((i * 70 + t * 50) % 460), 150 + i * 14], 'rgba(255,255,255,.7)', 3); const x = (t * 46 + 130) % 560 - 90; for (let i = 0; i < 4; i++) { const X = x - (i % 2) * 24, Y = 146 + i * 24 + sin(t * 2.4 + i) * 2.5; kotak(X - 90, Y, 170, 20, 10, '#a56c34', '#74492a', 2.5); bujur(X + 74, Y + 10, 8, 10, '#e7c08d', '#74492a', 2.5); bujur(X + 74, Y + 10, 3.5, 5, null, '#b98a5a', 1.6); } lab(330, 34, '树桐|shù tóng|balak', { s: pop(t, .6) }); }
  ];

  // ================= BAB 8: 酸与碱 =================
  function botol(x, y, s, col, tanda, o = {}) { grp(x, y, { s, r: o.r || 0 }, () => { jalan('M-20 0 V-52 C-20 -66 -9 -66 -9 -80 H9 C9 -66 20 -66 20 -52 V0 Q20 4 16 4 H-16 Q-20 4 -20 0z', col, camp(col, '#000000', .3), 2.5); kotak(-11, -92, 22, 13, 3, o.tutup || '#5a6b78'); kotak(-16, -46, 32, 32, 4, '#fff'); if (tanda) { if (/^[a-z-]+$/.test(tanda)) gb(tanda, 0, -30, 26); else tx(tanda, 0, -29, o.z || 18, INK); } }); }
  const serbuk = (x, y, p, col = '#fff') => { if (p > 0) jalanTimbun(x, y, 30 * p, 16 * p, col); };
  function jalanTimbun(x, y, w, h, col) { garis([x - w, y, x - w * .5, y - h * .7, x, y - h, x + w * .5, y - h * .7, x + w, y], '#b9c6d2', 1.5, { f: col }); }
  // Satu ujian litmus: kertas turun ke cecair (x), berubah warna selepas mencecah
  function uji(x, t, a, asal, baru, cecair, o = {}) { const y = 214, h = o.h || 74, w = o.w || 84; bikar(x, y, w, h, .62, cecair, t); const p = pr(t, a, a + .8), naik = pr(t, a + 1.5, a + 2.3), Y = lerp(lerp(52, 60, 0), y - 14, p) - naik * (h + 26); litmus(x, Y + (p < 1 && p === 0 ? sin(t * 3) * 2 : 0), 74, asal, baru, baru === asal ? 0 : pr(t, a + .7, a + 1.7)); if (p > 0 && p < 1) 0; }
  const KM = '#ffe98a', SB = '#d5c6f5', NT = '#d8eefa';
  S['8.0'] = [
    t => { L.makmal(214); uji(150, t, 1, BIRU, MRH, KM); gb('lemon', 268, 180, 62); lab(268, 104, '酸性|suān xìng|berasid', { s: pop(t, .3), st: '#c9a21a' }); const k = pop(t, 3.4); if (k) grp(52, 110, { s: k }, () => { kotak(-34, -34, 24, 58, 4, BIRU, '#fff', 3); panah(-4, -4, 14, -4, INK, 4); kotak(20, -34, 24, 58, 4, MRH, '#fff', 3); }); },
    t => { L.makmal(214); uji(150, t, 1, MRH, BIRU, SB); gb('soap', 268, 180, 66); lab(268, 104, '碱性|jiǎn xìng|beralkali', { s: pop(t, .3), st: '#7a5bc9' }); const k = pop(t, 3.4); if (k) grp(52, 110, { s: k }, () => { kotak(-34, -34, 24, 58, 4, MRH, '#fff', 3); panah(-4, -4, 14, -4, INK, 4); kotak(20, -34, 24, 58, 4, BIRU, '#fff', 3); }); },
    t => { L.makmal(214); uji(112, t, .8, BIRU, BIRU, NT); uji(226, t, 1.4, MRH, MRH, NT); gb('droplet', 336, 178, 60); lab(338, 104, '中性|zhōng xìng|neutral', { s: pop(t, .3), st: '#2b8fd0' }); [112, 226].forEach((x, i) => { const k = pop(t, 3.5 + i * .3); if (k) lab(x, 30, '不变|bú biàn|tidak berubah', { s: k * .84, st: HIJAU }); }); },
    t => { L.makmal(214); const w = pr(t, 1.8, 3); bujur(80, 206, 48, 9, '#f2f6f9', KACA, 3); jalanTimbun(80, 206, 32, 18, '#fff'); const p = pr(t, .3, .9); litmus(80, lerp(100, 194, p), 74, MRH, MRH, 0); salah(130, 120, 40, t, 1.1); if (t > 1.6) { bikar(270, 214, 92, 80, .62 * w, SB, t); if (w < 1) curah(262, 0, 214 - 50 * w, 8, t); serbuk(270, 210, 1 - pr(t, 2.4, 3.3)); if (t > 2.4 && t < 3.8) { const x = 270 + sin(t * 8) * 22; garis([x + 18, 80, x, 200], '#aab7c2', 5); } if (t > 3.7) litmus(270, lerp(80, 200, pr(t, 3.7, 4.4)), 74, MRH, BIRU, pr(t, 4.4, 5)); } lab(80, 236, '干的粉|gān de fěn|serbuk kering', { s: .82 }); lab(270, 236, '加水|jiā shuǐ|tambah air', { s: .82 * pop(t, 1.8) }); betul(338, 120, 42, t, 5); }
  ];
  function parad(t, list, jarak = .55) { list.forEach(([n, l, z], i) => { const k = pop(t, .2 + i * jarak); if (!k) return; const kol = list.length > 6 && i > 3 ? 1 : list.length <= 6 && i > 2 ? 1 : 0, bar2 = list.length > 6 ? (kol ? list.length - 4 : 4) : (list.length <= 3 ? list.length : kol ? list.length - 3 : 3), j = kol ? i - (list.length > 6 ? 4 : 3) : i; const x = 200 + (j - (bar2 - 1) / 2) * (list.length > 6 ? 98 : 124), y = kol ? 180 : 58, akt = t < .2 + (i + 1) * jarak + .2; grp(x, y, { s: k * (akt ? 1.06 : 1) }, () => { if (typeof n === 'string') gb(n, 0, -14, z || 56); else grp(0, -14, {}, () => n(t)); }); lab(x, y + 42, l, { s: k * .82 }); }); }
  const sudu = (x, y) => { bujur(x, y, 24, 9, '#c5d0d9', '#8fa0ad', 2.5); garis([x + 22, y - 2, x + 74, y - 22], '#8fa0ad', 6); };
  S['8.1'] = [
    t => { L.polos('#fff8d6', '#fff'); const m = pr(t, .5, 1.6); gb('lemon', lerp(60, 134, m), 156, 76 * (1 - .4 * pr(t, 1.7, 2.1))); gb(t < 1.8 ? 'child' : 'confounded-face', 240 + (t > 1.8 && t < 3.6 ? sin(t * 38) * 3 : 0), 128, 128); if (t > 1.8) kilat(240, 128, 78, t, 12, '#e3bd1e'); lab(350, 210, '酸|suān|masam', { s: pop(t, 2.3) * 1.15, st: '#c9a21a' }); },
    t => { L.polos('#fff8d6', '#fff'); parad(t, [['lemon', '柠檬|níng méng|lemon'], [() => botol(0, 32, .66, '#e9d9b0', '醋', { z: 20 }), '醋|cù|cuka'], [() => { bulat(0, 0, 23, '#8fce4a', '#5b9a24', 3); bulat(-7, -8, 5, 'rgba(255,255,255,.5)'); garis([0, -22, 4, -28], '#5b7a34', 4); }, '酸柑|suān gān|limau'], ['pineapple', '凤梨|fèng lí|nanas'], [() => { garis([-20, -22, 20, -22, 15, 26, -15, 26], '#b9c6d2', 3, { f: '#fff' }); kotak(-23, -28, 46, 9, 3, '#7ab8e8'); gb('cherries', 0, 4, 26); }, '酸奶|suān nǎi|yogurt'], ['tomato', '番茄|fān qié|tomato'], [() => { kotak(-16, -28, 32, 56, 6, '#e0524f', '#a8322f', 2.5); kotak(-14, -32, 28, 6, 2, '#c9d2dc'); buih(0, 22, 16, 40, t, 5, 'rgba(255,255,255,.8)', '#fff'); }, '汽水|qì shuǐ|minuman gas']], .5); },
    t => { L.polos('#fff8d6', '#fff'); [['做调味料|zuò tiáo wèi liào|perasa', .2], ['腌食物|yān shí wù|jeruk makanan', 1.7], ['清洗墙面|qīng xǐ qiáng miàn|cuci dinding', 3.2]].forEach(([l, a], i) => { const x = 68 + i * 132, k = pop(t, a); if (!k) return; grp(x, 104, { s: k }, () => { kotak(-61, -88, 122, 172, 18, '#fff', '#e3bd1e', 3); if (i === 0) { gb('cooking', -6, 34, 84); botol(26, -22, .6, '#e9d9b0', '醋', { r: -1.9, z: 20 }); if ((t * 2 % 1) < .7) titis(-16, -4 + (t * 40 % 26), 5, '#c9a862'); } else if (i === 1) { kotak(-38, -44, 76, 104, 12, 'rgba(236,240,170,.7)', KACA, 3.5); kotak(-34, -58, 68, 15, 4, '#d9a873', '#a87643', 2); [['cucumber', -10, 34], ['carrot', 14, 8], ['cucumber', -8, -12], ['hot-pepper', 16, 38]].forEach(([n, X, Y], j) => gb(n, X, Y + sin(t * 2 + j) * 2, 38)); } else { for (let r = 0; r < 5; r++) for (let q = 0; q < 4; q++) kotak(-54 + q * 27, -72 + r * 27, 25, 25, 3, '#f1e4d0', '#d9c5a5', 1.2); const p = clamp((t - a - .5) / 2.4), sx = -40 + 80 * abs(((t * .9) % 2) - 1); for (let j = 0; j < 9; j++) bulat(-44 + rawak(j) * 88, -60 + rawak(j + 20) * 110, 7 * (1 - p), 'rgba(110,90,60,.6)'); gb('sponge', sx, -46 + 90 * p, 44); if (p >= 1) gb('sparkles', 28, -44, 36); } }); lab(x, 224, l, { s: k * .86 }); }); }
  ];
  S['8.2'] = [
    t => { L.polos('#ece6ff', '#fff'); gb(t < 1.2 ? 'smiling-face' : 'confounded-face', 116, 104, 104); grp(38, 150, { s: pop(t, .2) * 1.15 }, () => { kotak(-20, -26, 40, 52, 4, '#f4a63a', '#c77a12', 3); kotak(-14, -10, 28, 24, 3, '#fff'); jalanTimbun(0, 11, 11, 10, '#e8edf2'); }); lab(100, 206, '苦|kǔ|pahit', { s: pop(t, 1.6), st: '#7a5bc9' }); gb('open-hands', 292, 156, 116); const x = sin(t * 2.4) * 40; gb('soap', 292 + x, 92 - abs(cos(t * 2.4)) * 10, 60, { r: x * .012 }); buih(292, 130, 120, 90, t, 12); lab(292, 226, '滑|huá|licin', { s: pop(t, 2.6), st: '#7a5bc9' }); },
    t => { L.polos('#ece6ff', '#fff'); parad(t, [['soap', '肥皂|féi zào|sabun'], [() => { gb('toothbrush', 10, -4, 48); kotak(-34, 6, 56, 18, 5, '#fff', '#2b8fd0', 3); kotak(20, 9, 10, 12, 2, '#2b8fd0'); }, '牙膏|yá gāo|ubat gigi'], [() => { kotak(-20, -26, 40, 52, 4, '#f4a63a', '#c77a12', 3); kotak(-14, -10, 28, 24, 3, '#fff'); jalanTimbun(0, 11, 11, 10, '#e8edf2'); }, '小苏打|xiǎo sū dá|soda bikarbonat'], ['pill', '胃药|wèi yào|ubat gastrik'], ['lotion-bottle', '洗碗剂|xǐ wǎn jì|pencuci pinggan'], [() => { botol(0, 32, .68, '#5b8def', 'warning'); }, '漂白剂|piǎo bái jì|peluntur']], .6); },
    t => { L.polos('#ece6ff', '#fff'); [['清洁用品|qīng jié yòng pǐn|bahan pencuci', .2], ['胃药|wèi yào|ubat gastrik', 1.7], ['改良土壤|gǎi liáng tǔ rǎng|pulihkan tanah', 3.2]].forEach(([l, a], i) => { const x = 68 + i * 132, k = pop(t, a), p = pr(t, a + .6, a + 2.2); if (!k) return; grp(x, 104, { s: k }, () => { kotak(-61, -88, 122, 172, 18, '#fff', '#8e6cd8', 3); if (i === 0) { gb('fork-and-knife-with-plate', 0, 20, 92); gb('sponge', sin(t * 5) * 26, 14, 44); buih(0, 60, 90, 110, t, 12); gb('lotion-bottle', -34, -52, 46); } else if (i === 1) { grp(4, 24, { s: .5 }, () => jalan('M-46 -124 L-46 -70 C-48 -30 -96 -10 -92 40 C-88 92 -20 108 40 92 C104 74 116 0 92 -44 C74 -78 24 -92 -4 -66 L-8 -124z', camp('#ff6f6f', '#ffc2c8', p), '#d46a78', 7)); gb('pill', -10, lerp(-74, 24, pr(t, a + .4, a + 1.1)), 34 * (1 - pr(t, a + 1.1, a + 1.7))); gb(p < .5 ? 'confounded-face' : 'smiling-face', 34, -56, 42); } else { klip(q => q.rect(-59, -86, 118, 168), () => { A.c.fillStyle = camp('#b9705a', '#7a4a2b', p); A.c.fillRect(-60, 26, 120, 60); for (let j = 0; j < 14; j++) { const f = clamp((t - a - .4 - j * .05) * 1.4); bulat(-44 + rawak(j) * 88, lerp(-90, 28 + rawak(j + 5) * 14, f), 3, '#fff', '#c9d2dc', 1); } }); grp(0, 28, {}, () => { tunas(-24, 0, .35 + .65 * p, 62, p < .5 ? '#a9a04a' : '#4ea84a'); tunas(22, 0, .3 + .7 * p, 74, p < .5 ? '#a9a04a' : '#4ea84a'); }); } }); lab(x, 224, l, { s: k * .84 }); }); }
  ];
  const kiub = (x, y, z = 24) => kotak(x - z / 2, y - z / 2, z, z, 4, '#fff', '#b9c6d2', 2.5);
  const minyak = (x, y, s) => botol(x, y, s, '#f2c230', 'sunflower', { tutup: '#c98a12' });
  const airSuling = (x, y, s) => botol(x, y, s, '#cfeafb', 'droplet', { tutup: '#2b8fd0' });
  S['8.3'] = [
    t => { L.polos('#e2f6e8', '#fff'); [['甜|tián|manis', .3], ['咸|xián|masin', 1.6], ['没有味道|méi yǒu wèi dào|tiada rasa', 2.9]].forEach(([l, a], i) => { const x = 68 + i * 132, k = pop(t, a); if (!k) return; grp(x, 100, { s: k }, () => { gb(['smiling-face-with-smiling-eyes', 'face-savoring-food', 'smiling-face'][i], 0, 28, 84); if (i === 0) [[-16, -52], [12, -56], [-2, -34]].forEach(([X, Y]) => kiub(X, Y + sin(t * 3 + X) * 2)); else if (i === 1) gb('salt', 0, -50 + sin(t * 3) * 2, 58); else { kotak(-18, -80, 36, 52, 5, 'rgba(255,255,255,.8)', KACA, 3); kotak(-15, -64, 30, 33, 3, AIR); } }); lab(x, 216, l, { s: k, st: HIJAU }); }); },
    t => { L.polos('#e2f6e8', '#fff'); parad(t, [['salt', '盐|yán|garam'], [() => { kiub(-13, 10); kiub(13, 10); kiub(0, -15); }, '糖|táng|gula'], [() => minyak(0, 32, .68), '食油|shí yóu|minyak masak'], ['butter', '奶油|nǎi yóu|mentega'], [() => airSuling(0, 32, .68), '蒸馏水|zhēng liú shuǐ|air suling']], .8); },
    t => { L.polos('#e2f6e8', '#fff'); [['清洗眼睛|qīng xǐ yǎn jing|cuci mata', .2], ['清洗伤口|qīng xǐ shāng kǒu|cuci luka', 1.7], ['做实验|zuò shí yàn|eksperimen', 3.2]].forEach(([l, a], i) => { const x = 68 + i * 132, k = pop(t, a), p = pr(t, a + .6, a + 2); if (!k) return; grp(x, 104, { s: k }, () => { kotak(-61, -88, 122, 172, 18, '#fff', HIJAU, 3); if (i === 0) { gb('eye', 0, 36, 92); botol(30, -52, .5, '#cfeafb', 'droplet', { r: -2.1, tutup: '#2b8fd0' }); const f = (t * 1.1) % 1; titis(-4, lerp(-34, 14, f), 7 * (1 - f * .3)); if (p >= 1) gb('sparkles', 40, 2, 30); } else if (i === 1) { gb('leg', 0, 26, 100); bulat(2, 34, 11 * (1 - p * .5), '#e0524f'); if (p < 1) curah(2, -80, 28, 9, t); else gb('adhesive-bandage', 2, 34, 48 * pop(t, a + 2.1)); } else { bikar(-16, 62, 62, 84, .55, AIR, t); gb('test-tube', 34, 2, 52); buih(-16, 54, 40, 70, t, 6); airSuling(-26, -34, .46); } }); lab(x, 224, l, { s: k * .86 }); }); }
  ];
  const cawanMinum = (x, y, j, t) => { if (j) { gb('hot-beverage', x, y, 100); } else gb('cup-with-straw', x, y, 108); };
  const tipu = (j, rasa) => t => { L.polos('#f1ecff', '#fff'); cawanMinum(76, 128, j, t); if (!j) buih(76, 150, 50, 60, t, 6); const k = pop(t, .6); lab(76, 222, rasa, { s: k, st: '#8e6cd8' }); gb(j ? 'confounded-face' : 'face-savoring-food', 168, 74, 62 * pop(t, .9)); const X = 282; bikar(X, 220, 92, 82, .64, j ? '#6b4226' : '#c9713a', t); const p = pr(t, 1.6, 2.3), n = pr(t, 3, 3.8); litmus(X, lerp(92, 208, p) - n * 104, 78, BIRU, MRH, pr(t, 2.3, 3.1)); lab(360, 60, '酸性|suān xìng|berasid', { s: pop(t, 3.7), st: MRH }); };
  S['8.4'] = [
    tipu(0, '甜|tián|manis'), tipu(1, '苦|kǔ|pahit'),
    t => { L.polos('#f1ecff', '#fff'); kotak(16, 24, 176, 212, 22, '#fff', MERAH, 3); kotak(208, 24, 176, 212, 22, '#fff', HIJAU, 3); gb('tongue', 104, 100 + sin(t * 3) * 3, 92); larang(104, 104, 62, t, .7); lab(104, 202, '味道|wèi dào|rasa', { s: pop(t, .2) }); const k = pop(t, 1.6); if (k) { bikar(296, 172, 84, 62, .6, KM, t); litmus(296, lerp(70, 162, pr(t, 1.8, 2.5)) - pr(t, 3.4, 4) * 20, 80, BIRU, MRH, pr(t, 2.4, 3.3)); lab(296, 206, '石蕊试纸|shí ruǐ shì zhǐ|kertas litmus', { s: k * .92 }); betul(352, 58, 50, t, 3.8); } },
    t => { L.polos('#fff0ee', '#fff'); botol(92, 190, 1.35, '#5b8def', 'warning'); const m = pr(t, .4, 1.2); gb('raised-hand', lerp(230, 162, m), 138, 74, { r: -.4, a: 1 - pr(t, 3, 3.4) }); larang(106, 128, 84, t, 1.3); const k = pop(t, 3); if (k) { gb('child', 246, 184, 80 * k); gb('woman', 344, 162, 104 * k); grp(238, 84, { s: pop(t, 3.6) }, () => { kotak(-32, -28, 64, 54, 18, '#fff', '#2b8fd0', 3); tx('?', 0, 0, 36, '#2b8fd0'); }); gb('raised-hand', 306, 68, 44 * pop(t, 4.3)); lab(302, 236, '问大人|wèn dà rén|tanya orang dewasa', { s: pop(t, 3.8) * .84 }); } }
  ];
  S['8.5'] = [
    t => { L.makmal(222); const T = [['red-cabbage', '紫甘蓝菜|zǐ gān lán cài|kubis ungu', '#8a4fc7', '#ef4f7b', '#3f9f74'], [null, '蝶豆花|dié dòu huā|bunga telang', '#3f58d6', '#a84fd0', '#2f9b8f'], ['hibiscus', '木槿|mù jǐn|bunga raya', '#c04a86', '#ef3f5c', '#4f9a4a'], [null, '姜黄|jiāng huáng|kunyit', '#f2b31c', '#f2c81c', '#b0402a']]; const m = floor(t / 3.4) % 4, u = t % 3.4, [g, l, asal, asid, alk] = T[m];
      if (g) gb(g, 62, 74, 78 * pop(u, .02, .3)); else if (m === 1) grp(62, 76, { s: pop(u, .02, .3) }, () => { jalan('M0 26 C-44 14 -42 -36 0 -36 C42 -36 44 14 0 26z', '#4a5fe0', '#2c3aa3', 3); jalan('M0 20 C-15 8 -14 -14 0 -16 C14 -14 15 8 0 20z', '#fff3b0'); garis([0, 26, 0, 42], '#4ea84a', 5); }); else grp(62, 78, { s: pop(u, .02, .3), r: -.3 }, () => { bujur(0, 0, 38, 14, '#d98a2b', '#a5631a', 3); bujur(18, -14, 9, 15, '#d98a2b', '#a5631a', 3, .4); bujur(-14, 13, 8, 13, '#d98a2b', '#a5631a', 3, .3); bujur(37, 0, 5, 12, '#ffb52e', '#a5631a', 2); });
      lab(76, 164, l, { s: .94 }); [[214, asid, 'lemon', '酸性|suān xìng|asid'], [330, alk, 'soap', '碱性|jiǎn xìng|alkali']].forEach(([x, c2, n, s], i) => { const p = pr(u, 1 + i * .5, 2 + i * .5); bikar(x, 220, 82, 96, .62, camp(asal, c2, p), t); gb(n, x, lerp(20, 118, pr(u, .5 + i * .5, 1.1 + i * .5)), 40 * (1 - pr(u, 1.1 + i * .5, 1.5 + i * .5))); lab(x, 88 - 34, s, { s: .9, a: pr(u, 1.4 + i * .5, 1.9 + i * .5) }); }); panah(128, 74, 160, 74, asal, 6, pr(u, .2, .6)); }
  ];

  // ================= BAB 9: 太阳系 =================
  const NP = ['水星|shuǐ xīng|Utarid', '金星|jīn xīng|Zuhrah', '地球|dì qiú|Bumi', '火星|huǒ xīng|Marikh', '木星|mù xīng|Musytari', '土星|tǔ xīng|Zuhal', '天王星|tiān wáng xīng|Uranus', '海王星|hǎi wáng xīng|Neptun'];
  const KP = ['#a9a29a', '#f0c674', '#4a9be0', '#dd5b3a', '#d9a873', '#e8cd8c', '#9fe3e6', '#4567e0'];
  const JO = [34, 52, 70, 88, 124, 147, 169, 190], SK = [4.5, 6, 6.5, 5.5, 12, 10, 8.5, 8], TH = [.24, .62, 1, 1.88, 11.9, 29.5, 84, 165];
  function matahari(x, y, r, t) { const g = A.c.createRadialGradient(x, y, r * .5, x, y, r * 2.4); g.addColorStop(0, 'rgba(255,200,70,.75)'); g.addColorStop(1, 'rgba(255,150,40,0)'); A.c.fillStyle = g; A.c.fillRect(x - r * 2.5, y - r * 2.5, r * 5, r * 5); bulat(x, y, r, '#ffb01f'); bulat(x, y, r * .82, '#ffd04a'); for (let i = 0; i < 5; i++) bulat(x + cos(i * 2 + t * .4) * r * .45, y + sin(i * 2.6 + t * .4) * r * .45, r * .12, 'rgba(255,240,170,.8)'); }
  function planet(i, x, y, r, t = 0) {
    if (i === 5) { grp(x, y, { r: -.35 }, () => { A.c.save(); A.c.beginPath(); A.c.rect(-r * 3, -r * 3, r * 6, r * 3); A.c.clip(); bujur(0, 0, r * 1.95, r * .52, null, '#cdb27a', r * .3); A.c.restore(); }); }
    if (i === 6) grp(x, y, { r: .12 }, () => { A.c.save(); A.c.beginPath(); A.c.rect(-r * 3, -r * 3, r * 3, r * 6); A.c.clip(); bujur(0, 0, r * .42, r * 1.55, null, 'rgba(210,240,245,.75)', max(1, r * .07)); A.c.restore(); });
    if (i === 2 && r > 5) { gb('globe-showing-asia-australia', x, y, r * 2.1); return; }
    A.c.save(); A.c.beginPath(); A.c.arc(x, y, r, 0, 7); A.c.clip(); A.c.fillStyle = KP[i]; A.c.fillRect(x - r, y - r, r * 2, r * 2);
    if (r > 9) {
      if (i === 0) [[-.4, -.3, .22], [.35, .1, .28], [-.1, .5, .2], [.3, -.55, .15], [-.65, .25, .14]].forEach(([a, b, q]) => bulat(x + a * r, y + b * r, q * r, '#8b847c'));
      if (i === 1) for (let k = -3; k < 4; k++) bujur(x + sin(k + t * .5) * r * .3, y + k * r * .28, r * .8, r * .09, k % 2 ? 'rgba(255,240,200,.65)' : 'rgba(205,140,50,.45)');
      if (i === 3) { bujur(x - r * .2, y + r * .2, r * .5, r * .18, '#b8432a'); bujur(x + r * .35, y - r * .25, r * .4, r * .14, '#b8432a'); bujur(x, y - r * .95, r * .42, r * .16, '#fff'); }
      if (i === 4) { [[-.75, '#b98252'], [-.38, '#f3dcb8'], [-.08, '#b06f41'], [.25, '#f0d3a8'], [.6, '#b98252']].forEach(([b, k]) => { A.c.fillStyle = k; A.c.fillRect(x - r, y + b * r, r * 2, r * .2); }); bujur(x + cos(t * .5) * r * .5, y + r * .38, r * .22, r * .14, '#cf4a2e', '#fbe5c8', max(1, r * .04)); }
      if (i === 5) [[-.5, '#cfae66'], [-.1, '#f7e6b6'], [.3, '#cfae66']].forEach(([b, k]) => { A.c.fillStyle = k; A.c.fillRect(x - r, y + b * r, r * 2, r * .16); });
      if (i === 7) { bujur(x - r * .2, y - r * .1, r * .3, r * .13, '#2f49ad'); [[.3, .4], [-.4, -.5]].forEach(([a, b]) => bujur(x + a * r, y + b * r, r * .4, r * .05, 'rgba(255,255,255,.7)')); }
    }
    A.c.fillStyle = 'rgba(0,0,30,.2)'; A.c.beginPath(); A.c.rect(x - r * 2, y - r * 2, r * 4, r * 4); A.c.moveTo(x - r * .3 + r * 1.08, y - r * .22); A.c.arc(x - r * .3, y - r * .22, r * 1.08, 0, 2 * PI); A.c.fill('evenodd'); A.c.restore();
    if (i === 5) { grp(x, y, { r: -.35 }, () => { A.c.save(); A.c.beginPath(); A.c.rect(-r * 3, 0, r * 6, r * 3); A.c.clip(); bujur(0, 0, r * 1.95, r * .52, null, '#e3cb93', r * .3); A.c.restore(); }); }
    if (i === 6) grp(x, y, { r: .12 }, () => { A.c.save(); A.c.beginPath(); A.c.rect(0, -r * 3, r * 3, r * 6); A.c.clip(); bujur(0, 0, r * .42, r * 1.55, null, '#e2f6f8', max(1.2, r * .09)); A.c.restore(); });
  }
  // Kedudukan planet pada orbit; laju sebenar dimampatkan tetapi susunannya kekal (dekat = laju). Lawan arah jam.
  const pos = (i, t, q = 1) => { const a = i * 2.3 + .6 - t * q * 1.1 / Math.sqrt(TH[i]); return [200 + cos(a) * JO[i], 130 + sin(a) * JO[i] * .62]; };
  function sistem(t, o = {}) { L.angkasa(); JO.forEach((r, i) => bujur(200, 130, r, r * .62, null, o.hl === i ? '#ffd34d' : 'rgba(255,255,255,.28)', o.hl === i ? 3 : 1.3)); matahari(200, 130, 15, t); (o.n || [0, 1, 2, 3, 4, 5, 6, 7]).forEach(i => { const [x, y] = pos(i, t, o.q || 1); planet(i, x, y, SK[i] * (o.k ? o.k(i) : 1), t); }); }
  const rock2 = (x, y, r, i) => grp(x, y, { r: i * 1.7, s: r / 10 }, () => garis([-9, 3, -6, -7, 3, -9, 10, -2, 7, 7, -3, 9], '#6d6259', 1.5, { f: i % 2 ? '#a3968a' : '#8d8177' }));
  S['9.0'] = [
    t => { L.angkasa(); const r = 54 * pop(t, 0) * (1 + sin(t * 3) * .02); matahari(200, 122, r || 1, t); for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI + t * .1, p = (t * .5 + (i % 2) * .5) % 1; garis([200 + cos(a) * (62 + p * 50), 122 + sin(a) * (62 + p * 50), 200 + cos(a) * (78 + p * 50), 122 + sin(a) * (78 + p * 50)], i % 2 ? 'rgba(255,120,60,' + (1 - p) + ')' : 'rgba(255,230,120,' + (1 - p) + ')', 5); } gb('light-bulb', 60, 74, 50 * pop(t, 1.4)); lab(60, 138, '光|guāng|cahaya', { s: pop(t, 1.6) }); gb('fire', 340, 74, 50 * pop(t, 2.6)); lab(340, 138, '热|rè|haba', { s: pop(t, 2.8) }); lab(200, 226, '太阳|tài yáng|Matahari', { s: pop(t, .4), st: '#ffb01f' }); },
    t => { sistem(t + 2, { k: i => pop(t, .3 + i * .35) }); lab(62, 226, '八大行星|bā dà xíng xīng|lapan planet', { s: pop(t, 3.2) * .92 }); },
    t => { L.angkasa(); matahari(-10, 40, 44, t); garis([90, 260, 168, 200, 226, 136, 262, 60, 268, -10], 'rgba(255,255,255,.35)', 2, { d: [8, 8] }); const X = 216, Y = 138; bujur(X, Y, 100, 62, null, 'rgba(255,255,255,.6)', 2, 0); const a = -t * 1.15 + 1, mx = X + cos(a) * 100, my = Y + sin(a) * 62, dep = sin(a) > 0; const bln = () => { gb('full-moon', mx, my, 32 + sin(a) * 4); }; if (!dep) bln(); planet(2, X, Y, 42, t); if (dep) bln(); lab(X, 226, '地球|dì qiú|Bumi', { s: .95 }); lab(clamp(mx, 60, 350), my - 44 < 30 ? my + 46 : my - 44, '月球|yuè qiú|Bulan', { s: pop(t, .6) * .86, st: '#c9c9d6' }); },
    t => { sistem(t + 4, { k: i => i === 3 || i === 4 ? 1.35 : .8 }); const p = pr(t, .4, 2); for (let i = 0; i < 74 * p; i++) { const a = rawak(i) * 2 * PI - t * .22, R = 106 + (rawak(i + 80) - .5) * 15; rock2(200 + cos(a) * R, 130 + sin(a) * R * .62, 2.4 + rawak(i + 7) * 2.6, i); } const m = pos(3, t + 4), j = pos(4, t + 4); lab(m[0], m[1] - 32, NP[3], { s: .72 * pop(t, 1.6), a: .95 }); lab(j[0], j[1] + 40 > 230 ? j[1] - 40 : j[1] + 40, NP[4], { s: .72 * pop(t, 2) }); lab(62, 228, '小行星|xiǎo xíng xīng|asteroid', { s: pop(t, 2.4), st: '#a3968a' }); },
    t => { L.angkasa(); planet(2, 372, 236, 62, t); [[60, 60, 15], [150, 120, 26], [250, 50, 18], [100, 200, 20], [300, 130, 13], [210, 200, 12], [20, 140, 9], [330, 40, 10]].forEach(([x, y, r], i) => { const X = (x + t * (14 + i * 3)) % 460 - 30, Y = y + sin(t + i) * 5; garis([X - r * 1.4, Y, X - r * 1.4 - 24, Y - 3], 'rgba(255,255,255,.25)', 2); grp(X, Y, { r: t * (.4 + i * .1) }, () => { rock2(0, 0, r, i); bulat(r * .2, -r * .2, r * .2, 'rgba(0,0,0,.25)'); }); }); lab(110, 228, '流星体|liú xīng tǐ|meteoroid', { s: pop(t, .5), st: '#a3968a' }); },
    t => { L.angkasa(); const sx = 300, sy = 140; matahari(sx, sy, 28, t); bujur(200, 132, 170, 84, null, 'rgba(255,255,255,.25)', 1.6, .08); const a = -t * .75 + 3.4, x = 200 + cos(a) * 170 * .997 - sin(a) * 84 * .08, y = 132 + sin(a) * 84 + cos(a) * 170 * .08, d = Math.hypot(x - sx, y - sy), ux = (x - sx) / d, uy = (y - sy) / d, Lj = clamp(200 - d * .42, 84, 170); for (let i = 26; i > 0; i--) { const q = i / 26; bulat(x + ux * Lj * q + sin(i * 2 + t * 8) * q * 3, y + uy * Lj * q, 9 * (1 - q * .35) + q * 5, 'rgba(150,215,255,' + (.34 * (1 - q)) + ')'); } garis([x, y, x + ux * Lj * .9, y + uy * Lj * .9], 'rgba(230,248,255,.65)', 4); bulat(x, y, 10, '#eafaff', '#9fdcff', 3); lab(70, 34, '彗星|huì xīng|komet', { s: pop(t, .4), st: '#9fdcff' }); gb('broom', 362, 40, 58 * pop(t, 1.6), { r: .3 }); }
  ];
  function tumpu(i, t, isi) { L.angkasa(); garis([20, 236, 392, 236], 'rgba(255,255,255,.3)', 2); matahari(4, 236, 20, t); const X = k => 48 + k * 46; for (let k = 0; k < 8; k++) planet(k, X(k), 236, SK[k] * (k > 3 ? .95 : 1.1), t); bulat(X(i), 236, 20 + sin(t * 5) * 1.5, null, '#ffd34d', 3); garis([X(i), 214, X(i), 204], '#ffd34d', 3); isi(X(i)); lab(68, 40, NP[i], { s: pop(t, .1) * 1.08, st: '#ffd34d' }); }
  S['9.1'] = [
    t => tumpu(0, t, () => { matahari(60, 128, 52, t); planet(0, lerp(430, 214, pr(t, 0, .9)), 122, 44, t); panah(162, 122, 122, 124, '#ffd34d', 6, pr(t, 1.4, 2)); panah(122, 124, 162, 122, '#ffd34d', 6, pr(t, 1.4, 2)); lab(330, 112, '最近|zuì jìn|paling dekat', { s: pop(t, 1.8) }); }),
    t => tumpu(1, t, () => { const k = 1 + sin(t * 4) * .06; A.c.save(); const g = A.c.createRadialGradient(214, 112, 30, 214, 112, 92 * k); g.addColorStop(0, 'rgba(255,240,170,.95)'); g.addColorStop(1, 'rgba(255,240,170,0)'); A.c.fillStyle = g; A.c.fillRect(90, 0, 250, 212); A.c.restore(); planet(1, 214, 112, 52, t); kilat(214, 112, 66, t, 14, '#fff2a8'); lab(340, 60, '最亮|zuì liàng|paling terang', { s: pop(t, 1.4) }); }),
    t => tumpu(2, t, () => { planet(2, 206, 116, 64, t); ['deciduous-tree', 'child', 'elephant', 'fish', 'house', 'butterfly'].forEach((n, i) => { const a = i / 6 * 2 * PI - PI / 2 + t * .12, k = pop(t, .8 + i * .3); gb(n, 206 + cos(a) * 82, 112 + sin(a) * 80, 36 * k); }); lab(348, 60, '家|jiā|rumah', { s: pop(t, 2.8) }); gb('red-heart', 348, 124, 36 * pop(t, 3.2)); }),
    t => tumpu(3, t, () => { planet(3, 214, 116, 62, t); for (let i = 0; i < 12; i++) { const p = (t * .35 + rawak(i)) % 1; bujur(168 + p * 92, 92 + rawak(i + 6) * 52, 9 * sin(p * PI), 3, 'rgba(255,170,130,.6)'); } lab(344, 70, '红色|hóng sè|merah', { s: pop(t, 1.2), st: '#dd5b3a', c: '#b8331a' }); }),
    t => tumpu(4, t, () => { planet(4, 236, 108, lerp(20, 88, pr(t, .2, 1.8)), t); planet(2, 116, 160, 8, t); lab(116, 186, '地球|dì qiú|Bumi', { s: pop(t, 2) * .66 }); lab(358, 40, '最大|zuì dà|terbesar', { s: pop(t, 2.2), st: '#ffd34d' }); }),
    t => tumpu(5, t, () => { grp(220, 112, { r: sin(t * .8) * .06 }, () => planet(5, 0, 0, 48, t)); for (let i = 0; i < 26; i++) { const a = i * .7 - t * .8, x = cos(a) * 94, y = sin(a) * 25; if (y > 0) grp(220, 112, { r: -.35 }, () => bulat(x, y, 1.8, '#fff8dc')); } lab(350, 172, '光环|guāng huán|gelang', { s: pop(t, 1.2) }); }),
    t => tumpu(6, t, () => { const x = 200 + sin(t * .7) * 30; planet(6, x, 112, 52, t); grp(x, 112, { r: PI / 2 + .12 }, () => { garis([0, -74, 0, 74], '#ff8a3d', 3.5, { d: [7, 6] }); }); const a = t * 2.4; for (let k = 0; k < 3; k++) { const q = (a + k * 2.1) % (2 * PI); if (cos(q) > 0) bujur(x + 8 - k * 14 + 8, 112 + sin(q) * 40, 4, 8, 'rgba(255,255,255,.75)'); } gb('sleeping-face', 344, 56, 48 * pop(t, 1.6)); lab(344, 126, '躺着转|tǎng zhe zhuàn|putar baring', { s: pop(t, 1.8) * .95 }); }),
    t => tumpu(7, t, () => { const m = pr(t, .3, 2.4); matahari(42, 122, lerp(30, 11, m), t); planet(7, lerp(150, 306, m), 118, 48, t); garis([64, 122, lerp(96, 250, m), 120], '#ffd34d', 3, { d: [9, 8] }); lab(166, 172, '最远|zuì yuǎn|paling jauh', { s: pop(t, 2.4) }); gb('snowflake', 368, 66, 26 * pop(t, 2.8), { r: t * .5 }); gb('snowflake', 246, 60, 20 * pop(t, 3), { r: -t * .5 }); })
  ];
  function suhu(x, y, h, p) { const col = camp('#49a8e8', '#e8402f', p); kotak(x - 13, y, 26, h, 13, '#fff', '#9fb0bd', 3); bulat(x, y + h + 6, 20, col, '#9fb0bd', 3); const z = lerp(.12, .92, p) * (h - 14); kotak(x - 7, y + h - z, 14, z + 4, 6, col); }
  S['9.2'] = [
    t => { L.angkasa(); matahari(28, 120, 66, t); for (let i = 0; i < 5; i++) { const p = (t * .45 + i / 5) % 1; A.c.beginPath(); A.c.arc(28, 120, 74 + p * 150, -.55, .55); A.c.strokeStyle = 'rgba(255,150,60,' + .75 * (1 - p) + ')'; A.c.lineWidth = 6; A.c.stroke(); } const p = pr(t, .6, 3.4), x = lerp(290, 134, p); planet(0, x, 120, 26, t); if (p > .7) gb('fire', x, 80, 30); suhu(364, 40, 130, lerp(.25, .95, p)); panah(x + 60, 186, x + 8, 186, '#ff8a3d', 8, pr(t, .3, 1)); lab(150, 226, '越近越热|yuè jìn yuè rè|dekat, panas', { s: pop(t, 3), st: MERAH }); },
    t => { L.angkasa(); matahari(18, 120, 48, t); const p = pr(t, .6, 3.4), x = lerp(110, 286, p); planet(7, x, 120, 28, t); for (let i = 0; i < 6; i++) if (p > .5) gb('snowflake', x + cos(i + t * .5) * 48, 120 + sin(i + t * .5) * 48, 18 * (p - .5) * 2); suhu(364, 40, 130, lerp(.8, .06, p)); panah(x - 60, 186, x - 8, 186, '#49a8e8', 8, pr(t, .3, 1)); lab(170, 226, '越远越冷|yuè yuǎn yuè lěng|jauh, sejuk', { s: pop(t, 3), st: '#2b8fd0' }); },
    t => { L.angkasa(); matahari(6, 118, 44, t); const X = 206, Y = 120, k = pr(t, .4, 1.4); bulat(X, Y, 50 + 36 * k, 'rgba(246,190,96,.32)', 'rgba(255,215,140,.9)', 6 * k || .1); bulat(X, Y, 50 + 20 * k, 'rgba(246,190,96,.35)'); planet(1, X, Y, 44, t); for (let i = 0; i < 3; i++) { const p = clamp(((t * .55 + i / 3) % 1) * 1.6); panah(62, 82 + i * 36, lerp(62, 156, p), 92 + i * 28, '#ffd34d', 5); } if (t > 1.6) for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI + .4, f = (t * .6 + i / 6) % 1, q = f < .5 ? lerp(50, 80, f * 2) : lerp(80, 50, f * 2 - 1); bulat(X + cos(a + f * .5) * q, Y + sin(a + f * .5) * q, 6, '#ff5a36', '#ffd2a8', 2); } suhu(330, 46, 120, lerp(.3, 1, pr(t, 1.4, 4))); if (t > 3.6) gb('fire', 372, 70, 40 * pop(t, 3.6)); lab(206, 234, '大气层像棉被|dà qì céng xiàng mián bèi|atmosfera macam selimut', { s: pop(t, 1.6) * .84, st: '#f0c674' }); }
  ];
  S['9.3'] = [
    t => { sistem(t, { hl: floor(t / .62) % 8 }); betul(364, 34, 42, t, 3); lab(48, 226, '轨道|guǐ dào|orbit', { s: pop(t, .4) }); },
    t => { L.angkasa(); bujur(200, 130, 150, 94, null, 'rgba(255,255,255,.35)', 2); matahari(200, 130, 34, t); const a = -t * .8, x = 200 + cos(a) * 150, y = 130 + sin(a) * 94, d = Math.hypot(x - 200, y - 130), ux = (200 - x) / d, uy = (130 - y) / d; for (let i = 0; i < 4; i++) { const p = (t * .8 + i / 4) % 1; const q = lerp(26, d - 44, p); grp(x + ux * q, y + uy * q, { r: Math.atan2(uy, ux), a: sin(p * PI) }, () => garis([-6, -8, 4, 0, -6, 8], '#ffd34d', 4.5)); } planet(2, x, y, 20, t); gb('magnet', 200, 130, 40 * pop(t, .8)); lab(66, 34, '引力|yǐn lì|graviti', { s: pop(t, .8), st: '#ffd34d' }); },
    t => { L.angkasa(); const hr = t * 34; [[60, 0, 88], [122, 2, 365]].forEach(([r, i, T]) => { bujur(150, 134, r, r * .74, null, 'rgba(255,255,255,.4)', 2); const a = -hr / T * 2 * PI - .4, p = min(hr / T, 1); A.c.beginPath(); A.c.ellipse(150, 134, r, r * .74, 0, -.4, -.4 - p * 2 * PI, true); A.c.strokeStyle = i ? '#4a9be0' : '#ffd34d'; A.c.lineWidth = 4; A.c.stroke(); planet(i, 150 + cos(a) * r, 134 + sin(a) * r * .74, i ? 12 : 9, t); }); matahari(150, 134, 22, t); const n = min(88, floor(hr)); kotak(292, 20, 100, 62, 14, '#fff', '#ffd34d', 3); gb('spiral-calendar', 314, 51, 34); tx(n, 360, 46, 27, INK); tx('天 hari', 360, 69, 12, '#6b5344'); lab(338, 118, NP[0], { s: .9, st: '#ffd34d' }); betul(376, 22, 32, t, 2.7); lab(338, 200, NP[2], { s: .9, st: '#4a9be0', a: .9 }); },
    t => { L.angkasa(); const p = pr(t, .4, 4.6), a = -p * 2 * PI - PI / 2, r = 118; bujur(146, 134, r, r * .78, null, 'rgba(255,255,255,.35)', 2); A.c.beginPath(); A.c.ellipse(146, 134, r, r * .78, 0, -PI / 2, -PI / 2 - p * 2 * PI, true); A.c.strokeStyle = '#4a9be0'; A.c.lineWidth = 5; if (p > 0) A.c.stroke(); matahari(146, 134, 30, t); planet(2, 146 + cos(a) * r, 134 + sin(a) * r * .78, 19, t); kotak(284, 40, 106, 82, 16, '#fff', '#4a9be0', 3); gb('spiral-calendar', 337, 40, 40); tx(p >= 1 ? '365¼' : floor(p * 365), 337, 80, 28, INK); tx('天 hari', 337, 107, 14, '#6b5344'); lab(337, 174, '一年|yì nián|setahun', { s: pop(t, 4.7) * 1.1, st: '#ffd34d' }); },
    t => { L.angkasa(); const p = clamp((t - .3) / 5.6), th = p * 165, a = -p * 2 * PI - .5; [[42, 2], [128, 7]].forEach(([r]) => bujur(146, 134, r, r * .8, null, 'rgba(255,255,255,.35)', 2)); if (p > 0) { A.c.beginPath(); A.c.ellipse(146, 134, 128, 128 * .8, 0, -.5, -.5 - p * 2 * PI, true); A.c.strokeStyle = '#4567e0'; A.c.lineWidth = 5; A.c.stroke(); } matahari(146, 134, 20, t); const b = -t * 7; planet(2, 146 + cos(b) * 42, 134 + sin(b) * 42 * .8, 9, t); planet(7, 146 + cos(a) * 128, 134 + sin(a) * 128 * .8, 16, t); kotak(290, 34, 102, 76, 16, '#fff', '#4567e0', 3); gb('hourglass-not-done', 341, 34, 38); tx(floor(th), 341, 72, 30, INK); tx('年 tahun', 341, 97, 14, '#6b5344'); lab(341, 158, NP[7], { s: .92, st: '#4567e0' }); if (p >= 1) kilat(341, 72, 58, t, 12); }
  ];

  // ================= BAB 10: 机械 =================
  const TALI = '#a56c34', BESI = '#5c6b78';
  function takal(x, y, r, rot = 0) { bulat(x, y, r + 3, '#c98a12', '#8f5f08', 2); bulat(x, y, r - 1, '#ffc145', '#d99a12', 2.5); for (let i = 0; i < 4; i++) { const a = rot + i * PI / 2; bulat(x + cos(a) * r * .58, y + sin(a) * r * .58, r * .16, '#fff1c9', '#d99a12', 1.5); } bulat(x, y, r * .2, BESI); }
  function talian(p, w = 5) { garis(p, TALI, w); garis(p, 'rgba(255,240,205,.6)', w * .3, { d: [5, 6] }); }
  const lilit = (x, y, r, a, b, ccw, w = 5) => { A.c.beginPath(); A.c.arc(x, y, r, a, b, ccw); A.c.strokeStyle = TALI; A.c.lineWidth = w; A.c.lineCap = 'butt'; A.c.stroke(); };
  function beban(x, y, w = 50, h = 42, tx2) { kotak(x - w / 2, y, w, h, 5, '#d3a06a', '#8f5d2c', 3); garis([x - w / 2, y + h * .42, x + w / 2, y + h * .42], '#b98352', 2.5); if (tx2) tx(tx2, x, y + h * .7, 15, '#6d431c'); }
  const siling = (y = 14) => { kotak(0, 0, W, y, 0, '#74838f'); kotak(0, y - 3, W, 4, 0, '#56646f'); };
  // Takal tetap: u = panjang tali yang ditarik
  function tetap(x, y, r, u, o = {}) { kotak(x - 5, o.atas || 12, 10, y - (o.atas || 12), 3, BESI); const lb = (o.lb || 176) - u, ty = (o.tg || 122) + u; talian([x - r, y, x - r, lb]); talian([x + r, y, x + r, ty]); takal(x, y, r, u / r); lilit(x, y, r, PI, 0); if (!o.tb) beban(x - r, lb, 52, 44, o.t); if (o.tangan !== false) gb('raised-fist', x + r, ty + 6, 38); return [lb, ty]; }
  // Takal bergerak: takal dan beban naik separuh daripada tali yang ditarik ke atas
  function gerak(x, y, r, u, o = {}) { const Y = y - u / 2, ty = (o.tg || 96) - u; talian([x - r, 12, x - r, Y]); talian([x + r, Y, x + r, ty]); garis([x, Y, x, Y + r + 14], BESI, 5); takal(x, Y, r, -u / (2 * r)); lilit(x, Y, r, PI, 0, true); beban(x, Y + r + 12, 48, 38, o.t); gb('raised-fist', x + r, ty, 34); return Y; }
  function gabung(x, y, r, u, o = {}) { const Y = y - u / 2, x2 = x + 2 * r, yt = o.yt || 62, ty = (o.tg || 100) + u; kotak(x2 - 4, 12, 8, yt - 12, 3, BESI); talian([x - r, 12, x - r, Y]); talian([x + r, Y, x + r, yt]); talian([x2 + r, yt, x2 + r, ty]); garis([x, Y, x, Y + r + 14], BESI, 5); takal(x, Y, r, -u / (2 * r)); lilit(x, Y, r, PI, 0, true); takal(x2, yt, r, u / r); lilit(x2, yt, r, PI, 0); beban(x, Y + r + 12, 46, 36, o.t); gb('raised-fist', x2 + r, ty, 34); }
  S['10.0'] = [
    t => { L.polos('#fff1dc', '#fffaf2'); siling(); const u = (sin(t * 1.4 - 1.57) + 1) * 34; tetap(150, 74, 36, u, { lb: 186, tg: 110 }); lab(312, 70, '滑轮|huá lún|takal', { s: pop(t, .4) * 1.1, st: '#d99a12' }); panah(262, 74, 200, 74, '#d99a12', 6, pr(t, .8, 1.3)); lab(312, 160, '简单机械|jiǎn dān jī xiè|mesin ringkas', { s: pop(t, 1.8), st: OREN }); gb('gear', 312, 224, 44 * pop(t, 2.4), { r: t }); },
    t => { L.polos('#fff1dc', '#fffaf2'); const X = 176, Y = 122, R = 78; const p = pr(t, 2.6, 3.8); takal(X, Y, R, t * .5 * (t > 4 ? 1 : .15)); A.c.beginPath(); A.c.arc(X, Y, R + 1, 0, 7); A.c.strokeStyle = t > 1.2 && t < 2.7 ? camp('#8f5f08', '#ff5a36', .5 + .5 * sin(t * 9)) : '#8f5f08'; A.c.lineWidth = 7; A.c.stroke(); if (p > 0) { const dy = lerp(-120, 0, p); klip(q => q.rect(0, 0, W, H), () => grp(0, dy, {}, () => { lilit(X, Y, R + 1, PI, 0, false, 10); talian([X - R - 1, Y, X - R - 1, 380], 10); talian([X + R + 1, Y, X + R + 1, 380], 10); })); } lab(320, 206, '轮子|lún zi|roda', { s: pop(t, .3) }); garis([286, 200, 212, 156], '#6b5344', 3 * pop(t, .3) || .01); lab(330, 44, '槽|cáo|alur', { s: pop(t, 1.2), st: MERAH }); garis([304, 48, 228, 62], MERAH, 3 * pop(t, 1.2) || .01); lab(46, 190, '绳子|shéng zi|tali', { s: pop(t, 3.6), st: TALI }); },
    t => { L.luar(222); kotak(20, 92, 98, 130, 4, '#e4c49b', '#a87643', 3); kotak(14, 84, 110, 12, 3, '#a87643'); kotak(34, 116, 26, 28, 3, '#cfeafb', '#a87643', 2.5); kotak(76, 116, 26, 28, 3, '#cfeafb', '#a87643', 2.5); garis([60, 84, 60, 26, 190, 26], BESI, 8); const u = 90 * pr(t, .6, 3.4), x = 170, r = 20, y = 46; talian([x - r, y, x - r, 176 - u]); talian([x + r, y, 246, 150]); takal(x, y, r, u / r); lilit(x, y, r, PI, -.1); beban(x - r, 176 - u, 46, 40); gb('raised-fist', 250, 152 + sin(t * 6) * (t < 3.4 ? 5 : 0), 40); gb('construction-worker', 296, 180, 82); panah(108 - 4 + 100, 176, 204, 104, HIJAU, 8, pr(t, .8, 1.6)); gb('smiling-face-with-sunglasses', 354, 92, 48 * pop(t, 3.8)); lab(332, 38, '更容易|gèng róng yì|lebih mudah', { s: pop(t, 3.6), st: HIJAU }); }
  ];
  S['10.1'] = [
    t => { L.polos('#e2f6e8', '#fff'); siling(); const u = (sin(t * 1.6 - 1.57) + 1) * 36; tetap(180, 78, 36, u, { lb: 190, tg: 112 }); gb('pushpin', 180, 40, 46 * pop(t, .3)); if (t > .7) kilat(180, 78, 48, t, 12, HIJAU); lab(324, 84, '固定|gù dìng|tetap', { s: pop(t, .8) * 1.1, st: HIJAU }); gb('locked', 324, 158, 50 * pop(t, 1.2)); },
    t => { L.polos('#e2f6e8', '#fff'); siling(); const u = 70 * pr(t, .8, 4); tetap(180, 78, 36, u, { lb: 190, tg: 112 }); panah(252, 100, 252, 186, OREN, 11, pr(t, .5, 1.3)); lab(336, 140, '向下拉|xiàng xià lā|tarik ke bawah', { s: pop(t, .8), st: OREN }); },
    t => { L.polos('#e2f6e8', '#fff'); siling(); const u = 78 * pr(t, .5, 3.6); tetap(200, 78, 36, u, { lb: 194, tg: 108 }); panah(108, 206, 108, 120, HIJAU, 11, pr(t, .5, 1.3)); lab(66, 74, '上升|shàng shēng|naik', { s: pop(t, .8), st: HIJAU }); panah(282, 100, 282, 170, OREN, 7, pr(t, .5, 1.3)); gb('party-popper', 330, 90, 58 * pop(t, 3.8)); }
  ];
  const gol = t => (1 - cos(min(t, 60) * 1.25)) / 2; // naik turun berulang
  S['10.2'] = [
    t => { L.polos('#e8f4ff', '#fff'); siling(); tetap(150, 74, 34, 74 * gol(t), { lb: 190, tg: 104 }); gb('pushpin', 150, 38, 40); lab(310, 84, '定滑轮|dìng huá lún|takal tetap', { s: pop(t, .3) * 1.05, st: '#2b8fd0' }); lab(310, 168, '不移动|bù yí dòng|tidak bergerak', { s: pop(t, 1.6) }); },
    t => { L.polos('#e8f4ff', '#fff'); siling(); const u = 84 * gol(t), Y = gerak(130, 158, 28, u, { tg: 118 }); panah(74, 186, 74, 130, HIJAU, 8, pr(t, .4, 1)); lab(296, 72, '动滑轮|dòng huá lún|takal bergerak', { s: pop(t, .3) * 1.05, st: '#2b8fd0' }); lab(296, 148, '一起移动|yì qǐ yí dòng|bergerak bersama', { s: pop(t, 1.6) }); gb('flexed-biceps', 244, 218, 42 * pop(t, 3)); lab(322, 220, '省力|shěng lì|jimat tenaga', { s: pop(t, 3), st: HIJAU }); },
    t => { L.polos('#e8f4ff', '#fff'); siling(); const u = 84 * gol(t); gabung(104, 168, 25, u, { yt: 58, tg: 98 }); lab(306, 56, '滑轮组|huá lún zǔ|takal gabungan', { s: pop(t, .3) * 1.05, st: '#2b8fd0' }); lab(306, 118, '定滑轮|dìng huá lún|takal tetap', { s: pop(t, 1.2) * .84 }); tx('+', 306, 150, 24, '#2b8fd0', { a: pr(t, 1.8, 2.1) }); lab(306, 182, '动滑轮|dòng huá lún|takal bergerak', { s: pop(t, 2) * .84 }); lab(306, 235, '省力|shěng lì|jimat tenaga', { s: pop(t, 3.2) * .84, st: HIJAU }); }
  ];
  function bendera(x, y, t) { const q = [], b = []; for (let i = 0; i <= 12; i++) { const X = x + i * 7.5, w = sin(i * .7 - t * 6) * 4 * i / 12; q.push(X, y + w); b.unshift(X, y + 52 + w); } for (let i = 0; i < b.length; i += 2) [b[i], b[i + 1]] = [b[i], b[i + 1]]; const bw = []; for (let i = 12; i >= 0; i--) bw.push(x + i * 7.5, y + 52 + sin(i * .7 - t * 6) * 4 * i / 12); garis([...q, ...bw], '#d9641c', 2.5, { f: '#ff8a3d' }); gb('star', x + 34, y + 26 + sin(3 - t * 6) * 1.4, 28); }
  S['10.3'] = [
    t => { L.luar(214); const p = pr(t, .6, 4.4), u = 128 * p; kotak(176, 22, 9, 196, 3, '#8b98a3', '#66737e', 1.5); takal(181, 26, 12, u / 12); talian([169, 26, 169, 208], 3); talian([193, 26, 193, 208], 3); bendera(195, 166 - u, t); gb('child', 108, 188, 70); gb('raised-fist', 164, lerp(138, 176, (t * 1.2) % 1), t > .5 && t < 4.5 ? 28 : 28); panah(320, 200, 320, 110, HIJAU, 9, pr(t, .8, 1.8)); panah(60, 100, 60, 150, OREN, 7, pr(t, .8, 1.6)); if (p >= 1) gb('sparkles', 330, 50, 44 * pop(t, 4.5)); },
    t => { L.luar(222, '#d9c98a'); garis([100, 222, 100, 24], '#f2a900', 12); for (let i = 0; i < 9; i++) garis([94, 36 + i * 20, 106, 54 + i * 20], '#a87200', 2.5); garis([48, 40, 350, 40], '#f2a900', 10); garis([100, 14, 330, 38], '#a87200', 2.5); garis([100, 14, 54, 38], '#a87200', 2.5); kotak(40, 42, 30, 30, 3, BESI); const u = 100 * pr(t, .7, 3.2), x = lerp(270, 300, pr(t, 3.4, 4.6)), y = 172 - u; takal(x, 56, 13, u / 13); garis([x - 12, 58, x - 12, y - 16], '#4c5a66', 3); garis([x + 12, 58, x + 12, y - 16], '#4c5a66', 3); gb('hook', x, y - 8, 30); garis([x, y, x - 30, y + 18], '#4c5a66', 2.5); garis([x, y, x + 30, y + 18], '#4c5a66', 2.5); for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) kotak(x - 34 + i * 23 + (r ? 0 : 0), y + 18 + r * 14, 22, 13, 2, '#d9684a', '#9c3f28', 2); gb('construction-worker', 178, 192, 62); panah(364, 190, 364, 110, HIJAU, 8, pr(t, .8, 1.6)); },
    t => { L.luar(196); const u = t < 2 ? 1 - pr(t, .3, 1.7) : pr(t, 2.2, 4.8); kotak(130, 26, 10, 176, 2, '#8f5d2c'); kotak(270, 26, 10, 176, 2, '#8f5d2c'); kotak(118, 18, 174, 12, 4, '#8f5d2c'); const y = lerp(206, 96, u); takal(205, 48, 17, -y / 17); talian([222, 48, 330, 128], 4); klip(q => q.rect(0, 0, W, 166), () => { talian([188, 48, 188, y - 16], 4); gb('bucket', 188, y + 6, 48); if (t > 2.1) { titis(180, y + 40 + (t * 50 % 24), 5); titis(198, y + 34 + (t * 50 % 30), 4); } }); lilit(205, 48, 17, PI, -.9, false, 4); for (let r = 0; r < 4; r++) for (let i = 0; i < 5 + r % 2; i++) kotak(146 + i * 24 - (r % 2 ? 12 : 0), 164 + r * 15, 23, 14, 2, '#c4917a', '#8f5f4a', 1.8); gb('girl', 344, 164, 78); if (t > 5) gb('droplet', 344, 104, 34 * pop(t, 5)); panah(96, 190, 96, 110, HIJAU, 8, pr(t, 2.2, 3)); },
    t => { langit('#bfe6ff', '#eefaff'); const by = sin(t * 2) * 3; garis([200, 200 + by, 200, 26 + by], '#8f5d2c', 8); const p = pr(t, .6, 4), top = lerp(178, 38, p) + by, b = sin(t * 2.4) * 6 * p; jalanBidang([208, 184 + by, 208, top, 300 - b * .5, 184 + by], '#fff', '#c9d2dc', p); garis([192, 34 + by, 192, 184 + by], TALI, 3); takal(200, 30 + by, 10, p * 14); garis([112, 188 + by, 290, 188 + by, 262, 226 + by, 140, 226 + by], '#7d430f', 3, { f: '#c4703a' }); gb('child', 158, 166 + by, 46); jalanAir(-6, 216, 412, 60, '#5bb4ea', t); panah(338, 180, 338, 90, HIJAU, 9, pr(t, .8, 1.8)); if (p >= 1) { gb('wind-face', 52, 76, 70 * pop(t, 4)); } },
    t => { langit('#bfe6ff', '#e8f7ff'); const by = sin(t * 2) * 2; jalanAir(-6, 176, 412, 90, '#5bb4ea', t); const p = pr(t, .8, 4.2), y = lerp(196, 92, p); garis([150, 160 + by, 150, 34 + by, 292, 34 + by], BESI, 8); takal(292, 48 + by, 13, p * 8); garis([304, 48 + by, 304, y - 4], TALI, 3.5); garis([282, 40 + by, 160, 140 + by], TALI, 3.5); grp(304, y, { r: sin(t * 2) * .05 }, () => { jalan('M0 -4 C-46 18 -44 74 0 80 C44 74 46 18 0 -4z', 'rgba(255,255,255,.35)', '#7d8c98', 3); klip(q => q.ellipse(0, 40, 36, 40, 0, 0, 7), () => { for (let i = -4; i < 5; i++) { garis([i * 12 - 40, -4, i * 12 + 40, 84], '#7d8c98', 1.5); garis([i * 12 + 40, -4, i * 12 - 40, 84], '#7d8c98', 1.5); } }); gb('fish', -10, 48, 30); gb('tropical-fish', 12, 32, 26); gb('fish', 8, 62, 26, { f: 1 }); }); if (y < 176) for (let i = 0; i < 4; i++) titis(286 + i * 12, y + 86 + ((t * 60 + i * 17) % 50), 4); garis([40, 166 + by, 236, 166 + by, 208, 212 + by, 66, 212 + by], '#1d5f94', 3, { f: '#2b8fd0' }); kotak(66, 128 + by, 54, 38, 5, '#fff', '#1d5f94', 3); gb('farmer', 182, 142 + by, 48); klip(q => q.rect(0, 200, W, 60), () => jalanAir(-6, 204, 412, 60, 'rgba(91,180,234,.85)', t + 1)); panah(372, 150, 372, 70, HIJAU, 8, pr(t, .8, 1.6)); },
    t => { L.bilik(226); kotak(110, 34, 170, 176, 5, '#bfe6ff', '#8f5d2c', 7); gb('sun', 236, 78, 50); gb('deciduous-tree', 152, 168, 70); const u = pr(t, .7, 4.2), h = lerp(166, 26, u); klip(q => q.rect(114, 38, 162, 168), () => { for (let y = 0; y < h; y += 9) kotak(114, 38 + y, 162, 8, 2, floor(y / 9) % 2 ? '#d9b56c' : '#e7c884', '#b98a3f', 1); }); bujur(195, 40 + h, 82, lerp(5, 13, u), '#d9b56c', '#a87a30', 2.5); takal(300, 42, 12, u * 10); garis([188, 38, 300, 30], TALI, 2.5); const ty = lerp(110, 196, u); garis([312, 42, 312, ty], TALI, 3); gb('raised-fist', 312, ty, 32); gb('boy', 352, 190, 66); panah(70, 180, 70, 90, HIJAU, 9, pr(t, .8, 1.8)); },
    t => { L.bilik(226); siling(); const g = gol(t * .85), y = lerp(126, 58, g); [120, 260].forEach(x => { takal(x, 28, 11, y / 11 * (x === 120 ? 1 : 1)); garis([x - 10, 30, x - 10, y], TALI, 3); }); garis([120, 18, 330, 18], TALI, 2.5); garis([330, 18, 330, 226 - y * .5], TALI, 3); gb('raised-fist', 330, 226 - y * .5, 32); kotak(70, y, 232, 9, 4, '#b98352', '#8f5d2c', 2.5); [['t-shirt', 116], ['jeans', 184], ['sari', 250]].forEach(([n, x], i) => { garis([x, y + 4, x, y + 16], BESI, 2.5); gb(i === 2 ? 'scarf' : n, x, y + 46, 66, { r: sin(t * 2 + i) * .06 }); }); gb('woman', 366, 178, 62); const naik = sin(t * .85 * 1.25) > 0; panah(36, naik ? 180 : 100, 36, naik ? 100 : 180, naik ? HIJAU : OREN, 9, 1); lab(200, 236, naik ? '上升|shàng shēng|naik' : '下降|xià jiàng|turun', { s: .9, st: naik ? HIJAU : OREN }); }
  ];
  function jalanBidang(p, f, s, k) { if (k <= .01) return; const [x1, y1, x2, y2, x3, y3] = p; A.c.beginPath(); A.c.moveTo(x1, y1); A.c.lineTo(x2, y2); A.c.quadraticCurveTo(x3 + 6, (y2 + y3) / 2 + 10, x3, y3); A.c.closePath(); A.c.fillStyle = f; A.c.fill(); A.c.strokeStyle = s; A.c.lineWidth = 3; A.c.stroke(); garis([x1, lerp(y1, y2, .35), lerp(x1, x3, .72), lerp(y1, y2, .3)], '#ff8a3d', 6 * k); }
  // Adegan yang perlu lebih masa (saat)
  S['8.5'][0].d = 13.4; S['9.3'][4].d = 7; S['3.4'][5].d = 6.5; S['10.3'][6].d = 7;
  return S;
});
