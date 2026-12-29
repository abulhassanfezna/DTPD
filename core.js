/* Shared helpers, saved state and small reusable components (plain React, no build step). */
const h = React.createElement;
const { useState, useEffect, useContext, useRef } = React;
const KEY = "dtpd-gxest605-v1";
const Store = React.createContext(null);

function loadState() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }

/* useSaved(key, initial): like useState, but persisted in localStorage */
function useSaved(key, initial) {
  const { db, put } = useContext(Store);
  const value = db[key] === undefined ? initial : db[key];
  const set = next => put(key, prev => typeof next === "function" ? next(prev === undefined ? initial : prev) : next);
  return [value, set];
}

const Card = ({ title, children, className }) => h("div", { className: "card " + (className || "") }, title && h("h3", null, title), children);
const Btn = ({ kind, ...p }) => h("button", { type: "button", ...p, className: "btn " + (kind || "") + " " + (p.className || "") });
const Bar = ({ value, label }) => h("div", { className: "barwrap" },
  label && h("div", { className: "barlabel" }, h("span", null, label), h("b", null, value + "%")),
  h("div", { className: "bar", role: "progressbar", "aria-valuenow": value, "aria-label": label || "progress" }, h("i", { style: { width: value + "%" } })));
const List = ({ items, ordered }) => h(ordered ? "ol" : "ul", null, items.map((x, i) => h("li", { key: i }, x)));
const Table = ({ head, rows }) => h("div", { className: "scroll" }, h("table", null,
  h("thead", null, h("tr", null, head.map(x => h("th", { key: x }, x)))),
  h("tbody", null, rows.map((r, i) => h("tr", { key: i }, r.map((c, j) => h("td", { key: j }, c)))))));
const Flow = ({ steps }) => h("div", { className: "flow" }, steps.map((s, i) => h(React.Fragment, { key: s },
  i > 0 && h("span", { className: "arrow", "aria-hidden": true }, "→"), h("span", { className: "node", style: { animationDelay: i * 0.08 + "s" } }, s))));

function Field({ label, value, onChange, area, placeholder, type }) {
  return h("label", { className: "field" }, h("span", null, label),
    h(area ? "textarea" : "input", { value: value || "", placeholder, type: area ? undefined : type || "text", rows: area ? 3 : undefined, onChange: e => onChange(e.target.value) }));
}
/* A group of labelled fields saved as one object. fields: [id, label, isTextArea, placeholder] */
function Form({ store, fields }) {
  const [v, set] = useSaved(store, {});
  return h("div", { className: "form" }, fields.map(([id, label, area, ph]) =>
    h(Field, { key: id, label, area, placeholder: ph, value: v[id], onChange: x => set(o => ({ ...o, [id]: x })) })));
}

function CopyButton({ text, label }) {
  const [msg, setMsg] = useState("");
  const [show, setShow] = useState(false);
  const copy = () => {
    const fail = () => { setShow(true); setMsg("Select the text below and copy it."); };
    try { navigator.clipboard.writeText(text).then(() => setMsg("Copied ✓"), fail); } catch (e) { fail(); }
  };
  return h("div", null, h(Btn, { onClick: copy }, label || "📋 Copy text"), h("span", { className: "muted", role: "status" }, " " + msg),
    show && h("textarea", { readOnly: true, rows: 8, value: text, onFocus: e => e.target.select() }));
}

/* Deterministic shuffle so option order stays stable during one attempt */
function shuffled(arr, seed) {
  const a = arr.slice(); let s = seed % 2147483647 || 1;
  for (let i = a.length - 1; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const filled = o => o ? Object.values(o).filter(x => String(x).trim()).length : 0;
