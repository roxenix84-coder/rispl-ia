
(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = window.matchMedia('(min-width: 60.0625rem)');
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  
  const growth = $('[data-growth]');
  const disc = $('[data-disc]');
  const YEARS = 30;
  // Must match the radii written into the HTML (one ring per year, drawn as the scroll reaches it)
  const radius = (a) => (a <= 0 ? 0 : 40 + 430 * Math.pow(Math.min(a, YEARS) / YEARS, 0.7));
  // Rings and ticks live in the HTML, so the no-script view is the grown tree; the script only steps through them
  const ringEls = disc ? $$('[data-rings] circle', disc) : [];
  const tickEls = disc ? $$('[data-ticks] line', disc) : [];
  const draw = (age) => {
    if (!disc) return;
    const r = radius(age);
    ['[data-wood]', '[data-bark]', '[data-cutclip]'].forEach((s) => $(s, disc).setAttribute('r', r.toFixed(1)));
    $('[data-bark]', disc).style.opacity = age > 0 ? 1 : 0;
    ringEls.forEach((c, i) => c.classList.toggle('on', i + 1 < age));
    tickEls.forEach((l, i) => { l.style.stroke = i < age ? 'var(--heart)' : ''; });
    const core = age < 10.5 ? 0 : 0.56 * r * Math.pow(clamp((age - 10.5) / 19.5), 0.6);
    $('[data-core]', disc).setAttribute('r', core.toFixed(1));
    $('[data-real]', disc).style.opacity = (clamp((age - 16) / 8) * 0.9).toFixed(3);
    $('[data-core]', disc).style.opacity = (0.92 - clamp((age - 16) / 8) * 0.6).toFixed(3);
    const note = $('[data-note]', disc);
    note.style.opacity = core > 8 ? 1 : 0;
    const ln = $('line', note), d = core * 0.707;
    ln.setAttribute('x1', (500 + d).toFixed(1)); ln.setAttribute('y1', (500 - d).toFixed(1));
    const ageEl = $('[data-age]');
    if (ageEl) ageEl.textContent = Math.floor(age + 0.0001);
    const ruler = $('[data-ruler]');
    if (ruler) ruler.style.setProperty('--age', age.toFixed(3));
  };
  const stageEls = $$('.st');
  const cards = $$('[data-cards] > *');
  let current = -1;
  const showStage = (i) => {
    if (i === current) return;
    current = i;
    stageEls.forEach((el, k) => el.classList.toggle('on', k === i));
    cards.forEach((el, k) => {
      el.classList.toggle('on', k === i);
      if (el.tagName === 'VIDEO') { if (k === i && !reduce) el.play().catch(() => {}); else el.pause(); }
    });
  };

  
  const hd = $('[data-hd]');
  const darkZones = $$('.royal, .ft');
  const header = () => {
    if (!hd) return;
    const past = document.body.classList.contains('inner') || !!$('.hero--disc') || window.scrollY > window.innerHeight * 0.85;
    const overDark = past && darkZones.some((z) => { const r = z.getBoundingClientRect(); return !z.classList.contains('veiled') && r.top <= 40 && r.bottom > 72; });
    hd.classList.toggle('over-dark', overDark);
    hd.classList.toggle('solid', past && !overDark);
  };
  window.addEventListener('scroll', header, { passive: true }); header();

  
  const menuBtn = $('[data-menu]'), drawer = $('#menu');
  if (menuBtn && drawer) {
    menuBtn.setAttribute('role', 'button');
    menuBtn.setAttribute('aria-controls', 'menu');
    menuBtn.setAttribute('aria-expanded', 'false');
    const behind = $$('a.skip, main, footer, .bar, .hd .brand, .hd .nav, .hd .util');
    const setMenu = (open) => {
      drawer.hidden = !open;
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.textContent = open ? menuBtn.dataset.close : menuBtn.dataset.open;
      root.classList.toggle('menu-open', open);
      behind.forEach((el) => { el.inert = open; });
      if (open) $('a', drawer)?.focus();
    };
    menuBtn.addEventListener('click', (e) => { e.preventDefault(); setMenu(drawer.hidden); });
    menuBtn.addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); setMenu(drawer.hidden); } });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !drawer.hidden) { setMenu(false); menuBtn.focus(); } });
  }

  
  $$('[data-state-picker]').forEach((f) => f.addEventListener('submit', (e) => { e.preventDefault(); location.href = $('select', f).value; }));

  
  $$('form.form, form.nl').forEach((f) => {
    f.noValidate = true;
    const labelOf = (c) => {
      const l = (c.id && $(`label[for="${c.id}"]`)) || c.closest('fieldset')?.querySelector('legend') || c.closest('label');
      return (l ? l.textContent : c.name).replace(/\(required\)/i, '').replace(/\s+/g, ' ').trim();
    };
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      $$('.err, .errsum', f).forEach((x) => x.remove());
      $$('[aria-invalid]', f).forEach((x) => { x.removeAttribute('aria-invalid'); x.removeAttribute('aria-describedby'); });
      const bad = [], seen = new Set();
      $$('input, select, textarea', f).forEach((c) => {
        if (c.closest('.honey') || c.checkValidity()) return;
        const key = c.type === 'radio' ? c.name : c;
        if (seen.has(key)) return; seen.add(key);
        const msg = c.validity.valueMissing ? f.dataset.errMissing.replace('{field label}', labelOf(c)) : f.dataset.errFormat;
        const id = 'err-' + (c.id || c.name) ; const box = c.closest('.field') || c.parentElement;
        const s = document.createElement('span'); s.className = 'err'; s.id = id; s.textContent = msg;
        const anchor = box.querySelector('legend') || box.querySelector(`label[for="${c.id}"]`) || c.closest('label');
        if (anchor) anchor.after(s); else c.after(s);
        (c.type === 'radio' ? $$(`[name="${c.name}"]`, f) : [c]).forEach((x) => { x.setAttribute('aria-invalid', 'true'); x.setAttribute('aria-describedby', id); });
        bad.push([c, msg]);
      });
      if (!bad.length) { location.href = f.getAttribute('action'); return; }
      const sum = document.createElement('div'); sum.className = 'errsum'; sum.setAttribute('role', 'alert'); sum.tabIndex = -1;
      sum.innerHTML = '<ul></ul>';
      bad.forEach(([c, msg]) => { const a = document.createElement('a'); a.href = '#' + c.id; a.textContent = msg; a.addEventListener('click', (ev) => { ev.preventDefault(); c.focus(); }); const li = document.createElement('li'); li.append(a); sum.firstChild.append(li); });
      f.prepend(sum); sum.focus();
    });
  });

  
  const film = $('[data-hero-film]'), ctl = $('[data-filmctl]');
  if (film && ctl) {
    const sync = () => { const on = !film.paused; ctl.setAttribute('aria-pressed', String(!on)); ctl.setAttribute('aria-label', on ? 'Pause the film' : 'Play the film'); ctl.classList.toggle('paused', !on); };
    ctl.addEventListener('click', () => { if (film.paused) { film.dataset.held = ''; film.play().catch(() => {}); } else { film.dataset.held = '1'; film.pause(); } });
    film.addEventListener('play', sync); film.addEventListener('pause', sync); sync();
  }

  
  const track = $('[data-track]');
  if (track) {
    const legs = $$('[data-leg]'), stops = $$('.stop', track);
    const lio = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const i = legs.indexOf(e.target);
      track.style.setProperty('--at', e.target.dataset.at);
      stops.forEach((s, k) => s.classList.toggle('on', k === i));
    }), { rootMargin: '-45% 0px -50% 0px' });
    legs.forEach((el) => lio.observe(el));
  }

  if (reduce) { root.classList.add('still'); draw(YEARS); showStage(4); stageEls.forEach((el) => el.classList.add('on')); return; }
  root.classList.add('moving');
  draw(0); // rewind the grown tree to planting; the scroll (or the phone stages) grows it back

  
  $$('[data-rise]').forEach((el) => {
    const text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.innerHTML = text.split(/\s+/).map((w, i) => `<span class="w" aria-hidden="true"><span style="transition-delay:${180 + i * 45}ms">${w}</span></span>`).join(' ');
  });
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('loaded')));

  
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
  $$('[data-reveal], [data-wipe], [data-keyed], [data-rise-img], [data-unveil], [data-ft]').forEach((el) => io.observe(el));

  
  const vio = new IntersectionObserver((es) => es.forEach((e) => { const v = e.target; if (v.closest('[data-cards]')) return; if (e.isIntersecting) { if (v.dataset.held !== '1') v.play().catch(() => {}); } else v.pause(); }), { threshold: 0.05 });
  $$('video[data-film]').forEach((v) => vio.observe(v));

  
  let target = 0, shown = 0;
  const sio = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting && !wide.matches) { target = +e.target.dataset.at; showStage(stageEls.indexOf(e.target)); }
  }), { rootMargin: '-48% 0px -50% 0px' }); // a thin line just under the pinned ring band, where the reader's eye is
  stageEls.forEach((el) => sio.observe(el));
  const ease = () => { if (!wide.matches && Math.abs(target - shown) > 0.01) { shown += (target - shown) * 0.08; draw(shown); } requestAnimationFrame(ease); };
  requestAnimationFrame(ease);

  
  const hero = $('[data-hero]'), royal = $('[data-royal]');
  const knock = royal && $('.knock', royal);
  const span = (el) => { const r = el.getBoundingClientRect(); const s = r.height - window.innerHeight; return s > 0 ? clamp(-r.top / s) : clamp(1 - r.top / window.innerHeight); };
  // Scroll position to tree age: before planting, year 1, the care years, heartwood, harvest
  const SEG = [[0, 0.12, 0, 0], [0.12, 0.28, 0, 1], [0.28, 0.48, 1, 9], [0.48, 0.68, 9, 14], [0.68, 0.96, 14, 30], [0.96, 1, 30, 30]];
  const ageAt = (p) => { for (const [a, b, x, y] of SEG) if (p <= b) return x + (y - x) * clamp((p - a) / (b - a)); return YEARS; };
  const stageAt = (p) => (p < 0.17 ? 0 : p < 0.32 ? 1 : p < 0.5 ? 2 : p < 0.7 ? 3 : 4);

  let ticking = false;
  const frame = () => {
    ticking = false;
    if (growth && wide.matches) { const p = span($('.stage-wrap', growth)); draw(ageAt(p)); showStage(stageAt(p)); }
    if (royal) {
      const p = span(royal);
      const z = clamp((p - 0.08) / 0.5);
      if (knock) { knock.style.transform = `scale(${(1 + Math.pow(z, 2.4) * 7).toFixed(3)})`; knock.style.opacity = (1 - clamp((z - 0.35) / 0.5)).toFixed(3); }
      royal.classList.toggle('capped', p > 0.55);
      royal.classList.toggle('veiled', z < 0.6); header();
      $('.stick', royal).style.setProperty('--cap', clamp((p - 0.5) / 0.2).toFixed(3));
    }
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  showStage(0); draw(0); frame();
})();

(() => {
  const bar = document.querySelector('.bar');
  if (!bar) return;
  const STEP = 8; // px of travel before a direction counts, so small jitters do not toggle it
  let last = window.scrollY, ticking = false;
  const update = () => {
    ticking = false;
    const y = window.scrollY, dy = y - last;
    const room = document.documentElement.scrollHeight - (y + window.innerHeight);
    // near the end it returns only once the visitor stops going down (at the very bottom), never as a slide-in mid-read
    const atEnd = room <= 2 || (room < window.innerHeight * 0.5 && dy <= 0);
    if (y < window.innerHeight * 0.6 || atEnd || dy < -STEP) bar.classList.remove('away');
    else if (dy > STEP) bar.classList.add('away');
    if (Math.abs(dy) > STEP || y < window.innerHeight * 0.6) last = y;
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  bar.addEventListener('focusin', () => bar.classList.remove('away'));
})();
