# Thumbnails for *more-oxygen* (made from the film's own frames)

The film's fire is made of glowing cards that add up to white in a still, so the thumbnails paint a readable
fireball (procedural, `fireball*.py`) behind the character, using a mask render of the character.

1. Frames: `NODE_PATH=$(npm root -g) node probe.cjs ../../../more-oxygen.html thumb-jobs.json frames 1280 720`
   (H3 / X1: the beauty frame and its mask, `_m`; the jobs hide the HUD, move the camera and the character, open the
   mouth wider and switch the film's fireball off). The Earth: run the `GB_393.6` job at `1664 936`.
2. `python3 compose.py compose-final.json` (fireball, warm light, rim light, sparks, grade, text), and
   `python3 globe_th2.py frames/GB_393.6.jpg earth.jpg 1.0 860 390` (fires and smoke painted on the land), then the
   same `text()` from `compose.py`.
3. `python3 check.py check.jpg thumbnail-*.jpg`: ours at 246×138 next to the channel's hits
   (`/mnt/project-files/thumbs_hits_grid.jpg`).

Font: Inter Display Black (`/usr/share/fonts/opentype/inter/InterDisplay-Black.otf`).
