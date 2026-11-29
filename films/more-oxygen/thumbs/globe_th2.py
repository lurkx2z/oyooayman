import numpy as np, sys
from PIL import Image
from compose import blur
from fireball import fbm, ramp
src, out = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(src).convert('RGB'), np.float32) / 255
H, W = im.shape[:2]
r, g, b = im[..., 0], im[..., 1], im[..., 2]
lum = im.mean(axis=2)
ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
# the disc from the bright day side + the blue rim: fit by the extent of non-black pixels
m = lum > 0.12
colc = np.where(m.sum(axis=0) > 25)[0]; rowc = np.where(m.sum(axis=1) > 25)[0]
cx = (colc.min() + colc.max()) / 2; cy = (rowc.min() + rowc.max()) / 2; R = max(colc.max() - colc.min(), rowc.max() - rowc.min()) / 2 * 0.96
d = np.sqrt((xs - cx) ** 2 + (ys - cy) ** 2) / R
disc = np.clip((1 - d) / 0.02, 0, 1)
cloud = np.clip((np.minimum(np.minimum(r, g), b) - 0.55) * 4, 0, 1)
land = np.clip((g - b + 0.02) * 8, 0, 1) * np.clip((g - 0.12) * 8, 0, 1) * (1 - cloud) * disc
sc = float(R) / 335; R = float(R)
land = blur(land, 1.5 * sc)
n1 = fbm(W, H, 60 * sc, 5, 7); n2 = fbm(W, H, 18 * sc, 4, 11)
fire = np.clip((n1 * 0.75 + n2 * 0.55 - 0.62) * 4.0, 0, 1) * land
T = np.clip(0.35 + 0.65 * fire + 0.25 * (n2 - 0.5), 0, 1)
col = ramp(T)
# smoke: brown-grey, carried east (to the right) and up
smoke = blur(np.roll(fire, int(10 * sc), axis=1), 10 * sc) * 0.85 * disc
outp = im * (1 - smoke[..., None] * 0.65) + np.array([0.28, 0.2, 0.16]) * smoke[..., None] * 0.65
outp = outp * (1 - fire[..., None] * 0.9) + col * fire[..., None] * 0.9
glow = np.zeros_like(im)
for rad, w in ((3 * sc, 0.9), (10 * sc, 0.9), (30 * sc, 0.7)):
    glow += blur(fire, rad)[..., None] * np.array([1.0, 0.45, 0.08]) * w
outp = 1 - (1 - outp) * (1 - np.clip(glow, 0, 1) * 0.8)
# orange-lit haze in the air all round the planet
rim = np.exp(-((d - 1.0) / 0.025) ** 2) * 0.4 + np.exp(-((d - 1.03) / 0.07) ** 2) * 0.2
outp = outp * (1 - 0.6 * rim[..., None]) + rim[..., None] * np.array([1.0, 0.5, 0.15]) * 0.9
l2 = outp.mean(axis=2, keepdims=True); outp = l2 + (outp - l2) * 1.15
img = Image.fromarray((np.clip(outp, 0, 1) * 255).astype(np.uint8))
k = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
if len(sys.argv) > 4:
    tx, ty = float(sys.argv[4]), float(sys.argv[5])   # where the planet's centre should land (on a 1280x720 canvas)
    big = img.resize((int(W * k), int(H * k)), Image.LANCZOS) if k != 1.0 else img
    canvas = Image.new('RGB', (1280, 720), (0, 0, 0)); canvas.paste(big, (int(tx - cx * k), int(ty - cy * k))); img = canvas
img.save(out, quality=92)
print(cx, cy, R)
