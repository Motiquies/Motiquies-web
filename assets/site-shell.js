(() => {
  const siteRoot = document.body?.dataset.siteRoot || "";
  const documentBase = document.querySelector("base")?.getAttribute("href") || "";
  const siteBaseUrl = new URL(documentBase || siteRoot || "./", window.location.href);
  const siteHref = (href) => new URL(`${siteRoot}${href}`, siteBaseUrl).href;

  const revealPage = () => {
    if (document.body.classList.contains("site-page-ready")) return;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => document.body.classList.add("site-page-ready"));
    });
  };
  if (document.readyState === "complete") {
    revealPage();
  } else {
    window.addEventListener("load", revealPage, { once: true });
  }
  window.setTimeout(revealPage, 1800);

  const siteProgress = (() => {
    const root = document.documentElement;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let current = 0;
    let startedAt = 0;
    let finishing = false;
    let timers = [];

    const clearTimers = () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers = [];
    };

    const set = (value) => {
      current = Math.max(current, Math.min(1, value));
      root.style.setProperty("--site-page-progress", current.toFixed(3));
    };

    const show = () => {
      root.classList.remove("site-progress-complete");
      root.classList.add("site-progress-active");
    };

    const start = () => {
      clearTimers();
      finishing = false;
      current = 0;
      startedAt = performance.now();
      root.style.setProperty("--site-page-progress", "0");
      show();

      if (reducedMotion.matches) {
        set(1);
        return;
      }

      set(.08);
      requestAnimationFrame(() => set(.28));
      timers.push(window.setTimeout(() => set(.56), 190));
      timers.push(window.setTimeout(() => set(.74), 620));
    };

    const depart = () => {
      clearTimers();
      show();
      set(reducedMotion.matches ? 1 : Math.max(current, .78));
      if (!reducedMotion.matches) {
        timers.push(window.setTimeout(() => set(.9), 90));
      }
    };

    const finish = () => {
      if (finishing) return;
      finishing = true;
      clearTimers();
      const minimumVisibleTime = reducedMotion.matches ? 0 : 260;
      const wait = Math.max(0, minimumVisibleTime - (performance.now() - startedAt));

      timers.push(window.setTimeout(() => {
        show();
        set(1);
        root.classList.add("site-progress-complete");
        timers.push(window.setTimeout(() => {
          root.classList.remove("site-progress-active", "site-progress-complete");
          root.style.setProperty("--site-page-progress", "0");
          current = 0;
          finishing = false;
        }, reducedMotion.matches ? 0 : 380));
      }, wait));
    };

    return { start, depart, finish };
  })();

  siteProgress.start();
  if (document.readyState === "complete") {
    siteProgress.finish();
  } else {
    window.addEventListener("load", siteProgress.finish, { once: true });
  }

  let siteNavigationPending = false;
  document.addEventListener("click", (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      !(event.target instanceof Element)
    ) return;

    const link = event.target.closest("a[href]");
    if (!link || link.hasAttribute("download")) return;
    if (link.target && link.target.toLowerCase() !== "_self") return;

    const rawHref = link.getAttribute("href")?.trim() || "";
    if (!rawHref || rawHref.startsWith("#")) return;
    if (/^(?:mailto|tel|javascript|data|blob):/i.test(rawHref)) return;

    let targetUrl;
    try {
      targetUrl = new URL(link.href, window.location.href);
    } catch {
      return;
    }

    const currentUrl = new URL(window.location.href);
    const isHtmlPage = /\.html$/i.test(targetUrl.pathname);
    const isSameSite = targetUrl.protocol === "file:"
      ? currentUrl.protocol === "file:" && targetUrl.pathname.startsWith(siteBaseUrl.pathname)
      : targetUrl.origin === currentUrl.origin;
    const isSameDocument =
      targetUrl.protocol === currentUrl.protocol &&
      targetUrl.host === currentUrl.host &&
      targetUrl.pathname === currentUrl.pathname &&
      targetUrl.search === currentUrl.search;

    if (!isHtmlPage || !isSameSite || isSameDocument || siteNavigationPending) return;

    event.preventDefault();
    siteNavigationPending = true;
    siteProgress.depart();
    if (!prefersReducedMotion.matches && document.body.hasAttribute("data-site-motion")) {
      link.classList.add("site-departing");
      window.setTimeout(() => link.classList.remove("site-departing"), 360);
    }
    window.setTimeout(() => window.location.assign(targetUrl.href), prefersReducedMotion.matches ? 0 : 150);
  });

  // All public pages opt in early. Exclude file downloads and unrelated pages,
  // including those reached from the browser's Back / Forward controls.
  if (document.body.hasAttribute("data-site-motion")) {
    window.addEventListener("pageswap", event => {
      if (!event.viewTransition) return;
      const href = event.activation?.entry?.url;
      const next = href && new URL(href);
      const localPath = next?.pathname.startsWith(siteBaseUrl.pathname)
        ? next.pathname.slice(siteBaseUrl.pathname.length) : null;
      if (!next || next.origin !== location.origin || localPath === null ||
          !/^(?:(?:404|index|server(?:-(?:download|guide|help|history|join|mods|rules|thanks))?|help\/[\w-]+)\.html)?$/.test(localPath)) {
        event.viewTransition.skipTransition();
      }
    });
  }

  window.addEventListener("pagehide", siteProgress.depart);
  window.addEventListener("pageshow", (event) => {
    siteNavigationPending = false;
    if (event.persisted) {
      document.querySelector(".site-departing")?.classList.remove("site-departing");
      siteProgress.start();
      siteProgress.finish();
    }
  });

  const page = document.body.dataset.sitePage || "";
  const main = document.querySelector("main");
  if (main && !main.id) main.id = "main-content";

  const links = [
    { key: "home", href: "server.html", zh: "首页", en: "Home" },
    { key: "mods", href: "server-mods.html", zh: "模组", en: "Mods" },
    { key: "history", href: "server-history.html", zh: "历程", en: "History" },
    { key: "thanks", href: "server-thanks.html", zh: "鸣谢", en: "Thanks" },
    { key: "rules", href: "server-rules.html", zh: "规则", en: "Rules" },
    { key: "download", href: "server-download.html", zh: "下载", en: "Download" },
    { key: "help", href: "server-help.html", zh: "帮助", en: "Help" }
  ];

  const languageText = (zh, en) =>
    `<span class="lang-zh">${zh}</span><span class="lang-en" lang="en">${en}</span>`;

  const primaryLinks = links.map((item) => {
    const current = page === item.key ? ' aria-current="page"' : "";
    const marker = current ? '<span class="site-nav-mark" aria-hidden="true"></span>' : "";
    return `<a href="${siteHref(item.href)}"${current}>${languageText(item.zh, item.en)}${marker}</a>`;
  }).join("");

  const header = document.querySelector("[data-site-header]");
  if (header) {
    header.className = "site-nav";
    header.setAttribute("aria-label", "主导航 / Main navigation");
    header.innerHTML = `
      <a class="brand" href="${siteHref("server.html")}" aria-label="返回首页 / Return home">
        <span class="brand-accessible">动静交映 / Motiquies</span>
        <strong class="brand-rotator" data-brand-rotator aria-hidden="true"></strong>
      </a>
      <nav class="nav-links" aria-label="主要页面 / Primary pages">${primaryLinks}</nav>
      <div class="nav-actions">
        <button class="site-language-toggle" type="button" data-language-toggle>
          <span data-language-toggle-label>EN</span>
        </button>
        <a class="nav-community" href="${siteHref("server-join.html")}"${page === "join" ? ' aria-current="page"' : ""}>
          ${languageText("加入", "Join")}
        </a>
      </div>`;
    const skipLink = document.createElement("a");
    skipLink.className = "skip-link";
    skipLink.tabIndex = 0;
    skipLink.href = `#${main?.id || "main-content"}`;
    skipLink.innerHTML = languageText("跳至正文", "Skip to content");
    header.prepend(skipLink);
    main?.setAttribute("tabindex", "-1");
  }

  const footer = document.querySelector("[data-site-footer]");
  if (footer) {
    const footerLinks = [
      ...links,
      { key: "join", href: "server-join.html", zh: "加入", en: "Join" }
    ];
    const linkMarkup = footerLinks.map((item) =>
      `<a href="${siteHref(item.href)}">${languageText(item.zh, item.en)}</a>`
    ).join("<span aria-hidden=\"true\"> · </span>");
    const showRegionalFiling = window.location.hostname.toLowerCase() === "mc.yzstu.top";
    footer.className = "site-footer";
    footer.innerHTML = `
      <span>${languageText("动静交映", "Motiquies")} · 3.5.2 · NeoForge 1.21.1</span>
      <span class="site-footer-links">
        ${linkMarkup}<span aria-hidden="true"> · </span>
        <a href="https://github.com/Motiquies/Motiquies-web" target="_blank" rel="noreferrer">${languageText("网站源码", "Website source")}</a><span aria-hidden="true"> · </span>
        <a href="#top">${languageText("回到顶部", "Top")} <span aria-hidden="true">↑</span></a>
      </span>`;
    const footerMeta = document.createElement("span");
    footerMeta.className = "site-footer-meta";
    const footerIdentity = footer.firstElementChild;
    if (footerIdentity) footerMeta.append(footerIdentity);
    if (showRegionalFiling) {
      const filing = document.createElement("span");
      filing.className = "site-footer-record";
      filing.setAttribute("aria-label", "备案信息");
      filing.textContent = "苏ICP备2026011040号/苏公网安备32090302000745号";
      footerMeta.append(filing);
    }
    footer.prepend(footerMeta);
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // One delegated click covers touch, pointer and native Enter/Space activation.
  // Sibling questions behave as an accordion. Independent articles and the
  // release archive can still be opened together, including for print.
  if (main?.querySelector("details")) {
    const nativeSlide = CSS.supports("selector(details::details-content)") &&
      CSS.supports("interpolate-size: allow-keywords") && CSS.supports("transition-behavior: allow-discrete");
    const moving = new Map();
    let releaseTitle;

    // When a previous answer above the pointer closes, hold the chosen title
    // in the same place. Stop following it immediately if the reader scrolls.
    function holdTitle(summary, previous) {
      if (!previous || !("ResizeObserver" in window)) return;
      const top = summary.getBoundingClientRect().top;
      if (top < 0 || top >= innerHeight) return;
      const observer = new ResizeObserver(() => {
        const delta = summary.getBoundingClientRect().top - top;
        if (summary.isConnected && Math.abs(delta) >= 1)
          window.scrollBy({top: delta, behavior: "instant"});
        if (previous.clientHeight <= previous.firstElementChild.offsetHeight) release();
      });
      const events = ["wheel", "touchmove", "pointerdown", "keydown", "hashchange"];
      const release = () => {
        observer.disconnect();
        for (const type of events) window.removeEventListener(type, release);
        releaseTitle = null;
      };
      for (const type of events) window.addEventListener(type, release, {passive:true});
      releaseTitle = release;
      observer.observe(previous);
    }

    function change(row, open) {
      const running = moving.get(row);
      if (prefersReducedMotion.matches || (!nativeSlide && !row.animate)) {
        running?.finish();
        row.open = open;
        return;
      }
      if (nativeSlide) {
        row.classList.add("site-slide");
        row.open = open;
        return;
      }

      // Older engines cannot transition ::details-content. Keep it visible
      // until the last closing frame and reverse from the current height.
      const [summary, body] = row.children;
      const start = row.getBoundingClientRect().height;
      const from = running ? getComputedStyle(body).transform : open ? "translateY(-20px)" : "none";
      running?.finish();
      row.open = true;
      const end = () => summary.offsetHeight + (open ? body.offsetHeight : 0) + row.offsetHeight - row.clientHeight;
      const options = {duration:open ? 460 : 320, easing:open ? "cubic-bezier(.2,.76,.18,1)" : "cubic-bezier(.42,0,.36,1)"};
      const size = row.animate([{height:start+"px"}, {height:end()+"px"}], options);
      const slide = body.animate([{transform:from}, {transform:open ? "none" : "translateY(-20px)"}], options);
      const measure = "ResizeObserver" in window && new ResizeObserver(() => {
        size.effect.setKeyframes([{height:start+"px"}, {height:end()+"px"}]);
      });
      if (measure) { measure.observe(summary); measure.observe(body); }
      const finish = () => {
        if (measure) measure.disconnect();
        size.onfinish = null;
        size.cancel();
        slide.cancel();
        row.open = open;
        moving.delete(row);
      };
      moving.set(row, {open, finish});
      size.onfinish = finish;
    }

    main.addEventListener("click", event => {
      if (event.defaultPrevented || event.target.closest("a, button, input, label, select, textarea")) return;
      const summary = event.target.closest("details > summary");
      if (!summary) return;
      const row = summary.parentElement, group = row.parentElement;
      const opening = !(moving.get(row)?.open ?? row.open);
      event.preventDefault();
      releaseTitle?.();
      if (opening && !row.matches(".release-archive")) {
        const peers = [...group.querySelectorAll(":scope > details[open]")].filter(d => d !== row);
        holdTitle(summary, peers.find(d => d.compareDocumentPosition(row) & Node.DOCUMENT_POSITION_FOLLOWING));
        for (const d of peers) change(d, false);
      }
      change(row, opening);
    });

    const settle = () => {
      releaseTitle?.();
      for (const job of moving.values()) job.finish();
      main.querySelectorAll("details.site-slide").forEach(row => row.classList.remove("site-slide"));
    };
    prefersReducedMotion.addEventListener("change", settle);
    window.addEventListener("beforeprint", settle);
    window.addEventListener("hashchange", settle);
    main.querySelector(".archive-toggle")?.addEventListener("click", settle);
  }

  const brandRotator = document.querySelector("[data-brand-rotator]");
  const brandWords = [
    { text: "动静交映", lang: "zh-CN" },
    { text: "Motiquies", lang: "en" }
  ];
  let brandIndex = document.documentElement.dataset.siteLang === "en" ? 1 : 0;
  let brandSwapTimer = 0;
  let brandLeaveTimer = 0;

  const renderBrand = (index, animate = true) => {
    if (!brandRotator) return;
    const word = brandWords[index];
    const wrapper = document.createElement("span");
    wrapper.className = `brand-word${animate ? " is-entering" : ""}`;
    wrapper.dataset.brandLanguage = word.lang;
    Array.from(word.text).forEach((character, characterIndex) => {
      const span = document.createElement("span");
      span.className = "brand-character";
      span.style.setProperty("--brand-character-index", characterIndex);
      span.textContent = character;
      wrapper.append(span);
    });
    brandRotator.replaceChildren(wrapper);
  };

  const scheduleBrandSwap = () => {
    window.clearInterval(brandSwapTimer);
    window.clearTimeout(brandLeaveTimer);
    brandSwapTimer = 0;
    brandLeaveTimer = 0;
    if (!brandRotator || prefersReducedMotion.matches) return;
    brandSwapTimer = window.setInterval(() => {
      const current = brandRotator.querySelector(".brand-word");
      current?.classList.remove("is-entering");
      current?.classList.add("is-leaving");
      brandLeaveTimer = window.setTimeout(() => {
        brandIndex = (brandIndex + 1) % brandWords.length;
        renderBrand(brandIndex);
      }, 430);
    }, 5000);
  };

  const pauseBrandSwap = () => {
    window.clearInterval(brandSwapTimer);
    window.clearTimeout(brandLeaveTimer);
    brandSwapTimer = 0;
    brandLeaveTimer = 0;
    brandRotator?.querySelector(".brand-word")?.classList.remove("is-entering", "is-leaving");
  };

  const resumeBrandSwap = () => {
    if (!document.hidden && !brandSwapTimer && !prefersReducedMotion.matches) {
      scheduleBrandSwap();
    }
  };

  if (brandRotator) {
    renderBrand(brandIndex, !prefersReducedMotion.matches);
    scheduleBrandSwap();
    document.addEventListener("motiquies:languagechange", (event) => {
      brandIndex = event.detail?.language === "en" ? 1 : 0;
      renderBrand(brandIndex, !prefersReducedMotion.matches);
      scheduleBrandSwap();
    });
  }

  // Keep the native link, grid and disclosure semantics. Only the visual
  // treatment is shared. Catalog rows use these same classes when re-rendered.
  document.querySelectorAll([
    "a.mod-portal-row", "a.join-link", "a.community-card", ".archive-toggle"
  ].join(",")).forEach(item => item.classList.add("site-surface-fx", "site-row-fx"));

  const motionButtons = document.querySelectorAll([
    ".action-link",
    ".mod-card-link",
    ".mod-filter",
    ".nav-community",
    ".site-language-toggle",
    ".scroll-cue",
    ".rules-page .rule-tools button"
  ].join(","));
  motionButtons.forEach((button) => {
    if (button.matches(".site-language-toggle, .rules-page .rule-tools button")) {
      button.classList.add("site-utility-fx");
    } else if (button.matches(".scroll-cue")) {
      button.classList.add("site-scroll-fx");

    } else {
      button.classList.add("site-button-fx");
    }
  });

  // Use the same light on links created after load (search, lessons and retry).
  // One pointer, one active surface. Moving between its children leaves it lit.
  const litSelector = ".site-button-fx, .site-surface-fx, .site-utility-fx, .site-scroll-fx";
  let lit = null;
  let lightFrame = 0;
  let pointX, pointY;
  const clearButtonLight = () => {
    if (!lit) return;
    lit.classList.remove("site-pointer-hover");
    lit.style.removeProperty("--button-x");
    lit.style.removeProperty("--button-y");
    lit = null;
  };
  const drawButtonLight = () => {
    lightFrame = 0;
    if (!lit?.isConnected) return clearButtonLight();
    const rect = lit.getBoundingClientRect();
    lit.style.setProperty("--button-x", (pointX - rect.left) + "px");
    lit.style.setProperty("--button-y", (pointY - rect.top) + "px");
    lit.classList.add("site-pointer-hover");
  };
  const trackButtonLight = (event) => {
    if (event.pointerType !== "mouse" || prefersReducedMotion.matches) return clearButtonLight();
    const next = event.target.closest?.(litSelector);
    if (lit !== next) clearButtonLight();
    if (!next || next.matches(":disabled")) return;
    lit = next;
    pointX = event.clientX;
    pointY = event.clientY;
    if (!lightFrame) lightFrame = requestAnimationFrame(drawButtonLight);
  };
  document.addEventListener("pointerover", trackButtonLight, { passive: true });
  document.addEventListener("pointermove", trackButtonLight, { passive: true });
  document.addEventListener("pointerout", event => {
    if (lit && !lit.contains(event.relatedTarget)) clearButtonLight();
  }, { passive: true });
  document.addEventListener("pointercancel", clearButtonLight, { passive: true });
  window.addEventListener("blur", clearButtonLight);
  prefersReducedMotion.addEventListener("change", clearButtonLight);

  // Lists opt into a single, short cascade. Never hide content waiting for JS.
  if (document.body.hasAttribute("data-site-motion") && "IntersectionObserver" in window) {
    const reveal = new IntersectionObserver(entries => {
      const positions = new Map();
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting) continue;
        reveal.unobserve(target);
        const group = target.parentElement;
        if (!group || prefersReducedMotion.matches ||
            target.matches(":focus-within, :target, :has(:target)") || target.getBoundingClientRect().bottom < 0) continue;
        const order = positions.get(group) || 0;
        positions.set(group, order + 1);
        target.style.setProperty("--site-delay", Math.min(order, 4) * 45 + "ms");
        target.classList.add("site-revealed");
      }
    }, {rootMargin: "0px 0px 24px 0px"});
    const observeLists = () => {
      reveal.disconnect();
      document.querySelectorAll("[data-site-reveal] > :not(.site-revealed)").forEach(item => reveal.observe(item));
    };
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", observeLists, { once: true });
    } else {
      observeLists();
    }
    // The translated directory may contain newly generated nodes.
    document.addEventListener("motiquies:languagechange", () => queueMicrotask(observeLists));
  }

  const titleTargets = document.querySelectorAll([
    ".copy-stage .title",
    ".copy-stage .subtitle",
    ".rules-subtitle",
    ".content-title",
    ".article-title",
    ".section-heading > span",
    ".mod-category-heading h2 > span",
    ".adaptation-heading h2 > span",
    ".catalog-heading h2 > span",
    ".hero-title-accent",
    ".rules-page .hero h1"
  ].join(","));
  titleTargets.forEach((title) => title.classList.add("site-title-shine"));

  if (!prefersReducedMotion.matches) {
    let titleFrame = 0;
    let pointerClientX = -1000;
    let pointerClientY = -1000;
    let titleX = 0;
    let titleY = 0;
    let pointerActive = false;
    const renderTitleLight = () => {
      titleFrame = 0;
      if (!pointerActive) {
        document.documentElement.style.setProperty("--title-shadow-x", "0px");
        document.documentElement.style.setProperty("--title-shadow-y", "0px");
        titleTargets.forEach((title) => {
          title.style.setProperty("--title-x", "-1000px");
          title.style.setProperty("--title-y", "-1000px");
        });
        return;
      }
      document.documentElement.style.setProperty("--title-shadow-x", `${titleX.toFixed(2)}px`);
      document.documentElement.style.setProperty("--title-shadow-y", `${titleY.toFixed(2)}px`);
      titleTargets.forEach((title) => {
        const bounds = title.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;
        title.style.setProperty("--title-x", `${pointerClientX - bounds.left}px`);
        title.style.setProperty("--title-y", `${pointerClientY - bounds.top}px`);
      });
    };
    const resetPointerLight = () => {
      delete document.documentElement.dataset.sitePointerActive;
      pointerActive = false;
      pointerClientX = -1000;
      pointerClientY = -1000;
      titleX = 0;
      titleY = 0;
      if (!titleFrame) titleFrame = requestAnimationFrame(renderTitleLight);
    };
    resetPointerLight();
    window.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") {
        resetPointerLight();
        return;
      }
      resumeBrandSwap();
      document.documentElement.dataset.sitePointerActive = "true";
      pointerActive = true;
      pointerClientX = event.clientX;
      pointerClientY = event.clientY;
      titleX = (event.clientX / window.innerWidth - .5) * 3.5;
      titleY = (event.clientY / window.innerHeight - .5) * 2.5;
      if (!titleFrame) titleFrame = requestAnimationFrame(renderTitleLight);
    }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => {
      resetPointerLight();
      pauseBrandSwap();
    });
    document.documentElement.addEventListener("pointercancel", resetPointerLight);
    window.addEventListener("mouseout", (event) => {
      if (!event.relatedTarget) {
        resetPointerLight();
        pauseBrandSwap();
      }
    });
    window.addEventListener("blur", () => {
      resetPointerLight();
      pauseBrandSwap();
    });
    window.addEventListener("focus", resumeBrandSwap);
    window.addEventListener("pagehide", () => {
      resetPointerLight();
      pauseBrandSwap();
    });
    window.addEventListener("pageshow", () => {
      resetPointerLight();
      resumeBrandSwap();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        resetPointerLight();
        pauseBrandSwap();
      } else {
        resumeBrandSwap();
      }
    });
    window.addEventListener("resize", () => {
      if (!titleFrame) titleFrame = requestAnimationFrame(renderTitleLight);
    }, { passive: true });
    window.addEventListener("scroll", () => {
      if (!titleFrame) titleFrame = requestAnimationFrame(renderTitleLight);
    }, { passive: true });
    document.addEventListener("motiquies:languagechange", () => {
      if (!titleFrame) titleFrame = requestAnimationFrame(renderTitleLight);
    });
  }

  document.querySelectorAll(".mod-icon-marquee").forEach((marquee) => {
    const track = marquee.querySelector(".mod-icon-track");
    const source = track?.querySelector(".mod-icon-strip");
    if (!track || !source || track.dataset.loopReady === "true") return;

    const clone = source.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    clone.querySelectorAll("a").forEach((link) => link.setAttribute("tabindex", "-1"));
    track.append(clone);
    track.dataset.loopReady = "true";
  });

  const readCount = (node) => {
    const raw = (node.dataset.count || "").trim();
    const decimals = Number(node.dataset.countDecimals || 0);
    if (!Number.isInteger(decimals) || decimals < 0 || decimals > 20) return null;
    // A decimal statistic must declare its precision. Dates and versions stay static.
    const pattern = decimals ? /^\d+(?:\.\d+)?$/ : /^\d+$/;
    const value = Number(raw);
    return pattern.test(raw) && Number.isFinite(value) ? { value, decimals } : null;
  };
  const formatCount = (node, value, decimals) =>
    `${node.dataset.countPrefix || ""}${value.toFixed(decimals)}${node.dataset.countSuffix || ""}`;

  // Fit statistic values to their own cards, including long units and English
  // labels. Measure the final counter value so animation cannot outgrow it.
  const fitValues = [...document.querySelectorAll(
    ".history-preview-facts > div > strong, .current-stat strong, " +
    ".history-fact > strong, .mods-fact strong, .adaptation-stat strong, .fact-value"
  )];
  if (fitValues.length) {
    let fitFrame = 0;
    const fitStatistics = () => {
      fitFrame = 0;
      const probe = document.createElement("span");
      probe.setAttribute("aria-hidden", "true");
      probe.style.cssText = "position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;white-space:nowrap;width:max-content;";
      document.body.append(probe);
      fitValues.forEach((node) => {
        node.classList.remove("site-fit-value");
        node.style.removeProperty("--site-fit-size");
        if (!node.getClientRects().length) return;
        const style = getComputedStyle(node);
        const available = node.clientWidth - 2;
        if (available <= 0) return;
        const count = readCount(node);
        const text = count ? formatCount(node, count.value, count.decimals) : node.innerText.trim();
        probe.style.fontFamily = style.fontFamily;
        probe.style.fontSize = style.fontSize;
        probe.style.fontWeight = style.fontWeight;
        probe.style.fontStyle = style.fontStyle;
        probe.style.letterSpacing = style.letterSpacing;
        probe.style.fontVariantNumeric = style.fontVariantNumeric;
        probe.textContent = text;
        const measured = probe.getBoundingClientRect().width;
        if (measured > available) {
          const size = Math.max(16, Math.floor(parseFloat(style.fontSize) * available / measured * 10) / 10);
          node.style.setProperty("--site-fit-size", `${size}px`);
          node.classList.add("site-fit-value");
        }
      });
      probe.remove();
    };
    const scheduleFit = () => {
      if (!fitFrame) fitFrame = requestAnimationFrame(fitStatistics);
    };
    if ("ResizeObserver" in window) {
      const widths = new WeakMap();
      const observer = new ResizeObserver((entries) => {
        entries.forEach((entry) => {
          // Font fitting changes height; only width changes need another pass.
          if (widths.get(entry.target) === entry.contentRect.width) return;
          widths.set(entry.target, entry.contentRect.width);
          scheduleFit();
        });
      });
      new Set(fitValues.map((node) => node.parentElement)).forEach((card) => observer.observe(card));
    }
    window.addEventListener("resize", scheduleFit, { passive: true });
    document.addEventListener("motiquies:languagechange", scheduleFit);
    document.fonts?.ready.then(scheduleFit);
    scheduleFit();
  }

  // Numbers animate only after entering the viewport, so long pages stay calm on load.
  const countTargets = document.querySelectorAll("[data-count]");
  const reducedCountMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const animateCount = (node) => {
    const count = readCount(node);
    if (!count) return;
    const { value: target, decimals } = count;
    const render = (value) => { node.textContent = formatCount(node, value, decimals); };
    if (reducedCountMotion) {
      render(target);
      return;
    }
    const startedAt = performance.now();
    const duration = Number(node.dataset.countDuration || 1000);
    const tick = (now) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      render(target * eased);
      if (progress < 1) requestAnimationFrame(tick);
    };
    render(0);
    requestAnimationFrame(tick);
  };
  if (countTargets.length) {
    if ("IntersectionObserver" in window) {
      const countObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || entry.target.dataset.countStarted === "true") return;
          entry.target.dataset.countStarted = "true";
          animateCount(entry.target);
          observer.unobserve(entry.target);
        });
      }, { threshold: .42, rootMargin: "0px 0px -8% 0px" });
      countTargets.forEach((node) => countObserver.observe(node));
    } else {
      countTargets.forEach(animateCount);
    }
  }
})();

