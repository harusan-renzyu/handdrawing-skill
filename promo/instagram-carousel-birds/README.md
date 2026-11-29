# Instagram carousel — vol.2 "Pencil Test" birds

**Mixed media carousel: video first, then stills.**

Posting order:
1. `birds-video.mp4` — 1080×1350, ~11s, one full pencil-test loop (perch → anticipation crouch → flapping flight → landing follow-through → singing with notes → return). Live captions name the Disney principle in action.
2. `slide2.png` … `slide6.png` — still pose plates (perch / hop / flap / sing) + public-repo CTA.

(`slide1.png` is the alternate still cover — unused when posting the video first.)

Copy-paste caption: `caption.txt`.
Re-render video: open `video-capture.html` at 1080×1350, record ~11s (playwright `recordVideo`), convert webm → mp4:
`ffmpeg -i in.webm -c:v libx264 -pix_fmt yuv420p -crf 20 -movflags +faststart birds-video.mp4`
