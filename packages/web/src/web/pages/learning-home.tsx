/* eslint-disable jsx-a11y/prefer-tag-over-role -- Saved art is an accessible SVG vector image. */
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Blocks,
  BookOpen,
  ChevronDown,
  Compass,
  Gamepad2,
  GraduationCap,
  HelpCircle,
  Home,
  Leaf,
  LockKeyhole,
  Medal,
  Pencil,
  Pizza,
  Search,
  ShieldCheck,
  ShoppingBasket,
  Sparkles,
  Star,
  Sun,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import { Activity } from "../components/activities";
import { SpeechProvider, SpeechControls } from "../components/speech";
import { HistoryWorld } from "../components/history-world";
import { ArtsWorld, ArtPreview } from "../components/arts-world";
import { WritingHub } from "../components/writing-guides";
import { PersonalWorkspaces } from "../components/personal-workspaces";
import { InvestigationActivity } from "../components/investigation-studio";
import { isInvestigation } from "../lib/investigations";
import { PwaControls } from "../components/pwa-controls";
import { FernCompanion } from "../components/fern-companion";
import { extraTopics } from "../lib/education";
import { AdventureArt, Fox, WorldArt } from "../components/art";
import { ParentArea, ParentGate } from "../components/family";
import { DialogFrame } from "../components/dialog-frame";
import {
  activities,
  activitiesForStage,
  type Stage,
  assessment,
  levelFor,
  loadFamily,
  storageBlocked,
  storageFailure,
  stages,
  STORAGE,
  type ActivityId,
  type Draft,
  type Family,
  type RecordEntry,
  type Unfinished,
} from "../lib/learning";
import { localDay, makeTrail, recommendations } from "../lib/recommendations";
const navs = [
  { id: "home", label: "My Home", icon: Home },
  { id: "maths", label: "Maths World", icon: Blocks },
  { id: "english", label: "English World", icon: BookOpen },
  { id: "writing-hub", label: "Writing Studio", icon: Pencil },
  { id: "history", label: "History & Wonders", icon: Compass },
  { id: "arts", label: "Arts & Creativity", icon: Sparkles },
  { id: "science", label: "Science & Nature", icon: Leaf },
  { id: "discovery", label: "Personal Discovery", icon: Compass },
  { id: "journal", label: "My Journal", icon: Pencil },
  { id: "projects", label: "Better Ideas Projects", icon: Leaf },
  { id: "essay", label: "Essay Studio", icon: BookOpen },
  { id: "portfolio", label: "My Portfolio", icon: Compass },
  { id: "adventures", label: "My Adventures", icon: Compass },
  { id: "games", label: "Games & Challenges", icon: Gamepad2 },
  { id: "achievements", label: "My Achievements", icon: Medal },
  { id: "progress", label: "My Progress", icon: TrendingUp },
];
const icons = {
  blocks: Blocks,
  search: Search,
  sparkles: Sparkles,
  groups: Users,
  basket: ShoppingBasket,
  pizza: Pizza,
  letters: GraduationCap,
  book: BookOpen,
  story: Sparkles,
  pencil: Pencil,
};
export default function LearningHome() {
  return (
    <SpeechProvider>
      <LearningExperience />
    </SpeechProvider>
  );
}
function LearningExperience() {
  const [family, setFamily] = useState<Family>(loadFamily);
  const [fern, setFern] = useState<{ question: string; context: string } | null>(null);
  const [page, setPage] = useState("home");
  const [current, setCurrent] = useState<ActivityId | null>(null);
  const [test, setTest] = useState(false);
  const [gate, setGate] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [help, setHelp] = useState(false);
  const [storageError, setStorageError] = useState("");
  const [filter, setFilter] = useState("All adventures");
  useEffect(() => {
    if (storageBlocked) {
      setStorageError(
        `Existing browser data is protected and has not been overwritten. ${storageFailure} Export the original data before recovery.`,
      );
      return;
    }
    try {
      localStorage.setItem(STORAGE, JSON.stringify(family));
      setStorageError("");
    } catch {
      setStorageError(
        "This browser could not save your learning. Keep this page open; progress may be lost on reload.",
      );
    }
  }, [family]);
  const selectedProfile =
    family.profiles.find((p) => p.id === family.active) || family.profiles[0]!;
  const [exploration, setExploration] = useState<{
    learner: string;
    startingStage: Stage;
    stage: Stage;
  } | null>(null);
  const activeExploration =
    exploration?.learner === selectedProfile.id &&
    exploration.startingStage === selectedProfile.stage
      ? exploration.stage
      : undefined;
  const profile = useMemo(
    () => (activeExploration ? { ...selectedProfile, stage: activeExploration } : selectedProfile),
    [activeExploration, selectedProfile],
  );
  const updateParent = (update: (f: Family) => Family) => {
    setExploration(null);
    setFamily(update);
  };
  const records = family.records.filter((r) => r.child === profile.id);
  const stars = records.reduce((n, r) => n + r.stars, 0);
  const solved = records.filter((r) => r.correct);
  const explored = new Set(solved.map((r) => r.topic)).size;
  const drafts = family.drafts.filter((d) => d.child === profile.id);
  const savedArt = (family.savedArt ?? []).filter((a) => a.child === profile.id);
  const unfinished = (family.unfinished ?? []).filter((d) => d.child === profile.id);
  const today = new Date().toDateString();
  const todayTopics = new Set(
    solved.filter((r) => new Date(r.time).toDateString() === today).map((r) => r.topic),
  );
  const available = activitiesForStage(profile.stage);
  const ranked = recommendations(family.records, profile);
  const recommended = ranked.map((r) => r.activity);
  const day = localDay();
  const storedTrail = family.trails?.find(
    (t) =>
      t.child === profile.id &&
      t.day === day &&
      t.stage === profile.stage &&
      t.stops.every((id) => available.some((a) => a.id === id)),
  );
  const trail = storedTrail ?? makeTrail(family, profile);
  useEffect(() => {
    if (storedTrail) return;
    setFamily((v) => ({
      ...v,
      trails: [...(v.trails ?? []).filter((t) => t.child !== profile.id), makeTrail(v, profile)],
    }));
  }, [storedTrail, profile, day]);
  const autosave = useCallback(
    (kind: "story" | "writing", data: Omit<Unfinished, "child" | "time" | "kind"> | null) => {
      setFamily((v) => {
        const old = v.unfinished?.find((d) => d.child === profile.id && d.kind === kind);
        if (!data && !old) return v;
        if (
          old &&
          data &&
          old.theme === data.theme &&
          old.text === data.text &&
          old.plan === data.plan &&
          old.writingTask === data.writingTask &&
          JSON.stringify(old.story) === JSON.stringify(data.story)
        )
          return v;
        return {
          ...v,
          unfinished: [
            ...(v.unfinished ?? []).filter((d) => d.child !== profile.id || d.kind !== kind),
            ...(data ? [{ ...data, kind, child: profile.id, time: new Date().toISOString() }] : []),
          ],
        };
      });
    },
    [profile.id],
  );
  const badges = [
    {
      name: "History detective",
      desc: "Investigate a wonder and a historical figure",
      earned:
        solved.some((r) => r.topic === "Wonders & geography") &&
        solved.some((r) => r.topic === "Historical figures"),
      icon: Compass,
      color: "yellow",
    },
    {
      name: "Creative colours",
      desc: "Save a picture that is all your own",
      earned: savedArt.length > 0,
      icon: Sparkles,
      color: "lilac",
    },
    {
      name: "First discovery",
      desc: "Solve your first learning challenge",
      earned: solved.length >= 1,
      icon: Compass,
      color: "peach",
    },
    {
      name: "Curious explorer",
      desc: "Explore three different learning topics",
      earned: explored >= 3,
      icon: Search,
      color: "mint",
    },
    {
      name: "Word weaver",
      desc: "Save your first original story or writing",
      earned: drafts.length >= 1,
      icon: Pencil,
      color: "lilac",
    },
    {
      name: "Keep on trying",
      desc: "Solve a challenge after using a hint",
      earned: solved.some((r) => !r.firstTry),
      icon: Leaf,
      color: "yellow",
    },
    {
      name: "Maths adventurer",
      desc: "Explore four different Maths topics",
      earned:
        new Set(
          solved
            .filter((r) => activities.some((a) => a.subject === "Maths" && a.topic === r.topic))
            .map((r) => r.topic),
        ).size >= 4,
      icon: Blocks,
      color: "blue",
    },
    {
      name: "Thoughtful checker",
      desc: "Finish five successful topic-check challenges",
      earned: solved.filter((r) => r.kind === "test").length >= 5,
      icon: Medal,
      color: "pink",
    },
  ];
  function open(id: ActivityId, isTest = false) {
    if (!available.some((a) => a.id === id)) {
      const destination = ([1, 2, 3, 4, 5] as const).find((stage) =>
        activitiesForStage(stage).some((a) => a.id === id),
      );
      if (!destination) return;
      setExploration({
        learner: profile.id,
        startingStage: selectedProfile.stage,
        stage: destination,
      });
    }
    setCurrent(id);
    setTest(isTest);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function navigate(id: string) {
    setPage(id);
    setFern(null);
    setCurrent(null);
    setFilter("All adventures");
    if (id !== "parent") setUnlocked(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function record(r: Omit<RecordEntry, "id" | "child" | "time">) {
    setFamily((v) => ({
      ...v,
      records: [
        ...v.records,
        {
          ...r,
          stage: profile.stage,
          level: Math.min(2, r.level),
          id: crypto.randomUUID(),
          child: profile.id,
          time: new Date().toISOString(),
        },
      ],
    }));
  }
  function draft(d: Omit<Draft, "child" | "time">) {
    setFamily((v) => ({
      ...v,
      drafts: [...v.drafts, { ...d, child: profile.id, time: new Date().toISOString() }],
      unfinished: (v.unfinished ?? []).filter((x) => x.child !== profile.id || x.kind !== d.kind),
    }));
  }
  function activityCard(a: (typeof activities)[number], checks = false) {
    const Icon = icons[a.icon];
    const r = records.filter((x) => x.topic === a.topic);
    return (
      <article className="activity-card" key={a.id}>
        <button className="card-open" onClick={() => open(a.id)}>
          <div className={`activity-icon ${a.color}`}>
            <Icon size={28} strokeWidth={1.7} />
          </div>
          <span className="activity-meta">
            {a.subject.toUpperCase()} · {a.id === "story" || a.id === "writing" ? "ALL STAGES" : `STAGE ${profile.stage}`}
          </span>
          <h3>{a.title}</h3>
          <p>{a.desc}</p>
          <span className="card-bottom">
            <span>{r.length ? "Keep exploring" : "Ready to discover"}</span>
            <ArrowRight size={19} />
          </span>
        </button>
        {checks &&
          !isInvestigation(a.id) &&
          a.id !== "story" &&
          a.id !== "writing" &&
          a.id !== "reading" && (
            <button className="test-link" onClick={() => open(a.id, true)}>
              Try a 5-discovery topic check <ArrowRight size={15} />
            </button>
          )}
      </article>
    );
  }
  function resumeCards() {
    return unfinished.length ? (
      <section className="resume-section">
        <div className="section-title">
          <h2>Pick up where you left off</h2>
          <span>Unfinished · only in this browser</span>
        </div>
        <div className="resume-grid">
          {unfinished.map((d) => (
            <button className="resume-card" key={d.kind} onClick={() => open(d.kind)}>
              <Pencil size={22} />
              <span>
                <strong>Resume {d.kind === "story" ? "your story" : "your writing"}</strong>
                <small>
                  {d.text ? d.text.slice(0, 90) : d.plan || "Your ideas and choices are waiting."}
                </small>
              </span>
              <ArrowRight size={19} />
            </button>
          ))}
        </div>
      </section>
    ) : null;
  }
  return (
    <div className={`app-shell ${profile.stage >= 4 ? "advanced-stage" : ""}`}>
      <aside className="sidebar">
        <button className="brand" onClick={() => navigate("home")}>
          <div className="brand-symbol">
            <BookOpen size={28} />
            <Leaf size={17} />
          </div>
          <span>
            little minds<small>BIG LITTLE DISCOVERIES</small>
          </span>
        </button>
        <div className="sidebar-label">LET’S EXPLORE</div>
        <nav aria-label="Main navigation">
          {navs.map((n) => (
            <button
              className={page === n.id && !current ? "active" : ""}
              onClick={() => navigate(n.id)}
              key={n.id}
            >
              <n.icon size={21} strokeWidth={1.8} />
              <span>{n.label}</span>
              {n.id === "maths" && <span className="nav-dot orange-dot" />}
              {n.id === "english" && <span className="nav-dot purple-dot" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="fern-note">
            <Fox />
            <h3>
              A little every day.
              <br />A lot to discover.
            </h3>
            <p>Take your time. You’ve got this!</p>
          </div>
          <button
            className={`parent-link ${page === "parent" ? "active" : ""}`}
            onClick={() => {
              setGate(true);
              setCurrent(null);
            }}
          >
            <LockKeyhole size={19} />
            Parent Area
            <ArrowRight size={16} />
          </button>
          <span className="private-label">
            <ShieldCheck size={13} />A safe space to grow
          </span>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="topbar-motto">
            <Sun size={19} />A good day for a little discovery
          </div>
          <div className="topbar-right">
            <span className="stars-pill">
              <Star size={18} fill="#eac875" />
              {stars}
              <span>stars</span>
            </span>
            <button
              className="help-button"
              aria-label="Learning help"
              onClick={() => setHelp(true)}
            >
              <HelpCircle size={21} />
            </button>
            <div className="profile-switch">
              <span className={`avatar avatar-${profile.avatar}`}>{profile.name[0]}</span>
              <label className="sr-only" htmlFor="child-switch">
                Choose learner
              </label>
              <select
                id="child-switch"
                value={profile.id}
                onChange={(e) => {
                  setExploration(null);
                  setFern(null);
                  const learner = e.currentTarget.value;
                  setFamily((v) => ({ ...v, active: learner }));
                  setCurrent(null);
                  setHelp(false);
                  setFilter("All adventures");
                  setUnlocked(false);
                  if (page === "parent") setPage("home");
                }}
              >
                {family.profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} />
            </div>
          </div>
        </header>
        <SpeechControls scope={`${profile.id}-${profile.stage}-${page}-${current ?? ""}`} />
        <main>
          <PwaControls parent={page === "parent" && unlocked} />
          {page !== "parent" && (
            <label className="exploration-select">
              Explore a learning stage
              <select
                aria-label="Explore a learning stage"
                value={profile.stage}
                onChange={(e) => {
                  setExploration({
                    learner: selectedProfile.id,
                    startingStage: selectedProfile.stage,
                    stage: Number(e.currentTarget.value) as Stage,
                  });
                  setCurrent(null);
                  setFern(null);
                  setFilter("All adventures");
                }}
              >
                {stages.map((s, i) => (
                  <option key={s} value={i + 1}>
                    {s}
                  </option>
                ))}
              </select>
              <small>
                Starting stage: {selectedProfile.stage}. Explore freely — revisiting is not a
                setback.
              </small>
            </label>
          )}
          {storageError && (
            <p className="storage-error" role="alert">
              {storageError}
              {storageBlocked && (
                <button
                  className="secondary"
                  onClick={() => {
                    const raw = localStorage.getItem(STORAGE);
                    if (!raw) return;
                    const url = URL.createObjectURL(new Blob([raw], { type: "application/json" }));
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "little-minds-original-recovery.json";
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                >
                  Export protected original data
                </button>
              )}
            </p>
          )}
          {!current && ["history", "arts", "science", "discovery"].includes(page) && (
            <section aria-label="Activities for this stage" className="stage-challenges">
              <div className="section-title">
                <h2>
                  {
                    available.find(
                      (a) =>
                        isInvestigation(a.id) &&
                        a.subject ===
                          (
                            {
                              history: "History",
                              arts: "Arts",
                              science: "Science & Nature",
                              discovery: "Personal Discovery",
                            } as Record<string, string>
                          )[page],
                    )?.subject
                  }{" "}
                  · Stage {profile.stage} challenge
                </h2>
              </div>
              <div className="activity-grid">
                {available
                  .filter(
                    (a) =>
                      isInvestigation(a.id) &&
                      a.subject ===
                        (
                          {
                            history: "History",
                            arts: "Arts",
                            science: "Science & Nature",
                            discovery: "Personal Discovery",
                          } as Record<string, string>
                        )[page],
                  )
                  .map((a) => activityCard(a))}
              </div>
            </section>
          )}
          {!current && page === "writing-hub" && (
            <button className="primary" onClick={() => navigate("essay")}>
              Open dedicated Essay Studio
            </button>
          )}
          {!current && ["journal", "projects", "essay", "portfolio"].includes(page) ? (
            <PersonalWorkspaces
              key={`${profile.id}-${page}`}
              family={family}
              profile={profile}
              update={setFamily}
              mode={page as "journal" | "projects" | "essay" | "portfolio"}
            />
          ) : null}
          {current ? (
            isInvestigation(current) ? (
              <InvestigationActivity
                key={`${current}-${profile.id}-${profile.stage}`}
                id={current}
                profile={profile}
                family={family}
                update={setFamily}
                onBack={() => setCurrent(null)}
                onRecord={record}
              />
            ) : (
              <Activity
                key={`${current}-${profile.id}-${profile.stage}-${test}`}
                id={current}
                profile={profile}
                level={levelFor(
                  family.records,
                  profile.id,
                  activities.find((a) => a.id === current)!.topic,
                  profile.stage,
                )}
                test={test}
                onBack={() => setCurrent(null)}
                onRecord={record}
                onDraft={draft}
                unfinished={unfinished.find((d) => d.kind === current)}
                onUnfinished={autosave}
                onHelp={(question, context) => setFern({ question, context })}
              />
            )
          ) : page === "parent" && unlocked ? (
            <ParentArea
              family={family}
              update={updateParent}
              profile={selectedProfile}
              onOpen={(id) => open(id as ActivityId)}
              onLock={() => {
                setUnlocked(false);
                setPage("home");
              }}
            />
          ) : page === "history" ? (
            <HistoryWorld
              key={`${profile.id}-${profile.stage}`}
              stage={profile.stage}
              researchAllowed={!!profile.researchAllowed}
              onRecord={record}
              onHelp={(question, context) => setFern({ question, context })}
            />
          ) : page === "arts" ? (
            <ArtsWorld
              key={`${profile.id}-${profile.stage}`}
              stage={profile.stage}
              saved={savedArt}
              childId={profile.id}
              collectionFull={(family.savedArt?.length ?? 0) >= 100}
              onSave={(title, strokes) =>
                setFamily((v) => ({
                  ...v,
                  savedArt: [
                    ...(v.savedArt ?? []),
                    {
                      id: crypto.randomUUID(),
                      child: profile.id,
                      title,
                      strokes,
                      time: new Date().toISOString(),
                    },
                  ],
                }))
              }
              onRecord={record}
              onHelp={(question, context) => setFern({ question, context })}
            />
          ) : page === "writing-hub" ? (
            <WritingHub open={open} />
          ) : page === "home" ? (
            <>
              <div className="home-greeting">
                <div>
                  <span className="eyebrow">A WORLD OF LITTLE POSSIBILITIES</span>
                  <h1>
                    Hello, {profile.name}!{" "}
                    <span className="greeting-sun">
                      <Sun size={30} />
                    </span>
                  </h1>
                  <p>What will you discover today?</p>
                </div>
                <span className="stage-pill">
                  <Leaf size={16} />
                  {stages[profile.stage - 1]}
                </span>
              </div>
              <section className="adventure-banner">
                <div className="banner-copy">
                  <span className="banner-eyebrow">
                    <Sparkles size={15} />
                    BIG ADVENTURES START SMALL
                  </span>
                  <h2>
                    What problems
                    <br />
                    can we solve?
                  </h2>
                  <p>
                    Build, explore, imagine and grow.
                    <br />
                    There’s a new discovery around every corner.
                  </p>
                  <button
                    className="primary"
                    onClick={() =>
                      open(
                        trail.stops.find(
                          (id) => !todayTopics.has(activities.find((a) => a.id === id)!.topic),
                        ) ?? trail.stops[0]!,
                      )
                    }
                  >
                    Let’s go exploring
                    <ArrowRight size={19} />
                  </button>
                </div>
                <AdventureArt />
                <div className="fern-label">
                  <span>Meet Fern</span>Your friendly adventure guide
                </div>
              </section>
              <section className="adventure-trail">
                <div className="section-title">
                  <h2>Your three-stop adventure trail</h2>
                  <span>Maths · words · imagination</span>
                </div>
                <p>
                  A little practice, a little reading, a little creating. Pick any stop — all
                  adventures stay open.
                </p>
                <ol>
                  {trail.stops.map((id, i) => {
                    const a = activities.find((a) => a.id === id)!;
                    const complete = todayTopics.has(a.topic);
                    const reason = ranked.find((r) => r.activity.id === id)!.reason;
                    return (
                      <li key={id}>
                        <button
                          className={`trail-stop ${complete ? "complete" : ""}`}
                          onClick={() => open(id)}
                        >
                          <span className="stop-number">{complete ? <CheckIcon /> : i + 1}</span>
                          <span>
                            <small>
                              {complete
                                ? "Discovered today"
                                : i === 0
                                  ? "Number discovery"
                                  : i === 1
                                    ? "Word discovery"
                                    : "Make something yours"}
                            </small>
                            <strong>{a.title}</strong>
                            <span className="trail-reason">{reason}</span>
                          </span>
                          <ArrowRight size={18} />
                        </button>
                      </li>
                    );
                  })}
                </ol>
                <p className="small">
                  A discovered stop means a successful answer or saved creation today — not a
                  mastery grade. Your stops stay steady for today.
                </p>
              </section>
              {resumeCards()}
              <div className="section-title worlds-title">
                <h2>Choose your learning world</h2>
                <span>Numbers, words, places and imagination.</span>
              </div>
              <div className="worlds">
                <button className="world-card maths" onClick={() => navigate("maths")}>
                  <div className="world-copy">
                    <span className="world-tag">COUNT · BUILD · SOLVE</span>
                    <h2>Maths World</h2>
                    <p>
                      Big ideas, little blocks.
                      <br />
                      Let’s make numbers make sense.
                    </p>
                    <span className="world-link">
                      Explore Maths <ArrowRight size={19} />
                    </span>
                  </div>
                  <WorldArt />
                </button>
                <button className="world-card english" onClick={() => navigate("english")}>
                  <div className="world-copy">
                    <span className="world-tag">READ · CREATE · IMAGINE</span>
                    <h2>English World</h2>
                    <p>
                      From first sounds to fantastic stories.
                      <br />
                      Find the magic in words.
                    </p>
                    <span className="world-link">
                      Explore English <ArrowRight size={19} />
                    </span>
                  </div>
                  <WorldArt english />
                </button>
              </div>
              <div className="expansion-destinations">
                {[
                  [
                    "writing-hub",
                    "Writing Studio",
                    "Characters, themes, sentences and essays.",
                    Pencil,
                  ],
                  [
                    "history",
                    "History & Wonders",
                    "Meet remarkable people. Investigate amazing places.",
                    Compass,
                  ],
                  [
                    "arts",
                    "Arts & Creativity",
                    "Paint, draw, match artists and discover patterns.",
                    Sparkles,
                  ],
                ].map(([id, title, desc, Icon]) => (
                  <button
                    key={String(id)}
                    className={`destination destination-${id}`}
                    onClick={() => navigate(String(id))}
                  >
                    {typeof Icon !== "string" && <Icon size={28} />}
                    <h3>{String(title)}</h3>
                    <p>{String(desc)}</p>
                    <span>
                      Let’s discover <ArrowRight size={18} />
                    </span>
                  </button>
                ))}
              </div>
              <section className="home-fern-invite">
                <Fox />
                <div>
                  <span className="eyebrow">YOUR SIXTH DISCOVERY DESTINATION</span>
                  <h3>Meet your learning companion</h3>
                  <p>
                    Ask for a hint, hear instructions or practise a tricky word. Online AI is
                    optional and parent-controlled.
                  </p>
                </div>
                <button
                  className="secondary"
                  onClick={() =>
                    setFern({
                      question: "",
                      context: "Home: choose Maths, English, Writing, History or Arts.",
                    })
                  }
                >
                  Explore with Fern <ArrowRight size={18} />
                </button>
              </section>
              <p className="learning-streak">
                Little discoveries count. A day off is fine—nothing gets locked.
              </p>
              <div className="home-lower">
                <section className="daily-quest">
                  <div className="quest-symbol">
                    <Compass size={34} />
                  </div>
                  <div>
                    <span className="eyebrow">YOUR LITTLE QUEST</span>
                    <h3>A little of this, a little of that</h3>
                    <p>Explore three different topics today — at your own pace.</p>
                    <div className="quest-progress">
                      <div>
                        {[0, 1, 2].map((i) => (
                          <span key={i} className={todayTopics.size > i ? "complete" : ""}>
                            {todayTopics.size > i ? <CheckIcon /> : i + 1}
                          </span>
                        ))}
                      </div>
                      <span>{Math.min(todayTopics.size, 3)} of 3 discoveries</span>
                    </div>
                  </div>
                  <button aria-label="Start little quest" onClick={() => open(recommended[0]!.id)}>
                    <ArrowRight size={21} />
                  </button>
                </section>
                <section className="stars-card">
                  <Star size={32} fill="#efd68e" />
                  <div>
                    <span>Every effort counts</span>
                    <h3>{stars} little stars earned</h3>
                    <p>For curiosity, creativity and trying again.</p>
                  </div>
                </section>
              </div>
              <div className="section-title">
                <h2>A good place to start</h2>
                <button className="text-button" onClick={() => navigate("games")}>
                  See all adventures <ArrowRight size={16} />
                </button>
              </div>
              <div className="activity-grid home-activities">
                {recommended.slice(0, 3).map((a) => activityCard(a))}
              </div>
              <div className="bottom-note">
                <Leaf size={16} />
                Little steps, at your pace. There’s no rush to grow.
              </div>
            </>
          ) : page === "maths" || page === "english" || page === "games" ? (
            <>
              <div className="page-heading">
                <div>
                  <span className="eyebrow">
                    {page === "maths"
                      ? "COUNT · BUILD · SOLVE"
                      : page === "english"
                        ? "READ · CREATE · IMAGINE"
                        : "PLAY WITH PURPOSE"}
                  </span>
                  <h1>
                    {page === "maths"
                      ? "Welcome to Maths World"
                      : page === "english"
                        ? "Welcome to English World"
                        : "Small challenges. Big discoveries."}
                  </h1>
                  <p>
                    {page === "maths"
                      ? "Make numbers tangible, uncover patterns, and solve everyday puzzles."
                      : page === "english"
                        ? "Find sounds, explore stories, and bring your own ideas to life."
                        : "Hands-on adventures and short topic checks, all at your pace."}
                  </p>
                </div>
                <span className="stage-pill">{stages[profile.stage - 1]}</span>
              </div>
              <div className="world-intro">
                <Fox />
                <div>
                  <h3>
                    {page === "maths"
                      ? "“There’s more than one way to work it out.”"
                      : page === "english"
                        ? "“Every story starts with a little idea.”"
                        : "“Trying again is a superpower.”"}
                  </h3>
                  <p>
                    Each stage has a different set of challenges. Switch stages to explore another
                    lineup. Short practice games adjust examples as you go.
                  </p>
                </div>
              </div>
              {page === "games" && (
                <div className="tabs">
                  {[
                    "All adventures",
                    "Maths",
                    "English",
                    "Science & Nature",
                    "History",
                    "Arts",
                    "Personal Discovery",
                  ].map((f) => (
                    <button
                      key={f}
                      className={filter === f ? "selected" : ""}
                      onClick={() => setFilter(f)}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              )}
              <div className="activity-grid">
                {available
                  .filter((a) =>
                    page === "maths"
                      ? a.subject === "Maths"
                      : page === "english"
                        ? a.subject === "English"
                        : filter === "All adventures" || a.subject === filter,
                  )
                  .map((a) => activityCard(a, page === "games"))}
              </div>
              <p className="bottom-note">
                These are foundation activities, not a complete curriculum. A parent can change your
                stage whenever you’re ready.
              </p>
            </>
          ) : page === "achievements" ? (
            <>
              <div className="page-heading">
                <div>
                  <span className="eyebrow">LITTLE MOMENTS WORTH CELEBRATING</span>
                  <h1>Look how you’re growing.</h1>
                  <p>
                    Badges for curiosity, effort and your wonderful ideas. No races, no pressure.
                  </p>
                </div>
                <span className="stars-pill">
                  <Star fill="#eac875" />
                  {stars} stars
                </span>
              </div>
              <div className="badge-grid">
                {badges.map((b) => (
                  <div className={`badge-card ${b.earned ? "earned" : ""}`} key={b.name}>
                    <div className={`badge-symbol ${b.color}`}>
                      <b.icon size={42} />
                    </div>
                    <span className="badge-state">
                      {b.earned ? "DISCOVERED" : "WAITING TO BE DISCOVERED"}
                    </span>
                    <h3>{b.name}</h3>
                    <p>{b.desc}</p>
                  </div>
                ))}
              </div>
              {badges.some((b) => b.earned) && (
                <div className="certificate">
                  <Leaf size={36} />
                  <span className="eyebrow">CERTIFICATE OF LITTLE DISCOVERIES</span>
                  <h2>Well done, {profile.name}.</h2>
                  <p>For exploring, creating, and trying new ways to learn.</p>
                  <strong>
                    {badges.filter((b) => b.earned).length} badges · {stars} effort stars
                  </strong>
                  <button className="secondary" onClick={() => window.print()}>
                    Print my certificate
                  </button>
                </div>
              )}
            </>
          ) : page === "progress" ? (
            <>
              <div className="page-heading">
                <div>
                  <span className="eyebrow">YOUR OWN LEARNING JOURNEY</span>
                  <h1>Every little step matters.</h1>
                  <p>Not a race. A growing collection of things you’ve discovered.</p>
                </div>
              </div>
              <div className="stat-grid">
                <div>
                  <Compass />
                  <strong>{explored}</strong>
                  <span>topics explored</span>
                </div>
                <div>
                  <Star />
                  <strong>{stars}</strong>
                  <span>effort stars earned</span>
                </div>
                <div>
                  <Pencil />
                  <strong>{drafts.length + savedArt.length}</strong>
                  <span>creations saved</span>
                </div>
              </div>
              <div className="summary-worlds">
                {[
                  "Maths",
                  "English",
                  "Science & Nature",
                  "History",
                  "Arts",
                  "Personal Discovery",
                ].map((subject) => (
                  <div className="progress-panel" key={subject}>
                    <h2>{subject} world</h2>
                    {activities
                      .filter(
                        (a) =>
                          a.subject === subject &&
                          (available.some((item) => item.id === a.id) ||
                            records.some((r) => r.topic === a.topic)),
                      )
                      .map((a) => {
                        const r = records.filter((x) => x.topic === a.topic);
                        return (
                          <button
                            className="topic-row progress-topic"
                            onClick={() => open(a.id)}
                            key={a.id}
                          >
                            <div>
                              <strong>{a.title}</strong>
                              <small>{r.length} learning attempts</small>
                            </div>
                            <span>
                              {r.some((x) => x.kind === "creative")
                                ? "Creative work saved"
                                : assessment(r)}
                              <ArrowRight size={16} />
                            </span>
                          </button>
                        );
                      })}
                  </div>
                ))}
              </div>
              <section className="progress-panel">
                <h2>History & creativity</h2>
                {extraTopics.map((a) => {
                  const r = records.filter((x) => x.topic === a.topic);
                  return (
                    <button
                      className="topic-row progress-topic"
                      key={a.id}
                      onClick={() => navigate(a.subject === "History" ? "history" : "arts")}
                    >
                      <div>
                        <strong>{a.topic}</strong>
                        <small>{r.length} recorded attempts</small>
                      </div>
                      <span>
                        {r.some((x) => x.kind === "creative")
                          ? "Creative work saved"
                          : assessment(r)}
                        <ArrowRight size={16} />
                      </span>
                    </button>
                  );
                })}
              </section>
            </>
          ) : page === "adventures" ? (
            <>
              <div className="page-heading">
                <div>
                  <span className="eyebrow">YOUR ADVENTURE NOTEBOOK</span>
                  <h1>Wonderful things, made by you.</h1>
                  <p>Your saved stories, your discoveries, your next little adventure.</p>
                </div>
                <button className="primary" onClick={() => open("story")}>
                  <Pencil size={18} />
                  Create a story
                </button>
              </div>
              {resumeCards()}
              {savedArt.length > 0 && (
                <section className="saved-art-grid">
                  {savedArt
                    .slice()
                    .reverse()
                    .map((a) => (
                      <article key={a.id}>
                        <svg viewBox="0 0 800 500" role="img" aria-label={a.title}>
                          <rect width="800" height="500" fill="white" />
                          <ArtPreview strokes={a.strokes} />
                        </svg>
                        <h3>{a.title}</h3>
                        <p>{new Date(a.time).toLocaleDateString("en-GB")}</p>
                      </article>
                    ))}
                </section>
              )}
              {drafts.length ? (
                drafts
                  .slice()
                  .reverse()
                  .map((d, i) => (
                    <details className="saved-story" key={i}>
                      <summary>
                        <BookOpen size={22} />
                        {d.title}
                        <small>{new Date(d.time).toLocaleDateString("en-GB")}</small>
                      </summary>
                      <p>{d.text}</p>
                    </details>
                  ))
              ) : (
                <div className="notebook-empty">
                  <WorldArt english />
                  <h2>Your notebook is full of possibility.</h2>
                  <p>Create your first story, or put a little idea into words.</p>
                  <button className="primary" onClick={() => open("story")}>
                    Imagine my first story <ArrowRight size={18} />
                  </button>
                </div>
              )}
              <div className="section-title">
                <h2>Pick up a new adventure</h2>
              </div>
              <div className="activity-grid">
                {recommended.slice(0, 3).map((a) => activityCard(a))}
              </div>
            </>
          ) : null}
        </main>
        <footer className="app-footer">
          <span>little minds · big little discoveries</span>
          <span>Made for learning, not racing.</span>
        </footer>
      </div>
      {!fern && page !== "parent" && page !== "journal" && (
        <button
          className="fern-trigger"
          onClick={() =>
            setFern({
              question: "",
              context: current
                ? `Activity: ${activities.find((a) => a.id === current)?.title}. ${(document.querySelector("main .learning-panel") as HTMLElement)?.innerText.slice(0, 4500) || "Ask which part needs a hint."}`
                : page === "history"
                  ? (
                      document.querySelector("main .knowledge-detail") as HTMLElement
                    )?.innerText.slice(0, 4500) ||
                    "History explorer: wonders, people and timelines."
                  : `Learning section: ${page}.`,
            })
          }
        >
          <Fox />
          <span>Ask Fern</span>
        </button>
      )}
      {fern && (
        <FernCompanion
          key={`${profile.id}-${profile.aiAllowed}-${fern.question}-${fern.context}`}
          profile={profile}
          section={current ? activities.find((a) => a.id === current)!.title : page}
          context={fern.context}
          initialQuestion={fern.question}
          onClose={() => setFern(null)}
          onNavigate={navigate}
          onParent={() => {
            setFern(null);
            setGate(true);
            setCurrent(null);
          }}
        />
      )}
      {gate && (
        <ParentGate
          pin={family.pin}
          onClose={() => setGate(false)}
          onSetPin={(pin) => setFamily((v) => ({ ...v, pin }))}
          onUnlock={() => {
            setGate(false);
            setUnlocked(true);
            setExploration(null);
            setPage("parent");
          }}
        />
      )}
      {help && (
        <DialogFrame label="help-title" onClose={() => setHelp(false)}>
          <button className="close" aria-label="Close help" onClick={() => setHelp(false)}>
            <X />
          </button>
          <div className="gate-icon">
            <Leaf size={30} />
          </div>
          <h2 id="help-title">Learning, your way.</h2>
          <p>
            Choose a world, then tap an adventure. Move blocks, arrange words, or create a story.
            Hints help you try again.
          </p>
          <p>
            Stars celebrate effort, not speed. A grown-up can add learners and change stages in the
            Parent Area.
          </p>
          <p>
            Your stories and progress are saved only in this browser. For read-aloud, use the
            speaker inside an activity if your browser supports it.
          </p>
          <button className="primary" onClick={() => setHelp(false)}>
            Ready to explore <ArrowRight size={18} />
          </button>
        </DialogFrame>
      )}
    </div>
  );
}
function CheckIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 20 20" aria-hidden="true">
      <path d="M4 10l4 4 8-8" fill="none" stroke="currentColor" strokeWidth="2.5" />
    </svg>
  );
}
