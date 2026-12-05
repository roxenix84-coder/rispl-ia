(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };

  /* ---- hero: the word "here" is tied to a pin on the land ---- */
  const field = $('#field'), pins = $('#pins'), hereW = $('#hereW'), path = $('#leadPath'), hint = $('#fieldHint');
  let first = null, planted = 0;
  path.setAttribute('pathLength', '1');
  function layLine() {
    const f = field.getBoundingClientRect(), w = hereW.getBoundingClientRect();
    const x = Math.min(f.width - 30, Math.max(30, w.left + w.width / 2 - f.left)), y = Math.round(f.height * 0.6);
    path.setAttribute('d', `M${x} 0V${y}`);
    if (!first) { first = document.createElement('i'); first.className = 'pin first'; pins.append(first); }
    first.style.left = x + 'px'; first.style.top = y + 'px';
  }
  addEventListener('resize', layLine);
  if (document.fonts) document.fonts.ready.then(layLine);
  function row(x, y) {
    const f = field.getBoundingClientRect();
    y = Math.max(f.height * 0.5, Math.min(f.height - 20, y));
    const depth = (y / f.height - 0.5) / 0.5, gap = 34 + depth * 70, s = 0.55 + depth * 0.6;
    for (let i = -2; i <= 2; i++) {
      const px = x + i * gap;
      if (px < 12 || px > f.width - 12 || planted >= 90) continue;
      const p = document.createElement('i'); p.className = 'pin'; p.style.cssText = `left:${px}px;top:${y}px;--s:${s.toFixed(2)};animation-delay:${Math.abs(i) * 70}ms`;
      pins.append(p); planted++;
    }
    hint.textContent = planted >= 90 ? 'That is a full field. On real land, it starts with a visit.' : `${planted} planted. On real land, it starts with a visit.`;
  }
  function firstRow() { if (planted) return; const f = field.getBoundingClientRect(); row(f.width * 0.5, f.height * 0.82); hint.textContent = 'Tap the land to plant a row'; }
  field.addEventListener('click', (e) => { if (e.target === hint) return; const f = field.getBoundingClientRect(); row(e.clientX - f.left, e.clientY - f.top); });
  hint.addEventListener('click', () => { const f = field.getBoundingClientRect(); row(f.width * (0.25 + Math.random() * 0.5), f.height * (0.55 + Math.random() * 0.4)); });

  /* ---- header: leaves on the way down, returns on the way up ---- */
  const prog = $('#prog'), hd = $('#hd'), bar = $('#bar'), ftBig = $('.ft-big');
  let lastY = 0, tick = false;
  function onScroll() {
    tick = false;
    const y = scrollY;
    hd.classList.toggle('line', y > 8);
    hd.classList.toggle('away', y > lastY && y > innerHeight * 0.6 && !document.documentElement.classList.contains('menu-open'));
    lastY = y;
    prog.style.setProperty('--sp', (y / Math.max(1, document.documentElement.scrollHeight - innerHeight)).toFixed(4));
    const st = $('#start').getBoundingClientRect();
    bar.classList.toggle('on', y > innerHeight * 0.7 && !(st.top < innerHeight && st.bottom > 0));
    if (!calm) { const r = ftBig.getBoundingClientRect(); ftBig.style.setProperty('--p', Math.max(0, Math.min(1, (innerHeight - r.top) / (r.height + 80))).toFixed(3)); }
  }
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---- menu ---- */
  const menu = $('#menu'), menuBtn = $('#menuBtn'), menuT = $('.hd-menu-t');
  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', open); menuT.textContent = open ? 'Close' : 'Menu';
    document.documentElement.classList.toggle('menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) { menu.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('on'))); }
    else { menu.classList.remove('on'); setTimeout(() => { if (!menu.classList.contains('on')) menu.hidden = true; }, calm ? 0 : 600); }
  }
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') { setMenu(false); menuBtn.focus(); } });

  /* ---- steps: one panel open at a time on wide screens ---- */
  const pns = $$('.pn');
  const openPn = (p) => pns.forEach((x) => x.classList.toggle('on', x === p));
  pns.forEach((p) => { ['mouseenter', 'focus', 'click'].forEach((ev) => p.addEventListener(ev, () => { if (innerWidth >= 900) openPn(p); })); });

  /* ---- films: play only on screen; one button stops them ---- */
  const vids = $$('video[data-auto]'), vidBtn = $('#vidBtn');
  let paused = calm;
  const setBtn = () => { vidBtn.textContent = paused ? 'Play the film' : 'Pause the film'; vidBtn.setAttribute('aria-pressed', paused); };
  setBtn();
  const vio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !paused) e.target.play().catch(() => {}); else e.target.pause(); }), { threshold: 0.25 });
  vids.forEach((v) => vio.observe(v));
  vidBtn.addEventListener('click', () => { paused = !paused; setBtn(); vids.forEach((v) => { if (paused) v.pause(); else { const r = v.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) v.play().catch(() => {}); } }); });

  /* ---- reveals ---- */
  const rs = $$('[data-r]');
  if ('IntersectionObserver' in window && !calm) {
    const rio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    rs.forEach((r) => rio.observe(r));
  } else rs.forEach((r) => r.classList.add('in'));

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
  const chips = $$('#chips button'), lawO = $('.law-o'), lawSt = $('#lawSt'), lawTx = $('#lawTx');
  function pick(b, focus) {
    chips.forEach((c) => { const on = c === b; c.setAttribute('aria-checked', on); c.tabIndex = on ? 0 : -1; });
    if (focus) b.focus();
    const s = b.textContent, put = () => { lawSt.textContent = s + ', in short'; lawTx.textContent = SHORT[s]; lawO.classList.remove('sw'); };
    if (calm) put(); else { lawO.classList.add('sw'); setTimeout(put, 200); }
  }
  chips.forEach((b, i) => {
    b.addEventListener('click', () => pick(b));
    b.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); pick(chips[(i + d + chips.length) % chips.length], true); } });
  });

  /* ---- plantations rail ---- */
  const rail = $('#rail');
  const step = (d) => rail.scrollBy({ left: d * rail.clientWidth * 0.7, behavior: calm ? 'auto' : 'smooth' });
  $('#railP').addEventListener('click', () => step(-1)); $('#railN').addEventListener('click', () => step(1));

  /* ---- request form ---- */
  const form = $('#form'), err = $('#formErr');
  $$('a[href="#start"]').forEach((a) => a.addEventListener('click', () => { const k = a.dataset.kind === 'consult' ? 'consult' : 'assessment'; const r = form.querySelector(`input[value="${k}"]`); if (r) r.checked = true; }));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = $$('input[required], select[required]', form).filter((el) => { const no = !el.checkValidity(); el.classList.toggle('bad', no); el.setAttribute('aria-invalid', no); return no; });
    if (bad.length) { err.hidden = false; err.textContent = bad.length === 1 ? 'One answer is missing or does not look right.' : `${bad.length} answers are missing or do not look right.`; bad[0].focus(); return; }
    const d = new FormData(form), name = String(d.get('name')).replace(/[<>&]/g, '');
    /* Not connected yet: send `d` to RISPL's inbox or CRM here before launch. */
    const done = document.createElement('div'); done.className = 'done'; done.setAttribute('role', 'status'); done.tabIndex = -1;
    done.innerHTML = `<h3>Thank you, ${name}.</h3><p>We have your request for ${d.get('kind') === 'consult' ? 'a private consultation' : 'a land assessment'} in ${d.get('state')}. We will call you to fix a day.</p>`;
    form.replaceWith(done); done.focus();
  });

  /* ---- newsletter ---- */
  const nl = $('#nl'), nlM = $('#nlM');
  nl.addEventListener('submit', (e) => {
    e.preventDefault();
    const em = $('#nlE'), ok = $('#nlOk');
    if (!em.checkValidity()) { nlM.textContent = 'Please enter a full email address.'; em.focus(); return; }
    if (!ok.checked) { nlM.textContent = 'Please tick the box to agree.'; ok.focus(); return; }
    /* Not connected yet: add the address to the mailing list here before launch. */
    nlM.textContent = 'Thank you. You are on the list.'; nl.reset();
  });

  /* ---- pointer details: a label that follows over the field, a picture that follows over the list ---- */
  const pc = $('.plant-c');
  field.addEventListener('pointermove', (e) => { const f = field.getBoundingClientRect(); field.classList.toggle('hov', e.target !== hint); pc.style.setProperty('--x', (e.clientX - f.left + 16) + 'px'); pc.style.setProperty('--y', (e.clientY - f.top + 16) + 'px'); });
  field.addEventListener('pointerleave', () => field.classList.remove('hov'));
  const whoPic = $('#whoPic'), whoImgs = $$('img', whoPic);
  $$('.who-l a').forEach((a, i) => {
    a.addEventListener('pointerenter', () => { whoPic.classList.add('on'); whoImgs.forEach((im, k) => im.classList.toggle('on', k === i)); });
    a.addEventListener('pointermove', (e) => { whoPic.style.setProperty('--x', Math.min(innerWidth - 320, e.clientX + 28) + 'px'); whoPic.style.setProperty('--y', (e.clientY - 190) + 'px'); });
    a.addEventListener('pointerleave', () => whoPic.classList.remove('on'));
  });
  $('#yr').textContent = new Date().getFullYear();
  const lawLk = $('#lawLk');

  /* ---- cookies ---- */
  const ckBan = $('#ckBan');
  /* waits until the visitor has read the first screen */
  if (!store.get('rispl-ck')) { const show = () => { if (scrollY > innerHeight * 0.5) { ckBan.hidden = false; removeEventListener('scroll', show); } }; addEventListener('scroll', show, { passive: true }); }
  ckBan.addEventListener('click', (e) => { const b = e.target.closest('[data-ck]'); if (b) { store.set('rispl-ck', b.dataset.ck); ckBan.hidden = true; } });
  $('#ckOpen').addEventListener('click', () => { ckBan.hidden = false; ckBan.querySelector('button').focus(); });
  /* ---- preloader: plays on every load, never longer than 1.2 s. Runs last, once everything above exists. ---- */
  const pre = $('#pre');
  const ready = () => { document.body.classList.add('ready'); layLine(); setTimeout(firstRow, calm ? 0 : 1700); };
  if (calm) { pre.classList.add('done'); ready(); }
  else {
    const go = () => { if (pre.classList.contains('go')) return; pre.classList.add('go'); ready(); setTimeout(() => pre.classList.add('done'), 750); };
    const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
    Promise.all([fonts, new Promise((r) => setTimeout(r, 750))]).then(go);
    setTimeout(go, 1200);
  }
})();
