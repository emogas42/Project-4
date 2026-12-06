# CLAUDE.md – Elmaddin Gasimov's portfolio (SITE 1101, Project 4)

Personal portfolio for SITE 1101 (Principles of Information Systems), ADA University.
Hosted on **GitHub Pages**: https://emogas42.github.io/Project-4/ (repo: https://github.com/emogas42/Project-4)

Read this file before every task. These rules outrank convenience.

---

## 1. Hard rules

### Tech
- Static site only: plain **HTML, CSS, vanilla JavaScript**.
- No frameworks, no build step, no npm, no `package.json`.
- No libraries from CDNs, **with one exception (owner's decision):** the Home page loads
  three.js r134 (cdnjs) and Vanta.js 0.5.24 BIRDS (jsDelivr). Keep versions pinned.
- Every page must work when opened from GitHub Pages (relative paths only, e.g. `css/base.css`,
  never `/css/base.css`, because the site may live under a sub-path).

### Course requirements
- Pages: `index.html` (Home: profile photo + short intro), `about.html` (background,
  qualifications, activities), `projects.html` (Project 1 Logic Gates, Project 2 Hour of Code,
  Project 3 Robotics – each with title, description, photos and video), `play.html`
  (interactive gamified resume).
- A navigation bar and a footer on **every** page.
- An icon linking to the GitHub repository (in the footer, and optionally in the nav).
- Clean, modular code and folder structure; `README.md` explains the project.
- **No email address anywhere on the site** (not in text, links, `mailto:`, meta tags or comments).

### Text – the most important rule
- **All personal text comes from `MELUMATLARIM.md`.** Use the owner's sentences as they are.
- Allowed: fixing spelling, grammar and punctuation only (e.g. "2n year" → "2nd year",
  "westetic" → "aesthetic"). Do not rewrite style, do not "improve" tone.
- **Never invent** achievements, skills, numbers, dates, adjectives or opinions about the owner.
- Do not add marketing words: passionate, dedicated, innovative, seamless, cutting-edge, etc.
- If text for a section is missing or a field is still a placeholder (`[ ... ]`, `e.g. ...`),
  **stop and ask the owner** instead of filling it in. Leave a visible TODO only if asked to.
- UI microcopy (button labels, nav labels like "Home", "About", alt text describing a photo)
  may be written by Claude, but keep it short and plain.

---

## 2. Folder structure

```
index.html  about.html  projects.html  play.html
README.md   CLAUDE.md   .gitignore
css/
  tokens.css        design tokens: colors, radii, blur, spacing, fonts, shadows
  base.css          reset, typography, page layout, page background
  components.css    glass card, tab bar / nav, footer, buttons, sheet
  pages/            one small file per page, only if needed (home.css, about.css, ...)
js/
  main.js           nav active state, avatar fallback, small shared helpers
  background.js     Vanta BIRDS layer (Home only)
  projects.js       bottom sheets (open/close/drag), gallery buttons, stops videos on close
  game/             "Line Follower" game on play.html (classic scripts, shared LF namespace,
                    so it also works from file://; load order matters):
    track.js        mat, black line (Catmull-Rom), line detection near current progress
    robot.js        EV3-style robot drawn in code; auto-forward, steering, slows off line
    checkpoints.js  reads the resume items from #resume-list in play.html (not hard-coded)
    ui.js           banners, Collected list, summary; LF.sound (on by default, choice saved in localStorage)
    main.js         game loop, keyboard/touch/tilt input, camera, pause, finish/skip
assets/
  img/other/        linkedinphoto.jpg (profile photo, used on Home); the large original .png
                    files here are git-ignored – use the web copies in img/about/
  img/about/        ada-campus.jpg (About banner), shakh-design-instagram.jpg (screenshot,
                    other people's usernames blurred), aspa-certificate.jpg, logos/ (trimmed, 160px high)
  img/play/         checkpoint photos (gta-yasamal, aspa-certificates, iydp-site-hero), also used on About
  img/projects/p1   p2   p3     project photos + video posters (poster-*.jpg, frames taken from the videos)
  video/p1  p2  p3              project videos (keep each file well under 100 MB)
  sounds/           game sounds (Kenney CC0, renamed): start, checkpoint, collect, lost, toggle (.ogg);
                    finish.mp3 = "success" sound (Pixabay, freesound_community)
  icons/            favicon, app icons (UI icons are inline SVG, not files)
```

CSS load order on every page: `tokens.css` → `base.css` → `components.css` → `pages/<page>.css`.
Use CSS custom properties from `tokens.css`; do not hard-code colors or radii in other files.
Exception: `backdrop-filter` values are literal (Safari ignores `var()` in `-webkit-backdrop-filter`).
Scripts (all `defer`): `main.js` → page scripts (Home: three.js → vanta.birds → `background.js`).

Every page repeats the same markup blocks (copy them from `index.html`): skip link,
`<nav class="tabbar glass">`, `<main id="main" class="page">`, `<footer class="site-footer glass">`.

---

## 3. Design direction – iOS "glass"

Inspired by the iPhone / iOS glass interface: translucent frosted panels over a calm
background, rounded corners, soft depth. **Simple, calm, modern. Not flashy.**

### Background (decided in step 2–3; replaces the photo and live-sky ideas)
- Pages have a **light grey-blue background** modelled on the owner's IYDP slide (step 6):
  `--page-bg` → `--page-bg-2`, plus `body::before` (base.css) with very soft blurred pastel
  patches (`--haze-*`: blue top-right; blue, pink, mint bottom-left) and a faint line drawing
  (hexagon/cube + circle) in the bottom-left corner. Static, no animation.
- **Home only:** a subtle Vanta.js BIRDS layer (`#bg-birds`, `js/background.js`):
  64 small slow birds, transparent canvas (`backgroundAlpha: 0`), colors from `--bird-1/--bird-2`,
  `touchControls: false`, fixed behind content, `pointer-events: none`, `aria-hidden`.
  Off with `prefers-reduced-motion`; destroyed while the tab is hidden; switches itself off
  if the first 3 seconds run below ~40 fps (slow phones).
- **No clock** on the page and no other interactive/animated backgrounds (owner removed them).

### Glass panels
- `backdrop-filter: blur(...) saturate(...)` **and always** `-webkit-backdrop-filter` with the
  same value (Safari / iPhone).
- 1px light, semi-transparent border.
- Subtle top inner highlight (e.g. `inset 0 1px 0 rgba(255,255,255,.x)`), soft outer shadow.
- Generous rounded corners (iOS-like radii from `tokens.css`).
- Solid fallback:
  ```css
  @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    /* opaque panel background instead of translucent */
  }
  ```

### Typography
- System font stack only:
  `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`.
- Do **not** download, bundle or link Apple's SF Pro font files.

### Navigation
- **Mobile:** floating glass tab bar at the bottom, like the iOS tab bar: simple line icons
  drawn in inline SVG + short labels (Home, About, Projects, Play).
- **Desktop:** the same pill sits at the top center.
- Respect safe areas: `padding-bottom: env(safe-area-inset-bottom)`, and
  `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`.
- Active page is marked visually and with `aria-current="page"` (set in `js/main.js`).

### Color scheme, accessibility, motion
- **Light mode only** (owner's choice in step 6: "more light and white"). No dark theme;
  `color-scheme: light`. Do not reintroduce dark mode unless asked.
- Text contrast must pass **WCAG AA** on top of glass (4.5:1 body text, 3:1 large text).
  **Readability beats transparency**: if contrast fails, make the panel more opaque.
- Respect `prefers-reduced-motion`: disable or shorten non-essential animations.
- Semantic HTML (`header`, `nav`, `main`, `footer`), alt text on every image, visible focus
  styles, keyboard-usable controls, `<video>` with `controls` and no autoplay with sound.

### AVOID – "AI template" patterns
- Purple/blue gradient blobs, glowing neon, particle backgrounds.
  **Exceptions:** the subtle Vanta BIRDS layer on the Home page, and the very soft pastel
  haze in the page background (owner's slide reference) – keep it faint, never saturated.
- Typing-effect headlines.
- Emoji used as icons (use inline SVG line icons).
- "Hi, I'm X – a passionate developer" style text.
- Three identical feature cards with icons.
- Fake stats / animated counters.
- Stock illustrations.

---

## 4. Working process
- The owner sends prompts step by step and reviews each step in the browser. Do one step
  at a time; do not build pages that were not asked for yet.
- Commit after each meaningful step with a clear message.
- `MELUMATLARIM.md` and `CLAUDE_CODE_PROMPTLAR.md` are local working notes and are
  git-ignored (not published). Read `MELUMATLARIM.md` locally for all text.

## 5. Owner's decisions (step 4)
- Skills (confirmed): HTML & CSS, JavaScript, React, Python. Nothing else.
- Now learning: "Cybersecurity and networking, starting from zero." (from game checkpoints).
- "Year: 2030" = expected graduation year.
- Home intro stays as written ("I am an entrepreneur and the founder of Shakh_Design"),
  even though the About/Design text says the owner later quit.
- Home layout: photo on the left, text on the right (≥720px); stacked on phones.
- About layout: iOS Settings–style grouped lists (`.group` / `.list` / `.cell` in
  components.css); rows expand with native `<details>` (no JS).

- Projects (step 5): P1 "My part" and "I learned" and P3 "My part was writing the calibration
  and tuning KP and KD" were confirmed by the owner (the "e.g." markers were his answers).
- Projects page: cards (cover, title, short text, tags) + one native `<dialog class="sheet">`
  per project with gallery, full text and video. YouTube embeds use youtube-nocookie.com;
  local videos are H.264/AAC (plays on iPhone). YouTube embeds don't play from file://,
  only when served over http(s) (GitHub Pages).

- About (step 8): ADA campus banner on top (photo left, fading to the right, title on the
  right); logos (ADA, IYDP, Məkan İnşaat, HTML/CSS/JS, Python, React – each twice) spread
  over the whole page behind the content, mostly in the side margins, each drifting a few px
  (owner rejected a single scrolling row); still with reduced motion; Shakh_Design Instagram
  screenshot in a phone frame, sticky on the right ≥1000px, after Design on phones.
- Play page (step 7): the checkpoint texts live in play.html's summary list
  (#resume-list), copied from "Game checkpoints" in MELUMATLARIM.md. Edit them there only.
- Step 9: 8 checkpoints, in this order (owner): Childhood (GTA Baku Yasamal photo, text from
  About "Why IT"), ADA University, Shakh_Design (right after ADA), ASPA courses ("Learned HTML,
  CSS, JavaScript and React at ASPA Education Center."), Freelance, IYDP website, IYDP PR,
  Now learning. A checkpoint's photo is an optional `<img class="resume-item__thumb">` in its
  <li>; the banner shows it large, then it flies to the Collected list (fade only with reduced
  motion or when the list is off screen). GTA photo stays unblurred (owner's choice).
- About (step 9): ASPA row in Education (two certificate photos), GTA photo in "Why IT",
  IYDP site screenshot in the IYDP website row, ASPA logo added to the floating logos (14 tiles).
- Publishing: the owner pushes himself; Pages URL https://emogas42.github.io/Project-4/

## 6. Open questions (ask the owner before using)
- Checkpoint 5 says "Running my own handmade accessories brand ... since 2025"; About says
  the owner quit. Owner chose to keep Home as written; ask if the game text should match.
- Project 3 has no photos: its cover and gallery use frames from its own videos.
- Project 2: "Full description" is empty (the sheet shows the short text). YouTube video
  added (i5em0Go1DGE).
- Sounds are .ogg only (no .mp3 yet): older iPhones may stay silent.
- No extra projects listed in MELUMATLARIM.md.
