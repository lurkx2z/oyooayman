import numpy as np
from PIL import Image, ImageFilter

def vnoise(W, H, cell, seed):
    rng = np.random.default_rng(seed)
    gw, gh = int(W / cell) + 3, int(H / cell) + 3
    g = rng.random((gh, gw))
    ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
    fx, fy = xs / cell, ys / cell
    x0, y0 = np.floor(fx).astype(int), np.floor(fy).astype(int)
    tx, ty = fx - x0, fy - y0
    sx, sy = tx * tx * (3 - 2 * tx), ty * ty * (3 - 2 * ty)
    a, b = g[y0, x0], g[y0, x0 + 1]; c, d = g[y0 + 1, x0], g[y0 + 1, x0 + 1]
    return (a * (1 - sx) + b * sx) * (1 - sy) + (c * (1 - sx) + d * sx) * sy

def fbm(W, H, base, octs, seed, billow=False):
    out = np.zeros((H, W), np.float32); amp, tot = 1.0, 0.0
    for o in range(octs):
        n = vnoise(W, H, base / (2 ** o), seed + o * 17)
        if billow: n = np.abs(n * 2 - 1)
        out += n * amp; tot += amp; amp *= 0.55
    return out / tot

RAMP = [  # temperature → colour (linear-ish sRGB 0..1)
    (0.00, (0.05, 0.03, 0.02)),
    (0.18, (0.28, 0.05, 0.01)),
    (0.35, (0.75, 0.16, 0.02)),
    (0.52, (1.00, 0.42, 0.05)),
    (0.70, (1.00, 0.68, 0.16)),
    (0.86, (1.00, 0.88, 0.48)),
    (1.00, (1.00, 0.98, 0.86)),
]
def ramp(T):
    T = np.clip(T, 0, 1); out = np.zeros(T.shape + (3,), np.float32)
    for (t0, c0), (t1, c1) in zip(RAMP[:-1], RAMP[1:]):
        m = (T >= t0) & (T <= t1); k = ((T - t0) / (t1 - t0))[m][:, None]
        out[m] = np.array(c0) * (1 - k) + np.array(c1) * k
    return out

def fireball(W, H, cx, cy, R, seed=3, stretch=1.25, smoke=0.6):
    """returns (rgb float HxWx3, alpha HxW, glow rgb HxWx3) of a billowing fireball centred at cx,cy radius R (px)"""
    ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
    # displaced radial distance: cauliflower billows
    n1 = fbm(W, H, R * 0.55, 5, seed, billow=True)
    n2 = fbm(W, H, R * 0.3, 4, seed + 101)
    dx, dy = (xs - cx) / R, (ys - cy) / (R * stretch)
    # rising: the top is wider (a mushroom-ish cap), the foot narrower
    dx = dx / (1.0 + 0.18 * np.clip(-dy, 0, 2))
    r = np.sqrt(dx * dx + dy * dy)
    edge = r - 0.55 * (n1 - 0.35) - 0.25 * (n2 - 0.5)
    alpha = np.clip((1.0 - edge) / 0.08, 0, 1)
    # temperature: hot core, cooler toward the edge; billows give light/dark lobes
    core = np.clip(1.0 - r * 0.95, 0, 1)
    T = 0.25 + 0.75 * core ** 0.8 + 0.35 * (n1 - 0.45) + 0.18 * (n2 - 0.5)
    T -= 0.35 * np.clip((0.95 - edge) * -1 + 0.25, 0, 1)  # cooler rim
    # smoke cap on top: dark soot where the ball is high and outer
    sm = smoke * np.clip((-dy - 0.35) * 1.6, 0, 1) * np.clip(edge + 0.35, 0, 1) * (0.6 + 0.8 * (n2 - 0.3))
    T = T - np.clip(sm, 0, 0.9)
    rgb = ramp(T)
    # emissive boost in the core (beyond 1 for the glow pass)
    glowsrc = rgb * alpha[..., None] * np.clip(T - 0.45, 0, 1)[..., None] * 2.0
    g = Image.fromarray((np.clip(glowsrc, 0, 1) * 255).astype(np.uint8))
    glow = np.zeros_like(rgb)
    for rad, w in ((R * 0.15, 0.6), (R * 0.5, 0.5), (R * 1.3, 0.45)):
        glow += np.asarray(g.filter(ImageFilter.GaussianBlur(rad)), np.float32) / 255 * w
    return rgb, alpha, glow

def sparks(W, H, cx, cy, R, n=120, seed=9):
    rng = np.random.default_rng(seed); im = Image.new('L', (W, H), 0)
    from PIL import ImageDraw
    d = ImageDraw.Draw(im)
    for i in range(n):
        a = rng.random() * 2 * np.pi; rr = R * (0.9 + rng.random() ** 0.6 * 1.6)
        x, y = cx + np.cos(a) * rr, cy + np.sin(a) * rr * 0.8 - R * 0.2
        s = 1 + rng.random() * 3.2; L = s * (2 + rng.random() * 5)
        x2, y2 = x + np.cos(a) * L, y + np.sin(a) * L * 0.8
        d.line([(x, y), (x2, y2)], fill=int(150 + rng.random() * 105), width=max(1, int(s)))
    a = np.asarray(im, np.float32) / 255
    a2 = np.asarray(im.filter(ImageFilter.GaussianBlur(4)), np.float32) / 255
    return a, a2

if __name__ == '__main__':
    W, H = 1280, 720
    rgb, al, glow = fireball(W, H, 520, 400, 260)
    bg = np.zeros((H, W, 3), np.float32) + np.array([0.08, 0.09, 0.13])
    out = bg * (1 - al[..., None]) + rgb * al[..., None]
    out = 1 - (1 - out) * (1 - np.clip(glow, 0, 1))
    Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save('fb_test.jpg', quality=90)
