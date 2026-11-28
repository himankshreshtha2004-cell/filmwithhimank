import { useEffect, useRef, useState } from "react";
import type { Film } from "../data/films";
import { fmtDur } from "../data/films";
import { go } from "../lib/router";
import { useApp } from "../lib/store";

/** 16:9 (or 9:16) thumbnail with duration, title below, muted preview on hover. */
export function Thumb({ film, row, idx, feature = true, rank }: { film: Film; row: string; idx: number; feature?: boolean; rank?: number }) {
  const { setFeatured, fine, reduced, pos } = useApp();
  const [hot, setHot] = useState(false); const [src, setSrc] = useState<string>();
  const t = useRef<number>(); const vid = useRef<HTMLVideoElement>(null); const box = useRef<HTMLAnchorElement>(null);
  const enter = () => { if (feature) setFeatured(film.id); if (!fine || reduced) return; setHot(true); window.clearTimeout(t.current); t.current = window.setTimeout(() => setSrc(film.media.hover), 260); };
  const leave = () => { window.clearTimeout(t.current); setHot(false); setSrc(undefined); };
  useEffect(() => () => window.clearTimeout(t.current), []);
  // previews pause when off screen
  useEffect(() => {
    const v = vid.current, el = box.current; if (!v || !el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.2 });
    io.observe(el); return () => io.disconnect();
  }, [src]);
  const portrait = film.portrait;
  return (
    <a ref={box} href={`#/watch/${film.id}`} data-thumb data-row={row} data-idx={idx} data-id={film.id}
      onClick={(e) => { if ((e.currentTarget as HTMLElement).dataset.drag === "1") { e.preventDefault(); return; } pos.current.focus = film.id; }}
      onMouseEnter={enter} onMouseLeave={leave} onFocus={() => { if (feature) setFeatured(film.id, true); }} onDragStart={(e) => e.preventDefault()}
      aria-label={`${film.title}, ${fmtDur(film.duration)}`}
      className="thumb group relative block shrink-0 snap-start select-none"
      style={{ width: portrait ? "calc(var(--cardw) * 0.62)" : "var(--cardw)" }}>
      <div className={`relative overflow-hidden rounded-[14px] bg-[#0b0e14] shadow-[0_10px_28px_rgba(0,0,0,.45)] transition-[transform,box-shadow] duration-300 ease-[var(--ease)] ${hot ? "scale-[1.045] shadow-[0_18px_44px_rgba(0,0,0,.6)]" : "group-focus-visible:scale-[1.03]"}`} style={{ aspectRatio: portrait ? "9/16" : "16/9" }}>
        <img src={film.media.thumb} alt="" loading="lazy" decoding="async" draggable={false} className="absolute inset-0 h-full w-full object-cover" />
        {src && <video ref={vid} src={src} muted loop playsInline autoPlay preload="auto" aria-hidden className="absolute inset-0 h-full w-full object-cover" />}
        <span className="absolute bottom-1.5 right-1.5 rounded-md bg-black/55 px-1.5 py-[1px] text-[11px] font-medium tabular-nums tracking-wide text-white">{fmtDur(film.duration)}</span>
        {film.draft === undefined ? null : null}
        <span className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10 group-hover:ring-white/35" />
      </div>
      <div className="mt-2 pr-1">
        <div className="font-display text-[clamp(.86rem,1.05vw,1.05rem)] font-medium uppercase leading-[1.1] tracking-[.02em] text-soft line-clamp-2">{rank ? `${rank}. ` : ""}{film.title}</div>
        <div className="mt-0.5 truncate text-[11px] text-white/55">{(film.genre ?? []).slice(0, 2).join(" · ")}</div>
      </div>
    </a>
  );
}
export { go };
