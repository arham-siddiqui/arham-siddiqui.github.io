// Mounts the interactive figures. A figure is any element with data-demo="name".
// Its module loads only when the figure nears the viewport, and everything it
// registers through the context below is released by unmount().
(() => {
  const base = new URL("./", document.currentScript.src);
  const modules = {
    "persona-vectors": "persona-vectors.js",
    "silent-speech": "silent-speech.js",
    taskshift: "taskshift.js",
    "network-ops": "network-ops.js",
    "calendar-agent": "calendar-agent.js",
    omar: "omar.js",
    "apple-pipeline": "apple-pipeline.js",
  };
  const live = new Map();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function createContext(host, signal) {
    const loops = new Set();
    const observers = new Set();
    let onScreen = false;

    function track(observer, target) {
      observers.add(observer);
      observer.observe(target);
      return observer;
    }
    const sync = () => loops.forEach((loop) => loop.sync());
    track(new IntersectionObserver((entries) => {
      onScreen = entries[entries.length - 1].isIntersecting;
      sync();
    }), host);
    document.addEventListener("visibilitychange", sync, { signal });
    signal.addEventListener("abort", () => {
      observers.forEach((observer) => observer.disconnect());
      loops.forEach((loop) => loop.stop());
      observers.clear();
      loops.clear();
    });

    return {
      signal,
      reducedMotion: () => reducedMotion.matches,
      on: (target, type, handler, options) => target.addEventListener(type, handler, { ...options, signal }),
      onTheme: (handler) => window.addEventListener("portfolio-theme-change", handler, { signal }),
      onResize: (target, handler) => track(new ResizeObserver(() => handler(target.clientWidth)), target),
      onceVisible(target, handler) {
        const observer = track(new IntersectionObserver((entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          observer.disconnect();
          handler();
        }, { threshold: 0.6 }), target);
      },
      async data(name) {
        const response = await fetch(new URL(`data/${name}.json`, base), { signal });
        if (!response.ok) throw new Error(`Could not load ${name}`);
        return response.json();
      },
      // step(seconds) runs only while started, on screen, and in a visible tab.
      loop(step) {
        let wanted = false, frame = 0, last = 0;
        const tick = (now) => {
          const elapsed = Math.min(0.1, (now - last) / 1000);
          last = now;
          frame = requestAnimationFrame(tick);
          step(elapsed);
        };
        const loop = {
          get running() { return wanted; },
          start() { wanted = true; loop.sync(); },
          stop() { wanted = false; loop.sync(); },
          sync() {
            const run = wanted && onScreen && !document.hidden && !signal.aborted;
            if (run && !frame) {
              last = performance.now();
              frame = requestAnimationFrame(tick);
            } else if (!run && frame) {
              cancelAnimationFrame(frame);
              frame = 0;
            }
          },
        };
        loops.add(loop);
        return loop;
      },
    };
  }

  async function start(host, controller) {
    const { signal } = controller;
    try {
      const figure = await import(new URL(modules[host.dataset.demo], base).href);
      if (signal.aborted) return;
      await figure.mount(host, createContext(host, signal));
    } catch (error) {
      if (signal.aborted) return;
      console.error(error);
      const note = document.createElement("p");
      note.className = "demo-fallback";
      note.textContent = "This figure could not load. The finding below does not depend on it.";
      host.replaceChildren(note);
    }
  }

  function mount(root) {
    root?.querySelectorAll("[data-demo]").forEach((host) => {
      if (live.has(host) || !modules[host.dataset.demo]) return;
      const controller = new AbortController();
      live.set(host, controller);
      const near = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        near.disconnect();
        start(host, controller);
      }, { rootMargin: "500px 0px" });
      near.observe(host);
      controller.signal.addEventListener("abort", () => near.disconnect());
    });
  }

  function unmount(root) {
    for (const [host, controller] of live) {
      if (root && !root.contains(host)) continue;
      controller.abort();
      live.delete(host);
    }
  }

  window.portfolioDemos = { mount, unmount, get size() { return live.size; } };
})();
