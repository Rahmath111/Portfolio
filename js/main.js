/* Boot: pick the desktop or mobile shell for the current viewport and
   switch live when the window is resized or a tablet is rotated. */
(() => {
  const root = document.getElementById('root');
  const bootEl = document.getElementById('boot');
  const desktopQuery = matchMedia('(min-width: 1024px) and (min-height: 600px)');

  let firstVisit = true;
  try {
    firstVisit = !sessionStorage.getItem('nisha.visited');
    sessionStorage.setItem('nisha.visited', '1');
  } catch { /* storage unavailable */ }

  let shell = null;
  function start() {
    const isDesktop = desktopQuery.matches;
    const next = isDesktop ? window.DesktopShell : window.MobileShell;
    if (next === shell) return;
    shell?.unmount();
    shell = next;
    document.documentElement.dataset.mode = isDesktop ? 'desktop' : 'mobile';
    shell.mount(root, { welcome: firstVisit });
    firstVisit = false;
  }

  function finishBoot() {
    if (!bootEl) return;
    bootEl.classList.add('done');
    setTimeout(() => bootEl.remove(), 500);
  }

  const showBoot = firstVisit && desktopQuery.matches && !Core.reducedMotion();
  start();
  desktopQuery.addEventListener('change', start);

  if (bootEl && showBoot) {
    bootEl.classList.add('run');
    setTimeout(finishBoot, 1100);
  } else {
    bootEl?.remove();
  }
})();
