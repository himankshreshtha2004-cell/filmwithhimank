import { useEffect, useState } from "react";
import { SITE } from "../data/site";
import { go, type Route } from "../lib/router";
import { useApp } from "../lib/store";
import { Menu, Search, Close } from "./Icons";

const LINKS: [string, string, Route["name"]][] = [["Home", "/", "home"], ["All Films", "/films", "films"], ["Collections", "/collections", "collections"], ["About", "/about", "about"]];

export function Nav({ route }: { route: Route["name"] }) {
  const { setSearchOpen } = useApp(); const [open, setOpen] = useState(false); const [sc, setSc] = useState(false);
  useEffect(() => { const f = () => setSc(window.scrollY > 30); f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, []);
  useEffect(() => setOpen(false), [route]);
  const link = (l: [string, string, Route["name"]]) => (
    <a key={l[0]} href={`#${l[1]}`} aria-current={route === l[2] ? "page" : undefined} className={`relative py-1 text-[.95rem] font-medium transition-colors hover:text-white ${route === l[2] ? "text-white" : "text-white/70"}`}>
      {l[0]}{route === l[2] && <span className="absolute inset-x-0 -bottom-0.5 h-px bg-white" />}
    </a>
  );
  return (
    <header className={`fixed inset-x-0 top-0 z-40 transition-[background-color,backdrop-filter] duration-300 ${sc || open ? "bg-[#050609]/72 backdrop-blur-xl" : ""}`}>
      <nav aria-label="Main" className="flex h-[68px] items-center gap-8 px-[var(--pad)]">
        <a href="#/" aria-label={`${SITE.name} — home`} className="flex items-baseline gap-2.5">
          <span className="font-display text-[1.9rem] font-semibold leading-none tracking-[.2em] text-soft">{SITE.wordmark}</span>
          <span className="hidden text-[.62rem] font-medium uppercase tracking-[.42em] text-white/60 sm:inline">{SITE.sub}</span>
        </a>
        <div className="ml-auto hidden items-center gap-7 md:flex">
          {LINKS.map(link)}
          <button aria-label="Search films" onClick={() => setSearchOpen(true)} className="text-white/80 transition-colors hover:text-white"><Search /></button>
          <a href={`mailto:${SITE.email}`} className="text-[.95rem] font-medium text-white/70 transition-colors hover:text-white">Contact</a>
        </div>
        <div className="ml-auto flex items-center gap-4 md:hidden">
          <button aria-label="Search films" onClick={() => setSearchOpen(true)}><Search /></button>
          <button aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((o) => !o)}>{open ? <Close /> : <Menu />}</button>
        </div>
      </nav>
      {open && <div className="flex flex-col gap-4 bg-black/80 px-[var(--pad)] pb-5 pt-2 backdrop-blur-md md:hidden">{LINKS.map(link)}<a href={`mailto:${SITE.email}`} className="text-white/70">Contact</a></div>}
    </header>
  );
}
