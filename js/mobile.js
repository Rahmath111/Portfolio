/* Mobile / tablet shell: a phone home screen with widgets, swipeable pages,
   a dock, full-screen apps and real browser-history integration so the
   phone's own back gesture works as expected. */
(() => {
  const { $, esc, appIcon, fmtTime, parsePath, toPath, search, resultsHTML, activateResult, reducedMotion } = Core;
  const D = window.PORTFOLIO;
  const P = D.profile;

  const DOCK = [
    { label: 'Phone', icon: 'fa-solid fa-phone', colors: ['#4ade80', '#16a34a'], href: P.phoneHref },
    { label: 'Mail', icon: 'fa-solid fa-envelope', colors: ['#60a5fa', '#2563eb'], href: 'mailto:' + P.email },
    { label: 'LinkedIn', icon: 'fa-brands fa-linkedin-in', colors: ['#38bdf8', '#0a66c2'], href: P.linkedin, external: true },
    { label: 'GitHub', icon: 'fa-brands fa-github', colors: ['#6b7280', '#111827'], href: P.github, external: true }
  ];

  let root = null;
  let els = {};
  let state = { app: null, sub: null };
  let stack = ['/'];
  let lastDepth = 0;
  let cleanupView = null;
  let originEl = null;
  let clockTimer = null;
  let results = [];

  const depth = () => history.state?.nDepth || 0;
  const ctx = { mode: 'mobile', go: (p) => go(p), close: () => back() };

  const iconButton = (label, icon, colors, path) => `
    <button class="ios-icon" type="button" data-go="${path}" data-icon-for="${path}">
      ${appIcon(colors, icon)}<span class="ios-icon-label">${esc(label)}</span>
    </button>`;

  function template() {
    const featured = D.projects[0];
    return `
    <div class="ios">
      <div class="wallpaper" aria-hidden="true"></div>
      <header class="ios-status">
        <span class="ios-time" data-clock></span>
        ${P.available ? '<span class="ios-open"><span class="live-dot"></span>Open to work</span>' : ''}
      </header>

      <main class="ios-home" aria-label="Home screen">
        <div class="ios-pages">
          <section class="ios-page" aria-label="Apps">
            <div class="ios-grid">
              <button class="widget widget-profile" type="button" data-go="/about" data-icon-for="/about-widget" aria-label="About ${esc(P.name)}">
                <img src="${P.photo}" alt="" />
                <span class="widget-profile-text"><strong>${esc(P.name)}</strong><span>${esc(P.role)}</span></span>
              </button>
              <button class="widget widget-now" type="button" data-go="/projects/${P.now.project}">
                <span class="widget-day"><span data-weekday></span><strong data-daynum></strong></span>
                <span class="widget-now-text"><span class="widget-label">Now</span><strong>${esc(P.now.text)}</strong><span>${esc(P.now.org)}</span></span>
              </button>
              ${Apps.list.map((a) => iconButton(a.name, a.icon, a.colors, '/' + a.id)).join('')}
            </div>
          </section>
          <section class="ios-page" aria-label="Projects">
            <div class="ios-grid">
              <button class="widget widget-wide widget-featured" type="button" data-go="/projects/${featured.id}" style="--c1:${featured.colors[0]};--c2:${featured.colors[1]}">
                <span class="widget-featured-text"><span class="widget-label">Featured project</span><strong>${esc(featured.name)}</strong><span>${esc(featured.tagline)}</span></span>
                ${appIcon(featured.colors, featured.icon, 'lg')}
              </button>
              ${D.projects.map((pr) => iconButton(pr.short || pr.name, pr.icon, pr.colors, '/projects/' + pr.id)).join('')}
            </div>
          </section>
        </div>
        <div class="ios-dots" role="tablist" aria-label="Home screen pages">
          <button type="button" class="active" aria-label="Apps page"></button>
          <button type="button" aria-label="Projects page"></button>
        </div>
        <button class="ios-search-pill" type="button"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>Search</button>
      </main>

      <nav class="ios-dock" aria-label="Quick contact">
        ${DOCK.map((d) => `
          <a class="ios-icon" href="${d.href}" ${d.external ? 'target="_blank" rel="noopener"' : ''} aria-label="${d.label}">
            ${appIcon(d.colors, d.icon)}
          </a>`).join('')}
      </nav>

      <section class="ios-app" hidden aria-modal="true" role="dialog" aria-labelledby="ios-nav-title" tabindex="-1">
        <header class="ios-navbar">
          <button class="ios-back" type="button"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i><span>Home</span></button>
          <h2 class="ios-nav-title" id="ios-nav-title"></h2>
          <span></span>
        </header>
        <div class="ios-app-scroll"><div class="app-view"></div></div>
        <button class="ios-home-bar" type="button" aria-label="Go to home screen"><span></span></button>
      </section>

      <div class="ios-search" hidden role="dialog" aria-label="Search">
        <div class="ios-search-bar">
          <label class="ios-search-field">
            <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
            <input type="search" placeholder="Projects, skills, apps…" enterkeyhint="go" aria-label="Search the portfolio" />
          </label>
          <button class="ios-search-cancel" type="button">Cancel</button>
        </div>
        <div class="ios-search-results"></div>
      </div>
    </div>`;
  }

  /* ---------------- clock ---------------- */
  function tick() {
    const now = new Date();
    root.querySelectorAll('[data-clock]').forEach((el) => (el.textContent = fmtTime(now).replace(/\s?[AP]M$/, '')));
    const wd = root.querySelector('[data-weekday]');
    if (wd) wd.textContent = now.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
    const dn = root.querySelector('[data-daynum]');
    if (dn) dn.textContent = now.getDate();
  }

  /* ---------------- navigation ---------------- */
  function go(path) {
    const target = parsePath(path);
    if (!target.app || !Apps.get(target.app)) return home();
    const next = toPath(target);
    if (next === toPath(state) && els.app && !els.app.hidden) return;
    const d = depth() + 1;
    stack = stack.slice(0, d);
    stack[d] = next;
    history.pushState({ nDepth: d }, '', '#' + next);
    route();
  }

  function back() {
    if (depth() > 0) return history.back();
    const parent = state.sub ? '/' + state.app : '/';
    history.replaceState({ nDepth: 0 }, '', '#' + parent);
    route();
  }

  function home() {
    closeSearch();
    if (depth() > 0) history.go(-depth());
    else {
      history.replaceState({ nDepth: 0 }, '', '#/');
      route();
    }
  }

  function titleFor(path) {
    const { app, sub } = parsePath(path);
    if (!app) return 'Home';
    return Apps.view(app, sub)?.title || 'Back';
  }

  function route() {
    if (!root) return;
    const target = parsePath(location.hash);
    const d = depth();
    const direction = d >= lastDepth ? 'forward' : 'back';
    lastDepth = d;
    stack[d] = toPath(target);

    if (!target.app || !Apps.get(target.app)) {
      closeApp();
      state = { app: null, sub: null };
      return;
    }
    const wasOpen = !els.app.hidden;
    const changed = target.app !== state.app || target.sub !== state.sub;
    state = target;
    if (!wasOpen) openApp();
    else if (changed) renderView(direction);
  }

  /* ---------------- app screen ---------------- */
  function renderView(direction) {
    const view = Apps.view(state.app, state.sub);
    cleanupView?.();
    cleanupView = null;

    const prev = depth() > 0 ? stack[depth() - 1] : undefined;
    const backLabel = prev !== undefined ? titleFor(prev) : view.parent ? view.parentTitle : 'Home';
    els.backLabel.textContent = backLabel.length > 12 ? 'Back' : backLabel;
    els.title.textContent = view.title;
    els.view.innerHTML = view.html;
    els.scroll.scrollTop = 0;
    els.app.classList.remove('scrolled');

    const cleanup = view.mount?.(els.view, ctx);
    if (typeof cleanup === 'function') cleanupView = cleanup;

    if (direction && !reducedMotion()) {
      const dx = direction === 'forward' ? 48 : -48;
      els.view.animate(
        [{ transform: `translateX(${dx}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }],
        { duration: 300, easing: 'cubic-bezier(.2,.8,.2,1)' }
      );
    }
  }

  function zoomFrames(el) {
    const vw = innerWidth;
    const vh = innerHeight;
    let rect = el?.getBoundingClientRect();
    const visible = rect && rect.width && rect.left >= 0 && rect.right <= vw && rect.top >= 0 && rect.bottom <= vh;
    if (!visible) rect = { left: vw * 0.3, top: vh * 0.35, width: vw * 0.4, height: vh * 0.3 };
    const s = Math.max(rect.width / vw, 0.08);
    const tx = rect.left + rect.width / 2 - vw / 2;
    const ty = rect.top + rect.height / 2 - vh / 2;
    return [
      { transform: `translate(${tx}px, ${ty}px) scale(${s})`, opacity: 0, borderRadius: '48px' },
      { opacity: 1, offset: 0.3 },
      { transform: 'none', opacity: 1, borderRadius: '0px' }
    ];
  }

  function iconFor(path) {
    return els.home.querySelector(`[data-icon-for="${path}"]`) || els.home.querySelector(`[data-icon-for="/${parsePath(path).app}"]`);
  }

  function openApp() {
    renderView(null);
    els.app.hidden = false;
    root.firstElementChild.classList.add('app-open');
    const from = originEl || iconFor(toPath(state));
    originEl = null;
    if (!reducedMotion()) {
      els.app.animate(zoomFrames(from), { duration: 460, easing: 'cubic-bezier(.2,.85,.25,1)' });
    }
    els.app.focus({ preventScroll: true });
  }

  function closeApp() {
    if (!els.app || els.app.hidden) return;
    const target = iconFor(toPath(state));
    root.firstElementChild.classList.remove('app-open');
    const finish = () => {
      els.app.hidden = true;
      els.view.innerHTML = '';
      cleanupView?.();
      cleanupView = null;
    };
    if (reducedMotion()) return finish();
    const anim = els.app.animate(zoomFrames(target).reverse(), { duration: 380, easing: 'cubic-bezier(.4,0,.2,1)' });
    anim.onfinish = finish;
  }

  /* ---------------- search ---------------- */
  function openSearch() {
    els.search.hidden = false;
    els.searchInput.value = '';
    renderResults('');
    requestAnimationFrame(() => els.search.classList.add('show'));
    els.searchInput.focus();
  }
  function closeSearch() {
    if (!els.search || els.search.hidden) return;
    els.search.classList.remove('show');
    els.searchInput.blur();
    setTimeout(() => (els.search.hidden = true), reducedMotion() ? 0 : 220);
  }
  function renderResults(q) {
    results = search(q);
    els.results.innerHTML = resultsHTML(results);
  }

  /* ---------------- gestures & events ---------------- */
  function onClick(event) {
    const goEl = event.target.closest('[data-go]');
    if (goEl) {
      event.preventDefault();
      if (goEl.closest('.ios-home')) originEl = goEl;
      return go(goEl.dataset.go);
    }
    if (event.target.closest('.ios-back')) return back();
    if (event.target.closest('.ios-search-pill')) return openSearch();
    if (event.target.closest('.ios-search-cancel')) return closeSearch();
    const result = event.target.closest('.search-result');
    if (result) {
      closeSearch();
      return activateResult(results[+result.dataset.index], go);
    }
    const dot = event.target.closest('.ios-dots button');
    if (dot) {
      const i = [...els.dots.children].indexOf(dot);
      els.pages.scrollTo({ left: i * els.pages.clientWidth, behavior: reducedMotion() ? 'auto' : 'smooth' });
    }
  }

  function bindHomeBar() {
    let startY = null;
    els.homeBar.addEventListener('pointerdown', (e) => { startY = e.clientY; els.homeBar.setPointerCapture(e.pointerId); });
    els.homeBar.addEventListener('pointermove', (e) => {
      if (startY === null) return;
      const dy = Math.min(0, e.clientY - startY);
      els.app.style.transform = `translateY(${dy * 0.6}px) scale(${1 + dy / 1500})`;
    });
    const end = (e) => {
      if (startY === null) return;
      const dy = e.clientY - startY;
      startY = null;
      els.app.style.transform = '';
      if (dy < -40 || Math.abs(dy) < 6) home();
    };
    els.homeBar.addEventListener('pointerup', end);
    els.homeBar.addEventListener('pointercancel', () => { startY = null; els.app.style.transform = ''; });
    els.homeBar.addEventListener('click', (e) => e.preventDefault());
  }

  function onKey(e) {
    if (e.key !== 'Escape') return;
    if (!els.search.hidden) closeSearch();
    else if (!els.app.hidden) back();
  }

  function onPagesScroll() {
    const i = Math.round(els.pages.scrollLeft / Math.max(1, els.pages.clientWidth));
    [...els.dots.children].forEach((d, n) => d.classList.toggle('active', n === i));
  }

  /* ---------------- lifecycle ---------------- */
  function mount(container) {
    root = container;
    root.innerHTML = template();
    els = {
      home: $('.ios-home', root), pages: $('.ios-pages', root), dots: $('.ios-dots', root),
      app: $('.ios-app', root), scroll: $('.ios-app-scroll', root), view: $('.app-view', root),
      title: $('.ios-nav-title', root), back: $('.ios-back', root), backLabel: $('.ios-back span', root),
      homeBar: $('.ios-home-bar', root), search: $('.ios-search', root), searchInput: $('.ios-search input', root),
      results: $('.ios-search-results', root)
    };

    tick();
    clockTimer = setInterval(tick, 15000);
    root.addEventListener('click', onClick);
    els.pages.addEventListener('scroll', onPagesScroll, { passive: true });
    els.scroll.addEventListener('scroll', () => els.app.classList.toggle('scrolled', els.scroll.scrollTop > 36), { passive: true });
    els.searchInput.addEventListener('input', () => renderResults(els.searchInput.value));
    els.searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && results[0]) { e.preventDefault(); closeSearch(); activateResult(results[0], go); }
    });
    bindHomeBar();
    addEventListener('popstate', route);
    addEventListener('keydown', onKey);

    // Make sure there is a "home" entry beneath any deep link, so Back/Home work.
    const target = parsePath(location.hash);
    stack = ['/'];
    if (depth() === 0 && target.app && Apps.get(target.app)) {
      history.replaceState({ nDepth: 0 }, '', '#/');
      const trail = target.sub ? ['/' + target.app, toPath(target)] : [toPath(target)];
      trail.forEach((p, i) => {
        history.pushState({ nDepth: i + 1 }, '', '#' + p);
        stack[i + 1] = p;
      });
    } else if (depth() === 0) {
      history.replaceState({ nDepth: 0 }, '', location.hash || '#/');
    }
    lastDepth = depth();
    state = { app: null, sub: null };
    route();
  }

  function unmount() {
    clearInterval(clockTimer);
    removeEventListener('popstate', route);
    removeEventListener('keydown', onKey);
    cleanupView?.();
    cleanupView = null;
    if (root) root.innerHTML = '';
    root = null;
    els = {};
    state = { app: null, sub: null };
  }

  window.MobileShell = { mount, unmount };
})();
