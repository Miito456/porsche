<div align="center">

# Zentrum Stuttgart — Porsche 911 GT3 3D Motion Showroom

**An architectural automotive showroom combining real-time WebGL 3D rendering, scroll-choreographed camera motion, spring-physics micro-interactions, and a disciplined editorial design system.**

<p>
  <img src="https://img.shields.io/badge/React-19-14161A?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-14161A?style=flat-square&logo=typescript&logoColor=3178C6" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Three.js-R3F_v9-14161A?style=flat-square&logo=threedotjs&logoColor=FFFFFF" alt="React Three Fiber" />
  <img src="https://img.shields.io/badge/Motion-15-14161A?style=flat-square&logo=framer&logoColor=FFFFFF" alt="Motion" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-14161A?style=flat-square&logo=tailwindcss&logoColor=38BDF8" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Vite-6-14161A?style=flat-square&logo=vite&logoColor=646CFF" alt="Vite 6" />
</p>

<br />

<img src="./docs/screenshots/hero.png" alt="Zentrum Stuttgart — Porsche 911 GT3 Hero Showroom" width="100%" />

</div>

---

## Overview

**Zentrum Stuttgart** is a concept automotive flagship built to bridge the gap between editorial web design and interactive 3D product showcases. Rather than layering generic effects onto a template, every surface adheres to a strict visual contract defined in [`DESIGN.md`](./DESIGN.md): warm alabaster gallery sections (`#F5F4F1`) balanced against obsidian basalt studio bands (`#0C0D0F`), hairline architectural dividers, tabular technical typography (`Space Grotesk` + `DM Sans`), and a single surgical **Guards Red** accent (`#C8102E`).

---

## Visual Tour

### Real-Time 360° WebGL Studio (Porsche 911 992 GT3 RS)

Pinned across a `320vh` scroll timeline, the 3D studio rotates the Draco-compressed **Porsche 911 (992) GT3 RS** through a full 360° turntable sweep synchronized with a 3-act camera glide, living overhead softbox light strips, a `1024px` reflective basalt floor, and ACES Filmic post-processing with selective optical Bloom.

<p align="center">
  <img src="./docs/screenshots/studio-3d.png" alt="Interactive 360-degree WebGL 3D Studio featuring Porsche 911 992 GT3 RS" width="100%" />
</p>

### Editorial Inventory & Synchronized Atelier Configurator

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="./docs/screenshots/inventory.png" alt="Alabaster Editorial Inventory with propulsion filter and spotlight cards" width="100%" />
      <p align="center"><sub><b>Curated Inventory</b> — Alabaster gallery band with spring-morphing <code>layoutId</code> propulsion filters and cursor-tracking spotlight illumination.</sub></p>
    </td>
    <td width="50%" valign="top">
      <img src="./docs/screenshots/atelier.png" alt="Obsidian Atelier Configurator synced live with the 3D Porsche stage" width="100%" />
      <p align="center"><sub><b>Specification Atelier</b> — Live-synced with the 3D stage: optical shutter photo transitions, spring odometer pricing, and DIN weight deltas (<code>-15 kg</code> Weissach).</sub></p>
    </td>
  </tr>
</table>

---

## Key Features

### Real-Time 3D WebGL & Commercial Studio Lighting
- **Porsche 911 (992) GT3 RS GLB Asset:** Draco + WebP optimized (`2.64 MB`) with automatic `Box3` normalization, ground alignment, and forward-axis orientation so alternative `.glb` models can be dropped in cleanly.
- **Living Studio Softbox Rig:** Overhead diffused scrim bank, dual specular ribbons, and a continuously gliding light strip casting realistic reflections across the clearcoat bodywork.
- **3 Live Lighting Moods:** Switch between *Estudio Stuttgart* (neutral architectural), *Atardecer alpino* (warm golden hour), and *Noche circuito* (high-contrast track night).
- **Liquid PBR Paint & Weissach Package:** Smooth per-frame color, metalness, and roughness interpolation across *Crayón*, *Negro Jet*, *Rojo Guardia*, and *Azul Shark*. Enabling the **Weissach dark package** dynamically switches the roof to exposed satin carbon, darkens the forged wheels/chrome trim, and transitions brake calipers from Guards Red to **PCCB Ceramic Yellow**.
- **3-Act Camera Choreography & Direct Shots:** Scroll-driven camera sweeps plus one-click presets (*Scroll 360°*, *Frontal*, *Perfil*, *Zaga*, *Detalle llanta*), pointer drag orbit, auto-spin, and a **Clean View** HUD toggle.
- **Filmic Post-Processing:** `1024px` planar `MeshReflectorMaterial` floor, `2048px` spotlights, ACES Filmic `ToneMapping`, `Vignette`, and selective `Bloom` targeting the 992 LED headlights and continuous rear crimson light bar.

### Motion Physics & Interaction Design
- **Inertial Smooth Scroll:** Powered by **Lenis** with full deep-link `#hash` synchronization and automatic opt-out when `prefers-reduced-motion: reduce` is enabled.
- **Spring-Physics UI Primitives:** Custom React Bits-inspired components including kinetic word-reveal [`SplitText`](./src/components/reactbits/SplitText.tsx), spring [`MagneticButton`](./src/components/reactbits/MagneticButton.tsx), cursor-reactive [`SpotlightCard`](./src/components/reactbits/SpotlightCard.tsx), spring odometer [`CountUpValue`](./src/components/reactbits/CountUpValue.tsx), and a hairline [`ScrollProgressBar`](./src/components/reactbits/ScrollProgressBar.tsx).
- **End-to-End Booking Flow:** Attaching an Atelier configuration pre-fills the private viewing reservation form with model, exterior finish, package, and total price alongside accessible inline validation.

---

## Tech Stack

| Layer | Technology | Role |
| :--- | :--- | :--- |
| **Framework** | React 19 + TypeScript 5.8 + Vite 6 | Component architecture, strict typing, fast HMR & bundling |
| **3D Rendering** | Three.js + `@react-three/fiber` v9 + `@react-three/drei` v10 | WebGL scene, GLTF/Draco loading, `Lightformer` environment, `MeshReflectorMaterial` |
| **Post-Processing** | `@react-three/postprocessing` v3 + `postprocessing` | Selective LED `Bloom`, ACES Filmic `ToneMapping`, `Vignette` |
| **Animation** | `motion` (v15) + `lenis` | Scroll-linked parallax (`useScroll`/`useTransform`), `layoutId` shared transitions, spring physics, inertial wheel scrolling |
| **Styling & Icons** | Tailwind CSS v4 + `lucide-react` | Utility tokens aligned with [`DESIGN.md`](./DESIGN.md) and crisp SVG icons |

---

## Project Structure

```text
├── DESIGN.md                                  # Design system contract (palette, type, craft rules)
├── docs/
│   └── screenshots/                           # High-resolution README showcase captures
├── public/
│   ├── images/                                # Editorial studio photography (911 GT3, Taycan, 718)
│   └── models/
│       └── porsche-911-gt3.glb                # Draco-compressed Porsche 911 (992) GT3 RS 3D model
└── src/
    ├── App.tsx                                # Main showroom, Hero parallax, Inventory, Atelier & Booking
    ├── index.css                              # CSS custom properties, typography & reduced-motion rules
    ├── data/
    │   └── porscheData.ts                     # Models, paints, Weissach specs, lighting moods & camera presets
    └── components/
        ├── Porsche3DStage.tsx                 # R3F Canvas, GLB normalizer, PBR lerp, light rig & postprocessing
        ├── Scroll3DTurntableSection.tsx       # Pinned 320vh scroll stage, chapter HUD, mood/camera controls
        └── reactbits/
            ├── CountUpValue.tsx               # Spring-interpolated tabular numeric readout
            ├── MagneticButton.tsx             # Spring-damped magnetic hover button
            ├── ScrollProgressBar.tsx          # Hairline scroll indicator
            ├── SplitText.tsx                  # Kinetic word-by-word masked headline reveal
            └── SpotlightCard.tsx              # Radial pointer-tracking spotlight card
```

---

## Getting Started

### Prerequisites

- **Node.js** `>= 20`
- **npm** `>= 10`

### Local Development

```bash
# 1. Clone the repository
git clone https://github.com/Miito456/porsche.git
cd porsche

# 2. Install dependencies
npm install

# 3. Start the Vite dev server
npm run dev
```

Open `http://127.0.0.1:5173/` in a WebGL-capable browser.

### Production Build

```bash
# Type-check and build for production
npm run build

# Preview the compiled production bundle locally
npm run preview
```

### Swapping the 3D Model

`Porsche3DStage.tsx` automatically normalizes bounding-box scale (`4.572 m`), ground height (`y = 0`), and forward axis (`+Z`). To test another car asset, replace `public/models/porsche-911-gt3.glb` with any Draco-compressed `.glb` model using standard automotive material names (`paint`/`carpaint`, `glass`, `rim`/`wheels`, `caliper`, `taillight`, `headlight`).

---

## Credits & Disclaimer

- **3D Model:** *Porsche GT3 RS (992)* by [Black Snow on Sketchfab](https://sketchfab.com/3d-models/porsche-gt3-rs-e738eae819c34d19a31dd066c45e0f3d), licensed under [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/) (Draco/WebP compressed).
- **Disclaimer:** This project is an independent design and WebGL engineering showcase created for educational and portfolio purposes. It is not affiliated with, endorsed by, or officially connected to Dr. Ing. h.c. F. Porsche AG.
