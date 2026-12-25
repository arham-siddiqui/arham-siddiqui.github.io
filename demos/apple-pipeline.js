// A static overview, drawn to fit the space it is given: across when wide, down when narrow.
import { el, svg } from "./util.js";

const STAGES = [
  { name: ["Image", "ingestion"], detail: "Image datasets enter the platform." },
  { name: ["Task", "scheduling"], detail: "Orders jobs by what they depend on and puts them on a message queue." },
  { name: ["Distributed", "inference"], models: ["blur", "noise", "content", "aesthetics"], detail: "Separate models score images in parallel. A failed job does not stop the others." },
  { name: ["Result", "aggregation"], detail: "Gathers every score for an image and tracks the state of its jobs." },
  { name: ["Validation", "decisions"], detail: "Configurable filters turn scores into a decision." },
];
const OUTCOMES = ["Accepted", "Rejected", "Human review"];
const REVIEW = "People check queued images in a web interface.";
const SUMMARY = "Images are ingested, scheduled on a queue, and scored by separate models for blur, noise, content and aesthetics. Failed jobs return to the queue. Results are aggregated and checked against validation rules, which accept an image, reject it, or send it to human review.";

const ruler = document.createElement("canvas").getContext("2d");
function wrap(text, width) {
  ruler.font = "14px Georgia, serif";
  const lines = [""];
  for (const word of text.split(" ")) {
    const longer = `${lines.at(-1)} ${word}`.trim();
    if (ruler.measureText(longer).width > width && lines.at(-1)) lines.push(word);
    else lines[lines.length - 1] = longer;
  }
  return lines;
}

const box = (x, y, width, height, kind = "") => svg("rect", { x, y, width, height, class: `ap-box ${kind}` });
const words = (lines, x, y, kind = "ap-name", step = 17) => lines.map((line, i) =>
  svg("text", { x, y: y + i * step, class: kind, "text-anchor": kind === "ap-note" ? "start" : "middle", text: line }));

// A line through the points, with its head turned along the last segment.
function arrow(points, kind = "") {
  const [[fromX, fromY], [x, y]] = points.slice(-2);
  const turn = Math.atan2(y - fromY, x - fromX) * 180 / Math.PI;
  return svg("g", { class: `ap-arrow ${kind}` },
    svg("polyline", { points: points.join(" ") }),
    svg("path", { d: "M-6 -3.5L0 0L-6 3.5", transform: `translate(${x} ${y}) rotate(${turn})` }));
}

function across(width, detailed) {
  // The last column is a little wider, because its names sit on one line.
  const gap = detailed ? 34 : 22, extra = 14, w = Math.floor((width - gap * 5 - extra) / 6);
  const top = 1, tall = 140, middle = top + tall / 2;
  const left = (i) => i * (w + gap), center = (i) => left(i) + w / 2;
  const parts = [];
  STAGES.forEach(({ name, models }, i) => {
    if (models) {
      parts.push(box(left(i), top, w, tall), words(name, center(i), top + 20));
      models.forEach((model, k) => parts.push(
        svg("line", { x1: left(i), x2: left(i) + w, y1: top + 48 + k * 23, y2: top + 48 + k * 23, class: "ap-rule" }),
        words([model], center(i), top + 64 + k * 23, "ap-model")));
    } else parts.push(box(left(i), middle - 29, w, 58), words(name, center(i), middle - 4));
    if (i) parts.push(arrow([[left(i) - gap + 3, middle], [left(i) - 3, middle]]));
  });
  const last = left(5), wide = width - last - 1, fork = last - gap / 2;
  parts.push(arrow([[last - gap + 3, middle], [last - 3, middle]]));
  OUTCOMES.forEach((name, k) => {
    const y = middle + (k - 1) * 48, kind = k === 2 ? "review" : "";
    parts.push(box(last, y - 17, wide, 34, kind), words([name], last + wide / 2, y + 5));
    if (k !== 1) parts.push(arrow([[fork, middle], [fork, y], [last - 3, y]], kind));
  });
  const low = top + tall + 18;
  parts.push(arrow([[center(2), top + tall + 3], [center(2), low], [center(1), low], [center(1), middle + 32]], "retry"),
    words(["retry"], (center(1) + center(2)) / 2, low + 16, "ap-model"));
  let height = low + 22;
  if (detailed) {
    const notes = [...STAGES.map((stage) => stage.detail), REVIEW].map((text) => wrap(text, w));
    notes.forEach((lines, i) => parts.push(words(lines, left(i), height + 24, "ap-note", 18)));
    height += 24 + Math.max(...notes.map((lines) => lines.length)) * 18;
  }
  return [height, parts];
}

function down(width, detailed) {
  const w = width - 54, gap = 22, tall = 50, parts = [], middles = [];
  const tight = width < 260;                    // The narrowest phones stack the outcomes.
  let y = 1;
  STAGES.forEach(({ name, models, detail }, i) => {
    const notes = detailed ? wrap(detail, w - 24) : [];
    const height = 36 + (models ? tall : 0) + (notes.length ? notes.length * 18 + 4 : 0);
    parts.push(box(1, y, w, height), words([name.join(" ")], w / 2, y + 23), words(notes, 12, y + 43, "ap-note", 18));
    if (models) {
      const line = y + height - tall;
      parts.push(svg("line", { x1: 1, x2: w + 1, y1: line, y2: line, class: "ap-rule" }),
        models.map((model, k) => words([model], (w * ((k % 2) + 0.5)) / 2, line + 18 + Math.floor(k / 2) * 20, "ap-model")));
    }
    middles.push(y + height / 2);
    y += height;
    if (i < STAGES.length - 1) {
      parts.push(arrow([[w / 2, y + 3], [w / 2, y + gap - 3]]));
      y += gap;
    }
  });
  parts.push(arrow([[w + 4, middles[2]], [w + 13, middles[2]], [w + 13, middles[1]], [w + 4, middles[1]]], "retry"),
    svg("text", { x: w + 18, y: (middles[1] + middles[2]) / 2 + 4, class: "ap-model", text: "retry" }));
  const review = 104, other = (width - review - 18) / 2, fork = y + 14;
  let next = y + 32;
  if (!tight) parts.push(svg("polyline", { class: "ap-arrow", points: `${w / 2} ${y + 3} ${w / 2} ${fork}` }));
  OUTCOMES.forEach((name, k) => {
    const kind = k === 2 ? "review" : "";
    if (tight) {
      const top = y + 14 + k * 42, from = k ? top - 25 : y + 3;
      parts.push(arrow([[14, from], [14, top + 17], [33, top + 17]], kind), box(36, top, w - 35, 34, kind), words([name], 36 + (w - 35) / 2, top + 22));
      next = top;
      return;
    }
    const x = 1 + k * (other + 8), wide = k === 2 ? review : other;
    parts.push(arrow([[w / 2, fork], [x + wide / 2, fork], [x + wide / 2, next - 3]], kind),
      box(x, next, wide, 34, kind), words([name], x + wide / 2, next + 22));
  });
  const notes = detailed ? wrap(REVIEW, width) : [];
  parts.push(words(notes, 0, next + 56, "ap-note", 18));
  return [next + 35 + (notes.length ? 14 + notes.length * 18 : 0), parts];
}

function draw(width, detailed) {
  const [height, parts] = (width < 540 ? down : across)(width, detailed);
  return svg("svg", { width, height, viewBox: `0 0 ${width} ${height}`, class: "ap-diagram", role: "img", "aria-label": SUMMARY }, parts.flat(3));
}

export async function mount(host, context) {
  const plot = el("div"), large = el("div");
  const enlarge = el("button", { type: "button", class: "text-button", "aria-haspopup": "dialog", text: "Enlarge with notes" });
  const close = el("button", { type: "button", class: "project-modal-close", "aria-label": "Close enlarged diagram" }, el("span", { "aria-hidden": "true", text: "×" }));
  const sheet = el("dialog", { class: "project-dialog figure-sheet", "aria-label": "Image validation pipeline, enlarged" }, close, large);
  host.replaceChildren(plot,
    el("p", { class: "ap-under" }, enlarge),
    sheet);

  context.on(enlarge, "click", () => sheet.showModal());
  context.on(close, "click", () => sheet.close());
  context.on(sheet, "click", (event) => { if (event.target === sheet) sheet.close(); });
  context.onResize(plot, (width) => { if (width) plot.replaceChildren(draw(width, false)); });
  context.onResize(large, (width) => { if (width) large.replaceChildren(draw(width, true)); });
}
