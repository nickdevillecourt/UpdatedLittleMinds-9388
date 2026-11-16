import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Lightbulb,
  Minus,
  Plus,
  RotateCcw,
  Volume2,
  ShoppingBasket,
  Save,
  Sparkles,
} from "lucide-react";
import {
  activities,
  money,
  rand,
  shuffle,
  storyDefaults,
  type ActivityId,
  type Draft,
  type Profile,
  type RecordEntry,
  type Unfinished,
} from "../lib/learning";
import { SoundDetective, TenFrame } from './discovery-games';
import { StoryThemes, themePresets, WritingGuides } from './writing-guides';
import { useReadAloud } from './speech';
import { Fox, ObjectArt as Illustration, PhonicsPicture } from "./art";
function ObjectArt({ kind }: { kind: string }) {
  return ["sun", "night", "map", "dog", "train", "rain"].includes(kind) ? (
    <PhonicsPicture kind={kind} />
  ) : (
    <Illustration kind={kind} />
  );
}

type Props = {
  id: ActivityId;
  profile: Profile;
  level: number;
  test?: boolean;
  onBack: () => void;
  onRecord: (r: Omit<RecordEntry, "id" | "child" | "time">) => void;
  onDraft: (d: Omit<Draft, "child" | "time">) => void;
  unfinished?: Unfinished;
  onUnfinished: (kind: "story" | "writing", draft: Omit<Unfinished, "child" | "time" | "kind"> | null) => void;
  onHelp: (question:string,context:string)=>void;
};
type Question = {
  a: number;
  b: number;
  target: number;
  step: number;
  word: string;
  parts: string[];
  object: string;
  division: boolean;
};
const words = [
  [
    ["cat", "c,a,t", "cat"],
    ["ship", "sh,i,p", "ship"],
    ["map", "m,a,p", "map"],
    ["sun", "s,u,n", "sun"],
    ["dog", "d,o,g", "dog"],
  ],
  [
    ["train", "t,r,ai,n", "train"],
    ["night", "n,igh,t", "night"],
    ["bright", "b,r,igh,t", "sun"],
    ["rain", "r,ai,n", "rain"],
  ],
  [
    ["because", "b,e,c,a,u,s,e", "book"],
    ["thought", "th,ough,t", "book"],
    ["beautiful", "b,e,a,u,t,i,f,u,l", "apple"],
    ["different", "d,i,f,f,e,r,e,n,t", "book"],
  ],
];
function makeQuestion(id: ActivityId, stage: number, level: number): Question {
  const a =
    stage === 1
      ? id === "tricks"
        ? rand(6, 9)
        : rand(2, 8)
      : stage === 2
        ? rand(12, 35 + level * 15)
        : rand(25, 85 + level * 30);
  const b = Math.min(
    a,
    stage === 1 ? (id === "tricks" ? rand(4, 8) : rand(1, 5)) : rand(11, 25 + level * 10),
  );
  const set = words[stage - 1]!;
  const w = set[rand(0, level === 0 ? Math.min(1, set.length - 1) : set.length - 1)]!;
  let target =
    stage === 1
      ? rand(3, 9 + level * 3)
      : stage === 2
        ? rand(12, 39 + level * 20)
        : rand(100, 320 + level * 100);
  if (id === "fractions") target = rand(1, Math.min(stage === 2 ? 4 : 8, 3 + level));
  if (id === "groups") target = rand(2, stage === 2 ? 3 + level : 5 + level);
  return {
    a,
    b,
    target,
    step: stage === 1 ? 1 + level : stage === 2 ? rand(2, 4 + level) : rand(4, 10 + level * 3),
    word: w[0]!,
    parts: w[1]!.split(","),
    object: w[2]!,
    division: Math.random() > 0.5,
  };
}
export function Activity({ id, profile, level, test = false, onBack, onRecord, onDraft, unfinished, onUnfinished, onHelp }: Props) {
  const info = activities.find((x) => x.id === id)!;
  const [q, setQ] = useState(() => makeQuestion(id, profile.stage, level));
  const [round, setRound] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [success, setSuccess] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [firstWins, setFirstWins] = useState(0);
  const [done, setDone] = useState(false);
  const [answer, setAnswer] = useState("");
  const [blocks, setBlocks] = useState({ h: 0, t: 0, u: 0 });
  const [selected, setSelected] = useState<number[]>([]);
  const [tiles, setTiles] = useState(() => shuffle(q.parts.map((text, i) => ({ text, i }))));
  const [groups, setGroups] = useState<number[]>(Array(q.target).fill(0));
  const [cart, setCart] = useState<number[]>([0, 0, 0, 0, 0]);
  const [method, setMethod] = useState(0);
  const [demo, setDemo] = useState(0);
  const [storyStep, setStoryStep] = useState(0);
  const [sequence, setSequence] = useState<number[]>([]);
  const [text, setText] = useState(unfinished?.text ?? "");
  const [plan, setPlan] = useState(unfinished?.plan ?? "");
  const [review, setReview] = useState("");
  const [saved, setSaved] = useState(false);
  const [writingTask, setWritingTask] = useState(Math.min(unfinished?.writingTask ?? 0, profile.stage === 1 ? 1 : 2));
  const [story, setStory] = useState(unfinished?.story ?? storyDefaults);
  const [theme,setTheme]=useState(unfinished?.theme ?? 'Adventure');
  const [resumed] = useState(!!unfinished);
  const audio = useReadAloud();
  useEffect(() => {
    if (id !== 'story' && id !== 'writing') return;
    const hasWork = !!(text || plan || writingTask || theme!=='Adventure' || JSON.stringify(story) !== JSON.stringify(storyDefaults));
    onUnfinished(id, !saved && hasWork ? {text, plan, writingTask, story, theme} : null);
  }, [id, text, plan, writingTask, story, theme, saved, onUnfinished]);
  function fresh() {
    if (!saved && (text || plan || writingTask || theme !== 'Adventure' || JSON.stringify(story) !== JSON.stringify(storyDefaults)) && !window.confirm('Start fresh and remove this unfinished draft? Saved notebook creations will stay.')) return;
    setText(''); setPlan(''); setWritingTask(0); setStory(storyDefaults); setTheme('Adventure'); setSaved(false); setReview('A fresh page. Your saved notebook creations are unchanged.');
  }
  const coins = profile.stage === 1 ? [10, 20, 50, 100, 200] : [100, 200, 500, 1000, 2000];
  const budget = profile.stage === 1 ? 200 : profile.stage === 2 ? 1000 : 2000;
  const products = [
    { name: "Apple", kind: "apple", price: profile.stage === 1 ? 20 : 65 },
    { name: "Milk", kind: "milk", price: profile.stage === 1 ? 50 : 145 },
    { name: "Bread", kind: "bread", price: profile.stage === 1 ? 50 : 120 },
    { name: "Carrot", kind: "carrot", price: profile.stage === 1 ? 10 : 35 },
    { name: "Storybook", kind: "book", price: profile.stage === 1 ? 100 : 425 },
  ];
  const total = cart.reduce((n, c, i) => n + c * products[i]!.price, 0);
  const value = blocks.h * 100 + blocks.t * 10 + blocks.u;
  const denominator = profile.stage === 2 ? 4 : 8;
  const reading =
    profile.stage === 1
      ? {
          title: "Fern and the hat",
          body: "Fern is a fox. Fern has a red hat. The wind blows. The hat lands in a tree! Pip the owl gets it. Fern says, “Thank you, Pip!”",
          events: [
            "The wind blows the hat away.",
            "Pip gets the hat from the tree.",
            "Fern thanks Pip.",
          ],
          question: "Who helps Fern get the hat?",
          choices: ["Pip the owl", "The wind", "A fish"],
          correct: 0,
          hint: "Look for who gets the hat from the tree.",
        }
      : profile.stage === 2
        ? {
            title: "The little bridge",
            body: "Fern wanted to bring apples to Pip. The stream was too wide to jump across. Fern found three strong branches and laid them over the water. She tested the bridge with one paw before crossing. Pip smiled and shared the apples with her.",
            events: [
              "Fern finds the stream is too wide.",
              "Fern builds and tests a bridge.",
              "Fern and Pip share the apples.",
            ],
            question: "Why did Fern test the bridge before crossing?",
            choices: ["To check it was safe", "To wash the apples", "To make Pip laugh"],
            correct: 0,
            hint: "Fern put just one paw on it first. What was she checking?",
          }
        : {
            title: "A light in the rain",
            body: "By dusk, rain had blurred every signpost in the woodland. Fern tucked the last dry match into her pocket. Beside the river she found Pip, shivering under a leaf. Without a word, she handed over her scarf and built a lantern from an empty jar. Its warm light guided them both home. The next morning, a new scarf waited on Fern’s doorstep.",
            events: [
              "Fern finds Pip shivering by the river.",
              "Fern shares her scarf and makes a lantern.",
              "A new scarf arrives on Fern’s doorstep.",
            ],
            question: "What does the new scarf most likely suggest?",
            choices: [
              "Someone is thanking Fern for her kindness",
              "Fern forgot where she left her scarf",
              "The river makes scarves",
            ],
            correct: 0,
            hint: "Think about Fern’s kindness and why someone might want to return it.",
          };
  const [readingOptions] = useState(() => shuffle([0, 1, 2]));
  function speak(t: string) {
    audio.speak(t);
  }
  function check(ok: boolean, hint: string) {
    if (success || done) return;
    onRecord({
      topic: info.topic,
      correct: ok,
      firstTry: attempt === 0,
      kind: test ? "test" : "practice",
      level,
      stars: ok ? (attempt === 0 ? 5 : 3) : attempt === 0 ? 1 : 0,
    });
    if (ok) {
      setSuccess(true);
      setFeedback(
        attempt === 0
          ? "Wonderful thinking! You worked it out."
          : "You kept trying and found a way. That’s learning!",
      );
      if (attempt === 0) setFirstWins((n) => n + 1);
    } else {
      setAttempt((n) => n + 1);
      setFeedback(`Let’s try another way. ${hint}`);
    }
  }
  function next() {
    if (test && round === 5) {
      setDone(true);
      return;
    }
    const nextQ = makeQuestion(id, profile.stage, level);
    setQ(nextQ);
    setRound((n) => n + 1);
    setAttempt(0);
    setSuccess(false);
    setFeedback("");
    setAnswer("");
    setReview("");
    setBlocks({ h: 0, t: 0, u: 0 });
    setSelected([]);
    setTiles(shuffle(nextQ.parts.map((text, i) => ({ text, i }))));
    setGroups(Array(nextQ.target).fill(0));
    setCart([0, 0, 0, 0, 0]);
    setDemo(0);
    setSequence([]);
    setStoryStep(0);
  }
  function saveCreative(kind: string, title: string, content: string) {
    if (!content.trim()) {
      setReview("Add your own ideas before saving. A few words are a great beginning.");
      return;
    }
    onDraft({ kind, title, text: content });
    if (!saved)
      onRecord({
        topic: info.topic,
        correct: true,
        firstTry: true,
        kind: "creative",
        level,
        stars: 5,
      });
    setSaved(true);
    setReview("Saved in your adventure notebook on this device. Your ideas matter!");
  }
  function writingFeedback() {
    const t = text.trim();
    if (!t) {
      setReview("Start with one idea. Who or what is your writing about?");
      return;
    }
    const count = t.split(/\s+/).length;
    const feedback = [`${count} words — you’ve made a start with your own ideas.`];
    if (!/^[A-Z]/.test(t)) feedback.push("Try a capital letter at the start.");
    if (!/[.!?]$/.test(t))
      feedback.push("Does the last sentence need a full stop, question mark or exclamation mark?");
    if (profile.stage > 1 && !/\n\s*\n/.test(t) && count > 45)
      feedback.push("Could a new idea start a new paragraph?");
    if (!/\b(because|but|so|when|although)\b/i.test(t) && profile.stage > 1)
      feedback.push("Try linking two ideas with “because”, “but” or “when”.");
    feedback.push(
      "Read it aloud: is the order clear? Can you add a vivid detail? This is a checklist, not a spelling or creativity grade.",
    );
    setReview(feedback.join(" "));
  }
  const action = (ok: boolean, hint: string, label = "Check my thinking") => (
    <button className="primary" disabled={success} onClick={() => check(ok, hint)}>
      <Check size={19} />
      {label}
    </button>
  );
  const answerInput = (
    <label className="answer-label">
      My answer{" "}
      <input
        aria-label="My answer"
        value={answer}
        type="number"
        inputMode="numeric"
        onChange={(e) => setAnswer(e.target.value)}
        disabled={success}
      />
    </label>
  );
  const numeric = (n: number) => answer.trim() !== "" && Number(answer) === n;
  const blockButton = (key: "h" | "t" | "u", n: number, label: string) => (
    <button
      className="block-control"
      disabled={success || value + n > 999}
      onClick={() => setBlocks((v) => ({ ...v, [key]: v[key] + 1 }))}
    >
      <Plus size={18} />
      {label}
    </button>
  );
  const lineStart = Math.max(0, q.a - q.b - 1),
    lineEnd = q.a + q.b + 1,
    lineCurrent = q.a + blocks.u,
    lineGoal = q.division ? q.a - q.b : q.a + q.b;
  return (
    <section className="activity-page">
      <button className="back" onClick={onBack}>
        <ArrowLeft size={18} />
        Back to adventures
      </button>
      <div className="controls activity-audio"><button className="secondary" onClick={()=>audio.speak(document.querySelector('main .learning-panel')?.textContent || info.desc)}><Volume2 size={18}/>Hear this activity</button><button className="secondary" onClick={()=>onHelp('Help me understand this activity. Give me a small hint, not the answer.',`${info.title}. Stage ${profile.stage}. ${(document.querySelector('main .learning-panel') as HTMLElement)?.innerText.slice(0,4500) || info.desc}`)}>Ask Fern for help</button></div>
      <div className="activity-heading">
        <div>
          <span className={`tag ${info.subject === "Maths" ? "orange" : "purple"}`}>
            {info.subject} world · {test ? "Topic check" : "Explore & learn"}
          </span>
          <h1>{info.title}</h1>
          <p>
            {profile.name}’s adventure · Stage {profile.stage} · Challenge level {level + 1}
          </p>
        </div>
        <span className="round-label">
          {test ? `${Math.min(round, 5)} of 5` : `Discovery ${round}`}
        </span>
      </div>
      {done ? (
        <div className="learning-panel finish">
          <Sparkles size={52} />
          <h2>Look at all that thinking!</h2>
          <p>
            You solved {firstWins} of 5 challenges on your first try. Every attempt is part of
            learning.
          </p>
          <p>
            {firstWins >= 4
              ? "Try another topic, or revisit this one later to see what you remember."
              : "A little more hands-on practice will help these ideas settle in."}
          </p>
          <button className="primary" onClick={onBack}>
            Back to my adventures <ArrowRight size={18} />
          </button>
        </div>
      ) : (
        <div className="learning-panel">
          {(id === 'story' || id === 'writing') && <div className="draft-status">
            <p>{saved ? 'Finished creation saved in your notebook.' : resumed ? 'Unfinished work resumed. Changes autosave in this browser.' : 'Your unfinished work autosaves in this browser as you write.'}</p>
            <button className="secondary" onClick={fresh}>Start fresh</button>
          </div>}
          {id === 'bonds' && <TenFrame key={round} stage={profile.stage} level={level} success={success} check={check}/>}
          {id === 'sounds' && <SoundDetective key={round} stage={profile.stage} level={level} success={success} check={check}/>}
          {id === "numberline" && (
            <>
              <h2>
                Start at {q.a}. {q.division ? "Jump back" : "Jump forward"} {q.b}.
              </h2>
              <p>
                {q.division
                  ? "Subtraction takes us back along the number line."
                  : "Addition takes us forward along the number line."}{" "}
                Use the step buttons, then tell us where you land.
              </p>
              <div className="equation">
                {q.a} {q.division ? "−" : "+"} {q.b} = ?
              </div>
              <div className="interactive-line">
                <div>
                  {Array.from({ length: lineEnd - lineStart + 1 }, (_, i) => i + lineStart).map(
                    (n) => (
                      <span className={n === lineCurrent ? "current" : ""} key={n}>
                        {n === lineCurrent && <small>You are here</small>}
                        {n}
                      </span>
                    ),
                  )}
                </div>
              </div>
              <div className="controls">
                <button
                  className="secondary"
                  disabled={success || lineCurrent <= lineStart}
                  onClick={() => setBlocks((v) => ({ ...v, u: v.u - 1 }))}
                >
                  <ArrowLeft size={18} />
                  Step back
                </button>
                <button
                  className="secondary"
                  disabled={success || lineCurrent >= lineEnd}
                  onClick={() => setBlocks((v) => ({ ...v, u: v.u + 1 }))}
                >
                  Step forward
                  <ArrowRight size={18} />
                </button>
                <span className="muted">
                  Current number: {lineCurrent} · {Math.abs(blocks.u)} steps{" "}
                  {blocks.u < 0 ? "back" : "forward"}
                </span>
              </div>
              {answerInput}
              {action(
                lineCurrent === lineGoal && numeric(lineGoal),
                `Begin at ${q.a}. ${q.division ? "Go back" : "Go forward"} exactly ${q.b} steps. You have moved ${Math.abs(blocks.u)} ${blocks.u < 0 ? "back" : "forward"}.`,
              )}
              <div className="reason-prompt">
                <Lightbulb size={20} />
                What changes when you move forward? What changes when you move back?
              </div>
            </>
          )}
          {id === "numbers" && (
            <>
              <h2>Can you build {q.target}?</h2>
              <p>
                {profile.stage === 1
                  ? "Tap the units to count your collection."
                  : "Each unit is 1, each ten is 10, and each hundred is 100. Tap a block to remove it."}
              </p>
              <div className="builder">
                <div className="block-zone">
                  <div className="blocks hundreds">
                    {Array.from({ length: blocks.h }, (_, i) => (
                      <button
                        aria-label="Remove a hundred"
                        key={i}
                        disabled={success}
                        onClick={() => setBlocks((v) => ({ ...v, h: v.h - 1 }))}
                      >
                        100
                      </button>
                    ))}
                  </div>
                  <div className="blocks tens">
                    {Array.from({ length: blocks.t }, (_, i) => (
                      <button
                        aria-label="Remove a ten"
                        key={i}
                        disabled={success}
                        onClick={() => setBlocks((v) => ({ ...v, t: v.t - 1 }))}
                      >
                        {Array.from({ length: 10 }, (_, j) => (
                          <i key={j} />
                        ))}
                      </button>
                    ))}
                  </div>
                  <div className="blocks units">
                    {Array.from({ length: blocks.u }, (_, i) => (
                      <button
                        aria-label="Remove a unit"
                        key={i}
                        disabled={success}
                        onClick={() => setBlocks((v) => ({ ...v, u: v.u - 1 }))}
                      />
                    ))}
                  </div>
                  {value === 0 && <span className="empty-hint">Your number starts here</span>}
                </div>
                <div className="value-display">
                  <strong>{value}</strong>
                  <span>
                    {blocks.h} hundreds + {blocks.t} tens + {blocks.u} units
                  </span>
                </div>
              </div>
              <div className="controls">
                {profile.stage === 3 && blockButton("h", 100, "Hundred")}
                {profile.stage > 1 && blockButton("t", 10, "Ten")}
                {blockButton("u", 1, "Unit")}
                <button
                  className="secondary"
                  disabled={success}
                  onClick={() => setBlocks({ h: 0, t: 0, u: 0 })}
                >
                  <RotateCcw size={18} />
                  Clear
                </button>
              </div>
              {action(
                value === q.target,
                `You built ${value}. ${value < q.target ? `Add ${q.target - value} more.` : `Remove ${value - q.target}.`} Count tens as 10 and units as 1.`,
              )}
            </>
          )}
          {id === "patterns" && (
            <>
              <h2>There’s a missing stepping stone…</h2>
              <p>Look at how the numbers change. What belongs in the gap?</p>
              <div className="number-path">
                {[0, 1, 2, 3, 4].map((i) => (
                  <div className={i === 3 ? "missing" : ""} key={i}>
                    {i === 3 ? "?" : q.a + i * q.step}
                  </div>
                ))}
              </div>
              {answerInput}
              {action(
                numeric(q.a + 3 * q.step),
                `Each stone goes up by ${q.step}. Start at ${q.a + 2 * q.step} and count ${q.step} more.`,
              )}
              <div className="reason-prompt">
                <Lightbulb size={20} />
                Say it your way: “I noticed the numbers…”
              </div>
            </>
          )}
          {id === "tricks" && (
            <>
              <h2>
                More than one way to solve {q.a} + {q.b}
              </h2>
              <p>Try both thinking tools, then work out the answer yourself.</p>
              <div className="tabs">
                <button
                  className={method === 0 ? "selected" : ""}
                  onClick={() => {
                    setMethod(0);
                    setDemo(0);
                  }}
                >
                  Break it down
                </button>
                <button
                  className={method === 1 ? "selected" : ""}
                  onClick={() => {
                    setMethod(1);
                    setDemo(0);
                  }}
                >
                  Make a friendly ten
                </button>
              </div>
              <div className="demo">
                <div className="equation">
                  {q.a} + {q.b}
                </div>
                {method === 0 ? (
                  <>
                    <p>
                      Split {q.b} into {Math.floor(q.b / 10) * 10} and {q.b % 10}. Add tens first,
                      then units.
                    </p>
                    <div className="jump-line">
                      <span>{q.a}</span>
                      <i>+ {Math.floor(q.b / 10) * 10}</i>
                      <span>{demo >= 1 ? q.a + Math.floor(q.b / 10) * 10 : "?"}</span>
                      <i>+ {q.b % 10}</i>
                      <span>{demo >= 2 ? q.a + q.b : "?"}</span>
                    </div>
                  </>
                ) : (
                  <>
                    <p>
                      Move {10 - (q.a % 10)} from {q.b} to {q.a}, making {q.a + 10 - (q.a % 10)}.
                      There are {q.b - (10 - (q.a % 10))} left to add.
                    </p>
                    <div className="jump-line">
                      <span>{q.a}</span>
                      <i>+ {10 - (q.a % 10)}</i>
                      <span>{demo >= 1 ? q.a + 10 - (q.a % 10) : "?"}</span>
                      <i>+ {q.b - (10 - (q.a % 10))}</i>
                      <span>{demo >= 2 ? q.a + q.b : "?"}</span>
                    </div>
                  </>
                )}
                {demo < 2 && (
                  <button className="secondary" onClick={() => setDemo((n) => n + 1)}>
                    Show the next jump <ArrowRight size={18} />
                  </button>
                )}
              </div>
              {answerInput}
              {action(
                numeric(q.a + q.b),
                "Use the jumps above. The same total can be reached by splitting numbers in different ways.",
              )}
              <p className="small">
                Next discovery uses new numbers so you can try without the demonstration.
              </p>
            </>
          )}
          {id === "groups" && (
            <>
              <h2>
                {q.division
                  ? `Share ${q.target * (profile.stage === 2 ? 3 : 5)} seeds equally between ${q.target} friends.`
                  : `Build ${q.target} groups of ${profile.stage === 2 ? 3 : 5} seeds.`}
              </h2>
              <p>Tap each basket to put one seed inside. Tap “Take one back” to rethink a group.</p>
              <div className="seed-bank">
                Seeds left:{" "}
                <strong>
                  {q.target * (profile.stage === 2 ? 3 : 5) - groups.reduce((a, b) => a + b, 0)}
                </strong>
              </div>
              <div className="group-baskets">
                {groups.map((g, i) => (
                  <div key={i}>
                    <button
                      className="basket-target"
                      aria-label={`Add seed to basket ${i + 1}`}
                      disabled={
                        success ||
                        groups.reduce((a, b) => a + b, 0) >=
                          q.target * (profile.stage === 2 ? 3 : 5)
                      }
                      onClick={() => setGroups((v) => v.map((n, j) => (j === i ? n + 1 : n)))}
                    >
                      <span>Friend {i + 1}</span>
                      <div>
                        {Array.from({ length: g }, (_, k) => (
                          <i key={k} />
                        ))}
                      </div>
                    </button>
                    <button
                      className="text-button"
                      disabled={success || g === 0}
                      onClick={() => setGroups((v) => v.map((n, j) => (j === i ? n - 1 : n)))}
                    >
                      Take one back
                    </button>
                  </div>
                ))}
              </div>
              <div className="equation small-equation">
                {q.division
                  ? `${q.target * (profile.stage === 2 ? 3 : 5)} ÷ ${q.target} = ?`
                  : `${q.target} × ${profile.stage === 2 ? 3 : 5} = ?`}
              </div>
              {answerInput}
              {action(
                groups.every((x) => x === (profile.stage === 2 ? 3 : 5)) &&
                  numeric(
                    q.division
                      ? profile.stage === 2
                        ? 3
                        : 5
                      : q.target * (profile.stage === 2 ? 3 : 5),
                  ),
                `Each friend needs ${profile.stage === 2 ? 3 : 5} seeds. ${q.division ? "The answer is the number in ONE basket." : "The answer is the total in ALL baskets."}`,
              )}
            </>
          )}
          {id === "fractions" && (
            <>
              <h2>
                Serve {q.target}/{denominator} of the pizza.
              </h2>
              <p>
                The whole pizza has {denominator} equal slices. Tap slices to put them on the plate.
              </p>
              <div className="fraction-layout">
                <div className="pizza">
                  <svg viewBox="0 0 240 240" aria-label="Selectable pizza slices">
                    {Array.from({ length: denominator }, (_, i) => {
                      const a = (i * 2 * Math.PI) / denominator - Math.PI / 2,
                        b = ((i + 1) * 2 * Math.PI) / denominator - Math.PI / 2;
                      // oxlint-disable jsx-a11y/prefer-tag-over-role -- SVG slices need ARIA button roles; HTML buttons cannot replace SVG paths.
                      return (
                        <path
                          key={i}
                          d={`M120 120L${120 + 104 * Math.cos(a)} ${120 + 104 * Math.sin(a)}A104 104 0 0 1 ${120 + 104 * Math.cos(b)} ${120 + 104 * Math.sin(b)}Z`}
                          fill={selected.includes(i) ? "#83ad85" : "#efc474"}
                          stroke="#faf9f4"
                          strokeWidth="4"
                          role="button"
                          tabIndex={success ? -1 : 0}
                          aria-label={`Slice ${i + 1}`}
                          aria-pressed={selected.includes(i)}
                          onClick={() =>
                            !success &&
                            setSelected((v) =>
                              v.includes(i) ? v.filter((x) => x !== i) : [...v, i],
                            )
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              if (!success)
                                setSelected((v) =>
                                  v.includes(i) ? v.filter((x) => x !== i) : [...v, i],
                                );
                            }
                          }}
                        />
                      );
                      // oxlint-enable jsx-a11y/prefer-tag-over-role
                    })}
                  </svg>
                </div>
                <div className="fraction-result">
                  <strong>
                    {selected.length}
                    <hr />
                    {denominator}
                  </strong>
                  <p>
                    {selected.length} parts selected
                    <br />
                    out of {denominator} equal parts
                  </p>
                </div>
              </div>
              {action(
                selected.length === q.target,
                `The bottom number tells us there are ${denominator} equal parts. The top number tells us to select ${q.target}.`,
              )}
              <p className="small">
                {denominator === 4
                  ? "2/4 is the same amount as 1/2."
                  : "4/8 is the same amount as 1/2. Equal slices let us compare amounts."}
              </p>
            </>
          )}
          {id === "market" && (
            <>
              <h2>Your budget is {money(budget)}. What will you buy?</h2>
              <p>
                Choose {profile.stage === 1 ? "at least one item" : "at least two different items"},
                stay within your budget, then calculate your change from {money(budget)}.
              </p>
              <div className="wallet">
                Your money:{" "}
                {coins
                  .filter((x) => x <= budget)
                  .map((c) => (
                    <span key={c} className={c <= 200 ? "coin" : "note"}>
                      {c < 100 ? `${c}p` : money(c).replace(".00", "")}
                    </span>
                  ))}
                <small>Value examples · your spending budget is {money(budget)}</small>
              </div>
              <div className="shop-layout">
                <div className="products">
                  {products.map((p, i) => (
                    <div className="product" key={p.name}>
                      <ObjectArt kind={p.kind} />
                      <strong>{p.name}</strong>
                      <span>{money(p.price)}</span>
                      <div>
                        <button
                          aria-label={`Remove ${p.name}`}
                          disabled={success || cart[i] === 0}
                          onClick={() => setCart((v) => v.map((n, j) => (j === i ? n - 1 : n)))}
                        >
                          <Minus size={17} />
                        </button>
                        <b>{cart[i]}</b>
                        <button
                          aria-label={`Add ${p.name}`}
                          disabled={success || cart[i]! >= 9}
                          onClick={() => setCart((v) => v.map((n, j) => (j === i ? n + 1 : n)))}
                        >
                          <Plus size={17} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <aside className="receipt">
                  <ShoppingBasket size={26} />
                  <h3>My basket</h3>
                  {products.map(
                    (p, i) =>
                      cart[i]! > 0 && (
                        <p key={p.name}>
                          <span>
                            {cart[i]} × {p.name}
                          </span>
                          <b>{money(cart[i]! * p.price)}</b>
                        </p>
                      ),
                  )}
                  <hr />
                  <p>
                    <strong>Total</strong>
                    <strong>{money(total)}</strong>
                  </p>
                  <p className={total > budget ? "over-budget" : ""}>
                    {total > budget
                      ? `Over budget by ${money(total - budget)}. Try swapping or removing something.`
                      : "Within your budget. Good planning!"}
                  </p>
                  <label>
                    My change (£)
                    <input
                      aria-label="My change in pounds"
                      inputMode="decimal"
                      type="number"
                      min="0"
                      step="0.01"
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                      disabled={success}
                    />
                  </label>
                  <button
                    className="primary"
                    disabled={success}
                    onClick={() =>
                      check(
                        total > 0 &&
                          total <= budget &&
                          cart.filter((x) => x > 0).length >= (profile.stage === 1 ? 1 : 2) &&
                          answer.trim() !== "" &&
                          Math.round(Number(answer) * 100) === budget - total,
                        total > budget
                          ? "Your basket costs more than your budget. Remove an item and try again."
                          : cart.filter((x) => x > 0).length < (profile.stage === 1 ? 1 : 2)
                            ? "Choose enough different items first."
                            : `Change is budget minus total: ${money(budget)} − ${money(total)}. Count up from your total to your budget.`,
                      )
                    }
                  >
                    Pay & check
                  </button>
                </aside>
              </div>
            </>
          )}
          {id === "phonics" && (
            <>
              <h2>
                {profile.stage === 1
                  ? "Build the word, one sound at a time."
                  : "Put the sounds or letters in order."}
              </h2>
              <p>
                {profile.stage === 1
                  ? "Look at the word, say it, then build it. Digraphs such as “sh” are two letters making one sound."
                  : profile.stage === 2
                    ? "Listen to the word or use the written clue. Some sounds use more than one letter."
                    : "Tricky spellings do not always match the sounds. Look, cover, build and check."}
              </p>
              <div className="word-prompt">
                <ObjectArt kind={q.object} />
                <div>
                  <h3>
                    {profile.stage === 1
                      ? q.word
                      : `Clue: ${q.word[0]}${" _".repeat(q.word.length - 2)} ${q.word.at(-1)}`}
                  </h3>
                  <button className="secondary" onClick={() => speak(q.word)}>
                    <Volume2 size={19} />
                    Hear the word
                  </button>
                  {profile.stage > 1 && (
                    <button className="text-button" onClick={() => setReview(q.word)}>
                      Show a visual word clue
                    </button>
                  )}
                  {review && <b>{review}</b>}
                </div>
              </div>
              <div
                className="word-slots"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const i = Number(e.dataTransfer.getData("text/plain"));
                  if (q.parts[i] && !selected.includes(i) && !success)
                    setSelected((v) => [...v, i]);
                }}
              >
                {q.parts.map((_, i) => (
                  <button
                    key={i}
                    aria-label={`Word position ${i + 1}${selected[i] !== undefined ? ", remove " + q.parts[selected[i]!] : ""}`}
                    disabled={success}
                    onClick={() => setSelected((v) => v.filter((_, j) => j !== i))}
                  >
                    {selected[i] !== undefined ? q.parts[selected[i]!] : "_"}
                  </button>
                ))}
              </div>
              <div className="letter-bank">
                {tiles.map((t) => (
                  <button
                    key={t.i}
                    draggable={!success && !selected.includes(t.i)}
                    onDragStart={(e) => e.dataTransfer.setData("text/plain", String(t.i))}
                    disabled={success || selected.includes(t.i)}
                    onClick={() => setSelected((v) => [...v, t.i])}
                  >
                    {t.text}
                  </button>
                ))}
              </div>
              {action(
                selected.length === q.parts.length &&
                  selected.map((i) => q.parts[i]).join("") === q.word,
                `Say ${q.word} slowly. Try these chunks: ${q.parts.join(" · ")}. Tap a placed tile to take it back.`,
                "Check my word",
              )}
              <p className="small">
                Tap tiles in order, or drag them into the word box. Voice playback reads whole
                words; all clues also work visually.
              </p>
            </>
          )}
          {id === "reading" && (
            <>
              <h2>{reading.title}</h2>
              <div className="storybook">
                <Fox />
                <p>{reading.body}</p>
                <button
                  aria-label="Read story aloud"
                  className="icon-button"
                  onClick={() => speak(reading.body)}
                >
                  <Volume2 />
                </button>
              </div>
              {storyStep === 0 ? (
                <>
                  <h3>What happened first, next and last?</h3>
                  <p>Tap the story cards in order. Tap a selected card to move it back.</p>
                  <div className="sequence-slots">
                    {[0, 1, 2].map((n) => (
                      <button
                        key={n}
                        disabled={success}
                        onClick={() => setSequence((v) => v.filter((_, i) => i !== n))}
                      >
                        <b>{["Beginning", "Middle", "End"][n]}</b>
                        <span>
                          {sequence[n] !== undefined
                            ? reading.events[sequence[n]!]
                            : "Choose a story card"}
                        </span>
                      </button>
                    ))}
                  </div>
                  <div className="sequence-bank">
                    {[2, 0, 1].map((i) => (
                      <button
                        key={i}
                        disabled={sequence.includes(i)}
                        onClick={() => setSequence((v) => [...v, i])}
                      >
                        {reading.events[i]}
                      </button>
                    ))}
                  </div>
                  <button
                    className="primary"
                    onClick={() => {
                      if (sequence.join(",") === "0,1,2") {
                        setStoryStep(1);
                        setFeedback("The story is in order! Now think about why.");
                      } else
                        check(
                          false,
                          "Go back to the story. Which event happened before the others?",
                        );
                    }}
                  >
                    Check the story order
                  </button>
                </>
              ) : (
                <>
                  <h3>{reading.question}</h3>
                  <div className="reading-choices">
                    {readingOptions.map((i) => (
                      <button
                        className={answer === String(i) ? "selected" : ""}
                        key={i}
                        disabled={success}
                        onClick={() => setAnswer(String(i))}
                      >
                        {reading.choices[i]}
                      </button>
                    ))}
                  </div>
                  {action(answer !== "" && Number(answer) === reading.correct, reading.hint)}
                  <div className="reason-prompt">
                    <Lightbulb size={20} />
                    Which words in the story helped you decide? Tell a grown-up.
                  </div>
                </>
              )}
            </>
          )}
          {id === "story" && (
            <>
              <h2>A whole new adventure, imagined by you.</h2>
              <p>
                Pick your ingredients. Then give your story your own beginning, middle and ending.
              </p>
              <StoryThemes theme={theme} onTheme={t=>{setTheme(t);setStory(v=>({...v,...themePresets[t]}));setSaved(false);}}/>
              <div className="story-options">
                {(Object.keys(story) as (keyof typeof story)[]).map((key, i) => (
                  <label key={key}>
                    {
                      [
                        "Main character",
                        "Setting",
                        "The challenge",
                        "A helper",
                        "An object or clue",
                        "How it could end",
                      ][i]
                    }
                    <select
                      aria-label={["Main character","Setting","The challenge","A helper","An object or clue","How it could end"][i]}
                      value={story[key]}
                      onChange={(e) => {
                        setStory((v) => ({ ...v, [key]: e.target.value }));
                        setSaved(false);
                      }}
                    >
                      {[...new Set([story[key], ...(key === "character"
                        ? ["a curious fox", "a brave astronaut", "a tiny dragon"]
                        : key === "setting"
                          ? ["an enchanted woodland", "a city in the clouds", "a deep-sea castle"]
                          : key === "problem"
                            ? ["a missing treasure map", "a broken bridge", "a mysterious sound"]
                            : key === "helper"
                              ? ["a kind owl", "a clever robot", "an unexpected friend"]
                              : key === "clue"
                                ? ["a tiny golden key", "a glowing pebble", "a letter in a bottle"]
                                : [
                                    "everyone finds a new friend",
                                    "the mystery is solved",
                                    "a new adventure begins",
                                  ]
                      )])].map((v) => (
                        <option key={v}>{v}</option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
              <div className="story-starter">
                <Sparkles size={20} />
                <p>
                  One day, {story.character} arrived in {story.setting}. There was just one problem:{" "}
                  {story.problem}…
                </p>
              </div>
              <div className="writing-steps">
                <span>1. Beginning: meet your character</span>
                <span>2. Middle: explore the problem</span>
                <span>3. End: what changes?</span>
              </div>
              <label className="text-label">
                My story
                <textarea
                  aria-label="My story"
                  maxLength={90000}
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value);
                    setSaved(false);
                  }}
                  placeholder={
                    profile.stage === 1
                      ? "Tell a grown-up your story, or write a few words here…"
                      : "How did your character feel? What did they try? What happened next?"
                  }
                  rows={7}
                />
              </label>
              <div className="controls">
                <button
                  className="primary"
                  onClick={() =>
                    saveCreative(
                      "story",
                      `${story.character} in ${story.setting}`,
                      `Story plan: ${Object.values(story).join("; ")}\n\n${text}`,
                    )
                  }
                  disabled={!text.trim() || saved}
                >
                  <Save size={19} />
                  {saved ? "Story saved" : "Save my story"}
                </button>
                <button className="secondary" onClick={() => speak(text)} disabled={!text.trim()}>
                  <Volume2 size={19} />
                  Read my story
                </button>
              </div>
              <p className="small">
                There is no single right ending. Younger storytellers can dictate to a grown-up.
              </p>
              <WritingGuides stage={profile.stage} kind="story" plan={plan} onPlan={v=>{setPlan(v);setSaved(false);}} text={text} onText={v=>{setText(v.slice(0,90000));setSaved(false);}} onHelp={()=>onHelp('Help me develop this story. Give hints and explain improvements, without rewriting it.',`Theme: ${theme}. Story plan: ${Object.values(story).join('; ')}. Writing excerpt: ${text.slice(0,3500)}`)}/>
            </>
          )}
          {id === "writing" && (
            <>
              <h2>Your ideas belong on the page.</h2>
              <p>
                Plan a little, write freely, then review and improve. There can be many good
                answers.
              </p>
              <div className="tabs">
                {(profile.stage === 1
                  ? ["Describe", "A sentence"]
                  : profile.stage === 2
                    ? ["Description", "A letter", "Instructions"]
                    : ["Persuade", "A short essay", "Build suspense"]
                ).map((t, i) => (
                  <button
                    className={writingTask === i ? "selected" : ""}
                    key={t}
                    onClick={() => {
                      setWritingTask(i);
                      setSaved(false);
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="writing-prompt">
                <ObjectArt kind={writingTask === 0 ? "cat" : "book"} />
                <div>
                  <h3>
                    {profile.stage === 1
                      ? writingTask === 0
                        ? "Describe this friendly cat."
                        : "Finish: “The cat likes to…”"
                      : profile.stage === 2
                        ? [
                            "Describe a place you love.",
                            "Write a thank-you letter to a friend.",
                            "Explain how to make your favourite sandwich.",
                          ][writingTask]
                        : [
                            "Persuade someone to protect a woodland.",
                            "Should every school have a garden? Plan a short essay.",
                            "Continue: “The door opened, but nobody was there…”",
                          ][writingTask]}
                  </h3>
                  <p>
                    {profile.stage === 1
                      ? "Word bank: soft · playful · sleepy · whiskers · likes"
                      : profile.stage === 2
                        ? "Think about your reader. Use clear sentences and details."
                        : "Plan your main idea, supporting details and a conclusion. Try linking ideas and varying sentence openings."}
                  </p>
                </div>
              </div>
              <div className="writing-steps">
                <span>1. Think & plan</span>
                <span>2. Write your ideas</span>
                <span>3. Review & improve</span>
              </div>
              <label className="text-label">
                My plan
                <textarea
                  aria-label="My plan"
                  rows={3}
                  maxLength={10000}
                  placeholder="My main idea and two useful details…"
                  value={plan}
                  onChange={(e) => {setPlan(e.target.value);setSaved(false);}}
                />
              </label>
              <label className="text-label">
                My writing
                <textarea
                  aria-label="My writing"
                  maxLength={90000}
                  value={text}
                  rows={8}
                  onChange={(e) => {
                    setText(e.target.value);
                    setSaved(false);
                  }}
                  placeholder="Start with your first idea…"
                />
              </label>
              <div className="controls">
                <button className="secondary" onClick={writingFeedback}>
                  <Lightbulb size={19} />
                  Help me review
                </button>
                <button
                  className="primary"
                  disabled={!text.trim() || saved}
                  onClick={() => saveCreative("writing", "Writing studio", plan.trim()?`My plan: ${plan}\n\n${text}`:text)}
                >
                  <Save size={19} />
                  {saved ? "Writing saved" : "Save my writing"}
                </button>
              </div>
              <WritingGuides stage={profile.stage} kind="writing" plan={plan} onPlan={v=>{setPlan(v.slice(0,10000));setSaved(false);}} text={text} onText={v=>{setText(v.slice(0,90000));setSaved(false);}} onHelp={()=>onHelp('Help me improve my writing. Explain spelling or grammar suggestions, but keep my ideas and do not rewrite it.',`Plan: ${plan.slice(0,800)}. Writing excerpt: ${text.slice(0,3500)}`)}/>
            </>
          )}
          {review && (id === "writing" || id === "story") && (
            <output className="feedback good">
              {review}
            </output>
          )}
          {feedback && (
            <output className={`feedback ${success ? "good" : "hint"}`}>
              {success ? <Sparkles size={24} /> : <Lightbulb size={24} />}
              <div>
                <strong>{success ? "You did it!" : "Keep exploring"}</strong>
                <p>{feedback}</p>
              </div>
            </output>
          )}
          {success && (
            <button className="primary next-button" onClick={next}>
              {test && round === 5 ? "See my topic check" : "Next discovery"}
              <ArrowRight size={19} />
            </button>
          )}
        </div>
      )}
      <div className="learning-footer">
        <Lightbulb size={17} />
        {test
          ? "This short check records understanding today, not permanent mastery."
          : "Mistakes are discoveries. Take your time, and try another way."}
      </div>
    </section>
  );
}
