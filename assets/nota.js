// Laman nota: nota.html?id=sains-tahun-3&bab=1 → data nota/<id>.json
(function () {
  const { decorateHero, store, currentKid, bestKey, hariIni, bacaTanda, tambahTanda, segerakTanda, notaDibaca, subjectOf, levelOf } = window.KUIZ;
  const q = new URLSearchParams(location.search);
  // Nota dibuka di atas kuiz (butang "Rujuk nota"): tanpa pengepala, penjejak bacaan dan pautan kuiz.
  const RUJUK = window.self !== window.top;
  if (RUJUK) {
    document.documentElement.classList.add('rujukan');
    // Pautan dalam halaman tidak menambah sejarah, supaya butang kembali terus ke kuiz.
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]'), s = a && document.getElementById(a.getAttribute('href').slice(1));
      if (s && !e.defaultPrevented) { e.preventDefault(); s.scrollIntoView({ block: 'start' }); }
    });
  }
  const id = (q.get('id') || 'sains-tahun-3').replace(/[^a-z0-9.-]/g, '');
  const app = document.getElementById('app');
  const HAN = /[\u3400-\u9fff]/;
  const canSay = 'speechSynthesis' in window;
  let BM = false; // nota BM sahaja (contoh Sejarah): data.bahasa === 'ms'
  let EN = false; // nota dwibahasa Inggeris–BM: data.bahasa === 'en'
  const BAHASA = /^(bahasa|english)-/.test(id); // nota subjek bahasa: latihan ada jawapan, bukan jalan kira

  function el(tag, cls, ...kids) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    n.append(...kids.filter(k => k != null));
    return n;
  }
  // Pinyin di atas setiap hanzi (sama seperti laman kuiz).
  // Nota dwibahasa Inggeris–BM (d.en) guna teks biasa.
  // **teks** = fakta penting (diserlahkan).
  // Notasi matematik: «a/b» pecahan bertingkat, √«x» punca kuasa dua, ⟨a;b⟩ vektor lajur.
  function mat(p, t) {
    t = String(t).replace(/([»⟩])\*\*([.,;:?!]+)/g, '$1$2**');
    let buf = '', cur = p;
    const flush = () => { if (buf) { cur.append(buf); buf = ''; } };
    // Pecahan, punca dan vektor melekat pada tanda sebelum dan selepasnya.
    const lekat = (nod, i) => {
      const panjang = nod.textContent.length > 20; // terlalu panjang: biar baris pecah seperti biasa
      const m = !panjang && /(?:(?:(?<![^\s(])[^\s(]{1,6}\s)?[=≈+−×÷<>]\s?|\()$/.exec(buf);
      if (m) buf = buf.slice(0, m.index);
      flush();
      const z = !panjang && /^[.,;:?!)]+/.exec(t.slice(i + 1));
      cur.append(m || z ? el('span', 'n-nw', m ? m[0] : '', nod, z ? z[0] : '') : nod);
      return z ? i + z[0].length : i;
    };
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (ch === '*' && t[i + 1] === '*') {
        flush();
        if (cur !== p) cur = p; else { cur = el('b', 'hl'); p.append(cur); }
        i++;
      } else if (ch === '(' && /^\([^()*]{0,9}«[^()«»]{1,16}»[^()«»*]{0,9}\)/.test(t.slice(i))) {
        flush();
        const j = t.indexOf(')', i);
        cur.append(el('span', 'n-nw', '(', mat(el('span'), t.slice(i + 1, j)), ')'));
        i = j;
      } else if (ch === '«' || (ch === '√' && t[i + 1] === '«')) {
        const akar = ch === '√';
        let j = akar ? i + 1 : i, d = 0, garis = -1;
        const a = j + 1;
        for (; j < t.length; j++) {
          if (t[j] === '«') d++;
          else if (t[j] === '»' && --d === 0) break;
          else if (t[j] === '/' && d === 1 && garis < 0) garis = j;
        }
        i = lekat(akar ? el('span', 'n-akar', '√', mat(el('span'), t.slice(a, j))) : el('span', 'n-pec', mat(el('span'), t.slice(a, garis)), mat(el('span'), t.slice(garis + 1, j))), j);
      } else if (ch === '⟨') {
        const j = t.indexOf('⟩', i);
        i = lekat(el('span', 'n-vek', ...t.slice(i + 1, j).split(';').map(x => el('span', null, x))), j);
      } else buf += ch;
    }
    flush();
    return p;
  }
  const tebal = t => mat(el('span', 'bm'), t);
  function utama(d) {
    if (BM) return tebal(d.ms);
    if (d.en == null) return zh(d);
    const s = mat(el('span', 'en'), d.en);
    s.lang = 'en';
    return s;
  }
  const teks = d => (BM || d.en != null ? String(BM ? d.ms : d.en).replace(/\*\*/g, '') : d.zh);
  // Bacaan English untuk matematik.
  function cakap(t) {
    let s = ' ' + t.replace(/\u2060/g, '').replace(/\u00a0/g, ' ').replace(/(\d) (?=\d{3}(?!\d))/g, '$1') + ' ', q;
    s = s.replace(/⟨([^;⟩]+);([^⟩]+)⟩/g, ' the vector $1, $2 ').replace(/((?:vector|translation)(?: is)?)\s+the vector /gi, '$1 ').replace(/\(\+\)/g, ', plus,').replace(/\(−\)/g, ', minus,').replace(/′/g, ' prime ');
    do { q = s; s = s.replace(/√«([^«»]+)»/g, ' the square root of $1 ').replace(/«([^«»\/]+)\/([^«»]+)»/g, ' $1 over $2 '); } while (q !== s);
    return s.replace(/(\d) ([cm]?m)²/g, (m, a, u) => a + ' square ' + { m: 'metres', cm: 'centimetres', mm: 'millimetres' }[u])
      .replace(/(\d) ([cm]?m)³/g, (m, a, u) => a + ' cubic ' + { m: 'metres', cm: 'centimetres', mm: 'millimetres' }[u])
      .replace(/m\/s²/g, 'metres per second squared').replace(/km\/h\b/g, 'kilometres per hour').replace(/km\/min\b/g, 'kilometres per minute').replace(/\bm\/s\b/g, 'metres per second').replace(/\bm\/min\b/g, 'metres per minute')
      .replace(/(\d) km\b/g, '$1 kilometres').replace(/(\d) cm\b/g, '$1 centimetres').replace(/(\d) mm\b/g, '$1 millimetres').replace(/(\d) m\b/g, '$1 metres')
      .replace(/²/g, ' squared').replace(/³/g, ' cubed').replace(/√/g, ' the square root of ').replace(/½/g, ' a half ').replace(/¼/g, ' a quarter ')
      .replace(/ − (?=\S)/g, ' minus ').replace(/−(?=[.,;)\s]|$)/g, ' minus ').replace(/−/g, ' negative ').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/=/g, ' equals ').replace(/≠/g, ' is not equal to ').replace(/ \+ /g, ' plus ').replace(/(\d) : (\d)/g, '$1 to $2')
      .replace(/°C/g, ' degrees Celsius').replace(/°/g, ' degrees').replace(/π/g, ' pi ').replace(/θ/g, ' theta ').replace(/∠/g, ' angle ').replace(/△/g, ' triangle ').replace(/→/g, ' becomes ')
      .replace(/₁/g, ' 1').replace(/₂/g, ' 2').replace(/₃/g, ' 3').replace(/ₙ/g, ' n').replace(/([A-Z])'(?![a-z])/g, '$1 dash')
      .replace(/RM(\d[\d.]*)/g, '$1 ringgit').replace(/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu, '').replace(/\s+/g, ' ').trim();
  }
  function zh(d) {
    const s = el('span', 'zh');
    s.lang = 'zh-CN';
    const toks = d.py.split(/\s+/).filter(Boolean);
    let k = 0, buka = ''; // tanda buka “《（ melekat pada hanzi selepasnya
    for (const ch of d.zh) {
      if (/[“‘《（]/.test(ch)) { buka += ch; continue; }
      if (HAN.test(ch) && k < toks.length) {
        const rb = el('span', 'rb', el('span', 'py', toks[k++]), el('span', 'hz', ch));
        s.append(buka ? el('span', 'n-ikat', buka, rb) : rb);
        buka = '';
        continue;
      }
      if (buka) { s.append(buka); buka = ''; }
      if (/[，。？！：；、”’》）]/.test(ch) && s.lastChild && s.lastChild.nodeType === 1) {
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
  const pair = d => el('div', null, utama(d), ...(!BM && d.ms && d.ms !== d.en ? [mat(el('div', 'ms'), d.ms)] : []));

  // Bacaan BM: ribuan, wang, suhu, arah, unit, tahun Masihi, julat, anak panah dan emoji.
  function bacaan(t) {
    return ' ' + t.replace(/\u00ad/g, '').replace(/_{2,}/g, ', titik-titik, ').replace(/\u00a0/g, ' ').replace(/([A-Za-z])_(?=[A-Za-z])/g, '$1 ')
      .replace(/(\d) (Ω|kV|mA|V|A|W)(?![A-Za-z])/g, (m, d, u) => d + ' ' + { 'Ω': 'ohm', kV: 'kilovolt', mA: 'miliampere', V: 'volt', A: 'ampere', W: 'watt' }[u]).replace(/ \((Ω|V|A|W)\)/g, '')
      .replace(/(\d) (?=\d{3}(?!\d))/g, '$1')
      .replace(/RM\s?([\d.,]+) (juta|bilion)/g, '$1 $2 ringgit').replace(/RM\s?(\d+)\.00/g, '$1 ringgit').replace(/RM\s?0\.(\d\d)/g, '$1 sen').replace(/RM\s?(\d+)\.(\d\d)/g, '$1 ringgit $2 sen').replace(/RM\s?([\d.,]+)/g, '$1 ringgit')
      .replace(/\bRG (\d{4,6})\b/g, (m, d) => 'R G ' + d.split('').join(' '))
      .replace(/½/g, ' setengah').replace(/¼/g, ' suku')
      .replace(/ − (?=\S)/g, ' tolak ').replace(/−(?=\d)/g, 'negatif ')
      .replace(/ × /g, ' darab ').replace(/ ÷ /g, ' bahagi ').replace(/ = /g, ' sama dengan ').replace(/ \+ /g, ' tambah ').replace(/(\d) : (\d)/g, '$1 nisbah $2')
      .replace(/°\s?C\b/g, ' darjah Celsius').replace(/°\s?([USTB])\b/g, (m, a) => ' darjah ' + { U: 'utara', S: 'selatan', T: 'timur', B: 'barat' }[a]).replace(/°/g, ' darjah')
      .replace(/(\d) km\/j\b/g, '$1 kilometer sejam').replace(/(\d) km\b/g, '$1 kilometer').replace(/(\d) cm\b/g, '$1 sentimeter').replace(/(\d) mm\b/g, '$1 milimeter').replace(/(\d) m\b/g, '$1 meter').replace(/(\d)%/g, '$1 peratus').replace(/₂/g, ' 2').replace(/₄/g, ' 4')
      .replace(/(\d)\s?M\b/g, '$1 Masihi').replace(/(\d)\s?[–-]\s?(\d)/g, '$1 hingga $2').replace(/[→➜]/g, ', ')
      .replace(/&/g, ' dan ').replace(/\bSM\b/g, 'Sebelum Masihi').replace(/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu, '').replace(/[“”"]/g, '').replace(/\s+/g, ' ').trim();
  }
  function speak(d, btn) {
    if (window.ANIMASI) window.ANIMASI.berhenti();
    speechSynthesis.cancel();
    document.querySelectorAll('.n-say.on, button.on').forEach(b => b.classList.remove('on'));
    const u = ucapan(d);
    btn.classList.add('on');
    u.onend = u.onerror = () => btn.classList.remove('on');
    speechSynthesis.speak(u);
  }
  function ucapan(d) {
    const en = d.en != null;
    const u = new SpeechSynthesisUtterance(BM ? bacaan(teks(d)) : en ? cakap(teks(d)) : teks(d));
    const vs = speechSynthesis.getVoices();
    const v = BM ? (vs.find(x => /^ms/i.test(x.lang)) || vs.find(x => /^id/i.test(x.lang))) : vs.find(x => (en ? /^en[-_]GB/i : /^(zh|cmn)[-_](CN|Hans)/i).test(x.lang));
    u.lang = BM ? (v ? v.lang : 'ms-MY') : en ? 'en-GB' : 'zh-CN';
    u.rate = BM ? 0.95 : en ? 0.85 : 0.75;
    if (v) u.voice = v;
    return u;
  }
  // Animasi topik (assets/animasi.js + nota/animasi/<id>.js), jika nota ini ada animasi.
  function animasi(kunci, s) {
    const A = window.ANIMASI, a = A && A.ada(id, kunci);
    if (!a || a.length !== s.b.length) return null;
    return el('div', 'n-anim', el('h3', 'n-kt', pic('clapper-board'), el('span', null, BM || s.en != null ? null : zh({ zh: '看动画', py: 'kàn dòng huà' }), el('span', 'ms', 'Tonton animasi'))),
      A.pasang({ adegan: a, ayat: s.b, kapsyen: pair, app, tajuk: s.ms, store, diam: () => speechSynthesis.cancel(),
        ucap: canSay ? (d, siap) => { const u = ucapan(d); u.onend = u.onerror = siap; speechSynthesis.speak(u); } : null }));
  }
  function say(d) {
    if (!canSay) return null;
    const b = el('button', 'n-say');
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/><path d="M15 9a4 4 0 0 1 0 6M17.500 6.500a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    b.type = 'button';
    b.setAttribute('aria-label', 'Dengar: ' + teks(d));
    b.addEventListener('click', () => speak(d, b));
    return b;
  }
  const line = d => el('div', 'n-row plain', pair(d), say(d));
  const heading = d => el('h2', null, utama(d), BM ? null : mat(el('div', 'ms'), d.ms));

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

  // Garis masa: [{y: tahun, g: gambar, t: peristiwa}]
  function garis(list) {
    const ol = el('ol', 'n-tl');
    list.forEach(m => ol.append(el('li', null, el('span', 'n-y', m.y), el('div', 'n-tlb', pic(m.g), tebal(m.t)), say({ ms: m.y + '. ' + m.t }))));
    return ol;
  }
  // Kad ringkasan: [{g: 'a+b', t: tajuk, l: [baris]}]
  function kad(list) {
    const g = el('div', 'n-kad');
    list.forEach(k => {
      if (k.hd) { g.append(el('h3', 'n-kt', k.hd)); return; }
      const ul = el('ul');
      k.l.forEach(x => ul.append(el('li', null, tebal(x))));
      g.append(el('div', 'n-kc', el('header', null, ...k.g.split('+').map(pic), el('b', null, k.t), say({ ms: k.t + '. ' + k.l.join('. ') })), ul));
    });
    return g;
  }
  // Banding beza: {t: tajuk, k: [lajur], b: [[label, sel, sel…]]}
  function banding(d) {
    const tb = el('table', 'n-bz' + (d.k.length > 3 ? ' lebar4' : d.k.length > 2 ? ' lebar' : ''));
    tb.append(el('thead', null, el('tr', null, el('th'), ...d.k.map(x => { const h = el('th', null, tebal(x)); h.scope = 'col'; return h; }))));
    const body = el('tbody');
    d.b.forEach(r => { const h = el('th', null, tebal(r[0])); h.scope = 'row'; body.append(el('tr', null, h, ...r.slice(1).map(x => el('td', null, tebal(x))))); });
    tb.append(body);
    const baca = d.b.map(r => r[0] + ': ' + r.slice(1).map((x, i) => d.k[i] + ', ' + x).join('; ')).join('. ');
    return el('div', 'n-bzw', el('header', null, el('h3', 'n-kt', pic('balance-scale'), d.t), say(EN ? { en: (d.t + '. ' + baca).replace(/\*\*/g, '') } : { ms: d.t + '. ' + baca })), el('div', 'n-bzs', tb));
  }
  // Rajah alir / kad banding: {j:'A'|'D', t:tajuk, k:[{g, zh, py, ms}]}
  function alir(d) {
    const g = el('ol', 'n-alir' + (d.j === 'A' ? ' panah' : ''));
    d.k.forEach((k, i) => {
      const li = el('li', null, d.j === 'A' ? el('span', 'n-ano', String(i + 1)) : null, pic(k.g), pair(k), say(k));
      li.style.setProperty('--a', ['#e8743b', '#2b8fd0', '#2e9b5b', '#8e6cd8', '#d6487e'][i % 5]);
      g.append(li);
    });
    return el('div', 'n-alirw', el('h3', 'n-kt', utama(d.t), BM ? null : mat(el('span', 'ms'), d.t.ms)), g);
  }
  // Puisi atau teks klasik, baris demi baris.
  function puisi(list) {
    const box = el('div', 'n-puisi', el('header', null, pic('scroll'), el('b', 'n-kt', BM ? 'Puisi' : zh({ zh: '一起读', py: 'yì qǐ dú' }), BM ? null : el('span', 'ms', 'Baca bersama-sama')), say(BM ? { ms: list.map(x => x.ms).join(' ') } : { zh: list.map(x => x.zh).join('') })));
    list.forEach(x => box.append(line(x)));
    return box;
  }
  // Kosa kata: tekan untuk dengar.
  function kosa(list) {
    const g = el('div', 'n-kosa');
    list.forEach(k => {
      const t = el(canSay ? 'button' : 'div', null, utama(k), mat(el('span', 'ms'), BM ? k.m : k.ms));
      if (canSay) { t.type = 'button'; t.addEventListener('click', () => speak(BM ? { ms: k.ms + '. ' + k.m } : k, t)); }
      g.append(t);
    });
    return el('div', 'n-kosaw', el('h3', 'n-kt', pic('open-book'), BM ? 'Kosa kata' : el('span', null, EN ? el('span', 'en', 'Words ') : zh({ zh: '词语', py: 'cí yǔ' }), el('span', 'ms', 'Kosa kata · tekan untuk dengar'))), g);
  }
  const rajah = svg => { const f = el('div', 'n-fig'); f.innerHTML = svg; return f; };
  function render(data) {
    const label = x => x.l || (data.lbl ? data.lbl + ' ' + x.n : x.no ? 'Unit ' + x.no : 'Bab ' + x.n); // RBT menggunakan nombor unit 1.1, 1.2 …
    const b = data.bab.find(x => x.n === +q.get('bab')) || data.bab[0];
    const en = data.bahasa === 'en';
    BM = data.bahasa === 'ms';
    EN = en;
    const url = (n, h) => 'nota.html?id=' + id + '&bab=' + n + (h ? '&hari=' + h : '');
    // Nota ikut hari: b.hari = [{ s: [seksyen], k: [kata kunci], u: [cuba jawab] }, …]. ?hari=1|2|3|semua (0 = semua).
    const H = b.hari || [];
    const hari = !H.length || q.get('hari') === 'semua' ? 0 : Math.min(H.length, Math.max(1, parseInt(q.get('hari'), 10) || 1));
    const hr = hari ? H[hari - 1] : null;
    const ikut = (kunci, list) => hr ? hr[kunci].map(i => list[i]) : list;
    document.title = 'Nota ' + data.tajuk + ' – ' + label(b) + (hari ? ' Hari ' + hari : '') + ' ' + teks(b);
    document.getElementById('title').textContent = teks(b);
    document.getElementById('subtitle').textContent = BM ? 'Nota ' + data.tajuk + ' · ' + label(b) + (b.hal ? ' · buku teks m.s. ' + b.hal : '')
      : 'Nota ' + data.tajuk + ' · ' + label(b) + (hari ? ' Hari ' + hari : '') + ': ' + b.ms + (b.hal ? ' (buku teks m.s. ' + b.hal + ')' : ''); // tiada hal: nota daripada latihan

    app.classList.toggle('n-en', en);
    app.classList.toggle('n-bm', BM);
    app.classList.toggle('n-zh', !en && !BM);
    const babs = el('nav', 'n-babs');
    babs.setAttribute('aria-label', 'Pilih bab');
    data.bab.forEach(x => {
      const a = el('a', x === b ? 'active' : '', pic(x.e), String(x.no || x.n));
      a.href = url(x.n);
      a.title = x.ms;
      if (x === b) a.setAttribute('aria-current', 'page');
      babs.append(a);
    });
    app.append(babs);
    if (H.length) {
      const nav = el('nav', 'n-hari'), anak = currentKid();
      nav.setAttribute('aria-label', 'Pilih hari');
      [...H, null].forEach((d, i) => {
        const h = d ? i + 1 : 0, siap = d && anak && store.get(bestKey(b.kuiz[i].id, anak.nama)) != null; // kuiz hari itu sudah dijawab
        const a = el('a', h === hari ? 'active' : '', d ? 'Hari ' + h : 'Semua', siap ? ' ✅' : null);
        a.href = url(b.n, h || 'semua');
        if (h === hari) a.setAttribute('aria-current', 'page');
        nav.append(a);
      });
      app.append(nav);
    }
    if (!BM) app.append(el('div', 'n-tools', en ? toggle('English', 'no-en', 'nota.en') : toggle('Pinyin', 'no-py', 'nota.py'), toggle('BM', 'no-ms', 'nota.ms')));
    if (hari < 2) app.append(el('section', 'n-card n-inti', el('div', 'n-hero', ...b.h.map(pic)), line(b.inti)));
    else app.append(el('section', 'n-card n-kini', el('h2', 'n-h', pic('spiral-calendar'), 'Hari ini kita belajar'),
      ...hr.s.map(i => { const a = el('a', null, el('span', 'n-no', String(i + 1)), pair(b.s[i])); a.href = '#s' + i; a.style.setProperty('--c', b.s[i].c); return a; })));

    if (b.peta) {
      const f = el('div', 'n-fig');
      f.innerHTML = b.peta;
      // Kotak bahagian hari lain dipudarkan dan membuka nota hari itu.
      if (hr) f.querySelectorAll('a[href^="#s"]').forEach(a => {
        const i = +a.getAttribute('href').slice(2), h = H.findIndex(x => x.s.includes(i)) + 1;
        if (h !== hari) { a.setAttribute('href', url(b.n, h) + '#s' + i); a.classList.add('n-lain'); }
      });
      const tp = [pic('world-map'), 'Peta minda ', BM ? null : en ? el('span', 'en', 'Mind map') : zh({ zh: '思维导图', py: 'sī wéi dǎo tú' })];
      const kaki = el('p', 'muted', hr ? 'Kotak yang terang ialah nota Hari ' + hari + '. Tekan kotak pudar untuk hari lain.' : 'Tekan satu kotak untuk pergi ke bahagian itu.');
      const pc = hari > 1 ? el('section', 'n-card n-peta', el('details', null, el('summary', 'n-h', ...tp), f, kaki)) : el('section', 'n-card n-peta', el('h2', 'n-h', ...tp), f, kaki);
      pc.id = 'peta';
      app.append(pc);
    }
    if (b.masa) app.append(el('section', 'n-card n-masa', el('h2', 'n-h', pic('spiral-calendar'), b.masaT || 'Garis masa'), garis(b.masa)));

    const bukaPeta = () => { const d = document.querySelector('#peta details'); if (d) d.open = true; };
    b.s.forEach((s, i) => {
      if (hr && !hr.s.includes(i)) return;
      const c = el('section', 'n-card n-sec', el('header', 'n-head', el('span', 'n-no', String(i + 1)), heading(s)));
      c.style.setProperty('--c', s.c);
      c.id = 's' + i;
      c.append(...[animasi(b.n + '.' + i, s)].filter(Boolean));
      if (s.puisi) c.append(puisi(s.puisi));
      [].concat(s.rajah || []).forEach(x => c.append(rajah(x)));
      if (s.alir) s.alir.forEach(x => c.append(alir(x)));
      s.b.forEach(x => c.append(el('div', 'n-row', el('div', 'n-kiri', scene(x.g), say(x)), pair(x))));
      if (s.kosa) c.append(kosa(s.kosa));
      if (s.kad) c.append(el('div', 'n-kadw', s.kadT ? el('h3', 'n-kt', s.kadT) : null, kad(s.kad)));
      if (s.banding) s.banding.forEach(x => c.append(banding(x)));
      if (s.masa) c.append(el('div', 'n-masa2', el('h3', 'n-kt', pic('spiral-calendar'), s.masaT || 'Garis masa'), garis(s.masa)));
      if (s.kira) s.kira.forEach((k, j) => {
        const box = el('div', 'n-kira', el('b', 'n-kh', pic('abacus'), el('span', null, BM ? el('span', 'en', 'Jom kira ' + (j + 1) + ': ' + k.t.ms) : en ? mat(el('span', 'en'), 'Let’s calculate ' + (j + 1) + ': ' + k.t.en) : el('span', 'en', zh({ zh: '算一算：', py: 'suàn yi suàn' }), zh(k.t)), BM ? null : mat(el('span', 'ms'), 'Jom kira' + (k.t.ms ? ': ' + k.t.ms : ' ' + (j + 1))))), line(k.q), k.r ? rajah(k.r) : null,
          k.f.length ? el('div', 'n-rumus', ...k.f.map(x => mat(el('div'), x))) : null);
        const ol = el('ol', 'n-langkah');
        k.l.forEach(x => ol.append(mat(el('li'), x)));
        box.append(ol, el('div', 'n-jawab', line(k.a)));
        c.append(box);
      });
      if (s.latih && s.latih.length) {
        const box = el('div', 'n-kira n-latih', el('b', 'n-kh', pic('pencil'), el('span', null, BM ? el('span', 'en', 'Giliran kamu') : en ? el('span', 'en', 'Your turn') : el('span', 'en', zh({ zh: '试一试', py: 'shì yi shì' })), BM ? null : el('span', 'ms', 'Giliran kamu'))));
        if (s.latihR) box.append(rajah(s.latihR));
        s.latih.forEach((t, j) => {
          const ol = el('ol', 'n-langkah');
          t.l.forEach(x => ol.append(mat(el('li'), x)));
          box.append(el('div', 'n-uji', el('div', 'n-qno', String(j + 1) + '.'), line(t.q),
            el('details', null, el('summary', null, BM ? (BAHASA ? 'Tekan untuk lihat jawapan' : 'Tekan untuk lihat jalan kira') : en ? (BAHASA ? 'Tap for the answer · Lihat jawapan' : 'Tap for the working · Lihat jalan kira') : '看算法 · Lihat jalan kira'), ol, el('div', 'n-jawab', mat(el('span', 'en'), '✅ ' + t.a)))));
        });
        c.append(box);
      }
      if (s.bayang) c.append(el('div', 'n-bayang', el('b', 'n-h', pic('thought-balloon'), en ? 'Imagine… · Bayangkan…' : 'Bayangkan…'), line(s.bayang)));
      if (b.peta) {
        const back = BM ? el('a', 'n-balik', '⬆️ Kembali ke peta minda') : el('a', 'n-balik', '⬆️ ', en ? el('span', 'en', 'Back to mind map') : zh({ zh: '回到思维导图', py: 'huí dào sī wéi dǎo tú' }), el('span', 'ms', 'Kembali ke peta minda'));
        back.href = '#peta';
        back.addEventListener('click', bukaPeta);
        c.append(back);
      }
      app.append(c);
    });

    const grid = el('div', 'n-kata');
    ikut('k', b.kata).forEach(k => {
      const t = el(canSay ? 'button' : 'div', null, scene(k.g), utama(k), mat(el('div', 'ms'), BM ? k.m : k.ms));
      if (canSay) { t.type = 'button'; t.addEventListener('click', () => speak(BM ? { ms: k.ms + '. ' + k.m } : k, t)); }
      grid.append(t);
    });
    if (grid.childElementCount) app.append(el('section', 'n-card', el('h2', 'n-h', pic('old-key'), en ? 'Key words · Kata kunci' : 'Kata kunci'), grid));

    const uji = el('section', 'n-card n-ujian', el('h2', 'n-h', pic('brain'), en ? 'Try this · Cuba jawab' : 'Cuba jawab'));
    ikut('u', b.uji).forEach(u => uji.append(el('div', 'n-uji', line(u.q),
      el('details', null, el('summary', null, en ? 'Tap for the answer · Lihat jawapan' : 'Tekan untuk lihat jawapan'), line(u.a)))));
    app.append(uji);

    const atas = el('a', 'n-atas', '⬆️');
    atas.href = '#peta';
    atas.addEventListener('click', bukaPeta);
    atas.setAttribute('aria-label', 'Kembali ke peta minda');
    atas.title = 'Kembali ke peta minda';
    document.body.append(atas);
    const kira = () => atas.classList.toggle('show', scrollY > 900);
    addEventListener('scroll', kira, { passive: true }); kira();

    const links = el('div', 'n-links');
    (hr ? [b.kuiz[hari - 1]] : b.kuiz).forEach(k => {
      const a = el('a', null, '✏️ Jom kuiz ' + (k.t || ((en ? 'Set ' : '') + k.split('-').pop())));
      a.href = 'quiz.html?id=' + encodeURIComponent(k.id || k);
      links.append(a);
    });
    const next = data.bab.find(x => x.n === b.n + 1);
    if (hr && hari < H.length) { const a = el('a', 'alt', 'Nota Hari ' + (hari + 1) + ' ➜'); a.href = url(b.n, hari + 1); links.append(a); }
    else if (next) { const a = el('a', 'alt', label(next) + ' ➜'); a.href = url(next.n); links.append(a); }
    app.append(links);
    jejak(data, b, hari, H.length);
    const act = babs.querySelector('.active');
    babs.scrollLeft = act.offsetLeft - babs.clientWidth / 2;
    // Pautan terus ke satu bahagian (cth dari peta minda hari lain).
    if (/^#s\d+$/.test(location.hash)) requestAnimationFrame(() => { const t = document.querySelector(location.hash); if (t) t.scrollIntoView(); });
  }

  /* Penjejak bacaan: satu bahagian dikira dibaca selepas berada di skrin NOTA_SAAT saat (masa anak aktif sahaja).
     Apabila semua bahagian siap: bintang nota (jika subjek ini misi hari ini) dan kuiz bab ini dibuka. */
  function jejak(data, b, hari, adaHari) {
    const kid = currentKid(), M = window.MISI || {};
    if (!kid || !M.NOTA_DAHULU || RUJUK) return;
    const kunci = id + '|' + b.n + (hari ? '|' + hari : ''), tarikh = hariIni();
    const minta = (q.get('kuiz') || '').replace(/[^\w.-]/g, '');
    const senarai = (hari ? [b.kuiz[hari - 1]] : b.kuiz).map(k => k.id || k);
    const kuiz = senarai.includes(minta) ? minta : senarai.find(k => store.get(bestKey(k, kid.nama)) == null) || senarai[0];
    const bar = el('div', 'n-baca');
    bar.setAttribute('role', 'status');
    document.body.append(bar);
    document.body.classList.add('ada-baca');
    let jam = 0;
    const siap = baru => {
      clearInterval(jam);
      const j = ((M.JADUAL || {})[kid.nama] || {})[['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'][new Date(tarikh + 'T00:00:00Z').getUTCDay()]] || [];
      const i = levelOf(data.tajuk) === kid.tahap ? j.slice(0, 2).indexOf(subjectOf(data.tajuk).nama) : -1;
      if (baru) {
        tambahTanda(kid.nama, [tarikh, i < 0 ? '' : 'xy'[i], true, kunci]);
        segerakTanda(kid.nama);
      }
      const a = el('a', null, '✏️ Jom kuiz');
      a.href = 'quiz.html?id=' + encodeURIComponent(kuiz);
      bar.className = 'n-baca siap';
      bar.replaceChildren(el('b', null, '✅ Nota siap dibaca' + (i < 0 ? '' : ' ⭐')), kuiz ? a : '');
    };
    if (notaDibaca(bacaTanda(kid.nama).n, kunci)) { siap(false); return; }

    // Nota pendek (contohnya 1 bahagian + Cuba jawab): masa setiap bahagian ditambah supaya jumlahnya sekurang-kurangnya NOTA_JUMLAH.
    const bhg = [...app.querySelectorAll('.n-sec, .n-ujian')];
    const perlu = Math.max(M.NOTA_SAAT || 15, Math.ceil((M.NOTA_JUMLAH || 0) / bhg.length));
    const kMaju = 'notaMaju.' + kid.nama.toLowerCase();
    let maju = {};
    try { maju = JSON.parse(store.get(kMaju)) || {}; } catch (e) { /* mula semula */ }
    const saat = maju.k === kunci && maju.h === tarikh && maju.s.length === bhg.length ? maju.s : bhg.map(() => 0);
    const titik = bhg.map((c, i) => {
      const t = el('button', null, String(i + 1));
      t.type = 'button';
      t.addEventListener('click', () => c.scrollIntoView({ block: 'start' }));
      return t;
    });
    const teksBar = el('b'), baris = el('div', 'n-titik', ...titik);
    bar.append(teksBar, baris);
    const lukis = () => {
      const n = saat.filter(x => x >= perlu).length;
      teksBar.textContent = '📖 ' + n + '/' + bhg.length;
      titik.forEach((t, i) => {
        const ok = saat[i] >= perlu;
        t.classList.toggle('ok', ok);
        t.textContent = ok ? '✓' : String(i + 1);
        t.style.setProperty('--p', Math.min(100, saat[i] / perlu * 100) + '%');
        t.setAttribute('aria-label', 'Bahagian ' + (i + 1) + (ok ? ', sudah dibaca' : ', belum habis dibaca'));
      });
      return n === bhg.length;
    };
    lukis();
    // Skrin dibiarkan terbuka tanpa disentuh lebih 60 saat tidak dikira (kecuali suara sedang membaca).
    let aktif = Date.now();
    ['scroll', 'touchstart', 'pointerdown', 'keydown'].forEach(e => addEventListener(e, () => { aktif = Date.now(); }, { passive: true }));
    jam = setInterval(() => {
      if (document.hidden || (Date.now() - aktif > 6e4 && !(canSay && speechSynthesis.speaking))) return;
      const H = innerHeight;
      bhg.forEach((c, i) => {
        const r = c.getBoundingClientRect(), nampak = Math.min(r.bottom, H) - Math.max(r.top, 0);
        const di = nampak > 0 && (nampak >= H * .4 || nampak >= r.height * .6);
        titik[i].classList.toggle('kini', di);
        if (di && saat[i] < perlu) saat[i]++;
      });
      store.set(kMaju, JSON.stringify({ k: kunci, h: tarikh, s: saat }));
      if (lukis()) siap(true);
    }, 1000);
    // Mungkin sudah dibaca hari ini di peranti lain.
    segerakTanda(kid.nama).then(s => { if (notaDibaca(s.n, kunci) && !bar.classList.contains('siap')) siap(false); });
  }

  decorateHero();
  if (canSay) speechSynthesis.getVoices();
  const skrip = src => new Promise(ok => { const x = document.createElement('script'); x.src = src; x.onload = x.onerror = ok; document.head.append(x); });
  // Nota yang ada animasi: tambah id di sini selepas membuat nota/animasi/<id>.js.
  const ANIM = ['sains-tahun-3'].includes(id) ? skrip('assets/animasi.js?v=20261223d').then(() => skrip('nota/animasi/' + id + '.js?v=20261223d')) : null;
  Promise.all([fetch('nota/' + id + '.json?v=20261229zf').then(r => { if (!r.ok) throw 0; return r.json(); }), ANIM]).then(x => render(x[0])).catch(e => {
    if (e) console.error(e);
    document.getElementById('title').textContent = 'Nota tidak dijumpai';
    app.append(el('div', 'empty', 'Nota tidak dapat dimuatkan. Cuba muat semula.'));
  });
})();
