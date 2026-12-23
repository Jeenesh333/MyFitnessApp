import { Instructions } from "./Instructions";
import { useState, useEffect } from "react";
import { Pause, Play, SkipForward, CheckCircle, Square } from "lucide-react";
import { interval } from "./workout";
import { moves, type Move } from "./library";
import { Photo } from "./Photo";

export default function Session({
  ids,
  rounds,
  close,
}: {
  ids: string[];
  rounds: number;
  close: () => void;
}) {
  const [elapsed, setElapsed] = useState(0);
  const [start, setStart] = useState(Date.now);
  const [now, setNow] = useState(start);
  const [confirm, setConfirm] = useState(false);
  const time = elapsed + (start ? now - start : 0);
  const { done, round, index, rest, remaining } = interval(
    time,
    ids.length,
    rounds,
  );
  useEffect(() => {
    if (!start || done) return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [start, done]);
  function pause() {
    setElapsed(time);
    setStart(0);
  }
  function resume() {
    const stamp = Date.now();
    setNow(stamp);
    setStart(stamp);
  }
  function skip() {
    setElapsed((Math.floor(time / 1000) + remaining) * 1000);
    if (start) resume();
  }
  const move: Move = moves.get(ids[index])!;
  const last = index === ids.length - 1 && round === rounds;
  const next = moves.get(ids[(index + 1) % ids.length])!;
  if (done)
    return (
      <div className="session">
        <CheckCircle size={56} />
        <h2>Workout complete</h2>
        <p>End of the {rounds}-round routine.</p>
        <button className="primary" onClick={close}>
          Done
        </button>
      </div>
    );
  if (confirm)
    return (
      <div className="session">
        <h2>End workout?</h2>
        <p>Your current timer will be cleared.</p>
        <button
          className="primary"
          onClick={() => {
            setConfirm(false);
            resume();
          }}
        >
          Resume
        </button>{" "}
        <button onClick={close}>End workout</button>
      </div>
    );
  return (
    <div className="session">
      <small>
        Round {round} / {rounds} · Exercise {index + 1} / {ids.length}
      </small>
      <h2 aria-live="polite">{rest ? "Rest" : move.name}</h2>
      <Photo move={rest && !last ? next : move} animate={!rest && !!start} />
      <div className="clock">00:{String(remaining).padStart(2, "0")}</div>
      <progress max={rest ? 20 : 40} value={remaining} />
      <p>
        {rest
          ? last
            ? "Final recovery"
            : "Up next · " + next.name
          : "40 seconds of work · 20 seconds of rest"}
      </p>
      <div className="row">
        <button className="primary" onClick={start ? pause : resume}>
          {start ? (
            <>
              <Pause />
              Pause
            </>
          ) : (
            <>
              <Play />
              Resume
            </>
          )}
        </button>
        <button onClick={skip}>
          <SkipForward />
          Skip
        </button>
      </div>
      <button
        className="plain"
        onClick={() => {
          pause();
          setConfirm(true);
        }}
      >
        <Square />
        End workout
      </button>
      {!start && <Instructions key={move.id} id={move.id} />}
    </div>
  );
}
