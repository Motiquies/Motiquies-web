(() => {
  const file = 'DnDesires-1.21.1-2.3a-BETA.jar';
  const sha256 = 'd3f7f2384e8327c81671f2d48df15a0bba98ef04b727a430079cfc9145a7a379';
  const sources = [
    ['Modrinth', 'https://cdn.modrinth.com/data/JmybsfWs/versions/bqMxf6Ua/' + file],
    ['CurseForge', 'https://mediafilez.forgecdn.net/files/8037/481/' + file]
  ];

  async function verified(url) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const res = await fetch(url, { signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
      if (!res.ok || !res.url.startsWith('https:')) throw new Error('Network');
      const bytes = await res.arrayBuffer();
      if (bytes.byteLength !== 1249099) throw new Error('Size');
      const digest = await crypto.subtle.digest('SHA-256', bytes);
      const hex = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
      if (hex !== sha256) throw new Error('Checksum');
      return new Blob([bytes], { type: 'application/octet-stream' });
    } finally {
      clearTimeout(timer);
    }
  }

  document.addEventListener('click', async event => {
    const btn = event.target.closest('[data-dnd-download]');
    if (!btn) return;
    event.preventDefault();
    if (btn.getAttribute('aria-busy') === 'true') return;
    const status = document.querySelector('[data-dnd-status]');
    const say = (zh, en) => { status.textContent = document.documentElement.dataset.siteLang === 'en' ? en : zh; };
    btn.setAttribute('aria-busy', 'true');
    try {
      for (const [source, url] of sources) {
        say('正在从 ' + source + ' 获取并校验文件…', 'Downloading and verifying from ' + source + '…');
        let blob;
        try { blob = await verified(url); } catch { continue; }
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = file;
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(link.href), 60000);
        say(source + ' 文件校验通过。若未弹出下载，请使用下方原站链接。', source + ' file verified. If the download does not start, use a project link below.');
        return;
      }
      say('两个来源都未取得可验证的文件。请打开下方项目页重试。', 'We couldn’t verify the file from either source. Try the project pages below.');
    } finally {
      btn.removeAttribute('aria-busy');
    }
  });
})();
