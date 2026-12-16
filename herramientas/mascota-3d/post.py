"""Convierte los .raw RGBA+glow del renderizador en frames webp con bloom suave."""
import sys, glob, os
import numpy as np, cv2
from PIL import Image

src, dst, W = sys.argv[1], sys.argv[2], int(sys.argv[3])
os.makedirs(dst, exist_ok=True)
files = sorted(glob.glob(f'{src}/f*.raw'))
for f in files:
    a = np.fromfile(f, np.uint8).reshape(W, W, 5)
    rgb, alpha, glow = a[..., :3].copy(), a[..., 3], a[..., 4]
    # bloom: blur del color emisivo a 1/4 de tamaño
    em = cv2.bitwise_and(rgb, rgb, mask=(glow > 40).astype(np.uint8))
    small = cv2.resize(em, (W // 4, W // 4), interpolation=cv2.INTER_AREA)
    small = cv2.GaussianBlur(small, (0, 0), 3.5)
    bloom = cv2.resize(small, (W, W), interpolation=cv2.INTER_LINEAR)
    asmall = cv2.GaussianBlur(cv2.resize(glow, (W // 4, W // 4), interpolation=cv2.INTER_AREA), (0, 0), 3.5)
    abloom = cv2.resize(asmall, (W, W), interpolation=cv2.INTER_LINEAR)
    # color premultiplicado + bloom aditivo, alfa = max(cobertura, halo)
    prem = (rgb.astype(np.uint16) * alpha[..., None] // 255).astype(np.uint8)
    prem = cv2.add(prem, cv2.addWeighted(bloom, 1.6, bloom, 0, 0))
    na = np.maximum(alpha, np.minimum(255, abloom.astype(np.uint16) * 2).astype(np.uint8))
    safe = np.maximum(na, 1)[..., None].astype(np.uint16)
    out = np.minimum(255, prem.astype(np.uint16) * 255 // safe).astype(np.uint8)
    rgba = np.dstack([out, na])
    name = os.path.basename(f).replace('.raw', '.webp')
    Image.fromarray(rgba, 'RGBA').save(f'{dst}/{name}', 'WEBP', quality=78, method=4)
print(len(files), 'frames')
