(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const seg = (p, a, b) => clamp((p - a) / (b - a)), ease = (t) => 1 - Math.pow(1 - t, 3);
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  const root = document.documentElement, body = document.body;
  let filmsOff = calm;

  /* ---- measuring type ---- */
  const ruler = document.createElement('span');
  ruler.style.cssText = 'position:absolute;left:-9999px;top:0;white-space:nowrap;visibility:hidden;font:400 100px "Anton",Impact,sans-serif;text-transform:uppercase;letter-spacing:0';
  body.append(ruler);
  const widthAt100 = (t) => { ruler.textContent = t; return ruler.getBoundingClientRect().width; };

  /* ---- the grove: where the photograph's trunks fall on this screen ---- */
  const IW = 3840, IH = 2160, TRUNK_B = 0.562;
  const hero = $('#hero'), pin = $('#heroPin'), grove = $('#grove'), lines = $('#lines'), heroB = $('#heroB'), heroEnd = $('#heroEnd'), tagsEl = $('#tags'), tags = $$('#tags li');
  const SETS = { wide: ['We plant', 'sandalwood', 'on your land'], tall: ['We', 'plant', 'sandalwood', 'on your', 'land'] };
  let lineEls = [], gutter = 16;
  function buildLines(set) {
    if (lines.dataset.set === set) return; lines.dataset.set = set;
    lines.innerHTML = SETS[set].map((t) => `<span class="ln" aria-hidden="true">${t}</span>`).join('');
    lineEls = $$('.ln', lines);
  }
  function cover(vw, vh) {                       // how the photograph sits on a box of this size
    const s = Math.max(vw / IW, vh / IH), dw = IW * s, dh = IH * s;
    let op = 0.5;                                // wide screens: centred. Tall ones: put the centre trunk at 40% across
    if (vw / vh < 1.2 && dw - vw > 2) op = clamp((0.4 * vw - TRUNK_B * dw) / (vw - dw));
    return { dw, dh, ox: (vw - dw) * op, oy: (vh - dh) * 0.5, op };
  }
  function layGrove() {
    const vw = pin.clientWidth, vh = pin.clientHeight; gutter = parseFloat(getComputedStyle($('.wrap')).paddingLeft) || 16;
    const cv = cover(vw, vh);
    pin.style.setProperty('--op', (cv.op * 100).toFixed(2) + '%');
    tags.forEach((li) => { const x = cv.ox + +li.dataset.x * cv.dw, y = cv.oy + +li.dataset.y * cv.dh, ok = x > 34 && x < vw - 34; li.hidden = !ok; li.style.left = x.toFixed(0) + 'px'; li.style.top = clamp(y, 150, vh - 260).toFixed(0) + 'px'; li.classList.toggle('flip', x > vw * 0.6); });
    const tall = vw < 900 || vw / vh < 1.05; buildLines(tall ? 'tall' : 'wide');
    const top = vw <= 760 ? 74 : 88, W = vw - gutter * 2, reserve = heroB.offsetHeight + (vw <= 760 ? 104 : 84), avail = vh - top - reserve;
    let sizes = lineEls.map((el) => Math.min(W / widthAt100(el.textContent) * 100, vh * 0.42));
    const total = sizes.reduce((a, b) => a + b * 0.84, 0), k = Math.min(1, avail / total);
    lineEls.forEach((el, i) => el.style.setProperty('--fs', (sizes[i] * k).toFixed(1) + 'px'));
    pin.style.setProperty('--tt', top + 'px'); pin.style.setProperty('--tl', gutter + 'px');
  }
  function heroFrame() {
    if (calm) return;
    const r = hero.getBoundingClientRect(), span = r.height - innerHeight; if (span <= 0 || r.bottom < 0) return;
    const p = clamp(-r.top / span), s = pin.style;
    s.setProperty('--z', (1 + 0.2 * ease(p)).toFixed(4));
    s.setProperty('--gs', (1 - seg(p, 0.12, 0.5)).toFixed(3));
    const out = seg(p, 0.06, 0.5), far = innerWidth * 1.25;
    if (p > 0.002) lines.classList.add('live'); else lines.classList.remove('live');
    lineEls.forEach((el, i) => el.style.setProperty('--sx', ((i % 2 ? 1 : -1) * out * out * far).toFixed(1)));
    s.setProperty('--bo', (1 - seg(p, 0.03, 0.16)).toFixed(3));
    const gone = p > 0.16; heroB.style.visibility = tagsEl.style.visibility = gone ? 'hidden' : '';
    s.setProperty('--eo', ease(seg(p, 0.52, 0.74)).toFixed(3));
  }
  if (fine && !calm) pin.addEventListener('pointermove', (e) => { const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5; lines.style.setProperty('--mx', (x * -46).toFixed(1)); lines.style.setProperty('--my', (y * -14).toFixed(1)); }, { passive: true });

  tags.forEach((li) => { const b = $('button', li); b.addEventListener('click', () => { const o = b.getAttribute('aria-expanded') !== 'true'; tags.forEach((x) => $('button', x).setAttribute('aria-expanded', 'false')); b.setAttribute('aria-expanded', o); }); });

  /* ---- big fitted words, ribbons, the number in the footer grove ---- */
  const ftSay = $('#ftSay'), fitw = $$('[data-fitw]'), ribs = $$('[data-rib]'), galRib = $('#galRib'), ftGrove = $('#ftGrove'), ftNum = $('#ftNum');
  function layWords() {
    fitw.forEach((el) => { const W = el.parentNode.clientWidth - gutter * 2; el.style.setProperty('--fs', Math.min(W / widthAt100(el.textContent.trim()) * 100, innerHeight * 0.62).toFixed(1) + 'px'); });
    const fw = ftGrove.clientWidth, fh = ftGrove.clientHeight, cv = cover(fw, fh);
    ftGrove.style.setProperty('--op', (cv.op * 100).toFixed(2) + '%');
    ftSay.style.setProperty('--fs', Math.min((fw - gutter * 2) / widthAt100(ftSay.textContent.trim()) * 100, fh * 0.5).toFixed(1) + 'px');
  }
  function wordsFrame() {
    if (calm) return;
    ribs.forEach((el) => { const r = el.parentNode.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; el.style.setProperty('--rx', ((innerHeight - r.top) * 0.22 * +el.dataset.rib - (+el.dataset.rib > 0 ? el.offsetWidth * 0.5 : 0)).toFixed(1)); });
    const fr = ftGrove.getBoundingClientRect(); if (fr.top < innerHeight && fr.bottom > 0) { const p = clamp((innerHeight - fr.top) / (innerHeight + fr.height)); ftSay.style.setProperty('--nx', lerp(ftGrove.clientWidth * 0.35, -ftGrove.clientWidth * 0.12, p).toFixed(1)); }
  }
  

  /* ---- scenes: each picture is laid out in its own coordinates, so words can be placed inside it ---- */
  const scenes = $$('.scene').map((el) => ({ el, pin: $('.sc-pin', el), space: $('.sc-space', el), ar: +el.dataset.ar, fx: +el.dataset.fx, fy: +el.dataset.fy, fxt: +el.dataset.fxt }));
  function layScenes() {
    scenes.forEach((s) => {
      const vw = s.pin.clientWidth, vh = s.pin.clientHeight, dh = Math.max(vh, vw / s.ar), dw = dh * s.ar, fx = vw / vh < 1.1 ? s.fxt : s.fx;
      s.el.classList.toggle('tall', vw / vh < 1.1); const st = s.space.style; st.left = ((vw - dw) * fx).toFixed(1) + 'px'; st.top = ((vh - dh) * s.fy).toFixed(1) + 'px'; st.width = dw.toFixed(1) + 'px'; st.height = dh.toFixed(1) + 'px';
      st.setProperty('--u', (dh / 100).toFixed(3) + 'px'); st.setProperty('--vc', ((vw / 2 - (vw - dw) * fx) / dw * 100).toFixed(2) + '%'); st.setProperty('--zx', ((fx * vw - (vw - dw) * fx) / dw * 100).toFixed(1) + '%');
    });
  }
  function scenesFrame() {
    scenes.forEach((s) => {
      const r = s.el.getBoundingClientRect(); if (r.bottom < -100 || r.top > innerHeight + 100) return;
      const span = r.height - innerHeight, p = calm || span <= 0 ? 0.6 : clamp(-r.top / span), st = s.el.style;
      st.setProperty('--p', p.toFixed(4)); st.setProperty('--c', (calm ? 1 : seg(p, 0.04, 0.34)).toFixed(3)); st.setProperty('--kp', (calm ? 1 : ease(seg(p, 0.2, 0.36))).toFixed(3));
    });
  }
  /* ---- figures count up once ---- */
  const counts = $$('[data-count]');
  if (!calm && 'IntersectionObserver' in window) {
    const cio = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; cio.unobserve(e.target); const el = e.target, to = +el.dataset.count, t0 = performance.now(); if (!to) return; (function tick(now) { const t = clamp((now - t0) / 1400), v = Math.round(to * ease(t)); el.textContent = v.toLocaleString('en-IN'); if (t < 1) requestAnimationFrame(tick); })(t0); }), { threshold: 0.6 });
    counts.forEach((el) => cio.observe(el));
  }

  /* ---- steps: colour arrives when a step reaches the middle of the screen ---- */
  const steps = $$('#st li');
  function stepsFrame() {
    steps.forEach((s) => { const r = s.getBoundingClientRect(), on = r.top < innerHeight * 0.68 && r.bottom > innerHeight * 0.32; if (s.classList.contains('on') !== on) s.classList.toggle('on', on || calm); const v = $('video', s); if (v) { if (on && !filmsOff) { if (v.paused) v.play().catch(() => {}); } else if (!v.paused) v.pause(); } });
  }

  /* ---- plantations: walked sideways ---- */
  const gal = $('#grown'), track = $('#track'), figs = $$('figure', track);
  function galFrame() {
    const r = gal.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) { figs.forEach((f) => { const v = $('video', f); if (v && !v.paused) v.pause(); }); return; }
    const pinned = innerWidth >= 900 && !calm, span = r.height - innerHeight;
    if (pinned && span > 0) { const p = clamp(-r.top / span), max = track.scrollWidth - innerWidth; track.style.setProperty('--tx', (-p * max).toFixed(1)); galRib.style.setProperty('--rx', (innerWidth * 0.3 - p * (galRib.offsetWidth - innerWidth) * 0.6).toFixed(1)); }
    figs.forEach((f) => { const b = f.getBoundingClientRect(), mid = b.left + b.width / 2, on = mid > innerWidth * 0.12 && mid < innerWidth * 0.88 && b.top < innerHeight && b.bottom > 0; f.classList.toggle('on', on || calm); const v = $('video', f); if (v) { if (on && !filmsOff) { if (v.paused) v.play().catch(() => {}); } else if (!v.paused) v.pause(); } });
  }
  track.addEventListener('scroll', () => requestAnimationFrame(galFrame), { passive: true });

  /* ---- header, phone bar ---- */
  const top = $('#top'), bar = $('#bar'), start = $('#start');
  let lastY = scrollY, ticking = false;
  function frame() {
    ticking = false;
    const y = scrollY, past = hero.getBoundingClientRect().bottom < 80;
    root.classList.toggle('past', past); root.classList.toggle('scrolled', y > 30);
    top.classList.toggle('away', past && y > lastY && !root.classList.contains('menu-open'));
    lastY = y;
    const sr = start.getBoundingClientRect(); bar.classList.toggle('off', sr.top < innerHeight && sr.bottom > 0);
    heroFrame(); wordsFrame(); stepsFrame(); galFrame(); scenesFrame();
  }
  const ask = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', ask, { passive: true });
  let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layGrove(); layWords(); layScenes(); ask(); }, 120); });

  /* ---- reveals ---- */
  const rs = $$('[data-r]');
  if ('IntersectionObserver' in window && !calm) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    rs.forEach((el) => io.observe(el));
  } else rs.forEach((el) => el.classList.add('in'));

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
    if (calm) put(); else { lawO.classList.add('sw'); setTimeout(put, 220); }
  }
  stBtns.forEach((b, i) => {
    b.addEventListener('click', () => pick(b));
    b.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); pick(stBtns[(i + d + stBtns.length) % stBtns.length], true); } });
  });

  /* ---- the request: handed to WhatsApp or email, so it reaches a person today ---- */
  const form = $('#form'), err = $('#formErr');
  let via = 'wa';
  $$('button[type="submit"]', form).forEach((b) => b.addEventListener('click', () => { via = b.dataset.via; }));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = $$('[required]', form).filter((el) => { const no = !el.checkValidity(); el.classList.toggle('bad', no); el.setAttribute('aria-invalid', no); return no; });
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
  if (!store.get('rispl-ck')) { const show = () => { if (scrollY > innerHeight * 3.2) { ckBan.hidden = false; removeEventListener('scroll', show); } }; addEventListener('scroll', show, { passive: true }); }
  ckBan.addEventListener('click', (e) => { const b = e.target.closest('[data-ck]'); if (b) { store.set('rispl-ck', b.dataset.ck); ckBan.hidden = true; } });
  $('#ckOpen').addEventListener('click', () => { ckBan.hidden = false; ckBan.querySelector('button').focus(); });
  $('#yr').textContent = new Date().getFullYear();

  /* ---- the opening. Last, so everything above exists. Five trunks rise while the type and the grove arrive;
         then the sentence walks out from behind the nearest tree. ---- */
  const pre = $('#pre'), preN = $('#preN');
  let started = false;
  function go() {
    if (started) return; started = true;
    layGrove(); layWords(); layScenes();
    pre.classList.add('go'); setTimeout(() => pre.classList.add('done'), 700);
    requestAnimationFrame(() => requestAnimationFrame(() => { lines.classList.add('in'); body.classList.add('ready'); }));
    frame();
  }
  const fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('400 100px "Anton"'), document.fonts.ready]) : Promise.resolve();
  const img = (src) => new Promise((ok) => { const im = new Image(); im.onload = im.onerror = ok; im.src = src; });
  if (calm) { pre.classList.add('done'); fonts.then(go, go); setTimeout(go, 1500); }
  else {
    const loaded = (el) => new Promise((ok) => { if (el.complete && el.naturalWidth) ok(); else { el.addEventListener('load', ok, { once: true }); el.addEventListener('error', ok, { once: true }); } });
    const need = [fonts, loaded($('.grove .g-back')), loaded($('.grove .g-front')), new Promise((ok) => setTimeout(ok, 1100))];
    let got = 0, shown = 0;
    need.forEach((p) => p.then(() => { got++; }, () => { got++; }));
    (function tick() { if (started) return; shown = lerp(shown, got / need.length, 0.1); pre.style.setProperty('--p', shown.toFixed(3)); preN.textContent = Math.round(shown * 100); if (shown > 0.985) go(); else requestAnimationFrame(tick); })();
    setTimeout(go, 3500);
  }
})();
