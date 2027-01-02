(() => {
  const url = new URL(window.location.href);
  // Earlier help links carried only a fragment. Index it before moving the
  // template contents, while keeping explicit article links unambiguous.
  const articles = new Map();
  const sections = new Map();
  for (const template of document.querySelectorAll("template[id$='-template']")) {
    const name = template.id.replace(/-template$/, "");
    articles.set(name, template);
    for (const item of template.content.querySelectorAll("[id]")) {
      if (sections.has(item.id)) sections.set(item.id, null);
      else sections.set(item.id, name);
    }
  }
  // Both the FAQ and download article have an installation section.
  sections.set("install", "download-help");
  sections.set("install-title", "download-help");
  const articleForHash = (hash) => {
    try { return sections.get(decodeURIComponent(hash.slice(1))); }
    catch { return null; }
  };
  const article = articles.get(url.searchParams.get("article"))
    ?? articles.get(articleForHash(url.hash));

  window.addEventListener("hashchange", () => {
    const name = articleForHash(window.location.hash);
    if (!name || article === articles.get(name)) return;
    // A shared fragment already present in the selected article stays there.
    if (document.getElementById(decodeURIComponent(window.location.hash.slice(1)))) return;
    const articleUrl = new URL(window.location.href);
    articleUrl.searchParams.set("article", name);
    window.location.replace(articleUrl.href);
  });
  if (!(article instanceof HTMLTemplateElement)) return;

  const main = document.getElementById("main-content");
  document.body.classList.remove("help-page");
  document.body.classList.add("article-page", "help-article-page");
  document.body.dataset.titleZh = article.dataset.titleZh;
  document.body.dataset.titleEn = article.dataset.titleEn;
  main.classList.add("article-main");
  main.replaceChildren(article.content);
})();
