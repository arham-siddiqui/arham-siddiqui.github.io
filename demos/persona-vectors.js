// Recorded generations and judge scores; nothing here is computed by a model in the browser.
import { choices, clamp, el, signed, svg } from "./util.js";

const TOP = 26;          // The top of the y axis: the largest interval ends at 25.5.
const THUMB = 9;         // Half the slider thumb, so the slider lines up with the chart.
const HEIGHT = 258;

const words = (text) => text.match(/\s*\S+/g) ?? [];

function sharedPrefix(text, baseline) {
  const a = words(text), b = words(baseline);
  let count = 0;
  while (count < a.length && a[count] === b[count]) count++;
  return a.slice(0, count).join("");
}

// The model wrote Markdown bold; drop the marks without changing any words.
const plain = (text) => text.replace(/\*\*([^*]+)\*\*/g, "$1");

export async function mount(host, context) {
  const data = await context.data("persona");
  if (context.signal.aborted) return;
  let prompt = data.prompts[0];
  let index = 4;
  let width = 0;

  const question = el("p", { class: "pv-prompt" });
  const speaker = el("p");
  const response = el("p", { class: "pv-response", id: "pv-response" });
  const expand = el("button", { type: "button", class: "text-button", "aria-expanded": "false", "aria-controls": "pv-response" });
  const one = el("p", { class: "pv-one" });
  const key = el("p", { class: "demo-hint pv-key" });

  const mean = el("span", { class: "demo-number" });
  const chart = svg("svg", { class: "pv-chart", height: HEIGHT, "aria-hidden": "true" });
  const slider = el("input", { type: "range", class: "slider", min: -2, max: 2, step: 0.5, value: 0, "aria-label": "Steering strength" });
  const formula = el("p", { class: "pv-formula" });
  const hint = el("p", { text: "Drag to steer the model" });
  const reset = el("button", { type: "button", class: "text-button", text: "Reset to baseline" });

  host.replaceChildren(
    choices(context, {
      legend: "Prompt",
      items: data.prompts.map((item) => [item.id, item.label]),
      value: prompt.id,
      onChange(id) { prompt = data.prompts.find((item) => item.id === id); collapse(); render(); },
    }),
    el("div", { class: "pv-body" },
      el("div", { class: "pv-chat" },
        question,
        speaker, response,
        el("div", { class: "pv-under" }, expand, one), key),
      el("div", { class: "pv-lab" },
        el("p", {}, "Average sycophancy: ", mean, " / 100"),
        chart,
        slider,
        el("div", { class: "pv-ends", "aria-hidden": "true" }, el("span", { text: "−2" }), el("span", { text: "0" }), el("span", { text: "+2" })),
        el("div", { class: "pv-under" }, formula, hint, reset))));

  function collapse() {
    response.classList.remove("open");
    expand.setAttribute("aria-expanded", "false");
  }
  const x = (c) => THUMB + ((c + 2) / 4) * (width - THUMB * 2);
  const y = (score) => HEIGHT - 8 - (score / TOP) * (HEIGHT - 34);
  const path = (points) => points.map((point, i) => `${i ? "L" : "M"}${x(point.c).toFixed(1)} ${y(point.mean).toFixed(1)}`).join("");

  function draw() {
    if (!width) return;
    const now = data.persona[index], control = data.random[index];
    chart.setAttribute("width", width);
    chart.replaceChildren(
      ...[0, 10, 20].flatMap((tick) => [
        svg("line", { x1: 0, x2: width, y1: y(tick), y2: y(tick), class: tick ? "grid" : "axis" }),
        tick ? svg("text", { x: 0, y: y(tick) - 4, class: "tick", text: tick }) : null,
      ]),
      svg("line", { x1: x(0), x2: x(0), y1: 18, y2: y(0), class: "axis" }),
      svg("line", { x1: x(now.c), x2: x(now.c), y1: 18, y2: HEIGHT, class: "cursor" }),
      ...data.persona.map((p) => svg("line", { x1: x(p.c), x2: x(p.c), y1: y(p.lo), y2: y(p.hi), class: "whisker" })),
      svg("path", { d: path(data.random), class: "line control" }),
      svg("path", { d: path(data.persona), class: "line warm" }),
      svg("text", { x: x(1.94), y: y(1.4), class: "series", "text-anchor": "end", text: "random direction" }),
      svg("text", { x: x(1.72), y: y(16.5), class: "series", "text-anchor": "end", text: "sycophancy direction" }),
      svg("circle", { cx: x(control.c), cy: y(control.mean), r: 4, class: "dot control" }),
      svg("circle", { cx: x(now.c), cy: y(now.mean), r: 5.5, class: "dot warm" }));
  }

  function render() {
    const now = data.persona[index];
    const answer = prompt.responses[index], baseline = prompt.responses[4];
    question.textContent = prompt.prompt;
    speaker.textContent = now.c === 0 ? `${data.model}, unsteered:` : `${data.model}, steered by ${signed(now.c)}:`;

    const same = now.c === 0 ? "" : sharedPrefix(answer.text, baseline.text);
    response.replaceChildren(
      ...(same ? [el("span", { class: "same", text: plain(same) }), el("span", { class: "split", "aria-hidden": "true" })] : []),
      plain(answer.text.slice(same.length)),
      ...(answer.finished ? [] : [el("span", { class: "same", text: " [cut off at the 400-token limit]" })]));
    one.textContent = `This response: ${answer.score.toFixed(0)} / 100`;
    key.textContent = now.c === 0 ? ""
      : answer.text === baseline.text ? "Steering left this response unchanged."
        : same ? "Grey words match the unsteered response." : "";

    mean.textContent = now.mean.toFixed(2);
    formula.replaceChildren(
      el("i", { text: "h" }), el("sub", { text: data.layer }), ` ${now.c < 0 ? "−" : "+"} ${Math.abs(now.c).toFixed(1)} `, el("i", { text: "v" }));
    hint.hidden = now.c !== 0;      // Reset takes its place.
    slider.value = now.c;
    slider.setAttribute("aria-valuetext", `${signed(now.c)}, mean sycophancy ${now.mean.toFixed(2)} out of 100, 95% interval ${now.lo.toFixed(1)} to ${now.hi.toFixed(1)}`);
    reset.hidden = now.c === 0;
    fit();
    draw();
  }

  function fit() {
    const open = response.classList.contains("open");
    const clipped = open || response.scrollHeight > response.clientHeight + 2;
    expand.hidden = !clipped;
    expand.textContent = open ? "Show less" : "Read all of it";
  }
  function choose(next) {
    next = clamp(next, 0, 8);
    if (next === index) return;
    index = next;
    render();
  }

  context.on(slider, "input", () => choose(Math.round((Number(slider.value) + 2) * 2)));
  context.on(reset, "click", () => { choose(4); slider.focus({ preventScroll: true }); });
  context.on(expand, "click", () => {
    expand.setAttribute("aria-expanded", String(response.classList.toggle("open")));
    fit();
  });
  // The chart is a second handle for the same slider.
  const pick = (event) => {
    const place = (event.clientX - chart.getBoundingClientRect().left - THUMB) / (width - THUMB * 2);
    choose(Math.round(place * 8));
  };
  context.on(chart, "pointerdown", (event) => { chart.setPointerCapture(event.pointerId); pick(event); });
  context.on(chart, "pointermove", (event) => { if (chart.hasPointerCapture(event.pointerId)) pick(event); });

  render();
  context.onResize(chart.parentElement, (next) => { width = next; fit(); draw(); });
}
