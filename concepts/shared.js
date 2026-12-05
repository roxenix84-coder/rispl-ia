/* Shared by the five concepts: the State law answer and the land assessment request. */
(() => {
  const STATES = ['Karnataka', 'Maharashtra', 'Tamil Nadu', 'Kerala', 'Andhra Pradesh', 'Telangana', 'Gujarat'];
  const SHORT = {
    'Karnataka': 'We found no rule asking for permission to plant. Felling needs the Forest Department’s permission, moving the wood needs a pass, and the wood may be sold, with permission, to a State depot, a State undertaking or another buyer.',
    'Maharashtra': 'We found no rule on planting. Cutting sandalwood needs the Divisional Forest Officer’s permission, moving it needs a pass and a registered mark, and we found no rule that only the Government may buy. Who owns sandalwood on private land is an open point.',
    'Tamil Nadu': 'We found no rule asking for permission to plant. Felling needs the District Forest Officer’s permission and the Forest Department extracts the trees; the wood may be sold only to the Government or at a Government auction, and the owner receives 80% of the depot’s average sale price.',
    'Kerala': 'Owners are free to plant trees. Only the Forest Department may cut sandalwood, and it is sold through the Forest Department at Government rates. Changes made in 2025 and 2026 are reported, but we have not yet checked them in the Gazette.',
    'Andhra Pradesh': 'The one rule we found is on holding sandalwood: more than 10 kg needs the Divisional Forest Officer’s licence. On planting, felling, moving and selling we found nothing in the texts we read; take your own legal advice before you commit.',
    'Telangana': 'The rules we found are on holding sandalwood: more than 10 kg needs the Divisional Forest Officer’s licence, and dealers holding more than a tonne from private land need written permission. On the rest we found nothing in the texts we read; take your own legal advice before you commit.',
    'Gujarat': 'Gujarat lists sandalwood (chandan) as a reserved tree. Felling needs the Deputy Conservator of Forests’ permission and moving the wood needs a transit pass. On planting, registering and selling we found nothing in the texts we read.',
  };
  const css = document.createElement('style');
  css.textContent = `
  .lawout{margin-top:20px;max-width:34em;font-size:18px;line-height:1.45}
  .lawout b{display:block;margin-bottom:6px}
  .lawout small{display:block;margin-top:10px;font-size:14px;opacity:.75}
  .rlogo{display:block;flex:none;line-height:0}.rlogo img{width:56px;height:56px;display:block}
  dialog.ask{width:min(560px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;border:0;padding:0;background:#fff;color:#111;font:400 17px/1.45 system-ui,sans-serif;margin:auto}
  dialog.ask::backdrop{background:#000c}
  dialog.ask form{display:grid;gap:16px;padding:28px}
  dialog.ask h2{font:700 30px/1.05 system-ui,sans-serif;letter-spacing:-.02em;margin:0;color:#111;text-transform:none;max-width:none}
  dialog.ask p{margin:0;color:#444;max-width:none;font-size:16px}
  dialog.ask label{display:grid;gap:6px;font:600 14px/1.3 system-ui,sans-serif;letter-spacing:0;text-transform:none;color:#111}
  dialog.ask input,dialog.ask select{height:52px;width:100%;min-width:0;padding:0 14px;border:1.5px solid #111;border-radius:0;background:#fff;color:#111;font:400 17px system-ui,sans-serif}
  dialog.ask .acts{display:flex;gap:10px;flex-wrap:wrap}
  dialog.ask button{height:52px;padding:0 22px;border:1.5px solid #111;background:#111;color:#fff;font:600 16px system-ui,sans-serif;letter-spacing:0;text-transform:none;cursor:pointer;width:auto;border-radius:0}
  dialog.ask button.x{background:#fff;color:#111}
  dialog.ask button:hover{background:#444;color:#fff}
  dialog.ask :focus-visible{outline:3px solid #111;outline-offset:3px;box-shadow:0 0 0 6px #fff}
  dialog.ask .done{padding:28px;display:grid;gap:16px}
  `;
  document.head.append(css);

  // State pickers
  document.querySelectorAll('select[data-states]').forEach((sel) => {
    STATES.forEach((s) => sel.add(new Option(s)));
    const form = sel.closest('form');
    const out = document.createElement('p');
    out.className = 'lawout'; out.setAttribute('aria-live', 'polite');
    form.after(out);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const s = sel.value;
      if (!SHORT[s]) { out.textContent = 'Choose your State first.'; return; }
      out.innerHTML = `<b>${s}, in short</b>${SHORT[s]}<small>Our reading of the official texts. A lawyer has not yet checked it; take your own advice before you commit.</small>`;
    });
  });

  // Land assessment request
  const dlg = document.createElement('dialog');
  dlg.className = 'ask'; dlg.setAttribute('aria-labelledby', 'askH');
  dlg.innerHTML = `<form method="dialog" id="askF">
    <h2 id="askH">Request a land assessment</h2>
    <p>We visit, check the soil, the water and the site, and advise you in writing. Nothing is planted until you have read it.</p>
    <label>Your name<input name="name" autocomplete="name" required></label>
    <label>Phone number<input name="phone" type="tel" inputmode="tel" autocomplete="tel" required pattern="[0-9+ ]{8,15}"></label>
    <label>State where the land is<select name="state" required><option value="">Choose a State</option>${STATES.map((s) => `<option>${s}</option>`).join('')}<option>Another State</option></select></label>
    <label>Size of the land, in acres<input name="acres" inputmode="decimal"></label>
    <div class="acts"><button type="submit">Send my request</button><button type="button" class="x" id="askX">Close</button></div>
  </form>`;
  document.body.append(dlg);
  const form = dlg.querySelector('#askF');
  dlg.querySelector('#askX').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(form);
    // The form is not connected to RISPL's inbox yet. Connect it here before launch.
    form.outerHTML = `<div class="done" role="status"><h2>Thank you, ${String(d.get('name')).replace(/[<>&]/g, '')}.</h2><p>We have your request for land in ${d.get('state')}. We will call you to fix a day for the visit.</p><div class="acts"><button type="button" onclick="this.closest('dialog').close()">Close</button></div></div>`;
  });
  document.querySelectorAll('[data-ask]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); dlg.showModal(); }));
})();
