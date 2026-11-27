(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const PHONE = '972505677131';
  const waUrl = text => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;

  /* WhatsApp links with a ready message */
  $$('[data-wa]').forEach(a => {
    a.href = waUrl(a.dataset.wa || 'היי, אשמח לשמוע פרטים על קייטרינג לאירוע');
  });

  /* Marquee: repeat the words until one half is wider than the screen, then double it */
  const track = $('#track'), words = [...track.children];
  let trackWidth = 0;
  const fillMarquee = () => {
    if (innerWidth === trackWidth) return;
    trackWidth = innerWidth;
    track.replaceChildren(...words.map(w => w.cloneNode(true)));
    const one = track.scrollWidth;
    if (!one) { trackWidth = 0; return; }
    const times = Math.ceil(Math.max(innerWidth, screen.width) / one) + 1;
    const half = () => Array.from({ length: times }, () => words.map(w => w.cloneNode(true))).flat();
    track.replaceChildren(...half(), ...half());
    track.style.animationDuration = `${Math.round(one * times / 60)}s`;
  };
  fillMarquee();
  addEventListener('resize', fillMarquee);
  document.fonts && document.fonts.ready.then(() => { trackWidth = 0; fillMarquee(); });

  /* Navigation */
  const nav = $('#nav'), burger = $('#burger');
  const onScroll = () => nav.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setMenu = open => {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $$('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !nav.classList.contains('open')) return;
    setMenu(false);
    burger.focus();
  });

  const links = $$('#menu a');
  const spy = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    links.forEach(a => a.classList.toggle('active', a.hash === '#' + en.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => spy.observe(s));

  /* Reveal on scroll */
  const reveal = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); reveal.unobserve(en.target); }
  }), { threshold: 0.12 });
  $$('.reveal').forEach(el => reveal.observe(el));

  /* Background videos: load and play only when visible */
  const videos = $$('.bg-video');
  const visible = new Set();
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches ||
               Boolean(navigator.connection && navigator.connection.saveData);

  const sync = v => {
    // videos hidden by CSS (extra hero columns on phones) are never downloaded
    const shouldPlay = !paused && visible.has(v) && !document.hidden &&
                       getComputedStyle(v).display !== 'none';
    if (shouldPlay) {
      if (!v.src) v.src = v.dataset.src;
      v.muted = true;
      v.play().catch(() => {});
    } else if (v.src) {
      v.pause();
    }
  };
  const syncAll = () => videos.forEach(sync);

  // the band video is position:fixed, so watch its section instead
  const watchTarget = v => v.classList.contains('band-video') ? v.parentElement : v;
  const vio = new IntersectionObserver(entries => entries.forEach(en => {
    videos.filter(v => watchTarget(v) === en.target).forEach(v => {
      en.isIntersecting ? visible.add(v) : visible.delete(v);
      sync(v);
    });
  }), { rootMargin: '150px 0px' });
  videos.forEach(v => vio.observe(watchTarget(v)));
  // hidden hero videos report no intersection, so re-check them on resize
  addEventListener('resize', () => {
    $$('.hero-media video').forEach(v => { vio.unobserve(v); vio.observe(v); });
    syncAll();
  });
  document.addEventListener('visibilitychange', syncAll);

  const toggle = $('#vidToggle'), promo = $('#promoVideo');
  const paintToggle = () => {
    toggle.setAttribute('aria-pressed', paused);
    $('.txt', toggle).textContent = paused ? 'הפעלת הסרטונים' : 'עצירת הסרטונים';
  };
  toggle.addEventListener('click', () => { paused = !paused; paintToggle(); syncAll(); });
  // "stop animations" in the accessibility menu also stops the videos
  const onStill = still => { if (still) { paused = true; promo.pause(); } else { paused = false; } paintToggle(); syncAll(); };
  addEventListener('a11y:still', e => onStill(e.detail));
  if (document.documentElement.classList.contains('a11y-still')) paused = true;
  paintToggle();

  /* Promo video with sound */
  const playBtn = $('#playPromo');
  const togglePromo = () => promo.paused ? promo.play() : promo.pause();
  playBtn.addEventListener('click', togglePromo);
  promo.addEventListener('click', togglePromo);
  promo.addEventListener('keydown', e => {
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); togglePromo(); }
  });
  promo.addEventListener('play', () => { playBtn.hidden = true; });
  ['pause', 'ended'].forEach(ev => promo.addEventListener(ev, () => { playBtn.hidden = false; }));
  new IntersectionObserver(([en]) => { if (!en.isIntersecting) promo.pause(); }).observe(promo);

  /* Gallery */
  const photos = [
    ['table-flowers', 'table', 'שולחן אירוח עם סידור פרחים'],
    ['pastry-knots', 'pastry', 'מאפי עשבי תיבול'],
    ['dessert-table', 'sweet', 'פינת הקינוחים'],
    ['table-greek', 'food', 'סלט יווני ושולחן ערוך'],
    ['croissant-box', 'pastry', 'מארז קרואסונים ממולאים'],
    ['choco-cakes', 'sweet', 'עוגות שוקולד אישיות'],
    ['table-candles', 'table', 'אירוע ערב לאור נרות'],
    ['salmon', 'food', 'דג אפוי בעשבי תיבול ושקדים'],
    ['tortillas', 'pastry', 'טורטיות ממולאות'],
    ['beet', 'food', 'סלט סלק וגבינה'],
    ['long-table', 'table', 'שולחן אירוח ארוך'],
    ['dessert-cups', 'sweet', 'כוסות קינוח'],
    ['mini-bites', 'pastry', 'מאפי ביס על מגש מעוטר'],
    ['salad-halloumi', 'food', 'סלט עם גבינה צרובה'],
    ['truffles', 'sweet', 'כדורי שוקולד וקוקוס'],
    ['quiche', 'pastry', 'קיש בטטה'],
    ['hot-patties', 'food', 'תבשיל ברוטב עגבניות'],
    ['setup', 'table', 'מסדרים את השולחן'],
    ['salad-lentil', 'food', 'סלט עדשים ובטטה'],
    ['croissant-tray', 'pastry', 'מגשי קרואסונים'],
    ['roasted-cabbage', 'food', 'כרוב צלוי'],
    ['flowers', 'table', 'פרחים ומאפים'],
    ['salad-cauliflower', 'food', 'סלט כרובית קלויה'],
    ['evening-salad', 'food', 'סלט אגסים באירוע ערב']
  ];
  const STEP = 12;
  const box = $('#masonry'), more = $('#moreBtn');
  let filter = 'all', limit = STEP, shown = [], current = 0;

  const render = () => {
    const list = photos.filter(p => filter === 'all' || p[1] === filter);
    shown = filter === 'all' ? list.slice(0, limit) : list;
    box.replaceChildren(...shown.map(([name, , caption], i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'shot';
      const img = new Image();
      img.src = `assets/thumb/${name}.webp`;
      img.alt = caption;
      img.loading = 'lazy';
      const label = document.createElement('span');
      label.textContent = caption;
      label.setAttribute('aria-hidden', 'true');
      b.append(img, label);
      b.addEventListener('click', () => { show(i); lb.showModal(); });
      return b;
    }));
    more.parentElement.hidden = shown.length >= list.length;
  };

  $$('.filters button').forEach(btn => btn.addEventListener('click', () => {
    filter = btn.dataset.filter;
    $$('.filters button').forEach(o => o.setAttribute('aria-pressed', o === btn));
    render();
  }));
  more.addEventListener('click', () => { limit = photos.length; render(); });

  /* Lightbox */
  const lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
  const show = i => {
    current = (i + shown.length) % shown.length;
    const [name, , caption] = shown[current];
    lbImg.src = `assets/img/${name}.webp`;
    lbImg.alt = caption;
    lbCap.textContent = caption;
  };
  $('.lb-close').addEventListener('click', () => lb.close());
  $('.lb-next').addEventListener('click', () => show(current + 1));
  $('.lb-prev').addEventListener('click', () => show(current - 1));
  lb.addEventListener('click', e => { if (e.target === lb || e.target.tagName === 'FIGURE') lb.close(); });
  lb.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(current + 1);
    if (e.key === 'ArrowRight') show(current - 1);
  });
  let startX = null;
  lb.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(current + (dx > 0 ? 1 : -1));
    startX = null;
  });
  render();

  /* Contact form -> WhatsApp */
  const form = $('#form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(form);
    const date = d.get('date') ? d.get('date').split('-').reverse().join('.') : '';
    const lines = [
      'היי, אשמח לקבל הצעה לאירוע 🙂',
      `שם: ${d.get('name').trim()}`,
      `סוג האירוע: ${d.get('type')}`,
      date && `תאריך: ${date}`,
      d.get('guests') && `מספר אורחים: ${d.get('guests')}`,
      d.get('notes').trim() && `הערות: ${d.get('notes').trim()}`
    ].filter(Boolean);
    window.open(waUrl(lines.join('\n')), '_blank', 'noopener');
  });

  /* Hide the floating button over the bottom banner and the form */
  const float = $('#waFloat');
  const covering = new Set();
  const fio = new IntersectionObserver(entries => {
    entries.forEach(en => en.isIntersecting ? covering.add(en.target) : covering.delete(en.target));
    float.classList.toggle('hide', covering.size > 0);
  });
  [$('#credit'), form].forEach(el => fio.observe(el));

  $('#year').textContent = new Date().getFullYear();
})();
