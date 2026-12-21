// Laman nota: nota.html?id=sains-tahun-3&bab=1 → data nota/<id>.json
(function () {
  const { decorateHero, store } = window.KUIZ;
  const q = new URLSearchParams(location.search);
  const id = (q.get('id') || 'sains-tahun-3').replace(/[^a-z0-9.-]/g, '');
  const app = document.getElementById('app');
  const HAN = /[\u3400-\u9fff]/;
  const canSay = 'speechSynthesis' in window;

  function el(tag, cls, ...kids) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    n.append(...kids.filter(k => k != null));
    return n;
  }
  // Pinyin di atas setiap hanzi (sama seperti laman kuiz).
  function zh(d) {
    const s = el('span', 'zh');
    s.lang = 'zh-CN';
    const toks = d.py.split(/\s+/).filter(Boolean);
    let k = 0;
    for (const ch of d.zh) {
      if (HAN.test(ch) && k < toks.length) s.append(el('span', 'rb', el('span', 'py', toks[k++]), el('span', 'hz', ch)));
      else if (/[，。？！：；、”）]/.test(ch) && s.lastChild && s.lastChild.nodeType === 1) {
        // Tanda baca melekat pada hanzi sebelumnya supaya tidak jatuh di awal baris.
        const w = el('span', 'n-ikat');
        const last = s.lastChild;
        s.replaceChild(w, last);
        w.append(last, ch);
      } else s.append(ch);
    }
    return s;
  }
  // Ilustrasi: Fluent Emoji (Microsoft, MIT) dalam nota/img/.
  function pic(name) {
    const i = el('img', 'n-pic');
    i.src = 'nota/img/' + name + '.webp';
    i.alt = '';
    i.decoding = 'async';
    return i;
  }
  function scene(svg) { const f = el('div', 'n-scene'); f.innerHTML = svg; return f; }
  const pair = d => el('div', null, zh(d), el('div', 'ms', d.ms));

  function speak(text, btn) {
    speechSynthesis.cancel();
    document.querySelectorAll('.on').forEach(b => b.classList.remove('on'));
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-CN';
    u.rate = 0.75;
    const v = speechSynthesis.getVoices().find(x => /^(zh|cmn)[-_](CN|Hans)/i.test(x.lang));
    if (v) u.voice = v;
    btn.classList.add('on');
    u.onend = u.onerror = () => btn.classList.remove('on');
    speechSynthesis.speak(u);
  }
  function say(d) {
    if (!canSay) return null;
    const b = el('button', 'n-say');
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/><path d="M15 9a4 4 0 0 1 0 6M17.500 6.500a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    b.type = 'button';
    b.setAttribute('aria-label', 'Dengar: ' + d.zh);
    b.addEventListener('click', () => speak(d.zh, b));
    return b;
  }
  const line = d => el('div', 'n-row plain', pair(d), say(d));
  const heading = d => el('h2', null, zh(d), el('div', 'ms', d.ms));

  function toggle(label, cls, key) {
    const b = el('button', 'chip-btn');
    b.type = 'button';
    const show = on => {
      app.classList.toggle(cls, !on);
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on);
      b.textContent = (on ? '👁️ ' : '🙈 ') + label;
    };
    let on = store.get(key) !== '0';
    b.addEventListener('click', () => { on = !on; store.set(key, on ? '1' : '0'); show(on); });
    show(on);
    return b;
  }

  function render(data) {
    const b = data.bab.find(x => x.n === +q.get('bab')) || data.bab[0];
    const url = n => 'nota.html?id=' + id + '&bab=' + n;
    document.title = 'Nota ' + data.tajuk + ' – Bab ' + b.n + ' ' + b.zh;
    document.getElementById('title').textContent = b.zh;
    document.getElementById('subtitle').textContent = 'Nota ' + data.tajuk + ' · Bab ' + b.n + ': ' + b.ms + ' (buku teks m.s. ' + b.hal + ')';

    const babs = el('nav', 'n-babs');
    babs.setAttribute('aria-label', 'Pilih bab');
    data.bab.forEach(x => {
      const a = el('a', x === b ? 'active' : '', pic(x.e), String(x.n));
      a.href = url(x.n);
      a.title = x.ms;
      if (x === b) a.setAttribute('aria-current', 'page');
      babs.append(a);
    });
    app.append(babs, el('div', 'n-tools', toggle('Pinyin', 'no-py', 'nota.py'), toggle('BM', 'no-ms', 'nota.ms')));
    app.append(el('section', 'n-card n-inti', el('div', 'n-hero', ...b.h.map(pic)), line(b.inti)));

    if (b.peta) {
      const f = el('div', 'n-fig');
      f.innerHTML = b.peta;
      app.append(el('section', 'n-card n-peta', el('h2', 'n-h', pic('world-map'), 'Peta minda ', zh({ zh: '思维导图', py: 'sī wéi dǎo tú' })), f,
        el('p', 'muted', 'Tekan satu kotak untuk pergi ke bahagian itu.')));
    }

    b.s.forEach((s, i) => {
      const c = el('section', 'n-card n-sec', el('header', 'n-head', el('span', 'n-no', String(i + 1)), heading(s)));
      c.style.setProperty('--c', s.c);
      c.id = 's' + i;
      if (s.rajah) { const f = el('div', 'n-fig'); f.innerHTML = s.rajah; c.append(f); }
      s.b.forEach(x => c.append(el('div', 'n-row', el('div', 'n-kiri', scene(x.g), say(x)), pair(x))));
      if (s.bayang) c.append(el('div', 'n-bayang', el('b', 'n-h', pic('thought-balloon'), 'Bayangkan…'), line(s.bayang)));
      app.append(c);
    });

    const grid = el('div', 'n-kata');
    b.kata.forEach(k => {
      const t = el(canSay ? 'button' : 'div', null, scene(k.g), zh(k), el('div', 'ms', k.ms));
      if (canSay) { t.type = 'button'; t.addEventListener('click', () => speak(k.zh, t)); }
      grid.append(t);
    });
    app.append(el('section', 'n-card', el('h2', 'n-h', pic('old-key'), 'Kata kunci'), grid));

    const uji = el('section', 'n-card', el('h2', 'n-h', pic('brain'), 'Cuba jawab'));
    b.uji.forEach(u => uji.append(el('div', 'n-uji', line(u.q),
      el('details', null, el('summary', null, 'Tekan untuk lihat jawapan'), line(u.a)))));
    app.append(uji);

    const links = el('div', 'n-links');
    b.kuiz.forEach(k => {
      const a = el('a', null, '✏️ Jom kuiz ' + k.split('-').pop());
      a.href = 'quiz.html?id=' + encodeURIComponent(k);
      links.append(a);
    });
    const next = data.bab.find(x => x.n === b.n + 1);
    if (next) { const a = el('a', 'alt', 'Bab ' + next.n + ' ➜'); a.href = url(next.n); links.append(a); }
    app.append(links);
    const act = babs.querySelector('.active');
    babs.scrollLeft = act.offsetLeft - babs.clientWidth / 2;
  }

  decorateHero();
  if (canSay) speechSynthesis.getVoices();
  fetch('nota/' + id + '.json?v=20261222').then(r => { if (!r.ok) throw 0; return r.json(); }).then(render).catch(e => {
    if (e) console.error(e);
    document.getElementById('title').textContent = 'Nota tidak dijumpai';
    app.append(el('div', 'empty', 'Nota tidak dapat dimuatkan. Cuba muat semula.'));
  });
})();
