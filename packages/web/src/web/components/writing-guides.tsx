import { useState } from "react";
import { BookOpen, Pencil, Sparkles } from "lucide-react";
import { ReadButton } from "./speech";
import { type Stage } from "../lib/learning";
export const themePresets: Record<string, { character: string; setting: string; problem: string }> =
  {
    Adventure: {
      character: "a curious fox",
      setting: "an enchanted woodland",
      problem: "a missing treasure map",
    },
    Fantasy: {
      character: "a tiny dragon",
      setting: "a city in the clouds",
      problem: "a spell that stopped working",
    },
    Mystery: {
      character: "a careful young detective",
      setting: "a quiet museum",
      problem: "a missing painting",
    },
    Space: {
      character: "a brave astronaut",
      setting: "a space station near Saturn",
      problem: "a mysterious signal",
    },
    Animals: {
      character: "a thoughtful otter",
      setting: "a winding river",
      problem: "a friend who cannot find home",
    },
    History: {
      character: "a young apprentice",
      setting: "an ancient city",
      problem: "a message that must arrive before sunset",
    },
    "Science fiction": {
      character: "a friendly inventor",
      setting: "a future underwater city",
      problem: "a robot with an unexpected idea",
    },
  };
export function StoryThemes({
  theme,
  onTheme,
}: {
  theme: string;
  onTheme: (theme: string) => void;
}) {
  return (
    <section className="writing-guide">
      <label>
        Story theme
        <select aria-label="Story theme" value={theme} onChange={(e) => onTheme(e.target.value)}>
          {Object.keys(themePresets).map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <p>
        <strong>Character clue:</strong> What does your character want? What are they worried about?
        Give them one helpful strength.
      </p>
      <ReadButton
        text="Choose a story theme. Think about what your character wants, what gets in the way, and what changes at the end."
        label="Hear story-building tips"
      />
    </section>
  );
}
export function WritingGuides({
  stage,
  kind,
  plan,
  onPlan,
  text,
  onText,
  onHelp,
}: {
  stage: Stage;
  kind: "story" | "writing";
  plan: string;
  onPlan: (s: string) => void;
  text: string;
  onText: (s: string) => void;
  onHelp: () => void;
}) {
  const [where, setWhere] = useState("");
  const [detail, setDetail] = useState("");
  const [feeling, setFeeling] = useState("");
  const [choice, setChoice] = useState("");
  const [feedback, setFeedback] = useState("");
  const expanded = `The ${kind === "story" ? "dragon flew" : "child walked"}${where ? " " + where : ""}${detail ? ", " + detail : ""}${feeling ? ", feeling " + feeling : ""}.`;
  const headers = ["Introduction", "Body", "Conclusion"];
  function piece(key: string) {
    return (
      plan
        .split("\n")
        .find((line) => line.startsWith(key + ": "))
        ?.slice(key.length + 2) ?? ""
    );
  }
  function change(key: string, value: string) {
    if (
      plan.trim() &&
      !headers.some((h) => plan.startsWith(h + ": ")) &&
      !window.confirm(
        "Replace your existing unstructured plan with this essay scaffold? Cancel to keep it.",
      )
    )
      return;
    onPlan(headers.map((h) => `${h}: ${h === key ? value : piece(h)}`).join("\n"));
  }
  return (
    <section className="writing-guide">
      <div className="section-title">
        <h3>
          <BookOpen size={20} />
          Build your writing skills
        </h3>
      </div>
      {kind === "writing" && stage > 1 && (
        <details className="guided-details">
          <summary>Plan an essay: beginning, body and conclusion</summary>
          <p>
            An introduction names your main idea. The body gives reasons or facts, with a paragraph
            for each new idea. The conclusion brings the ideas together.
          </p>
          <p>
            <strong>Example:</strong> “Our school needs a garden.” → “Plants help wildlife. Growing
            food teaches us where it comes from.” → “A garden would help us learn and care for
            nature.”
          </p>
          <div className="essay-plan">
            {headers.map((h) => (
              <label key={h}>
                {h}
                <textarea
                  aria-label={`Essay ${h.toLowerCase()}`}
                  maxLength={2500}
                  rows={2}
                  value={piece(h)}
                  onChange={(e) => change(h, e.target.value)}
                />
              </label>
            ))}
          </div>
          <p className="small">
            These boxes update your plan below. Replacing an existing unstructured plan asks for
            confirmation first.
          </p>
        </details>
      )}
      <details className="guided-details">
        <summary>Grow a small sentence into a description</summary>
        <p>
          Start with “The {kind === "story" ? "dragon flew" : "child walked"}.” Add a place, a
          sensory detail and a feeling. Choose details that fit your idea.
        </p>
        <div className="form-grid">
          <label>
            Where?
            <input
              aria-label="Sentence place"
              value={where}
              maxLength={150}
              onChange={(e) => setWhere(e.target.value)}
              placeholder="above the moonlit river"
            />
          </label>
          <label>
            A sight, sound or smell
            <input
              aria-label="Sentence sensory detail"
              value={detail}
              maxLength={150}
              onChange={(e) => setDetail(e.target.value)}
              placeholder="wings rustling in the breeze"
            />
          </label>
          <label>
            A feeling
            <input
              aria-label="Sentence feeling"
              value={feeling}
              maxLength={100}
              onChange={(e) => setFeeling(e.target.value)}
              placeholder="hopeful"
            />
          </label>
        </div>
        <output className="sentence-preview">{expanded}</output>
        <button
          className="secondary"
          disabled={!where && !detail && !feeling}
          onClick={() => onText((text ? text + "\n\n" : "") + expanded)}
        >
          <Pencil size={17} />
          Add my sentence to my writing
        </button>
        <p>
          Now add another sentence: what happens next? A paragraph can develop one idea with several
          connected sentences.
        </p>
      </details>
      <details className="guided-details">
        <summary>A tiny grammar and vocabulary challenge</summary>
        <p>Which sentence has a capital letter and ending punctuation?</p>
        <div className="grammar-options">
          {["the fox crept quietly", "The fox crept quietly.", "the fox Crept quietly"].map((s) => (
            <button
              key={s}
              className={`secondary ${choice === s ? "selected" : ""}`}
              onClick={() => {
                setChoice(s);
                setFeedback(
                  s === "The fox crept quietly."
                    ? "Yes! “The” starts with a capital letter, and the full stop ends the sentence. “Crept” tells us more than “went”."
                    : "Good noticing. Look for a capital at the start and a full stop at the end. Try again.",
                );
              }}
            >
              {s}
            </button>
          ))}
        </div>
        {feedback && <output className="feedback good">{feedback}</output>}
        <p>
          <strong>Word choices:</strong> went → wandered, hurried, crept. nice → kind, peaceful,
          delicious. Choose a word for the meaning you want, not just the longest word.
        </p>
      </details>
      <div className="controls">
        <ReadButton
          text="Start with your own idea. Add a clear beginning, useful details and an ending. Read it back. Ask whether each sentence helps your reader understand."
          label="Hear writing advice"
        />
        <button className="secondary" onClick={onHelp}>
          <Sparkles size={18} />
          Ask Fern about my writing
        </button>
      </div>
    </section>
  );
}
export function WritingHub({ open }: { open: (id: "story" | "writing") => void }) {
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">IMAGINE · PLAN · WRITE · IMPROVE</span>
          <h1>Your words can build a world.</h1>
          <p>Stories, descriptions, letters, instructions, opinions and essays—all made by you.</p>
        </div>
      </div>
      <div className="writing-hub">
        <button
          aria-label="Open Story Builder"
          className="world-card english"
          onClick={() => open("story")}
        >
          <div className="world-copy">
            <span className="world-tag">CHARACTERS · THEMES · PLOTS</span>
            <h2>Story Builder</h2>
            <p>Explore seven themes. Give your character a goal, a challenge and an ending.</p>
            <span className="world-link">
              Build my story <Sparkles size={20} />
            </span>
          </div>
        </button>
        <button
          aria-label="Open Writing & Essay Studio"
          className="world-card maths"
          onClick={() => open("writing")}
        >
          <div className="world-copy">
            <span className="world-tag">SENTENCES · PARAGRAPHS · IDEAS</span>
            <h2>Writing & Essay Studio</h2>
            <p>Plan clear paragraphs, build descriptions and explain your point of view.</p>
            <span className="world-link">
              Open my writing studio <Pencil size={20} />
            </span>
          </div>
        </button>
      </div>
      <section className="writing-guide">
        <h2>Write for a reason</h2>
        <div className="writing-purpose">
          {[
            ["Describe", "Help your reader picture a place or person. Use sensory details."],
            ["Inform", "Explain facts clearly. Put related facts in the same paragraph."],
            ["Persuade", "Give a point of view and reasons. Think about your reader."],
            ["Share an opinion", "Say what you think and why. Respect other views."],
          ].map(([title, desc]) => (
            <div key={title}>
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>
        <ReadButton text="You can describe, inform, persuade or share an opinion. Choose Story Builder for characters and adventures, or Writing Studio for sentences, plans and essays." />
      </section>
    </>
  );
}
