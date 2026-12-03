export const ageChallengeIds = new Set([
  "floating",
  "shadow",
  "museum",
  "sequence",
  "colour",
  "contrast",
  "routine",
  "decision",
]);
type Props = {
  id: string;
  fields: Record<string, string>;
  put: (k: string, v: string) => void;
  result: string;
  setResult: (v: string) => void;
};
const objects = [
  ["A dry cork", "Float"],
  ["A steel spoon", "Sink"],
  ["A closed, empty plastic bottle", "Float"],
] as const;
const pigments = {
  red: [205, 56, 50],
  blue: [52, 100, 180],
  yellow: [246, 203, 65],
  white: [250, 248, 238],
} as const;
const luminance = (hex: string) =>
  [1, 3, 5].reduce((l, i, j) => {
    const n = parseInt(hex.slice(i, i + 2), 16) / 255;
    return (
      l + [0.2126, 0.7152, 0.0722][j]! * (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4)
    );
  }, 0);
export function contrastRatio(a: string, b: string) {
  const x = luminance(a),
    y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
const timeline = [
  "Load goods onto the boat",
  "Follow the river to the market town",
  "Trade goods at the market",
];
const tasks = [
  ["Snack", 10],
  ["Read", 15],
  ["Make something", 25],
  ["Move outside", 20],
  ["Rest", 15],
] as const;
const sources = [
  [
    "Observe the space at several times",
    2,
    "The space is crowded at lunch but nearly empty after school.",
  ],
  ["Ask students who currently avoid it", 2, "Several would use it if there were a quiet area."],
  [
    "Read a supplier’s brochure",
    1,
    "The supplier claims the equipment is popular; there is no local evidence.",
  ],
  [
    "Ask staff about supervision",
    1,
    "The small budget can fund equipment or staffing changes, but not both this term.",
  ],
] as const;
export function AgeChallenge({ id, fields, put, setResult }: Props) {
  const group = (key: string, label: string, choices: readonly string[]) => (
    <fieldset className="choice-group">
      <legend>{label}</legend>
      {choices.map((c) => (
        <button
          type="button"
          className={`secondary ${fields[key] === c ? "selected" : ""}`}
          aria-pressed={fields[key] === c}
          key={c}
          onClick={() => put(key, c)}
        >
          {c}
        </button>
      ))}
    </fieldset>
  );
  const note = (key: string, label: string) => (
    <label>
      {label}
      <textarea
        aria-label={label}
        maxLength={100000}
        rows={3}
        value={fields[key] ?? ""}
        onChange={(e) => put(key, e.target.value)}
      />
    </label>
  );
  switch (id) {
    case "floating":
      return (
        <>
          <h3>Which ones stay on top of water?</h3>
          <p>Make a prediction for each object. Then reveal what you would usually see.</p>
          {objects.map(([name], i) => (
            <div key={name}>{group(`f${i}`, name, ["Float", "Sink"])}</div>
          ))}
          <button
            type="button"
            className="primary"
            disabled={!objects.every((_, i) => fields[`f${i}`])}
            onClick={() =>
              setResult(
                objects
                  .map(
                    ([name, answer], i) =>
                      `${name}: you picked ${fields[`f${i}`]?.toLowerCase()}; it usually ${answer.toLowerCase()}s.`,
                  )
                  .join(" ") +
                  " An empty bottle traps air. With a grown-up, see what changes when the bottle fills with water.",
              )
            }
          >
            Reveal observations
          </button>
        </>
      );
    case "museum":
      return (
        <>
          <h3>What happened in this room?</h3>
          <p>
            This pretend museum has a mixing bowl, a rolling pin and flour on a table. The museum
            label is missing.
          </p>
          {group("claim", "Which label fits these clues best?", [
            "Someone made food",
            "Someone fixed a shoe",
            "Someone painted a picture",
          ])}
          {group("clue", "Which clue would you point to?", [
            "Flour on the table",
            "A blue wall",
            "A window",
          ])}
          <button
            type="button"
            className="primary"
            disabled={!fields.claim || !fields.clue}
            onClick={() =>
              setResult(
                fields.claim === "Someone made food" && fields.clue === "Flour on the table"
                  ? "Flour and the rolling pin support your idea. We still do not know exactly what was made."
                  : "Look for a clue that connects directly to the job. What might someone do with flour and a rolling pin?",
              )
            }
          >
            Test my museum label
          </button>
        </>
      );
    case "sequence": {
      const selected = (fields.order ?? "").split("|").filter((k) => timeline.includes(k));
      return (
        <>
          <h3>Reconstruct a trader’s journey</h3>
          <p>
            This is a made-up journey inspired by historical river trade. Put the three clues in a
            sensible order. The trader has to take the goods with them.
          </p>
          <ol aria-label="Your event order">
            {selected.map((k) => (
              <li key={k}>{k}</li>
            ))}
          </ol>
          {[timeline[2]!, timeline[0]!, timeline[1]!].map((k) => (
            <button
              key={k}
              type="button"
              className="secondary"
              disabled={selected.includes(k)}
              onClick={() => put("order", [...selected, k].join("|"))}
            >
              {k}
            </button>
          ))}
          <button
            type="button"
            className="secondary"
            disabled={!selected.length}
            onClick={() => put("order", selected.slice(0, -1).join("|"))}
          >
            Undo last event
          </button>
          <button
            type="button"
            className="primary"
            disabled={selected.length !== 3}
            onClick={() =>
              setResult(
                selected.every((k, i) => k === timeline[i])
                  ? "That journey makes sense. The goods were loaded before the boat left and traded after it arrived."
                  : "Ask: when do the goods get onto the boat, and can the trader sell them before reaching the market?",
              )
            }
          >
            Check event order
          </button>
        </>
      );
    }
    case "shadow": {
      const angle = Number(fields.angle ?? 45),
        metres = Number(fields.pole ?? 2),
        length = metres / Math.tan((angle * Math.PI) / 180);
      return (
        <>
          <h3>Use a shadow to measure height</h3>
          <p>
            In this flat-ground model, a low Sun makes a long shadow. Compare a 2 m pole at two Sun
            angles, then work out the height of an unknown object using matching shadow ratios.
          </p>
          <label>
            Sun angle: {angle}°
            <input
              aria-label="Sun angle"
              type="range"
              min="15"
              max="75"
              step="5"
              value={angle}
              onChange={(e) => put("angle", e.target.value)}
            />
          </label>
          <label>
            Pole height: {metres} m
            <input
              aria-label="Pole height"
              type="range"
              min="1"
              max="5"
              value={metres}
              onChange={(e) => put("pole", e.target.value)}
            />
          </label>
          <output>Predicted shadow: {length.toFixed(2)} m</output>
          <button
            type="button"
            className="secondary"
            onClick={() =>
              put(
                "shadowTrials",
                `${fields.shadowTrials ?? ""}\n${angle}° · ${metres} m pole → ${length.toFixed(2)} m shadow`.slice(
                  -3000,
                ),
              )
            }
          >
            Record measurement
          </button>
          {fields.shadowTrials && <pre className="model-results">{fields.shadowTrials}</pre>}
          {note(
            "prediction",
            "A 2 m pole casts a 3 m shadow. A tree casts a 12 m shadow at the same time. How tall is the tree? Explain.",
          )}
        </>
      );
    }
    case "colour": {
      const pick = (v: string | undefined, fallback: keyof typeof pigments) =>
        v && Object.hasOwnProperty.call(pigments, v) ? (v as keyof typeof pigments) : fallback;
      const a = pigments[pick(fields.pigmentA, "red")],
        b = pigments[pick(fields.pigmentB, "blue")],
        mix = Number(fields.mix ?? 50);
      const paint = `rgb(${a.map((v, i) => Math.round(v * (1 - mix / 100) + (b[i]! * mix) / 100)).join(",")})`;
      const palette = (fields.palette ?? "")
        .split("|")
        .filter((v) => /^rgb\(\d{1,3},\d{1,3},\d{1,3}\)$/.test(v));
      return (
        <>
          <h3>Mix a colour, then make a palette</h3>
          <p>
            Pick two colours and change how much of each goes into the mix. This screen blends
            light; real paints might mix differently.
          </p>
          {group("pigmentA", "First colour", Object.keys(pigments))}
          {group("pigmentB", "Second colour", Object.keys(pigments))}
          <label>
            Second colour: {mix}%
            <input
              aria-label="Amount of second colour"
              type="range"
              min="0"
              max="100"
              step="10"
              value={mix}
              onChange={(e) => put("mix", e.target.value)}
            />
          </label>
          <div
            className="mix-swatch"
            style={{ background: paint }}
            aria-label={`Mixed colour: ${paint}`}
          />
          <button
            type="button"
            className="primary"
            onClick={() => put("palette", [...palette, paint].slice(-6).join("|"))}
          >
            Keep this colour
          </button>
          <div className="palette-strip" aria-label="Saved palette">
            {palette.map((c, i) => (
              <span key={i} style={{ background: c }} title={c} />
            ))}
          </div>
        </>
      );
    }
    case "contrast": {
      const safe = (v: string | undefined, d: string) => (v && /^#[\da-f]{6}$/i.test(v) ? v : d);
      const ink = safe(fields.ink, "#395044"),
        paper = safe(fields.paper, "#eeeada"),
        r = contrastRatio(ink, paper);
      return (
        <>
          <h3>Design for readers, not just for looks</h3>
          <p>
            Adjust two colours. Aim for at least 4.5:1 contrast for ordinary text. Then review text
            size and hierarchy: a contrast pass alone does not make a design accessible.
          </p>
          <label>
            Ink
            <input
              aria-label="Ink colour"
              type="color"
              value={ink}
              onChange={(e) => put("ink", e.target.value)}
            />
          </label>
          <label>
            Paper
            <input
              aria-label="Paper colour"
              type="color"
              value={paper}
              onChange={(e) => put("paper", e.target.value)}
            />
          </label>
          <label>
            Poster headline
            <input
              aria-label="Poster headline"
              maxLength={90}
              value={fields.headline ?? "Open Studio Saturday"}
              onChange={(e) => put("headline", e.target.value)}
            />
          </label>
          <div className="poster-preview" style={{ color: ink, background: paper }}>
            {fields.headline ?? "Open Studio Saturday"}
          </div>
          <output>
            Contrast {r.toFixed(2)}:1 ·{" "}
            {r >= 4.5 ? "Meets the 4.5:1 target" : "Below the 4.5:1 target"}
          </output>
          {note(
            "designReason",
            "Explain one design change that helps people find or read the information.",
          )}
        </>
      );
    }
    case "routine": {
      const selected = tasks.filter(([k]) => fields[k] === "yes"),
        time = selected.reduce((n, [, m]) => n + m, 0);
      return (
        <>
          <h3>Build a 50-minute afternoon</h3>
          <p>
            Fit in something necessary, something you enjoy and room to rest. There is no one right
            plan.
          </p>
          {tasks.map(([k, m]) => (
            <button
              key={k}
              type="button"
              className={`secondary ${fields[k] === "yes" ? "selected" : ""}`}
              aria-pressed={fields[k] === "yes"}
              onClick={() => put(k, fields[k] === "yes" ? "no" : "yes")}
            >
              {k} · {m} min
            </button>
          ))}
          <output>
            {time} minutes planned ·{" "}
            {time <= 50 ? `${50 - time} minutes free` : `${time - 50} minutes over`}
          </output>
          {note("backupPlan", "If you had 15 minutes less, what would you change and why?")}
        </>
      );
    }
    case "decision": {
      const selected = sources.filter((_, i) => fields[`source${i}`] === "yes"),
        spend = selected.reduce((n, [, c]) => n + c, 0);
      return (
        <>
          <h3>Four credits to investigate a shared school space</h3>
          <p>
            You are choosing between a quiet zone, more sports space or a trial of mixed uses. Spend
            up to four evidence credits. Buying one source may mean giving up another.
          </p>
          <output>{4 - spend} evidence credits left</output>
          {sources.map(([name, c, clue], i) => (
            <div key={name}>
              <button
                type="button"
                className={`secondary ${fields[`source${i}`] === "yes" ? "selected" : ""}`}
                aria-pressed={fields[`source${i}`] === "yes"}
                disabled={fields[`source${i}`] !== "yes" && spend + c > 4}
                onClick={() => put(`source${i}`, fields[`source${i}`] === "yes" ? "no" : "yes")}
              >
                {name} · {c} {c === 1 ? "credit" : "credits"}
              </button>
              {fields[`source${i}`] === "yes" && <p>{clue}</p>}
            </div>
          ))}
          {group("recommendation", "Your provisional recommendation", [
            "Quiet zone",
            "Sports space",
            "Trial of mixed uses",
          ])}
          {note(
            "uncertainty",
            "Which finding supports your decision? What could still change your mind?",
          )}
        </>
      );
    }
    default:
      return null;
  }
}
