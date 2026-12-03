import { useEffect, useRef, useState } from "react";
import { ArrowRight, BookOpen, Sparkles, X } from "lucide-react";
import { useFern } from "../queries/fern";
import { Fox } from "./art";
import { ReadButton, useReadAloud } from "./speech";
import { type Profile } from "../lib/learning";
const pronunciation = [
  ["pyramid", "pyr · a · mid", "Three syllables. Say the word slowly, then smoothly."],
  ["archaeology", "ar · chae · ol · o · gy", "Five syllables. The “chae” part sounds like “kee”."],
  ["electricity", "e · lec · tri · ci · ty", "Five syllables. Listen for the strong “tri” part."],
  ["imagination", "i · mag · i · na · tion", "Five syllables. Listen for the strong “na” part."],
  ["persuade", "per · suade", "Two syllables. Put a little emphasis on the second part."],
  ["symmetry", "sym · me · try", "Three syllables. Try saying each part, then the whole word."],
  [
    "curious",
    "cur · i · ous",
    "Usually three syllables. Use the whole-word model to hear how they join.",
  ],
  ["telescope", "tel · e · scope", "Three syllables. The first part has the strongest beat."],
] as const;
export function PronunciationPractice() {
  const [index, setIndex] = useState(0);
  const [practised, setPractised] = useState(false);
  const entry = pronunciation[index]!;
  return (
    <section className="pronunciation-practice">
      <h3>Say it, your way</h3>
      <label>
        Practice word
        <select
          aria-label="Pronunciation practice word"
          value={index}
          onChange={(e) => {
            setIndex(Number(e.target.value));
            setPractised(false);
          }}
        >
          {pronunciation.map((p, i) => (
            <option value={i} key={p[0]}>
              {p[0]}
            </option>
          ))}
        </select>
      </label>
      <strong className="syllable-word">{entry[1]}</strong>
      <p>{entry[2]}</p>
      <div className="controls">
        <ReadButton text={entry[0]} label="Hear the word" />
        <ReadButton text={`I am curious about ${entry[0]}.`} label="Hear it in a sentence" />
      </div>
      <p>
        Listen, pause, then say it aloud to yourself or a grown-up. Accents can sound different.
      </p>
      <button className="secondary" onClick={() => setPractised(true)}>
        I practised this word
      </button>
      {practised && (
        <output className="feedback good">
          That’s a useful little practice. Try the whole sentence next.
        </output>
      )}
      <p className="small">
        No microphone is used. Your voice is not recorded, compared or scored. Browser speech is a
        model to listen to, not a phoneme-analysis tool.
      </p>
    </section>
  );
}
export function FernCompanion({
  profile,
  section,
  context,
  initialQuestion,
  onClose,
  onNavigate,
  onParent,
}: {
  profile: Profile;
  section: string;
  context: string;
  initialQuestion: string;
  onClose: () => void;
  onNavigate: (page: string) => void;
  onParent: () => void;
}) {
  const api = useFern();
  const audio = useReadAloud();
  const [question, setQuestion] = useState(initialQuestion);
  const [session] = useState(() => crypto.randomUUID());
  const [responses, setResponses] = useState<{ question: string; text: string; source: string }[]>(
    [],
  );
  const [readReplies, setReadReplies] = useState(false);
  const [cooldown, setCooldown] = useState(false);
  const [tab, setTab] = useState("Learning help");
  const [error, setError] = useState("");
  const active = useRef(true);
  const stop = audio.stop;
  const panel=useRef<HTMLElement>(null);
  useEffect(()=>{panel.current?.querySelector('textarea')?.focus();},[]);
  useEffect(()=>{const close=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose();};document.addEventListener('keydown',close);return()=>document.removeEventListener('keydown',close);},[onClose]);
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      stop();
    };
  }, [stop]);
  useEffect(() => {
    setResponses([]);
    setError("");
    setQuestion(initialQuestion);
  }, [profile.id, profile.aiAllowed, initialQuestion]);
  useEffect(() => {
    if (!cooldown) return;
    const timer = setTimeout(() => setCooldown(false), 15000);
    return () => clearTimeout(timer);
  }, [cooldown]);
  async function submit() {
    const q = question.trim();
    if (!q || api.isPending) return;
    const command = q.match(
      /^(?:take me to|open|show me|i want to (?:play|practise)|go to)\s+(maths|english|history(?: games)?|arts?|creative writing|home)$/i,
    );
    if (command) {
      const key = command[1]!.toLowerCase();
      onNavigate(
        key.startsWith("history")
          ? "history"
          : key.startsWith("art")
            ? "arts"
            : key === "creative writing"
              ? "writing-hub"
              : key === "home"
                ? "home"
                : key,
      );
      return;
    }
    if (!navigator.onLine) {setError('Online Fern needs an internet connection. Your local activities and read-aloud still work. Nothing has been queued or sent.');return;}
    if (!profile.aiAllowed) {
      setError(
        "A grown-up needs to enable online help in the Parent Area. Read-aloud and word practice work without AI.",
      );
      return;
    }
    setError("");
    setCooldown(true);
    try {
      const response = await api.mutateAsync({
        consent: true,
        session,
        stage: profile.stage,
        section: section.slice(0, 120),
        context: context.slice(0, 5000),
        question: q,
      });
      if (!active.current) return;
      setResponses((v) => [
        ...v.slice(-5),
        { question: q, text: response.text, source: response.source },
      ]);
      setQuestion("");
      if (readReplies) audio.speak(response.text);
    } catch (e) {
      if (active.current)
        setError(
          e instanceof Error
            ? e.message
            : "Online help could not connect. Your activities still work.",
        );
    }
  }
  return (
    <aside ref={panel} className="fern-panel" aria-label="Fern learning companion">
      <div className="fern-header">
        <Fox />
        <div>
          <span className="eyebrow">YOUR PATIENT LEARNING GUIDE</span>
          <h2>Let’s think together.</h2>
          <p>{section}</p>
        </div>
        <button aria-label="Close Fern companion" onClick={onClose}>
          <X size={22} />
        </button>
      </div>
      <div className="tabs">
        {["Learning help", "Word practice"].map((t) => (
          <button key={t} className={tab === t ? "selected" : ""} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      {tab === "Word practice" ? (
        <PronunciationPractice />
      ) : (
        <>
          <div className="fern-quick-links">
            {[
              ["maths", "Maths"],
              ["english", "English"],
              ["history", "History games"],
              ["arts", "Art studio"],
            ].map(([id, label]) => (
              <button className="secondary" key={id} onClick={() => onNavigate(id!)}>
                {label}
                <ArrowRight size={15} />
              </button>
            ))}
          </div>
          {!profile.aiAllowed && (
            <section className="fern-consent">
              <BookOpen size={24} />
              <h3>Online help is off for this learner.</h3>
              <p>
                A grown-up can enable AI help in the Parent Area. Read-aloud, local navigation and
                word practice are available without sending text to AI.
              </p>
              <button className="secondary" onClick={onParent}>
                Ask a grown-up to enable AI
              </button>
            </section>
          )}
          <details className="fern-context">
            <summary>What would be sent to online help?</summary>
            <p>
              Learning stage {profile.stage}, section name, your typed question, and this context.
              We don’t send the profile name, full progress history or other children’s work.
            </p>
            <pre>{context || "No activity excerpt selected."}</pre>
            <p>
              Do not include private details. This app doesn’t save conversations on its server. The
              AI provider processes this text; its retention terms may apply.
            </p>
          </details>
          <div className="fern-responses" aria-live="polite">
            {responses.map((r, i) => (
              <div key={i}>
                <p className="child-question">{r.question}</p>
                <article>
                  <span className="eyebrow">
                    {r.source === "ai" ? "FERN · ONLINE AI" : "FERN · SAFE REDIRECT"}
                  </span>
                  <p>{r.text}</p>
                  <ReadButton text={r.text} label="Read Fern’s reply" />
                </article>
              </div>
            ))}
          </div>
          <label>
            Ask about your learning
            <textarea
              aria-label="Ask Fern"
              maxLength={1200}
              value={question}
              rows={3}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Help me plan a story… or type “open history”."
            />
          </label>
          <label className="audio-auto">
            <input
              aria-label="Read Fern’s replies automatically"
              type="checkbox"
              checked={readReplies}
              onChange={(e) => setReadReplies(e.target.checked)}
            />
            Read Fern’s replies automatically
          </label>
          <button
            className="primary"
            disabled={!question.trim() || api.isPending || cooldown}
            onClick={submit}
          >
            <Sparkles size={18} />
            {api.isPending
              ? "Fern is thinking…"
              : cooldown
                ? "Take a little thinking pause"
                : "Ask Fern"}
          </button>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <p className="small">
            AI can make mistakes. Ask a grown-up if something seems odd. Closing this panel clears
            its conversation. No microphone or voice recording is active.
          </p>
        </>
      )}
    </aside>
  );
}
