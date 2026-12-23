// Pemain animasi nota: satu animasi bagi setiap topik, satu adegan bagi setiap ayat nota.
// Adegan dilukis pada kanvas 400 × 260 oleh nota/animasi/<id>.js → ANIMASI.daftar(id, alat => ({ 'bab.topik': [fn(t), …] })).
(function () {
  const W = 400, H = 260, FONT = "'Noto Sans SC','Noto Sans CJK SC','PingFang SC','Microsoft YaHei','Nunito',sans-serif";
  const INK = '#3b2a20';
  let c = null, py = true, ms = true;
  const G = {}, tunggu = new Set();

  // ---------- Masa ----------
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const pr = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
  const pop = (t, a, d = .45) => { const x = clamp((t - a) / d); if (!x) return 0; const s = 1.7, y = x - 1; return 1 + (s + 1) * y * y * y + s * y * y; };
  const lerp = (a, b, p) => a + (b - a) * p;
  const camp = (a, b, p) => { // campur dua warna #rrggbb
    const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), x = h(a), y = h(b);
    return 'rgb(' + x.map((v, i) => Math.round(lerp(v, y[i], p))).join(',') + ')';
  };
  const rawak = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

  // ---------- Lukisan ----------
  function ambil(n) {
    let g = G[n];
    if (!g) {
      g = G[n] = new Image();
      g.onload = () => { g.ok = true; tunggu.forEach(f => f()); };
      g.src = 'nota/img/' + n + '.webp';
    }
    return g;
  }
  function grp(x, y, o, fn) {
    c.save(); c.translate(x, y);
    if (o.r) c.rotate(o.r);
    if (o.s != null) c.scale(o.s, o.s);
    if (o.sx != null || o.sy != null) c.scale(o.sx == null ? 1 : o.sx, o.sy == null ? 1 : o.sy);
    if (o.a != null) c.globalAlpha *= clamp(o.a);
    fn(); c.restore();
  }
  // Gambar ilustrasi; x,y = tengah, s = saiz.
  function gb(n, x, y, s, o = {}) {
    const g = ambil(n);
    if (!g.ok || s <= .5 || o.a <= 0) return;
    grp(x, y, { r: o.r, a: o.a, sx: (o.f ? -1 : 1) * (o.sx || 1), sy: o.sy || 1 }, () => c.drawImage(g, -s / 2, -s / 2, s, s));
  }
  function cat(f, s, w) {
    if (f) { c.fillStyle = f; c.fill(); }
    if (s) { c.strokeStyle = s; c.lineWidth = w || 2.5; c.lineJoin = c.lineCap = 'round'; c.stroke(); }
  }
  function kotak(x, y, w, h, r, f, s, lw) {
    if (w <= 0 || h <= 0) return;
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
    cat(f, s, lw);
  }
  function bulat(x, y, r, f, s, lw) { if (r <= 0) return; c.beginPath(); c.arc(x, y, r, 0, 7); cat(f, s, lw); }
  function bujur(x, y, a, b, f, s, lw, r) { if (a <= 0 || b <= 0) return; c.beginPath(); c.ellipse(x, y, a, b, r || 0, 0, 7); cat(f, s, lw); }
  const garis = (p, s, lw, o = {}) => { // p = [x,y,x,y,…]
    c.save(); if (o.d) c.setLineDash(o.d); if (o.do) c.lineDashOffset = o.do;
    c.beginPath(); c.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    if (o.f) c.closePath();
    cat(o.f, s, lw); c.restore();
  };
  const J = {};
  function jalan(d, f, s, lw, p) { // laluan SVG; p = bahagian yang sudah dilukis (0–1, anggaran panjang o.len)
    const q = J[d] || (J[d] = new Path2D(d));
    if (f) { c.fillStyle = f; c.fill(q); }
    if (s) { c.save(); c.strokeStyle = s; c.lineWidth = lw || 2.5; c.lineJoin = c.lineCap = 'round'; if (p != null) c.setLineDash([p[0] * p[1], 9999]); if (!p || p[0] > 0) c.stroke(q); c.restore(); }
  }
  function klip(fn, isi) { c.save(); c.beginPath(); fn(c); c.clip(); isi(); c.restore(); }
  function tx(s, x, y, z, col, o = {}) {
    c.save(); c.font = (o.w || 800) + ' ' + z + 'px ' + FONT; c.textAlign = o.al || 'center'; c.textBaseline = 'middle';
    if (o.a != null) c.globalAlpha *= clamp(o.a);
    if (o.ol) { c.strokeStyle = o.ol; c.lineWidth = 5; c.lineJoin = 'round'; c.strokeText(s, x, y); }
    c.fillStyle = col || INK; c.fillText(s, x, y); c.restore();
  }
  // Label tiga tulisan: 'hanzi|pinyin|BM', y = tengah hanzi.
  function lab(x, y, s, o = {}) {
    const [z, p, m] = s.split('|'), k = o.s == null ? 1 : o.s;
    if (k <= .02 || o.a <= 0) return;
    const ap = py && p, am = ms && m;
    grp(x, y, { s: k, a: o.a }, () => {
      const L = (t, z2) => { c.font = '800 ' + z2 + 'px ' + FONT; return c.measureText(t).width; };
      const w = Math.max(L(z, 19), ap ? L(p, 12.5) : 0, am ? L(m, 12.5) : 0) + 16, a = ap ? 29 : 14, b = am ? 29 : 14;
      let dx = 0; // jangan terkeluar bingkai
      if (x - w * k / 2 < 4) dx = (4 - (x - w * k / 2)) / k; else if (x + w * k / 2 > W - 4) dx = (W - 4 - x - w * k / 2) / k;
      if (!o.p) kotak(dx - w / 2, -a, w, a + b, 10, o.bg || 'rgba(255,255,255,.9)', o.st, 2);
      const col = o.c || INK;
      if (ap) tx(p, dx, -19, 12.5, col);
      tx(z, dx, 0, 19, col);
      if (am) tx(m, dx, 19, 12.5, col, { w: 600 });
    });
  }
  function panah(x1, y1, x2, y2, col, lw = 6, p = 1) {
    if (p <= .02) return;
    const x = lerp(x1, x2, p), y = lerp(y1, y2, p), a = Math.atan2(y2 - y1, x2 - x1), h = lw * 2.1;
    garis([x1, y1, x - Math.cos(a) * h * .8, y - Math.sin(a) * h * .8], col, lw);
    grp(x, y, { r: a }, () => garis([0, 0, -h, -h * .72, -h, h * .72], col, 1, { f: col }));
  }
  // Tanda betul / salah / larangan.
  const betul = (x, y, s, t, a) => gb('check-mark-button', x, y, s * pop(t, a));
  const salah = (x, y, s, t, a) => gb('cross-mark', x, y, s * pop(t, a));
  function larang(x, y, r, t, a) {
    const k = pop(t, a); if (!k) return;
    grp(x, y, { s: k * (1 + .35 * (1 - pr(t, a, a + .4))) }, () => { bulat(0, 0, r, null, '#e02f3c', r * .17); garis([-r * .68, -r * .68, r * .68, r * .68], '#e02f3c', r * .17); });
  }
  function fikir(x, y, w, h, t, a, isi, col) { // gelembung fikiran
    const k = pop(t, a); if (!k) return;
    grp(x, y, { s: k }, () => { kotak(-w / 2, -h / 2, w, h, h * .42, '#fff', col || '#c9d6e2', 3); isi(); });
  }

  // ---------- Latar ----------
  function langit(a, b) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  const LATAR = {
    luar(y = 200, col = '#a9d98a') { langit('#bfe6ff', '#eefaff'); c.fillStyle = col; c.fillRect(0, y, W, H - y); c.fillStyle = 'rgba(0,0,0,.06)'; c.fillRect(0, y, W, 4); },
    makmal(y = 196) { langit('#e6f4f8', '#f6fbfc'); c.fillStyle = 'rgba(80,140,160,.08)'; for (let i = 0; i < W; i += 40) c.fillRect(i, 0, 2, y); c.fillStyle = '#d9a873'; c.fillRect(0, y, W, H - y); c.fillStyle = '#c08e58'; c.fillRect(0, y, W, 7); },
    bilik(y = 205) { langit('#fff0d9', '#fff8ec'); c.fillStyle = '#e9c39a'; c.fillRect(0, y, W, H - y); c.fillStyle = 'rgba(0,0,0,.07)'; c.fillRect(0, y, W, 4); },
    angkasa() { langit('#141a3c', '#2a2358'); for (let i = 0; i < 60; i++) bulat(rawak(i) * W, rawak(i + 99) * H, .6 + rawak(i + 200) * 1.1, 'rgba(255,255,255,' + (.35 + rawak(i + 300) * .6) + ')'); },
    polos(a = '#eef6ff', b = '#ffffff') { langit(a, b); },
    tanah(y = 150) { langit('#c9ecff', '#f1fbff'); c.fillStyle = '#a06a3f'; c.fillRect(0, y, W, H - y); c.fillStyle = '#7fbf5a'; c.fillRect(0, y - 6, W, 10); for (let i = 0; i < 26; i++) bujur(rawak(i) * W, y + 18 + rawak(i + 50) * (H - y - 24), 3, 2, 'rgba(70,40,20,.28)'); }
  };

  const alat = { W, H, INK, clamp, pr, pop, lerp, camp, rawak, gb, grp, kotak, bulat, bujur, garis, jalan, klip, tx, lab, panah, betul, salah, larang, fikir, langit, latar: LATAR, get c() { return c; } };
  const SET = {};
  let aktif = null;

  // ---------- Pemain ----------
  // o: { adegan:[fn], ayat:[d], kapsyen(d)→nod, ucap(d, siap)|null, app, tajuk, store }
  function pasang(o) {
    const N = o.adegan.length;
    const E = (tag, cls, ...k) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...k); return n; };
    const B = (cls, label, isi) => { const b = E('button', cls); b.type = 'button'; b.setAttribute('aria-label', label); b.innerHTML = isi; return b; };
    const S = p => '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
    const IK = {
      main: S('<path d="M7 4.500v15l12.500-7.500z" fill="currentColor"/>'), jeda: S('<path d="M6 4.500h4.200v15H6zM13.800 4.500H18v15h-4.200z" fill="currentColor"/>'),
      ulang: S('<path d="M5 12a7 7 0 1 0 2.300-5.200" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/><path d="M3.500 3.800l1 6 5.600-2z" fill="currentColor"/>'),
      balik: S('<path d="M15.500 5L8 12l7.500 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'), depan: S('<path d="M8.500 5l7.500 7-7.500 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'),
      bunyi: S('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/><path d="M15 9a4 4 0 0 1 0 6M17.500 6.500a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
      senyap: S('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/><path d="M15.500 9.500l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>')
    };
    const cv = E('canvas'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Animasi: ' + o.tajuk);
    const besar = B('a-besar', 'Main animasi: ' + o.tajuk, IK.main);
    const pentas = E('div', 'a-pentas', cv, besar);
    const bar = E('div', 'a-bar'); const seg = o.adegan.map(() => { const i = E('i'), b = E('span', null, i); bar.append(b); return i; });
    const kaps = E('div', 'a-kaps'); const ayat = o.ayat.slice(0, N).map(d => { const n = E('div', null, o.kapsyen(d)); kaps.append(n); return n; });
    const bB = B('a-b', 'Adegan sebelum', IK.balik), bM = B('a-b a-main', 'Main', IK.main), bD = B('a-b', 'Adegan seterusnya', IK.depan), bS = B('a-b', '', '');
    const kira = E('span', 'a-kira');
    const alatan = E('div', 'a-alat', bB, bM, bD, kira); if (o.ucap) alatan.append(bS);
    const akar = E('div', 'a-kotak', pentas, bar, kaps, alatan);

    let k = 0, t = 2.6, main = false, tamat = false, mula = false, lalu = 0, raf = 0, suara = o.store.get('nota.anim.suara') !== '0', bercakap = false, nyawa = 0, sedia = false;
    const tempoh = i => o.adegan[i].d || Math.max(6, [...(o.ayat[i].zh || o.ayat[i].ms)].length * .3);

    function lukis() {
      const w = pentas.clientWidth; if (!w || !sedia) return;
      const d = Math.min(3, window.devicePixelRatio || 1), pw = Math.round(w * d), ph = Math.round(pw * H / W);
      if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
      c = cv.getContext('2d'); py = !o.app.classList.contains('no-py'); ms = !o.app.classList.contains('no-ms');
      c.setTransform(pw / W, 0, 0, pw / W, 0, 0); c.clearRect(0, 0, W, H);
      try { o.adegan[k](t); } catch (e) { console.error('animasi', o.tajuk, k, e); }
      seg.forEach((s, i) => { s.style.transform = 'scaleX(' + (i < k || tamat ? 1 : i > k || !mula ? 0 : clamp(t / Math.max(tempoh(k), nyawa))) + ')'; });
    }
    function papar() {
      ayat.forEach((n, i) => n.classList.toggle('on', i === k));
      kira.textContent = (k + 1) + ' / ' + N;
      bM.innerHTML = main ? IK.jeda : tamat ? IK.ulang : IK.main;
      bM.setAttribute('aria-label', main ? 'Jeda' : tamat ? 'Main semula' : 'Main');
      besar.classList.toggle('sorok', mula && !tamat);
      besar.innerHTML = tamat ? IK.ulang : IK.main; besar.classList.toggle('tamat', tamat);
      bB.disabled = k === 0; bD.disabled = k === N - 1;
      bS.innerHTML = suara ? IK.bunyi : IK.senyap; bS.setAttribute('aria-label', suara ? 'Matikan suara' : 'Hidupkan suara'); bS.setAttribute('aria-pressed', suara);
    }
    let giliran = 0;
    function cakap() {
      const g = ++giliran;
      bercakap = false;
      if (!o.ucap) return;
      o.diam();
      if (!suara || !main) return;
      bercakap = true;
      o.ucap(o.ayat[k], () => { if (g === giliran) bercakap = false; });
    }
    function pergi(i) { k = i; t = 0; nyawa = 0; mula = true; tamat = false; papar(); cakap(); lukis(); }
    function detik(z) {
      if (!main) return;
      t += Math.min(.1, (z - lalu) / 1000); lalu = z;
      const T = tempoh(k);
      if (bercakap && t > T - .6) nyawa = t + .6;
      if (t >= T && (!bercakap || t > T * 2.2 + 6)) {
        if (k < N - 1) pergi(k + 1); else { berhenti(); tamat = true; papar(); }
      }
      lukis();
      raf = requestAnimationFrame(detik);
    }
    function berhenti() { main = false; giliran++; if (bercakap) o.diam(); bercakap = false; cancelAnimationFrame(raf); if (aktif === api) aktif = null; papar(); }
    function mainkan() {
      if (aktif && aktif !== api) aktif.berhenti();
      aktif = api; main = true;
      pergi(tamat || !mula ? 0 : k);
      lalu = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(detik);
    }
    const tukar = () => main ? berhenti() : mainkan();
    // Muat semua gambar adegan lebih awal: lukis sekali setiap adegan tanpa dipaparkan.
    function muat() {
      const s = c, x = document.createElement('canvas'); x.width = x.height = 1; c = x.getContext('2d');
      o.adegan.forEach(f => { for (let i = 0; i < 14; i++) try { f(i * .6); } catch (e) { /* dilaporkan semasa lukis */ } });
      c = s;
    }
    const api = { berhenti, lompat(i, s) { k = i; t = s; mula = true; sedia = true; tamat = false; papar(); lukis(); }, N };

    besar.addEventListener('click', mainkan);
    cv.addEventListener('click', tukar); bM.addEventListener('click', tukar);
    bB.addEventListener('click', () => pergi(Math.max(0, k - 1))); bD.addEventListener('click', () => pergi(Math.min(N - 1, k + 1)));
    bS.addEventListener('click', () => { suara = !suara; o.store.set('nota.anim.suara', suara ? '1' : '0'); papar(); cakap(); });
    const semula = () => { if (!main) lukis(); };
    new IntersectionObserver(e => e.forEach(x => {
      if (x.isIntersecting && !sedia) { sedia = true; tunggu.add(semula); muat(); lukis(); }
    }), { rootMargin: '500px' }).observe(akar);
    new IntersectionObserver(e => e.forEach(x => { if (!x.isIntersecting && main) berhenti(); })).observe(akar);
    new MutationObserver(semula).observe(o.app, { attributes: true, attributeFilter: ['class'] });
    if (window.ResizeObserver) new ResizeObserver(semula).observe(pentas); else addEventListener('resize', semula);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(semula);
    papar();
    akar.animasi = api;
    return akar;
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && aktif) aktif.berhenti(); });

  window.ANIMASI = {
    daftar(id, fn) { SET[id] = fn(alat); },
    ada: (id, kunci) => SET[id] && SET[id][kunci],
    set: SET, pasang,
    berhenti() { if (aktif) aktif.berhenti(); }
  };
})();
