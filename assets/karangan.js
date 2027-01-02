// Karangan penuh dengan pinyin, BM, BI dan suara. Data: quizzes/petikan/<id>.json (sama dengan petikan kuiz).
(function () {
  const { decorateHero, store } = window.KUIZ;
  const app = document.getElementById('app'), id = new URLSearchParams(location.search).get('id') || '';
  const HAN = /[\u3400-\u9fff]/, bolehSebut = 'speechSynthesis' in window;
  decorateHero();
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function zh(d) {
    const n = el('div', 'zh'), py = String(d.py || '').split(/\s+/).filter(Boolean);
    let k = 0;
    for (const ch of d.zh) {
      if (HAN.test(ch) && k < py.length) { const r = el('span', 'rb'); r.append(el('span', 'py', py[k++]), el('span', 'hz', ch)); n.append(r); }
      else if (/[，。？！：；、”》]/.test(ch) && n.lastChild && n.lastChild.nodeType === 1) {
        let w = n.lastChild;
        if (w.className === 'rb') { w = el('span', 'ikat'); w.append(n.lastChild); n.append(w); }
        w.append(ch);
      } else n.append(ch);
    }
    return n;
  }
  function sebut(senarai, b) {
    const henti = b.classList.contains('aktif');
    speechSynthesis.cancel();
    document.querySelectorAll('.aktif').forEach(x => x.classList.remove('aktif'));
    if (henti) return;
    b.classList.add('aktif');
    const v = speechSynthesis.getVoices().find(x => /^zh[-_]CN/i.test(x.lang));
    senarai.forEach((t, i) => {
      const u = new SpeechSynthesisUtterance(t);
      u.lang = 'zh-CN'; u.rate = .75;
      if (v) u.voice = v;
      if (i === senarai.length - 1) u.onend = () => b.classList.remove('aktif');
      speechSynthesis.speak(u);
    });
  }
  function ayat(d) {
    const r = el('div', 'kr-s'), c = el('div');
    if (bolehSebut) {
      const b = el('button', 'kr-say', '🔊');
      b.type = 'button';
      b.setAttribute('aria-label', 'Dengar: ' + d.zh);
      b.addEventListener('click', () => sebut([d.zh], b));
      r.append(b);
    }
    c.append(zh(d));
    if (d.ms) c.append(el('div', 'ms', d.ms));
    if (d.en) c.append(el('div', 'en', d.en));
    r.append(c);
    return r;
  }
  function togol(teks, kelas) {
    const b = el('button', 'pt-tog', teks);
    b.type = 'button';
    if (store.get(kelas)) app.classList.add(kelas);
    const tanda = () => b.setAttribute('aria-pressed', !app.classList.contains(kelas));
    b.addEventListener('click', () => { store.set(kelas, app.classList.toggle(kelas) ? '1' : ''); tanda(); });
    tanda();
    return b;
  }
  const gagal = t => { app.innerHTML = ''; app.append(el('p', 'card', t)); };
  if (!/^[a-z0-9._-]+$/i.test(id)) return gagal('Pautan karangan tidak sah.');
  fetch('quizzes/petikan/' + id + '.json', { cache: 'no-store' }).then(r => { if (!r.ok) throw 0; return r.json(); }).then(p => {
    app.innerHTML = '';
    app.classList.add('kr');
    document.title = p.tajuk.zh;
    const cara = el('section', 'card'), ol = el('ol');
    ['Dengar setiap ayat (🔊) dan ikut sebut.', 'Baca seluruh karangan dengan kuat.', 'Tutup pinyin, kemudian baca sekali lagi.', 'Salin karangan ini dalam buku.', p.auto ? 'Jawab kuiz di bawah. Bintang dikira sendiri di Papan Misi.' : 'Kembali ke Papan Misi dan tekan "Dah siap".'].forEach(t => ol.append(el('li', null, t)));
    cara.append(el('h2', null, 'Cara buat misi ini'), ol);
    const k = el('section', 'card'), g = el('div', 'kr-togs'), tj = el('div', 'kr-tajuk');
    g.append(togol('Pinyin', 'kr-no-py'), togol('BM', 'kr-no-ms'), togol('BI', 'kr-no-en'));
    if (bolehSebut) {
      const b = el('button', 'pt-tog', '🔊 Dengar semua');
      b.type = 'button';
      b.addEventListener('click', () => sebut([p.tajuk.zh].concat(p.perenggan.flat().map(d => d.zh)), b));
      g.append(b);
    }
    tj.append(zh(p.tajuk), el('div', 'ms', p.tajuk.ms), el('div', 'en', p.tajuk.en));
    if (p.hal) tj.append(el('div', 'kr-hal', '📖 Buku karangan muka surat ' + p.hal));   // nombor muka surat buku, jika ada
    k.append(g, tj);
    if (p.lukisan && p.gambar) {   // lukisan hiasan (bukan gambar teks)
      const g = el('img'); g.src = 'quizzes/' + p.gambar; g.alt = ''; g.style.cssText = 'display:block;width:100%;border-radius:14px;margin:10px 0';
      k.append(g);
    }
    if (p.rangka) {
      const rk = el('details', 'kr-rk');
      rk.append(el('summary', null, 'Tajuk dan rangka karangan'), ayat(p.rangka.tajuk));
      p.rangka.baris.forEach(b => { const w = el('div', 'kr-p'); w.append(ayat(b.label), ...b.isi.map(ayat)); rk.append(w); });
      k.append(rk);
    }
    p.perenggan.forEach((a, i) => { const w = el('div', 'kr-p'); w.append(el('b', null, 'Perenggan ' + (i + 1)), ...a.map(ayat)); k.append(w); });
    app.append(cara, k);
    if (p.perkataan) {
      const w = el('section', 'card'), s = el('div', 'kr-w');
      s.append(...p.perkataan.map(ayat));
      w.append(el('h2', null, 'Perkataan penting'), s);
      app.append(w);
    }
    // Latihan menulis dalam buku (tajuk lain dengan rangka), jika ada.
    if (p.latihan) {
      const w = el('section', 'card'), s = el('div', 'kr-p');
      s.append(ayat(p.latihan.tajuk), ...p.latihan.isi.map(ayat));
      w.append(el('h2', null, 'Cuba tulis sendiri'), s);
      app.append(w);
    }
    const a = el('a', 'btn', '📝 Jawab kuiz karangan ini'), m = el('a', 'btn', '🎯 Kembali ke Papan Misi');
    a.href = 'quiz.html?id=' + encodeURIComponent(id); m.href = 'misi.html';
    app.append(a, m);
  }).catch(() => gagal('Karangan tidak dijumpai. Semak internet dan muat semula.'));
  if (bolehSebut) { speechSynthesis.getVoices(); window.addEventListener('pagehide', () => speechSynthesis.cancel()); }
})();
