# CLAUDE.md – Elmaddin Gasimov's portfolio (SITE 1101, Project 4)

Personal portfolio for SITE 1101 (Principles of Information Systems), ADA University.
Hosted on **GitHub Pages**: https://github.com/emogas42/InfoSystem-Project4.github.io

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
  game/             gamified resume (play.html) files
assets/
  img/other/        linkedinphoto.jpg (profile photo, used on Home)
  img/projects/p1   p2   p3     project photos
  video/p1  p2  p3              project videos (keep each file well under 100 MB)
  sounds/           game sounds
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
- Pages have a **plain, calm background**: `--page-bg` → `--page-bg-2` (light/dark in `tokens.css`).
  Colors were picked to match the teal/navy of the owner's profile photo.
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
- Light and dark mode via `prefers-color-scheme`; both defined in `tokens.css`.
- Text contrast must pass **WCAG AA** on top of glass (4.5:1 body text, 3:1 large text).
  **Readability beats transparency**: if contrast fails, make the panel more opaque.
- Respect `prefers-reduced-motion`: disable or shorten non-essential animations.
- Semantic HTML (`header`, `nav`, `main`, `footer`), alt text on every image, visible focus
  styles, keyboard-usable controls, `<video>` with `controls` and no autoplay with sound.

### AVOID – "AI template" patterns
- Purple/blue gradient blobs, glowing neon, particle backgrounds.
  **One exception:** the subtle Vanta BIRDS layer on the Home page (few, small, soft birds).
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

## 6. Open questions (ask the owner before using)
- Project 3 has no photos yet (`assets/img/projects/p3/` is empty).
- Project 2: "Full description" is empty; no YouTube link yet (use the local video
  `assets/video/p2/p2-video.mp4`, leave room for a link later).
- Project 1: team size, "my part", "I learned" still contain `[ ]` / `e.g.` markers –
  confirm the final wording.
- Project 3: "my part" still starts with "e.g."; "solved it by help of claude" – confirm wording.
- Project 1 has a YouTube link and two local videos – which to show?
