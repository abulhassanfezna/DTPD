/* Interactive activities for all four modules */

/* ---------- Module 1 ---------- */
function Lifecycle() {
  const stages = DT.modules[0].parts[0].topics[1][3];
  const info = [["Spot a need or opportunity.", "Students queue long for lab printouts."], ["Study users and sketch a concept.", "Interviews; a phone-based print queue."], ["Check it can work.", "Test sending a file to the printer."], ["Specify and design.", "Requirements, screens, architecture."], ["Build a working model.", "First app and printer link."], ["Find and fix problems.", "Ten students try it."], ["Small real run.", "Deploy in one department."], ["Release widely.", "Campus launch."], ["Support, update, retire responsibly.", "Fix bugs; recycle old hardware."]];
  const [i, setI] = useState(0); const [play, setPlay] = useState(false);
  useEffect(() => { if (!play) return; const t = setInterval(() => setI(x => (x + 1) % stages.length), 1600); return () => clearInterval(t); }, [play]);
  return h("div", null,
    h("div", { className: "cycle" }, stages.map((s, n) => h("button", { key: s, className: "stage" + (n === i ? " on" : n < i ? " done" : ""), onClick: () => { setI(n); setPlay(false); } }, h("b", null, n + 1), s))),
    h(Bar, { value: Math.round((i + 1) / stages.length * 100) }),
    h("div", { className: "callout" }, h("h4", null, stages[i]), h("p", null, info[i][0]), h("p", { className: "muted" }, "Example: " + info[i][1])),
    h(Btn, { kind: "primary", onClick: () => setPlay(!play) }, play ? "⏸ Pause" : "▶ Animate"));
}
function Thinking() {
  const rows = [["Starting point", "User need and context", "Known problem and specification"], ["Problem", "Questioned and reframed", "Accepted as given"], ["Solutions", "Many explored", "One proven method chosen early"], ["Failure", "A source of learning", "Something to avoid"], ["Process", "Iterative loops", "Mostly linear"], ["Users", "Involved throughout", "Consulted at start or end"], ["Best for", "Unclear, human problems", "Well-defined, stable problems"]];
  const [sel, setSel] = useState(0); const [side, setSide] = useState(0);
  return h("div", null,
    h("div", { className: "chips" }, rows.map((r, i) => h(Btn, { key: r[0], kind: i === sel ? "primary" : "", onClick: () => setSel(i) }, r[0]))),
    h("div", { className: "two" }, [["Design Thinking", 1], ["Traditional Thinking", 2]].map(([n, k], j) => h("button", { key: n, className: "card versus" + (side === j ? " on" : ""), onClick: () => setSide(j) }, h("h4", null, n), h("p", null, rows[sel][k])))),
    h("p", { className: "callout" }, side === 0 ? "Scenario: students skip the library. A design thinker watches and asks why before proposing anything." : "Scenario: students skip the library. A traditional approach may add more seats or rules straight away. This suits problems whose cause is already known."));
}
function Sustainability() {
  const q = { Environmental: ["Uses recyclable or low-impact materials", "Saves energy or water", "Can be repaired and safely disposed of"], Economic: ["Affordable to its users", "Has a way to fund running costs", "Parts and service are available"], Social: ["Accessible to diverse users", "Safe and protects privacy", "Treats workers and community fairly"] };
  const [v, set] = useSaved("sus", {});
  const score = d => Math.round(q[d].reduce((s, _, i) => s + (+v[d + i] || 0), 0) / (q[d].length * 4) * 100);
  const rated = Object.keys(v).length, dims = Object.keys(q), low = dims.reduce((a, b) => score(b) < score(a) ? b : a);
  return h("div", null, h(Form, { store: "susname", fields: [["p", "Imaginary product", false, "e.g. Solar study lamp"]] }),
    h("div", { className: "three" }, dims.map(d => h(Card, { key: d, title: d }, q[d].map((t, i) => h("label", { key: t, className: "field" }, h("span", null, t + ": " + (+v[d + i] || 0) + "/4"), h("input", { type: "range", min: 0, max: 4, value: v[d + i] || 0, onChange: e => { const x = e.target.value; set(o => ({ ...o, [d + i]: x })); } }))), h(Bar, { value: score(d), label: d })))),
    rated > 0 && h("p", { className: "callout" }, dims.every(d => score(d) >= 70) ? "Balanced and strong. Now back each rating with evidence." : "Weakest dimension: " + low + " (" + score(low) + "%). Improve this first; a high score elsewhere does not cancel it out."));
}
function TRL() {
  const L = [["Basic principles observed", "Reading how gas sensors react to LPG."], ["Technology concept formulated", "Proposing a low-cost classroom gas alarm."], ["Experimental proof of concept", "Sensor on a breadboard responds to a test gas."], ["Validated in laboratory", "Sensor, controller and buzzer work together on the bench."], ["Validated in relevant environment", "Tested in a mock lab room with fans and humidity."], ["Demonstrated in relevant environment", "Full prototype runs for weeks in that setting."], ["System prototype demonstrated in operational environment", "Prototype installed in a real college lab."], ["System complete and qualified", "Final design passes required tests."], ["Actual system proven in operation", "Alarms used reliably across campuses."]];
  const [n, setN] = useState(1);
  return h("div", null, h("div", { className: "trl" }, L.map((x, i) => h("button", { key: i, className: i < n ? "on" : "", "aria-pressed": i + 1 === n, onClick: () => setN(i + 1) }, i + 1))),
    h("input", { type: "range", min: 1, max: 9, value: n, "aria-label": "TRL level", onChange: e => setN(+e.target.value) }),
    h("div", { className: "callout" }, h("h4", null, "TRL " + n + ": " + L[n - 1][0]), h("p", null, L[n - 1][1])));
}
function SelfAssess() {
  const crit = [["orig", "Originality", "Search for similar ideas and state what is new."], ["land", "Understanding of innovation landscape", "List competitors and search patent databases."], ["pat", "Patentability", "Check novelty, inventive step and industrial use."], ["econ", "Economic landscape", "Estimate who pays, market size and cost."], ["usp", "Unique Selling Proposition", "Write one sentence on why users would choose you."], ["mfg", "Repeatability and manufacturability (feasibility)", "Check parts, skills and consistency at scale."], ["sus", "Sustainability", "Use the Sustainability Checker."], ["biz", "Business model", "Fill a Business Model Canvas."]];
  const [v, set] = useSaved("assess", {});
  const done = crit.filter(c => v[c[0]]).length;
  const pct = done ? Math.round(crit.reduce((s, c) => s + (+v[c[0]] || 0), 0) / (crit.length * 5) * 100) : 0;
  return h("div", null, h(Form, { store: "idea", fields: [["idea", "Your innovative idea", true], ["usp", "USP in one sentence"], ["who", "Who pays or benefits? (business model)"]] }),
    crit.map(([k, label]) => h("div", { key: k, className: "rate" }, h("span", null, label), h("div", null, [1, 2, 3, 4, 5].map(n => h("button", { key: n, className: +v[k] === n ? "on" : "", "aria-label": label + " " + n, onClick: () => set(o => ({ ...o, [k]: n })) }, n))))),
    h(Bar, { value: pct, label: "Idea readiness (" + done + "/8 rated)" }),
    done === 8 && h("div", { className: "callout" }, h("p", null, pct >= 75 ? "Promising. Validate your ratings with real users and searches." : pct >= 50 ? "Workable, with gaps to close." : "Rethink or narrow the idea before building."),
      h(List, { items: crit.filter(c => v[c[0]] <= 3).map(c => c[1] + ": " + c[2]) })),
    h("p", { className: "muted" }, "A self-check, not legal patent advice."));
}

/* ---------- Module 2 ---------- */
function EmpathySim() {
  const cues = [["Ask: How do you find digital payments?", "“It is fine, my grandson showed me.”", "Says"], ["Watch her pay at a shop", "She hands the phone to the shopkeeper to enter the amount.", "Does"], ["Ask what worries her", "“If I press the wrong thing, my pension may go to a stranger.”", "Thinks"], ["Notice her face at the PIN screen", "Her hands tremble and she looks anxious and rushed.", "Feels"], ["Watch after payment", "She checks the bank passbook the next day to confirm.", "Does"], ["Ask about the screen", "“The letters are too small for me.”", "Says"], ["Ask what she wishes", "She believes these apps are made for young people.", "Thinks"], ["Ask about the queue", "She feels embarrassed when people wait behind her.", "Feels"]];
  const [seen, setSeen] = useSaved("simSeen", []); const [ans, setAns] = useSaved("simAns", {});
  const Q = ["Says", "Thinks", "Does", "Feels"];
  const n = Object.keys(ans).length, ok = Object.entries(ans).filter(([i, a]) => cues[i][2] === a).length;
  return h("div", null, h("div", { className: "callout" }, h("b", null, "👵 Kamala, 68, retired teacher"), h("p", null, "She struggles with a digital payment app. Interact with her, then sort each observation into the right quadrant.")),
    h("div", { className: "chips" }, cues.map((c, i) => h(Btn, { key: i, disabled: seen.includes(i), onClick: () => setSeen(s => [...s, i]) }, c[0]))),
    seen.map(i => h("div", { key: i, className: "obs" }, h("p", null, cues[i][1]), h("div", { className: "chips" }, Q.map(q => h(Btn, { key: q, kind: ans[i] === q ? (cues[i][2] === q ? "good" : "bad") : "", onClick: () => setAns(a => ({ ...a, [i]: q })) }, q))),
      ans[i] && h("small", null, ans[i] === cues[i][2] ? "✓ Correct" : "✗ Look again: is this spoken, believed, done or felt?"))),
    h("h4", null, "Your empathy map (" + ok + "/" + n + " match)"),
    h("div", { className: "emap" }, Q.map(q => h("div", { key: q }, h("b", null, q), h(List, { items: Object.entries(ans).filter(([, a]) => a === q).map(([i]) => cues[i][1]) })))),
    h(Btn, { onClick: () => { setSeen([]); setAns({}); } }, "↺ Restart simulation"));
}
function FiveWhys({ store = "whys" }) {
  const [v, set] = useSaved(store, { p: "", w: [""], root: false });
  return h("div", null, h(Field, { label: "Problem", value: v.p, placeholder: "Students often miss the college bus", onChange: p => set(o => ({ ...o, p })) }),
    v.w.map((w, i) => h(Field, { key: i, label: "Why " + (i + 1) + (i ? ": why is “" + v.w[i - 1] + "” so?" : ": why does this happen?"), value: w, onChange: x => set(o => ({ ...o, root: false, w: o.w.map((y, j) => j === i ? x : y) })) })),
    h("div", { className: "chips" }, h(Btn, { kind: "primary", disabled: !v.w[v.w.length - 1].trim(), onClick: () => set(o => ({ ...o, root: false, w: [...o.w, ""] })) }, "Ask why again"),
      h(Btn, { disabled: v.w.filter(x => x.trim()).length < 2, onClick: () => set(o => ({ ...o, root: true })) }, "This is the root cause"),
      h(Btn, { onClick: () => set({ p: "", w: [""], root: false }) }, "Reset")),
    v.root && h("div", { className: "callout" }, h("b", null, "Root cause: "), v.w.filter(x => x.trim()).pop(), h("p", { className: "muted" }, "Check: can you act on it, and do you have evidence? If not, keep asking.")));
}
function FiveWH() {
  const f = [["who", "Who is affected?"], ["what", "What happens?"], ["when", "When?"], ["where", "Where?"], ["why", "Why does it matter or happen?"], ["how", "How do they cope now?"]];
  const [v] = useSaved("5wh", {});
  return h("div", null, h(Form, { store: "5wh", fields: f }), h(Bar, { value: Math.round(filled(v) / 6 * 100), label: "Coverage" }),
    filled(v) === 6 && h("p", { className: "callout" }, `${v.who} experiences “${v.what}” (${v.when}, ${v.where}) because ${v.why}. At present: ${v.how}.`));
}
function Persona() {
  const [v] = useSaved("persona", {});
  return h("div", { className: "two" }, h(Form, { store: "persona", fields: [["name", "Name"], ["age", "Age"], ["needs", "Needs", true], ["goals", "Goals", true], ["frus", "Frustrations", true], ["exp", "Expectations", true]] }),
    h(Card, { className: "persona" }, h("div", { className: "avatar" }, v.name ? v.name[0].toUpperCase() : "👤"), h("h3", null, (v.name || "Your persona") + (v.age ? ", " + v.age : "")),
      [["Needs", v.needs], ["Goals", v.goals], ["Frustrations", v.frus], ["Expectations", v.exp]].map(([k, x]) => h("p", { key: k }, h("b", null, k + ": "), x || "—"))));
}
function Journey() {
  const stages = ["Discover", "Sign up", "Use", "Problem", "Follow-up"];
  const start = [{ t: "Friend recommends the app", s: 0, m: 4 }, { t: "Enters bank details", s: -1, m: 2 }, { t: "Scans a QR and pays", s: -1, m: 3 }, { t: "Payment shows pending", s: -1, m: 1 }, { t: "Gets confirmation message", s: -1, m: 5 }];
  const [cards, set] = useSaved("journey", start); const [text, setText] = useState(""); const drag = useRef(null);
  const move = (i, s) => set(c => c.map((x, j) => j === i ? { ...x, s } : x));
  const face = ["", "😠", "🙁", "😐", "🙂", "😄"];
  const pts = stages.map((_, s) => { const c = cards.filter(x => x.s === s); return c.length ? [50 + s * 100, 110 - (c.reduce((a, x) => a + x.m, 0) / c.length) * 20] : null; }).filter(Boolean);
  const column = s => h("div", { key: s, className: "lane", onDragOver: e => e.preventDefault(), onDrop: e => { e.preventDefault(); if (drag.current !== null) move(drag.current, s); drag.current = null; } },
    h("b", null, s < 0 ? "Unplaced" : stages[s]),
    cards.map((c, i) => c.s === s && h("div", { key: i, className: "jc", draggable: true, onDragStart: e => { drag.current = i; e.dataTransfer.setData("text/plain", i); } }, h("p", null, c.t),
      h("select", { value: c.s, "aria-label": "Stage", onChange: e => move(i, +e.target.value) }, h("option", { value: -1 }, "Unplaced"), stages.map((n, k) => h("option", { key: n, value: k }, n))),
      h("select", { value: c.m, "aria-label": "Emotion", onChange: e => { const m = +e.target.value; set(a => a.map((x, j) => j === i ? { ...x, m } : x)); } }, [1, 2, 3, 4, 5].map(m => h("option", { key: m, value: m }, face[m] + " " + m))),
      h("button", { className: "x", "aria-label": "Remove", onClick: () => set(a => a.filter((_, j) => j !== i)) }, "✕"))));
  return h("div", null, h("p", { className: "muted" }, "Drag cards to stages (or use the menu on touch screens), then set the emotion."),
    h("div", { className: "lanes" }, column(-1), stages.map((_, s) => column(s))),
    h("svg", { viewBox: "0 0 500 120", className: "chart", role: "img", "aria-label": "Emotion curve" }, h("polyline", { points: pts.map(p => p.join(",")).join(" "), fill: "none", stroke: "var(--a2)", strokeWidth: 3 }), pts.map((p, i) => h("circle", { key: i, cx: p[0], cy: p[1], r: 5, fill: "var(--a1)" }))),
    h("div", { className: "row" }, h("input", { value: text, placeholder: "New experience", "aria-label": "New experience", onChange: e => setText(e.target.value) }), h(Btn, { kind: "primary", onClick: () => { if (text.trim()) { set(a => [...a, { t: text.trim(), s: -1, m: 3 }]); setText(""); } } }, "Add card"), h(Btn, { onClick: () => set(start) }, "Reset")));
}
function ProblemStatement({ store = "ps" }) {
  const [v] = useSaved(store, {});
  const s = `${v.user || "[User]"} needs a way to ${v.need || "[need]"} because ${v.insight || "[insight]"}.`;
  return h("div", null, h(Form, { store, fields: [["user", "User", false, "An elderly shopper"], ["need", "Need (a verb phrase)", false, "confirm a payment with confidence"], ["insight", "Insight", false, "she fears losing money without noticing"]] }),
    h("blockquote", null, s), filled(v) === 3 && h(React.Fragment, null, /\b(app|website|device|system|blockchain)\b/i.test(v.need) && h("p", { className: "warn" }, "Your need names a solution. Describe what the user must achieve instead."), h(CopyButton, { text: s })));
}

/* ---------- Module 3 ---------- */
function Brainstorm({ store = "storm", q = "How might we reduce canteen queues?" }) {
  const [v, set] = useSaved(store, { q, ideas: [] }); const [t, setT] = useState("");
  const add = () => { if (t.trim()) { set(o => ({ ...o, ideas: [...o.ideas, { t: t.trim(), v: 0 }] })); setT(""); } };
  return h("div", null, h(Field, { label: "Challenge", value: v.q, onChange: q => set(o => ({ ...o, q })) }),
    h("div", { className: "row" }, h("input", { value: t, "aria-label": "New idea", placeholder: "Type an idea and press Enter", onChange: e => setT(e.target.value), onKeyDown: e => e.key === "Enter" && add() }), h(Btn, { kind: "primary", onClick: add }, "Add idea")),
    h("p", { className: "muted" }, v.ideas.length + " ideas. Aim for 10 before judging. Vote with 👍."),
    h("div", { className: "notes" }, v.ideas.map((x, i) => h("div", { key: i, className: "sticky" }, h("p", null, x.t), h("button", { onClick: () => set(o => ({ ...o, ideas: o.ideas.map((y, j) => j === i ? { ...y, v: y.v + 1 } : y) })) }, "👍 " + x.v), h("button", { "aria-label": "Delete idea", onClick: () => set(o => ({ ...o, ideas: o.ideas.filter((_, j) => j !== i) })) }, "✕")))));
}
function Scamper() {
  const S = [["Substitute", "What can be replaced?", "Replace a plastic ID card with a phone QR."], ["Combine", "What can be merged?", "Combine ID card and library card."], ["Adapt", "What can be borrowed?", "Adapt airline boarding passes for exam entry."], ["Modify", "What can be enlarged, shrunk or changed?", "Make the text larger for quick checking."], ["Put to another use", "How else could it be used?", "Use the ID to pay at the canteen."], ["Eliminate", "What can be removed?", "Remove the lanyard by using a phone wallet."], ["Reverse", "What if the order or roles flip?", "Readers detect students instead of students queuing to scan."]];
  const [i, setI] = useState(0); const [v] = useSaved("scamper", {});
  return h("div", null, h("div", { className: "chips" }, S.map((s, n) => h(Btn, { key: s[0], kind: n === i ? "primary" : "", onClick: () => setI(n) }, (v["a" + n] ? "✓ " : "") + s[0]))),
    h("div", { className: "callout" }, h("h4", null, S[i][0] + ": " + S[i][1]), h("p", null, "Example (college ID card): " + S[i][2])),
    h(Form, { store: "scamper", fields: [["product", "Your product", false, "e.g. Water bottle"], ["a" + i, S[i][0] + " applied to your product", true]] }));
}
function Hats() {
  const H = [["White", "Facts", "What do we know and what data is missing?", "#e8e8ee"], ["Red", "Emotions", "What is your gut feeling?", "#ff8787"], ["Black", "Risks", "What could go wrong?", "#495057"], ["Yellow", "Benefits", "What value does it give?", "#ffe066"], ["Green", "Creativity", "What else is possible?", "#69db7c"], ["Blue", "Process", "What is our next step?", "#74c0fc"]];
  const [i, setI] = useState(0); const [v] = useSaved("hats", {});
  return h("div", null, h(Form, { store: "hats", fields: [["idea", "Idea to explore"]] }),
    h("div", { className: "chips" }, H.map((x, n) => h("button", { key: x[0], className: "hat" + (n === i ? " on" : ""), onClick: () => setI(n) }, h("i", { style: { background: x[3] } }), x[0] + ": " + x[1]))),
    h(Form, { store: "hats", fields: [["h" + i, H[i][2], true]] }),
    h(Table, { head: ["Hat", "Your view"], rows: H.map((x, n) => [x[0] + " (" + x[1] + ")", v["h" + n] || "—"]) }));
}
function Matrix({ store = "matrix", seed }) {
  const crit = ["Cost (5 = cheapest)", "Usefulness", "Feasibility", "Sustainability", "Innovation"];
  const init = { ideas: ["Idea A", "Idea B", "Idea C"], w: [3, 5, 4, 3, 3], s: {} };
  const [v, set] = useSaved(store, init);
  const total = i => crit.reduce((a, _, c) => a + v.w[c] * (v.s[i + "-" + c] || 0), 0);
  const max = v.w.reduce((a, b) => a + b * 5, 0);
  const complete = v.ideas.every((_, i) => crit.every((_, c) => v.s[i + "-" + c]));
  const scores = v.ideas.map((_, i) => total(i)), best = Math.max(...scores);
  const num = (val, on, label, zero) => h("select", { value: val, "aria-label": label, onChange: e => on(+e.target.value) }, zero && h("option", { value: 0 }, "–"), [1, 2, 3, 4, 5].map(n => h("option", { key: n, value: n }, n)));
  return h("div", null, seed && seed.length >= 3 && h(Btn, { onClick: () => set({ ...init, ideas: seed.slice(0, 5), w: v.w }) }, "⬇ Use my brainstormed ideas"),
    h("div", { className: "scroll" }, h("table", null, h("thead", null, h("tr", null, h("th", null, "Criterion (weight)"), v.ideas.map((n, i) => h("th", { key: i }, h("input", { value: n, "aria-label": "Idea name", onChange: e => { const x = e.target.value; set(o => ({ ...o, ideas: o.ideas.map((y, j) => j === i ? x : y) })); } }))))),
      h("tbody", null, crit.map((c, ci) => h("tr", { key: c }, h("td", null, c + " ", num(v.w[ci], x => set(o => ({ ...o, w: o.w.map((y, j) => j === ci ? x : y) })), c + " weight")), v.ideas.map((_, i) => h("td", { key: i }, num(v.s[i + "-" + ci] || 0, x => set(o => ({ ...o, s: { ...o.s, [i + "-" + ci]: x } })), "Score", true))))),
        h("tr", null, h("td", null, h("b", null, "Weighted total / " + max)), scores.map((t, i) => h("td", { key: i, className: complete && t === best ? "best" : "" }, h("b", null, t))))))),
    h("div", { className: "chips" }, h(Btn, { disabled: v.ideas.length >= 6, onClick: () => set(o => ({ ...o, ideas: [...o.ideas, "Idea " + String.fromCharCode(65 + o.ideas.length)] })) }, "+ Add idea"), h(Btn, { disabled: v.ideas.length <= 3, onClick: () => set(o => ({ ...o, ideas: o.ideas.slice(0, -1), s: Object.fromEntries(Object.entries(o.s).filter(([k]) => +k.split("-")[0] < o.ideas.length - 1)) })) }, "Remove last"), h(Btn, { onClick: () => set(init) }, "Reset")),
    complete ? h("p", { className: "callout", role: "status" }, "🏆 " + (scores.filter(s => s === best).length > 1 ? "Tie between: " : "Best idea: ") + v.ideas.filter((_, i) => scores[i] === best).join(", ") + " (" + best + "/" + max + ")") : h("p", { className: "muted" }, "Score every cell (1–5) to see the winner."));
}
function Feasibility({ store = "feas" }) {
  const D = { Technical: ["Technology is available", "Team has or can get the skills"], Economic: ["Benefits outweigh costs", "Funding is realistic"], Market: ["Users want it (with evidence)", "It offers something competitors do not"], Operational: ["Can be run and maintained", "Users and staff will adopt it"], Legal: ["Complies with laws and data protection", "Does not infringe others' IP"], Ethical: ["Causes no unfair harm or exclusion", "Users give informed consent"] };
  const [v, set] = useSaved(store, {});
  const sc = d => D[d].filter((_, i) => v[d + i]).length * 50;
  const all = Object.keys(D), ticked = all.reduce((a, d) => a + sc(d), 0) / 50;
  return h("div", null, h("div", { className: "three" }, all.map(d => h(Card, { key: d, title: d }, D[d].map((t, i) => h("label", { key: t, className: "check" }, h("input", { type: "checkbox", checked: !!v[d + i], onChange: e => { const x = e.target.checked; set(o => ({ ...o, [d + i]: x })); } }), t)), h(Bar, { value: sc(d) })))),
    ticked > 0 && h("p", { className: "callout" }, ticked === 12 ? "All checks passed. Keep evidence for each." : "Open checks in: " + all.filter(d => sc(d) < 100).join(", ") + ". An unresolved legal or ethical issue can stop a project on its own."));
}
const POC = [["problem", "Problem", true], ["solution", "Proposed solution", true], ["obj", "Objectives (measurable)", true], ["tech", "Required technology"], ["res", "Resources"], ["risks", "Risks and mitigation", true], ["test", "Testing approach", true], ["out", "Expected outcome", true]];
function Doc({ title, fields, data }) {
  const text = title + "\n\n" + fields.map(([id, l], i) => (i + 1) + ". " + l + "\n" + (data[id] || "(to be completed)")).join("\n\n");
  return h("div", { className: "doc" }, h("h4", null, title), fields.map(([id, l], i) => h("div", { key: id }, h("b", null, (i + 1) + ". " + l), h("p", { className: data[id] ? "pre" : "muted" }, data[id] || "(to be completed)"))), h(CopyButton, { text }));
}
function PocBuilder({ store = "poc" }) {
  const [v] = useSaved(store, {});
  return h("div", null, h(Form, { store, fields: POC }), h(Bar, { value: Math.round(filled(v) / POC.length * 100), label: "Plan complete" }), h(Doc, { title: "Proof of Concept Plan", fields: POC, data: v }));
}
function Pitch() {
  const S = [["User story", "Meet Ravi, who waits 20 minutes in the canteen and often skips lunch."], ["Problem and impact", "Short break; long queue at one counter."], ["Solution", "Pre-order by phone and collect with a token."], ["Demo", "Place an order; the kitchen screen shows it."], ["Evidence", "Example target: 9 of 10 orders reach the screen within 5 seconds."], ["Risks", "Network failure: keep the cash counter as backup."], ["The ask and next step", "Approve a two-week trial in one canteen."]];
  const [i, setI] = useState(0); const [v] = useSaved("pitch", {}); const [t, setT] = useState(0); const [run, setRun] = useState(false);
  useEffect(() => { if (!run) return; const x = setInterval(() => setT(s => s + 1), 1000); return () => clearInterval(x); }, [run]);
  return h("div", null, h("div", { className: "slide" }, h("small", null, "Slide " + (i + 1) + " of " + S.length), h("h3", null, S[i][0]), h("p", null, v["s" + i] || "Sample: " + S[i][1])),
    h("div", { className: "chips" }, h(Btn, { disabled: i === 0, onClick: () => setI(i - 1) }, "← Previous"), h(Btn, { disabled: i === S.length - 1, onClick: () => setI(i + 1) }, "Next →"), h(Btn, { onClick: () => setRun(!run) }, (run ? "⏸ " : "⏱ Practise ") + Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0")), h(Btn, { onClick: () => { setT(0); setRun(false); } }, "Reset timer")),
    h(Form, { store: "pitch", fields: [["s" + i, "Your slide: " + S[i][0], true]] }), h(CopyButton, { label: "📋 Copy my presentation outline", text: S.map((s, n) => (n + 1) + ". " + s[0] + ": " + (v["s" + n] || "")).join("\n") }));
}

/* ---------- Module 4 ---------- */
const SRS = [["intro", "Introduction", true], ["purpose", "Purpose", true], ["scope", "Scope", true], ["fr", "Functional requirements (one per line)", true], ["nfr", "Non-functional requirements", true], ["hw", "Hardware requirements", true], ["sw", "Software requirements", true], ["con", "Constraints", true]];
function SrsBuilder({ store = "srs" }) {
  const [v, set] = useSaved(store, {});
  const sample = { intro: "Library Seat Booking System for college students.", purpose: "Let students reserve a study seat and reduce crowding.", scope: "Web app for one library; fee payment is out of scope.", fr: "FR1: A student shall log in with college ID.\nFR2: The system shall show free seats.\nFR3: A student shall book one seat per slot.\nFR4: An unused booking shall be released after 15 minutes.", nfr: "NFR1: Pages load within 2 seconds.\nNFR2: Passwords are stored hashed.\nNFR3: Usable on mobile screens.", hw: "Server, student phones, QR code on each seat.", sw: "Modern browser, web server, database.", con: "Must follow college data protection rules; limited budget." };
  return h("div", null, h("div", { className: "chips" }, h(Btn, { disabled: filled(v) > 0, onClick: () => set(sample) }, "Load sample"), h(Btn, { onClick: () => set({}) }, "Clear")),
    h(Form, { store, fields: SRS }), h(Doc, { title: "Software Requirement Specification", fields: SRS, data: v }));
}
function AlphaBeta() {
  const R = [["Purpose", "Check the design works", "Check it works for real users"], ["Testers", "Internal team", "Selected external users"], ["Environment", "Lab or controlled", "Real conditions"], ["Finish", "Rough; workarounds allowed", "Near final"], ["App example", "Team finds login crashes", "200 students use it on their own phones"], ["Device example", "3D-printed case, jumper wires", "Moulded or finished case, final PCB"], ["Exit criteria", "Core functions work", "No critical defects; users complete tasks"]];
  const [m, setM] = useState(0);
  return h("div", null, h("div", { className: "chips" }, ["Side by side", "Alpha", "Beta"].map((n, i) => h(Btn, { key: n, kind: i === m ? "primary" : "", onClick: () => setM(i) }, n))),
    h(Table, { head: m === 0 ? ["Aspect", "Alpha", "Beta"] : ["Aspect", m === 1 ? "Alpha" : "Beta"], rows: R.map(r => m === 0 ? r : [r[0], r[m]]) }));
}
function Timeline() {
  const order = ["Review PoC results", "Freeze requirements", "Complete detailed design", "Order components and set up tools", "Build the Alpha prototype", "Test Alpha and fix defects", "Build the Beta prototype", "Field test with users", "Plan the pilot build"];
  const [list, set] = useSaved("timeline", shuffled(order, 42)); const [checked, setC] = useState(false); const drag = useRef(null);
  const swap = (a, b) => { if (b < 0 || b >= list.length) return; const n = list.slice(); const [x] = n.splice(a, 1); n.splice(b, 0, x); set(n); setC(false); };
  const right = list.filter((x, i) => x === order[i]).length;
  return h("div", null, h("ol", { className: "sortable" }, list.map((x, i) => h("li", { key: x, draggable: true, className: checked ? (x === order[i] ? "good" : "bad") : "", onDragStart: e => { drag.current = i; e.dataTransfer.setData("text/plain", x); }, onDragOver: e => e.preventDefault(), onDrop: e => { e.preventDefault(); if (drag.current !== null) swap(drag.current, i); drag.current = null; } },
    h("span", null, x), h("span", null, h("button", { "aria-label": "Move up " + x, onClick: () => swap(i, i - 1) }, "↑"), h("button", { "aria-label": "Move down " + x, onClick: () => swap(i, i + 1) }, "↓"))))),
    h("div", { className: "chips" }, h(Btn, { kind: "primary", onClick: () => setC(true) }, "Check order"), h(Btn, { onClick: () => { set(shuffled(order, Date.now())); setC(false); } }, "Shuffle")),
    checked && h("p", { className: "callout", role: "status" }, right === order.length ? "✓ Perfect timeline!" : right + " of " + order.length + " in the correct position."));
}
function Dfmea() {
  const [rows, set] = useSaved("dfmea", [{ item: "Bin sensor", mode: "Water enters enclosure", eff: "Wrong or no readings", s: 8, o: 5, d: 4, act: "Add gasket; rain test" }]);
  const [f, setF] = useState({ item: "", mode: "", eff: "", s: 5, o: 5, d: 5, act: "" });
  const up = (k, x) => setF(o => ({ ...o, [k]: x }));
  return h("div", null, h("p", { className: "muted" }, "Severity: 10 = most serious. Occurrence: 10 = very frequent. Detection: 10 = hardest to detect."),
    h("div", { className: "three" }, [["item", "Component or function"], ["mode", "Failure mode"], ["eff", "Effect"], ["act", "Corrective action"]].map(([k, l]) => h(Field, { key: k, label: l, value: f[k], onChange: x => up(k, x) })),
      [["s", "Severity"], ["o", "Occurrence"], ["d", "Detection"]].map(([k, l]) => h("label", { key: k, className: "field" }, h("span", null, l + ": " + f[k]), h("input", { type: "range", min: 1, max: 10, value: f[k], onChange: e => up(k, +e.target.value) })))),
    h(Btn, { kind: "primary", disabled: !f.item.trim() || !f.mode.trim(), onClick: () => { set(r => [...r, f]); setF({ item: "", mode: "", eff: "", s: 5, o: 5, d: 5, act: "" }); } }, "Add failure mode (RPN " + f.s * f.o * f.d + ")"),
    h(Table, { head: ["Item", "Failure mode", "Effect", "S", "O", "D", "RPN", "Action", ""], rows: rows.map((r, i) => ({ ...r, i, rpn: r.s * r.o * r.d })).sort((a, b) => b.rpn - a.rpn).map(r => [r.item, r.mode, r.eff, r.s, r.o, r.d, h("b", { className: r.s >= 9 || r.rpn >= 150 ? "warn" : "" }, r.rpn), r.act || "—", h("button", { className: "x", "aria-label": "Delete row", onClick: () => set(a => a.filter((_, j) => j !== r.i)) }, "✕")]) }),
    h("p", { className: "muted" }, "Highlighted: severity 9–10 or RPN 150+ (a classroom threshold, not a standard)."));
}
function PilotSim() {
  const P = [["A: QuickMake", "Cheapest (₹420/unit), 3 weeks, no quality certification", 8], ["B: Precision Works", "₹480/unit, 5 weeks, ISO 9001, sample run offered", 30], ["C: MegaFab", "₹610/unit, 10 weeks, certified, huge minimum order", 15]];
  const T = ["Incoming material inspection", "Functional test on every unit", "Water and dust test", "Battery life test", "Two-week field trial", "User feedback survey"];
  const [v, set] = useSaved("pilot", { p: -1, t: [], d: "" });
  const testScore = v.t.length * 7, score = (v.p >= 0 ? P[v.p][2] : 0) + testScore;
  const data = v.t.length >= 5 ? { yieldPct: 91, field: "6 of 50 bins failed in heavy rain" } : { yieldPct: 96, field: "few failures seen, but key tests were skipped" };
  return h("div", null, h("div", { className: "callout" }, "Scenario: you are piloting 50 smart dustbins. Targets: unit cost ≤ ₹500, delivery ≤ 6 weeks, first-pass yield ≥ 95%, reliable in monsoon."),
    h("h4", null, "1. Select a manufacturing partner"), h("div", { className: "three" }, P.map((p, i) => h("button", { key: i, className: "card versus" + (v.p === i ? " on" : ""), onClick: () => set(o => ({ ...o, p: i, d: "" })) }, h("h4", null, p[0]), h("p", null, p[1])))),
    h("h4", null, "2. Define testing procedures"), T.map(t => h("label", { key: t, className: "check" }, h("input", { type: "checkbox", checked: v.t.includes(t), onChange: e => { const c = e.target.checked; set(o => ({ ...o, d: "", t: c ? [...o.t, t] : o.t.filter(x => x !== t) })); } }), t)),
    v.p >= 0 && v.t.length > 0 && h(React.Fragment, null, h("h4", null, "3. Pilot results"), h("p", null, `First-pass yield: ${data.yieldPct}%. Field: ${data.field}.`),
      h("h4", null, "4. Ready for full-scale production?"), h("div", { className: "chips" }, ["Scale now", "Fix and re-pilot"].map(d => h(Btn, { key: d, kind: v.d === d ? "primary" : "", onClick: () => set(o => ({ ...o, d })) }, d)))),
    v.p >= 0 && v.t.length > 0 && v.d && h("div", { className: "callout", role: "status" }, h("p", null, v.d === "Fix and re-pilot" ? "✓ Sound decision. " + (v.t.length >= 5 ? "Yield is below 95% and rain failures remain." : "The evidence is incomplete, so readiness is unproven.") : "✗ Too early. " + (v.t.length >= 5 ? "Targets are not met; scaling would multiply the failures." : "You skipped tests that could reveal serious failures.")),
      h("p", null, ["Partner A risks quality without certification.", "Partner B meets cost and time and offers a sample run.", "Partner C misses the cost and time targets."][v.p]), h(Bar, { value: Math.min(100, score + (v.d === "Fix and re-pilot" ? 28 : 0)), label: "Readiness of your plan" })),
    h(Btn, { onClick: () => set({ p: -1, t: [], d: "" }) }, "↺ Restart"));
}

DT.tools = {
  m1: [["Product Development Lifecycle", Lifecycle], ["Design vs Traditional Thinking", Thinking], ["Sustainability Checker", Sustainability], ["Technology Readiness Level", TRL], ["Innovation Self-Assessment", SelfAssess]],
  m2: [["Empathy Simulator", EmpathySim], ["5 Whys Challenge", FiveWhys], ["5W + H Tool", FiveWH], ["Persona Builder", Persona], ["Customer Journey Map", Journey], ["Problem Statement Generator", ProblemStatement]],
  m3: [["Brainstorming Studio", Brainstorm], ["SCAMPER", Scamper], ["Six Thinking Hats", Hats], ["Decision Matrix", Matrix], ["Feasibility Checker", Feasibility], ["PoC Builder", PocBuilder], ["PoC Presentation Simulator", Pitch]],
  m4: [["SRS Document Builder", SrsBuilder], ["Alpha vs Beta Prototype", AlphaBeta], ["Prototype Development Timeline", Timeline], ["DFMEA Simulator", Dfmea], ["Pilot Build Simulator", PilotSim]]
};
