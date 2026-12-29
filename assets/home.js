(function () {
  const { SITE, LAIN, decorateHero, subjectOf, levelOf, store, currentKid, getHistory, byQuiz, pctOf, fmtDate, folderOf } = window.KUIZ;
  const $ = id => document.getElementById(id);
  let quizzes = [];
  let subject = null;                       // nama subjek yang dipilih
  let level = (currentKid() || {}).tahap || null; // tahap yang dipaparkan (null = semua)
  let status = 'all';                       // all | done | todo
  let history = new Map();                  // quizId → [cubaan…] anak yang dipilih
  let historySource = '';
  const openFolders = new Set();           // folder yang sedang dibuka

  $('title').textContent = SITE.TAJUK || 'Jom Kuiz!';
  $('subtitle').textContent = SITE.SUBTAJUK || '';
  decorateHero();

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  // Kuiz tanpa tahap dalam tajuk dipaparkan untuk semua tahap.
  // Item boleh jadi kuiz (dari index.json) atau pautan aplikasi (SITE.PAUTAN) dengan subjek/tahap sendiri.
  const itemLevel = q => q.tahap || levelOf(q.title);
  const itemSubject = q => (q.subjek && (SITE.SUBJEK || []).find(s => s.nama === q.subjek)) || subjectOf(q.title);
  const inLevel = q => !level || !itemLevel(q) || itemLevel(q) === level;
  const subjectsForLevel = () => (SITE.SUBJEK || []).filter(s => !level || !s.tahap || s.tahap.indexOf(level) >= 0);

  function renderAll() { renderKids(); renderLevels(); renderSubjects(); renderList(); if ($('search').value.trim().length >= 2) { searchAllLevels = false; runSearch(); } }

  /* ---------- Pilih anak ---------- */
  // Ikon anak: gambar (k.ikon) jika ada, jika tidak emoji.
  function ikonAnak(k) {
    const s = el('span', 'e', k.ikon || k.gerak ? null : k.emoji || '🙂');
    if (k.ikon) { const g = el('img', 'ikon-anak'); g.src = k.ikon; g.alt = ''; s.append(g); }
    else if (k.gerak) s.append(el('span', 'gerak-' + k.gerak, k.emoji));
    return s;
  }
  function renderKids() {
    const kids = SITE.ANAK || [];
    if (!kids.length) return;
    $('who').classList.remove('hidden');
    const me = currentKid();
    $('hello').textContent = me ? 'Hai, ' + me.nama + '! ' + (me.emoji || '👋') : 'Hai! 👋';
    if (me && me.ikon) {
      const g = el('img', 'ikon-anak');
      g.src = me.ikon; g.alt = '';
      $('hello').textContent = 'Hai, ' + me.nama + '! ';
      $('hello').append(g);
    }
    if (me && !me.ikon && me.gerak) {
      $('hello').textContent = 'Hai, ' + me.nama + '! ';
      $('hello').append(el('span', 'gerak-' + me.gerak, me.emoji));
    }
    const box = $('kids');
    box.innerHTML = '';
    kids.forEach(k => {
      const b = el('button', 'kid' + (me && me.nama === k.nama ? ' active' : ''));
      b.type = 'button';
      b.append(ikonAnak(k), el('b', null, k.nama), el('small', null, k.tahap || ''));
      b.addEventListener('click', () => {
        store.set('anak', k.nama);
        level = k.tahap || null;
        subject = null;
        status = 'all';
        history = new Map();
        renderAll();
        loadHistory();
      });
      box.append(b);
    });
  }

  /* ---------- Rekod markah anak ---------- */
  function loadHistory() {
    const me = currentKid();
    if (!me) { renderRecord(); return; }
    $('record').classList.remove('hidden');
    $('record').textContent = '⏳ Memuatkan rekod ' + me.nama + '…';
    getHistory(me.nama).then(h => {
      if ((currentKid() || {}).nama !== me.nama) return; // anak lain sudah dipilih
      history = byQuiz(h.items);
      historySource = h.source;
      renderRecord();
      renderList();
    });
  }

  function renderRecord() {
    const me = currentKid();
    const box = $('record');
    $('statusFilter').classList.toggle('hidden', !me);
    if (!me) { box.classList.add('hidden'); return; }
    box.classList.remove('hidden');
    box.innerHTML = '';
    const quizIds = [...history.keys()].filter(id => quizzes.some(q => q.id === id));
    if (!quizIds.length) {
      box.append(el('b', null, '📋 Rekod ' + me.nama), el('span', null, 'Belum ada kuiz dijawab. Jom mula! 🚀'));
      return;
    }
    const latest = quizIds.map(id => { const a = history.get(id); return a[a.length - 1]; });
    const tries = quizIds.reduce((n, id) => n + history.get(id).length, 0);
    const avg = Math.round(latest.reduce((n, r) => n + pctOf(r), 0) / latest.length);
    const btn = el('button', 'chip-btn', 'Lihat kuiz yang sudah dijawab');
    btn.type = 'button';
    btn.addEventListener('click', () => {
      status = 'done'; subject = null; level = null;
      renderLevels(); renderSubjects(); renderList();
      $('listTitle').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    box.append(...[
      el('b', null, '📋 Rekod ' + me.nama),
      el('span', null, quizIds.length + ' kuiz dijawab · ' + tries + ' cubaan · purata markah terkini ' + avg + '%'),
      historySource === 'local' ? el('small', 'muted', '(rekod dalam peranti ini – Google Sheet tidak dapat dihubungi)') : null,
      btn].filter(Boolean));
  }

  /* ---------- Pilih tahap ---------- */
  function renderLevels() {
    const box = $('levels');
    box.innerHTML = '';
    [null].concat(SITE.TAHAP || []).forEach(t => {
      const b = el('button', 'chip-btn' + (level === t ? ' active' : ''), t || 'Semua tahap');
      b.type = 'button';
      b.addEventListener('click', () => {
        level = t;
        if (subject && !subjectsForLevel().some(s => s.nama === subject)) subject = null;
        renderLevels(); renderSubjects(); renderList();
      });
      box.append(b);
    });
  }

  /* ---------- Petak subjek ---------- */
  function renderSubjects() {
    const counts = new Map();
    quizzes.filter(q => inLevel(q) && !q.folder).forEach(q => { const s = itemSubject(q); counts.set(s.nama, (counts.get(s.nama) || 0) + 1); });
    const list = subjectsForLevel();
    if (counts.get(LAIN.nama)) list.push(LAIN);

    const box = $('subjects');
    box.innerHTML = '';
    list.forEach(s => {
      const n = counts.get(s.nama) || 0;
      const b = el('button', 'subject' + (n ? '' : ' empty-subject') + (subject === s.nama ? ' active' : ''));
      b.type = 'button';
      b.style.setProperty('--c', s.warna);
      b.append(el('span', 'e', s.emoji), el('b', null, s.nama), el('small', null, n ? n + ' kuiz' : 'Akan datang'));
      b.addEventListener('click', () => {
        subject = subject === s.nama ? null : s.nama;
        renderSubjects();
        renderList();
        $('listTitle').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      box.append(b);
    });
  }

  /* ---------- Senarai kuiz ---------- */
  function renderList() {
    const me = currentKid();
    const answered = q => !q.url && history.has(q.id);
    const shown = quizzes.filter(q => inLevel(q) && (!subject || itemSubject(q).nama === subject) &&
      (status === 'all' || (status === 'done' ? answered(q) : !q.url && !answered(q))));
    document.querySelectorAll('#statusFilter button').forEach(b => b.classList.toggle('active', b.dataset.f === status));
    const s = subject && ((SITE.SUBJEK || []).find(x => x.nama === subject) || LAIN);
    const head = status === 'done' ? '✅ Sudah dijawab' : status === 'todo' ? '⏳ Belum dijawab' : 'Semua kuiz';
    $('listTitle').textContent = (s ? s.emoji + ' ' + s.nama : head) + (level ? ' · ' + level : '');
    $('showAll').classList.toggle('hidden', !subject);

    const box = $('list');
    box.innerHTML = '';
    if (!shown.length) {
      box.append(el('div', 'empty', status === 'done' ? 'Belum ada kuiz yang dijawab di sini. Jom cuba satu! 🚀'
        : status === 'todo' ? 'Semua kuiz di sini sudah dijawab. Hebat! 🎉'
        : subject ? 'Belum ada kuiz untuk subjek ini. Nantikan! 🌱' : 'Belum ada kuiz untuk tahap ini. Nantikan! 🌱'));
      return;
    }
    // Kumpul kuiz dalam folder: subjek → tahap → unit/bab/topikal.
    const subjOrder = n => { const i = (SITE.SUBJEK || []).findIndex(x => x.nama === n); return i < 0 ? 99 : i; };
    const lvlOrder = n => { const i = (SITE.TAHAP || []).indexOf(n); return i < 0 ? 99 : i; };
    const groups = new Map();
    shown.forEach(q => {
      const sub = itemSubject(q);
      const lv = itemLevel(q) || '';
      const f = q.url ? folderPautan(q.folder) : folderOf(q.title, q.id);
      const key = sub.nama + '|' + lv + '|' + f.nama;
      if (!groups.has(key)) groups.set(key, { sub, lv, f, items: [] });
      groups.get(key).items.push(q);
    });
    const list = [...groups.values()].sort((a, b) =>
      subjOrder(a.sub.nama) - subjOrder(b.sub.nama) || lvlOrder(a.lv) - lvlOrder(b.lv) ||
      a.f.susun[0] - b.f.susun[0] || String(a.f.susun[1]).localeCompare(String(b.f.susun[1])) || a.f.susun[2] - b.f.susun[2]);
    const natural = (a, b) => a.title.localeCompare(b.title, 'ms', { numeric: true });

    list.forEach(g => {
      const key = g.sub.nama + '|' + g.lv + '|' + g.f.nama;
      const det = el('details', 'folder');
      det.style.setProperty('--c', g.sub.warna);
      det.open = list.length === 1 || openFolders.has(key);
      det.addEventListener('toggle', () => { if (det.open) openFolders.add(key); else openFolders.delete(key); });
      const done = me ? g.items.filter(answered).length : 0;
      const label = [!subject ? g.sub.emoji + ' ' + g.sub.nama : null, !level && g.lv ? g.lv : null, g.f.nama]
        .filter(Boolean).join(' · ');
      const sum = el('summary');
      const name = el('span', 'f-name', label);
      const unit = (g.items.find(q => q.unit) || {}).unit;
      if (unit) name.append(el('small', null, unit));
      const nota = g.items.filter(q => q.url && q.hari).length;
      sum.append(el('span', 'f-ico', '📁'), name,
        el('span', 'f-count', (nota ? nota + ' nota · ' + (g.items.length - nota) + ' kuiz' : g.items.length + (g.items[0].folder ? ' nota' : ' kuiz')) + (me && done ? ' · ✅ ' + done : '')));
      det.append(sum);
      const inner = el('div', 'grid folder-items');
      let hari = 0;
      g.items.sort((a, b) => hariOf(a) - hariOf(b) || !a.url - !b.url || natural(a, b)).forEach((q, i) => {
        if (hariOf(q) !== hari) { hari = hariOf(q); inner.append(el('div', 'f-hari', '📅 Hari ' + hari)); }
        inner.append(card(q, me, i));
      });
      det.append(inner);
      box.append(det);
    });
  }

  // Folder nota: "Unit 1" bercampur dengan kuiz Unit 1; nama lain (Nota, Kad Imbas) di atas senarai.
  function folderPautan(n) {
    const m = /^(Unit|Bab)\s+(\d+)$/.exec(n || '');
    return m ? { nama: n, susun: [1, m[1], +m[2]] } : { nama: n || 'Kad Imbas', susun: [0, '', 0] };
  }
  // Unit yang dibahagi ikut hari: nota (q.hari) dan kuiz "(Unit 01 Hari 2)". 0 = tiada hari.
  const hariOf = q => q.hari || +((/\bHari (\d)\)\s*$/.exec(q.title) || [])[1] || 0);

  function card(q, me, i) {
    const sub = itemSubject(q);
    const a = el('a', 'qcard');
    a.href = q.url || 'quiz.html?id=' + encodeURIComponent(q.id);
    a.style.setProperty('--c', sub.warna);
    a.style.animationDelay = (i * 40) + 'ms';
    const body = el('div');
    const tries = me && !q.url ? history.get(q.id) : null;
    body.append(el('h3', null, q.title),
      el('div', 'meta', q.ket || q.questionCount + ' soalan' + (tries ? ' · ✅ dijawab ' + tries.length + '×' : '')));
    if (tries) {
      // Markah setiap cubaan; yang terakhir ditonjolkan.
      const row = el('div', 'tries');
      tries.forEach((r, k) => row.append(el('span', 'try' + (k === tries.length - 1 ? ' latest' : ''),
        'Cubaan ' + r.attempt + ': ' + r.score + '/' + r.total + (fmtDate(r.at, true) ? ' · ' + fmtDate(r.at, true) : ''))));
      body.append(row);
    }
    a.append(el('span', 'e', q.emoji || sub.emoji), body, el('span', 'go', '➜'));
    return a;
  }

  /* ---------- Carian soalan ----------
     Soalan dimuat turun (sekali sahaja) bagi kuiz dalam tahap/subjek semasa, kemudian dicari
     dalam teks soalan dan pilihan jawapan. Semua perkataan mesti ada. */
  const qCache = new Map();   // quizId → data kuiz
  let searchSeq = 0;
  let searchAllLevels = false;
  const norm = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  async function loadQuizzes(ids, onProgress) {
    let done = 0, next = 0;
    async function worker() {
      while (next < ids.length) {
        const id = ids[next++];
        try {
          const r = await fetch('quizzes/' + id + '.json');
          if (r.ok) qCache.set(id, await r.json());
        } catch (e) { /* abaikan kuiz yang gagal dimuat */ }
        onProgress(++done, ids.length);
      }
    }
    await Promise.all(Array.from({ length: Math.min(8, ids.length) }, worker));
  }

  // Teks dengan perkataan carian ditonjolkan (<mark>), dipendekkan di sekitar padanan pertama.
  function highlighted(text, words, max) {
    let t = String(text);
    const low = t.toLowerCase();
    if (max && t.length > max) {
      const first = Math.min(...words.map(w => { const i = low.indexOf(w); return i < 0 ? Infinity : i; }));
      const start = Math.max(0, (first === Infinity ? 0 : first) - 40);
      t = (start ? '…' : '') + t.slice(start, start + max) + (start + max < t.length ? '…' : '');
    }
    const frag = document.createDocumentFragment();
    const lt = t.toLowerCase();
    let i = 0;
    while (i < t.length) {
      let best = -1, len = 0;
      words.forEach(w => { const j = lt.indexOf(w, i); if (j >= 0 && (best < 0 || j < best)) { best = j; len = w.length; } });
      if (best < 0) { frag.append(t.slice(i)); break; }
      if (best > i) frag.append(t.slice(i, best));
      frag.append(el('mark', null, t.slice(best, best + len)));
      i = best + len;
    }
    return frag;
  }

  async function runSearch() {
    const text = $('search').value.trim();
    const seq = ++searchSeq;
    const active = text.length >= 2;
    $('searchClear').classList.toggle('hidden', !text);
    $('browse').classList.toggle('hidden', active);
    const box = $('searchResults');
    box.classList.toggle('hidden', !active);
    if (!active) return;
    const words = norm(text).split(/\s+/).filter(Boolean);
    const pool = quizzes.filter(q => !q.url && (searchAllLevels || inLevel(q)) && (!subject || itemSubject(q).nama === subject));

    const scope = el('div', 'search-scope');
    const where = [subject || 'semua subjek', searchAllLevels || !level ? 'semua tahap' : level].join(' · ');
    scope.append(el('span', null, 'Mencari dalam: ' + where + ' (' + pool.length + ' kuiz)'));
    if (level && !searchAllLevels) {
      const all = el('button', 'chip-btn', 'Cari semua tahap');
      all.type = 'button';
      all.addEventListener('click', () => { searchAllLevels = true; runSearch(); });
      scope.append(all);
    }
    const need = pool.filter(q => !qCache.has(q.id)).map(q => q.id);
    if (need.length) {
      box.innerHTML = '';
      const msg = el('div', 'empty', '⏳ Memuatkan soalan… 0 / ' + need.length + ' kuiz');
      box.append(scope, msg);
      await loadQuizzes(need, (n, tot) => { if (seq === searchSeq) msg.textContent = '⏳ Memuatkan soalan… ' + n + ' / ' + tot + ' kuiz'; });
    }
    if (seq !== searchSeq) return; // carian lebih baharu sudah bermula

    const MAX = 60;
    let total = 0;
    const byQuiz = [];
    pool.forEach(q => {
      const data = qCache.get(q.id);
      if (!data) return;
      const hits = [];
      data.questions.forEach((qq, i) => {
        const hay = norm(qq.q + ' ' + (qq.options || []).join(' '));
        if (words.every(w => hay.includes(w))) hits.push(i);
      });
      if (hits.length) { byQuiz.push({ q, data, hits }); total += hits.length; }
    });

    box.innerHTML = '';
    box.append(scope, el('div', 'search-count', total ? total + ' soalan dijumpai dalam ' + byQuiz.length + ' kuiz' +
      (total > MAX ? ' (' + MAX + ' pertama dipaparkan)' : '') : 'Tiada soalan dijumpai untuk "' + text + '". Cuba perkataan lain.'));
    let shown = 0;
    byQuiz.sort((a, b) => a.q.title.localeCompare(b.q.title, 'ms', { numeric: true }));
    for (const g of byQuiz) {
      if (shown >= MAX) break;
      const sub = itemSubject(g.q);
      const group = el('div', 'search-group');
      group.style.setProperty('--c', sub.warna);
      group.append(el('div', 'sg-title', sub.emoji + ' ' + g.q.title));
      for (const i of g.hits) {
        if (shown++ >= MAX) break;
        const qq = g.data.questions[i];
        const a = el('a', 'search-hit');
        a.href = 'quiz.html?id=' + encodeURIComponent(g.q.id) + '&q=' + (i + 1);
        const t = el('div', 'sh-text');
        t.append(el('b', null, 'S' + (i + 1) + '. '), highlighted(String(qq.q).replace(/^\s*\d+\s*[.)]\s+/, ''), words, 160));
        const opts = el('div', 'sh-opts');
        (qq.options || []).forEach((o, j) => {
          const os = el('span');
          os.append('ABCDE'[j] + '. ', highlighted(o, words, 50));
          opts.append(os);
        });
        a.append(t, opts);
        group.append(a);
      }
      box.append(group);
    }
  }

  let searchTimer = null;
  $('search').addEventListener('input', () => { clearTimeout(searchTimer); searchTimer = setTimeout(runSearch, 300); });
  $('search').addEventListener('keydown', e => { if (e.key === 'Enter') { clearTimeout(searchTimer); runSearch(); e.target.blur(); } });
  $('searchClear').addEventListener('click', () => { $('search').value = ''; searchAllLevels = false; runSearch(); $('search').focus(); });

  // p.hari = [topik Hari 1, Hari 2, …]: satu kad nota bagi setiap hari, dalam folder unit bersama kuiznya.
  function links() {
    return (SITE.PAUTAN || []).flatMap((p, i) => {
      const q = { id: 'pautan-' + i, title: p.tajuk, url: p.url, subjek: p.subjek, tahap: p.tahap, ket: p.ket, folder: p.folder, emoji: p.emoji };
      return !p.hari ? [q] : p.hari.map((t, h) => ({ ...q, id: q.id + '-' + (h + 1), title: 'Nota Hari ' + (h + 1), url: p.url + '&hari=' + (h + 1), ket: t, hari: h + 1,
        unit: p.tajuk.replace(/^Nota (Unit|Bab|Chapter|Tema) \d+:\s*/, '') }));
    });
  }

  $('showAll').addEventListener('click', () => { subject = null; renderSubjects(); renderList(); });
  document.querySelectorAll('#statusFilter button').forEach(b => b.addEventListener('click', () => {
    status = b.dataset.f;
    renderList();
  }));

  renderKids();
  renderLevels();
  fetch('quizzes/index.json', { cache: 'no-store' })
    .then(r => r.json())
    .then(items => {
      quizzes = links().concat(items.filter(q => q.id !== 'contoh')
        .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')));
      renderSubjects();
      renderList();
      loadHistory();
    })
    .catch(() => {
      quizzes = links();
      renderSubjects();
      if (quizzes.length) { renderList(); return; }
      $('list').innerHTML = '';
      $('list').append(el('div', 'empty', 'Senarai kuiz tidak dapat dimuatkan. Cuba muat semula.'));
      renderSubjects();
    });
})();
