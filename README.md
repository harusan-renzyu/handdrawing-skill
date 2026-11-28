# handdrawing-skill

A **Claude Code skill** that generates hand-drawn style SVG doodles programmatically — 52 assets (annotation marks, illustrations, Japanese/English lettering). Zero dependencies, fully offline, MIT licensed.

![catalog](screenshots/catalog.png)

## Boil animation — hover and the ink comes alive

https://github.com/harusan-renzyu/handdrawing-skill/assets/demo-video

**[▶ Watch the boil demo video](screenshots/boil-demo.mp4)** — lines re-render with shifting seeds while hovered, the classic hand-drawn "boil" effect. Also try it live in `demo.html`.

## Install (Claude Code)

```bash
git clone https://github.com/harusan-renzyu/handdrawing-skill.git
cp -r handdrawing-skill ~/.claude/skills/handdrawing-skill
```

Or copy into `.claude/skills/` for a single project. `SKILL.md` is picked up automatically.

## Swiss-design samples

The strongest usage pattern: **strict Swiss grid + sparse hand-drawn annotation layer**. Three ready-made posters in `catalog/`:

| `swiss.html` | `swiss2.html` | `swiss3.html` |
|---|---|---|
| Service poster "SVG." | Typographic event poster "26.03" | Editorial spec sheet Nº 002 |

![swiss](screenshots/swiss.png)

## Usage

```html
<script src="handdrawn.js"></script>
<div data-doodle="circle-loop" style="width:120px"></div>
<script>HanddrawnSVG.hydrate(); HanddrawnSVG.enableBoil();</script>
```

- `engine/handdrawn.js` — the engine with all 52 doodles built in. Copy this one file into your project.
- `example.html` — minimal usage example
- `catalog/index.html` — full asset browser: adjust roughness / width / color / pressure with sliders, copy SVG code or transparent PNGs directly

Full asset id list, custom-doodle authoring, and design guidance in [SKILL.md](SKILL.md).

## Features

- **Pressure taper** — open strokes render as variable-width ribbons reproducing pen pressure
- **Boil animation** — hover makes lines wobble; respects `prefers-reduced-motion`
- **Seeded = reproducible** — same id always renders the same shape; copied SVGs are coordinate-fixed
- **Japanese lettering** — ありがとう / すごい! / なるほど / はい and more

## License

MIT — assets and code are free for commercial use, modification, and redistribution.
