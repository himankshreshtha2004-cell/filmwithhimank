/* ==========================================================================
   THE FILM CATALOGUE — the one file you edit to add, remove or reorder films.

   ADD A FILM
   1. Put the video in a folder anywhere and add a line for it in scripts/ingest.py (SOURCES),
      then run  `python3 scripts/ingest.py my-slug`.  It writes public/films/my-slug/
      (film.mp4, preview.mp4, thumb.webp, bg.webp) and records duration, size and colours.
      — or drop your own files into public/films/my-slug/ with those names.
   2. Add an entry below. Only id, title and collection are required; everything else is optional.
      The film appears in its collection row, the All Films library and search automatically.

   EXTERNAL VIDEOS   source: { kind: "youtube", id: "dQw4w9WgXcQ" }  or  { kind: "vimeo", id: "123456" }
                     (give it poster/thumb/bg images in its folder; ambient light then uses the poster)
   QUALITY LEVELS    sources: [{ label: "1080p", src: "films/x/film-1080.mp4" }, { label: "480p", src: "..." }]
   SUBTITLES         subtitles: [{ label: "English", lang: "en", src: "films/x/en.vtt" }]

   ROWS: a film marked `spotlight: true` shows ONLY in the Spotlight row (no repeats). Rows with no films are hidden —
   so the "Advertisements" row appears as soon as you add a film with collection: "ads".

   Descriptions marked `draft: true` were written from what is on screen — replace them with your own.
   ========================================================================== */
import gen from "./generated.json";

export type Source =
  | { kind: "file"; src?: string }
  | { kind: "youtube"; id: string }
  | { kind: "vimeo"; id: string };

export interface FilmInput {
  id: string;                 // = folder name under public/films/
  title: string;
  collection: string;         // see COLLECTIONS below
  description?: string;
  year?: number;
  released?: string;          // "2026-11-20" — for "Latest" sorting (falls back to year)
  genre?: string[];
  type?: string;              // film type: "AI short film", "Commission", …
  project?: string;           // series / project name
  spotlight?: boolean;        // also appears in the Spotlight row
  source?: Source;
  sources?: { label: string; src: string }[];
  subtitles?: { label: string; lang: string; src: string }[];
  concept?: string;
  process?: string[];
  tools?: string[];
  credits?: { role: string; name: string }[];
  bts?: string[];             // ids of behind-the-scenes films
  bgPosition?: string;        // CSS object-position for the background, e.g. "70% 40%"
  draft?: boolean;            // metadata is a draft
}

export interface Collection { id: string; title: string; blurb: string }
/** Rows appear in this order; empty ones are hidden. */
export const COLLECTIONS: Collection[] = [
  { id: "spotlight", title: "Spotlight", blurb: "The strongest and most striking films." },
  { id: "myth", title: "Mythological Films", blurb: "Epics, gods and the battlefields of memory." },
  { id: "shorts", title: "AI Short Films", blurb: "Small stories told in a single breath." },
  { id: "commissioned", title: "Commissions & Immersive Work", blurb: "Films made for weddings, museums and façades." },
  { id: "vertical", title: "Vertical Films & Reels", blurb: "Made for the tall screen." },
  { id: "ads", title: "Advertisements", blurb: "Commercial films and product ads." },
  { id: "ads-vertical", title: "Vertical Advertisements", blurb: "Product ads made for the tall screen." },
];

const ME = [{ role: "Created by", name: "Himank" }];

export const FILM_INPUT: FilmInput[] = [
  { id: "shiv-shakti", title: "Shiv Shakti", year: 2026, collection: "myth", spotlight: true, genre: ["Mythology", "Fantasy", "Cosmic"], type: "AI short film", project: "Mythological Worlds",
    description: "Shiva in meditation among the stars; Shakti rises out of fire, and the two become one before the cosmos opens.", draft: true, credits: ME },
  { id: "karna-arjun", title: "Karna vs Arjun", collection: "myth", spotlight: true, genre: ["Mythology", "Action", "Epic"], type: "AI short film", project: "Mythological Worlds",
    description: "Two chariots, two archers, one desert battlefield — arrows of light meet in mid-air in a duel from the Mahabharata.", draft: true, credits: ME },
  { id: "ananta", title: "Ananta", year: 2026, collection: "myth", spotlight: true, genre: ["Mythology", "Fantasy", "Epic"], type: "AI short film", project: "Mythological Worlds",
    description: "Vishnu wakes on the cosmic ocean as demons rise from the deep — a mythic battle told in fire, storm and starlight.", credits: ME },
  { id: "chhau", title: "Chhau", year: 2026, collection: "shorts", genre: ["Dance", "Cultural", "Mythology"], type: "AI short film", project: "Mythological Worlds",
    description: "Masks, drums and a ring of fire — the Chhau dance, reimagined in firelight.", credits: ME },
  { id: "two-worlds", title: "Two Worlds", year: 2026, collection: "commissioned", spotlight: true, genre: ["Romance", "Wedding", "Drama"], type: "Wedding invitation film", project: "Commissions",
    description: "A wedding invitation film for Rohan & Reetika — two separate journeys, one story.", credits: ME },
  { id: "the-waterfall", title: "The Waterfall", year: 2026, collection: "shorts", spotlight: true, genre: ["Romance", "Drama", "Nature"], type: "AI short film", project: "Original Shorts",
    description: "A soldier and a woman meet at the foot of a waterfall: a first encounter told in mist and light.", credits: ME },
  { id: "ice-rink", title: "Ice Rink", year: 2026, collection: "shorts", genre: ["Fantasy", "Action", "Sport"], type: "AI short film", project: "Original Shorts",
    description: "A figure skater falls mid-performance as a monster of ice bursts through the rink — she gets up and answers it in front of a roaring crowd.", draft: true, credits: ME },
  { id: "the-crumb", title: "The Crumb", year: 2026, collection: "shorts", genre: ["Animation", "Drama", "Family"], type: "AI animation", project: "Original Shorts",
    description: "A hungry boy and a stray puppy meet on a sunset rooftop — and he decides the last piece of bread is worth sharing.", draft: true, credits: ME },
  { id: "indian-museum", title: "Indian Museum, Kolkata", collection: "commissioned", genre: ["Explainer", "Animation", "Archaeology"], type: "Freelance · animated explainer", project: "Commissions",
    description: "An animated explainer on archaeology — digging, the layers of the earth and the objects they hold — made as freelance work for the Indian Museum, Kolkata.", draft: true, credits: ME },
  { id: "gail-day-2026", title: "GAIL Day 2026", year: 2026, collection: "commissioned", genre: ["Projection", "Brand film", "Industrial"], type: "Projection film", project: "Commissions",
    description: "Pipelines and refinery towers glow into the GAIL emblem — a title film for GAIL Day 2026.", draft: true, credits: ME },

  { id: "narayanastra", title: "Ashwathama's Narayanastra", year: 2025, collection: "vertical", genre: ["Mythology", "Epic", "War"], type: "AI short film", project: "Mythological Worlds",
    description: "Ashwathama releases the Narayanastra on the battlefield of Kurukshetra — a Mahabharata episode told in gold, fire and storm.", draft: true, credits: ME },
  { id: "the-last-butterfly", title: "The Last Butterfly", year: 2026, collection: "vertical", genre: ["Animation", "Family", "Environment"], type: "AI animation", project: "Original Shorts",
    description: "A boy and his animal friends follow a glowing blue butterfly into a polluted, dying forest — and clean the river until the light returns.", draft: true, credits: ME },
  { id: "violet", title: "Violet", year: 2026, collection: "vertical", genre: ["Fantasy", "Action", "Sci-fi"], type: "AI short film", project: "Original Shorts",
    description: "On a ruined rooftop, a wounded woman cups a crystal of light — feathers swirl, gold rings ignite, and she rises as a winged guardian in white armour.", draft: true, credits: ME },
  { id: "ardhanari", title: "Ardhanari", year: 2026, collection: "vertical", genre: ["Mythology", "Experimental", "Retro"], type: "AI short film", project: "Mythological Worlds",
    description: "Shiva and Shakti, shot like a lost 70s reel — glitter, skin and light, until the two become one.", credits: ME },
  { id: "the-door", title: "The Door", year: 2026, collection: "vertical", genre: ["Sci-fi", "Thriller", "Fantasy"], type: "AI short film", project: "Original Shorts",
    description: "A man opens a glowing door in a quiet garage and is pulled through it, falling through shattered glass and a thousand other worlds.", draft: true, credits: ME },
  { id: "gail-christmas", title: "GAIL Tower — Christmas", collection: "vertical", genre: ["Projection", "Festive", "Brand film"], type: "Projection film", project: "Commissions",
    description: "Christmas visuals for a tower façade: snowfall, a lit tree, Santa's sleigh and a gift that opens into “Merry Christmas”.", draft: true, credits: ME },

  /* ---- added 29 Nov 2026 ---- */
  { id: "unfinished", title: "Unfinished", year: 2026, released: "2026-11-29", collection: "shorts", genre: ["Romance", "Drama", "Campus"], type: "AI short film", project: "Original Shorts",
    description: "Aisha and Raghav pass as strangers on a rain-soaked campus, then share coffee, a lakeside sunset and one last night under an umbrella — a story that ends but stays.", draft: true, credits: ME },
  { id: "room-307", title: "Room 307", year: 2026, released: "2026-11-29", collection: "shorts", genre: ["Mystery", "Thriller", "Atmospheric"], type: "AI short film · trailer", project: "Original Shorts",
    description: "A woman with a recorder follows a brass key to an old hotel in the mist — some rooms keep secrets; this one keeps memories.", draft: true, credits: ME },
  { id: "from-idea-to-film", title: "From Idea to Film", year: 2026, released: "2026-11-29", collection: "shorts", genre: ["Behind the scenes", "Creative process", "AI"], type: "AI short film", project: "Original Shorts",
    description: "A line of text becomes a sketch, then a cliff-top world, then an edit — the journey from idea to film, created with human creativity and AI.", draft: true, credits: ME },
  { id: "independence-day-2026", title: "Happy 80th Independence Day", year: 2026, released: "2026-11-29", collection: "shorts", genre: ["Patriotic", "Tribute", "Projection"], type: "AI tribute film", project: "Original Shorts",
    description: "A boy draws the nation he dreams of; he wakes to the Red Fort alight with colour — a salute to the spirit of those who build India every day.", draft: true, credits: ME },
  { id: "eclat-de-fruit", title: "Éclat de Fruit", year: 2026, released: "2026-11-29", collection: "ads", genre: ["Perfume", "Product film", "Summer"], type: "AI advertisement", project: "Advertisements",
    description: "A perfume bottle on a sea-washed rock at sunset, with citrus, berry and jasmine splashes — “Summer, bottled forever.”", draft: true, credits: ME },
  { id: "aurora-smart-glasses", title: "Aurora — Smart Glasses", year: 2026, released: "2026-11-29", collection: "ads", genre: ["Tech", "Product film", "Wearables"], type: "AI advertisement", project: "Advertisements",
    description: "Smart glasses emerge from smoke and light, then a city skyline fills with data — Aurora, by Ethereal Labs.", draft: true, credits: ME },
  { id: "818-tequila", title: "818 Tequila Blanco", year: 2026, released: "2026-11-29", collection: "ads", genre: ["Beverage", "Lifestyle", "Summer"], type: "AI advertisement", project: "Advertisements",
    description: "Lime, salt and a poolside margarita — “Elevate your summer. 100% agave, 100% vibe.”", draft: true, credits: ME },
  { id: "aloe-skincare", title: "Aloe & Cucumber Skincare", year: 2026, released: "2026-11-29", collection: "ads-vertical", genre: ["Skincare", "Product film", "Vertical"], type: "AI advertisement", project: "Advertisements",
    description: "Aloe, cucumber and water splash around a green glass bottle in a vertical product film.", draft: true, credits: ME },
  { id: "fanta-orange", title: "Fanta — Added Orange", year: 2026, released: "2026-11-29", collection: "ads-vertical", genre: ["Beverage", "Product film", "Vertical"], type: "AI advertisement", project: "Advertisements",
    description: "A condensation-beaded can, fizz and orange swirls burst across the frame in a vertical spot.", draft: true, credits: ME },
  { id: "lip-gloss", title: "Lip Gloss", year: 2026, released: "2026-11-29", collection: "ads-vertical", genre: ["Beauty", "Product film", "Vertical"], type: "AI advertisement", project: "Advertisements",
    description: "A glossy pink product film — a lotus-shaped reveal, melting gloss and glitter in a vertical format.", draft: true, credits: ME },
  { id: "aura-headphones", title: "Aura — Headphones", year: 2026, released: "2026-11-29", collection: "ads-vertical", genre: ["Audio", "Product film", "Vertical"], type: "AI advertisement", project: "Advertisements",
    description: "A woman in a loud city finds her frequency — “The world never became quieter. You simply found your frequency.”", draft: true, credits: ME },
];

/* ---------------- derived (you normally don't touch this) ---------------- */
type G = { duration: number; w: number; h: number; portrait: boolean; contain?: boolean; audio: boolean; palette: { dom: string; acc: string; dark: string }; coverT: number };
const GEN = gen as unknown as Record<string, G>;

export interface Film extends FilmInput {
  duration: number; portrait: boolean; contain: boolean; w: number; h: number; audio: boolean;
  palette: { dom: string; acc: string; dark: string };
  media: { film: string; preview: string; hover: string; thumb: string; bg: string };
  source: Source; order: number;
}

const base = (id: string) => `films/${id}/`;
export const FILMS: Film[] = FILM_INPUT.filter((f) => GEN[f.id]).map((f, order) => {
  const g = GEN[f.id];
  return { ...f, duration: g.duration, portrait: g.portrait, contain: g.contain ?? g.portrait, w: g.w, h: g.h, audio: g.audio, palette: g.palette, order,
    media: { film: base(f.id) + "film.mp4", preview: base(f.id) + "preview.mp4", hover: base(f.id) + "hover.mp4", thumb: base(f.id) + "thumb.webp", bg: base(f.id) + "bg.webp" },
    source: f.source ?? { kind: "file" } };
});
export const MISSING = FILM_INPUT.filter((f) => !GEN[f.id]).map((f) => f.id);
export const BY_ID: Record<string, Film> = Object.fromEntries(FILMS.map((f) => [f.id, f]));

export interface Row { id: string; title: string; blurb: string; films: Film[]; portrait: boolean }
export const ROWS: Row[] = COLLECTIONS.map((c) => {
  const films = c.id === "spotlight" ? FILMS.filter((f) => f.spotlight) : FILMS.filter((f) => f.collection === c.id && !f.spotlight);
  return { id: c.id, title: c.title, blurb: c.blurb, films, portrait: films.length > 0 && films.every((f) => f.portrait) };
}).filter((r) => r.films.length > 0);
/** Films with an unknown collection still show up, in a catch-all row. */
const known = new Set(COLLECTIONS.map((c) => c.id));
const strays = FILMS.filter((f) => !known.has(f.collection));
if (strays.length) ROWS.push({ id: "more", title: "More Films", blurb: "", films: strays, portrait: false });

/** Playback order for next / previous: the rows, top to bottom, each film once. */
export const PLAYLIST: Film[] = (() => { const seen = new Set<string>(); const out: Film[] = []; for (const r of ROWS) for (const f of r.films) if (!seen.has(f.id)) { seen.add(f.id); out.push(f); } return out; })();

export const fmtDur = (s: number) => { const m = Math.floor(s / 60), x = Math.round(s % 60); const mm = x === 60 ? m + 1 : m, ss = x === 60 ? 0 : x; return `${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`; };
export const fmtDurLong = (s: number) => { const m = Math.floor(s / 60), x = Math.round(s % 60); return m ? `${m} min${x ? ` ${x} s` : ""}` : `${x} s`; };
export const fileSrc = (f: Film) => (f.source.kind === "file" ? f.source.src ?? f.media.film : "");
