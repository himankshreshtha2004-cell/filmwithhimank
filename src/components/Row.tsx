import { useEffect, useRef } from "react";
import type { Film } from "../data/films";
import { Thumb } from "./Thumb";
import { Left, Right } from "./Icons";
import { useApp } from "../lib/store";

/** A horizontally scrollable collection: mouse drag, trackpad, arrow buttons, keyboard. */
export function Row({ id, title, films, feature = true }: { id: string; title: string; films: Film[]; feature?: boolean }) {
  const { pos } = useApp(); const sc = useRef<HTMLDivElement>(null);
  useEffect(() => { const el = sc.current; if (el && pos.current.rows[id]) el.scrollLeft = pos.current.rows[id]; }, [id, pos]);
  // drag with the mouse (touch and trackpad scroll natively)
  useEffect(() => {
    const el = sc.current; if (!el) return; let down = false, sx = 0, sl = 0, moved = 0;
    const d = (e: PointerEvent) => { if (e.pointerType !== "mouse" || e.button !== 0) return; down = true; sx = e.clientX; sl = el.scrollLeft; moved = 0; };
    const m = (e: PointerEvent) => { if (!down) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); if (moved > 6) { el.style.scrollSnapType = "none"; el.scrollLeft = sl - dx; el.querySelectorAll<HTMLElement>("[data-thumb]").forEach((a) => (a.dataset.drag = "1")); } };
    const u = () => { if (!down) return; down = false; el.style.scrollSnapType = ""; window.setTimeout(() => el.querySelectorAll<HTMLElement>("[data-thumb]").forEach((a) => delete a.dataset.drag), 30); };
    el.addEventListener("pointerdown", d); window.addEventListener("pointermove", m); window.addEventListener("pointerup", u);
    return () => { el.removeEventListener("pointerdown", d); window.removeEventListener("pointermove", m); window.removeEventListener("pointerup", u); };
  }, []);
  const by = (dir: 1 | -1) => sc.current?.scrollBy({ left: dir * sc.current.clientWidth * 0.82, behavior: "smooth" });
  return (
    <section className="group/row relative pb-[clamp(18px,3.4vh,40px)]" aria-label={title}>
      <h2 className="font-display px-[var(--pad)] pb-2.5 text-[clamp(1rem,1.45vw,1.45rem)] font-medium uppercase tracking-[.03em] text-soft">{title}</h2>
      <div className="relative">
        <div ref={sc} onScroll={(e) => { pos.current.rows[id] = (e.currentTarget as HTMLDivElement).scrollLeft; }} className="scrollx flex cursor-grab gap-[clamp(8px,.95vw,16px)] px-[var(--pad)] pb-3 pt-3 active:cursor-grabbing -mt-3" style={{ scrollPaddingLeft: "var(--pad)" }}>
          {films.map((f, i) => <Thumb key={f.id} film={f} row={id} idx={i} feature={feature} />)}
          <div className="w-[var(--pad)] shrink-0" aria-hidden />
        </div>
        <button aria-label={`Scroll ${title} left`} onClick={() => by(-1)} className="absolute left-0 top-0 hidden h-[calc(var(--cardw)*9/16)] w-[var(--pad)] items-center justify-center bg-gradient-to-r from-black/60 to-transparent opacity-0 transition-opacity focus-visible:opacity-100 group-hover/row:opacity-100 md:flex"><Left /></button>
        <button aria-label={`Scroll ${title} right`} onClick={() => by(1)} className="absolute right-0 top-0 hidden h-[calc(var(--cardw)*9/16)] w-[var(--pad)] items-center justify-center bg-gradient-to-l from-black/60 to-transparent opacity-0 transition-opacity focus-visible:opacity-100 group-hover/row:opacity-100 md:flex"><Right /></button>
      </div>
    </section>
  );
}
