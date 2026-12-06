# Elmaddin Gasimov – Portfolio

Personal portfolio website for **SITE 1101 – Principles of Information Systems**, ADA University.
Live site (GitHub Pages): https://emogas42.github.io/Project-4/  
Source code: https://github.com/emogas42/Project-4

## Pages
| File | Content |
|------|---------|
| `index.html` | Home: profile photo and short intro |
| `about.html` | Education, work, volunteering, design, skills |
| `projects.html` | Project 1 (Logic Gates), Project 2 (Hour of Code), Project 3 (Robotics) |
| `play.html` | "Line Follower": drive a robot along a line and collect 8 resume checkpoints (based on Project 3). Each checkpoint shows a photo, which then flies into the "Collected" list |

## Tech
Plain HTML, CSS and vanilla JavaScript. No frameworks, no build step.
The Home page background uses [Vanta.js](https://www.vantajs.com/) BIRDS with three.js r134, loaded from a CDN.

## Structure
```
css/tokens.css       design tokens (colors, radii, blur, spacing, fonts)
css/base.css         reset, typography, layout
css/components.css   glass card, navigation, footer, buttons
css/pages/           page-specific styles
js/main.js           shared scripts (active nav link, helpers)
js/background.js     Vanta.js birds background (Home page only)
js/projects.js       project bottom sheets, gallery, video handling
js/game/             "Line Follower" game (track, robot, checkpoints, ui, main)
assets/img/          profile photo, About photos and logos (about/), checkpoint photos (play/),
                     project photos (projects/p1..p3)
assets/video/        project videos (p1..p3)
assets/sounds/       game sounds (Kenney, CC0; finish.mp3: "success" by freesound_community, Pixabay)
assets/icons/        favicon and icons
```

## Game checkpoints
The checkpoint texts and photos live in one place: the `#resume-list` in `play.html`
(one `<li class="resume-item">` per checkpoint, with an optional `<img class="resume-item__thumb">`).
`js/game/checkpoints.js` reads them from there, so a checkpoint is added or changed only in that list.

## Run locally
Open `index.html` in a browser, or serve the folder with any static server
(e.g. `python -m http.server`). YouTube videos only play when the site is served over http(s).

## Publish on GitHub Pages
```
git remote add origin https://github.com/emogas42/Project-4.git
git push -u origin main
```
Then on GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch →
Branch: `main`, folder `/ (root)` → Save**. After a minute or two the site is live at the link above.
All paths are relative, so the site works under the `/Project-4/` sub-path.
