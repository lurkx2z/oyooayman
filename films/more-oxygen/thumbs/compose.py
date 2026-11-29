import numpy as np, json, sys
from PIL import Image, ImageFilter, ImageDraw, ImageFont
from fireball3 import fireball
from fireball import sparks
FONT = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'

def load(p): return np.asarray(Image.open(p).convert('RGB'), np.float32) / 255
def blur(a, r):
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)); return np.asarray(im.filter(ImageFilter.GaussianBlur(r)), np.float32) / 255

def composite(beauty, mask, fb, sky=0.45, warm=0.35, glowk=0.9, rimk=0.9, sat=1.12, seed=3, crop=None, con=1.15, gam=1.08, nofire=False):
    bg = load(beauty); H, W = bg.shape[:2]
    m = np.clip((load(mask)[..., 0] - 0.25) / 0.5, 0, 1) if mask else np.zeros((H, W), np.float32)
    m = blur(m, 0.8)
    ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
    cx, cy, R = fb['cx'], fb['cy'], fb['R']
    # smoke-dark sky: darker at the top, away from the fire
    dfire = np.sqrt((xs - cx) ** 2 + (ys - cy) ** 2) / (R * 2.6)
    dark = sky * np.clip(1.15 - ys / (H * 0.85), 0, 1) * np.clip(dfire, 0.25, 1)
    bgd = bg * (1 - dark[..., None] * (1 - m[..., None] * 0.6))
    # the fire's warm light over everything (falls off with distance)
    wl = warm * np.clip(1.3 - dfire, 0, 1) ** 1.5
    bgd = bgd * (1 + wl[..., None] * np.array([0.55, 0.12, -0.25]))
    rgb, al, glow = fireball(W, H, cx, cy, R, seed=fb.get('seed', 3), heat=fb.get('heat', 1.0))
    if nofire: al = al * 0; glow = glow * 0
    a = al * (1 - m)
    out = bgd * (1 - a[..., None]) + rgb * a[..., None]
    out = 1 - (1 - out) * (1 - np.clip(glow * glowk, 0, 1) * (1 - 0.55 * m[..., None]))
    # sparks flying out of it
    sp, sp2 = sparks(W, H, cx, cy, R, n=fb.get('sparks', 140), seed=seed + 5)
    out = out + (sp[..., None] * np.array([1.0, 0.8, 0.45]) + sp2[..., None] * np.array([1.0, 0.45, 0.1]) * 0.8) * (1 - 0.8 * m[..., None])
    # rim light: the person's edge that faces the fire
    dirx = np.sign(cx - W * 0.6) if 'rimdir' not in fb else fb['rimdir']
    sh = np.roll(m, int(-dirx * 7), axis=1)  # neighbour toward the fire
    rim = blur(np.clip(m - sh, 0, 1), 2.0) * rimk
    out = out + rim[..., None] * np.array([1.0, 0.62, 0.28])
    # grade: saturation, a soft vignette
    lum = out.mean(axis=2, keepdims=True); out = lum + (out - lum) * sat
    vig = 1 - 0.28 * np.clip(((xs - W / 2) / (W * 0.62)) ** 2 + ((ys - H / 2) / (H * 0.7)) ** 2, 0, 1)
    out = out * vig[..., None]
    out = np.clip(0.5 + (np.clip(out, 0, 1) ** gam - 0.5) * con, 0, 1)
    im = Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8))
    if crop: im = im.crop(crop).resize((W, H), Image.LANCZOS)
    return im

def text(im, big, word, pill, x=46, y=26, bigsz=210, col=(255, 214, 0)):
    col = tuple(col); d = ImageDraw.Draw(im); W, H = im.size
    f1 = ImageFont.truetype(FONT, bigsz); f2 = ImageFont.truetype(FONT, int(bigsz * 0.38)); f3 = ImageFont.truetype(FONT, int(bigsz * 0.25))
    # soft shadow under the whole block
    sh = Image.new('L', im.size, 0); ds = ImageDraw.Draw(sh)
    bb = d.textbbox((x, y), big, font=f1, stroke_width=10)
    ds.text((x + 6, y + 8), big, font=f1, fill=200, stroke_width=12, stroke_fill=200)
    y2 = bb[3] + 2
    ds.text((x + 6, y2 + 6), word, font=f2, fill=200, stroke_width=8, stroke_fill=200)
    sh = sh.filter(ImageFilter.GaussianBlur(10))
    im.paste(Image.new('RGB', im.size, (0, 0, 0)), (0, 0), sh.point(lambda v: int(v * 0.75)))
    d = ImageDraw.Draw(im)
    d.text((x, y), big, font=f1, fill=col, stroke_width=10, stroke_fill=(0, 0, 0))
    d.text((x + 4, y2), word, font=f2, fill=(255, 255, 255), stroke_width=7, stroke_fill=(0, 0, 0))
    b2 = d.textbbox((x + 4, y2), word, font=f2)
    if pill:
        pb = d.textbbox((0, 0), pill, font=f3); pw, ph = pb[2] - pb[0], pb[3] - pb[1]
        px, py = x + 4, b2[3] + 22
        d.rounded_rectangle((px - 4, py - 4, px + pw + 30, py + ph + 26), radius=10, fill=(0, 0, 0))
        d.rounded_rectangle((px, py, px + pw + 26, py + ph + 22), radius=8, fill=(222, 24, 24))
        d.text((px + 13 - pb[0], py + 11 - pb[1]), pill, font=f3, fill=(255, 255, 255))
    return im

if __name__ == '__main__':
    cfg = json.load(open(sys.argv[1]))
    for c in cfg:
        im = composite(c['beauty'], c.get('mask'), c['fb'], **c.get('opt', {}))
        if c.get('text'): im = text(im, *c['text'], **c.get('topt', {}))
        im.save(c['out'], quality=92)
        print('wrote', c['out'])
