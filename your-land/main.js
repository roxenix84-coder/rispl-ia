(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm) root.classList.remove('js');          // reduced motion gets the plain, unpinned page
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const wide = matchMedia('(min-width: 60.01rem)');
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  $('#yr').textContent = new Date().getFullYear();

  /* ============ THE GATE ============
     Two canvases. Under: RISPL's aerial film as 75 frames, advanced by the scroll.
     Over: a pink sheet with YOUR LAND cut out of it. The scroll enlarges the sheet about
     the middle of the O until the reader has passed through the letter and the film is the screen. */
  const gate = $('#top'), film = $('#film'), mask = $('#mask'), fctx = film.getContext('2d'), mctx = mask.getContext('2d');
  const gateA = $('#gateA'), gateDim = $('#gateDim'), beats = $$('#beats li'), gateProg = $('#gateProg'), hd = $('#hd');
  const SEQ = matchMedia('(max-width: 60rem)').matches ? 'media/seq-s' : 'media/seq';
  const N = 75, frames = new Array(N); let shownFrame = -1, W = 0, H = 0, dpr = 1, pink = '', fontOK = false, lastP = -1;
  const loadFrame = (i) => new Promise((ok) => { const im = new Image(); im.onload = () => { frames[i] = im; shownFrame = -1; ok(); }; im.onerror = ok; im.src = `${SEQ}/a${String(i + 1).padStart(3, '0')}.jpg`; });
  const SMAX = 110, ZOOM_A = 0.05, ZOOM_B = 0.36; let way = { key: '' };
  const BEAT = [[0.4, 0.55], [0.55, 0.7], [0.7, 0.85], [0.85, 1.01]];
  function sizeGate() {
    dpr = Math.min(devicePixelRatio || 1, 2); W = film.clientWidth; H = film.clientHeight;
    [film, mask].forEach((c) => { c.width = W * dpr; c.height = H * dpr; });
    fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    pink = getComputedStyle(root).getPropertyValue('--color-field').trim();
    shownFrame = -1; lastP = -1;
  }
  function drawFilm(i) {
    let k = i; while (k > 0 && !frames[k]) k--;
    const im = frames[k]; if (!im || k === shownFrame) return; shownFrame = k;
    const s = Math.max(W / im.width, H / im.height) * 1.02, w = im.width * s, h = im.height * s;
    fctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
  }
  function drawMask(p) {
    const t = clamp((p - ZOOM_A) / (ZOOM_B - ZOOM_A)), S = Math.pow(SMAX, ease(t)), alpha = 1 - clamp((t - 0.93) / 0.07);
    mctx.setTransform(dpr, 0, 0, dpr, 0, 0); mctx.clearRect(0, 0, W, H);
    if (alpha <= 0) return;
    const lines = W > H * 1.05 ? ['YOUR LAND'] : ['YOUR', 'LAND'];
    const fam = fontOK ? '"Anek Latin"' : 'sans-serif';
    mctx.font = `800 100px ${fam}`;
    const widest = Math.max(...lines.map((l) => mctx.measureText(l).width));
    const fs = Math.min((W * (lines.length > 1 ? 0.88 : 0.94)) / widest * 100, H * (lines.length > 1 ? 0.3 : 0.5));
    mctx.font = `800 ${fs}px ${fam}`;
    const lh = fs * 0.8, blockH = lh * lines.length, cy = H * (lines.length > 1 ? 0.36 : 0.37);
    const w0 = mctx.measureText(lines[0]).width, x0 = (W - w0) / 2, base0 = cy - blockH / 2 + lh * 0.9;
    // the way in is the upright of the L in LAND: find its middle by reading the drawn letter, once per size
    const key = `${W}x${H}:${fontOK}`;
    if (way.key !== key) {
      const li = lines.length - 1, lw = mctx.measureText(lines[li]).width, lx = (W - lw) / 2 + (li ? 0 : mctx.measureText('YOUR ').width);
      const y = base0 + li * lh - fs * 0.35, pc = document.createElement('canvas'); pc.width = Math.ceil(W); pc.height = 4;
      const px = pc.getContext('2d', { willReadFrequently: true }); px.font = mctx.font; px.textBaseline = 'alphabetic';
      px.fillText(lines[li], (W - lw) / 2, base0 + li * lh - y + 2);
      const row = px.getImageData(0, 2, pc.width, 1).data; let s = -1, e = -1;
      for (let x = Math.max(0, Math.floor(lx - 2)); x < Math.min(pc.width, lx + fs * 0.6); x++) { const on = row[x * 4 + 3] > 128; if (on && s < 0) s = x; if (!on && s >= 0) { e = x; break; } }
      way = { key, x: s >= 0 && e > s ? (s + e) / 2 : lx + fs * 0.14, y };
    }
    const ox = way.x, oy = way.y;
    mctx.globalAlpha = alpha; mctx.fillStyle = pink; mctx.fillRect(0, 0, W, H); mctx.globalAlpha = 1;
    mctx.translate(ox, oy); mctx.scale(S, S); mctx.translate(-ox, -oy);
    mctx.globalCompositeOperation = 'destination-out'; mctx.textBaseline = 'alphabetic';
    lines.forEach((l, i) => { const w = mctx.measureText(l).width; mctx.fillText(l, (W - w) / 2, base0 + i * lh); });
    mctx.globalCompositeOperation = 'source-over';
  }
  function onGate(force) {
    if (calm) return;
    const r = gate.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight));
    drawFilm(Math.round(p * (N - 1)));
    if (p === lastP && !force) return; lastP = p;
    drawMask(p);
    const a = 1 - clamp(p / 0.05);
    gateA.style.opacity = a.toFixed(3); gateA.style.transform = `translate3d(0,${((1 - a) * 30).toFixed(1)}px,0)`; gateA.style.pointerEvents = a < 0.5 ? 'none' : '';
    const through = p > ZOOM_B - 0.06;
    gateDim.style.opacity = (clamp((p - ZOOM_B + 0.04) / 0.08) * 0.42).toFixed(3);
    gate.classList.toggle('in-film', through);
    beats.forEach((b, i) => { b.classList.toggle('on', p >= BEAT[i][0] && p < BEAT[i][1]); b.classList.toggle('gone', p >= BEAT[i][1]); });
    gateProg.style.transform = `scaleX(${p.toFixed(4)})`;
  }

  /* ---- preloader ---- */
  const pre = $('#pre'), preN = $('#preN'); let started = false;
  function start() { if (started) return; started = true; if (pre && pre.isConnected) { pre.classList.add('done'); setTimeout(() => pre.remove(), 1200); } }
  const first = Promise.all([0, 1, 2, 3, 4, 5].map(loadFrame));
  const fontReady = (document.fonts ? document.fonts.load('800 100px "Anek Latin"') : Promise.resolve()).then(() => { fontOK = true; }).catch(() => {});
  first.then(() => { (async () => { for (let i = 6; i < N; i++) await loadFrame(i); })(); });
  if (calm) start(); else {
    sizeGate();
    const need = [fontReady, first, new Promise((ok) => setTimeout(ok, 1200))]; let got = 0, shown = 0;
    need.forEach((q) => q.then(() => { got++; onGate(true); }));
    (function tick() { shown = lerp(shown, got / need.length, 0.1); preN.textContent = Math.round(shown * 100); if (shown < 0.99) requestAnimationFrame(tick); else start(); })();
    setTimeout(start, 6000);
  }

  /* ---- header and menu ---- */
  const menu = $('#menu'), menuBtn = $('#menuBtn'), menuLbl = $('#menuLbl'); let menuOpen = false, lastY = 0;
  function setMenu(v) {
    menuOpen = v; menuBtn.setAttribute('aria-expanded', v); menuLbl.textContent = v ? 'Close menu' : 'Menu';
    if (v) { menu.hidden = false; document.body.style.overflow = 'hidden'; hd.classList.remove('away', 'over', 'solid'); requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('open'))); }
    else { menu.classList.remove('open'); document.body.style.overflow = ''; setTimeout(() => { if (!menuOpen) menu.hidden = true; onHeader(); }, calm ? 0 : 920); }
  }
  menuBtn.addEventListener('click', () => setMenu(!menuOpen));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) { setMenu(false); menuBtn.focus(); } });
  function onHeader() {
    if (menuOpen) return;
    const y = scrollY, r = gate.getBoundingClientRect(), inGate = r.bottom > 80, p = clamp(-r.top / (r.height - innerHeight));
    hd.classList.toggle('over', !calm && inGate && p > ZOOM_B - 0.1);
    hd.classList.toggle('solid', !inGate);
    if (!inGate && y > lastY + 4) hd.classList.add('away'); else if (y < lastY - 4 || inGate) hd.classList.remove('away');
    lastY = y;
  }

  /* ---- reveals ---- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.2, rootMargin: '0px 0px -6% 0px' });
  $$('[data-r]').forEach((el) => io.observe(el));
  const cio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { $$('[data-clip]', e.target).forEach((c) => c.classList.add('in')); cio.unobserve(e.target); } }), { threshold: 0.1 });
  new Set($$('[data-clip]').map((el) => el.parentElement)).forEach((p) => cio.observe(p));
  $$('[data-r]').forEach((el) => { const i = $$(':scope > [data-r]', el.parentElement).indexOf(el); if (i > 0) el.style.transitionDelay = `${Math.min(i, 4) * 90}ms`; });

  /* ---- the four steps: the scroll turns the counter ---- */
  const steps = $('#how'), odo = $('#odo'), stepLis = $$('#stepsT li'), stepM = $$('#stepsM > *'), segs = $$('#segs i'); let curStep = 0;
  function setStep(i) {
    if (i === curStep) return; const prev = curStep; curStep = i;
    odo.style.transform = `translateY(${-i * 25}%)`;
    stepLis.forEach((l, k) => l.classList.toggle('on', k === i));
    stepM.forEach((m, k) => { m.classList.toggle('was', k === prev); m.classList.toggle('on', k === i); if (m.tagName === 'VIDEO') { if (k === i) m.play().catch(() => {}); else m.pause(); } });
  }
  function onSteps() {
    if (calm || !wide.matches) return;
    const r = steps.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight));
    setStep(Math.min(3, Math.floor(p * 4)));
    segs.forEach((s, k) => s.style.setProperty('--f', clamp(p * 4 - k).toFixed(3)));
  }

  /* ---- plantations: drag between young and grown ---- */
  const cmp = $('#cmp'), cmpR = $('#cmpR');
  const setCmp = () => cmp.style.setProperty('--x', cmpR.value + '%');
  cmpR.addEventListener('input', setCmp);
  if (!calm) new IntersectionObserver((es, o) => es.forEach((e) => { if (!e.isIntersecting) return; o.disconnect(); const t0 = performance.now(); (function nudge(now) { const t = (now - t0) / 1600; if (t >= 1 || cmpR.matches(':active')) { return; } cmpR.value = 50 + Math.sin(t * Math.PI * 2) * 18 * (1 - t); setCmp(); requestAnimationFrame(nudge); })(t0); }), { threshold: 0.5 }).observe(cmp);

  /* ---- law: the bar slides to your State ---- */
  const short = {
    'Karnataka': 'In short: we found no rule asking for permission to plant. Felling needs the Forest Department’s permission, moving the wood needs a pass, and the wood may be sold, with permission, to a State depot, a State undertaking or another buyer.',
    'Maharashtra': 'In short: we found no rule on planting. Cutting sandalwood needs the Divisional Forest Officer’s permission, moving it needs a pass and a registered mark, and we found no rule that only the Government may buy. Who owns sandalwood on private land is an open point.',
    'Tamil Nadu': 'In short: we found no rule asking for permission to plant. Felling needs the District Forest Officer’s permission and the Forest Department extracts the trees; the wood may be sold only to the Government or at a Government auction, and the owner receives 80% of the depot’s average sale price.',
    'Kerala': 'In short: owners are free to plant trees. Only the Forest Department may cut sandalwood, and it is sold through the Forest Department at Government rates. Changes made in 2025 and 2026 are reported, but we have not yet checked them in the Gazette.',
    'Andhra Pradesh': 'In short: the one rule we found is on holding sandalwood: more than 10 kg needs the Divisional Forest Officer’s licence. On planting, felling, moving and selling we found nothing in the texts we read; take your own legal advice before you commit.',
    'Telangana': 'In short: the rules we found are on holding sandalwood: more than 10 kg needs the Divisional Forest Officer’s licence, and dealers holding more than a tonne from private land need written permission. On the rest we found nothing in the texts we read; take your own legal advice before you commit.',
    'Gujarat': 'In short: Gujarat lists sandalwood (chandan) as a reserved tree. Felling needs the Deputy Conservator of Forests’ permission and moving the wood needs a transit pass. On planting, registering and selling we found nothing in the texts we read.',
  };
  const sts = $$('#wheel button'), bar = $('#wheelBar'), lawShort = $('#lawShort');
  function pick(i, focus) {
    sts.forEach((b, k) => { b.setAttribute('aria-checked', k === i); b.tabIndex = k === i ? 0 : -1; });
    bar.style.transform = `translateY(${i * 52}px)`;
    if (focus) sts[i].focus();
    lawShort.classList.add('out');
    setTimeout(() => { lawShort.textContent = short[sts[i].textContent]; lawShort.classList.remove('out'); }, calm ? 0 : 230);
    const rs = $('#rState'); if (!rs.value) rs.value = sts[i].textContent;
  }
  sts.forEach((b, i) => { b.tabIndex = i ? -1 : 0; b.addEventListener('click', () => pick(i)); b.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pick((i + d + sts.length) % sts.length, true); } }); });

  /* ---- who we work with: the door you point at opens ---- */
  const wall = $('#wall'), doors = $$('.door', wall);
  const setWall = (a, b, c) => { wall.style.setProperty('--a', a); wall.style.setProperty('--b', b); wall.style.setProperty('--c', c); };
  const openTo = [[40, 60, 80], [20, 60, 80], [20, 40, 80], [20, 40, 60]];
  doors.forEach((d, i) => { d.addEventListener('pointerenter', () => { if (fine && wide.matches) setWall(...openTo[i]); }); d.addEventListener('focus', () => { if (wide.matches) setWall(...openTo[i]); }); });
  wall.addEventListener('pointerleave', () => setWall(25, 50, 75));

  /* ---- the request, newsletter, consent ---- */
  const req = $('#req'), err = $('#err');
  const fail = (m, el) => { err.textContent = m; err.hidden = false; el.focus(); };
  req.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!$('#rState').value) return fail('Choose the State where the land is.', $('#rState'));
    if (!$('#rSize').value.trim()) return fail('Tell us the size of the land.', $('#rSize'));
    if (!$('#rName').value.trim()) return fail('Tell us your name.', $('#rName'));
    if (!$('#rPhone').value.trim()) return fail('We need a phone number.', $('#rPhone'));
    err.hidden = true; req.classList.add('sent'); $('#done').hidden = false; $('#done').focus();   // nothing is sent yet
  });
  const nl = $('#nl');
  nl.addEventListener('submit', (e) => { e.preventDefault(); const ok = $('#nlEmail').checkValidity() && $('#nlOk').checked; $('#nlErr').hidden = ok; if (!ok) return; nl.classList.add('sent'); $('#nlDone').hidden = false; });
  const ban = $('#ckBan'); let asked = false;
  function showConsent(force) { let seen = null; try { seen = localStorage.getItem('rispl-count'); } catch (_) {} if (seen && !force) return; ban.hidden = false; ban.classList.remove('saved'); $('#ckSaved').hidden = true; requestAnimationFrame(() => requestAnimationFrame(() => ban.classList.add('on'))); }
  $$('[data-ck]', ban).forEach((b) => b.addEventListener('click', () => { try { localStorage.setItem('rispl-count', b.dataset.ck); } catch (_) {} ban.classList.add('saved'); $('#ckSaved').hidden = false; setTimeout(() => { ban.classList.remove('on'); setTimeout(() => { ban.hidden = true; }, 500); }, 2600); }));
  $('#cookieOpen').addEventListener('click', () => showConsent(true));

  /* ---- one frame loop ---- */
  let dirty = true;
  addEventListener('scroll', () => { dirty = true; }, { passive: true });
  addEventListener('resize', () => { if (!calm) sizeGate(); dirty = true; });
  (function frame() {
    if (dirty) { onHeader(); onGate(); onSteps(); if (!asked && scrollY > gate.offsetHeight) { asked = true; showConsent(); } dirty = false; }
    else if (!calm && shownFrame < 0) onGate(true);
    requestAnimationFrame(frame);
  })();

  /* the land slides behind the letters in the footer */
  const mv = document.getElementById('move');
  if (mv && !matchMedia('(prefers-reduced-motion: reduce)').matches) addEventListener('scroll', () => { const r = mv.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) mv.style.setProperty('--my', ((innerHeight - r.top) / innerHeight * 30).toFixed(1)); }, { passive: true });
})();
