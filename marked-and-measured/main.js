(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = matchMedia('(min-width: 60.01rem)');
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  $('#yr').textContent = new Date().getFullYear();

  function splitWords(el) {
    const t = el.textContent.trim(); el.setAttribute('aria-label', t);
    el.innerHTML = t.split(/\s+/).map((w, i) => `<span class="w" aria-hidden="true"><span style="transition-delay:${i * 34}ms">${w}</span></span>`).join(' ');
  }
  if (!calm) ['#heroH', '#ownH', '#askH'].forEach((s) => splitWords($(s)));

  /* ---- the flight: 75 frames of RISPL's aerial, drawn to a canvas and advanced by the scroll ---- */
  const fly = $('#top'), cv = $('#seq'), ctx = cv.getContext('2d'), flyA = $('#flyA'), flyB = $('#flyB'), flyProg = $('#flyProg');
  const N = 75, frames = new Array(N); let loaded = 0, shownFrame = -1, flyOn = false, cw = 0, ch = 0;
  const SEQ = matchMedia('(max-width: 60rem)').matches ? 'media/seq-s' : 'media/seq';
  const src = (i) => `${SEQ}/a${String(i + 1).padStart(3, '0')}.jpg`;
  function loadFrame(i) { return new Promise((ok) => { const im = new Image(); im.onload = () => { frames[i] = im; loaded++; ok(); }; im.onerror = ok; im.src = src(i); }); }
  function sizeCanvas() { const d = Math.min(devicePixelRatio || 1, 1.5); cw = cv.clientWidth; ch = cv.clientHeight; cv.width = cw * d; cv.height = ch * d; ctx.setTransform(d, 0, 0, d, 0, 0); shownFrame = -1; }
  function draw(i) {
    let k = i; while (k > 0 && !frames[k]) k--;            // the nearest frame that has arrived
    const im = frames[k]; if (!im || k === shownFrame) return; shownFrame = k;
    const s = Math.max(cw / im.width, ch / im.height) * 1.02, w = im.width * s, h = im.height * s;
    ctx.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h);
  }
  function onFly() {
    if (!flyOn) return;
    const r = fly.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight));
    draw(Math.round(p * (N - 1)));
    flyProg.style.transform = `scaleX(${p.toFixed(4)})`;
    const a = 1 - ease(clamp((p - 0.3) / 0.16)), b = ease(clamp((p - 0.5) / 0.16));
    flyA.style.opacity = a.toFixed(3); flyA.style.transform = `translate3d(0,${((1 - a) * -60).toFixed(1)}px,0)`; flyA.style.pointerEvents = a < 0.4 ? 'none' : '';
    flyB.style.opacity = b.toFixed(3); flyB.style.transform = `translate3d(0,${((1 - b) * 60).toFixed(1)}px,0)`; flyB.style.pointerEvents = b > 0.6 ? 'auto' : 'none';
  }
  function setFly() {
    flyOn = wide.matches && !calm;
    fly.classList.toggle('still', !flyOn);
    if (flyOn) { sizeCanvas(); onFly(); } else { flyA.removeAttribute('style'); flyB.removeAttribute('style'); }
  }

  /* ---- preloader: the tape runs out as the first frames arrive ---- */
  const pre = $('#pre'), preTape = $('#preTape').parentElement, preN = $('#preN'); let started = false;
  function start() {
    if (started) return; started = true;
    if (pre.isConnected) { pre.classList.add('done'); setTimeout(() => pre.remove(), 1200); }
    $('#heroH').classList.add('go');
  }
  const first = Promise.all([0, 1, 2, 3, 4, 5, 6, 7].map(loadFrame));
  first.then(() => { setFly(); (async () => { for (let i = 8; i < N; i++) await loadFrame(i); })(); });
  if (calm) start(); else {
    const need = [document.fonts ? document.fonts.ready : Promise.resolve(), first, new Promise((ok) => setTimeout(ok, 1300))];
    let got = 0, shown = 0; need.forEach((p) => p.then(() => { got++; }));
    (function tick() { shown = lerp(shown, got / need.length, 0.1); preTape.style.setProperty('--p', (shown * 100).toFixed(1) + '%'); preN.textContent = Math.round(shown * 100); if (shown < 0.99) requestAnimationFrame(tick); else start(); })();
    setTimeout(start, 6000);
  }

  /* ---- header: two rows over the film, one row on the way down, gone while you read, back on the way up ---- */
  const hd = $('#hd'), sheet = $('#sheet'), menuBtn = $('#menuBtn'), menuLbl = $('#menuLbl'); let menuOpen = false, lastY = 0;
  function setMenu(v) {
    menuOpen = v; menuBtn.setAttribute('aria-expanded', v); menuLbl.textContent = v ? 'Close menu' : 'Menu';
    if (v) { sheet.hidden = false; document.body.style.overflow = 'hidden'; hd.classList.remove('away', 'over'); requestAnimationFrame(() => requestAnimationFrame(() => sheet.classList.add('open'))); }
    else { sheet.classList.remove('open'); document.body.style.overflow = ''; setTimeout(() => { if (!menuOpen) sheet.hidden = true; onHeader(true); }, 820); }
  }
  menuBtn.addEventListener('click', () => setMenu(!menuOpen));
  sheet.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  const nis = $$('.ni');
  nis.forEach((ni) => { const b = $('button', ni); b.addEventListener('click', () => { const was = ni.classList.contains('open'); nis.forEach((o) => { o.classList.remove('open'); $('button', o).setAttribute('aria-expanded', 'false'); }); if (!was) { ni.classList.add('open'); b.setAttribute('aria-expanded', 'true'); } }); });
  document.addEventListener('click', (e) => { if (!e.target.closest('.ni')) nis.forEach((o) => { o.classList.remove('open'); $('button', o).setAttribute('aria-expanded', 'false'); }); });
  addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (menuOpen) { setMenu(false); menuBtn.focus(); } nis.forEach((o) => o.classList.remove('open')); });
  function onHeader(force) {
    const y = scrollY, flyEnd = fly.offsetTop + fly.offsetHeight - 90;
    if (menuOpen) return;
    hd.classList.toggle('over', y < flyEnd);
    hd.classList.toggle('slim', y > 40);
    if (y > flyEnd && y > lastY + 4) hd.classList.add('away'); else if (y < lastY - 4 || y <= flyEnd || force) hd.classList.remove('away');
    lastY = y;
  }

  /* ---- reveals ---- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in', 'go'); io.unobserve(e.target); } }), { threshold: 0.2, rootMargin: '0px 0px -6% 0px' });
  $$('[data-r], #ownH, #askH, #plot').forEach((el) => io.observe(el));
  const bio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); bio.unobserve(e.target); } }), { threshold: 0.45 });
  $$('.band').forEach((b) => bio.observe(b));
  const cio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { $$('[data-clip]', e.target).forEach((c, i) => setTimeout(() => c.classList.add('in'), i * 120)); cio.unobserve(e.target); } }), { threshold: 0.12 });
  new Set($$('[data-clip]').map((el) => el.parentElement)).forEach((p) => cio.observe(p));
  $$('[data-r]').forEach((el) => { const i = $$(':scope > [data-r]', el.parentElement).indexOf(el); if (i > 0) el.style.transitionDelay = `${Math.min(i, 4) * 90}ms`; });
  const vio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !calm) e.target.play().catch(() => {}); else e.target.pause(); }), { threshold: 0.35 });
  $$('video[data-auto]').forEach((v) => vio.observe(v));

  /* ---- law: ring your State ---- */
  const short = {
    'Karnataka': 'In short: we found no rule asking for permission to plant. Felling needs the Forest Department’s permission, moving the wood needs a pass, and the wood may be sold, with permission, to a State depot, a State undertaking or another buyer.',
    'Maharashtra': 'In short: we found no rule on planting. Cutting sandalwood needs the Divisional Forest Officer’s permission, moving it needs a pass and a registered mark, and we found no rule that only the Government may buy. Who owns sandalwood on private land is an open point.',
    'Tamil Nadu': 'In short: we found no rule asking for permission to plant. Felling needs the District Forest Officer’s permission and the Forest Department extracts the trees; the wood may be sold only to the Government or at a Government auction, and the owner receives 80% of the depot’s average sale price.',
    'Kerala': 'In short: owners are free to plant trees. Only the Forest Department may cut sandalwood, and it is sold through the Forest Department at Government rates. Changes made in 2025 and 2026 are reported, but we have not yet checked them in the Gazette.',
    'Andhra Pradesh': 'In short: the one rule we found is on holding sandalwood: more than 10 kg needs the Divisional Forest Officer’s licence. On planting, felling, moving and selling we found nothing in the texts we read; take your own legal advice before you commit.',
    'Telangana': 'In short: the rules we found are on holding sandalwood: more than 10 kg needs the Divisional Forest Officer’s licence, and dealers holding more than a tonne from private land need written permission. On the rest we found nothing in the texts we read; take your own legal advice before you commit.',
    'Gujarat': 'In short: Gujarat lists sandalwood (chandan) as a reserved tree. Felling needs the Deputy Conservator of Forests’ permission and moving the wood needs a transit pass. On planting, registering and selling we found nothing in the texts we read.',
  };
  const sts = $$('#states button'), lawShort = $('#lawShort');
  function pick(b, focus) {
    sts.forEach((x) => { x.setAttribute('aria-checked', x === b); x.tabIndex = x === b ? 0 : -1; });
    if (focus) b.focus();
    lawShort.classList.add('out');
    setTimeout(() => { lawShort.textContent = short[b.textContent]; lawShort.classList.remove('out'); }, calm ? 0 : 230);
    const rs = $('#rState'); if (!rs.value) rs.value = b.textContent;
  }
  sts.forEach((b, i) => { b.tabIndex = i ? -1 : 0; b.addEventListener('click', () => pick(b)); b.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); pick(sts[(i + d + sts.length) % sts.length], true); } }); });

  /* ---- the request ---- */
  const req = $('#req'), err = $('#err');
  const fail = (m, el) => { err.textContent = m; err.hidden = false; el.focus(); };
  req.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!$('#rState').value) return fail('Choose the State where the land is.', $('#rState'));
    if (!$('#rDist').value.trim()) return fail('Tell us the district.', $('#rDist'));
    if (!$('#rSize').value.trim()) return fail('Tell us the size of the land.', $('#rSize'));
    if (!$('#rName').value.trim()) return fail('Tell us your name.', $('#rName'));
    if (!$('#rPhone').value.trim()) return fail('We need a phone number.', $('#rPhone'));
    err.hidden = true; req.classList.add('sent'); $('#done').hidden = false; $('#done').focus();   // nothing is sent yet: the form service is not connected
  });

  /* ---- newsletter, consent ---- */
  const nl = $('#nl');
  nl.addEventListener('submit', (e) => { e.preventDefault(); const ok = $('#nlEmail').checkValidity() && $('#nlOk').checked; $('#nlErr').hidden = ok; if (!ok) return; nl.classList.add('sent'); $('#nlDone').hidden = false; });
  const ban = $('#ckBan'); let asked = false;
  function showConsent(force) { let seen = null; try { seen = localStorage.getItem('rispl-count'); } catch (_) {} if (seen && !force) return; ban.hidden = false; ban.classList.remove('saved'); $('#ckSaved').hidden = true; requestAnimationFrame(() => requestAnimationFrame(() => ban.classList.add('on'))); }
  $$('[data-ck]', ban).forEach((b) => b.addEventListener('click', () => { try { localStorage.setItem('rispl-count', b.dataset.ck); } catch (_) {} ban.classList.add('saved'); $('#ckSaved').hidden = false; setTimeout(() => { ban.classList.remove('on'); setTimeout(() => { ban.hidden = true; }, 500); }, 2600); }));
  $('#cookieOpen').addEventListener('click', () => showConsent(true));

  /* ---- one frame loop ---- */
  let dirty = true;
  addEventListener('scroll', () => { dirty = true; }, { passive: true });
  addEventListener('resize', () => { setFly(); dirty = true; });
  wide.addEventListener('change', setFly);
  (function frame() {
    if (dirty) { onHeader(); onFly(); if (!asked && scrollY > fly.offsetHeight) { asked = true; showConsent(); } dirty = false; }
    else if (flyOn && loaded < N) onFly();          // keep sharpening while later frames arrive
    requestAnimationFrame(frame);
  })();

  /* the tape in the footer pays out as you scroll */
  const ruler = document.getElementById('ruler');
  if (ruler && !matchMedia('(prefers-reduced-motion: reduce)').matches) addEventListener('scroll', () => { const r = ruler.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) ruler.style.setProperty('--rx', ((innerHeight - r.top) * 0.6).toFixed(0)); }, { passive: true });
})();
