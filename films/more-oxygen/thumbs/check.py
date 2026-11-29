import sys
from PIL import Image, ImageDraw
ours = sys.argv[2:]; out = sys.argv[1]
hits = Image.open('/mnt/project-files/thumbs_hits_grid.jpg')
cells = []
for r, y in enumerate((45, 405, 765, 1125)):
    for c in range(4):
        cells.append(hits.crop((c * 480, y, c * 480 + 480, y + 270)))
pick = [cells[i] for i in (0, 5, 6, 9, 11, 12)]
W, H, g = 246, 138, 10
cols = 4
items = [Image.open(p).convert('RGB') for p in ours] + pick
rows = (len(items) + cols - 1) // cols
S = Image.new('RGB', (cols * (W + g) + g, rows * (H + g) + g), (18, 18, 18))
for i, im in enumerate(items):
    S.paste(im.resize((W, H), Image.LANCZOS), (g + (i % cols) * (W + g), g + (i // cols) * (H + g)))
S.save(out, quality=92)
