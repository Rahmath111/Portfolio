/* Shared helpers used by both the desktop and mobile shells. */
(() => {
  const D = window.PORTFOLIO;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (value) =>
    String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const h = (html) => {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  };

  const isMac = /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);
  const modKey = isMac ? '⌘' : 'Ctrl';
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- settings & theme ---------- */
  const store = {
    get(key, fallback) {
      try { return localStorage.getItem('nisha.' + key) ?? fallback; } catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem('nisha.' + key, value); } catch { /* private mode */ }
    }
  };

  const themeListeners = new Set();
  const darkQuery = matchMedia('(prefers-color-scheme: dark)');

  function applyTheme() {
    const appearance = store.get('appearance', 'auto');
    const theme = appearance === 'auto' ? (darkQuery.matches ? 'dark' : 'light') : appearance;
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.dataset.wallpaper = store.get('wallpaper', 'aurora');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#0b0b12' : '#eef0ff';
    themeListeners.forEach((fn) => fn(theme));
  }

  const settings = {
    get appearance() { return store.get('appearance', 'auto'); },
    set appearance(v) { store.set('appearance', v); applyTheme(); },
    get wallpaper() { return store.get('wallpaper', 'aurora'); },
    set wallpaper(v) { store.set('wallpaper', v); applyTheme(); },
    get theme() { return document.documentElement.dataset.theme; },
    toggleTheme() { this.appearance = this.theme === 'dark' ? 'light' : 'dark'; },
    onChange(fn) { themeListeners.add(fn); return () => themeListeners.delete(fn); }
  };
  darkQuery.addEventListener('change', applyTheme);
  applyTheme();

  /* ---------- routing helpers ---------- */
  function parsePath(path) {
    const parts = String(path || '').replace(/^#?\/?/, '').split('/').filter(Boolean);
    return { app: parts[0] || null, sub: parts[1] || null };
  }
  const toPath = ({ app, sub }) => (app ? `/${app}${sub ? '/' + sub : ''}` : '/');

  /* ---------- small UI helpers ---------- */
  const appIcon = (colors, icon, cls = '') =>
    `<span class="app-icon ${cls}" style="--c1:${colors[0]};--c2:${colors[1]}"><i class="${icon}" aria-hidden="true"></i></span>`;

  const fmtTime = (d = new Date()) => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  let toastTimer;
  function toast(message, icon = 'fa-solid fa-circle-check') {
    let el = $('.toast');
    if (!el) {
      el = h('<div class="toast" role="status" aria-live="polite"></div>');
      document.body.append(el);
    }
    el.innerHTML = `<i class="${icon}" aria-hidden="true"></i><span>${esc(message)}</span>`;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  async function copyText(text, label = 'Copied') {
    try {
      await navigator.clipboard.writeText(text);
      toast(label);
    } catch {
      toast('Could not copy — ' + text, 'fa-solid fa-circle-exclamation');
    }
  }

  /* ---------- search (Spotlight on desktop, Search on mobile) ---------- */
  let index = null;
  function buildIndex() {
    const entries = [];
    const p = D.profile;
    (window.Apps?.list || []).forEach((app) =>
      entries.push({ kind: 'Apps', title: app.name, subtitle: app.blurb, icon: app.icon, colors: app.colors, path: '/' + app.id, keywords: app.keywords || '' })
    );
    D.projects.forEach((pr) =>
      entries.push({
        kind: 'Projects', title: pr.name, subtitle: pr.tagline, icon: pr.icon, colors: pr.colors, path: '/projects/' + pr.id,
        keywords: [pr.org, pr.domain, pr.summary, ...pr.stack, ...pr.features].join(' ')
      })
    );
    const STORES = {
      web: ['Website', 'fa-solid fa-globe', 'live site web'],
      android: ['Google Play', 'fa-brands fa-google-play', 'android play store app'],
      ios: ['App Store', 'fa-brands fa-app-store-ios', 'ios iphone apple app']
    };
    D.projects.forEach((pr) =>
      Object.entries(pr.links || {}).forEach(([k, url]) => {
        if (!STORES[k]) return;
        const [label, icon, words] = STORES[k];
        entries.push({
          kind: 'Live links', title: `${pr.name} · ${label}`, subtitle: url.replace(/^https?:\/\/(www\.)?/, '').replace(/[/?].*$/, ''),
          icon, colors: pr.colors, href: url, keywords: `${words} ${pr.domain} open download`
        });
      })
    );
    D.experience.forEach((x) =>
      entries.push({
        kind: 'Experience', title: x.role, subtitle: `${x.company} · ${x.period}`, icon: 'fa-solid fa-briefcase', colors: ['#fdba74', '#f97316'],
        path: '/experience', keywords: [x.company, x.location, ...x.tags, ...x.points].join(' ')
      })
    );
    const allSkills = [...new Set(D.skills.groups.flatMap((g) => g.items))];
    allSkills.forEach((skill) => {
      const norm = (s) => s.toLowerCase().replace(/\s*\(.*\)$/, '').replace(/\.js$/, '');
      const used = D.projects.filter((pr) => pr.stack.some((s) => norm(s) === norm(skill)));
      entries.push({
        kind: 'Skills', title: skill,
        subtitle: used.length ? 'Used in ' + used.map((u) => u.name).join(', ') : D.skills.groups.find((g) => g.items.includes(skill)).name,
        icon: 'fa-solid fa-code', colors: ['#4ade80', '#16a34a'],
        path: used.length === 1 ? '/projects/' + used[0].id : '/skills', keywords: ''
      });
    });
    entries.push(
      { kind: 'Actions', title: 'Email Nisha', subtitle: p.email, icon: 'fa-solid fa-envelope', colors: ['#60a5fa', '#2563eb'], href: 'mailto:' + p.email, keywords: 'contact mail hire' },
      { kind: 'Actions', title: 'Download résumé', subtitle: 'PDF', icon: 'fa-solid fa-file-arrow-down', colors: ['#f87171', '#dc2626'], href: p.resume, download: true, keywords: 'cv resume' },
      { kind: 'Actions', title: 'LinkedIn', subtitle: p.linkedinHandle, icon: 'fa-brands fa-linkedin-in', colors: ['#38bdf8', '#0a66c2'], href: p.linkedin, keywords: 'social' },
      { kind: 'Actions', title: 'GitHub', subtitle: p.githubHandle, icon: 'fa-brands fa-github', colors: ['#6b7280', '#111827'], href: p.github, keywords: 'code source repos' }
    );
    return entries;
  }

  function search(query) {
    index ||= buildIndex();
    const q = query.trim().toLowerCase();
    if (!q) return index.filter((e) => e.kind === 'Apps');
    const tokens = q.split(/\s+/);
    return index
      .map((e) => {
        const title = e.title.toLowerCase();
        const hay = `${title} ${(e.subtitle || '').toLowerCase()} ${e.keywords.toLowerCase()}`;
        if (!tokens.every((t) => hay.includes(t))) return null;
        let score = 10;
        if (title.startsWith(q)) score = 100;
        else if (title.includes(q)) score = 60;
        else if ((e.subtitle || '').toLowerCase().includes(q)) score = 30;
        return { ...e, score };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12);
  }

  /* Render a result list shared by both shells. */
  function resultsHTML(results) {
    if (!results.length) return '<p class="search-empty">No results</p>';
    let html = '';
    let lastKind = '';
    results.forEach((r, i) => {
      if (r.kind !== lastKind) {
        html += `<p class="search-group">${esc(r.kind)}</p>`;
        lastKind = r.kind;
      }
      html += `<button class="search-result" type="button" data-index="${i}">
        ${appIcon(r.colors, r.icon, 'sm')}
        <span class="search-result-text"><strong>${esc(r.title)}</strong>${r.subtitle ? `<span>${esc(r.subtitle)}</span>` : ''}</span>
        <i class="fa-solid fa-arrow-turn-down fa-rotate-90 search-enter" aria-hidden="true"></i>
      </button>`;
    });
    return html;
  }

  /* Follow a search result: internal path → go(), external → open. */
  function activateResult(result, go) {
    if (result.path) return go(result.path);
    const a = document.createElement('a');
    a.href = result.href;
    if (result.download) a.download = '';
    else if (!result.href.startsWith('mailto:')) { a.target = '_blank'; a.rel = 'noopener'; }
    a.click();
  }

  window.Core = {
    $, $$, esc, h, isMac, modKey, reducedMotion, settings, parsePath, toPath,
    appIcon, fmtTime, toast, copyText, search, resultsHTML, activateResult
  };
})();
