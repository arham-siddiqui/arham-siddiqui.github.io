// Replays recorded lab telemetry. Request dots are illustrative; every number is recorded.
import { choices, clamp, el, svg } from "./util.js";

const FAULTS = [["healthy", "No fault"], ["latency", "Network latency"], ["cpu", "CPU pressure"], ["worker_down", "Worker outage"]];
const NODES = [["traffic", "Traffic", "generator", 60], ["api", "API", "service", 230], ["proxy", "Network", "proxy", 400], ["worker", "Worker", "service", 570]];
const FROM = 60, TO = 120, INJECTED = 80, SPEED = 6;
const METRICS = [
  ["p95", "API p95 latency", (v) => (v >= 0.1 ? `${v.toFixed(2)} s` : `${Math.round(v * 1000)} ms`), 0.8],
  ["errors", "API error share", (v) => `${Math.round(v * 100)}%`, 1],
  ["cpu", "Worker CPU", (v) => `${v.toFixed(2)} cores`, 0.5],
];
const CAUSES = { healthy: "healthy", network_latency: "network latency", cpu_pressure: "CPU pressure", service_unavailable: "service unavailable" };
const FAULTY = { latency: "proxy", cpu: "worker", worker_down: "worker" };
const TAGS = { latency: "+600 ms", cpu: "0.5-core quota", worker_down: "stopped" };

export async function mount(host, context) {
  const data = await context.data("netops");
  if (context.signal.aborted) return;
  let fault = "latency", clock = FROM, spawn = 0;
  let requests = [];

  // On a phone the drawing shrinks, so each box takes one larger word.
  const narrow = host.clientWidth < 480, half = narrow ? 58 : 48;
  const nodes = new Map();
  const layer = svg("g");
  const topology = svg("svg", { viewBox: "0 0 630 118", class: "no-topology", role: "img", "aria-label": "Requests travel from a traffic generator through an API and a network proxy to a worker, and back" },
    NODES.slice(1).map(([, , , x], i) => svg("line", { x1: NODES[i][3] + half, x2: x - half, y1: 60, y2: 60, class: "axis" })), layer,
    NODES.map(([id, first, second, x]) => {
      const tag = svg("text", { x, y: 18, "text-anchor": "middle", class: "no-tag" });
      const group = svg("g", { class: "no-node" },
        svg("rect", { x: x - half, y: 30, width: half * 2, height: 60 }),
        narrow ? svg("text", { x, y: 70, "text-anchor": "middle", text: id === "proxy" ? "Proxy" : first }) : [
          svg("text", { x, y: 57, "text-anchor": "middle", text: first }),
          svg("text", { x, y: 74, "text-anchor": "middle", text: second })], tag);
      nodes.set(id, { group, tag });
      return group;
    }));
  const phase = el("p", { class: "no-phase", "aria-live": "polite" });
  const charts = METRICS.map(([key, label, format, top]) => {
    const value = el("span"), plot = svg("svg", { viewBox: "0 0 200 54", preserveAspectRatio: "none", "aria-hidden": "true" });
    return { key, format, top, value, plot, root: el("div", {}, el("p", {}, el("span", { text: label }), value), plot) };
  });
  const replay = el("button", { type: "button", class: "text-button", text: "Replay" });
  const scrub = el("input", { type: "range", class: "slider", min: FROM, max: TO, step: 0.5, "aria-label": "Seconds around the fault" });
  const seconds = el("span", { class: "demo-hint" });
  const key = el("span", { class: "no-key demo-hint" }, el("span", { class: "no-line injected" }), "fault begins", el("span", { class: "no-line detected" }), "alert observed");
  const verdict = el("p", { class: "no-verdict" });

  host.replaceChildren(
    choices(context, { legend: "Inject a fault", items: FAULTS, value: fault, onChange(next) { fault = next; begin(); } }),
    topology, phase,
    el("div", { class: "no-metrics" }, charts.map((chart) => chart.root)),
    scrub, el("div", { class: "ss-controls" }, replay, seconds, key),
    verdict);

  const run = () => data.scenarios[fault];
  const xOf = (t) => ((t - FROM) / (TO - FROM)) * 200;
  function valueAt(series, t) {
    const last = series.filter(([when]) => when <= t).at(-1);
    return last && t - last[0] <= 12 ? last[1] : null;     // Older than two samples counts as missing.
  }

  function drawCharts() {
    const { injected, detected } = run();
    key.style.visibility = injected ? "" : "hidden";
    for (const { key: metric, top, plot } of charts) {
      const y = (v) => 51 - clamp(v / top, 0, 1) * 47;
      const series = run().series[metric].filter(([t]) => t >= FROM - 5);
      plot.replaceChildren(
        svg("line", { x1: 0, x2: 200, y1: 51, y2: 51, class: "axis" }),
        injected ? svg("line", { x1: xOf(injected), x2: xOf(injected), y1: 2, y2: 51, class: "injected" }) : "",
        detected ? svg("line", { x1: xOf(detected), x2: xOf(detected), y1: 2, y2: 51, class: "detected" }) : "",
        svg("path", { d: series.map(([t, v], i) => `${i ? "L" : "M"}${xOf(t).toFixed(1)} ${y(v).toFixed(1)}`).join(""), class: "line warm" }),
        svg("line", { x1: 0, x2: 0, y1: 0, y2: 54, class: "cursor" }));
    }
  }

  function render() {
    const { injected, detected, alerts, cause, summary, delay } = run();
    const active = injected && clock >= injected;
    for (const [id, { group, tag }] of nodes) {
      const hit = active && FAULTY[fault] === id;
      group.classList.toggle("faulty", Boolean(hit));
      tag.textContent = hit ? TAGS[fault] : "";
    }
    const message = !injected ? "No fault injected. This is the healthy control."
      : clock < injected ? "Healthy traffic, about ten requests a second."
        : clock < detected ? "Fault active. No alert yet."
          : `${alerts.includes("ServiceUnavailable") ? "ServiceUnavailable" : alerts[0]} was observed ${Math.round(delay)} s after the fault began.`;
    if (phase.textContent !== message) phase.textContent = message;
    for (const chart of charts) {
      const value = valueAt(run().series[chart.key], clock);
      chart.value.textContent = value === null ? "no data" : chart.format(value);
      const cursor = chart.plot.querySelector(".cursor");
      cursor.setAttribute("x1", xOf(clock));
      cursor.setAttribute("x2", xOf(clock));
    }
    scrub.value = clock;
    const offset = Math.round(clock - INJECTED);
    seconds.textContent = `${offset < 0 ? "−" : "+"}${Math.abs(offset)} s`;
    scrub.setAttribute("aria-valuetext", `${offset} seconds from the injection point`);
    const done = clock >= TO;
    if (verdict.dataset.state !== `${fault}${done}`) {
      verdict.dataset.state = `${fault}${done}`;
      verdict.textContent = done ? `Rule-based diagnosis: ${CAUSES[cause]}. ${summary}` : "";
    }
  }

  // Each dot walks out and back; the fault decides where it waits or fails.
  function route() {
    const [traffic, api, proxy, worker] = NODES.map(([, , , x]) => x);
    const active = run().injected && clock >= run().injected;
    if (active && fault === "worker_down") return { stops: [[traffic, 0], [api, 0], [proxy, 0.15], [api, 0], [traffic, 0]], failAt: 2 };
    if (active && fault === "latency") return { stops: [[traffic, 0], [api, 0], [proxy, 0.05], [worker, 0.05], [proxy, 1.1], [api, 0], [traffic, 0]], heldAt: 4 };
    return { stops: [[traffic, 0], [api, 0], [proxy, 0], [worker, active && fault === "cpu" ? 0.4 : 0.05], [proxy, 0], [api, 0], [traffic, 0]], heldAt: active && fault === "cpu" ? 3 : -1 };
  }
  function moveRequests(elapsed) {
    spawn -= elapsed;
    if (spawn <= 0 && requests.length < 24) {
      spawn = 0.32;
      const dot = svg("circle", { r: narrow ? 7 : 4, cx: NODES[0][3], cy: 60, class: "request" });
      layer.append(dot);
      requests.push({ ...route(), dot, leg: 0, x: NODES[0][3], wait: 0, lane: requests.length % 4 });
    }
    requests = requests.filter((request) => {
      if (request.wait > 0) { request.wait -= elapsed; return true; }
      const target = request.stops[request.leg + 1];
      if (!target) { request.dot.remove(); return false; }
      const direction = Math.sign(target[0] - request.x), step = 330 * elapsed;
      if (Math.abs(target[0] - request.x) <= step) {
        request.x = target[0];
        request.leg += 1;
        request.wait = target[1];
        if (request.leg === request.failAt) request.dot.setAttribute("class", "request failed");
        // Held requests queue beside the node, where they can be seen.
        if (request.leg === request.heldAt) { request.x += half + 10 + request.lane * 12; request.dot.setAttribute("class", "request held"); }
        else if (request.leg > request.heldAt && request.heldAt > 0) request.dot.setAttribute("class", "request");
      } else request.x += direction * step;
      request.dot.setAttribute("cx", request.x.toFixed(1));
      request.dot.setAttribute("cy", request.stops[request.leg + 1]?.[0] < request.x ? 66 : 54);
      return true;
    });
  }

  const loop = context.loop((elapsed) => {
    moveRequests(elapsed);
    if (clock < TO) { clock = Math.min(TO, clock + elapsed * SPEED); render(); }
  });
  function begin() {
    requests.forEach((request) => request.dot.remove());
    requests = [];
    clock = context.reducedMotion() ? TO : FROM;
    drawCharts();
    render();
    if (!context.reducedMotion()) loop.start();
  }
  context.on(replay, "click", begin);
  context.on(scrub, "input", () => { clock = Number(scrub.value); render(); if (clock < TO && loop.running) loop.stop(); });
  context.on(scrub, "change", () => { if (!context.reducedMotion()) loop.start(); });
  begin();
}
