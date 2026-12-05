(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  const root = document.documentElement, body = document.body;
  let filmsOff = calm;

  /* ---- the typeface is the instrument: measure a word at its narrowest and widest, then fit it ---- */
  const ruler = document.createElement('span');
  ruler.style.cssText = 'position:absolute;left:-9999px;top:0;white-space:nowrap;visibility:hidden;font-family:"Anybody",sans-serif;text-transform:uppercase;letter-spacing:0;font-size:100px';
  body.append(ruler);
  const sizes = new Map();
  function measure(text, weight) {
    const key = text + weight; if (sizes.has(key)) return sizes.get(key);
    ruler.textContent = text; ruler.style.fontWeight = weight;
    ruler.style.fontStretch = '62%'; const a = ruler.getBoundingClientRect().width;
    ruler.style.fontStretch = '150%'; const b = ruler.getBoundingClientRect().width;
    const m = { a, b }; sizes.set(key, m); return m;
  }
  /* the largest size, and the width setting, at which `text` fills W without being taller than maxFs */
  function fit(text, weight, W, maxFs) {
    const { a, b } = measure(text, weight);
    let fs = Math.min(maxFs, W / a * 100), wd;
    const need = W / (fs / 100);
    wd = need >= b ? 150 : need <= a ? 62 : 62 + (need - a) / (b - a) * 88;
    return { fs, wd };
  }
  const label = (el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim() || el.textContent.trim();

  /* ---- the sentence: four lines. In each, a word and its picture share the line.
         When a line opens, the picture widens and the word narrows to make room. ---- */
  const hero = $('#hero'), bandsEl = $('#bands'), bands = $$('.row'), filmB = $('#filmB');
  let cur = -1, autoOn = !calm; const GROW = 2.2;
  function sizeAll() {
    const W = bandsEl.clientWidth, H = bandsEl.clientHeight, phone = W <= 760;
    bands.forEach((b, k) => {
      const on = k === cur, w = $('.w', b), btn = $('.band-w', b), cs = getComputedStyle(btn), pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight), idx = $('i', b).offsetWidth + 14, text = w.textContent.trim();
      let f;
      if (phone) {                                   // stacked: the word takes the width, the picture the rest of the band
        const unit = H / (cur >= 0 ? GROW + bands.length - 1 : bands.length), h = on ? unit * GROW : unit;
        f = fit(text, 800, W - pad - idx, h * (on ? 0.36 : 0.62));
      } else {                                       // side by side
        const lineH = H / bands.length, closed = fit(text, 800, W * 0.82 - pad - idx, lineH * 1.06);
        if (!on) f = closed;
        else { const natural = (measure(text, 800).a + (measure(text, 800).b - measure(text, 800).a) * (closed.wd - 62) / 88) * closed.fs / 100; f = fit(text, 800, Math.min(W * 0.4 - pad - idx, natural * 0.62), lineH * 1.06); }
      }
      w.style.setProperty('--fs', f.fs.toFixed(1) + 'px'); w.style.setProperty('--wd', f.wd.toFixed(1) + '%');
    });
  }
  function open(i, byUser) {
    if (byUser && autoOn) { autoOn = false; bandsEl.classList.remove('auto'); }
    if (i === cur) return; cur = i;
    bands.forEach((b, k) => {
      const on = k === i, m = $('.band-m', b);
      b.classList.toggle('on', on); $('.band-w', b).setAttribute('aria-expanded', on);
      if (m.tagName === 'VIDEO') { if (on && !filmsOff) m.play().catch(() => {}); else m.pause(); }
    });
    sizeAll();
  }
  bands.forEach((b, i) => {
    const btn = $('.band-w', b);
    btn.addEventListener('click', () => open(i, true));
    if (fine) b.addEventListener('pointerenter', () => open(i, true));
    $('.band-p', b).addEventListener('animationend', () => { if (autoOn) open((i + 1) % bands.length); });
  });
  new IntersectionObserver((es) => es.forEach((e) => { bandsEl.classList.toggle('hold', !e.isIntersecting); const m = cur >= 0 && $('.band-m', bands[cur]); if (m && m.tagName === 'VIDEO') { if (e.isIntersecting && !filmsOff) m.play().catch(() => {}); else m.pause(); } }), { threshold: 0.3 }).observe(hero);
  const filmLabel = () => { filmB.textContent = filmsOff ? 'Play' : 'Pause'; filmB.setAttribute('aria-pressed', filmsOff); filmB.setAttribute('aria-label', filmsOff ? 'Play the films' : 'Pause the films'); };
  filmLabel();
  filmB.addEventListener('click', () => {
    filmsOff = !filmsOff; filmLabel(); autoOn = false; bandsEl.classList.remove('auto');
    $$('video').forEach((v) => { if (filmsOff) v.pause(); else { const r = v.getBoundingClientRect(), live = v.closest('.row') ? v.closest('.row').classList.contains('on') : v.closest('li') ? v.closest('li').classList.contains('on') : true; if (live && r.top < innerHeight && r.bottom > 0) v.play().catch(() => {}); } });
  });

  /* ---- chapter words: they start narrow and stretch to the full measure as they arrive ---- */
  const fits = $$('[data-fit]').map((el) => ({ el, text: label(el), max: +(el.dataset.max || 0.52), wd: 100 }));
  function sizeFits() {
    fits.forEach((f) => {
      const cs = getComputedStyle(f.el.parentNode === $('#foot') ? f.el : f.el.parentNode), W = f.el.parentNode.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const r = fit(f.text, 900, W, innerHeight * f.max); f.wd = r.wd; f.el.style.setProperty('--fs', r.fs.toFixed(1) + 'px');
    });
  }
  function stretchFits() {
    fits.forEach((f) => {
      const r = f.el.getBoundingClientRect(); if (r.bottom < -50 || r.top > innerHeight + 50) return;
      const p = calm ? 1 : ease(clamp((innerHeight - r.top) / (innerHeight * 0.62)));
      f.el.style.setProperty('--wd', lerp(60, f.wd, p).toFixed(1) + '%');
    });
  }

  /* ---- steps: the one nearest the middle of the screen opens ---- */
  const steps = $$('#steps li'); let stepOn = 0;
  function stepsFrame() {
    const sec = $('#steps').getBoundingClientRect(); if (sec.bottom < 0 || sec.top > innerHeight) { steps.forEach((s) => { const v = $('video', s); if (v) v.pause(); }); return; }
    const mid = innerHeight * 0.5; let best = 0, bd = 1e9;
    steps.forEach((s, i) => { const r = s.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - mid); if (d < bd) { bd = d; best = i; } });
    steps.forEach((s, i) => { const on = i === best; if (s.classList.contains('on') !== on) s.classList.toggle('on', on); const v = $('video', s); if (v) { if (on && !filmsOff) { if (v.paused) v.play().catch(() => {}); } else if (!v.paused) v.pause(); } });
    stepOn = best;
  }

  /* ---- the bar, chapter progress, phone action bar ---- */
  const wn = $$('#wn a'), chapters = $$('section[data-c]'), bar = $('#bar'), start = $('#start');
  let ticking = false;
  function frame() {
    ticking = false;
    const y = scrollY, hb = hero.getBoundingClientRect().bottom;
    root.classList.toggle('past', hb < innerHeight * 0.45);
    let now = null;
    chapters.forEach((c) => { const r = c.getBoundingClientRect(); if (r.top <= innerHeight * 0.5 && r.bottom > innerHeight * 0.5) now = { c: c.dataset.c, p: clamp((innerHeight * 0.5 - r.top) / r.height) }; });
    wn.forEach((a) => { const on = !!now && a.dataset.c === now.c; a.classList.toggle('on', on); if (on) { a.style.setProperty('--cp', now.p.toFixed(3)); a.setAttribute('aria-current', 'true'); } else a.removeAttribute('aria-current'); });
    const sr = start.getBoundingClientRect();
    bar.classList.toggle('on', !(sr.top < innerHeight && sr.bottom > 0));
    stretchFits(); stepsFrame();
  }
  const ask = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', ask, { passive: true });
  let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { sizes.clear(); sizeFits(); sizeAll(); ask(); railFrame(); }, 120); });

  /* ---- reveals ---- */
  const rs = $$('[data-r]');
  if ('IntersectionObserver' in window && !calm) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    rs.forEach((el) => io.observe(el));
  } else rs.forEach((el) => el.classList.add('in'));

  /* ---- films in the gallery play only on screen ---- */
  const vio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !filmsOff) e.target.play().catch(() => {}); else e.target.pause(); }), { threshold: 0.2 });
  $$('.rail video').forEach((v) => vio.observe(v));

  /* ---- menu ---- */
  const menu = $('#menu'), menuBtn = $('#menuBtn'), menuT = $('#menuT');
  function setMenu(o) {
    menuBtn.setAttribute('aria-expanded', o); menuT.textContent = o ? 'Close' : 'Menu';
    root.classList.toggle('menu-open', o); body.style.overflow = o ? 'hidden' : '';
    if (o) { menu.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('on'))); }
    else { menu.classList.remove('on'); setTimeout(() => { if (!menu.classList.contains('on')) menu.hidden = true; }, calm ? 0 : 700); }
  }
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') { setMenu(false); menuBtn.focus(); } });

  /* ---- law ---- */
  const SHORT = {
    'Karnataka': 'We found no rule asking for permission to plant. Felling needs the Forest Department’s permission, moving the wood needs a pass, and the wood may be sold, with permission, to a State depot, a State undertaking or another buyer.',
    'Maharashtra': 'We found no rule on planting. Cutting sandalwood needs the Divisional Forest Officer’s permission, moving it needs a pass and a registered mark, and we found no rule that only the Government may buy. Who owns sandalwood on private land is an open point.',
    'Tamil Nadu': 'We found no rule asking for permission to plant. Felling needs the District Forest Officer’s permission and the Forest Department extracts the trees; the wood may be sold only to the Government or at a Government auction, and the owner receives 80% of the depot’s average sale price.',
    'Kerala': 'Owners are free to plant trees. Only the Forest Department may cut sandalwood, and it is sold through the Forest Department at Government rates. Changes made in 2025 and 2026 are reported, but we have not yet checked them in the Gazette.',
    'Andhra Pradesh': 'The one rule we found is on holding sandalwood: more than 10 kg needs the Divisional Forest Officer’s licence. On planting, felling, moving and selling we found nothing in the texts we read; take your own legal advice before you commit.',
    'Telangana': 'The rules we found are on holding sandalwood: more than 10 kg needs the Divisional Forest Officer’s licence, and dealers holding more than a tonne from private land need written permission. On the rest we found nothing in the texts we read; take your own legal advice before you commit.',
    'Gujarat': 'Gujarat lists sandalwood (chandan) as a reserved tree. Felling needs the Deputy Conservator of Forests’ permission and moving the wood needs a transit pass. On planting, registering and selling we found nothing in the texts we read.',
  };
  const stBtns = $$('#states button'), lawO = $('#lawO'), lawTx = $('#lawTx');
  function pick(b, focus) {
    stBtns.forEach((c) => { const on = c === b; c.setAttribute('aria-checked', on); c.tabIndex = on ? 0 : -1; });
    if (focus) b.focus();
    const put = () => { lawTx.textContent = SHORT[b.textContent.trim()]; lawO.classList.remove('sw'); };
    if (calm) put(); else { lawO.classList.add('sw'); setTimeout(put, 230); }
  }
  stBtns.forEach((b, i) => {
    b.addEventListener('click', () => pick(b));
    b.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); pick(stBtns[(i + d + stBtns.length) % stBtns.length], true); } });
  });

  /* ---- plantations rail ---- */
  const rail = $('#rail'), railBar = $('#railBar'), figs = $$('figure', rail);
  function railFrame() {
    const max = rail.scrollWidth - rail.clientWidth; railBar.style.setProperty('--rp', clamp(0.08 + (max > 0 ? rail.scrollLeft / max : 0) * 0.92).toFixed(3));
    if (calm) return;
    const mid = innerWidth / 2; figs.forEach((f) => { const r = f.getBoundingClientRect(); f.style.setProperty('--px', ((r.left + r.width / 2 - mid) * -0.045).toFixed(1)); });
  }
  rail.addEventListener('scroll', () => requestAnimationFrame(railFrame), { passive: true });
  let down = false, sx = 0, sl = 0, vx = 0, lx = 0, raf = 0;
  rail.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; sx = lx = e.clientX; sl = rail.scrollLeft; vx = 0; cancelAnimationFrame(raf); rail.classList.add('drag'); });
  addEventListener('pointermove', (e) => { if (!down) return; rail.scrollLeft = sl - (e.clientX - sx); vx = e.clientX - lx; lx = e.clientX; });
  addEventListener('pointerup', () => { if (!down) return; down = false; rail.classList.remove('drag'); if (calm) return; (function glide() { if (Math.abs(vx) < 0.4) return; rail.scrollLeft -= vx; vx *= 0.94; raf = requestAnimationFrame(glide); })(); });
  rail.addEventListener('dragstart', (e) => e.preventDefault());

  /* ---- the reply: written out and handed to WhatsApp or email, so it reaches a person today ---- */
  const form = $('#form'), err = $('#formErr');
  let via = 'wa';
  $$('button[type="submit"]', form).forEach((b) => b.addEventListener('click', () => { via = b.dataset.via; }));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = $$('[required]', form).filter((el) => { const no = !el.checkValidity(); el.closest('.fb').classList.toggle('bad', no); el.setAttribute('aria-invalid', no); return no; });
    if (bad.length) { err.hidden = false; err.textContent = bad.length === 1 ? 'One answer is missing, or does not look right.' : `${bad.length} answers are missing, or do not look right.`; bad[0].focus(); return; }
    err.hidden = true;
    const d = new FormData(form), acres = String(d.get('acres') || '').trim();
    const text = `Hello Royal Indian Sandalwood. My name is ${d.get('name')}. I have ${acres ? acres + ' acres' : 'land'} in ${d.get('state')}. Please ${d.get('kind')}. You can reach me on ${d.get('phone')}.`;
    const url = via === 'mail' ? `mailto:info@royalindiansandalwood.com?subject=${encodeURIComponent('Land assessment request')}&body=${encodeURIComponent(text)}` : `https://wa.me/919004013140?text=${encodeURIComponent(text)}`;
    if (via === 'mail') location.href = url; else window.open(url, '_blank', 'noopener');
    let m = $('.done-m', form); if (!m) { m = document.createElement('p'); m.className = 'done-m'; m.setAttribute('role', 'status'); $('.f-acts', form).after(m); }
    m.textContent = via === 'mail' ? 'Your email is ready in your mail app. Press send there, and a person at RISPL will read it.' : 'Your message is ready in WhatsApp. Press send there, and a person at RISPL will read it.';
  });

  /* ---- newsletter: asks by email until the list is connected ---- */
  const nl = $('#nl'), nlM = $('#nlM');
  nl.addEventListener('submit', (e) => {
    e.preventDefault();
    const em = $('#nlE'), ok = $('#nlOk');
    if (!em.checkValidity()) { nlM.textContent = 'Please enter a full email address.'; em.focus(); return; }
    if (!ok.checked) { nlM.textContent = 'Please tick the box to agree.'; ok.focus(); return; }
    location.href = `mailto:info@royalindiansandalwood.com?subject=${encodeURIComponent('Newsletter')}&body=${encodeURIComponent('Please add ' + em.value + ' to the RISPL newsletter.')}`;
    nlM.textContent = 'Your request is ready in your mail app. Press send there.';
  });

  /* ---- cookies ---- */
  const ckBan = $('#ckBan');
  if (!store.get('rispl-ck')) { const show = () => { if (scrollY > innerHeight * 1.2) { ckBan.hidden = false; removeEventListener('scroll', show); } }; addEventListener('scroll', show, { passive: true }); }
  ckBan.addEventListener('click', (e) => { const b = e.target.closest('[data-ck]'); if (b) { store.set('rispl-ck', b.dataset.ck); ckBan.hidden = true; } });
  $('#ckOpen').addEventListener('click', () => { ckBan.hidden = false; ckBan.querySelector('button').focus(); });
  $('#yr').textContent = new Date().getFullYear();

  /* ---- the opening. Last, so everything above exists. The page is its own loader:
         the four words arrive in four equal bands, then the first band opens. ---- */
  let started = false;
  function go() {
    if (started) return; started = true;
    sizes.clear(); sizeFits();
    body.classList.add('ready');
    if (autoOn) bandsEl.classList.add('auto');
    open(0); frame(); railFrame();
  }
  const fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('800 100px "Anybody"'), document.fonts.load('900 100px "Anybody"'), document.fonts.ready]) : Promise.resolve();
  if (calm) fonts.then(go, go);
  else Promise.all([fonts, new Promise((ok) => setTimeout(ok, 1500))]).then(go, go);
  setTimeout(go, 3200);
})();
