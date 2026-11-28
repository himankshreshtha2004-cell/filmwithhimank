import { AnimatePresence, motion } from "framer-motion";
import { COLLECTIONS, fmtDur } from "../data/films";
import { go } from "../lib/router";
import { useApp } from "../lib/store";
import { Info, Play } from "./Icons";

/** Film information, upper left — it follows whichever film is selected. */
export function Hero() {
  const { featured: f, setInfo, reduced } = useApp(); const col = COLLECTIONS.find((c) => c.id === f.collection);
  const d = reduced ? 0.01 : 0.55; const ease = [0.22, 0.8, 0.2, 1] as const;
  return (
    <div className="px-[var(--pad)] pt-[clamp(84px,17vh,190px)]" style={{ minHeight: "clamp(380px,56vh,720px)" }}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={f.id} className="max-w-[min(46rem,92vw)] md:max-w-[min(46rem,54vw)]" initial={{ opacity: 0, y: reduced ? 0 : 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduced ? 0 : -8 }} transition={{ duration: d, ease }}>
          <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] font-medium uppercase tracking-[.16em] text-white/70">
            <span style={{ color: "color-mix(in srgb, var(--c-acc) 55%, white)" }}>{f.type ?? "AI film"}</span>
            {col && f.collection !== "spotlight" && <><span className="opacity-40">/</span><span>{col.title}</span></>}
          </div>
          <h1 className="title-xl text-[clamp(2.5rem,6.2vw,6.6rem)]">{f.title}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[clamp(.85rem,1vw,1rem)] font-medium text-white/85">
            {f.year && <span>{f.year}</span>}
            {f.genre && f.genre.length > 0 && <><i className="h-1 w-1 rounded-full bg-white/50" /><span>{f.genre.slice(0, 3).join(" · ")}</span></>}
            <i className="h-1 w-1 rounded-full bg-white/50" /><span className="tabular-nums">{fmtDur(f.duration)}</span>
            <span className="rounded-md border border-white/40 px-1.5 text-[11px] leading-[18px]">{f.portrait ? "VERTICAL" : "HD"}</span>
          </div>
          <p className="mt-4 max-w-[38rem] text-[clamp(1rem,1.35vw,1.4rem)] leading-snug text-white/92 line-clamp-3 [text-shadow:0_1px_18px_rgba(0,0,0,.55)]">{f.description}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button className="btn btn-solid" onClick={() => go(`/watch/${f.id}`)}><Play width={18} height={18} /> Watch Film</button>
            <button className="btn btn-ghost" onClick={() => setInfo(f)}><Info width={18} height={18} /> More Information</button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
