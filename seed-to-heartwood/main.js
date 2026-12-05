(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const wide = matchMedia('(min-width: 60.01rem)');
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  $('#yr').textContent = new Date().getFullYear();

  /* ---- headline: each word rises out of its own line ---- */
  function splitWords(el) {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true"><span style="transition-delay:${i * 38}ms">${w}</span></span>`).join(' ');
  }
  if (!calm) ['#heroH', '#ownH', '#askH'].forEach((s) => splitWords($(s)));

  /* ---- preloader: counts the first film and the first pictures in, then lifts ---- */
  const pre = $('#pre'), preBar = $('#preBar'), preNum = $('#preNum'), heroVid = $('#heroVid');
  function start() {
    pre.classList.add('done');
    root.classList.add('ready');
    $('#heroH').classList.add('go');
    $$('.hero [data-r]').forEach((el, i) => setTimeout(() => el.classList.add('in'), 500 + i * 140));
    if (!calm) heroVid.play().catch(() => {});
    setTimeout(() => { pre.remove(); }, 1300);
  }
  if (calm) { start(); } else {
    const need = [document.fonts ? document.fonts.ready : null,
      ...['media/rows.jpg', 'media/seed-select.webp', 'media/P0917-900.webp'].map((src) => new Promise((ok) => { const im = new Image(); im.onload = im.onerror = ok; im.src = src; })),
      new Promise((ok) => setTimeout(ok, 1400))].filter(Boolean);
    let got = 0, shown = 0;
    const tick = () => { shown = lerp(shown, got / need.length, 0.12); preBar.style.transform = `scaleX(${shown.toFixed(3)})`; preNum.textContent = Math.round(shown * 100); pre.style.setProperty('--p', shown.toFixed(3)); if (shown < 0.995) requestAnimationFrame(tick); else start(); };
    need.forEach((p) => p.then(() => { got++; }));
    requestAnimationFrame(tick);
    setTimeout(() => { if (!pre.classList.contains('done')) start(); }, 6000); // never hold the page hostage
  }

  /* ---- header: hides going down, returns going up, turns solid past the film ---- */
  const hd = $('#hd'); let lastY = 0, asked = false;
  function onHeader() {
    const y = scrollY;
    hd.classList.toggle('solid', y > innerHeight * 0.7);
    if (!asked && y > innerHeight * 0.9) { asked = true; showConsent(); } // never over the opening
    hd.classList.toggle('away', y > innerHeight && y > lastY + 4 && !menuOpen);
    if (y < lastY - 4) hd.classList.remove('away');
    lastY = y;
  }

  /* ---- menu ---- */
  const menu = $('#menu'), menuBtn = $('#menuBtn'), menuLbl = $('#menuLbl'), menuPic = $('#menuPic');
  let menuOpen = false;
  function setMenu(open) {
    menuOpen = open;
    menuBtn.setAttribute('aria-expanded', open);
    menuLbl.textContent = open ? 'Close menu' : 'Menu';
    if (open) { menu.hidden = false; document.body.style.overflow = 'hidden'; requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('open'))); hd.classList.remove('away'); }
    else { menu.classList.remove('open'); document.body.style.overflow = ''; setTimeout(() => { if (!menuOpen) menu.hidden = true; }, 820); menuBtn.focus(); }
  }
  menuBtn.addEventListener('click', () => setMenu(!menuOpen));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) setMenu(false); });
  const pics = $$('img', menuPic); let side = 0;
  $$('.mi').forEach((mi) => mi.addEventListener('pointerenter', () => {
    const src = mi.dataset.img; if (pics[side].getAttribute('src') === src) return;
    side = 1 - side; pics[side].src = src; menuPic.classList.toggle('b', side === 1);
  }));

  /* ---- reveals ---- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in', 'go'); io.unobserve(e.target); } }), { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
  $$('[data-r]').filter((el) => !el.closest('.hero')).forEach((el) => io.observe(el));
  $$('#ownH, #askH').forEach((el) => io.observe(el));
  // a clipped element never intersects, so its wrapper is watched instead
  const cio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { $$('[data-clip]', e.target).concat(e.target.matches('[data-clip]') ? [e.target] : []).forEach((c) => c.classList.add('in')); cio.unobserve(e.target); } }), { threshold: 0.12 });
  $$('[data-clip]').forEach((el) => cio.observe(el.parentElement));
  $$('[data-r]').forEach((el) => { const sib = $$(':scope > [data-r]', el.parentElement); const i = sib.indexOf(el); if (i > 0) el.style.transitionDelay = `${Math.min(i, 5) * 80}ms`; });

  /* ---- how it works: vertical scroll drives a sideways walk ---- */
  const chain = $('#how'), track = $('#track'), fill = $('#chainFill'), now = $('#chainNow');
  const panels = $$('.pn', track);
  const names = ['From the first visit', 'Before you plant', 'Year 1', 'Every year after', 'From around years 10–13', 'Harvest', 'Services'];
  let chainOn = false, travel = 0;
  function sizeChain() {
    chainOn = wide.matches && !calm;
    if (!chainOn) { chain.style.height = ''; track.style.transform = ''; return; }
    travel = track.scrollWidth - innerWidth;
    chain.style.height = `${innerHeight + travel}px`;
  }
  function onChain() {
    if (!chainOn) return;
    const p = clamp(-chain.getBoundingClientRect().top / travel);
    const x = p * travel;
    track.style.transform = `translate3d(${-x.toFixed(1)}px,0,0)`;
    fill.style.transform = `scaleX(${p.toFixed(4)})`;
    let cur = 0;
    panels.forEach((pn, i) => {
      const c = pn.offsetLeft + pn.offsetWidth / 2 - x;      // panel centre on screen
      if (pn.offsetLeft - x < innerWidth * 0.55) cur = i;
      const d = (c - innerWidth / 2) / innerWidth;            // -1 … 1 across the screen
      $$('.pn-pic img', pn).forEach((im, k) => { im.style.transform = `translate3d(${(d * (k ? -46 : 28)).toFixed(1)}px,0,0) scale(1.08)`; });
    });
    if (now.textContent !== names[cur]) now.textContent = names[cur];
  }

  /* ---- law: choose a State, read the short answer in place ---- */
  const short = {
    'Karnataka': "In short: we found no rule asking for permission to plant. Felling needs the Forest Department’s permission, moving the wood needs a pass, and the wood may be sold, with permission, to a State depot, a State undertaking or another buyer.",
    'Maharashtra': "In short: we found no rule on planting. Cutting sandalwood needs the Divisional Forest Officer’s permission, moving it needs a pass and a registered mark, and we found no rule that only the Government may buy. Who owns sandalwood on private land is an open point.",
    'Tamil Nadu': "In short: we found no rule asking for permission to plant. Felling needs the District Forest Officer’s permission and the Forest Department extracts the trees; the wood may be sold only to the Government or at a Government auction, and the owner receives 80% of the depot’s average sale price.",
    'Kerala': 'In short: owners are free to plant trees. Only the Forest Department may cut sandalwood, and it is sold through the Forest Department at Government rates. Changes made in 2025 and 2026 are reported, but we have not yet checked them in the Gazette.',
    'Andhra Pradesh': "In short: the one rule we found is on holding sandalwood: more than 10 kg needs the Divisional Forest Officer’s licence. On planting, felling, moving and selling we found nothing in the texts we read; take your own legal advice before you commit.",
    'Telangana': "In short: the rules we found are on holding sandalwood: more than 10 kg needs the Divisional Forest Officer’s licence, and dealers holding more than a tonne from private land need written permission. On the rest we found nothing in the texts we read; take your own legal advice before you commit.",
    'Gujarat': "In short: Gujarat lists sandalwood (chandan) as a reserved tree. Felling needs the Deputy Conservator of Forests' permission and moving the wood needs a transit pass. On planting, registering and selling we found nothing in the texts we read.",
  };
  const chips = $$('#chips button'), lawShort = $('#lawShort');
  function pick(btn, focus) {
    chips.forEach((b) => { b.setAttribute('aria-checked', b === btn); b.tabIndex = b === btn ? 0 : -1; });
    if (focus) btn.focus();
    lawShort.classList.add('out');
    setTimeout(() => { lawShort.textContent = short[btn.dataset.st]; lawShort.classList.remove('out'); }, calm ? 0 : 220);
    const sel = $('#sayState'); if (!sel.value) sel.value = btn.dataset.st; // carry the choice down to the request
  }
  chips.forEach((b, i) => {
    b.tabIndex = i ? -1 : 0;
    b.addEventListener('click', () => pick(b));
    b.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); pick(chips[(i + d + chips.length) % chips.length], true); } });
  });

  /* ---- plantations: drag the rail, a cursor that says so, films that play in view ---- */
  const rail = $('#rail'), drag = $('#drag');
  let down = false, sx = 0, sl = 0, vx = 0, px = 0, mx = 0, my = 0, dx = 0, dy = 0, over = false;
  rail.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = rail.scrollLeft; px = e.clientX; vx = 0; rail.classList.add('grabbing'); rail.setPointerCapture(e.pointerId); });
  rail.addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; if (!down) return; rail.scrollLeft = sl - (e.clientX - sx); vx = e.clientX - px; px = e.clientX; });
  const release = () => { if (!down) return; down = false; rail.classList.remove('grabbing'); if (!calm) (function glide() { vx *= 0.94; rail.scrollLeft -= vx; if (Math.abs(vx) > 0.4 && !down) requestAnimationFrame(glide); })(); };
  rail.addEventListener('pointerup', release); rail.addEventListener('pointercancel', release);
  if (fine) { rail.addEventListener('pointerenter', () => { over = true; drag.classList.add('on'); }); rail.addEventListener('pointerleave', () => { over = false; drag.classList.remove('on'); }); }
  const vio = new IntersectionObserver((es) => es.forEach((e) => { const v = e.target; if (e.isIntersecting && !calm) v.play().catch(() => {}); else v.pause(); }), { threshold: 0.5 });
  $$('video[data-autoplay]').forEach((v) => vio.observe(v));

  /* ---- who we work with: a picture follows the pointer ---- */
  const peek = $('#peek'), peekImg = $('img', peek); let pkx = 0, pky = 0, pmx = 0, pmy = 0, peekOn = false;
  if (fine) $$('#paths a').forEach((a) => {
    a.addEventListener('pointerenter', (e) => { peekImg.src = a.dataset.img; peekOn = true; pmx = e.clientX; pmy = e.clientY; if (!peek.classList.contains('on')) { pkx = pmx; pky = pmy; } peek.classList.add('on'); });
    a.addEventListener('pointermove', (e) => { pmx = e.clientX; pmy = e.clientY; });
    a.addEventListener('pointerleave', () => { peekOn = false; peek.classList.remove('on'); });
  });

  /* ---- buttons lean toward the pointer ---- */
  if (fine && !calm) $$('[data-magnet]').forEach((b) => {
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${((e.clientX - r.left) / r.width - 0.5) * 10}px, ${((e.clientY - r.top) / r.height - 0.5) * 8}px)`; });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });

  /* ---- client voices ---- */
  const vTrack = $('#vTrack'), vCount = $('#vCount'), nQ = vTrack.children.length; let vi = 0;
  const vGo = (d) => { vi = (vi + d + nQ) % nQ; vTrack.style.transform = `translateX(${-vi * 100}%)`; vCount.textContent = `${vi + 1} / ${nQ}`; };
  $('#vPrev').addEventListener('click', () => vGo(-1)); $('#vNext').addEventListener('click', () => vGo(1));

  /* ---- the request: the sentence on screen is the message that is sent ---- */
  const say = $('#say'), sayErr = $('#sayErr');
  say.addEventListener('submit', (e) => {
    e.preventDefault();
    const st = $('#sayState').value, ac = $('#sayAcres').value.trim();
    if (!st || !ac) { sayErr.hidden = false; sayErr.textContent = !st ? 'Choose your State.' : 'Tell us roughly how many acres.'; (!st ? $('#sayState') : $('#sayAcres')).focus(); return; }
    sayErr.hidden = true;
    // Until the lawyer approves the consent wording, each request opens WhatsApp with the pre-filled message.
    // {WhatsApp number} is not yet supplied: add it after wa.me/.
    const msg = `Hello, I would like a land assessment. My land is in ${st === 'another State' ? '___' : st} (State), about ${ac} acres.`;
    window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  });

  /* ---- newsletter ---- */
  const nl = $('#nl');
  nl.addEventListener('submit', (e) => {
    e.preventDefault();
    const ok = $('#nlEmail').checkValidity() && $('#nlOk').checked;
    $('#nlErr').hidden = ok; if (!ok) return;
    nl.classList.add('sent'); $('#nlDone').hidden = false; // posts nowhere yet: the sign-up service is not connected
  });

  /* ---- consent ---- */
  const ban = $('#ckBan');
  function showConsent(force) { let seen = null; try { seen = localStorage.getItem('rispl-count'); } catch (_) {} if (seen && !force) return; ban.hidden = false; ban.classList.remove('saved'); $('#ckSaved').hidden = true; requestAnimationFrame(() => requestAnimationFrame(() => ban.classList.add('on'))); }
  $$('[data-ck]', ban).forEach((b) => b.addEventListener('click', () => { try { localStorage.setItem('rispl-count', b.dataset.ck); } catch (_) {} ban.classList.add('saved'); $('#ckSaved').hidden = false; setTimeout(() => { ban.classList.remove('on'); setTimeout(() => { ban.hidden = true; }, 500); }, 2600); }));
  $('#cookieOpen').addEventListener('click', () => showConsent(true));

  /* ---- film control ---- */
  const vidBtn = $('#vidBtn');
  vidBtn.addEventListener('click', () => { const playing = !heroVid.paused; playing ? heroVid.pause() : heroVid.play(); vidBtn.textContent = playing ? 'Play film' : 'Pause film'; vidBtn.setAttribute('aria-pressed', playing); });
  if (calm) { vidBtn.textContent = 'Play film'; vidBtn.setAttribute('aria-pressed', 'true'); }

  /* ---- one frame loop for everything scroll- or pointer-linked ---- */
  let dirty = true;
  addEventListener('scroll', () => { dirty = true; }, { passive: true });
  addEventListener('resize', () => { sizeChain(); dirty = true; });
  wide.addEventListener('change', sizeChain);
  addEventListener('load', () => { sizeChain(); dirty = true; });
  sizeChain();
  (function frame() {
    if (dirty) { onHeader(); onChain(); dirty = false; }
    if (over) { dx = lerp(dx, mx, 0.18); dy = lerp(dy, my, 0.18); drag.style.transform = `translate3d(${(dx - 44).toFixed(1)}px,${(dy - 44).toFixed(1)}px,0)`; }
    if (peekOn) { pkx = lerp(pkx, pmx, 0.14); pky = lerp(pky, pmy, 0.14); peek.style.transform = `translate3d(${(pkx + 40).toFixed(1)}px,${(pky - 168).toFixed(1)}px,0)`; }
    requestAnimationFrame(frame);
  })();

  /* the cross-section in the footer turns a little as you reach it */
  const disc = document.getElementById('ftDisc');
  if (disc && !calm) addEventListener('scroll', () => { const r = disc.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) disc.style.setProperty('--turn', ((innerHeight - r.top) * 0.06).toFixed(1)); }, { passive: true });
})();
