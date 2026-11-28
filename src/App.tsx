import { AnimatePresence } from "framer-motion";
import { useEffect } from "react";
import { BY_ID } from "./data/films";
import { Backdrop } from "./components/Backdrop";
import { InfoModal } from "./components/InfoModal";
import { Nav } from "./components/Nav";
import { About, Collections, Home, Library } from "./components/Pages";
import { Player } from "./components/Player";
import { SearchOverlay } from "./components/SearchOverlay";
import { useRoute } from "./lib/router";
import { useApp } from "./lib/store";

export default function App() {
  const r = useRoute(); const { info, setInfo, searchOpen, setSearchOpen } = useApp();
  useEffect(() => {
    const k = (e: KeyboardEvent) => { const t = e.target as HTMLElement; if (e.key === "/" && !t.closest("input,textarea,select")) { e.preventDefault(); setSearchOpen(true); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [setSearchOpen]);
  useEffect(() => { document.title = r.name === "watch" && r.id && BY_ID[r.id] ? `${BY_ID[r.id].title} — Film with Himank` : "Film with Himank — AI Cinema"; }, [r]);
  // Esc on a secondary page returns home
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape" && !searchOpen && !info && !document.querySelector("[role=dialog]") && (r.name === "films" || r.name === "collections" || r.name === "about")) location.hash = "#/"; };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [r, searchOpen, info]);
  const film = r.name === "watch" && r.id ? BY_ID[r.id] : undefined;
  return (
    <>
      <Backdrop live={r.name === "home"} dim={r.name === "home" ? 0 : r.name === "watch" ? 0.85 : 0.35} />
      <Nav route={r.name} />
      <AnimatePresence mode="wait" initial={false}>
        {r.name === "home" && <Home key="home" />}
        {r.name === "films" && <Library key={"films" + r.q.toString()} q={r.q} />}
        {r.name === "collections" && <Collections key="col" />}
        {r.name === "about" && <About key="about" />}
        {r.name === "watch" && (film ? <Player key={film.id} film={film} /> : <main key="nf" className="px-[var(--pad)] pt-40"><h1 className="title-xl text-5xl">Film not found</h1><a className="btn btn-solid mt-6" href="#/">Home</a></main>)}
      </AnimatePresence>
      <SearchOverlay />
      <InfoModal film={info} onClose={() => setInfo(null)} />
    </>
  );
}
