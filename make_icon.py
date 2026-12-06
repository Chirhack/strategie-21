"""Icônes de l'app : deux cartes (As + figure) sur fond vert sombre."""
from PIL import Image, ImageDraw, ImageFont
import os

HERE = os.path.dirname(os.path.abspath(__file__))
BG = (14, 26, 21)
CARD = (251, 251, 248)
INK = (27, 31, 29)
RED = (214, 69, 61)


def font(size):
    for name in ("segoeuib.ttf", "arialbd.ttf", "DejaVuSans-Bold.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def symbol_font(size):
    for name in ("seguisym.ttf", "DejaVuSans.ttf", "arial.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def card(draw, box, rank, suit, color, s):
    x0, y0, x1, y1 = box
    draw.rounded_rectangle(box, radius=int(s * 0.05), fill=CARD)
    draw.text((x0 + s * 0.05, y0 + s * 0.035), rank, font=font(int(s * 0.13)), fill=color)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2 + s * 0.03
    draw.text((cx, cy), suit, font=symbol_font(int(s * 0.22)), fill=color, anchor="mm")


def make(size, safe=1.0, transparent=False):
    S = 4 * size  # sur-échantillonnage pour des bords nets
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0)) if transparent else Image.new("RGB", (S, S), BG)
    w, h = S * 0.36 * safe, S * 0.50 * safe
    cx, cy = S / 2, S / 2

    # carte arrière, inclinée
    back = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(back)
    card(d, (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2), "K", "♥", RED, S * safe)
    back = back.rotate(14, center=(cx, cy + h * 0.4), resample=Image.BICUBIC)
    back = back.transform(back.size, Image.AFFINE, (1, 0, -S * 0.07 * safe, 0, 1, 0), resample=Image.BICUBIC)
    img.paste(back, (0, 0), back)

    # carte avant, inclinée de l'autre côté
    front = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(front)
    card(d, (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2), "A", "♠", INK, S * safe)
    front = front.rotate(-10, center=(cx, cy + h * 0.4), resample=Image.BICUBIC)
    front = front.transform(front.size, Image.AFFINE, (1, 0, S * 0.06 * safe, 0, 1, 0), resample=Image.BICUBIC)
    shadow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    shadow.paste((0, 0, 0, 90), (0, 0), front.split()[3])
    img.paste(shadow, (int(-S * 0.012), int(S * 0.012)), shadow)
    img.paste(front, (0, 0), front)

    return img.resize((size, size), Image.LANCZOS)


if __name__ == "__main__":
    for s in (180, 192, 512):
        make(s).save(os.path.join(HERE, f"icon-{s}.png"))
    # Android "maskable" : le motif doit tenir dans le cercle central (80 %)
    make(512, safe=0.78).save(os.path.join(HERE, "icon-maskable-512.png"))

    # Sources pour l'app Android (@capacitor/assets) et la fiche Play Store
    out = os.path.join(HERE, "..", "blackjack-android", "assets")
    os.makedirs(out, exist_ok=True)
    make(1024).save(os.path.join(out, "icon-only.png"))
    make(1024, safe=0.62, transparent=True).save(os.path.join(out, "icon-foreground.png"))
    Image.new("RGB", (1024, 1024), BG).save(os.path.join(out, "icon-background.png"))
    splash = Image.new("RGB", (2732, 2732), BG)
    logo = make(640, safe=0.9, transparent=True)
    splash.paste(logo, ((2732 - 640) // 2, (2732 - 640) // 2), logo)
    splash.save(os.path.join(out, "splash.png"))
    splash.save(os.path.join(out, "splash-dark.png"))
    make(512).save(os.path.join(out, "play-store-icon-512.png"))
    print("ok")
