---
version: 1.0
name: Zentrum-Porsche-Showroom
description: >-
  German architectural automotive showroom built on warm alabaster gallery
  surfaces (#F5F4F1), deep obsidian ink (#0E0E10), hairline stone dividers
  (#DEDCD6), and a single surgical Guards Red accent (#C8102E) reserved strictly
  for primary calls to action and active selection states. Typography pairs
  Space Grotesk for taut display headlines with DM Sans and tabular numerals for
  specifications, avoiding generic AI gradients, eyebrows, and nested cards.

colors:
  canvas: "#F5F4F1"
  surface: "#FFFFFF"
  surface-subtle: "#ECEAE4"
  surface-dark: "#111214"
  ink: "#0E0E10"
  ink-secondary: "#4A4B50"
  ink-on-dark: "#F5F4F1"
  ink-muted-dark: "#B4B5BC"
  border: "#DEDCD6"
  border-strong: "#B9B6AE"
  accent: "#B80F28"
  accent-hover: "#940B1F"
  on-accent: "#FFFFFF"
  focus-ring: "#0E0E10"

typography:
  display: "Space Grotesk, sans-serif"
  body: "DM Sans, sans-serif"
  rules:
    - "Display headlines use Space Grotesk 600-700, tight tracking (-0.03em), single weight and color."
    - "Body, labels, table headers, and nav links use DM Sans in sentence case without letter-spacing."
    - "No eyebrows, no tracked uppercase labels, no italic words inside roman headings."
    - "Performance specs and prices use font-variant-numeric: tabular-nums."

layout:
  max-width: "1280px"
  density: "spacious (3/10)"
  grid: "12-column architectural grid with minmax(0, 1fr) tracks and hairline rules"
  hero: "Fits headline (<= 7 words), single sentence (<= 12 words), primary CTA, and flagship photograph inside 1280x800 above the fold."

craft-rules:
  - "All colors and fonts strictly through :root CSS custom properties."
  - "No transition: all; animate only transform and opacity with prefers-reduced-motion fallback."
  - "No purple gradients, no cards inside cards, no emoji icons, no invented metrics or testimonials."
  - "Instant :focus-visible rings on every interactive control."
---

# Zentrum Porsche — Design System (`DESIGN.md`)

Este archivo consolida las decisiones de **UI/UX Pro Max** (layout hero-centric, densidad espaciosa 3/10, contraste mínimo 4.5:1), la estructura de **Awesome DESIGN.md**, el piso estético de **Hallmark** y las reglas de acabado de **Impeccable**.
