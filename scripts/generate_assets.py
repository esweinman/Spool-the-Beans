#!/usr/bin/env python3
"""Generate launcher-icon and splash PNGs (dark background, teal spool).

These PNGs are build artifacts, not committed to the repo (the repo is
text-only), so CI runs this script before building the APK. To build
locally, run it once first:

    pip install Pillow
    python3 scripts/generate_assets.py

Output paths/sizes match the standard Capacitor Android resource layout.
"""

from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
RES = ROOT / "android" / "app" / "src" / "main" / "res"

BG = (14, 18, 22)        # #0E1216, matches ic_launcher_background / app theme
TEAL = (20, 184, 166)    # #14B8A6 accent
SUPERSAMPLE = 4

# Filament-wrap line widths, as a fraction of the motif width (barrel shape).
LINE_WIDTHS = (0.70, 0.74, 0.79, 0.82, 0.78, 0.73)


def draw_spool(draw, cx, cy, width):
    """Draw the spool motif centred at (cx, cy); `width` is flange width."""
    flange_h = width * 0.115
    flange_x0, flange_x1 = cx - width / 2, cx + width / 2
    top_y = cy - width * 0.42
    bottom_y = cy + width * 0.42
    radius = flange_h / 2

    # Top and bottom flanges.
    draw.rounded_rectangle(
        [flange_x0, top_y - flange_h / 2, flange_x1, top_y + flange_h / 2],
        radius=radius, fill=TEAL)
    draw.rounded_rectangle(
        [flange_x0, bottom_y - flange_h / 2, flange_x1, bottom_y + flange_h / 2],
        radius=radius, fill=TEAL)

    # Filament wraps between the flanges.
    line_h = width * 0.05
    first, last = cy - width * 0.225, cy + width * 0.225
    for i, frac in enumerate(LINE_WIDTHS):
        y = first + (last - first) * i / (len(LINE_WIDTHS) - 1)
        half = width * frac / 2
        draw.rounded_rectangle(
            [cx - half, y - line_h / 2, cx + half, y + line_h / 2],
            radius=line_h / 2, fill=TEAL)

    # Centre hub: teal ring, dark centre, teal dot.
    for r, colour in ((0.105, TEAL), (0.082, BG), (0.038, TEAL)):
        rr = width * r
        draw.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=colour)


def render(width, height, motif_fraction):
    """Render at supersampled size, then downscale for smooth edges."""
    img = Image.new("RGB", (width * SUPERSAMPLE, height * SUPERSAMPLE), BG)
    draw = ImageDraw.Draw(img)
    motif_w = min(width, height) * SUPERSAMPLE * motif_fraction
    draw_spool(draw, img.width / 2, img.height / 2, motif_w)
    return img.resize((width, height), Image.LANCZOS)


# Launcher icons: (density folder, ic_launcher size, foreground size).
ICONS = (
    ("mipmap-mdpi", 48, 108),
    ("mipmap-hdpi", 72, 162),
    ("mipmap-xhdpi", 96, 216),
    ("mipmap-xxhdpi", 144, 324),
    ("mipmap-xxxhdpi", 192, 432),
)

# Splash screens: (drawable folder, width, height).
SPLASHES = (
    ("drawable", 480, 320),
    ("drawable-land-mdpi", 480, 320),
    ("drawable-land-hdpi", 800, 480),
    ("drawable-land-xhdpi", 1280, 720),
    ("drawable-land-xxhdpi", 1600, 960),
    ("drawable-land-xxxhdpi", 1920, 1280),
    ("drawable-port-mdpi", 320, 480),
    ("drawable-port-hdpi", 480, 800),
    ("drawable-port-xhdpi", 720, 1280),
    ("drawable-port-xxhdpi", 960, 1600),
    ("drawable-port-xxxhdpi", 1280, 1920),
)


def save(img, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, "PNG")
    print(f"{path.relative_to(ROOT)}  {img.width}x{img.height}")


def main():
    for folder, icon_size, fg_size in ICONS:
        # Legacy launcher + round icon (identical artwork, as before).
        icon = render(icon_size, icon_size, motif_fraction=0.625)
        save(icon, RES / folder / "ic_launcher.png")
        save(icon, RES / folder / "ic_launcher_round.png")
        # Adaptive-icon foreground (referenced by mipmap-anydpi-v26 XML),
        # same motif scale as the legacy icon, as in the original artwork.
        save(render(fg_size, fg_size, motif_fraction=0.625),
             RES / folder / "ic_launcher_foreground.png")

    for folder, width, height in SPLASHES:
        save(render(width, height, motif_fraction=0.42),
             RES / folder / "splash.png")


if __name__ == "__main__":
    main()
