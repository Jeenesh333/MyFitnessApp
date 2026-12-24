import { Instructions } from "./Instructions";
import { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Bookmark,
  Clock3,
  Dumbbell,
  Search,
  Play,
  Plus,
  Check,
  X,
  Zap,
  Layers,
  Moon,
  Sun,
  ChartNoAxesColumnIncreasing,
  Flame,
  ListChecks,
  Trash2,
  SlidersHorizontal,
} from "lucide-react";
import { all, equipment, moves, type Move } from "./library";
import { Viewer } from "./Viewer";
import { programs, groups, readList } from "./workout";
import Session from "./Session";
import { Photo } from "./Photo";
import "@fontsource-variable/inter/index.css";
import "@fontsource/barlow-condensed/latin-800-italic.css";
import "./style.css";

const valid = new Set(moves.keys());
function useList(key: string) {
  const [failed, setFailed] = useState(false);
  const [ids, setIds] = useState<string[]>(() => {
    try {
      return readList(localStorage.getItem(key), valid);
    } catch {
      return [];
    }
  });
  function toggle(id: string) {
    const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
    setIds(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }
  return { ids, toggle, failed };
}
function route() {
  const id = location.pathname.split("/exercise/")[1];
  return id ? (moves.get(id) ?? null) : null;
}
function App() {
  const [dark, setDark] = useState(
    document.documentElement.dataset.theme === "dark",
  );
  function toggleTheme() {
    const theme = dark ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    setDark(!dark);
    try {
      localStorage.setItem("myfitness.theme", theme);
    } catch {
      /* Session only */
    }
  }
  const [level, setLevel] = useState("");

  const saved = useList("myfitness.saved");
  const plan = useList("myfitness.plan");
  const [detail, setDetail] = useState(route);
  const [tab, setTab] = useState("Explore");
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("All");
  const [gear, setGear] = useState("");
  const [limit, setLimit] = useState(12);
  const [routine, setRoutine] = useState<string[] | null>(null);
  const [program, setProgram] = useState(0);
  const selected = programs[program];
  const [active, setActive] = useState(false);
  const [rounds, setRounds] = useState(3);
  const dialog = useRef<HTMLDialogElement>(null);
  const open = !!detail || !!routine;
  useEffect(() => {
    function back() {
      setDetail(route());
    }
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, []);
  useEffect(() => {
    if (open) dialog.current?.showModal();
    else dialog.current?.close();
  }, [open]);
  function show(m: Move) {
    if (detail) history.replaceState(history.state, "", "/exercise/" + m.id);
    else history.pushState({ fromLibrary: true }, "", "/exercise/" + m.id);
    setDetail(m);
    dialog.current?.scrollTo(0, 0);
  }
  function close() {
    if (detail && history.state?.fromLibrary) history.back();
    else if (detail) history.replaceState({}, "", "/");
    setDetail(null);
    setRoutine(null);
    setActive(false);
  }
  function reset() {
    setGroup("All");
    setLevel("");
    setGear("");
    setQuery("");
    setLimit(12);
  }
  function navigate(t: string) {
    reset();
    setTab(t);
    window.scrollTo(0, 0);
  }
  const custom = tab === "My workout";
  const base = custom
    ? plan.ids.map((id) => moves.get(id)!)
    : tab === "Saved"
      ? saved.ids.map((id) => moves.get(id)!)
      : all;
  const results = base.filter((m) => {
    const search = [
      m.name,
      ...m.primaryMuscles,
      ...m.secondaryMuscles,
      m.equipment,
      m.category,
      m.level,
    ]
      .join(" ")
      .toLowerCase()
      .replaceAll("-", " ");
    return (
      (!level || level === m.level) &&
      (!gear || gear === m.equipment) &&
      (group === "All" ||
        m.primaryMuscles.some((x) => groups[group].includes(x))) &&
      query
        .toLowerCase()
        .replaceAll("-", " ")
        .trim()
        .split(/\s+/)
        .every((word) => search.includes(word))
    );
  });
  function bookmark(m: Move) {
    const on = saved.ids.includes(m.id);
    return (
      <button
        className="icon"
        aria-pressed={on}
        aria-label={(on ? "Unsave " : "Save ") + m.name}
        onClick={() => saved.toggle(m.id)}
      >
        <Bookmark fill={on ? "currentColor" : "none"} />
      </button>
    );
  }
  function add(m: Move) {
    const on = plan.ids.includes(m.id);
    return (
      <button className="primary" onClick={() => plan.toggle(m.id)}>
        {on ? (
          <>
            <Check />
            Remove from workout
          </>
        ) : (
          <>
            <Plus />
            Add to workout
          </>
        )}
      </button>
    );
  }
  function preview(ids: string[]) {
    setRounds(3);
    setRoutine(ids);
  }
  const warning = (saved.failed || plan.failed) && (
    <p role="alert">Storage unavailable. Changes are temporary.</p>
  );
  return (
    <>
      <header>
        <div className="wrap bar">
          <button className="brand" onClick={() => navigate("Explore")}>
            <span>
              <Dumbbell />
            </span>
            MyFitness
          </button>
          <nav aria-label="Main">
            {["Explore", "My workout", "Saved"].map((t, i) => (
              <button
                key={t}
                aria-current={tab === t ? "page" : undefined}
                onClick={() => navigate(t)}
              >
                {[<Flame />, <ListChecks />, <Bookmark />][i]}
                {t}
                {i === 1 && plan.ids.length > 0 && <b>{plan.ids.length}</b>}
              </button>
            ))}
          </nav>
          <button
            className="icon theme"
            aria-label={dark ? "Use light theme" : "Use dark theme"}
            title={dark ? "Light theme" : "Dark theme"}
            onClick={toggleTheme}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
        </div>
      </header>
      <main className="wrap">
        {tab === "Explore" && (
          <section className="hero" data-program={program}>
            <div key={program} className="intro" aria-live="polite">
              <small>
                <Zap fill="currentColor" /> Featured workout
              </small>
              <h1>
                {selected.title} <em>{selected.focus}</em>
              </h1>
              <div className="facts">
                <span>
                  <Clock3 />
                  {selected.ids.length * 3} min
                </span>
                <span>
                  <Layers />
                  {selected.ids.length} exercises
                </span>
                <span>
                  <Dumbbell />
                  Bodyweight
                </span>
              </div>
              <button className="primary" onClick={() => preview(selected.ids)}>
                <Play fill="currentColor" />
                Start workout
              </button>
            </div>
            <div
              className="programs"
              role="group"
              aria-label="Featured workouts"
            >
              {programs.map((item, i) => (
                <button
                  key={item.title}
                  aria-pressed={i === program}
                  onClick={() => setProgram(i)}
                >
                  {item.title}
                </button>
              ))}
            </div>
          </section>
        )}
        <section className="library">
          <div className="heading">
            <h2>
              {tab === "Explore"
                ? "Exercise library"
                : custom
                  ? "My workout"
                  : "Saved exercises"}{" "}
              <sup aria-live="polite" aria-atomic="true">
                {results.length}
              </sup>
            </h2>
            {custom ? (
              plan.ids.length > 0 && (
                <button className="primary" onClick={() => preview(plan.ids)}>
                  <Play />
                  Start workout
                </button>
              )
            ) : (
              <label className="search">
                <Search />
                <input
                  type="search"
                  placeholder="Search exercises"
                  aria-label="Search exercises"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setLimit(12);
                  }}
                />
              </label>
            )}
          </div>
          {tab !== "Explore" && (
            <p>
              Saved in this browser only. Anyone using this browser profile can
              see this list.
            </p>
          )}
          {warning}
          {!custom && (
            <div className="filters">
              <div className="chips">
                {["All", ...Object.keys(groups)].map((g) => (
                  <button
                    key={g}
                    aria-pressed={group === g}
                    onClick={() => {
                      setGroup(g);
                      setLimit(12);
                    }}
                  >
                    {g}
                  </button>
                ))}
              </div>
              <div className="tools">
                <label className="select">
                  <ChartNoAxesColumnIncreasing />
                  <select
                    aria-label="Difficulty"
                    value={level}
                    onChange={(e) => {
                      setLevel(e.target.value);
                      setLimit(12);
                    }}
                  >
                    <option value="">All levels</option>
                    {["beginner", "intermediate", "expert"].map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="select">
                  <SlidersHorizontal />
                  <select
                    aria-label="Equipment"
                    value={gear}
                    onChange={(e) => {
                      setGear(e.target.value);
                      setLimit(12);
                    }}
                  >
                    <option value="">Equipment</option>
                    {equipment.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          )}
          {!custom &&
            (query || gear || level || group !== "All") &&
            results.length > 0 && (
              <button className="clear" onClick={reset}>
                <X />
                Clear filters
              </button>
            )}
          <div className="grid">
            {results.slice(0, limit).map((m) => (
              <article key={m.id}>
                <button
                  className="card"
                  aria-label={
                    "View " + m.name + " · " + m.level + " · " + m.equipment
                  }
                  onClick={() => show(m)}
                >
                  <Photo move={m} />
                  <div className="copy">
                    <small>{m.primaryMuscles[0]}</small>
                    <h3>{m.name}</h3>
                    <span className="equipment">{m.equipment}</span>
                  </div>
                </button>
                <div className="cardFoot">
                  <span className="difficulty" data-level={m.level}>
                    <i aria-hidden="true">
                      <b />
                      <b />
                      <b />
                    </i>
                    {m.level}
                  </span>
                  {custom ? (
                    <button
                      className="quick"
                      aria-label={"Remove " + m.name}
                      onClick={() => plan.toggle(m.id)}
                    >
                      <Trash2 />
                    </button>
                  ) : (
                    <>
                      {bookmark(m)}
                      <button
                        className="quick"
                        aria-pressed={plan.ids.includes(m.id)}
                        aria-label={
                          (plan.ids.includes(m.id)
                            ? "Remove from workout: "
                            : "Add to workout: ") + m.name
                        }
                        onClick={() => plan.toggle(m.id)}
                      >
                        {plan.ids.includes(m.id) ? <Check /> : <Plus />}
                      </button>
                    </>
                  )}
                </div>
              </article>
            ))}
          </div>
          {!results.length && (
            <div className="empty">
              <Dumbbell />
              <h3>
                {!base.length
                  ? custom
                    ? "Add exercises from the library to build your workout."
                    : "Tap a bookmark to save an exercise."
                  : "No matching exercises"}
              </h3>
              <button
                onClick={() => (base.length ? reset() : navigate("Explore"))}
              >
                {base.length ? "Clear filters" : "Explore exercises"}
              </button>
            </div>
          )}
          {results.length > limit && (
            <button className="more" onClick={() => setLimit(limit + 12)}>
              Show more
            </button>
          )}
        </section>
        <footer>
          MyFitness · Exercise data and photos from Free Exercise DB ·{" "}
          <a href="/data-license.txt">License</a>
        </footer>
      </main>
      <dialog
        ref={dialog}
        className={detail && !routine ? "details" : ""}
        aria-label={
          active
            ? "Workout timer"
            : routine
              ? "Workout preview"
              : "Exercise details"
        }
        onCancel={(e) => {
          e.preventDefault();
          if (!active) close();
        }}
      >
        {!active && (
          <div className="dismiss">
            <button className="icon close" aria-label="Close" onClick={close}>
              <X />
            </button>
          </div>
        )}
        {routine ? (
          active ? (
            <Session ids={routine} rounds={rounds} close={close} />
          ) : (
            <>
              <small>Workout preview</small>
              <h2>
                {routine === selected.ids
                  ? selected.title + " " + selected.focus
                  : "My workout"}
              </h2>
              <p>
                {routine.length * rounds} min · 40s work / 20s rest per exercise
              </p>
              <label>
                Rounds{" "}
                <select
                  value={rounds}
                  onChange={(e) => setRounds(Number(e.target.value))}
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              {routine.map((id, i) => (
                <div key={id} className="line">
                  {i + 1}
                  <Photo move={moves.get(id)!} />
                  {moves.get(id)!.name}
                </div>
              ))}
              <button
                className="primary full"
                onClick={() => {
                  dialog.current?.scrollTo(0, 0);
                  setActive(true);
                }}
              >
                <Play />
                Begin workout
              </button>
            </>
          )
        ) : (
          detail && (
            <div className="detailGrid" key={detail.id}>
              <div className="showcase">
                <small>
                  {detail.level} · {detail.category}
                </small>
                <h2>{detail.name}</h2>
                {detail.photo && <Viewer move={detail} />}
                <div className="row">
                  {add(detail)}
                  {bookmark(detail)}
                </div>
                <div className="tags">
                  <span>
                    <Dumbbell />
                    {detail.equipment}
                  </span>
                  {detail.primaryMuscles.map((m) => (
                    <span key={m}>{m}</span>
                  ))}
                </div>
                {detail.secondaryMuscles.length > 0 && (
                  <p>Also works {detail.secondaryMuscles.join(", ")}</p>
                )}
              </div>
              <div
                className="guide"
                tabIndex={0}
                role="region"
                aria-label="Exercise instructions"
              >
                {warning}
                <h3>How to do it</h3>
                <Instructions key={detail.id} id={detail.id} />
                <a
                  href={
                    "https://www.youtube.com/results?search_query=" +
                    encodeURIComponent(detail.name + " exercise technique")
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  Find videos on YouTube
                </a>
                <h3>Similar exercises</h3>
                {all
                  .filter(
                    (m) =>
                      m !== detail &&
                      m.primaryMuscles[0] === detail.primaryMuscles[0],
                  )
                  .sort(
                    (a, b) =>
                      Number(b.equipment === detail.equipment) -
                      Number(a.equipment === detail.equipment),
                  )
                  .slice(0, 3)
                  .map((m) => (
                    <button key={m.id} className="line" onClick={() => show(m)}>
                      <Photo move={m} />
                      {m.name}
                    </button>
                  ))}
              </div>
            </div>
          )
        )}
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
