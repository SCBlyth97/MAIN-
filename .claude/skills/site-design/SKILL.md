---
name: site-design
description: Use for any visual or copy change to stanleyblyth.com (index, career, case study). Holds the design world, the anti-AI-slop rules and the screenshot-critique-revise loop. Not for /german.
---

# Designing stanleyblyth.com

The site exists to show Stanley is better than average with AI. A page that looks AI-made defeats it. Every change goes through the loop below, never one pass.

Read first, every time:
1. `.claude/DESIGN.md`: the committed world ("Blueline"), tokens, type, motion. Extend it; never drift back to dark + neon.
2. `references/impeccable-craft-floor.md`: the mechanical floor and the refuse list.
3. `references/taste-copy-tells.md`: what makes copy read as model-written.

Then as needed: `references/emil-design-eng.md` and `emil-animation-standards.md` (any motion), `impeccable-typeset.md`, `impeccable-layout.md`, `impeccable-critique-rubric.md` (scoring a review), `impeccable-new-work-world.md` (only if Stanley asks for a new world).

## The loop (minimum three rounds)

1. **Plan in words.** What the change must prove, what it must not touch, which part of DESIGN.md it uses.
2. **Build** in plain HTML/CSS/JS. Bump `?v=N` on every CSS/JS link when those files change.
3. **Shoot** desktop 1440x900 and mobile 390x844, fold, full page and screen-by-screen:
   `node .claude/skills/site-design/scripts/shoot.mjs . /tmp/shots/r1 index.html` (needs `playwright`; set `CHROME=/path` to use an installed Chrome). It prints page height, sideways overflow and JS errors. Open every image.
4. **Critique in writing** against the checklist below. List each problem with what you'll change.
5. **Revise** and shoot again into a new folder (`r2`, `r3`). Stop only when a round finds nothing material. Keep the rounds' notes for the PR.
6. **Lint copy:** `node .claude/skills/site-design/scripts/copy-lint.mjs index.html --kind service`. 0 FAIL. The struck draft in the hero is deliberate slop; its WARN stays.
7. **PR** with before/after screenshots. Stanley lets Claude merge website PRs once checked (Pages deploys main in about a minute).

## Checklist for each round

- **AI clusters (refuse):** near-black with one neon accent; cream + serif + terracotta; editorial hairlines + italic serif + tracked mono labels; glass, grain, glow, gradient text, custom cursors, tilt cards, marquees.
- **Scaffolds (refuse):** eyebrow/kicker labels over headings; section numbers (01 / 02); stat strips of figures over one-word labels; identical card grids; fade-in on every section.
- **Hierarchy:** one thing leads per screen. Headline wraps cleanly (no orphan words; `text-wrap: balance`). More space above a heading than below.
- **Type:** Schibsted Grotesk only. Body 65-75ch. Display tracking no tighter than -0.045em. Proportional figures in big numbers (tabular commas look broken).
- **Edges:** content sits on the `.wrap` lines; the blue margin lines run just outside them.
- **Motion (Emil):** ease-out `cubic-bezier(.23,1,.32,1)`; UI under 300ms; buttons `scale(.97)` on press; hover only under `(hover:hover) and (pointer:fine)`; transform/opacity/clip-path only; everything readable with motion off and under `prefers-reduced-motion`.
- **Taps:** links and controls 44px tall on mobile. No sideways scroll at 320.
- **Copy (Stanley's rules):** no em dashes; no "X rather than Y" or "not X but Y"; results and numbers first; no two-fragment "X. Y." headings; no dry closer on every paragraph; headings name things, buttons are a verb and an object. Never invent facts; facts come from the Notion "Career Source of Truth" or Stanley.

## Facts not to get wrong

- Raspberry Pi runs Pi-hole and self-hosted dashboards only. No n8n, Ollama or voice pipeline.
- Building with AI since Q1 2023.
- Master's degree: details still unknown. Placeholders are HTML comments marked `TODO(Stanley)` in index.html and career.html. Do not invent it.
