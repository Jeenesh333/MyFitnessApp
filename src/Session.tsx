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
      <div className={"dial" + (rest ? " recovery" : "")}>
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="55" />
          <circle
            key={String(rest)}
            cx="60"
            cy="60"
            r="55"
            pathLength="100"
            strokeDasharray="100"
            strokeDashoffset={100 * (1 - remaining / (rest ? 20 : 40))}
          />
        </svg>
        <div className="clock" role="timer">
          {String(remaining).padStart(2, "0")}
          <small>{!start ? "Paused" : rest ? "Rest" : "Work"}</small>
        </div>
      </div>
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
      {!start && (
        <Instructions
          key={rest && !last ? next.id : move.id}
          id={rest && !last ? next.id : move.id}
        />
      )}
    </div>
  );
}
