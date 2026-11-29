import numpy as np
from PIL import Image, ImageFilter
from fireball import fbm, ramp, sparks

def fireball(W, H, cx, cy, R, seed=3, nb=110, smoke=0.4, heat=1.0):
    rng = np.random.default_rng(seed)
    ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
    nd = fbm(W, H, R * 0.12, 4, seed + 7)            # fine turbulence on every lobe
    nb2 = fbm(W, H, R * 0.35, 3, seed + 31)
    Z = np.full((H, W), -1e9, np.float32); T = np.zeros((H, W), np.float32); S = np.zeros((H, W), np.float32)
    blobs = []
    for i in range(nb):
        # points in a ball, rising: the top wider
        v = rng.normal(size=3); v /= np.linalg.norm(v); rr = rng.random() ** 0.5
        bx, by, bz = v * rr
        by = by * 1.05 - 0.1
        bx *= 1.0 + 0.25 * max(0, -by)
        rad = R * (0.12 + 0.2 * rng.random()) * (1.2 - 0.4 * rr)
        pr = (bx * bx + by * by) ** 0.5; hot = np.clip(1.05 - 0.8 * pr, 0.2, 1) * (0.85 + 0.15 * rng.random())
        sm = 1.0 if (by < -0.55 and pr > 0.6 and rng.random() < smoke) else 0.0
        blobs.append((cx + bx * R, cy + by * R, bz * R, rad, hot, sm))
    blobs.sort(key=lambda b: b[2])
    for (bx, by, bz, rad, hot, sm) in blobs:
        x0, x1 = int(max(0, bx - rad * 1.3)), int(min(W, bx + rad * 1.3)); y0, y1 = int(max(0, by - rad * 1.3)), int(min(H, by + rad * 1.3))
        if x1 <= x0 or y1 <= y0: continue
        sx, sy = slice(y0, y1), slice(x0, x1)
        d = np.sqrt((xs[sx, sx and sy] - bx) ** 2 + (ys[sx, sy] - by) ** 2) if False else np.sqrt((xs[sx, sy] - bx) ** 2 + (ys[sx, sy] - by) ** 2)
        d = d / rad + 0.55 * (nd[sx, sy] - 0.5) + 0.3 * (nb2[sx, sy] - 0.5)
        inside = d < 1
        h = np.sqrt(np.clip(1 - d * d, 0, 1))
        z = bz + h * rad
        win = inside & (z > Z[sx, sy])
        zz = Z[sx, sy]; zz[win] = z[win]
        # lobe shading: bright face, dark crevice at its rim (limb darkening), lit from the core
        lt = hot * (0.62 + 0.38 * h) + 0.22 * (nb2[sx, sy] - 0.5) + 0.12 * (nd[sx, sy] - 0.5)
        tt = T[sx, sy]; tt[win] = lt[win]
        ss = S[sx, sy]; ss[win] = sm
    alpha = (Z > -1e8).astype(np.float32)
    alpha = np.asarray(Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)), np.float32) / 255
    Tm = np.clip(T * 1.05 * heat + 0.12, 0, 1)
    rgb = ramp(Tm)
    soot = np.array([0.16, 0.11, 0.09]) * (0.6 + 0.8 * nb2[..., None])
    rgb = rgb * (1 - S[..., None] * 0.85) + soot * S[..., None] * 0.85
    glowsrc = rgb * alpha[..., None] * np.clip(Tm - 0.4, 0, 1)[..., None] * 2.2 * (1 - S[..., None])
    g = Image.fromarray((np.clip(glowsrc, 0, 1) * 255).astype(np.uint8))
    glow = np.zeros_like(rgb)
    for rad, w in ((R * 0.08, 0.5), (R * 0.4, 0.45), (R * 1.2, 0.5)):
        glow += np.asarray(g.filter(ImageFilter.GaussianBlur(rad)), np.float32) / 255 * w
    return rgb, alpha, glow

if __name__ == '__main__':
    W, H = 1280, 720
    bg = np.zeros((H, W, 3), np.float32) + np.array([0.08, 0.09, 0.13])
    rows = []
    for seed in (3, 4):
        rgb, al, glow = fireball(W, H, 560, 380, 250, seed=seed)
        out = bg * (1 - al[..., None]) + rgb * al[..., None]
        out = 1 - (1 - out) * (1 - np.clip(glow, 0, 1) * 0.8)
        rows.append(Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).resize((640, 360)))
    sheet = Image.new('RGB', (1280, 360)); sheet.paste(rows[0], (0, 0)); sheet.paste(rows[1], (640, 0)); sheet.save('fb_test2.jpg', quality=90)
