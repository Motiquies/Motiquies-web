(() => {
  const url = new URL(window.location.href);
  const isRecipeHash = (hash) => hash === "#gameplay-recipes" || hash.startsWith("#gameplay-recipes-");
  const articleForHash = (hash) => {
    if (hash === "#windows-cleanup") return "windows-cleanup";
    if (isRecipeHash(hash)) return "gameplay-recipes";
    return null;
  };
  const getArticle = (name) => document.getElementById(`${name}-template`);
  const article = getArticle(url.searchParams.get("article"))
    ?? getArticle(articleForHash(url.hash));

  window.addEventListener("hashchange", () => {
    const name = articleForHash(window.location.hash);
    if (!name || article === getArticle(name)) return;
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
