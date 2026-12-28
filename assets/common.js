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
    const m = /^(bahasa-cina-tahun-[36]|bahasa-inggeris-tahun-[36]|english-tingkatan-2)-unit-(\d+)-hari-(\d)$/.exec(id || '');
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

  window.KUIZ = { SITE, LAIN, decorateHero, subjectOf, levelOf, store, currentKid, bestKey,
    api, getHistory, localHistory, sheetHistory, addLocalHistory, byQuiz, pctOf, fmtDate, folderOf, notaHari };
})();
