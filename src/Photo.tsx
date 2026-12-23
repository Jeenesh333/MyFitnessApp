import type { Move } from "./library";
import { Dumbbell } from "lucide-react";
export function Photo({
  move,
  animate = false,
  end = false,
}: {
  move: Move;
  animate?: boolean;
  end?: boolean;
}) {
  return (
    <div className="photo">
      {move.photo ? (
        <img
          loading="lazy"
          className={animate ? "demo" : end ? "end" : ""}
          src={"/moves/" + move.id + ".webp"}
          alt={move.name + " form"}
        />
      ) : (
        <Dumbbell size={60} />
      )}
    </div>
  );
}
