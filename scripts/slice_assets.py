#!/usr/bin/env python3
"""
Precision sprite-sheet slicer, neighbor-bleed cleaner, and PWA icon generator
for MOE-OS™ using pure Python 3 stdlib + macOS sips.
"""

import os
import shutil
import struct
import subprocess
import zlib
from collections import deque

ROOT = "/Users/mohammadelshanti/MoeManual-Haloush-Fun"
PUBLIC_ASSETS = os.path.join(ROOT, "public", "assets")
AVATARS_DIR = os.path.join(PUBLIC_ASSETS, "avatars")
ICONS_DIR = os.path.join(ROOT, "public", "icons")

SOURCES = {
    "moe": "/Users/mohammadelshanti/.gemini/antigravity/brain/76190f46-00f6-4888-b1e3-f28a8a2baeea/.user_uploaded/media_1795887650806_3f67d781.jpg",
    "hala": "/Users/mohammadelshanti/.gemini/antigravity/brain/76190f46-00f6-4888-b1e3-f28a8a2baeea/.user_uploaded/media_1795887695619_9ff18b18.jpg",
    "guest": "/Users/mohammadelshanti/.gemini/antigravity/brain/76190f46-00f6-4888-b1e3-f28a8a2baeea/.user_uploaded/media_1795887695619_cee1e709.jpg",
}


def load_bmp_rgb(path):
    tmp = "/tmp/slice_tmp.bmp"
    subprocess.run(["sips", "-s", "format", "bmp", path, "--out", tmp], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    data = open(tmp, "rb").read()
    os.remove(tmp)
    offset = struct.unpack_from("<I", data, 10)[0]
    w, h = struct.unpack_from("<ii", data, 18)
    bpp = struct.unpack_from("<H", data, 28)[0]
    top_down = h < 0
    h = abs(h)
    stride = ((w * bpp + 31) // 32) * 4
    ch = bpp // 8
    # Store as flat bytearray RGB top-to-bottom
    buf = bytearray(w * h * 3)
    for y in range(h):
        sy = y if top_down else (h - 1 - y)
        rs = offset + sy * stride
        dst = y * w * 3
        for x in range(w):
            p = rs + x * ch
            buf[dst + x * 3] = data[p + 2]
            buf[dst + x * 3 + 1] = data[p + 1]
            buf[dst + x * 3 + 2] = data[p]
    return w, h, buf


def write_png_rgba(path, w, h, rgba_bytes):
    def chunk(tag, payload):
        c = tag + payload
        return struct.pack(">I", len(payload)) + c + struct.pack(">I", zlib.crc32(c) & 0xFFFFFFFF)

    raw = bytearray()
    row_bytes = w * 4
    for y in range(h):
        raw.append(0)
        start = y * row_bytes
        raw.extend(rgba_bytes[start:start + row_bytes])
    ihdr = struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)
    idat = zlib.compress(bytes(raw), 6)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", idat) + chunk(b"IEND", b"")
    with open(path, "wb") as f:
        f.write(png)


def write_png_rgb(path, w, h, rgb_bytes):
    def chunk(tag, payload):
        c = tag + payload
        return struct.pack(">I", len(payload)) + c + struct.pack(">I", zlib.crc32(c) & 0xFFFFFFFF)

    raw = bytearray()
    row_bytes = w * 3
    for y in range(h):
        raw.append(0)
        start = y * row_bytes
        raw.extend(rgb_bytes[start:start + row_bytes])
    ihdr = struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)
    idat = zlib.compress(bytes(raw), 6)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", idat) + chunk(b"IEND", b"")
    with open(path, "wb") as f:
        f.write(png)


def crop_rgb(buf, img_w, x0, y0, x1, y1):
    cw = x1 - x0
    ch = y1 - y0
    out = bytearray(cw * ch * 3)
    for y in range(ch):
        src_start = ((y0 + y) * img_w + x0) * 3
        dst_start = y * cw * 3
        out[dst_start:dst_start + cw * 3] = buf[src_start:src_start + cw * 3]
    return cw, ch, out


def clean_neighbor_bleed(cw, ch, buf, threshold=240):
    """
    Identify 4-connected non-white components and whiten tiny edge slivers
    touching the left/right cell boundaries that don't belong to the central portrait.
    """
    visited = bytearray(cw * ch)
    components = []
    for y in range(ch):
        for x in range(cw):
            idx = y * cw + x
            if visited[idx]:
                continue
            p = idx * 3
            if buf[p] >= threshold and buf[p + 1] >= threshold and buf[p + 2] >= threshold:
                visited[idx] = 1
                continue
            q = deque([idx])
            visited[idx] = 1
            pixels = []
            minx, maxx, miny, maxy = x, x, y, y
            while q:
                cur = q.popleft()
                pixels.append(cur)
                cy, cx = divmod(cur, cw)
                if cx < minx: minx = cx
                if cx > maxx: maxx = cx
                if cy < miny: miny = cy
                if cy > maxy: maxy = cy
                for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                    if 0 <= ny < ch and 0 <= nx < cw:
                        nidx = ny * cw + nx
                        if not visited[nidx]:
                            np_ = nidx * 3
                            if buf[np_] < threshold or buf[np_ + 1] < threshold or buf[np_ + 2] < threshold:
                                visited[nidx] = 1
                                q.append(nidx)
            components.append((len(pixels), minx, maxx, miny, maxy, pixels))

    if not components:
        return
    components.sort(key=lambda c: c[0], reverse=True)
    largest_size = components[0][0]
    for size, minx, maxx, miny, maxy, pixels in components[1:]:
        touches_side = (minx <= 3) or (maxx >= cw - 4)
        # Keep significant islands (like Moe's steam puffs), remove edge-hugging slivers
        if touches_side and size < largest_size * 0.06:
            for idx in pixels:
                p = idx * 3
                buf[p] = 255
                buf[p + 1] = 255
                buf[p + 2] = 255


def whiten_near_white(cw, ch, buf, cutoff=246):
    """Snap near-white JPEG compression artifacts to pure #FFFFFF so studio frames are seamless."""
    for i in range(0, len(buf), 3):
        if buf[i] >= cutoff and buf[i + 1] >= cutoff and buf[i + 2] >= cutoff:
            buf[i] = 255
            buf[i + 1] = 255
            buf[i + 2] = 255


def tight_bbox(cw, ch, buf, threshold=242):
    minx, maxx, miny, maxy = cw, -1, ch, -1
    for y in range(ch):
        row = y * cw * 3
        for x in range(cw):
            p = row + x * 3
            if buf[p] < threshold or buf[p + 1] < threshold or buf[p + 2] < threshold:
                if x < minx: minx = x
                if x > maxx: maxx = x
                if y < miny: miny = y
                if y > maxy: maxy = y
    if maxx < minx:
        return 0, 0, cw, ch
    return minx, miny, maxx + 1, maxy + 1


def scale_and_center_to_square(cw, ch, buf, target=384, max_dim=328, top_pad=24):
    x0, y0, x1, y1 = tight_bbox(cw, ch, buf)
    sw = x1 - x0
    sh = y1 - y0
    scale = min(max_dim / sw, (target - top_pad - 18) / sh)
    dw = max(1, int(round(sw * scale)))
    dh = max(1, int(round(sh * scale)))

    out = bytearray([255] * (target * target * 3))
    ox = (target - dw) // 2
    oy = max(top_pad, (target - dh) // 2)

    for dy in range(dh):
        sy_f = y0 + (dy + 0.5) / scale - 0.5
        sy0 = max(0, min(ch - 1, int(sy_f)))
        sy1 = max(0, min(ch - 1, sy0 + 1))
        fy = max(0.0, min(1.0, sy_f - sy0))
        dst_y = oy + dy
        if not (0 <= dst_y < target):
            continue
        for dx in range(dw):
            sx_f = x0 + (dx + 0.5) / scale - 0.5
            sx0 = max(0, min(cw - 1, int(sx_f)))
            sx1 = max(0, min(cw - 1, sx0 + 1))
            fx = max(0.0, min(1.0, sx_f - sx0))
            dst_x = ox + dx
            if not (0 <= dst_x < target):
                continue
            p00 = (sy0 * cw + sx0) * 3
            p10 = (sy0 * cw + sx1) * 3
            p01 = (sy1 * cw + sx0) * 3
            p11 = (sy1 * cw + sx1) * 3
            dp = (dst_y * target + dst_x) * 3
            for c in range(3):
                v = (
                    buf[p00 + c] * (1 - fx) * (1 - fy)
                    + buf[p10 + c] * fx * (1 - fy)
                    + buf[p01 + c] * (1 - fx) * fy
                    + buf[p11 + c] * fx * fy
                )
                out[dp + c] = max(0, min(255, int(round(v))))
    return out


def build_pwa_icons(moe_happy_384):
    """Build 512x512 studio hardware icon with Moe centered in a white ring on obsidian #121418."""
    size = 512
    buf = bytearray(size * size * 3)
    cx = cy = size / 2.0
    for y in range(size):
        for x in range(size):
            dx = x + 0.5 - cx
            dy = y + 0.5 - cy
            dist = (dx * dx + dy * dy) ** 0.5
            p = (y * size + x) * 3
            # Matte obsidian chassis #121418 with subtle corner radial sheen
            r, g, b = 18, 20, 24
            if dist <= 214 and dist > 202:
                # Cobalt outer ring #2563EB
                r, g, b = 37, 99, 235
            elif dist <= 202 and dist > 192:
                # Safety orange inner accent #FF5C00
                r, g, b = 255, 92, 0
            elif dist <= 192:
                # Sample from 384x384 moe_happy_384
                sx = int((dx + 192) * 384 / 384)
                sy = int((dy + 192) * 384 / 384)
                sx = max(0, min(383, sx))
                sy = max(0, min(383, sy))
                sp = (sy * 384 + sx) * 3
                r, g, b = moe_happy_384[sp], moe_happy_384[sp + 1], moe_happy_384[sp + 2]
            buf[p] = r
            buf[p + 1] = g
            buf[p + 2] = b

    icon_512 = os.path.join(ICONS_DIR, "icon-512.png")
    write_png_rgb(icon_512, size, size, buf)
    for out_name, dim in [("icon-192.png", 192), ("apple-touch-icon.png", 180), ("favicon-32.png", 32)]:
        out_path = os.path.join(ICONS_DIR, out_name)
        subprocess.run(["sips", "-z", str(dim), str(dim), icon_512, "--out", out_path], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def main():
    os.makedirs(AVATARS_DIR, exist_ok=True)
    os.makedirs(ICONS_DIR, exist_ok=True)

    # 1. Copy canonical sprite sheets into public/assets/
    shutil.copyfile(SOURCES["moe"], os.path.join(PUBLIC_ASSETS, "moe-expressions.jpg"))
    shutil.copyfile(SOURCES["hala"], os.path.join(PUBLIC_ASSETS, "hala-expressions.jpg"))
    shutil.copyfile(SOURCES["guest"], os.path.join(PUBLIC_ASSETS, "guest-avatars.jpg"))

    saved_squares = {}

    # 2. Slice Moe (3x2)
    mw, mh, mbuf = load_bmp_rgb(SOURCES["moe"])
    moe_xs = [0, 336, 677, mw]
    moe_ys = [0, 347, mh]
    moe_names = [
        ["moe-happy", "moe-laugh", "moe-overthink"],
        ["moe-needs-drink", "moe-annoyed", "moe-rage"],
    ]
    for r in range(2):
        for c in range(3):
            cw, ch, cell = crop_rgb(mbuf, mw, moe_xs[c], moe_ys[r], moe_xs[c + 1], moe_ys[r + 1])
            clean_neighbor_bleed(cw, ch, cell)
            whiten_near_white(cw, ch, cell)
            sq = scale_and_center_to_square(cw, ch, cell, target=384, max_dim=328, top_pad=22)
            name = moe_names[r][c]
            saved_squares[name] = sq
            write_png_rgb(os.path.join(AVATARS_DIR, f"{name}.png"), 384, 384, sq)

    # 3. Slice Haloush (3x2 with row-specific valley splits)
    hw, hh, hbuf = load_bmp_rgb(SOURCES["hala"])
    hala_rows_xs = [
        [0, 337, 667, hw],
        [0, 345, 678, hw],
    ]
    hala_ys = [0, 345, hh]
    hala_names = [
        ["hala-smile", "hala-laugh", "hala-smirk"],
        ["hala-oops", "hala-sweet", "hala-wink"],
    ]
    for r in range(2):
        xs = hala_rows_xs[r]
        for c in range(3):
            cw, ch, cell = crop_rgb(hbuf, hw, xs[c], hala_ys[r], xs[c + 1], hala_ys[r + 1])
            clean_neighbor_bleed(cw, ch, cell)
            whiten_near_white(cw, ch, cell)
            sq = scale_and_center_to_square(cw, ch, cell, target=384, max_dim=326, top_pad=22)
            name = hala_names[r][c]
            saved_squares[name] = sq
            write_png_rgb(os.path.join(AVATARS_DIR, f"{name}.png"), 384, 384, sq)

    # 4. Slice Guests (2x2)
    gw, gh, gbuf = load_bmp_rgb(SOURCES["guest"])
    guest_xs = [0, 495, gw]
    guest_ys = [0, 513, gh]
    guest_names = [
        ["guest-f-blonde", "guest-f-brunette"],
        ["guest-m-blonde", "guest-m-brunette"],
    ]
    for r in range(2):
        for c in range(2):
            cw, ch, cell = crop_rgb(gbuf, gw, guest_xs[c], guest_ys[r], guest_xs[c + 1], guest_ys[r + 1])
            clean_neighbor_bleed(cw, ch, cell)
            whiten_near_white(cw, ch, cell)
            sq = scale_and_center_to_square(cw, ch, cell, target=384, max_dim=328, top_pad=22)
            name = guest_names[r][c]
            saved_squares[name] = sq
            write_png_rgb(os.path.join(AVATARS_DIR, f"{name}.png"), 384, 384, sq)

    # 5. Build PWA Icons
    build_pwa_icons(saved_squares["moe-happy"])

    # 6. Build contact sheet /tmp/moeos_avatars_verify.png with circular frame preview
    order = [
        "moe-happy", "moe-laugh", "moe-overthink", "moe-needs-drink", "moe-annoyed", "moe-rage",
        "hala-smile", "hala-laugh", "hala-smirk", "hala-oops", "hala-sweet", "hala-wink",
        "guest-f-blonde", "guest-f-brunette", "guest-m-blonde", "guest-m-brunette",
    ]
    tile = 200
    cols = 4
    rows = 4
    grid_w = cols * tile
    grid_h = rows * tile
    grid = bytearray([220] * (grid_w * grid_h * 3))
    for idx, name in enumerate(order):
        r, c = divmod(idx, cols)
        src = saved_squares[name]
        ox = c * tile
        oy = r * tile
        for y in range(tile):
            for x in range(tile):
                dx = x + 0.5 - tile / 2
                dy = y + 0.5 - tile / 2
                dist = (dx * dx + dy * dy) ** 0.5
                dp = ((oy + y) * grid_w + (ox + x)) * 3
                if dist <= 90:
                    sx = int(x * 384 / tile)
                    sy = int(y * 384 / tile)
                    sp = (sy * 384 + sx) * 3
                    grid[dp] = src[sp]
                    grid[dp + 1] = src[sp + 1]
                    grid[dp + 2] = src[sp + 2]
                elif dist <= 93:
                    grid[dp], grid[dp + 1], grid[dp + 2] = 37, 99, 235
                else:
                    grid[dp], grid[dp + 1], grid[dp + 2] = 228, 228, 224
    write_png_rgb("/tmp/moeos_avatars_verify.png", grid_w, grid_h, grid)
    print(f"Sliced {len(saved_squares)} avatars + generated 4 PWA icons + verification sheet.")


if __name__ == "__main__":
    main()
