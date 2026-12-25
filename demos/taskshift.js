// The room is an illustration of two label sets; the chart below it is measured data.
import { choices, el, svg } from "./util.js";

const COLS = 8, ROWS = 7, TW = 54, TH = 28, UP = 40;
const TURNS = [[0, -1], [1, 0], [0, 1], [-1, 0]];       // Headings, clockwise.
const START = {
  sofa: [2, 0], table: [2, 3], chair: [6, 4], cabinet: [0, 1], agent: [1, 6], goal: [6, 0],
};
const ITEMS = {
  cabinet: { label: "cabinet", size: [1, 1], height: 1.75 },
  sofa: { label: "sofa", size: [2, 1], height: 0.95 },
  table: { label: "table", size: [2, 1], height: 0.72 },
  chair: { label: "chair", size: [1, 1], height: 1.05 },
};
const SHAPES = {
  cabinet: [[0.08, 0.06, 0, 0.92, 0.8, 1.75]],
  sofa: [[0.04, 0.06, 0.08, 1.96, 0.94, 0.42], [0.04, 0.06, 0.42, 1.96, 0.32, 0.95], [0.04, 0.32, 0.42, 0.26, 0.94, 0.62], [1.74, 0.32, 0.42, 1.96, 0.94, 0.62]],
  table: [[0.12, 0.14, 0, 0.22, 0.24, 0.64], [1.78, 0.14, 0, 1.88, 0.24, 0.64], [0.12, 0.76, 0, 0.22, 0.86, 0.64], [1.78, 0.76, 0, 1.88, 0.86, 0.64], [0.06, 0.08, 0.64, 1.94, 0.92, 0.72]],
  chair: [[0.2, 0.2, 0, 0.28, 0.28, 0.42], [0.72, 0.2, 0, 0.8, 0.28, 0.42], [0.2, 0.72, 0, 0.28, 0.8, 0.42], [0.72, 0.72, 0, 0.8, 0.8, 0.42], [0.16, 0.16, 0.42, 0.84, 0.84, 0.5], [0.16, 0.16, 0.5, 0.84, 0.25, 1.05]],
};

const at = (x, y, z = 0) => [((x - y) * TW) / 2, ((x + y) * TH) / 2 - z * UP];
const points = (...corners) => corners.map((corner) => at(...corner).map((value) => value.toFixed(1)).join(",")).join(" ");
const face = (name, ...corners) => svg("polygon", { class: name, points: points(...corners) });

function box([x0, y0, z0, x1, y1, z1]) {
  return [
    face("face-left", [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]),
    face("face-right", [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]),
    face("face-top", [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]),
  ];
}

const sizeOf = (id) => ITEMS[id]?.size ?? [1, 1];
function cells(id, [x, y]) {
  const [w, d] = sizeOf(id);
  return Array.from({ length: w * d }, (_, i) => `${x + (i % w)},${y + Math.floor(i / w)}`);
}
function obstacles(place) {
  return new Set(Object.keys(ITEMS).flatMap((id) => cells(id, place[id])));
}
function fits(place, id, next) {
  const [w, d] = sizeOf(id);
  if (next[0] < 0 || next[1] < 0 || next[0] + w > COLS || next[1] + d > ROWS) return false;
  const mine = new Set(cells(id, next));
  return !Object.keys(place).some((other) => other !== id && cells(other, place[other]).some((cell) => mine.has(cell)));
}

// Fewest steps, then fewest turns, starting from the agent's heading.
function plan(place, heading) {
  const blocked = obstacles(place);
  const goal = place.goal.join();
  const open = [{ cell: place.agent, heading, cost: 0, path: [place.agent] }];
  const seen = new Set(), reachable = new Set();
  let route = null;
  while (open.length) {
    open.sort((a, b) => a.cost - b.cost);
    const node = open.shift(), id = `${node.cell}|${node.heading}`;
    if (seen.has(id)) continue;
    seen.add(id);
    reachable.add(node.cell.join());
    if (!route && node.cell.join() === goal) route = node.path;
    TURNS.forEach(([dx, dy], turn) => {
      const cell = [node.cell[0] + dx, node.cell[1] + dy];
      if (cell[0] < 0 || cell[1] < 0 || cell[0] >= COLS || cell[1] >= ROWS || blocked.has(cell.join())) return;
      open.push({ cell, heading: turn, cost: node.cost + 1 + (turn === node.heading ? 0 : 0.01), path: [...node.path, cell] });
    });
  }
  return { route, reachable, blocked };
}

function labels(place, heading, { route, blocked }) {
  const ahead = [place.agent[0] + TURNS[heading][0], place.agent[1] + TURNS[heading][1]];
  const outside = ahead[0] < 0 || ahead[1] < 0 || ahead[0] >= COLS || ahead[1] >= ROWS;
  // Only the cabinet is tall enough to hide the goal from the agent.
  let visible = true;
  const hide = new Set(cells("cabinet", place.cabinet));
  for (let i = 1; i < 60; i++) {
    const spot = [0, 1].map((k) => Math.floor(place.agent[k] + 0.5 + ((place.goal[k] - place.agent[k]) * i) / 60));
    if (hide.has(spot.join())) visible = false;
  }
  let action = "none, no route";
  if (route?.length === 2 || route?.length === 1) action = "Stop";
  else if (route) {
    const turn = TURNS.findIndex(([dx, dy]) => dx === route[1][0] - place.agent[0] && dy === route[1][1] - place.agent[1]);
    action = turn === heading ? "MoveAhead" : (turn - heading + 4) % 4 === 3 ? "RotateLeft" : "RotateRight";
  }
  return {
    "path ahead": outside || blocked.has(ahead.join()) ? "blocked" : "clear",
    "goal visible": visible ? "yes" : "no",
    "best action": action,
    "route to goal": route ? `${route.length - 1} steps` : "blocked",
  };
}

function behind(a, b) {
  const [aw, ad] = sizeOf(a.id), [bw, bd] = sizeOf(b.id);
  return a.at[0] + aw <= b.at[0] || a.at[1] + ad <= b.at[1]
    ? !(b.at[0] + bw <= a.at[0] || b.at[1] + bd <= a.at[1]) || a.at[0] + a.at[1] < b.at[0] + b.at[1]
    : false;
}
function depthOrder(place) {
  const left = Object.keys(place).filter((id) => id !== "goal").map((id) => ({ id, at: place[id] }));
  const order = [];
  while (left.length) {
    let next = left.findIndex((item) => left.every((other) => other === item || !behind(other, item)));
    if (next < 0) next = 0;
    order.push(...left.splice(next, 1));
  }
  return order.map((item) => item.id);
}

function chart(data, note, width) {
  const blocks = Object.keys(data.tuned);
  const left = 66, right = 14, row = 25, top = 8, height = top + row * blocks.length + 40;
  const x = (value) => left + ((value - 0.9) / 0.1) * (width - left - right);
  const y = (i) => top + row * (i + 0.5) + (i === blocks.length - 1 ? 9 : 0);   // Room for the mean label.
  // Seeds that would overlap step off the line, so all eight can be counted.
  const placed = [];
  const lane = (value) => {
    const spot = [0, -8, 8, -16, 16].find((dy) => placed.every(([px, py]) => Math.hypot(px - x(value), py - dy) >= 8)) ?? 0;
    placed.push([x(value), spot]);
    return spot;
  };
  return svg("svg", { width, height, class: "ts-chart", role: "img", "aria-label": "Similarity by block. Blocks 0, 3, 6 and 9 stay at 1.000 in both conditions. Block 11 falls to a mean of 0.945 across eight seeds when it is trained." },
    [0.9, 0.92, 0.94, 0.96, 0.98, 1].flatMap((tick) => [
      svg("line", { x1: x(tick), x2: x(tick), y1: top, y2: height - 22, class: "grid" }),
      width > 420 || Math.round(tick * 100) % 4 === 2 || tick === 1
        ? svg("text", { x: x(tick), y: height - 6, class: "tick", "text-anchor": tick === 1 ? "end" : "middle", text: tick.toFixed(2) }) : null,
    ]),
    blocks.map((block, i) => {
      const values = data.tuned[block], same = values.every((value) => value === 1);
      return svg("g", {},
        svg("text", { x: 0, y: y(i) + 4, class: "series", text: `Block ${block.split("_")[1]}` }),
        svg("circle", { cx: x(1), cy: y(i), r: 6.5, class: "ring" }),
        same ? svg("circle", { cx: x(1), cy: y(i), r: 3, class: "dot warm" }) : [
          svg("line", { x1: x(data.block11.treatment_mean), x2: x(data.block11.treatment_mean), y1: y(i) - 11, y2: y(i) + 11, class: "mean" }),
          svg("text", { x: x(data.block11.treatment_mean) + 2, y: y(i) - 15, class: "series", "text-anchor": "end", text: `mean ${data.block11.treatment_mean.toFixed(3)}` }),
          ...values.map((value, seed) => {
            const dot = svg("circle", { cx: x(value), cy: y(i) + lane(value), r: 4, class: "dot warm seed" });
            dot.addEventListener("pointerenter", () => { note.textContent = `Seed ${data.seeds[seed]}: ${value.toFixed(3)}`; });
            dot.addEventListener("pointerleave", () => { note.textContent = ""; });
            return dot;
          }),
        ]);
    }));
}

export async function mount(host, context) {
  const data = await context.data("taskshift");
  if (context.signal.aborted) return;
  let place = structuredClone(START);
  const heading = 0;
  let mode = "recognition";
  let drag = null;
  let order = "";

  // Room shell
  const corner = [0, 0], tall = 2.35;
  const shell = svg("g", { class: "shell", "aria-hidden": "true" },
    face("wall wall-left", [0, ROWS, 0], [...corner, 0], [...corner, tall], [0, ROWS, tall]),
    face("wall wall-right", [...corner, 0], [COLS, 0, 0], [COLS, 0, tall], [...corner, tall]),
    face("window", [0, 5.4, 0.95], [0, 2.8, 0.95], [0, 2.8, 1.95], [0, 5.4, 1.95]),
    svg("polyline", { class: "frame", points: points([0, 4.1, 0.95], [0, 4.1, 1.95]) }),
    svg("g", { class: "door" },
      face("door-panel", [6.12, 0, 0], [6.88, 0, 0], [6.88, 0, 1.9], [6.12, 0, 1.9]),
      svg("circle", { cx: at(6.74, 0, 0.9)[0], cy: at(6.74, 0, 0.9)[1], r: 1.6, class: "knob" })));
  const tiles = new Map();
  const floor = svg("g", { "aria-hidden": "true" });
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const tile = face("tile", [x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]);
      tiles.set(`${x},${y}`, tile);
      floor.append(tile);
    }
  }
  const route = svg("polyline", { class: "route", "aria-hidden": "true" });
  const goal = svg("g", { class: "movable goal", tabindex: 0, role: "button" },
    face("goal-tile", [0.1, 0.1], [0.9, 0.1], [0.9, 0.9], [0.1, 0.9]),
    face("goal-mark", [0.34, 0.34], [0.66, 0.34], [0.66, 0.66], [0.34, 0.66]));
  const [cx, cy] = at(0.5, 0.5);
  const arrow = [[0.5, -0.12], [0.72, 0.2], [0.5, 0.1], [0.28, 0.2]];
  const agent = svg("g", { class: "movable agent", tabindex: 0, role: "button" },
    svg("ellipse", { cx, cy, rx: 15, ry: 8, class: "agent-base" }),
    svg("path", { d: `M${cx - 12} ${cy - 2}v-15a12 6.4 0 0 1 24 0v15a12 6.4 0 0 1 -24 0z`, class: "agent-body" }),
    svg("ellipse", { cx, cy: cy - 17, rx: 12, ry: 6.4, class: "agent-top" }),
    face("agent-arrow", ...arrow));
  const groups = { goal, agent };
  for (const [id, shapes] of Object.entries(SHAPES)) {
    const [w, d] = ITEMS[id].size;
    groups[id] = svg("g", { class: `movable furniture ${id}`, tabindex: 0, role: "button" },
      face("hit", [0, 0], [w, 0], [w, d], [0, d]),
      shapes.flatMap(box),
      id === "cabinet" ? [
        svg("polyline", { class: "seam", points: points([0.5, 0.8, 0.12], [0.5, 0.8, 1.64]) }),
        svg("polyline", { class: "seam", points: points([0.08, 0.8, 0.88], [0.92, 0.8, 0.88]) })] : null,
      id === "sofa" ? svg("polyline", { class: "seam", points: points([1, 0.32, 0.42], [1, 0.94, 0.42], [1, 0.94, 0.1]) }) : null);
  }
  const stage = svg("g");
  const tags = svg("g", { class: "tags", "aria-hidden": "true" });
  const room = svg("svg", { class: "ts-room", viewBox: "-200 -104 426 324", role: "group", "aria-label": "A small room with movable furniture" },
    shell, floor, goal, route, stage, tags);
  const names = { ...Object.fromEntries(Object.entries(ITEMS).map(([id, item]) => [id, item.label])), agent: "agent", goal: "goal" };

  // The two label sets
  const facts = new Map();
  const list = (id, title, entries) => el("div", { class: "ts-labels", "data-set": id },
    el("p", { class: "demo-label", text: title }),
    el("dl", {}, entries.map(([name, value]) => {
      const cell = el("dd", { text: value });
      facts.set(name, cell);
      return el("div", {}, el("dt", { text: name }), cell);
    })));
  const reset = el("button", { type: "button", class: "text-button", text: "Reset the room" });
  const status = el("p", { class: "visually-hidden", "aria-live": "polite" });
  const note = el("p", { class: "demo-hint", "data-seed": "" });
  const plot = el("div", { class: "ts-plot" });

  host.replaceChildren(
    el("div", { class: "ts-top" },
      choices(context, {
        legend: "Training objective",
        items: [["recognition", "Recognition"], ["navigation", "Navigation"]],
        value: mode,
        onChange(next) { mode = next; render(); },
      }), reset),
    el("div", { class: "ts-body" },
      room,
      el("div", { class: "ts-side" },
        list("recognition", "Recognition labels", [["objects", "cabinet, chair, door, sofa, table"], ["room", "LivingRoom"]]),
        list("navigation", "Navigation labels", [["path ahead", ""], ["goal visible", ""], ["best action", ""], ["route to goal", ""]]),
        el("p", { class: "demo-hint", text: "Drag anything. The room is only an illustration; no model runs in it." }))),
    el("div", { class: "ts-measured" },
      el("div", {},
        el("p", { class: "ts-heading", text: "How alike are the two trained models, block by block?" }),
        el("ul", { class: "demo-legend" },
          el("li", {}, el("span", { class: "swatch ring" }), "Backbone frozen"),
          el("li", {}, el("span", { class: "swatch warm" }), "Final block trained, eight seeds")),
        note),
      plot),
    status);

  function render(changedBy) {
    const result = plan(place, heading), next = labels(place, heading, result);
    host.dataset.mode = mode;
    for (const [id, tile] of tiles) {
      tile.setAttribute("class", `tile${result.blocked.has(id) ? " blocked" : result.reachable.has(id) ? " free" : ""}`);
    }
    route.setAttribute("points", (result.route ?? []).map(([x, y]) => at(x + 0.5, y + 0.5).join(",")).join(" "));
    for (const [id, group] of Object.entries(groups)) {
      const [px, py] = at(...place[id]);
      group.setAttribute("transform", `translate(${px} ${py})`);
      group.setAttribute("aria-label", `${names[id]}, column ${place[id][0] + 1}, row ${place[id][1] + 1}. Arrow keys move it.`);
    }
    const nextOrder = depthOrder(place);
    if (nextOrder.join() !== order) {
      const focused = stage.contains(document.activeElement) ? document.activeElement : null;
      order = nextOrder.join();
      stage.replaceChildren(...nextOrder.map((id) => groups[id]));
      focused?.focus({ preventScroll: true });
    }
    tags.replaceChildren(...(mode === "recognition"
      ? [...Object.entries(ITEMS).map(([id, item]) => [item.label, at(place[id][0] + item.size[0] / 2, place[id][1] + item.size[1] / 2, item.height)]), ["door", at(6.5, 0, 1.9)]]
      : [["goal", at(place.goal[0] + 0.5, place.goal[1] + 0.5, 0.15)], ["agent", at(place.agent[0] + 0.5, place.agent[1] + 0.5, 0.62)]]
    ).flatMap(([name, [x, y]]) => [
      svg("line", { x1: x, x2: x, y1: y, y2: y - 13 }),
      svg("text", { x, y: y - 17, "text-anchor": "middle", text: name }),
    ]));
    for (const [name, value] of Object.entries(next)) {
      const cell = facts.get(name);
      if (cell.textContent === value) continue;
      cell.textContent = value;
      if (!changedBy) continue;
      cell.classList.remove("changed");
      void cell.offsetWidth;            // Restart the highlight on consecutive changes.
      cell.classList.add("changed");
    }
    reset.disabled = Object.entries(START).every(([id, spot]) => spot.join() === place[id].join());
    if (changedBy) status.textContent = `${names[changedBy]} moved. Route to goal: ${next["route to goal"]}. Best action: ${next["best action"]}.`;
  }

  function move(id, next) {
    if (next.join() === place[id].join() || !fits(place, id, next)) return false;
    place = { ...place, [id]: next };
    render(id);
    return true;
  }
  function floorPoint(event) {
    const spot = new DOMPoint(event.clientX, event.clientY).matrixTransform(room.getScreenCTM().inverse());
    const across = spot.x / (TW / 2), down = spot.y / (TH / 2);
    return [(across + down) / 2, (down - across) / 2];
  }

  for (const [id, group] of Object.entries(groups)) {
    context.on(group, "pointerdown", (event) => {
      if (event.button) return;
      const from = floorPoint(event);
      drag = { id, pointer: event.pointerId, offset: [from[0] - place[id][0], from[1] - place[id][1]] };
      group.classList.add("held");
      group.focus({ preventScroll: true });
      event.preventDefault();
    });
    // touch-action is ignored on elements inside an SVG, so stop the page scrolling here.
    context.on(group, "touchstart", (event) => event.preventDefault(), { passive: false });
    context.on(group, "keydown", (event) => {
      const step = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[event.key];
      if (!step) return;
      event.preventDefault();
      move(id, [place[id][0] + step[0], place[id][1] + step[1]]);
    });
  }
  // On window, because reordering the groups for depth would drop a pointer capture.
  context.on(window, "pointermove", (event) => {
    if (!drag || event.pointerId !== drag.pointer) return;
    const spot = floorPoint(event);
    move(drag.id, [0, 1].map((axis) => Math.round(spot[axis] - drag.offset[axis])));
  });
  const release = (event) => {
    if (!drag || event.pointerId !== drag.pointer) return;
    groups[drag.id].classList.remove("held");
    drag = null;
  };
  context.on(window, "pointerup", release);
  context.on(window, "pointercancel", release);
  context.on(reset, "click", () => { place = structuredClone(START); render("sofa"); status.textContent = "Room reset."; host.querySelector("input:checked").focus({ preventScroll: true }); });

  render();
  // Keep the labels a constant size on screen while the drawing scales.
  context.onResize(room, () => {
    const scale = room.getBoundingClientRect().width / 426;
    if (scale) room.style.setProperty("--tag-size", `${(14 / scale).toFixed(2)}px`);
  });
  context.onResize(plot, (width) => { if (width) plot.replaceChildren(chart(data, note, width)); });
}
