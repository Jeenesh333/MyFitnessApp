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
  ArrowUpRight,
  Layers,
  ChevronRight,
  Flame,
  ListChecks,
  Trash2,
  SlidersHorizontal,
} from "lucide-react";
import { all, equipment, moves, type Move } from "./library";
import { featured, groups, readList } from "./workout";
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
  const saved = useList("myfitness.saved");
  const plan = useList("myfitness.plan");
  const [detail, setDetail] = useState(route);
  const [tab, setTab] = useState("Explore");
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("All");
  const [gear, setGear] = useState("");
  const [limit, setLimit] = useState(12);
  const [routine, setRoutine] = useState<string[] | null>(null);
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
          <nav>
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
        </div>
      </header>
      <main className="wrap">
        {tab === "Explore" && (
          <section className="hero">
            <small>
              <span />
              Featured workout
            </small>
            <h1>
              Full body <em>strength</em>
            </h1>
            <div className="facts">
              <span>
                <Clock3 />
                18 min
              </span>
              <span>
                <Layers />6 exercises
              </span>
              <span>
                <Dumbbell />
                Bodyweight
              </span>
            </div>
            <button className="primary" onClick={() => preview(featured)}>
              <Play fill="currentColor" />
              Start workout
            </button>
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
              <sup>{results.length}</sup>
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
          )}
          <div className="grid">
            {results.slice(0, limit).map((m) => (
              <article key={m.id}>
                <button className="card" onClick={() => show(m)}>
                  <Photo move={m} />
                  <div className="copy">
                    <small>
                      {m.primaryMuscles[0]} · {m.equipment}
                    </small>
                    <h3>
                      {m.name}
                      <ArrowUpRight />
                    </h3>
                  </div>
                </button>
                {custom ? (
                  <button
                    className="icon"
                    aria-label={"Remove " + m.name}
                    onClick={() => plan.toggle(m.id)}
                  >
                    <Trash2 />
                  </button>
                ) : (
                  bookmark(m)
                )}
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
          <button className="icon close" aria-label="Close" onClick={close}>
            <X />
          </button>
        )}
        {routine ? (
          active ? (
            <Session ids={routine} rounds={rounds} close={close} />
          ) : (
            <>
              <small>Workout preview</small>
              <h2>
                {routine === featured ? "Full body strength" : "My workout"}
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
            <>
              <small>
                {detail.primaryMuscles.join(", ")} · {detail.level}
              </small>
              <h2>{detail.name}</h2>
              <p className="gear">
                {detail.equipment} · {detail.category}
              </p>
              {detail.photo && (
                <div className="pair">
                  <Photo move={detail} />
                  <Photo move={detail} end />
                </div>
              )}
              <div className="row">
                {add(detail)}
                {bookmark(detail)}
              </div>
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
                Find videos on YouTube ↗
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
                    <ChevronRight />
                  </button>
                ))}
            </>
          )
        )}
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
