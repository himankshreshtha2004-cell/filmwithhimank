import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { BY_ID, COLLECTIONS, fmtDurLong, type Film } from "../data/films";
import { go } from "../lib/router";
import { Close, Play } from "./Icons";

export const Todo = ({ children = "To be added" }: { children?: string }) => <span className="italic text-white/40">{children}</span>;

export function Details({ f }: { f: Film }) {
  const col = COLLECTIONS.find((c) => c.id === f.collection);
  const row = (k: string, v: React.ReactNode) => <div className="grid grid-cols-[7.5rem_1fr] gap-3 py-2 text-[.92rem]"><dt className="text-white/50">{k}</dt><dd className="text-white/90">{v}</dd></div>;
  return (
    <dl className="divide-y divide-white/10">
      {row("Type", f.type ?? "AI film")}{row("Collection", col?.title ?? "—")}{f.project && row("Project", f.project)}
      {row("Genre", f.genre?.join(", ") || <Todo />)}{row("Year", f.year ?? <Todo />)}{row("Runtime", fmtDurLong(f.duration))}{row("Format", `${f.w}×${f.h} · ${f.portrait ? "Portrait" : "Landscape"}`)}
      {row("AI tools", f.tools?.length ? f.tools.join(", ") : <Todo />)}
      {row("Credits", f.credits?.length ? f.credits.map((c) => `${c.role}: ${c.name}`).join(" · ") : <Todo />)}
    </dl>
  );
}

export function InfoModal({ film, onClose }: { film: Film | null; onClose: () => void }) {
  useEffect(() => { if (!film) return; const k = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } }; window.addEventListener("keydown", k, true); return () => window.removeEventListener("keydown", k, true); }, [film, onClose]);
  return (
    <AnimatePresence>
      {film && (
        <motion.div className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-0 backdrop-blur-[3px] md:items-center md:p-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div role="dialog" aria-modal="true" aria-label={`${film.title} — information`} className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-[#0a0d14]/96 p-6 shadow-2xl ring-1 ring-white/10 md:rounded-3xl md:p-9"
            initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 0.8, 0.2, 1] }} onClick={(e) => e.stopPropagation()}>
            <button aria-label="Close" onClick={onClose} className="absolute right-4 top-4 text-white/70 hover:text-white"><Close /></button>
            <div className="text-[12px] font-medium uppercase tracking-[.16em]" style={{ color: "color-mix(in srgb, var(--c-acc) 55%, white)" }}>{film.type ?? "AI film"}</div>
            <h2 className="title-xl mt-2 text-[clamp(2rem,4vw,3.2rem)]">{film.title}</h2>
            <p className="mt-4 text-[1.05rem] leading-relaxed text-white/90">{film.description}</p>
            {film.draft && <p className="mt-2 text-[.8rem] italic text-white/45">Draft description, written from what is on screen — edit it in src/data/films.ts.</p>}
            <div className="mt-6"><Details f={film} /></div>
            <button className="btn btn-solid mt-7" onClick={() => { onClose(); go(`/watch/${film.id}`); }}><Play width={18} height={18} /> Watch Film</button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
export { BY_ID };
