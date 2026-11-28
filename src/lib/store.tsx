import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { BY_ID, PLAYLIST, type Film } from "../data/films";

export const prefersReduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
export const finePointer = () => typeof matchMedia !== "undefined" && matchMedia("(hover: hover) and (pointer: fine)").matches;

interface Ctx {
  featured: Film; setFeatured: (id: string, now?: boolean) => void;
  ambient: boolean; setAmbient: (v: boolean) => void;
  reduced: boolean; fine: boolean;
  /** browsing position kept while a film is open */
  pos: React.MutableRefObject<{ y: number; rows: Record<string, number>; focus?: string }>;
  searchOpen: boolean; setSearchOpen: (v: boolean) => void;
  info: Film | null; setInfo: (f: Film | null) => void;
}
const C = createContext<Ctx>(null as unknown as Ctx);
export const useApp = () => useContext(C);

export function Provider({ children }: { children: ReactNode }) {
  const [fid, setFid] = useState(PLAYLIST[0].id);
  const [ambient, setAmbientS] = useState(() => { try { return localStorage.getItem("ambient") !== "0"; } catch { return true; } });
  const [searchOpen, setSearchOpen] = useState(false);
  const [info, setInfo] = useState<Film | null>(null);
  const pos = useRef({ y: 0, rows: {} as Record<string, number>, focus: undefined as string | undefined });
  const timer = useRef<number>();
  const reduced = useMemo(prefersReduced, []); const fine = useMemo(finePointer, []);
  const setFeatured = useCallback((id: string, now = false) => {
    window.clearTimeout(timer.current);
    if (!BY_ID[id]) return;
    if (now) setFid(id); else timer.current = window.setTimeout(() => setFid(id), 170);
  }, []);
  const setAmbient = useCallback((v: boolean) => { setAmbientS(v); try { localStorage.setItem("ambient", v ? "1" : "0"); } catch {} }, []);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const featured = BY_ID[fid];
  // atmosphere: the whole interface inherits the colours of the selected film
  useEffect(() => { const s = document.documentElement.style; s.setProperty("--c-dom", featured.palette.dom); s.setProperty("--c-acc", featured.palette.acc); s.setProperty("--c-dark", featured.palette.dark); }, [featured]);
  useEffect(() => { document.documentElement.classList.add("atmo"); }, []);
  return <C.Provider value={{ featured, setFeatured, ambient, setAmbient, reduced, fine, pos, searchOpen, setSearchOpen, info, setInfo }}>{children}</C.Provider>;
}
