import { describe, expect, test } from 'bun:test';
import { assessment, levelFor, money, shuffle, type RecordEntry } from '../packages/web/src/web/lib/learning';
function entry(correct=true,firstTry=true,child='one',topic='Place value',kind:RecordEntry['kind']='practice'):RecordEntry {return {id:crypto.randomUUID(),child,topic,correct,firstTry,kind,time:new Date().toISOString(),level:0,stars:correct?5:0};}
describe('record-based learning logic',()=>{
 test('three first-try successes raise challenge, with an upper bound',()=>{
  expect(levelFor(Array.from({length:3},()=>entry()),'one','Place value')).toBe(1);
  expect(levelFor(Array.from({length:12},()=>entry()),'one','Place value')).toBe(2);
 });
 test('two missed attempts bring difficulty down; one miss does not',()=>{
  const successes=Array.from({length:6},()=>entry());
  expect(levelFor([...successes,entry(false)],'one','Place value')).toBe(2);
  expect(levelFor([...successes,entry(false),entry(false)],'one','Place value')).toBe(1);
  expect(levelFor([entry(false),entry(false)],'one','Place value')).toBe(0);
 });
 test('a hinted solution is not counted as a first-try streak',()=>{
  expect(levelFor([entry(),entry(),entry(true,false),entry()],'one','Place value')).toBe(0);
 });
 test('progress is independent per child and topic, and creative effort is not mastery',()=>{
  const records=[...Array.from({length:3},()=>entry(true,true,'two')),...Array.from({length:3},()=>entry(true,true,'one','Money')),...Array.from({length:3},()=>entry(true,true,'one','Place value','creative'))];
  expect(levelFor(records,'one','Place value')).toBe(0);
 });
 test('summaries require enough evidence and do not declare permanent mastery',()=>{
  expect(assessment([])).toBe('Not explored yet');
  expect(assessment([entry()])).toBe('Getting started');
  expect(assessment(Array.from({length:5},()=>entry()))).toBe('Growing confidence');
  expect(assessment(Array.from({length:5},()=>entry(false)))).toBe('More practice recommended');
 });
 test('integer pence format exact UK currency; shuffled duplicate tiles are retained',()=>{
  expect(money(875)).toBe('£8.75');expect(money(80)).toBe('£0.80');
  expect(shuffle(['e','e','b']).sort()).toEqual(['b','e','e']);
 });
});