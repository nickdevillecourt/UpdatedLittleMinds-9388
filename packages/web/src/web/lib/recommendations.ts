import { activitiesForStage, type Family, type Profile, type RecordEntry, type Trail } from './learning';

export function localDay(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}
export function recommendations(records: RecordEntry[], profile: Profile, now = Date.now()) {
  return activitiesForStage(profile.stage).map(activity => {
    const creative = activity.id === 'story' || activity.id === 'writing';
    const all = records.filter(r => r.child === profile.id && r.topic === activity.topic && (r.stage === undefined || r.stage === profile.stage));
    // Only first attempts: a missed question's subsequent retries are not separate evidence.
    const recent = all.filter(r => r.kind !== 'creative' && r.firstTry).sort((a,b) => Date.parse(a.time)-Date.parse(b.time)).slice(-8);
    const wins = recent.filter(r => r.correct).length;
    const days = all.length ? Math.max(0, Math.floor((now - Math.max(...all.map(r => Date.parse(r.time))))/86400000)) : 0;
    const pref = profile.preference === 'Stories & words' ? activity.subject === 'English' : profile.preference === 'Real-life problems' ? activity.id === 'market' : profile.preference === 'Visual objects' ? ['numbers','bonds','groups','fractions'].includes(activity.id) : false;
    let priority = 0, reason = 'Make room for your own ideas.';
    if (!creative) {
      if (!recent.length) { priority = 40; reason = 'Not explored yet — try a first discovery.'; }
      else if (wins/recent.length < .8) {
        priority = 80 + (1-wins/recent.length)*20;
        reason = `${wins} of the last ${recent.length} first attempts succeeded. Revisit with hands-on practice.${recent.length < 5 ? ' This is a small sample, not a firm judgement.' : ''}`;
      } else {
        priority = 20 + Math.min(days, 30);
        reason = `${wins} of the last ${recent.length} first attempts succeeded.${days >= 3 ? ` Last explored ${days} days ago — see what you remember.` : ' Try a fresh example to keep building confidence.'}${recent.length < 5 ? ' Still a small sample.' : ''}`;
      }
    }
    return { activity, reason, priority: priority + (pref ? 2 : 0) };
  }).sort((a,b) => b.priority-a.priority);
}
export function makeTrail(family: Family, profile: Profile, date = new Date()): Trail {
  const ranked = recommendations(family.records, profile, date.getTime());
  const maths = ranked.find(r => r.activity.subject === 'Maths')!.activity.id;
  const english = ranked.find(r => r.activity.subject === 'English' && !['story','writing'].includes(r.activity.id))!.activity.id;
  const lastCreative = family.drafts.filter(d => d.child === profile.id).sort((a,b) => Date.parse(b.time)-Date.parse(a.time))[0];
  return { child: profile.id, stage: profile.stage, day: localDay(date), stops: [maths, english, lastCreative?.kind === 'story' ? 'writing' : 'story'] };
}