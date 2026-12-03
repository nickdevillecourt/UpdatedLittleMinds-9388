import { investigations, labStages } from "./investigations";
import { extraTopics } from './education';
import { stageNames } from './stages';
export type Stage = 1 | 2 | 3 | 4 | 5;
export type Profile = {
  id: string;
  name: string;
  age: number;
  stage: Stage;
  avatar: number;
  preference: string;
  aiAllowed?: boolean;
  researchAllowed?: boolean;
};
export type RecordEntry = {
  id: string;
  child: string;
  topic: string;
  correct: boolean;
  firstTry: boolean;
  time: string;
  kind: "practice" | "test" | "creative";
  level: number;
  stars: number;
  stage?: Stage;
};
export type Draft = { child: string; kind: string; title: string; text: string; time: string };
export const storyDefaults = {
  character: "a curious fox", setting: "an enchanted woodland", problem: "a missing treasure map",
  helper: "a kind owl", clue: "a tiny golden key", ending: "everyone finds a new friend",
};
export type Unfinished = {
  child: string; kind: "story" | "writing"; text: string; plan: string;
  writingTask: number; story: typeof storyDefaults; time: string;
  theme?: string;
};
export type ArtStroke = {color:string;width:number;points:[number,number][];fill?:string};
export type SavedArt = {id:string;child:string;title:string;time:string;strokes:ArtStroke[]};
export type Trail = { child: string; day: string; stage: Stage; stops: ActivityId[] };
export type Workspace = {id:string;child:string;kind:string;title:string;time:string;stage:Stage;fields:Record<string,string>;favourite:boolean;tags:string;sketch:[number,number][]};
export type Family = {
  schemaVersion?: number;
  profiles: Profile[];
  active: string;
  records: RecordEntry[];
  drafts: Draft[];
  pin: string | null;
  unfinished?: Unfinished[];
  trails?: Trail[];
  savedArt?: SavedArt[];
  workspaces?: Workspace[];
};
export const STORAGE = "little-minds-family-v1";
export const initial: Family = {
  schemaVersion: 2,
  profiles: [
    {
      id: "explorer",
      name: "Explorer",
      age: 6,
      stage: 2,
      avatar: 0,
      preference: "A bit of everything",
    },
  ],
  active: "explorer",
  records: [],
  drafts: [],
  pin: null,
};
export function loadFamily(): Family {
  try {
    const raw = localStorage.getItem(STORAGE);
    if (!raw) return initial;
    const parsed = validateFamily(JSON.parse(raw));
    if (parsed.schemaVersion !== 2) {
      if (!localStorage.getItem(`${STORAGE}-recovery`)) localStorage.setItem(`${STORAGE}-recovery`, raw);
      const migrated = {...parsed, schemaVersion: 2};
      localStorage.setItem(STORAGE, JSON.stringify(migrated));
      return migrated;
    }
    return parsed;
  } catch (error) {
    storageBlocked = true;
    storageFailure = error instanceof Error ? error.message : 'Stored family could not be read.';
  }
  return structuredClone(initial);
}
export let storageBlocked = false;
export let storageFailure = '';
export function allowStorageAfterRestore(){storageBlocked=false;storageFailure='';}
export const stages = stageNames;
const legacyActivities = [
  {
    id: "numbers",
    title: "Number Builder",
    subject: "Maths",
    topic: "Place value",
    desc: "Small blocks. Big discoveries.",
    color: "peach",
    icon: "blocks",
    min: 1,
  },
  {
    id: "patterns",
    title: "Number Detective",
    subject: "Maths",
    topic: "Number patterns",
    desc: "Follow the clues. Find the pattern.",
    color: "mint",
    icon: "search",
    min: 1,
  },
  {
    id: "tricks",
    title: "Maths Made Easier",
    subject: "Maths",
    topic: "Mental maths",
    desc: "Break it down. Make it click.",
    color: "yellow",
    icon: "sparkles",
    min: 1,
  },
  {
    id: "numberline",
    title: "Number Line Adventure",
    subject: "Maths",
    topic: "Addition & subtraction",
    desc: "Little jumps, forward and back.",
    color: "mint",
    icon: "search",
    min: 1,
  },
  {
    id: "groups",
    title: "Groups & Sharing",
    subject: "Maths",
    topic: "Multiplication & division",
    desc: "Build groups and share fairly.",
    color: "blue",
    icon: "groups",
    min: 2,
  },
  {
    id: "market",
    title: "Little Supermarket",
    subject: "Maths",
    topic: "Money",
    desc: "Fill your basket. Mind your budget.",
    color: "peach",
    icon: "basket",
    min: 1,
  },
  {
    id: "fractions",
    title: "Fraction Kitchen",
    subject: "Maths",
    topic: "Fractions",
    desc: "A delicious way to learn fractions.",
    color: "pink",
    icon: "pizza",
    min: 2,
  },
  {
    id: "phonics",
    title: "Word Woodland",
    subject: "English",
    topic: "Phonics & spelling",
    desc: "Little sounds become big words.",
    color: "lilac",
    icon: "letters",
    min: 1,
  },
  {
    id: "bonds", title: "Ten-Frame Garden", subject: "Maths", topic: "Number bonds",
    desc: "Plant counters. Find the missing part.", color: "mint", icon: "blocks", min: 1,
  },
  {
    id: "sounds", title: "Sound Detective", subject: "English", topic: "Beginning & ending sounds",
    desc: "Listen to a word. Find its edge sound.", color: "lilac", icon: "search", min: 1,
  },
  {
    id: "reading",
    title: "Reading Adventures",
    subject: "English",
    topic: "Reading comprehension",
    desc: "Every story has a new discovery.",
    color: "blue",
    icon: "book",
    min: 1,
  },
  {
    id: "story",
    title: "Story Creator",
    subject: "English",
    topic: "Creative storytelling",
    desc: "Your characters. Your adventure.",
    color: "pink",
    icon: "story",
    min: 1,
  },
  {
    id: "writing",
    title: "Writing Studio",
    subject: "English",
    topic: "Creative writing",
    desc: "Turn your wonderful ideas into words.",
    color: "yellow",
    icon: "pencil",
    min: 1,
  },
] as const;
export const activities = [...legacyActivities, ...investigations.map(([id, subject, title, desc]) => ({
  id, subject, title, desc, topic: `Lab: ${title}`, icon: "search" as const,
  color: "mint" as const, min: labStages[id],
}))] as const;
export type ActivityId = (typeof activities)[number]["id"];
const gameLineup: Record<Stage, readonly ActivityId[]> = {
  1: ["numbers", "bonds", "phonics", "sounds"],
  2: ["numberline", "groups", "market", "reading"],
  3: ["patterns", "tricks", "fractions"],
  4: [],
  5: [],
};
export function activitiesForStage(stage: Stage) {
  return activities.filter((a) => a.id === "story" || a.id === "writing" || gameLineup[stage].includes(a.id) || labStages[a.id as keyof typeof labStages] === stage);
}
export function levelFor(records: RecordEntry[], child: string, topic: string, stage?: Stage) {
  const r = records.filter((x) => x.child === child && x.topic === topic && x.kind !== "creative" && (stage === undefined || x.stage === undefined || x.stage === stage));
  let level = 0,
    streak = 0,
    misses = 0;
  for (const x of r) {
    if (x.correct && x.firstTry) {
      streak++;
      misses = 0;
      if (streak === 3) {
        level = Math.min(2, level + 1);
        streak = 0;
      }
    } else if (!x.correct) {
      misses++;
      streak = 0;
      if (misses === 2) {
        level = Math.max(0, level - 1);
        misses = 0;
      }
    } else {
      streak = 0;
      misses = 0;
    }
  }
  return level;
}
export function assessment(records: RecordEntry[]) {
  const r = records.filter((x) => x.kind !== "creative");
  if (!r.length) return "Not explored yet";
  if (r.length < 5) return "Getting started";
  const ratio = r.filter((x) => x.correct && x.firstTry).length / r.length;
  return ratio >= 0.8
    ? "Growing confidence"
    : ratio >= 0.5
      ? "Developing"
      : "More practice recommended";
}
export function money(pence: number) {
  return `£${(pence / 100).toFixed(2)}`;
}
export function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
export function shuffle<T>(arr: readonly T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(0, i);
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
export async function pinHash(pin: string) {
  const buffer = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`little-minds:${pin}`),
  );
  return [...new Uint8Array(buffer)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
export const MAX_BACKUP_BYTES = 5 * 1024 * 1024;
export function validateFamily(value: unknown): Family {
  const fail = (): never => { throw new Error("This is not a valid Little Minds backup. No data has been changed."); };
  const obj = (v: unknown): Record<string, unknown> => v !== null && typeof v === "object" && !Array.isArray(v) ? v as Record<string, unknown> : fail();
  const str = (v: unknown, max: number, nonempty = false): string => typeof v === "string" && v.length <= max && (!nonempty || !!v.trim()) ? v : fail();
  const num = (v: unknown, min: number, max: number): number => typeof v === "number" && Number.isInteger(v) && v >= min && v <= max ? v : fail();
  const bool = (v: unknown): boolean => typeof v === "boolean" ? v : fail();
  const arr = (v: unknown, max: number): unknown[] => Array.isArray(v) && v.length <= max ? v : fail();
  const time = (v: unknown): string => { const t = str(v, 40, true); return Number.isFinite(Date.parse(t)) ? t : fail(); };
  const f = obj(value);
  if(f.schemaVersion !== undefined && f.schemaVersion !== 2) fail();
  const profiles: Profile[] = arr(f.profiles, 50).map(v => {
    const p = obj(v);
    return { id: str(p.id, 100, true), name: str(p.name, 24, true), age: num(p.age, 4, 16), stage: num(p.stage, 1, 5) as Stage, avatar: num(p.avatar, 0, 3), preference: str(p.preference, 100, true), ...(p.aiAllowed===undefined ? {} : {aiAllowed:bool(p.aiAllowed)}), ...(p.researchAllowed===undefined?{}:{researchAllowed:bool(p.researchAllowed)}) };
  });
  const ids = new Set(profiles.map(p => p.id));
  if (!profiles.length || ids.size !== profiles.length) fail();
  const child = (v: unknown): string => { const id = str(v, 100, true); return ids.has(id) ? id : fail(); };
  const topics = new Set<string>([...activities.map(a => a.topic),...extraTopics.map(a=>a.topic)]);
  const records: RecordEntry[] = arr(f.records, 50000).map(v => {
    const r = obj(v); const topic = str(r.topic, 100, true);
    if (!topics.has(topic) || !["practice", "test", "creative"].includes(String(r.kind))) fail();
    return { id: str(r.id, 100, true), child: child(r.child), topic, correct: bool(r.correct), firstTry: bool(r.firstTry), time: time(r.time), kind: r.kind as RecordEntry["kind"], level: num(r.level, 0, 2), stars: num(r.stars, 0, 5), ...(r.stage===undefined?{}:{stage:num(r.stage,1,5) as Stage}) };
  });
  if (new Set(records.map(r => r.id)).size !== records.length) fail();
  const creativeKind = (v: unknown): "story" | "writing" => v === "story" || v === "writing" ? v : fail();
  const drafts: Draft[] = arr(f.drafts, 5000).map(v => { const d = obj(v); return { child: child(d.child), kind: creativeKind(d.kind), title: str(d.title, 500, true), text: str(d.text, 100000), time: time(d.time) }; });
  const unfinished: Unfinished[] = arr(f.unfinished ?? [], 100).map(v => {
    const d = obj(v), s = obj(d.story);
    const story = Object.fromEntries(Object.keys(storyDefaults).map(k => [k, str(s[k], 200, true)])) as typeof storyDefaults;
    return { child: child(d.child), kind: creativeKind(d.kind), text: str(d.text, 100000), plan: str(d.plan, 10000), writingTask: num(d.writingTask, 0, 9), story, time: time(d.time), ...(d.theme===undefined ? {} : {theme:str(d.theme,100)}) };
  });
  if (new Set(unfinished.map(d => `${d.child}:${d.kind}`)).size !== unfinished.length) fail();
  const trails: Trail[] = arr(f.trails ?? [], 50).map(v => {
    const t = obj(v), day = str(t.day, 10), stage = num(t.stage, 1, 5) as Stage;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Number.isFinite(Date.parse(day))) fail();
    const stops = arr(t.stops, 3).map(v => {
      const a = activities.find(a => a.id === v && a.min <= stage); return a ? a.id : fail();
    });
    if (stops.length !== 3 || new Set(stops).size !== 3) fail();
    return { child: child(t.child), day, stage, stops };
  });
  if (new Set(trails.map(t => t.child)).size !== trails.length) fail();
  const pin = f.pin === null ? null : str(f.pin, 64);
  if (pin !== null && !/^[a-f0-9]{64}$/.test(pin)) fail();
  const savedArt:SavedArt[] = arr(f.savedArt ?? [],100).map(v=>{
    const a=obj(v);
    const colour=(v:unknown)=>{const c=str(v,7);return /^#[a-f0-9]{6}$/i.test(c)?c:fail();};
    const strokes:ArtStroke[]=arr(a.strokes,300).map(v=>{const s=obj(v);const points=arr(s.points,2000).map(v=>{const p=arr(v,2);if(p.length!==2)fail();return [num(p[0],0,800),num(p[1],0,500)] as [number,number];});return {color:colour(s.color),width:num(s.width,1,40),points,...(s.fill===undefined?{}:{fill:colour(s.fill)})};});
    return {id:str(a.id,100,true),child:child(a.child),title:str(a.title,100,true),time:time(a.time),strokes};
  });
  if(new Set(savedArt.map(a=>a.id)).size!==savedArt.length)fail();
  const workspaces:Workspace[]=arr(f.workspaces??[],5000).map(v=>{const w=obj(v);const fields=obj(w.fields);if(Object.keys(fields).length>40)fail();return {id:str(w.id,100,true),child:child(w.child),kind:str(w.kind,100,true),title:str(w.title,200,true),time:time(w.time),stage:num(w.stage,1,5) as Stage,fields:Object.fromEntries(Object.entries(fields).map(([k,v])=>[str(k,100,true),str(v,100000)])),favourite:bool(w.favourite),tags:str(w.tags,500),sketch:arr(w.sketch,2000).map(v=>{const p=arr(v,2);if(p.length!==2)fail();return [num(p[0],0,800),num(p[1],0,500)] as [number,number];})};});
  if(new Set(workspaces.map(w=>w.id)).size!==workspaces.length)fail();
  return { profiles, active: child(f.active), records, drafts, pin, unfinished, trails, ...(f.savedArt===undefined?{}:{savedArt}), ...(f.schemaVersion===undefined?{}:{schemaVersion:2}), ...(f.workspaces===undefined?{}:{workspaces}) };
}
export function parseBackup(text: string): Family {
  if (new TextEncoder().encode(text).length > MAX_BACKUP_BYTES) throw new Error("Backup is too large. The limit is 5 MB. No data has been changed.");
  try { return validateFamily(JSON.parse(text)); }
  catch (error) { if (error instanceof SyntaxError) throw new Error("The file is not valid JSON. No data has been changed."); throw error; }
}
