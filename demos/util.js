const SVG = "http://www.w3.org/2000/svg";

function build(node, attributes, children) {
  for (const [name, value] of Object.entries(attributes ?? {})) {
    if (value === null || value === undefined || value === false) continue;
    if (name === "text") node.textContent = value;
    else node.setAttribute(name, value === true ? "" : value);
  }
  node.append(...children.flat(Infinity).filter((child) => child !== null && child !== undefined));
  return node;
}
export const el = (tag, attributes, ...children) => build(document.createElement(tag), attributes, children);
export const svg = (tag, attributes, ...children) => build(document.createElementNS(SVG, tag), attributes, children);

export const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
export const signed = (value, digits = 1) =>
  value === 0 ? (0).toFixed(digits) : `${value > 0 ? "+" : "−"}${Math.abs(value).toFixed(digits)}`;

export function bytes(text) {
  const raw = atob(text);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

let groups = 0;
// A row of text options backed by native radios, so arrow keys work unaided.
export function choices(context, { legend, items, value, onChange }) {
  const name = `demo-choice-${++groups}`;
  const field = el("fieldset", { class: "choices" },
    el("legend", { class: "visually-hidden", text: legend }),
    el("div", { class: "choices-row" }, items.map(([key, label]) =>
      el("label", { class: "choice" },
        el("input", { type: "radio", name, value: key, checked: key === value }),
        el("span", { text: label })))));
  context.on(field, "change", (event) => onChange(event.target.value));
  return field;
}
