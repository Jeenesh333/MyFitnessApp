import { useEffect, useState } from "react";
import { moves } from "./library";
const files = import.meta.glob<Record<string, string[]>>("./steps*.json", {
  import: "default",
});
const ids = [...moves.keys()];
export function Instructions({ id }: { id: string }) {
  const [steps, setSteps] = useState<string[]>();
  useEffect(() => {
    let current = true;
    files["./steps" + (ids.indexOf(id) % 4) + ".json"]()
      .then((data) => {
        if (current) setSteps(data[id]);
      })
      .catch(() => {
        if (current) setSteps([]);
      });
    return () => {
      current = false;
    };
  }, [id]);
  if (!steps) return <p>Loading instructions…</p>;
  if (!steps.length)
    return (
      <p>
        Instructions unavailable. Check your connection and reopen the exercise.
      </p>
    );
  return (
    <ol>
      {steps.map((s, i) => (
        <li key={i}>{s}</li>
      ))}
    </ol>
  );
}
