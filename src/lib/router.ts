import { useEffect, useState } from "react";
/** Tiny hash router: #/ · #/films · #/collections · #/about · #/watch/<id> */
export interface Route { name: "home" | "films" | "collections" | "about" | "watch"; id?: string; q: URLSearchParams }
const parse = (): Route => {
  const h = location.hash.replace(/^#/, "") || "/"; const [path, qs] = h.split("?"); const p = path.split("/").filter(Boolean);
  const q = new URLSearchParams(qs || "");
  if (p[0] === "watch" && p[1]) return { name: "watch", id: decodeURIComponent(p[1]), q };
  if (p[0] === "films") return { name: "films", q };
  if (p[0] === "collections") return { name: "collections", q };
  if (p[0] === "about") return { name: "about", q };
  return { name: "home", q };
};
export const go = (to: string) => { if (location.hash === "#" + to) return; location.hash = to; };
export const back = (fallback = "/") => { if (history.length > 1 && (history.state as any)?.idx > 0) history.back(); else go(fallback); };
export function useRoute() {
  const [r, setR] = useState<Route>(parse);
  useEffect(() => { const f = () => setR(parse()); window.addEventListener("hashchange", f); return () => window.removeEventListener("hashchange", f); }, []);
  return r;
}
