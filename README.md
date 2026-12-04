# Elmaddin Gasimov – Portfolio

Personal portfolio website for **SITE 1101 – Principles of Information Systems**, ADA University.
Hosted on GitHub Pages.

## Pages
| File | Content |
|------|---------|
| `index.html` | Home: profile photo and short intro |
| `about.html` | Education, work, volunteering, design, skills |
| `projects.html` | Project 1 (Logic Gates), Project 2 (Hour of Code), Project 3 (Robotics) |
| `play.html` | "Line Follower": drive a robot along a line and collect resume checkpoints (based on Project 3) |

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
assets/img/          profile photo, project photos (projects/p1..p3)
assets/video/        project videos (p1..p3)
assets/sounds/       game sounds (Kenney, CC0)
assets/icons/        favicon and icons
```

## Run locally
Open `index.html` in a browser, or serve the folder with any static server.

*This README will be completed when the site is finished.*
