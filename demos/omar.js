// Prototype footage and patent drawings. A view's files load only once it is chosen.
import { choices, el } from "./util.js";

const file = (name) => new URL(`../media/omar/${name}`, import.meta.url).href;

function film(name, label) {
  return el("video", { controls: true, playsinline: true, preload: "none", width: 960, height: 540, src: file(`${name}.mp4`), poster: file(`${name}.jpg`), "aria-label": label },
    el("track", { kind: "captions", srclang: "en", label: "English", src: file(`${name}.vtt`), default: true }));
}

const VIEWS = {
  test: {
    label: "Outdoor test",
    show: () => film("outdoor-test", "Outdoor test: the cap’s wearer walks with a cane toward a low branch"),
  },
  early: {
    label: "Early prototype",
    show: () => film("early-prototype", "Close view of an early cap, its sensors, wiring and Arduino"),
  },
  mount: {
    label: "Patent drawings",
    show: () => el("div", { class: "om-drawings" },
      el("img", { src: file("cap-drawing.png"), width: 619, height: 332, alt: "Drawing of a baseball cap with two ultrasonic sensors standing on mounts at the front of the brim" }),
      el("img", { src: file("mount-drawing.png"), width: 564, height: 722, alt: "Back, side and top drawings of one sensor mount, 45 millimeters wide, with a curved foot that sits on the brim" })),
  },
};

export async function mount(host, context) {
  const built = new Map();
  const stage = el("div", { class: "om-stage" });
  const films = () => [...built.values()].filter((node) => node.matches("video"));

  function show(id) {
    films().forEach((video) => video.pause());
    if (!built.has(id)) built.set(id, VIEWS[id].show());
    stage.replaceChildren(built.get(id));
  }

  host.replaceChildren(
    choices(context, { legend: "Footage and drawings", items: Object.entries(VIEWS).map(([id, view]) => [id, view.label]), value: "test", onChange: show }),
    stage);
  show("test");

  // Closing the dialog stops playback and drops any download still running.
  context.signal.addEventListener("abort", () => films().forEach((video) => {
    video.pause();
    video.removeAttribute("src");
    video.load();
  }));
}
