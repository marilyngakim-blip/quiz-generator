// Permainan Cari Kata (word search) daripada perkataan dalam sesuatu kuiz.
// carikata.html?quiz=<id kuiz>
(function () {
  const { decorateHero, subjectOf, levelOf, store, currentKid } = window.KUIZ;
  const app = document.getElementById('app');
  const quizId = new URLSearchParams(location.search).get('quiz');
  decorateHero();

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function fail(msg) {
    app.innerHTML = '';
    const c = el('div', 'card lift');
    c.append(el('p', 'error', msg));
    const a = el('a', 'btn', '🏠 Kembali'); a.href = 'index.html';
    c.append(a);
    app.append(c);
  }
  if (!quizId || !/^[a-z0-9._-]+$/i.test(quizId)) { fail('Pautan permainan tidak sah.'); return; }
  const toQuiz = document.getElementById('toQuiz');
  toQuiz.href = 'quiz.html?id=' + encodeURIComponent(quizId);
  toQuiz.classList.remove('hidden');

  /* ---------- Pilih perkataan daripada kuiz ---------- */
  // Perkataan umum yang tidak sesuai untuk dicari.
  const STOP = new Set(('DAN YANG ATAU DENGAN UNTUK KEPADA DARIPADA DALAM PADA ADALAH IALAH IAITU TIDAK BUKAN SEMUA ' +
    'ANTARA BERIKUT MANAKAH APAKAH BAGI OLEH SEBAGAI JUGA LEBIH KURANG SAHAJA SANGAT SAMA BOLEH AKAN TELAH SUDAH ' +
    'KERANA JIKA APABILA SETIAP BANYAK SEDIKIT BESAR KECIL BERAPA MANA SIAPA MENGAPA BAGAIMANA BERDASARKAN RAJAH ' +
    'JADUAL SOALAN JAWAPAN PERNYATAAN BETUL SALAH ORANG TERDAPAT MENJADI MEMPUNYAI DIGUNAKAN SEPERTI SELEPAS ' +
    'SEBELUM KETIKA SEMASA MASA TAHUN HARI NOMBOR SATU DUA TIGA EMPAT LIMA ENAM TUJUH LAPAN SEMBILAN SEPULUH ' +
    'BAHAWA SUPAYA TETAPI MAKA HANYA MASIH BELUM PERLU DAPAT BUAT IALAH LAIN HAL CARA JENIS BAHAGIAN ' +
    'THE AND FOR WITH FROM THAT THIS WHICH WHAT ARE NOT ALL NONE BOTH ONLY WILL WOULD SHOULD COULD DOWN UPWARDS ' +
    'USES USED THEY THEIR THERE WHEN HAVE HAS BEEN INTO MORE LESS MOST SOME MANY THAN THEN ALSO EACH SHOWS SHOWN ' +
    'BELOW ABOVE DIAGRAM TABLE FOLLOWING STATEMENT TRUE FALSE CORRECT BASED DOES CANNOT ABOUT AFTER BEFORE ' +
    'BECAUSE WHERE WHILE OTHER SAME DIFFERENT NUMBER TIMES ANSWER QUESTION PERSON PEOPLE BERADA KEADAAN MENGGUNAKAN TERLETAK DIKENALI MERUPAKAN MENYEBABKAN BERLAKU MEMBERI').split(' '));

  // Kuiz bahasa Cina (cth Sains SJKC): istilah dalam pilihan jawapan (2–6 aksara Han) menjadi perkataan.
  const HAN = /[\u3400-\u9fff]/;
  function isChinese(quiz) {
    const opts = quiz.questions.flatMap(q => q.options || []);
    return opts.filter(o => HAN.test(o)).length >= opts.length / 2;
  }
  function pickChinese(quiz, howMany, maxLen) {
    const score = new Map();
    quiz.questions.forEach(q => (q.options || []).forEach(o => {
      const w = String(o).trim();
      // Istilah 2–5 aksara tanpa kata fungsi (frasa seperti 多喝一杯汽水 diabaikan).
      if (/^[\u3400-\u9fff]{2,5}$/.test(w) && w.length <= maxLen && !/[的和是有一在不能使多了会都很也就把被让给要]/.test(w))
        score.set(w, (score.get(w) || 0) + 1 + Math.random());
    }));
    const top = [...score.keys()].sort(() => Math.random() - .5);
    const out = [];
    for (const w of top) {
      if (out.length >= howMany) break;
      if (!out.some(o => o.includes(w) || w.includes(o))) out.push(w);
    }
    return out;
  }
  function hanFiller(quiz) {
    const set = new Set();
    quiz.questions.forEach(q => [q.q].concat(q.options || []).forEach(t => String(t).split('').forEach(ch => { if (HAN.test(ch)) set.add(ch); })));
    return [...set].join('');
  }

  function pickWords(quiz, howMany, maxLen) {
    if (isChinese(quiz)) return pickChinese(quiz, howMany, Math.min(maxLen, 6));
    const score = new Map();
    const add = (text, w8) => String(text).replace(/\d+/g, ' ').split(/[^A-Za-zÀ-ÿ'-]+/).forEach(raw => {
      const w = raw.toUpperCase().replace(/['-]/g, '').normalize('NFD').replace(/[̀-ͯ]/g, '');
      if (w.length < 4 || w.length > maxLen || !/^[A-Z]+$/.test(w) || STOP.has(w)) return;
      score.set(w, (score.get(w) || 0) + w8 + w.length / 20);
    });
    quiz.questions.forEach(q => {
      (q.options || []).forEach(o => add(o, 2));   // pilihan jawapan: perkataan topik
      add(q.q, 0.5);                               // teks soalan: sandaran
    });
    const ranked = [...score.entries()].sort((a, b) => b[1] - a[1]).map(e => e[0]);
    // Ambil secara rawak daripada 3× bilangan teratas supaya setiap permainan berbeza.
    const top = ranked.slice(0, Math.max(howMany * 3, howMany));
    for (let i = top.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [top[i], top[j]] = [top[j], top[i]]; }
    // Elak perkataan yang terkandung dalam perkataan lain (cth BULAN dalam BULANAN).
    const out = [];
    for (const w of top) {
      if (out.length >= howMany) break;
      if (!out.some(o => o.includes(w) || w.includes(o))) out.push(w);
    }
    return out;
  }

  /* ---------- Bina grid ---------- */
  function buildGrid(words, size, dirs, filler) {
    for (let attempt = 0; attempt < 30; attempt++) {
      const g = Array.from({ length: size }, () => Array(size).fill(''));
      const placed = [];
      let ok = true;
      for (const w of [...words].sort((a, b) => b.length - a.length)) {
        let done = false;
        for (let t = 0; t < 300 && !done; t++) {
          const [dr, dc] = dirs[Math.floor(Math.random() * dirs.length)];
          const r0 = Math.floor(Math.random() * size), c0 = Math.floor(Math.random() * size);
          const r1 = r0 + dr * (w.length - 1), c1 = c0 + dc * (w.length - 1);
          if (r1 < 0 || r1 >= size || c1 < 0 || c1 >= size) continue;
          let fits = true;
          for (let k = 0; k < w.length; k++) {
            const ch = g[r0 + dr * k][c0 + dc * k];
            if (ch && ch !== w[k]) { fits = false; break; }
          }
          if (!fits) continue;
          const cells = [];
          for (let k = 0; k < w.length; k++) { g[r0 + dr * k][c0 + dc * k] = w[k]; cells.push((r0 + dr * k) * size + c0 + dc * k); }
          placed.push({ word: w, cells });
          done = true;
        }
        if (!done) { ok = false; break; }
      }
      if (!ok) continue;
      const AZ = filler || 'AAAABBCDEEEEFGHIIIIJKKLLMMNNNOOPRRSSTTUUUWY';
      for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (!g[r][c]) g[r][c] = AZ[Math.floor(Math.random() * AZ.length)];
      return { grid: g, placed };
    }
    return null;
  }

  /* ---------- Permainan ---------- */
  fetch('quizzes/' + quizId + '.json', { cache: 'no-store' })
    .then(r => { if (!r.ok) throw new Error(); return r.json(); })
    .then(quiz => {
      const sub = subjectOf(quiz.title);
      document.title = 'Cari Kata – ' + quiz.title;
      document.getElementById('title').textContent = '🔤 Cari Kata';
      document.getElementById('subtitle').textContent = sub.emoji + ' ' + quiz.title;
      start(quiz);
    })
    .catch(() => fail('Kuiz tidak dijumpai.'));

  function start(quiz) {
    // Tahun 1–3: grid kecil, mendatar & menegak sahaja. Tahap lain: lebih besar, semua arah.
    const lv = levelOf(quiz.title) || '';
    const easy = /^Tahun [1-3]$/.test(lv);
    const size = easy ? 9 : 12;
    const n = easy ? 6 : 9;
    const dirs = easy ? [[0, 1], [1, 0]]
      : [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]];
    const zh = isChinese(quiz);
    const gsize = zh ? (easy ? 7 : 9) : size;   // istilah Cina pendek: grid lebih kecil
    const words = pickWords(quiz, n, gsize);
    if (words.length < 4) { fail('Kuiz ini tidak cukup perkataan untuk permainan Cari Kata (cth kuiz nombor). Cuba kuiz lain. 🙂'); return; }
    const built = buildGrid(words, gsize, dirs, zh ? hanFiller(quiz) : null);
    if (!built) { fail('Grid tidak dapat dibina. Tekan muat semula untuk cuba lagi.'); return; }
    render(quiz, built, gsize, easy, zh);
  }

  const COLORS = ['#ffd166', '#9be3d8', '#b7c9ff', '#ffb3b3', '#c8f2a6', '#f5c2ff', '#ffd6a5', '#a0e7ff', '#e2d1ff', '#fff1a8'];

  function render(quiz, built, size, easy, zh) {
    const { grid, placed } = built;
    app.innerHTML = '';
    const found = new Set();
    const t0 = Date.now();

    const info = el('div', 'card lift ck-info');
    const counter = el('b', null, '0 / ' + placed.length + ' dijumpai');
    const timer = el('span', 'muted', '⏱️ 0:00');
    info.append(counter, timer,
      el('p', 'muted ck-help', (zh ? '找字：' : '') + (easy ? 'Perkataan tersembunyi mendatar → dan menegak ↓. Tekan huruf pertama, kemudian huruf terakhir (atau seret).'
        : 'Perkataan boleh mendatar, menegak, pepenjuru dan terbalik. Tekan huruf pertama, kemudian huruf terakhir (atau seret).')));
    const tick = setInterval(() => {
      const s = Math.floor((Date.now() - t0) / 1000);
      timer.textContent = '⏱️ ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    }, 1000);

    const board = el('div', 'ck-grid');
    board.style.setProperty('--n', size);
    const cells = [];
    grid.forEach((row, r) => row.forEach((ch, c) => {
      const d = el('div', 'ck-cell', ch);
      d.dataset.i = r * size + c;
      cells.push(d);
      board.append(d);
    }));

    const list = el('div', 'ck-words');
    const chips = new Map();
    placed.forEach((p, k) => {
      const chip = el('span', 'ck-word', p.word);
      chip.style.setProperty('--wc', COLORS[k % COLORS.length]);
      chips.set(p.word, chip);
      list.append(chip);
    });
    app.append(info, board, list);

    // ---------- Pilih huruf: seret, atau tekan huruf pertama kemudian huruf terakhir ----------
    let startI = null, lastLine = [];
    const rc = i => [Math.floor(i / size), i % size];
    function lineBetween(a, b) {
      const [r0, c0] = rc(a), [r1, c1] = rc(b);
      const dr = Math.sign(r1 - r0), dc = Math.sign(c1 - c0);
      const len = Math.max(Math.abs(r1 - r0), Math.abs(c1 - c0));
      if (!(r0 === r1 || c0 === c1 || Math.abs(r1 - r0) === Math.abs(c1 - c0))) return [a];
      return Array.from({ length: len + 1 }, (_, k) => (r0 + dr * k) * size + c0 + dc * k);
    }
    function paint(line) {
      cells.forEach(c => c.classList.remove('sel'));
      line.forEach(i => cells[i].classList.add('sel'));
      lastLine = line;
    }
    function finishSelection(line) {
      const word = line.map(i => cells[i].textContent).join('');
      const rev = word.split('').reverse().join('');
      const hit = placed.find(p => !found.has(p.word) && (p.word === word || p.word === rev) &&
        p.cells.length === line.length && (p.cells.every((c, k) => c === line[k]) || p.cells.every((c, k) => c === line[line.length - 1 - k])));
      paint([]);
      if (!hit) { if (line.length > 1) board.classList.add('shake'), setTimeout(() => board.classList.remove('shake'), 300); return; }
      found.add(hit.word);
      const color = COLORS[placed.indexOf(hit) % COLORS.length];
      hit.cells.forEach(i => { cells[i].classList.add('found'); cells[i].style.setProperty('--fc', color); });
      chips.get(hit.word).classList.add('done');
      counter.textContent = found.size + ' / ' + placed.length + ' dijumpai';
      if (found.size === placed.length) win();
    }
    const cellAt = e => {
      const t = document.elementFromPoint(e.clientX, e.clientY);
      return t && t.classList && t.classList.contains('ck-cell') ? +t.dataset.i : null;
    };
    let dragging = false, downI = null, moved = false;
    board.addEventListener('pointerdown', e => {
      const i = cellAt(e); if (i == null) return;
      e.preventDefault();
      dragging = true; moved = false; downI = i;
      if (startI == null) paint([i]);
    });
    board.addEventListener('pointermove', e => {
      if (!dragging) return;
      const i = cellAt(e); if (i == null) return;
      if (i !== downI) moved = true;
      if (moved) paint(lineBetween(downI, i));
    });
    window.addEventListener('pointerup', e => {
      if (!dragging) return;
      dragging = false;
      if (moved) { startI = null; finishSelection(lastLine); return; }
      // Ketik: huruf pertama, kemudian huruf terakhir.
      if (startI == null) { startI = downI; paint([downI]); cells[downI].classList.add('start'); }
      else {
        cells[startI].classList.remove('start');
        const line = lineBetween(startI, downI);
        startI = null;
        finishSelection(line);
      }
    });

    function win() {
      clearInterval(tick);
      const s = Math.floor((Date.now() - t0) / 1000);
      const kid = currentKid();
      const best = kid ? Number(store.get('ck.' + quizId + '.' + kid.nama.toLowerCase()) || 0) : 0;
      const record = kid && (!best || s < best);
      if (record) store.set('ck.' + quizId + '.' + kid.nama.toLowerCase(), String(s));
      info.classList.remove('lift');
      const box = el('div', 'card lift result');
      box.append(el('div', 'stars', '⭐⭐⭐'), el('h2', null, 'Hebat' + (kid ? ', ' + kid.nama : '') + '! Semua perkataan dijumpai 🎉'),
        el('p', 'muted', 'Masa: ' + Math.floor(s / 60) + ' min ' + (s % 60) + ' saat' +
          (record && best ? ' · 🎖️ Rekod baharu!' : best ? ' · Rekod terbaik: ' + Math.floor(best / 60) + ':' + String(best % 60).padStart(2, '0') : '')));
      const again = el('button', 'btn teal', '🔁 Main lagi'); again.type = 'button';
      again.addEventListener('click', () => start(quiz));
      const toQ = el('a', 'btn', '📝 Jawab kuiz'); toQ.href = 'quiz.html?id=' + encodeURIComponent(quizId);
      const acts = el('div', 'actions'); acts.append(again, toQ);
      box.append(acts);
      app.prepend(box);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      confetti();
    }
  }

  function confetti() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const colors = ['#ff8a3d', '#ffc145', '#2bb3a3', '#5b8def', '#ff6b6b'];
    for (let i = 0; i < 70; i++) {
      const c = el('span', 'confetti');
      c.style.left = Math.random() * 100 + 'vw';
      c.style.background = colors[i % colors.length];
      c.style.animationDuration = (2.2 + Math.random() * 2) + 's';
      c.style.animationDelay = (Math.random() * .6) + 's';
      document.body.append(c);
      setTimeout(() => c.remove(), 5000);
    }
  }
})();
