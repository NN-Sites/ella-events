/* Accessibility menu: text size, contrast, grayscale, links, font, motion, cursor */
(() => {
  const KEY = 'ella-a11y';
  const root = document.documentElement;
  const SIZES = [100, 112, 125, 140, 155];
  const TOGGLES = [
    ['contrast', 'ניגודיות גבוהה'],
    ['gray', 'גווני אפור'],
    ['links', 'הדגשת קישורים'],
    ['headings', 'הדגשת כותרות'],
    ['font', 'גופן קריא'],
    ['spacing', 'ריווח טקסט'],
    ['still', 'עצירת אנימציות וסרטונים'],
    ['cursor', 'סמן גדול']
  ];

  let state = {};
  try { state = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* storage blocked */ }

  const el = (tag, attrs = {}, text) => {
    const n = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
    if (text) n.textContent = text;
    return n;
  };

  const button = el('button', { type: 'button', class: 'a11y-btn', 'aria-expanded': 'false', 'aria-controls': 'a11yPanel', 'aria-label': 'תפריט נגישות', title: 'נגישות (Alt+A)' });
  button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4" r="2" fill="currentColor"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M4 8c3 1 5 1.500 8 1.500S17 9 20 8M12 10v5m0 0-3.500 7M12 15l3.500 7"/></svg>';

  const panel = el('div', { class: 'a11y-panel', id: 'a11yPanel', role: 'dialog', 'aria-labelledby': 'a11yTitle' });
  panel.hidden = true;
  const head = el('div', { class: 'a11y-head' });
  const close = el('button', { type: 'button', class: 'a11y-close', 'aria-label': 'סגירת תפריט הנגישות' }, '×');
  head.append(el('h2', { id: 'a11yTitle' }, 'תפריט נגישות'), close);

  const sizeRow = el('div', { class: 'a11y-size' });
  const smaller = el('button', { type: 'button', 'aria-label': 'הקטנת טקסט' }, 'א−');
  const sizeLabel = el('span', { 'aria-live': 'polite' });
  const bigger = el('button', { type: 'button', 'aria-label': 'הגדלת טקסט' }, 'א+');
  sizeRow.append(bigger, sizeLabel, smaller);

  const grid = el('div', { class: 'a11y-grid' });
  const toggleButtons = TOGGLES.map(([name, label]) => {
    const b = el('button', { type: 'button', 'aria-pressed': 'false' }, label);
    b.addEventListener('click', () => { state[name] = !state[name]; apply(name); });
    grid.append(b);
    return [name, b];
  });

  const reset = el('button', { type: 'button', class: 'a11y-reset' }, 'איפוס הגדרות');
  const statement = el('a', { href: 'accessibility.html', class: 'a11y-statement' }, 'הצהרת נגישות');
  panel.append(head, sizeRow, grid, reset, statement);

  function apply(changed) {
    const step = Math.min(Math.max(state.size || 0, 0), SIZES.length - 1);
    root.style.fontSize = step ? SIZES[step] + '%' : '';
    sizeLabel.textContent = `גודל טקסט ${SIZES[step]}%`;
    smaller.disabled = step === 0;
    bigger.disabled = step === SIZES.length - 1;
    toggleButtons.forEach(([name, b]) => {
      root.classList.toggle('a11y-' + name, Boolean(state[name]));
      b.setAttribute('aria-pressed', Boolean(state[name]));
    });
    if (changed === 'still') dispatchEvent(new CustomEvent('a11y:still', { detail: Boolean(state.still) }));
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage blocked */ }
  }

  const setOpen = open => {
    panel.hidden = !open;
    button.setAttribute('aria-expanded', open);
    if (open) close.focus();
  };

  bigger.addEventListener('click', () => { state.size = (state.size || 0) + 1; apply(); });
  smaller.addEventListener('click', () => { state.size = (state.size || 0) - 1; apply(); });
  reset.addEventListener('click', () => { const wasStill = state.still; state = {}; apply(wasStill ? 'still' : ''); });
  button.addEventListener('click', () => setOpen(panel.hidden));
  close.addEventListener('click', () => { setOpen(false); button.focus(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !panel.hidden) { setOpen(false); button.focus(); }
    if (e.altKey && e.code === 'KeyA') { e.preventDefault(); setOpen(panel.hidden); }
  });
  document.addEventListener('click', e => {
    if (!panel.hidden && !panel.contains(e.target) && !button.contains(e.target)) setOpen(false);
  });

  // early in the tab order: right after the skip link
  const skip = document.querySelector('.skip');
  if (skip) skip.after(button, panel);
  else document.body.prepend(button, panel);
  apply();
})();
