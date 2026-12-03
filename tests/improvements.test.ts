import { describe, expect, test } from 'bun:test';
import { initial, parseBackup, validateFamily, storyDefaults, type Family, type RecordEntry } from '../packages/web/src/web/lib/learning';
import { makeTrail, recommendations } from '../packages/web/src/web/lib/recommendations';
import { bondQuestion, soundWords } from '../packages/web/src/web/components/discovery-games';
const profile = initial.profiles[0]!;
const now = new Date('2026-11-11T12:00:00Z');
function record(topic:string, correct:boolean, firstTry=true, days=0, child=profile.id): RecordEntry {
 return { id:crypto.randomUUID(),child,topic,correct,firstTry,kind:'practice',level:0,stars:correct?5:0,time:new Date(now.getTime()-days*86400000).toISOString() };
}
const clone = () => structuredClone(initial);
describe('safe browser-family backups',()=>{
 test('legacy backups migrate without dropping profiles, progress, creations or PIN',()=>{
  const f=clone(); delete f.schemaVersion; f.pin='a'.repeat(64);f.records=[record('Money',true)];f.drafts=[{child:profile.id,kind:'story',title:'My story',text:'Original text',time:now.toISOString()}];
  const migrated=parseBackup(JSON.stringify(f));expect(migrated.profiles).toEqual(f.profiles);expect(migrated.records).toEqual(f.records);expect(migrated.drafts).toEqual(f.drafts);expect(migrated.pin).toBe(f.pin);expect(migrated.unfinished).toEqual([]);
 });
 test('unfinished selections and a balanced trail roundtrip',()=>{
  const f=clone(); f.unfinished=[{child:profile.id,kind:'writing',text:'A beginning',plan:'A plan',story:storyDefaults,writingTask:1,time:now.toISOString()}];f.trails=[makeTrail(f,profile,now)];expect(parseBackup(JSON.stringify(f))).toEqual(f);
 });
 test('foreign child references, duplicate IDs and invalid active profiles are rejected',()=>{
  const f=clone();f.records=[record('Money',true,true,0,'unknown')];expect(()=>validateFamily(f)).toThrow();
  f.records=[];f.active='unknown';expect(()=>validateFamily(f)).toThrow();f.active=profile.id;f.profiles.push(profile);expect(()=>validateFamily(f)).toThrow();
 });
 test('invalid enums, unsafe numbers, malformed PINs and unbounded text are rejected',()=>{
  for(const alter of [ (f:Family)=>{f.profiles[0]!.stage=6 as never;},(f:Family)=>{f.pin='1234';},(f:Family)=>{f.records=[{...record('Money',true),stars:99}];},(f:Family)=>{f.records=[{...record('Alien topic',true)}];},(f:Family)=>{f.drafts=[{child:profile.id,kind:'story',title:'x',text:'x'.repeat(100001),time:now.toISOString()}];} ]){const f=clone();alter(f);expect(()=>validateFamily(f)).toThrow();}
 });
 test('malformed JSON, oversized backups and malformed unfinished records are rejected',()=>{
  expect(()=>parseBackup('{bad')).toThrow('not valid JSON');expect(()=>parseBackup(' '.repeat(5*1024*1024+1))).toThrow('too large');
  const f=clone();f.unfinished=[{child:'foreign',kind:'writing',text:'',plan:'',story:storyDefaults,writingTask:0,time:now.toISOString()}];expect(()=>validateFamily(f)).toThrow();
 });
});
describe('evidence-based suggestions and open daily trails',()=>{
 test('recent difficulty outranks least-played topics; retries do not dilute first-attempt evidence',()=>{
  const old=Array.from({length:30},()=>record('Money',true,true,30));
  const recent=[record('Money',false),record('Money',false),record('Money',true,false),record('Money',true,false)];
  const ranked=recommendations([...old,...recent],profile,now.getTime());expect(ranked[0]!.activity.id).toBe('market');expect(ranked[0]!.reason).toContain('6 of the last 8 first attempts');
 });
 test('small samples, child isolation and spaced revision have explicit reasons',()=>{
  const r=[record('Addition & subtraction',false),record('Money',false,true,0,'someone-else')];
  const ranked=recommendations(r,profile,now.getTime());expect(ranked[0]!.activity.id).toBe('numberline');expect(ranked[0]!.reason).toContain('small sample');expect(ranked.find(r=>r.activity.id==='market')!.reason).toContain('Not explored');
  const spaced=recommendations([record('Money',true,true,20)],profile,now.getTime());expect(spaced.find(r=>r.activity.id==='market')!.reason).toContain('20 days ago');
 });
 test('each stage gets distinct maths, noncreative English and creative stops; latest creation alternates',()=>{
  for(const stage of [1,2,3,4,5] as const){const p={...profile,stage};const f=clone();const t=makeTrail(f,p,now);expect(new Set(t.stops).size).toBe(3);expect(t.stops[2]).toBe('story');expect(t.stage).toBe(stage);}
  const f=clone();f.drafts=[{child:profile.id,kind:'story',title:'x',text:'x',time:now.toISOString()}];expect(makeTrail(f,profile,now).stops[2]).toBe('writing');
 });
});
describe('new discovery content',()=>{
 test('all stage/level bonds have bounded, nonzero complementary parts and exact counter values',()=>{
  for(const stage of [1,2,3,4,5] as const)for(const level of [0,1,2])for(let i=0;i<30;i++){const q=bondQuestion(stage,level);expect(q.known).toBeGreaterThan(0);expect(q.known).toBeLessThan(q.total);expect(q.known%q.scale).toBe(0);expect(q.slots*q.scale).toBe(q.total);expect(q.slots).toBeLessThanOrEqual(20);}
 });
 test('sound answers match actual word edges with unique distractors',()=>{
  for(const bank of soundWords)for(const q of bank){expect(q.edge==='beginning'?q.word.startsWith(q.sound):q.word.endsWith(q.sound)).toBe(true);expect(q.choices).toContain(q.sound);expect(new Set(q.choices).size).toBe(4);}
 });
});