import { describe, expect, test } from 'bun:test';
import { initial, parseBackup, validateFamily, storyDefaults, type Family, type SavedArt } from '../packages/web/src/web/lib/learning';
import { wonders, people, artWorks, extraTopics } from '../packages/web/src/web/lib/education';
import { mediaCredits } from '../packages/web/src/web/lib/media-credits';
import { fernInstructions, needsRedirect, scrubPersonal } from '../packages/web/src/api/agent/fern-policy';
import { speechChunks } from '../packages/web/src/web/components/speech';
const art:SavedArt={id:'drawing',child:initial.active,title:'Original art',time:'2026-11-13T12:00:00Z',strokes:[{color:'#244d3d',width:3,fill:'#d8795d',points:[[0,0],[800,500],[0,0]]}]};
describe('expanded educational content',()=>{
 test('all named destinations and figures have sourced images, facts and three valid quizzes',()=>{
  expect(wonders.length).toBe(10);expect(people.length).toBe(16);
  for(const c of [...wonders,...people]){expect(c.story.length).toBeGreaterThan(100);expect(c.facts.length).toBeGreaterThanOrEqual(3);expect(c.source).toMatch(/^https:/);expect(c.questions.length).toBe(3);expect(mediaCredits.some(m=>m.image===c.image)).toBe(true);expect(Bun.file('packages/web/public'+c.image).size).toBeGreaterThan(5000);for(const q of c.questions){expect(q.choices.length).toBe(3);expect(new Set(q.choices).size).toBe(3);expect(q.choices[q.answer]).toBeDefined();expect(q.explanation.length).toBeGreaterThan(15);}}
 });
 test('historical uncertainty and affected communities are not erased',()=>{
  expect(wonders.find(c=>c.id==='hanging-gardens-of-babylon')!.story).toContain('no definite archaeological evidence');
  expect(wonders.find(c=>c.id==='machu-picchu')!.story).toContain('Local people');
  expect(people.find(c=>c.id==='christopher-columbus')!.story).toContain('Indigenous');
  expect(people.find(c=>c.id==='julius-caesar')!.story).toContain('not the first Roman emperor');
 });
 test('artist and style choices are unique and have licensed images',()=>{expect(new Set(artWorks.map(a=>a.artist)).size).toBe(4);expect(new Set(artWorks.map(a=>a.style)).size).toBe(4);for(const a of artWorks)expect(mediaCredits.some(m=>m.image===a.image)).toBe(true);});
});
describe('backwards-compatible art, themes and AI settings',()=>{
 test('round-trip preserves consent, theme, new records and vector artwork',()=>{const f:Family={...structuredClone(initial),savedArt:[art],unfinished:[{child:initial.active,kind:'story',text:'My voice',plan:'My plan',story:storyDefaults,writingTask:0,time:art.time,theme:'Mystery'}]};f.profiles[0]!.aiAllowed=true;f.records=extraTopics.map((a,i)=>({id:String(i),child:initial.active,topic:a.topic,correct:true,firstTry:true,time:art.time,kind:a.id==='art-studio'?'creative':'practice',level:1,stars:5}));expect(parseBackup(JSON.stringify(f))).toEqual({...f,trails:[]});});
 test('invalid art references, duplicate IDs and unsafe SVG values are rejected',()=>{for(const change of [(a:SavedArt)=>{a.child='foreign'},(a:SavedArt)=>{a.strokes[0]!.color='url(javascript:bad)'},(a:SavedArt)=>{a.strokes[0]!.points=[[801,0]]},(a:SavedArt)=>{a.strokes[0]!.width=100},(a:SavedArt)=>{a.strokes[0]!.fill='red'}]){const f={...structuredClone(initial),savedArt:[structuredClone(art)]};change(f.savedArt[0]!);expect(()=>validateFamily(f)).toThrow();}expect(()=>validateFamily({...initial,savedArt:[art,art]})).toThrow();});
 test('bounded artwork and malformed consent fail rather than rendering unsafe data',()=>{expect(()=>validateFamily({...initial,savedArt:Array.from({length:101},(_,i)=>({...art,id:String(i)}))})).toThrow();expect(()=>validateFamily({...initial,savedArt:[{...art,strokes:Array(301).fill(art.strokes[0])}]})).toThrow();expect(()=>validateFamily({...initial,profiles:[{...initial.profiles[0],aiAllowed:'yes'}]})).toThrow();});
});
describe('speech integrity and Fern policy',()=>{
 test('speech chunking loses no characters even for long unbroken words',()=>{for(const text of ['hello','word '.repeat(500),'x'.repeat(1200)]){const chunks=speechChunks(text);expect(chunks.join('')).toBe(text);expect(chunks.every(c=>c.length<=250)).toBe(true);}});
 test('obvious unsafe requests redirect and personal tokens are minimised',()=>{for(const q of ['make a bomb','my credit card','send nudes','my home address'])expect(needsRedirect(q)).toBe(true);expect(needsRedirect('How did Caesar change Rome?')).toBe(false);expect(scrubPersonal('email me test@example.com or +44 1234 123456')).not.toContain('test@example.com');expect(scrubPersonal('+44 1234 123456')).toContain('[long number removed]');});
 test('policy is hint-first, treats excerpts as untrusted, and prohibits scoring and rewriting',()=>{expect(fernInstructions).toContain('UNTRUSTED DATA');expect(fernInstructions).toContain('do not give its numerical answer');expect(fernInstructions).toContain('Do not write the whole story');expect(fernInstructions).toContain('no microphone is connected');});
});