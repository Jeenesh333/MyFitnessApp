export const groups: Record<string, string[]> = {
  Chest: ["chest"],
  Back: ["lats", "traps", "middle back", "lower back"],
  Legs: [
    "quadriceps",
    "hamstrings",
    "glutes",
    "calves",
    "adductors",
    "abductors",
  ],
  Arms: ["biceps", "triceps", "forearms"],
  Shoulders: ["shoulders", "neck"],
  Core: ["abdominals"],
};
export const featured = [
  "Arm_Circles",
  "Bodyweight_Squat",
  "Pushups",
  "Superman",
  "Dead_Bug",
  "Plank",
];
export function interval(elapsed: number, count: number, rounds: number) {
  const seconds = Math.floor(elapsed / 1000);
  const step = Math.floor(seconds / 60);
  const rest = seconds % 60 >= 40;
  return {
    done: step >= count * rounds,
    round: Math.floor(step / count) + 1,
    index: step % count,
    rest,
    remaining: (rest ? 60 : 40) - (seconds % 60),
  };
}
export function readList(raw: string | null, valid: Set<string>): string[] {
  const ids = JSON.parse(raw || "[]");
  return Array.isArray(ids)
    ? [...new Set<string>(ids.filter((id) => valid.has(id)))]
    : [];
}
export const programs = [
  { title: "Full body", focus: "strength", ids: featured },
  {
    title: "Core",
    focus: "control",
    ids: ["Dead_Bug", "Crunches", "Reverse_Crunch", "Plank"],
  },
  {
    title: "Lower body",
    focus: "power",
    ids: [
      "Bodyweight_Squat",
      "Bodyweight_Walking_Lunge",
      "Butt_Lift_Bridge",
      "Split_Squats",
      "Glute_Kickback",
    ],
  },
];
