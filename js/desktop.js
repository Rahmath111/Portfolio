/* Desktop shell: menu bar, desktop widgets & icons, draggable/resizable
   windows, a magnifying dock, Spotlight-style search and notifications. */
(() => {
  const { $, $$, esc, appIcon, fmtTime, parsePath, toPath, search, resultsHTML, activateResult, reducedMotion, settings, modKey, toast } = Core;
  const D = window.PORTFOLIO;
  const P = D.profile;

  const MENUBAR = 30;
  const DOCK_SPACE = 96;
  const MIN_W = 420;
  const MIN_H = 300;

  const DOCK_LINKS = [
    { label: 'GitHub', icon: 'fa-brands fa-github', colors: ['#6b7280', '#111827'], href: P.github },
    { label: 'LinkedIn', icon: 'fa-brands fa-linkedin-in', colors: ['#38bdf8', '#0a66c2'], href: P.linkedin },
    { label: 'Mail', icon: 'fa-solid fa-envelope', colors: ['#60a5fa', '#2563eb'], href: 'mailto:' + P.email }
  ];

  let root = null;
  let els = {};
  const windows = new Map();
  let z = 10;
  let focused = null;
  let cascade = 0;
  let clockTimer = null;
  let openMenuName = null;
  let menuItems = [];
  let spot = { results: [], index: 0 };
  let unsubTheme = null;
  let notifTimer = null;

  const ctxFor = (w) => ({ mode: 'desktop', go: (p) => go(p), close: () => closeWindow(w) });

  /* ---------------- template ---------------- */
  function template() {
    return `
    <div class="mac">
      <div class="wallpaper" aria-hidden="true"></div>

      <header class="mb" aria-label="Menu bar">
        <nav class="mb-left">
          <button class="mb-item mb-logo" type="button" data-menu="system" aria-label="Portfolio menu"><span class="monogram">N</span></button>
          <button class="mb-item mb-app" type="button" data-menu="app">${esc(P.firstName)}</button>
          <button class="mb-item" type="button" data-menu="file">File</button>
          <button class="mb-item" type="button" data-menu="view">View</button>
          <button class="mb-item" type="button" data-menu="go">Go</button>
          <button class="mb-item" type="button" data-menu="help">Help</button>
        </nav>
        <div class="mb-right">
          ${P.available ? '<button class="mb-item mb-open" type="button" data-go="/contact"><span class="live-dot"></span>Open to work</button>' : ''}
          <button class="mb-item" type="button" data-action="theme" aria-label="Toggle dark mode"><i class="fa-solid fa-circle-half-stroke" aria-hidden="true"></i></button>
          <button class="mb-item" type="button" data-action="spotlight" aria-label="Search (${modKey} K)"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i></button>
          <span class="mb-item mb-static" aria-hidden="true"><i class="fa-solid fa-wifi"></i></span>
          <span class="mb-item mb-static mb-clock" data-clock></span>
        </div>
      </header>

      <div class="desk">
        <aside class="desk-widgets" aria-label="Widgets">
          <button class="widget widget-profile" type="button" data-go="/about" aria-label="About ${esc(P.name)}">
            <img src="${P.photo}" alt="" />
            <span class="widget-profile-text"><strong>${esc(P.name)}</strong><span>${esc(P.role)}</span></span>
          </button>
          <button class="widget widget-now" type="button" data-go="/projects/${P.now.project}">
            <span class="widget-day"><span data-weekday></span><strong data-daynum></strong></span>
            <span class="widget-now-text"><span class="widget-label">Now</span><strong>${esc(P.now.text)}</strong><span>${esc(P.now.org)}</span></span>
          </button>
          <div class="widget widget-wide widget-stack">
            <span class="widget-label">Core stack</span>
            <div class="stack-icons">
              ${D.skills.core.map((s) => `<span class="stack-icon"><i class="${s.icon}" aria-hidden="true"></i><small>${esc(s.name)}</small></span>`).join('')}
            </div>
          </div>
        </aside>

        <div class="desk-icons">
          <button class="desk-icon" type="button" data-open="/resume"><span class="file-icon"><span>PDF</span></span><span class="desk-label">Résumé.pdf</span></button>
          <button class="desk-icon" type="button" data-open="/projects"><span class="folder-icon" aria-hidden="true"></span><span class="desk-label">Projects</span></button>
          <button class="desk-icon" type="button" data-open="/contact"><span class="file-icon vcf"><i class="fa-solid fa-address-card" aria-hidden="true"></i></span><span class="desk-label">Contact.vcf</span></button>
          <button class="desk-icon" type="button" data-open="/terminal"><span class="desk-app">${appIcon(['#4b5563', '#111827'], 'fa-solid fa-terminal')}</span><span class="desk-label">Terminal</span></button>
        </div>

        <div class="desk-windows"></div>
      </div>

      <nav class="dock" aria-label="Dock">
        <div class="dock-inner">
          ${Apps.list.map((a) => `
            <button class="dock-item" type="button" data-dock-app="${a.id}" aria-label="${esc(a.name)}">
              <span class="dock-tip">${esc(a.name)}</span>${appIcon(a.colors, a.icon)}<span class="dock-dot"></span>
            </button>`).join('')}
          <span class="dock-sep" aria-hidden="true"></span>
          ${DOCK_LINKS.map((l) => `
            <a class="dock-item" href="${l.href}" ${l.href.startsWith('http') ? 'target="_blank" rel="noopener"' : ''} aria-label="${l.label}">
              <span class="dock-tip">${l.label}</span>${appIcon(l.colors, l.icon)}
            </a>`).join('')}
        </div>
      </nav>

      <div class="menu-dropdown" role="menu" hidden></div>

      <div class="spotlight" hidden>
        <div class="spotlight-panel" role="dialog" aria-label="Search">
          <label class="spotlight-field">
            <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
            <input type="text" placeholder="Search projects, skills, experience…" aria-label="Search the portfolio" autocomplete="off" spellcheck="false" />
            <kbd>esc</kbd>
          </label>
          <div class="spotlight-results"></div>
        </div>
      </div>

      <aside class="notif" hidden role="status">
        <span class="monogram lg">N</span>
        <div><strong>Welcome to ${esc(P.firstName)}’s portfolio</strong><p>Open apps from the Dock, drag windows around, or press <kbd>${modKey}</kbd> <kbd>K</kbd> to search everything.</p></div>
        <button class="notif-close" type="button" aria-label="Dismiss"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
      </aside>
    </div>`;
  }

  /* ---------------- clock ---------------- */
  function tick() {
    const now = new Date();
    const date = now.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
    els.clock.textContent = `${date}  ${fmtTime(now)}`;
    $('[data-weekday]', root).textContent = now.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
    $('[data-daynum]', root).textContent = now.getDate();
  }

  /* ---------------- geometry ---------------- */
  const viewport = () => ({ w: innerWidth, h: innerHeight });
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  function maxRect() {
    const { w, h } = viewport();
    return { left: 8, top: MENUBAR + 8, width: w - 16, height: h - MENUBAR - 8 - DOCK_SPACE };
  }
  function initialRect(app) {
    const { w: vw, h: vh } = viewport();
    const availH = vh - MENUBAR - DOCK_SPACE - 24;
    const width = clamp(app.size[0], MIN_W, vw - 48);
    const height = clamp(app.size[1], MIN_H, availH);
    const offset = (cascade++ % 6) * 28;
    const widgetsVisible = vw >= 1280;
    const areaLeft = widgetsVisible ? 380 : 0;
    const areaRight = vw - (vw >= 1180 ? 110 : 0);
    let left = areaLeft + (areaRight - areaLeft - width) / 2;
    if (left < 16) left = (vw - width) / 2;
    const top = MENUBAR + Math.max(12, (availH - height) / 2) + offset * 0.6;
    const maxTop = Math.max(MENUBAR + 8, vh - DOCK_SPACE - 8 - height);
    return { left: clamp(left + offset, 8, vw - width - 8), top: clamp(top, MENUBAR + 8, maxTop), width, height };
  }
  function applyRect(el, r) {
    Object.assign(el.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  }
  const rectOf = (el) => ({ left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight });

  /* ---------------- windows ---------------- */
  function go(path) {
    const { app, sub } = parsePath(path);
    if (!app || !Apps.get(app)) return;
    closeMenu();
    openWindow(app, sub);
  }

  function openWindow(appId, sub = null) {
    let w = windows.get(appId);
    if (w) {
      if (w.minimized) restore(w);
      if (sub !== w.sub) setView(w, sub, sub && !w.sub ? 'forward' : !sub && w.sub ? 'back' : 'forward');
      focus(w);
      return w;
    }
    const app = Apps.get(appId);
    const el = document.createElement('section');
    el.className = 'win';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', app.name);
    el.tabIndex = -1;
    el.innerHTML = `
      <header class="win-bar">
        <div class="traffic">
          <button class="tl tl-close" type="button" data-win="close" aria-label="Close ${esc(app.name)}"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
          <button class="tl tl-min" type="button" data-win="min" aria-label="Minimize"><i class="fa-solid fa-minus" aria-hidden="true"></i></button>
          <button class="tl tl-zoom" type="button" data-win="zoom" aria-label="Zoom"><i class="fa-solid fa-plus" aria-hidden="true"></i></button>
        </div>
        <button class="win-back" type="button" hidden aria-label="Back"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button>
        <h2 class="win-title"></h2>
      </header>
      <div class="win-body"><div class="app-view"></div></div>
      <div class="win-resize" aria-hidden="true"></div>`;
    applyRect(el, initialRect(app));
    els.windows.append(el);

    w = {
      id: appId, app, el, sub: null, minimized: false, maximized: false, prevRect: null, cleanup: null,
      body: $('.win-body', el), view: $('.app-view', el), title: $('.win-title', el), back: $('.win-back', el)
    };
    windows.set(appId, w);
    bindWindow(w);
    setView(w, sub, null);
    focus(w);
    updateDock();
    if (!reducedMotion()) {
      el.animate([{ transform: 'scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' });
      const dockIcon = $(`[data-dock-app="${appId}"] .app-icon`, root);
      dockIcon?.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-14px)' }, { transform: 'translateY(0)' }], { duration: 480, easing: 'ease-out' });
    }
    return w;
  }

  function setView(w, sub, direction) {
    const view = Apps.view(w.id, sub);
    w.cleanup?.();
    w.cleanup = null;
    w.sub = sub;
    w.title.textContent = view.title;
    w.back.hidden = !view.parent;
    if (view.parent) w.back.dataset.go = view.parent;
    w.view.innerHTML = view.html;
    w.body.scrollTop = 0;
    const cleanup = view.mount?.(w.view, ctxFor(w));
    if (typeof cleanup === 'function') w.cleanup = cleanup;
    if (focused === w) syncHash();
    if (direction && !reducedMotion()) {
      const dx = direction === 'forward' ? 36 : -36;
      w.view.animate([{ transform: `translateX(${dx}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
  }

  function syncHash() {
    const path = focused ? toPath({ app: focused.id, sub: focused.sub }) : '/';
    history.replaceState(null, '', '#' + path);
  }

  function focus(w) {
    if (!w) {
      focused = null;
      windows.forEach((x) => x.el.classList.remove('focused'));
      els.appName.textContent = P.firstName;
      syncHash();
      return;
    }
    focused = w;
    w.el.style.zIndex = ++z;
    windows.forEach((x) => x.el.classList.toggle('focused', x === w));
    els.appName.textContent = w.app.name;
    syncHash();
  }

  function focusTopmost() {
    const visible = [...windows.values()].filter((x) => !x.minimized).sort((a, b) => b.el.style.zIndex - a.el.style.zIndex);
    focus(visible[0] || null);
  }

  function closeWindow(w) {
    if (!w || !windows.has(w.id)) return;
    windows.delete(w.id);
    w.cleanup?.();
    const done = () => w.el.remove();
    if (reducedMotion()) done();
    else w.el.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(.95)', opacity: 0 }], { duration: 160, easing: 'ease-in' }).onfinish = done;
    if (focused === w) focusTopmost();
    updateDock();
  }

  function genieFrames(w) {
    const icon = $(`[data-dock-app="${w.id}"]`, root).getBoundingClientRect();
    const r = w.el.getBoundingClientRect();
    const tx = icon.left + icon.width / 2 - (r.left + r.width / 2);
    const ty = icon.top + icon.height / 2 - (r.top + r.height / 2);
    const s = icon.width / r.width;
    return [{ transform: 'none', opacity: 1 }, { transform: `translate(${tx}px, ${ty}px) scale(${s})`, opacity: 0.2 }];
  }

  function minimize(w) {
    if (w.minimized) return;
    w.minimized = true;
    const done = () => w.el.classList.add('is-minimized');
    if (reducedMotion()) done();
    else w.el.animate(genieFrames(w), { duration: 380, easing: 'cubic-bezier(.5,0,.75,0)' }).onfinish = done;
    if (focused === w) focusTopmost();
    updateDock();
  }

  function restore(w) {
    w.minimized = false;
    w.el.classList.remove('is-minimized');
    if (!reducedMotion()) w.el.animate(genieFrames(w).reverse(), { duration: 360, easing: 'cubic-bezier(.25,1,.5,1)' });
    updateDock();
  }

  function toggleZoom(w) {
    w.el.classList.add('animating');
    if (w.maximized) {
      applyRect(w.el, w.prevRect);
      w.maximized = false;
    } else {
      w.prevRect = rectOf(w.el);
      applyRect(w.el, maxRect());
      w.maximized = true;
    }
    w.el.classList.toggle('maximized', w.maximized);
    setTimeout(() => w.el.classList.remove('animating'), 260);
  }

  function bindWindow(w) {
    const { el } = w;
    el.addEventListener('pointerdown', () => focused !== w && focus(w), true);

    el.querySelector('.traffic').addEventListener('click', (e) => {
      const action = e.target.closest('[data-win]')?.dataset.win;
      if (action === 'close') closeWindow(w);
      if (action === 'min') minimize(w);
      if (action === 'zoom') toggleZoom(w);
    });

    const bar = $('.win-bar', el);
    bar.addEventListener('dblclick', (e) => { if (!e.target.closest('button')) toggleZoom(w); });
    bar.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('button') || w.maximized) return;
      const start = { x: e.clientX, y: e.clientY, left: el.offsetLeft, top: el.offsetTop };
      bar.setPointerCapture(e.pointerId);
      el.classList.add('dragging');
      const move = (ev) => {
        const { w: vw, h: vh } = viewport();
        el.style.left = clamp(start.left + ev.clientX - start.x, 80 - el.offsetWidth, vw - 80) + 'px';
        el.style.top = clamp(start.top + ev.clientY - start.y, MENUBAR, vh - 60) + 'px';
      };
      const up = () => {
        el.classList.remove('dragging');
        bar.removeEventListener('pointermove', move);
        bar.removeEventListener('pointerup', up);
        bar.removeEventListener('pointercancel', up);
      };
      bar.addEventListener('pointermove', move);
      bar.addEventListener('pointerup', up);
      bar.addEventListener('pointercancel', up);
    });

    const grip = $('.win-resize', el);
    grip.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const start = { x: e.clientX, y: e.clientY, w: el.offsetWidth, h: el.offsetHeight };
      grip.setPointerCapture(e.pointerId);
      el.classList.add('dragging');
      const move = (ev) => {
        const { w: vw, h: vh } = viewport();
        el.style.width = clamp(start.w + ev.clientX - start.x, MIN_W, vw - el.offsetLeft - 4) + 'px';
        el.style.height = clamp(start.h + ev.clientY - start.y, MIN_H, vh - el.offsetTop - 4) + 'px';
        w.maximized = false;
        el.classList.remove('maximized');
      };
      const up = () => {
        el.classList.remove('dragging');
        grip.removeEventListener('pointermove', move);
        grip.removeEventListener('pointerup', up);
      };
      grip.addEventListener('pointermove', move);
      grip.addEventListener('pointerup', up);
    });
  }

  function keepWindowsInView() {
    const { w: vw, h: vh } = viewport();
    windows.forEach((w) => {
      if (w.maximized) return applyRect(w.el, maxRect());
      const r = rectOf(w.el);
      r.width = Math.min(r.width, vw - 16);
      r.height = Math.min(r.height, vh - MENUBAR - DOCK_SPACE);
      r.left = clamp(r.left, 8 - r.width + 80, vw - 80);
      r.top = clamp(r.top, MENUBAR, vh - 60);
      applyRect(w.el, r);
    });
  }

  /* ---------------- dock ---------------- */
  function updateDock() {
    $$('[data-dock-app]', root).forEach((b) => b.classList.toggle('running', windows.has(b.dataset.dockApp)));
  }

  function bindDock() {
    const inner = $('.dock-inner', root);
    const items = $$('.dock-item', inner);
    const BASE = 50;
    const MAX = 78;
    const RANGE = 150;
    let centers = [];
    inner.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || reducedMotion()) return;
      centers = items.map((i) => { const r = i.getBoundingClientRect(); return r.left + r.width / 2; });
    });
    inner.addEventListener('pointermove', (e) => {
      if (!centers.length) return;
      items.forEach((item, i) => {
        const d = Math.abs(e.clientX - centers[i]);
        const f = Math.max(0, 1 - (d / RANGE) ** 2);
        item.style.setProperty('--size', BASE + (MAX - BASE) * f + 'px');
      });
    });
    inner.addEventListener('pointerleave', () => {
      centers = [];
      items.forEach((item) => item.style.removeProperty('--size'));
    });
    inner.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-dock-app]');
      if (!btn) return;
      const w = windows.get(btn.dataset.dockApp);
      if (!w) return openWindow(btn.dataset.dockApp);
      if (w.minimized) restore(w);
      focus(w);
    });
  }

  /* ---------------- menus ---------------- */
  function menuDefs() {
    const a = settings.appearance;
    const sep = { sep: true };
    return {
      system: [
        { label: 'About This Portfolio', go: '/about' }, sep,
        { label: 'Settings…', go: '/settings' }, sep,
        { label: 'Download Résumé', href: P.resume, download: true },
        { label: `Contact ${P.firstName}…`, go: '/contact' }
      ],
      app: [
        { label: `About ${P.firstName}`, go: '/about' }, sep,
        { label: 'Minimize Window', action: () => focused && minimize(focused), disabled: !focused },
        { label: 'Close Window', action: () => focused && closeWindow(focused), disabled: !focused },
        { label: 'Close All Windows', action: () => [...windows.values()].forEach(closeWindow), disabled: !windows.size }
      ],
      file: [
        { label: 'Open Projects', go: '/projects' },
        { label: 'New Terminal', go: '/terminal' }, sep,
        { label: 'Download Résumé (PDF)', href: P.resume, download: true }
      ],
      view: [
        { label: 'Light', check: a === 'light', action: () => (settings.appearance = 'light') },
        { label: 'Dark', check: a === 'dark', action: () => (settings.appearance = 'dark') },
        { label: 'Match System', check: a === 'auto', action: () => (settings.appearance = 'auto') }, sep,
        { label: document.fullscreenElement ? 'Exit Full Screen' : 'Enter Full Screen', action: toggleFullscreen, disabled: !document.fullscreenEnabled }
      ],
      go: [
        ...Apps.list.map((x) => ({ label: x.name, go: '/' + x.id, icon: x })), sep,
        ...D.projects.map((p) => ({ label: p.name, go: '/projects/' + p.id, icon: p }))
      ],
      help: [
        { label: 'Search…', shortcut: `${modKey}K`, action: openSpotlight },
        { label: 'Keyboard Shortcuts', action: () => toast(`${modKey}K search · Esc close · double-click a title bar to zoom`, 'fa-solid fa-keyboard') }, sep,
        { label: 'View Source on GitHub', href: P.source }
      ]
    };
  }

  function openMenu(name, anchor) {
    openMenuName = name;
    menuItems = menuDefs()[name];
    $$('.mb-item[data-menu]', root).forEach((b) => b.classList.toggle('active', b.dataset.menu === name));
    els.menu.innerHTML = menuItems.map((item, i) => {
      if (item.sep) return '<div class="menu-sep" role="separator"></div>';
      const icon = item.icon ? appIcon(item.icon.colors, item.icon.icon, 'xxs') : item.check !== undefined ? `<i class="fa-solid fa-check menu-check ${item.check ? '' : 'invisible'}" aria-hidden="true"></i>` : '';
      return `<button class="menu-item" type="button" role="menuitem" data-index="${i}" ${item.disabled ? 'disabled' : ''}>
        ${icon}<span>${esc(item.label)}</span>${item.shortcut ? `<kbd>${esc(item.shortcut)}</kbd>` : ''}</button>`;
    }).join('');
    els.menu.style.left = Math.min(anchor.getBoundingClientRect().left, innerWidth - 260) + 'px';
    els.menu.hidden = false;
  }

  function closeMenu() {
    if (!openMenuName) return;
    openMenuName = null;
    els.menu.hidden = true;
    $$('.mb-item.active', root).forEach((b) => b.classList.remove('active'));
  }

  function runMenuItem(item) {
    closeMenu();
    if (item.go) return go(item.go);
    if (item.action) return item.action();
    if (item.href) {
      const a = document.createElement('a');
      a.href = item.href;
      if (item.download) a.download = '';
      else { a.target = '_blank'; a.rel = 'noopener'; }
      a.click();
    }
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
  }

  /* ---------------- spotlight ---------------- */
  function openSpotlight() {
    closeMenu();
    els.spot.hidden = false;
    els.spotInput.value = '';
    renderSpot('');
    requestAnimationFrame(() => els.spot.classList.add('show'));
    els.spotInput.focus();
  }
  function closeSpotlight() {
    if (els.spot.hidden) return;
    els.spot.classList.remove('show');
    els.spot.hidden = true;
  }
  function renderSpot(q) {
    spot.results = search(q);
    spot.index = 0;
    els.spotResults.innerHTML = resultsHTML(spot.results);
    highlightSpot();
  }
  function highlightSpot() {
    $$('.search-result', els.spotResults).forEach((b) => {
      const on = +b.dataset.index === spot.index;
      b.classList.toggle('selected', on);
      if (on) b.scrollIntoView({ block: 'nearest' });
    });
  }
  function chooseSpot(i) {
    const r = spot.results[i];
    if (!r) return;
    closeSpotlight();
    activateResult(r, go);
  }

  /* ---------------- notification ---------------- */
  function showWelcome() {
    els.notif.hidden = false;
    requestAnimationFrame(() => els.notif.classList.add('show'));
    notifTimer = setTimeout(hideWelcome, 9000);
  }
  function hideWelcome() {
    clearTimeout(notifTimer);
    els.notif.classList.remove('show');
    setTimeout(() => els.notif && (els.notif.hidden = true), 400);
  }

  /* ---------------- events ---------------- */
  function onClick(e) {
    const menuBtn = e.target.closest('.mb-item[data-menu]');
    if (menuBtn) return openMenuName === menuBtn.dataset.menu ? closeMenu() : openMenu(menuBtn.dataset.menu, menuBtn);
    const item = e.target.closest('.menu-item');
    if (item) return runMenuItem(menuItems[+item.dataset.index]);
    const goEl = e.target.closest('[data-go]');
    if (goEl) { e.preventDefault(); return go(goEl.dataset.go); }
    const action = e.target.closest('[data-action]')?.dataset.action;
    if (action === 'theme') return settings.toggleTheme();
    if (action === 'spotlight') return openSpotlight();
    const result = e.target.closest('.search-result');
    if (result) return chooseSpot(+result.dataset.index);
    if (e.target === els.spot) return closeSpotlight();
    if (e.target.closest('.notif-close')) return hideWelcome();
    const deskIcon = e.target.closest('.desk-icon');
    $$('.desk-icon.selected', root).forEach((d) => d !== deskIcon && d.classList.remove('selected'));
    if (deskIcon) {
      deskIcon.classList.add('selected');
      if (e.detail === 0 || e.pointerType === 'touch') go(deskIcon.dataset.open);
      return;
    }
    if (e.target.closest('.desk') && !e.target.closest('.win, .widget')) focus(null);
  }

  function onDblClick(e) {
    const deskIcon = e.target.closest('.desk-icon');
    if (deskIcon) go(deskIcon.dataset.open);
  }

  function onPointerDown(e) {
    if (openMenuName && !e.target.closest('.menu-dropdown, .mb-item[data-menu]')) closeMenu();
  }

  function onPointerOver(e) {
    const menuBtn = e.target.closest('.mb-item[data-menu]');
    if (openMenuName && menuBtn && menuBtn.dataset.menu !== openMenuName) openMenu(menuBtn.dataset.menu, menuBtn);
  }

  function onKey(e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      return els.spot.hidden ? openSpotlight() : closeSpotlight();
    }
    const typing = /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName);
    if (e.key === '/' && !typing && els.spot.hidden) { e.preventDefault(); return openSpotlight(); }
    if (!els.spot.hidden) {
      if (e.key === 'Escape') return closeSpotlight();
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const n = spot.results.length;
        if (n) spot.index = (spot.index + (e.key === 'ArrowDown' ? 1 : -1) + n) % n;
        return highlightSpot();
      }
      if (e.key === 'Enter') { e.preventDefault(); return chooseSpot(spot.index); }
      return;
    }
    if (e.key === 'Escape') {
      if (openMenuName) return closeMenu();
      if (!els.notif.hidden) return hideWelcome();
    }
  }

  function onHashChange() {
    const { app, sub } = parsePath(location.hash);
    if (app && Apps.get(app)) openWindow(app, sub);
  }

  /* ---------------- lifecycle ---------------- */
  function mount(container, { welcome = true } = {}) {
    root = container;
    root.innerHTML = template();
    els = {
      windows: $('.desk-windows', root), appName: $('.mb-app', root), clock: $('[data-clock]', root),
      menu: $('.menu-dropdown', root), spot: $('.spotlight', root), spotInput: $('.spotlight input', root),
      spotResults: $('.spotlight-results', root), notif: $('.notif', root)
    };
    tick();
    clockTimer = setInterval(tick, 15000);
    bindDock();

    root.addEventListener('click', onClick);
    root.addEventListener('dblclick', onDblClick);
    root.addEventListener('pointerdown', onPointerDown);
    root.addEventListener('pointerover', onPointerOver);
    els.spotInput.addEventListener('input', () => renderSpot(els.spotInput.value));
    addEventListener('keydown', onKey);
    addEventListener('resize', keepWindowsInView);
    addEventListener('hashchange', onHashChange);
    unsubTheme = settings.onChange(() => openMenuName === 'view' && openMenu('view', $('[data-menu="view"]', root)));

    const { app, sub } = parsePath(location.hash);
    if (app && Apps.get(app)) openWindow(app, sub);
    else openWindow('about');
    if (welcome) setTimeout(showWelcome, 700);
  }

  function unmount() {
    clearInterval(clockTimer);
    clearTimeout(notifTimer);
    removeEventListener('keydown', onKey);
    removeEventListener('resize', keepWindowsInView);
    removeEventListener('hashchange', onHashChange);
    unsubTheme?.();
    windows.forEach((w) => w.cleanup?.());
    windows.clear();
    focused = null;
    openMenuName = null;
    cascade = 0;
    if (root) root.innerHTML = '';
    root = null;
    els = {};
  }

  window.DesktopShell = { mount, unmount };
})();
