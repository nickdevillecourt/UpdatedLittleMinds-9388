import { useState } from 'react';
import { Check, RotateCcw, Volume2, Search } from 'lucide-react';
import { rand, shuffle, type Stage } from '../lib/learning';
import { PhonicsPicture } from './art';

export function bondQuestion(stage: Stage, level: number) {
  const total = stage === 1 ? (level ? 10 : 5) : stage === 2 ? (level ? 20 : 10) : [20,50,100][level]!;
  const scale = total >= 50 ? total/10 : 1;
  const slots = total/scale;
  const known = rand(1,slots-1)*scale;
  return {total, scale, slots, known};
}
export const soundWords = [
  [
    {word:'sun',edge:'beginning',sound:'s',art:'sun',choices:['s','m','t','p']},
    {word:'map',edge:'ending',sound:'p',art:'map',choices:['p','s','m','t']},
    {word:'dog',edge:'beginning',sound:'d',art:'dog',choices:['d','s','m','t']},
    {word:'cat',edge:'ending',sound:'t',art:'cat',choices:['t','s','m','p']},
  ],
  [
    {word:'ship',edge:'beginning',sound:'sh',art:'ship',choices:['sh','ch','th','m']},
    {word:'fish',edge:'ending',sound:'sh',art:'fish',choices:['sh','ch','th','p']},
    {word:'ring',edge:'ending',sound:'ng',art:'book',choices:['ng','sh','th','t']},
    {word:'chin',edge:'beginning',sound:'ch',art:'book',choices:['ch','sh','th','m']},
  ],
  [
    {word:'teeth',edge:'ending',sound:'th',art:'book',choices:['th','sh','ch','ng']},
    {word:'duck',edge:'ending',sound:'ck',art:'book',choices:['ck','sh','th','ng']},
    {word:'shop',edge:'beginning',sound:'sh',art:'book',choices:['sh','ch','th','ng']},
    {word:'sing',edge:'ending',sound:'ng',art:'book',choices:['ng','sh','ch','th']},
  ],
] as const;
type Props = { stage: Stage; level: number; success: boolean; check: (correct:boolean,hint:string)=>void };
export function TenFrame({stage,level,success,check}: Props) {
  const [q] = useState(()=>bondQuestion(stage,level));
  const [selected,setSelected] = useState<number[]>([]);
  const knownCount = q.known/q.scale;
  const added = selected.length*q.scale;
  return <>
    <h2>{q.known} and what make {q.total}?</h2>
    <p>1. Count the blue counters. 2. Tap empty spaces to plant green counters. 3. Check your missing part.</p>
    <div className="frame-legend"><span>Blue: the part we know</span><span>Green: your missing part</span></div>
    <p className="small">Each counter represents {q.scale}.{q.scale > 1 ? ' Count in equal steps, not ones.' : ' Fill the frame to see the whole.'}</p>
    <div className="ten-frames">
      {Array.from({length:Math.ceil(q.slots/10)},(_,frame)=><div className="ten-frame" key={frame} aria-label={`Frame ${frame+1}`}>
        {Array.from({length:Math.min(10,q.slots-frame*10)},(_,i)=>{
          const slot=frame*10+i;
          return slot < knownCount ? <span className="frame-cell known-counter" key={slot}><span>{q.scale}</span></span> :
            <button className={`frame-cell ${selected.includes(slot)?'planted':''}`} key={slot} aria-label={`${selected.includes(slot)?'Remove':'Plant'} counter in space ${slot+1}`} aria-pressed={selected.includes(slot)} disabled={success} onClick={()=>setSelected(v=>v.includes(slot)?v.filter(n=>n!==slot):[...v,slot])}><span>{selected.includes(slot)?q.scale:'+'}</span></button>;
        })}
      </div>)}
    </div>
    <div className="bond-model" aria-label="Number bond"><strong>Whole: {q.total}</strong><div><span>Known part: {q.known}</span><span>Your part: {added}</span></div></div>
    <output className="equation">{q.known} + {added} = {q.known+added}</output>
    <div className="controls">
      <button className="secondary" disabled={success || !selected.length} onClick={()=>setSelected([])}><RotateCcw size={18}/>Clear green counters</button>
      <button className="primary" disabled={success} onClick={()=>check(q.known+added===q.total,`The whole is ${q.total}. Keep the ${q.known} blue part, and fill every empty space. Each new counter adds ${q.scale}.`)}><Check size={19}/>Check my number bond</button>
    </div>
  </>;
}
export function SoundDetective({stage,level,success,check}: Props) {
  const [q] = useState(()=>{
    const bank=soundWords[Math.min(2,stage-1)]!;
    return bank[rand(0, Math.min(bank.length-1,1+level))]!;
  });
  const [options] = useState(()=>shuffle(q.choices));
  const [selected,setSelected] = useState('');
  const [hint,setHint] = useState(false);
  function listen() {
    if ('speechSynthesis' in window) { speechSynthesis.cancel(); const voice=new SpeechSynthesisUtterance(q.word); voice.lang='en-GB'; voice.rate=.7; speechSynthesis.speak(voice); }
  }
  return <>
    <h2>Find the {q.edge} sound in “{q.word}”.</h2>
    <p>1. Say the whole word with a grown-up, or use read-aloud. 2. Listen at the {q.edge === 'beginning'?'start':'end'}. 3. Choose the letters that show that sound.</p>
    <div className="sound-word">{q.art === 'book' || q.art === 'fish' ? <Search size={48} aria-hidden="true"/> : <PhonicsPicture kind={q.art}/>}<strong>{q.word}</strong></div>
    <button className="secondary" onClick={listen}><Volume2 size={19}/>Hear the whole word</button>
    <div className="sound-choices" aria-label="Sound choices">{options.map(option=><button className={`secondary ${selected===option?'selected':''}`} key={option} aria-pressed={selected===option} disabled={success} onClick={()=>setSelected(option)}>{option}</button>)}</div>
    <div className="controls"><button className="primary" disabled={success || !selected} onClick={()=>{ const correct=selected===q.sound; if(!correct)setHint(true); check(correct,`Say “${q.word}” slowly. Its ${q.edge} sound is shown by “${q.sound}”. ${q.sound.length>1?'These two letters work together as one sound.':''}`); }}><Check size={19}/>Check my sound</button></div>
    {hint && <p className="sound-clue">Word clue: {q.edge==='beginning'?<><strong>{q.sound}</strong>{q.word.slice(q.sound.length)}</>:<>{q.word.slice(0,-q.sound.length)}<strong>{q.sound}</strong></>}. Listen to that part.</p>}
    <p className="small">Read-aloud speaks whole words, not isolated phonemes. It’s optional: a grown-up can say the word. Two letters such as “sh” can represent one sound.</p>
  </>;
}