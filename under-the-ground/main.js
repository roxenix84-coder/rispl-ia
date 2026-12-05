(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  $('#yr').textContent = new Date().getFullYear();

  function splitWords(el) {
    const t = el.textContent.trim(); el.setAttribute('aria-label', t);
    el.innerHTML = t.split(/\s+/).map((w, i) => `<span class="w" aria-hidden="true"><span style="transition-delay:${i * 36}ms">${w}</span></span>`).join(' ');
  }
  if (!calm) ['#heroH', '#ownH', '#askH'].forEach((s) => splitWords($(s)));

  /* ---- preloader: a root grows down from the mark while the first pictures arrive ---- */
  const pre = $('#pre'), preRoot = $('#preRoot'), heroVids = $$('#trip video');
  let started = false;
  function start() {
    if (started) return; started = true;
    if (pre.isConnected) { pre.classList.add('done'); setTimeout(() => pre.remove(), 1300); }
    $('.hero').classList.add('ready'); $('#heroH').classList.add('go');
    $$('.hero [data-r]').forEach((el, i) => setTimeout(() => el.classList.add('in'), 700 + i * 140));
    if (!calm) heroVids.forEach((v) => { if (v.offsetParent !== null) v.play().catch(() => {}); });
  }
  if (calm) start(); else {
    const need = [document.fonts ? document.fonts.ready : null,
      ...['media/V150-0040.webp', 'media/V025-0120.webp', 'media/V169-0000.webp'].map((src) => new Promise((ok) => { const im = new Image(); im.onload = im.onerror = ok; im.src = src; })),
      new Promise((ok) => setTimeout(ok, 1500))].filter(Boolean);
    let got = 0, shown = 0;
    need.forEach((p) => p.then(() => { got++; }));
    (function tick() { shown = lerp(shown, got / need.length, 0.09); preRoot.style.strokeDashoffset = (1 - shown).toFixed(3); if (shown < 0.985) requestAnimationFrame(tick); else start(); })();
    setTimeout(start, 6000);
  }

  /* ---- film control ---- */
  const vidBtn = $('#vidBtn'); let paused = calm;
  if (calm) { vidBtn.textContent = 'Play films'; vidBtn.setAttribute('aria-pressed', 'true'); }
  vidBtn.addEventListener('click', () => { paused = !paused; heroVids.forEach((v) => (paused || v.offsetParent === null ? v.pause() : v.play().catch(() => {}))); vidBtn.textContent = paused ? 'Play films' : 'Pause films'; vidBtn.setAttribute('aria-pressed', paused); });

  /* ---- menu: seven doors ---- */
  const hd = $('#hd'), menu = $('#menu'), menuBtn = $('#menuBtn'), menuLbl = $('#menuLbl'); let menuOpen = false;
  function setMenu(v) {
    menuOpen = v; menuBtn.setAttribute('aria-expanded', v); menuLbl.textContent = v ? 'Close menu' : 'Menu';
    if (v) { menu.hidden = false; document.body.style.overflow = 'hidden'; hd.classList.remove('away'); requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('open'))); }
    else { menu.classList.remove('open'); document.body.style.overflow = ''; setTimeout(() => { if (!menuOpen) menu.hidden = true; }, 950); }
  }
  menuBtn.addEventListener('click', () => setMenu(!menuOpen));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) { setMenu(false); menuBtn.focus(); } });

  /* ---- reveals ---- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in', 'go'); io.unobserve(e.target); } }), { threshold: 0.2, rootMargin: '0px 0px -6% 0px' });
  $$('[data-r]').filter((el) => !el.closest('.hero')).forEach((el) => io.observe(el));
  $$('#ownH, #askH').forEach((el) => io.observe(el));
  const cio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { $$('[data-clip]', e.target).forEach((c) => c.classList.add('in')); cio.unobserve(e.target); } }), { threshold: 0.15 });
  $$('[data-clip]').forEach((el) => cio.observe(el.parentElement));
  $$('[data-r]').forEach((el) => { const i = $$(':scope > [data-r]', el.parentElement).indexOf(el); if (i > 0) el.style.transitionDelay = `${Math.min(i, 4) * 90}ms`; });

  /* ---- the stages: drag sideways; a film plays while you are on it ---- */
  function draggable(el) {
    let down = false, sx = 0, sl = 0, vx = 0, px = 0;
    el.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; sx = px = e.clientX; sl = el.scrollLeft; vx = 0; el.classList.add('grabbing'); el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', (e) => { if (!down) return; el.scrollLeft = sl - (e.clientX - sx); vx = e.clientX - px; px = e.clientX; });
    const up = () => { if (!down) return; down = false; if (calm) { el.classList.remove('grabbing'); return; } (function glide() { vx *= 0.93; el.scrollLeft -= vx; if (Math.abs(vx) > 0.5 && !down) requestAnimationFrame(glide); else el.classList.remove('grabbing'); })(); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }
  draggable($('#strip'));
  const stVids = $$('#strip video');
  if (fine) stVids.forEach((v) => { const card = v.closest('.st'); card.addEventListener('pointerenter', () => { if (!calm) v.play().catch(() => {}); }); card.addEventListener('pointerleave', () => v.pause()); });
  else { const vio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !calm) e.target.play().catch(() => {}); else e.target.pause(); }), { threshold: 0.75 }); stVids.forEach((v) => vio.observe(v)); }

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
  const stSel = $('#st'), lawR = $('.law-r'), lawSt = $('#lawSt'), lawShort = $('#lawShort');
  function showState() { lawR.classList.add('out'); setTimeout(() => { lawSt.textContent = stSel.value; lawShort.textContent = short[stSel.value]; lawR.classList.remove('out'); }, calm ? 0 : 240); }
  stSel.addEventListener('change', showState);
  $('#pick').addEventListener('submit', (e) => { e.preventDefault(); showState(); });

  /* ---- plantations: the reel drifts, stops under the pointer, and can be pulled ---- */
  const reel = $('#reel'), reelT = $('#reelT'); let rx = 0, half = 0, rHold = false, rDown = false, rsx = 0, rbx = 0;
  if (!calm) {
    reelT.append(...[...reelT.children].map((c) => { const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); return k; }));
    const measure = () => { half = reelT.scrollWidth / 2; };
    measure(); addEventListener('load', measure); addEventListener('resize', measure);
    reel.addEventListener('pointerenter', () => { rHold = true; }); reel.addEventListener('pointerleave', () => { rHold = false; });
    reel.addEventListener('pointerdown', (e) => { rDown = true; rsx = e.clientX; rbx = rx; reel.classList.add('grabbing'); reel.setPointerCapture(e.pointerId); });
    reel.addEventListener('pointermove', (e) => { if (rDown) rx = rbx + (e.clientX - rsx); });
    const rUp = () => { rDown = false; reel.classList.remove('grabbing'); };
    reel.addEventListener('pointerup', rUp); reel.addEventListener('pointercancel', rUp);
  }

  /* ---- newsletter, consent ---- */
  const nl = $('#nl');
  nl.addEventListener('submit', (e) => { e.preventDefault(); const ok = $('#nlEmail').checkValidity() && $('#nlOk').checked; $('#nlErr').hidden = ok; if (!ok) return; nl.classList.add('sent'); $('#nlDone').hidden = false; });
  const ban = $('#ckBan'); let asked = false;
  function showConsent(force) { let seen = null; try { seen = localStorage.getItem('rispl-count'); } catch (_) {} if (seen && !force) return; ban.hidden = false; ban.classList.remove('saved'); $('#ckSaved').hidden = true; requestAnimationFrame(() => requestAnimationFrame(() => ban.classList.add('on'))); }
  $$('[data-ck]', ban).forEach((b) => b.addEventListener('click', () => { try { localStorage.setItem('rispl-count', b.dataset.ck); } catch (_) {} ban.classList.add('saved'); $('#ckSaved').hidden = false; setTimeout(() => { ban.classList.remove('on'); setTimeout(() => { ban.hidden = true; }, 500); }, 2600); }));
  $('#cookieOpen').addEventListener('click', () => showConsent(true));

  /* ============ THE ROOT ============
     One line system in page coordinates. It only ever grows as far as the reader has reached,
     and beside the science it meets a second root, the host's, at three small joints. */
  const cv = $('#roots'), ctx = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1, branches = [], joints = [], grown = 0, colRoot = '', colHost = '', colPaper = '';
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function grow(r, p, ang, len, t0, depth, host) {
    const pts = [p], ts = [t0]; let [x, y] = p, a = ang;
    const step = 9, n = Math.floor(len / step);
    for (let k = 1; k <= n; k++) {
      a += (r() - 0.5) * 0.42; a += (Math.PI / 2 - a) * 0.035;            // wander, with a slow pull downward
      x += Math.cos(a) * step; y += Math.sin(a) * step; pts.push([x, y]); ts.push(t0 + k * step * 1.15);
      if (depth < 2 && k > 3 && r() < 0.085) grow(r, [x, y], a + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.6), len * (0.35 + r() * 0.3), ts[k], depth + 1, host);
    }
    let minY = Infinity, maxY = -Infinity; for (const q of pts) { if (q[1] < minY) minY = q[1]; if (q[1] > maxY) maxY = q[1]; }
    branches.push({ pts, ts, minY, maxY, depth, host });
  }
  function buildRoots() {
    const cs = getComputedStyle(root); colRoot = cs.getPropertyValue('--color-root').trim(); colHost = cs.getPropertyValue('--color-host').trim(); colPaper = cs.getPropertyValue('--color-paper').trim();
    W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr;
    branches = []; joints = [];
    const r = rng(11), docH = root.scrollHeight, y0 = $('.hero').offsetHeight - 30, small = W < 640;
    // the tap root: it starts under the middle film and wanders from margin to margin all the way down
    const main = { pts: [], ts: [], minY: y0, maxY: docH, depth: -1, host: false };
    for (let y = y0; y < docH - 120; y += 18) { const x = W * (0.5 + 0.43 * Math.sin((y - y0) / 980)) + (r() - 0.5) * 10; main.pts.push([x, y]); main.ts.push(y); }
    branches.push(main);
    for (let i = 3; i < main.pts.length; i += small ? 9 : 4 + Math.floor(r() * 5)) {
      const p = main.pts[i], side = r() < 0.5 ? 0.25 : Math.PI - 0.25;
      grow(r, p, side + (r() - 0.5) * 0.9, (small ? 50 : 70) + r() * (small ? 110 : 250), p[1], 0, false);
    }
    // the meeting: the host's root comes in from the far edge and the two join in the gap beside the science
    const sci = $('[data-meet]');
    if (sci && !small) {
      const top = sci.offsetTop, sh = sci.offsetHeight, tx = $('.sci-t').getBoundingClientRect().left - 70, cy = top + sh * 0.5;
      const near = main.pts.reduce((b, q) => (Math.abs(q[1] - (cy - 220)) < Math.abs(b[1] - (cy - 220)) ? q : b), main.pts[0]);
      const arc = (from, to, bend, n, t0, host) => { const pts = [], ts = []; for (let k = 0; k <= n; k++) { const u = k / n, mx = (from[0] + to[0]) / 2 + bend, my = (from[1] + to[1]) / 2; const x = (1 - u) * (1 - u) * from[0] + 2 * u * (1 - u) * mx + u * u * to[0], y = (1 - u) * (1 - u) * from[1] + 2 * u * (1 - u) * my + u * u * to[1]; pts.push([x + (r() - 0.5) * 3, y + (r() - 0.5) * 3]); ts.push(t0 + u * 260); } let minY = Math.min(from[1], to[1]) - 40, maxY = Math.max(from[1], to[1]) + 40; branches.push({ pts, ts, minY, maxY, depth: 0, host }); };
      [[-70, 0], [0, 34], [-26, 96]].forEach(([dy, dx], i) => {
        const j = [tx + dx, cy + dy + i * 40];
        arc(near, j, (i - 1) * 60, 34, near[1], false);
        arc([W + 20, top + 60 + i * 150], j, -80 + i * 50, 40, top - 120 + i * 30, true);
        joints.push({ x: j[0], y: j[1], t: near[1] + 300 });
      });
    }
    if (calm) grown = docH + 9999;
  }
  function drawRoots(now) {
    const y = scrollY, lo = y - 60, hi = y + H + 60;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const b of branches) {
      if (b.maxY < lo || b.minY > hi || b.ts[0] > grown) continue;
      ctx.beginPath(); let on = false;
      for (let k = 0; k < b.pts.length; k++) { if (b.ts[k] > grown) break; const q = b.pts[k]; if (!on) { ctx.moveTo(q[0], q[1] - y); on = true; } else ctx.lineTo(q[0], q[1] - y); }
      ctx.strokeStyle = b.host ? colHost : colRoot;
      ctx.globalAlpha = b.host ? 0.5 : b.depth < 0 ? 0.55 : b.depth === 0 ? 0.3 : b.depth === 1 ? 0.2 : 0.13;
      ctx.lineWidth = b.depth < 0 ? 1.8 : b.depth === 0 ? 1.2 : 0.8;
      ctx.stroke();
    }
    for (const j of joints) {
      if (j.t > grown || j.y < lo || j.y > hi) continue;
      const age = clamp((grown - j.t) / 160), pulse = calm ? 0 : (Math.sin(now / 520 + j.x) + 1) / 2;
      ctx.globalAlpha = 0.9 * age; ctx.fillStyle = colPaper; ctx.strokeStyle = colRoot; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(j.x, j.y - y, 5.5 * age, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.globalAlpha = 0.35 * age * (1 - pulse); ctx.beginPath(); ctx.arc(j.x, j.y - y, 6 + pulse * 16, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  /* ---- one frame loop ---- */
  let lastY = 0, rz;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(buildRoots, 200); });
  addEventListener('load', buildRoots);
  if (document.fonts) document.fonts.ready.then(buildRoots);
  buildRoots();
  (function frame(now) {
    const y = scrollY;
    if (y !== lastY) {
      hd.classList.toggle('solid', y > innerHeight * 0.8);
      if (!menuOpen) { if (y > innerHeight && y > lastY + 4) hd.classList.add('away'); else if (y < lastY - 4) hd.classList.remove('away'); }
      if (!asked && y > innerHeight * 0.9) { asked = true; showConsent(); }
      lastY = y;
    }
    if (!calm) {
      grown = Math.max(grown, lerp(grown, y + H * 0.86, 0.055));       // it grows toward where you are, and never shrinks
      if (!rHold && !rDown) rx -= 0.4;
      if (half) { if (rx < -half) rx += half; if (rx > 0) rx -= half; }
      reelT.style.transform = `translate3d(${rx.toFixed(1)}px,0,0)`;
    }
    drawRoots(now || 0);
    requestAnimationFrame(frame);
  })();

  /* the roots in the footer grow when you reach them */
  const rootsEl = document.getElementById('ftRoots');
  if (rootsEl) new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { rootsEl.classList.add('in'); o.disconnect(); } }), { threshold: 0.1 }).observe(rootsEl);
})();
