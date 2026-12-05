// The boundary line: one fixed line whose position is driven by scroll.
// 75vw by default. RISPL crosses to 50vw at Planting. The owner pushes it to 85vw at Harvest.
const root = document.documentElement;
const planting = document.getElementById('planting');
const harvest = document.getElementById('harvest');
const desktop = matchMedia('(min-width: 1025px)');
const clamp = (v) => Math.max(0, Math.min(1, v));
const smooth = (t) => t * t * (3 - 2 * t);

// 0 → 1 as the section's top travels from 70% to 30% of the viewport,
// holds, then 1 → 0 as its bottom travels from 70% to 30%.
function influence(el) {
  const r = el.getBoundingClientRect(), vh = innerHeight;
  const a = clamp((vh * 0.7 - r.top) / (vh * 0.4));
  const b = clamp((r.bottom - vh * 0.3) / (vh * 0.4));
  return smooth(Math.min(a, b));
}

let ticking = false;
function update() {
  ticking = false;
  if (!desktop.matches) { root.style.setProperty('--lx', 75); return; }
  const lx = 75 - 25 * influence(planting) + 10 * influence(harvest);
  root.style.setProperty('--lx', lx.toFixed(3));
}
function request() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
addEventListener('scroll', request, { passive: true });
addEventListener('resize', request);
update();

// Reveals: media wipes out from the line, type rises. Once only.
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) {
    e.target.classList.add('in', 'seen');
    // a fully clipped element never intersects, so wipes are triggered by their parent
    for (const c of e.target.children) if (c.classList.contains('wipe')) c.classList.add('in');
    io.unobserve(e.target);
  }
}, { threshold: 0.12 });
const watched = new Set(document.querySelectorAll('.rise, .sec'));
document.querySelectorAll('.wipe').forEach((el) => watched.add(el.parentElement));
watched.forEach((el) => io.observe(el));

// Menu
const menu = document.querySelector('.menu'), nav = document.getElementById('nav');
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') === 'true';
  menu.setAttribute('aria-expanded', String(!open));
  nav.hidden = open;
});
nav.addEventListener('click', () => { menu.setAttribute('aria-expanded', 'false'); nav.hidden = true; });

// Law: the short answer for the chosen State, in RISPL's column
const SHORT = {
  'Karnataka': 'In short: we found no rule asking for permission to plant. Felling needs the Forest Department’s permission, moving the wood needs a pass, and the wood may be sold, with permission, to a State depot, a State undertaking or another buyer.',
  'Maharashtra': 'In short: we found no rule on planting. Cutting sandalwood needs the Divisional Forest Officer’s permission, moving it needs a pass and a registered mark, and we found no rule that only the Government may buy. Who owns sandalwood on private land is an open point.',
  'Tamil Nadu': 'In short: we found no rule asking for permission to plant. Felling needs the District Forest Officer’s permission and the Forest Department extracts the trees; the wood may be sold only to the Government or at a Government auction, and the owner receives 80% of the depot’s average sale price.',
  'Kerala': 'In short: owners are free to plant trees. Only the Forest Department may cut sandalwood, and it is sold through the Forest Department at Government rates. Changes made in 2025 and 2026 are reported, but we have not yet checked them in the Gazette.',
  'Andhra Pradesh': 'In short: the one rule we found is on holding sandalwood: more than 10 kg needs the Divisional Forest Officer’s licence. On planting, felling, moving and selling we found nothing in the texts we read; take your own legal advice before you commit.',
  'Telangana': 'In short: the rules we found are on holding sandalwood: more than 10 kg needs the Divisional Forest Officer’s licence, and dealers holding more than a tonne from private land need written permission. On the rest we found nothing in the texts we read; take your own legal advice before you commit.',
  'Gujarat': 'In short: Gujarat lists sandalwood (chandan) as a reserved tree. Felling needs the Deputy Conservator of Forests’ permission and moving the wood needs a transit pass. On planting, registering and selling we found nothing in the texts we read.',
};
const stSel = document.getElementById('st'), lawShort = document.getElementById('lawShort');
if (stSel && lawShort) stSel.addEventListener('change', () => { lawShort.textContent = SHORT[stSel.value]; });
// films play only while they are on screen, and never under reduced motion
const stillPref = matchMedia('(prefers-reduced-motion: reduce)').matches;
const vio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !stillPref) e.target.play().catch(() => {}); else e.target.pause(); }), { threshold: 0.3 });
document.querySelectorAll('video[data-auto]').forEach((v) => vio.observe(v));
