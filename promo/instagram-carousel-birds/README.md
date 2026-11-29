# Instagram carousel — vol.2 "A hand-drawn duet"

**Mixed media post: 1 video + 1 still.**

Posting order:
1. `birds-video.mp4` — 1080×1350, ~12s. One bird sings in the tree; a second flies in on an arc and joins — they sing a duet, then it leaves. Live captions name the Disney principle in action.
2. `slide2.png` — English CTA still: public repo + Claude Code plugin install.

Caption: `caption.txt`.
Re-render video: record `video-capture.html` at 1080×1350 for ~12s (playwright `recordVideo`), then
`ffmpeg -i in.webm -c:v libx264 -pix_fmt yuv420p -crf 20 -movflags +faststart birds-video.mp4`
Re-render still: screenshot `#s6` in `carousel-en.html` at 1080×1350.
