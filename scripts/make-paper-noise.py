#!/usr/bin/env python3
"""Generate a seamless 256x256 fibrous charcoal paper tooth tile with baked-in low alpha.

Outputs:
  public/textures/paper-noise.webp
  public/textures/paper-noise.png
"""
from pathlib import Path
import random
from PIL import Image, ImageFilter

SIZE = 256
OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "textures"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def generate_tile() -> Image.Image:
    rng = random.Random(20261202)
    base_l = []
    base_a = []

    # Gentle anisotropic fiber grid wrapped toroidally so tiling has zero seams
    horiz = [rng.gauss(0.0, 0.55) for _ in range(SIZE)]
    vert = [rng.gauss(0.0, 0.35) for _ in range(SIZE)]

    for y in range(SIZE):
        hy = horiz[y]
        for x in range(SIZE):
            fine = rng.gauss(0.0, 1.0)
            fiber = 0.65 * fine + 0.25 * hy + 0.10 * vert[x]
            # Map positive fluctuations to subtle warm off-white (#f7f6f2), negative to black (#070706)
            if fiber >= 0:
                lum = 246
                alpha = min(13, int(abs(fiber) * 7.5))
            else:
                lum = 8
                alpha = min(18, int(abs(fiber) * 10.5))
            base_l.append(lum)
            base_a.append(alpha)

    img = Image.new("RGBA", (SIZE, SIZE))
    pixels = [(l, l, l - 2 if l > 20 else l, a) for l, a in zip(base_l, base_a)]
    img.putdata(pixels)

    # Slight directional blur to turn harsh salt-and-pepper noise into soft fibrous tooth
    # Tile 3x3 before blurring, then crop center so edges wrap seamlessly
    tiled = Image.new("RGBA", (SIZE * 3, SIZE * 3))
    for ty in range(3):
        for tx in range(3):
            tiled.paste(img, (tx * SIZE, ty * SIZE))
    softened = tiled.filter(ImageFilter.GaussianBlur(radius=0.55))
    return softened.crop((SIZE, SIZE, SIZE * 2, SIZE * 2))


def main() -> None:
    tile = generate_tile()
    png_path = OUT_DIR / "paper-noise.png"
    webp_path = OUT_DIR / "paper-noise.webp"
    tile.save(png_path, format="PNG", optimize=True)
    tile.save(webp_path, format="WEBP", lossless=True, method=6)
    print(f"Wrote {webp_path} ({webp_path.stat().st_size}B) and {png_path} ({png_path.stat().st_size}B)")


if __name__ == "__main__":
    main()
