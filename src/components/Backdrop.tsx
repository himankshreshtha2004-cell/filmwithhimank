import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { Film } from "../data/films";
import { useApp } from "../lib/store";

/** The full-window cinematic background: it IS the selected film (poster, then a muted preview), crossfading as the selection changes. */
function Layer({ film, live, dim }: { film: Film; live: boolean; dim: number }) {
  const { reduced } = useApp();
  const vid = useRef<HTMLVideoElement>(null); const [ready, setReady] = useState(false); const [src, setSrc] = useState<string | undefined>();
  useEffect(() => { if (!live) { setSrc(undefined); setReady(false); return; } const t = window.setTimeout(() => setSrc(film.media.preview), 1100); return () => window.clearTimeout(t); }, [live, film]);
  useEffect(() => {
    const v = vid.current; if (!v) return;
    const vis = () => { if (document.hidden || !live) v.pause(); else v.play().catch(() => {}); };
    document.addEventListener("visibilitychange", vis); vis(); return () => document.removeEventListener("visibilitychange", vis);
  }, [src, live]);
  const portrait = film.contain;
  const media = (cls: string, style?: React.CSSProperties) => (
    <>
      <img src={film.media.bg} alt="" draggable={false} className={cls} style={style} />
      {src && <video ref={vid} src={src} muted loop playsInline autoPlay preload="auto" onPlaying={() => setReady(true)} aria-hidden className={cls + " transition-opacity duration-[1200ms]"} style={{ ...style, opacity: ready ? 1 : 0 }} />}
    </>
  );
  return (
    <motion.div className="absolute inset-0 overflow-hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0.01 : 0.9, ease: [0.4, 0, 0.2, 1] }}>
      {portrait ? (
        <>
          {/* sides: the same frame enlarged, softly out of focus — the portrait film itself stays sharp on the right */}
          <img src={film.media.bg} alt="" draggable={false} className="absolute inset-0 h-full w-full scale-125 object-cover opacity-70" style={{ filter: "blur(34px) saturate(1.2) brightness(.8)" }} />
          <div className="absolute inset-y-0 right-0 flex items-center justify-end pr-[clamp(0px,7vw,140px)] max-md:left-0 max-md:justify-center max-md:pr-0 max-md:pt-[26vh]">
            <div className="relative h-full max-md:h-[78%]" style={{ aspectRatio: `${film.w}/${film.h}`, maxWidth: "100%" }}>
              {media("absolute inset-0 h-full w-full object-cover")}
            </div>
          </div>
        </>
      ) : (
        <div className="absolute inset-0 max-md:left-[-18%] max-md:right-[-18%]">{media("absolute inset-0 h-full w-full object-cover", { objectPosition: film.bgPosition ?? "60% 40%", transform: reduced ? undefined : "scale(1.03)" })}</div>
      )}
      <div className="absolute inset-0 bg-black" style={{ opacity: dim }} />
    </motion.div>
  );
}

export function Backdrop({ live, dim = 0 }: { live: boolean; dim?: number }) {
  const { featured } = useApp(); const [sy, setSy] = useState(0);
  useEffect(() => { let r = 0; const f = () => { cancelAnimationFrame(r); r = requestAnimationFrame(() => setSy(Math.min(1, window.scrollY / (window.innerHeight * 0.75)))); }; f(); window.addEventListener("scroll", f, { passive: true }); return () => { window.removeEventListener("scroll", f); cancelAnimationFrame(r); }; }, []);
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-obsidian" aria-hidden>
      <AnimatePresence initial={false}>
        <Layer key={featured.id} film={featured} live={live} dim={dim} />
      </AnimatePresence>
      {/* atmosphere + readability: tinted by the film, soft behind the text, light over the picture so it stays visible behind the catalogue */}
      <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, color-mix(in srgb, var(--c-dark) 88%, #000) 0%, color-mix(in srgb, var(--c-dark) 62%, transparent) 30%, transparent 62%)" }} />
      <div className="absolute inset-0" style={{ background: "radial-gradient(120% 80% at 8% 0%, color-mix(in srgb, var(--c-acc) 22%, transparent), transparent 60%)", mixBlendMode: "screen", opacity: 0.55 }} />
      <div className="absolute inset-0" style={{ background: "linear-gradient(to top, #050609e6 0%, color-mix(in srgb, var(--c-dark) 45%, transparent) 26%, transparent 46%)" }} />
      <div className="absolute inset-x-0 top-0 h-40" style={{ background: "linear-gradient(to bottom, rgba(5,6,9,.62), transparent)" }} />
      <div className="absolute inset-0 bg-obsidian" style={{ opacity: sy * 0.62 }} />
      <div className="grain absolute inset-0" />
    </div>
  );
}
