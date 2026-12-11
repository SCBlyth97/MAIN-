# DESIGN.md · stanleyblyth.com

World: **Blueline**. Set December 2026, replacing the dark + acid-green "Squiggle" look (which sat in the "near-black with one neon accent" cluster both Taste Skill and Impeccable name as the most common AI-made look).

## Thesis

A page in production. Blue pencil is the draft and the structure, black ink is the final, red pen is the edit. Stanley's skill is cutting slow, bloated things down to what works (four people's month to one upload, 1,300 pages to a 30-page comic), so the site shows its edits. The hero opens by striking out a slop LinkedIn line and inking the real one, which also proves he knows what AI slop looks like.

The category default it refuses: dark portfolio, giant grotesk, one neon accent, glow and particle effects.

## Palette (site.css tokens)

| Role | Token | Value | Use |
|---|---|---|---|
| Paper | `--paper` | #f5f6f8 | page ground. Cool white, never cream |
| Paper 2 | `--paper-2` | #eceef2 | chips, quiet fills |
| Ink | `--ink` | #121417 | text, primary buttons, contact field |
| Ink 2 / 3 | `--ink-2` / `--ink-3` | #474c55 / #6b717b | body copy / meta |
| Rule | `--rule` | #d5d9e0 | row dividers |
| Blue pencil | `--blue` | #1f6db3 | the "before" text, asides, meta labels |
| Non-photo blue | `--blue-line` | #9ccbec | margin lines, crop marks, construction |
| Blue board | `--blue-field` | #cde5f6 | the Lab section ground |
| Red pen | `--red` | #d2371c | strikes, underlines, editor notes. Marks only, never a fill |

Section rhythm: paper, paper, blue board (Lab), paper, ink (Contact).

## Type

Schibsted Grotesk (Google Fonts, 400 to 900 + italics), one family for everything. Display 800, tracking -0.035 to -0.045em, line-height 0.94 to 1. Body 17px, 1.55. Editor notes are italic 600 in red. No monospace.

## Signature devices

- **The edit:** `<s class="was">` in blue pencil with a red strike, then `.now` in heavy ink. On the home page the strike and the ink-in are scrubbed to scroll (`--k` 0 to 1), reversible, readable with JS off.
- **Margin lines:** two fixed non-photo-blue hairlines just outside the content edges (desktop only).
- **Crop marks:** `.crop` adds blue corner marks to photos and demo panels.
- **Real photograph** of Stanley, unfiltered. No dot-matrix or duotone treatments.

## Motion

One authored moment on load (hero: strike 0.6s, ink-in 0.8s clip-path, sub copy fades). One scroll moment (the edits). The Lab demos run on their own while on screen. Everything else is hover and press feedback under 300ms. Ease-out `cubic-bezier(.23,1,.32,1)`, in-out `cubic-bezier(.77,0,.175,1)`. No smooth-scroll library, no custom cursor, no tilt, no magnetic buttons, no fade-in on every section.

## Components

- `.btn` ink, 4px radius, 48px tall; `.btn-line` outline. Press `scale(.97)`.
- `.link` ink text with a 2px red underline that wipes away on hover.
- Rows divided by 1px rules, groups opened by a 1.5px ink rule.
