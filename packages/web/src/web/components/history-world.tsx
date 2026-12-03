import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Globe2, Search, Sparkles } from "lucide-react";
import { people, wonders, type KnowledgeCard } from "../lib/education";
import { mediaCredits } from "../lib/media-credits";
import { shuffle, type RecordEntry, type Stage } from "../lib/learning";
import { ReadButton } from "./speech";
import {
  civilisations,
  resourcesFor,
  type Civilisation,
  type Resource,
} from "../lib/history-resources";
type RecordFn = (r: Omit<RecordEntry, "id" | "child" | "time">) => void;
export function HistoryWorld({
  stage,
  onRecord,
  onHelp,
  researchAllowed = false,
}: {
  stage: Stage;
  researchAllowed?: boolean;
  onRecord: RecordFn;
  onHelp: (question: string, context: string) => void;
}) {
  const [tab, setTab] = useState("Wonders");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All people");
  const [selected, setSelected] = useState<KnowledgeCard | null>(null);
  const [civ, setCiv] = useState<Civilisation | null>(null);
  function choose(card: KnowledgeCard) {
    setSelected(card);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  if (selected)
    return (
      <>
        <KnowledgeDetail
          key={selected.id}
          card={selected}
          stage={stage}
          onBack={() => setSelected(null)}
          onRecord={onRecord}
          onHelp={onHelp}
        />
        <ExploreFurther
          title={selected.title}
          resources={resourcesFor(selected.id)}
          stage={stage}
          researchAllowed={researchAllowed}
        />
      </>
    );
  if (civ)
    return (
      <CivilisationDetail
        key={civ.id}
        civ={civ}
        stage={stage}
        researchAllowed={researchAllowed}
        onBack={() => setCiv(null)}
        onRecord={onRecord}
      />
    );
  const cards = (tab === "People" ? people : wonders).filter(
    (c) =>
      (category === "All people" || tab !== "People" || c.category === category) &&
      (c.title + " " + c.place + " " + c.intro).toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">PLACES · PEOPLE · QUESTIONS</span>
          <h1>Every place has a story.</h1>
          <p>Browse the shared history library or try the stage challenge above.
            The library includes optional checks to use when reading about a topic.</p>
        </div>
        <Globe2 size={42} />
      </div>
      <div className="tabs">
        {["Wonders", "People", "Civilisations", "Timeline challenge"].map((t) => (
          <button
            key={t}
            className={tab === t ? "selected" : ""}
            onClick={() => {
              setTab(t);
              setQuery("");
              setCategory("All people");
            }}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === "Timeline challenge" ? (
        <TimelineLab stage={stage} onRecord={onRecord} />
      ) : tab === "Civilisations" ? (
        <section className="civilisation-list">
          <p>
            Eleven civilisations from five continents. Each one shows what the evidence is, what
            historians still debate, and where to explore further.
          </p>
          <div className="knowledge-grid">
            {civilisations.map((c) => (
              <button
                className="knowledge-card civ-card"
                key={c.id}
                aria-label={`Investigate ${c.title}`}
                type="button"
                onClick={() => {
                  setCiv(c);
                  window.scrollTo({ top: 0, behavior: "instant" });
                }}
              >
                <span>
                  <small>
                    {c.region} · {c.dates}
                  </small>
                  <strong>{c.title}</strong>
                  <p>{c.overview}</p>
                  <span className="world-link">
                    Investigate the evidence <ArrowRight size={17} />
                  </span>
                </span>
              </button>
            ))}
          </div>
        </section>
      ) : (
        <>
          <div className="explorer-tools">
            <label>
              <Search size={18} />
              Find a place or person
              <input
                aria-label="Find history content"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Try Egypt, Leonardo or space…"
              />
            </label>
            {tab === "People" && (
              <label>
                Explore a field
                <select
                  aria-label="Historical figure category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {["All people", "Science", "Arts", "Journeys", "Ancient leaders"].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
            )}
          </div>
          {tab === "Wonders" && <WorldPins choose={choose} />}
          <div className="knowledge-grid">
            {cards.map((c) => (
              <button className="knowledge-card" key={c.id} onClick={() => choose(c)}>
                <img
                  src={c.image}
                  alt={
                    c.title === "Hanging Gardens of Babylon"
                      ? "Later imagined illustration of the Hanging Gardens"
                      : c.title
                  }
                  loading="lazy"
                />
                <span>
                  <small>{c.place}</small>
                  <strong>{c.title}</strong>
                  <p>{c.intro}</p>
                  <span className="world-link">
                    Explore & play <ArrowRight size={17} />
                  </span>
                </span>
              </button>
            ))}
          </div>
          {!cards.length && (
            <p className="empty-state">No matches yet. Try a person’s name or a country.</p>
          )}
        </>
      )}
      <p className="bottom-note">
        Historical summaries and image credits are available to grown-ups in the Parent Area.
        Reconstructions and uncertain claims are labelled.
      </p>
    </>
  );
}
function WorldPins({ choose }: { choose: (c: KnowledgeCard) => void }) {
  return (
    <details className="map-explorer">
      <summary>Open the wonder map</summary>
      <p>
        Tap a pin to explore. This is a simplified world map; locations are approximate. The
        gardens’ location is uncertain, so they have no fixed pin.
      </p>
      <div className="world-map">
        <svg viewBox="0 0 800 400" aria-hidden="true">
          <rect width="800" height="400" fill="#e2edf0" />
          {[
            "M45 70l80-30 80 30-20 50-55 35-30 80-45-75-35-35Z",
            "M170 220l65 12 38 45-40 99-36-24-15-72Z",
            "M345 110l55-32 88 35-26 26-68-6Z",
            "M368 143l93 8 14 66-50 87-38-58-30-55Z",
            "M442 65l105-19 131 35 67 62-37 48-100-27-75 34-43-62-32-10Z",
            "M630 267l73-19 42 30-22 49-68 4-37-28Z",
          ].map((d) => (
            <path key={d} d={d} fill="#b7cba4" stroke="#91aa80" strokeWidth="2" />
          ))}
          <path d="M0 200H800M400 0V400" stroke="#c0d6da" strokeDasharray="5 5" />
        </svg>
        {wonders
          .filter((c) => c.place !== "Location uncertain")
          .map((c) => (
            <button
              key={c.id}
              style={{
                left: `${(((c.lon ?? 0) + 180) / 360) * 100}%`,
                top: `${((90 - (c.lat ?? 0)) / 180) * 100}%`,
              }}
              aria-label={`Visit ${c.title}`}
              title={c.title}
              onClick={() => choose(c)}
            >
              <span />
            </button>
          ))}
      </div>
    </details>
  );
}
function KnowledgeDetail({
  card,
  stage,
  onBack,
  onRecord,
  onHelp,
}: {
  card: KnowledgeCard;
  stage: Stage;
  onBack: () => void;
  onRecord: RecordFn;
  onHelp: (question: string, context: string) => void;
}) {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [success, setSuccess] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [finished, setFinished] = useState(false);
  const [options, setOptions] = useState(() => shuffle([0, 1, 2]));
  const q = card.questions[index]!;
  const count = Math.min(stage, card.questions.length);
  const credit = mediaCredits.find((c) => c.image === card.image);
  const article = stage === 1 ? card.intro + " " + card.facts[0] : card.intro + " " + card.story;
  function check() {
    if (choice === null || success) return;
    const correct = choice === q.answer;
    onRecord({
      topic: card.type === "wonder" ? "Wonders & geography" : "Historical figures",
      correct,
      firstTry: attempt === 0,
      kind: "practice",
      level: Math.min(2, stage - 1),
      stars: correct ? (attempt ? 3 : 5) : attempt ? 0 : 1,
    });
    setSuccess(correct);
    setFeedback(
      correct
        ? "You found the clue! " + q.explanation
        : "Keep investigating. Look back at the story. " +
            (stage === 1 ? card.facts[0] : q.explanation),
    );
    if (!correct) setAttempt((v) => v + 1);
  }
  function next() {
    if (index + 1 === count) {
      setFinished(true);
      return;
    }
    setIndex((v) => v + 1);
    setChoice(null);
    setAttempt(0);
    setSuccess(false);
    setFeedback("");
    setOptions(shuffle([0, 1, 2]));
  }
  return (
    <section className="knowledge-detail">
      <button className="back" onClick={onBack}>
        <ArrowLeft size={18} />
        Back to history explorer
      </button>
      <div className="knowledge-hero">
        <img
          src={card.image}
          alt={
            card.title === "Hanging Gardens of Babylon"
              ? "A later artist’s imagined view; no proven original site"
              : card.title
          }
        />
        <div>
          <span className="eyebrow">
            {card.type === "wonder" ? "A PLACE TO INVESTIGATE" : card.category.toUpperCase()}
          </span>
          <h1>{card.title}</h1>
          <p>{card.place}</p>
          <strong>{card.date}</strong>
          <p>{card.intro}</p>
          <ReadButton text={article} label="Read this story" />
        </div>
      </div>
      <p className="image-caption">
        {card.title === "Hanging Gardens of Babylon"
          ? "Imagined reconstruction, not a photograph of a discovered site. "
          : card.id === "babylon"
            ? "Modern reproduction of the Ishtar Gate at Babylon, not the original ancient gate. "
            : ""}
        Image: {credit?.artist || "Wikimedia Commons"} · {credit?.license}. Sources and full
        credits: Parent Area.
      </p>
      <div className="history-reading">
        <section>
          <h2>A story from the past</h2>
          <p>{stage === 1 ? card.facts[0] : card.story}</p>
          <ul>
            {card.facts.slice(0, stage + 1).map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </section>
        <aside className="explorer-challenge">
          <Sparkles size={25} />
          <h3>Your explorer challenge</h3>
          <p>{card.challenge}</p>
          <ReadButton text={card.challenge} label="Hear my challenge" />
        </aside>
      </div>
      <section className="knowledge-quiz">
        <h2>{finished ? "Look at your discoveries!" : `Clue ${index + 1} of ${count}`}</h2>
        {finished ? (
          <>
            <p>
              You investigated {count} {count === 1 ? "clue" : "clues"}. Curious questions keep
              history growing.
            </p>
            <button className="primary" onClick={onBack}>
              Explore another story <ArrowRight size={18} />
            </button>
          </>
        ) : (
          <>
            <h3>{q.prompt}</h3>
            <ReadButton
              text={q.prompt + ". Your choices are: " + q.choices.join(". ")}
              label="Hear question & choices"
            />
            <div className="knowledge-choices">
              {options.map((i) => (
                <button
                  key={i}
                  className={`secondary ${choice === i ? "selected" : ""}`}
                  disabled={success}
                  aria-pressed={choice === i}
                  onClick={() => setChoice(i)}
                >
                  {q.choices[i]}
                </button>
              ))}
            </div>
            <div className="controls">
              <button className="primary" disabled={choice === null || success} onClick={check}>
                <Check size={18} />
                Check my history clue
              </button>
              <button
                className="secondary"
                onClick={() =>
                  onHelp(
                    "Give me a hint for this history clue, using the story.",
                    `${card.title}. ${article}. Current question: ${q.prompt}. Choices: ${q.choices.join("; ")}`,
                  )
                }
              >
                Ask Fern for a hint
              </button>
            </div>
            {feedback && (
              <output className={`feedback ${success ? "good" : "hint"}`}>{feedback}</output>
            )}
            {success && (
              <button className="primary next-button" onClick={next}>
                {index + 1 === count ? "Finish my discoveries" : "Next history clue"}
                <ArrowRight size={18} />
              </button>
            )}
          </>
        )}
      </section>
    </section>
  );
}
function TimelineLab({ stage, onRecord }: { stage: Stage; onRecord: RecordFn }) {
  const [set, setSet] = useState("Places");
  const originals =
    set === "Places"
      ? [wonders[0]!, wonders[2]!, wonders[5]!]
      : [people[4]!, people[1]!, people[2]!];
  const [order, setOrder] = useState<string[]>([]);
  const [feedback, setFeedback] = useState("");
  const [tries, setTries] = useState(0);
  const [done, setDone] = useState(false);
  const cards = [originals[2]!, originals[0]!, originals[1]!];
  function check() {
    const expected = [...originals].sort((a, b) => a.year - b.year).map((c) => c.id);
    const correct = order.join(",") === expected.join(",");
    onRecord({
      topic: set === "Places" ? "Wonders & geography" : "Historical figures",
      correct,
      firstTry: tries === 0,
      kind: "practice",
      level: Math.min(2, stage - 1),
      stars: correct ? (tries ? 3 : 5) : tries ? 0 : 1,
    });
    setDone(correct);
    setTries((v) => v + 1);
    setFeedback(
      correct
        ? "A journey through time—well ordered!"
        : "Try again. BCE comes before CE. For these cards, follow the dates from earliest to latest.",
    );
  }
  return (
    <section className="knowledge-quiz">
      <h2>Build a little timeline</h2>
      <p>
        Tap three cards from earliest to latest. Tap a chosen card to move it back. BCE means before
        the Common Era; CE is the Common Era.
      </p>
      <div className="tabs">
        {["Places", "People"].map((s) => (
          <button
            key={s}
            className={set === s ? "selected" : ""}
            onClick={() => {
              setSet(s);
              setOrder([]);
              setDone(false);
              setFeedback("");
              setTries(0);
            }}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="timeline-cards">
        {cards.map((c) => (
          <button
            className={`secondary ${order.includes(c.id) ? "selected" : ""}`}
            key={c.id}
            disabled={done}
            onClick={() =>
              setOrder((v) => (v.includes(c.id) ? v.filter((id) => id !== c.id) : [...v, c.id]))
            }
          >
            <strong>{c.title}</strong>
            <small>{c.date}</small>
            <span>{order.includes(c.id) ? `Place ${order.indexOf(c.id) + 1}` : "Choose"}</span>
          </button>
        ))}
      </div>
      <button className="primary" disabled={order.length !== 3 || done} onClick={check}>
        Check my timeline
      </button>
      {feedback && <output className="feedback good">{feedback}</output>}
    </section>
  );
}

export function ExploreFurther({
  title,
  resources,
  stage,
  researchAllowed,
}: {
  title: string;
  resources: Resource[];
  stage: Stage;
  researchAllowed: boolean;
}) {
  return (
    <section className="research-workspace explore-further" aria-label="Explore further">
      <h2>Explore Further</h2>
      <p>
        {stage <= 2
          ? `Explore ${title} with a grown-up. Look at the pictures and objects together.`
          : stage === 3
            ? `Compare these sources with what you learned about ${title}. Do they agree?`
            : `Compare these sources with this topic’s claims. Who wrote each one, for whom, and what remains uncertain?`}
      </p>
      {!researchAllowed && (
        <p className="research-off">
          External links are switched off. A grown-up can enable curated research links in the
          Parent Area. You can still read about each source here.
        </p>
      )}
      <ul className="resource-list">
        {resources.map((r) => (
          <li key={r.url + r.title}>
            <small>
              {r.kind} · {r.org}
            </small>
            <strong>{r.title}</strong>
            <p>
              <b>Why it is useful:</b> {r.useful}
            </p>
            <p>{r.explanation}</p>
            {researchAllowed && (
              <a
                className="secondary"
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  if (
                    !window.confirm(
                      `Open ${r.org} in a new tab? It is an outside website with its own privacy rules.`,
                    )
                  )
                    e.preventDefault();
                }}
              >
                Open {r.org}
              </a>
            )}
          </li>
        ))}
      </ul>
      {!resources.length && <p>No checked resources for this topic yet.</p>}
    </section>
  );
}
function CivilisationDetail({
  civ,
  stage,
  researchAllowed,
  onBack,
  onRecord,
}: {
  civ: Civilisation;
  stage: Stage;
  researchAllowed: boolean;
  onBack: () => void;
  onRecord: RecordFn;
}) {
  const [options] = useState(() => shuffle([civ.claim, ...civ.evidence.slice(0, 2)]));
  const [choice, setChoice] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  const [done, setDone] = useState(false);
  const [feedback, setFeedback] = useState("");
  function check() {
    if (!choice || done) return;
    const correct = choice === civ.claim;
    onRecord({
      topic: "Civilisations & evidence",
      correct,
      firstTry: tries === 0,
      kind: "practice",
      level: Math.min(2, Math.max(0, stage - 3)),
      stars: correct ? (tries ? 3 : 5) : tries ? 0 : 1,
    });
    setDone(correct);
    setTries((v) => v + 1);
    setFeedback(
      correct
        ? `Yes—“${civ.claim}” is an interpretation. It might be argued from evidence, but it is not something archaeologists can directly see or dig up.`
        : "That one is a piece of evidence people can actually find or read. Look for the statement that is an opinion or an explanation.",
    );
  }
  const prompt = stage >= 4 ? civ.advanced : civ.question;
  return (
    <section className="knowledge-detail">
      <button className="back" onClick={onBack}>
        <ArrowLeft size={18} />
        Back to civilisations
      </button>
      <div className="civ-hero">
        <span className="eyebrow">CIVILISATION · {civ.dates.toUpperCase()}</span>
        <h1>{civ.title}</h1>
        <p>{civ.region}</p>
        <p>{civ.overview}</p>
        <ReadButton text={civ.title + ". " + civ.overview} label="Read this introduction" />
      </div>
      <div className="history-reading">
        <section>
          <h2>What evidence survives?</h2>
          <ul>
            {civ.evidence.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
          {stage >= 2 && (
            <>
              <h2>What do historians debate?</h2>
              <p>{civ.debate}</p>
            </>
          )}
        </section>
        <aside className="explorer-challenge">
          <Sparkles size={25} />
          <h3>{stage >= 4 ? "Historian’s question" : "Think about it"}</h3>
          <p>{prompt}</p>
          <ReadButton text={prompt} label="Hear the question" />
        </aside>
      </div>
      <section className="knowledge-quiz">
        <h2>Evidence or interpretation?</h2>
        <p>
          {stage <= 2
            ? "Two of these are things people found. One is somebody’s idea. Which is the idea?"
            : "Two statements describe surviving evidence. Which one is an interpretation that needs an argument?"}
        </p>
        <div className="knowledge-choices">
          {options.map((o) => (
            <button
              key={o}
              className={`secondary ${choice === o ? "selected" : ""}`}
              aria-pressed={choice === o}
              disabled={done}
              onClick={() => setChoice(o)}
            >
              {o}
            </button>
          ))}
        </div>
        <button className="primary" disabled={!choice || done} onClick={check}>
          <Check size={18} />
          Check my thinking
        </button>
        {feedback && <output className={`feedback ${done ? "good" : "hint"}`}>{feedback}</output>}
      </section>
      <ExploreFurther
        title={civ.title}
        resources={civ.resources}
        stage={stage}
        researchAllowed={researchAllowed}
      />
    </section>
  );
}
