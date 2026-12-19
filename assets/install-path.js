(() => {
  const app = document.querySelector('[data-installer-guide]');
  const groups = app ? Array.from(app.querySelectorAll('[data-platform]')) : [];
  const preferred = () => document.documentElement.lang === 'en' ? 'prism' : 'pcl';
  function render(languageChanged) {
    const pc = preferred();
    for (const a of document.querySelectorAll('[data-install-pc]')) {
      const href = a.getAttribute('href').split('#')[0];
      a.setAttribute('href', href + '#' + pc + '-title');
    }
    if (!app) return;
    const target = document.getElementById(location.hash.slice(1));
    const group = target && target.closest('[data-platform]');
    let selected = group ? group.dataset.platform : pc;
    if (languageChanged && ['pcl','prism'].includes(selected) && group && selected !== pc) {
      selected = pc;
      history.replaceState(null,'','#' + pc + '-title');
    }
    for (const item of groups) item.hidden = item.dataset.platform !== selected;
    if (group) requestAnimationFrame(() => {
      const anchor = document.getElementById(location.hash.slice(1));
      if (anchor) anchor.scrollIntoView({behavior:'instant'});
    });
  }
  render(false);
  addEventListener('hashchange', () => render(false));
  document.addEventListener('motiquies:languagechange', () => render(true));
})();
