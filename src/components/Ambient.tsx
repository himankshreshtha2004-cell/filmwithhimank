import { useEffect, useRef } from "react";
import { useApp } from "../lib/store";

/** Real-time ambient light: the playing frame is sampled into a tiny canvas, smoothed over time and blown up behind the whole window. */
export function Ambient({ video, on, poster }: { video: HTMLVideoElement | null; on: boolean; poster?: string }) {
  const cv = useRef<HTMLCanvasElement>(null); const { reduced } = useApp();
  useEffect(() => {
    const c = cv.current; if (!c) return; const x = c.getContext("2d", { alpha: false }); if (!x) return;
    c.width = 64; c.height = 36; x.fillStyle = "#050609"; x.fillRect(0, 0, 64, 36);
    if (!on || !video) return;
    let raf = 0, last = 0, vis = true;
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; }); io.observe(c);
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      if (!vis || document.hidden || t - last < (reduced ? 250 : 66)) return; last = t;
      if (video.readyState < 2 || video.videoWidth === 0) return;
      try {
        const vw = video.videoWidth, vh = video.videoHeight, ar = 64 / 36; let sw = vw, sh = vh, sx = 0, sy = 0;
        if (vw / vh > ar) { sw = vh * ar; sx = (vw - sw) / 2; } else { sh = vw / ar; sy = (vh - sh) / 2; }
        x.globalAlpha = reduced ? 0.25 : 0.32; x.drawImage(video, sx, sy, sw, sh, 0, 0, 64, 36); x.globalAlpha = 1;
      } catch { /* cross-origin source: ambient stays on the last frame */ }
    };
    raf = requestAnimationFrame(tick); return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [video, on, reduced]);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-[5] overflow-hidden transition-opacity duration-700" style={{ opacity: on ? 1 : 0 }}>
      {poster && !video && <img src={poster} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover" style={{ filter: "blur(70px) saturate(1.5)" }} />}
      <canvas ref={cv} data-ambient className="absolute left-1/2 top-1/2 h-[135%] w-[135%] -translate-x-1/2 -translate-y-1/2" style={{ filter: "blur(48px) saturate(2) brightness(1.7) contrast(1.08)", imageRendering: "auto", opacity: 0.92 }} />
      <div className="absolute inset-0 bg-[#050609]/10" />
    </div>
  );
}
