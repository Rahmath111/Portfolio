/* App registry. Each app renders a "view" that both shells display:
   render(sub, ctx) → { title, html, parent?, mount?(root, ctx) }
   Links inside views use data-go="/app/sub" for in-portfolio navigation. */
(() => {
  const { esc, appIcon, copyText, settings } = Core;
  const D = window.PORTFOLIO;
  const P = D.profile;

  const chips = (items, cls = '') => `<div class="chips ${cls}">${items.map((t) => `<span class="chip">${esc(t)}</span>`).join('')}</div>`;
  const pageHead = (eyebrow, title, text = '') => `
    <header class="page-head">
      <p class="eyebrow">${esc(eyebrow)}</p>
      <h1 class="display">${title}</h1>
      ${text ? `<p class="lead">${esc(text)}</p>` : ''}
    </header>`;
  const project = (id) => D.projects.find((p) => p.id === id);

  /* ---------------- About ---------------- */
  function about() {
    return {
      title: 'About',
      html: `
      <div class="page about">
        <section class="about-hero">
          <div class="about-photo"><img src="${P.photo}" alt="Portrait of ${esc(P.name)}" width="960" height="1280" /></div>
          <div class="about-intro">
            ${P.available ? '<span class="status-pill"><span class="live-dot"></span>Open to opportunities</span>' : ''}
            <h1 class="display">${esc(P.name)}</h1>
            <p class="about-role">${esc(P.role)} <span aria-hidden="true">·</span> <span class="muted">${esc(P.location)}</span></p>
            <p class="about-headline">${esc(P.headline)}</p>
            <p class="muted">${esc(P.summary)}</p>
            <div class="btn-row">
              <button class="btn btn-primary" type="button" data-go="/projects"><i class="fa-solid fa-layer-group" aria-hidden="true"></i>View projects</button>
              <a class="btn" href="${P.resume}" download><i class="fa-solid fa-file-arrow-down" aria-hidden="true"></i>Résumé</a>
              <button class="btn" type="button" data-go="/contact"><i class="fa-solid fa-paper-plane" aria-hidden="true"></i>Contact</button>
            </div>
          </div>
        </section>

        <section class="stats" aria-label="At a glance">
          ${D.stats.map((s) => `<div class="stat"><strong>${esc(s.value)}</strong><span>${esc(s.label)}</span></div>`).join('')}
        </section>

        <h2 class="section-title">What I do</h2>
        <section class="feature-grid">
          ${D.focus.map((f) => `
            <article class="card feature">
              <span class="feature-icon"><i class="${f.icon}" aria-hidden="true"></i></span>
              <h3>${esc(f.title)}</h3>
              <p class="muted">${esc(f.text)}</p>
            </article>`).join('')}
        </section>

        <button class="card now-card" type="button" data-go="/projects/${P.now.project}">
          ${appIcon(project(P.now.project).colors, project(P.now.project).icon, 'md')}
          <span class="now-text"><span class="eyebrow">Right now</span><strong>${esc(P.now.text)}</strong><span class="muted">at ${esc(P.now.org)}</span></span>
          <i class="fa-solid fa-chevron-right muted" aria-hidden="true"></i>
        </button>
      </div>`
    };
  }

  /* ---------------- Experience ---------------- */
  function experience() {
    return {
      title: 'Experience',
      html: `
      <div class="page">
        ${pageHead('Experience', 'Thoughtful code.<br>Useful products.', 'Mobile apps, full-stack delivery, and systems built around real needs.')}
        <ol class="timeline">
          ${D.experience.map((x) => {
            const linked = x.project ? [x.project] : x.projects || [];
            return `
            <li class="tl-item ${x.current ? 'is-current' : ''}">
              <span class="tl-marker" aria-hidden="true"></span>
              <article class="card tl-card">
                <div class="tl-top">
                  <span class="period ${x.current ? 'period-current' : ''}">${x.current ? '<span class="live-dot"></span>' : ''}${esc(x.period)}</span>
                  <span class="muted small"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> ${esc(x.location)}</span>
                </div>
                <h3>${esc(x.role)}${x.type ? ` <span class="type-badge">${esc(x.type)}</span>` : ''}</h3>
                <p class="tl-company">${esc(x.company)}</p>
                ${x.highlight ? `<p class="callout"><i class="fa-solid fa-cube" aria-hidden="true"></i>${esc(x.highlight)}</p>` : ''}
                <ul class="bullets">${x.points.map((pt) => `<li>${esc(pt)}</li>`).join('')}</ul>
                ${chips(x.tags)}
                ${linked.length ? `<div class="tl-links">${linked.map((id) => {
                  const pr = project(id);
                  return `<button class="mini-link" type="button" data-go="/projects/${id}">${appIcon(pr.colors, pr.icon, 'xs')}${esc(pr.name)}<i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button>`;
                }).join('')}</div>` : ''}
              </article>
            </li>`;
          }).join('')}
        </ol>
      </div>`
    };
  }

  /* ---------------- Projects ---------------- */
  const LINK_TYPES = {
    web: { label: 'Visit website', icon: 'fa-solid fa-globe' },
    android: { label: 'Google Play', icon: 'fa-brands fa-google-play' },
    ios: { label: 'App Store', icon: 'fa-brands fa-app-store-ios' }
  };
  const liveLinks = (pr) => Object.keys(LINK_TYPES).filter((k) => pr.links?.[k]);
  const hostOf = (url) => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; } };

  function linkButtons(pr) {
    const keys = liveLinks(pr);
    if (!keys.length) return '';
    return `<div class="btn-row proj-links">${keys.map((k, i) => `
      <a class="btn ${i === 0 ? 'btn-primary' : ''}" href="${esc(pr.links[k])}" target="_blank" rel="noopener">
        <i class="${LINK_TYPES[k].icon}" aria-hidden="true"></i>${LINK_TYPES[k].label}</a>`).join('')}</div>`;
  }

  function phoneMock(pr) {
    if (pr.screenshots?.length) {
      return `<div class="shots">${pr.screenshots.map((src, i) => `
        <div class="device-phone"><img src="${src}" alt="${esc(pr.name)} screenshot ${i + 1}" loading="lazy" /></div>`).join('')}</div>`;
    }
    if (pr.kind === 'web') {
      return `
      <div class="device-browser" aria-hidden="true">
        <div class="browser-bar"><span></span><span></span><span></span><div class="browser-url">${esc(pr.links?.web ? hostOf(pr.links.web) : 'admin · dashboard')}</div></div>
        <div class="browser-body">
          <div class="mock-sidebar">${'<i></i>'.repeat(5)}</div>
          <div class="mock-main">
            <div class="mock-hero">${appIcon(pr.colors, pr.icon, 'sm')}<span class="mock-line w50 light"></span></div>
            <div class="mock-tiles">${'<div class="mock-tile"><span class="mock-line w40"></span><span class="mock-line w70"></span></div>'.repeat(3)}</div>
            <div class="mock-table">${'<div class="mock-row"><span class="mock-line w30"></span><span class="mock-line w60"></span></div>'.repeat(4)}</div>
          </div>
        </div>
      </div>`;
    }
    return `
      <div class="device-phone" aria-hidden="true">
        <div class="device-screen">
          <div class="mock-island"></div>
          <div class="mock-top"><span class="mock-line w40"></span><span class="mock-avatar"></span></div>
          <div class="mock-hero">${appIcon(pr.colors, pr.icon, 'sm')}<span class="mock-line w60 light"></span><span class="mock-line w40 light"></span></div>
          <div class="mock-tiles">${'<div class="mock-tile"><span class="mock-dot"></span><span class="mock-line w70"></span></div>'.repeat(2)}</div>
          <div class="mock-list">${'<div class="mock-row"><span class="mock-dot"></span><span class="mock-lines"><span class="mock-line w70"></span><span class="mock-line w40"></span></span></div>'.repeat(3)}</div>
          <div class="mock-tabbar">${'<i></i>'.repeat(4)}</div>
        </div>
      </div>`;
  }

  function projectsList() {
    return {
      title: 'Projects',
      html: `
      <div class="page">
        ${pageHead('Projects', 'Apps I’ve built', 'Mobile and web products shipped across FinTech, EdTech, commerce and healthcare education.')}
        <div class="proj-grid">
          ${D.projects.map((pr) => `
            <button class="proj-card" type="button" data-go="/projects/${pr.id}" style="--c1:${pr.colors[0]};--c2:${pr.colors[1]}">
              <span class="proj-card-art">${appIcon(pr.colors, pr.icon, 'lg')}${liveLinks(pr).length ? '<span class="live-badge"><span class="live-dot"></span>Live</span>' : ''}</span>
              <span class="proj-card-body">
                <span class="eyebrow">${esc(pr.org)} · ${esc(pr.period)}</span>
                <strong>${esc(pr.name)}</strong>
                <span class="muted">${esc(pr.tagline)}</span>
                ${chips(pr.stack.slice(0, 3), 'sm')}
              </span>
            </button>`).join('')}
        </div>
      </div>`
    };
  }

  function projectDetail(id) {
    const pr = project(id);
    if (!pr) return projectsList();
    const i = D.projects.indexOf(pr);
    const prev = D.projects[(i - 1 + D.projects.length) % D.projects.length];
    const next = D.projects[(i + 1) % D.projects.length];
    return {
      title: pr.name,
      parent: '/projects',
      parentTitle: 'Projects',
      html: `
      <div class="page project" style="--c1:${pr.colors[0]};--c2:${pr.colors[1]}">
        <header class="proj-hero">
          ${appIcon(pr.colors, pr.icon, 'xl')}
          <div>
            <p class="eyebrow">${esc(pr.org)} · ${esc(pr.period)}</p>
            <h1 class="display">${esc(pr.name)}</h1>
            <p class="lead">${esc(pr.tagline)}</p>
            ${chips([pr.platform || (pr.kind === 'web' ? 'Web platform' : 'Flutter mobile app'), pr.domain])}
            ${linkButtons(pr)}
          </div>
        </header>
        <div class="proj-layout">
          <div class="proj-visual">${phoneMock(pr)}</div>
          <div class="proj-info">
            <section class="card"><h3>Overview</h3><p class="muted">${esc(pr.summary)}</p></section>
            <section class="card"><h3>What I built</h3><ul class="bullets">${pr.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></section>
            <section class="card"><h3>Tech stack</h3>${chips(pr.stack)}</section>
          </div>
        </div>
        <nav class="pager" aria-label="More projects">
          <button class="pager-btn" type="button" data-go="/projects/${prev.id}"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i><span><small>Previous</small>${esc(prev.name)}</span></button>
          <button class="pager-btn next" type="button" data-go="/projects/${next.id}"><span><small>Next</small>${esc(next.name)}</span><i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button>
        </nav>
      </div>`
    };
  }

  /* ---------------- Skills ---------------- */
  function skills() {
    return {
      title: 'Skills',
      html: `
      <div class="page">
        ${pageHead('Skills', 'Tools I build with', 'Mobile and web, from design to deployment: the languages, frameworks and tools I ship real products with.')}
        <section class="core-stack">
          ${D.skills.core.map((s) => `<div class="core-tile"><i class="${s.icon}" aria-hidden="true"></i><span>${esc(s.name)}</span></div>`).join('')}
        </section>
        <section class="skill-groups">
          ${D.skills.groups.map((g) => `
            <article class="card">
              <h3><i class="${g.icon}" aria-hidden="true"></i>${esc(g.name)}</h3>
              ${chips(g.items)}
            </article>`).join('')}
        </section>
        <section class="card">
          <h3><i class="fa-solid fa-compass" aria-hidden="true"></i>Domains I’ve shipped in</h3>
          ${chips(D.skills.domains, 'accent')}
        </section>
      </div>`
    };
  }

  /* ---------------- Education ---------------- */
  function education() {
    return {
      title: 'Education',
      html: `
      <div class="page">
        ${pageHead('Education', 'Foundations')}
        ${D.education.map((e) => `
          <article class="card edu-card">
            ${appIcon(['#fde047', '#eab308'], 'fa-solid fa-graduation-cap', 'lg')}
            <div>
              <p class="eyebrow">${esc(e.period)}</p>
              <h3>${esc(e.degree)}</h3>
              <p class="muted">${esc(e.school)}</p>
              <span class="grade">${esc(e.grade)}</span>
            </div>
          </article>`).join('')}
      </div>`
    };
  }

  /* ---------------- Résumé ---------------- */
  function resume() {
    const rows = [
      ['Role', `${D.experience[0].role} · ${D.experience[0].company}`],
      ['Experience', '1+ year · 2 companies + 1 internship'],
      ['Education', `${D.education[0].degree} · ${D.education[0].grade}`],
      ['Core stack', D.skills.core.map((s) => s.name).join(', ')],
      ['Location', P.location]
    ];
    return {
      title: 'Résumé',
      html: `
      <div class="page">
        ${pageHead('Résumé', 'The one-page version')}
        <section class="card resume-card">
          <div class="paper" aria-hidden="true">
            <strong>${esc(P.name)}</strong><span>${esc(P.role)}</span>
            ${'<i></i>'.repeat(9)}
          </div>
          <div class="resume-actions">
            <h3>${esc(P.name)} — Résumé</h3>
            <p class="muted">Experience, projects, education and technical skills in a single PDF.</p>
            <div class="btn-row">
              <a class="btn btn-primary" href="${P.resume}" download><i class="fa-solid fa-file-arrow-down" aria-hidden="true"></i>Download PDF</a>
              <a class="btn" href="${P.resume}" target="_blank" rel="noopener"><i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>Open</a>
            </div>
          </div>
        </section>
        <h2 class="section-title">At a glance</h2>
        <div class="list-group">
          ${rows.map(([k, v]) => `<div class="list-row"><span class="list-label">${esc(k)}</span><span class="list-value">${esc(v)}</span></div>`).join('')}
        </div>
      </div>`
    };
  }

  /* ---------------- Contact ---------------- */
  function contact() {
    const row = (href, icon, colors, label, value, extra = '') => `
      <a class="list-row link" href="${href}" ${href.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}>
        ${appIcon(colors, icon, 'xs')}<span class="list-label">${label}</span><span class="list-value">${esc(value)}</span>${extra}
        <i class="fa-solid fa-chevron-right list-chevron" aria-hidden="true"></i>
      </a>`;
    return {
      title: 'Contact',
      html: `
      <div class="page">
        ${pageHead('Contact', 'Let’s build something', 'Open to software, mobile and web development roles and collaborations. The quickest way to reach me is email.')}
        <div class="list-group">
          ${row('mailto:' + P.email, 'fa-solid fa-envelope', ['#60a5fa', '#2563eb'], 'Email', P.email)}
          ${row(P.phoneHref, 'fa-solid fa-phone', ['#4ade80', '#16a34a'], 'Phone', P.phone)}
          ${row(P.linkedin, 'fa-brands fa-linkedin-in', ['#38bdf8', '#0a66c2'], 'LinkedIn', P.linkedinHandle)}
          ${row(P.github, 'fa-brands fa-github', ['#6b7280', '#111827'], 'GitHub', P.githubHandle)}
          <div class="list-row">${appIcon(['#fda4af', '#e11d48'], 'fa-solid fa-location-dot', 'xs')}<span class="list-label">Location</span><span class="list-value">${esc(P.location)}</span></div>
        </div>
        <button class="btn btn-block" type="button" data-copy-email><i class="fa-regular fa-copy" aria-hidden="true"></i>Copy email address</button>

        <h2 class="section-title">Send a message</h2>
        <form class="card compose" novalidate>
          <label><span>Your name</span><input name="name" autocomplete="name" placeholder="Jane from Acme" required /></label>
          <label><span>Message</span><textarea name="message" rows="4" placeholder="Hi Nisha, we’re hiring a developer…" required></textarea></label>
          <button class="btn btn-primary" type="submit"><i class="fa-solid fa-paper-plane" aria-hidden="true"></i>Compose email</button>
          <p class="muted small">Opens your email app with the message ready to send.</p>
        </form>
      </div>`,
      mount(root) {
        root.querySelector('[data-copy-email]').addEventListener('click', () => copyText(P.email, 'Email address copied'));
        root.querySelector('.compose').addEventListener('submit', (event) => {
          event.preventDefault();
          const form = new FormData(event.target);
          const name = String(form.get('name') || '').trim();
          const message = String(form.get('message') || '').trim();
          if (!message) {
            event.target.message.focus();
            return;
          }
          const subject = `Hello from ${name || 'your portfolio'}`;
          location.href = `mailto:${P.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message + (name ? `\n\n— ${name}` : ''))}`;
        });
      }
    };
  }

  /* ---------------- Settings ---------------- */
  const WALLPAPERS = [
    { id: 'aurora', name: 'Aurora' },
    { id: 'sunset', name: 'Sunset' },
    { id: 'ocean', name: 'Ocean' }
  ];
  function settingsApp() {
    return {
      title: 'Settings',
      html: `
      <div class="page">
        ${pageHead('Settings', 'Make it yours')}
        <div class="list-group">
          <div class="list-row profile-row">
            <img src="${P.photo}" alt="" />
            <span><strong>${esc(P.name)}</strong><span class="muted small">Portfolio · version 2.0</span></span>
          </div>
        </div>
        <h2 class="section-title">Appearance</h2>
        <div class="card">
          <div class="appearance-picker" role="radiogroup" aria-label="Appearance">
            ${['light', 'dark', 'auto'].map((mode) => `
              <button class="appearance-option" type="button" role="radio" data-appearance="${mode}">
                <span class="appearance-preview preview-${mode}"></span>
                <span>${mode[0].toUpperCase() + mode.slice(1)}</span>
              </button>`).join('')}
          </div>
        </div>
        <h2 class="section-title">Wallpaper</h2>
        <div class="card">
          <div class="wallpaper-picker" role="radiogroup" aria-label="Wallpaper">
            ${WALLPAPERS.map((w) => `
              <button class="wallpaper-option" type="button" role="radio" data-wallpaper="${w.id}">
                <span class="wallpaper-swatch wp-${w.id}"></span><span>${w.name}</span>
              </button>`).join('')}
          </div>
        </div>
        <h2 class="section-title">About this portfolio</h2>
        <div class="list-group">
          <div class="list-row"><span class="list-label">Built with</span><span class="list-value">HTML, CSS &amp; vanilla JavaScript</span></div>
          <a class="list-row link" href="${P.source}" target="_blank" rel="noopener"><span class="list-label">Source code</span><span class="list-value">GitHub</span><i class="fa-solid fa-chevron-right list-chevron" aria-hidden="true"></i></a>
        </div>
      </div>`,
      mount(root) {
        const sync = () => {
          root.querySelectorAll('[data-appearance]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.appearance === settings.appearance)));
          root.querySelectorAll('[data-wallpaper]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.wallpaper === settings.wallpaper)));
        };
        root.addEventListener('click', (event) => {
          const a = event.target.closest('[data-appearance]');
          const w = event.target.closest('[data-wallpaper]');
          if (a) settings.appearance = a.dataset.appearance;
          if (w) settings.wallpaper = w.dataset.wallpaper;
        });
        sync();
        return settings.onChange(sync);
      }
    };
  }

  /* ---------------- Terminal ---------------- */
  function terminal() {
    return {
      title: 'Terminal',
      html: '<div class="terminal" role="log" aria-label="Interactive terminal"></div>',
      mount: (root, ctx) => window.Terminal.mount(root.querySelector('.terminal'), ctx)
    };
  }

  const list = [
    { id: 'about', name: 'About', blurb: 'Who I am', icon: 'fa-solid fa-user', colors: ['#7cb4ff', '#2563eb'], size: [780, 620], render: about, keywords: 'profile bio summary nisha' },
    { id: 'experience', name: 'Experience', blurb: 'Where I’ve worked', icon: 'fa-solid fa-briefcase', colors: ['#fdba74', '#f97316'], size: [760, 640], render: experience, keywords: 'work jobs career' },
    { id: 'projects', name: 'Projects', blurb: 'Apps I’ve built', icon: 'fa-solid fa-layer-group', colors: ['#c084fc', '#7c3aed'], size: [900, 640], render: (sub) => (sub ? projectDetail(sub) : projectsList()), keywords: 'portfolio work apps case study' },
    { id: 'skills', name: 'Skills', blurb: 'Tools I build with', icon: 'fa-solid fa-code', colors: ['#4ade80', '#16a34a'], size: [760, 620], render: skills, keywords: 'stack technologies tech' },
    { id: 'education', name: 'Education', blurb: 'B.Tech IT', icon: 'fa-solid fa-graduation-cap', colors: ['#fde047', '#eab308'], size: [600, 420], render: education, keywords: 'college degree university' },
    { id: 'resume', name: 'Résumé', blurb: 'Download PDF', icon: 'fa-solid fa-file-lines', colors: ['#fca5a5', '#dc2626'], size: [640, 600], render: resume, keywords: 'cv resume pdf' },
    { id: 'contact', name: 'Contact', blurb: 'Get in touch', icon: 'fa-solid fa-paper-plane', colors: ['#67e8f9', '#0891b2'], size: [600, 680], render: contact, keywords: 'email phone hire message linkedin' },
    { id: 'terminal', name: 'Terminal', blurb: 'For the curious', icon: 'fa-solid fa-terminal', colors: ['#4b5563', '#111827'], size: [700, 460], render: terminal, keywords: 'shell cli console' },
    { id: 'settings', name: 'Settings', blurb: 'Theme & wallpaper', icon: 'fa-solid fa-gear', colors: ['#d1d5db', '#6b7280'], size: [580, 640], render: settingsApp, keywords: 'theme dark light wallpaper appearance' }
  ];

  window.Apps = {
    list,
    get: (id) => list.find((a) => a.id === id),
    view(appId, sub) {
      const app = this.get(appId);
      return app ? app.render(sub) : null;
    }
  };
})();
