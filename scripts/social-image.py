#!/usr/bin/env python3
"""Génère l'image de partage (public/og-image.png) et les icônes PNG du site.

Usage : python3 scripts/social-image.py

Les polices sont celles du site (node_modules/@fontsource). Le portrait de l'avatar,
public/portrait.png, est produit depuis la scène 3D (http://localhost:5173/?portrait) ;
s'il manque, l'image de partage est générée sans lui.
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
FONTS = ROOT / "node_modules" / "@fontsource"

# Palette du site (src/styles.css et src/world/parts.tsx)
BG = "#F6E7D3"
NAVY = "#222B45"
ORANGE = "#EE7B30"
ORANGE_INK = "#B4501A"
INK_2 = "#4A5270"
MUTED = "#767B8F"
SOFT = "#FDE4CF"
ROAD = "#EADFCB"
ROAD_LINE = "#FFF8EC"
CREAM = "#F7EBDD"

# Tout est dessiné en double taille puis réduit : PIL ne lisse pas les formes sinon.
S = 2


def font(family: str, weight: str, size: int) -> ImageFont.FreeTypeFont:
    path = FONTS / family / "files" / f"{family}-latin-{weight}-normal.woff"
    return ImageFont.truetype(str(path), size * S)


def wrap(draw: ImageDraw.ImageDraw, text: str, fnt: ImageFont.FreeTypeFont, max_width: int) -> list[str]:
    lines: list[str] = []
    line = ""
    for word in text.split():
        candidate = f"{line} {word}".strip()
        if draw.textlength(candidate, font=fnt) <= max_width * S:
            line = candidate
        else:
            lines.append(line)
            line = word
    if line:
        lines.append(line)
    return lines


def social_image() -> None:
    width, height = 1200, 630
    img = Image.new("RGB", (width * S, height * S), BG)
    d = ImageDraw.Draw(img)

    # Disque doux derrière le personnage, et une route en bas : clin d'œil à la ville
    d.ellipse([780 * S, 70 * S, 1280 * S, 570 * S], fill=SOFT)
    d.rectangle([0, 552 * S, width * S, height * S], fill=ROAD)
    for x in range(36, width, 92):
        d.rounded_rectangle([x * S, 588 * S, (x + 46) * S, 594 * S], radius=3 * S, fill=ROAD_LINE)

    x = 72
    d.text((x * S, 96 * S), "PORTFOLIO INTERACTIF", font=font("fredoka", "600", 22), fill=ORANGE_INK)
    d.text((x * S, 128 * S), "Samy Cherief", font=font("fredoka", "600", 98), fill=NAVY)
    d.text((x * S, 254 * S), "Consultant SAP · KPMG France", font=font("nunito", "800", 34), fill=ORANGE)

    body = font("nunito", "600", 30)
    y = 322
    for line in wrap(d, "Le lien entre les besoins métier, les données et les équipes techniques.", body, 620):
        d.text((x * S, y * S), line, font=body, fill=INK_2)
        y += 42

    d.ellipse([x * S, 482 * S, (x + 12) * S, 494 * S], fill=ORANGE)
    d.text(((x + 22) * S, 472 * S), "samycherief.me", font=font("nunito", "700", 28), fill=MUTED)

    portrait = PUBLIC / "portrait.png"
    if portrait.exists():
        # Personnage en pied : ses pieds se posent sur la route
        avatar = Image.open(portrait).convert("RGBA").resize((560 * S, 560 * S), Image.LANCZOS)
        img.paste(avatar, (730 * S, 56 * S), avatar)
    else:
        print("public/portrait.png absent : image générée sans le personnage")

    img = img.resize((width, height), Image.LANCZOS)
    img.save(PUBLIC / "og-image.png", optimize=True)
    print("public/og-image.png")


def icon(size: int, rounded: bool) -> Image.Image:
    """Même motif que favicon.svg : toit orange et porte crème sur fond bleu nuit."""
    big = size * 4
    img = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if rounded:
        d.rounded_rectangle([0, 0, big - 1, big - 1], radius=big * 0.25, fill=NAVY)
    else:
        d.rectangle([0, 0, big, big], fill=NAVY)
    u = big / 64
    d.polygon([(14 * u, 40 * u), (32 * u, 14 * u), (50 * u, 40 * u)], fill=ORANGE)
    d.rounded_rectangle([22 * u, 40 * u, 42 * u, 50 * u], radius=2 * u, fill=CREAM)
    return img.resize((size, size), Image.LANCZOS)


def icons() -> None:
    # iOS arrondit lui-même l'icône tactile : on la livre carrée et opaque
    icon(180, rounded=False).convert("RGB").save(PUBLIC / "apple-touch-icon.png", optimize=True)
    icon(192, rounded=True).save(PUBLIC / "icon-192.png", optimize=True)
    icon(512, rounded=True).save(PUBLIC / "icon-512.png", optimize=True)
    print("public/apple-touch-icon.png, icon-192.png, icon-512.png")


if __name__ == "__main__":
    social_image()
    icons()
