<div align="center">
  <img src="assets/art/logo.webp" alt="Rift Rush Logo" width="380" />
  <h1>Rift Rush — Arcade Fighter</h1>
  <p><strong>10 Original Fighters · 12 Animated Arenas · 60 Hz Combat Engine · Keyboard, DualSense &amp; Touch</strong></p>
  <p><a href="https://rift-rush-beta.vercel.app"><strong>▶ Play Live on Vercel (rift-rush-beta.vercel.app)</strong></a></p>
  <p>
    <img src="assets/art/duel.webp" alt="Rift Rush Arena Preview" width="760" />
  </p>
</div>

## Overview

**Rift Rush** is a zero-dependency HTML5 Canvas 2D arcade fighting game built with a fixed 60 Hz combat simulation, procedural Web Audio soundtrack &amp; SFX, dynamic camera zoom/shake, 24 fps atmospheric lighting overlays, and full support for **Arcade** (6-fight story ladder), **Local 2P Versus**, **Training** (with hitbox viewer, speed control, and dummy AI), and **Arena Tour** modes.

Originally authored as a monolithic 33 MB single-file HTML build, this repository refactors the game into a clean, modular, CDN-cacheable web project with extracted WebP sprite sheets, WOFF fonts, WebM atmosphere film, progressive asset preloading with retries, and PWA support.

## Fighters

| Fighter | Fighting Style | Special 1 | Special 2 | Super |
| --- | --- | --- | --- | --- |
| **Kael** | Ember karate | Ember Wave | Blazing Fist | Solar Break |
| **Vex** | Voltage kickboxing | Flash Step | Arc Wheel | Voltage Run |
| **Atlas** | Heavyweight boxing | Iron Engine | Sky Hammer | Fault Line |
| **Onyx** | Shadow arts | Ghost Coil | Veil Strike | Midnight Rift |
| **Mira** | Monsoon dance | Jade Gust | Gale Kick | Monsoon Eye |
| **Rook** | Glacier boxing | Frost Floe | Polar Drive | Deep Freeze |
| **Nila** | Capoeira | Low Tide | Sun Dive | Carnival |
| **Bram** | Sumo wrestling | Iron Palm | Bridge Toss | Earth Drum |
| **Tala** | Muay Thai | Tiger Knee | Brass Elbow | Eight Limbs |
| **Sen** | White crane kung fu | Twin Moons | Quiet Palm | Sky Mirror |

## 12 Arenas

Ember Heights · Dynamo Row · Moonfall Gate · Lion Rock · Aurora Base · Cinder Forge · Ella Heights · Coral Bay · Starfall Cave · Dragon Peak · Storm Harbor · Sun Palace

## Controls

| Action | Player 1 | Player 2 | DualSense / Gamepad |
| --- | --- | --- | --- |
| Move | `A` / `D` | `←` / `→` | Stick / D-pad |
| Jump / Crouch | `W` / `S` | `↑` / `↓` | Up / Down |
| Light / Heavy Punch | `F` / `G` | `J` / `K` | `□` / `△` |
| Light / Heavy Kick | `V` / `B` | `N` / `M` | `×` / `○` |
| Block / Dash | `R` / `T` | `U` / `I` | `L1` / `R1` |
| Special 1 / Special 2 | `Q` / `E` | `O` / `P` | `L2` / `R2` |
| Super (EX) | `Space` | `Right Shift` | `R3` |
| Throw | `H` | `L` | `L3` |
| Summon Relic Weapon | `Y` (`S + Y` to swap) | `/` (`↓ + /` to swap) | `L1 + □` |
| Moves &amp; Controls / Pause | `C` / `Esc` | `C` / `Esc` | `Options` |

## Project Structure

```text
rift-rush/
├── index.html                  # Entry shell, strict CSP, OG metadata & loader HUD
├── manifest.webmanifest        # Installable full-screen PWA manifest
├── vercel.json                 # Immutable CDN caching for /assets/* & security headers
├── styles/
│   └── main.css                # Responsive 16:9 layout, fonts, themes & loader styles
├── src/
│   ├── assets.js               # Asset manifest mapping all 57 art keys to WebP files
│   ├── combat.js               # Fixed 60 Hz combat engine, roster, relics & hitboxes
│   ├── demo.js                 # Disposable power preview match runner
│   ├── sheets.js               # Sprite sheet pose definitions
│   ├── render.js               # Canvas renderer, retryable preloader & stage painter
│   ├── effects.js              # Camera zoom, hit-stop, particles & impact FX
│   ├── weather.js              # Atmospheric lighting & WebM film compositor
│   ├── audio.js                # Procedural Web Audio soundtrack & hit synth
│   └── main.js                 # Menus, keyboard/gamepad/touch input & game loop
├── assets/
│   ├── art/                    # 57 WebP sprite sheets, stages, portraits & logo
│   ├── fonts/                  # Rush & Inter WOFF fonts + SIL OFL licenses
│   └── media/
│       └── film.webm           # Seamless 24 fps atmospheric light film
└── .github/workflows/
    └── pages.yml               # Automated GitHub Pages deployment workflow
```

## Run Locally

```bash
npx serve .
```

Open the local URL shown in your terminal to play.

## Deployment

- **Vercel:** Zero-build static deployment with immutable asset caching configured in `vercel.json`.
- **GitHub Pages:** Enable **Settings → Pages → Source: GitHub Actions** and the included `.github/workflows/pages.yml` workflow deploys automatically on every push to `main`.
