# Film with Himank — AI Cinema

Streaming-style portfolio of AI films. Vite + React + TypeScript + Tailwind + Framer Motion.

    npm install
    npm run dev        # local
    npm run build      # -> dist/  (deploy to Netlify: build command `npm run build`, publish dir `dist`)

## Add a film
1. Add a line for it in `scripts/ingest.py` (SOURCES + COVERS), run `python3 scripts/ingest.py my-slug` (needs ffmpeg, python, opencv, pillow, torch+spandrel for upscaling).
   Or drop `film.mp4, preview.mp4, hover.mp4, thumb.webp, bg.webp` into `public/films/my-slug/`.
2. Add an entry in `src/data/films.ts` (collection `ads` = Advertisements row).

Media lives in `public/films/<slug>/` (uploaded in separate parts because of GitHub's web-upload limits).
