// Fungsi dikongsi oleh muka depan dan laman kuiz.
(function () {
  const SITE = window.SITE || {};
  const LAIN = { nama: 'Lain-lain', emoji: '📝', warna: '#a0826d' };

  // Matahari berputar + ikon terapung di bahagian .hero
  const SUN = `<svg class="sun" viewBox="-100 -100 200 200" aria-hidden="true">
    <g fill="#ffd166">${Array.from({ length: 12 }, (_, i) =>
      `<rect x="-7" y="-96" width="14" height="30" rx="7" transform="rotate(${i * 30})"/>`).join('')}</g>
    <circle r="56" fill="#ffc145"/><circle r="56" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="6"/>
  </svg>`;
  const FLOATS = [['⭐', 8, 16], ['✏️', 90, 72], ['📚', 5, 74], ['💡', 80, 10], ['🎈', 93, 42], ['✨', 3, 42]];

  function decorateHero() {
    document.querySelectorAll('.hero').forEach(hero => {
      const small = hero.classList.contains('small');
      hero.insertAdjacentHTML('afterbegin', SUN);
      FLOATS.slice(0, small ? 3 : FLOATS.length).forEach(([e, x, y], i) => {
        const s = document.createElement('span');
        s.className = 'float';
        s.textContent = e;
        s.style.left = x + '%';
        s.style.top = y + '%';
        s.style.animationDelay = (-i * 0.7) + 's';
        hero.prepend(s);
      });
    });
  }

  // Subjek kuiz: tajuk bermula dengan salah satu awalan subjek (diikuti ruang/tanda, bukan huruf).
  function subjectOf(title) {
    const t = String(title || '').toLowerCase().trim();
    // Subjek pertandingan yang dikenali daripada kurungan, cth "Sains Tahun 3 (Kancil Alpha Set 1)" → Kancil Science.
    const p = ((t.match(/\(([^)]*)\)\s*$/) || [])[1] || '').trim();
    const khas = p && (SITE.SUBJEK || []).find(s => (s.kurungan || []).some(k => p.startsWith(k.toLowerCase())));
    if (khas) return khas;
    return (SITE.SUBJEK || []).find(s => (s.awalan || [s.nama]).some(a => {
      a = a.toLowerCase();
      return t.startsWith(a) && !/[a-z]/.test(t.charAt(a.length));
    })) || LAIN;
  }

  // Tahap kuiz daripada tajuk: "… Tingkatan 2 …" atau "… Tahun 6 …". null jika tiada.
  // Jika tajuk tiada "Tingkatan/Tahun", cuba kata kunci dalam SITE.KATA_TAHAP (cth Kangaroo "Benjamin").
  function levelOf(title) {
    const t = String(title || '');
    const m = t.match(/\b(Tingkatan|Tahun)\s*(\d)\b/i);
    if (m) return m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase() + ' ' + m[2];
    const kata = Object.keys(SITE.KATA_TAHAP || {}).sort((a, b) => b.length - a.length)
      .find(k => new RegExp('(^|[^a-z-])' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^a-z-])', 'i').test(t));
    return kata ? SITE.KATA_TAHAP[kata] : null;
  }

  // Folder (unit/bab/topikal) bagi satu kuiz, daripada tajuknya. Contoh:
  //  "Sejarah Tingkatan 2 (3.1-3.2)" → Bab 3   "Matematik Tahun 3 (Unit 2 Bahagian 4)" → Unit 2
  //  "Kangaroo Benjamin 2021 Set 2" → Kertas 2021   "Kangaroo Cadet Topikal 3 …" → Topikal
  // { nama, susun } – susun untuk menyusun folder (nombor dahulu).
  function folderOf(title, id) {
    const khas = id && (SITE.FOLDER || {})[id];
    if (khas) {
      const m = khas.match(/^(Unit|Bab|Tema|Topik)\s+(\d+)$/i);
      return m ? { nama: khas, susun: [1, m[1], +m[2]] }
        : { nama: khas, susun: [khas === 'Pemahaman' ? 2 : 8, khas, 0] };
    }
    const t = String(title || '');
    const p = (t.match(/\(([^)]*)\)\s*$/) || [])[1];
    if (p != null) {
      let m;
      if ((m = p.match(/^\s*(Unit|Bab|Tema|Topik|Chapter)\s*(\d+)/i))) {
        const w = m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase();
        return { nama: (w === 'Chapter' ? 'Bab' : w) + ' ' + m[2], susun: [1, w, +m[2]] };
      }
      if ((m = p.match(/^\s*(\d+)\./))) return { nama: 'Bab ' + m[1], susun: [1, 'Bab', +m[1]] };
      if (/^\s*Pemahaman/i.test(p)) return { nama: 'Pemahaman', susun: [2, 'Pemahaman', 0] };
      if ((m = p.match(/^\s*Kancil\s+([a-z]+)/i))) return { nama: m[1], susun: [2, m[1], 0] }; // Alpha, Beta…
      if (/^\s*Kancil/i.test(p)) return { nama: 'Kancil Science', susun: [2, 'Kancil', 0] };
      return { nama: 'Lain-lain', susun: [9, '', 0] };
    }
    const k = t.match(/^Kangaroo\s+(?:Pre-Ecolier|Ecolier|Benjamin|Cadet|Junior|Student)\s+(.*)$/i);
    if (k) {
      const r = k[1];
      let m;
      if ((m = r.match(/^(\d{4})\b/))) return { nama: 'Kertas ' + m[1], susun: [3, 'Kertas', +m[1]] };
      for (const [w, n] of [['Diagnostik', 1], ['Topikal', 2], ['Berperingkat', 3], ['Simulasi', 4]]) {
        if (new RegExp('\\b' + w + '\\b', 'i').test(r)) return { nama: w, susun: [2, '', n] };
      }
    }
    return { nama: 'Lain-lain', susun: [9, '', 0] };
  }

  // Kuiz ikut hari (Bahasa Cina, English): "bahasa-cina-tahun-3-unit-01-hari-2" → nota Unit 1 Hari 2. null jika bukan.
  function notaHari(id) {
    const m = /^([a-z-]+-(?:tahun-[36]|tingkatan-2))-(?:unit|bab|tema)-(\d+)-hari-(\d)$/.exec(id || '');
    return m ? { url: 'nota.html?id=' + m[1] + '&bab=' + +m[2] + '&hari=' + m[3], hari: +m[3] } : null;
  }

  // Simpanan pelayar: hanya untuk kemudahan (anak dipilih, markah terbaik).
  const store = {
    get(k) { try { return localStorage.getItem('kuiz.' + k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem('kuiz.' + k, v); } catch (e) { /* abaikan */ } },
    del(k) { try { localStorage.removeItem('kuiz.' + k); } catch (e) { /* abaikan */ } }
  };

  function currentKid() {
    const name = store.get('anak');
    return (SITE.ANAK || []).find(k => k.nama === name) || null;
  }

  function bestKey(quizId, nama) {
    return 'best.' + quizId + '.' + String(nama || '').trim().toLowerCase();
  }

  // Panggil Web App Google Sheet (config.js).
  async function api(body) {
    const url = (window.KUIZ_CONFIG || {}).APPS_SCRIPT_URL;
    if (!url) throw new Error('APPS_SCRIPT_URL kosong');
    const res = await fetch(url, {
      method: 'POST',
      // text/plain mengelakkan semakan CORS tambahan oleh Apps Script.
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body)
    });
    return res.json();
  }

  /* ---------- Rekod markah setiap anak ----------
     Sumber utama: tab Markah di Google Sheet (sama di semua peranti).
     Salinan dalam peranti ini digunakan jika Sheet tidak dapat dihubungi. */
  const histKey = n => 'sejarah.' + String(n || '').trim().toLowerCase();
  function localHistory(nama) {
    try { return JSON.parse(store.get(histKey(nama)) || '[]'); } catch (e) { return []; }
  }
  function addLocalHistory(nama, rec) {
    const h = localHistory(nama).filter(r => !(r.quizId === rec.quizId && r.attempt === rec.attempt));
    h.push(rec);
    store.set(histKey(nama), JSON.stringify(h.slice(-500)));
  }
  // → { items: [{quizId, title, attempt, score, total, pct, at}], source: 'sheet' | 'local' }
  // Rekod terakhir dari Sheet bagi seorang anak: { masa, items }, disimpan supaya Papan Misi terus terpapar. null jika tiada.
  const sheetKey = n => 'sheet.' + String(n || '').trim().toLowerCase();
  function sheetHistory(nama) {
    try { const s = JSON.parse(store.get(sheetKey(nama))); return s && Array.isArray(s.items) ? s : null; } catch (e) { return null; }
  }
  async function getHistory(nama, quizId) {
    const masa = new Date().toISOString();
    try {
      const r = await api({ action: 'history', nama: nama, quizId: quizId || '' });
      if (r && r.ok && Array.isArray(r.items)) {
        if (!quizId) store.set(sheetKey(nama), JSON.stringify({ masa, items: r.items }));
        return { items: r.items, source: 'sheet' };
      }
    } catch (e) { /* guna salinan peranti */ }
    const items = localHistory(nama).filter(r => !quizId || r.quizId === quizId);
    return { items: items, source: 'local' };
  }
  // Kumpul ikut kuiz, cubaan disusun 1, 2, 3…
  function byQuiz(items) {
    const m = new Map();
    items.forEach(r => { if (!m.has(r.quizId)) m.set(r.quizId, []); m.get(r.quizId).push(r); });
    m.forEach(a => a.sort((x, y) => (x.attempt - y.attempt) || String(x.at).localeCompare(String(y.at))));
    return m;
  }
  const pctOf = r => r.total ? Math.round(r.score / r.total * 100) : 0;
  // Tarikh cubaan, contoh "25 Nov 2026, 8:15 PG" (atau "25 Nov" jika ringkas). '' jika tiada.
  function fmtDate(at, ringkas) {
    const d = new Date(at);
    if (!at || isNaN(d)) return '';
    return d.toLocaleString('ms-MY', ringkas ? { day: 'numeric', month: 'short' }
      : { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  }

  /* ---------- Tanda misi dan nota yang dibaca ----------
     Disimpan dalam tab Draf (QuizId "papan-misi"): { d: { hari: huruf }, n: { hari: [kunci nota] } }.
     Huruf: 1/2 tugasan buku, p piano, b baca buku, x/y nota subjek 1/2 hari itu. n hanya 8 hari terakhir. */
  const ID_TANDA = 'papan-misi';
  const kunciHari = t => new Date(new Date(t).getTime() + 8 * 36e5).toISOString().slice(0, 10); // waktu Malaysia
  const hariIni = () => kunciHari(Date.now());
  const bacaJ = (k, lalai) => { try { return JSON.parse(store.get(k)) || lalai; } catch (e) { return lalai; } };
  const kD = n => 'misi.' + n.toLowerCase(), kN = n => 'misiNota.' + n.toLowerCase(), kTunggu = n => 'misiTunggu.' + n.toLowerCase();
  // ops: [hari, huruf, ada, kunci nota (jika ada)]
  function guna(s, ops) {
    ops.forEach(([hari, huruf, ada, nota]) => {
      if (huruf) {
        const h = new Set(s.d[hari] || '');
        if (ada) h.add(huruf); else h.delete(huruf);
        if (h.size) s.d[hari] = [...h].sort().join(''); else delete s.d[hari];
      }
      if (nota && ada && !(s.n[hari] || []).includes(nota)) s.n[hari] = (s.n[hari] || []).concat(nota);
    });
    const had = kunciHari(Date.now() - 7 * 864e5);
    Object.keys(s.n).forEach(h => { if (h < had) delete s.n[h]; });
    return s;
  }
  const simpanTanda = (nama, s) => { store.set(kD(nama), JSON.stringify(s.d)); store.set(kN(nama), JSON.stringify(s.n)); };
  const bacaTanda = nama => ({ d: bacaJ(kD(nama), {}), n: bacaJ(kN(nama), {}) });
  // Tambah tanda dalam peranti ini; panggil segerakTanda untuk menghantarnya.
  function tambahTanda(nama, op) {
    const s = guna(bacaTanda(nama), [op]);
    simpanTanda(nama, s);
    store.set(kTunggu(nama), JSON.stringify(bacaJ(kTunggu(nama), []).concat([op])));
    return s;
  }
  let giliran = Promise.resolve();
  // Baca tanda dari Sheet, tambah perubahan yang belum dihantar, kemudian simpan semula. → { d, n, awan }
  function segerakTanda(nama) {
    const kerja = async () => {
      const ops = bacaJ(kTunggu(nama), []);
      try {
        const r = await api({ action: 'loadDraft', quizId: ID_TANDA, nama: nama });
        if (!r.ok) throw new Error(r.error);
        let x = {};
        try { x = JSON.parse(r.data || '{}') || {}; } catch (e) { /* data rosak: mula semula */ }
        const s = guna({ d: x.d || {}, n: x.n || {} }, ops);
        if (ops.length) {
          const w = await api({ action: 'saveDraft', quizId: ID_TANDA, nama: nama, data: JSON.stringify(s) });
          if (!w.ok) throw new Error(w.error);
          store.set(kTunggu(nama), JSON.stringify(bacaJ(kTunggu(nama), []).slice(ops.length)));
        }
        guna(s, bacaJ(kTunggu(nama), []));
        simpanTanda(nama, s);
        return Object.assign(s, { awan: true });
      } catch (e) {
        return Object.assign(bacaTanda(nama), { awan: false });
      }
    };
    giliran = giliran.then(kerja, kerja);
    return giliran;
  }
  /* ---------- Jawapan setiap cubaan (untuk "Lihat semula") ----------
     Disimpan dalam peranti dan dalam tab Draf (QuizId "semakan.<id kuiz>"): { c: [{ n: cubaan, j: jawapan, k: kunci, s: cap soalan, at }] }. */
  const kJ = (id, n) => 'semakan.' + id + '.' + String(n || '').trim().toLowerCase();
  const gabungJ = (a, b) => {
    const m = new Map();
    a.concat(b).forEach(x => { if (x && x.j) m.set(x.n + '|' + x.j, x); });
    return [...m.values()].sort((x, y) => x.n - y.n || String(x.at).localeCompare(String(y.at))).slice(-20);
  };
  const bacaJawapan = (id, nama) => bacaJ(kJ(id, nama), {}).c || [];
  // Cap soalan: berubah jika soalan atau pilihan kuiz diubah.
  const capKuiz = quiz => cap(quiz.questions.map(q => [q.q].concat(q.options).join('|')).join('\n'));
  function cap(t) {
    let h = 5381;
    for (let i = 0; i < t.length; i++) h = (h * 33 + t.charCodeAt(i)) % 4294967296;
    return h.toString(36);
  }
  // Gabung jawapan peranti ini dengan Google Sheet; hantar yang belum ada di sana. → senarai cubaan
  async function segerakJawapan(id, nama) {
    const sini = bacaJawapan(id, nama);
    try {
      const r = await api({ action: 'loadDraft', quizId: 'semakan.' + id, nama: nama });
      if (!r.ok) throw new Error(r.error);
      let awan = [];
      try { awan = (JSON.parse(r.data || '{}') || {}).c || []; } catch (e) { /* data rosak */ }
      const semua = gabungJ(awan, bacaJawapan(id, nama)), data = JSON.stringify({ c: semua });
      store.set(kJ(id, nama), data);
      if (semua.length > awan.length) await api({ action: 'saveDraft', quizId: 'semakan.' + id, nama: nama, data: data });
      return semua;
    } catch (e) { return sini; }
  }
  // Jawapan sebelum 30 Dis 2026: tab Draf, QuizId "semakan-lama" (formula yang membaca tab Markah): "id|cubaan|jawapan;…".
  // quizzes/arkib/lama.json: id → { cap jawapan: cap soalan yang dijawab }.
  async function jawapanLama(id, nama) {
    const k = 'semakanLama.' + String(nama).trim().toLowerCase();
    try {
      let t = store.get(k);
      if (!t) {
        const r = await api({ action: 'loadDraft', quizId: 'semakan-lama', nama: nama });
        t = (r.ok && r.data) || '';
        if (/^[a-z0-9._-]+\|\d+\|[A-E-]+(;|$)/.test(t)) store.set(k, t); else return [];
      }
      const punya = t.split(';').map(x => x.split('|')).filter(x => x[0] === id);
      if (!punya.length) return [];
      const m = (await fetch('quizzes/arkib/lama.json').then(r => r.ok ? r.json() : {}))[id] || {};
      return punya.map(x => ({ n: +x[1], j: x[2], k: '', s: m[cap(x[2])] || '', at: '' })).filter(x => x.s);
    } catch (e) { return []; }
  }
  function simpanJawapan(id, nama, rekod) {
    store.set(kJ(id, nama), JSON.stringify({ c: gabungJ(bacaJawapan(id, nama), [rekod]) }));
    return segerakJawapan(id, nama);
  }
  // Nota bagi satu kuiz, daripada nota/peta-kuiz.json (alat/peta_nota.py). null jika kuiz itu tiada nota.
  let petaJanji = null;
  const petaNota = () => petaJanji = petaJanji || fetch('nota/peta-kuiz.json').then(r => r.ok ? r.json() : {}).catch(() => ({}));
  function notaDari(peta, qid) {
    const p = peta[qid], h = notaHari(qid);
    if (!p) return null;
    return { url: h ? h.url : 'nota.html?id=' + encodeURIComponent(p[0]) + '&bab=' + p[1],
      kunci: p[0] + '|' + p[1] + (h ? '|' + h.hari : ''), tajuk: h ? 'Hari ' + h.hari : p[2] };
  }
  // Nota rujukan setiap soalan untuk kuiz bercampur topik (Kangaroo, Kancil, karangan, pemahaman): nota/peta-rujuk.json.
  // Hanya untuk butang "Rujuk nota"; tidak mengunci kuiz dan tidak dikira dalam misi. Memulangkan i -> nota, atau null.
  async function rujukan(qid) {
    const d = await fetch('nota/peta-rujuk.json?v=20270102c').then(r => r.ok ? r.json() : {}).catch(() => ({}));
    const p = (d.kuiz || {})[qid];
    return p ? i => {
      const n = Array.isArray(p[1]) ? p[1][i] : p[1];
      return n ? { url: 'nota.html?id=' + encodeURIComponent(p[0]) + '&bab=' + n, tajuk: ((d.nota || {})[p[0]] || {})[n] || '' } : null;
    } : null;
  }
  // Nota ini sudah dibaca hari ini? (Bahasa ikut hari: membaca "Semua" juga dikira.)
  function notaDibaca(n, kunci) {
    const a = (n || {})[hariIni()] || [];
    return a.includes(kunci) || a.includes(kunci.split('|').slice(0, 2).join('|'));
  }

  window.KUIZ = { kunciHari, hariIni, bacaTanda, tambahTanda, segerakTanda, petaNota, notaDari, notaDibaca, rujukan,
    bacaJawapan, segerakJawapan, simpanJawapan, jawapanLama, capKuiz,
    SITE, LAIN, decorateHero, subjectOf, levelOf, store, currentKid, bestKey,
    api, getHistory, localHistory, sheetHistory, addLocalHistory, byQuiz, pctOf, fmtDate, folderOf, notaHari };
})();
