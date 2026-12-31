(() => {
  const app = document.querySelector('[data-installer-guide]');
  const groups = app ? Array.from(app.querySelectorAll('[data-platform]')) : [];
  const preferred = () => document.documentElement.lang === 'en' ? 'prism' : 'pcl';
  let active;
  function render(languageChanged) {
    const pc = preferred();
    for (const a of document.querySelectorAll('[data-install-pc]')) {
      const href = a.getAttribute('href').split('#')[0];
      a.setAttribute('href', href + '#' + pc + '-title');
    }
    if (!app) return;
    const target = document.getElementById(location.hash.slice(1));
    const group = target && target.closest('[data-platform]');
    let selected = group ? group.dataset.platform : (active || pc);
    if (selected === 'prism' && pc === 'pcl') {
      selected = pc;
      if (group) history.replaceState(null, '', '#pcl-title');
    }
    if (languageChanged && ['pcl','prism'].includes(selected) && selected !== pc &&
        (!group || ['pcl-title','prism-title'].includes(target.id))) {
      selected = pc;
      if (group) history.replaceState(null,'','#' + pc + '-title');
    }
    active = selected;
    for (const item of groups) item.hidden = item.dataset.platform !== selected;
    if (target && target.closest('details')) target.closest('details').open = true;
    if (target && app.contains(target) && (!languageChanged || group)) requestAnimationFrame(() => {
      const anchor = document.getElementById(location.hash.slice(1));
      if (anchor) anchor.scrollIntoView({behavior:'instant'});
    });
  }
  render(false);
  addEventListener('hashchange', () => render(false));
  // A repeated link can target a disclosure the reader has since closed.
  app?.addEventListener('click', event => {
    const a = event.target.closest('a[href]');
    if (a && a.pathname === location.pathname && a.hash && a.hash === location.hash)
      render(false);
  });
  document.addEventListener('motiquies:languagechange', () => render(true));
})();
