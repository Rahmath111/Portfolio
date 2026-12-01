/* A small interactive terminal — a playful way to explore the portfolio. */
(() => {
  const { esc, settings } = Core;
  const D = window.PORTFOLIO;
  const P = D.profile;

  const FILES = {
    'about.txt': () => [P.headline, '', P.summary],
    'contact.vcf': () => [`EMAIL: ${P.email}`, `PHONE: ${P.phone}`, `LINKEDIN: ${P.linkedin}`, `GITHUB: ${P.github}`],
    'skills.json': () => JSON.stringify(Object.fromEntries(D.skills.groups.map((g) => [g.name, g.items])), null, 2).split('\n')
  };

  function mount(el, ctx) {
    const history = [];
    let cursor = 0;

    el.innerHTML = `
      <div class="term-output"></div>
      <form class="term-line">
        <label class="term-prompt" for="term-input">nisha@portfolio <span>~</span> %</label>
        <input id="term-input" class="term-input" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" aria-label="Terminal command" />
      </form>
      <div class="term-chips" aria-label="Suggested commands">
        ${['help', 'whoami', 'projects', 'skills', 'contact', 'neofetch', 'hire'].map((c) => `<button type="button" data-cmd="${c}">${c}</button>`).join('')}
      </div>`;

    const out = el.querySelector('.term-output');
    const form = el.querySelector('.term-line');
    const input = el.querySelector('.term-input');

    const print = (lines, cls = '') => {
      [].concat(lines).forEach((line) => {
        const row = document.createElement('div');
        row.className = 'term-row ' + cls;
        row.innerHTML = line === '' ? '&nbsp;' : line;
        out.append(row);
      });
      el.scrollTop = el.scrollHeight;
      el.closest('.win-body, .ios-app-scroll')?.scrollTo({ top: 1e6 });
    };
    const t = (s) => esc(s);
    const link = (href, label) => `<a href="${href}" ${href.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}>${t(label)}</a>`;

    const commands = {
      help: () => [
        '<span class="t-accent">Available commands</span>',
        ...[
          ['whoami', 'who is Nisha?'], ['about', 'short bio'], ['experience', 'work history'], ['projects', 'things I’ve built'],
          ['open &lt;name&gt;', 'open an app or project, e.g. open ubill'], ['skills', 'tech stack'], ['education', 'degree'],
          ['contact', 'ways to reach me'], ['resume', 'download my résumé'], ['ls / cat', 'browse files'],
          ['theme dark|light|auto', 'switch appearance'], ['neofetch', 'system info'], ['hire', 'the best command'], ['clear', 'clear the screen']
        ].map(([c, d]) => `  <span class="t-cmd">${c}</span><span class="t-dim"> — ${d}</span>`)
      ],
      whoami: () => [`<span class="t-strong">${t(P.name)}</span> — ${t(P.role)} based in ${t(P.city)}.`],
      about: () => [t(P.headline), t(P.summary)],
      experience: () => D.experience.flatMap((x) => [
        `<span class="t-strong">${t(x.role)}</span> @ <span class="t-accent">${t(x.company)}</span> <span class="t-dim">(${t(x.period)})</span>`,
        ...x.points.map((p) => `  <span class="t-dim">•</span> ${t(p)}`), ''
      ]),
      projects: () => [
        ...D.projects.map((p) => `  <span class="t-cmd">${p.id.padEnd(9, ' ')}</span> <span class="t-strong">${t(p.name)}</span> <span class="t-dim">— ${t(p.tagline)}</span>${p.links?.web ? ` ${link(p.links.web, '↗ live')}` : ''}`),
        '', '<span class="t-dim">Tip: run</span> open ubill'
      ],
      skills: () => D.skills.groups.map((g) => `<span class="t-accent">${t(g.name.padEnd(19, ' '))}</span>${t(g.items.join(', '))}`),
      education: () => D.education.map((e) => `<span class="t-strong">${t(e.degree)}</span> — ${t(e.school)} <span class="t-dim">(${t(e.period)}, ${t(e.grade)})</span>`),
      contact: () => [
        `email     ${link('mailto:' + P.email, P.email)}`,
        `phone     ${link(P.phoneHref, P.phone)}`,
        `linkedin  ${link(P.linkedin, P.linkedinHandle)}`,
        `github    ${link(P.github, P.githubHandle)}`
      ],
      resume: () => {
        const a = document.createElement('a');
        a.href = P.resume;
        a.download = '';
        a.click();
        return ['Downloading résumé…'];
      },
      ls: () => ['<span class="t-accent">projects/</span>  ' + Object.keys(FILES).join('  ')],
      cat: (arg) => {
        if (!arg) return ['usage: cat &lt;file&gt;'];
        if (arg.replace(/\/$/, '') === 'projects') return ['cat: projects: Is a directory'];
        return FILES[arg] ? FILES[arg]().map(t) : [`cat: ${t(arg)}: No such file`];
      },
      cd: (arg) => (arg && arg.replace(/\/$/, '') === 'projects' ? (ctx.go('/projects'), ['Opening projects…']) : ['Nothing to see there. Try ls']),
      open: (arg) => {
        if (!arg) return ['usage: open &lt;app|project&gt;'];
        const name = arg.toLowerCase();
        const pr = D.projects.find((p) => p.id === name || p.name.toLowerCase().startsWith(name));
        const app = Apps.list.find((a) => a.id === name || a.name.toLowerCase().startsWith(name));
        if (pr) { ctx.go('/projects/' + pr.id); return [`Opening ${t(pr.name)}…`]; }
        if (app) { ctx.go('/' + app.id); return [`Opening ${t(app.name)}…`]; }
        return [`open: ${t(arg)}: not found. Try <span class="t-cmd">projects</span>`];
      },
      theme: (arg) => {
        if (!['dark', 'light', 'auto'].includes(arg)) return ['usage: theme dark|light|auto'];
        settings.appearance = arg;
        return [`Appearance set to ${arg}.`];
      },
      date: () => [t(new Date().toString())],
      echo: (...args) => [t(args.join(' '))],
      neofetch: () => {
        const info = [
          `<span class="t-accent">nisha</span>@<span class="t-accent">portfolio</span>`,
          '<span class="t-dim">─────────────────</span>',
          `<span class="t-accent">Role</span>: ${t(P.role)}`,
          `<span class="t-accent">Stack</span>: ${t(D.skills.core.map((s) => s.name).join(', '))}`,
          `<span class="t-accent">Location</span>: ${t(P.city)}, India`,
          `<span class="t-accent">Status</span>: ${P.available ? '<span class="t-green">open to opportunities</span>' : 'busy'}`
        ];
        return [`<div class="t-fetch"><span class="monogram t-mark">N</span><div>${info.join('\n')}</div></div>`];
      },
      hire: () => {
        setTimeout(() => { location.href = `mailto:${P.email}?subject=${encodeURIComponent("Let's work together")}`; }, 900);
        return ['<span class="t-green">✔ Excellent decision.</span> Opening your email app…'];
      },
      sudo: (...args) => (args.join(' ').includes('hire') ? commands.hire() : ['Nice try. 🙂 Try <span class="t-cmd">hire</span>']),
      clear: () => { out.innerHTML = ''; return []; },
      exit: () => { ctx.close(); return []; }
    };
    commands['hire-nisha'] = commands.hire;

    function run(raw) {
      const line = raw.trim();
      print(`<span class="t-prompt">nisha@portfolio ~ %</span> ${t(line)}`, 'term-echo');
      if (!line) return;
      history.push(line);
      cursor = history.length;
      const [cmd, ...args] = line.split(/\s+/);
      const fn = commands[cmd.toLowerCase()];
      print(fn ? fn(...args) : [`zsh: command not found: ${t(cmd)} — type <span class="t-cmd">help</span>`]);
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      run(input.value);
      input.value = '';
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp' && cursor > 0) { input.value = history[--cursor]; e.preventDefault(); }
      else if (e.key === 'ArrowDown') { cursor = Math.min(history.length, cursor + 1); input.value = history[cursor] || ''; e.preventDefault(); }
      else if (e.key === 'Tab') {
        e.preventDefault();
        const matches = Object.keys(commands).filter((c) => c.startsWith(input.value));
        if (matches.length === 1) input.value = matches[0] + ' ';
        else if (matches.length) print(matches.join('  '), 't-dim');
      } else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); out.innerHTML = ''; }
    });
    el.querySelector('.term-chips').addEventListener('click', (e) => {
      const b = e.target.closest('[data-cmd]');
      if (b) run(b.dataset.cmd);
    });
    el.addEventListener('click', (e) => {
      if (!e.target.closest('a, button') && !window.getSelection()?.toString() && ctx.mode === 'desktop') input.focus();
    });

    print([...commands.neofetch(), '', `Welcome! Type <span class="t-cmd">help</span> to see what I can do.`]);
    if (ctx.mode === 'desktop') setTimeout(() => input.focus({ preventScroll: true }), 50);
  }

  window.Terminal = { mount };
})();
