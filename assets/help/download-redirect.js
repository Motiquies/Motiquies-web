// Keep old installation and updater bookmarks without redirecting release notes.
(() => {
  const moved = new Set([
    'requirements', 'requirements-title', 'install', 'install-title',
    'replace-updater', 'replace-updater-title', 'automatic-updater-title',
    'bring-data-title', 'retry-legacy-updater', 'recover-updates', 'manual-updater-title'
  ]);
  function redirectHelp() {
    const url = new URL(location.href);
    let section;
    try { section = decodeURIComponent(url.hash.slice(1)); }
    catch { return; }
    if (!moved.has(section)) return;
    const help = new URL('server-help.html', url);
    help.search = url.search;
    help.searchParams.set('article', 'download-help');
    help.hash = section;
    location.replace(help.href);
  }
  window.addEventListener('hashchange', redirectHelp);
  redirectHelp();
})();
