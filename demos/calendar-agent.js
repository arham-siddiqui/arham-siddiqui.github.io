// A simplified sketch of trust-gated autonomy. The six levels follow the project report;
// the events, thresholds and update weights are invented for this page.
import { clamp, el, svg } from "./util.js";

const LEVELS = [
  ["Action support", "Only does exactly what you ask."],
  ["Batch processing", "Fills in the details of a request."],
  ["Shared control", "Suggests an idea and lets you pick the time."],
  ["Decision support", "Proposes a complete event for approval."],
  ["Blended decision making", "Pencils in a tentative event."],
  ["Supervisory control", "Adds the event, and you can undo it."],
];
const NEEDED = [0, 0.4, 0.55, 0.63, 0.69, 0.76];         // Cautious trust required for each level.
const DAY = [8, 18];
const FIXED = [["Dentist", 9, 10], ["Seminar", 11, 12]];
const REQUESTS = [
  { title: "Standup", start: 10, end: 10.5, moved: 10.5, loose: "this morning" },
  { title: "Lunch with Sam", start: 12.5, end: 13.5, moved: 12, loose: "around midday" },
  { title: "Study block", start: 13.5, end: 15, moved: 14, loose: "this afternoon" },
  { title: "Review prep", start: 15.5, end: 16.5, moved: 16, loose: "before Friday" },
  { title: "Call home", start: 17, end: 17.5, moved: 17.5, loose: "this evening" },
];

const hour = (value) => `${((Math.floor(value) + 11) % 12) + 1}:${value % 1 ? "30" : "00"}`;
const span = ({ start, end }) => `${hour(start)} to ${hour(end)}`;
const percent = (value) => `${((value - DAY[0]) / (DAY[1] - DAY[0])) * 100}%`;

function offer(level, event) {
  const name = event.title[0].toLowerCase() + event.title.slice(1);
  return [
    `You ask: “Put ${name} at ${span(event)}.”`,
    `You ask: “Add ${name} ${event.loose}.”`,
    `The agent asks: “Would ${name} help ${event.loose}? Tell me when suits you.”`,
    `The agent proposes: “${event.title}, ${span(event)}.”`,
    `The agent pencils in “${event.title}”, ${span(event)}.`,
    `The agent has already added “${event.title}”, ${span(event)}.`,
  ][level - 1];
}

export async function mount(host, context) {
  let good, bad, level, turn, history, booked, message;

  const track = el("div", { class: "ca-track" });
  const hours = el("div", { class: "ca-hours", "aria-hidden": "true" }, [8, 10, 12, 14, 16, 18].map((value) => el("span", { style: `left:${percent(value)}`, text: hour(value).replace(":00", "") })));
  const says = el("p", { class: "ca-says" });
  const button = (action, text) => el("button", { type: "button", class: "demo-button", "data-action": action, text });
  const actions = el("div", { class: "ca-actions" }, button("accept", "Accept"), button("edit", "Edit the time"), button("reject", "Reject"));
  const status = el("p", { class: "ca-status", "aria-live": "polite" });
  const ladder = el("ol", { class: "ca-ladder", reversed: true }, [...LEVELS].reverse().map(([name, text], i) =>
    el("li", { value: 6 - i }, el("span", { text: name }), el("span", { class: "demo-hint", text }))));
  const plot = svg("svg", { class: "ca-plot", "aria-hidden": "true" });
  const trust = el("p", { class: "demo-hint" });
  const reset = el("button", { type: "button", class: "text-button", text: "Start over" });

  host.replaceChildren(
    track, hours,
    el("div", { class: "ca-turn" }, says, actions),
    status,
    el("div", { class: "ca-body" }, ladder, el("div", {}, plot, el("div", { class: "pv-under" }, trust, reset))));

  const mean = () => good / (good + bad);
  const spread = () => Math.sqrt((good * bad) / ((good + bad) ** 2 * (good + bad + 1)));
  const event = () => REQUESTS[turn % REQUESTS.length];

  function restart() {
    good = 1; bad = 1; level = 1; turn = 0; history = [{ level: 1 }]; booked = [];
    message = "A new user, so the agent starts at level 1.";
    render();
  }

  function respond(action) {
    const now = event();
    if (action === "accept") { good += 1; booked.push(now); }
    if (action === "edit") { bad += 0.5; booked.push({ ...now, start: now.moved, end: now.moved + now.end - now.start }); }
    if (action === "reject") bad += 1;
    const cautious = mean() - spread();
    const earned = NEEDED.filter((needed) => cautious >= needed).length;
    const before = level;
    // One step up at a time, up to two down, and never up after a correction.
    level = clamp(level + clamp(earned - level, -2, action === "accept" ? 1 : 0) - (action === "reject" && earned >= level ? 1 : 0), 1, 6);
    history.push({ level, action });
    turn += 1;
    if (turn % REQUESTS.length === 0) booked = [];
    const cause = { accept: "You accepted", edit: "You moved the event", reject: "You rejected it" }[action];
    message = level > before ? `${cause}, so autonomy rises to level ${level}.`
      : level < before ? `${cause}, so autonomy drops to level ${level}.`
        : `${cause}. Autonomy stays at level ${level}.`;
    render();
  }

  function block({ title, start, end }, kind) {
    return el("span", { class: `ca-event ${kind}${end - start < 1 ? " short" : ""}`, style: `left:${percent(start)};width:${((end - start) / (DAY[1] - DAY[0])) * 100}%`, title: `${title}, ${span({ start, end })}` }, el("span", { text: title }));
  }

  function draw() {
    const width = plot.parentElement.clientWidth, height = 176;
    if (!width) return;
    const shown = history.slice(-16), first = history.length - shown.length;
    const x = (i) => 22 + (i / Math.max(8, shown.length - 1)) * (width - 34), y = (value) => height - 14 - ((value - 1) / 5) * (height - 28);
    plot.setAttribute("width", width);
    plot.setAttribute("height", height);
    plot.replaceChildren(
      ...LEVELS.flatMap((_, i) => [svg("line", { x1: 16, x2: width, y1: y(i + 1), y2: y(i + 1), class: "grid" }), svg("text", { x: 0, y: y(i + 1) + 4, class: "tick", text: i + 1 })]),
      svg("path", { class: "line warm", d: shown.map((point, i) => (i ? `H${x(i).toFixed(1)}V${y(point.level)}` : `M${x(0)} ${y(point.level)}`)).join("") }),
      ...shown.map((point, i) => (first + i === 0 ? null : svg("text", { x: x(i), y: y(point.level) - 7, "text-anchor": "middle", class: "series", text: { accept: "✓", edit: "~", reject: "✗" }[point.action] }))).filter(Boolean),
      svg("circle", { cx: x(shown.length - 1), cy: y(level), r: 4.5, class: "dot warm" }));
  }

  function render() {
    const now = event(), text = offer(level, now);
    const kind = ["asked", "asked", "vague", "proposed", "tentative", "added"][level - 1];
    track.replaceChildren(...FIXED.map(([title, start, end]) => block({ title, start, end }, "fixed")), ...booked.map((item) => block(item, "booked")),
      block(kind === "vague" ? { ...now, start: Math.max(DAY[0], now.start - 0.5), end: Math.min(DAY[1], now.end + 0.5) } : now, kind));
    says.textContent = text;
    status.textContent = message;
    [...ladder.children].forEach((item, i) => { if (6 - i === level) item.setAttribute("aria-current", "step"); else item.removeAttribute("aria-current"); });
    trust.textContent = `Trust estimate ${mean().toFixed(2)} ± ${spread().toFixed(2)}`;
    draw();
  }

  context.on(actions, "click", (click) => { const action = click.target.closest("button")?.dataset.action; if (action) respond(action); });
  context.on(reset, "click", restart);
  restart();
  context.onResize(plot.parentElement, draw);
}
