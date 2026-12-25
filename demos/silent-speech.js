// Plays short RVTALL excerpts (Ge et al. 2023, CC BY 4.0) beside recorded held-out predictions.
import { bytes, choices, clamp, el, svg } from "./util.js";

const SENSORS = [
  ["lip", "Lip landmarks"],
  ["uwb", "UWB radar"],
  ["laser", "Laser speckle"],
  ["mmwave", "mmWave radar"],
  ["fusion", "All four, fused"],
];
const INSET = 9;                 // Matches half the slider thumb.
const SCALE = 210;               // Lip width in drawing units.
const UPPER = [0, 1, 2, 3, 4, 5, 6], LOWER = [6, 7, 8, 9, 10, 11, 0];
const INNER_UPPER = [12, 13, 14, 15, 16], INNER_LOWER = [16, 17, 18, 19, 12];

// Catmull-Rom through each half of the lip, which keeps the mouth corners sharp.
function curve(points, order, first) {
  let d = first ? `M${points[order[0]].join(" ")}` : "";
  for (let i = 0; i < order.length - 1; i++) {
    const p0 = points[order[Math.max(0, i - 1)]], p1 = points[order[i]];
    const p2 = points[order[i + 1]], p3 = points[order[Math.min(order.length - 1, i + 2)]];
    d += `C${[0, 1].map((k) => (p1[k] + (p2[k] - p0[k]) / 6).toFixed(1)).join(" ")} `
      + `${[0, 1].map((k) => (p2[k] - (p3[k] - p1[k]) / 6).toFixed(1)).join(" ")} `
      + p2.map((value) => value.toFixed(1)).join(" ");
  }
  return d;
}

function decode(utterance) {
  const raw = bytes(utterance.lips.data);
  const frames = Array.from({ length: utterance.lips.frames }, (_, frame) =>
    Array.from({ length: 20 }, (_, point) => [0, 1].map((axis) => (raw[frame * 40 + point * 2 + axis] / 255) * 1.6 - 0.8)));
  const gap = (frame) => [[13, 19], [14, 18], [15, 17]].reduce((sum, [a, b]) => sum + Math.max(0, frame[b][1] - frame[a][1]), 0) / 3;
  return {
    frames,
    opening: frames.map(gap),
    uwb: bytes(utterance.uwb.data),
    mmwave: bytes(utterance.mmwave.data),
    low: bytes(utterance.laser.lo),
    high: bytes(utterance.laser.hi),
  };
}

const rgb = (text) => text.trim().match(/[a-f\d]{2}/gi).map((part) => parseInt(part, 16));

export async function mount(host, context) {
  const data = await context.data("silent-speech");
  if (context.signal.aborted) return;
  const decoded = new Map();
  let utterance = data.utterances[0];
  let signal = null;
  let time = 0;
  let sensor = "fusion";

  // Lips
  const lipFill = svg("path", { class: "lip", "fill-rule": "evenodd" });
  const mouth = svg("path", { class: "mouth" });
  const dots = Array.from({ length: 20 }, () => svg("circle", { r: 2.6, class: "landmark" }));
  const gauge = svg("path", { class: "gauge" });
  const lips = svg("svg", { viewBox: "-135 -88 270 190", class: "ss-lips", role: "img", "aria-label": "Outline of the speaker's lips drawn from 20 tracked landmarks" },
    mouth, lipFill, gauge, ...dots);

  // Signals
  const canvases = { uwb: el("canvas", { "aria-hidden": "true" }), mmwave: el("canvas", { "aria-hidden": "true" }) };
  const gapPath = svg("path", { class: "trace" });
  const laserPath = svg("path", { class: "trace fill" });
  const strip = (id, title, content) => el("div", { class: `ss-strip ss-${id}`, "data-sensor": id },
    el("p", { text: title }), content);
  const plot = (path) => svg("svg", { viewBox: "0 0 1000 100", preserveAspectRatio: "none", "aria-hidden": "true" }, path);
  const playhead = el("div", { class: "ss-playhead", "aria-hidden": "true" });
  const strips = el("div", { class: "ss-strips" },
    strip("lip", "Lip opening", plot(gapPath)),
    strip("uwb", "UWB radar", canvases.uwb),
    strip("mmwave", "mmWave radar", canvases.mmwave),
    strip("laser", "Laser speckle", plot(laserPath)),
    playhead);

  const play = el("button", { type: "button", class: "text-button ss-play", text: "Play" });
  const replay = el("button", { type: "button", class: "text-button", text: "Replay" });
  const clock = el("span", { class: "demo-hint ss-clock" });
  const scrub = el("input", { type: "range", class: "slider", min: 0, max: 1, step: 0.01, value: 0, "aria-label": "Playback position" });

  // Predictions and measured accuracy
  const rows = new Map();
  const groupName = "silent-speech-sensor";
  const table = el("fieldset", { class: "ss-table" },
    el("legend", { class: "visually-hidden", text: "Compare a sensor with fusion" }),
    el("div", { class: "ss-row ss-head", "aria-hidden": "true" },
      el("span", { text: "Sensor" }), el("span", { text: "Guess" }), el("span", { text: "Accuracy on unseen speakers" })),
    SENSORS.map(([id, label]) => {
      const guess = el("span", { class: "ss-guess" });
      const [value] = data.accuracy[id];
      rows.set(id, guess);
      return el("label", { class: "ss-row" },
        el("span", {}, el("input", { type: "radio", name: groupName, value: id, checked: id === sensor }), el("span", { class: "ss-name", text: label })),
        guess,
        el("span", { class: "ss-bar" },
          el("span", { class: "ss-track" }, el("span", { class: "ss-fill", style: `width:${value}%` }), el("span", { class: "ss-chance", style: `left:${data.chance}%` })),
          el("span", { class: "ss-value", text: `${value.toFixed(1)}%` })));
    }));
  const comparison = el("p", { class: "ss-comparison visually-hidden", "aria-live": "polite" });

  host.replaceChildren(
    choices(context, {
      legend: "Utterance",
      items: data.utterances.map((item) => [item.id, item.text]),
      value: utterance.id,
      onChange(id) { select(data.utterances.find((item) => item.id === id)); if (!context.reducedMotion()) start(); },
    }),
    el("div", { class: "ss-body" },
      el("div", { class: "ss-face" }, lips),
      el("div", { class: "ss-signals" }, strips, scrub, el("div", { class: "ss-controls" }, play, replay, clock))),
    table, comparison);

  function paint() {
    const style = getComputedStyle(host);
    const low = rgb(style.getPropertyValue("--panel")), high = rgb(style.getPropertyValue("--signal-deep"));
    for (const id of ["uwb", "mmwave"]) {
      const { rows: height, cols: width } = utterance[id];
      const canvas = canvases[id], pixels = signal[id];
      canvas.width = width;
      canvas.height = height;
      const paintbrush = canvas.getContext("2d"), image = paintbrush.createImageData(width, height);
      for (let row = 0; row < height; row++) {
        for (let col = 0; col < width; col++) {
          const level = pixels[(height - 1 - row) * width + col] / 255, at = (row * width + col) * 4;
          for (let k = 0; k < 3; k++) image.data[at + k] = low[k] + (high[k] - low[k]) * level;
          image.data[at + 3] = 255;
        }
      }
      paintbrush.putImageData(image, 0, 0);
    }
  }

  function show() {
    const place = clamp(time / utterance.duration, 0, 1);
    const position = place * (signal.frames.length - 1), before = Math.floor(position), mix = position - before;
    const a = signal.frames[before], b = signal.frames[Math.min(before + 1, signal.frames.length - 1)];
    const points = a.map((point, i) => point.map((value, axis) => (value + (b[i][axis] - value) * mix) * SCALE));
    const outer = curve(points, UPPER, true) + curve(points, LOWER) + "Z";
    const inner = curve(points, INNER_UPPER, true) + curve(points, INNER_LOWER) + "Z";
    lipFill.setAttribute("d", outer + inner);
    mouth.setAttribute("d", inner);
    points.forEach(([px, py], i) => { dots[i].setAttribute("cx", px.toFixed(1)); dots[i].setAttribute("cy", py.toFixed(1)); });
    gauge.setAttribute("d", `M122 ${points[14][1].toFixed(1)}h8m-4 0V${Math.max(points[14][1], points[18][1]).toFixed(1)}m-4 0h8`);
    playhead.style.left = `calc(${INSET}px + (100% - ${INSET * 2}px) * ${place})`;
    scrub.value = time;
    scrub.setAttribute("aria-valuetext", `${time.toFixed(1)} of ${utterance.duration.toFixed(1)} seconds`);
    clock.textContent = `${time.toFixed(1)} / ${utterance.duration.toFixed(1)} s`;
  }

  function select(next) {
    stop();
    utterance = next;
    if (!decoded.has(next.id)) decoded.set(next.id, decode(next));
    signal = decoded.get(next.id);
    scrub.max = next.duration;
    const peak = Math.max(0.12, ...signal.opening);
    gapPath.setAttribute("d", signal.opening.map((value, i) =>
      `${i ? "L" : "M"}${((i / (signal.opening.length - 1)) * 1000).toFixed(1)} ${(96 - (value / peak) * 88).toFixed(1)}`).join(""));
    const edge = (values, i) => `${((i / (values.length - 1)) * 1000).toFixed(1)} ${(100 - (values[i] / 255) * 100).toFixed(1)}`;
    const count = signal.high.length;
    laserPath.setAttribute("d", `M${Array.from({ length: count }, (_, i) => edge(signal.high, i)).join("L")}`
      + `L${Array.from({ length: count }, (_, i) => edge(signal.low, count - 1 - i)).join("L")}Z`);
    for (const [id, cell] of rows) {
      const { guess, ok } = next.pred[id];
      cell.className = `ss-guess ${ok ? "right" : "wrong"}`;
      cell.replaceChildren(el("span", { class: "ss-mark", "aria-hidden": "true", text: ok ? "✓" : "✗" }), guess,
        el("span", { class: "visually-hidden", text: ok ? " (correct)" : " (wrong)" }));
    }
    // With motion reduced, rest on the most open frame rather than on silence.
    time = context.reducedMotion() ? (signal.opening.indexOf(Math.max(...signal.opening)) / (signal.opening.length - 1)) * next.duration : 0;
    paint();
    show();
  }

  function compare() {
    host.dataset.sensor = sensor;
    const [fused] = data.accuracy.fusion, [value, deviation] = data.accuracy[sensor];
    comparison.textContent = sensor === "fusion"
      ? `Fusion averages ${value.toFixed(1)}% (SD ${deviation.toFixed(1)} across five folds), ${(fused - data.accuracy.lip[0]).toFixed(1)} points above lips alone. Guessing would score ${data.chance}%.`
      : `${SENSORS.find(([id]) => id === sensor)[1]} alone averages ${value.toFixed(1)}% (SD ${deviation.toFixed(1)} across five folds). Fusion is ${(fused - value).toFixed(1)} points higher.`;
  }

  const loop = context.loop((elapsed) => {
    time += elapsed;
    if (time >= utterance.duration) { time = utterance.duration; stop(); }
    show();
  });
  function start() {
    if (time >= utterance.duration) time = 0;
    play.textContent = "Pause";
    loop.start();
  }
  function stop() {
    play.textContent = "Play";
    loop.stop();
  }
  function seek(next) {
    stop();
    time = clamp(next, 0, utterance.duration);
    show();
  }

  context.on(play, "click", () => (loop.running ? stop() : start()));
  context.on(replay, "click", () => { time = 0; start(); });
  context.on(scrub, "input", () => seek(Number(scrub.value)));
  const pick = (event) => {
    const box = strips.getBoundingClientRect();
    seek(((event.clientX - box.left - INSET) / (box.width - INSET * 2)) * utterance.duration);
  };
  context.on(strips, "pointerdown", (event) => { strips.setPointerCapture(event.pointerId); pick(event); });
  context.on(strips, "pointermove", (event) => { if (strips.hasPointerCapture(event.pointerId)) pick(event); });
  context.on(table, "change", (event) => { sensor = event.target.value; compare(); });
  context.onTheme(paint);

  select(utterance);
  compare();
  // Plays through once on arrival, then waits to be asked.
  if (!context.reducedMotion()) context.onceVisible(strips, start);
}
