import { useEffect, useRef, useState } from "react";
import type { Family, Profile, RecordEntry, Workspace } from "../lib/learning";
import { AgeChallenge, ageChallengeIds } from "./age-challenges";
import {
  investigations,
  passages,
  literaryPrompts,
  type InvestigationId,
} from "../lib/investigations";
import { stageFocus } from "../lib/stages";
const appendTrial = (previous: string | undefined, row: string) =>
  [previous, row].filter(Boolean).join("\n").split("\n").slice(-100).join("\n");
const foodWeb = [
  "Sun → grass",
  "Grass → rabbit",
  "Rabbit → fox",
  "Dead material → fungi",
  "Fungi recycle nutrients → soil",
  "Soil nutrients → grass",
];
/** Approximate solubility in grams per 100 g water, linearly interpolated between 0 °C and 100 °C reference values. */
export const solubility = {
  "Table salt (sodium chloride)": [35.7, 39.1],
  "Sugar (sucrose)": [179.2, 487.2],
} as const;
export function dissolvedMass(solute: keyof typeof solubility, tempC: number, waterG: number) {
  const [cold, hot] = solubility[solute];
  return ((cold + ((hot - cold) * tempC) / 100) * waterG) / 100;
}
/** Kepler’s third law for bodies orbiting the Sun: T (years) = a (AU) ^ 1.5 */
export const orbitalPeriod = (au: number) => au ** 1.5;
export function punnett(a: string, b: string) {
  const counts: Record<string, number> = {};
  for (const x of a)
    for (const y of b) {
      const g = [x, y].sort().join("");
      counts[g] = (counts[g] ?? 0) + 1;
    }
  return counts;
}
/** Rectangle against a wall with fixed fence length L: A(x) = x(L − 2x), maximised at x = L/4. */
export const wallArea = (length: number, x: number) => Math.max(0, x * (length - 2 * x));
export function InvestigationActivity({
  id,
  profile,
  family,
  update,
  onBack,
  onRecord,
}: {
  id: InvestigationId;
  profile: Profile;
  family: Family;
  update: (fn: (f: Family) => Family) => void;
  onBack: () => void;
  onRecord: (r: Omit<RecordEntry, "id" | "child" | "time">) => void;
}) {
  const activity = investigations.find((a) => a[0] === id)!;
  const newId = useRef<string | null>(null);
  const existing = (family.workspaces ?? []).find(
    (w) => w.child === profile.id && w.kind === id && w.stage === profile.stage,
  );
  function save(fields: Record<string, string>) {
    const work: Workspace = existing
      ? { ...existing, fields, time: new Date().toISOString() }
      : {
          id: (newId.current ??= crypto.randomUUID()),
          child: profile.id,
          kind: id,
          title: activity?.[2] ?? id,
          time: new Date().toISOString(),
          stage: profile.stage,
          fields,
          favourite: false,
          tags: activity[1],
          sketch: [],
        };
    update((f) => ({
      ...f,
      workspaces: [...(f.workspaces ?? []).filter((w) => w.id !== work.id), work],
    }));
  }
  const completed = existing?.fields.completed === "yes";
  return (
    <section className="research-workspace">
      <button className="back" type="button" onClick={onBack}>
        Back to activities
      </button>
      <h1>{activity[2]}</h1>
      <p>
        {activity[3]} {stageFocus[profile.stage - 1]}
      </p>
      <Lab
        id={id}
        stage={profile.stage}
        initial={existing?.fields ?? {}}
        save={save}
        onComplete={
          completed
            ? undefined
            : (fields) => {
                save({ ...fields, completed: "yes" });
                onRecord({
                  topic: `Lab: ${activity[2]}`,
                  kind: "creative",
                  correct: true,
                  firstTry: true,
                  level: 0,
                  stars: 0,
                });
              }
        }
      />
      {completed && <output>Saved to your portfolio. You can keep working on it.</output>}
    </section>
  );
}
function Lab({
  id,
  stage,
  initial,
  save,
  onComplete,
}: {
  id: string;
  stage: number;
  initial: Record<string, string>;
  save: (f: Record<string, string>) => void;
  onComplete?: (fields: Record<string, string>) => void;
}) {
  const [fields, setFields] = useState(initial);
  const [finished, setFinished] = useState(initial.completed === "yes");
  const [result, setResult] = useState("");
  const [ticks, setTicks] = useState<number[]>(() =>
    (initial.connections ?? "")
      .split("\n")
      .map((c) => foodWeb.indexOf(c))
      .filter((n) => n >= 0),
  );
  const audio = useRef<AudioContext | null>(null);
  useEffect(
    () => () => {
      void audio.current?.close();
      audio.current = null;
    },
    [],
  );
  function put(key: string, value: string) {
    const next = { ...fields, [key]: value };
    setFields(next);
    save(next);
  }
  const number = (key: string, fallback: number) => Number(fields[key] ?? fallback);
  const text = (key: string, label = key, rows = 3) => (
    <label className="text-label" key={key}>
      {label}
      <textarea
        aria-label={label}
        rows={rows}
        maxLength={100000}
        value={fields[key] ?? ""}
        onChange={(e) => put(key, e.target.value)}
      />
    </label>
  );
  const slider = (
    key: string,
    label: string,
    min: number,
    max: number,
    fallback: number,
    step = 1,
  ) => (
    <label key={key}>
      {label}: <strong>{number(key, fallback)}</strong>
      <input
        aria-label={label}
        type="range"
        min={min}
        max={max}
        step={step}
        value={number(key, fallback)}
        onChange={(e) => put(key, e.target.value)}
      />
    </label>
  );
  const select = (key: string, label: string, options: string[]) => (
    <label>
      {label}
      <select
        aria-label={label}
        value={fields[key] ?? options[0]}
        onChange={(e) => put(key, e.target.value)}
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
  const w = number("width", 6),
    h = number("height", 3),
    cost = number("cost", 2);
  function review() {
    const writing = fields.revision ?? "";
    const notes = [];
    if (!writing.trim()) notes.push("Write a revision first.");
    else {
      if (!/^[A-Z“"']/.test(writing.trim())) notes.push("Check the opening capital.");
      if (!/[.!?][”"']?$/.test(writing.trim())) notes.push("Check the final punctuation.");
      if (/\bwas walking\b/.test(writing))
        notes.push("Could a precise verb replace “was walking”?");
      if (/\btheir was\b|\bthey was\b/i.test(writing))
        notes.push("Check there/their and subject–verb agreement.");
      notes.push(
        stage >= 4
          ? "Explain how your revision changes tone, coherence and emphasis. Automated checks cannot judge your interpretation."
          : "Compare your revision with the original. Which change makes your meaning clearer?",
      );
    }
    setResult(notes.join(" "));
  }
  return (
    <article className="lab-panel">
      <span className="stage-pill">
        Stage {stage} · {stage >= 4 ? "Research & modelling" : "Hands-on discovery"}
      </span>
      {ageChallengeIds.has(id) && (
        <AgeChallenge id={id} fields={fields} put={put} result={result} setResult={setResult} />
      )}
      {id === "architect" && (
        <>
          <h3>
            {stage >= 4
              ? "Design under constraints: geometry and modelling"
              : "Design a garden shelter"}
          </h3>
          <p>
            Length × width gives floor area. A right-triangle roof has rise and run; its slope angle
            is arctan(rise/run). Models below ignore real structural safety and are not building
            instructions.
          </p>
          {slider("width", "Width (m)", 1, 20, 6)}
          {slider("height", "Length / roof run (m)", 1, 20, 3)}
          {slider("rise", "Roof rise (m)", 1, 10, 2)}
          {slider("cost", "Material cost per square metre (£)", 1, 30, 2)}
          <svg
            className="model-diagram"
            viewBox="0 0 400 220"
            aria-label="Dimensioned shelter diagram"
          >
            <rect x="80" y="80" width={w * 12} height={h * 6} fill="#bad7bb" stroke="#365c44" />
            <path
              d={`M80 80 L${80 + w * 6} ${80 - number("rise", 2) * 6} L${80 + w * 12} 80`}
              fill="none"
              stroke="#365c44"
              strokeWidth="3"
            />
            <text x="80" y="180">
              {w} m × {h} m
            </text>
          </svg>
          <output>
            Area: {w * h} m² · perimeter: {2 * (w + h)} m · floor cost: £{w * h * cost}
            {stage >= 4
              ? ` · roof angle: ${((Math.atan(number("rise", 2) / h) * 180) / Math.PI).toFixed(1)}° · sloping length: ${Math.hypot(h, number("rise", 2)).toFixed(2)} m`
              : ""}
          </output>
          {text("constraints", "What dimensions, access needs and budget must the design meet?")}
          {text("test", "Calculate, test and revise. What does this model leave out?")}
          {stage >= 3 && (
            <FenceOptimiser
              stage={stage}
              fence={number("fence", 24)}
              x={number("side", 4)}
              put={put}
            />
          )}
        </>
      )}
      {id === "design" && <SymmetryStudio stage={stage} fields={fields} put={put} />}
      {id === "economics" && (
        <>
          <h3>{stage >= 4 ? "Model a community repair service" : "Plan a community stall"}</h3>
          <p>
            Revenue = price × quantity. Profit = revenue − fixed costs − variable costs. Break-even
            occurs where profit is zero; this does not guarantee demand.
          </p>
          {slider("budget", "Starting resources (£)", 10, 500, 100)}
          {slider("price", "Selling price (£)", 1, 30, 5)}
          {slider("units", "Units served", 1, 100, 20)}
          {slider("variable", "Cost per unit (£)", 0, 20, 2)}
          {slider("fixed", "Fixed costs (£)", 0, 100, 10)}
          <output>
            Revenue £{number("price", 5) * number("units", 20)} · total cost £
            {number("fixed", 10) + number("variable", 2) * number("units", 20)} · surplus/loss £
            {(number("price", 5) - number("variable", 2)) * number("units", 20) -
              number("fixed", 10)}{" "}
            · resources remaining £
            {number("budget", 100) -
              number("fixed", 10) -
              number("variable", 2) * number("units", 20)}
            {stage >= 4
              ? ` · break-even units: ${number("price", 5) > number("variable", 2) ? Math.ceil(number("fixed", 10) / (number("price", 5) - number("variable", 2))) : "not possible at these costs"}`
              : ""}
          </output>
          {text("tradeoffs", "How would changing price affect access, demand and financial risk?")}
          {stage === 5 &&
            text(
              "function",
              "Express profit as a function P(q). Explain the assumptions and sensitivity to demand.",
            )}
        </>
      )}
      {id === "probability" && (
        <>
          <h3>
            {stage >= 4 ? "Compound probability and simulation" : "Predict a coloured-counter draw"}
          </h3>
          <p>
            Each independent draw replaces the counter. Probability of red = red counters / all
            counters. Two independent reds have probability p². A simulation approximates, not
            proves, this value.
          </p>
          {slider("red", "Red counters", 1, 20, 3)}
          {slider("blue", "Blue counters", 1, 20, 7)}
          {slider("trials", "Trials", 10, 1000, 100, 10)}
          {text("prediction", "Predict a result and explain your reasoning")}
          <button
            className="primary"
            onClick={() => {
              const n = number("trials", 100),
                p = number("red", 3) / (number("red", 3) + number("blue", 7));
              let wins = 0,
                pairs = 0;
              for (let i = 0; i < n; i++) {
                const first = Math.random() < p,
                  second = Math.random() < p;
                if (first) wins++;
                if (first && second) pairs++;
              }
              const summary = `${wins}/${n} first draws red (${((wins / n) * 100).toFixed(1)}%). Expected ${(p * 100).toFixed(1)}%. ${pairs}/${n} two-red pairs; expected ${(p * p * 100).toFixed(1)}%.`;
              setResult(summary);
              put("results", summary);
            }}
          >
            Run independent draws
          </button>
          {stage === 5 && (
            <p>
              Without replacement, P(two reds) = r/(r+b) × (r−1)/(r+b−1):{" "}
              {(
                ((number("red", 3) / (number("red", 3) + number("blue", 7))) *
                  (number("red", 3) - 1)) /
                (number("red", 3) + number("blue", 7) - 1)
              ).toFixed(4)}
              . Why does conditioning change the second draw?
            </p>
          )}
          {text(
            "deduction",
            "What changed between prediction and result? Construct a logical explanation.",
          )}
        </>
      )}
      {id === "literary" && (
        <>
          <h3>Read like an investigator</h3>
          <p className="reading-passage">{passages[stage - 1]}</p>
          <p>{literaryPrompts[stage - 1]}</p>
          <div className="evidence-bank">
            {passages[stage - 1]!.split(/(?<=[.!?]) /).map((s, i) => (
              <button
                className={fields[`evidence${i}`] ? "selected" : ""}
                key={i}
                onClick={() => put(`evidence${i}`, fields[`evidence${i}`] ? "" : s)}
              >
                {s}
              </button>
            ))}
          </div>
          {text("interpretation", "My interpretation and the words that support it")}
          {text("alternative", "Could someone reasonably interpret it differently?")}
          {stage >= 4 &&
            text("assumptions", "Analyse tone, assumptions, bias and the limits of the evidence.")}
        </>
      )}
      {id === "persuasion" && (
        <>
          <h3>Should our neighbourhood create a wildlife garden?</h3>
          <p>
            A claim needs relevant evidence, not just a confident voice. Consider who benefits and
            what an opponent might reasonably ask.
          </p>
          {select("technique", "Technique to investigate", [
            "Evidence and reasoning",
            "Emotive language",
            "Appeal to authority",
            "Repetition",
            "False dilemma",
          ])}
          <p>
            {fields.technique === "False dilemma"
              ? "“Either build a garden or nobody cares about nature” ignores other options."
              : fields.technique === "Appeal to authority"
                ? "An expert can offer relevant evidence, but expertise outside the question does not prove a claim."
                : "Explain what this technique does to a reader, then evaluate whether it supports the claim fairly."}
          </p>
          {[
            "Claim",
            "Reason",
            "Evidence and source",
            "Counterargument",
            "Response",
            "Revised argument",
          ].map((k) => text(k))}
          <button
            className="secondary"
            onClick={() =>
              setResult(
                ["Claim", "Reason", "Evidence and source", "Counterargument", "Response"].filter(
                  (k) => !fields[k]?.trim(),
                ).length
                  ? "Your map has open spaces. Add reasoning or evidence before defending the conclusion."
                  : "Your map includes claim, evidence and a counterargument. Now assess credibility: structure alone does not make an argument true.",
              )
            }
          >
            Review argument structure
          </button>
        </>
      )}
      {id === "editor" && (
        <>
          <h3>Revise with purpose</h3>
          <p className="reading-passage">
            {stage <= 2
              ? "the fox was walking. he see a bird it was happy"
              : stage === 3
                ? "Their was a garden which was very nice. The children they was planting seeds and it was good."
                : stage === 4
                  ? "The study proves trees always improve cities. One street was measured for a day, therefore every town should copy it. Although the costs were not considered."
                  : "Innovation is necessarily progress; its critics fear change. Trade rose after the canal opened, proving the canal alone caused prosperity. The petitions are subjective and can therefore be discarded."}
          </p>
          {text("revision", "My revised version", 7)}
          {text("explanation", "Explain your revisions: grammar, structure, evidence and tone")}
          <button className="secondary" onClick={review}>
            Review local editing checks
          </button>
        </>
      )}
      {id === "nature" && (
        <>
          <h3>Build a food web from observations</h3>
          <p>
            An arrow points from food to consumer: it represents energy transfer, not friendship.
            Real species can occupy more than one role.
          </p>
          {foodWeb.map((connection, i) => (
            <button
              className={ticks.includes(i) ? "selected" : ""}
              key={connection}
              onClick={() => {
                const next = ticks.includes(i) ? ticks.filter((n) => n !== i) : [...ticks, i];
                setTicks(next);
                put(
                  "connections",
                  next
                    .slice()
                    .sort((x, y) => x - y)
                    .map((n) => foodWeb[n])
                    .join("\n"),
                );
              }}
            >
              {connection}
            </button>
          ))}
          {text("observation", "What species or habitat evidence did you observe?")}
          {text(
            "explanation",
            stage >= 4
              ? "Explain energy losses, biodiversity and what the food-web model omits."
              : "What might happen if the grass disappeared?",
          )}
          {stage >= 4 && <Genetics fields={fields} put={put} stage={stage} />}
          {stage === 5 &&
            text(
              "evolution",
              "How could variation, selection and environmental change affect a population over generations? Distinguish adaptation from individual intention.",
            )}
        </>
      )}
      {id === "experiment" &&
        select("investigation", "Choose an investigation", [
          "Forces and motion (physics)",
          "Dissolving and saturation (chemistry)",
          ...(stage >= 3 ? ["Planetary orbits (astronomy)"] : []),
        ])}
      {id === "experiment" && fields.investigation?.startsWith("Dissolving") && (
        <Dissolving stage={stage} fields={fields} put={put} setResult={setResult} />
      )}
      {id === "experiment" && fields.investigation?.startsWith("Planetary") && (
        <Orbits stage={stage} fields={fields} put={put} />
      )}
      {id === "experiment" && !/^(Dissolving|Planetary)/.test(fields.investigation ?? "") && (
        <>
          <h3>
            {stage >= 4
              ? "Investigate force, mass and experimental control"
              : "Investigate a rolling object"}
          </h3>
          <p>
            In this idealised model a = F/m and distance from rest = ½at². Real friction and
            measurement error are omitted. Change one independent variable, keep others controlled
            and repeat trials.
          </p>
          {slider("force", "Force (N)", 1, 20, 4)}
          {slider("mass", "Mass (kg)", 1, 10, 2)}
          {slider("duration", "Duration (s)", 1, 10, 3)}
          {text("hypothesis", "Hypothesis and prediction")}
          {select("variable", "Independent variable", ["Force", "Mass", "Duration"])}
          <button
            className="primary"
            onClick={() => {
              const acceleration = number("force", 4) / number("mass", 2);
              const row = `F=${number("force", 4)} N; m=${number("mass", 2)} kg; t=${number("duration", 3)} s → a=${acceleration.toFixed(2)} m/s²; distance=${(0.5 * acceleration * number("duration", 3) ** 2).toFixed(2)} m`;
              put("results", appendTrial(fields.results, row));
              setResult(row);
            }}
          >
            Run model and record
          </button>
          {text("controls", "Control variables, repeat trials and explain limitations")}
          {stage === 5 &&
            text(
              "analysis",
              "Model distance as s(t). What do its first and second rates of change represent? Compare empirical and theoretical evidence.",
            )}
          <p className="small">
            Optional off-screen: observe how a toy rolls on different safe, flat surfaces with an
            adult. Keep away from roads, stairs and fragile objects. Do not apply these simplified
            results to real construction.
          </p>
        </>
      )}
      {id === "ecosystem" && (
        <>
          <h3>A simplified population system</h3>
          <p>
            Plants regrow; herbivores consume plants; predators consume herbivores. These are
            illustrative populations, not a forecast for a real habitat.
          </p>
          {slider("plants", "Plant resources", 0, 200, 100)}
          {slider("herbivores", "Herbivores", 0, 100, 20)}
          {slider("predators", "Predators", 0, 30, 4)}
          {slider("rain", "Rain / growth factor", 0, 10, 5)}
          <button
            className="primary"
            onClick={() => {
              const p = number("plants", 100),
                h = number("herbivores", 20),
                c = number("predators", 4);
              const nextP = Math.max(0, Math.min(200, p + number("rain", 5) * 4 - h * 2));
              const nextH = Math.max(0, Math.round(h + (p > h * 2 ? h * 0.1 : -h * 0.2) - c * 0.8));
              const nextC = Math.max(0, Math.round(c + (h > c * 5 ? 1 : -1)));
              const next = {
                ...fields,
                plants: String(nextP),
                herbivores: String(nextH),
                predators: String(nextC),
                results: appendTrial(fields.results, `Plants ${nextP}; herbivores ${nextH}; predators ${nextC}`),
              };
              setFields(next);
              save(next);
              setResult("One model step recorded. Compare the change with your prediction.");
            }}
          >
            Advance one model step
          </button>
          {text("prediction", "Predict effects of drought or removing predators")}
          <Genetics fields={fields} put={put} stage={stage} />
          {text("limits", "Explain feedback, biodiversity and limits of this model")}
          {stage === 5 &&
            text(
              "research",
              "How would you estimate parameters, test sensitivity and evaluate stability using real observations?",
            )}
        </>
      )}
      {id === "archaeology" && (
        <>
          <h3>Artefact case: a perforated clay object</h3>
          <p>
            Observed: baked clay, a central hole, wear around its edge, found near spindle whorls in
            a recorded excavation layer. Its maker left no explanation of its purpose.
          </p>
          {[
            "It has a central hole",
            "It might have been used in spinning",
            "It proves every person was a weaver",
            "Similar objects occur near textile tools",
          ].map((claim, i) => (
            <div className="source-row" key={claim}>
              <strong>{claim}</strong>
              {select(`claim${i}`, "Classify this claim", [
                "Not classified",
                "Observation",
                "Supported interpretation",
                "Unsupported speculation",
              ])}
            </div>
          ))}
          <button
            className="secondary"
            onClick={() =>
              setResult(
                fields.claim0 === "Observation" &&
                  fields.claim1 === "Supported interpretation" &&
                  fields.claim2 === "Unsupported speculation" &&
                  fields.claim3 === "Observation"
                  ? "Your distinctions are supported by the description. Further comparison could strengthen or challenge the interpretation."
                  : "Revisit what was directly observed. A plausible use is still an interpretation; “every person” goes beyond the evidence.",
              )
            }
          >
            Compare classifications
          </button>
          {text("interpretation", "Propose a use and a competing interpretation")}
          {text("missing", "What additional evidence would help?")}
        </>
      )}
      {id === "civilisations" && (
        <>
          <h3>Compare, do not rank, societies</h3>
          <p>
            Indus cities such as Mohenjo-daro show planned streets and drainage; their script
            remains undeciphered. Mesopotamian cities left administrative cuneiform records and
            irrigation systems. Different surviving evidence limits what can be compared.
          </p>
          {select("lens", "Comparison lens", [
            "Water and engineering",
            "Trade and resources",
            "Writing and knowledge",
            "Transformation and environment",
          ])}
          {text("indus", "Indus: evidence, interpretation and uncertainty")}
          {text("mesopotamia", "Mesopotamia: evidence, interpretation and uncertainty")}
          {text("comparison", "What can this comparison explain? What can it not establish?")}
          {stage >= 4 &&
            text(
              "causation",
              "Compare environmental, political and economic explanations without assuming a single cause.",
            )}
          <button
            className="secondary"
            onClick={() =>
              setResult(
                fields.indus?.trim() && fields.mesopotamia?.trim()
                  ? "Compare the kinds of evidence, not just the length of your notes. An undeciphered script does not mean a society lacked sophisticated ideas."
                  : "Record evidence from both societies before drawing a comparison.",
              )
            }
          >
            Review comparison
          </button>
        </>
      )}
      {id === "evidence" && (
        <>
          <h3>Two fictional sources about a canal</h3>
          <p>
            <strong>A — merchant’s letter:</strong> “Our ships now arrive twice as quickly. The
            canal has made everyone richer.”
          </p>
          <p>
            <strong>B — village petition:</strong> “We lost common land and ask for compensation.
            The canal has harmed us.”
          </p>
          <p>
            These are teaching examples, not authentic historical documents. A source can be
            valuable and partial at the same time.
          </p>
          {select("source", "Source to investigate", ["A — merchant", "B — petition"])}
          {[
            "Provenance and purpose",
            "Supported observations",
            "Claims needing corroboration",
            "Whose perspective is absent?",
            "My qualified conclusion",
          ].map((k) => text(k))}
          <button
            className="secondary"
            onClick={() =>
              setResult(
                "Check “everyone” and “us”: both make claims from particular positions. Compare independent trade records, land records and other testimonies; do not equate bias with worthlessness.",
              )
            }
          >
            Reveal source-evaluation guidance
          </button>
        </>
      )}
      {id === "invention" && (
        <>
          <h3>Invent to solve a real need</h3>
          {select("need", "Design need", [
            "Collect rainwater",
            "Make a tool easier to grip",
            "Reuse discarded materials",
            "Create shelter for wildlife",
          ])}
          {[
            "Who needs this?",
            "Mechanism and labelled design",
            "Materials and constraints",
            "How I will test it",
            "What failed or surprised me",
            "Revision",
          ].map((k) => text(k))}
          <button
            className="secondary"
            onClick={() =>
              setResult(
                fields["How I will test it"]?.trim()
                  ? "Your test plan is recorded. Define success in terms of the user’s needs, then compare the prototype with that criterion."
                  : "Choose a measurable or observable test before revising the invention.",
              )
            }
          >
            Review test plan
          </button>
          <DecisionMatrix stage={stage} fields={fields} put={put} />
        </>
      )}
      {id === "music" && (
        <>
          <h3>Compose a rhythm pattern</h3>
          <p>
            Toggle beats, vary tempo and listen by choice. Repetition creates a pattern; rests are
            part of its structure.
          </p>
          {slider("tempo", "Tempo (beats/minute)", 40, 180, 90)}
          <div className="beat-grid">
            {Array.from({ length: stage >= 4 ? 16 : 8 }, (_, i) => (
              <button
                className={fields[`beat${i}`] === "on" ? "selected" : ""}
                aria-pressed={fields[`beat${i}`] === "on"}
                key={i}
                onClick={() => put(`beat${i}`, fields[`beat${i}`] === "on" ? "off" : "on")}
              >
                {i + 1} {fields[`beat${i}`] === "on" ? "●" : "–"}
              </button>
            ))}
          </div>
          <button
            className="primary"
            onClick={() => {
              if (!("AudioContext" in window)) {
                setResult(
                  "This browser cannot play this pattern; the visual sequencer still works.",
                );
                return;
              }
              void audio.current?.close();
              const ctx = new AudioContext();
              audio.current = ctx;
              const seconds = 60 / number("tempo", 90);
              const beats = stage >= 4 ? 16 : 8;
              window.setTimeout(
                () => {
                  if (audio.current === ctx) audio.current = null;
                  if (ctx.state !== "closed") void ctx.close();
                },
                (beats * seconds + 0.5) * 1000,
              );
              for (let i = 0; i < beats; i++) {
                if (fields[`beat${i}`] !== "on") continue;
                const oscillator = ctx.createOscillator(),
                  gain = ctx.createGain();
                oscillator.frequency.value = i % 4 === 0 ? 220 : 330;
                gain.gain.setValueAtTime(0.08, ctx.currentTime + i * seconds);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * seconds + 0.12);
                oscillator.connect(gain);
                gain.connect(ctx.destination);
                oscillator.start(ctx.currentTime + i * seconds);
                oscillator.stop(ctx.currentTime + i * seconds + 0.15);
              }
              void ctx.resume();
              setResult("One pattern scheduled. Audio is local and user-triggered.");
            }}
          >
            Play one pattern
          </button>
          {text(
            "symmetry",
            "Describe repetition, symmetry, contrast or syncopation in your pattern",
          )}
        </>
      )}
      {id === "observation" && (
        <>
          <h3>Notice before explaining</h3>
          <p>
            Choose something ordinary: a leaf, a shadow, a sound or a change in the weather. Do not
            disturb wildlife or taste unfamiliar plants.
          </p>
          {[
            "What I observed",
            "Details I nearly missed",
            "What changed over time",
            "Questions to investigate",
          ].map((k) => text(k))}
          <button
            className="secondary"
            onClick={() =>
              setResult(
                "Separate a description (“the leaf has holes”) from an explanation (“an insect ate it”). What could you observe next to distinguish explanations?",
              )
            }
          >
            Observation prompt
          </button>
        </>
      )}
      {id === "thought" && (
        <>
          <h3>
            {stage <= 2
              ? "What if everyone saw a different colour?"
              : stage === 3
                ? "What if a machine could answer every question?"
                : stage === 4
                  ? "Would a perfect prediction remove responsibility?"
                  : "If two theories explain all known observations equally well, how should we choose between them?"}
          </h3>
          <p>
            No answer earns a grade. Explore your assumptions and consider a different possibility.
          </p>
          {[
            "My first idea",
            "An assumption I am making",
            "A different possibility",
            "What would change my mind?",
          ].map((k) => text(k))}
          <button
            className="secondary"
            onClick={() =>
              setResult(
                "Try imagining a reasonable person who disagrees. What do they value or assume differently? You do not have to settle the question today.",
              )
            }
          >
            Explore another angle
          </button>
        </>
      )}
      {id === "perspective" && (
        <>
          <h3>A shared space, different needs</h3>
          <p>
            A quiet reader, a musician and a neighbour all want to use a community garden. How can
            their needs be understood without assuming one person is the problem?
          </p>
          {[
            "Reader’s perspective",
            "Musician’s perspective",
            "Neighbour’s perspective",
            "Shared needs",
            "Possible compromise",
            "My revised view",
          ].map((k) => text(k))}
          <button
            className="secondary"
            onClick={() =>
              setResult(
                "Distinguish a person’s need from your guess about their motives. Ask what information is missing, and propose more than one arrangement.",
              )
            }
          >
            Perspective prompt
          </button>
        </>
      )}
      {result && <output className="feedback good">{result}</output>}
      {fields.results && <pre className="model-results">{fields.results}</pre>}
      {text("reflection", "What did I learn, question or improve?")}
      {!finished && onComplete && (
        <button
          className="primary"
          type="button"
          disabled={!Object.values(fields).some((v) => v.trim()) && !result}
          onClick={() => {
            const final = {
              ...fields,
              ...(result ? { activitySummary: result } : {}),
              completed: "yes",
            };
            setFields(final);
            setFinished(true);
            onComplete(final);
          }}
        >
          Save as explored
        </button>
      )}
      <p className="small">
        Work autosaves locally and appears in your portfolio. These are guided investigations, not
        graded assessments or validated real-world predictions.
      </p>
    </article>
  );
}
type Put = (key: string, value: string) => void;
type Sub = { stage: number; fields: Record<string, string>; put: Put };
function Range({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: string) => void;
}) {
  return (
    <label>
      {label}: <strong>{value}</strong>
      <input
        aria-label={label}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
function Notes({ k, label, fields, put }: { k: string; label: string } & Omit<Sub, "stage">) {
  return (
    <label className="text-label">
      {label}
      <textarea
        aria-label={label}
        rows={3}
        maxLength={100000}
        value={fields[k] ?? ""}
        onChange={(e) => put(k, e.target.value)}
      />
    </label>
  );
}
function FenceOptimiser({
  stage,
  fence,
  x,
  put,
}: {
  stage: number;
  fence: number;
  x: number;
  put: Put;
}) {
  const side = Math.min(x, fence / 2);
  const points = Array.from({ length: 41 }, (_, i) => {
    const t = (i / 40) * (fence / 2);
    return [t, wallArea(fence, t)] as const;
  });
  const peak = (fence * fence) / 8;
  return (
    <section className="sub-lab">
      <h3>Optimise: the biggest garden against a wall</h3>
      <p>
        A rectangular garden uses a wall as one side and fencing for the other three. If each side
        touching the wall is x metres, the side parallel to the wall is L − 2x, so the area is A(x)
        = x(L − 2x).
      </p>
      <Range
        label="Fence length L (m)"
        value={fence}
        min={8}
        max={60}
        step={2}
        onChange={(v) => put("fence", v)}
      />
      <Range
        label="Side x (m)"
        value={side}
        min={0.5}
        max={fence / 2}
        step={0.5}
        onChange={(v) => put("side", v)}
      />
      <svg
        className="model-diagram"
        viewBox="0 0 400 220"
        aria-label="Graph of area against side length"
      >
        <line x1="30" y1="200" x2="390" y2="200" stroke="#365c44" />
        <line x1="30" y1="10" x2="30" y2="200" stroke="#365c44" />
        <polyline
          fill="none"
          stroke="#2f6b4f"
          strokeWidth="3"
          points={points
            .map(([t, a]) => `${30 + (t / (fence / 2)) * 360},${200 - (a / peak) * 180}`)
            .join(" ")}
        />
        <circle
          cx={30 + (side / (fence / 2)) * 360}
          cy={200 - (wallArea(fence, side) / peak) * 180}
          r="6"
          fill="#c08a2e"
        />
        <text x="36" y="22">
          A (m²)
        </text>
        <text x="350" y="216">
          x (m)
        </text>
      </svg>
      <output>
        x = {side} m · parallel side = {Math.max(0, fence - 2 * side)} m · area ={" "}
        {wallArea(fence, side).toFixed(2)} m²
        {stage >= 4 ? ` · maximum ${peak.toFixed(2)} m² at x = ${(fence / 4).toFixed(2)} m` : ""}
      </output>
      <p>
        {stage >= 5
          ? "Expand A(x) = Lx − 2x². Find the vertex by completing the square or using x = −b/2a, then prove why the maximum is L²/8. What happens to the maximum if fencing doubles?"
          : stage === 4
            ? "The graph is a parabola. Why is it symmetrical, and why does the area fall to zero at both ends?"
            : "Move the slider. Where is the area largest? Try to predict it before you look."}
      </p>
    </section>
  );
}
function SymmetryStudio({ stage, fields, put }: Sub) {
  const size = stage <= 2 ? 6 : 8;
  const mode = fields.mirror ?? "Vertical mirror";
  const scale = Number(fields.scale ?? 50);
  const cells = new Set((fields.cells ?? "").split(",").filter(Boolean));
  const shown = new Set<string>();
  for (const c of cells) {
    const [r, k] = c.split("-").map(Number) as [number, number];
    const images = [[r, k]];
    if (mode === "Vertical mirror" || mode === "Both mirrors") images.push([r, size - 1 - k]);
    if (mode === "Horizontal mirror" || mode === "Both mirrors") images.push([size - 1 - r, k]);
    if (mode === "Both mirrors") images.push([size - 1 - r, size - 1 - k]);
    if (mode === "Rotation (order 4)")
      images.push([k, size - 1 - r], [size - 1 - r, size - 1 - k], [size - 1 - k, r]);
    for (const [a, b] of images) shown.add(`${a}-${b}`);
  }
  const cellCm = 1;
  const realSide = (cellCm * scale) / 100;
  return (
    <section className="sub-lab">
      <h3>{stage >= 4 ? "Design a tiled floor at scale" : "Design a symmetrical tile"}</h3>
      <p>
        Colour squares and the studio applies your chosen symmetry. Each square on the plan is 1 cm.
        At a scale of 1:{scale}, 1 cm on the plan represents {realSide} m in real life.
      </p>
      <label>
        Symmetry rule
        <select
          aria-label="Symmetry rule"
          value={mode}
          onChange={(e) => put("mirror", e.target.value)}
        >
          {[
            "Vertical mirror",
            "Horizontal mirror",
            "Both mirrors",
            ...(stage >= 3 ? ["Rotation (order 4)"] : []),
          ].map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </label>
      {stage >= 3 && (
        <Range
          label="Scale 1:n"
          value={scale}
          min={10}
          max={200}
          step={10}
          onChange={(v) => put("scale", v)}
        />
      )}
      <div className="tile-grid" style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
        {Array.from({ length: size * size }, (_, i) => {
          const key = `${Math.floor(i / size)}-${i % size}`;
          return (
            <button
              key={key}
              type="button"
              aria-label={`Square row ${Math.floor(i / size) + 1} column ${(i % size) + 1}${shown.has(key) ? ", coloured" : ""}`}
              aria-pressed={cells.has(key)}
              className={cells.has(key) ? "chosen" : shown.has(key) ? "mirrored" : ""}
              onClick={() => {
                const next = new Set(cells);
                if (next.has(key)) next.delete(key);
                else next.add(key);
                put("cells", [...next].join(","));
              }}
            />
          );
        })}
      </div>
      <output>
        {shown.size} of {size * size} squares coloured (
        {((shown.size / (size * size)) * 100).toFixed(0)}%).
        {stage >= 3
          ? ` Real coloured area: ${(shown.size * realSide * realSide).toFixed(2)} m² of ${(size * size * realSide * realSide).toFixed(2)} m².`
          : ""}
        {stage >= 4
          ? ` Doubling the scale multiplies lengths by 2 but areas by 4 (k² = ${(2 ** 2).toString()}).`
          : ""}
      </output>
      <Notes
        k="symmetryNotes"
        label={
          stage >= 4
            ? "Which lines of symmetry or rotational order does your design have? Prove it using coordinates."
            : "Where is the mirror line? What happens to a square on one side?"
        }
        fields={fields}
        put={put}
      />
      <Notes
        k="build"
        label="How would you build it? Materials, tile count and cost"
        fields={fields}
        put={put}
      />
    </section>
  );
}
function Genetics({ stage, fields, put }: Sub) {
  const options = ["AA", "Aa", "aa"];
  const a = fields.parentA ?? "Aa",
    b = fields.parentB ?? "Aa";
  const counts = punnett(a, b);
  return (
    <section className="sub-lab">
      <h3>Inheritance: a Punnett square</h3>
      <p>
        A simplified single-gene model. A is a dominant allele and a is recessive; an offspring
        receives one allele from each parent. Most real traits involve many genes and the
        environment.
      </p>
      {(["parentA", "parentB"] as const).map((k, i) => (
        <label key={k}>
          Parent {i + 1} genotype
          <select
            aria-label={`Parent ${i + 1} genotype`}
            value={k === "parentA" ? a : b}
            onChange={(e) => put(k, e.target.value)}
          >
            {options.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
      ))}
      <table className="punnett">
        <tbody>
          <tr>
            <th>×</th>
            {[...b].map((y, i) => (
              <th key={i}>{y}</th>
            ))}
          </tr>
          {[...a].map((x, i) => (
            <tr key={i}>
              <th>{x}</th>
              {[...b].map((y, j) => (
                <td key={j}>{[x, y].sort().join("")}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <output>
        {Object.entries(counts)
          .map(([g, n]) => `${g}: ${n}/4 (${n * 25}%)`)
          .join(" · ")}{" "}
        · shows dominant trait: {((((counts.AA ?? 0) + (counts.Aa ?? 0)) / 4) * 100).toFixed(0)}%
      </output>
      {stage >= 5 && (
        <p>
          These are probabilities for each offspring, not a promise about a family of four. Why can
          a small family differ widely from 3:1?
        </p>
      )}
    </section>
  );
}
function Dissolving({ stage, fields, put, setResult }: Sub & { setResult: (v: string) => void }) {
  const solute =
    fields.solute === "Sugar (sucrose)" ? fields.solute : "Table salt (sodium chloride)";
  const temp = Number(fields.temp ?? 20),
    water = Number(fields.water ?? 100),
    added = Number(fields.added ?? 30);
  const max = dissolvedMass(solute, temp, water);
  const dissolved = Math.min(added, max);
  return (
    <section className="sub-lab">
      <h3>{stage >= 4 ? "Solubility, concentration and saturation" : "How much will dissolve?"}</h3>
      <p>
        A solution forms when a solute spreads evenly through a solvent. When no more can dissolve
        at that temperature, the solution is saturated. Values use approximate published solubility
        data, interpolated between 0 °C and 100 °C.
      </p>
      <label>
        Solute
        <select aria-label="Solute" value={solute} onChange={(e) => put("solute", e.target.value)}>
          {Object.keys(solubility).map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </label>
      <Range
        label="Water temperature (°C)"
        value={temp}
        min={0}
        max={100}
        step={5}
        onChange={(v) => put("temp", v)}
      />
      <Range
        label="Water (g)"
        value={water}
        min={50}
        max={500}
        step={50}
        onChange={(v) => put("water", v)}
      />
      <Range
        label="Solute added (g)"
        value={added}
        min={5}
        max={1000}
        step={5}
        onChange={(v) => put("added", v)}
      />
      <output>
        About {max.toFixed(1)} g can dissolve. {dissolved.toFixed(1)} g dissolves
        {added > max
          ? ` and ${(added - max).toFixed(1)} g stays solid: the solution is saturated.`
          : ": the solution is not yet saturated."}
        {stage >= 4
          ? ` Concentration ≈ ${((dissolved / water) * 1000).toFixed(0)} g per kg of water; mass is conserved (${(water + added).toFixed(0)} g total).`
          : ""}
      </output>
      <button
        className="primary"
        type="button"
        onClick={() => {
          const row = `${solute}, ${temp} °C, ${water} g water, ${added} g added → ${dissolved.toFixed(1)} g dissolved`;
          put("results", appendTrial(fields.results, row));
          setResult(row);
        }}
      >
        Record this trial
      </button>
      <p>
        {stage >= 4
          ? "Compare the two solutes: why does temperature change sugar’s solubility far more than salt’s? Dissolving is a physical change: how could you show the salt can be recovered?"
          : "Predict first: will warmer water dissolve more? Try it for salt, then sugar."}
      </p>
      <p className="small">
        Off-screen: only try dissolving with an adult, using kitchen salt or sugar and warm—not
        boiling—water. Never taste experiment solutions.
      </p>
    </section>
  );
}
const planets = [
  ["Mercury", 0.39, 0.24],
  ["Venus", 0.72, 0.62],
  ["Earth", 1, 1],
  ["Mars", 1.52, 1.88],
  ["Jupiter", 5.2, 11.86],
  ["Saturn", 9.54, 29.46],
  ["Uranus", 19.19, 84.01],
  ["Neptune", 30.07, 164.8],
] as const;
function Orbits({ stage, fields, put }: Sub) {
  const au = Number(fields.au ?? 1.5);
  return (
    <section className="sub-lab">
      <h3>{stage >= 4 ? "Kepler’s third law" : "Far planets take longer"}</h3>
      <p>
        For anything orbiting the Sun, the square of its year (in Earth years) equals the cube of
        its average distance (in astronomical units, AU): T² = a³. 1 AU is the Earth–Sun distance.
      </p>
      <Range
        label="Average distance from the Sun (AU)"
        value={au}
        min={0.2}
        max={40}
        step={0.1}
        onChange={(v) => put("au", v)}
      />
      <output>
        Predicted year: {orbitalPeriod(au).toFixed(2)} Earth years
        {stage >= 4
          ? ` · sunlight ≈ ${(100 / au ** 2).toFixed(1)}% of Earth’s (inverse-square law)`
          : ""}
      </output>
      <table className="punnett planets">
        <tbody>
          <tr>
            <th>Planet</th>
            <th>Distance (AU)</th>
            <th>Observed year</th>
            <th>T² = a³ predicts</th>
          </tr>
          {planets.map(([n, a, t]) => (
            <tr key={n}>
              <td>{n}</td>
              <td>{a}</td>
              <td>{t}</td>
              <td>{orbitalPeriod(a).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Notes
        k="orbitNotes"
        label={
          stage >= 5
            ? "The law is an empirical pattern that Newton later explained with gravity. How close are predictions to observations, and what could explain small differences?"
            : "Which planets fit the rule best? What does the pattern tell you?"
        }
        fields={fields}
        put={put}
      />
    </section>
  );
}
const criteria = ["Meets the need", "Cost", "Durability", "Environmental impact"];
function DecisionMatrix({ stage, fields, put }: Sub) {
  const designs = ["Design A", "Design B", "Design C"];
  const weight = (c: number) => (stage >= 4 ? Number(fields[`w${c}`] ?? 1) : 1);
  const total = (d: number) =>
    criteria.reduce((sum, _, c) => sum + Number(fields[`m${d}-${c}`] ?? 3) * weight(c), 0);
  const best = Math.max(...designs.map((_, d) => total(d)));
  return (
    <section className="sub-lab">
      <h3>Compare designs with a decision matrix</h3>
      <p>
        Score each idea from 1 (poor) to 5 (strong) against each criterion.
        {stage >= 4 ? " Weights show which criteria matter most for this user." : ""} The matrix
        organises judgement; it does not replace testing.
      </p>
      <table className="punnett matrix">
        <tbody>
          <tr>
            <th>Criterion</th>
            {stage >= 4 && <th>Weight</th>}
            {designs.map((d, i) => (
              <th key={d}>{fields[`name${i}`] || d}</th>
            ))}
          </tr>
          {criteria.map((c, ci) => (
            <tr key={c}>
              <th>{c}</th>
              {stage >= 4 && (
                <td>
                  <input
                    aria-label={`${c} weight`}
                    type="number"
                    min={0}
                    max={5}
                    value={weight(ci)}
                    onChange={(e) =>
                      put(`w${ci}`, String(Math.max(0, Math.min(5, Number(e.target.value) || 0))))
                    }
                  />
                </td>
              )}
              {designs.map((d, di) => (
                <td key={d}>
                  <input
                    aria-label={`${d} ${c} score`}
                    type="number"
                    min={1}
                    max={5}
                    value={Number(fields[`m${di}-${ci}`] ?? 3)}
                    onChange={(e) =>
                      put(
                        `m${di}-${ci}`,
                        String(Math.max(1, Math.min(5, Number(e.target.value) || 1))),
                      )
                    }
                  />
                </td>
              ))}
            </tr>
          ))}
          <tr>
            <th>Total</th>
            {stage >= 4 && <td>—</td>}
            {designs.map((d, di) => (
              <td key={d} className={total(di) === best ? "best" : ""}>
                {total(di)}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <Notes
        k="matrixWhy"
        label="Does the top score match your judgement? What would a user test reveal?"
        fields={fields}
        put={put}
      />
    </section>
  );
}
