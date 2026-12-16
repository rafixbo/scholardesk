#!/usr/bin/env python3
"""Generate ScholarDesk brand assets (logo, banner, social preview, icon).

Original artwork drawn with Pillow primitives: an open book with a bookmark
check on a teal rounded square. Run: python3 scripts/generate-assets.py
Requires Pillow (pip install pillow). SVG sources are written alongside.
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
BUILD = ROOT / "build"
DOCS = ROOT / "docs"

NAVY = (11, 18, 32)
PANEL = (17, 28, 48)
TEAL = (15, 118, 110)
TEAL_LIGHT = (20, 184, 166)
MINT = (204, 251, 241)
WHITE = (248, 250, 252)
SLATE = (148, 163, 184)
AMBER = (245, 158, 11)

LOGO_SVG = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="ScholarDesk logo">
  <rect width="512" height="512" rx="112" fill="#0f766e"/>
  <path d="M112 160c48-24 96-24 144 8v216c-48-32-96-32-144-8z" fill="#f8fafc"/>
  <path d="M400 160c-48-24-96-24-144 8v216c48-32 96-32 144-8z" fill="#ccfbf1"/>
  <path d="M256 168v216" stroke="#0f766e" stroke-width="16"/>
  <path d="M336 120h56v120l-28-24-28 24z" fill="#f59e0b"/>
  <path d="M150 220h68M150 268h68M150 316h48" stroke="#94a3b8" stroke-width="14" stroke-linecap="round"/>
  <path d="M294 220h68M294 268h44" stroke="#5eead4" stroke-width="14" stroke-linecap="round"/>
</svg>
"""


def font(size, bold=True):
    names = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold
        else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold
        else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for name in names:
        if Path(name).exists():
            return ImageFont.truetype(name, size)
    return ImageFont.load_default()


def draw_logo(draw, x, y, size):
    """Draw the open-book logo mark inside a rounded square at (x, y)."""
    s = size / 512
    draw.rounded_rectangle([x, y, x + size, y + size], radius=112 * s, fill=TEAL)
    # left page
    draw.polygon(
        [(x + 112 * s, y + 160 * s), (x + 256 * s, y + 168 * s),
         (x + 256 * s, y + 384 * s), (x + 112 * s, y + 376 * s)], fill=WHITE)
    # right page
    draw.polygon(
        [(x + 400 * s, y + 160 * s), (x + 256 * s, y + 168 * s),
         (x + 256 * s, y + 384 * s), (x + 400 * s, y + 376 * s)], fill=MINT)
    draw.line([x + 256 * s, y + 168 * s, x + 256 * s, y + 384 * s],
              fill=TEAL, width=max(2, int(16 * s)))
    # bookmark
    draw.polygon(
        [(x + 336 * s, y + 120 * s), (x + 392 * s, y + 120 * s),
         (x + 392 * s, y + 240 * s), (x + 364 * s, y + 216 * s),
         (x + 336 * s, y + 240 * s)], fill=AMBER)
    # text lines
    for i, w in enumerate([68, 68, 48]):
        ly = y + (220 + i * 48) * s
        draw.line([x + 150 * s, ly, x + (150 + w) * s, ly],
                  fill=SLATE, width=max(2, int(14 * s)))
    for i, w in enumerate([68, 44]):
        ly = y + (220 + i * 48) * s
        draw.line([x + 294 * s, ly, x + (294 + w) * s, ly],
                  fill=TEAL_LIGHT, width=max(2, int(14 * s)))


def pills(draw, x, y, labels):
    cx = x
    for label in labels:
        f = font(26, bold=False)
        w = draw.textlength(label, font=f) + 44
        draw.rounded_rectangle([cx, y, cx + w, y + 52], radius=26,
                               outline=TEAL_LIGHT, width=2)
        draw.text((cx + 22, y + 11), label, font=f, fill=MINT)
        cx += w + 18


def banner(width, height, path, social=False):
    img = Image.new("RGB", (width, height), NAVY)
    d = ImageDraw.Draw(img)
    # decorative panels
    d.rounded_rectangle([width - 420, -120, width + 80, 300], radius=48, fill=PANEL)
    d.rounded_rectangle([width - 300, height - 180, width + 60, height + 80],
                        radius=48, fill=PANEL)
    logo_size = 240 if social else 220
    draw_logo(d, 72, (height - logo_size) // 2, logo_size)
    tx = 72 + logo_size + 56
    d.text((tx, height // 2 - 128), "ScholarDesk", font=font(92), fill=WHITE)
    d.text((tx, height // 2 - 22),
           "The local-first desktop study suite",
           font=font(38, bold=False), fill=TEAL_LIGHT)
    d.text((tx, height // 2 + 34),
           "Flashcards · Focus · Planner · Notes · Mock Tests · Analytics",
           font=font(27, bold=False), fill=SLATE)
    pills(d, tx, height // 2 + 92,
          ["Free", "Offline", "No account", "Windows / macOS / Linux"])
    if social:
        d.text((tx, height - 64), "github.com/rafixbo/scholardesk",
               font=font(28, bold=False), fill=SLATE)
    img.save(path)
    print("wrote", path)


def main():
    ASSETS.mkdir(exist_ok=True)
    BUILD.mkdir(exist_ok=True)
    (ASSETS / "logo.svg").write_text(LOGO_SVG)
    (ROOT / "public" / "icon.svg").write_text(LOGO_SVG)

    icon = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
    draw_logo(ImageDraw.Draw(icon), 0, 0, 512)
    icon.save(BUILD / "icon.png")
    icon.save(ASSETS / "icon-512.png")
    print("wrote", BUILD / "icon.png")

    banner(1280, 400, ASSETS / "banner.png")
    banner(1280, 640, ASSETS / "social-preview.png", social=True)

    (ASSETS / "banner.svg").write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 400" '
        'role="img" aria-label="ScholarDesk banner">'
        '<rect width="1280" height="400" fill="#0b1220"/>'
        '<g transform="translate(72,90) scale(0.43)">'
        + LOGO_SVG.split(">", 1)[1].rsplit("</svg>", 1)[0]
        + '</g>'
        '<text x="384" y="168" fill="#f8fafc" font-family="sans-serif" '
        'font-size="84" font-weight="700">ScholarDesk</text>'
        '<text x="388" y="228" fill="#14b8a6" font-family="sans-serif" '
        'font-size="36">The local-first desktop study suite</text>'
        '<text x="388" y="282" fill="#94a3b8" font-family="sans-serif" '
        'font-size="26">Flashcards · Focus · Planner · Notes · Mock Tests · Analytics</text>'
        '</svg>\n')
    print("wrote", ASSETS / "banner.svg")


if __name__ == "__main__":
    main()
