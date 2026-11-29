#!/usr/bin/env python3
"""
Generates full-bleed opaque Apple Touch icons & Android PWA icons (including maskable)
following Apple Human Interface Guidelines (100% opaque square, no pre-rounded corners).
"""

import os
from PIL import Image, ImageDraw, ImageFilter

ROOT = "/Users/mohammadelshanti/MoeManual-Haloush-Fun"
AVATAR_SRC = os.path.join(ROOT, "public/assets/avatars/moe-happy.png")
PUBLIC_DIR = os.path.join(ROOT, "public")
ICONS_DIR = os.path.join(PUBLIC_DIR, "icons")


def make_gradient_bg(size: int) -> Image.Image:
    base = Image.new("RGBA", (size, size), (11, 15, 32, 255))
    glow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)

    # Subtle cosmic studio glows (cobalt top-left, warm orange top-right)
    gd.ellipse(
        [-size * 0.2, -size * 0.15, size * 0.85, size * 0.85],
        fill=(37, 99, 235, 110),
    )
    gd.ellipse(
        [size * 0.35, size * 0.15, size * 1.2, size * 1.05],
        fill=(255, 92, 0, 72),
    )
    glow = glow.filter(ImageFilter.GaussianBlur(radius=size * 0.14))
    return Image.alpha_composite(base, glow)


def render_master_icon(size: int = 1024, maskable: bool = False) -> Image.Image:
    canvas = make_gradient_bg(size)
    draw = ImageDraw.Draw(canvas)

    # Safe zone for Android maskable icons (~20% margin inside 512 => smaller emblem radius)
    emblem_scale = 0.62 if maskable else 0.78
    cy = size * (0.45 if maskable else 0.44)
    cx = size * 0.5
    radius = (size * emblem_scale) / 2.0

    # Outer cobalt & safety-orange dual studio rings
    outer_r = radius * 1.06
    inner_r = radius * 1.00
    draw.ellipse(
        [cx - outer_r, cy - outer_r, cx + outer_r, cy + outer_r],
        fill=(37, 99, 235, 255),
    )
    draw.ellipse(
        [cx - inner_r, cy - inner_r, cx + inner_r, cy + inner_r],
        fill=(255, 92, 0, 255),
    )

    # Crisp pure-white portrait disc
    white_r = radius * 0.93
    draw.ellipse(
        [cx - white_r, cy - white_r, cx + white_r, cy + white_r],
        fill=(255, 255, 255, 255),
    )

    # Load Moe portrait and circular-mask inside white disc
    moe = Image.open(AVATAR_SRC).convert("RGBA")
    art_size = int(white_r * 1.88)
    moe = moe.resize((art_size, art_size), Image.Resampling.LANCZOS)

    mask = Image.new("L", (art_size, art_size), 0)
    md = ImageDraw.Draw(mask)
    md.ellipse([0, 0, art_size, art_size], fill=255)

    art_x = int(cx - art_size / 2)
    art_y = int(cy - art_size / 2 + art_size * 0.02)
    canvas.paste(moe, (art_x, art_y), mask)

    # Tactile 4-key tactile strip (Blue, White, Black, Orange) below portrait
    pill_y = int(cy + white_r * 0.86)
    pill_w = int(size * (0.11 if maskable else 0.135))
    pill_h = int(size * (0.056 if maskable else 0.068))
    gap = int(size * 0.022)
    colors = [
        (37, 99, 235, 255),
        (255, 255, 255, 255),
        (30, 34, 43, 255),
        (255, 92, 0, 255),
    ]
    total_w = len(colors) * pill_w + (len(colors) - 1) * gap
    start_x = int(cx - total_w / 2)

    # Dark backing capsule for strip
    pad_x = int(size * 0.018)
    pad_y = int(size * 0.014)
    draw.rounded_rectangle(
        [start_x - pad_x, pill_y - pad_y, start_x + total_w + pad_x, pill_y + pill_h + pad_y],
        radius=int(pill_h * 0.65),
        fill=(10, 14, 28, 235),
        outline=(255, 255, 255, 70),
        width=max(2, int(size * 0.004)),
    )

    for i, col in enumerate(colors):
        px = start_x + i * (pill_w + gap)
        draw.rounded_rectangle(
            [px, pill_y, px + pill_w, pill_y + pill_h],
            radius=int(pill_h * 0.38),
            fill=col,
            outline=(255, 255, 255, 85) if col == (30, 34, 43, 255) else None,
            width=max(1, int(size * 0.003)),
        )

    # Return strictly 100% opaque RGB image (Apple HIG rejects transparent/cut corners)
    return canvas.convert("RGB")


def main():
    os.makedirs(ICONS_DIR, exist_ok=True)
    master = render_master_icon(1024, maskable=False)
    maskable_master = render_master_icon(1024, maskable=True)

    outputs = [
        (master, os.path.join(PUBLIC_DIR, "apple-touch-icon.png"), 180),
        (master, os.path.join(ICONS_DIR, "apple-touch-icon.png"), 180),
        (master, os.path.join(ICONS_DIR, "apple-touch-icon-167x167.png"), 167),
        (master, os.path.join(ICONS_DIR, "apple-touch-icon-152x152.png"), 152),
        (master, os.path.join(ICONS_DIR, "apple-touch-icon-120x120.png"), 120),
        (master, os.path.join(ICONS_DIR, "icon-192.png"), 192),
        (master, os.path.join(ICONS_DIR, "icon-512.png"), 512),
        (maskable_master, os.path.join(ICONS_DIR, "icon-maskable-512.png"), 512),
        (master, os.path.join(ICONS_DIR, "favicon-32.png"), 32),
        (master, os.path.join(ICONS_DIR, "favicon-16.png"), 16),
    ]

    for src_img, dest_path, dim in outputs:
        resized = src_img.resize((dim, dim), Image.Resampling.LANCZOS)
        resized.save(dest_path, format="PNG", optimize=True)

    # Multi-resolution favicon.ico
    ico_32 = master.resize((32, 32), Image.Resampling.LANCZOS)
    ico_16 = master.resize((16, 16), Image.Resampling.LANCZOS)
    ico_32.save(
        os.path.join(PUBLIC_DIR, "favicon.ico"),
        format="ICO",
        sizes=[(32, 32), (16, 16)],
        append_images=[ico_16],
    )
    print(f"Generated {len(outputs) + 1} Apple & Android PWA icons cleanly!")


if __name__ == "__main__":
    main()
