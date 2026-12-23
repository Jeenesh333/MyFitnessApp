import data from "./library.json";
export type Move = (typeof data)[number];
const first = [
  "Barbell_Squat",
  "Dumbbell_Bench_Press",
  "Pullups",
  "Dumbbell_Shoulder_Press",
  "Barbell_Deadlift",
  "Barbell_Curl",
  "Pushups",
  "Plank",
];
export const moves = new Map(data.map((m) => [m.id, m]));
export const all = [
  ...first.map((id) => moves.get(id)!),
  ...data.filter((m) => !first.includes(m.id)),
];
export const equipment = [...new Set(data.map((m) => m.equipment))].sort();
