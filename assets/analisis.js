// Laman Analisis Kelemahan (guru/ibu bapa). Data: tab Markah + Kunci melalui Web App (perlu PIN).
(function () {
  const { SITE, LAIN, decorateHero, subjectOf, levelOf, store, api, getHistory, fmtDate } = window.KUIZ;
  const $ = id => document.getElementById(id);
  const LEMAH = 60, KUASAI = 80, SEDIKIT = 5, PAPAR_SALAH = 10;
  const SEMUA = '*';
  let items = [], kunci = {}, tag = {}, indeks = new Map(), penuh = false;
  const pilih = { murid: SEMUA, subjek: SEMUA };
  let baris = [];                 // subtopik yang sedang dipaparkan
  const cacheKuiz = new Map();

  decorateHero();
  const norm = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
  function el(tagName, cls, text) {
    const n = document.createElement(tagName);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  const aras = p => p < LEMAH ? 'lemah' : p < KUASAI ? 'sederhana' : 'kuasai';
  const NAMA_ARAS = { lemah: 'Lemah', sederhana: 'Sederhana', kuasai: 'Kuasai' };

  // Subtopik lalai daripada tajuk kuiz.
  function topikTajuk(title) {
    const p = (String(title).match(/\(([^)]*)\)\s*$/) || [])[1];
    if (p) {
      let m;
      if ((m = p.match(/^(\d[\d.]*(?:-\d[\d.]*)?)/))) return m[1].replace('-', '–');
      if ((m = p.match(/^(Unit|Bab)\s*0*(\d+)/i))) return m[1] + ' ' + m[2];
      if (/^Pemahaman/i.test(p)) return 'Pemahaman';
      if (/^Karangan/i.test(p)) return 'Karangan';
      if ((m = p.match(/^Kancil \w+ Topikal \d+ (.+)$/i))) return m[1];
      return p.replace(/\s*Set \d+$/i, '');
    }
    const k = String(title).match(/^Kangaroo\s+\S+\s+(?:Topikal|Berperingkat)\s+\d+\s+(.+)$/i);
    if (k) return k[1];
    const y = String(title).match(/^Kangaroo\s+\S+\s+(\d{4})/i);
    return y ? 'Kertas ' + y[1] + ' (bercampur topik)' : title;
  }

  /* ---------- Muat data ---------- */
  async function muatRujukan() {
    const j = u => fetch(u, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null);
    const [ix, tp] = await Promise.all([j('quizzes/index.json'), j('quizzes/topik.json')]);
    indeks = new Map((ix || []).map(q => [q.id, q]));
    tag = tp || {};
  }

  function papar(id) { ['pinForm', 'tunggu', 'isi'].forEach(x => $(x).classList.toggle('hidden', x !== id)); }

  async function buka(pin, ingat) {
    papar('tunggu');
    $('pinRalat').textContent = '';
    let r;
    try {
      [r] = await Promise.all([api({ action: 'analisis', pin: pin }), muatRujukan()]);
    } catch (e) {
      r = { ok: false, error: 'Google Sheet tidak dapat dihubungi. Semak internet dan cuba lagi.' };
    }
    if (!r.ok) {
      if (r.kod === 'pin') store.del('pinAnalisis');
      papar('pinForm');
      $('pinRalat').textContent = /tindakan tidak sah/i.test(r.error || '')
        ? 'Skrip Google Sheet belum dikemas kini. Buat Deploy versi baharu dahulu, atau guna mod ringkas.' : r.error;
      return;
    }
    if (ingat) store.set('pinAnalisis', pin);
    kunci = r.kunci || {};
    penuh = true;
    mula(r.items);
  }

  // Tanpa PIN: rekod markah yang sama seperti di muka depan (tiada butiran soalan).
  async function bukaRingkas() {
    papar('tunggu');
    await muatRujukan();
    const semua = await Promise.all((SITE.ANAK || []).map(k => getHistory(k.nama).then(h => h.items.map(r => Object.assign({ nama: k.nama }, r)))));
    penuh = false;
    kunci = {};
    mula(semua.flat());
  }

  function mula(mentah) {
    items = mentah.map(sediakan).filter(Boolean);
    papar('isi');
    $('keluar').classList.toggle('hidden', !store.get('pinAnalisis'));
    const m = $('notaMod');
    m.classList.toggle('hidden', penuh);
    m.textContent = 'Mod ringkas: hanya markah setiap kuiz. Kuiz yang bercampur subtopik tidak dapat dipecahkan, dan soalan yang salah tidak dipaparkan.';
    render();
  }

  // Satu cubaan → [{topik, betul, jumlah, soalan:[no yang salah]}]. null jika cubaan tidak dikira.
  function sediakan(r) {
    const jaw = r.jawapan || '';
    if (jaw && (jaw.match(/-/g) || []).length >= jaw.length / 2) return null;   // separuh atau lebih kosong
    if (!r.total) return null;
    const k = kunci[r.quizId] || '';
    const betul = jaw && jaw.length === k.length ? [...jaw].map((c, i) => c === k[i]) : null;
    // Kunci semasa mesti menghasilkan markah yang direkodkan; jika tidak, kuiz sudah berubah.
    const sah = betul && betul.filter(Boolean).length === r.score && indeks.has(r.quizId);
    const t = tag[r.quizId], q = indeks.get(r.quizId);
    const guna = sah && t && q && t.v === q.createdAt && t.t.length === jaw.length;
    const lalai = topikTajuk(r.title);
    const bah = new Map();
    const ambil = n => { if (!bah.has(n)) bah.set(n, { topik: n, betul: 0, jumlah: 0, salah: [] }); return bah.get(n); };
    if (sah) {
      betul.forEach((b, i) => {
        const x = ambil(guna ? t.n[t.t[i]] : lalai);
        x.jumlah++;
        if (b) x.betul++; else x.salah.push({ no: i + 1, pilih: jaw[i], kunci: k[i] });
      });
    } else {
      // Kuiz satu subtopik boleh guna nama dalam tag; yang bercampur guna tajuk kuiz.
      const x = ambil(t && t.n.length === 1 ? t.n[0] : lalai);
      x.betul = r.score; x.jumlah = r.total;
    }
    const sub = subjectOf(r.title);
    return { r, id: r.quizId, murid: norm(r.nama), nama: String(r.nama).trim(), masa: new Date(r.at).getTime() || 0,
      subjek: sub, tahap: levelOf(r.title) || '', bah: [...bah.values()], butiran: !!sah };
  }

  /* ---------- Tapisan ---------- */
  function cip(box, senarai, kini, klik) {
    box.innerHTML = '';
    senarai.forEach(([v, label]) => {
      const b = el('button', 'chip-btn' + (v === kini ? ' active' : ''), label);
      b.type = 'button';
      b.setAttribute('aria-pressed', v === kini);
      b.addEventListener('click', () => klik(v));
      box.append(b);
    });
  }

  function terpilih() {
    const hari = +$('tempoh').value;
    const had = hari ? Date.now() - hari * 864e5 : 0;
    let a = items.filter(x => (pilih.murid === SEMUA || x.murid === pilih.murid) && x.masa >= had);
    const mod = $('cubaan').value;
    if (mod !== 'semua') {
      const m = new Map();
      a.slice().sort((x, y) => x.masa - y.masa).forEach(x => {
        const key = x.murid + '|' + x.id;
        if (mod === 'akhir' || !m.has(key)) m.set(key, x);
      });
      a = [...m.values()];
    }
    return a;
  }

  function render() {
    const nama = new Map();
    items.forEach(x => { if (!nama.has(x.murid)) nama.set(x.murid, x.nama); });
    cip($('murid'), [[SEMUA, 'Semua murid']].concat([...nama].sort((a, b) => a[1].localeCompare(b[1]))), pilih.murid,
      v => { pilih.murid = v; pilih.subjek = SEMUA; render(); });

    const a = terpilih();
    const subs = new Map();
    a.forEach(x => subs.set(x.subjek.nama, x.subjek));
    if (pilih.subjek !== SEMUA && !subs.has(pilih.subjek)) pilih.subjek = SEMUA;
    const turut = (SITE.SUBJEK || []).concat(LAIN).map(s => s.nama);
    cip($('subjek'), [[SEMUA, 'Semua']].concat([...subs.values()].sort((p, q) => turut.indexOf(p.nama) - turut.indexOf(q.nama))
      .map(s => [s.nama, s.emoji + ' ' + s.nama])), pilih.subjek, v => { pilih.subjek = v; render(); });

    // Kumpul ikut subjek + tahap + subtopik.
    const m = new Map();
    const guna = a.filter(x => pilih.subjek === SEMUA || x.subjek.nama === pilih.subjek);
    guna.forEach(x => x.bah.forEach(b => {
      const key = [x.subjek.nama, x.tahap, b.topik].join('|');
      if (!m.has(key)) m.set(key, { topik: b.topik, subjek: x.subjek, tahap: x.tahap, betul: 0, jumlah: 0, murid: new Map(), kuiz: new Map(), salah: new Map(), akhir: 0, tanpa: 0 });
      const t = m.get(key);
      t.betul += b.betul; t.jumlah += b.jumlah;
      t.akhir = Math.max(t.akhir, x.masa);
      t.kuiz.set(x.id, x.r.title);
      if (!x.butiran) t.tanpa++;
      const mu = t.murid.get(x.murid) || { nama: nama.get(x.murid), betul: 0, jumlah: 0 };
      mu.betul += b.betul; mu.jumlah += b.jumlah;
      t.murid.set(x.murid, mu);
      b.salah.forEach(s => {
        const k = x.id + '#' + s.no;
        const e = t.salah.get(k) || { id: x.id, no: s.no, kunci: s.kunci, pilih: {}, n: 0 };
        e.n++; e.pilih[s.pilih] = (e.pilih[s.pilih] || 0) + 1;
        t.salah.set(k, e);
      });
    }));
    const pct = o => Math.round(o.betul / o.jumlah * 100);
    baris = [...m.values()].map(t => Object.assign(t, { pct: pct(t) }));
    baris.forEach(t => t.murid.forEach(x => { x.pct = pct(x); }));
    baris.sort((p, q) => p.pct - q.pct || q.jumlah - p.jumlah);

    const r = $('ringkasan');
    r.innerHTML = '';
    [['lemah', 'Lemah'], ['sederhana', 'Sederhana'], ['kuasai', 'Kuasai']].forEach(([k, n]) => {
      const d = el('div', 'kira ' + k);
      d.append(el('b', null, baris.filter(t => aras(t.pct) === k).length), el('span', null, n));
      r.append(d);
    });
    $('tajukSenarai').textContent = 'Subtopik, paling lemah dahulu';
    const box = $('senarai');
    box.innerHTML = '';
    if (!baris.length) box.append(el('div', 'empty', 'Tiada cubaan untuk tapisan ini. Tukar tempoh, subjek atau murid.'));
    baris.forEach(t => box.append(kad(t)));
    $('salin').disabled = !baris.length;
    $('kaki').textContent = guna.length + ' cubaan dikira. Lemah: bawah ' + LEMAH + '%. Kuasai: ' + KUASAI + '% ke atas.' +
      (penuh ? ' Cubaan yang separuh atau lebih soalannya kosong tidak dikira.' : '');
  }

  /* ---------- Kad subtopik ---------- */
  function kad(t) {
    const d = el('details', 'topik ' + aras(t.pct));
    const s = el('summary');
    const atas = el('div', 't-atas');
    atas.append(el('span', 't-nama', t.subjek.emoji + ' ' + t.topik), el('span', 't-pct', t.pct + '%'));
    const bar = el('div', 'bar'), i = el('i');
    i.style.width = t.pct + '%';
    bar.append(i);
    s.append(atas, bar, el('div', 't-sub', [NAMA_ARAS[aras(t.pct)], t.subjek.nama + (t.tahap ? ' ' + t.tahap : ''),
      t.betul + '/' + t.jumlah + ' betul', t.jumlah < SEDIKIT ? 'data sedikit' : null].filter(Boolean).join(' · ')));
    d.append(s);
    let siap = false;
    d.addEventListener('toggle', () => { if (d.open && !siap) { siap = true; d.append(isiKad(t)); } });
    return d;
  }

  function isiKad(t) {
    const w = el('div', 't-isi');
    if (pilih.murid === SEMUA && t.murid.size > 1) {
      [...t.murid.values()].sort((a, b) => a.pct - b.pct).forEach(m => {
        const b = el('div', 'murid-baris');
        b.append(el('span', null, m.nama), el('b', null, m.pct + '% (' + m.betul + '/' + m.jumlah + ')'));
        w.append(b);
      });
    } else if (pilih.murid === SEMUA) w.append(el('p', 'muted', 'Dijawab oleh ' + [...t.murid.values()][0].nama + '.'));

    const aksi = el('div', 't-aksi');
    const pautan = (href, teks) => { const a = el('a', 'chip-btn', teks); a.href = href; aksi.append(a); };
    const bab = (t.topik.match(/^(?:Bab |Unit )?(\d+)/) || [])[1];
    const nota = bab && (SITE.PAUTAN || []).find(p => (p.folder === 'Nota' || /^Unit \d+$/.test(p.folder || '')) && p.subjek === t.subjek.nama && p.tahap === t.tahap &&
      new RegExp('[?&]bab=' + +bab + '$').test(p.url));
    if (nota) pautan(nota.url, '📒 Baca nota');
    [...t.kuiz].filter(([id]) => indeks.has(id)).slice(0, 4).forEach(([id, title]) =>
      pautan('quiz.html?id=' + encodeURIComponent(id), '🔁 ' + title));
    w.append(aksi);
    if (t.tanpa && penuh) w.append(el('p', 'muted kecil', t.tanpa + ' cubaan dibuat pada versi lama kuiz, jadi soalan yang salah tidak dapat disenaraikan.'));
    const salah = [...t.salah.values()].sort((a, b) => b.n - a.n || a.id.localeCompare(b.id) || a.no - b.no);
    if (salah.length) {
      const kotak = el('div', null, '⏳ Memuatkan soalan…');
      w.append(el('b', null, salah.length + ' soalan dijawab salah'), kotak);
      paparSalah(kotak, salah, PAPAR_SALAH);
    }
    return w;
  }

  function kuiz(id) {
    if (!cacheKuiz.has(id)) cacheKuiz.set(id, fetch('quizzes/' + id + '.json').then(r => r.ok ? r.json() : null).catch(() => null));
    return cacheKuiz.get(id);
  }

  async function paparSalah(kotak, salah, had) {
    const data = new Map();
    await Promise.all([...new Set(salah.map(s => s.id))].map(async id => data.set(id, await kuiz(id))));
    kotak.innerHTML = '';
    salah.slice(0, had).forEach(s => {
      const q = ((data.get(s.id) || {}).questions || [])[s.no - 1];
      const d = el('div', 'salah');
      if (!q) { d.textContent = 'Soalan ' + s.no + ' tidak dapat dimuatkan.'; kotak.append(d); return; }
      const teks = h => {
        const i = 'ABCDE'.indexOf(h);
        return i < 0 ? 'tidak dijawab' : h + '. ' + (q.options[i] || '') + (q.optionsMs && q.optionsMs[i] && q.optionsMs[i] !== q.options[i] ? ' (' + q.optionsMs[i] + ')' : '');
      };
      d.append(el('p', null, 'S' + s.no + '. ' + String(q.q).replace(/^\s*\d+\s*[.)]\s+/, '')));
      if (q.ms) d.append(el('p', 'ms', q.ms));
      if (q.image) {
        const im = el('img');
        im.src = /^https?:/.test(q.image) ? q.image : 'quizzes/' + q.image;
        im.alt = 'Rajah soalan ' + s.no; im.loading = 'lazy';
        d.append(im);
      }
      const p = Object.entries(s.pilih).sort((a, b) => b[1] - a[1]);
      d.append(el('p', 'j-salah', '✗ Dipilih: ' + p.map(([h, n]) => teks(h) + (s.n > 1 ? ' (' + n + '×)' : '')).join('; ')),
        el('p', 'j-betul', '✓ Jawapan: ' + teks(s.kunci)));
      const a = el('a', null, 'Buka soalan ini');
      a.href = 'quiz.html?id=' + encodeURIComponent(s.id) + '&q=' + s.no;
      d.append(a);
      kotak.append(d);
    });
    if (salah.length > had) {
      const b = el('button', 'chip-btn', 'Tunjuk ' + (salah.length - had) + ' soalan lagi');
      b.type = 'button';
      b.addEventListener('click', () => paparSalah(kotak, salah, salah.length));
      kotak.append(b);
    }
  }

  /* ---------- Salin ringkasan ---------- */
  $('salin').addEventListener('click', async () => {
    const siapa = $('murid').querySelector('.active').textContent;
    const k = baris.filter(t => t.pct < KUASAI);
    const teks = ['Analisis Kelemahan: ' + siapa + ' (' + fmtDate(Date.now(), true) + ')'].concat(
      k.length ? k.slice(0, 15).map((t, i) => (i + 1) + '. ' + t.subjek.nama + (t.tahap ? ' ' + t.tahap : '') + ', ' + t.topik + ': ' + t.pct + '% (' + t.betul + '/' + t.jumlah + ')')
        : ['Semua subtopik 80% ke atas.']).join('\n');
    try { await navigator.clipboard.writeText(teks); $('salin').textContent = 'Disalin'; }
    catch (e) { window.prompt('Salin teks ini:', teks); }
    setTimeout(() => { $('salin').textContent = 'Salin ringkasan'; }, 2000);
  });

  $('cubaan').addEventListener('change', render);
  $('tempoh').addEventListener('change', render);
  $('ringkas').addEventListener('click', bukaRingkas);
  $('keluar').addEventListener('click', () => { store.del('pinAnalisis'); location.reload(); });
  $('pinForm').addEventListener('submit', e => { e.preventDefault(); buka($('pin').value.trim(), $('ingat').checked); });

  const simpan = store.get('pinAnalisis');
  if (simpan) buka(simpan, true); else papar('pinForm');
})();
