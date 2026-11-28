import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { BY_ID, FILMS, PLAYLIST, fmtDur, fmtDurLong, type Film } from "../data/films";
import { back, go } from "../lib/router";
import { useApp } from "../lib/store";
import { Ambient } from "./Ambient";
import { Details, Todo } from "./InfoModal";
import { CC, Close, Full, ExitFull, Gear, Glow, Left, Mute, Pause, Play, Skip, Theatre, Vol } from "./Icons";
import { Thumb } from "./Thumb";

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const Btn = ({ label, on, children, ...p }: { label: string; on?: () => void; children: React.ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button aria-label={label} title={label} onClick={on} className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-white/90 transition hover:bg-white/15 hover:text-white focus-visible:bg-white/15" {...p}>{children}</button>
);

export function Player({ film }: { film: Film }) {
  const { ambient, setAmbient, setFeatured, reduced } = useApp();
  const idx = PLAYLIST.findIndex((f) => f.id === film.id);
  const prev = PLAYLIST[(idx - 1 + PLAYLIST.length) % PLAYLIST.length], next = PLAYLIST[(idx + 1) % PLAYLIST.length];
  const wrap = useRef<HTMLDivElement>(null); const hold = useRef<HTMLDivElement>(null);
  const [v, setV] = useState<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false), [t, setT] = useState(0), [buf, setBuf] = useState(0), [dur, setDur] = useState(film.duration);
  const [vol, setVol] = useState(1), [muted, setMuted] = useState(false), [rate, setRate] = useState(1), [theatre, setTheatre] = useState(false), [fs, setFs] = useState(false);
  const [menu, setMenu] = useState<"" | "speed" | "quality" | "cc">(""), [ui, setUi] = useState(true), [ended, setEnded] = useState(false), [cc, setCc] = useState(-1), [q, setQ] = useState(0), [toast, setToast] = useState("");
  const hide = useRef<number>(); const toastT = useRef<number>();
  const embed = film.source.kind !== "file";
  const srcs = film.sources?.length ? film.sources : [{ label: "Auto", src: film.media.film }];
  const say = (s: string) => { setToast(s); clearTimeout(toastT.current); toastT.current = window.setTimeout(() => setToast(""), 1100); };

  useEffect(() => { setFeatured(film.id, true); window.scrollTo(0, 0); setEnded(false); setT(0); setPlaying(false); setCc(-1); setQ(0); setMenu(""); }, [film.id, setFeatured]);
  const wake = useCallback(() => { setUi(true); clearTimeout(hide.current); hide.current = window.setTimeout(() => setUi(false), 2800); }, []);
  useEffect(() => { wake(); return () => clearTimeout(hide.current); }, [wake, film.id]);
  useEffect(() => { const f = () => setFs(!!document.fullscreenElement); document.addEventListener("fullscreenchange", f); return () => document.removeEventListener("fullscreenchange", f); }, []);

  // autoplay (with sound if the browser allows it, otherwise muted)
  useEffect(() => { if (!v) return; v.play().catch(() => { v.muted = true; setMuted(true); v.play().catch(() => {}); }); }, [v, film.id, q]);

  const toggle = useCallback(() => { if (!v) return; if (v.paused) { if (ended) v.currentTime = 0; v.play(); } else v.pause(); }, [v, ended]);
  const seek = useCallback((d: number) => { if (!v) return; v.currentTime = Math.max(0, Math.min(v.duration || dur, v.currentTime + d)); say(d > 0 ? `+${d} s` : `${d} s`); }, [v, dur]);
  const setVolume = useCallback((n: number) => { if (!v) return; n = Math.max(0, Math.min(1, n)); v.volume = n; v.muted = n === 0; setVol(n); setMuted(n === 0); }, [v]);
  const mute = useCallback(() => { if (!v) return; v.muted = !v.muted; setMuted(v.muted); say(v.muted ? "Muted" : "Sound on"); }, [v]);
  const fullscreen = useCallback(() => { if (document.fullscreenElement) document.exitFullscreen(); else (wrap.current ?? document.documentElement).requestFullscreen?.().catch(() => {}); }, []);
  const speed = useCallback((r: number) => { if (v) v.playbackRate = r; setRate(r); say(`${r}×`); }, [v]);
  const captions = useCallback((i: number) => { if (!v) return; [...v.textTracks].forEach((tr, k) => { tr.mode = k === i ? "showing" : "disabled"; }); setCc(i); }, [v]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement; if (el.closest("input[type=text],input[type=search],textarea,[role=dialog]") || e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key; wake();
      const stop = () => e.preventDefault();
      if (key === "Escape") { if (menu) { setMenu(""); return; } if (document.fullscreenElement) return; back("/"); return; }
      if (key === " " || key === "k") { if (el.tagName === "BUTTON" && key === " ") return; stop(); embed || toggle(); }
      else if (key === "ArrowRight") { stop(); seek(5); } else if (key === "ArrowLeft") { stop(); seek(-5); }
      else if (key === "l") seek(10); else if (key === "j") seek(-10);
      else if (key === "ArrowUp") { stop(); setVolume((v?.volume ?? 1) + 0.1); } else if (key === "ArrowDown") { stop(); setVolume((v?.volume ?? 1) - 0.1); }
      else if (key === "m") mute(); else if (key === "f") fullscreen(); else if (key === "t") setTheatre((x) => !x);
      else if (key === "a") setAmbient(!ambient); else if (key === "c" && film.subtitles?.length) captions(cc >= 0 ? -1 : 0);
      else if (key === "N" || (key === "n" && e.shiftKey)) go(`/watch/${next.id}`); else if (key === "P" || (key === "p" && e.shiftKey)) go(`/watch/${prev.id}`);
      else if (key === ">" ) speed(SPEEDS[Math.min(SPEEDS.length - 1, SPEEDS.indexOf(rate) + 1)]); else if (key === "<") speed(SPEEDS[Math.max(0, SPEEDS.indexOf(rate) - 1)]);
      else if (/^[0-9]$/.test(key) && v) { v.currentTime = (v.duration || dur) * (+key / 10); }
      else if (key === "Home" && v) v.currentTime = 0;
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [v, menu, embed, toggle, seek, setVolume, mute, fullscreen, speed, captions, ambient, setAmbient, cc, rate, next, prev, film.subtitles, wake, dur]);

  const scrub = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!v) return; const r = e.currentTarget.getBoundingClientRect(); const go2 = (cx: number) => { v.currentTime = Math.max(0, Math.min(1, (cx - r.left) / r.width)) * (v.duration || dur); };
    go2(e.clientX); const mv = (ev: PointerEvent) => go2(ev.clientX); const up = () => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); };
    window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up);
  };
  const pct = dur ? (t / dur) * 100 : 0;
  const related = FILMS.filter((f) => f.id !== film.id && (f.collection === film.collection || f.project === film.project)).slice(0, 12);
  const bts = (film.bts ?? []).map((id) => BY_ID[id]).filter(Boolean);
  const shell = film.portrait ? "mx-auto h-[min(82vh,calc(100vw*16/9))] max-w-full" : theatre ? "w-full" : "mx-auto w-full max-w-[min(1280px,100%)]";
  const frame = film.portrait ? { aspectRatio: `${film.w}/${film.h}` } : { aspectRatio: "16/9" };
  const showUi = ui || !playing || !!menu;

  return (
    <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }} className="pb-28 pt-[68px]">
      <Ambient video={embed ? null : v} on={ambient} poster={film.media.bg} />
      <section aria-label="Player" className={theatre && !film.portrait ? "px-0" : "px-[var(--pad)]"}>
        <div className={shell} style={film.portrait ? { aspectRatio: `${film.w}/${film.h}` } : undefined}>
          <div ref={wrap} onPointerMove={wake} onMouseLeave={() => playing && setUi(false)} className={`group relative overflow-hidden rounded-[18px] bg-black shadow-[0_30px_120px_-20px_rgba(0,0,0,.8)] ring-1 ring-white/10 ${fs ? "!h-screen !w-screen !max-w-none !rounded-none" : ""} ${film.portrait ? "h-full" : ""}`} style={fs ? undefined : frame}>
            {film.source.kind === "youtube" && <iframe title={film.title} className="absolute inset-0 h-full w-full" src={`https://www.youtube-nocookie.com/embed/${film.source.id}?autoplay=1&rel=0`} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />}
            {film.source.kind === "vimeo" && <iframe title={film.title} className="absolute inset-0 h-full w-full" src={`https://player.vimeo.com/video/${film.source.id}?autoplay=1`} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />}
            {!embed && (
              <video key={film.id + q} ref={setV} src={srcs[q].src} poster={film.media.thumb} playsInline preload="auto" crossOrigin="anonymous" onClick={toggle} onDoubleClick={fullscreen} className="absolute inset-0 h-full w-full bg-black object-contain"
                onPlay={() => { setPlaying(true); setEnded(false); }} onPause={() => setPlaying(false)} onEnded={() => { setEnded(true); setPlaying(false); }}
                onTimeUpdate={(e) => { setT(e.currentTarget.currentTime); const b = e.currentTarget.buffered; if (b.length) setBuf(b.end(b.length - 1)); }}
                onLoadedMetadata={(e) => { setDur(e.currentTarget.duration || film.duration); e.currentTarget.playbackRate = rate; }}>
                {film.subtitles?.map((s) => <track key={s.src} kind="subtitles" label={s.label} srcLang={s.lang} src={s.src} />)}
              </video>
            )}
            {!embed && (
              <>
                <AnimatePresence>{toast && <motion.div key={toast} initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="pointer-events-none absolute left-1/2 top-6 -translate-x-1/2 rounded-full bg-black/70 px-4 py-1.5 text-sm backdrop-blur">{toast}</motion.div>}</AnimatePresence>
                {!playing && !ended && <button aria-label="Play" onClick={toggle} className="absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/15 backdrop-blur-md ring-1 ring-white/40 transition hover:scale-105 hover:bg-white/25"><Play width={34} height={34} /></button>}
                <AnimatePresence>{ended && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 grid place-items-center bg-black/70 backdrop-blur-sm">
                    <div className="text-center"><div className="text-xs uppercase tracking-[.3em] text-white/60">Up next</div><div className="title-xl mt-2 text-[clamp(1.6rem,3.4vw,3rem)]">{next.title}</div>
                      <div className="mt-5 flex justify-center gap-3"><button className="btn btn-solid" onClick={() => go(`/watch/${next.id}`)}><Play width={18} height={18} /> Play next</button><button className="btn btn-ghost" onClick={toggle}>Replay</button></div></div>
                  </motion.div>)}</AnimatePresence>
                <div className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3 pb-2 pt-14 transition-opacity duration-300 ${showUi ? "opacity-100" : "pointer-events-none opacity-0"}`} onClick={(e) => e.stopPropagation()}>
                  <div role="slider" aria-label="Seek" aria-valuemin={0} aria-valuemax={Math.round(dur)} aria-valuenow={Math.round(t)} aria-valuetext={`${fmtDur(t)} of ${fmtDur(dur)}`} tabIndex={0} data-seek onPointerDown={scrub}
                    onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.stopPropagation(); e.preventDefault(); seek(e.key === "ArrowRight" ? 5 : -5); } }} className="group/seek relative mx-1 flex h-5 cursor-pointer items-center">
                    <div className="relative h-[3px] w-full bg-white/25 transition-all group-hover/seek:h-[5px]"><div className="absolute inset-y-0 left-0 bg-white/30" style={{ width: `${dur ? (buf / dur) * 100 : 0}%` }} /><div className="absolute inset-y-0 left-0" style={{ width: `${pct}%`, background: "color-mix(in srgb, var(--c-acc) 40%, #fff)" }} /></div>
                    <div className="absolute h-3 w-3 -translate-x-1/2 rounded-full bg-white shadow" style={{ left: `${pct}%` }} />
                  </div>
                  <div className="flex items-center gap-0.5">
                    <Btn label={playing ? "Pause (k)" : "Play (k)"} on={toggle}>{playing ? <Pause /> : <Play />}</Btn>
                    <Btn label="Previous film (Shift+P)" on={() => go(`/watch/${prev.id}`)}><Skip flip /></Btn>
                    <Btn label="Next film (Shift+N)" on={() => go(`/watch/${next.id}`)}><Skip /></Btn>
                    <div className="group/vol flex items-center"><Btn label={muted || vol === 0 ? "Unmute (m)" : "Mute (m)"} on={mute}>{muted || vol === 0 ? <Mute /> : <Vol />}</Btn>
                      <input type="range" aria-label="Volume" min={0} max={1} step={0.02} value={muted ? 0 : vol} onChange={(e) => setVolume(+e.target.value)} className="vol w-0 opacity-0 transition-all duration-200 group-hover/vol:w-20 group-hover/vol:opacity-100 focus-visible:w-20 focus-visible:opacity-100" /></div>
                    <span className="ml-2 select-none text-[.82rem] tabular-nums text-white/85">{fmtDur(t)} / {fmtDur(dur)}</span>
                    <div className="ml-auto flex items-center gap-0.5">
                      <Btn label={ambient ? "Ambient light on (a)" : "Ambient light off (a)"} on={() => setAmbient(!ambient)} aria-pressed={ambient} style={{ color: ambient ? "color-mix(in srgb, var(--c-acc) 45%, #fff)" : undefined }}><Glow /></Btn>
                      {!!film.subtitles?.length && <div className="relative"><Btn label="Subtitles (c)" on={() => setMenu(menu === "cc" ? "" : "cc")} aria-pressed={cc >= 0}><CC /></Btn>
                        {menu === "cc" && <Menu><Opt on={cc < 0} f={() => { captions(-1); setMenu(""); }}>Off</Opt>{film.subtitles.map((s, i) => <Opt key={s.src} on={cc === i} f={() => { captions(i); setMenu(""); }}>{s.label}</Opt>)}</Menu>}</div>}
                      <div className="relative"><Btn label="Settings" on={() => setMenu(menu ? "" : "speed")}><Gear /></Btn>
                        {menu === "speed" || menu === "quality" ? <Menu>
                          <div className="flex gap-1 px-2 pb-1 text-xs"><button className={`rounded px-2 py-1 ${menu === "speed" ? "bg-white/20" : ""}`} onClick={() => setMenu("speed")}>Speed</button><button className={`rounded px-2 py-1 ${menu === "quality" ? "bg-white/20" : ""}`} onClick={() => setMenu("quality")}>Quality</button></div>
                          {menu === "speed" ? SPEEDS.map((r) => <Opt key={r} on={rate === r} f={() => { speed(r); setMenu(""); }}>{r === 1 ? "Normal" : `${r}×`}</Opt>)
                            : srcs.length > 1 ? srcs.map((s, i) => <Opt key={s.src} on={q === i} f={() => { const at = v?.currentTime ?? 0; setQ(i); setMenu(""); setTimeout(() => { if (v) v.currentTime = at; }, 300); }}>{s.label}</Opt>) : <div className="px-3 py-2 text-xs text-white/60">Single quality ({film.w}×{film.h})</div>}
                        </Menu> : null}</div>
                      {!film.portrait && <Btn label="Theatre mode (t)" on={() => setTheatre(!theatre)} aria-pressed={theatre}><Theatre /></Btn>}
                      <Btn label={fs ? "Exit full screen (f)" : "Full screen (f)"} on={fullscreen}>{fs ? <ExitFull /> : <Full />}</Btn>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto mt-8 grid max-w-[1280px] gap-10 px-[var(--pad)] lg:grid-cols-[1fr_22rem]">
        <div>
          <div className="flex items-center gap-3"><button className="btn btn-ghost !h-10 !px-4" onClick={() => back("/")}><Left width={18} height={18} /> Back</button>
            <span className="text-[12px] font-medium uppercase tracking-[.16em]" style={{ color: "color-mix(in srgb, var(--c-acc) 55%, white)" }}>{film.type ?? "AI film"}</span></div>
          <h1 className="title-xl mt-3 text-[clamp(2.2rem,4.6vw,4rem)]">{film.title}</h1>
          <p className="mt-2 text-sm text-white/65">{[film.year, film.genre?.join(" · "), fmtDurLong(film.duration)].filter(Boolean).join("  ·  ")}</p>
          <p className="mt-5 max-w-[46rem] text-[1.08rem] leading-relaxed text-white/90">{film.description ?? <Todo>Description to be added</Todo>}</p>
          {film.draft && <p className="mt-2 text-[.8rem] italic text-white/45">Draft description, written from what is on screen. Replace it in src/data/films.ts.</p>}
          <h2 className="mt-9 font-display text-xl uppercase tracking-wide">Concept</h2>
          <p className="mt-2 max-w-[46rem] text-white/80">{film.concept ?? <Todo />}</p>
          <h2 className="mt-8 font-display text-xl uppercase tracking-wide">Process</h2>
          {film.process?.length ? <ol className="mt-2 list-decimal space-y-1 pl-5 text-white/80">{film.process.map((p) => <li key={p}>{p}</li>)}</ol> : <p className="mt-2"><Todo /></p>}
          <h2 className="mt-8 font-display text-xl uppercase tracking-wide">AI tools</h2>
          <div className="mt-2 flex flex-wrap gap-2">{film.tools?.length ? film.tools.map((x) => <span key={x} className="rounded-full border border-white/25 px-3 py-1 text-sm">{x}</span>) : <Todo />}</div>
        </div>
        <aside className="rounded-xl bg-black/35 p-5 ring-1 ring-white/10 backdrop-blur-md"><h2 className="mb-2 font-display text-lg uppercase tracking-wide">Details</h2><Details f={film} />
          <div className="mt-4 hidden text-[.75rem] leading-6 text-white/45 md:block">Space play · ← → seek · ↑ ↓ volume · M mute · F fullscreen · T theatre · A ambient · C subtitles · &lt; &gt; speed · Shift+N/P next/previous · Esc back</div></aside>
      </section>

      {bts.length > 0 && <Strip title="Behind the scenes" films={bts} id="bts" />}
      {related.length > 0 && <Strip title="Related films" films={related} id="rel" />}
    </motion.main>
  );
}
function Strip({ title, films, id }: { title: string; films: Film[]; id: string }) {
  return <section className="mt-14"><h2 className="px-[var(--pad)] font-display text-[1.45rem] font-medium uppercase tracking-wide">{title}</h2>
    <div className="no-scrollbar mt-3 flex gap-3 overflow-x-auto px-[var(--pad)] pb-6 pt-1">{films.map((f, i) => <Thumb key={f.id} film={f} row={id} idx={i} />)}</div></section>;
}
const Menu = ({ children }: { children: React.ReactNode }) => <div role="menu" className="absolute bottom-12 right-0 z-10 min-w-[9rem] rounded-md bg-[#0a0d14]/95 p-1.5 shadow-2xl ring-1 ring-white/15 backdrop-blur">{children}</div>;
const Opt = ({ on, f, children }: { on: boolean; f: () => void; children: React.ReactNode }) => <button role="menuitemradio" aria-checked={on} onClick={f} className={`flex w-full items-center justify-between gap-4 rounded px-3 py-1.5 text-left text-sm hover:bg-white/15 ${on ? "text-white" : "text-white/70"}`}>{children}{on && <span>✓</span>}</button>;
