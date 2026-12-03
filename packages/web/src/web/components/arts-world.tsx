/* eslint-disable jsx-a11y/prefer-tag-over-role -- SVG drawings need vector children and an accessible image role. */
import { useEffect, useRef, useState } from "react";
import { Check, Download, Paintbrush, RotateCcw, Save, Sparkles } from "lucide-react";
import { artWorks } from "../lib/education";
import {
  initial,
  validateFamily,
  shuffle,
  type ArtStroke,
  type RecordEntry,
  type SavedArt,
  type Stage,
} from "../lib/learning";
import { ReadButton } from "./speech";
type RecordFn = (r: Omit<RecordEntry, "id" | "child" | "time">) => void;
const colours = ["#244d3d", "#d8795d", "#527a93", "#eac875", "#806391", "#171717", "#ffffff"];
export function ArtPreview({ strokes }: { strokes: ArtStroke[] }) {
  return (
    <>
      {strokes.map((s, i) => (
        <polyline
          key={i}
          points={s.points.map((p) => p.join(",")).join(" ")}
          stroke={s.color}
          strokeWidth={s.width}
          fill={s.fill || "none"}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </>
  );
}
export function ArtsWorld({
  stage,
  saved,
  childId,
  collectionFull = false,
  onSave,
  onRecord,
  onHelp,
}: {
  stage: Stage;
  saved: SavedArt[];
  childId: string;
  collectionFull?: boolean;
  onSave: (title: string, strokes: ArtStroke[]) => void;
  onRecord: RecordFn;
  onHelp: (question: string, context: string) => void;
}) {
  const [tab, setTab] = useState("Creative studio");
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">COLOUR · SHAPE · LINE · IMAGINATION</span>
          <h1>Make something only you can make.</h1>
          <p>Use the shared drawing tools and gallery at any stage, or try the stage challenge above.</p>
        </div>
        <Paintbrush size={42} />
      </div>
      <div className="tabs">
        {["Creative studio", "Gallery detective", "Colour & pattern lab", "My art"].map((t) => (
          <button key={t} className={tab === t ? "selected" : ""} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      {tab === "Creative studio" ? (
        <ArtStudio childId={childId} full={collectionFull} onSave={onSave} onRecord={onRecord} />
      ) : tab === "Gallery detective" ? (
        <ArtGallery stage={stage} onRecord={onRecord} onHelp={onHelp} />
      ) : tab === "Colour & pattern lab" ? (
        <ArtPatterns stage={stage} onRecord={onRecord} />
      ) : (
        <div className="saved-art-grid">
          {saved.length ? (
            saved
              .slice()
              .reverse()
              .map((a) => (
                <article key={a.id}>
                  <svg viewBox="0 0 800 500" aria-label={a.title} role="img">
                    <rect width="800" height="500" fill="#fff" />
                    <ArtPreview strokes={a.strokes} />
                  </svg>
                  <h3>{a.title}</h3>
                  <p>{new Date(a.time).toLocaleDateString("en-GB")}</p>
                </article>
              ))
          ) : (
            <p className="empty-state">
              Your first masterpiece is waiting to happen. Open Creative studio to begin.
            </p>
          )}
        </div>
      )}
      <p className="bottom-note">
        Your artwork is private to this browser. Use a family backup to keep a copy. Grown-ups can
        find artwork sources and image credits in the Parent Area.
      </p>
    </>
  );
}
function ArtStudio({
  childId,
  full,
  onSave,
  onRecord,
}: {
  childId: string;
  full: boolean;
  onSave: (title: string, strokes: ArtStroke[]) => void;
  onRecord: RecordFn;
}) {
  const key = `little-minds-art-draft-${childId}`;
  const [restored] = useState(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(key) || "null");
      if (!raw) return null;
      return validateFamily({
        ...initial,
        savedArt: [{ ...raw, id: "draft", child: initial.active, time: new Date().toISOString() }],
      }).savedArt![0]!;
    } catch {
      return null;
    }
  });
  const [strokes, setStrokes] = useState<ArtStroke[]>(restored?.strokes ?? []);
  const [colour, setColour] = useState(colours[0]!);
  const [width, setWidth] = useState(8);
  const [title, setTitle] = useState(restored?.title ?? "My little masterpiece");
  const [saved, setSaved] = useState(false);
  const [prompt, setPrompt] = useState("An imaginary garden");
  const [message, setMessage] = useState(
    restored ? "Your unfinished picture is ready to continue." : "",
  );
  useEffect(() => {
    try {
      if (!strokes.length || saved) localStorage.removeItem(key);
      else
        localStorage.setItem(
          key,
          JSON.stringify({ title: title.trim() || "Untitled picture", strokes }),
        );
    } catch {
      setMessage(
        "This browser could not save the unfinished picture. Download your picture before leaving.",
      );
    }
  }, [strokes, title, saved, key]);
  const drawing = useRef(false);
  const surface = useRef<SVGSVGElement>(null);
  function point(e: React.PointerEvent<SVGSVGElement>): [number, number] {
    const r = e.currentTarget.getBoundingClientRect();
    return [
      Math.max(0, Math.min(800, Math.round(((e.clientX - r.left) / r.width) * 800))),
      Math.max(0, Math.min(500, Math.round(((e.clientY - r.top) / r.height) * 500))),
    ];
  }
  function down(e: React.PointerEvent<SVGSVGElement>) {
    if (strokes.length >= 300) {
      setMessage("Your picture is full of marks. Save it, then start a new one.");
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = point(e);
    drawing.current = true;
    setSaved(false);
    setStrokes((v) => [
      ...v,
      { color: colour, width, points: [p, [p[0], Math.min(500, p[1] + 1)]] },
    ]);
  }
  function move(e: React.PointerEvent<SVGSVGElement>) {
    if (!drawing.current) return;
    const p = point(e);
    setStrokes((v) => {
      const last = v[v.length - 1];
      if (!last || last.points.length >= 2000) return v;
      const previous = last.points[last.points.length - 1]!;
      if (Math.hypot(p[0] - previous[0], p[1] - previous[1]) < 4) return v;
      return [...v.slice(0, -1), { ...last, points: [...last.points, p] }];
    });
  }
  function stamp(shape: string) {
    if (strokes.length >= 300) return;
    const x = 90 + (strokes.length % 6) * 110,
      y = 90 + (Math.floor(strokes.length / 6) % 4) * 100;
    const points: [number, number][] =
      shape === "Circle"
        ? Array.from({ length: 25 }, (_, i) => [
            Math.round(x + 35 * Math.cos((i / 24) * Math.PI * 2)),
            Math.round(y + 35 * Math.sin((i / 24) * Math.PI * 2)),
          ])
        : shape === "Square"
          ? [
              [x - 35, y - 35],
              [x + 35, y - 35],
              [x + 35, y + 35],
              [x - 35, y + 35],
              [x - 35, y - 35],
            ]
          : [
              [x, y - 40],
              [x + 40, y + 35],
              [x - 40, y + 35],
              [x, y - 40],
            ];
    setStrokes((v) => [...v, { color: colour, width: 3, points, fill: colour }]);
    setSaved(false);
  }
  function startOutline() {
    if (
      strokes.length &&
      !saved &&
      !window.confirm(
        "Replace this unfinished picture with a colouring outline? Download it first if you want a copy.",
      )
    )
      return;
    setStrokes([
      {
        color: "#244d3d",
        width: 3,
        fill: "#ffffff",
        points: [
          [180, 210],
          [400, 65],
          [620, 210],
          [180, 210],
        ],
      },
      {
        color: "#244d3d",
        width: 3,
        fill: "#ffffff",
        points: [
          [220, 210],
          [580, 210],
          [580, 440],
          [220, 440],
          [220, 210],
        ],
      },
      {
        color: "#244d3d",
        width: 3,
        fill: "#ffffff",
        points: [
          [355, 330],
          [445, 330],
          [445, 440],
          [355, 440],
          [355, 330],
        ],
      },
    ]);
    setPrompt("Complete a picture with your own shapes");
    setSaved(false);
    setMessage(
      "A house outline: colour the shapes, then add windows, plants or something unexpected.",
    );
  }
  function save() {
    if (!strokes.length || !title.trim() || saved) return;
    if (full) {
      setMessage("Your art collection is full. Download this picture to keep it.");
      return;
    }
    onSave(title.trim().slice(0, 100), strokes);
    onRecord({
      topic: "Drawing & design",
      correct: true,
      firstTry: true,
      kind: "creative",
      level: 0,
      stars: 5,
    });
    setSaved(true);
    setMessage("Masterpiece saved privately in My art and your adventure notebook.");
  }
  function download() {
    const svg = surface.current;
    if (!svg) return;
    const url = URL.createObjectURL(
      new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "my-little-masterpiece.svg";
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <section className="art-studio">
      <div className="studio-prompt">
        <Sparkles size={22} />
        <label>
          Drawing challenge
          <select
            aria-label="Drawing challenge"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          >
            {[
              "An imaginary garden",
              "A machine inspired by Leonardo",
              "A swirling night sky",
              "A symmetrical butterfly",
              "A colourful shape pattern",
              "Complete a picture with your own shapes",
            ].map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <ReadButton
          text={
            "Your challenge is " +
            prompt +
            ". Draw, paint or add shapes. There is no single right picture."
          }
          label="Hear my art challenge"
        />
      </div>
      <p>
        Draw with a finger, mouse or pen. Choose a colour and brush size. You can also build a whole
        picture using the keyboard-accessible shape buttons. Unfinished pictures autosave in this
        browser per learner; export your finished art or save it for family backups.
      </p>
      <button className="secondary" onClick={startOutline}>
        Start a colouring & picture-completion challenge
      </button>
      <div className="art-toolbar">
        <div className="colour-palette" aria-label="Paint colours">
          {colours.map((c, i) => (
            <button
              key={c}
              className={colour === c ? "selected" : ""}
              style={{ background: c }}
              aria-label={`Paint colour ${["forest green", "terracotta", "blue", "yellow", "purple", "black", "white"][i]}`}
              aria-pressed={colour === c}
              onClick={() => setColour(c)}
            />
          ))}
        </div>
        <label>
          Brush
          <select
            aria-label="Brush size"
            value={width}
            onChange={(e) => setWidth(Number(e.target.value))}
          >
            <option value={3}>Fine</option>
            <option value={8}>Medium</option>
            <option value={20}>Bold</option>
          </select>
        </label>
        {["Circle", "Square", "Triangle"].map((s) => (
          <button key={s} className="secondary" onClick={() => stamp(s)}>
            Add {s.toLowerCase()}
          </button>
        ))}
      </div>
      <svg
        ref={surface}
        xmlns="http://www.w3.org/2000/svg"
        className="drawing-surface"
        viewBox="0 0 800 500"
        role="img"
        aria-label="My drawing canvas"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={() => {
          drawing.current = false;
        }}
        onPointerCancel={() => {
          drawing.current = false;
        }}
        onLostPointerCapture={() => {
          drawing.current = false;
        }}
      >
        <rect width="800" height="500" fill="#ffffff" />
        <ArtPreview strokes={strokes} />
      </svg>
      {strokes.some((s) => s.fill) && (
        <div className="colouring-shapes">
          <p>Choose a paint colour, then fill one of your closed shapes.</p>
          <div className="controls">
            {strokes.map((s, i) =>
              s.fill ? (
                <button
                  className="secondary"
                  key={i}
                  onClick={() => {
                    setStrokes((v) =>
                      v.map((mark, j) => (j === i ? { ...mark, fill: colour } : mark)),
                    );
                    setSaved(false);
                  }}
                >
                  Colour shape {i + 1}
                </button>
              ) : null,
            )}
          </div>
        </div>
      )}
      <div className="controls">
        <button
          className="secondary"
          disabled={!strokes.length}
          onClick={() => {
            setStrokes((v) => v.slice(0, -1));
            setSaved(false);
          }}
        >
          <RotateCcw size={17} />
          Undo last mark
        </button>
        <button
          className="secondary"
          disabled={!strokes.length}
          onClick={() => {
            if (!saved && !window.confirm("Clear this unsaved picture? Saved art will stay."))
              return;
            setStrokes([]);
            setSaved(false);
            setMessage("A fresh canvas. Saved art is unchanged.");
          }}
        >
          New canvas
        </button>
      </div>
      <label className="text-label">
        Artwork title
        <input
          aria-label="Artwork title"
          maxLength={100}
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setSaved(false);
          }}
        />
      </label>
      <div className="controls">
        <button
          className="primary"
          disabled={!strokes.length || !title.trim() || saved}
          onClick={save}
        >
          <Save size={18} />
          {saved ? "Art saved" : "Save my art"}
        </button>
        <button className="secondary" disabled={!strokes.length} onClick={download}>
          <Download size={18} />
          Download my picture
        </button>
      </div>
      {message && <output className="feedback good">{message}</output>}
    </section>
  );
}
function ArtGallery({
  stage,
  onRecord,
  onHelp,
}: {
  stage: Stage;
  onRecord: RecordFn;
  onHelp: (q: string, c: string) => void;
}) {
  const [index, setIndex] = useState(0);
  const work = artWorks[index]!;
  const [choice, setChoice] = useState("");
  const [tries, setTries] = useState(0);
  const [done, setDone] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [mode,setMode]=useState('Artist match');
  const [artistOptions] = useState(() => shuffle(artWorks.map((a) => a.artist)));
  const [styleOptions] = useState(() => shuffle(artWorks.map((a) => a.style)));
  const options=mode==='Artist match'?artistOptions:styleOptions;
  const target=mode==='Artist match'?work.artist:work.style;
  function choose(i: number) {
    setIndex(i);
    setChoice("");
    setTries(0);
    setDone(false);
    setFeedback("");
  }
  function check() {
    if (!choice || done) return;
    const correct = choice === target;
    onRecord({
      topic: "Artists & artworks",
      correct,
      firstTry: tries === 0,
      kind: "practice",
      level: Math.min(2,stage - 1),
      stars: correct ? (tries ? 3 : 5) : tries ? 0 : 1,
    });
    setDone(correct);
    setTries((v) => v + 1);
    setFeedback(
      correct
        ? `Well spotted! ${work.artist} made ${work.title}. Its style is ${work.style}.`
        : `Look back at the picture label. ${target} is the matching ${mode==='Artist match'?'artist':'style'}. Try again.`,
    );
  }
  return (
    <section className="art-gallery">
      <div className="gallery-tabs">
        {artWorks.map((a, i) => (
          <button
            className={`secondary ${index === i ? "selected" : ""}`}
            key={a.id}
            onClick={() => choose(i)}
          >
            {a.title}
          </button>
        ))}
      </div>
      <div className="gallery-detail">
        <img src={work.image} alt={work.title} />
        <div>
          <span className="eyebrow">{work.style}</span>
          <h2>{work.title}</h2>
          <p>
            {work.artist} · {work.date}
          </p>
          <p>{work.lesson}</p>
          <h3>Try it your way</h3>
          <p>{work.challenge}</p>
          <ReadButton
            text={`${work.title} by ${work.artist}. ${work.lesson} ${work.challenge}`}
            label="Hear about this artwork"
          />
        </div>
      </div>
      <div className="knowledge-quiz">
        <div className="tabs">{['Artist match','Style match'].map(m=><button key={m} className={mode===m?'selected':''} onClick={()=>{setMode(m);choose(index);}}>{m}</button>)}</div>
        <h3>{mode==='Artist match'?`Who made ${work.title}?`:`Which style matches ${work.title}?`}</h3>
        <ReadButton text={(mode==='Artist match'?`Who made ${work.title}?`:`Which style matches ${work.title}?`)+'. Choices: '+options.join('. ')} label="Hear my gallery question"/>
        <div className="knowledge-choices">
          {options.map((name) => (
            <button
              key={name}
              disabled={done}
              className={`secondary ${choice === name ? "selected" : ""}`}
              aria-pressed={choice === name}
              onClick={() => setChoice(name)}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="controls">
          <button className="primary" disabled={!choice || done} onClick={check}>
            <Check size={18} />
            {mode==='Artist match'?'Check my artist match':'Check my style match'}
          </button>
          <button
            className="secondary"
            onClick={() =>
              onHelp(
                "Help me notice the lines, colours and composition in this artwork.",
                `${work.title} by ${work.artist}. ${work.style}. ${work.lesson}`,
              )
            }
          >
            Explore with Fern
          </button>
        </div>
        {feedback && <output className="feedback good">{feedback}</output>}
      </div>
    </section>
  );
}
function ArtPatterns({ stage, onRecord }: { stage: Stage; onRecord: RecordFn }) {
  const [mode, setMode] = useState("Shape pattern");
  const [choice, setChoice] = useState("");
  const [tries, setTries] = useState(0);
  const [done, setDone] = useState(false);
  const [feedback, setFeedback] = useState("");
  const pattern =
    stage === 1
      ? ["circle", "square", "circle", "square"]
      : stage === 2
        ? ["circle", "square", "square", "circle", "square"]
        : ["triangle", "circle", "square", "triangle", "circle"];
  const correct = mode === "Shape pattern" ? (stage === 1 ? "circle" : "square") : "orange";
  const options =
    mode === "Shape pattern" ? ["circle", "square", "triangle"] : ["orange", "green", "purple"];
  function check() {
    if (!choice || done) return;
    const ok = choice === correct;
    onRecord({
      topic: "Colours & patterns",
      correct: ok,
      firstTry: tries === 0,
      kind: "practice",
      level: Math.min(2,stage - 1),
      stars: ok ? (tries ? 3 : 5) : tries ? 0 : 1,
    });
    setDone(ok);
    setTries((v) => v + 1);
    setFeedback(
      ok
        ? "You found the pattern! Art can use repeated shapes and new colour mixtures."
        : mode === "Shape pattern"
          ? "Look for the group of shapes that repeats. Say it aloud, then try the next shape."
          : "When we mix red and yellow paint, we get orange. Try that colour.",
    );
  }
  return (
    <section className="knowledge-quiz">
      <h2>Colour & pattern laboratory</h2>
      <div className="tabs">
        {["Shape pattern", "Paint mixing"].map((m) => (
          <button
            key={m}
            className={mode === m ? "selected" : ""}
            onClick={() => {
              setMode(m);
              setChoice("");
              setTries(0);
              setDone(false);
              setFeedback("");
            }}
          >
            {m}
          </button>
        ))}
      </div>
      {mode === "Shape pattern" ? (
        <>
          <h3>Which shape comes next?</h3>
          <div className="shape-pattern">
            {pattern.map((shape, i) => (
              <span key={i} className={`shape ${shape}`} aria-label={shape} />
            ))}
            <strong>?</strong>
          </div>
          <ReadButton
            text={
              "Which shape comes next? " +
              pattern.join(", ") +
              ". Your choices: circle, square or triangle."
            }
            label="Hear my pattern"
          />
        </>
      ) : (
        <>
          <h3>Mix red and yellow paint. What colour do you get?</h3>
          <div className="paint-mix">
            <span style={{ background: "#d85b4b" }} />+<span style={{ background: "#eccb54" }} />= ?
          </div>
          <ReadButton text="Mix red and yellow paint. Is the new colour orange, green or purple?" />
        </>
      )}
      <div className="knowledge-choices">
        {options.map((o) => (
          <button
            className={`secondary ${choice === o ? "selected" : ""}`}
            key={o}
            disabled={done}
            aria-pressed={choice === o}
            onClick={() => setChoice(o)}
          >
            {o}
          </button>
        ))}
      </div>
      <button className="primary" disabled={!choice || done} onClick={check}>
        Check my art discovery
      </button>
      {feedback && <output className="feedback good">{feedback}</output>}
    </section>
  );
}
