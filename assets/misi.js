// Papan Misi: jadual harian, bintang dan kemajuan ke sasaran.
// Misi kuiz siap secara automatik daripada tab Markah. Piano dan baca buku ditanda sendiri dan disimpan
// dalam tab Draf (QuizId "papan-misi"), supaya sama di semua peranti.
(function () {
  const { SITE, LAIN, decorateHero, subjectOf, levelOf, folderOf, store, currentKid, api, getHistory, localHistory, sheetHistory, byQuiz, pctOf,
    kunciHari, hariIni, bacaTanda, tambahTanda, segerakTanda, petaNota, notaDari, notaDibaca } = window.KUIZ;
  const C = window.MISI;
  const $ = id => document.getElementById(id);
  const HARI = ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'];
  const MAIN_MAIN = 15;            // bawah peratus ini dianggap tidak dijawab betul-betul; tidak masuk purata
  let kuiz = null, sejarah = [], sumber = '', tanda = {}, awan = true, pilih = '', urutan = 0, kemas = false;

  decorateHero();
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  /* ---------- Tarikh (waktu Malaysia, UTC+8) ---------- */
  const tambah = (k, n) => new Date(Date.parse(k + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  const namaHari = k => HARI[new Date(k + 'T00:00:00Z').getUTCDay()];
  const isnin = k => tambah(k, -((new Date(k + 'T00:00:00Z').getUTCDay() + 6) % 7));
  const subjek = n => (SITE.SUBJEK || []).find(s => s.nama === n) || LAIN;

  /* ---------- Tanda piano/buku/nota (disimpan oleh common.js) ---------- */
  let nota = {}, peta = null;       // nota yang dibaca setiap hari; peta kuiz → nota
  const ambilTanda = s => { tanda = s.d; nota = s.n; };
  const segerak = nama => segerakTanda(nama).then(s => { if ((currentKid() || {}).nama === nama) { awan = s.awan; ambilTanda(s); } });
  function togol(hari, huruf) {
    const nama = currentKid().nama;
    const ada = !(tanda[hari] || '').includes(huruf);
    ambilTanda(tambahTanda(nama, [hari, huruf, ada]));
    render();
    segerak(nama).then(() => { if ((currentKid() || {}).nama === nama) render(); });
  }

  /* ---------- Kira misi satu hari ---------- */
  // Kiraan yang diulang banyak kali (setiap hari x setiap subjek) disimpan; dikosongkan apabila senarai kuiz berubah.
  // Tanpa ini setiap kuiz dibandingkan dengan semua kuiz lain dan paparan menjadi sangat perlahan.
  let ingat = new Map(), ingatKuiz = null;
  function sekali(kunci, kira) {
    if (ingatKuiz !== kuiz) { ingat = new Map(); ingatKuiz = kuiz; }
    if (!ingat.has(kunci)) ingat.set(kunci, kira());
    return ingat.get(kunci);
  }
  // Senarai kuiz mengikut subjek dan tahap anak yang dipilih.
  const kuizAnak = n => (sekali('ikut subjek', () => {
    const m = new Map();
    (kuiz || []).forEach(q => { const k = subjectOf(q.title).nama + '|' + levelOf(q.title); if (!m.has(k)) m.set(k, []); m.get(k).push(q); });
    return m;
  }).get(n + '|' + currentKid().tahap) || []);
  // Anak yang mendapat satu karangan setiap hari (C.KARANGAN_HARIAN).
  const harian = n => { const h = (C.KARANGAN_HARIAN || {})[(currentKid() || {}).nama]; return h && (!n || h.subjek === n) ? h : null; };
  // Karangan bagi satu subjek: senarai KARANGAN, kemudian kuiz "(Karangan …)" baharu pada tahap anak itu, terbaru dahulu.
  const karanganAnak = n => sekali('karangan|' + currentKid().nama + '|' + n, () => kiraKarangan(n));
  function kiraKarangan(n) {
    const a = ((C.KARANGAN || {})[currentKid().nama] || {})[n] || [], ada = new Set(a.map(x => x.id));
    const lain = kuizAnak(n).filter(q => !ada.has(q.id) && C.KARANGAN_BARU && q.createdAt && kunciHari(q.createdAt) >= C.KARANGAN_BARU &&
      /\(\s*Karangan\b/i.test(q.title))
      .map(q => ({ id: q.id, tajuk: q.title, auto: true, dari: kunciHari(q.createdAt), kuizSahaja: true }));
    if (harian(n)) return a.concat(lain).sort((x, y) => (x.hal || 999) - (y.hal || 999));   // satu hari satu: ikut muka surat buku
    return a.concat(lain).sort((x, y) => String(y.dari || '').localeCompare(String(x.dari || '')));
  }
  // Kuiz karangan auto hanya untuk misi "Salin dan baca karangan", bukan misi web.
  const karanganAuto = (n, id) => karanganAnak(n).some(x => x.auto && x.id === id);
  // Rekod lulus yang paling awal bagi satu kuiz: bintang diberi pada hari itu sahaja.
  const lulusAwal = id => sejarah.filter(r => r.quizId === id && r.hari && r.pct >= C.SELESAI_MIN)
    .sort((a, b) => new Date(a.at) - new Date(b.at))[0] || null;
  const kolamSubjek = n => sekali('kolam|' + currentKid().nama + '|' + n, () => kuizAnak(n).filter(q => !karanganAuto(n, q.id)));
  // Semua kuiz subjek ini (yang terbit sebelum hari itu) sudah dijawab sebelum hari itu?
  function habis(n, hari) {
    const sudah = new Set(sejarah.filter(r => r.hari && r.hari < hari).map(r => r.quizId));
    // Tiada kuiz yang terbit sebelum hari itu (contohnya kuiz lama sudah diganti): bukan "habis".
    const p = kolamSubjek(n).filter(q => !q.createdAt || kunciHari(q.createdAt) < hari);
    return p.length > 0 && p.every(q => sudah.has(q.id));
  }
  function misiHari(hari) {
    const j = ((C.JADUAL || {})[currentKid().nama] || {})[namaHari(hari)];
    if (!j) return null;
    const hariItu = sejarah.filter(r => r.hari === hari);
    const misiKuiz = n => {
      const semuaCuba = hariItu.filter(r => r.subjek === n && !karanganAuto(n, r.quizId));
      // Bintang hanya untuk cubaan pertama. Jika tiada lagi kuiz baharu, ulangan dikira tetapi 1 bintang sahaja.
      const ulang = habis(n, hari) && !semuaCuba.some(r => r.pertama);
      const cuba = ulang ? semuaCuba : semuaCuba.filter(r => r.pertama);
      const terbaik = cuba.slice().sort((a, b) => b.pct - a.pct)[0] || null;
      const siap = !!terbaik && terbaik.pct >= C.SELESAI_MIN;
      return { jenis: 'kuiz', nama: n, terbaik, siap, ulang, latihan: !ulang && !cuba.length && semuaCuba.length > 0,
        bintang: siap ? (!ulang && terbaik.pct >= C.SASARAN ? 2 : 1) : 0, maks: ulang ? 1 : 2 };
    };
    const senarai = [j[0], j[1]].map(misiKuiz);
    const t = tanda[hari] || '';
    const tg = (huruf, emoji, nama, n, lain) => Object.assign({ jenis: 'tanda', huruf, emoji, nama, siap: t.includes(huruf),
      bintang: t.includes(huruf) ? n : 0, maks: n }, lain);
    if (!baharu(hari)) {
      // Peraturan lama (sebelum C.BARU): tidak diubah supaya bintang yang sudah dikumpul kekal sama.
      senarai.push(tg('p', '🎹', 'Piano', 1), tg('b', '📖', 'Baca ' + j[2], 1));
      const siap = senarai.filter(m => m.siap).length, semua = siap === senarai.length;
      return { senarai, siap, semua, bonus: 2, bintang: senarai.reduce((n, m) => n + m.bintang, 0) + (semua ? 2 : 0) };
    }
    // Peraturan baharu: nota dan kuiz di web 2 ⭐, tugasan buku 1 ⭐ (setiap subjek), piano 1 ⭐, baca buku 1 ⭐.
    const B = C.BINTANG, baru = [];
    const tgKarangan = (huruf, n) => {
      const k = (C.KERJA || {})[(C.PILIHAN || []).includes(n) ? 'bahasa' : 'lain'];
      const kj = tg(huruf, k.emoji, n + ': ' + k.nama, B.kerja, { ket: k.ket, subjek: n });
      const lulus = karanganAnak(n).filter(x => x.auto && (!x.dari || x.dari <= hari)).map(x => lulusAwal(x.id));
      const kini = lulus.find(r => r && r.hari === hari);
      if (kini) Object.assign(kj, { auto: true, siap: true, bintang: B.kerja, pct: kini.pct });
      else if (lulus.some(r => !r || r.hari > hari)) kj.auto = true;   // karangan belum lulus: tunggu kuiz
      kj.manual = t.includes(kj.huruf);
      return kj;
    };
    senarai.forEach((m, i) => {
      m.maks = B.web;
      if (pisah(hari) && adaNota(m.nama)) {
        // Nota 1 ⭐, kuiz 1 ⭐. Bintang kuiz diberi hanya selepas nota hari itu dibaca.
        m.pisah = true;
        m.nota = t.includes('xy'[i]);
        m.kuiz = m.siap;
        m.siap = m.nota && m.kuiz;
        m.maks = B.nota + B.kuiz;
        m.bintang = (m.nota ? B.nota : 0) + (m.siap ? B.kuiz : 0);
      } else m.bintang = m.siap ? B.web : 0;
      const gk = (C.GANTI_KERJA || {})[m.nama];
      if (gk && hari >= gk.dari) {
        // Tugasan buku subjek ini diganti dengan kuiz web subjek lain (cth Kangaroo Math → Kancil Science).
        // Tanda "Dah siap" yang sudah dibuat sebelum pertukaran masih dikira.
        const kz = misiKuiz(gk.subjek);
        kz.maks = B.kerja;
        kz.buku = !kz.siap && t.includes(String(i + 1));
        kz.siap = kz.siap || kz.buku;
        kz.bintang = kz.siap ? B.kerja : 0;
        baru.push(m, kz);
        return;
      }
      baru.push(m, tgKarangan(String(i + 1), m.nama));
    });
    // Satu hari satu karangan: tambah pada hari yang subjek itu tiada dalam jadual.
    const kh = harian();
    if (kh && hari >= kh.dari && !senarai.some(m => m.nama === kh.subjek)) { const kj = tgKarangan('k', kh.subjek); if (kj.auto) baru.push(kj); }
    // Anak dalam C.BUKU_AUTO: karangan subjek itu yang siap hari ini turut menyiapkan misi baca buku.
    const bk = tg('b', '📖', 'Baca ' + j[2], B.buku), ba = (C.BUKU_AUTO || {})[currentKid().nama];
    if (ba && ba.buku === j[2] && hari >= ba.dari) {
      bk.ikut = ba.subjek;
      if (baru.some(m => m.jenis === 'tanda' && m.subjek === ba.subjek && m.pct != null)) Object.assign(bk, { ikutSiap: true, siap: true, bintang: B.buku });
    }
    baru.push(tg('p', '🎹', 'Piano', B.piano), bk);
    const siap = baru.filter(m => m.siap).length, semua = siap === baru.length;
    return { senarai: baru, siap, semua, bonus: B.bonus, bintang: baru.reduce((n, m) => n + m.bintang, 0) + (semua ? B.bonus : 0) };
  }
  const baharu = hari => !!C.BARU && hari >= C.BARU;
  const pisah = hari => baharu(hari) && !!C.PISAH && hari >= C.PISAH;
  const adaNota = n => !(C.TANPA_NOTA || []).includes(n);
  function jumlah() {
    let n = 0, runtun = 0;
    const kini = hariIni();
    for (let h = C.MULA; h <= kini; h = tambah(h, 1)) {
      const m = misiHari(h);
      if (!m) continue;
      n += m.bintang;
      if (m.semua) runtun++; else if (h !== kini) runtun = 0;   // hari ini belum tamat: jangan putuskan runtun
    }
    return { n, runtun };
  }

  /* ---------- Cadangan kuiz ---------- */
  // Kuiz buku teks = folder Unit/Tema/Bab. Selebihnya ialah karangan dan kefahaman yang dimuat naik.
  const bukuTeks = q => folderOf(q.title, q.id).susun[0] === 1;
  function cadang(namaSubjek, ulang, tapis) {
    const susun = q => { const f = folderOf(q.title, q.id); 
      // Kancil: topikal dahulu, kemudian set kertas, akhir sekali simulasi penuh.
      const kc = /\(Kancil \w+ (Topikal|Set|Simulasi)\b/i.exec(q.title);
      if (kc) return [2, '', ['topikal', 'set', 'simulasi'].indexOf(kc[1].toLowerCase())];
      return f.nama === 'Simulasi' ? [4, '', 0] : f.susun; };
    const kolam = kolamSubjek(namaSubjek).filter(tapis || (() => true))
      .map(q => ({ q, s: susun(q) }))
      .sort((a, b) => a.s[0] - b.s[0] || String(a.s[1]).localeCompare(String(b.s[1])) || a.s[2] - b.s[2] ||
        a.q.title.localeCompare(b.q.title, 'ms', { numeric: true })).map(x => x.q);
    const mb = ((C.MULA_BAB || {})[currentKid().nama] || {})[namaSubjek];
    if (mb && hariIni() >= mb.dari) {
      // Bab sebelum bab permulaan dipindahkan ke hujung senarai.
      const awal = q => +((/^(?:Bab|Unit|Tema) (\d+)$/.exec(folderOf(q.title, q.id).nama) || [])[1] || mb.bab) < mb.bab;
      kolam.splice(0, kolam.length, ...kolam.filter(q => !awal(q)), ...kolam.filter(awal));
    }
    const akhir = new Map();
    byQuiz(sejarah).forEach((a, id) => akhir.set(id, a[a.length - 1]));
    const hari = hariIni();
    const lemah = kolam.filter(q => akhir.has(q.id) && akhir.get(q.id).pct < C.SASARAN)
      .sort((a, b) => (akhir.get(b.id).hari === hari) - (akhir.get(a.id).hari === hari) || akhir.get(a.id).pct - akhir.get(b.id).pct)[0];
    const baharu = kolam.find(q => !akhir.has(q.id));
    const out = [];
    if (baharu) out.push([baharu, 'Kuiz baharu, ' + baharu.questionCount + ' soalan']);
    // Hanya kuiz yang memberi bintang dipaparkan: ulangan memberi bintang hanya apabila semua kuiz subjek itu sudah dijawab.
    if (!ulang) return out;
    if (lemah) out.push([lemah, 'Baiki markah ' + akhir.get(lemah.id).pct + '%']);
    if (!out.length && kolam.length) out.push([kolam.slice().sort((a, b) => String((akhir.get(a.id) || {}).at || '').localeCompare(String((akhir.get(b.id) || {}).at || '')))[0], 'Ulang kaji']);
    return out;
  }

  // Karangan dan kefahaman yang belum dijawab, terbaru dahulu.
  function karanganBaharu(namaSubjek) {
    const sudah = new Set(sejarah.map(r => r.quizId));
    return kolamSubjek(namaSubjek).filter(q => !bukuTeks(q) && !sudah.has(q.id))
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
      .map(q => [q, (q.createdAt ? (kunciHari(q.createdAt) > tambah(hariIni(), -7) ? '🆕 ' : '') + 'Dimuat naik ' + tarikhRingkas(kunciHari(q.createdAt)) + ', ' : '') + q.questionCount + ' soalan']);
  }

  /* ---------- Paparan ---------- */
  const BULAN = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogos', 'Sep', 'Okt', 'Nov', 'Dis'];
  const tarikhRingkas = k => +k.slice(8) + ' ' + BULAN[k.slice(5, 7) - 1];
  const sudahJawab = id => sejarah.some(r => r.quizId === id);
  // Pautan nota di atas kuiz (sekali sahaja bagi setiap nota dalam satu kad misi).
  function pautanNota(url, tajuk, dibaca, kuizId) {
    const b = el('a', 'tg-nota' + (dibaca ? ' dibaca' : ''), (dibaca ? '✅ Nota ' : '📖 Baca nota ') + tajuk + (dibaca ? ' sudah dibaca' : ' dahulu'));
    b.href = url + (kuizId ? '&kuiz=' + encodeURIComponent(kuizId) : '');
    b.dataset.nota = url;
    return b;
  }
  function pautanKuiz(k, senarai, t, kad) {
    const br = baharu(pilih), kunciKad = t.pisah && C.NOTA_DAHULU;
    senarai.forEach(([q, ket]) => {
      const n = peta && notaDari(peta, q.id), dibaca = !!n && notaDibaca(nota, n.kunci);
      if (n && (br || notaHari(q.id)) && ![...kad.querySelectorAll('.tg-nota')].some(x => x.dataset.nota === n.url)) k.append(pautanNota(n.url, n.tajuk, dibaca, q.id));
      // Kunci: cubaan pertama perlu nota kuiz itu; kuiz tanpa nota sendiri perlu mana-mana nota subjek ini.
      const kunci = kunciKad && (!sudahJawab(q.id) || t.ulang) && !(n ? dibaca : t.nota);
      const l = el(kunci ? 'span' : 'a', kunci ? 'tg-kunci' : null, (kunci ? '🔒 ' : '') + q.title);
      if (!kunci) l.href = 'quiz.html?id=' + encodeURIComponent(q.id);
      l.append(el('small', null, kunci ? 'Baca nota dahulu untuk buka kuiz ini' : ket));
      k.append(l);
    });
  }
  // Nota pertama subjek ini: digunakan jika tiada kuiz dalam kad itu yang mempunyai nota.
  const notaSubjek = n => Object.keys(peta || {}).filter(id => subjectOf(peta[id][0].replace(/-/g, ' ')).nama === n && levelOf(peta[id][0].replace(/-/g, ' ')) === currentKid().tahap)
    .map(id => notaDari(peta, id))[0];
  // BM, BI dan BC: anak memilih kuiz buku teks atau karangan. Mana-mana satu menyiapkan misi.
  function pilihanKuiz(k, t, kad) {
    const baharu = karanganBaharu(t.nama), papar = 3;
    const kump = [
      ['📘 Kuiz buku teks', cadang(t.nama, t.ulang, bukuTeks), []],
      ['✍️ Karangan dan kefahaman', baharu.length ? baharu.slice(0, papar) : cadang(t.nama, t.ulang, q => !bukuTeks(q)), baharu.slice(papar)]
    ].filter(x => x[1].length);
    if (!kump.length) return 0;
    if (kump.length > 1) k.append(el('p', 'tg-pilih', 'Pilih satu sahaja:'));
    kump.forEach(([tajuk, senarai, lagi]) => {
      const g = el('div', 'tg-g');
      g.append(el('b', null, tajuk));
      k.append(g);
      pautanKuiz(g, senarai, t, kad);
      if (lagi.length) {
        const d = el('details'), dk = el('div', 'tg-k');
        d.append(el('summary', null, 'Lagi ' + lagi.length + ' pilihan'), dk);
        pautanKuiz(dk, lagi, t, kad);
        g.append(d);
      }
    });
    return kump.length;
  }
  /* ---------- Kuiz yang sudah dijawab: kekal dalam papan untuk ulang kaji ---------- */
  const pautanSemak = r => 'quiz.html?id=' + encodeURIComponent(r.quizId) + '&semak=1&cubaan=' + r.attempt;
  function barisJawab(r) {
    const d = el('div', 'ul-b'), a = el('div', 'ul-a'), salah = r.jumlah - r.betul;
    const lihat = el('a', 'ul-l', salah > 0 ? '👀 Lihat ' + salah + ' kesilapan' : '👀 Lihat semula');
    lihat.href = pautanSemak(r);
    const jawab = el('a', null, '🔁 Jawab semula');
    jawab.href = 'quiz.html?id=' + encodeURIComponent(r.quizId);
    [lihat, jawab].forEach(x => x.setAttribute('aria-label', x.textContent.slice(3) + ': ' + r.title));
    a.append(lihat, jawab);
    d.append(el('b', null, r.title), el('small', null, (r.hari ? tarikhRingkas(r.hari) + ' · ' : '') + r.betul + '/' + r.jumlah + ' betul · ' + r.pct + '%'), a);
    return d;
  }
  // Cubaan terakhir bagi setiap kuiz dalam senarai rekod, terbaru dahulu. Kuiz yang sudah dibuang dari web tidak dipaparkan.
  function terakhir(rekod) {
    const ada = sekali('id kuiz', () => new Set((kuiz || []).map(q => q.id)));
    return [...byQuiz(rekod.filter(r => ada.has(r.quizId))).values()].map(a => a[a.length - 1])
      .sort((a, b) => new Date(b.at) - new Date(a.at));
  }
  function kotakJawab(rekod) {
    const a = terakhir(rekod);
    if (!a.length) return null;
    const k = el('div', 'ul');
    k.append(el('p', 'ul-t', '📚 Sudah dijawab, untuk ulang kaji'), ...a.map(barisJawab));
    return k;
  }
  function renderLama() {
    const box = $('lama'), a = terakhir(sejarah), m = new Map();
    box.innerHTML = '';
    if (!a.length) { box.append(el('p', 'muted', 'Belum ada kuiz dijawab.')); return; }
    a.forEach(r => { if (!m.has(r.subjek)) m.set(r.subjek, []); m.get(r.subjek).push(r); });
    m.forEach((senarai, s) => {
      const d = el('details', 'ul-s'), salah = senarai.filter(r => r.betul < r.jumlah).length;
      const sm = el('summary', null, subjek(s).emoji + ' ' + s);
      sm.append(el('small', null, senarai.length + ' kuiz' + (salah ? ', ' + salah + ' ada kesilapan' : '')));
      d.append(sm, ...senarai.map(barisJawab));
      box.append(d);
    });
  }

  // Ikon anak: gambar (k.ikon) jika ada, jika tidak emoji.
  function ikonAnak(k) {
    const s = el('span', 'e', k.ikon || k.gerak ? null : k.emoji || '🙂');
    if (k.ikon) { const g = el('img', 'ikon-anak'); g.src = k.ikon; g.alt = ''; s.append(g); }
    else if (k.gerak) s.append(el('span', 'gerak-' + k.gerak, k.emoji));
    return s;
  }
  function renderKids() {
    const me = currentKid(), box = $('kids');
    box.innerHTML = '';
    (SITE.ANAK || []).forEach(k => {
      const b = el('button', 'kid' + (me && me.nama === k.nama ? ' active' : ''));
      b.type = 'button';
      b.setAttribute('aria-pressed', !!(me && me.nama === k.nama));
      b.append(ikonAnak(k), el('b', null, k.nama), el('small', null, k.tahap || ''));
      b.addEventListener('click', () => { store.set('anak', k.nama); pilih = ''; muat(); });
      box.append(b);
    });
    $('sapa').textContent = me ? 'Jom siapkan misi, ' + me.nama + '!' : 'Siapa yang ada misi hari ini?';
  }

  function renderNota() {
    const nota = [];
    if (kemas) nota.push('🔄 Mengemas kini bintang…');
    if (sumber === 'local') nota.push('Google Sheet tidak dapat dihubungi, jadi markah kuiz mungkin belum terkini.');
    if (!awan) nota.push('Tanda piano dan buku disimpan dalam peranti ini dahulu.');
    $('nota').textContent = nota.join(' ');
    $('nota').classList.toggle('hidden', !nota.length);
  }
  function render() {
    const kini = hariIni();
    if (!pilih) pilih = kini;
    const m = misiHari(kini);
    if (!m) { $('isi').classList.add('hidden'); $('tunggu').classList.remove('hidden'); $('tunggu').textContent = 'Belum ada jadual untuk nama ini dalam misi-data.js.'; return; }
    const { n, runtun } = jumlah();
    $('tunggu').classList.add('hidden');
    $('isi').classList.remove('hidden');
    $('ring').style.setProperty('--p', m.siap / m.senarai.length * 100);
    $('siap').textContent = m.siap + '/' + m.senarai.length;
    $('bintang').textContent = '⭐ ' + n;
    $('runtun').textContent = runtun ? '🔥 ' + runtun + ' hari penuh berturut-turut' : 'Siapkan semua ' + m.senarai.length + ' misi untuk mula 🔥';
    renderNota();

    const w = $('minggu');
    w.innerHTML = '';
    for (let i = 0; i < 7; i++) {
      const h = tambah(isnin(kini), i), x = misiHari(h), depan = h > kini, dikira = h >= C.MULA;
      const b = el('button', 'hari' + (dikira && x.semua ? ' penuh' : '') + (h === kini ? ' kini' : '') + (h === pilih ? ' pilih' : ''));
      b.type = 'button';
      b.append(namaHari(h).slice(0, 3), el('b', null, depan || !dikira ? '·' : x.semua ? '⭐' : String(x.siap)), el('small', null, depan || !dikira ? '' : x.siap + '/' + x.senarai.length));
      b.setAttribute('aria-label', namaHari(h) + (depan ? ', belum tiba' : dikira ? ', ' + x.siap + ' daripada ' + x.senarai.length + ' misi siap' : ''));
      b.setAttribute('aria-pressed', h === pilih);
      b.addEventListener('click', () => { pilih = h; render(); });
      w.append(b);
    }
    renderMisi(kini);
    renderHadiah(n);
    renderSasaran(kini);
    renderLama();
    if (m.semua && store.get('misiRaikan.' + currentKid().nama) !== kini) { store.set('misiRaikan.' + currentKid().nama, kini); konfeti(); }
  }

  function renderMisi(kini) {
    const m = misiHari(pilih), depan = pilih > kini, sebelum = pilih < C.MULA, box = $('misi');
    $('tajukHari').textContent = pilih === kini ? 'Misi hari ini, ' + namaHari(pilih) : 'Misi ' + namaHari(pilih);
    box.innerHTML = '';
    if (m.semua && !depan) box.append(el('p', 'm-nota', 'Semua misi siap!' + (m.bonus ? ' Bonus ' + '⭐'.repeat(m.bonus) + ' sudah ditambah.' : ' Hebat!')));
    m.senarai.forEach(t => {
      const d = el('div', 'tugas' + (t.siap ? ' siap' : ''));
      const a = el('div', 'tg-atas'), nm = el('div', 'tg-n');
      let ket;
      const br = baharu(pilih), berNota = adaNota(t.nama);
      if (t.auto) ket = t.pct != null ? 'Siap, kuiz karangan ' + t.pct + '%' : t.siap ? 'Siap'
        : pilih < kini ? 'Tidak dibuat' : 'Baca dan salin karangan, kemudian jawab kuiznya (' + C.SELESAI_MIN + '% ke atas). ' + '⭐'.repeat(t.maks) + ' dikira sendiri';
      else if (t.ikutSiap) ket = 'Siap sendiri, karangan ' + t.ikut + ' sudah siap';
      else if (t.ikut && !t.siap && pilih >= kini) ket = 'Siap sendiri selepas karangan ' + t.ikut + ' dibaca, disalin dan kuiznya lulus: ' + '⭐'.repeat(t.maks);
      else if (t.jenis === 'tanda') ket = t.siap ? 'Siap' : (t.ket ? t.ket + '. ' : '') + 'Tanda selepas siap' + (br ? ' untuk ' + '⭐'.repeat(t.maks) : '');
      else if (t.pisah && t.kuiz && !t.nota) ket = 'Kuiz sudah dijawab, ' + t.terbaik.pct + '%. ' + (pilih < kini ? 'Nota tidak dibaca' : 'Baca nota untuk dapat ' + '⭐'.repeat(t.maks));
      else if (t.buku) ket = 'Siap, latihan buku kerja';
      else if (t.siap) ket = 'Siap, ' + t.terbaik.pct + '%' + (t.ulang ? ' (ulangan)' : !br && t.terbaik.pct < C.SASARAN ? '. Capai ' + C.SASARAN + '% dalam kuiz baharu lain untuk satu lagi ⭐' : '');
      else if (t.terbaik) ket = 'Markah ' + t.terbaik.pct + '%. Perlu ' + C.SELESAI_MIN + '%, cuba kuiz ' + (t.ulang ? 'sekali lagi' : 'baharu lain');
      else if (t.latihan) ket = 'Ulangan tidak dikira. Jawab kuiz baharu';
      else if (pilih < kini) ket = t.nota ? 'Nota dibaca, kuiz tidak dijawab' : 'Tidak dibuat';
      else if (t.pisah) ket = t.nota ? 'Nota siap ⭐. Sekarang jawab satu kuiz untuk satu lagi ⭐' : 'Baca nota dahulu, kemudian jawab kuiz';
      else {
        const habisKuiz = t.ulang && !(pilih === kini && kolamSubjek(t.nama).some(q => !sejarah.some(r => r.quizId === q.id)));
        ket = br ? (habisKuiz ? 'Tiada kuiz baharu. ' + (berNota ? 'Baca nota, kemudian ulang' : 'Ulang') + ' satu kuiz'
          : (berNota ? 'Baca nota, kemudian jawab' : 'Jawab') + ' satu kuiz baharu') + ' untuk ' + '⭐'.repeat(t.maks)
          : habisKuiz ? 'Tiada kuiz baharu, ulang satu kuiz' : 'Jawab satu kuiz baharu';
      }
      nm.append(el('b', null, t.jenis === 'kuiz' && br ? t.nama + (berNota ? ': nota + kuiz di web' : ': kuiz di web') : t.nama), el('span', null, ket));
      a.append(el('span', 'tg-e', t.jenis === 'kuiz' ? subjek(t.nama).emoji : t.emoji), nm);
      if (t.jenis === 'kuiz') a.append(el('span', 'tg-b', t.bintang ? '⭐'.repeat(t.bintang) : ''));
      else {
        const b = el('button', 'tanda', t.siap ? 'Batal' : 'Dah siap');
        b.type = 'button';
        b.setAttribute('aria-label', (t.siap ? 'Batalkan tanda ' : 'Tanda siap ') + t.nama);
        b.disabled = depan || sebelum;
        b.addEventListener('click', () => togol(pilih, t.huruf));
        if (br && t.bintang) a.append(el('span', 'tg-b', '⭐'.repeat(t.bintang)));
        if (!t.ikutSiap && (!t.auto || (t.manual && t.pct == null))) a.append(b);
      }
      d.append(a);
      if (t.pisah) {
        const lk = el('ol', 'tg-lk'), B = C.BINTANG;
        [[t.nota, 'Baca nota', '⭐'.repeat(B.nota)], [t.siap, 'Jawab kuiz', '⭐'.repeat(B.kuiz)]].forEach(([ok, nama, b], i) =>
          lk.append(el('li', ok ? 'ok' : !i || t.nota ? 'kini' : '', (ok ? '✅ ' : i && !t.nota ? '🔒 ' : (i ? '2️⃣ ' : '1️⃣ ')) + nama + ' ' + b)));
        d.append(lk);
      }
      const krg = br && !depan && t.jenis === 'tanda' && t.subjek ? karanganAnak(t.subjek) : [];
      // Yang belum lulus dahulu; yang sudah lulus hanya dipaparkan pada hari itu atau jika tiada yang baharu.
      const belum = krg.filter(x => !x.auto || !lulusAwal(x.id)), hariIniLulus = krg.filter(x => x.auto && (lulusAwal(x.id) || {}).hari === pilih);
      const papar = harian(t.subjek) ? (hariIniLulus.length ? hariIniLulus : belum.slice(0, 1)) : hariIniLulus.concat(belum).slice(0, 3);
      if (krg.length) {
        const k = el('div', 'tg-k');
        (papar.length ? papar : krg.slice(0, 1)).forEach(x => {
          const l = el('a', null, '📖 ' + x.tajuk);
          l.href = 'karangan.html?id=' + encodeURIComponent(x.id);
          l.append(el('small', null, x.ms + '. Tekan untuk dengar, baca dan salin'));
          if (!x.kuizSahaja) k.append(l);
          const r = x.auto && lulusAwal(x.id);
          if (x.auto && (!r || r.hari === pilih)) {   // kuiz karangan yang lulus pada hari lain tidak memberi bintang lagi
            const z = el('a', null, x.kuizSahaja ? '📝 ' + x.tajuk : '📝 Jawab kuiz karangan ini');
            z.href = 'quiz.html?id=' + encodeURIComponent(x.id);
            z.append(el('small', null, r ? 'Sudah lulus ' + r.pct + '%' : '⭐ dikira sendiri selepas hantar'));
            k.append(z);
          }
        });
        if (k.childNodes.length) d.append(k);
      }
      if (t.jenis === 'kuiz' && pilih === kini && t.bintang < t.maks) {
        const k = el('div', 'tg-k');
        let ada;
        if (t.pisah && t.kuiz) {   // bintang kuiz sudah ada: tinggal nota sahaja
          const c = cadang(t.nama, t.ulang)[0], n = (c && peta && notaDari(peta, c[0].id)) || notaSubjek(t.nama);
          if (n) k.append(pautanNota(n.url, n.tajuk, false));
          ada = 1;
        } else if ((C.PILIHAN || []).includes(t.nama)) ada = pilihanKuiz(k, t, k);
        else { const c = cadang(t.nama, t.ulang); pautanKuiz(k, c, t, k); ada = c.length; }
        const ns = t.pisah && !t.nota && !k.querySelector('.tg-nota') && notaSubjek(t.nama);
        if (ns) k.prepend(pautanNota(ns.url, ns.tajuk, false));
        if (!ada) k.append(el('span', 'muted', 'Tiada kuiz berbintang untuk subjek ini hari ini.'));
        d.append(k);
      }
      // Kuiz yang dijawab pada hari itu kekal di sini walaupun misi sudah siap.
      const sub = t.jenis === 'kuiz' ? t.nama : t.subjek;
      const kotak = sub && !depan && kotakJawab(sejarah.filter(r => r.hari === pilih && r.subjek === sub && karanganAuto(sub, r.quizId) === (t.jenis !== 'kuiz')));
      if (kotak) d.append(kotak);
      box.append(d);
    });
  }

  function baris(kiri, kanan, p, garis, bawah) {
    const d = el('div', 'brs'), a = el('div', 'brs-a'), t = el('div', 'trek' + (p >= (garis || 100) ? ' cukup' : '')), i = el('i');
    a.append(el('span', null, kiri), el('span', null, kanan));
    i.style.width = Math.min(100, p) + '%';
    t.append(i);
    if (garis) { const u = el('u'); u.style.left = garis + '%'; t.append(u); }
    d.append(a, t, el('small', null, bawah));
    return d;
  }

  function renderHadiah(n) {
    const box = $('hadiah');
    box.innerHTML = '';
    let sudah = false;
    (C.HADIAH || []).forEach(h => {
      const buka = n >= h.bintang;
      if (!buka && sudah) { box.append(baris('🔒 ' + h.nama, h.bintang + ' ⭐', 0, 0, '')); return; }
      if (!buka) sudah = true;
      box.append(baris(h.emoji + ' ' + h.nama, h.bintang + ' ⭐', n / h.bintang * 100, 0,
        buka ? 'Sudah dibuka! Tunjukkan pada ibu.' : 'Lagi ' + (h.bintang - n) + ' bintang'));
    });
  }

  function renderSasaran(kini) {
    const box = $('sasaran');
    box.innerHTML = '';
    const j = C.JADUAL[currentKid().nama], nama = [...new Set(Object.values(j).flatMap(x => [x[0], x[1], ((C.GANTI_KERJA || {})[x[0]] || {}).subjek, ((C.GANTI_KERJA || {})[x[1]] || {}).subjek]).filter(Boolean))];
    const tahap = currentKid().tahap;
    const purata = s => {
      const a = [...byQuiz(sejarah.filter(r => r.subjek === s && r.tahap === tahap && r.pct >= MAIN_MAIN)).values()].map(x => x[x.length - 1].pct);
      return a.length ? { p: Math.round(a.reduce((x, y) => x + y, 0) / a.length), n: a.length } : null;
    };
    const fasa = (C.KANGAROO || []).filter(f => f.dari <= kini).pop();
    nama.map(s => ({ s, r: purata(s), kang: s === 'Kangaroo Math' })).sort((a, b) => a.kang - b.kang || (a.r ? a.r.p : 101) - (b.r ? b.r.p : 101)).forEach(({ s, r, kang }) => {
      const g = kang && fasa ? fasa.sasaran : C.SASARAN;
      const label = subjek(s).emoji + ' ' + s + (kang ? ' (sasaran GOLD)' : '');
      const beza = r ? (r.p >= g ? 'Sasaran ' + g + '% tercapai' : 'Lagi ' + (g - r.p) + '% ke sasaran ' + g + '%') + ' · ' + r.n + ' kuiz' : 'Belum ada kuiz dijawab';
      box.append(baris(label, r ? r.p + '%' : '–', r ? r.p : 0, g, (kang && fasa ? fasa.nama + ' · ' : '') + beza));
    });
    box.append(el('p', 'muted', 'Purata markah cubaan terkini setiap kuiz.'));
  }

  function konfeti() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const w = ['#ff8a3d', '#ffc145', '#2bb3a3', '#5b8def', '#ff6b6b'];
    for (let i = 0; i < 70; i++) {
      const c = el('span', 'confetti');
      c.style.cssText = 'left:' + Math.random() * 100 + 'vw;background:' + w[i % 5] + ';animation-duration:' + (2.2 + Math.random() * 2) + 's;animation-delay:' + Math.random() * .6 + 's';
      document.body.append(c);
      setTimeout(() => c.remove(), 5000);
    }
  }

  const caraBaru = [...(pisah(hariIni()) ? [
    'Langkah 1: baca nota sampai semua bahagian bertanda ✅: ' + '⭐'.repeat(C.BINTANG.nota),
    'Langkah 2: jawab kuiz dengan markah ' + C.SELESAI_MIN + '% ke atas: ' + '⭐'.repeat(C.BINTANG.kuiz) + '. Kuiz 🔒 sehingga notanya dibaca.',
    'Kangaroo tiada nota: kuiz sahaja, ' + '⭐'.repeat(C.BINTANG.web)]
    : ['Setiap subjek hari itu: baca nota dan jawab kuiz di web (Kangaroo: kuiz sahaja) dengan markah ' + C.SELESAI_MIN + '% ke atas: ' + '⭐'.repeat((C.BINTANG || {}).web || 2)]),
    'BM, English dan Bahasa Cina: salin dan baca satu karangan, kemudian tanda siap: ⭐. Jika karangan itu ada kuiz sendiri, jawab kuiznya dan ⭐ dikira sendiri.',
    ...Object.entries(C.GANTI_KERJA || {}).map(([a, g]) => 'Setiap hari ' + a + ': jawab juga satu kuiz ' + g.subjek + ' dengan markah ' + C.SELESAI_MIN + '% ke atas: ⭐ dikira sendiri. Tiada latihan buku kerja untuk ' + a + '.'),
    'Subjek lain: buat latihan buku kerja sekurang-kurangnya 2 muka surat, topik sama seperti di web, kemudian tanda siap: ⭐',
    'Hanya cubaan pertama setiap kuiz dikira. Jika semua kuiz subjek itu sudah dijawab, ulangan pun dikira.',
    'Piano: ⭐', 'Baca buku: ⭐' + Object.entries(C.BUKU_AUTO || {}).map(([a, x]) => ' (' + a + ', hari ' + x.buku + ': dikira sendiri selepas karangan ' + x.subjek + ' siap)').join(''),
    ((C.BINTANG || {}).bonus ? 'Siap semua 6 misi: bonus ' + '⭐'.repeat(C.BINTANG.bonus) : 'Paling banyak 8 ⭐ sehari' + Object.keys(C.KARANGAN_HARIAN || {}).map(a => ' (' + a + ': 9 ⭐ pada hari yang ada karangan tambahan)').join('')), 'Kuiz mesti dijawab pada hari itu dan guna nama kamu sendiri.'];
  if (baharu(hariIni())) $('cara').append(...caraBaru.map(t => el('li', null, t)));
  else $('cara').append(...['Siapkan kuiz subjek hari itu dengan markah ' + C.SELESAI_MIN + '% ke atas: 1 ⭐',
    'Capai ' + C.SASARAN + '% ke atas pada kuiz itu: tambah 1 ⭐', 'Hanya cubaan pertama setiap kuiz dikira untuk bintang. Cubaan 2 dan seterusnya untuk latihan.',
    'BM, English dan Bahasa Cina: pilih kuiz buku teks atau karangan dan kefahaman. Bintangnya sama.',
    'Jika semua kuiz subjek itu sudah dijawab, ulangan dikira 1 ⭐', 'Piano: 1 ⭐', 'Baca buku: 1 ⭐',
    'Siap keempat-empat misi: bonus 2 ⭐ (paling banyak 8 ⭐ sehari)', 'Kuiz mesti dijawab pada hari itu dan guna nama kamu sendiri.'].map(t => el('li', null, t)));

  /* ---------- Muat ----------
     Papar dahulu daripada simpanan peranti, kemudian kemas kini apabila Google Sheet menjawab (biasanya beberapa saat). */
  const URL_KUIZ = 'quizzes/index.json';
  // Rekod Sheet yang disimpan + kuiz yang baru dijawab di peranti ini (mungkin belum ada dalam simpanan itu).
  function rekodSimpanan(nama) {
    const sheet = sheetHistory(nama);
    if (!sheet) return localHistory(nama);
    const ada = new Set(sheet.items.map(r => r.quizId + '|' + r.attempt));
    return sheet.items.concat(localHistory(nama).filter(r => new Date(r.at) > new Date(sheet.masa) && !ada.has(r.quizId + '|' + r.attempt)));
  }
  function gunaSejarah(items) {
    sejarah = items.map(r => ({ quizId: r.quizId, title: r.title, attempt: r.attempt, at: r.at, pct: pctOf(r), betul: r.score, jumlah: r.total,
      hari: isNaN(new Date(r.at)) ? '' : kunciHari(r.at), subjek: subjectOf(r.title).nama, tahap: levelOf(r.title) }));
    // Cubaan pertama = rekod paling awal bagi kuiz itu.
    const awal = new Map();
    sejarah.forEach(r => { if (!awal.has(r.quizId) || new Date(r.at) < new Date(awal.get(r.quizId).at)) awal.set(r.quizId, r); });
    awal.forEach(r => { r.pertama = true; });
  }
  const tapisKuiz = x => x.filter(q => q.id !== 'contoh');
  async function kuizSimpanan() {
    try { const r = await caches.match(URL_KUIZ, { ignoreSearch: true }); return r ? tapisKuiz(await r.json()) : null; } catch (e) { return null; }
  }
  const kuizTerkini = () => fetch(URL_KUIZ, { cache: 'no-cache' }).then(r => r.json()).then(tapisKuiz).catch(() => null);

  let cap = '';                    // tanda pengenal paparan terakhir: elak lukis semula jika tiada perubahan
  function papar() {
    if (!kuiz) return;
    if (!pilih) pilih = hariIni();
    renderNota();
    const c = JSON.stringify([currentKid().nama, hariIni(), pilih, tanda, nota, !!peta, sejarah, kuiz.length, (kuiz[0] || {}).id]);
    if (c === cap && !$('isi').classList.contains('hidden')) return;
    cap = c;
    render();
  }
  async function muat(senyap) {
    renderKids();
    const me = currentKid();
    if (!me) return;
    const no = ++urutan, kini = () => no === urutan;       // tidak: anak lain sudah dipilih
    if (!senyap) {
      ambilTanda(bacaTanda(me.nama));
      gunaSejarah(rekodSimpanan(me.nama));
      sumber = ''; awan = true; kemas = true;
      if (!kuiz) { $('isi').classList.add('hidden'); $('tunggu').classList.remove('hidden'); $('tunggu').textContent = '⏳ Memuatkan misi ' + me.nama + '…'; }
      papar();
    }
    if (!peta) petaNota().then(p => { peta = p; if (kini()) papar(); });
    const senarai = kuizTerkini();
    if (!kuiz) {
      const k = await kuizSimpanan();
      if (kini() && k && !kuiz) { kuiz = k; papar(); }
    }
    const a = senarai.then(k => {
      if (k) kuiz = k;
      if (!kini()) return;
      if (kuiz) papar(); else $('tunggu').textContent = 'Senarai kuiz tidak dapat dimuatkan. Semak internet dan muat semula laman.';
    });
    const b = getHistory(me.nama).then(h => {
      if (!kini()) return;
      sumber = h.source;
      gunaSejarah(h.source === 'sheet' ? h.items : rekodSimpanan(me.nama));
      papar();
    });
    const c = segerak(me.nama).then(() => { if (kini()) papar(); });
    await Promise.all([a, b, c]);
    if (kini()) { kemas = false; papar(); }
  }
  muat();
  // Kembali dari kuiz atau buka semula telefon: kemas kini misi.
  window.addEventListener('pageshow', e => { if (e.persisted) muat(true); });
  let tarikh = hariIni();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    if (tarikh !== hariIni()) { tarikh = hariIni(); pilih = ''; }
    muat(true);
  });
})();
