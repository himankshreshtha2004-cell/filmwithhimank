import { motion } from "framer-motion";
import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { COLLECTIONS, FILMS, ROWS, fmtDur, type Film } from "../data/films";
import { SITE } from "../data/site";
import { go } from "../lib/router";
import { useApp } from "../lib/store";
import { useGridNav } from "../lib/gridnav";
import { Hero } from "./Hero";
import { Row } from "./Row";
import { Thumb } from "./Thumb";
import { Grid, Rows } from "./Icons";
import { matches } from "./SearchOverlay";

const page = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.4 } };

export function Home() {
  const { pos } = useApp(); useGridNav(true);
  useLayoutEffect(() => {
    const y = pos.current.y; if (y) window.scrollTo(0, y);
    const f = pos.current.focus; if (f) requestAnimationFrame(() => document.querySelector<HTMLElement>(`a[data-thumb][data-id="${f}"]`)?.focus({ preventScroll: true }));
    const s = () => { pos.current.y = window.scrollY; }; window.addEventListener("scroll", s, { passive: true }); return () => window.removeEventListener("scroll", s);
  }, [pos]);
  return (
    <motion.main {...page} className="pb-24">
      <Hero />
      <div className="relative">{ROWS.map((r) => <Row key={r.id} id={r.id} title={r.title} films={r.films} />)}</div>
      <footer className="px-[var(--pad)] pt-10 text-xs text-white/40">{SITE.name} · {FILMS.length} films · {SITE.tagline}</footer>
    </motion.main>
  );
}

type Dur = "" | "short" | "mid" | "long"; type Fmt = "" | "landscape" | "portrait"; type Sort = "latest" | "az" | "long";
const Sel = ({ label, value, set, opts }: { label: string; value: string; set: (v: string) => void; opts: [string, string][] }) => (
  <label className="flex items-center gap-2 text-[.78rem] text-white/60">{label}
    <select value={value} onChange={(e) => set(e.target.value)} className="h-9 rounded-xl border border-white/25 bg-black/55 px-2.5 text-[.85rem] text-soft outline-none hover:border-white/50 focus-visible:border-white">
      {opts.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
);

export function Library({ q: query }: { q: URLSearchParams }) {
  const { setFeatured } = useApp(); useGridNav(true);
  const [text, setText] = useState(""); const [genre, setGenre] = useState(""); const [project, setProject] = useState(""); const [type, setType] = useState("");
  const [dur, setDur] = useState<Dur>(""); const [fmt, setFmt] = useState<Fmt>(""); const [sort, setSort] = useState<Sort>("latest"); const [view, setView] = useState<"rows" | "grid">("rows");
  const col = query.get("c") ?? "";
  useEffect(() => { const c = COLLECTIONS.find((x) => x.id === col); if (c) { const f = FILMS.find((x) => x.collection === col || (col === "spotlight" && x.spotlight)); if (f) setFeatured(f.id, true); } }, [col, setFeatured]);
  const genres = useMemo(() => [...new Set(FILMS.flatMap((f) => f.genre ?? []))].sort(), []);
  const projects = useMemo(() => [...new Set(FILMS.map((f) => f.project).filter(Boolean) as string[])].sort(), []);
  const types = useMemo(() => [...new Set(FILMS.map((f) => f.type).filter(Boolean) as string[])].sort(), []);
  const list = useMemo(() => {
    let l = matches(text, genre || null).filter((f) => (!project || f.project === project) && (!type || f.type === type)
      && (!col || f.collection === col || (col === "spotlight" && f.spotlight))
      && (!dur || (dur === "short" ? f.duration < 30 : dur === "mid" ? f.duration >= 30 && f.duration < 120 : f.duration >= 120))
      && (!fmt || (fmt === "portrait") === f.portrait));
    l = [...l]; if (sort === "az") l.sort((a, b) => a.title.localeCompare(b.title)); else if (sort === "long") l.sort((a, b) => b.duration - a.duration);
    else l.sort((a, b) => (b.released ?? String(b.year ?? 0)).localeCompare(a.released ?? String(a.year ?? 0)) || a.order - b.order);
    return l;
  }, [text, genre, project, type, dur, fmt, sort, col]);
  const groups = useMemo(() => ROWS.filter((r) => r.id !== "spotlight").map((r) => ({ ...r, films: list.filter((f) => f.collection === r.id) })).filter((r) => r.films.length), [list]);
  const clear = () => { setText(""); setGenre(""); setProject(""); setType(""); setDur(""); setFmt(""); go("/films"); };
  const active = text || genre || project || type || dur || fmt || col;
  return (
    <motion.main {...page} className="pb-24 pt-[clamp(84px,13vh,150px)]">
      <div className="px-[var(--pad)]">
        <h1 className="title-xl text-[clamp(2.4rem,5vw,4.6rem)]">{COLLECTIONS.find((c) => c.id === col)?.title ?? "All Films"}</h1>
        <p className="mt-2 text-white/65">{list.length} of {FILMS.length} films</p>
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Filter by title or keyword" aria-label="Filter films" className="h-9 w-56 rounded-xl border border-white/25 bg-black/55 px-3 text-[.88rem] outline-none placeholder:text-white/35 focus-visible:border-white" />
          <Sel label="Genre" value={genre} set={setGenre} opts={[["", "All"], ...genres.map((g): [string, string] => [g, g])]} />
          <Sel label="Project" value={project} set={setProject} opts={[["", "All"], ...projects.map((g): [string, string] => [g, g])]} />
          <Sel label="Type" value={type} set={setType} opts={[["", "All"], ...types.map((g): [string, string] => [g, g])]} />
          <Sel label="Duration" value={dur} set={(v) => setDur(v as Dur)} opts={[["", "Any"], ["short", "Under 30 s"], ["mid", "30 s – 2 min"], ["long", "Over 2 min"]]} />
          <Sel label="Format" value={fmt} set={(v) => setFmt(v as Fmt)} opts={[["", "Any"], ["landscape", "Landscape"], ["portrait", "Portrait"]]} />
          <Sel label="Sort" value={sort} set={(v) => setSort(v as Sort)} opts={[["latest", "Latest releases"], ["az", "A – Z"], ["long", "Longest"]]} />
          {active ? <button className="chip" onClick={clear}>Clear filters</button> : null}
          <div className="ml-auto flex overflow-hidden rounded-xl border border-white/25" role="group" aria-label="View">
            <button aria-pressed={view === "rows"} aria-label="Carousel view" onClick={() => setView("rows")} className={`grid h-9 w-11 place-items-center ${view === "rows" ? "bg-white text-black" : "bg-black/55"}`}><Rows /></button>
            <button aria-pressed={view === "grid"} aria-label="Grid view" onClick={() => setView("grid")} className={`grid h-9 w-11 place-items-center ${view === "grid" ? "bg-white text-black" : "bg-black/55"}`}><Grid /></button>
          </div>
        </div>
      </div>
      <div className="mt-8">
        {list.length === 0 && <p className="px-[var(--pad)] text-white/60">No films match these filters.</p>}
        {view === "rows" ? groups.map((r) => <Row key={r.id + list.length} id={"lib-" + r.id} title={r.title} films={r.films} />) : (
          <div className="grid gap-x-4 gap-y-8 px-[var(--pad)]" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,clamp(210px,19vw,300px)),1fr))" }}>
            {list.map((f, i) => <GridCell key={f.id} f={f} i={i} />)}
          </div>
        )}
      </div>
    </motion.main>
  );
}
function GridCell({ f, i }: { f: Film; i: number }) { return <div className="[&>a]:!w-full"><Thumb film={f} row="grid" idx={i} /></div>; }

export function Collections() {
  const { setFeatured } = useApp();
  return (
    <motion.main {...page} className="pb-24 pt-[clamp(84px,13vh,150px)]">
      <div className="px-[var(--pad)]"><h1 className="title-xl text-[clamp(2.4rem,5vw,4.6rem)]">Collections</h1><p className="mt-2 text-white/65">Every film belongs to a world. Pick one.</p></div>
      <div className="mt-8 grid gap-4 px-[var(--pad)] sm:grid-cols-2 xl:grid-cols-3">
        {ROWS.map((r) => { const lead = r.films.find((f) => !f.portrait) ?? r.films[0];
          return (
            <a key={r.id} href={`#/films?c=${r.id}`} onMouseEnter={() => setFeatured(lead.id)} onFocus={() => setFeatured(lead.id, true)} className="group relative block overflow-hidden rounded-[16px] bg-black/40 ring-1 ring-white/10" style={{ aspectRatio: "16/9" }}>
              <img src={lead.media.thumb} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4"><div className="font-display text-2xl font-medium uppercase tracking-wide">{r.title}</div>
                <div className="mt-0.5 text-sm text-white/70">{r.films.length} {r.films.length === 1 ? "film" : "films"} · {fmtDur(r.films.reduce((a, f) => a + f.duration, 0))} total</div></div>
            </a>); })}
      </div>
    </motion.main>
  );
}

export function About() {
  return (
    <motion.main {...page} className="px-[var(--pad)] pb-24 pt-[clamp(96px,18vh,200px)]">
      <div className="max-w-[40rem]">
        <h1 className="title-xl text-[clamp(2.6rem,6vw,5.4rem)]">{SITE.name}</h1>
        <p className="mt-3 text-lg text-white/70">{SITE.tagline}</p>
        <div className="mt-6 space-y-4 text-[1.1rem] leading-relaxed text-white/90">{SITE.about.map((p, i) => <p key={i}>{p}</p>)}</div>
        <div className="mt-8 flex flex-wrap gap-3"><a className="btn btn-solid" href={`mailto:${SITE.email}`}>Contact</a>{SITE.links.map((l) => <a key={l.href} className="btn btn-ghost" href={l.href} target="_blank" rel="noreferrer">{l.label} ↗</a>)}</div>
      </div>
    </motion.main>
  );
}
