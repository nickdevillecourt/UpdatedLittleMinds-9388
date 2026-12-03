import { useState } from "react";
import { DialogFrame } from './dialog-frame';
import { BackupRestore } from './backup-restore';
import { suggestedStage } from "../lib/stages";
import { recommendations } from '../lib/recommendations';
import { extraTopics, people, wonders, artWorks } from '../lib/education';
import { mediaCredits } from '../lib/media-credits';
import { ArrowRight, Check, Download, LockKeyhole, Plus, ShieldCheck, X } from "lucide-react";
import {
  activities,
  assessment,
  initial,
  pinHash,
  stages,
  type Family,
  type Profile,
  type Stage,
} from "../lib/learning";
export function ParentGate({
  pin,
  onUnlock,
  onClose,
  onSetPin,
}: {
  pin: string | null;
  onUnlock: () => void;
  onClose: () => void;
  onSetPin: (hash: string) => void;
}) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit() {
    if (!/^\d{4,8}$/.test(value)) {
      setError("Use 4–8 digits for your parent PIN.");
      return;
    }
    setBusy(true);
    try {
      const hash = await pinHash(value);
      if (pin && hash !== pin) setError("That PIN does not match. Please try again.");
      else {
        if (!pin) onSetPin(hash);
        onUnlock();
      }
    } catch {
      setError("PIN checking is unavailable in this browser. Try a modern browser on HTTPS.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <DialogFrame label="parent-title" onClose={onClose}>
        <button className="close" aria-label="Close parent entry" onClick={onClose}>
          <X />
        </button>
        <div className="gate-icon">
          <LockKeyhole size={30} />
        </div>
        <h2 id="parent-title">A little space for grown-ups</h2>
        <p>
          {pin
            ? "Enter your parent PIN to manage learning."
            : "Set a parent PIN before managing your family."}
        </p>
        <label>
          Parent PIN
          <input
            aria-label="Parent PIN"
            type="password"
            inputMode="numeric"
            maxLength={8}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
          />
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button className="primary" disabled={busy} onClick={submit}>
          {busy ? "Checking…" : pin ? "Enter parent area" : "Set PIN & enter"}
          <ArrowRight size={19} />
        </button>
        <div className="privacy-note">
          <ShieldCheck size={20} />
          <p>
            This PIN is a child-access convenience, not secure authentication. Everything stays in
            this browser unless a parent opts into online AI help. A person with device access can read or reset it.
          </p>
        </div>
    </DialogFrame>
  );
}
export function ParentArea({
  family,
  update,
  profile,
  onOpen,
  onLock,
}: {
  family: Family;
  update: (fn: (v: Family) => Family) => void;
  profile: Profile;
  onOpen: (id: string) => void;
  onLock: () => void;
}) {
  const [edit, setEdit] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [age, setAge] = useState(6);
  const [stage, setStage] = useState<Stage>(2);
  const [preference, setPreference] = useState("A bit of everything");
  const [message, setMessage] = useState("");
  const [pin, setPin] = useState("");
  function begin(p?: Profile) {
    setEdit(p?.id || "new");
    setName(p?.name || "");
    setAge(p?.age || 6);
    setStage(p?.stage || 2);
    setPreference(p?.preference || "A bit of everything");
    setMessage("");
  }
  function save() {
    if (!name.trim()) {
      setMessage("Add a first name or nickname.");
      return;
    }
    if (edit === "new" && family.profiles.length >= 50) { setMessage("This browser family already has 50 profiles."); return; }
    const id = edit === "new" ? crypto.randomUUID() : edit!;
    const p = {
      id,
      name: name.trim().slice(0, 24),
      age,
      stage,
      avatar: family.profiles.length % 4,
      preference,
    };
    update((v) => ({
      ...v,
      profiles:
        edit === "new"
          ? [...v.profiles, p]
          : v.profiles.map((old) => (old.id === id ? { ...old, ...p, avatar: old.avatar } : old)),
      active: id,
    }));
    setEdit(null);
    setMessage(
      "Profile saved. Age recommends a stage; you can choose a different stage at any time.",
    );
  }
  const records = family.records.filter((r) => r.child === profile.id);
  const creative = family.drafts.filter((r) => r.child === profile.id);
  function exportData() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(family, null, 2)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "little-minds-family-backup.json";
    a.click();
    URL.revokeObjectURL(url);
    setMessage("Your family backup has been downloaded. Keep it private.");
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">GROWN-UP CORNER</span>
          <h1>Little steps. Real progress.</h1>
          <p>A clearer picture of your child’s learning, without the pressure.</p>
        </div>
        <button className="secondary" onClick={onLock}>
          <LockKeyhole size={18} />
          Lock parent area
        </button>
      </div>
      <div className="parent-profiles">
        <div className="section-title">
          <h2>Our little learners</h2>
          <button className="primary" onClick={() => begin()}>
            <Plus size={18} />
            Add a child
          </button>
        </div>
        <div className="profile-grid">
          {family.profiles.map((p) => (
            <button
              key={p.id}
              className={`profile-card ${profile.id === p.id ? "active" : ""}`}
              onClick={() => update((v) => ({ ...v, active: p.id }))}
            >
              <span className={`avatar avatar-${p.avatar}`}>{p.name[0]}</span>
              <span>
                <strong>{p.name}</strong>
                <small>
                  Age {p.age} · Stage {p.stage}
                </small>
              </span>
              {profile.id === p.id && <Check size={20} />}
            </button>
          ))}
        </div>
        <button className="text-button" onClick={() => begin(profile)}>
          Edit {profile.name}’s profile
        </button>
        <button className="text-button remove-profile" onClick={()=>{
          if(!window.confirm(`Remove ${profile.name}’s profile, progress, draft writing, artwork, journals and projects from this browser? This cannot be undone. Export a private backup first if needed.`))return;
          update(v=>{const profiles=v.profiles.filter(p=>p.id!==profile.id);localStorage.removeItem(`little-minds-art-draft-${profile.id}`);return {...v,profiles:profiles.length?profiles:initial.profiles,active:profiles[0]?.id||initial.active,records:v.records.filter(r=>r.child!==profile.id),drafts:v.drafts.filter(d=>d.child!==profile.id),savedArt:(v.savedArt ?? []).filter(a=>a.child!==profile.id),unfinished:(v.unfinished ?? []).filter(d=>d.child!==profile.id),trails:(v.trails ?? []).filter(t=>t.child!==profile.id),workspaces:(v.workspaces??[]).filter(w=>w.child!==profile.id)};});
          setEdit(null);setMessage('The selected profile and its learning data were removed from this browser.');
        }}>Remove this profile & learning data</button>
      </div>
      {edit && (
        <section className="edit-form">
          <h2>{edit === "new" ? "Welcome a new explorer" : "Edit learning settings"}</h2>
          <div className="form-grid">
            <label>
              First name or nickname
              <input aria-label="First name or nickname" value={name} maxLength={24} onChange={(e) => setName(e.target.value)} />
            </label>
            <label>
              Age
              <select
                aria-label="Age"
                value={age}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  setAge(n);
                  setStage(suggestedStage(n));
                }}
              >
                {[4, 5, 6, 7, 8, 9, 10,11,12,13,14,15,16].map((n) => (
                  <option key={n} value={n}>
                    {n} years
                  </option>
                ))}
              </select>
            </label>
            <label>
              Learning stage
              <select aria-label="Learning stage" value={stage} onChange={(e) => setStage(Number(e.target.value) as Stage)}>
                {stages.map((s, i) => (
                  <option key={s} value={i + 1}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Learning preference
              <select aria-label="Learning preference" value={preference} onChange={(e) => setPreference(e.target.value)}>
                {[
                  "A bit of everything",
                  "Visual objects",
                  "Stories & words",
                  "Real-life problems",
                ].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="controls">
            <button className="primary" onClick={save}>
              Save profile
            </button>
            <button className="secondary" onClick={() => setEdit(null)}>
              Cancel
            </button>
          </div>
        </section>
      )}
      {message && (
        <output className="feedback good">
          {message}
        </output>
      )}
      <section className="privacy-panel ai-settings"><ShieldCheck size={28}/><div><h2>Fern’s online help</h2><p>Optional AI help sends this learner’s stage, selected activity excerpt and typed question to the AI provider. Profiles, progress and artwork remain browser-local. Avoid names, addresses and other private information in questions or writing excerpts. Provider retention terms may apply; AI can make mistakes.</p><p>AI requests use the app owner’s gateway and may incur usage charges. This app limits anonymous requests to 40 per hour and 150 per day per server process; these reset on restart and are not a billing cap. The PIN and local consent setting are not secure authentication.</p><label className="ai-consent-control"><input aria-label="Allow online AI help for this learner" type="checkbox" checked={!!profile.aiAllowed} onChange={e=>{const allowed=e.target.checked;update(v=>({...v,profiles:v.profiles.map(p=>p.id===profile.id?{...p,aiAllowed:allowed}:p)}));}}/>I allow online AI help for {profile.name}</label><p>Off by default. Read-aloud, word practice and every learning activity work without online AI. No microphone capture or pronunciation scoring is used.</p></div></section>
      <section className="privacy-panel"><div><h2>External research and private work</h2><label><input aria-label="Allow curated external research" type="checkbox" checked={!!profile.researchAllowed} onChange={e=>{const allowed=e.target.checked;update(f=>({...f,profiles:f.profiles.map(p=>p.id===profile.id?{...p,researchAllowed:allowed}:p)}));}}/> Allow curated external research for {profile.name}</label><p>Off by default. External websites have their own privacy policies and navigation. Accompany younger learners. Journal text is not included in this progress view and is never analysed by AI, but is included in private family backups.</p><p>{(family.workspaces??[]).filter(w=>w.child===profile.id&&w.kind!=='journal').length} saved investigations, projects and essays. These show exploration, not mastery grades.</p></div></section>
      <section className="progress-panel"><h3>History & creativity</h3>{extraTopics.map(a=>{const r=records.filter(x=>x.topic===a.topic);return <div className="topic-row" key={a.id}><div><strong>{a.topic}</strong><small>{r.length} recorded attempts</small></div><span>{r.some(x=>x.kind==='creative')?'Creative work saved':assessment(r)}</span></div>;})}</section>
      <div className="section-title">
        <h2>{profile.name}’s learning picture</h2>
        <span className="muted">Based only on recorded activity</span>
      </div>
      <div className="summary-worlds">
        {["Maths", "English"].map((subject) => (
          <section className="progress-panel" key={subject}>
            <h3>{subject} world</h3>
            {activities
              .filter((a) => a.subject === subject)
              .map((a) => {
                const r = records.filter((x) => x.topic === a.topic);
                return (
                  <div className="topic-row" key={a.id}>
                    <div>
                      <strong>{a.topic}</strong>
                      <small>{r.length} recorded attempts</small>
                    </div>
                    <span className="status-label">
                      {r.some((x) => x.kind === "creative") ? "Creative work saved" : assessment(r)}
                    </span>
                  </div>
                );
              })}
          </section>
        ))}
      </div>
      <div className="section-title">
        <h2>A good next adventure</h2>
      </div>
      <p className="muted">Suggestions use the last eight recorded first attempts per topic, not retries or creative effort. They guide practice, not diagnose ability or certify mastery.</p>
      <div className="recommended-row">
        {recommendations(family.records, profile)
          .slice(0, 3)
          .map(({activity:a,reason}) => (
            <button key={a.id} className={`recommend ${a.color}`} onClick={() => onOpen(a.id)}>
              <strong>{a.title}</strong>
              <small>{reason}</small>
              <span>
                Explore {a.topic.toLowerCase()}
                <ArrowRight size={17} />
              </span>
            </button>
          ))}
      </div>
      <div className="section-title">
        <h2>Recent discoveries & topic checks</h2>
      </div>
      <div className="history-table">
        {records.length ? (
          records
            .slice(-20)
            .reverse()
            .map((r) => (
              <div className="history-row" key={r.id}>
                <div>
                  <strong>{r.topic}</strong>
                  <small>
                    {new Date(r.time).toLocaleString("en-GB")} · Level {r.level + 1}
                  </small>
                </div>
                <span>
                  {r.kind === "creative"
                    ? "Creative effort"
                    : r.kind === "test"
                      ? "Topic check"
                      : "Practice"}
                </span>
                <span className="status-label">
                  {r.kind === "creative"
                    ? "Saved"
                    : r.correct
                      ? r.firstTry
                        ? "First-try success"
                        : "Solved with practice"
                      : "Exploring with hints"}
                </span>
              </div>
            ))
        ) : (
          <div className="empty-state">
            No recorded activity yet. Learning starts with the first adventure.
          </div>
        )}
      </div>
      <div className="section-title">
        <h2>Adventure notebook</h2>
      </div>
      {creative.length ? (
        creative
          .slice()
          .reverse()
          .map((d, i) => (
            <details className="saved-story" key={i}>
              <summary>
                {d.title}
                <small>{new Date(d.time).toLocaleDateString("en-GB")}</small>
              </summary>
              <p>{d.text}</p>
            </details>
          ))
      ) : (
        <p className="muted">Saved stories and writing will appear here.</p>
      )}
      <section className="privacy-panel">
        <ShieldCheck size={30} />
        <div>
          <h3>Your family’s data stays here.</h3>
          <p>
            No child emails, adverts or public profiles. Profiles and progress are stored in this browser only; opted-in Fern questions and selected excerpts are processed online.
            Clearing site data removes progress. This is not cross-device or encrypted account
            storage.
          </p>
          <p>
            Learning content draws on primary English and Maths skills in England and hands-on
            exploration. It is not full National Curriculum coverage or accredited Montessori
            provision.
          </p>
          <a
            href="https://www.gov.uk/national-curriculum/key-stage-1-and-2"
            target="_blank"
            rel="noreferrer"
          >
            Curriculum reference
          </a>
          <div className="controls">
            <button className="secondary" onClick={exportData}>
              <Download size={17} />
              Export private backup
            </button>
            <label>
              Change PIN
              <input
                aria-label="New parent PIN"
                placeholder="4–8 digits"
                type="password"
                inputMode="numeric"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
              />
            </label>
            <button
              className="secondary"
              onClick={async () => {
                if (!/^\d{4,8}$/.test(pin)) {
                  setMessage("Use 4–8 digits for the new PIN.");
                  return;
                }
                try {
                  const hash = await pinHash(pin);
                  update((v) => ({ ...v, pin: hash }));
                  setPin("");
                  setMessage("Parent PIN changed.");
                } catch {
                  setMessage("Could not change the PIN in this browser.");
                }
              }}
            >
              Update PIN
            </button>
          </div>
          <BackupRestore family={family} update={update}/>
          <details className="source-credits"><summary>Learning sources & image credits</summary><p>Educational summaries are simplified, not a full curriculum. Images resized from Wikimedia Commons; original licences and attribution are linked below.</p>{[...wonders,...people].map(c=><p key={c.id}><strong>{c.title}</strong> — <a href={c.source} target="_blank" rel="noreferrer">Reference</a></p>)}{artWorks.map(c=><p key={c.id}><strong>{c.title}</strong> — <a href={c.source} target="_blank" rel="noreferrer">Artwork reference</a></p>)}{mediaCredits.map(c=><p key={c.image}><strong>{c.title}</strong> — {c.artist} · {c.license} · <a href={c.creditUrl} target="_blank" rel="noreferrer">Original image & licence</a></p>)}</details>
        </div>
      </section>
    </>
  );
}
