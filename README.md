<p align="center">
  <img src="media/hero.png" alt="Hand-Drawn SVG — 52 generative doodles" width="100%">
</p>

<p align="center">
  <b>handdrawing-skill</b> — a Claude Code skill that generates hand-drawn style SVG doodles programmatically.<br>
  52 assets · zero dependencies · one file · MIT license
</p>

<p align="center">
  <a href="#install">Install</a> · <a href="#usage">Usage</a> · <a href="#swiss-design-samples">Swiss samples</a> · <a href="SKILL.md">Skill reference</a>
</p>

---

## Boil — hover and the ink comes alive

<p align="center">
  <img src="media/boil-demo.gif" alt="boil animation demo" width="960">
</p>

<p align="center"><a href="media/boil-demo.mp4">▶ full quality video (mp4)</a></p>

Open <a href="demo.html">demo.html</a> locally to feel it yourself — while hovered, every stroke re-renders with shifting seeds, the classic hand-drawn "boil" effect used in real pen-and-paper animation.

## Swiss design samples

The strongest usage pattern: **strict Swiss grid underneath, sparse hand-drawn annotation layer on top.**
Three ready-made posters ship in <a href="catalog/">catalog/</a> — open them in a browser and hover the annotations.

<p align="center">
  <img src="media/swiss-trio.png" alt="Swiss design samples — service poster, event poster, spec sheet" width="100%">
</p>

| file | piece |
|---|---|
| `catalog/swiss.html` | Service poster — "Hand-Drawn SVG." |
| `catalog/swiss2.html` | Typographic event poster — "26.03" |
| `catalog/swiss3.html` | Editorial spec sheet — Nº 002 |

## Install

```bash
git clone https://github.com/harusan-renzyu/handdrawing-skill.git
cp -r handdrawing-skill ~/.claude/skills/handdrawing-skill
```

Or copy into a project's `.claude/skills/` — `SKILL.md` is picked up automatically.

## Usage

```html
<script src="handdrawn.js"></script>
<div data-doodle="circle-loop" style="width:120px"></div>
<script>HanddrawnSVG.hydrate(); HanddrawnSVG.enableBoil();</script>
```

- **`engine/handdrawn.js`** — the engine with all 52 doodles built in. Copy this one file into any project.
- **`example.html`** — minimal usage example
- **`catalog/index.html`** — full asset browser: tune roughness / width / color / pressure with sliders, copy SVG markup or transparent PNGs straight into your documents

Key API: `HanddrawnSVG.svg(id)` → reproducible SVG string · `hydrate()` · `enableBoil()` · `opts({rough, width, pressure, color})`.
Full asset list, custom-doodle authoring and design guidance in **[SKILL.md](SKILL.md)**.

## Why it looks hand-drawn

- **Pressure taper** — open strokes render as variable-width ribbons: thin at entry, bold in the middle, thin at the exit
- **Seeded jitter** — every coordinate is shaken by seeded randomness; same seed reproduces the exact same shape
- **Boil animation** — seeds rotate at 7fps while hovered; respects `prefers-reduced-motion`
- **Japanese lettering included** — ありがとう / すごい! / なるほど / はい alongside English Note / Idea! / OK!

## License

MIT — assets and code are free for commercial use, modification, and redistribution.
