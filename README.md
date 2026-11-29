<p align="center">
  <img src="media/hero.png" alt="Hand-Drawn SVG — 72 generative doodles" width="100%">
</p>

<p align="center">
  <b>handdrawing-skill</b> — a Claude Code skill that generates hand-drawn style SVG doodles programmatically.<br>
  72 assets · zero dependencies · one file · MIT license
</p>

<p align="center">
  <a href="#install">Install</a> · <a href="#usage">Usage</a> · <a href="#swiss-design-samples">Swiss samples</a> · <a href="skills/handdrawing-skill/SKILL.md">Skill reference</a>
</p>

---

## Boil — hover and the ink comes alive

<p align="center">
  <img src="media/boil-demo.gif" alt="boil animation demo" width="960">
</p>

<p align="center"><a href="media/boil-demo.mp4">▶ full quality video (mp4)</a></p>

Open <a href="skills/handdrawing-skill/demo.html">demo.html</a> locally to feel it yourself — while hovered, every stroke re-renders with shifting seeds, the classic hand-drawn "boil" effect used in real pen-and-paper animation.

## Swiss design samples

The strongest usage pattern: **strict Swiss grid underneath, sparse hand-drawn annotation layer on top.**
Five ready-made posters ship in <a href="skills/handdrawing-skill/catalog/">catalog/</a> — open them in a browser and hover the annotations.

<table>
  <tr>
    <td><img src="media/poster-swiss1.png" alt="Service poster — Hand-Drawn SVG."></td>
    <td><img src="media/poster-swiss2.png" alt="Typographic event poster — 26.03"></td>
    <td><img src="media/poster-swiss3.png" alt="Editorial spec sheet — Nº 002"></td>
  </tr>
</table>
<table>
  <tr>
    <td><img src="media/poster-swiss5.png" alt="Specimen sheet — vertical title + asset grid"></td>
    <td><img src="media/poster-swiss7.png" alt="Renaissance geometry plate — hanging icosahedron"></td>
  </tr>
</table>

| file | piece |
|---|---|
| `skills/handdrawing-skill/catalog/swiss.html` | Service poster — "Hand-Drawn SVG." |
| `skills/handdrawing-skill/catalog/swiss2.html` | Typographic event poster — "26.03" |
| `skills/handdrawing-skill/catalog/swiss3.html` | Editorial spec sheet — Nº 002 |
| `skills/handdrawing-skill/catalog/swiss5.html` | Specimen sheet — vertical title + 3×3 asset grid |
| `skills/handdrawing-skill/catalog/swiss7.html` | Renaissance geometry plate — hanging icosahedron |

## Install

**One command** inside a Claude Code session (v2.1.275+):

```
/plugin install handdrawing-skill --marketplace harusan-renzyu/handdrawing-skill
```

Or from the shell:

```bash
claude plugin marketplace add harusan-renzyu/handdrawing-skill
claude plugin install handdrawing-skill@harusan-renzyu
```

Updates arrive with `claude plugin update`. Manual alternative: clone the repo and copy `skills/handdrawing-skill/` into `~/.claude/skills/` — no plugin machinery needed.

**No Claude Code?** The engine is a single dependency-free JS file — grab [`skills/handdrawing-skill/engine/handdrawn.js`](skills/handdrawing-skill/engine/handdrawn.js), drop it into any web project, and use it standalone (see Usage below). Works in any browser or Node.

## Usage

```html
<script src="handdrawn.js"></script>
<div data-doodle="circle-loop" style="width:120px"></div>
<script>HanddrawnSVG.hydrate(); HanddrawnSVG.enableBoil();</script>
```

- **`skills/handdrawing-skill/engine/handdrawn.js`** — the engine with all 72 doodles built in. Copy this one file into any project.
- **`skills/handdrawing-skill/example.html`** — minimal usage example
- **`skills/handdrawing-skill/catalog/index.html`** — full asset browser: tune roughness / width / color / pressure with sliders, copy SVG markup or transparent PNGs straight into your documents

Key API: `HanddrawnSVG.svg(id)` → reproducible SVG string · `hydrate()` · `enableBoil()` · `opts({rough, width, pressure, color})`.
Full asset list, custom-doodle authoring and design guidance in **[SKILL.md](skills/handdrawing-skill/SKILL.md)**.

## Why it looks hand-drawn

- **Pressure taper** — open strokes render as variable-width ribbons: thin at entry, bold in the middle, thin at the exit
- **Seeded jitter** — every coordinate is shaken by seeded randomness; same seed reproduces the exact same shape
- **Boil animation** — seeds rotate at 7fps while hovered; respects `prefers-reduced-motion`
- **Japanese lettering included** — ありがとう / すごい! / なるほど / はい alongside English Note / Idea! / OK!

## License

MIT — assets and code are free for commercial use, modification, and redistribution.
