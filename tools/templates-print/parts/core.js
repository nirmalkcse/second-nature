/* ── Core: applies SETTINGS and TEXT, adds crop marks and slug lines, runs
   the screen toolbar and flags text that overflows its box. Identical in
   every template. ?format=…&output=… in the address overrides SETTINGS,
   for headless printing. */
(() => {
  const root = document.documentElement;
  const query = new URLSearchParams(location.search);
  for (const [key, value] of Object.entries(SETTINGS)) root.dataset[key] = query.get(key) ?? value;

  // Words: every [data-text="key"] takes TEXT[key]; an array becomes lines.
  for (const el of document.querySelectorAll('[data-text]')) {
    const value = TEXT[el.dataset.text];
    if (value == null) continue;
    const lines = Array.isArray(value) ? value : [value];
    el.replaceChildren(...lines.flatMap((line, i) => (i ? [document.createElement('br'), line] : [line])));
    if (el.dataset.href) el.href = el.dataset.href.replace('%s', lines.join(' ').replace(/\s+/g, ''));
  }

  // Crop marks and a slug line on every sheet (shown for output 'marks' only).
  const sheets = [...document.querySelectorAll('.sheet')];
  for (const trim of document.querySelectorAll('.sheet > .trim')) {
    for (const corner of ['tl', 'tr', 'bl', 'br']) {
      const mark = document.createElement('span');
      mark.className = `crop ${corner}`;
      trim.append(mark);
    }
    const slug = document.createElement('p');
    slug.className = 'slug';
    slug.setAttribute('aria-hidden', 'true');
    trim.append(slug);
  }
  const label = (name) => document.querySelector(`input[name="${name}"][value="${root.dataset[name]}"] + span`)?.textContent ?? root.dataset[name] ?? '';
  const writeSlugs = () => {
    sheets.forEach((sheet, i) => {
      const slug = sheet.querySelector('.slug');
      if (slug) slug.textContent = [document.title.split(' · ')[0], sheet.dataset.name, label('format'), `bleed ${getComputedStyle(sheet).getPropertyValue('--bleed').trim()}`, `page ${i + 1} of ${sheets.length}`].filter(Boolean).join(' · ');
    });
  };

  // Screen: fit the preview to the window, and outline any [data-fit] box whose text overflows.
  const fitPreview = () => {
    const max = parseFloat(getComputedStyle(root).getPropertyValue('--preview-max')) || 1;
    let widest = 0;
    for (const wrap of document.querySelectorAll('.sheet-wrap')) {
      const zoom = parseFloat(getComputedStyle(wrap).zoom) || 1;
      widest = Math.max(widest, wrap.getBoundingClientRect().width / zoom);
    }
    if (widest) root.style.setProperty('--preview-zoom', Math.min(max, (root.clientWidth - 32) / widest).toFixed(3));
  };
  const status = document.querySelector('.toolbar [role="status"]');
  const checkFit = () => {
    let count = 0;
    for (const el of document.querySelectorAll('[data-fit]')) {
      const over = el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1;
      el.toggleAttribute('data-overflow', over);
      count += over;
    }
    if (status) status.textContent = count ? `${count} text ${count === 1 ? 'box overflows' : 'boxes overflow'} (outlined in red): shorten the text or move it on.` : '';
  };
  const refresh = () => {
    writeSlugs();
    fitPreview();
    checkFit();
  };

  for (const input of document.querySelectorAll('.toolbar input[type="radio"]')) {
    input.checked = root.dataset[input.name] === input.value;
    input.addEventListener('change', () => {
      root.dataset[input.name] = input.value;
      refresh();
    });
  }
  document.querySelector('.toolbar input[name="guides"]')?.addEventListener('change', (e) => {
    root.dataset.guides = e.target.checked ? 'on' : 'off';
  });
  document.querySelector('[data-print]')?.addEventListener('click', () => window.print());
  addEventListener('resize', fitPreview);
  refresh();
  document.fonts.ready.then(refresh);
})();
