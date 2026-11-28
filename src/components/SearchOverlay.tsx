import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { COLLECTIONS, FILMS, fmtDur } from "../data/films";
import { go } from "../lib/router";
import { useApp } from "../lib/store";
import { Close, Search } from "./Icons";

export const GENRES = [...new Set(FILMS.flatMap((f) => f.genre ?? []))].sort();
export const matches = (q: string, g: string | null) => {
  const s = q.trim().toLowerCase();
  return FILMS.filter((f) => (!g || f.genre?.includes(g)) && (!s || [f.title, f.description, f.type, f.project, ...(f.genre ?? []), ...(f.tools ?? [])].join(" ").toLowerCase().includes(s)));
};

export function SearchOverlay() {
  const { searchOpen: open, setSearchOpen, setFeatured } = useApp(); const [q, setQ] = useState(""); const [g, setG] = useState<string | null>(null); const [sel, setSel] = useState(0);
  const inp = useRef<HTMLInputElement>(null); const res = useMemo(() => matches(q, g), [q, g]);
  useEffect(() => { if (open) { setQ(""); setG(null); setSel(0); setTimeout(() => inp.current?.focus(), 50); } }, [open]);
  useEffect(() => setSel(0), [q, g]);
  useEffect(() => { if (open && res[sel]) setFeatured(res[sel].id); }, [sel, open, res, setFeatured]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (!open && e.key === "/" && !(e.target as HTMLElement)?.closest("input,textarea,select")) { e.preventDefault(); setSearchOpen(true); }
      if (!open) return;
      if (e.key === "Escape") { e.preventDefault(); setSearchOpen(false); }
      if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(res.length - 1, s + 1)); }
      if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
      if (e.key === "Enter" && res[sel]) { setSearchOpen(false); go(`/watch/${res[sel].id}`); }
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [open, res, sel, setSearchOpen]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-[6px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSearchOpen(false)}>
          <motion.div role="dialog" aria-modal="true" aria-label="Search films" className="mx-auto mt-[9vh] w-[min(52rem,92vw)]" initial={{ y: -14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 border-b border-white/30 pb-3"><Search className="text-white/70" />
              <input ref={inp} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search films, genres, tools…" aria-label="Search films" className="w-full bg-transparent font-display text-[clamp(1.4rem,3vw,2.2rem)] font-medium uppercase tracking-wide text-soft outline-none placeholder:text-white/30" />
              <button aria-label="Close search" onClick={() => setSearchOpen(false)} className="text-white/70 hover:text-white"><Close /></button></div>
            <div className="scrollx mt-3 flex gap-2 pb-1">{GENRES.map((x) => <button key={x} className="chip" aria-pressed={g === x} onClick={() => setG(g === x ? null : x)}>{x}</button>)}</div>
            <ul role="listbox" aria-label="Results" className="mt-3 max-h-[58vh] overflow-y-auto pr-1">
              {res.map((f, i) => (
                <li key={f.id} role="option" aria-selected={i === sel}>
                  <a href={`#/watch/${f.id}`} onClick={() => setSearchOpen(false)} onMouseEnter={() => setSel(i)} className={`flex items-center gap-4 rounded-xl p-2 transition-colors ${i === sel ? "bg-white/12" : "hover:bg-white/8"}`}>
                    <img src={f.media.thumb} alt="" className="h-[54px] w-24 shrink-0 rounded-md object-cover" style={f.portrait ? { width: 30 } : undefined} />
                    <div className="min-w-0 flex-1"><div className="font-display truncate text-lg font-medium uppercase tracking-wide">{f.title}</div>
                      <div className="truncate text-xs text-white/55">{COLLECTIONS.find((c) => c.id === f.collection)?.title} · {(f.genre ?? []).join(", ")}</div></div>
                    <span className="text-xs tabular-nums text-white/60">{fmtDur(f.duration)}</span>
                  </a>
                </li>
              ))}
              {res.length === 0 && <li className="p-4 text-white/55">No films match “{q}”.</li>}
            </ul>
            <div className="mt-3 text-xs text-white/40">↑ ↓ to browse · Enter to watch · Esc to close</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
