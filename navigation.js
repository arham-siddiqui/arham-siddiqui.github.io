// Replace only page content: the theme toggle and live shark canvas never unmount.
(() => {
  if (!/^https?:$/.test(window.location.protocol)) return;
  const directory = new URL("./", window.location.href);
  const allowed = new Set(
    ["./", "index.html", "projects.html", "persona-vectors.html", "silent-speech.html", "taskshift.html"]
      .map((page) => new URL(page, directory).pathname),
  );
  const cache = new Map();
  let renderedPath = window.location.pathname;
  let pending = 0;

  // Where the visitor left each page, kept for this tab so a refresh does not lose it.
  const SCROLL_KEY = "portfolio-scroll";
  let scrolls = {};
  try { scrolls = JSON.parse(window.sessionStorage.getItem(SCROLL_KEY)) ?? {}; } catch { /* Storage is optional. */ }
  function rememberScroll() {
    scrolls[renderedPath] = window.scrollY;
    try { window.sessionStorage.setItem(SCROLL_KEY, JSON.stringify(scrolls)); } catch { /* Storage is optional. */ }
  }
  // The browser restores scroll before swapped content exists, so do it here instead.
  if ("scrollRestoration" in window.history) {
    window.history.scrollRestoration = "manual";
    const [visit] = window.performance.getEntriesByType("navigation");
    if (visit && visit.type !== "navigate") window.scrollTo(0, scrolls[renderedPath] ?? 0);
    window.addEventListener("pagehide", rememberScroll);
  }

  function snapshot() {
    return {
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.content || "",
      main: document.querySelector("main").outerHTML,
    };
  }
  cache.set(renderedPath, Promise.resolve(snapshot()));

  async function fetchPage(url) {
    const response = await fetch(url.pathname + url.search);
    if (!response.ok) throw new Error("Page unavailable");
    const parsed = new DOMParser().parseFromString(await response.text(), "text/html");
    const main = parsed.querySelector("main");
    if (!main) throw new Error("Missing page content");
    return {
      title: parsed.title,
      description: parsed.querySelector('meta[name="description"]')?.content || "",
      main: main.outerHTML,
    };
  }
  function load(url) {
    if (!cache.has(url.pathname)) {
      const page = fetchPage(url);
      page.catch(() => cache.delete(url.pathname));
      cache.set(url.pathname, page);
    }
    return cache.get(url.pathname);
  }

  // returning: going back to a page the visitor has already read part of.
  async function navigate(url, { push, returning }) {
    const request = ++pending;
    try {
      const page = await load(url);
      if (request !== pending) return;
      const template = document.createElement("template");
      template.innerHTML = page.main;
      const main = template.content.querySelector("main");
      // Cached project markup must bind to its new DOM, not reuse detached listeners.
      main.querySelectorAll("[data-bound]").forEach((node) => node.removeAttribute("data-bound"));
      main.querySelectorAll("dialog[open]").forEach((dialog) => dialog.removeAttribute("open"));
      rememberScroll();
      const left = renderedPath.split("/").pop();
      if (push) window.history.pushState(null, "", url.href);
      window.unmountProjects?.();
      main.setAttribute?.("data-swapped", "");   // Fades the new content in; see styles.css.
      document.querySelector("main").replaceWith(main);
      document.title = page.title;
      const meta = document.querySelector('meta[name="description"]');
      if (meta) meta.content = page.description;
      renderedPath = url.pathname;
      window.mountProjects?.();
      window.scrollTo(0, (returning && scrolls[renderedPath]) || 0);
      if (!main.querySelector("dialog[open]")) {
        // Going back returns focus to the link that was followed.
        const origin = returning && [...main.querySelectorAll("a[href]")].find((link) => link.getAttribute("href") === `./${left}`);
        main.tabIndex = -1;
        (origin || main).focus({ preventScroll: true });
      }
    } catch {
      if (request === pending) window.location.assign(url.href);
    }
  }

  function linkedPage(event) {
    const link = event.target.closest?.("a[href]");
    if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return null;
    const url = new URL(link.href, window.location.href);
    if (url.origin !== window.location.origin || !allowed.has(url.pathname) || url.pathname === renderedPath) return null;
    return { url, returning: Boolean(link.dataset && "return" in link.dataset) };
  }
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const page = linkedPage(event);
    if (!page) return;
    event.preventDefault();
    navigate(page.url, { push: true, returning: page.returning });
  });
  // Pointing at a link is enough of a hint to fetch the page behind it.
  document.addEventListener("pointerover", (event) => {
    const page = linkedPage(event);
    if (page) load(page.url).catch(() => {});
  });
  window.addEventListener("popstate", () => {
    const url = new URL(window.location.href);
    if (url.pathname !== renderedPath) navigate(url, { push: false, returning: true });
  });
})();
