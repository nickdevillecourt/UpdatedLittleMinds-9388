/* eslint-disable jsx-a11y/no-noninteractive-tabindex, jsx-a11y/no-noninteractive-element-interactions -- The labeled SVG drawing application implements pointer and keyboard controls. */
import { useRef, useState } from "react";
import type { Family, Profile, Workspace } from "../lib/learning";
import { stageFocus } from "../lib/stages";
import { ArtPreview } from "./arts-world";

type Props = {
  family: Family;
  profile: Profile;
  update: (fn: (f: Family) => Family) => void;
  mode: "journal" | "projects" | "essay" | "portfolio";
};
export const journalKinds = [
  "Daily Reflections",
  "Nature Journal",
  "Ideas & Questions",
  "Personal Reflection",
  "Dreams & Imagination",
  "Free writing",
] as const;
function journalCategory(w: Workspace): (typeof journalKinds)[number] {
  return journalKinds.find((k) => k === w.fields.category) ??
    journalKinds.find((k) => w.title === k || w.title.startsWith(`${k} · `)) ??
    "Free writing";
}
export const journalPrompts: Record<(typeof journalKinds)[number], string[]> = {
  "Daily Reflections": [
    "What did I discover or wonder about today?",
    "What was something small that I noticed?",
    "What did I find difficult, and what helped?",
    "What would I like to remember about today?",
  ],
  "Nature Journal": [
    "What did I observe outside? What changed since last time?",
    "Which living thing did I watch, and what was it doing?",
    "What did the sky, weather or light look like?",
    "What sound, smell or texture surprised me?",
  ],
  "Ideas & Questions": [
    "What question would I like to investigate?",
    "What invention would make something easier for someone?",
    "What do I believe that I would like to test?",
    "What is something I do not understand yet?",
  ],
  "Personal Reflection": [
    "What might I approach differently next time?",
    "When did I change my mind, and why?",
    "What am I proud of trying, even if it did not work?",
    "How might someone else have seen today?",
  ],
  "Dreams & Imagination": [
    "What imaginary place would I like to explore?",
    "If I could visit any time in history, where would I go?",
    "What would a city of the future need?",
    "Describe a dream, a story idea or a world of my own.",
  ],
  "Free writing": ["Write, sketch or list anything you like. There is no prompt."],
};
const projects = [
  "Reduce neighbourhood waste",
  "Make better use of rainwater",
  "Create a wildlife habitat",
  "Improve a playground",
  "Build a bridge with limited materials",
  "Make food production sustainable",
  "Help people access clean water",
  "Make something useful from discarded materials",
];
export const projectSteps = [
  "Understand the problem",
  "Investigate what is known",
  "Identify missing information",
  "Explore possible solutions",
  "Design an approach",
  "Test or simulate",
  "Evaluate the outcome",
  "Improve the solution",
  "Explain what was learned",
];
const projectGuide: Record<string, [string, string, string]> = {
  "Understand the problem": [
    "Who has the problem? Draw or say what goes wrong.",
    "Who is affected, where and how often? What would ‘better’ look like?",
    "Define the problem precisely. Which stakeholders disagree about it, and what constraints are non-negotiable?",
  ],
  "Investigate what is known": [
    "What do you already know? Ask a grown-up what they know.",
    "Find two facts from books, the History or Science areas, or people you trust.",
    "Summarise existing evidence and its sources. Which claims are well-supported and which are contested?",
  ],
  "Identify missing information": [
    "What would you like to find out?",
    "List questions you cannot answer yet and how you could find out.",
    "Which unknowns matter most to your decision? How could you measure or estimate them?",
  ],
  "Explore possible solutions": [
    "Draw three different ideas. Silly ones are welcome.",
    "Describe at least three ideas, including one that seems unusual.",
    "Generate divergent options, including non-technical ones. What are the assumptions behind each?",
  ],
  "Design an approach": [
    "Choose one idea. What will you need?",
    "Plan materials, steps and who could help. Sketch a labelled design.",
    "Justify your choice against criteria (cost, access, environment, feasibility). Use the Invention Workshop matrix if helpful.",
  ],
  "Test or simulate": [
    "How can you try it out safely?",
    "Make a fair test or model. What will you measure or observe?",
    "Design a controlled test or simulation. State what result would show the idea does not work.",
  ],
  "Evaluate the outcome": [
    "What happened? What surprised you?",
    "Compare results with your prediction. Who did it help, and who did it not help?",
    "Evaluate against your criteria. Separate measurement error, model limits and design flaws.",
  ],
  "Improve the solution": [
    "What would you change next time?",
    "Choose one change based on your test and explain why.",
    "Propose a revision with trade-offs. What would further iterations need to test?",
  ],
  "Explain what was learned": [
    "Tell someone about your idea. What did you learn?",
    "Explain your idea, your evidence and what you would still like to know.",
    "Communicate your solution, its evidence, uncertainties and ethical considerations for a real audience.",
  ],
};
export const essaySteps = (stage: number) => [
  "Understand the question",
  "My thesis",
  "Reasons and paragraph plan",
  "Evidence and source notes",
  ...(stage >= 3 ? ["Opposing arguments"] : []),
  ...(stage >= 4 ? ["Rebuttal and qualification"] : []),
  "Introduction",
  "Main paragraphs",
  "Conclusion",
  "Sources",
  "Revision notes",
];
const essayGuide: Record<string, string> = {
  "Understand the question":
    "Rewrite the question in your own words. Which key terms need defining?",
  "My thesis": "One or two sentences that answer the question and could be argued against.",
  "Reasons and paragraph plan":
    "List each reason as a paragraph topic. Order them so each builds on the last.",
  "Evidence and source notes": "Note facts, examples or quotations, and where each came from.",
  "Opposing arguments":
    "What would a thoughtful person who disagrees say? Give their strongest point.",
  "Rebuttal and qualification":
    "Answer the opposing argument, or limit your thesis where it is fair to do so.",
  Introduction: "Introduce the issue, define terms and state your thesis.",
  "Main paragraphs":
    "Point, evidence, explanation, link. Use your own words; quote briefly and cite.",
  Conclusion: "Return to the thesis. What follows if you are right? What remains uncertain?",
  Sources: "Built with the citation helper below, or typed in a consistent format.",
  "Revision notes": "What did you change after rereading, and why?",
};
const essayQuestions = [
  "Is humanity part of nature or separate from it?",
  "Can technology solve every problem?",
  "What makes a civilisation successful?",
  "Should progress always be considered improvement?",
  "What can ancient societies teach modern humanity?",
  "Is intelligence the same as wisdom?",
];
export function formatCitation(c: {
  author: string;
  year: string;
  title: string;
  publisher: string;
  url: string;
  accessed: string;
}) {
  const parts = [
    c.author.trim() || c.publisher.trim() || "Unknown author",
    `(${c.year.trim() || "n.d."})`,
    `${c.title.trim() || "Untitled"}.`,
    c.publisher.trim() && c.author.trim() ? `${c.publisher.trim()}.` : "",
    c.url.trim() ? `Available at: ${c.url.trim()}` : "",
    c.url.trim() && c.accessed ? `(Accessed: ${c.accessed})` : "",
  ];
  return parts.filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
}
/** Local, non-judgemental structure checks. They never rewrite or grade the essay. */
export function essayChecks(fields: Record<string, string>, stage: number) {
  const notes: string[] = [];
  const thesis = (fields["My thesis"] ?? "").trim();
  const body = fields["Main paragraphs"] ?? "";
  const paragraphs = body.split(/\n\s*\n/).filter((p) => p.trim());
  const sources = (fields.Sources ?? "").split("\n").filter((l) => l.trim());
  if (!thesis) notes.push("Write a thesis before drafting paragraphs.");
  else if (thesis.split(/\s+/).length < 6)
    notes.push("Your thesis is very short. Does it say what you think and why?");
  if (!paragraphs.length) notes.push("Main paragraphs are empty so far.");
  else
    notes.push(
      `${paragraphs.length} main paragraph(s) found (separate paragraphs with a blank line).`,
    );
  if (stage >= 3 && !(fields["Opposing arguments"] ?? "").trim())
    notes.push("No opposing argument yet. A strong essay considers the other side.");
  if (stage >= 4 && !(fields["Rebuttal and qualification"] ?? "").trim())
    notes.push("Add a rebuttal or qualification to the opposing argument.");
  const evidenceWords =
    /\b(because|for example|for instance|according to|shows|suggests|evidence)\b/i;
  const thin = paragraphs.filter((p) => !evidenceWords.test(p)).length;
  if (thin)
    notes.push(
      `${thin} paragraph(s) contain no evidence signal such as “for example” or “according to”. Check each point is supported.`,
    );
  if (stage >= 4 && !sources.length)
    notes.push("No sources listed. Cite where your evidence came from.");
  if (sources.length) notes.push(`${sources.length} source(s) listed.`);
  if (/\b(always|never|everyone|nobody|proves)\b/i.test(thesis + body) && stage >= 3)
    notes.push(
      "Absolute words (always, never, everyone, proves) need very strong evidence. Could you qualify them?",
    );
  notes.push(
    "These checks look at structure only. They cannot judge whether your argument is convincing.",
  );
  return notes;
}
const sketchBreaks = (w: Workspace) =>
  (w.fields.sketchBreaks ?? "").split(",").filter(Boolean).map(Number);
export function sketchStrokes(w: Workspace) {
  const breaks = [
    0,
    ...sketchBreaks(w).filter((n) => n > 0 && n < w.sketch.length),
    w.sketch.length,
  ];
  const strokes: [number, number][][] = [];
  for (let i = 0; i < breaks.length - 1; i++) {
    const s = w.sketch.slice(breaks[i], breaks[i + 1]);
    if (s.length) strokes.push(s);
  }
  return strokes;
}

export function PersonalWorkspaces({ family, profile, update, mode }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [favourites, setFavourites] = useState(false);
  const [category, setCategory] = useState("All");
  const [promptIndex, setPromptIndex] = useState(0);
  const [checks, setChecks] = useState<string[]>([]);
  const [cite, setCite] = useState({
    author: "",
    year: "",
    title: "",
    publisher: "",
    url: "",
    accessed: "",
  });
  const [live, setLive] = useState<[number, number][] | null>(null);
  const drawing = useRef(false);
  const work = (family.workspaces ?? []).filter((w) => w.child === profile.id);
  const entries = work.filter((w) =>
    mode === "portfolio" ? w.kind !== "journal" : w.kind === mode,
  );
  const current = entries.find((w) => w.id === selected);
  function create(title: string, fields: Record<string, string> = {}) {
    const entry: Workspace = {
      id: crypto.randomUUID(),
      child: profile.id,
      kind: mode,
      title,
      time: new Date().toISOString(),
      stage: profile.stage,
      fields,
      tags: "",
      favourite: false,
      sketch: [],
    };
    update((f) => ({ ...f, workspaces: [...(f.workspaces ?? []), entry] }));
    setSelected(entry.id);
    setPromptIndex(0);
    setChecks([]);
  }
  function change(patch: Partial<Workspace>) {
    if (!current) return;
    update((f) => ({
      ...f,
      workspaces: (f.workspaces ?? []).map((w) => (w.id === current.id ? { ...w, ...patch } : w)),
    }));
  }
  function setField(key: string, value: string) {
    if (current) change({ fields: { ...current.fields, [key]: value } });
  }
  function commitStroke(points: [number, number][]) {
    if (!current || !points.length) return;
    const room = 2000 - current.sketch.length;
    if (room <= 0) return;
    const start = current.sketch.length;
    change({
      sketch: [...current.sketch, ...points.slice(0, room)],
      fields: {
        ...current.fields,
        sketchBreaks: [...sketchBreaks(current), start].filter((n) => n > 0).join(","),
      },
    });
  }
  const title =
    mode === "journal"
      ? "My Journal — Observe, Think, Discover"
      : mode === "projects"
        ? "The World Needs Better Ideas"
        : mode === "essay"
          ? "Essay Studio"
          : "My Project Portfolio";
  const steps =
    mode === "projects"
      ? projectSteps
      : mode === "essay"
        ? essaySteps(current?.stage ?? profile.stage)
        : ["My thoughts and observations"];
  const kind = current ? journalCategory(current) : "Free writing";
  const prompts = journalPrompts[kind] ?? journalPrompts["Free writing"];
  const workStage = current?.stage ?? profile.stage;
  const tier = workStage <= 2 ? 0 : workStage === 3 ? 1 : 2;
  const shown = entries.filter(
    (w) =>
      (!favourites || w.favourite) &&
      (mode !== "journal" ||
        category === "All" ||
        journalCategory(w) === category) &&
      `${w.title} ${w.tags} ${Object.values(w.fields).join(" ")}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  const drafts = family.drafts.filter((d) => d.child === profile.id);
  const art = (family.savedArt ?? []).filter((a) => a.child === profile.id);
  const point = (e: React.PointerEvent<SVGSVGElement>): [number, number] => {
    const r = e.currentTarget.getBoundingClientRect();
    return [
      Math.max(0, Math.min(800, Math.round(((e.clientX - r.left) / r.width) * 800))),
      Math.max(0, Math.min(500, Math.round(((e.clientY - r.top) / r.height) * 500))),
    ];
  };
  return (
    <section className="research-workspace">
      <div className="page-heading">
        <div>
          <span className="eyebrow">EXPLORE · QUESTION · CREATE · REFLECT</span>
          <h1>{title}</h1>
          <p>
            {mode === "journal"
              ? "Your own space. No grades, stars, streaks or AI analysis."
              : stageFocus[profile.stage - 1]}
          </p>
        </div>
      </div>
      {mode === "journal" && (
        <p className="privacy-panel">
          Entries are shown only in this learner profile, not in parent progress. This is not
          encrypted: anyone using this device, and anyone holding a family backup file, can read
          them. Family backups include journal entries. Nothing here is sent to Fern.
        </p>
      )}
      {mode === "essay" && (
        <p className="privacy-panel">
          Essay Studio helps you plan, research and check structure. It does not write sentences for
          you, and Fern will not ghostwrite essays.
        </p>
      )}
      {mode !== "portfolio" && (
        <div className="controls">
          <label>
            Start something new
            <select
              aria-label="New workspace topic"
              defaultValue=""
              onChange={(e) => {
                const v = e.target.value;
                if (v && mode === "journal")
                  create(`${v} · ${new Date().toLocaleDateString("en-GB")}`, { category: v });
                else if (v) create(v);
                e.target.value = "";
              }}
            >
              <option value="">
                {mode === "journal" ? "Choose a journal type…" : "Choose a topic…"}
              </option>
              {(mode === "journal"
                ? [...journalKinds]
                : mode === "projects"
                  ? projects
                  : essayQuestions
              ).map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <button
            className="secondary"
            onClick={() =>
              mode === "journal"
                ? create(`Free writing · ${new Date().toLocaleDateString("en-GB")}`, {
                    category: "Free writing",
                  })
                : create(mode === "essay" ? "My own essay question" : "My own problem")
            }
          >
            {mode === "journal" ? "Free write" : "Use my own idea"}
          </button>
        </div>
      )}
      <div className="workspace-filters">
        <label>
          Search {mode === "journal" ? "my journal" : "saved work"}
          <input
            aria-label="Search saved work"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        {mode === "journal" && (
          <label>
            Category
            <select
              aria-label="Filter by category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {["All", ...journalKinds].map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
        )}
        <label className="inline-check">
          <input
            type="checkbox"
            aria-label="Favourites only"
            checked={favourites}
            onChange={(e) => setFavourites(e.target.checked)}
          />{" "}
          Favourites only
        </label>
      </div>
      <div className="workspace-layout">
        <aside className="workspace-list">
          {shown
            .slice()
            .sort((a, b) => b.time.localeCompare(a.time))
            .map((w) => (
              <button
                className={selected === w.id ? "selected" : ""}
                key={w.id}
                onClick={() => {
                  setSelected(w.id);
                  setPromptIndex(0);
                  setChecks([]);
                }}
              >
                <strong>{w.title}</strong>
                <small>
                  {new Date(w.time).toLocaleDateString("en-GB")}
                  {mode === "journal"
                    ? ` · ${journalCategory(w)}`
                    : ` · Stage ${w.stage}`}
                  {mode === "portfolio" ? ` · ${w.kind}` : ""}
                  {w.favourite ? " · ★ Favourite" : ""}
                </small>
              </button>
            ))}
          {!shown.length && (
            <p>
              {entries.length
                ? "Nothing matches this search."
                : "Your ideas can start here. There is no required daily entry."}
            </p>
          )}
        </aside>
        {current ? (
          <article className="workspace-editor">
            <label>
              Title
              <input
                aria-label="Workspace title"
                maxLength={200}
                value={current.title}
                onChange={(e) => change({ title: e.target.value || "Untitled" })}
              />
            </label>
            <div className="workspace-meta">
              <label>
                Entry date
                <input
                  aria-label="Entry date"
                  type="date"
                  value={current.time.slice(0, 10)}
                  onChange={(e) => {
                    if (e.target.value) change({ time: `${e.target.value}T12:00:00.000Z` });
                  }}
                />
              </label>
              {mode === "journal" && (
                <label>
                  Category
                  <select
                    aria-label="Entry category"
                    value={kind}
                    onChange={(e) => setField("category", e.target.value)}
                  >
                    {journalKinds.map((k) => (
                      <option key={k}>{k}</option>
                    ))}
                  </select>
                </label>
              )}
              <label>
                Tags {mode === "projects" ? "and interests" : ""}
                <input
                  aria-label="Workspace tags"
                  maxLength={500}
                  placeholder="e.g. birds, water, rivers"
                  value={current.tags}
                  onChange={(e) => change({ tags: e.target.value })}
                />
              </label>
              <label className="inline-check">
                <input
                  type="checkbox"
                  aria-label="Favourite entry"
                  checked={current.favourite}
                  onChange={(e) => change({ favourite: e.target.checked })}
                />{" "}
                Favourite
              </label>
            </div>
            {mode === "journal" && (
              <div className="journal-prompt">
                <p>{prompts[promptIndex % prompts.length]}</p>
                {prompts.length > 1 && (
                  <button
                    className="secondary"
                    type="button"
                    onClick={() => setPromptIndex((i) => i + 1)}
                  >
                    Another prompt
                  </button>
                )}
              </div>
            )}
            {mode === "essay" && (
              <div className="reason-prompt">
                {current.stage <= 2
                  ? "Say what you think and give a reason. A grown-up can help you record your words."
                  : current.stage === 3
                    ? "State an opinion, support it with examples and consider another view."
                    : current.stage === 4
                      ? "Qualify your thesis, distinguish claims from evidence, and answer a counterargument."
                      : "Develop an original, defensible thesis. Evaluate source credibility, limitations and alternative interpretations; use consistent citations."}{" "}
                Your own words matter. These tools do not write the essay for you.
              </div>
            )}
            {mode === "projects" && (
              <p>
                Many solutions can be useful. There is no deadline and no score. Record assumptions
                and unsuccessful attempts, then improve. Completed steps:{" "}
                {projectSteps.filter((s) => current.fields[s]?.trim()).length} of 9.
              </p>
            )}
            {mode === "portfolio"
              ? Object.entries(current.fields)
                  .filter(([k, v]) => v.trim() && k !== "sketchBreaks" && k !== "category")
                  .map(([k, v]) => (
                    <div className="portfolio-field" key={k}>
                      <h3>{k}</h3>
                      <p>{v}</p>
                    </div>
                  ))
              : steps.map((step, i) => (
                  <label className="text-label" key={step}>
                    {mode === "journal" ? "" : `${i + 1}. `}
                    {step}
                    {mode === "projects" && (
                      <small className="step-guide">{projectGuide[step]?.[tier]}</small>
                    )}
                    {mode === "essay" && <small className="step-guide">{essayGuide[step]}</small>}
                    <textarea
                      aria-label={step}
                      rows={mode === "journal" ? 10 : step === "Main paragraphs" ? 12 : 4}
                      maxLength={100000}
                      value={current.fields[step] ?? ""}
                      onChange={(e) => setField(step, e.target.value)}
                    />
                  </label>
                ))}
            {mode === "essay" && (
              <>
                <section className="sub-lab citation-helper">
                  <h3>Citation helper</h3>
                  <p>
                    Fill in what you know. The helper formats it; it does not find sources for you.
                  </p>
                  <div className="citation-grid">
                    {(
                      [
                        ["author", "Author or organisation"],
                        ["year", "Year published"],
                        ["title", "Title"],
                        ["publisher", "Publisher or website"],
                        ["url", "Web address (optional)"],
                      ] as const
                    ).map(([k, l]) => (
                      <label key={k}>
                        {l}
                        <input
                          aria-label={l}
                          maxLength={500}
                          value={cite[k]}
                          onChange={(e) => setCite({ ...cite, [k]: e.target.value })}
                        />
                      </label>
                    ))}
                    <label>
                      Date accessed
                      <input
                        aria-label="Date accessed"
                        type="date"
                        value={cite.accessed}
                        onChange={(e) => setCite({ ...cite, accessed: e.target.value })}
                      />
                    </label>
                  </div>
                  <output>{formatCitation(cite)}</output>
                  <button
                    className="primary"
                    type="button"
                    disabled={!cite.title.trim()}
                    onClick={() => {
                      setField(
                        "Sources",
                        [current.fields.Sources?.trim(), formatCitation(cite)]
                          .filter(Boolean)
                          .join("\n"),
                      );
                      setCite({
                        author: "",
                        year: "",
                        title: "",
                        publisher: "",
                        url: "",
                        accessed: "",
                      });
                    }}
                  >
                    Add to Sources
                  </button>
                </section>
                <button
                  className="secondary"
                  type="button"
                  onClick={() => setChecks(essayChecks(current.fields, current.stage))}
                >
                  Check my essay structure
                </button>
                {!!checks.length && (
                  <ul className="feedback hint essay-checks">
                    {checks.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                )}
              </>
            )}
            {mode !== "portfolio" ? (
              <>
                <h3>Sketch / diagram</h3>
                <p>
                  Draw with a finger, pen or mouse. Keyboard: focus the sketch, use arrow keys to
                  draw and Enter to start a new line.
                </p>
                <button
                  className="secondary"
                  type="button"
                  onClick={() =>
                    change({ sketch: [], fields: { ...current.fields, sketchBreaks: "" } })
                  }
                >
                  Clear sketch
                </button>
                <div className="sketch-surface">
                  <svg
                    viewBox="0 0 800 500"
                    role="application"
                    tabIndex={0}
                    aria-label={`Sketch area with ${sketchStrokes(current).length} line(s). Use arrow keys to draw.`}
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      drawing.current = true;
                      setLive([point(e)]);
                    }}
                    onPointerMove={(e) => {
                      if (!drawing.current) return;
                      const p = point(e);
                      setLive((v) => {
                        const last = v?.[v.length - 1];
                        if (!v || (last && Math.hypot(p[0] - last[0], p[1] - last[1]) < 5))
                          return v;
                        return v.length >= 1000 ? v : [...v, p];
                      });
                    }}
                    onPointerUp={() => {
                      drawing.current = false;
                      if (live) commitStroke(live);
                      setLive(null);
                    }}
                    onPointerCancel={() => {
                      drawing.current = false;
                      if (live) commitStroke(live);
                      setLive(null);
                    }}
                    onKeyDown={(e) => {
                      const step = 20;
                      const d: Record<string, [number, number]> = {
                        ArrowUp: [0, -step],
                        ArrowDown: [0, step],
                        ArrowLeft: [-step, 0],
                        ArrowRight: [step, 0],
                      };
                      if (e.key === "Enter") {
                        e.preventDefault();
                        commitStroke([[400, 250]]);
                      } else if (d[e.key]) {
                        e.preventDefault();
                        const last = current.sketch[current.sketch.length - 1] ?? [400, 250];
                        const next: [number, number] = [
                          Math.max(0, Math.min(800, last[0] + d[e.key]![0])),
                          Math.max(0, Math.min(500, last[1] + d[e.key]![1])),
                        ];
                        if (current.sketch.length < 2000)
                          change({
                            sketch: [
                              ...current.sketch,
                              ...(current.sketch.length ? [] : [last]),
                              next,
                            ],
                          });
                      }
                    }}
                  >
                    {[...sketchStrokes(current), ...(live ? [live] : [])].map((s, i) =>
                      s.length === 1 ? (
                        <circle key={i} cx={s[0]![0]} cy={s[0]![1]} r="4" fill="#365c44" />
                      ) : (
                        <polyline
                          key={i}
                          points={s.map((p) => p.join(",")).join(" ")}
                          stroke="#365c44"
                          strokeWidth="4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          fill="none"
                        />
                      ),
                    )}
                  </svg>
                </div>
                <p className="small">{current.sketch.length} of 2000 sketch points used.</p>
              </>
            ) : (
              !!current.sketch.length && (
                <div className="sketch-surface">
                  <svg viewBox="0 0 800 500" aria-label="Saved sketch">
                    <title>Saved sketch</title>
                    {sketchStrokes(current).map((s, i) => (
                      <polyline
                        key={i}
                        points={s.map((p) => p.join(",")).join(" ")}
                        stroke="#365c44"
                        strokeWidth="4"
                        fill="none"
                      />
                    ))}
                  </svg>
                </div>
              )
            )}
            <p className="small">
              Changes autosave in this browser. Export a private family backup to keep a copy.
            </p>
          </article>
        ) : (
          <div className="workspace-editor">
            <h2>A space for your own thinking</h2>
            <p>
              Choose saved work or start a new entry. Projects, essays and investigations appear in
              your portfolio; private journal entries do not.
            </p>
          </div>
        )}
      </div>
      {mode === "portfolio" && (
        <section className="portfolio-extras">
          <h2>My notebook</h2>
          {drafts.length ? (
            <div className="portfolio-grid">
              {drafts
                .slice()
                .reverse()
                .map((d) => (
                  <article key={d.time + d.title}>
                    <small>
                      {d.kind} · {new Date(d.time).toLocaleDateString("en-GB")}
                    </small>
                    <strong>{d.title}</strong>
                    <p>{d.text.length > 280 ? `${d.text.slice(0, 280)}…` : d.text}</p>
                  </article>
                ))}
            </div>
          ) : (
            <p>Stories and writing you save to your notebook appear here.</p>
          )}
          <h2>My artwork</h2>
          {art.length ? (
            <div className="portfolio-grid">
              {art
                .slice()
                .reverse()
                .map((a) => (
                  <article key={a.id}>
                    <svg viewBox="0 0 800 500" aria-label={a.title}>
                      <title>{a.title}</title>
                      <ArtPreview strokes={a.strokes} />
                    </svg>
                    <strong>{a.title}</strong>
                    <small>{new Date(a.time).toLocaleDateString("en-GB")}</small>
                  </article>
                ))}
            </div>
          ) : (
            <p>Art you save in the Arts studio appears here.</p>
          )}
        </section>
      )}
    </section>
  );
}
