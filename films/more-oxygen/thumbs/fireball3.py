import numpy as np
from PIL import Image, ImageFilter
from fireball import fbm, ramp
import fireball as fb1, fireball2 as fb2

def fireball(W, H, cx, cy, R, seed=3, heat=1.0):
    # the soft turbulent envelope (hot air and flame)
    rgb1, a1, g1 = fb1.fireball(W, H, cx, cy + R * 0.05, R * 1.08, seed=seed + 50, stretch=1.15, smoke=0.25)
    # the billowing lobes on top
    rgb2, a2, g2 = fb2.fireball(W, H, cx, cy, R * 0.92, seed=seed, nb=220, smoke=0.0, heat=heat)
    # lobes fade into the envelope at their rim (no hard circles)
    a2s = np.asarray(Image.fromarray((a2 * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(R * 0.025)), np.float32) / 255
    rgb = rgb1 * (1 - a2s[..., None] * 0.85) + rgb2 * a2s[..., None] * 0.85
    al = np.maximum(a1, a2s)
    glow = np.maximum(g1, g2) * 1.1
    return rgb, al, glow
