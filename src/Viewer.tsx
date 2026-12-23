import { useEffect, useState } from "react";
import { Play, Pause } from "lucide-react";
import type { Move } from "./library";
import { Photo } from "./Photo";

export function Viewer({ move }: { move: Move }) {
  const [playing, setPlaying] = useState(false);
  const [end, setEnd] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setEnd((v) => !v), 1300);
    return () => clearInterval(id);
  }, [playing]);
  return (
    <div className="viewer">
      <Photo move={move} end={end} />
      <div className="transport">
        <button
          className="loop"
          aria-label={playing ? "Pause demo" : "Play demo"}
          onClick={() => setPlaying(!playing)}
        >
          {playing ? <Pause /> : <Play fill="currentColor" />}
        </button>
        {["Start", "Finish"].map((name, i) => (
          <button
            key={name}
            aria-pressed={end === !!i}
            onClick={() => {
              setPlaying(false);
              setEnd(!!i);
            }}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
