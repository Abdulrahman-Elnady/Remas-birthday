# Happy Birthday, Remas — a birthday gift site

React + Vite + TypeScript + Tailwind + Framer Motion + GSAP ScrollTrigger.

    npm install
    npm run dev      # develop
    npm run build    # production build in /dist (relative paths: host it anywhere)

## Edit everything in one file
`src/config/site.config.ts` — her name, birthday date, the letter, cards, gallery,
final message and signature. Every text is `{ ar, en }`; leave a string empty to hide it.

* **Name / date** are empty on purpose, so nothing invented appears. Fill them in.
* **Photos**: put files in `public/photos/` and list them under `gallery.items`
  (`src`, `caption`, `tilt`). The 8 current polaroids are crops of the poster's illustrations.
* **Music**: put a file in `public/music/` and set `music.src` (e.g. `'/music/song.mp3'`).
  The toggle appears only then, and never autoplays.
* **Beyond What the Eyes Can See**: cards come only from the poster. Empty `items` lists show a
  quiet "page still being written". Replace with what you truly know about her.
* **The letter** (`birthday.letter`) is a sincere draft: rewrite it in your own voice.

## New in v14
* **Patient chart** (`chart`): the playful twin of the birthday report, with vitals (Kindness 98, Cake Tolerance ∞, Ambition 100, ...). Edit, add or remove entries in `chart.vitals`.
* **Dr. Remas lock-screen card** (`card`): a picture drawn by the site (name, gold seal, short line) at the end of the page. The Save button opens the iPhone share sheet (choose Save Image) and downloads a PNG elsewhere. It is made to be a wallpaper: the top third is left calm for the phone's clock.
* **Name that song** (`voices.game`): appears under Favorite Voices by itself once at least two singers have an mp3 (see the voices comment in the config). She hears a few seconds and picks the song. If the songs have titles she picks titles; without titles she picks the singer. `clipSeconds` sets the clip length.

## New in v18
* **Her name in calligraphy** (`calligraphy`, after the finale): her Arabic name writes itself stroke by stroke, right to left (each outline draws, then fills with gold ink). "Save as wallpaper" makes a phone wallpaper with the name centered below the clock area (iPhone share sheet, then Save Image). The letter outlines are drawn for the name ريماس from the Amiri typeface (SIL Open Font License); if you change `calligraphy.name`, the site shows plain text instead.
* **X-ray the gift** (`xray`, after the patient chart): she drags a scanning line across a gift box. Where it has passed, the box turns see-through and shows a cake, a heart held in arms and a family, with the list "Cake / Hugs, unlimited / One proud family" appearing under it. Edit the three labels in `xray.items`.

## Putting it on GitHub Pages
1. Create a repository on GitHub and upload everything in this folder (the zip's contents), keeping the `.github` folder.
2. In the repository: Settings, Pages, Source: **GitHub Actions**.
3. Every push to `main` builds the site (`npm ci && npm run build`) and publishes it. The address appears in the Pages settings and in the Actions run. The site works from any repository name.
4. Prefer to upload a ready-made build? Run `npm install && npm run build` on a computer, then upload the contents of the `dist` folder.

## New in v17
* **Doctor's handwriting** (`handwriting`, after Her Calling): a prescription whose lines start as unreadable scribbles and sharpen into the wish as she scrolls, ending with a "Decoded" stamp. Edit the lines in `handwriting.lines`.
* **Draw your heartbeat** (`heartbeat`, just before the finale): she draws a line with her finger, and it replaces the standard heartbeat in the finale as her signature, drawing itself there. It is saved on her phone only (nothing is sent anywhere). "Use a classic beat" is a quick alternative, "Clear" removes it.
* **Constellation** (`constellation`, after Favorite Voices): fourteen stars she connects in order, by tapping or dragging, to form the Rod of Asclepius. It lights up gold, confetti falls, and "Dr. Remas" appears. "Light them up for me" skips the game. On phones, the drawing area stops the page from scrolling while the stars are being connected, so she scrolls from the margins around it.

## Smile unfolding (inside the "future doctor" hero)
As she scrolls through the first portrait, the light around it warms up (colour returns, a soft golden light drifts across, a glow grows behind the frame) and a line appears under it. Everything follows her scroll position. To turn it into a real neutral-to-smile crossfade, set `smile.neutral` and `smile.smiling` in the config (two photos with the same 498:863 crop, in `/public/study`). Edit the line in `smile.line` / `smile.lineLight`. With reduced motion on she sees the finished state.

## Sections
Opening → Portrait → The Road to Dr. Remas → Her Calling (heart plate + prescription) → Medical report → Patient chart
→ Family wishes (shows only when you add messages in `wishes.items`) → Memories → Favorite voices → Birthday letter → Finale → Keepsake card.
The portrait used in the hero and book scene is `public/study/portrait.webp` (replace with a sharper one anytime).

## Publish on GitHub Pages
1. Create a repo and push **this whole folder** (unzipped; `package-lock.json` included, no `node_modules`).
2. Repo → Settings → Pages → Source: **GitHub Actions**.
3. Push to `main`. The workflow in `.github/workflows/deploy.yml` builds and publishes it.
   Your link will be `https://<username>.github.io/<repo>/`.
Quick alternative: run `npm run build` and upload the *contents* of `dist/` (not the folder, not the zip).

## On iPhone
- Open the link in **Safari**. Turn the volume up (the song starts when she taps the gift).
- iOS asks once for "Motion & Orientation" access when she taps the gift: allow it for tilt effects and shake-to-celebrate.
- Share → **Add to Home Screen** gives it a gift icon and opens it full-screen like an app.
