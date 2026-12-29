/* Pages, navigation and progress */
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const NAV = [["home", "Home"], ["syllabus", "Syllabus"], ["m1", "Module 1"], ["m2", "Module 2"], ["m3", "Module 3"], ["m4", "Module 4"], ["cases", "Case Studies"], ["quiz", "Final Quiz"], ["lab", "Innovation Lab"], ["journal", "Journal"], ["exam", "Exam Prep"]];
const go = id => { location.hash = id; };
const topicsOf = m => m.parts.flatMap(p => p.topics);

/* Module progress = topics marked studied + activities tried + quiz attempted */
function progress(db, m) {
  const t = topicsOf(m), tools = DT.tools[m.id];
  const done = t.filter(x => (db.read || {})[x[0]]).length + tools.filter(x => (db.used || {})[x[0]]).length + ((db.best || {})[m.id] !== undefined ? 1 : 0);
  return Math.round(done / (t.length + tools.length + 1) * 100);
}
const overall = db => Math.round(DT.modules.reduce((a, m) => a + progress(db, m), 0) / 4);

/* ---------- Quiz ---------- */
function Quiz({ id, questions }) {
  const [best, setBest] = useSaved("best", {});
  const [a, setA] = useSaved("quiz-" + id, { seed: 7, ans: {} });
  const n = questions.length, done = Object.keys(a.ans).length, score = Object.entries(a.ans).filter(([i, x]) => questions[i] && x === questions[i][2]).length;
  const pick = (i, opt) => {
    if (a.ans[i] !== undefined) return;
    const ans = { ...a.ans, [i]: opt };
    setA({ ...a, ans });
    if (Object.keys(ans).length === n) { const s = Object.entries(ans).filter(([k, x]) => x === questions[k][2]).length; setBest(b => ({ ...b, [id]: Math.max(s, b[id] || 0) })); }
  };
  return h("div", null, h(Bar, { value: Math.round(done / n * 100), label: `Answered ${done}/${n} · Score ${score}` }), best[id] !== undefined && h("p", { className: "muted" }, "Best score: " + best[id] + "/" + n),
    questions.map((q, i) => { const sel = a.ans[i]; return h(Card, { key: i }, h("span", { className: "tag " + q[0] }, q[0]), h("h4", null, (i + 1) + ". " + q[1]),
      h("div", { className: "opts" }, shuffled(q.slice(2, 6), a.seed * 31 + i * 977 + 5).map(o => h("button", { key: o, disabled: sel !== undefined, className: sel === undefined ? "" : o === q[2] ? "good" : o === sel ? "bad" : "", onClick: () => pick(i, o) }, (sel !== undefined && o === q[2] ? "✓ " : sel === o ? "✗ " : "") + o))),
      sel !== undefined && h("p", { className: "callout", role: "status" }, h("b", null, sel === q[2] ? "Correct. " : "Incorrect. "), q[6])); }),
    done === n && h(Card, { className: "result" }, h("h3", null, `Your score: ${score}/${n} (${Math.round(score / n * 100)}%)`), h("p", null, `${score} correct, ${n - score} incorrect. ` + ["Easy", "Medium", "Advanced"].map(l => `${l}: ${questions.filter((q, i) => q[0] === l && a.ans[i] === q[2]).length}/${questions.filter(q => q[0] === l).length}`).join(" · "))),
    h(Btn, { kind: "primary", onClick: () => setA({ seed: a.seed + 1, ans: {} }) }, "↻ Retry quiz"));
}

/* ---------- Module page ---------- */
function Topic({ t, n }) {
  const [read, setRead] = useSaved("read", {});
  return h("details", { className: "topic", id: slug(t[0]) }, h("summary", null, h("span", null, n + ". " + t[0]), read[t[0]] && h("span", { className: "tick" }, "✓")),
    h("p", null, t[1]), h("p", { className: "callout" }, h("b", null, "Real-world example: "), t[2]), h(List, { items: t[3], ordered: true }),
    h("label", { className: "check" }, h("input", { type: "checkbox", checked: !!read[t[0]], onChange: e => { const c = e.target.checked; setRead(r => ({ ...r, [t[0]]: c })); } }), "I have studied this topic"));
}
function ActivityPanel({ name, C, seed }) {
  const [open, setOpen] = useSaved("open", {}); const [used, setUsed] = useSaved("used", {});
  const mark = e => { if (e.target.closest(".toolbody") && e.target.closest("button,input,textarea,select,label") && !used[name]) setUsed(u => ({ ...u, [name]: true })); };
  const isOpen = !!open[name];
  return h("section", { className: "card tool" }, h("button", { className: "toolhead", "aria-expanded": isOpen, onClick: () => setOpen(o => ({ ...o, [name]: !o[name] })) }, h("span", null, "🧪 " + name), h("span", null, (used[name] ? "✓ tried  " : "") + (isOpen ? "−" : "+"))),
    isOpen && h("div", { className: "toolbody", onClickCapture: mark, onInputCapture: mark }, h(C)));
}
function ModulePage({ m }) {
  const [tabs, setTabs] = useSaved("tabs", {}); const tab = tabs[m.id] || "Learn";
  const { db } = useContext(Store); let n = 0;
  return h("div", null, h("header", { className: "mhead" }, h("h1", null, m.icon + " Module " + m.n + ": " + m.title), h("p", null, m.short), h(Bar, { value: progress(db, m), label: "Module progress" })),
    h("div", { className: "tabs", role: "tablist" }, ["Learn", "Activities", "Revise", "Quiz"].map(x => h("button", { key: x, role: "tab", "aria-selected": tab === x, onClick: () => setTabs(t => ({ ...t, [m.id]: x })) }, x))),
    tab === "Learn" && h("div", null, h(Flow, { steps: m.flow }), m.parts.map(p => h("div", { key: p.name }, h("h2", null, p.name), p.topics.map(t => h(Topic, { key: t[0], t, n: ++n }))))),
    tab === "Activities" && h("div", null, DT.tools[m.id].map(([name, C]) => h(ActivityPanel, { key: name, name, C }))),
    tab === "Revise" && h("div", null, h(Card, { title: "Quick revision notes" }, h(List, { items: m.revise })), h(Card, { title: "Important definitions" }, h(Table, { head: ["Term", "Definition"], rows: m.defs })),
      h(Card, { title: m.table.title }, h(Table, m.table)), h(Card, { title: "Short case study: " + m.caseShort[0] }, h("p", null, m.caseShort[1])),
      h(Card, { title: "Exam-oriented questions" }, h("h4", null, "3 marks"), h(List, { items: DT.ex3.filter(q => q[0] === m.n).map(q => q[2] + " [" + q[1] + "]") }), h("h4", null, "9 marks"), h(List, { items: DT.ex9.filter(q => q[0] === m.n).map(q => q[2] + " [" + q[1] + "]") }))),
    tab === "Quiz" && h(Quiz, { id: m.id, questions: DT.quiz[m.id] }),
    h("div", { className: "row between" }, m.n > 1 ? h(Btn, { onClick: () => go("m" + (m.n - 1)) }, "← Module " + (m.n - 1)) : h("span"), h(Btn, { kind: "primary", onClick: () => go(m.n < 4 ? "m" + (m.n + 1) : "quiz") }, m.n < 4 ? "Module " + (m.n + 1) + " →" : "Final quiz →")));
}

/* ---------- Home and syllabus ---------- */
const DAILY = ["Redesign the college notice board so that students actually read it.", "Help a visually impaired student find an empty classroom.", "Reduce food wasted in the hostel mess.", "Make a public bus stop useful when the bus is late.", "Help an elderly neighbour remember medicines without a smartphone.", "Cut electricity wasted in empty classrooms.", "Make lab equipment booking fair for everyone."];
function Home() {
  const { db } = useContext(Store);
  const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000) % DAILY.length;
  const [think] = useSaved("think", {}); const [rev, setRev] = useState(false); const [ex, setEx] = useState(0);
  const EX = [["🦯 Tactile paving", "Raised ground patterns guide people with visual impairment. Lesson: build information into the environment."], ["📱 QR payments at street stalls", "A printed code replaced costly card machines. Lesson: fit the vendor's budget."], ["✂️ Curb cuts", "Ramps made for wheelchairs also help prams and trolleys. Lesson: inclusion helps many."], ["💧 Drip irrigation", "Water goes to the roots. Lesson: a simple mechanism can save a scarce resource."]];
  return h("div", null,
    h("section", { className: "hero" }, h("div", null, h("small", null, "GXEST605 · KTU · B.Tech S6 CSE"), h("h1", null, "THINK. DESIGN. INNOVATE."), h("h2", null, "DESIGN THINKING & PRODUCT DEVELOPMENT"), h("p", null, "Transforming problems into meaningful solutions through human-centred innovation."),
      h("div", { className: "chips" }, h(Btn, { kind: "light", onClick: () => go("m1") }, "Explore Design Thinking →"), h(Btn, { kind: "ghost", onClick: () => go("lab") }, "Open Innovation Lab"))),
      h("svg", { viewBox: "0 0 200 200", className: "orbit", "aria-hidden": true }, h("circle", { cx: 100, cy: 100, r: 70, className: "ring" }), h("text", { x: 100, y: 118, className: "bulb" }, "💡"), ["Empathise", "Define", "Ideate", "Prototype", "Test"].map((s, i) => { const a = i / 5 * 2 * Math.PI - Math.PI / 2, x = 100 + 70 * Math.cos(a), y = 100 + 70 * Math.sin(a); return h("g", { key: s }, h("circle", { cx: x, cy: y, r: 25 }), h("text", { x, y: y + 3 }, s)); }))),
    h(Card, { title: "Welcome, S6 CSE students 👋" }, h("p", null, "This is your classroom, textbook and innovation lab in one. You will learn to understand people, define real problems, create ideas, prove them, build prototypes and plan production."), h("p", { className: "muted" }, "Course overview: four modules · Learn → Activities → Revise → Quiz · a 12-step project lab · reflective journal · exam practice.")),
    h(Card, { title: "Learning progress" }, h(Bar, { value: overall(db), label: "Overall" })),
    h("div", { className: "four" }, DT.modules.map(m => h("button", { key: m.id, className: "card mcard", onClick: () => go(m.id) }, h("span", { className: "icon" }, m.icon), h("small", null, "Module " + m.n), h("h3", null, m.title), h("p", null, m.short), h(Bar, { value: progress(db, m), label: "Progress" })))),
    h("div", { className: "two" }, h(Card, { title: "🔥 Daily Design Challenge" }, h("p", null, h("b", null, DAILY[day])), h(Form, { store: "daily" + day, fields: [["u", "Who is the user?"], ["i", "Your idea", true]] }), h("p", { className: "muted" }, "Saved automatically in this browser.")),
      h(Card, { title: "🧠 Can You Think Like a Designer?" }, h("p", null, "Students crowd one water cooler between classes, and many return to class without drinking."), h(Form, { store: "think", fields: [["a", "What would you do?", true]] }),
        h(Btn, { kind: "primary", disabled: !filled(think), onClick: () => setRev(true) }, "Think deeper"),
        rev && h("div", { className: "callout" }, h("p", null, /why|observe|ask|talk|interview|watch|survey/i.test(think.a || "") ? "Great: you started by learning about users." : "A designer would first observe and ask before adding a solution."), h(List, { items: ["Why is the crowd there: one cooler, location or timing?", "Who is left out?", "Could you test a cheap change, such as a second dispensing point, for a week?", "How will you measure success?"] })))),
    h(Card, { title: "🌍 Real-world innovation examples" }, h("div", { className: "chips" }, EX.map((e, i) => h(Btn, { key: i, kind: ex === i ? "primary" : "", onClick: () => setEx(i) }, e[0]))), h("p", null, EX[ex][1]), h(Btn, { onClick: () => go("cases") }, "Explore full case studies →")));
}
function Syllabus() {
  const [, setTabs] = useSaved("tabs", {});
  const open = (m, t) => { setTabs(x => ({ ...x, [m.id]: "Learn" })); go(m.id); setTimeout(() => { const el = document.getElementById(slug(t)); if (el) { el.open = true; el.scrollIntoView({ block: "center" }); } }, 80); };
  return h("div", null, h("h1", null, "Course syllabus"), DT.modules.map(m => h(Card, { key: m.id, title: "Module " + m.n + ": " + m.title }, m.parts.map(p => h("div", { key: p.name }, h("h4", null, p.name), h("ol", null, p.topics.map(t => h("li", { key: t[0] }, h("button", { className: "link", onClick: () => open(m, t[0]) }, t[0])))))))),
    h(Card, { title: "Course outcomes" }, h(Table, { head: ["CO", "You will be able to"], rows: Object.entries(DT.outcomes) }), h("p", { className: "muted" }, "Wording paraphrased from a published course textbook. Confirm with your official KTU syllabus.")));
}

/* ---------- Case studies ---------- */
function Cases() {
  const [c, setC] = useState(0); const [s, setS] = useState(0); const x = DT.cases[c];
  return h("div", null, h("h1", null, "Real-world case studies"), h("p", { className: "muted" }, "Teaching illustrations seen through a design-thinking lens. They are not the companies' actual project histories."),
    h("div", { className: "chips" }, DT.cases.map((k, i) => h(Btn, { key: k.name, kind: i === c ? "primary" : "", onClick: () => { setC(i); setS(0); } }, k.icon + " " + k.name))),
    h(Card, { title: x.icon + " " + x.name }, h("div", { className: "chips" }, DT.caseSteps.map((n, i) => h(Btn, { key: n, kind: i === s ? "primary" : "", onClick: () => setS(i) }, (i + 1) + ". " + n))),
      h("div", { className: "callout" }, h("h4", null, DT.caseSteps[s]), h("p", null, x.s[s])), h("div", { className: "row between" }, h(Btn, { disabled: s === 0, onClick: () => setS(s - 1) }, "← Back"), h(Btn, { disabled: s === 8, onClick: () => setS(s + 1) }, "Next stage →"))),
    h(Card, { title: "Analyse like a designer" }, h(Form, { key: c, store: "case" + c, fields: x.q.map((q, i) => ["q" + i, q, true]) })));
}

/* ---------- Innovation Lab ---------- */
const LAB = [
  ["Identify a real-world problem", [["problem", "Describe the problem", true], ["where", "Where and for whom does it happen?"]]],
  ["Empathise with the user", [["who", "Who is your user?"], ["method", "How did you learn about them?", true], ["pain", "Key pain points", true]]],
  ["Create an empathy map", [["says", "Says", true], ["thinks", "Thinks", true], ["does", "Does", true], ["feels", "Feels", true]]],
  ["Define the problem statement"], ["Generate multiple ideas"], ["Select the best idea (decision matrix)"], ["Perform a feasibility study"], ["Develop a Proof of Concept"], ["Prepare the SRS / SRD"],
  ["Develop Alpha and Beta prototypes", [["ag", "Alpha goals and features", true], ["at", "Alpha test findings", true], ["bg", "Beta changes and users", true], ["bt", "Beta success criteria", true]]],
  ["Plan the pilot build", [["obj", "Pilot objectives", true], ["partner", "Manufacturing or deployment partner and why", true], ["tests", "Testing procedures", true], ["scale", "Criteria to scale up", true]]],
  ["Evaluate sustainability and social impact", [["env", "Environmental impact", true], ["eco", "Economic sustainability", true], ["soc", "Social impact and inclusion", true]]]
];
function labStatus(db) {
  const form = (k, f) => filled(db["lab-" + k]) >= f.length;
  return LAB.map((s, i) => s[1] ? form(i, s[1]) : i === 3 ? filled(db["lab-ps"]) === 3 : i === 4 ? ((db["lab-ideas"] || {}).ideas || []).length >= 3
    : i === 5 ? (m => !!m && m.ideas.every((_, a) => [0, 1, 2, 3, 4].every(c => m.s[a + "-" + c])))(db["lab-matrix"]) : i === 6 ? Object.values(db["lab-feas"] || {}).filter(Boolean).length >= 6
    : i === 7 ? filled(db["lab-poc"]) === POC.length : filled(db["lab-srs"]) === SRS.length);
}
function Lab() {
  const { db, put } = useContext(Store); const [step, setStep] = useSaved("labstep", 0); const [sure, setSure] = useState(false);
  const status = labStatus(db), pct = Math.round(status.filter(Boolean).length / 12 * 100);
  const [ideas] = useSaved("lab-ideas", { q: "How might we solve my problem?", ideas: [] });
  const special = { 3: () => h(ProblemStatement, { store: "lab-ps" }), 4: () => h(Brainstorm, { store: "lab-ideas", q: "How might we solve my problem?" }), 5: () => h(Matrix, { store: "lab-matrix", seed: ideas.ideas.slice().sort((a, b) => b.v - a.v).map(x => x.t) }), 6: () => h(Feasibility, { store: "lab-feas" }), 7: () => h(PocBuilder, { store: "lab-poc" }), 8: () => h(SrsBuilder, { store: "lab-srs" }) };
  const report = "MY INNOVATION PROJECT\n" + LAB.map((s, i) => { const keys = ["ps", "ideas", "matrix", "feas", "poc", "srs"]; const d = db["lab-" + (s[1] ? i : keys[i - 3])]; let body = "";
    if (d && i === 4) body = d.ideas.map(x => "- " + x.t).join("\n"); else if (d && i === 5) body = d.ideas.map((n, a) => "- " + n + ": " + d.w.reduce((t, w, c) => t + w * (d.s[a + "-" + c] || 0), 0)).join("\n"); else if (d && i === 6) body = Object.keys(d).filter(k => d[k]).length + "/12 feasibility checks passed"; else if (d) body = Object.entries(d).map(([k, x]) => k + ": " + x).join("\n");
    return "\nStep " + (i + 1) + ": " + s[0] + "\n" + (body || "(not completed)"); }).join("\n");
  const reset = () => { if (!sure) return setSure(true); ["0", "1", "2", "9", "10", "11", "ps", "ideas", "matrix", "feas", "poc", "srs"].forEach(k => put("lab-" + k, () => undefined)); setStep(0); setSure(false); };
  return h("div", null, h("h1", null, "🔬 YOUR INNOVATION LAB"), h("p", null, "Take one real problem through all twelve steps. Your work is saved automatically."), h(Bar, { value: pct, label: "Project progress (" + status.filter(Boolean).length + "/12 steps)" }),
    h("div", { className: "steps" }, LAB.map((s, i) => h("button", { key: i, className: (i === step ? "on " : "") + (status[i] ? "done" : ""), title: s[0], "aria-label": "Step " + (i + 1) + ": " + s[0], onClick: () => setStep(i) }, status[i] ? "✓" : i + 1))),
    h(Card, { title: "Step " + (step + 1) + ": " + LAB[step][0] }, LAB[step][1] ? h(Form, { key: step, store: "lab-" + step, fields: LAB[step][1] }) : h("div", { key: step }, special[step]()),
      h("div", { className: "row between" }, h(Btn, { disabled: step === 0, onClick: () => setStep(step - 1) }, "← Previous"), h(Btn, { kind: "primary", disabled: step === 11, onClick: () => setStep(step + 1) }, "Next step →"))),
    h(Card, { title: "Project report" }, h(CopyButton, { label: "📋 Copy full project report", text: report }), h(Btn, { onClick: reset }, sure ? "Click again to erase the lab project" : "Start a new project")));
}

/* ---------- Journal ---------- */
const JQ = [["learn", "What I learned today"], ["problem", "What problem did I identify?"], ["ideas", "What new ideas did I generate?"], ["challenge", "What challenges did I face?"], ["change", "How did my thinking change?"], ["improve", "What can I improve?"]];
function Journal() {
  const [draft, setDraft] = useSaved("draft", {}); const [list, setList] = useSaved("journal", []); const [del, setDel] = useState(null);
  const text = e => new Date(e.at).toLocaleString("en-IN") + "\n" + JQ.map(([k, l]) => l + ": " + (e[k] || "—")).join("\n");
  return h("div", null, h("h1", null, "📔 Reflective journal"), h("p", { className: "muted" }, "Entries stay in this browser on this device. Copy them to keep a backup for your portfolio."),
    h(Card, { title: "New entry" }, h(Form, { store: "draft", fields: JQ.map(([k, l]) => [k, l, true]) }), h(Btn, { kind: "primary", disabled: !filled(draft), onClick: () => { setList(a => [{ ...draft, at: Date.now() }, ...a]); setDraft({}); } }, "💾 Save entry")),
    list.length > 0 && h(CopyButton, { label: "📋 Copy all entries", text: list.map(text).join("\n\n") }),
    list.map(e => h(Card, { key: e.at, title: new Date(e.at).toLocaleString("en-IN") }, JQ.filter(([k]) => e[k]).map(([k, l]) => h("p", { key: k, className: "pre" }, h("b", null, l + ": "), e[k])), h(Btn, { onClick: () => { if (del === e.at) { setList(a => a.filter(x => x.at !== e.at)); setDel(null); } else setDel(e.at); } }, del === e.at ? "Click again to delete" : "Delete"))));
}

/* ---------- Exam ---------- */
function QList({ items, marks }) {
  return h(Table, { head: ["Module", "CO", "Question", "Marks"], rows: items.map(q => [q[0], h("abbr", { title: DT.outcomes[q[1]] }, q[1]), q[2], marks]) });
}
function Paper() {
  const [show, setShow] = useState(false);
  const text = "MODEL QUESTION PAPER - GXEST605 DESIGN THINKING AND PRODUCT DEVELOPMENT\nMaximum marks: 60   Time: 2½ hours\n\nPART A (Answer all; 8 × 3 = 24)\n" + DT.paperA.map((q, i) => `${i + 1}. ${q[2]} [Module ${q[0]}, ${q[1]}] (3)`).join("\n") + "\n\nPART B (Answer one full question from each module; 4 × 9 = 36)\n" + DT.paperB.map((q, i) => `${i + 9}. [Module ${q[0]}, ${q[1]}]\n` + q[2].map((s, j) => `   ${"ab"[j]}) ${s[0]} (${s[1]})`).join("\n") + (i % 2 ? "" : "\n   OR")).join("\n");
  const Key = ({ k }) => show && h("p", { className: "callout" }, "Key points: " + k);
  return h(Card, { title: "Model examination paper" }, h("p", null, "Maximum marks 60 · 2½ hours. A practice paper written for this site, not an official KTU paper."),
    h("div", { className: "chips" }, h(Btn, { onClick: () => setShow(!show) }, show ? "Hide answer hints" : "Show answer hints"), h(CopyButton, { label: "📋 Copy paper", text })),
    h("h3", null, "Part A: answer all (8 × 3 = 24)"), DT.paperA.map((q, i) => h("div", { key: i, className: "q" }, h("p", null, `${i + 1}. ${q[2]}`), h("small", { title: DT.outcomes[q[1]] }, `Module ${q[0]} · ${q[1]} · 3 marks`), h(Key, { k: q[3] }))),
    h("h3", null, "Part B: one full question from each module (4 × 9 = 36)"), DT.paperB.map((q, i) => h("div", { key: i, className: "q" }, i % 2 === 1 && h("p", { className: "or" }, "— OR —"), i % 2 === 0 && h("h4", null, "Module " + q[0]), h("p", null, h("b", null, "Question " + (i + 9))), q[2].map((s, j) => h("p", { key: j }, `${"ab"[j]}) ${s[0]} (${s[1]} marks)`)), h("small", { title: DT.outcomes[q[1]] }, `Module ${q[0]} · ${q[1]} · 9 marks`), h(Key, { k: q[3] }))));
}
function Exam() {
  const [tab, setTab] = useState(0); const T = ["3-mark", "9-mark", "Application", "Case study", "Model paper"];
  return h("div", null, h("h1", null, "🎓 Exam preparation"), h(Table, { head: ["Part", "Pattern", "Total"], rows: [["A", "8 questions, 2 per module, 3 marks each, all compulsory", 24], ["B", "2 questions per module, answer 1 per module, 9 marks each", 36]] }),
    h("div", { className: "tabs" }, T.map((t, i) => h("button", { key: t, "aria-selected": i === tab, onClick: () => setTab(i) }, t))),
    tab === 0 && h(QList, { items: DT.ex3, marks: 3 }), tab === 1 && h(QList, { items: DT.ex9, marks: 9 }), tab === 2 && h(QList, { items: DT.exApp, marks: 9 }), tab === 3 && h(QList, { items: DT.exCase, marks: 9 }), tab === 4 && h(Paper),
    h(Card, { title: "Course outcomes used above" }, h(Table, { head: ["CO", "Outcome"], rows: Object.entries(DT.outcomes) }), h("p", { className: "muted" }, "Question-to-CO mapping is a study aid; your faculty's mapping may differ.")));
}

/* ---------- App shell ---------- */
const FINAL = () => [...DT.modules.flatMap(m => [0, 4, 7].map(i => DT.quiz[m.id][i])), ...DT.final];
const route = () => { const r = location.hash.slice(1); return NAV.some(n => n[0] === r) ? r : "home"; };
function App() {
  const [db, setDb] = useState(loadState); const [page, setPage] = useState(route); const [menu, setMenu] = useState(false);
  const put = (key, fn) => setDb(old => ({ ...old, [key]: fn(old[key]) }));
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* storage unavailable: keep working in memory */ } }, [db]);
  useEffect(() => { const f = () => { setPage(route()); setMenu(false); window.scrollTo(0, 0); }; window.addEventListener("hashchange", f); return () => window.removeEventListener("hashchange", f); }, []);
  const dark = db.dark === undefined ? window.matchMedia("(prefers-color-scheme: dark)").matches : db.dark;
  useEffect(() => { document.documentElement.dataset.theme = dark ? "dark" : "light"; }, [dark]);
  const m = DT.modules.find(x => x.id === page);
  return h(Store.Provider, { value: { db, put } },
    h("nav", null, h("button", { className: "brand", onClick: () => go("home") }, "💡 DT·Lab"), h("button", { className: "burger", "aria-label": "Menu", "aria-expanded": menu, onClick: () => setMenu(!menu) }, "☰"),
      h("div", { className: "links" + (menu ? " open" : "") }, NAV.map(([id, l]) => h("a", { key: id, href: "#" + id, "aria-current": page === id ? "page" : undefined }, l))),
      h("button", { className: "theme", "aria-label": "Toggle dark mode", onClick: () => put("dark", () => !dark) }, dark ? "☀️" : "🌙")),
    h("div", { className: "topbar" }, h("i", { style: { width: overall(db) + "%" } })),
    h("main", { key: page }, m ? h(ModulePage, { m }) : page === "syllabus" ? h(Syllabus) : page === "cases" ? h(Cases) : page === "lab" ? h(Lab) : page === "journal" ? h(Journal) : page === "exam" ? h(Exam)
      : page === "quiz" ? h("div", null, h("h1", null, "🏁 Final comprehensive quiz"), h("p", null, "24 questions covering all four modules."), h(Quiz, { id: "final", questions: FINAL() })) : h(Home)),
    h("footer", null, "GXEST605 Design Thinking and Product Development · Study aid for KTU S6 · Overall progress " + overall(db) + "%"));
}
ReactDOM.createRoot(document.getElementById("root")).render(h(App));
