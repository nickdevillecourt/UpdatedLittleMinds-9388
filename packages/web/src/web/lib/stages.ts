export const stageNames = [
  "Curious Beginnings · 4–5",
  "Growing Discoverers · 6–7",
  "Independent Thinkers · 8–10",
  "Critical Explorers · 11–13",
  "Visionary Innovators · 14–16",
];
export function suggestedStage(age: number): 1 | 2 | 3 | 4 | 5 {
  return age <= 5 ? 1 : age <= 7 ? 2 : age <= 10 ? 3 : age <= 13 ? 4 : 5;
}
export const stageFocus = [
  "Observe, sort, count and explain an idea with pictures or words.",
  "Measure, connect ideas and explain why something happens.",
  "Use multi-step calculations, compare evidence and plan a fair test.",
  "Model with algebra, examine assumptions and defend interpretations with evidence.",
  "Investigate functions, rates of change, uncertainty and competing explanations.",
];
