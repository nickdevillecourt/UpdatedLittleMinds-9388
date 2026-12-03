import { expect, test } from 'bun:test';
import { activities, activitiesForStage, initial, levelFor, parseBackup } from '../packages/web/src/web/lib/learning';
import { contrastRatio } from '../packages/web/src/web/components/age-challenges';
import { dissolvedMass, orbitalPeriod, punnett, wallArea } from '../packages/web/src/web/components/investigation-studio';
import { suggestedStage } from '../packages/web/src/web/lib/stages';

const stages = [1, 2, 3, 4, 5] as const;
test('each challenge appears in exactly one stage; all stages cover six subjects', () => {
  const seen = new Set<string>();
  for (const stage of stages) {
    const list = activitiesForStage(stage);
    expect(new Set(list.map(a => a.subject)).size).toBe(6);
    for (const { id } of list) {
      if (id === 'story' || id === 'writing') continue;
      expect(seen.has(id)).toBe(false);
      seen.add(id);
    }
  }
  expect(seen.size).toBe(activities.length - 2);
});
test('stage recommendations cover all supported ages and advanced lab work survives validation', () => {
  expect(Array.from({ length: 13 }, (_, i) => suggestedStage(i + 4))).toEqual([1, 1, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5]);
  const f = structuredClone(initial);
  f.unfinished = []; f.trails = [];
  f.profiles[0] = { ...f.profiles[0]!, age: 15, stage: 5 };
  f.records = stages.flatMap(stage => activitiesForStage(stage).filter(a => a.topic.startsWith('Lab:')).map(a => ({ id: a.id, child: f.active, topic: a.topic, stage, time: '2026-12-03T00:00:00Z', kind: 'creative' as const, level: 0, stars: 0, correct: true, firstTry: true })));
  f.workspaces = f.records.map(r => ({ id: r.id, child: r.child, kind: r.id, title: r.topic.slice(5), stage: r.stage!, time: r.time, fields: { completed: 'yes' }, favourite: false, tags: '', sketch: [] }));
  expect(parseBackup(JSON.stringify(f))).toEqual(f);
  expect(levelFor(f.records, f.active, 'Lab: Historical Evidence Lab', 5)).toBe(0);
});
test('the mathematical and scientific models match their stated assumptions', () => {
  expect(wallArea(48, 12)).toBe(288);
  expect(wallArea(48, 13)).toBeLessThan(288);
  expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21);
  expect(contrastRatio('#123456', '#123456')).toBe(1);
  expect(dissolvedMass('Table salt (sodium chloride)', 50, 100)).toBeCloseTo(37.4);
  expect(orbitalPeriod(4)).toBe(8);
  expect(punnett('Bb', 'Bb')).toEqual({ BB: 1, Bb: 2, bb: 1 });
});
