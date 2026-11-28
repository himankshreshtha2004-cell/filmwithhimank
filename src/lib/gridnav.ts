import { useEffect } from "react";
/** Arrow keys move between thumbnails (← → along a row, ↑ ↓ between rows); Enter opens (native link). */
export function useGridNav(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const k = (e: KeyboardEvent) => {
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
      const t = e.target as HTMLElement; if (t?.closest("input,textarea,select,[role=dialog]") || e.metaKey || e.ctrlKey || e.altKey) return;
      if (document.querySelector("[role=dialog]")) return;
      const all = [...document.querySelectorAll<HTMLElement>("a[data-thumb]")]; if (!all.length) return;
      const cur = document.activeElement as HTMLElement | null; const ci = cur && all.includes(cur) ? all.indexOf(cur) : -1;
      e.preventDefault();
      if (ci < 0) { all[0].focus({ preventScroll: false }); return; }
      const row = cur!.dataset.row!, idx = +cur!.dataset.idx!; let next: HTMLElement | undefined;
      const inRow = all.filter((a) => a.dataset.row === row);
      if (e.key === "ArrowRight") next = inRow.find((a) => +a.dataset.idx! === idx + 1);
      if (e.key === "ArrowLeft") next = inRow.find((a) => +a.dataset.idx! === idx - 1);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        const rows = [...new Set(all.map((a) => a.dataset.row!))]; const ri = rows.indexOf(row) + (e.key === "ArrowDown" ? 1 : -1);
        if (rows[ri]) { const r = all.filter((a) => a.dataset.row === rows[ri]); next = r.find((a) => +a.dataset.idx! === idx) ?? r[Math.min(idx, r.length - 1)]; }
      }
      if (next) { next.focus({ preventScroll: true }); next.scrollIntoView({ inline: "nearest", block: e.key.includes("Arrow") && (e.key === "ArrowUp" || e.key === "ArrowDown") ? "center" : "nearest", behavior: "smooth" }); }
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [active]);
}
