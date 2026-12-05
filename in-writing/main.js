(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  $('#yr').textContent = new Date().getFullYear();

  /* ---- headline: word by word ---- */
  function splitWords(el) {
    const t = el.textContent.trim();
    el.setAttribute('aria-label', t);
    el.innerHTML = t.split(/\s+/).map((w, i) => `<span class="w" aria-hidden="true"><span style="transition-delay:${i * 34}ms">${w}</span></span>`).join(' ');
  }
  if (!calm) { splitWords($('#heroH')); splitWords($('#ownH')); }

  /* ---- preloader: the name is marked as things arrive, the marker covers the page, the page lifts ---- */
  const pre = $('#pre'), preMark = $('#preMark');
  function start() {
    $('#heroH').classList.add('go');
    $$('.hero [data-r]').forEach((el, i) => setTimeout(() => el.classList.add('in'), 450 + i * 130));
    if (pre.isConnected) { pre.classList.add('done'); setTimeout(() => pre.remove(), 1100); }
  }
  if (calm) start(); else {
    const need = [document.fonts ? document.fonts.ready : null,
      ...['media/HV-0031-1920.webp', 'media/rispl-logo-black.webp'].map((src) => new Promise((ok) => { const im = new Image(); im.onload = im.onerror = ok; im.src = src; })),
      new Promise((ok) => setTimeout(ok, 1100))].filter(Boolean);
    let got = 0, shown = 0, finished = false;
    const finish = () => { if (finished) return; finished = true; pre.classList.add('cover'); setTimeout(start, 720); };
    need.forEach((p) => p.then(() => { got++; }));
    (function tick() { shown = lerp(shown, got / need.length, 0.14); preMark.style.transform = `scaleX(${shown.toFixed(3)})`; if (shown < 0.99) requestAnimationFrame(tick); else finish(); })();
    setTimeout(finish, 5000);
  }

  /* ---- reveals and marks ---- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in', 'go'); io.unobserve(e.target); } }), { threshold: 0.2, rootMargin: '0px 0px -6% 0px' });
  $$('[data-r]').filter((el) => !el.closest('.hero')).forEach((el) => io.observe(el));
  io.observe($('#ownH'));
  $$('.mk').filter((m) => !m.closest('[data-r]')).forEach((m) => io.observe(m.parentElement));
  const cio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { $$('[data-clip]', e.target).forEach((c, i) => setTimeout(() => c.classList.add('in'), i * 140)); cio.unobserve(e.target); } }), { threshold: 0.15 });
  $$('.sand-p').forEach((el) => cio.observe(el));
  $$('[data-r]').forEach((el) => { const i = $$(':scope > [data-r]', el.parentElement).indexOf(el); if (i > 0) el.style.transitionDelay = `${Math.min(i, 4) * 90}ms`; });

  /* ---- the strip: which part you are reading, how far through, and the list ---- */
  const hd = $('#hd'), hereBtn = $('#hereBtn'), hereT = $('#hereT'), hereN = $('#hereN'), index = $('#index'), prog = $('#prog');
  const secs = $$('main > section[data-label]');
  const links = $$('a', index);
  let curSec = -1;
  function setIndex(open) { hereBtn.setAttribute('aria-expanded', open); index.hidden = !open; }
  hereBtn.addEventListener('click', () => setIndex(index.hidden));
  index.addEventListener('click', (e) => { if (e.target.closest('a')) setIndex(false); });
  document.addEventListener('click', (e) => { if (!index.hidden && !e.target.closest('.hd-strip')) setIndex(false); });

  /* ---- drawer ---- */
  const drawer = $('#drawer'), scrim = $('#scrim'), menuBtn = $('#menuBtn'), menuLbl = $('#menuLbl');
  let open = false;
  function setMenu(v) {
    open = v; menuBtn.setAttribute('aria-expanded', v); menuLbl.textContent = v ? 'Close menu' : 'Menu';
    if (v) { drawer.hidden = scrim.hidden = false; document.body.style.overflow = 'hidden'; hd.classList.remove('tuck'); requestAnimationFrame(() => requestAnimationFrame(() => { drawer.classList.add('on'); scrim.classList.add('on'); })); }
    else { drawer.classList.remove('on'); scrim.classList.remove('on'); document.body.style.overflow = ''; setTimeout(() => { if (!open) drawer.hidden = scrim.hidden = true; }, 720); }
  }
  menuBtn.addEventListener('click', () => setMenu(!open));
  scrim.addEventListener('click', () => setMenu(false));
  $('#drawerX').addEventListener('click', () => { setMenu(false); menuBtn.focus(); });
  drawer.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (open) { setMenu(false); menuBtn.focus(); } setIndex(false); } });
  $$('details', drawer).forEach((d) => d.addEventListener('toggle', () => { if (d.open) $$('details', drawer).forEach((o) => { if (o !== d) o.open = false; }); }));

  /* ---- the questions people ask, one at a time ---- */
  const asks = $$('#asks .asks-w a'); let ai = 0, hold = false;
  $('#asks').addEventListener('pointerenter', () => { hold = true; }); $('#asks').addEventListener('pointerleave', () => { hold = false; });
  $('#asks').addEventListener('focusin', () => { hold = true; }); $('#asks').addEventListener('focusout', () => { hold = false; });
  if (!calm) setInterval(() => {
    if (hold || document.hidden) return;
    const prev = asks[ai]; ai = (ai + 1) % asks.length;
    prev.classList.remove('on'); prev.classList.add('off'); asks[ai].classList.remove('off'); asks[ai].classList.add('on');
    setTimeout(() => prev.classList.remove('off'), 750);
  }, 3200);

  /* ---- how it works: the picture changes as each stage reaches the middle of the screen ---- */
  const stageImgs = $$('#stage img'), stageN = $('#stageN'), stages = $$('#stages li'); let curStage = 0;
  function setStage(i) { if (i === curStage) return; curStage = i; stageImgs.forEach((im, k) => im.classList.toggle('on', k === i)); stages.forEach((li, k) => li.classList.toggle('on', k === i)); stageN.textContent = i + 1; }

  /* ---- law: the picker opens its row; rows open one at a time ---- */
  const rows = $$('#tbl .row'), stSel = $('#st');
  function openRow(row) { rows.forEach((r) => { const on = r === row; $('button', r).setAttribute('aria-expanded', on); $('p', r).hidden = !on; }); }
  rows.forEach((r) => $('button', r).addEventListener('click', () => { const was = $('button', r).getAttribute('aria-expanded') === 'true'; openRow(was ? null : r); if (!was) { stSel.value = $('.st', r).textContent; const rs = $('#rState'); if (!rs.value) rs.value = stSel.value; } }));
  $('#pick').addEventListener('submit', (e) => { e.preventDefault(); const r = rows.find((x) => $('.st', x).textContent === stSel.value); openRow(r); r.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); const rs = $('#rState'); if (!rs.value) rs.value = stSel.value; });

  /* ---- who we work with: tabs, with a line that travels ---- */
  const tabs = $$('#tabs [role="tab"]'), tabLine = $('#tabLine'), panels = $$('.tp');
  function moveLine(t) { tabLine.style.transform = `translateX(${t.offsetLeft}px) scaleX(${t.offsetWidth / 100})`; }
  function setTab(i, focus) {
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
    panels.forEach((p, k) => { p.hidden = k !== i; p.classList.toggle('on', k === i); });
    moveLine(tabs[i]); if (focus) tabs[i].focus();
  }
  tabs.forEach((t, i) => { t.addEventListener('click', () => setTab(i)); t.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); setTab((i + d + tabs.length) % tabs.length, true); } }); });

  /* ---- the request: two short steps, then the receipt ---- */
  const fs1 = $('#fs1'), fs2 = $('#fs2'), done = $('#done'), dots = $$('.steps-n i'), err1 = $('#err1'), err2 = $('#err2');
  const short = Object.fromEntries(rows.map((r) => [$('.st', r).textContent, $('p', r).textContent]));
  const fail = (box, msg, el) => { box.textContent = msg; box.hidden = false; if (el) el.focus(); return false; };
  function step1ok() {
    if (!$('#rState').value) return fail(err1, 'Choose the State where the land is.', $('#rState'));
    if (!$('#rDist').value.trim()) return fail(err1, 'Tell us the district.', $('#rDist'));
    if (!$('#rSize').value.trim()) return fail(err1, 'Tell us the size of the land.', $('#rSize'));
    if (!$('input[name="kind"]:checked')) return fail(err1, 'Choose the kind of land.', $('input[name="kind"]'));
    err1.hidden = true; return true;
  }
  $('#next').addEventListener('click', () => { if (!step1ok()) return; fs1.hidden = true; fs1.classList.remove('on'); fs2.hidden = false; fs2.classList.add('on'); dots[1].classList.add('on'); $('#rName').focus(); });
  $('#back').addEventListener('click', () => { fs2.hidden = true; fs2.classList.remove('on'); fs1.hidden = false; fs1.classList.add('on'); dots[1].classList.remove('on'); $('#rState').focus(); });
  $('#req').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!$('#rName').value.trim()) return fail(err2, 'Tell us your name.', $('#rName'));
    if (!$('#rPhone').value.trim() && !$('#rEmail').value.trim()) return fail(err2, 'We need a phone number or an email.', $('#rPhone'));
    if ($('#rEmail').value && !$('#rEmail').checkValidity()) return fail(err2, 'Check the email address.', $('#rEmail'));
    if (!$('input[name="con"]:checked')) return fail(err2, 'Tick at least one way we may contact you.', $('input[name="con"]'));
    err2.hidden = true;
    // Nothing is sent yet: the form service is not connected. Until the lawyer approves the consent wording the live site opens WhatsApp instead.
    const st = $('#rState').value;
    $('#doneSt').textContent = short[st] ? `${st}. ${short[st]} (lawyer to confirm)` : '';
    $('#doneSt').hidden = !short[st];
    fs2.hidden = true; $('.steps-n').hidden = true; done.hidden = false; done.focus();
  });

  /* ---- newsletter ---- */
  const nl = $('#nl');
  nl.addEventListener('submit', (e) => { e.preventDefault(); const ok = $('#nlEmail').checkValidity() && $('#nlOk').checked; $('#nlErr').hidden = ok; if (!ok) return; nl.classList.add('sent'); $('#nlDone').hidden = false; });

  /* ---- consent: asked only once the opening has been read ---- */
  const ban = $('#ckBan'); let asked = false;
  function showConsent(force) { let seen = null; try { seen = localStorage.getItem('rispl-count'); } catch (_) {} if (seen && !force) return; ban.hidden = false; ban.classList.remove('saved'); $('#ckSaved').hidden = true; requestAnimationFrame(() => requestAnimationFrame(() => ban.classList.add('on'))); }
  $$('[data-ck]', ban).forEach((b) => b.addEventListener('click', () => { try { localStorage.setItem('rispl-count', b.dataset.ck); } catch (_) {} ban.classList.add('saved'); $('#ckSaved').hidden = false; setTimeout(() => { ban.classList.remove('on'); setTimeout(() => { ban.hidden = true; }, 500); }, 2600); }));
  $('#cookieOpen').addEventListener('click', () => showConsent(true));

  /* ---- one frame loop for everything tied to scrolling ---- */
  const band = $('#heroBand img'), wall = $$('#wall figure'), wide = matchMedia('(min-width: 60.01rem)');
  let dirty = true, lastY = 0;
  addEventListener('scroll', () => { dirty = true; }, { passive: true });
  addEventListener('resize', () => { dirty = true; moveLine(tabs.find((t) => t.getAttribute('aria-selected') === 'true')); });
  addEventListener('load', () => { dirty = true; moveLine(tabs[0]); });
  if (document.fonts) document.fonts.ready.then(() => moveLine(tabs.find((t) => t.getAttribute('aria-selected') === 'true')));
  function onScroll() {
    const y = scrollY, vh = innerHeight, max = document.documentElement.scrollHeight - vh;
    prog.style.transform = `scaleX(${clamp(y / max).toFixed(4)})`;
    if (!open) { if (y > vh * 0.6 && y > lastY + 4) hd.classList.add('tuck'); else if (y < lastY - 4 || y < vh * 0.3) hd.classList.remove('tuck'); }
    lastY = y;
    if (!asked && y > vh * 0.9) { asked = true; showConsent(); }
    // which section holds the line a third of the way down the screen
    let s = 0; secs.forEach((sec, i) => { if (sec.getBoundingClientRect().top < vh * 0.34) s = i; });
    if (s !== curSec) { curSec = s; hereT.textContent = secs[s].dataset.label; hereN.textContent = `${s + 1} / ${secs.length}`; links.forEach((a) => a.setAttribute('aria-current', a.hash === '#' + secs[s].id)); }
    if (calm) return;
    const b = band.parentElement.getBoundingClientRect();
    if (b.bottom > 0 && b.top < vh) band.style.transform = `translate3d(0,${((b.top + b.height / 2 - vh / 2) * -0.12).toFixed(1)}px,0)`;
    if (wide.matches) {
      let best = 0, bd = 1e9; stages.forEach((li, i) => { const r = li.getBoundingClientRect(); const d = Math.abs(r.top + r.height / 2 - vh * 0.52); if (d < bd) { bd = d; best = i; } }); setStage(best);
      wall.forEach((f) => { const r = f.getBoundingClientRect(); if (r.bottom > -200 && r.top < vh + 200) f.style.transform = `translate3d(0,${((r.top + r.height / 2 - vh / 2) * parseFloat(f.dataset.speed)).toFixed(1)}px,0)`; });
    }
  }
  (function frame() { if (dirty) { onScroll(); dirty = false; } requestAnimationFrame(frame); })();
})();
