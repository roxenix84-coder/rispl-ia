(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const lerp = (a, b, t) => a + (b - a) * t;
  $('#yr').textContent = new Date().getFullYear();

  function splitWords(el) {
    const t = el.textContent.trim(); el.setAttribute('aria-label', t);
    el.innerHTML = t.split(/\s+/).map((w, i) => `<span class="w" aria-hidden="true"><span style="transition-delay:${i * 40}ms">${w}</span></span>`).join(' ');
  }
  if (!calm) ['#ownH', '#askH'].forEach((s) => splitWords($(s)));

  /* ---- preloader, then the opening: lines up, faces up, foot in ---- */
  const pre = $('#pre'), preBar = $('#preBar'), preN = $('#preN'), hero = $('.hero'); let started = false;
  function start() {
    if (started) return; started = true;
    if (pre.isConnected) { pre.classList.add('done'); setTimeout(() => pre.remove(), 1200); }
    setTimeout(() => { $('#heroH').classList.add('go'); hero.classList.add('ready'); $('#heroFoot').classList.add('in'); }, calm ? 0 : 350);
    setTimeout(() => hero.classList.add('live'), calm ? 0 : 2300);
    if (!calm) $$('video[data-hero]').forEach((v) => v.play().catch(() => {}));
  }
  if (calm) start(); else {
    const need = [document.fonts ? document.fonts.ready : Promise.resolve(),
      ...['media/assess.webp', 'media/aerial-mid.jpg', 'media/V133-0640.webp'].map((src) => new Promise((ok) => { const im = new Image(); im.onload = im.onerror = ok; im.src = src; })),
      new Promise((ok) => setTimeout(ok, 1100))];
    let got = 0, shown = 0; need.forEach((p) => p.then(() => { got++; }));
    (function tick() { shown = lerp(shown, got / need.length, 0.12); preBar.style.transform = `scaleX(${shown.toFixed(3)})`; preN.textContent = Math.round(shown * 100); pre.style.setProperty('--p', shown.toFixed(3)); if (shown < 0.99) requestAnimationFrame(tick); else start(); })();
    setTimeout(start, 5000);
  }

  /* ---- the three faces: the one under the pointer takes half the wall ---- */
  const faces = $('#faces');
  const set = (a, b) => { faces.style.setProperty('--a', a); faces.style.setProperty('--b', b); };
  const wide = [[50, 75], [25, 75], [25, 50]];
  $$('.face', faces).forEach((f, i) => {
    f.addEventListener('pointerenter', () => { if (hero.classList.contains('live')) set(...wide[i]); });
    f.addEventListener('click', () => set(...wide[i]));
  });
  faces.addEventListener('pointerleave', () => set(33.333, 66.666));
  // the wall is three overlapping layers, so the pointer has to be routed to the visible one
  faces.addEventListener('pointermove', (e) => {
    if (!hero.classList.contains('live')) return;
    const r = faces.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 100;
    const cs = getComputedStyle(faces), a = parseFloat(cs.getPropertyValue('--a')), b = parseFloat(cs.getPropertyValue('--b'));
    set(...wide[x < a ? 0 : x < b ? 1 : 2]);
  });

  const vb = $('#vidBtn'), hv = $('video[data-hero]');
  if (vb && hv) { if (calm) { vb.textContent = 'Play film'; vb.setAttribute('aria-pressed', 'true'); } vb.addEventListener('click', (e) => { e.stopPropagation(); const playing = !hv.paused; playing ? hv.pause() : hv.play(); vb.textContent = playing ? 'Play film' : 'Pause film'; vb.setAttribute('aria-pressed', playing); }); }
  /* ---- dock ---- */
  const dock = $('#dock'), sheet = $('#sheet'), menuBtn = $('#menuBtn'), menuLbl = $('#menuLbl'); let menuOpen = false, lastY = 0;
  function setMenu(v) {
    menuOpen = v; menuBtn.setAttribute('aria-expanded', v); menuLbl.textContent = v ? 'Close menu' : 'Menu';
    if (v) { sheet.hidden = false; document.body.style.overflow = 'hidden'; dock.classList.remove('away'); requestAnimationFrame(() => requestAnimationFrame(() => sheet.classList.add('open'))); }
    else { sheet.classList.remove('open'); document.body.style.overflow = ''; setTimeout(() => { if (!menuOpen) sheet.hidden = true; }, 820); }
  }
  menuBtn.addEventListener('click', () => setMenu(!menuOpen));
  sheet.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  const nis = $$('.ni');
  const closeNis = () => nis.forEach((o) => { o.classList.remove('open'); $('button', o).setAttribute('aria-expanded', 'false'); });
  nis.forEach((ni) => { const b = $('button', ni); b.addEventListener('click', () => { const was = ni.classList.contains('open'); closeNis(); if (!was) { ni.classList.add('open'); b.setAttribute('aria-expanded', 'true'); } }); });
  document.addEventListener('click', (e) => { if (!e.target.closest('.ni')) closeNis(); });
  addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (menuOpen) { setMenu(false); menuBtn.focus(); } closeNis(); });

  /* ---- reveals ---- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in', 'go'); io.unobserve(e.target); } }), { threshold: 0.2, rootMargin: '0px 0px -6% 0px' });
  $$('[data-r], #ownH, #askH').forEach((el) => io.observe(el));
  const cio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { $$('[data-clip]', e.target).forEach((c) => c.classList.add('in')); cio.unobserve(e.target); } }), { threshold: 0.1 });
  new Set($$('[data-clip]').map((el) => el.parentElement)).forEach((p) => cio.observe(p));
  $$('[data-r]').forEach((el) => { const i = $$(':scope > [data-r]', el.parentElement).indexOf(el); if (i > 0) el.style.transitionDelay = `${Math.min(i, 4) * 90}ms`; });
  const vio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !calm) e.target.play().catch(() => {}); else e.target.pause(); }), { threshold: 0.3 });
  $$('video[data-auto]').forEach((v) => vio.observe(v));

  /* ---- the four steps: one on stage at a time; it moves on by itself until you take over ---- */
  const tabs = $$('#stepper [role="tab"]'), panels = $$('#stepper [role="tabpanel"]'), media = $$('.st-media > *'), bars = tabs.map((t) => $('i', t));
  const HOLD = 5200; let cur = 0, t0 = performance.now(), auto = !calm, onStage = false, hold = false;
  function setStep(i, focus) {
    const prev = cur; cur = i; t0 = performance.now();
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
    panels.forEach((p, k) => { p.hidden = k !== i; p.classList.toggle('on', k === i); });
    media.forEach((m, k) => { m.classList.toggle('was', k === prev && prev !== i); m.classList.toggle('on', k === i); if (m.tagName === 'VIDEO') { if (k === i && !calm) m.play().catch(() => {}); else m.pause(); } });
    bars.forEach((b, k) => { b.style.transform = `scaleX(${k < i ? 1 : 0})`; });
    if (focus) tabs[i].focus();
  }
  tabs.forEach((t, i) => { t.addEventListener('click', () => { auto = false; setStep(i); bars[i].style.transform = 'scaleX(1)'; }); t.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); auto = false; setStep((i + d + 4) % 4, true); bars[cur].style.transform = 'scaleX(1)'; } }); });
  const stepper = $('#stepper');
  stepper.addEventListener('pointerenter', () => { hold = true; }); stepper.addEventListener('pointerleave', () => { hold = false; t0 = performance.now() - (lastP * HOLD); });
  new IntersectionObserver((es) => es.forEach((e) => { onStage = e.isIntersecting; if (onStage) t0 = performance.now(); }), { threshold: 0.4 }).observe(stepper);
  let lastP = 0;

  /* ---- law ---- */
  const short = {
    'Karnataka': 'In short: we found no rule asking for permission to plant. Felling needs the Forest Department’s permission, moving the wood needs a pass, and the wood may be sold, with permission, to a State depot, a State undertaking or another buyer.',
    'Maharashtra': 'In short: we found no rule on planting. Cutting sandalwood needs the Divisional Forest Officer’s permission, moving it needs a pass and a registered mark, and we found no rule that only the Government may buy. Who owns sandalwood on private land is an open point.',
    'Tamil Nadu': 'In short: we found no rule asking for permission to plant. Felling needs the District Forest Officer’s permission and the Forest Department extracts the trees; the wood may be sold only to the Government or at a Government auction, and the owner receives 80% of the depot’s average sale price.',
    'Kerala': 'In short: owners are free to plant trees. Only the Forest Department may cut sandalwood, and it is sold through the Forest Department at Government rates. Changes made in 2025 and 2026 are reported, but we have not yet checked them in the Gazette.',
    'Andhra Pradesh': 'In short: the one rule we found is on holding sandalwood: more than 10 kg needs the Divisional Forest Officer’s licence. On planting, felling, moving and selling we found nothing in the texts we read; take your own legal advice before you commit.',
    'Telangana': 'In short: the rules we found are on holding sandalwood: more than 10 kg needs the Divisional Forest Officer’s licence, and dealers holding more than a tonne from private land need written permission. On the rest we found nothing in the texts we read; take your own legal advice before you commit.',
    'Gujarat': 'In short: Gujarat lists sandalwood (chandan) as a reserved tree. Felling needs the Deputy Conservator of Forests’ permission and moving the wood needs a transit pass. On planting, registering and selling we found nothing in the texts we read.',
  };
  const stSel = $('#st'), lawShort = $('#lawShort');
  const showState = () => { lawShort.classList.add('out'); setTimeout(() => { lawShort.textContent = short[stSel.value]; lawShort.classList.remove('out'); }, calm ? 0 : 230); const rs = $('#rState'); if (!rs.value) rs.value = stSel.value; };
  stSel.addEventListener('change', showState);
  $('#pick').addEventListener('submit', (e) => { e.preventDefault(); showState(); });

  /* ---- who we work with: a picture follows the pointer ---- */
  const peek = $('#peek'), peekImg = $('img', peek); let pkx = 0, pky = 0, pmx = 0, pmy = 0, peekOn = false;
  if (fine) $$('#paths a').forEach((a) => {
    a.addEventListener('pointerenter', (e) => { peekImg.src = a.dataset.img; pmx = e.clientX; pmy = e.clientY; if (!peekOn) { pkx = pmx; pky = pmy; } peekOn = true; peek.classList.add('on'); });
    a.addEventListener('pointermove', (e) => { pmx = e.clientX; pmy = e.clientY; });
    a.addEventListener('pointerleave', () => { peekOn = false; peek.classList.remove('on'); });
  });

  /* ---- the request ---- */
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

  /* ---- newsletter, consent ---- */
  const nl = $('#nl');
  nl.addEventListener('submit', (e) => { e.preventDefault(); const ok = $('#nlEmail').checkValidity() && $('#nlOk').checked; $('#nlErr').hidden = ok; if (!ok) return; nl.classList.add('sent'); $('#nlDone').hidden = false; });
  const ban = $('#ckBan'); let asked = false;
  function showConsent(force) { let seen = null; try { seen = localStorage.getItem('rispl-count'); } catch (_) {} if (seen && !force) return; ban.hidden = false; ban.classList.remove('saved'); $('#ckSaved').hidden = true; requestAnimationFrame(() => requestAnimationFrame(() => ban.classList.add('on'))); }
  $$('[data-ck]', ban).forEach((b) => b.addEventListener('click', () => { try { localStorage.setItem('rispl-count', b.dataset.ck); } catch (_) {} ban.classList.add('saved'); $('#ckSaved').hidden = false; setTimeout(() => { ban.classList.remove('on'); setTimeout(() => { ban.hidden = true; }, 500); }, 2600); }));
  $('#cookieOpen').addEventListener('click', () => showConsent(true));

  /* ---- one frame loop ---- */
  (function frame(now) {
    const y = scrollY;
    if (y !== lastY) {
      if (!menuOpen) { if (y > innerHeight * 0.6 && y > lastY + 4) dock.classList.add('away'); else if (y < lastY - 4) dock.classList.remove('away'); }
      if (!asked && y > innerHeight) { asked = true; showConsent(); }
      lastY = y;
    }
    if (auto && onStage && !hold) { lastP = Math.min(1, (now - t0) / HOLD); bars[cur].style.transform = `scaleX(${lastP.toFixed(3)})`; if (lastP >= 1) setStep((cur + 1) % 4); }
    if (peekOn) { pkx = lerp(pkx, pmx, 0.14); pky = lerp(pky, pmy, 0.14); peek.style.transform = `translate3d(${(pkx + 32).toFixed(1)}px,${(pky - 165).toFixed(1)}px,0)`; }
    requestAnimationFrame(frame);
  })(performance.now());
})();
