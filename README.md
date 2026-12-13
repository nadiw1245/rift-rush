# Rift Rush — Arcade Fighter

Fight through six rivals, challenge a second player, or practice combos with ten original fighters across twelve arenas in **Rift Rush**.

## Project Structure

```text
rift-rush/
├── index.html                 # Entry point & canvas/UI shell
├── styles/
│   └── main.css               # Layout, typography, and theme styles
├── src/
│   ├── assets.js              # Asset manifest mapping art keys to files
│   ├── combat.js              # Fixed 60 Hz combat simulation & roster data
│   ├── demo.js                # Disposable power preview match runner
│   ├── sheets.js              # Sprite sheet pose definitions
│   ├── render.js              # Canvas renderer & stage backdrop painting
│   ├── effects.js             # Camera zoom, particles, and hit FX
│   ├── weather.js             # Atmospheric lighting & WebM film compositor
│   ├── audio.js               # Procedural Web Audio synthesizer & music
│   └── main.js                # Menus, input/gamepad/touch, and main loop
└── assets/
    ├── art/                   # 57 WebP sprite sheets, stages, portraits, logo
    ├── fonts/                 # Rush & Inter WOFF fonts + OFL licenses
    └── media/
        └── film.webm          # Seamless 24 fps light texture film
```

## Run Locally

Serve the project over HTTP (recommended so all assets and media load cleanly):

```bash
npx serve .
```

Then open the local URL printed in your terminal.

## Deploy

This is a zero-build static web app and deploys directly on **Vercel** or **GitHub Pages** from the repository root.
