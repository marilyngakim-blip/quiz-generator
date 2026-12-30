(function () {
  const { decorateHero, subjectOf, levelOf, store, currentKid, bestKey, getHistory, addLocalHistory, pctOf, fmtDate, notaHari,
    localHistory, sheetHistory, bacaTanda, segerakTanda, petaNota, notaDari, notaDibaca, rujukan,
    segerakJawapan, simpanJawapan, jawapanLama, capKuiz } = window.KUIZ;
  const app = document.getElementById('app');
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const quizId = new URLSearchParams(location.search).get('id');
  const config = window.KUIZ_CONFIG || {};
  decorateHero();

  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === 'class') node.className = v;
      else if (k === 'text') node.textContent = v;
      else node.setAttribute(k, v);
    }
    for (const c of children) if (c != null) node.append(c);
    return node;
  }

  // Pinyin di atas aksara Cina (q.py / q.optionsPy: satu suku kata bagi setiap aksara, ikut urutan)
  // dan terjemahan BM / BI (q.ms, q.en, q.optionsMs, q.optionsEn). Semua medan ini pilihan.
  const HAN = /[\u3400-\u9fff]/;
  // Perkataan rumi di celah hanzi (cth "Pukul Lima") kekal kecil; angka dan I/II/III sama besar dengan hanzi.
  const LATIN = /([A-Za-z\u00c0-\u024f]{3,}(?:[ ’'][A-Za-z\u00c0-\u024f]+)*)/;
  function addText(node, text) {
    for (const part of text.split(LATIN)) {
      if (!part) continue;
      node.append(LATIN.test(part) && !/^[IVX]+$/.test(part) ? el('span', { class: 'lat', text: part }) : part);
    }
  }
  function zh(text, py) {
    const span = el('span');
    const toks = String(py || '').split(/\s+/).filter(Boolean);
    if (!toks.length && !HAN.test(text)) { span.textContent = text; return span; }
    span.className = 'zh';
    let k = 0, buf = '';
    for (const ch of String(text)) {
      if (HAN.test(ch) && k < toks.length) {
        if (buf) { addText(span, buf); buf = ''; }
        span.append(el('span', { class: 'rb' }, el('span', { class: 'py', text: toks[k++] }), el('span', { class: 'hz', text: ch })));
      } else if (/[，。？！：；、”’）》]/.test(ch) && !buf && span.lastChild && /^(rb|ikat)$/.test(span.lastChild.className)) {
        // Tanda baca melekat pada hanzi sebelumnya supaya tidak jatuh di awal baris.
        let w = span.lastChild;
        if (w.className === 'rb') { w = el('span', { class: 'ikat' }); w.append(span.lastChild); span.append(w); }
        w.append(ch);
      } else buf += ch;
    }
    if (buf) addText(span, buf);
    return span;
  }
  function trLines(ms, en) {
    if (!ms && !en) return '';
    const box = el('div', { class: 'q-tr' });
    if (ms) box.append(el('div', {}, el('b', { text: 'BM: ' }), ms));
    if (en) box.append(el('div', {}, el('b', { text: 'BI: ' }), en));
    return box;
  }
  function optTr(opt, ms, en) {
    const parts = [ms, en].filter((t, n, a) => t && t !== opt && a.indexOf(t) === n);
    return parts.length ? el('small', { class: 'opt-tr', text: parts.join(' · ') }) : null;
  }

  function showError(msg) {
    document.getElementById('title').textContent = 'Alamak! 😅';
    app.innerHTML = '';
    app.append(el('div', { class: 'card lift' }, el('p', { class: 'error', text: msg }),
      el('a', { class: 'btn', href: 'index.html', text: 'Kembali ke senarai' })));
  }

  if (!quizId || !/^[a-z0-9._-]+$/i.test(quizId)) { showError('Pautan kuiz tidak sah.'); return; }
  // Butang cetak: kertas soalan untuk murid yang menjawab secara offline.
  const printLink = document.getElementById('printLink');
  if (printLink) { printLink.href = 'print.html?id=' + encodeURIComponent(quizId); printLink.classList.remove('hidden'); }
  // Nota hari yang sama (kuiz Bahasa Cina ikut hari).
  const nh = notaHari(quizId);
  if (nh && printLink) printLink.before(el('a', { class: 'back', href: nh.url, text: '📖 Nota Hari ' + nh.hari }));
  // Permainan Cari Kata daripada perkataan kuiz ini.
  const wordLink = document.getElementById('wordLink');
  if (wordLink) { wordLink.href = 'carikata.html?quiz=' + encodeURIComponent(quizId); wordLink.classList.remove('hidden'); }

  /* Petikan pemahaman sebagai teks (quizzes/petikan/<id>.json), menggantikan gambar yang sama.
     Fail berasingan supaya tidak hilang apabila kuiz diterbitkan semula. */
  let petikan = null;
  const adaPetikan = /^bahasa-cina-.*(pemahaman|karangan)/.test(quizId)
    ? fetch('quizzes/petikan/' + quizId + '.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null)
    : Promise.resolve(null);

  function simpan(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function ingat(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function togolPetikan(teks, kelas) {
    const b = el('button', { type: 'button', class: 'pt-tog', 'data-k': kelas, text: teks });
    b.setAttribute('aria-pressed', !document.body.classList.contains(kelas));
    b.addEventListener('click', () => {
      const off = document.body.classList.toggle(kelas);
      simpan('petikan.' + kelas, off ? '1' : '');
      document.querySelectorAll('.pt-tog[data-k="' + kelas + '"]').forEach(x => x.setAttribute('aria-pressed', !off));
    });
    return b;
  }
  function kotakPetikan(p, i) {
    const pair = (d, cls) => el('div', { class: cls || 'pt-s' }, d.py ? zh(d.zh, d.py) : el('span', { class: 'zh', text: d.zh }), d.ms ? el('div', { class: 'pt-ms', text: d.ms }) : null);
    const isi = el('div', { class: 'pt-isi' }, el('div', { class: 'pt-togs' }, togolPetikan('Pinyin', 'pt-no-py'), togolPetikan('BM', 'pt-no-ms')));
    if (p.tajuk) isi.append(pair(p.tajuk, 'pt-tajuk'));
    (p.dialog || []).forEach(d => isi.append(pair(d, 'pt-dialog')));
    if (p.rangka) {
      const r = el('div', { class: 'pt-rangka' });
      if (p.rangka.tajuk) r.append(pair(p.rangka.tajuk, 'pt-tajuk kecil'));
      p.rangka.baris.forEach(b => r.append(el('div', { class: 'pt-baris' }, pair(b.label, 'pt-label'), el('div', {}, ...b.isi.map(d => pair(d))))));
      isi.append(r);
    }
    if (p.sub) isi.append(pair(p.sub, 'pt-tajuk kecil'));
    (p.perenggan || []).forEach((ayat, n) => isi.append(el('div', { class: 'pt-p' }, p.nombor ? el('span', { class: 'pt-no', text: '[' + (n + 1) + ']' }) : null, ...ayat.map(d => pair(d)))));
    const box = el('details', { class: 'q-petikan' }, el('summary', { text: p.perenggan.length ? '📖 Petikan' : '📖 Rangka karangan' }), isi);
    const tutup = el('button', { type: 'button', class: 'pt-tutup', text: '▲ Tutup petikan dan jawab soalan' });
    tutup.addEventListener('click', () => { box.open = false; box.closest('.q-card').scrollIntoView({ block: 'start' }); });
    isi.append(tutup);
    box.open = i === 0 || !p.perenggan.length || matchMedia('(min-width: 1100px)').matches;
    return box;
  }

  /* Rujuk nota semasa menjawab: nota dibuka di atas kuiz (bingkai), jadi jawapan dan nombor soalan tidak hilang. */
  let panelNota = null;
  function tutupNota() {
    if (!panelNota || panelNota.box.hidden) return;
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    try { panelNota.bingkai.contentWindow.speechSynthesis.cancel(); } catch (e) { /* abaikan */ }
    panelNota.box.hidden = true;
    document.body.classList.remove('rujuk-buka');
    if (panelNota.dari) panelNota.dari.focus({ preventScroll: true });
  }
  function bukaNota(n, i, dari) {
    if (!panelNota) {
      const bingkai = el('iframe', { src: n.url, title: 'Nota' });
      const tajuk = el('b'), tutup = el('button', { type: 'button', class: 'btn teal' });
      tutup.addEventListener('click', tutupNota);
      const box = el('div', { class: 'rujuk', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Nota' }, el('div', { class: 'rujuk-atas' }, tajuk, tutup), bingkai);
      box.hidden = true;
      document.body.append(box);
      panelNota = { box, bingkai, tajuk, tutup, url: n.url };
      // Butang kembali telefon dan Esc menutup nota, bukan keluar dari kuiz.
      window.addEventListener('popstate', tutupNota);
      document.addEventListener('keydown', e => { if (e.key === 'Escape') tutupNota(); });
    }
    // Kuiz bercampur topik (Kangaroo, Kancil): setiap soalan membuka nota topiknya sendiri. replace: tidak menambah sejarah pelayar.
    if (panelNota.url !== n.url) {
      panelNota.url = n.url;
      try { panelNota.bingkai.contentWindow.location.replace(n.url); } catch (e) { panelNota.bingkai.src = n.url; }
    }
    panelNota.dari = dari;
    panelNota.tajuk.textContent = '📖 Nota ' + n.tajuk;
    panelNota.tutup.textContent = '✕ Kembali ke Soalan ' + (i + 1);
    panelNota.box.hidden = false;
    document.body.classList.add('rujuk-buka');
    panelNota.tutup.focus({ preventScroll: true });
    if (!(history.state || {}).nota) history.pushState({ nota: 1 }, '');
  }
  // arkib: soalan versi lama tidak sama susunannya dengan peta nota setiap soalan, jadi hanya nota seluruh kuiz digunakan.
  async function butangNota(cards, arkib) {
    const n = notaDari(await petaNota(), quizId), r = n || arkib ? null : await rujukan(quizId);
    if (n || r) cards.forEach((c, i) => {
      const x = n || r(i);
      if (!x) return;
      const b = el('button', { type: 'button', class: 'q-nota', text: '📖 Rujuk nota' });
      b.addEventListener('click', () => bukaNota(x, i, b));
      c.prepend(b);
    });
  }

  /* Nota dahulu: cubaan pertama dikunci sehingga nota kuiz ini dibaca hari itu (misi-data.js: NOTA_DAHULU).
     Tidak dikunci jika tiada anak dipilih, kuiz tiada nota, atau kuiz sudah pernah dijawab. */
  async function notaBelum() {
    const kid = currentKid();
    if (!kid || !(window.MISI || {}).NOTA_DAHULU) return null;
    const n = notaDari(await petaNota(), quizId);
    if (!n || notaDibaca(bacaTanda(kid.nama).n, n.kunci)) return null;
    const rekod = localHistory(kid.nama).concat((sheetHistory(kid.nama) || { items: [] }).items);
    if (store.get(bestKey(quizId, kid.nama)) != null || rekod.some(r => r.quizId === quizId)) return null;
    return n;
  }
  function pintuNota(quiz, n) {
    const kid = currentKid();
    document.title = quiz.title;
    document.getElementById('title').textContent = subjectOf(quiz.title).emoji + ' ' + quiz.title;
    document.getElementById('subtitle').textContent = 'Baca nota dahulu, kemudian jawab kuiz';
    if (printLink) printLink.classList.add('hidden');
    app.innerHTML = '';
    const semak = el('p', { class: 'muted', text: '🔄 Menyemak bacaan nota…' });
    app.append(el('div', { class: 'card lift', id: 'pintu', style: 'text-align:center' },
      el('div', { style: 'font-size:3.4rem;line-height:1.2', text: '📖🔒' }),
      el('h2', { text: kid.nama + ', baca nota dahulu ya!' }),
      el('p', { text: 'Nota: ' + n.tajuk + '. Kuiz ini dibuka selepas semua bahagian nota dibaca.' }),
      el('a', { class: 'btn', href: n.url + '&kuiz=' + encodeURIComponent(quizId), text: '📖 Baca nota' }), semak));
    // Mungkin nota sudah dibaca, atau kuiz sudah dijawab, di peranti lain.
    let buka = false;
    const cuba = async () => { if (!buka && !(await notaBelum())) { buka = true; if (printLink) printLink.classList.remove('hidden'); render(quiz); } };
    Promise.all([segerakTanda(kid.nama), getHistory(kid.nama)]).then(cuba).finally(() => semak.remove());
    const kembali = () => { if (!document.hidden) cuba(); };
    window.addEventListener('pageshow', kembali);
    document.addEventListener('visibilitychange', kembali);
  }

  Promise.all([fetch('quizzes/' + quizId + '.json', { cache: 'no-store' })
    .then(r => { if (!r.ok) throw new Error(); return r.json(); }), adaPetikan])
    .then(async ([quiz, p]) => {
      petikan = p;
      if (p) ['pt-no-py', 'pt-no-ms'].forEach(k => { if (ingat('petikan.' + k)) document.body.classList.add(k); });
      if (new URLSearchParams(location.search).get('semak') && currentKid()) return lihatSemula(quiz);
      const n = await notaBelum();
      if (n) pintuNota(quiz, n); else render(quiz);
    })
    .catch(() => showError(navigator.onLine ? 'Kuiz tidak dijumpai.'
      : 'Tiada internet. Kuiz ini perlu dibuka sekali semasa ada internet dahulu.'));

  function kadSoalan(q, i) {
    const card = el('div', { class: 'card q-card', id: 'q' + (i + 1) });
    card.append(el('div', { class: 'q-no', text: 'Soalan ' + (i + 1) }), el('div', { class: 'q-text' + (q.py ? ' has-py' : '') }, zh(q.q, q.py)), trLines(q.ms, q.en));
    if (q.image && petikan && q.image === petikan.gambar) card.append(kotakPetikan(petikan, i));
    else if (q.image) card.append(el('img', { class: 'q-img', src: 'quizzes/' + q.image, alt: 'Rajah soalan ' + (i + 1) }));
    q.options.forEach((opt, j) => {
      const oPy = (q.optionsPy || [])[j];
      card.append(el('label', { class: 'opt' }, el('input', { type: 'radio', name: 'q' + i, value: LETTERS[j] }), el('span', { class: 'L', text: LETTERS[j] }),
        el('span', { class: 'opt-body' + (oPy ? ' has-py' : '') }, zh(opt, oPy), optTr(opt, (q.optionsMs || [])[j], (q.optionsEn || [])[j]))));
    });
    return card;
  }

  /* ---------- Lihat semula kuiz yang sudah dijawab (?semak=1&cubaan=N) ----------
     Baca sahaja: tidak menghantar jawapan, jadi markah dan bintang tidak berubah. */
  async function lihatSemula(quiz) {
    const kid = currentKid(), cap = capKuiz(quiz);
    const laman = 'quiz.html?id=' + encodeURIComponent(quizId);
    document.title = quiz.title;
    document.getElementById('title').textContent = subjectOf(quiz.title).emoji + ' ' + quiz.title;
    document.getElementById('subtitle').textContent = '👀 Lihat semula jawapan ' + kid.nama;
    app.innerHTML = '';
    app.append(el('p', { class: 'card lift', text: '⏳ Memuatkan jawapan kamu…' }));
    const [baru, lama, d, sejarah] = await Promise.all([segerakJawapan(quizId, kid.nama), jawapanLama(quizId, kid.nama),
      fetch('quizzes/penerangan/' + quizId + '.json', { cache: 'no-store' }).then(r => (r.ok ? r.json() : null)).catch(() => null),
      getHistory(kid.nama, quizId)]);
    lama.forEach(c => { c.at = (sejarah.items.find(r => r.quizId === quizId && r.attempt === c.n) || {}).at || ''; });
    const cubaan = lama.concat(baru).sort((a, b) => a.n - b.n || String(a.at).localeCompare(String(b.at)));
    let N = quiz.questions.length;
    const kini = d && Array.isArray(d.jawapan) && d.jawapan.length === N ? d.jawapan.join('') : '';
    const terkini = { q: quiz, terang: d && Array.isArray(d.penerangan) ? d.penerangan : [], kunci: kini };
    // Kuiz yang sudah diubah: soalan asal ada dalam quizzes/arkib/<id>.<cap>.json.
    const arkib = new Map();
    await Promise.all([...new Set(cubaan.filter(c => c.s && c.s !== cap && !(kini && c.k === kini)).map(c => c.s))].map(s =>
      fetch('quizzes/arkib/' + quizId + '.' + s + '.json').then(r => (r.ok ? r.json() : null))
        .then(q => { if (q) arkib.set(s, { q, terang: q.penerangan || [], kunci: (q.jawapan || []).join(''), arkib: true }); }).catch(() => {})));
    const versi = c => (c.s === cap || (kini && c.k === kini) ? terkini : arkib.get(c.s));
    // Hanya cubaan pada versi kuiz yang sama: soalan yang sudah diubah tidak boleh dipadankan dengan jawapan lama.
    const sah = cubaan.filter(c => { const v = versi(c); return v && c.j.length === v.q.questions.length && (c.k || v.kunci).length === c.j.length; });
    const pernah = sah.length || sejarah.items.some(r => r.quizId === quizId);
    const mahu = +new URLSearchParams(location.search).get('cubaan');
    let c = sah.filter(x => x.n === mahu).pop() || (mahu ? null : sah[sah.length - 1]) || null;
    let semua = false;

    const butang = (teks, aktif, klik) => {
      const b = el('button', { type: 'button', class: 'btn ' + (aktif ? 'teal' : 'ghost'), 'aria-pressed': !!aktif, text: teks });
      b.addEventListener('click', klik);
      return b;
    };
    const hujung = () => el('div', { class: 'actions' }, el('a', { class: 'btn', href: 'misi.html', text: '🎯 Papan Misi' }),
      el('a', { class: 'btn ghost', href: laman, text: '🔁 Jawab semula' }));
    function lukis() {
      app.innerHTML = '';
      const v = c ? versi(c) : terkini, kunci = v.kunci || (c || {}).k || '', terang = v.terang, soalan = v.q.questions;
      N = soalan.length;
      if (!pernah || (!c && !kunci)) {
        app.append(el('div', { class: 'card lift' }, el('p', { text: pernah ? 'Kuiz lama ini tiada simpanan jawapan yang boleh dipaparkan. Tekan Jawab semula untuk berlatih.' : 'Kamu belum menjawab kuiz ini.' }), hujung()));
        return;
      }
      const salah = i => !c || c.j[i] !== kunci[i];
      const nSalah = soalan.filter((_, i) => salah(i)).length;
      const papar = semua || !c || !nSalah;
      const atas = el('div', { class: 'card lift result' });
      if (sah.length > 1) atas.append(el('div', { class: 'actions' }, ...sah.map(x => butang('Cubaan ' + x.n, x === c, () => { c = x; semua = false; lukis(); }))));
      if (c) {
        atas.append(el('h2', { text: nSalah ? (N - nSalah) + ' betul, ' + nSalah + ' salah' : 'Semua betul! 🏆' }),
          el('p', { class: 'muted', text: 'Cubaan ' + c.n + (fmtDate(c.at) ? ' · ' + fmtDate(c.at) : '') }));
        if (nSalah && nSalah < N) atas.append(el('div', { class: 'actions' },
          butang('✗ Soalan salah (' + nSalah + ')', !papar, () => { semua = false; lukis(); }),
          butang('Semua soalan (' + N + ')', papar, () => { semua = true; lukis(); })));
      } else atas.append(el('p', { text: 'Soalan kuiz ini sudah dikemas kini selepas kamu menjawab, jadi pilihan kamu yang dahulu tidak dapat dipaparkan. Ini soalan terkini dengan jawapan betul.' }));
      if (v.arkib) atas.append(el('p', { class: 'muted', text: 'Ini soalan asal yang kamu jawab. Kuiz ini sudah dikemas kini selepas itu.' }));
      atas.append(el('p', { class: 'muted', text: 'Untuk ulang kaji sahaja. Markah dan bintang tidak berubah.' }));
      app.append(atas);
      const cards = soalan.map((q, i) => {
        const card = kadSoalan(q, i), pilih = c ? c.j[i] : '';
        card.querySelectorAll('.opt').forEach((o, j) => {
          const inp = o.querySelector('input');
          inp.disabled = true;
          inp.checked = LETTERS[j] === pilih;
          if (LETTERS[j] === kunci[i]) o.classList.add('correct');
          else if (LETTERS[j] === pilih) o.classList.add('wrong');
        });
        if (c) card.querySelector('.q-no').after(el('span', { class: 'badge ' + (salah(i) ? 'bad' : 'ok'),
          text: !salah(i) ? '✓ Betul' : pilih === '-' ? '✗ Tidak dijawab' : '✗ Salah' }));
        const box = el('div', { class: 'explain' });
        if (salah(i)) box.append(el('p', {}, el('b', { text: (c && pilih !== '-' ? 'Jawapan kamu: ' + pilih + ' · ' : '') + 'Jawapan betul: ' + kunci[i] })));
        if (terang[i]) box.append(el('strong', { text: '💡 Penerangan' }), el('p', { text: terang[i] }));
        if (box.childNodes.length) card.append(box);
        card.classList.toggle('hidden', !papar && !salah(i));
        return card;
      });
      app.append(...cards, hujung());
      butangNota(cards, v.arkib);
    }
    lukis();
  }

  function render(quiz) {
    const sub = subjectOf(quiz.title);
    document.title = quiz.title;
    document.getElementById('title').textContent = sub.emoji + ' ' + quiz.title;
    document.getElementById('subtitle').textContent = quiz.questions.length + ' soalan · jawapan ditunjuk selepas hantar';
    app.innerHTML = '';

    const kid = currentKid();
    const nama = el('input', { type: 'text', autocomplete: 'name', maxlength: '80' });
    if (kid) nama.value = kid.nama;
    const nameCard = el('div', { class: 'card lift' }, el('label', { class: 'field' }, 'Nama', nama));
    app.append(nameCard);
    // Anak sudah dipilih di muka depan: paparkan nama dalam satu baris kecil supaya soalan lebih dekat.
    if (kid) {
      const change = el('button', { type: 'button', class: 'linkish', text: 'Tukar' });
      const line = el('div', { class: 'who-line' }, el('span', { text: (kid.emoji || '👤') + ' ' + kid.nama }), change);
      nameCard.classList.add('compact');
      nameCard.prepend(line);
      change.addEventListener('click', () => { nameCard.classList.remove('compact'); nama.focus(); });
    }

    const form = el('form');
    quiz.questions.forEach((q, i) => {
      const card = kadSoalan(q, i);
      card.querySelectorAll('.opt input').forEach(input => input.addEventListener('change', () => {
        markChosen(card, input.parentElement);
        updateProgress();
        saveDraft();
        revealNow(i);
      }));
      form.append(card);
    });

    /* ---------- Satu soalan satu paparan ---------- */
    const N = quiz.questions.length;
    const cards = [...form.querySelectorAll('.q-card')];
    butangNota(cards);
    let cur = 0;
    const bar = el('i');
    const barLabel = el('div', { class: 'progress-label' });  // "Soalan 2 / 28 · 1 dijawab"
    const saveLabel = el('div', { class: 'save-label' });
    const listBtn = el('button', { type: 'button', class: 'btn ghost list-btn', text: '☰ Senarai soalan' });
    const grid = el('div', { class: 'q-grid hidden' });
    const gridBtns = cards.map((_, i) => {
      const b = el('button', { type: 'button', text: String(i + 1), 'aria-label': 'Soalan ' + (i + 1) });
      b.addEventListener('click', () => { grid.classList.add('hidden'); showQ(i); });
      return b;
    });
    grid.append(el('div', { class: 'legend', text: '⬛ sudah dijawab · ⬜ belum dijawab · tekan nombor untuk pergi ke soalan' }),
      ...gridBtns, el('button', { type: 'submit', class: 'btn teal grid-submit', text: 'Hantar jawapan 🚀' }));
    listBtn.addEventListener('click', () => grid.classList.toggle('hidden'));
    const prevBtn = el('button', { type: 'button', class: 'btn ghost', text: '← Sebelum' });
    const nextBtn = el('button', { type: 'button', class: 'btn', text: 'Seterusnya →' });
    const btn = el('button', { type: 'submit', class: 'btn teal', text: 'Hantar jawapan 🚀' });
    const msg = el('p', { class: 'error' });
    prevBtn.addEventListener('click', () => showQ(cur - 1));
    nextBtn.addEventListener('click', () => showQ(cur + 1));
    form.prepend(el('div', { class: 'quiz-top' }, barLabel, el('div', { class: 'progress' }, bar), saveLabel), listBtn, grid);
    form.append(msg, el('div', { class: 'q-nav' }, prevBtn, nextBtn, btn));
    app.append(form);

    /* ---------- Penerangan segera selepas setiap soalan ----------
       Jika quizzes/penerangan/<id>.json ada "jawapan", murid nampak betul/salah dan
       penerangan sebaik sahaja memilih jawapan. Soalan itu dikunci selepas dijawab. */
    let instant = null;
    function revealNow(i) {
      if (!instant) return;
      const card = document.getElementById('q' + (i + 1));
      const c = form.querySelector('input[name="q' + i + '"]:checked');
      if (!card || !c || card.dataset.revealed) return;
      card.dataset.revealed = '1';
      const ans = instant.jawapan[i];
      const ok = c.value === ans;
      form.querySelectorAll('input[name="q' + i + '"]').forEach(r => { r.disabled = true; });
      card.querySelectorAll('.opt').forEach((o, j) => {
        if (LETTERS[j] === ans) o.classList.add('correct');
        else if (LETTERS[j] === c.value) o.classList.add('wrong');
      });
      card.querySelector('.q-no').after(el('span', { class: 'badge instant ' + (ok ? 'ok' : 'bad'), text: ok ? '✓ Betul' : '✗ Salah' }));
      const box = el('div', { class: 'explain instant' });
      if (!ok) box.append(el('p', { class: 'muted', text: 'Jawapan betul: ' + ans }));
      const t = instant.penerangan[i];
      if (t) box.append(el('strong', { text: '💡 Penerangan' }), el('p', { text: t }));
      card.append(box);
    }
    fetch('quizzes/penerangan/' + quiz.id + '.json', { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null))
      .then(d => {
        if (!d || !Array.isArray(d.jawapan) || d.jawapan.length !== quiz.questions.length) return;
        instant = { jawapan: d.jawapan, penerangan: Array.isArray(d.penerangan) ? d.penerangan : [] };
        document.getElementById('subtitle').textContent = quiz.questions.length + ' soalan · penerangan ditunjuk selepas setiap soalan';
        quiz.questions.forEach((_, i) => revealNow(i));
      })
      .catch(() => {});

    function showQ(i) {
      cur = Math.max(0, Math.min(N - 1, i));
      cards.forEach((c, k) => c.classList.toggle('hidden', k !== cur));
      prevBtn.disabled = cur === 0;
      nextBtn.classList.toggle('hidden', cur === N - 1);
      btn.classList.toggle('hidden', cur !== N - 1);
      updateProgress();
      const topEl = form.querySelector('.quiz-top');
      if (topEl.getBoundingClientRect().top < 0) topEl.scrollIntoView({ block: 'start' });
    }

    let cloudPending = null; // draf yang menunggu untuk dihantar ke Google Sheet
    /* ---------- Pemasa simulasi (pilihan) ----------
       "minit" dalam fail kuiz, cth 60. Bermula apabila soalan pertama dijawab, disimpan dalam
       peranti supaya tidak hilang jika laman ditutup. Masa tamat hanya memberi amaran. */
    const masaKey = 'masa.' + quiz.id;
    let masaSelesai = false; // sudah dihantar
    const masa = quiz.minit ? el('div', { class: 'masa', role: 'timer' }) : null;
    if (masa) {
      form.querySelector('.quiz-top').append(masa);
      const id = setInterval(() => (masa.isConnected ? tikMasa() : clearInterval(id)), 1000);
    }
    function tikMasa() {
      const tamat = +store.get(masaKey) || 0;
      const baki = tamat ? Math.ceil((tamat - Date.now()) / 1000) : quiz.minit * 60;
      masa.textContent = !tamat ? '⏱️ ' + quiz.minit + ' minit · bermula apabila soalan pertama dijawab'
        : baki > 0 ? '⏱️ ' + Math.floor(baki / 60) + ':' + String(baki % 60).padStart(2, '0')
        : '⏰ Masa tamat! Hantar jawapan sekarang.';
      masa.classList.toggle('habis', !!tamat && baki <= 300);
    }
    function urusMasa(done) {
      if (!masa || masaSelesai) return;
      if (!done) store.del(masaKey);
      else if (!store.get(masaKey)) store.set(masaKey, String(Date.now() + quiz.minit * 60000));
      tikMasa();
    }

    function updateProgress() {
      const done = form.querySelectorAll('input[type=radio]:checked').length;
      urusMasa(done);
      bar.style.width = (done / N * 100) + '%';
      barLabel.textContent = 'Soalan ' + (cur + 1) + ' / ' + N + ' · ' + done + ' dijawab';
      saveLabel.textContent = !done ? 'Belum menjawab'
        : !cloud ? '💾 Disimpan automatik'
        : cloudState === 'saving' ? '⏳ Menyimpan…'
        : cloudState === 'fail' ? '💾 Disimpan dalam peranti ini sahaja'
        : '☁️ Disimpan';
      gridBtns.forEach((b, k) => {
        b.classList.toggle('done', !!form.querySelector('input[name="q' + k + '"]:checked'));
        b.classList.toggle('cur', k === cur);
      });
    }

    /* ---------- Simpan jawapan separuh jalan ---------- */
    // Disimpan serta-merta dalam peranti ini, dan di Google Sheet (tab "Draf") supaya boleh
    // disambung di peranti lain. Tanda kuiz: draf diabaikan jika soalan diterbitkan semula.
    const sig = quiz.questions.length + ':' + quiz.questions.map(q => q.q.length).join(',');
    const cloud = !quiz.demoKey && !!config.APPS_SCRIPT_URL;
    let draftName = nama.value.trim().toLowerCase();
    let touched = false;   // anak sudah memilih jawapan sejak laman dibuka
    let cloudTimer = null;
    let cloudState = '';   // '' | 'saving' | 'ok' | 'fail'
    const keyFor = n => 'draf.' + quiz.id + '.' + (n || '-');
    const collect = () => quiz.questions.map((_, i) => {
      const c = form.querySelector('input[name="q' + i + '"]:checked');
      return c ? c.value : '';
    });
    function saveDraft() {
      touched = true;
      const answers = collect();
      const d = answers.some(Boolean) ? { sig, answers, at: Date.now() } : null;
      if (d) store.set(keyFor(draftName), JSON.stringify(d)); else store.del(keyFor(draftName));
      queueCloud(draftName, d);
    }
    function queueCloud(n, d) {
      if (!cloud || !n) return;
      cloudPending = { action: d ? 'saveDraft' : 'clearDraft', quizId: quiz.id, nama: n, data: d ? JSON.stringify(d) : '' };
      cloudState = 'saving';
      updateProgress();
      clearTimeout(cloudTimer);
      cloudTimer = setTimeout(flushCloud, 1500);
    }
    function flushCloud() {
      clearTimeout(cloudTimer);
      const body = cloudPending;
      cloudPending = null;
      if (!body) return;
      postJSON(body)
        .then(r => { cloudState = r && r.ok ? 'ok' : 'fail'; })
        .catch(() => { cloudState = 'fail'; })
        .then(updateProgress);
    }
    function parseDraft(text) {
      try {
        const d = JSON.parse(text || 'null');
        return d && d.sig === sig && Array.isArray(d.answers) && d.answers.some(Boolean) ? d : null;
      } catch (e) { return null; }
    }
    function applyAnswers(answers) {
      quiz.questions.forEach((_, i) => {
        const card = document.getElementById('q' + (i + 1));
        card.querySelectorAll('.opt').forEach(o => o.classList.remove('chosen', 'correct', 'wrong'));
        card.querySelectorAll('.instant').forEach(x => x.remove());
        delete card.dataset.revealed;
        form.querySelectorAll('input[name="q' + i + '"]').forEach(r => {
          r.disabled = false;
          r.checked = r.value === answers[i];
          if (r.checked) markChosen(card, r.parentElement);
        });
        revealNow(i);
      });
      updateProgress();
    }

    const banner = el('div', { class: 'card resume hidden' });
    app.insertBefore(banner, form);
    function showBanner(d, fromOtherDevice) {
      const done = d.answers.filter(Boolean).length;
      const when = new Date(d.at).toLocaleString('ms-MY', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
      const go = el('button', { type: 'button', class: 'btn', text: '➜ Sambung menjawab' });
      const reset = el('button', { type: 'button', class: 'btn ghost', text: '🔄 Mula semula' });
      go.addEventListener('click', () => {
        const k = collect().findIndex(a => !a);
        showQ(k < 0 ? N - 1 : k);
        form.querySelector('.quiz-top').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      reset.addEventListener('click', () => {
        if (!confirm('Padam semua jawapan yang disimpan dan mula semula?')) return;
        store.del(keyFor(draftName));
        applyAnswers([]);
        queueCloud(draftName, null);
        flushCloud();
        banner.classList.add('hidden');
      });
      banner.innerHTML = '';
      banner.append(
        el('p', { class: 'resume-title', text: fromOtherDevice ? '☁️ Selamat kembali! Jawapan dari peranti lain dipulihkan.' : '💾 Selamat kembali! Jawapan kamu disimpan.' }),
        el('p', { class: 'muted', text: done + ' / ' + quiz.questions.length + ' soalan sudah dijawab · disimpan ' + when }),
        el('div', { class: 'actions' }, go, reset));
      banner.classList.remove('hidden');
    }
    function restore() {
      const n = draftName;
      const local = parseDraft(store.get(keyFor(n)));
      if (local) { applyAnswers(local.answers); showBanner(local, false); } else { banner.classList.add('hidden'); }
      if (!cloud || !n) return;
      // Ambil draf dari Google Sheet; guna yang paling baharu.
      postJSON({ action: 'loadDraft', quizId: quiz.id, nama: n }).then(r => {
        if (n !== draftName) return;
        if (!r || !r.ok) { cloudState = 'fail'; updateProgress(); return; }
        const remote = parseDraft(r.data);
        if (local && (!remote || local.at > remote.at)) { if (!touched) queueCloud(n, local); return; }
        if (!remote || touched) return;
        store.set(keyFor(n), JSON.stringify(remote));
        applyAnswers(remote.answers);
        showBanner(remote, true);
        cloudState = 'ok';
        updateProgress();
      }).catch(() => { cloudState = 'fail'; updateProgress(); });
    }
    // Hantar draf terakhir jika laman ditutup sebelum sempat disimpan.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'hidden' || !cloudPending) return;
      clearTimeout(cloudTimer);
      if (navigator.sendBeacon && navigator.sendBeacon(config.APPS_SCRIPT_URL, JSON.stringify(cloudPending))) cloudPending = null;
      else flushCloud();
    });
    // Tukar nama: pindah ke draf nama itu (jika belum menjawab), atau simpan di bawah nama baharu.
    nama.addEventListener('change', () => {
      const n = nama.value.trim().toLowerCase();
      if (n === draftName) return;
      const hadAnswers = collect().some(Boolean);
      const old = draftName;
      draftName = n;
      if (hadAnswers) {
        store.del(keyFor(old));
        if (cloud && old) postJSON({ action: 'clearDraft', quizId: quiz.id, nama: old }).catch(() => {});
        saveDraft();
      } else {
        restore();
      }
      loadPrev();
    });

    /* ---------- Markah cubaan sebelum ini ---------- */
    const histCard = el('div', { class: 'card history hidden' });
    app.insertBefore(histCard, banner);
    quiz._prev = [];
    function loadPrev() {
      const n = nama.value.trim();
      quiz._prev = [];
      histCard.classList.add('hidden');
      if (quiz.demoKey || !n) return;
      getHistory(n, quiz.id).then(h => {
        if (nama.value.trim() !== n) return;
        const prev = h.items.filter(r => r.quizId === quiz.id).sort((a, b) => a.attempt - b.attempt);
        quiz._prev = prev;
        if (!prev.length) return;
        histCard.innerHTML = '';
        histCard.append(el('h3', { text: '📊 Markah kamu sebelum ini' }));
        prev.forEach(r => histCard.append(histRow(r, false, null)));
        histCard.append(el('p', { class: 'muted', text: 'Ini cubaan ke-' + (prev[prev.length - 1].attempt + 1) +
          '. Jom cuba dapat markah lebih tinggi! 💪' }));
        histCard.classList.remove('hidden');
      });
    }

    restore();
    loadPrev();
    updateProgress();

    function setBusy(busy) {
      form.querySelectorAll('button[type=submit]').forEach(b => {
        b.disabled = busy;
        b.textContent = busy ? 'Menyemak… ⏳' : 'Hantar jawapan 🚀';
      });
    }
    // ?q=N (dari carian) → terus ke soalan N
    const startQ = parseInt(new URLSearchParams(location.search).get('q'), 10);
    showQ(startQ >= 1 && startQ <= N ? startQ - 1 : 0);

    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      msg.textContent = '';
      if (!nama.value.trim()) {
        msg.textContent = 'Isi nama dahulu ya. 😊';
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const answers = quiz.questions.map((_, i) => {
        const c = form.querySelector('input[name="q' + i + '"]:checked');
        return c ? c.value : '';
      });
      const blank = answers.filter(a => !a).length;
      if (blank && !confirm(blank + ' soalan belum dijawab. Hantar juga?')) return;

      clearTimeout(cloudTimer);
      cloudPending = null;
      setBusy(true);
      try {
        const result = quiz.demoKey
          ? gradeLocally(quiz, answers)
          // Lajur "Kelas" di Google Sheet diisi dengan tahap kuiz (contoh Tingkatan 2).
          : await gradeOnServer(quiz, answers, nama.value.trim(), levelOf(quiz.title) || '-');
        masaSelesai = true;
        store.del(masaKey);
        store.del(keyFor(draftName)); // sudah dihantar: draf tidak diperlukan lagi
        // Sheet memadam draf semasa menyemak; padam sekali lagi sekiranya simpanan lewat tiba selepas itu.
        if (cloud && draftName) postJSON({ action: 'clearDraft', quizId: quiz.id, nama: draftName }).catch(() => {});
        banner.remove();
        histCard.remove();
        if (!quiz.demoKey) {
          const prev = quiz._prev || [];
          result.attempt = result.attempt || (prev.length ? prev[prev.length - 1].attempt + 1 : 1);
          // Simpan jawapan anak supaya boleh dilihat semula dari Papan Misi.
          const anak = ((window.SITE || {}).ANAK || []).find(k => k.nama.toLowerCase() === nama.value.trim().toLowerCase());
          if (anak) simpanJawapan(quiz.id, anak.nama, { n: result.attempt, j: result.results.map(x => x.chosen || '-').join(''),
            k: result.results.map(x => x.answer).join(''), s: capKuiz(quiz), at: new Date().toISOString() });
          addLocalHistory(nama.value.trim(), { quizId: quiz.id, title: quiz.title, attempt: result.attempt,
            score: result.score, total: result.total, pct: pctOf(result), at: new Date().toISOString() });
        }
        showResult(quiz, form, result, nama);
      } catch (e) {
        msg.textContent = !navigator.onLine || e instanceof TypeError
          ? 'Tiada internet. Jawapan kamu masih disimpan. Sambung internet, kemudian tekan Hantar sekali lagi.'
          : e.message || 'Jawapan tidak dapat dihantar. Cuba lagi.';
        setBusy(false);
      }
    });
  }

  function markChosen(card, label) {
    card.querySelectorAll('.opt').forEach(o => o.classList.remove('chosen'));
    label.classList.add('chosen');
  }

  // Hanya untuk kuiz contoh (demoKey). Kuiz sebenar disemak di Google Sheet.
  function gradeLocally(quiz, answers) {
    let score = 0, total = 0;
    const results = quiz.questions.map((q, i) => {
      const answer = quiz.demoKey[i];
      const marks = q.marks || 1;
      const correct = answers[i] === answer;
      total += marks;
      if (correct) score += marks;
      return { chosen: answers[i], answer, correct };
    });
    return { ok: true, score, total, attempt: null, results };
  }

  async function postJSON(body) {
    const res = await fetch(config.APPS_SCRIPT_URL, {
      method: 'POST',
      // text/plain mengelakkan semakan CORS tambahan oleh Apps Script.
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body)
    });
    return res.json();
  }

  async function gradeOnServer(quiz, answers, nama, kelas) {
    if (!config.APPS_SCRIPT_URL) throw new Error('Kuiz belum disambungkan ke Google Sheet (APPS_SCRIPT_URL kosong dalam config.js).');
    const data = await postJSON({ action: 'submit', quizId: quiz.id, nama, kelas, answers });
    if (!data.ok) throw new Error(data.error || 'Ralat semasa menyemak jawapan.');
    return data;
  }

  function cheer(pct) {
    if (pct === 100) return ['⭐⭐⭐', 'Sempurna! Hebatnya kamu! 🏆'];
    if (pct >= 80) return ['⭐⭐⭐', 'Cemerlang! Teruskan! 🎉'];
    if (pct >= 60) return ['⭐⭐', 'Bagus! Sikit lagi nak cemerlang! 💪'];
    if (pct >= 40) return ['⭐', 'Boleh tahan! Semak jawapan dan cuba lagi 📚'];
    return ['🌱', 'Tak apa, setiap cubaan buat kita lebih pandai! 💛'];
  }

  function confetti() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colors = ['#ff8a3d', '#ffc145', '#2bb3a3', '#5b8def', '#ff6b6b'];
    for (let i = 0; i < 80; i++) {
      const c = el('span', { class: 'confetti' });
      c.style.left = Math.random() * 100 + 'vw';
      c.style.background = colors[i % colors.length];
      c.style.animationDuration = (2.2 + Math.random() * 2) + 's';
      c.style.animationDelay = (Math.random() * .6) + 's';
      c.style.borderRadius = i % 2 ? '50%' : '3px';
      document.body.append(c);
      setTimeout(() => c.remove(), 5000);
    }
  }

  // Satu baris markah: "Cubaan 2 (sekarang)   34/40 · 85%  📈 +6"
  function histRow(r, now, delta) {
    const right = el('span', { text: r.score + '/' + r.total + ' · ' + pctOf(r) + '%' });
    if (delta != null && delta !== 0) right.append(el('span', { class: 'delta ' + (delta > 0 ? 'up' : 'down'),
      text: '  ' + (delta > 0 ? '📈 +' : '📉 ') + delta }));
    const left = el('span', { text: 'Cubaan ' + r.attempt + (now ? ' (sekarang)' : '') });
    if (fmtDate(r.at)) left.append(el('small', { class: 'hist-date', text: fmtDate(r.at) }));
    return el('div', { class: 'hist-row' + (now ? ' now' : '') }, left, right);
  }

  // Markah semua cubaan untuk kuiz ini, termasuk yang baru dihantar.
  function compareBlock(quiz, result) {
    const prev = (quiz._prev || []).filter(r => r.attempt < (result.attempt || Infinity));
    if (!prev.length) return null;
    const last = prev[prev.length - 1];
    const box = el('div', { class: 'card history', style: 'text-align:left;margin:12px 0' },
      el('h3', { text: '📊 Perbandingan markah' }));
    prev.forEach(r => box.append(histRow(r, false, null)));
    box.append(histRow({ attempt: result.attempt, score: result.score, total: result.total, at: new Date().toISOString() }, true, result.score - last.score));
    return box;
  }

  // Penerangan jalan kerja (pilihan): quizzes/penerangan/<id>.json = { "penerangan": ["...", ...] }
  function tambahPenerangan(quiz) {
    fetch('quizzes/penerangan/' + quiz.id + '.json', { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null))
      .then(d => {
        const list = d && Array.isArray(d.penerangan) ? d.penerangan : [];
        list.forEach((t, i) => {
          const card = document.getElementById('q' + (i + 1));
          if (card && t) card.append(el('div', { class: 'explain' },
            el('strong', { text: '💡 Penerangan' }), el('p', { text: t })));
        });
      })
      .catch(() => {});
  }

  function showResult(quiz, form, result, nama) {
    form.querySelectorAll('.instant').forEach(x => x.remove());
    nama.disabled = true;
    form.querySelectorAll('input').forEach(i => { i.disabled = true; });
    // Semakan: paparkan semua soalan sekali gus (betul/salah).
    form.querySelectorAll('.quiz-top, .list-btn, .q-grid, .q-nav').forEach(x => x.remove());
    form.querySelectorAll('.q-card').forEach(c => c.classList.remove('hidden'));

    result.results.forEach((r, i) => {
      const card = document.getElementById('q' + (i + 1));
      card.querySelectorAll('.opt').forEach((o, j) => {
        o.classList.remove('chosen');
        if (LETTERS[j] === r.answer) o.classList.add('correct');
        else if (LETTERS[j] === r.chosen) o.classList.add('wrong');
      });
      card.querySelector('.q-no').after(el('span', { class: 'badge ' + (r.correct ? 'ok' : 'bad'),
        text: r.correct ? '✓ Betul' : (r.chosen ? '✗ Salah' : '✗ Tidak dijawab') }));
      if (!r.correct) card.append(el('p', { class: 'muted', text: 'Jawapan betul: ' + r.answer }));
    });
    tambahPenerangan(quiz);

    const pct = result.total ? Math.round(result.score / result.total * 100) : 0;
    const [stars, words] = cheer(pct);

    // Simpan markah terbaik dalam pelayar ini.
    const key = bestKey(quiz.id, nama.value);
    const prev = store.get(key);
    const prevScore = prev ? Number(prev.split('/')[0]) : -1;
    const isBest = result.score > prevScore;
    if (isBest) store.set(key, result.score + '/' + result.total);

    const ring = el('div', { class: 'ring' }, el('div', {}, String(result.score), el('small', { text: 'daripada ' + result.total })));
    ring.style.setProperty('--p', pct);
    const summary = el('div', { class: 'card lift result' },
      el('div', { class: 'stars', text: stars }),
      ring,
      el('h2', { text: words }),
      el('p', { class: 'muted', text: pct + '%' + (result.attempt ? ' · Cubaan ke-' + result.attempt : '') +
        (isBest && prevScore >= 0 ? ' · 🎖️ Rekod baharu!' : '') }),
      compareBlock(quiz, result),
      el('p', { class: 'muted', text: 'Tatal ke bawah untuk semak jawapan.' }),
      el('div', { class: 'actions' },
        el('a', { class: 'btn teal', href: location.href, text: '🔁 Cuba lagi' }),
        el('a', { class: 'btn', href: 'index.html', text: '🏠 Kuiz lain' }),
        el('a', { class: 'btn ghost', href: 'misi.html', text: '🎯 Papan Misi' })));
    app.prepend(summary);
    app.children[1].classList.remove('lift');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (pct >= 80) confetti();
  }
})();
