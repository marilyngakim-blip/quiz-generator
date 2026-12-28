// Kertas soalan untuk dicetak: semua soalan, pilihan dan rajah, tanpa jawapan,
// serta kertas jawapan (bulatan A–D/E) di halaman akhir.
(function () {
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const paper = document.getElementById('paper');
  const quizId = new URLSearchParams(location.search).get('id');

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  const HAN = /[\u3400-\u9fff]/;
  // Pinyin di atas aksara Cina, jika kuiz ada medan py / optionsPy.
  // Perkataan rumi di celah hanzi (cth "Pukul Lima") kekal kecil; angka dan I/II/III sama besar dengan hanzi.
  const LATIN = /([A-Za-z\u00c0-\u024f]{3,}(?:[ ’'][A-Za-z\u00c0-\u024f]+)*)/;
  function addText(node, text) {
    for (const part of text.split(LATIN)) {
      if (!part) continue;
      node.append(LATIN.test(part) && !/^[IVX]+$/.test(part) ? el('span', 'lat', part) : part);
    }
  }
  function zh(cls, text, py) {
    const n = el('span', cls);
    const toks = String(py || '').split(/\s+/).filter(Boolean);
    if (!toks.length && !HAN.test(text)) { n.textContent = text; return n; }
    n.classList.add('zh');
    let k = 0, buf = '';
    for (const ch of String(text)) {
      if (HAN.test(ch) && k < toks.length) {
        if (buf) { addText(n, buf); buf = ''; }
        const r = el('span', 'rb');
        r.append(el('span', 'py', toks[k++]), el('span', 'hz', ch));
        n.append(r);
      } else if (/[，。？！：；、”’）》]/.test(ch) && !buf && n.lastChild && /^(rb|ikat)$/.test(n.lastChild.className)) {
        // Tanda baca melekat pada hanzi sebelumnya supaya tidak jatuh di awal baris.
        let w = n.lastChild;
        if (w.className === 'rb') { w = el('span', 'ikat'); w.append(n.lastChild); n.append(w); }
        w.append(ch);
      } else buf += ch;
    }
    if (buf) addText(n, buf);
    return n;
  }

  document.getElementById('printBtn').addEventListener('click', () => window.print());
  document.getElementById('withSheet').addEventListener('change', e => {
    document.body.classList.toggle('no-sheet', !e.target.checked);
  });

  if (!quizId || !/^[a-z0-9._-]+$/i.test(quizId)) {
    paper.innerHTML = '<p class="err">Pautan kuiz tidak sah.</p>';
    return;
  }
  document.getElementById('back').href = 'quiz.html?id=' + encodeURIComponent(quizId);

  // Petikan pemahaman sebagai teks: dicetak sekali sahaja sebelum soalan.
  let petikan = null;
  const adaPetikan = /^bahasa-cina-.*(pemahaman|karangan-kartun)/.test(quizId)
    ? fetch('quizzes/petikan/' + quizId + '.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null)
    : Promise.resolve(null);
  function kotakPetikan(p) {
    const pair = (d, cls) => { const n = el('div', cls || 'pt-s'); n.append(zh(null, d.zh, d.py)); if (d.ms) n.append(el('div', 'tr', d.ms)); return n; };
    const box = el('section', 'petikan');
    if (p.tajuk) box.append(pair(p.tajuk, 'pt-tajuk'));
    (p.dialog || []).forEach(d => box.append(pair(d)));
    if (p.rangka) {
      const r = el('div', 'pt-rangka');
      if (p.rangka.tajuk) r.append(pair(p.rangka.tajuk, 'pt-tajuk'));
      p.rangka.baris.forEach(b => { const w = el('div', 'pt-baris'), c = el('div'); b.isi.forEach(d => c.append(pair(d))); w.append(pair(b.label, 'pt-label'), c); r.append(w); });
      box.append(r);
    }
    if (p.sub) box.append(pair(p.sub, 'pt-tajuk'));
    p.perenggan.forEach((ayat, n) => { const w = el('div', 'pt-p'); if (p.nombor) w.append(el('b', null, '[' + (n + 1) + ']')); ayat.forEach(d => w.append(pair(d))); box.append(w); });
    return box;
  }

  Promise.all([fetch('quizzes/' + quizId + '.json', { cache: 'no-store' })
    .then(r => { if (!r.ok) throw new Error(); return r.json(); }), adaPetikan])
    .then(([quiz, p]) => { petikan = p; render(quiz); })
    .catch(() => { paper.innerHTML = '<p class="err">Kuiz tidak dijumpai.</p>'; });

  function infoRow(a, b) {
    const tr = el('tr');
    tr.append(el('td', null, a[0]), el('td', 'line', a[1] || ''), el('td', null, '  ' + b[0]), el('td', 'line', b[1] || ''));
    return tr;
  }

  function render(quiz) {
    const qs = quiz.questions || [];
    const total = qs.reduce((n, q) => n + (Number(q.marks) || 1), 0);
    const nOpt = Math.max(...qs.map(q => q.options.length), 4);
    document.title = quiz.title + ' – cetak';
    paper.innerHTML = '';

    // Pengepala: tajuk + ruang maklumat murid
    const head = el('header', 'head');
    const info = el('table', 'info');
    info.append(infoRow(['Nama:'], ['Kelas:']), infoRow(['Tarikh:'], ['Markah:', ' '.repeat(14) + '/ ' + total]));
    head.append(el('h1', null, quiz.title), el('div', 'meta', qs.length + ' soalan · Jumlah markah ' + total), info,
      el('p', 'arahan', 'Arahan: Jawab semua soalan. Bulatkan jawapan yang betul, atau hitamkan bulatan di Kertas Jawapan.'));
    paper.append(head);

    if (petikan && petikan.perenggan.length) paper.append(kotakPetikan(petikan));

    // Soalan
    const list = el('ol', 'qs');
    qs.forEach((q, i) => {
      const li = el('li', 'q');
      const body = el('div');
      // Buang nombor di awal teks (cth "6. ...") supaya tidak berganda.
      const qText = zh('text', String(q.q).replace(/^\s*\d+\s*[.)]\s+/, ''), q.py);
      body.append(el('div', 'text'));
      body.lastChild.append(qText);
      if (q.ms) body.append(el('div', 'tr', 'BM: ' + q.ms));
      if (q.en) body.append(el('div', 'tr', 'BI: ' + q.en));
      if (q.image && petikan && q.image === petikan.gambar) {
        if (!petikan.perenggan.length) body.append(kotakPetikan(petikan));
      } else if (q.image) {
        const img = el('img');
        img.src = 'quizzes/' + q.image;
        img.alt = 'Rajah soalan ' + (i + 1);
        body.append(img);
      }
      const longest = Math.max(...q.options.map(o => String(o).length));
      const ul = el('ul', 'opts' + (q.optionsMs ? ' two' : longest <= 12 && q.options.length === 5 ? ' five' : longest <= 32 ? ' two' : ''));
      q.options.forEach((o, j) => {
        const opt = el('li');
        // Pilihan bergambar (teks pilihan hanya huruf itu sendiri): paparkan huruf sahaja.
        const t = String(o).trim().replace(/[()]/g, '');
        let span = t === LETTERS[j] ? el('span') : zh(null, o, (q.optionsPy || [])[j]);
        const ms = (q.optionsMs || [])[j], en = (q.optionsEn || [])[j];
        const extra = [ms, en].filter((x, n, a) => x && x !== o && a.indexOf(x) === n);
        if (extra.length) { const w = el('span'); w.append(span, el('small', 'tr', extra.join(' · '))); span = w; }
        opt.append(el('b', null, LETTERS[j] + '.'), span);
        ul.append(opt);
      });
      body.append(ul);
      li.append(el('span', 'no', (i + 1) + '.'), body);
      list.append(li);
    });
    paper.append(list);

    // Kertas jawapan
    const sheet = el('section', 'sheet');
    const info2 = el('table', 'info');
    info2.append(infoRow(['Nama:'], ['Kelas:']));
    sheet.append(el('h2', null, 'Kertas Jawapan'), el('div', 'meta', quiz.title), info2);
    const grid = el('div', 'grid');
    // Nombor menurun ikut lajur: 1–10 | 11–20 | 21–30
    grid.style.gridTemplateRows = 'repeat(' + Math.ceil(qs.length / 3) + ', auto)';
    qs.forEach((q, i) => {
      const row = el('div', 'row');
      row.append(el('span', 'n', (i + 1) + '.'));
      for (let j = 0; j < Math.max(q.options.length, 4) && j < nOpt; j++) row.append(el('span', 'bub', LETTERS[j]));
      grid.append(row);
    });
    sheet.append(grid);
    paper.append(sheet);
  }
})();
